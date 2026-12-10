// ==========================================
// /manage — CALENDAR PAGE
// ==========================================
// Every DB-mutating operation the Calendar page reaches: single add/edit, bulk add/replace/delete, banners, and purge. Split out of the former handlers/manage.js on 2026-08-14 (stage 2 of docs/superpowers/specs/2026-08-14-manage-slash-decomposition-design.md) -- dispatched from handlers/manage/index.js, which owns the customId parsing and the generic confirm/cancel glue. See handlers/manage/shared.js for thumbnailNote/loadOrCreateSeasonalDoc/registerBulkDelete/removeByTitle, all shared with draws.js/season.js.
//
// ⚠️ THE CRASH NET IS THE ROUTER'S -- see draws.js's matching header note and .claude/rules/interaction-router.md.
//
// ⚠️ MUTATIONS ROUTE THROUGH THE OPERATION CORE (core/changeset.js's commitSet), as of plan 2 Task 2 (2026-08-21 12:56 EDT). Every mutation body below used to read the document, mutate it in memory, .save() it, then call utils/changeStore.js's recordChange() directly -- this page no longer does either. commitSet() applies the op transactionally, records the ChangeLog row itself with an `inverse`, and returns the changeId. Undo for calendar-page changes now lives on /bot analytics' Changes page (core/revert.js) instead of the inline Undo button that used to render here -- that mechanism is simply GONE from this file (see handlers/manage/shared.js's own header for where it used to live). Modal parsing and reply formatting are UNTOUCHED where the op's contract allows it to stay in the handler; single add/edit's date-parsing and category-normalization stay HERE (the op accepts either raw modal strings or an already-parsed Date, and passing a Date keeps this handler's user-facing wording byte-identical). See core/ops/calendar.js for the op contract and its own header for the real defects found and fixed during this integration pass.

const BOT_EMOJI = require('../../utils/emojiMap'); // the bot's own status glyphs, read when the message is sent (bot-wide glyph sweep, 2026-10-20 12:49 EDT)
const { commitSet } = require('../../core/changeset');
const { loadOrCreateSeasonalDoc, registerBulkDelete, removeByTitle, extractCommitError } = require('./shared');
const { failWithRetry } = require('./retry');
const { calendarPanel, resultPanel, notePanel, FAIL_ACCENT } = require('../../utils/managePanels');

// --- ADD SINGLE CALENDAR EVENT --- custom_id: modal_calendar_add A blank End Date means the event runs until the Battle Pass ends (isOngoing), same semantics as the bulk parser's "All Season" handling.
async function addCalendarEvent(interaction) {
    // From the returning-draw reminder DM, the submit redraws that card instead of answering privately (2026-10-21 14:52 EDT, Harkirat); a failure still goes through failWithRetry, as a follow-up.
    const reminder = require('../../utils/drawEndReminder');
    const fromReminder = reminder.isReminderMessage(interaction.message);
    if (fromReminder) await interaction.deferUpdate(); else await interaction.deferReply({ ephemeral: true });
    const { parseAdminDate, parseAdminEndDate, normalizeCalendarCategory } = require('../../utils/adminParser');
    const title = interaction.fields.getTextInputValue('title').trim();
    const startDateStr = interaction.fields.getTextInputValue('start_date');
    const startDate = parseAdminDate(startDateStr);
    if (!startDate) return await failWithRetry(interaction, `Start date "${startDateStr}" wasn't understood -- nothing was saved.`);
    const endDateStr = interaction.fields.getTextInputValue('end_date')?.trim();
    const isOngoing = !endDateStr;
    const endDate = isOngoing ? null : parseAdminEndDate(endDateStr);
    if (!isOngoing && !endDate) return await failWithRetry(interaction, `End date "${endDateStr}" wasn't understood -- nothing was saved.`);
    // "sale" in the Section box is an event row that wears the sale emoji (2026-12-06 21:04 EST, so a sale he adds himself matches the ones news triage drafts).
    const catText = interaction.fields.getTextInputValue('category') || '';
    // "offer" is an event row that wears the % badge (2026-12-09 20:49 EST); a sale wears the CP-on-fire emoji. "sale: <draw>" ties it to one draw (2026-12-10 02:05 EST, utils/salesOffers.js).
    const { isSale, isOffer, forDraw } = require('../../utils/salesOffers').readSectionBox(catText);
    const category = isSale || isOffer ? 'event' : normalizeCalendarCategory(catText, title);
    // Double CP comes from the title since 2026-12-10 02:32 EST (the Y/N field is gone); a draw row never is one.
    const isDoubleCP = category !== 'draw' && require('../../utils/adminParser').titleIsDoubleCp(title);

    const result = await commitSet(
        [{ type: 'calendar.add', payload: { title, date: startDate, endDate, isOngoing, category, isDoubleCP, isSale, isOffer, forDraw } }],
        { actorId: interaction.user.id }
    );
    if (!result.ok) {
        return await failWithRetry(interaction, extractCommitError(result));
    }

    if (fromReminder && await reminder.refreshReminderMessage(interaction)) return;
    // Real Discord timestamps instead of plain toDateString() text -- renders in the viewer's own local time/format instead of a fixed string.
    return interaction.followUp({ flags: 32768 | 64, components: calendarPanel({ event: { _id: result.results[0].applied.elementId, title, date: startDate, endDate, isOngoing, category, isDoubleCP }, changeIds: result.changeIds }) });
}

// A pop-up field that may be absent (the draw end-date prompt leaves Double CP out, 2026-12-06 19:58 EST): discord.js throws on a missing field, so a missing one reads as null.
function optionalField(interaction, id) { try { return interaction.fields.getTextInputValue(id); } catch { return null; } }

// --- SAVE EDITED CALENDAR EVENT --- custom_id: edit_calendar_{id} `opts` (2026-11-07 21:06 EST, the rehauled calendar panel, handlers/manage/calendarPanel/): `{ customId }` names the event when the pop-up was re-id'd to the panel's own id. The panel defers its own answer first, so the defer below is skipped when it already happened. Existing callers pass nothing and behave as before.
async function editCalendarEvent(interaction, opts = null) {
    // Change End Date on the reminder DM opens this box; its submit redraws the card too (see addCalendarEvent).
    const reminder = require('../../utils/drawEndReminder');
    const fromReminder = reminder.isReminderMessage(interaction.message);
    if (!interaction.deferred && !interaction.replied) { if (fromReminder) await interaction.deferUpdate(); else await interaction.deferReply({ ephemeral: true }); }
    const { parseAdminDate, parseAdminEndDate, normalizeCalendarCategory } = require('../../utils/adminParser');
    const targetId = (opts?.customId ?? interaction.customId).replace('edit_calendar_', '');

    // Existence pre-check kept exactly as before the refactor -- calendar.edit's op would also report this as `reason: 'missing'`, but the pre-core handler simply returned with no reply at all when the id wasn't found (a stale search result), and this preserves that exact silent behaviour rather than introducing a new error reply where none existed.
    const seasonalDoc = await loadOrCreateSeasonalDoc();
    const targetEvent = seasonalDoc.calendar.find(e => e._id.toString() === targetId);

    if (targetEvent) {
        const startDateStr = interaction.fields.getTextInputValue('start_date');
        const parsedStart = parseAdminDate(startDateStr);
        if (!parsedStart) return await failWithRetry(interaction, `Start date "${startDateStr}" wasn't understood -- nothing was saved.`);
        const endDateStr = interaction.fields.getTextInputValue('end_date')?.trim();
        const isOngoing = !endDateStr;
        const parsedEnd = isOngoing ? null : parseAdminEndDate(endDateStr);
        if (!isOngoing && !parsedEnd) return await failWithRetry(interaction, `End date "${endDateStr}" wasn't understood -- nothing was saved.`);

        const title = interaction.fields.getTextInputValue('title').trim();
        const catText = interaction.fields.getTextInputValue('category') || '';
        const { isSale, isOffer, forDraw } = require('../../utils/salesOffers').readSectionBox(catText);
        const category = isSale || isOffer ? 'event' : normalizeCalendarCategory(catText, title);
        // Double CP from the title since 2026-12-10 02:32 EST: a title that says it, or the row's own flag while the title is unchanged; a draw row never is one, so saving one clears the flag the old Y/N field left on it.
        const isDoubleCP = category !== 'draw' && (require('../../utils/adminParser').titleIsDoubleCp(title) || (title === targetEvent.title && Boolean(targetEvent.isDoubleCP)));

        const result = await commitSet(
            [{ type: 'calendar.edit', target: { elementId: targetId },
               payload: { title, date: parsedStart, endDate: parsedEnd, isOngoing, category, isDoubleCP, isSale, isOffer, forDraw } }],
            { actorId: interaction.user.id }
        );
        if (!result.ok) {
            return await failWithRetry(interaction, extractCommitError(result));
        }

        if (fromReminder && await reminder.refreshReminderMessage(interaction)) return;
        const before = typeof targetEvent.toObject === 'function' ? targetEvent.toObject() : targetEvent;
        return interaction.followUp({ flags: 32768 | 64, components: calendarPanel({ event: { _id: targetId, title, date: parsedStart, endDate: parsedEnd, isOngoing, category, isDoubleCP }, before, changeIds: result.changeIds }) });
    }
    // Deferred above, so a vanished event must still be answered (see handlers/manage/draws.js editDraw, same find, same fix; found 2026-11-04 00:33 EST).
    return await interaction.followUp({ flags: 32768 | 64, components: notePanel(`${BOT_EMOJI.cross} That event no longer exists (it may have been deleted or replaced since you opened it), so nothing was saved.`, FAIL_ACCENT) });
}

// --- BULK ADD/REPLACE CALENDAR EVENTS --- custom_id: modal_calendar_bulk_{add|replace} Replace upserts by fuzzy-matched title (update in place if found, insert if not) -- Purge already covers a full wipe, so Replace doesn't need to double as one. Parsing now happens INSIDE the op (core/ops/calendar.js), which is the only file that knows a calendar event's shape -- this handler just relays the raw pasted text and re-derives the same per-category breakdown from the op's own result. `opts` (2026-11-07 21:06 EST, the calendar panel's Paste and Edit N): `{ customId, values: { bulk_text } }` stands in for the pop-up's own id and field, and the caller has already deferred. Existing callers pass nothing.
async function bulkAddOrReplaceCalendar(interaction, opts = null) {
    // Deferred first (fixed 2026-08-07 12:24 EDT) -- the parse + fuzzy-match (replace mode) + save() inside the op can still blow Discord's 3-second interaction-ack window with no deferReply.
    if (!interaction.deferred && !interaction.replied) await interaction.deferReply({ ephemeral: true });
    const customId = opts?.customId ?? interaction.customId;
    const mode = customId === 'modal_calendar_bulk_add' ? 'add' : 'replace';
    const opType = mode === 'add' ? 'calendar.bulkAdd' : 'calendar.bulkReplace';
    const bulkText = opts?.values ? opts.values.bulk_text : interaction.fields.getTextInputValue('bulk_text');

    const result = await commitSet([{ type: opType, payload: { text: bulkText } }], { actorId: interaction.user.id });
    if (!result.ok) {
        const why = extractCommitError(result);
        return await interaction.followUp({ flags: 32768 | 64, components: notePanel(`${BOT_EMOJI.cross} ${why}`, FAIL_ACCENT) });
    }

    const { applied } = result.results[0];
    const summary = mode === 'add'
        ? `Added ${applied.added.length} event(s) (now **${applied.total}** total).`
        : `Updated ${applied.updatedCount}, added ${applied.insertedCount} (now **${applied.total}** total).`;
    // Per-category breakdown of THIS submission's own titles -- the classifier could be correct but a mis-typed source paste could still land titles in the wrong category with no way to catch it without opening /calendar and cross-checking by eye. Grouped from `applied.added` (not the full live array) so a Replace submission only reports what THIS paste actually classified. Capped so one giant bulk paste can't blow Discord's 2000-char content limit on the reply itself.
    const CATEGORY_LABELS = { draw: 'Draws', event: 'Events', playlist: 'Playlists' };
    const byCategory = { draw: [], event: [], playlist: [] };
    for (const e of applied.added) (byCategory[e.category] || byCategory.event).push(e.title);
    const breakdownLines = ['draw', 'event', 'playlist']
        .filter(cat => byCategory[cat].length > 0)
        .map(cat => {
            const titles = byCategory[cat];
            const joined = titles.join(', ');
            const line = `**${CATEGORY_LABELS[cat]} (${titles.length}):** ${joined}`;
            return line.length > 400 ? `${line.slice(0, 397)}...` : line;
        });
    // Surfaced in the SAME confirmation message, not just left to show up on the live /calendar page later (Harkirat's explicit ask, 2026-08-22 20:09 EDT) -- the double-CP marker (adminParser.js's extractDoubleCp) is a keyword match, not a certainty, so a wrongly-flagged (or wrongly-MISSED) title needs to be catchable right here, in the same window this paste is still fresh, rather than discovered once it's already live. Same 400-char truncation safety as the category breakdown above, for the same reason (one giant paste can't blow Discord's 2000-char content cap on the reply).
    const doubleCpTitles = applied.added.filter(e => e.isDoubleCP).map(e => e.title);
    let doubleCpLine = '';
    if (doubleCpTitles.length) {
        const joined = doubleCpTitles.join(', ');
        const line = `🎁 **Double CP detected (${doubleCpTitles.length}):** ${joined} -- double-check these before they go live; Edit if any are wrong.`;
        doubleCpLine = `\n${line.length > 400 ? `${line.slice(0, 397)}...` : line}`;
    }
    // Replace-only: `upsertByTitle` (utils/bulkMerge.js) does a full FIELD OVERWRITE on a matched title (Object.assign onto the existing element), and `isDoubleCP` is ALWAYS a present key on every parsed entry -- so a re-paste that fixes an unrelated typo but no longer matches the marker (or never had it typed the same way twice) silently FLIPS an existing event's flag with nothing in the confirmation to catch it, until /draw calculator quietly starts quoting the wrong price. Caught via sequential-thinking audit, 2026-08-22 20:15 EDT -- `applied.replaced` (the pre-replace array) is already returned by the op, so the diff costs nothing extra to compute here.
    let flagChangeLine = '';
    if (mode === 'replace' && applied.replaced) {
        const { fuzzyMatch } = require('../../utils/search');
        const changes = applied.added
            .map(e => ({ e, prior: applied.replaced.find(p => fuzzyMatch(e.title, p.title)) }))
            .filter(({ e, prior }) => prior && !!prior.isDoubleCP !== !!e.isDoubleCP)
            .map(({ e, prior }) => `${e.title} (${prior.isDoubleCP ? 'was ON' : 'was OFF'} → ${e.isDoubleCP ? 'ON' : 'OFF'})`);
        if (changes.length) {
            const joined = changes.join(', ');
            const line = `${BOT_EMOJI.warn} **Double CP flag CHANGED (${changes.length}):** ${joined} -- confirm this was intentional, not a side effect of an unrelated edit.`;
            flagChangeLine = `\n${line.length > 400 ? `${line.slice(0, 397)}...` : line}`;
        }
    }
    return interaction.followUp({ flags: 32768 | 64, components: resultPanel({
        page: 'calendar', heading: `Bulk calendar ${mode} done`, summary: `${summary} Sorted by date.`,
        sections: [{ head: 'By type', lines: breakdownLines }, ...(doubleCpLine ? [{ head: 'Double CP', lines: [doubleCpLine.trim()] }] : [])],
        warnings: flagChangeLine ? [flagChangeLine.trim().replace(`${BOT_EMOJI.warn} `, '')] : [],
        changeIds: result.changeIds,
    }) });
}

// --- BULK REMOVE CALENDAR EVENTS --- custom_id: modal_calendar_bulk_remove Dry-run only, same 2-step confirm every other bulk-delete route uses. The dry-run collects exact element ids (not just titles) so the confirmed delete targets precisely what was previewed even if the live data shifts between preview and confirm -- same reasoning as draws.js's bulkDeleteDraws.
async function bulkDeleteCalendar(interaction) {
    const titlesRaw = interaction.fields.getTextInputValue('titles');
    const seasonalDoc = await loadOrCreateSeasonalDoc();
    const { removed, ids, notFound } = removeByTitle(seasonalDoc.calendar, titlesRaw);

    if (removed.length === 0) {
        return interaction.reply({ flags: 32768 | 64, components: notePanel(`${BOT_EMOJI.cross} Nothing matched -- nothing to delete.${notFound.length ? `\n${BOT_EMOJI.warn} Not found: ${notFound.join(', ')}` : ''}`, FAIL_ACCENT) });
    }

    const summary = [`Removed: ${removed.join(', ')}`];
    if (notFound.length) summary.push(`${BOT_EMOJI.warn} Not found: ${notFound.join(', ')}`);

    return registerBulkDelete(interaction, {
        description: 'Bulk Delete Calendar Events',
        summary,
        apply: async () => {
            const result = await commitSet([{ type: 'calendar.bulkDelete', payload: { ids } }], { actorId: interaction.user.id });
            if (!result.ok) throw new Error(extractCommitError(result));
            return result.changeIds;   // for the Revert button under the result (handlers/manage/index.js)
        }
    });
}

// --- PAGE BANNERS --- custom_id: modal_calendar_banners 3 independently-clearable fields in one modal, each handled by the op the same way as before the refactor: a filled field re-hosts through calendarBannerCache (falls back to the raw URL on a Cloudinary hiccup, never blocks the save); a blank field that previously had a value clears it (best-effort Cloudinary delete + resets the DB field to ''); a blank field that was already empty is a no-op. This handler just relays the 3 raw values and renders the op's `changes` report back into the same wording the pre-core handler used.
async function setBanners(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const fieldMap = [
        { field: 'draws_banner', key: 'draws', label: 'Draws' },
        { field: 'events_banner', key: 'events', label: 'Events' },
        { field: 'playlists_banner', key: 'playlists', label: 'Playlists' }
    ];
    const payload = {};
    for (const { field, key } of fieldMap) payload[key] = interaction.fields.getTextInputValue(field)?.trim() || '';

    const result = await commitSet([{ type: 'calendar.setBanners', payload }], { actorId: interaction.user.id });
    if (!result.ok) {
        return await failWithRetry(interaction, extractCommitError(result));
    }

    const labelFor = Object.fromEntries(fieldMap.map(f => [f.key, f.label]));
    const changes = (result.results[0].applied.changes || []).map(c =>
        c.action === 'cleared'
            ? `${labelFor[c.key]}: cleared`
            : `${labelFor[c.key]}: banner set${c.cached ? '' : ' (not re-hosted -- Cloudinary hiccup, using the raw URL)'}`
    );
    return interaction.followUp({ flags: 32768 | 64, components: changes.length
        ? resultPanel({ page: 'calendar', heading: 'Calendar banners updated', sections: [{ head: 'Banners', lines: changes.map(c => `- ${c}`) }], changeIds: result.changeIds })
        : notePanel(`${BOT_EMOJI.info} No changes made.`) });
}

// --- PURGE (calendar) --- called from index.js's mng_purgeconfirm_ dispatch. Calendar has only one scope ('all') -- there's no per-sub-category purge the way Draws has new/returning.
async function purge(actorId) {
    const result = await commitSet([{ type: 'calendar.purge' }], { actorId });
    if (!result.ok) {
        return { confirmMsg: `${BOT_EMOJI.cross} ${extractCommitError(result)}` };
    }
    const { applied } = result.results[0];
    // changeIds (2026-11-07 21:06 EST): the calendar panel puts a Revert under the result; the old confirm path ignores it.
    return { confirmMsg: `${BOT_EMOJI.checkmark} Purged the calendar (${applied.events.length} event(s) removed).`, changeIds: result.changeIds };
}

// --- DELETE (calendar) --- called from index.js's mng_delconfirm_ dispatch with the resolved match.
async function deleteItem(match, actorId) {
    const result = await commitSet([{ type: 'calendar.delete', target: { elementId: match.id } }], { actorId });
    if (!result.ok) throw new Error(extractCommitError(result));
    return result.changeIds;   // for the Revert button under "Deleted" (handlers/manage/index.js)
}

module.exports = { addCalendarEvent, editCalendarEvent, bulkAddOrReplaceCalendar, bulkDeleteCalendar, setBanners, purge, deleteItem };
