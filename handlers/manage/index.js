// ==========================================
// /manage — ADMIN PANEL DISPATCHER
// ==========================================
// The thin entry point for the /manage subsystem. `require('./manage')` resolves `./manage.js` first and `./manage/index.js` second, so this directory replacing the old handlers/manage.js keeps handlers/router.js's require('./manage') unchanged. Split out of the former 2,416-line handlers/manage.js on 2026-08-14 (stage 2 of docs/superpowers/specs/2026-08-14-manage-slash-decomposition-design.md): OWNED_PREFIXES + ownsCustomId + handleManageInteraction stay here; every truly cross-page helper lives in ./shared, and each page's own DB-mutating logic lives in ./draws, ./calendar, ./loadouts, ./patchnotes, ./season, ./admins, ./announcements. This file's job is customId parsing and delegation, nothing else.
//
// ⚠️ THE CRASH NET IS THE ROUTER'S. handleManageInteraction is awaited from inside handlers/router.js's single top-level try/catch -- do NOT add one here, do NOT register listeners, and keep every error-branch reply an AWAITED call inside its own small try/catch. See .claude/rules/interaction-router.md.
//
// ⚠️ THE ADMIN GUARD IS NOT HERE AND MUST NOT BE COPIED HERE. Who may click these lives at ONE choke point in the router, above this dispatch (utils/adminAccess.js). This handler assumes that check already passed.

const {
    parseMngId, prompt,
    pendingManageDeletes, pendingBulkDeletes,
    renderManagePage, renderGuidePick, handlePick, handleSearchSubmit, handleEditButton
} = require('./shared');
const BOT_EMOJI = require('../../utils/emojiMap'); // the bot's own status glyphs, read when the message is sent (bot-wide glyph sweep, 2026-10-20 12:49 EDT)
const draws = require('./draws');
const calendar = require('./calendar');
const loadouts = require('./loadouts');
const results = require('./results');
const { deletedPanel, notePanel } = require('../../utils/managePanels');
const patchnotes = require('./patchnotes');
const season = require('./season');
const announcements = require('./announcements');
const { buildRetryModal } = require('./retry');

// The same prefix set the router's admin guard keys its per-command permission map on. Kept as one list so the two can be compared by eye; if a new manage prefix is ever added, it belongs in BOTH.
const OWNED_PREFIXES = ['mng_', 'modal_', 'add_loadout_', 'edit_loadout_', 'edit_calendar_', 'edit_draw_', 'add_draw_'];

function ownsCustomId(customId) {
    return typeof customId === 'string' && OWNED_PREFIXES.some(prefix => customId.startsWith(prefix));
}

// Which page module's purge()/deleteItem() a group's mng_purgeconfirm_/mng_delconfirm_ dispatches to. Loadouts has no purge (no Purge button on either page -- see .claude/rules/manage-panel.md). actorId threaded through every wrapper (v3-pre-release review, finding #25) -- every one of these six page-module functions declares an actorId parameter, but these arrow wrappers dropped it, so every purge and delete wrote its ChangeLog row with actorId: undefined -- /bot analytics -> Changes showed every add/edit/bulk correctly attributed and every purge/delete attributed to nobody, permanently, for the seven most destructive operations in the panel.
const PURGE_HANDLERS = {
    draws: (scope, actorId) => draws.purgeDraws(scope, actorId),
    calendar: (scope, actorId) => calendar.purge(actorId),
    patchnotes: (scope, actorId) => patchnotes.purge(actorId)
};
const DELETE_HANDLERS = {
    draws: (match, actorId) => draws.deleteDraw(match, actorId),
    calendar: (match, actorId) => calendar.deleteItem(match, actorId),
    loadouts_mp: (match, actorId) => loadouts.deleteItem(match, actorId),
    loadouts_dmz: (match, actorId) => loadouts.deleteItem(match, actorId)
};

async function routeManage(interaction) {
    if (interaction.isStringSelectMenu()) {
        // MANAGE PANEL PAGE SELECT -- a select menu (not a row of nav buttons) since the panel has more sections than a button row's 5-cap allows.
        if (interaction.customId === 'mng_pagesel') return await renderManagePage(interaction);

        // Bulk Format Guide's own topic-switcher dropdown.
        if (interaction.customId === 'mng_guide_pick') return await renderGuidePick(interaction);

        // MANAGE PANEL DISAMBIGUATION SELECT -- shown by handleSearchSubmit when a search query matched more than one item.
        if (interaction.customId.startsWith('mng_pick_')) return await handlePick(interaction);
        // Quick Add's Remove lines menu (handlers/manage/quickAdd.js).
        if (interaction.customId.startsWith('mng_qa_rm_')) return await require('./quickAdd').handleButton(interaction);

        // A merged build's saved panel: Edit another option (handlers/manage/loadouts.js handleSavedAction).
        if (interaction.customId.startsWith('mng_ldeditopt_')) return await loadouts.handleSavedAction(interaction);

        // Patch Notes' own "Past Seasons" select -- its options ARE the full list already, so picking one goes straight to its edit modal, no search step.
        if (interaction.customId === 'mng_patchseason_pick') return await patchnotes.handlePatchSeasonPick(interaction);
    }

    if (interaction.isButton()) {
        const customId = interaction.customId;

        // CATALOGUE, CODE AND PICTURE WARNINGS -- Save anyway / Back to edit under a loadout save that met names the catalogue does not know or a code that looks cut off, and Keep / Upload new / Save without under an edit whose picture shows the old build (handlers/manage/loadouts.js).
        if (['mng_catok|', 'mng_catedit|', 'mng_codeok|', 'mng_codeedit|', 'mng_picok|', 'mng_picnew|', 'mng_picnone|'].some(p => customId.startsWith(p))) return await loadouts.handleCatalogueWarning(interaction);
        // A saved loadout's own buttons: Open in /gunsmith, Edit again, Revert (handlers/manage/loadouts.js handleSavedAction).
        if (['mng_ldopen_', 'mng_ldedit_', 'mng_ldaddopt_', 'mng_ldcredit_', 'mng_ldrevert|'].some(p => customId.startsWith(p))) return await loadouts.handleSavedAction(interaction);
        // The same buttons under a saved draw, event or season: Open, Edit again, Revert (handlers/manage/results.js).
        if (['mng_rsopen|', 'mng_rsedit|', 'mng_rsrevert|'].some(p => customId.startsWith(p))) return await results.handleResultAction(interaction);

        // MANAGE PANEL -- action buttons, resolved through the registry (utils/manageActions.js). resolveAction() is also where per-page permissions are enforced PER CLICK -- see that module's header comment. router.js's prefix guard still runs first and independently -- that one answers "may this user touch /manage at all", this one answers "may they touch THIS page". Keep both.
        if (customId.startsWith('mng_act_')) {
            const [group, action] = parseMngId(customId.replace('mng_act_', ''));
            const { resolveAction, DENIAL_MESSAGE } = require('../../utils/manageActions');
            const resolved = await resolveAction(group, action, interaction.user.id);
            if (!resolved.ok) {
                require('../../utils/eventStore').markOutcome('rejected_admin');
                return await interaction.reply({ content: resolved.message || DENIAL_MESSAGE[resolved.reason], ephemeral: true });
            }
            // Every action decides its own response mode (see the registry's `kind` note) -- nothing is deferred here, because a modal-opening action needs showModal() to be the FIRST response and cannot follow a deferReply().
            return await resolved.entry.run({
                interaction,
                page: group,
                manageCommand: interaction.client.commands.get('manage')
            });
        }

        // PURGE CONFIRM / CANCEL -- the second step of the two-tap confirmation the registry's 'confirm' kind opens. Each group purges only its OWN data.
        if (customId.startsWith('mng_purgeconfirm_')) {
            const [group, scope] = parseMngId(customId.replace('mng_purgeconfirm_', ''));
            // Permission re-check (v3-pre-release review, finding #8) -- resolveAction (the registry's documented "ONE choke point") only guards the FIRST click, the mng_act_ that opened this confirmation. Up to 10 minutes can pass before this second click, and an owner narrowing a scoped admin's grant in that window went unnoticed: the purge still ran. Since the permission restructure this asks for DESTRUCTIVE on the page (a purge's tier), and core/changeset.js's commitSet checks it again at write time.
            const { can } = require('../../utils/adminAccess');
            if (!(await can(interaction.user.id, `manage.${group}`, 'destructive'))) {
                require('../../utils/eventStore').markOutcome('rejected_admin');
                try {
                    await prompt(interaction, { text: `${BOT_EMOJI.accessDenied} **You don't have access to that section anymore.** Nothing was deleted.` });
                } catch (notifyError) {
                    console.error('Failed to notify user of a revoked manage-panel purge (interaction likely expired):', notifyError);
                }
                return;
            }
            const handler = PURGE_HANDLERS[group];
            // Loud on a missing handler, not a silent empty purge (v3-pre-release review, finding #27) -- an unmapped group used to yield confirmMsg:'', which prompt() drops as empty text, sending an empty V2 body Discord rejects -- the admin saw a dead "Yes, Purge" button with no statement either way.
            if (!handler) throw new Error(`No PURGE_HANDLERS entry registered for group "${group}"`);
            const result = await handler(scope, interaction.user.id);
            try {
                await prompt(interaction, { text: result.confirmMsg });
            } catch (notifyError) {
                console.error(`Failed to confirm manage-panel purge for ${group} (interaction likely expired):`, notifyError);
            }
            return;
        }
        if (customId.startsWith('mng_purgecancel_')) {
            try {
                await prompt(interaction, { text: `${BOT_EMOJI.cross} Purge cancelled -- nothing was deleted.` });
            } catch (notifyError) {
                console.error('Failed to confirm manage-panel purge cancellation (interaction likely expired):', notifyError);
            }
            return;
        }

        // ANNOUNCEMENT: per-item buttons (embed a Mongo _id, so they live outside mng_act_).
        if (customId.startsWith('mng_announce_')) return await announcements.handleButton(interaction);

        // NEXT SEASON DRAFT: Promote / Discard confirm-cancel.
        if (customId === 'mng_draftpromoteconfirm' || customId === 'mng_draftpromotecancel'
            || customId === 'mng_draftdiscardconfirm' || customId === 'mng_draftdiscardcancel') {
            return await season.handleDraftButton(interaction);
        }

        // START NEW SEASON: confirm-cancel for the Season dropdown's "Wipe Season" entry.
        if (customId.startsWith('mng_wipeconfirm_') || customId.startsWith('mng_wipecancel_')) {
            return await season.handleWipeButton(interaction);
        }

        // UNDO -- retired in plan 2 Task 7. Every entity routes through the operation core now; reverting a change permanently lives on /bot analytics' Changes page (core/revert.js) instead of a short-lived in-memory Undo button on the confirmation message itself.

        // SINGLE-ITEM DELETE CONFIRM / CANCEL -- second step of resolveManagePanelAction's delete branch (shared.js). Performs the actual deletion only from here, snapshotting the removed doc first so it can be undone.
        if (customId.startsWith('mng_delconfirm_')) {
            const token = customId.replace('mng_delconfirm_', '');
            const pending = pendingManageDeletes.get(token);
            pendingManageDeletes.delete(token);
            if (!pending) {
                try {
                    await prompt(interaction, { text: BOT_EMOJI.cross + ' This confirmation has expired -- please search again.' });
                } catch (notifyError) {
                    console.error('Failed to notify user of expired delete confirmation:', notifyError);
                }
                return;
            }
            const { group, match } = pending;
            // Permission re-check (v3-pre-release review, finding #8) -- same reasoning as the purge branch above: this is the second, destructive step of a two-tap confirmation, and the grant could have narrowed in the (up to 10-minute) window since the first tap opened it. A delete is DESTRUCTIVE on its page.
            const { can } = require('../../utils/adminAccess');
            if (!(await can(interaction.user.id, `manage.${group}`, 'destructive'))) {
                require('../../utils/eventStore').markOutcome('rejected_admin');
                try {
                    await prompt(interaction, { text: `${BOT_EMOJI.accessDenied} **You don't have access to that section anymore.** Nothing was deleted.` });
                } catch (notifyError) {
                    console.error('Failed to notify user of a revoked manage-panel delete (interaction likely expired):', notifyError);
                }
                return;
            }
            const handler = DELETE_HANDLERS[group];
            // Loud on a missing handler, not a false "Deleted" (v3-pre-release review, finding #27) -- the moment a page gains a delete action without a map entry, the admin was told the record was deleted while it was untouched.
            if (!handler) throw new Error(`No DELETE_HANDLERS entry registered for group "${group}"`);
            // Each page's delete returns the change ids it wrote, so "Deleted" carries a Revert.
            const changeIds = await handler(match, interaction.user.id);
            try {
                await prompt(interaction, { components: deletedPanel({ text: `🗑️ **Deleted:** ${match.label}`, changeIds: Array.isArray(changeIds) ? changeIds : [] }) });
            } catch (notifyError) {
                console.error('Failed to confirm manage-panel delete (interaction likely expired):', notifyError);
            }
            return;
        }
        if (customId.startsWith('mng_delcancel_')) {
            const token = customId.replace('mng_delcancel_', '');
            pendingManageDeletes.delete(token);
            try {
                await prompt(interaction, { components: notePanel(`${BOT_EMOJI.cross} Cancelled -- nothing was deleted.`) });
            } catch (notifyError) {
                console.error('Failed to confirm manage-panel delete cancellation (interaction likely expired):', notifyError);
            }
            return;
        }

        // BULK DELETE CONFIRM / CANCEL -- fully generic: the modal-submit handler in each page module only computed WHAT would be removed (dry run); the actual save/delete calls happen here via the pending entry's own apply(), which also registers its own Undo snapshot.
        if (customId.startsWith('mng_bulkdelconfirm_')) {
            const token = customId.replace('mng_bulkdelconfirm_', '');
            const pending = pendingBulkDeletes.get(token);
            pendingBulkDeletes.delete(token);
            if (!pending) {
                try {
                    await prompt(interaction, { text: BOT_EMOJI.cross + ' This confirmation has expired -- please submit the bulk delete again.' });
                } catch (notifyError) {
                    console.error('Failed to notify user of expired bulk-delete confirmation:', notifyError);
                }
                return;
            }
            try {
                const changeIds = await pending.apply();
                await prompt(interaction, { components: deletedPanel({ text: `🗑️ **${pending.description} done**\n${pending.summary.map(s => `- ${s}`).join('\n')}`, changeIds: Array.isArray(changeIds) ? changeIds : [] }) });
            } catch (applyError) {
                console.error(`Failed to apply bulk delete (${pending.description}):`, applyError);
                // A permission denial from commitSet (the grant narrowed since the paste was submitted) is a clear answer, not "something went wrong": nothing was deleted, and the message says which tier is missing.
                const denied = String(applyError?.message || '').startsWith('🔒');
                try {
                    await prompt(interaction, { text: denied ? `${applyError.message}\nNothing was deleted.` : BOT_EMOJI.cross + ' Something went wrong while deleting -- check the data manually.' });
                } catch (notifyError) {
                    console.error('Failed to notify user of bulk-delete apply failure:', notifyError);
                }
            }
            return;
        }
        if (customId.startsWith('mng_bulkdelcancel_')) {
            const token = customId.replace('mng_bulkdelcancel_', '');
            pendingBulkDeletes.delete(token);
            try {
                await prompt(interaction, { components: notePanel(`${BOT_EMOJI.cross} Cancelled -- nothing was deleted.`) });
            } catch (notifyError) {
                console.error('Failed to confirm bulk-delete cancellation (interaction likely expired):', notifyError);
            }
            return;
        }

        // EDIT CONFIRM BUTTON (the intermediate "Edit: {label}" click) -- see shared.js's handleEditButton for why this extra click exists. Try Again on a failed modal submit (2026-08-22) -- see handlers/manage/retry.js. showModal() MUST be this button's first response, so nothing above may defer it, which is why this sits with the other modal-opening branches rather than after the deferring ones.
        if (customId.startsWith('mng_retry_')) {
            const modalJson = buildRetryModal(customId.replace('mng_retry_', ''));
            if (!modalJson) {
                return await interaction.reply({ content: '⌛ That retry expired (they last 10 minutes, and a bot restart clears them). Reopen the action from the `/manage` panel — the text in the message above is still copy-pasteable.', ephemeral: true });
            }
            return await interaction.showModal(modalJson);
        }
        if (customId.startsWith('mng_editbtn_')) return await handleEditButton(interaction);
        // Quick Add's draft: Edit or Pick one draw, Save, Cancel (handlers/manage/quickAdd.js).
        if (customId.startsWith('mng_qa_')) return await require('./quickAdd').handleButton(interaction);
        // Set item kinds after a draw save (handlers/manage/itemKinds.js).
        if (customId.startsWith('mng_kinds_')) return await require('./itemKinds').handleButton(interaction);
        // Set End Date on the returning-draw reminder DM (utils/drawEndReminder.js, 2026-10-21 14:46 EDT): /manage's Add Calendar Event box with the draw's title and release date filled in, or its Edit box once the draw has a calendar row (Change End Date, 14:52 EDT), so a second press never adds a duplicate row. The router's /manage lock already ran on the `mng_` prefix.
        if (customId.startsWith('mng_drawend_')) {
            const SeasonalData = require('../../models/SeasonalData');
            const { drawForEndCustomId, calendarRowFor } = require('../../utils/drawEndReminder');
            const { formatAdminDate } = require('../../utils/adminParser');
            const doc = await SeasonalData.findOne({ docType: 'global' }).lean();
            const draw = doc && drawForEndCustomId(doc, customId);
            if (!draw) {
                try { await interaction.reply({ content: "That draw isn't in Returning Draws any more.", flags: 64 }); }
                catch (notifyError) { console.error('Failed to answer Set End Date (interaction likely expired):', notifyError); }
                return;
            }
            const manage = interaction.client.commands.get('manage');
            const row = calendarRowFor(doc, draw.title);
            if (row) return await interaction.showModal(manage.buildEditCalendarModal(row, row._id.toString(), { noDoubleCp: true }));
            return await interaction.showModal(manage.buildCalendarAddModal({ title: draw.title, startDate: draw.date ? formatAdminDate(new Date(draw.date)) : '', endDate: '', noDoubleCp: true }));
        }
    }

    if (interaction.isModalSubmit()) {
        const customId = interaction.customId;

        // MANAGE PANEL: SEARCH RESOLVER (Edit/Delete).
        if (customId.startsWith('mng_search_')) return await handleSearchSubmit(interaction);

        // SEASON (pseudo-page) + SEASON DRAFT
        if (customId === 'modal_wipe_season') return await season.promptWipeSeason(interaction);
        if (customId === 'modal_season_titles_deadlines') return await season.setTitlesDeadlines(interaction);
        if (customId === 'modal_draft_titles_dates') return await season.setDraftTitlesDeadlines(interaction);
        if (customId === 'modal_draft_bulk_draws') return await season.bulkDraftDraws(interaction);
        if (customId === 'modal_draft_bulk_calendar') return await season.bulkDraftCalendar(interaction);

        // ANNOUNCEMENT
        if (customId === 'modal_announce_post') return await announcements.postAnnouncement(interaction);
        if (customId.startsWith('modal_announce_edit_')) return await announcements.editAnnouncement(interaction);

        // DRAWS
        if (customId === 'modal_draws_bulk_add_both' || customId === 'modal_draws_bulk_replace_both') return await draws.bulkAddOrReplaceDraws(interaction);
        if (customId === 'modal_draws_quickadd') return await require('./quickAdd').submitQuickAdd(interaction);
        if (customId.startsWith('modal_draws_quickadd_draft_')) return await require('./quickAdd').submitQuickAdd(interaction, { target: 'draft', section: customId.endsWith('_r') ? 'r' : 'n' });
        if (customId.startsWith('modal_qa_more_')) return await require('./quickAdd').submitMore(interaction);
        if (customId.startsWith('modal_qa_edit_')) return await require('./quickAdd').submitEdit(interaction);
        if (customId.startsWith('modal_qa_pick_')) return await require('./quickAdd').submitPick(interaction);
        if (customId.startsWith('modal_kinds_')) return await require('./itemKinds').submit(interaction);
        if (customId.startsWith('modal_draws_bulk_remove_')) return await draws.bulkDeleteDraws(interaction);
        if (customId.startsWith('edit_draw_')) return await draws.editDraw(interaction);
        if (customId === 'add_draw_new' || customId === 'add_draw_returning') return await draws.addDraw(interaction);

        // CALENDAR
        if (customId === 'modal_calendar_bulk_add' || customId === 'modal_calendar_bulk_replace') return await calendar.bulkAddOrReplaceCalendar(interaction);
        if (customId === 'modal_calendar_bulk_remove') return await calendar.bulkDeleteCalendar(interaction);
        if (customId === 'modal_calendar_add') return await calendar.addCalendarEvent(interaction);
        if (customId === 'modal_calendar_banners') return await calendar.setBanners(interaction);
        if (customId.startsWith('edit_calendar_')) return await calendar.editCalendarEvent(interaction);

        // PATCH NOTES
        if (customId === 'modal_patch_dateinfo') return await patchnotes.setDateInfo(interaction);
        if (customId === 'modal_patch_urls_1' || customId === 'modal_patch_urls_2') return await patchnotes.setUrls(interaction);
        if (customId === 'modal_patch_addseason') return await patchnotes.addSeason(interaction);
        if (customId.startsWith('modal_patch_editseason_')) return await patchnotes.editSeason(interaction);

        // LOADOUTS (MP + DMZ)
        if (customId.startsWith('edit_loadout_')) return await loadouts.editLoadout(interaction);
        if (customId.startsWith('mng_ldcreditm_')) return await loadouts.saveCredit(interaction);
        if (customId.startsWith('add_loadout_')) return await loadouts.addLoadout(interaction);
        if (customId.startsWith('modal_loadouts_bulk_add_')) return await loadouts.bulkAddLoadouts(interaction);
        if (customId.startsWith('modal_loadouts_bulk_remove_')) return await loadouts.bulkDeleteLoadouts(interaction);
        if (customId.startsWith('modal_loadouts_export5_')) return await loadouts.exportUpTo5(interaction);
        if (customId.startsWith('modal_loadouts_exportcategory_')) return await loadouts.exportCategory(interaction);
    }
}

// Returns TRUE when this panel owns the interaction (and has now handled it), FALSE when it does not -- the same contract every handlers/*.js module follows, so the router dispatches them uniformly.
async function handleManageInteraction(interaction) {
    if (!ownsCustomId(interaction.customId)) return false;
    // The rehauled /manage gunsmith panel (handlers/manage/gunsmith/, 2026-11-07 14:13 EST) owns its own `mng_gs|` ids, behind the same router admin lock as every `mng_` id.
    if (await require('./gunsmith').handleGunsmithInteraction(interaction)) return true;
    // The rehauled /manage draws panel (handlers/manage/drawsPanel/, 2026-11-07 19:17 EST), its own `mng_dr|` ids.
    if (await require('./drawsPanel').handleDrawsPanelInteraction(interaction)) return true;
    // The rest of the rehaul (2026-11-07 21:00 EST): Calendar `mng_ca|`, Patch Notes `mng_pn|`, Season `mng_ss|`, Announcement `mng_an|`. The old ids (mng_act_*, modal_calendar_*, modal_patch_*, mng_announce_*, mng_draft*) still route below, so posted panels keep working.
    if (await require('./calendarPanel').handleCalendarPanelInteraction(interaction)) return true;
    if (await require('./patchnotesPanel').handlePatchnotesPanelInteraction(interaction)) return true;
    if (await require('./seasonPanel').handleSeasonPanelInteraction(interaction)) return true;
    if (await require('./announcementsPanel').handleAnnouncementsPanelInteraction(interaction)) return true;
    await routeManage(interaction);
    return true;
}

module.exports = { handleManageInteraction, OWNED_PREFIXES };
