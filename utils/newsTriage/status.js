// utils/newsTriage/status.js -- the one live status message in #news-distill (news-live-status, 2026-12-06 22:25 EST). Harkirat, 2026-12-06 22:17 EST: "i've never looked at it due it being so overwhelming and confusing". Measured first: 62 cards on prod in 30 days and not one dismissed or undone; a single 10-draw #leaks post made a card of 48 lines and 13 buttons that named each draw three times. He picked C over a daily digest and shorter cards: ONE message, pinned and edited in place, that answers "does anything need me?", with the per-post cards moved into a thread under it and a ping only when something needs him.
//
// Pure Components V2 JSON, so scripts/newsTriage.test.js can count its components and characters. The pipeline (refreshStatus) gathers `s` and edits the message; nothing here reads the database.
const emojis = require('../emojiMap');

const ACCENT = 0x3A5068; // the cards' Slate Harbor (/calendar's accent): the same data
const ts = d => Math.floor(new Date(d).getTime() / 1000);
const listNames = (rows, n = 3) => rows.slice(0, n).join(', ') + (rows.length > n ? ` +${rows.length - n}` : '');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// The season checks, each [passes, what to do]. The labels say what is missing in a few words and a count, never the full list of names: the old briefing's lists ("+16", "+21") were most of what made it unreadable. Names stay in /manage and on the cards.
function seasonChecks(r, now = new Date()) {
    const n = k => (r[k] || []).length;
    return [
        [r.title, 'No season title yet'],
        [r.bpStart, 'No battle pass start'],
        [r.bpEnd && r.bpEnd !== 'TBD' && !r.bpEndPrefill, r.bpEndPrefill ? 'Battle pass end: confirm it in game at launch' : 'No battle pass end'],
        [r.ranked, 'Ranked season not set'],
        [r.dmz, 'DMZ season not set'],
        [!r.noEmoji, 'Season emoji (yours to upload)'],
        [!r.noBanners, 'The 3 /calendar banners (yours)'],
        [!n('pendingPicture'), `${plural(n('pendingPicture'), 'draw')} need${n('pendingPicture') === 1 ? 's' : ''} a picture`],
        [!n('noPriceType'), `${plural(n('noPriceType'), 'draw')} need${n('noPriceType') === 1 ? 's' : ''} a price type`],
        [!n('crossPage'), `On two /calendar pages: ${listNames(r.crossPage || [])}`],
        // A count, not the pairs: each pair is two long names, and four of them filled the list on the dev bot (2026-12-06 22:31 EST). The briefing's old full list is gone; the pairs are in the draft.
        [!n('lookAlikes'), `${plural(n('lookAlikes'), 'pair')} of draws might be the same draw`],
        [!n('lookAlikeRows'), `${plural(n('lookAlikeRows'), 'pair')} of calendar rows might be the same item`],
        // Reads start ten days before the season, so earlier the official calendar is not a failing check (2026-12-06 21:03 EST).
        [!r.official || r.official.readDay || (r.startsAt && new Date(r.startsAt).getTime() - now.getTime() > 10 * 24 * 60 * 60 * 1000), r.official && !r.official.found ? 'Official calendar not found yet' : 'Official calendar not read yet'],
    ];
}

// Everything that waits on him, one short line each. A season check, a live row the news says is wrong, draws the index lacks, a followed channel gone quiet.
function needsYou(s, now = new Date()) {
    const out = [];
    if (s.readiness) for (const [pass, label] of seasonChecks(s.readiness, now)) if (!pass) out.push(label);
    if ((s.fixes || []).length) out.push(`The bot may have wrong dates: ${listNames(s.fixes.map(f => f.name))}`);
    if ((s.liveItems || []).length) out.push(`${plural(s.liveItems.length, 'item')} to add to the live bot (pick below)`);
    if ((s.unindexed || []).length) out.push(`Not in the draw index: ${listNames(s.unindexed.map(x => x.name))}`);
    for (const c of s.channels || []) if (c.stale) out.push(`#${c.name}: no post ${c.lastAt ? `since <t:${ts(c.lastAt)}:R>` : 'seen yet'}`);
    return out;
}

const dayTag = d => { const x = new Date(d); return `${WEEKDAYS[x.getUTCDay()]} ${MONTHS[x.getUTCMonth()]} ${x.getUTCDate()}`; };
function changeLine(c) {
    const parts = [];
    if (c.added) parts.push(`${c.added} added`);
    if (c.updated) parts.push(`${c.updated} updated`);
    if (c.removed) parts.push(`${c.removed} removed`);
    const what = parts.join(', ') || 'checked';
    const link = c.cardUrl ? ` [card](<${c.cardUrl}>)` : '';
    return `-# ${dayTag(c.at)} · ${c.source} · ${what}${c.undone ? ' · undone' : ''}${link}`;
}

// s: { readiness, fixes, unindexed, channels, liveItems:[{cardId,index,name,label}], changes:[{cardId,at,source,added,updated,removed,undone,cardUrl}], skipKinds, skipped:[{channelId,messageId,source,reason,at}], stats, updatedAt }
function buildStatus(s, { now = new Date() } = {}) {
    const r = s.readiness;
    const head = r?.title
        ? `### ${emojis.news} ${r.title}${r.startsAt ? ` · starts <t:${ts(r.startsAt)}:R>` : ''}`
        : `### ${emojis.news} News · no next season staged yet`;
    const st = s.stats || {};
    const sub = `-# Updated <t:${ts(s.updatedAt || now)}:R>${st.reads ? ` · ${plural(st.reads, 'post')} read today ($${(st.costUsd || 0).toFixed(3)})` : ''}`;
    const top = [head, sub];
    if (r) {
        const checks = seasonChecks(r, now);
        const passed = checks.filter(([p]) => p).length;
        const bar = '▰'.repeat(passed) + '▱'.repeat(checks.length - passed);
        top.push(`**${passed} of ${checks.length} ready** ${bar}`, `-# ${plural(r.calendar, 'calendar row')} · ${plural(r.draws, 'draw')}${(r.noEnd || []).length ? ` · ${r.noEnd.length} with no end date yet` : ''}`);
    }
    const parts = [{ type: 10, content: top.join('\n') }, { type: 14, spacing: 1, divider: true }];

    const needs = needsYou(s, now);
    parts.push({ type: 10, content: needs.length ? [`**Needs you** (${needs.length})`, ...needs.slice(0, 12).map(x => `- ${emojis.warn} ${x}`), needs.length > 12 ? `-# +${needs.length - 12} more` : ''].filter(Boolean).join('\n') : `${emojis.checkmark} **Nothing needs you right now.**` });
    // Live items open their /manage box straight from here (the box's own submit writes). One dropdown instead of a button per item per card.
    const live = (s.liveItems || []).slice(0, 25);
    if (live.length) parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|stgo', placeholder: 'Open a box for the live bot…', options: live.map(x => ({ label: String(x.name).slice(0, 100), value: `${x.cardId}:${x.index}`, description: String(x.label || '').slice(0, 100) })) }] });

    const changes = s.changes || [];
    if (changes.length) {
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: [`**Latest changes to the draft**${s.threadUrl ? ` · [every card](<${s.threadUrl}>)` : ''}`, ...changes.slice(0, 5).map(changeLine)].join('\n') });
        const undoable = changes.filter(c => !c.undone).slice(0, 25);
        if (undoable.length) parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|stundo', placeholder: 'Undo a change…', options: undoable.map(c => ({ label: `${dayTag(c.at)} · ${c.source}`.slice(0, 100), value: String(c.cardId), description: changeLine(c).replace(/^-# [^·]+· [^·]+· /, '').replace(/ \[card\].*$/, '').slice(0, 100) })) }] });
    }

    parts.push({ type: 14, spacing: 1, divider: true });
    // Which kinds are never drafted (his pick 3, 2026-11-05), moved here from the daily briefing.
    if (Array.isArray(s.skipKinds)) {
        const { KIND_GROUPS } = require('./draftMerge');
        parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|kinds', placeholder: 'Kinds never drafted…', min_values: 0, max_values: Object.keys(KIND_GROUPS).length, options: Object.entries(KIND_GROUPS).map(([k, g]) => ({ label: g.label, value: k, default: s.skipKinds.includes(k) })) }] });
    }
    const skipped = (s.skipped || []).slice(0, 25);
    if (skipped.length) parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|make', placeholder: `Make a card from a skipped post (${s.skipped.length})…`, options: skipped.map(e => ({ label: `#${e.source || 'news'} · ${dayTag(e.at || now)}`.slice(0, 100), value: `${e.channelId}:${e.messageId}`, description: String(e.reason || '').slice(0, 100) })) }] });
    return require('./card').fitText([{ type: 17, accent_color: ACCENT, components: parts }]);
}

module.exports = { buildStatus, needsYou, seasonChecks, changeLine };
