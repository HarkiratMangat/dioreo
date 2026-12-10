// ==========================================
// /manage season — the panels (live season, Next Season Draft)
// ==========================================
// Built 2026-11-07 21:06 EST for the rest of the /manage rehaul (builder C3), copying handlers/manage/drawsPanel/views.js: one message that changes in place, Back and Home on every non-home view, in-place confirms for Promote and Discard, read-only lists. Every function here only BUILDS a message; routing, permission checks and saves are in ./index.js.
//
// custom_ids: `mng_ss|<verb>|…`, at most 100 characters (asserted by ID()). `mng_` puts every click behind the router's /manage lock; ./index.js checks each action's own tier.
//
// ⚠️ DEADLINES ARE STORED INSTANTS AND ARE SHOWN AS DISCORD TIMESTAMPS (`<t:…:f>` plus `<t:…:R>`), never a bare date: a bare date once hid a four-hour error (docs/db-deferred-list.md's season-deadline entry). TBD shows as TBD, a missing date as "not set".
//
// ⚠️ EMOJIS ARE READ INSIDE FUNCTIONS. utils/emojiMap.js values are rewritten at boot after modules load, so a module-level read freezes the wrong ids.

const emojis = require('../../../utils/emojiMap');

const ACCENT = 15898954; // /season end's Neon Amber (commands/seasonend.js PRESET_ACCENT)
const PAGE = 10;

function ID(...parts) {
    const id = ['mng_ss', ...parts.map(p => (p === undefined || p === null ? '' : String(p)))].join('|');
    if (id.length > 100) throw new Error(`season custom_id over 100 characters: ${id}`);
    return id;
}
const row = (...c) => ({ type: 1, components: require('../../../utils/returnFirst').returnFirst(c) });
const text = (content) => ({ type: 10, content });
const BIG = () => ({ type: 14, divider: true, spacing: 2 });
const SMALL = () => ({ type: 14, divider: false, spacing: 1 });
const btn = (parts, label, emojiStr, style = 2, disabled = false) => ({ type: 2, style, ...(label ? { label } : {}), custom_id: ID(...[].concat(parts)), disabled, ...(emojiStr ? { emoji: emojis.parseEmoji(emojiStr) } : {}) });
const arrow = (parts, dir, disabled) => ({ type: 2, style: 2, custom_id: ID(...[].concat(parts)), emoji: emojis.parseEmoji(dir === 'left' ? emojis.left : emojis.right), disabled });
const counter = (parts, label) => ({ type: 2, style: 2, label, custom_id: ID(...[].concat(parts)), disabled: true });
const crumb = (...p) => `-# ${['Season', ...p].join('  ›  ')}`;
const panel = (components, after = []) => [{ type: 17, accent_color: ACCENT, components }, ...after];
const homeBtn = () => btn(['view', 'live'], 'Home', emojis.returnArrow);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------- dates ----------
const unix = (d) => Math.floor(new Date(d).getTime() / 1000);
const stamp = (d) => `<t:${unix(d)}:f> · <t:${unix(d)}:R>`;
// One deadline: the stored instant as timestamps, TBD as TBD, nothing as "not set". A start, when stored, leads.
function whenLine(start, end, tbd) {
    const endText = tbd ? 'TBD' : end ? stamp(end) : 'not set';
    return `${start ? `Starts <t:${unix(start)}:f> · ` : ''}Ends ${endText}`;
}
// Read inside the function: emoji values change at boot.
const PARTS = () => [['Battle Pass', 'bp', emojis.bp1], ['Ranked', 'rank', emojis.rank], ['DMZ', 'dmz', emojis.dmz]];
// Battle Pass / Ranked / DMZ as three rows: the title, then its deadline on a small line. `src` is the live document or its `draft`.
function seasonRows(src) {
    return PARTS().map(([label, key, emoji]) => `${emoji} **${label}** · ${src?.[`${key}Title`] || label}\n-# ${whenLine(src?.[`${key}Start`], src?.[`${key}End`], src?.[`${key}EndTBD`])}`).join('\n');
}
const seasonName = (title, emoji) => {
    if (!title) return '*(not set)*';
    const e = require('../../../utils/seasonEmoji').seasonEmojiFor(title, emoji);
    return `${e ? `${e} ` : ''}${require('../../../utils/titleBlock').toBoldItalicUnicode(title)}`;
};

// ---------- what is staged ---------- News rows are the ones news triage wrote. A CARRIED row (utils/newsTriage/draftMerge.js planCarryOver: a live row still running when the next season starts) also carries newsSource, but it came from the live season, not from a news post, so it is counted apart (2026-11-08 11:30 EST: on prod's Season 10 draft all 21 "News" rows were carried over).
const fromNews = (r) => r.newsSource && !r.newsSource.carried;
const isCarried = (r) => Boolean(r.newsSource?.carried);
const newsRows = (draft) => [
    ...(draft?.newDraws || []).filter(fromNews).map(r => ({ kind: 'New draw', r })),
    ...(draft?.returningDraws || []).filter(fromNews).map(r => ({ kind: 'Returning draw', r })),
    ...(draft?.calendar || []).filter(fromNews).map(r => ({ kind: 'Calendar', r })),
];
const carriedCount = (draft) => [...(draft?.newDraws || []), ...(draft?.returningDraws || []), ...(draft?.calendar || [])].filter(isCarried).length;
// A calendar draw row with no draw of the same title in either list (2026-11-08 11:30 EST): /draws would not show it after Promote, and the draw's end date (read off this row by title) would be lost. On prod's Season 10 draft, "Alchemy Stars — It Goes Two Draw" was on the calendar while the live draw it came from is titled "Alchemy Stars Draw".
const norm = (x) => String(x || '').trim().toLowerCase();
function calendarDrawsWithoutDraw(draft) {
    const titles = new Set([...(draft?.newDraws || []), ...(draft?.returningDraws || [])].map(d => norm(d.title)));
    return (draft?.calendar || []).filter(r => r.category === 'draw' && !titles.has(norm(r.title))).map(r => r.title);
}
function counts(doc) {
    const d = doc?.draft || {};
    return { nd: (d.newDraws || []).length, rd: (d.returningDraws || []).length, cal: (d.calendar || []).length, news: newsRows(d).length, carried: carriedCount(d), fields: Object.keys(d.newsSeasonSet || {}).length };
}
const isStaged = (doc) => {
    const d = doc?.draft;
    if (!d) return false;
    const c = counts(doc);
    return Boolean(d.active || d.currentSeasonTitle || c.nd || c.rd || c.cal);
};
const stagedLine = (doc) => {
    if (!isStaged(doc)) return 'nothing staged';
    const c = counts(doc);
    return `staged · ${c.nd} new · ${c.rd} returning · ${c.cal} calendar`;
};

const gapLine = (d) => {
    const orphans = calendarDrawsWithoutDraw(d);
    return orphans.length ? `\n${emojis.warn} **On the calendar, not in the draw lists:** ${orphans.slice(0, 5).join(', ')}${orphans.length > 5 ? ` and ${orphans.length - 5} more` : ''}. /draws will not show ${orphans.length === 1 ? 'it' : 'them'} after Promote; add the draw or match its title.` : '';
};

// ---------- the two home views ----------
function pageView(doc, view = 'live', note = null, { pageRow = null } = {}) {
    return view === 'draft' ? draftView(doc, note, pageRow) : liveView(doc, note, pageRow);
}

function liveView(doc, note, pageRow) {
    const e = doc?.currentSeasonTitle ? require('../../../utils/seasonEmoji').seasonEmojiFor(doc.currentSeasonTitle, doc.currentSeasonEmoji) : null;
    const title = doc?.currentSeasonTitle ? require('../../../utils/titleBlock').toBoldItalicUnicode(doc.currentSeasonTitle) : 'Season';
    const components = [text(`## ${e ? `${e} ` : ''}${title}\n-# Live now: what players see`)];
    if (note) components.push(SMALL(), text(note));
    components.push(
        BIG(),
        text(seasonRows(doc)),
        BIG(),
        text(`-# Next season: ${stagedLine(doc)}`),
        row(btn(['tl', 'live'], 'Edit Titles & Deadlines', emojis.edit, 1), btn('wipe', 'Start New Season', emojis.deleteBin, 4), btn(['view', 'draft'], 'Next Season Draft', emojis.newDraws)),
    );
    return panel(components, pageRow ? [pageRow] : []);
}

function draftView(doc, note, pageRow) {
    const d = doc?.draft || {};
    const staged = isStaged(doc);
    const c = counts(doc);
    const components = [text(`${crumb('Next Season Draft')}\n## ${emojis.newDraws} Next Season Draft\n-# ${staged ? 'Staged, not live. Nothing here reaches players until you press Promote to Live.' : 'Nothing is staged, and nothing goes live until you press Promote to Live.'}`)];
    if (note) components.push(SMALL(), text(note));
    components.push(BIG());
    if (!staged) {
        components.push(
            text('-# Stage next season…'),
            row(btn(['tl', 'draft'], 'Edit Titles & Deadlines', emojis.edit, 1), btn(['dd', 'n', 0], 'Draws', emojis.newDraws), btn(['dc', 0], 'Calendar', emojis.calendar)),
            BIG(),
            row(btn('guide', 'Guide', emojis.guide), btn(['view', 'live'], 'Live Season', emojis.returnArrow)),
        );
        return panel(components, pageRow ? [pageRow] : []);
    }
    components.push(
        text(`**Title:** ${seasonName(d.currentSeasonTitle, d.currentSeasonEmoji)}\n${seasonRows(d)}${c.fields ? `\n-# ${emojis.mngInfo} News set ${plural(c.fields, 'season field')} here.` : ''}${c.carried ? `\n-# ${emojis.mngInfo} ${plural(c.carried, 'row')} carried over: still running when this season starts.` : ''}${gapLine(d)}`),
        BIG(),
        text('-# Staged lists, as players will see them…'),
        row(btn(['lv', 'nd', 0], `New Draws · ${c.nd}`, emojis.newDraws, 2, !c.nd), btn(['lv', 'rd', 0], `Returning · ${c.rd}`, emojis.returningDraws, 2, !c.rd), btn(['lv', 'cal', 0], `Calendar · ${c.cal}`, emojis.calendar, 2, !c.cal), btn(['ls', 'news', 0], `News · ${c.news}`, emojis.news, 2, !c.news), (() => { const n = needsLook(doc).length; return btn('look', n ? `Needs a Look · ${n}` : 'All Checked', n ? emojis.warn : emojis.checkmark, n ? 4 : 3); })()),
        SMALL(),
        text('-# Change what is staged…'),
        row(btn(['tl', 'draft'], 'Edit Titles & Deadlines', emojis.edit, 1), btn(['dd', 'n', 0], 'Edit Draws', emojis.newDraws), btn(['dc', 0], 'Edit Calendar', emojis.calendar)),
        BIG(),
        ...(d.autoPromote && d.bpStart ? [text(`${emojis.mngInfo} **Auto-promotes** <t:${Math.floor(new Date(d.bpStart).getTime() / 1000)}:F> · <t:${Math.floor(new Date(d.bpStart).getTime() / 1000)}:R>`)] : []),
        row(btn('promote', d.autoPromote ? 'Promote Now…' : 'Promote to Live', emojis.checkmark, 3), ...(d.autoPromote ? [btn('autooff', 'Cancel Auto-Promote', emojis.cross)] : []), btn('discard', 'Discard Draft', emojis.deleteBin, 4)),
        row(btn('guide', 'Guide', emojis.guide), btn(['view', 'live'], 'Live Season', emojis.returnArrow)),
    );
    return panel(components, pageRow ? [pageRow] : []);
}

// ---------- read-only lists ---------- Ten a page, in the order they are staged. `kind`: nd · rd · cal · news.
const dayStamp = (d) => (d ? `<t:${unix(d)}:f>` : 'no date');
// Where a staged row came from (2026-11-08 12:23 EST, Harkirat: "how do i check if something in the draft was stated by me manually or auto-set by the news-distill feature?"): typed (no news tag), news (official, a leak, or an expected leak, by the source's rank), carried over (still running when the season starts), or a news row he has since edited, which news triage no longer touches (its sig no longer matches, utils/newsTriage/draftMerge.js).
function origin(r) {
    const s = r?.newsSource;
    if (!s) return 'typed';
    let now = s.sig;
    try { now = require('../../../utils/newsTriage/draftMerge').sig(r); } catch { /* keep the stored sig */ }
    if (s.sig && now !== s.sig) return 'news, edited by you';
    if (s.carried) return 'carried over';
    return s.rank === 3 ? 'news, official' : s.rank === 1 ? 'news, expected leak' : 'news, leak';
}
function provenance(draft) {
    const rows = [...(draft?.newDraws || []), ...(draft?.returningDraws || []), ...(draft?.calendar || [])];
    const tally = { typed: 0, news: 0, carried: 0, edited: 0 };
    for (const r of rows) { const o = origin(r); if (o === 'typed') tally.typed++; else if (o === 'carried over') tally.carried++; else if (o.includes('edited')) tally.edited++; else tally.news++; }
    return tally;
}
function drawLine(r) { return `**${r.title || '(untitled)'}**\n-# ${dayStamp(r.date)} · ${plural((r.items || []).length, 'item')} · *${origin(r)}*`; }
function calLine(r) {
    const end = r.isOngoing ? 'All Season' : r.endDate ? `<t:${unix(r.endDate)}:f>` : 'no end date';
    return `**${r.title || '(untitled)'}**\n-# ${r.category || 'event'} · ${dayStamp(r.date)} › ${end} · *${origin(r)}*`;
}
function newsLine({ kind, r }) {
    const s = r.newsSource || {};
    const flags = [s.dated === false ? 'placeholder date' : null, s.noEnd ? 'no end date' : null, s.carried ? 'carried over' : null].filter(Boolean);
    return `**${r.title || '(untitled)'}**\n-# ${kind} · ${dayStamp(r.date)}${flags.length ? ` · ${flags.join(' · ')}` : ''}`;
}
const KINDS = () => ({
    nd: { label: 'New Draws', emoji: emojis.newDraws, items: (d) => require('../../../utils/drawDates').byRelease(d.newDraws), line: drawLine },
    rd: { label: 'Returning Draws', emoji: emojis.returningDraws, items: (d) => require('../../../utils/drawDates').byRelease(d.returningDraws), line: drawLine },
    cal: { label: 'Calendar', emoji: emojis.calendar, items: (d) => d.calendar || [], line: calLine },
    news: { label: 'News Items', emoji: emojis.news, items: (d) => newsRows(d), line: newsLine },
});
function listView(doc, kind, page = 0) {
    const key = KINDS()[kind] ? kind : 'nd';
    const k = KINDS()[key];
    const list = k.items(doc?.draft || {});
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    const pg = Math.min(Math.max(Number(page) || 0, 0), pages - 1);
    const shown = list.slice(pg * PAGE, pg * PAGE + PAGE);
    const components = [text(`${crumb('Next Season Draft', k.label)}\n## ${k.emoji} Staged ${k.label}\n-# ${plural(list.length, 'row')}${pages > 1 ? ` · page ${pg + 1} of ${pages}` : ''} · read only`), BIG()];
    if (!shown.length) components.push(text(`${emojis.cross} Nothing staged here.`));
    else components.push(text(shown.map(k.line).join('\n').slice(0, 3900)));
    if (pages > 1) components.push(row(arrow(['ls', key, pg - 1], 'left', pg === 0), counter(['pgn', key], `Page ${pg + 1} / ${pages}`), arrow(['ls', key, pg + 1], 'right', pg === pages - 1)));
    // Players' View (2026-11-09, Harkirat: "for any of like the expanded view buttons, or like the simple view or list view, use like the expand collapse emojis"): the same list drawn by /draws or /calendar, the twin of that view's Compact List.
    components.push(BIG(), row(btn(['view', 'draft'], 'Back', emojis.returnArrow), ...(['nd', 'rd', 'cal'].includes(key) ? [btn(['lv', key, 0], "Players' View", emojis.expand, 2, !list.length)] : []), homeBtn()));
    return panel(components);
}

// ---------- the draft's draws, one at a time ---------- (2026-11-08 12:27 EST, Harkirat, 2026-11-08 11:52 EST: "i want a better draws drafting method. i basically want a version of the new/returning draws panel but with the design/mix of how the /draw calculator handles the \"draw selections/edit\" panel. so I'm able to add draws or delete draws 1 by 1 or also bulk paste."). The calculator's selection editor, for draws: the list with each draw's Edit beside its heading, New and Returning as two buttons, and a footer of Add Draw · Remove Draws (pop-ups) · Paste Draws · Back. Six draws a page (a draw is a Section: 3 of Discord's 40).
const DD_PER_PAGE = 6;
const SEC = { n: { key: 'newDraws', label: 'New Draws', emoji: () => emojis.newDraws }, r: { key: 'returningDraws', label: 'Returning Draws', emoji: () => emojis.returningDraws } };
const topTier = (d) => { const order = ['mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common']; const tiers = (d.items || []).map(i => String(i.tier || '').toLowerCase()); return order.find(t => tiers.includes(t)) || null; };
// The way to the live draws from the staged ones (2026-11-11 12:30 EST): /manage draws' Review Drafted Draws lands here, so Back alone (the draft's home) left no way back to where he came from. The draws panel's own Home id.
const liveDrawsBtn = () => ({ type: 2, style: 2, custom_id: 'mng_dr|page', label: 'Live Draws', emoji: emojis.parseEmoji(emojis.returnArrow) });
function draftDrawsView(doc, sec = 'n', page = 0, note = null) {
    const s = SEC[sec] ? sec : 'n';
    const list = require('../../../utils/draftDraws').byDate(doc?.draft?.[SEC[s].key] || []);
    const pages = Math.max(1, Math.ceil(list.length / DD_PER_PAGE));
    const pg = Math.min(Math.max(Number(page) || 0, 0), pages - 1);
    const shown = list.slice(pg * DD_PER_PAGE, pg * DD_PER_PAGE + DD_PER_PAGE);
    const nN = (doc?.draft?.newDraws || []).length, nR = (doc?.draft?.returningDraws || []).length;
    const components = [text(`${crumb('Next Season Draft', 'Draws')}\n## ${SEC[s].emoji()} Draft ${SEC[s].label}\n-# Add, edit or remove one draw at a time, or paste many. Nothing goes live until Promote to Live.`)];
    if (note) components.push(SMALL(), text(note));
    components.push(BIG(), row(btn(['dd', 'n', 0, 't'], `New Draws · ${nN}`, emojis.newDraws, s === 'n' ? 3 : 2, s === 'n'), btn(['dd', 'r', 0, 't'], `Returning Draws · ${nR}`, emojis.returningDraws, s === 'r' ? 3 : 2, s === 'r')), SMALL());
    if (!shown.length) components.push(text(`-# Nothing staged here yet. Add Draw adds one; Bulk Paste adds many.`));
    for (const d of shown) {
        const tier = topTier(d);
        const items = (d.items || []).filter(i => i.tier !== 'comment').length;
        components.push({ type: 9, components: [text(`### ${tier && emojis[tier] ? `${emojis[tier]} ` : ''}${d.title || '(untitled)'}\n-# ${dayStamp(d.date)} · ${plural(items, 'item')}${d.thumbnailUrl ? '' : ' · no picture'} · *${origin(d)}*`)], accessory: btn(['ddc', s, String(d._id || '')], 'Open', emojis.expand) });
    }
    // The tabs above end in `t` (2026-11-10, his "i can't go right"): on page 2 the left arrow is `dd|n|0`, and a tab with the same id made Discord refuse the whole page.
    if (pages > 1) components.push(row(arrow(['dd', s, pg - 1], 'left', pg === 0), counter(['ddpg', s], `Page ${pg + 1} / ${pages}`), arrow(['dd', s, pg + 1], 'right', pg === pages - 1)));
    // Quick Add (2026-11-09 14:13 EST, Harkirat: "theres no 'quick add' options in /manage season draft when adding draws"): the /manage draws Quick Add, staging into the draft (handlers/manage/quickAdd.js, target 'draft').
    components.push(BIG(), row(btn(['ddqa', s], 'Quick Add', emojis.mngAdd, 3), btn(['ddadd', s], 'Add Draw', emojis.mngAdd), btn(['ddrm', s], 'Remove Draws', emojis.deleteBin, 4, !list.length), btn('dr', 'Bulk Paste', emojis.pasteImport)), row(btn(['view', 'draft'], 'Back', emojis.returnArrow), liveDrawsBtn()));
    return panel(components);
}
// The Add / Edit Draw pop-up, the same shape as /manage draws' own since round 2 (2026-11-11 12:30 EST, his "Review Drafted Draws" lands here): the Draw box (title, the date it comes out, a Season line for a New draw), Items, Picture Link, the Draw Type dropdown, and a Screenshot. Read by saveDraftDraw through utils/drawForm.js readDrawBox, countdowns refused (a staged draw is not running yet).
function draftDrawModal(sec, draw = null) {
    const s = SEC[sec] ? sec : 'n';
    const m = require('../../../commands/manage');
    const { itemLines } = require('../../../utils/draftDraws');
    const { formatAdminDate } = require('../../../utils/adminParser');
    const box = require('../../../utils/drawForm').drawBoxValue({ title: draw?.title || '', dates: draw?.date ? formatAdminDate(draw.date) : '' });
    const label = (id, text, style, value, required, placeholder, description) => ({ type: 18, label: text, ...(description ? { description: description.slice(0, 100) } : {}), component: { type: 4, custom_id: id, style, required, ...(value ? { value: String(value).slice(0, 4000) } : {}), ...(placeholder ? { placeholder } : {}) } });
    return {
        title: draw ? 'Edit Draft Draw' : `Add a ${s === 'n' ? 'New' : 'Returning'} Draw`,
        custom_id: draw ? ID('ddeditm', s, String(draw._id || '')) : ID('ddaddm', s),
        components: [
            label('draw', 'Draw', 2, box, true, s === 'n' ? 'Botanist Mythic Drop\nNovember 26\nSeason 10' : 'Botanist Mythic Drop\nNovember 26', s === 'n' ? 'Title, then the date it comes out, then "Season 10" if it first came out in another one.' : 'Title on line 1, the date it comes out on line 2.'),
            label('items', 'Items', 2, draw ? itemLines(draw) : '', true, 'm Weapon - Skin\nl Weapon - Skin\n-# a note', 'One per line: m Mythic, l Legendary, lg Legacy, e Epic, then the name. -# for a note.'),
            label('image', 'Picture Link', 1, draw?.thumbnailUrl, false, null, 'Optional. Blank keeps the picture, or finds one by name.'),
            m.drawTypeLabel(draw?.priceType || '').toJSON(),
            m.screenshotLabel().toJSON(),
        ],
    };
}
function draftRemoveModal(doc, sec) {
    const s = SEC[sec] ? sec : 'n';
    const list = require('../../../utils/draftDraws').byDate(doc?.draft?.[SEC[s].key] || []).slice(0, 25);
    return { title: `Remove ${SEC[s].label}`, custom_id: ID('ddrmm', s), components: [{ type: 18, label: 'Draws to remove', description: 'Revert brings them back.', component: require('../../../utils/formChoice').asChoice({ type: 3, custom_id: 'pick', required: true, min_values: 1, max_values: Math.max(1, list.length), options: list.map(d => ({ label: String(d.title || '(untitled)').slice(0, 100), value: String(d._id), description: `${d.date ? new Date(d.date).toISOString().slice(0, 10) : 'no date'} · ${origin(d)}`.slice(0, 100) })) }) }] };
}

// ---------- Needs a Look ---------- (2026-11-08 12:23 EST, Harkirat: "how do i check what's still pending in the draft or needs my notice/double-check? such as info, images, dates, etc."). The promote check's own checks (utils/newsTriage/readiness.js), plus what it does not look at: a draw with no picture or no items, and draw names matched as the same draw (utils/search.js) rather than letter for letter. Each line carries the button that fixes it (2026-11-09, the /manage audit's finding 4): `fix` is { parts, label } for this panel, or { raw, label } for another /manage panel's own id. needsLook() keeps returning the lines alone, for the counts and the tests.
function needsLookItems(doc) {
    const r = require('../../../utils/newsTriage/readiness').draftReadiness(doc);
    if (!r) return [];
    const { isSameDrawTitle } = require('../../../utils/search');
    const d = doc?.draft || {};
    const tagged = [...(d.newDraws || []).map(x => ({ x, s: 'n' })), ...(d.returningDraws || []).map(x => ({ x, s: 'r' }))];
    const draws = tagged.map(t => t.x);
    const calDraws = (d.calendar || []).filter(x => x.category === 'draw');
    const names = l => (l.length > 6 ? `${l.slice(0, 6).join(', ')} and ${l.length - 6} more` : l.join(', '));
    const w = [];
    const add = (line, fix = null) => w.push({ text: line, fix });
    const TITLES = { parts: ['tl', 'draft'], label: 'Edit Titles' };
    const CAL = { parts: ['dc', 0], label: 'Edit Calendar' };
    // The first draw a line names, as its card (Edit, End Date, Move are all there).
    const cardOf = (pred) => { const t = tagged.find(y => pred(y.x)); return t && t.x._id ? { parts: ['ddc', t.s, String(t.x._id)], label: `Open ${String(t.x.title || 'draw').slice(0, 60)}` } : { parts: ['dd', 'n', 0], label: 'Edit Draws' }; };
    if (!r.title) add('No season title', TITLES);
    if (!d.bpStart) add('No Battle Pass start date (auto-promote needs one)', TITLES);
    if (!r.bpEnd) add('No Battle Pass end date, or TBD', TITLES);
    if (!r.ranked) add('Ranked not set', TITLES);
    if (!r.dmz) add('DMZ not set', TITLES);
    // Promote renames the newest /patch notes entry to the new title only when that entry is not the outgoing season's (core/ops/season.js promoteDraft): with no entry for the new season, /patch notes would open on the old one (finding 6).
    if (r.title && (doc?.patchNotes || []).length && require('../../../commands/patchnotes').seasonEntryIndex(doc.patchNotes, r.title) === -1 && require('../../../commands/patchnotes').seasonEntryIndex([doc.patchNotes[doc.patchNotes.length - 1]], doc?.currentSeasonTitle) === 0) {
        add(`No /patch notes entry for ${r.title} yet: /patch notes keeps showing the old season after Promote until one is added`, { raw: 'mng_pn|add', label: 'Add Patch Notes' });
    }
    const noPicPred = x => !x.thumbnailUrl;
    const noPic = draws.filter(noPicPred).map(x => x.title);
    if (noPic.length) add(`Draws with no picture: ${names(noPic)}`, cardOf(noPicPred));
    // A placeholder stands in until the real picture exists, and is still a picture to find (utils/placeholders.js isPlaceholder).
    const isPh = require('../../../utils/placeholders').isPlaceholder;
    const holdPred = x => x.thumbnailUrl && isPh(x.thumbnailUrl);
    const holding = draws.filter(holdPred).map(x => x.title);
    if (holding.length) add(`Draws still on the placeholder picture: ${names(holding)}`, cardOf(holdPred));
    const noItemsPred = x => !(x.items || []).some(i => i.tier !== 'comment');
    const noItems = draws.filter(noItemsPred).map(x => x.title);
    if (noItems.length) add(`Draws with no items: ${names(noItems)}`, cardOf(noItemsPred));
    // No draw type, or Unsure: /draw calculator cannot price it (utils/drawChecks.js, the rule the live draws' Needs a Look uses too).
    const noTypePred = x => require('../../../utils/drawChecks').gapsOf(x).includes('no draw type');
    const noType = draws.filter(noTypePred).map(x => x.title);
    if (noType.length) add(`Draws with no draw type: ${names(noType)}`, cardOf(noTypePred));
    const noDraw = calDraws.filter(c => !draws.some(x => isSameDrawTitle(x.title, c.title))).map(c => c.title);
    if (noDraw.length) add(`On the calendar, not in the draw lists: ${names(noDraw)}`, { parts: ['ddstage'], label: `Stage These · ${Math.min(noDraw.length, 10)}` });
    const noRowPred = x => !calDraws.some(c => isSameDrawTitle(x.title, c.title));
    const noRow = draws.filter(noRowPred).map(x => x.title);
    // Worded as the missing END, never "no calendar row" (2026-11-08 12:52 EST): such a draw still shows on /calendar, and the row phrasing is what made him think it would not.
    if (noRow.length) add(`Draws with no end date yet: ${names(noRow)}`, cardOf(noRowPred));
    if (r.noEnd.length) add(`Calendar rows with no end date: ${names(r.noEnd)}`, CAL);
    if (r.early.length) add(`Dated before the season starts: ${names(r.early)}`, CAL);
    if (r.twice) add(`${plural(r.twice, 'title')} listed twice`, CAL);
    if (r.seamGap) add(`The seasons do not meet: ${r.seamGap}`, { parts: ['tl', 'live'], label: 'Live Season Dates' });
    if (r.leakOnly.length) add(`Expected, not confirmed yet: ${names(r.leakOnly)}`, { parts: ['ls', 'news', 0], label: 'News List' });
    if ((r.undated || []).length) add(`No post ever dated these, so they show as starting on day one: ${names(r.undated)}`, { parts: ['ls', 'news', 0], label: 'News List' });
    if ((r.stillRunning || []).length) add(`Live with no end date, may run into this season: ${names(r.stillRunning)}`, { raw: 'mng_ca|page', label: 'Live Calendar' });
    return w;
}
function needsLook(doc) { return needsLookItems(doc).map(i => i.text); }
// The draft's calendar draw rows with no staged draw of the same draw (isSameDrawTitle, as needsLook matches them), as Quick Add lines with the row's own dates (2026-11-09 14:37 EST, Harkirat's "yes" to a Stage These button): `Title, starts 2026-11-20, ends 2027-02-17`, a time added when the row has one. Quick Add reads its own When format back the same way.
function unstagedCalendarLines(doc, max = 10) {
    const { isSameDrawTitle } = require('../../../utils/search');
    const d = doc?.draft || {};
    const draws = [...(d.newDraws || []), ...(d.returningDraws || [])];
    const day = (x) => { const iso = new Date(x).toISOString(); return iso.slice(11, 16) === '00:00' ? iso.slice(0, 10) : `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`; };
    // A draw still on the LIVE /draws keeps its live section, as the daily carry-over files it (utils/newsTriage/draftMerge.js); any other line takes the tab Quick Add opens in (New).
    const liveSection = (title) => ((doc?.returningDraws || []).some(x => isSameDrawTitle(x.title, title)) ? 'returning' : (doc?.newDraws || []).some(x => isSameDrawTitle(x.title, title)) ? 'new' : null);
    return (d.calendar || []).filter(c => c.category === 'draw' && !draws.some(x => isSameDrawTitle(x.title, c.title)))
        .slice(0, max).map(c => [c.title, liveSection(c.title), c.date ? `starts ${day(c.date)}` : null, c.endDate ? `ends ${day(require('../../../utils/adminParser').endDayOf(c.endDate))}` : null].filter(Boolean).join(', '));
}
function needsLookView(doc) {
    const items = needsLookItems(doc);
    const unstaged = unstagedCalendarLines(doc);
    const p = provenance(doc?.draft);
    // The line's number rides as a trailing part, so two lines with the same fix (three title lines, two news lines) never repeat a custom_id, which Discord refuses; every route reads only the parts before it.
    const fixBtn = (f, i) => (f.raw ? { type: 2, style: 2, label: f.label.slice(0, 80), custom_id: `${f.raw}|${i}`, emoji: emojis.parseEmoji(emojis.edit) } : btn([...f.parts, ...(f.parts.length < 3 ? Array(3 - f.parts.length).fill('') : []), i], f.label.slice(0, 80), f.parts[0] === 'ddstage' ? emojis.mngAdd : emojis.edit, f.parts[0] === 'ddstage' ? 1 : 2));
    // Each line with its fix beside it, as a Section (3 of Discord's 40): nine fit with the rest of the page; any more share one text block under them.
    const SHOWN = 9;
    const body = [];
    if (!items.length) body.push(text(`${emojis.checkmark} **Everything checked is ready.**`));
    items.slice(0, SHOWN).forEach((it, i) => body.push(it.fix ? { type: 9, components: [text(`${emojis.warn} ${it.text}`.slice(0, 900))], accessory: fixBtn(it.fix, `x${i}`) } : text(`${emojis.warn} ${it.text}`.slice(0, 900))));
    const stageShown = items.slice(0, SHOWN).some(it => it.fix?.parts?.[0] === 'ddstage');
    if (items.length > SHOWN) body.push(text(items.slice(SHOWN).map(x => `${emojis.warn} ${x.text}`).join('\n').slice(0, 1800)));
    return panel([
        text(`${crumb('Next Season Draft', 'Needs a Look')}\n## ${items.length ? emojis.warn : emojis.checkmark} Needs a Look\n-# What to check before this draft goes live. The button beside each line opens what fixes it.`),
        SMALL(),
        ...body,
        SMALL(),
        text(`-# **Where the rows came from:** ${p.typed} typed by you · ${p.news} from news · ${p.carried} carried over · ${p.edited} news rows you edited. Each row says which in the Compact List.`),
        BIG(),
        // Stage These opens the draft's Quick Add with the calendar draws that have no staged draw, one line each with the row's dates.
        row(...(unstaged.length && !stageShown ? [btn('ddstage', `Stage These · ${unstaged.length}`, emojis.mngAdd, 1)] : []), btn(['view', 'draft'], 'Back', emojis.returnArrow), homeBtn()),
    ]);
}

// ---------- staged lists, as players will see them ---------- (2026-11-08 12:21 EST, Harkirat, 2026-11-08 11:52 EST: "the \"staged list\", i essentially want to see those lists as they would appear in the bot"). The draft is laid over the live document and drawn by /draws and /calendar themselves, as of the moment the season starts (or now, once it has), so every line reads as it will on day one. Their own buttons are taken off (they would act on the LIVE lists) and this panel's pager and Back go under. /draws and /calendar are read off the public client, never required (a require would put every /manage handler in their hotpatch closure, .claude/rules/hotpatch.md). Anything that cannot be drawn falls back to the compact list.
function previewDoc(doc) {
    const d = doc?.draft || {};
    const out = { ...doc, currentSeasonTitle: d.currentSeasonTitle || doc?.currentSeasonTitle || '', currentSeasonEmoji: d.currentSeasonEmoji || '', newDraws: d.newDraws || [], returningDraws: d.returningDraws || [], calendar: d.calendar || [] };
    for (const [, key] of PARTS()) for (const f of ['Title', 'Start', 'End', 'EndTBD']) out[`${key}${f}`] = d[`${key}${f}`];
    return out;
}
const previewNow = (doc, nowMs = Date.now()) => { const s = doc?.draft?.bpStart ? new Date(doc.draft.bpStart).getTime() : NaN; return Number.isFinite(s) ? Math.max(nowMs, s) : nowMs; };
// Takes every button and dropdown off a drawn page: action rows go, and a Section whose accessory is a button (the reminders bell) keeps only its text.
function stripControls(components) {
    const out = [];
    for (const c of components || []) {
        if (c.type === 1) continue;
        if (c.type === 9 && c.accessory?.type === 2) { out.push(...stripControls(c.components)); continue; }
        out.push(c.components && c.type !== 9 ? { ...c, components: stripControls(c.components) } : c);
    }
    return out;
}
const countAll = (c) => (Array.isArray(c) ? c.reduce((n, x) => n + countAll(x), 0) : 1 + (c.components ? countAll(c.components) : 0) + (c.accessory ? 1 : 0));
const pageOf = (components) => { const m = /(\d+)\s*\/\s*(\d+)/.exec(JSON.stringify((components || []).filter(c => c.type === 1).map(r => (r.components || []).map(b => b.label || '')))); return m ? Number(m[2]) : 1; };
function botLookView(doc, kind, page = 0, nowMs = Date.now()) {
    const key = ['nd', 'rd', 'cal'].includes(kind) ? kind : 'nd';
    const cmd = require('../../../bot/clients').publicClient()?.commands?.get(key === 'cal' ? 'calendar' : 'draws');
    if (!cmd?.buildContainer) return listView(doc, key, 0);
    const at = previewNow(doc, nowMs);
    const pd = previewDoc(doc);
    let pg = Math.max(0, Number(page) || 0), pages, drawn;
    try {
        if (key === 'cal') {
            // /calendar's timeline pages in pager order: New Draws, Returning Draws (page 4 since 2026-12-10 02:45 EST), Events, Modes. It walked pages 0-2 and so never showed Returning once that became its own page.
            const CAL_PAGES = [0, cmd.RETURNING_PAGE ?? 4, 1, 2];
            pages = CAL_PAGES.length; pg = Math.min(pg, pages - 1);
            drawn = cmd.buildContainer(pd, CAL_PAGES[pg], undefined, true, 'all', undefined, { nowMs: at });
        } else {
            const first = cmd.buildContainer(pd, key === 'nd' ? 'new' : 'returning', 0, undefined, true, key === 'nd' ? 1 : 2, { nowMs: at });
            pages = pageOf(first[0]?.components);
            pg = Math.min(pg, pages - 1);
            drawn = pg ? cmd.buildContainer(pd, key === 'nd' ? 'new' : 'returning', pg, undefined, true, key === 'nd' ? 1 : 2, { nowMs: at }) : first;
        }
    } catch (e) { console.error('season panel: staged preview failed, showing the list:', e.message); return listView(doc, key, 0); }
    const container = drawn?.[0];
    if (!container?.components) return listView(doc, key, 0);
    const startAt = doc?.draft?.bpStart ? Math.floor(new Date(doc.draft.bpStart).getTime() / 1000) : null;
    const when = startAt && at > nowMs ? `on <t:${startAt}:F>, when the season starts` : 'right now';
    const nav = [
        { type: 14, spacing: 1, divider: true },
        text(`-# ${emojis.mngInfo} **Staged, not live.** Shown as players will see it ${when}. Its buttons are off here.`),
        ...(pages > 1 ? [row(arrow(['lv', key, pg - 1], 'left', pg === 0), counter(['pgv', key], `Page ${pg + 1} / ${pages}`), arrow(['lv', key, pg + 1], 'right', pg === pages - 1))] : []),
        row(btn(['view', 'draft'], 'Back', emojis.returnArrow), btn(['ls', key, 0], 'Compact List', emojis.collapse)),
    ];
    let body = stripControls(container.components);
    const out = [{ ...container, components: [...body, ...nav] }];
    if (countAll(out) > 40) return listView(doc, key, 0);
    return out;
}

// ---------- in-place confirms ---------- What Promote swaps, field by field: the live value struck through, then the staged one. Comparing the strings tells the admin what really moves.
const oneLine = (title, end, tbd, start) => `${title}, ${whenLine(start, end, tbd)}`;
function promoteConfirm(doc) {
    const d = doc?.draft || {};
    const c = counts(doc);
    const live = { nd: (doc.newDraws || []).length, rd: (doc.returningDraws || []).length, cal: (doc.calendar || []).length };
    const lines = [`**Season:** ~~${doc.currentSeasonTitle || 'not set'}~~ → ${d.currentSeasonTitle || '*(not set)*'}`];
    for (const [label, key] of PARTS()) {
        const was = oneLine(doc[`${key}Title`] || label, doc[`${key}End`], doc[`${key}EndTBD`], doc[`${key}Start`]);
        const now = oneLine(d[`${key}Title`] || label, d[`${key}End`], d[`${key}EndTBD`], d[`${key}Start`]);
        lines.push(`**${label}:** ${was === now ? 'unchanged' : `~~${was}~~ → ${now}`}`);
    }
    lines.push(`**Draws:** ~~${live.nd} New, ${live.rd} Returning~~ → ${c.nd} New, ${c.rd} Returning`, `**Calendar:** ~~${plural(live.cal, 'event')}~~ → ${plural(c.cal, 'event')}`);
    // What the draft has not staged, named before the Yes (the lead, 2026-11-07 21:19 EST, click-testing a dev draft with no title and no end dates): promoting copies the draft as it is, so a gap here becomes a gap on /season end and /calendar.
    const missing = [...(d.currentSeasonTitle ? [] : ['the season title']), ...PARTS().filter(([, key]) => !d[`${key}End`] && !d[`${key}EndTBD`]).map(([label]) => `the ${label} end`)];
    if (missing.length) lines.push('', `${emojis.warn} **Not staged:** ${missing.join(', ')}. Promoting now leaves ${missing.length === 1 ? 'it' : 'them'} blank for players.`);
    const gap = gapLine(d);
    if (gap) lines.push(gap.trim());
    return panel([
        text(`${crumb('Next Season Draft', 'Promote')}\n### ${emojis.warn} Promote the staged draft to live?\n-# Players see this at once. The draft is cleared. Every change is recorded in /bot analytics › Changes.`),
        SMALL(),
        text(lines.join('\n').slice(0, 3800)),
        BIG(),
        row(btn('promoteok', 'Yes, Promote', emojis.checkmark, 3), btn(['view', 'draft'], 'Cancel', emojis.returnArrow)),
    ]);
}
// The Promote pop-up (2026-11-08 12:09 EST, Harkirat, 2026-11-08 11:52 EST: "the \"promote to live\" button should open a pop-up with 2 options for me to select: promote to live right now or auto promote on BP start date/time"). One choice: now, or at the Battle Pass start (only offered while that start is still ahead). Its label line carries what would go live; the Not staged warnings sit on the draft view and the Needs a look card.
function promoteModal(doc, nowMs = Date.now()) {
    const d = doc?.draft || {};
    const c = counts(doc);
    const start = d.bpStart ? new Date(d.bpStart) : null;
    const later = start && start.getTime() > nowMs;
    const when = later ? `${start.toISOString().slice(0, 16).replace('T', ' ')} UTC` : '';
    const options = [
        ...(later ? [{ label: 'Auto-promote at the Battle Pass start', value: 'auto', description: when, default: true }] : []),
        { label: 'Promote to live right now', value: 'now', description: 'Players see it at once', default: !later },
    ];
    const what = `${d.currentSeasonTitle || 'Untitled season'} · ${c.nd} New, ${c.rd} Returning, ${c.cal} calendar`;
    return { title: 'Promote to Live', custom_id: ID('promm'), components: [{ type: 18, label: 'When should it go live?', description: what.slice(0, 100), component: require('../../../utils/formChoice').asChoice({ type: 3, custom_id: 'when', required: true, options }) }] };
}
// The review before Promote to Live (2026-11-11 21:40 EST, Harkirat: "this is something the season draft should have brought up to me before it went live, for me to review. infact the promote didn't even give ANY confirmation"). Nothing goes live from here until Promote Now (the old promoteok) or Auto-Promote (autoon). `review` is utils/promoteReview.js promoteReview(doc, { catalog }); each finding sits beside its fix, and an empty section is left out.
function promoteReviewView(doc, review, nowMs = Date.now()) {
    const d = doc?.draft || {};
    const c = counts(doc);
    const r = review || { carried: [], twins: [], seam: [], noEnd: [], index: [] };
    const look = needsLookItems(doc);
    const names = (l, max = 6) => (l.length > max ? `${l.slice(0, max).join(', ')} and ${l.length - max} more` : l.join(', '));
    const start = d.bpStart ? new Date(d.bpStart) : null;
    const later = start && start.getTime() > nowMs;
    const ts = start ? Math.floor(start.getTime() / 1000) : null;
    const section = (line, fix) => (fix ? { type: 9, components: [text(line.slice(0, 900))], accessory: fix } : text(line.slice(0, 900)));
    const calFix = (n) => btn(['dc', 0, `r${n}`], 'Edit Calendar', emojis.calendar);
    const body = [];
    const carriedNames = [...new Set(r.carried.map(x => x.title))];
    if (carriedNames.length) body.push(text(`${emojis.mngInfo} **Carried over at Promote** · still running when the season starts, so they stay live:\n-# ${names(carriedNames, 12)}`.slice(0, 900)));
    if (r.twins.length) body.push(section(`${emojis.warn} **Looks like the same thing twice**\n${r.twins.slice(0, 6).map(([a, b]) => `- ${a} · ${b}`).join('\n')}${r.twins.length > 6 ? `\n-# and ${r.twins.length - 6} more` : ''}`, calFix(1)));
    if (r.seam.length) body.push(section(`${emojis.warn} **Ends a day off the Battle Pass** (${r.seam[0].bpEnd})\n${r.seam.slice(0, 6).map(s => `- ${s.title} · ends ${s.end}`).join('\n')}`, calFix(2)));
    if (r.noEnd.length) body.push(section(`${emojis.warn} **No end date, not All Season**\n-# ${names(r.noEnd)}`, calFix(3)));
    if (r.index.length) body.push(section(`${emojis.warn} **Differs from the draw index**\n${r.index.slice(0, 6).map(x => `- ${x.title} · ${x.what.join(' and ')}`).join('\n')}`, { type: 2, style: 2, label: 'Draw Index', custom_id: 'mng_dr|ix', emoji: emojis.parseEmoji(emojis.drawIndex || emojis.database) }));
    if (look.length) body.push(section(`${emojis.warn} **Needs a Look · ${look.length}**\n-# ${look.slice(0, 3).map(i => i.text).join(' · ').slice(0, 400)}${look.length > 3 ? ' · …' : ''}`, btn('look', 'Needs a Look', emojis.warn)));
    if (!body.length) body.push(text(`${emojis.checkmark} **Nothing to review.** Everything checked is ready.`));
    return panel([
        text(`${crumb('Next Season Draft', 'Review')}\n## ${(carriedNames.length || r.twins.length || r.seam.length || r.noEnd.length || r.index.length || look.length) ? emojis.warn : emojis.checkmark} Review before Promote\n-# ${d.currentSeasonTitle || 'Untitled season'} · ${c.nd} New, ${c.rd} Returning, ${c.cal} calendar${carriedNames.length ? ` · ${carriedNames.length} carried over` : ''}`),
        ...(ts ? [text(`-# ${later ? 'Battle Pass starts' : 'Battle Pass started'} <t:${ts}:F> · <t:${ts}:R>`)] : []),
        BIG(),
        ...body,
        BIG(),
        text('-# Nothing goes live until you press Promote Now.'),
        row(btn(['view', 'draft'], 'Back', emojis.returnArrow), ...(later ? [btn('autoon', 'Auto-Promote at the Start', emojis.timestamp || emojis.mngInfo, 1)] : []), btn('promoteok', 'Promote Now', emojis.checkmark, 3)),
    ]);
}
function discardConfirm(doc) {
    const d = doc?.draft || {};
    const c = counts(doc);
    const lines = [
        `**Title:** ${d.currentSeasonTitle || '*(not set)*'}`,
        '**Deadlines:** Battle Pass, Ranked and DMZ titles and dates',
        `**Draws:** ${c.nd} New, ${c.rd} Returning`,
        `**Calendar:** ${plural(c.cal, 'event')}`,
        ...(c.news ? [`**News items:** ${c.news}`] : []),
        ...(c.carried ? [`**Carried over:** ${c.carried}`] : []),
    ];
    return panel([
        text(`${crumb('Next Season Draft', 'Discard')}\n### ${emojis.warn} Discard the staged draft?\n-# This erases everything staged for next season. What is live is untouched. Every change is recorded in /bot analytics › Changes.`),
        SMALL(),
        text(`Erased:\n${lines.join('\n')}`.slice(0, 3800)),
        BIG(),
        row(btn('discardok', 'Yes, Discard', emojis.deleteBin, 4), btn(['view', 'draft'], 'Cancel', emojis.returnArrow)),
    ]);
}

// A result: `### ✅ …` / `### ⚠️ …` with Back and Home.
function resultView({ crumbs = [], title, body = [], ok = true, back = ['view', 'draft'], backLabel = 'Back', extraButtons = [] }) {
    return panel([
        ...(crumbs.length ? [text(crumb(...crumbs))] : []),
        text(`### ${ok === 'warn' ? emojis.warn : ok ? emojis.checkmark : emojis.cross} ${title}`),
        ...(body.length ? [SMALL(), text(body.join('\n').slice(0, 3800))] : []),
        BIG(),
        // Home only when Back is not Home already (2026-11-11 21:33 EST): Promote's result has Back = Live Season = `view|live`, Home's own id, and Discord refused the duplicate custom_id, so the promote went live and its result never drew. Harkirat saw "literally nothing" after Promote on prod; reproduced on the dev bot (50035 COMPONENT_CUSTOM_ID_DUPLICATED). The other panels' resultView already had this guard.
        row(...extraButtons, btn([].concat(back), backLabel, emojis.returnArrow), ...([].concat(back).join('|') === 'view|live' ? [] : [homeBtn()])),
    ]);
}

module.exports = { promoteReviewView, unstagedCalendarLines, needsLookItems, ID, PAGE, row, text, btn, panel, homeBtn, plural, whenLine, stamp, seasonRows, counts, newsRows, calendarDrawsWithoutDraw, isStaged, pageView, listView, botLookView, previewDoc, needsLook, needsLookView, origin, draftDrawsView, draftDrawModal, draftRemoveModal, promoteConfirm, promoteModal, discardConfirm, resultView };
