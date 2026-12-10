// ==========================================
// COMMAND: EVENT CALENDAR SCHEDULE
// ==========================================
// ARCHITECTURE: 3 separate pages (Draws / Events / Playlists-Modes), walked by a looping pager with a filter dropdown under it (2026-10-21; it replaced the Draws / Events / Modes buttons) -- see buildCalendarPager and buildFilterRow below. Includes a defensive char-budget safety net per section (SECTION_CHAR_BUDGET) since a bulk-imported list could otherwise overflow a single Text Display's 4000-char cap.

const BOT_EMOJI = require('../utils/emojiMap'); // the bot's own status glyphs, read when the message is sent (bot-wide glyph sweep, 2026-10-20 12:49 EDT)
const { SlashCommandBuilder } = require('discord.js');
const SeasonalData = require('../models/SeasonalData');
const UserPreference = require('../models/UserPreference');
const emojis = require('../utils/emojiMap');
const { getAccentColorForCommand } = require('../utils/accentColor');
const { buildTitleBlock } = require('../utils/titleBlock');
const { seasonEmojiFor, withCaptionEmoji } = require('../utils/seasonEmoji');
const { withShareButton } = require('../utils/shareButton');
const { buildGlobalNavRow } = require('../utils/globalNav');
const { resolveEphemeral } = require('../utils/ephemeral');
const { sendV2Payload } = require('../utils/sendV2Payload');
const { emptyNote } = require('../utils/emptyNote');
const { isSameDrawTitle } = require('../utils/search');
const { buildPaginationRow } = require('../utils/paginationRow');
// ⚠️ REVERTED 2026-08-07 21:30 EDT -- the width-cap fix below (2026-07-31 17:20 EDT, "an uncapped banner was making the whole container render unnecessarily wide on desktop") was built on the assumption that a Discord CDN-hosted banner gets a genuine small-preview/full-resolution-on-click pairing via Discord's own resize proxy. Now that every banner is re-hosted to Cloudinary (see utils/calendarBannerCache.js's 2026-08-07 21:25 EDT fix for why -- Discord CDN links expire), that pairing no longer exists: a Cloudinary-transformed derivative is a genuinely separate, smaller file with no path back to the original, so the cap now also shrinks the ZOOMED view, not just the inline preview. Verified live on the dev bot -- confirmed by Harkirat: "it does work but it has that initial issue we discussed where it will remain in that small size even if someone taps on it. So I'd rather not do the resize." Full width now shows both inline and on zoom; the desktop- width nuisance this was fixing is the smaller cost of the two.

// Repalette (2026-07-12, Section 5 of the batch) -- replaces the old flat 5-color nav-order gradient (Police Blue/Chinese Violet/China Rose/Light Coral/Tumbleweed) with a color chosen per command instead of just its position in a fade. Calendar gets a deep structural blue (schedule/ dependable) -- deliberately NOT a teal-leaning alternative Harkirat considered, so it doesn't sit hue-adjacent to Draw Prices' green two slots over in the nav row. See CLAUDE.md's design-decision- log entry for the full nav-row hue-spread reasoning (cool blue -> plum -> green -> gold -> warm amber, left to right).
const PRESET_ACCENT = 3821672; // Slate Harbor (#3A5068) — 1st nav button (Calendar)

// A Text Display's `content` caps at 4000 characters. Real seasonal calendars are nowhere near this (a season's whole timeline is a few dozen entries at most), so this is a safety net, not a real chunking system -- if a section ever legitimately overflows it, truncate with a "+N more" note rather than risk the whole message failing to send.
const SECTION_CHAR_BUDGET = 3800;
// 🔴 THE PAGE, NOT THE SECTION, IS WHAT DISCORD CAPS (2026-12-09 21:27 EST): the Draws page holds two sections, and Season 11's staged draft measured 1,696 + 3,035 characters, 4,879 with the title, so Discord refused the whole page (COMPONENT_DISPLAYABLE_TEXT_SIZE_EXCEEDED: "5001 characters of text (4,000 at most)" on the dev bot's staged view). Season 10's live page was 2,935, which is why nothing had failed yet. The Draws page's two sections now share this budget; the title, caption and season line fit in the ~250 left.
const PAGE_SECTIONS_BUDGET = 3600;

// An "All Season" event has no fixed end date of its own -- it runs until the Battle Pass ends (see the rangeText logic below), so an ongoing event only counts as "ended" once bpEnd has both been set AND passed. TBD (added 2026-07-31 14:00 EDT, notes follow-up) means the admin explicitly doesn't know the end date yet -- treated as running INDEFINITELY (never "ended"), distinct from "not set yet" (still falls back to the old bpEnd-unset behavior).
//
// A `dateOnly` entry (a draw auto-merged in from newDraws/returningDraws with no explicit calendar row -- see getDrawSectionEntries below) NEVER counts as "ended" (fixed 2026-08-07 13:03 EDT). It used to return `released date <= now`, which conflates RELEASED with ENDED -- a draw released TODAY reads as "ended" the instant its UTC-midnight release timestamp passes, which for any US-timezone viewer is almost immediately. Found live: "Judgment Day - It Goes Two" (released 2026-08-07T00:00:00Z) correctly showed on `/draws` (no filtering there) but silently vanished from `/calendar`'s Draws page under Harkirat's saved `calendarEventFilter: 'active'` preference, even though the data was correct in every array and the synthesis/dedup logic worked exactly as designed -- the filter itself was applying the wrong test. A draw only ever disappears from here when it's actually removed from `newDraws`/`returningDraws` (normally a season rollover), same as `/draws` already behaves with no end-date concept at all -- there is no real "ended" state to detect for a dateOnly entry until the season-expiry feature (`docs/db-deferred-list.md`'s Queued "draws/calendar auto-expire on season end", filed from the notes file) gets built on purpose.
function isEventEnded(event, seasonalDoc, nowMs) {
    if (event.dateOnly) return false;
    if (event.isOngoing) {
        if (seasonalDoc.bpEndTBD) return false;
        return Boolean(seasonalDoc.bpEnd) && new Date(seasonalDoc.bpEnd).getTime() <= nowMs;
    }
    return new Date(event.endDate).getTime() <= nowMs;
}

// 3-section calendar redesign (2026-07-31 12:10/13:30/14:00 EDT). The Draws section auto-merges in anything from newDraws/returningDraws that doesn't already have its own explicit `category: 'draw'` calendar entry -- per Harkirat's own note, a draw with no admin-typed calendar range should still show up here instead of being invisible just because it has no end date. A synthetic entry is tagged `dateOnly: true` so it renders as a single "Releases <date>" line instead of a false date range. Dedup uses `isSameDrawTitle()` (utils/search.js), NOT the generic `fuzzyMatch()` every other search route in this bot uses -- fuzzyMatch requires one full title to be a literal substring of the other, which real same-draw title pairs here routinely fail (extra words, different final word, reworded suffixes); see that function's own header for the real examples this was built against.
//
// Every entry also gets a `drawType` ('new'|'returning') for the New/Returning sub-split below. Synthetic entries know their type directly (they came from one specific array). An EXPLICIT calendar draw entry has no stored new/returning distinction of its own -- inferred the same way dedup works, via isSameDrawTitle against both arrays; an "orphan" explicit entry matching neither (a draw only ever bulk-imported into the calendar, never added to newDraws/returningDraws at all) defaults to 'new' -- arbitrary, but a reasonable default since most calendar-only draws are ones being freshly highlighted for the season.
function getDrawSectionEntries(seasonalDoc) {
    const explicitDraws = seasonalDoc.calendar.filter(e => e.category === 'draw');
    const newDraws = seasonalDoc.newDraws || [];
    const returningDraws = seasonalDoc.returningDraws || [];

    // A row shows its draw's /draws name when the two differ (2026-11-08 12:03 EST, Harkirat: "when a /draws and /calendar name for the exact same draw differ, utilize the /draw's name"); `rowTitle` keeps the stored one.
    const { bestDrawMatch } = require('../utils/search');
    const taggedExplicit = explicitDraws.map(entry => {
        const asNew = bestDrawMatch(newDraws, entry.title);
        const asReturning = asNew ? null : bestDrawMatch(returningDraws, entry.title);
        const drawType = asReturning ? 'returning' : 'new';
        const match = asNew || asReturning;
        return { ...entry, drawType, ...(match?.priceType ? { priceType: match.priceType } : {}), ...(match && match.title !== entry.title ? { title: match.title, rowTitle: entry.title } : {}) };
    });

    const syntheticNew = newDraws
        .filter(draw => !explicitDraws.some(e => isSameDrawTitle(draw.title, e.title)))
        .map(draw => ({ title: draw.title, date: draw.date, dateOnly: true, drawType: 'new', priceType: draw.priceType }));
    const syntheticReturning = returningDraws
        .filter(draw => !explicitDraws.some(e => isSameDrawTitle(draw.title, e.title)))
        .map(draw => ({ title: draw.title, date: draw.date, dateOnly: true, drawType: 'returning', priceType: draw.priceType }));

    return [...taggedExplicit, ...syntheticNew, ...syntheticReturning];
}

// Where an entry stands right now: 'over', 'live', 'soon' or 'tba' (no usable date), with its start and end in ms (end null when it has none: a draw merged in from newDraws/returningDraws, or an All Season event with bpEnd unset or TBD).
function entryState(event, seasonalDoc, nowMs) {
    // A missing date is TBA, never the epoch: `new Date(null)` is 1970, which read as long since live.
    const startMs = event.date ? new Date(event.date).getTime() : NaN;
    let endMs = null;
    if (!event.dateOnly) {
        if (event.isOngoing) endMs = seasonalDoc.bpEndTBD || !seasonalDoc.bpEnd ? null : new Date(seasonalDoc.bpEnd).getTime();
        else if (event.endDate) endMs = new Date(event.endDate).getTime();
    }
    if (!Number.isFinite(startMs)) return { state: 'tba', startMs, endMs };
    if (Number.isFinite(endMs) && endMs <= nowMs) return { state: 'over', startMs, endMs };
    if (nowMs < startMs) return { state: 'soon', startMs, endMs };
    return { state: 'live', startMs, endMs };
}

// The calendar's order (2026-10-21 14:39 EDT, Harkirat: "move finished events to the top of the list in oldest to newest finished order. Active and upcoming sorted similarly as well? Active being \"first to end to last to end order\". Upcoming being \"first to release to last to release\""): finished by when they ended, then live by when they end (one with no end after them, by start), then upcoming by when they start, then any with no date.
const STATE_ORDER = { over: 0, live: 1, soon: 2, tba: 3 };
function compareEntries(seasonalDoc, nowMs) {
    return (a, b) => {
        const x = entryState(a, seasonalDoc, nowMs), y = entryState(b, seasonalDoc, nowMs);
        if (x.state !== y.state) return STATE_ORDER[x.state] - STATE_ORDER[y.state];
        if (x.state === 'soon') return x.startMs - y.startMs;
        if (x.state === 'tba') return 0;
        const ex = Number.isFinite(x.endMs) ? x.endMs : Infinity, ey = Number.isFinite(y.endMs) ? y.endMs : Infinity;
        return ex !== ey ? ex - ey : x.startMs - y.startMs;
    };
}

// A sale or offer row (2026-12-06, split 2026-12-09): an event row with either mark.
const isSaleRow = e => Boolean((e.isSale || e.isOffer) && e.category !== 'draw' && e.category !== 'playlist');
const isDrawEntry = e => e.category === 'draw' || Boolean(e.drawType);

// DOUBLE CP IS ONE EVENT FOR EVERY DRAW (bot-tweaks, 2026-12-10 02:05 EST; Harkirat 2026-12-10 00:48 EST: "notice how it's only stated beside some of the draws? even tho it's still currently active"). Season 11's "2X COD Points Event" row (11/12 - 12/21) is the event; news triage had also flagged three draw rows, so only those wore the mark. While a Double CP row that is not a draw row is live, every live draw wears it. /draw calculator already treated it basket-wide (commands/drawCalculator.js isDoubleCPEventLive).
function doubleCpLive(seasonalDoc, nowMs) {
    return (seasonalDoc.calendar || []).some(e => e.isDoubleCP && e.category !== 'draw' && entryState(e, seasonalDoc, nowMs).state === 'live');
}
function showsDoubleCp(event, seasonalDoc, nowMs, state = entryState(event, seasonalDoc, nowMs).state) {
    if (event.isDoubleCP) return true;
    // Not a Secret Cache: it is earned in play, never bought with CP.
    return isDrawEntry(event) && event.priceType !== 'secretCache' && state === 'live' && doubleCpLive(seasonalDoc, nowMs);
}

// The live or upcoming sale and offer rows tied to one draw (utils/salesOffers.js saleDrawTitle).
function salesForDraw(event, seasonalDoc, nowMs) {
    const { saleDrawTitle } = require('../utils/salesOffers');
    return (seasonalDoc.calendar || []).filter(r => isSaleRow(r) && entryState(r, seasonalDoc, nowMs).state === 'live').filter(r => {
        const target = saleDrawTitle(r, seasonalDoc);
        return target && (isSameDrawTitle(target, event.title) || (event.rowTitle && isSameDrawTitle(target, event.rowTitle)));
    });
}

// One entry: a status dot, the name, and a small line saying where it stands (2026-10-21 14:34 EDT, his mock G, after mocks A–F in #testing-spam): green live, white upcoming or undated, red with the name struck through once it is over. The small line is padded with the `blank` emoji so it sits under the name (2026-10-23 14:35 EDT, Harkirat: "instead of the invisible character, just use :blank: emoji"; two blank braille characters before that), then an en space (U+2002), which lines it up under the name (2026-10-23 14:43 EDT, his pick of four paddings in #testing-spam): Discord indents nothing in small text, and its own list bullet swallowed the line (his "Indent didn't work"). An entry with no usable date reads "Releases TBA", never a raw `<t:NaN:D>` (2026-10-20). Replaces the 2026-07-31 calendar_update_ui.json shape (`**✦ title**` over a `b1` date range).
function buildEntryLine(event, seasonalDoc, nowMs = Date.now()) {
    const { state, startMs, endMs } = entryState(event, seasonalDoc, nowMs);
    const s = Math.floor(startMs / 1000), e = Number.isFinite(endMs) ? Math.floor(endMs / 1000) : null;
    const returning = event.drawType === 'returning';
    let text;
    if (state === 'tba') text = 'Releases TBA';
    else if (state === 'over') text = `Ended <t:${e}:R>`;
    // An upcoming entry with an end shows that end after "Until" (2026-10-23 14:33 EDT, Harkirat: "put Until before the expected end date"); the absolute start date it showed there before only repeated the relative one and read as the end. One with no end (a draw's release day, an All Season row while the BP end is TBD) keeps its start date. A draw with no end date keeps its release-day line: "Ends TBD" was built and taken back the same hour (2026-11-08 12:18 EST, Harkirat: "no, just do it like we currently do. i thought they didn't show up in calendar at all"), because /calendar already lists them.
    else if (state === 'soon') text = `${returning ? 'Returns' : event.dateOnly ? 'Releases' : 'Starts'} <t:${s}:R> · ${e ? `Until <t:${e}:D>` : `<t:${s}:D>`}`;
    else if (e) text = `**Live** · ends <t:${e}:R>`;
    else if (event.dateOnly) text = returning ? `**Back** · returned <t:${s}:R>` : `**Live** · released <t:${s}:R>`;
    // A live row with no end that is NOT All Season is an end not announced yet (TBD/TBA, 2026-12-09 20:56 EST): it used to read "ends with the season", which Season 11's Mothership Secret Cache, Capylulu Headgear Draw and the Wasteland 141 chapters (his "end date is tba") are not.
    else if (!event.isOngoing) text = '**Live** · end TBA';
    else text = `**Live** · ends ${seasonalDoc.bpEndTBD ? 'TBD' : 'with the season'}`;
    const dot = state === 'live' ? emojis.greenDotGlow : state === 'over' ? emojis.redDotGlow : emojis.lightBlueDotGlow;
    // A Double CP row wears the 2X CP emoji (2026-11-11 22:03 EST, Harkirat: "add the emoji beside the calendar event as well"), read at render time so each bot shows its own copy.
    // Since 2026-12-10 02:05 EST a live draw also wears it while a Double CP event runs (showsDoubleCp above).
    const cp = showsDoubleCp(event, seasonalDoc, nowMs, state) && emojis.doubleCp ? ` ${emojis.doubleCp}` : '';
    // A draw wears the badge of a sale or offer running for it, and the sale's line names its draw (2026-12-10 02:05 EST, utils/salesOffers.js).
    const forThis = isDrawEntry(event) && state === 'live' ? salesForDraw(event, seasonalDoc, nowMs) : [];
    const target = isSaleRow(event) ? require('../utils/salesOffers').saleDrawTitle(event, seasonalDoc) : '';
    if (target) text += ` · for ${target}`;
    // A sale wears the sale emoji the same way (2026-12-06 19:58 EST), only once the app really has it (emojiReady).
    const sale = (event.isSale || forThis.some(r => r.isSale)) && require('../utils/emojiReady')(emojis.sale) ? ` ${emojis.sale}` : '';
    // An offer wears the % badge (2026-12-09 20:49 EST, his split of offers from sales).
    const offer = (event.isOffer || forThis.some(r => r.isOffer)) && require('../utils/emojiReady')(emojis.offer) ? ` ${emojis.offer}` : '';
    const title = state === 'over' ? `~~**${event.title}**~~${cp}${sale}${offer}` : `**${event.title}**${cp}${sale}${offer}`;
    return `${dot} ${title}\n-# ${emojis.blank}\u2002${text}`;
}

// A `## ` heading in title case (2026-10-21 16:02 EDT, Harkirat: "change the draws/events, etc headings to \"## :emoji: Special Events\", etc."). It replaced the full-caps, underlined `### ` heading of 2026-07-31.
function sectionHeading(emoji, text) {
    return `## ${emoji} ${text}`;
}

// In the full timeline a section shows only its ENDED_SHOWN most recent ended entries, under one line counting the rest (2026-10-21 16:21 EDT, Harkirat's pick after "on a phone the whole screen is crossed-out modes before anything live"). Picking Past/Ended in the filter shows them all.
const ENDED_SHOWN = 3;
// Only once a section holds this many entries, live and upcoming included (2026-10-21 16:34 EDT, Harkirat: "if the total number of events is 5 or more ... if the total is 4 or less, than just keep it listed as is").
const FOLD_FROM = 5;

// One Text Display per section (heading + entries together) -- Discord renders visible vertical margin BETWEEN components, not between lines inside one, so keeping heading+content in a single component is what keeps a section visually tight instead of looking like two floating pieces.
function buildSectionComponent(headingLine, entries, seasonalDoc, collapseEnded = false, nowMs = Date.now(), budget = SECTION_CHAR_BUDGET) {
    if (entries.length === 0) return null;
    let shown = entries, hiddenCount = 0;
    if (collapseEnded && entries.length >= FOLD_FROM) {
        // Entries are sorted finished-first, oldest finished at the top, so the earliest ones are the ones folded away.
        const ended = entries.filter(e => entryState(e, seasonalDoc, nowMs).state === 'over');
        hiddenCount = Math.max(0, ended.length - ENDED_SHOWN);
        const hidden = new Set(ended.slice(0, hiddenCount));
        shown = entries.filter(e => !hidden.has(e));
    }
    // Shaped like an entry (dot, bold line, small indented line) so it reads as part of the list; as one small line it wrapped and floated above it on a phone (2026-10-21 16:28 EDT, Harkirat: "Text looks odd at the top?").
    const moreLine = hiddenCount ? [`${emojis.redDotGlow} **\`+${hiddenCount}\`** **more ended**\n-# ${emojis.blank}\u2002Pick **Past/Ended** in the filter to see ${hiddenCount === 1 ? 'it' : 'them'}`] : [];
    const lines = shown.map(e => buildEntryLine(e, seasonalDoc, nowMs));
    let body = [...moreLine, ...lines].join('\n');
    // Over budget, whole entries are dropped from the end (the furthest upcoming), never cut mid-line: the old character slice could split an emoji mention or a timestamp tag in half (2026-12-09 21:27 EST).
    if (body.length > budget) {
        let keep = lines.length;
        // Bold (2026-12-10 02:05 EST, his ask).
        const more = n => `\n-# **…and ${n} more. Pick a filter to see ${n === 1 ? 'it' : 'them'}.**`;
        while (keep > 0 && [...moreLine, ...lines.slice(0, keep)].join('\n').length + more(lines.length - keep).length > budget) keep--;
        body = [...moreLine, ...lines.slice(0, keep)].join('\n') + more(lines.length - keep);
    }
    return { type: 10, content: `${headingLine}\n${body}` };
}

// The three pages, in pager order. `emojiKey` is a NAME looked up in `emojis` at render time, never the emoji value: this table is module-level, and a value captured here would keep the PROD id the dev bot cannot show (scripts/checkEmojiCaptures.js, 2026-08-07). The heading for page 2 reads "Game Modes"; the filter calls it "Playlists & Modes", his wording.
// Since 2026-12-10 02:05 EST (his ask: "separate draws into their own pages for new/returning draws"): page 0 is New Draws and page 4 Returning Draws, numbered so every posted custom_id keeps its page (calpage_0 was the old Draws page, and lands on New Draws).
const PAGE_DEFS = [
    { page: 0, label: 'New Draws', emojiKey: 'newDraws' },
    { page: 1, label: 'Events', emojiKey: 'events' },
    { page: 2, label: 'Modes', emojiKey: 'modes' },
    // The Today page (2026-10-23 13:05 EDT, Harkirat: /calendar opens on it). Numbered 3 so the three timeline pages keep the numbers every posted custom_id already carries; PAGE_ORDER puts it first.
    { page: 3, label: 'Today', emojiKey: 'calendar' },
    { page: 4, label: 'Returning', emojiKey: 'returningDraws' }
];
const RETURNING_PAGE = 4;

// Per-page banner fields (added 2026-07-31 17:20 EDT, the notes file follow-up) -- indexed by the same numeric page used everywhere else in this file. Blank/'' = show nothing for that page, not a placeholder -- see utils/calendarBannerCache.js + /manage's "Banners" action.
const BANNER_FIELDS_BY_PAGE = ['drawsBannerUrl', 'eventsBannerUrl', 'playlistsBannerUrl', null, 'drawsBannerUrl'];

// THE FILTER (2026-10-21 15:32 EDT, Harkirat: "change the toggle buttons to a filter dropdown menu instead? with Live, Past/Ended, Upcoming, Lucky Draws, Special Events, Playlists & Modes as the filter options? lets still keep draws/events/modes seperated on 3 pages tho. and we can add a pagination row above the filter dropdown (loops pagination)"). One multi-select replaces the Draws / Events / Modes buttons. Its picks are a bit mask that rides in every custom_id, because nothing about the filter is saved:
//   - the three STATUS picks keep only the entries in those states (none picked = every state; an undated entry counts as Upcoming);
//   - the three PAGE picks decide which pages the pager walks (none picked = all three). Their descriptions are his wording (2026-10-21 15:45 EDT).
const FILTER_OPTIONS = [
    // Today is a PAGE pick like the three below it (2026-10-23 13:05 EDT, his option C): picked with a type (Lucky Draws, Special Events, Playlists & Modes), the Today page shows only that type; the status picks narrow the three timeline pages only.
    { value: 'today', bit: 64, label: 'Today', emojiKey: 'calendar', description: 'Active now, leaving soon and going live' },
    // Active now, as /draws and the Today page's heading say (14:54 EDT, his "class not instance!!"); the value stays `live`.
    { value: 'live', bit: 1, label: 'Active now', emojiKey: 'greenDotGlow', description: 'Live in the game right now' },
    { value: 'over', bit: 2, label: 'Past/Ended', emojiKey: 'redDotGlow', description: 'Already finished this season' },
    { value: 'soon', bit: 4, label: 'Upcoming', emojiKey: 'lightBlueDotGlow', description: "Hasn't started yet" },
    // New and Returning are two pages since 2026-12-10 02:05 EST; `draws` keeps its value and bit so posted masks still read, and now means New Draws.
    { value: 'draws', bit: 8, label: 'New Draws', emojiKey: 'newDraws', description: 'Draws released for the first time this season' },
    { value: 'returning', bit: 128, label: 'Returning Draws', emojiKey: 'returningDraws', description: 'Draws back from an earlier season' },
    // Events and the Secret Cache since 2026-12-10 02:11 EST; it was "Events and Sales" (his label, 2026-12-10 02:05 EST): the page has Events and Sales & Offers.
    { value: 'events', bit: 16, label: 'Events', emojiKey: 'events', description: 'Events and Secret Caches this season' },
    { value: 'modes', bit: 32, label: 'Playlists & Modes', emojiKey: 'modes', description: 'Playlists & Game Modes this season' }
];
const STATE_BITS = 7;
const PAGE_BITS = { 0: 8, 1: 16, 2: 32, 3: 64, 4: 128 };
const STATE_BIT = { live: 1, over: 2, soon: 4, tba: 4 };

// Every way a filter arrives, as a mask: a number from a custom_id, the slash `filter` choice ('all'|'over'|'live'|'soon'), or 'active' from a panel posted before 2026-10-21 (the old `view:Active/Upcoming`, which is Live + Upcoming).
function filterMask(filterMode) {
    if (typeof filterMode === 'number' && Number.isFinite(filterMode)) return filterMode & 255;
    if (filterMode === 'active') return 1 | 4;
    const opt = FILTER_OPTIONS.find(o => o.value === filterMode);
    return opt ? opt.bit : 0;
}

// The Today view's bit (FILTER_OPTIONS' first entry); a mask carrying it renders /today instead of a page.
const TODAY_BIT = 64;
const TODAY_PAGE = 3;
// Today first, then the timeline pages (12:25 EDT: "should we make today calendar's landing").
const PAGE_ORDER = [TODAY_PAGE, 0, RETURNING_PAGE, 1, 2];
const pageBit = p => PAGE_BITS[p];
const ANY_PAGE_BITS = 8 | 16 | 32 | TODAY_BIT | 128;

// The pages the pager walks under a mask, in order: every page when no page is picked.
const visiblePages = mask => PAGE_ORDER.filter(p => !(mask & ANY_PAGE_BITS) || (mask & pageBit(p)));

// The Reset filter row of a filtered view: the same page with no filter. `_m0` reads as no filter in handlers/pagination.js's calpage_ branch, so it needs no branch of its own; `_r` keeps the id apart from the pager's `_p`/`_n` on the same message.
function resetFilterRow(page) {
    return { type: 1, components: [{ type: 2, style: 2, label: 'Reset Filter', emoji: emojis.parseEmoji(emojis.returnArrow), custom_id: `calpage_${page}_m0_r` }] };
}

// The pager above the filter: it walks only the visible pages and loops. Direction rides in the id (`_p`/`_n`), so two pages still give two different ids (Discord rejects a message whose ids repeat).
function buildCalendarPager(page, mask) {
    const pages = visiblePages(mask);
    const idx = Math.max(0, pages.indexOf(page));
    return buildPaginationRow({
        totalChunks: pages.length,
        currentPage: idx,
        prevCustomId: `calpage_${pages[(idx - 1 + pages.length) % pages.length]}_m${mask}_p`,
        nextCustomId: `calpage_${pages[(idx + 1) % pages.length]}_m${mask}_n`,
        indicatorCustomId: 'calpage_ind',
        // The page name beside the arrows (2026-10-21 16:21 EDT), which is why the "Viewing ..." hint is gone.
        indicatorLabel: `${PAGE_DEFS[page].label} · ${idx + 1}/${pages.length}`
    });
}

// The filter dropdown. Its picks are its defaults, so the closed menu shows what is applied.
function buildFilterRow(page, mask) {
    return {
        type: 1,
        components: [{
            type: 3,
            custom_id: `calsel_${page}`,
            placeholder: 'Filter the timeline...',
            min_values: 0,
            max_values: FILTER_OPTIONS.length,
            options: FILTER_OPTIONS.map(o => ({ label: o.label, value: o.value, description: o.description, emoji: emojis.parseEmoji(emojis[o.emojiKey]), default: Boolean(mask & o.bit) }))
        }]
    };
}

function buildContainer(seasonalDoc, page = 0, accentColor = PRESET_ACCENT, isEphemeral = false, filterMode = 'all', client, opts = {}) {
    const seasonTitle = seasonalDoc.currentSeasonTitle || "Current Season";
    // `opts.nowMs` draws the page as of another moment (the season panel's staged preview, 2026-11-08); every section reads the same clock.
    const nowMs = opts.nowMs ?? Date.now();
    const sortByDate = compareEntries(seasonalDoc, nowMs);
    const mask = filterMask(filterMode);
    const states = mask & STATE_BITS;
    const applyFilter = (entries) => states
        ? entries.filter(e => states & STATE_BIT[entryState(e, seasonalDoc, nowMs).state])
        : entries;

    const allDrawEntries = getDrawSectionEntries(seasonalDoc).sort(sortByDate);
    // Sales and offers are their own section (his ask, 2026-12-10 02:05 EST: Events split into "Events" and "Sales & Offers").
    const allSaleEntries = seasonalDoc.calendar.filter(isSaleRow).sort(sortByDate);
    const allEventEntries = seasonalDoc.calendar.filter(e => (e.category === 'event' || !e.category) && !isSaleRow(e)).sort(sortByDate);
    const allPlaylistEntries = seasonalDoc.calendar.filter(e => e.category === 'playlist').sort(sortByDate);
    const totalEntryCount = allDrawEntries.length + allEventEntries.length + allSaleEntries.length + allPlaylistEntries.length;

    const drawEntries = applyFilter(allDrawEntries);
    const eventEntries = applyFilter(allEventEntries);
    const saleEntries = applyFilter(allSaleEntries);
    // A Secret Cache is listed on Events, not New Draws (2026-12-10 02:11 EST).
    const notCache = e => e.priceType !== 'secretCache';
    const playlistEntries = applyFilter(allPlaylistEntries);

    // A page the filter leaves out falls back to the first page it keeps.
    const pages = visiblePages(mask);
    const safePage = pages.includes(page) ? page : pages[0];

    const calendarComponents = [];

    // The Today page: /today's sections plus the next 2 days, under this command's title, pager and filter (commands/today.js). A type pick narrows it (option C); the status picks do not.
    if (safePage === TODAY_PAGE) {
        const { fitMessage, seasonTeaser } = require('./today');
        const types = new Set([[8, 'draw'], [128, 'draw'], [16, 'event'], [32, 'playlist']].filter(([bit]) => mask & bit).map(([, t]) => t));
        const titleText = withCaptionEmoji(buildTitleBlock(seasonTitle, emojis.calendar, 'Season Calendar', 2), seasonEmojiFor(seasonalDoc.currentSeasonTitle, seasonalDoc.currentSeasonEmoji));
        const teaser = seasonTeaser(seasonalDoc, nowMs);
        if (teaser) titleText.content += `\n${teaser}`;
        // The reminders bell on the title, wrapped after the teaser is added to its text (utils/reminders.js withBell).
        const title = require('../utils/reminders').withBell(titleText); // an array: the title row, then the subtitle
        const todayPager = buildCalendarPager(safePage, mask);
        const todayNav = mask
            ? buildGlobalNavRow('nav_calendar', { nav_calendar: { label: 'Full Calendar', custom_id: 'nav_calendar', style: 1 } })
            : buildGlobalNavRow('nav_calendar');
        // fitMessage steps the body down (one block per entry, then per section, then trimmed) until the whole message fits Discord's caps.
        return fitMessage(seasonalDoc, { nowMs, withDays: true, types: types.size ? types : null }, body => withShareButton([{ type: 17, accent_color: accentColor, components: [...title, { type: 14, spacing: 2, divider: true }, ...body, { type: 14, spacing: 2, divider: true }, ...(todayPager ? [todayPager] : []), buildFilterRow(safePage, mask), ...(mask & ~TODAY_BIT ? [resetFilterRow(safePage)] : [])] }, todayNav], isEphemeral));
    }

    // Per-page banner -- rendered as a true cover image at the VERY TOP of the container, above even the title (Harkirat's explicit call, 2026-07-31 17:20 EDT -- reads like a real banner/ splash image rather than a mid-card illustration this way). Independently settable per page; omitted entirely (no placeholder) when unset. A page with a banner slot (Draws, Events, Modes) and no banner set shows the "No image yet" placeholder (2026-11-08 11:45 EST); the Today page has no slot.
    const bannerField = BANNER_FIELDS_BY_PAGE[safePage];
    const bannerUrl = bannerField ? (seasonalDoc[bannerField] || require('../utils/placeholders').PLACEHOLDER.wide) : null;
    if (bannerUrl) {
        calendarComponents.push({ type: 12, items: [{ media: { url: bannerUrl } }] });
    }

    // Two-line title (season title on top, command header below) — shared pattern, see utils/titleBlock.js. headingLevel 2 (`## `, was `# `) for design consistency with /draw prices' own drop -- 2026-07-12, Harkirat's request to keep all seasonal command titles at the same size. The season's emoji in front of the season title (2026-10-19 09:26 EDT, Harkirat), see utils/seasonEmoji.js. The reminders bell on every /calendar page's title (utils/reminders.js withBell).
    calendarComponents.push(...require('../utils/reminders').withBell(withCaptionEmoji(buildTitleBlock(seasonTitle, emojis.calendar, 'Season Calendar', 2), seasonEmojiFor(seasonalDoc.currentSeasonTitle, seasonalDoc.currentSeasonEmoji))));
    calendarComponents.push({ type: 14, spacing: 2, divider: true });

    // An empty page keeps its own heading, so it is clear which page is empty (2026-10-21 15:53 EDT, Harkirat: "can that include the \":Events: EVENTS\" heading? and add the warning icon infront of the hint"). The Draws page names itself Lucky Draws here, having no New/Returning split to show. Since 2026-11-01 14:32 EDT the empty line is utils/emptyNote.js, the same as /draws (Harkirat: "Improve the warning messages for screens like this too … Work the class!"): "Zero (0) **Special Events** match this filter." and a small line with where that page's entries stand right now, or "… this season." when it has none at all.
    const CAL_COUNTS = [['live', 'greenDotGlow', 'live'], ['soon', 'lightBlueDotGlow', 'upcoming'], ['over', 'redDotGlow', 'ended']];
    const noteFor = (label, emoji, allEntries) => {
        const counts = CAL_COUNTS.map(([state, emojiKey, word]) => ({ emojiKey, label: word, n: allEntries.filter(e => { const st = entryState(e, seasonalDoc, nowMs).state; return (st === 'tba' ? 'soon' : st) === state; }).length }));
        return emptyNote({ label, emoji, counts, filtered: Boolean(states) && allEntries.length > 0 });
    };
    const emptyPage = (headingLine, label, emoji, allEntries) => ({ type: 10, content: `${headingLine}\n${noteFor(label, emoji, allEntries)}` });

    // The sections of one page share PAGE_SECTIONS_BUDGET (2026-12-10 02:05 EST: the New Draws page holds three): each keeps all it needs while that fits its fair share, and the longer ones split what is left.
    const buildPage = (specs) => {
        const at = budgets => specs.map((sp, i) => buildSectionComponent(sectionHeading(sp.emoji, sp.label), sp.entries, seasonalDoc, !states, nowMs, budgets[i]));
        let built = at(specs.map(() => Infinity));
        const lens = built.map(c => c?.content.length || 0);
        if (lens.reduce((x, y) => x + y, 0) > PAGE_SECTIONS_BUDGET) {
            const budgets = specs.map(() => 0);
            let left = PAGE_SECTIONS_BUDGET;
            const order = lens.map((n, i) => i).sort((x, y) => lens[x] - lens[y]);
            order.forEach((i, k) => { budgets[i] = Math.min(lens[i], Math.floor(left / (order.length - k))); left -= budgets[i]; });
            built = at(budgets);
        }
        return built;
    };
    // Small spacing between sections; large is kept for the title and the footer (2026-10-21 16:15 EDT, Harkirat: "the middle ones can have small spacing"). A page with nothing to show keeps its main section's heading with the empty note (`main`).
    const pushSections = (specs, main) => {
        const built = buildPage(specs);
        let shown = 0;
        built.forEach(c => { if (!c) return; if (shown) calendarComponents.push({ type: 14, spacing: 1, divider: true }); calendarComponents.push(c); shown++; });
        if (!shown) calendarComponents.push(emptyPage(sectionHeading(main.emoji, main.label), main.label, main.emoji, main.all));
    };
    const saleEmoji = require('../utils/emojiReady')(emojis.sale) ? emojis.sale : emojis.events;

    if (safePage === 0 || safePage === RETURNING_PAGE) {
        // 🔄 2026-12-10 02:11 EST (his answer, 2026-12-10 01:55 EST: "no, don't do sales/offers within the event page. add secret cache to the event page."): Sales & Offers sits on the two draw pages only, and the Secret Cache is on Events; /draws keeps its Secret Cache first under New Draws.
        // NEW AND RETURNING DRAWS ARE TWO PAGES (2026-12-10 02:05 EST, his ask). Each opens with the sales and offers running or coming (his "sales/offers might fit as a subsection above new draws and returning draws ... on both pages the same"); an ended one shows only when Past/Ended is picked, since there it is a heads-up, not a record. New Draws then has its Secret Cache weapons, grindable free rewards, ahead of the draws (my call between New Draws and Events: /draws keeps them with the new draws, so the calendar does too).
        const kind = safePage === 0 ? 'new' : 'returning';
        const mine = drawEntries.filter(e => e.drawType === kind), allMine = allDrawEntries.filter(e => e.drawType === kind);
        const sales = (states & 2) ? saleEntries : saleEntries.filter(e => entryState(e, seasonalDoc, nowMs).state !== 'over');
        const main = kind === 'new'
            ? { emoji: emojis.newDraws, label: 'New Draws', entries: mine.filter(notCache), all: allMine.filter(notCache) }
            : { emoji: emojis.returningDraws, label: 'Returning Draws', entries: mine, all: allMine };
        pushSections([{ emoji: saleEmoji, label: 'Sales & Offers', entries: sales }, main], main);
    } else if (safePage === 1) {
        const main = { emoji: emojis.events, label: 'Events', entries: eventEntries, all: allEventEntries };
        // The Secret Cache weapons: grindable free legendaries and mythics, so they sit with the events (his call above).
        pushSections([main, { emoji: emojis.legendary, label: 'Secret Cache', entries: drawEntries.filter(e => e.priceType === 'secretCache') }], main);
    } else {
        const playlistSection = buildSectionComponent(sectionHeading(emojis.modes, 'Playlists & Game Modes'), playlistEntries, seasonalDoc, !states, nowMs);
        calendarComponents.push(playlistSection || emptyPage(sectionHeading(emojis.modes, 'Playlists & Game Modes'), 'Playlists & Game Modes', emojis.modes, allPlaylistEntries));
    }

    // PAGE NAV: divider -> hint -> pager -> filter (2026-10-21 15:32 EDT). One divider separates the content from the whole block, and the hint sits directly under the content (2026-07-31 16:55 EDT). The pager is left out when the filter keeps one page.
    calendarComponents.push({ type: 14, spacing: 2, divider: true });
    // No hint line since 2026-10-21 16:21 EDT: the pager names the page (Harkirat: "this removes the need for the \"viewing draws, events...\" hint line").
    const pager = buildCalendarPager(safePage, mask);
    if (pager) calendarComponents.push(pager);
    calendarComponents.push(buildFilterRow(safePage, mask));
    // Reset filter under the dropdown on a filtered view, the same button /draws has (his 13:16 EDT ask there; 14:32 EDT "Work the class!").
    if (mask) calendarComponents.push(resetFilterRow(safePage));

    const containerPayload = {
        type: 17,
        accent_color: accentColor,
        components: calendarComponents
    };

    // In a filtered view the footer's own Calendar slot becomes a live blurple "Full Calendar" that clears the filter (2026-10-21 16:02 EDT, Harkirat: "when within a filtered view, can the outside nav have it's \"calendar\" button in an active blue state and rephrased as \"Full Calendar\""). nav_calendar opens /calendar with no filter.
    const globalNavigationRow = mask
        ? buildGlobalNavRow('nav_calendar', { nav_calendar: { label: 'Full Calendar', custom_id: 'nav_calendar', style: 1 } })
        : buildGlobalNavRow('nav_calendar');

    return withShareButton([containerPayload, globalNavigationRow], isEphemeral);
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('calendar')
        // Trimmed 2026-07-18 (mobile-width audit, v2 quick-wins batch) -- was truncating on mobile.
        .setDescription("View this season's in-game event timeline")
        // `page`/`filter` are one-off, per-invocation overrides only -- neither is saved anywhere. `filter` was `view` (All Events / Active/Upcoming Only) until 2026-10-21 15:32 EDT (Harkirat: "view -> filter ... change the sub-options to \"Full timeline\", \"past/ended\", \"live right now\", \"upcoming\""). Its old /settings-saved default (`calendarEventFilter`) was SILENCED 2026-08-15 13:01 EDT.
        .addStringOption(option => option.setName('page').setDescription('Jump directly to a specific page').addChoices(
            { name: 'Today', value: 'today' }, { name: 'New Draws', value: 'draws' }, { name: 'Returning Draws', value: 'returning' }, { name: 'Events', value: 'events' }, { name: 'Playlists & Modes', value: 'playlists' }
        ))
        .addStringOption(option => option.setName('filter').setDescription('Show the full timeline, or only past, live or upcoming entries').addChoices(
            { name: 'Full Timeline', value: 'all' }, { name: 'Past/Ended', value: 'over' }, { name: 'Active Now', value: 'live' }, { name: 'Upcoming', value: 'soon' }
        ))
        .addStringOption(option => option.setName('visibility').setDescription('Show this response only to you, or publicly to everyone in the chat.').addChoices({ name: 'Hidden', value: 'hidden' }, { name: 'Public', value: 'public' }))
        .setIntegrationTypes([0, 1]).setContexts([0, 1, 2]), // Guild + user install, all contexts (v3: usable in a server without a user install)

    buildContainer,
    filterMask,
    FILTER_OPTIONS,
    entryState,
    compareEntries,
    // For commands/today.js, which reads the same entries and shows this filter under its own screen when opened from here.
    getDrawSectionEntries,
    buildFilterRow,
    TODAY_BIT,
    TODAY_PAGE,
    PRESET_ACCENT,
    // Exported for /bot analytics' change-detail panel: buildEntryLine is the CANONICAL renderer for one calendar row (rule D -- never re-describe a record), and isEventEnded is the ONLY thing that decides whether /calendar's Active/Upcoming view still shows it. A second, hand-rolled date comparison over there would drift from this one and then confidently state the opposite.
    buildEntryLine,
    isEventEnded,
    // For commands/today.js: the same Double CP and sale marks (2026-12-10 02:05 EST).
    showsDoubleCp,
    isSaleRow,
    RETURNING_PAGE,

    // filterOverride: the filter mask a pager button or the filter dropdown carries (or 'active' from a panel posted before 2026-10-21); a slash `filter` still wins.
    async execute(interaction, pageOverride = null, filterOverride = null) {
        const userId = interaction.user.id;

        // NOTE (added during review): kicked off alongside `prefs` instead of after it -- the seasonal document doesn't depend on prefs at all, so it resolves concurrently with the deferReply() ack below rather than only starting once that's done. Only `prefs` is actually awaited before deferReply (keeps the 3-second ack window fast). .lean() since this doc is only ever read here, never saved (unlike /manage's and /update's copies).
        const prefsPromise = UserPreference.findOne({ discordId: userId });
        const seasonalDocPromise = SeasonalData.findOne({ docType: 'global' }).lean();

        const prefs = await prefsPromise;
        const visibilityChoice = interaction.isChatInputCommand() ? interaction.options.getString('visibility') : null;
        const argPrivate = visibilityChoice === null ? null : visibilityChoice === 'hidden';
        // NOTE: switched from the old per-command `calendarVisibility` field to the shared `seasonalVisibility` field so this respects the single "Seasonal Content" toggle in /settings (Option A).
        const isEphemeral = resolveEphemeral({ argPrivate, prefs, prefsField: 'seasonalVisibility' });

        if (!interaction.deferred) await interaction.deferReply({ flags: isEphemeral ? 64 : 0 });

        const seasonalDoc = await seasonalDocPromise;

        if (!seasonalDoc) {
            return require('../utils/ephemeral').privateNotice(interaction, BOT_EMOJI.cross + ' The global seasonal database document has not been initialized yet.');
        }

        // The filter's /settings default preference was SILENCED 2026-08-15 13:01 EDT (Harkirat's direct request) -- the field itself (`calendarEventFilter`) was removed from UserPreference 2026-10-21 15:58 EDT (Harkirat: "remove the setting's default calendar view option since it doesn't matter anymore"). The slash `filter` is a one-off, defaulting to the full timeline. Never saved, only read on a real slash-command launch.
        const filterChoice = interaction.isChatInputCommand() ? interaction.options.getString('filter') : null;
        const filterMode = filterChoice || filterOverride || 'all';

        // `page` (added 2026-07-31 14:20 EDT) is the same kind of one-off override -- only consulted when pageOverride wasn't already supplied by a button click (buildSyntheticInteraction callers always pass an explicit numeric page). Maps the option's word value to the numeric page index buildContainer expects.
        const PAGE_OPTION_TO_INDEX = { today: TODAY_PAGE, draws: 0, returning: RETURNING_PAGE, events: 1, playlists: 2 };
        let targetPage = pageOverride;
        if (targetPage === null) {
            const pageChoice = interaction.isChatInputCommand() ? interaction.options.getString('page') : null;
            // No page picked opens the Today page (2026-10-23 13:05 EDT, his call), which is why a bare /calendar and the nav's Calendar button land there.
            targetPage = pageChoice ? PAGE_OPTION_TO_INDEX[pageChoice] : TODAY_PAGE;
        }

        const accentColor = await getAccentColorForCommand(interaction, prefs, PRESET_ACCENT);
        const components = buildContainer(seasonalDoc, targetPage, accentColor, isEphemeral, filterMode, interaction.client);

        return await sendV2Payload(interaction, components);
    }
};
