// utils/newsTriage/card.js -- the card Dioreo Admin posts in #news-distill for a news post, and the daily skipped list (news-channel-triage, built 2026-11-04 20:02 EST). Pure Components V2 JSON, so scripts/newsTriage.test.js can count its components and measure its custom ids.
//
// Every button opens a /manage box he already uses (handlers/news.js); nothing on the card writes anything. Ids are `news|go|<card id>|<item>`, `news|dismiss|<card id>` and `news|make` (the skipped list's dropdown).
const emojis = require('../emojiMap');

const ACCENT = 0x3A5068; // /calendar's Slate Harbor: the card is about the calendar's data (.claude/rules/rendering-and-ui.md)
// Eight items fit: text, row and button are three components each, and the frame takes about nine of Discord's 40 (scripts/newsTriage.test.js pins eight rich items under 40 components and 4,000 characters). It was five until 2026-11-04 22:09 EST, which hid three of eight playlists in CODM's own season post and three of eight draws in a #leaks roundup with no way to open them.
const MAX_ITEMS = 8;
const SPACERS_UP_TO = 5;

function kindLabel(item) {
    if (item.action === 'fix') return 'Dates changed';
    if (item.kind === 'season') return item.part && item.part !== 'main' ? `Next season · ${item.part}` : 'Next season';
    if (item.change === 'cancelled') return 'Cancelled';
    if (item.change === 'changed') return 'Changed';
    if (item.kind === 'draw') return item.drawType === 'returning' ? 'Returning draw' : 'New draw';
    return { event: 'Event', mode: 'Playlist or mode', patch: 'Patch notes' }[item.kind] || 'Info';
}
function kindEmoji(item) {
    if (item.kind === 'draw') return item.drawType === 'returning' ? emojis.returningDraws : emojis.newDraws;
    return { event: emojis.events, mode: emojis.modes, patch: emojis.patchNotes }[item.kind] || emojis.mngInfo;
}
function buttonLabel(item) {
    if (item.action === 'draw') return item.where === 'draft' ? 'Add to Next Season Draft' : (item.drawType === 'returning' ? 'Add Returning Draw' : 'Add New Draw');
    if (item.action === 'calendar') return item.where === 'draft' ? 'Add to Draft Calendar' : (item.kind === 'mode' ? 'Add Mode' : 'Add Event');
    if (item.action === 'patch') return 'Open Add to Patch Notes';
    if (item.action === 'season') return 'Set Next Season Title & Start';
    if (item.action === 'fix') return 'Fix the dates on the bot';
    return null;
}
const ts = d => Math.floor(new Date(d).getTime() / 1000);
// Discord refuses a whole message over 4,000 characters of text (2026-11-05 15:35 EST: a card with eight live items and twenty draft lines measured 6,073). Every builder ends here: the longest text block is cut at a line boundary, with a note, until the total fits.
const TEXT_BUDGET = 3900;
function fitText(components, budget = TEXT_BUDGET) {
    const texts = []; const walk = list => (list || []).forEach(c => { if (c.type === 10) texts.push(c); walk(c.components); });
    walk(components);
    let total = texts.reduce((n, t) => n + t.content.length, 0);
    let guard = 50;
    while (total > budget && guard-- > 0) {
        const t = texts.reduce((a, b) => (b.content.length > a.content.length ? b : a));
        const keep = Math.max(120, t.content.length - (total - budget) - 40);
        const cut = t.content.slice(0, keep); const nl = cut.lastIndexOf('\n');
        const next = `${nl > 60 ? cut.slice(0, nl) : cut}\n-# …cut to fit Discord`;
        total -= t.content.length - next.length; t.content = next;
        if (next.length >= keep + 40) break;
    }
    return components;
}

// A day-only date is written out in UTC, not as a Discord timestamp: every admin date is 00:00 UTC (.claude/rules/design-decisions.md), and <t:…:D> showed Nov 17 as Nov 16 to a viewer west of UTC (seen on the dev bot, 2026-11-04 20:14 EST).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = d => { const x = new Date(d); return `${MONTHS[x.getUTCMonth()]} ${x.getUTCDate()}, ${x.getUTCFullYear()}`; };
const when = d => (new Date(d).getUTCHours() || new Date(d).getUTCMinutes() ? `<t:${ts(d)}:f>` : day(d));

function dateLine(item) {
    const dates = item.start ? `${when(item.start)}${item.end ? ` – ${when(item.end)}` : ''}` : (item.action === 'patch' ? 'No date needed' : 'No date');
    const where = item.where === 'draft' ? 'Next Season Draft' : 'This season';
    const said = item.startText ? ` · post says "${String(item.startText).slice(0, 60)}"` : '';
    return `-# ${dates} · ${where}${said}`;
}

// card: { _id, sourceName, jumpUrl, postedAt, items, dismissed, notes } The draft lines grouped by what happened, each name once (news-live-status, 2026-12-06 22:25 EST): "Added (4): A, B, C, D". A 10-draw post used to list ten lines here, then each draw again with its own button, then again in the draw-index list.
function groupedDraftLines(lines) {
    const groups = { Added: [], Updated: [], Removed: [] }; const other = [];
    for (const l of lines || []) {
        const m = /^(Added|Updated|Removed): \*\*(.+?)\*\*/.exec(l);
        if (m) groups[m[1]].push(m[2] + (/carried over/.test(l) ? ' (carried over)' : '')); else other.push(`- ${l}`);
    }
    return [...other, ...Object.entries(groups).filter(([, v]) => v.length).map(([k, v]) => `- **${k}** (${v.length}): ${v.slice(0, 10).join(', ')}${v.length > 10 ? ` +${v.length - 10}` : ''}`)];
}
const shortDay = d => { const x = new Date(d); return `${MONTHS[x.getUTCMonth()]} ${x.getUTCDate()}`; };
function buildCard(card) {
    const id = String(card._id);
    const head = `### ${emojis.news} #${card.sourceName || 'news'} · <t:${ts(card.postedAt)}:R>`;
    const parts = [{ type: 10, content: head }, { type: 14, spacing: 1, divider: true }];
    // What news triage wrote into the Next Season Draft for this post, with Undo below (2026-11-04 23:59 EST).
    if ((card.draftLines || []).length || (card.draftNotes || []).length) {
        const lines = groupedDraftLines(card.draftLines);
        const notes = (card.draftNotes || []).slice(0, 6).map(n => `-# ${n}`);
        const head2 = (card.draftLines || []).length ? `**${card.draftUndone ? `${emojis.cross} Undone:` : `${emojis.checkmark} In the Next Season Draft:`}**` : '';
        parts.push({ type: 10, content: [head2, ...lines, ...notes].filter(Boolean).join('\n').slice(0, 1800) });
        if ((card.items || []).length) parts.push({ type: 14, spacing: 1, divider: true });
    }
    // Items the auto-draft already wrote are named in the lines above; listing them again, each with an Add button that would add a second row, was most of a long card. Only items that still wait on a box are shown, one line each.
    const all = (card.items || []).map((item, i) => ({ item, i }));
    const shownAll = card.draftChangeId ? all.filter(({ item }) => item.where !== 'draft') : all;
    const items = shownAll.slice(0, MAX_ITEMS);
    items.forEach(({ item, i }, k) => {
        const dates = item.start ? `${shortDay(item.start)}${item.end ? ` – ${shortDay(item.end)}` : ''}` : '';
        const warnings = (item.warnings || []).filter(w => !/^Expected, not confirmed/.test(w));
        const expected = (item.warnings || []).length !== warnings.length;
        const lines = [`${kindEmoji(item)} **${item.name}** · ${kindLabel(item)}${dates ? ` · ${dates}` : ''}${item.where === 'draft' ? ' · next season' : ''}${item.doubleCP ? ' · 2X CP' : ''}${expected ? ' · expected' : ''}`];
        for (const w of warnings) lines.push(`-# ${emojis.warn} ${w}`);
        parts.push({ type: 10, content: lines.join('\n').slice(0, 1800) });
        const label = buttonLabel(item);
        if (label) {
            const opened = item.state === 'opened';
            parts.push({ type: 1, components: [{ type: 2, style: opened ? 2 : 1, label: opened ? `${label} (opened)` : label, custom_id: `news|go|${id}|${i}`, disabled: Boolean(card.dismissed) }] });
        }
        if (k < items.length - 1 && items.length <= SPACERS_UP_TO) parts.push({ type: 14, spacing: 1, divider: false });
    });
    if (shownAll.length > items.length) parts.push({ type: 10, content: `-# ${shownAll.length - items.length} more items in the post are not shown.` });
    for (const note of card.notes || []) parts.push({ type: 10, content: `-# ${note}` });
    // The draw index (indexStatus.js): which of the post's draws are indexed, and one button to add the rest from their posters (the owner's Upload Draws, his own pictures, never the post's). One line, not one per draw (news-live-status): the names the index lacks, and the button.
    const missing = require('./indexStatus').needsAdding(card.index).map(x => x.name);
    if (missing.length) {
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: `-# ${emojis.warn} Not in the draw index: ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ` +${missing.length - 6}` : ''}` });
        if (!card.dismissed) parts.push({ type: 1, components: [{ type: 2, style: 2, label: 'Add to Draw Index', custom_id: `news|ixadd|${id}`, emoji: emojis.parseEmoji(emojis.plus) }] });
    }
    parts.push({ type: 14, spacing: 2, divider: true });
    if (card.dismissed) parts.push({ type: 10, content: `-# ${emojis.cross} **Dismissed**` });
    const row = card.jumpUrl ? [{ type: 2, style: 5, label: 'Open Post', url: card.jumpUrl }] : [];
    if (card.draftChangeId && !card.draftUndone) row.push({ type: 2, style: 4, label: 'Undo Draft Changes', custom_id: `news|undo|${id}`, emoji: emojis.parseEmoji(emojis.keep) });
    if (!card.dismissed) row.push({ type: 2, style: 2, label: 'Dismiss', custom_id: `news|dismiss|${id}` });
    if (row.length) parts.push({ type: 1, components: row });
    return fitText([{ type: 17, accent_color: ACCENT, components: parts }]);
}

// The once-a-day list of posts that got no card. entries: [{ title, reason, jumpUrl, channelId, messageId }]
function buildSkippedList(entries, { dayLabel = 'the last day' } = {}) {
    const shown = entries.slice(0, 20);
    const lines = shown.map(e => `- [${(e.title || 'Untitled post').replace(/[[\]]/g, '').slice(0, 80)}](${e.jumpUrl}) · ${e.reason}`);
    const more = entries.length > shown.length ? `\n-# +${entries.length - shown.length} more` : '';
    const parts = [
        { type: 10, content: `### ${emojis.news} Skipped in ${dayLabel}\n-# ${entries.length} post${entries.length === 1 ? '' : 's'} got no card` },
        { type: 14, spacing: 1, divider: true },
        { type: 10, content: (lines.join('\n') + more).slice(0, 3500) || '-# Nothing skipped.' },
    ];
    const options = entries.slice(0, 25).map(e => ({ label: (e.title || 'Untitled post').slice(0, 100), value: `${e.channelId}:${e.messageId}`, description: String(e.reason).slice(0, 100) }));
    if (options.length) parts.push({ type: 14, spacing: 1, divider: true }, { type: 1, components: [{ type: 3, custom_id: 'news|make', placeholder: 'Make a card from one of these…', options }] });
    return [{ type: 17, accent_color: ACCENT, components: parts }];
}

// The daily briefing (2026-11-05 11:07 EST, Harkirat: "put yourself in my eyes… what info do I NEED and want to KNOW?"). One message at 00:05 UTC answering, in order: did it work and what did it cost; is the Next Season Draft ready, and what is missing; what on the live bot does the news say is wrong; is each followed channel still delivering; and what it skipped (with Make a card). Pure, so the test counts its components and characters.
const listNames = (rows, n = 5) => rows.slice(0, n).join(', ') + (rows.length > n ? ` +${rows.length - n}` : '');
function buildBriefing(b, { dayLabel } = {}) {
    const ok = emojis.checkmark; const warn = emojis.warn;
    const s = b.stats || {};
    const label = dayLabel || (b.since ? `Since <t:${Math.floor(new Date(b.since).getTime() / 1000)}:R>` : 'Since the last briefing');
    const parts = [{ type: 10, content: `### ${emojis.news} News briefing\n-# ${label}: ${s.reads || 0} post${s.reads === 1 ? '' : 's'} read by the AI ($${(s.costUsd || 0).toFixed(3)}) · ${s.carded || 0} card${s.carded === 1 ? '' : 's'} · ${s.drafted || 0} draft row${s.drafted === 1 ? '' : 's'} written${s.failures ? ` · ${warn} ${s.failures} failed read${s.failures === 1 ? '' : 's'}` : ''}` }];
    const r = b.readiness;
    if (r) {
        const mark = (v, label) => `${v ? ok : warn} ${label}`;
        const lines = [`**Next Season Draft**${r.title ? `: ${r.title}` : ''}`,
            `- ${mark(r.title, r.title ? 'Title' : 'No title yet')} · ${mark(r.bpStart, r.bpStart ? `Starts ${r.bpStart}` : 'No start date')} · ${mark(r.bpEnd, r.bpEnd ? `Ends ${r.bpEnd}` : 'No end date')}`,
            `- Ranked: ${r.ranked || `${warn} not set`} · DMZ: ${r.dmz || `${warn} not set`}`,
            `- ${r.calendar} calendar row${r.calendar === 1 ? '' : 's'} · ${r.draws} draw${r.draws === 1 ? '' : 's'} (${r.fromNews} written by news triage)`];
        if (r.noImage.length) lines.push(`- ${warn} No draw image yet: ${listNames(r.noImage)}`);
        if (r.noEnd.length) lines.push(`- ${warn} No end date: ${listNames(r.noEnd)}`);
        if (r.leakOnly.length) lines.push(`- Expected, not confirmed yet: ${listNames(r.leakOnly)}`);
        if ((r.undated || []).length) lines.push(`- ${warn} No post has dated these yet (they sit on the season start): ${listNames(r.undated)}`);
        if ((r.stillRunning || []).length) lines.push(`- ${warn} Live with no end date, may run into next season: ${listNames(r.stillRunning)}`);
        // The season checklist (season-auto-draft, 2026-12-06 20:00 EST; spec § What he sees): only what fails, plus how many pass, so the briefing stays under Discord's 4,000 characters.
        const checks = [
            [r.title, 'Season title'], [r.bpStart, 'Battle Pass start'], [r.bpEnd && r.bpEnd !== 'TBD' && !r.bpEndPrefill, r.bpEndPrefill ? 'Battle Pass end pre-filled from the Ranked end: confirm it in-game at launch' : 'Battle Pass end'],
            [r.ranked, 'Ranked season'], [r.dmz, 'DMZ season'], [!r.noEmoji, 'Season emoji (yours to upload)'], [!r.noBanners, 'The 3 /calendar banners (yours; the live ones stay until then)'],
            [!(r.pendingPicture || []).length, `Draws waiting for a picture: ${listNames(r.pendingPicture || [])}`], [!(r.noPriceType || []).length, `Draws with no price type: ${listNames(r.noPriceType || [])}`],
            [!(r.crossPage || []).length, `On two /calendar pages: ${listNames(r.crossPage || [])}`],
            [!(r.lookAlikes || []).length, `Might be one draw (check, then remove the extra): ${listNames(r.lookAlikes || [], 3)}`],
            [!(r.lookAlikeRows || []).length, `Might be one calendar item under two names: ${listNames(r.lookAlikeRows || [], 3)}`],
            // Reads start ten days before the season, so earlier the official calendar is not a failing check (2026-12-06 21:03 EST).
            [!r.official || r.official.readDay || (r.startsAt && new Date(r.startsAt).getTime() - Date.now() > 10 * 24 * 60 * 60 * 1000), r.official && !r.official.found ? 'Official calendar not found yet' : 'Official calendar not read yet'],
        ];
        const failing = checks.filter(([pass]) => !pass);
        lines.push(`**Season checklist**: ${checks.length - failing.length} of ${checks.length} pass${failing.length ? ' · needs your eyes:' : ''}`, ...failing.map(([, label]) => `- ${warn} ${label}`));
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: lines.join('\n').slice(0, 1900) });
    }
    if ((b.fixes || []).length) {
        const lines = [`**The bot may be wrong about** (${b.fixes.length})`, ...b.fixes.slice(0, 6).map(f => `- ${f.name}: ${f.text}`)];
        if (b.fixes.length > 6) lines.push(`-# +${b.fixes.length - 6} more on their cards`);
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: lines.join('\n').slice(0, 1000) });
    }
    if ((b.unindexed || []).length) {
        const lines = [`**Not in the draw index yet** (${b.unindexed.length})`, ...b.unindexed.slice(0, 8).map(x => `- ${x.name}${x.status === 'maybe' ? ` · maybe ${x.title}` : ''}`)];
        if (b.unindexed.length > 8) lines.push(`-# +${b.unindexed.length - 8} more`);
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: lines.join('\n').slice(0, 900) });
    }
    if ((b.channels || []).length) {
        const lines = ['**Watching**', ...b.channels.map(c => `- ${c.stale ? `${warn} ` : ''}#${c.name}: last post ${c.lastAt ? `<t:${Math.floor(new Date(c.lastAt).getTime() / 1000)}:R>` : 'unknown'}`)];
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: lines.join('\n').slice(0, 500) });
    }
    // Which kinds are never drafted, and the dropdown to change it (his pick 3). Every kind is an option; the picked ones are pre-selected.
    if (Array.isArray(b.skipKinds)) {
        const { KIND_GROUPS } = require('./draftMerge');
        const off = b.skipKinds.filter(k => KIND_GROUPS[k]).map(k => KIND_GROUPS[k].label);
        // The dropdown's own chips show the picks, so the line above it only names the control (a list of the same kinds read twice in the first preview).
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: off.length ? '**Never drafted into the Next Season Draft**' : '**Never drafted:** nothing, every kind is drafted' });
        parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|kinds', placeholder: 'Kinds never drafted…', min_values: 0, max_values: Object.keys(KIND_GROUPS).length, options: Object.entries(KIND_GROUPS).map(([k, g]) => ({ label: g.label, value: k, default: b.skipKinds.includes(k) })) }] });
    }
    const entries = b.skipped || [];
    if (entries.length) {
        const lines = entries.slice(0, 12).map(e => `- [${(e.title || 'Untitled post').replace(/[[\]]/g, '').slice(0, 70)}](${e.jumpUrl}) · ${e.reason}`);
        if (entries.length > 12) lines.push(`-# +${entries.length - 12} more`);
        parts.push({ type: 14, spacing: 1, divider: true }, { type: 10, content: (`**Skipped** (${entries.length})\n` + lines.join('\n')).slice(0, 1500) });
        const options = entries.slice(0, 25).map(e => ({ label: (e.title || 'Untitled post').slice(0, 100), value: `${e.channelId}:${e.messageId}`, description: String(e.reason).slice(0, 100) }));
        parts.push({ type: 1, components: [{ type: 3, custom_id: 'news|make', placeholder: 'Make a card from one of these…', options }] });
    }
    return fitText([{ type: 17, accent_color: ACCENT, components: parts }]);
}

// The promote check (his pick 4). r: pipeline.draftReadiness. A tick for what is set, a warning for what is missing, and the step that remains.
function buildPromoteCheck(r, reviewLines = []) {
    const ok = emojis.checkmark; const warn = emojis.warn;
    const good = []; const bad = [];
    (r.title ? good : bad).push(r.title ? `Title: ${r.title}` : 'No season title');
    (r.bpEnd ? good : bad).push(r.bpEnd ? `Battle pass ends ${r.bpEnd}` : 'No battle pass end date (or TBD)');
    (r.ranked ? good : bad).push(r.ranked ? `Ranked: ${r.ranked}` : 'Ranked not set');
    (r.dmz ? good : bad).push(r.dmz ? `DMZ: ${r.dmz}` : 'DMZ not set');
    good.push(`${r.calendar} calendar row${r.calendar === 1 ? '' : 's'}, ${r.draws} draw${r.draws === 1 ? '' : 's'}`);
    if (r.noImage.length) bad.push(`No draw image: ${listNames(r.noImage)}`);
    if (r.noCalendar.length) bad.push(`A draw with no calendar row (no dates on /calendar): ${listNames(r.noCalendar)}`);
    if (r.noEnd.length) bad.push(`No end date: ${listNames(r.noEnd)}`);
    if (r.early.length) bad.push(`Dated before the season starts: ${listNames(r.early)}`);
    if (r.twice) bad.push(`${r.twice} title${r.twice === 1 ? '' : 's'} listed twice`);
    if (r.seamGap) bad.push(`The seasons do not meet: ${r.seamGap}`);
    if (r.leakOnly.length) bad.push(`Expected, not confirmed yet: ${listNames(r.leakOnly)}`);
    if ((r.undated || []).length) bad.push(`No post ever dated these; they will show as starting on day one: ${listNames(r.undated)}`);
    if ((r.stillRunning || []).length) bad.push(`Live with no end date, may run into this season: ${listNames(r.stillRunning)}`);
    // The review Promote opens with (utils/promoteReview.js, 2026-11-11 21:40 EST), posted the day before so he sees it in time.
    for (const line of reviewLines || []) bad.push(line);
    const when = r.startsAt ? `<t:${Math.floor(new Date(r.startsAt).getTime() / 1000)}:R>` : 'soon';
    // With auto-promote set (2026-11-08 12:52 EST) the last step is already scheduled, so the card says so instead of asking him to promote by hand.
    const step = r.autoPromote ? `-# Auto-promote is set: the draft goes live ${when}. Cancel it in /manage → Next Season Draft.` : `-# Check, then Promote to Live from /manage → Next Season Draft once it starts.`;
    const lines = [`### ${emojis.news} Next season starts ${when}`, step, '',
        ...good.map(g => `${ok} ${g}`), ...bad.map(x => `${warn} ${x}`), '', bad.length ? `**${bad.length} thing${bad.length === 1 ? '' : 's'} to look at before promoting.**` : '**Everything checked is ready.**'];
    return fitText([{ type: 17, accent_color: ACCENT, components: [{ type: 10, content: lines.join('\n') }] }]);
}

module.exports = { buildCard, buildSkippedList, buildBriefing, buildPromoteCheck, buttonLabel, kindLabel, fitText, MAX_ITEMS };
