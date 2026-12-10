// scripts/newsOfficial.test.js -- utils/newsTriage/official.js (season-auto-draft, spec § 6): finding the season's official links in posts, and turning the official read into draft items. The strings are the real Season 9-11 links from #leaks (checked 2026-12-06 18:35 EST).
const assert = require('assert');
const O = require('../utils/newsTriage/official');
const M = require('../utils/newsTriage/draftMerge');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const D = s => new Date(s);

t('a #leaks post with the season blog link names its season', () => {
    const f = O.linksIn('Season 11 is here! https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland');
    assert.deepStrictEqual(f.blog, { url: 'https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland', season: 11 });
    assert.strictEqual(O.linksIn('https://www.callofduty.com/ca/en/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland').blog.season, 11, 'a regional blog path');
});
t('a Reddit season post names its season; a share link counts only beside a season number', () => {
    assert.strictEqual(O.linksIn('https://www.reddit.com/r/CallOfDutyMobile/comments/1yca93y/introducing_season_11_winter_wasteland/').reddit.season, 11);
    assert.strictEqual(O.linksIn('Season 10 calendar: https://www.reddit.com/r/CallOfDutyMobile/s/zg6Tr2RwiE').reddit, undefined, 'a share link hides who posted it, so it is never kept');
    assert.strictEqual(O.linksIn('https://www.reddit.com/r/CallOfDutyMobile/comments/abc123/my_season_11_tier_list/').reddit, undefined, 'a fan post in the subreddit is not the official post');
    assert.strictEqual(O.toItems({ calendar: [{ name: '<@123> Free CP @everyone [link](https://x.y)', start: '12/10', end: '12/16', kind: 'event' }] }, { bpStart: new Date('2026-12-10') })[0].name, 'Free CP link', 'names are cleaned like a post\'s');
    assert.deepStrictEqual(O.linksIn('http://www.CallofDuty.com/mobile'), {}, 'the bare mobile page is not a season post');
});
t('M/D reads in the season year, and a January end of a December season is the next year', () => {
    const bp = D('2026-12-10');
    assert.strictEqual(O.readMD('12/31', bp).toISOString(), '2026-12-31T00:00:00.000Z');
    assert.strictEqual(O.readMD('1/13', bp).toISOString(), '2027-01-13T00:00:00.000Z');
    assert.strictEqual(O.readMD('season', bp), null);
});
t('the official read becomes draft items: inclusive ends, All Season, undated on the placeholder, sales flagged, windows kept apart', () => {
    const items = O.toItems({ calendar: [
        { name: 'Bounty Cashout MP Mode', start: '12/10', end: '1/13', kind: 'mode' },
        { name: '10v10 Shipment MP Playlist', start: '12/10', end: '12/16', kind: 'mode' },
        { name: '10v10 Shipment MP Playlist', start: '12/31', end: '1/6', kind: 'mode' },
        { name: 'Fallout Series Vault', start: '12/11', end: 'season', kind: 'draw' },
        { name: '12 Days of Deals Sale', start: '12/20', end: '12/31', kind: 'sale' },
        { name: 'Holiday Cheer Draw', start: '12/21', end: null, kind: 'draw', returning: true },
    ], undated: [{ name: 'Xmas Limited-Time Card Event', kind: 'event' }] }, { bpStart: D('2026-12-10') });
    assert.strictEqual(items.length, 7);
    assert.strictEqual(items[0].end.toISOString(), '2027-01-14T00:00:00.000Z', 'an end day runs through that day');
    assert.strictEqual(items[0].kind, 'mode');
    assert.strictEqual(items[3].end, null, 'season = All Season');
    assert.ok(items[4].sale && items[4].kind === 'event', 'a sale is an event row, flagged');
    assert.strictEqual(items[5].drawType, 'returning');
    assert.strictEqual(items[6].startText, '', 'undated sits on the season start as a placeholder');
    const d = { newDraws: [], returningDraws: [], calendar: [] };
    M.applyDraftChanges(d, M.planDraftChanges(d, items, { id: 'official-11', channelId: 'official-web', official: true }).changes);
    assert.strictEqual(d.calendar.filter(r => r.title === '10v10 Shipment MP Playlist').length, 2, 'two windows of one name are two rows');
    assert.strictEqual(M.planDraftChanges(d, items, { id: 'official-11', channelId: 'official-web', official: true }).changes.length, 0, 'reading the same calendar again changes nothing');
    assert.ok(d.returningDraws.some(r => r.title === 'Holiday Cheer Draw'), 'a returning draw goes on Returning, with the placeholder');
});
t('Double CP is read off the official wording, sales are flagged rows, and the draw end-date prompt no longer asks Double CP', () => {
    const items = O.toItems({ calendar: [
        { name: '2X CP Top-Up Event', start: '12/12', end: '12/14', kind: 'event' },
        { name: 'CP Rebate Offer', start: '12/12', end: '12/14', kind: 'sale' },
        { name: 'Double XP Weekend', start: '12/12', end: '12/14', kind: 'event' },
    ] }, { bpStart: D('2026-12-10') });
    assert.deepStrictEqual(items.map(i => Boolean(i.doubleCP)), [true, false, false], 'a CP word and a doubling word together, never either alone');
    const d = { newDraws: [], returningDraws: [], calendar: [] };
    M.applyDraftChanges(d, M.planDraftChanges(d, items, { id: 'official-11', channelId: 'official-web', official: true }).changes);
    assert.ok(d.calendar.find(r => r.title === '2X CP Top-Up Event').isDoubleCP);
    assert.ok(d.calendar.find(r => r.title === 'CP Rebate Offer').isSale, 'a sale row carries isSale');
    // Offers apart from sales (2026-12-09 20:51 EST): an "offer" read is an event row with isOffer and never isSale, even when its name ends in "Sale".
    const off = O.toItems({ calendar: [{ name: 'Ghost Loose Ends Bundle Sale', start: '12/29', end: '1/4', kind: 'offer' }] }, { bpStart: D('2026-12-10') });
    assert.ok(off[0].offer && off[0].kind === 'event', 'an offer is an event row, flagged');
    const d2 = { newDraws: [], returningDraws: [], calendar: [] };
    M.applyDraftChanges(d2, M.planDraftChanges(d2, off, { id: 'official-11', channelId: 'official-web', official: true }).changes);
    const row = d2.calendar.find(r => r.title === 'Ghost Loose Ends Bundle Sale');
    assert.ok(row.isOffer && !row.isSale, 'an offer row carries isOffer, not isSale');
    const manage = require('../commands/manage');
    const count = m => m.toJSON().components.length;
    assert.strictEqual(count(manage.buildCalendarAddModal({ title: 'X Draw', noDoubleCp: true })), 4);
    // No box asks Double CP since 2026-12-10 02:33 EST: the title says it.
    assert.strictEqual(count(manage.buildCalendarAddModal({ title: 'X Event' })), 4, 'no box asks Double CP');
    assert.strictEqual(count(manage.buildEditCalendarModal({ title: 'X Draw', date: D('2026-12-10') }, 'id', { noDoubleCp: true })), 4);
    const ready = require('../utils/emojiReady');
    assert.ok(!ready('<a:Sale:0>') && ready('<a:2xCP:1568447712368525312>'), 'a stand-in emoji id is never drawn');
});
t('a season title is never an item, and a named skip matches with a kind word after it', () => {
    const items = O.toItems({ calendar: [], undated: [{ name: 'Season 10 — The Hunt', kind: 'sale' }, { name: 'Polar Recon Themed Event', kind: 'event' }] }, { bpStart: D('2026-12-10') });
    assert.deepStrictEqual(items.map(i => i.name), ['Polar Recon Themed Event']);
    assert.strictEqual(M.skippedKind('Polar Recon Themed Event'), 'named');
    assert.strictEqual(M.skippedKind('Polar Recontest Event'), null, 'only the whole name');
});
t('a Draw and a Series Armory are never one item; a vehicle draw from the official read prices as the Ford draws', () => {
    const d = { newDraws: [], returningDraws: [], calendar: [] };
    const leak = { id: 'l', channelId: 'leaks', official: false };
    M.applyDraftChanges(d, M.planDraftChanges(d, [{ where: 'draft', kind: 'draw', change: 'new', name: 'Holiday Draw', start: D('2026-12-24'), startText: '12/24', certainty: 'confirmed', rewards: [] }], leak).changes);
    const items = O.toItems({ calendar: [{ name: 'Holiday Series Armory', start: '12/25', end: '2/2', kind: 'draw', returning: true }, { name: 'Throttle Up Draw', start: '12/22', end: '1/4', kind: 'draw', vehicle: true }] }, { bpStart: D('2026-12-10') });
    M.applyDraftChanges(d, M.planDraftChanges(d, items, { id: 'official-11', channelId: 'official-web', official: true }).changes);
    assert.ok(d.returningDraws.some(r => r.title === 'Holiday Series Armory'), 'the armory is its own row');
    assert.ok(d.newDraws.some(r => r.title === 'Holiday Draw'));
    assert.strictEqual(d.newDraws.find(r => r.title === 'Throttle Up Draw').priceType, 'legendaryGunReactive');
});
t('the blog address is built from the season title and start: that month and the one before', () => {
    assert.deepStrictEqual(O.blogCandidates('Season 11 — Winter Wasteland', D('2026-12-10')), [
        'https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland',
        'https://www.callofduty.com/blog/2026/11/call-of-duty-mobile-season-11-winter-wasteland',
    ]);
    assert.strictEqual(O.blogCandidates('Season 10 — 7th Anniversary', D('2026-11-12'))[0], 'https://www.callofduty.com/blog/2026/11/call-of-duty-mobile-season-10-7th-anniversary', 'the real Season 10 address');
    assert.ok(O.blogCandidates('Season 1 — New Year', D('2027-01-14'))[1].includes('/2026/12/'), 'January looks back into December');
    assert.deepStrictEqual(O.blogCandidates('', D('2026-12-10')), []);
});
t('the official calendar moves a leak-written New draw to Returning', () => {
    const d = { newDraws: [], returningDraws: [], calendar: [] };
    M.applyDraftChanges(d, M.planDraftChanges(d, [{ where: 'draft', kind: 'draw', change: 'new', drawType: 'new', name: 'Rock & Requiem Mythic Drop', start: D('2026-12-10'), startText: '', certainty: 'confirmed', rewards: [] }], { id: 'l', channelId: 'leaks', official: false }).changes);
    M.applyDraftChanges(d, M.planDraftChanges(d, O.toItems({ undated: [{ name: 'Rock & Requiem Mythic Drop', kind: 'draw', returning: true }] }, { bpStart: D('2026-12-10') }), { id: 'official-11', channelId: 'official-web', official: true }).changes);
    assert.strictEqual(d.newDraws.length, 0); assert.strictEqual(d.returningDraws.length, 1);
});
console.log(`newsOfficial: ${n} passed`);
