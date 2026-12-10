// utils/newsTriage/official.js -- the season's official calendar, found and read with nothing from him (season-auto-draft, spec § 6; his word 2026-12-06 18:35 EST: "i dont want to provide them... that's the thing. i want it autonomous").
//
// Finding it: the season's callofduty.com blog link was posted in #leaks for Seasons 9, 10 and 11, and CODM's Reddit season post for 9 and 10 (checked 2026-12-06 18:35 EST over 700 #leaks posts), so the watcher keeps any such link it sees (noteLinks). If none has come by the time the official read is due, Gemini's Google Search looks for them (searchLinks). Reading it: through Gemini's URL context tool on Vertex, where Google fetches the page. A plain fetch is refused by both sites (callofduty.com drops the connection, Reddit's JSON answers 403), and the bot must not dress up as a browser to get round that. Proven 2026-12-06 18:41 EST on Season 11: both pages read, all 30 official items, 27 with exact dates; the one real miss was a repeated window (10v10 Shipment twice), which is why the prompt asks for every window as its own row. The items it returns go through the same merge as a post's (draftMerge.js), as an official source: missing items are drafted (his pick, 2026-12-06 19:13 EST), skipped kinds are not, his rows are never touched.

const { NAME_RULE } = require('./model');

const BLOG = /https?:\/\/(?:www\.)?callofduty\.com\/(?:[a-z]{2}\/[a-z]{2}\/)?blog\/\d{4}\/\d{2}\/call-of-duty-mobile-season-(\d+)[\w-]*/i;
// Reddit: only a full post link whose slug is CODM's own title, "introducing_season_<n>". Anyone can post in r/CallOfDutyMobile, and a share link (/s/...) hides the slug, so neither proves it is the official post (commit security review, 2026-12-06 19:44 EST). The blog's host, callofduty.com, is Activision's own.
const REDDIT = /https?:\/\/(?:www\.|old\.)?reddit\.com\/r\/CallOfDutyMobile\/comments\/\w+\/(introducing[_-]season[_-]\d{1,2}[\w-]*)\/?/i;
const seasonIn = s => { const m = String(s || '').match(/season[\s_-]*(\d{1,2})(?!\d)/i); return m ? Number(m[1]) : null; }; // (?!\d), not \b: in a Reddit slug the number is followed by an underscore, which \b counts as part of the word (introducing_season_11_winter).

// The official links one post's text carries, with the season each is for. A Reddit share link (/s/…) names no season, so it counts only beside a season number in the same post.
function linksIn(text) {
    const out = {};
    const b = String(text || '').match(BLOG);
    if (b) out.blog = { url: b[0], season: Number(b[1]) };
    const r = String(text || '').match(REDDIT);
    if (r) { const season = seasonIn(r[1]); if (season) out.reddit = { url: r[0], season }; }
    return out;
}

// Keeps a post's official links, per season, in BotControls.newsOfficialLinks. Fire and forget: a failure only means the search fallback runs later.
async function noteLinks(text) {
    const found = linksIn(text);
    if (!found.blog && !found.reddit) return null;
    // The first link kept for a season stays: a later post can never replace it (commit security review, 2026-12-06 19:44 EST).
    const BotControls = require('../../models/BotControls');
    const cur = await BotControls.findById('global', { newsOfficialLinks: 1 }).lean();
    const $set = {};
    for (const [k, v] of Object.entries(found)) if (!cur?.newsOfficialLinks?.[v.season]?.[k]) $set[`newsOfficialLinks.${v.season}.${k}`] = v.url;
    if (Object.keys($set).length) await BotControls.updateOne({ _id: 'global' }, { $set }, { upsert: true });
    return found;
}

// The blog's address follows a fixed shape, callofduty.com/blog/<year>/<month>/call-of-duty-mobile-season-<n>-<title>, so it can be built from the draft's own title and start (2026-12-06 20:58 EST, his "sometimes they're not in the channel, then what?"): the month of the season start and the month before (Season 11's post went up Dec 3 for a Dec 10 start). URL context reports which address it could read, and a wrong guess is simply not retrieved (tested: the November address failed, the December one was read), so a guess can never be written as official.
function blogCandidates(seasonTitle, bpStart) {
    const m = String(seasonTitle || '').match(/season\s+(\d{1,2})\s*[—:-]\s*(.+)$/i);
    if (!m || !bpStart) return [];
    const slug = `call-of-duty-mobile-season-${m[1]}-${m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;
    const s = new Date(bpStart); const months = [new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), 1)), new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() - 1, 1))];
    return months.map(d => `https://www.callofduty.com/blog/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${slug}`);
}

const validFor = (season, url, re) => { const m = String(url || '').match(re); return m && (re === BLOG ? Number(m[1]) === season : seasonIn(m[1]) === season) ? m[0] : ''; };

// Gemini's Google Search, for a season whose links never came through #leaks. Every URL it returns is checked against the patterns above (and the blog's season number), so a wrong page is dropped rather than read.
async function searchLinks(season, year, { onUsage } = {}) {
    const { vertexGenerate } = require('../visionExtract');
    const prompt = `Find two web pages for Call of Duty: Mobile Season ${season}${year ? ` (${year})` : ''}: the official blog post on callofduty.com that introduces the season, and the official "Introducing Season ${season}" post on the r/CallOfDutyMobile subreddit (by the CODM team, with the season calendar). Answer ONLY with JSON: {"blog":"<url or empty>","reddit":"<url or empty>"}. Never make up a URL.`;
    const res = await vertexGenerate([{ text: prompt }], { taskName: 'news_official_search', tools: [{ googleSearch: {} }], thinkingLevel: 'LOW', withUsage: true, timeoutMs: 2 * 60 * 1000 });
    if (onUsage) onUsage(res.usage, res.location);
    return { blog: validFor(season, res.parsed?.blog, BLOG), reddit: validFor(season, res.parsed?.reddit, REDDIT) };
}

// One URL context read of the official pages. Dates come back as written (M/D), and code turns them into dates (toItems), as news triage never lets the model compute one.
async function readOfficial(urls, { onUsage } = {}) {
    const { vertexGenerate } = require('../visionExtract');
    const list = urls.filter(Boolean);
    if (!list.length) throw new Error('no official page to read');
    const prompt = [
        `Read these official Call of Duty: Mobile season pages:\n${list.join('\n')}`,
        'List every item of the season calendar and every returning offer, from all the pages together, once each. Answer ONLY with JSON:',
        '{"calendar":[{"name":"","start":"M/D","end":"M/D or season or null","kind":"draw|event|mode|sale","returning":false,"vehicle":false}],"undated":[{"name":"","kind":"draw|event|mode|sale","returning":false,"vehicle":false}]}',
        '- "vehicle" is true for a draw whose top reward is a vehicle (a motorcycle, car or ATV).',
        '- start and end exactly as the page lists them (M/D); "season" when it runs all season; null when no end is given.',
        '- an item that runs in two separate windows is two rows, one per window.',
        '- an event\'s chapters, weeks or parts that have their own start dates are their own rows, under the chapter\'s own title as the page writes it ("Wasteland 141: Chapter 1 – Into the Wasteland"), as well as the event itself.',
        '- keep what an item IS in its name: a Battle Pass Vault stays "<name> Battle Pass Vault", a strongbox or crate keeps that word. A returning Battle Pass is never named as a season ("Season 10 — The Hunt").',
        '- a lucky draw, series armory, mythic drop or crate reward draw is "draw"; a playlist or game mode is "mode"; a sale, deal or discount event (like "12 Days of Deals") is "sale"; a bundle, store offer, first-purchase offer, Table Tactics offer or limited-time card event is "offer"; anything else is "event". "returning" is true for a returning offer or a rerun.',
        '- items the pages name with no date go in "undated", including ones only described in the blog\'s text and not in its calendar: a Secret Cache, a card event, a rerun, a returning offer (the Season 11 blog\'s "LW3-Tundra — Mothership" Secret Cache was missed when only the calendar was listed).',
        NAME_RULE,
        '- Never invent an item or a date that is not on the pages.',
    ].join('\n');
    const res = await vertexGenerate([{ text: prompt }], { taskName: 'news_official_read', tools: [{ urlContext: {} }], thinkingLevel: 'LOW', withUsage: true, timeoutMs: 3 * 60 * 1000 });
    if (onUsage) onUsage(res.usage, res.location);
    const retrieved = (res.meta?.urlMetadata || []).filter(u => /SUCCESS/.test(u.urlRetrievalStatus || '')).map(u => u.retrievedUrl);
    return { ...res.parsed, retrieved };
}

const DAY_MS = 24 * 60 * 60 * 1000;
// Double CP is read off the official calendar's own wording (his ask, 2026-12-06 12:29 EST: detected from the calendar, not asked in the end-date prompt), with the bulk paste's rule: a CP word and a doubling word side by side, never either alone ("CP Rebate", "2x XP").
const DOUBLE_CP = /\b(?:2x|x2|double)\s*(?:cp|cod\s*points)\b|\b(?:cp|cod\s*points)\s*(?:2x|x2)\b/i;
const MAX_ITEMS = 60; // Season 11's pages held 30 dated and 13 undated items
const KIND = { draw: 'draw', event: 'event', mode: 'mode', sale: 'event', offer: 'event' };
// "12/31" read in the season's year; a month well before the season starts is the next year (a December season lists January ends).
function readMD(md, bpStart) {
    const m = String(md || '').match(/^\s*(\d{1,2})\/(\d{1,2})\s*$/);
    if (!m) return null;
    const s = new Date(bpStart); let y = s.getUTCFullYear();
    const month = Number(m[1]) - 1;
    if (month < s.getUTCMonth() - 2) y += 1;
    return new Date(Date.UTC(y, month, Number(m[2])));
}
// The official read as draftMerge items. An end day runs through that day (the inclusive end rule, .claude/rules/design-decisions.md), so it is stored as 00:00 UTC of the next day; "season" or no end is All Season. An undated item sits on the season start with no startText, the placeholder news triage already uses, so a later dated post replaces it.
function toItems(read, { bpStart }) {
    const items = [];
    // The pages are third-party text, so names are cleaned as a post's are (mentions, links, markdown; 120 characters) and the list is capped (commit security review, 2026-12-06 19:44 EST).
    const { cleanName } = require('./model');
    const base = r => ({ where: 'draft', change: r.returning ? 'returning' : 'new', name: cleanName(r.name), rewards: [], certainty: 'confirmed', drawType: r.returning ? 'returning' : 'new', kind: KIND[r.kind] || 'event', sale: r.kind === 'sale', offer: r.kind === 'offer', official: true, doubleCP: DOUBLE_CP.test(String(r.name || '')), ...(r.kind === 'draw' && r.vehicle === true ? { priceType: 'legendaryGunReactive' } : {}) }); // a vehicle draw prices as the Ford collab draws (his rule, 2026-12-06 14:00 EST)
    // A season title is never a calendar item (the Season 11 replay, 2026-12-06 20:05 EST: three returning Battle Pass Vaults came back named "Season 10 — The Hunt" and escaped the vault skip).
    const notSeason = r => r && !/^season\s+\d+\s+[—-]/i.test(String(r.name || ''));
    for (const r of (read?.calendar || []).filter(notSeason).slice(0, MAX_ITEMS)) {
        const start = readMD(r.start, bpStart); if (!r.name || !start) continue;
        const endDay = /^\s*season\s*$/i.test(String(r.end || '')) ? null : readMD(r.end, bpStart);
        items.push({ ...base(r), start, startText: String(r.start), end: endDay ? new Date(endDay.getTime() + DAY_MS) : null, endText: r.end ? String(r.end) : '' });
    }
    for (const r of (read?.undated || []).filter(notSeason).slice(0, MAX_ITEMS)) { if (r && r.name) items.push({ ...base(r), start: new Date(bpStart), startText: '', end: null, endText: '' }); }
    // One name in two separate windows is two rows (Season 11's 10v10 Shipment ran 12/10-12/16 and 12/31-1/6, and the first reads kept only one): each dated row of a repeated name carries `windows`, which draftMerge.js uses to match rows by their start day instead of merging them.
    const count = {};
    for (const it of items) if (it.startText) count[it.name.toLowerCase()] = (count[it.name.toLowerCase()] || 0) + 1;
    for (const it of items) if (it.startText && count[it.name.toLowerCase()] > 1) it.windows = count[it.name.toLowerCase()];
    return items;
}

module.exports = { blogCandidates, linksIn, noteLinks, searchLinks, readOfficial, toItems, readMD, seasonIn, BLOG, REDDIT };
