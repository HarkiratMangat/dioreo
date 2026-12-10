// scripts/seasonAutoFields.test.js -- draftMerge.js planSeasonFields (season-auto-draft, spec § 1). The Season 11 case is the real one from 2026-12-06 12:20 EST (the morning snapshot): the draft reset Ranked and DMZ to their defaults and left the battle pass end empty.
const assert = require('assert');
const { planSeasonFields, applyDraftChanges, undoDraftChanges } = require('../utils/newsTriage/draftMerge');
const D = s => new Date(s);
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const live = { currentSeasonTitle: 'Season 10 — 7th Anniversary', bpStart: D('2026-11-12'), bpEnd: D('2026-12-10'), rankTitle: 'Ranked Series 4', rankStart: D('2026-11-12'), rankEnd: D('2027-01-13'), dmzTitle: 'DMZ Season 2', dmzStart: D('2026-11-12'), dmzEnd: D('2027-05-26') };
const s11 = () => ({ currentSeasonTitle: 'Season 11 — Winter Wasteland', bpTitle: 'Battle Pass', bpStart: D('2026-12-10'), bpEnd: null, bpEndTBD: true, rankTitle: 'Ranked Series', rankStart: null, dmzTitle: 'DMZ Season', dmzStart: null });

t('Season 11: Ranked and DMZ carry, BP title derived, BP end pre-filled from the Ranked end', () => {
    const d = s11(); const r = planSeasonFields(d, live);
    assert.deepStrictEqual(r.parts, { bp: 'changes', rank: 'carries', dmz: 'carries' });
    applyDraftChanges(d, r.changes);
    assert.strictEqual(d.rankTitle, 'Ranked Series 4'); assert.strictEqual(d.dmzTitle, 'DMZ Season 2');
    assert.strictEqual(d.rankStart.toISOString(), '2026-11-12T00:00:00.000Z'); assert.strictEqual(d.dmzEnd.toISOString(), '2027-05-26T00:00:00.000Z');
    assert.strictEqual(d.bpTitle, 'Season 11: Winter Wasteland');
    assert.strictEqual(d.bpEnd.toISOString(), '2027-01-13T00:00:00.000Z'); assert.strictEqual(d.bpEndTBD, false);
    assert.strictEqual(d.newsSeasonSet.bpEnd.prefill, 'rankEnd'); assert.strictEqual(d.newsSeasonSet.bpEnd.rank, 0);
    assert.match(r.changes[0].name, /Ranked Series 4 and DMZ Season 2 carried over .*2027-01-13 pre-filled/);
});
t('a value he typed is never replaced', () => {
    const d = { ...s11(), rankTitle: 'Ranked Series 5', bpTitle: 'My BP', bpEnd: D('2027-01-20') };
    applyDraftChanges(d, planSeasonFields(d, live).changes);
    assert.strictEqual(d.rankTitle, 'Ranked Series 5'); assert.strictEqual(d.bpTitle, 'My BP'); assert.strictEqual(d.bpEnd.toISOString(), '2027-01-20T00:00:00.000Z');
    assert.strictEqual(d.dmzTitle, 'DMZ Season 2');
});
t('a Ranked season that ends when the next starts changes, so nothing carries and the BP end stays unknown', () => {
    const l = { ...live, rankEnd: D('2026-12-10') }; const d = s11(); const r = planSeasonFields(d, l);
    assert.strictEqual(r.parts.rank, 'changes'); applyDraftChanges(d, r.changes);
    assert.strictEqual(d.rankTitle, 'Ranked Series'); assert.strictEqual(d.bpEnd, null);
});
t('a running season with a TBD end carries as TBD', () => {
    const l = { ...live, dmzEnd: null, dmzEndTBD: true }; const d = s11(); applyDraftChanges(d, planSeasonFields(d, l).changes);
    assert.strictEqual(d.dmzTitle, 'DMZ Season 2'); assert.strictEqual(d.dmzEndTBD, true);
});
t('a second run changes nothing (idempotent)', () => {
    const d = s11(); applyDraftChanges(d, planSeasonFields(d, live).changes);
    assert.strictEqual(planSeasonFields(d, live).changes.length, 0);
});
t('no draft start or no live doc: nothing planned', () => {
    assert.strictEqual(planSeasonFields({ ...s11(), bpStart: null }, live).changes.length, 0);
    assert.strictEqual(planSeasonFields(s11(), null).changes.length, 0);
});
t('Undo puts every field back, and keeps one he changed since', () => {
    const d = s11(); const { undo } = applyDraftChanges(d, planSeasonFields(d, live).changes);
    d.dmzTitle = 'DMZ Season 3';
    const stats = {}; undoDraftChanges(d, undo, stats);
    assert.strictEqual(d.rankTitle, 'Ranked Series'); assert.strictEqual(d.bpEnd, null); assert.strictEqual(d.bpTitle, 'Battle Pass');
    assert.strictEqual(d.dmzTitle, 'DMZ Season 3'); assert.ok(stats.kept >= 1);
});
t('launch day: a TBD or Ranked-end battle pass end asks him to confirm, once', () => {
    const { seasonEndToConfirm } = require('../utils/drawEndReminder');
    const live = { currentSeasonTitle: 'Season 11 — Winter Wasteland', bpStart: D('2026-12-10'), bpEnd: D('2027-01-13'), rankEnd: D('2027-01-13') };
    const day1 = D('2026-12-10T00:05:00Z').getTime();
    assert.ok(seasonEndToConfirm(live, day1), 'a pre-filled end asks');
    assert.ok(seasonEndToConfirm({ ...live, bpEnd: null, bpEndTBD: true }, day1), 'a TBD end asks');
    // Every season asks since 2026-12-10 02:06 EST (Season 11's end was a real date, a day early, and nothing asked).
    assert.match(seasonEndToConfirm({ ...live, bpEnd: D('2027-01-20') }, day1).text, /^reads \*\*<t:\d+:f>\*\* \(<t:\d+:R>\)$/, 'an end he typed asks too');
    assert.ok(seasonEndToConfirm(live, D('2026-12-13').getTime(), '', { onPromote: true }), 'a promote asks whatever the day');
    assert.strictEqual(seasonEndToConfirm(live, D('2026-12-13').getTime(), D('2026-12-10').toISOString(), { onPromote: true }), null, 'but still once per season');
    assert.strictEqual(seasonEndToConfirm(live, day1, D('2026-12-10').toISOString()), null, 'once per season');
    assert.strictEqual(seasonEndToConfirm(live, D('2026-12-13').getTime()), null, 'only on launch day');
});
t('the briefing shows the season checklist with only what fails', () => {
    const { buildBriefing } = require('../utils/newsTriage/card');
    const { draftReadiness } = require('../utils/newsTriage/readiness');
    const d = s11(); applyDraftChanges(d, planSeasonFields(d, live).changes);
    d.newDraws = [{ title: 'Throttle Up Draw', thumbnailUrl: require('../utils/placeholders').PLACEHOLDER.square, priceType: '' }];
    const r = draftReadiness({ draft: { ...d, active: true } });
    const text = JSON.stringify(buildBriefing({ stats: {}, readiness: r }));
    assert.match(text, /Season checklist\*\*: \d+ of 13 pass/);
    assert.match(text, /pre-filled from the Ranked end: confirm it in-game/);
    assert.match(text, /waiting for a picture: Throttle Up Draw/);
    assert.ok(text.length < 4000);
    const r2 = draftReadiness({ draft: { active: true, bpStart: D('2026-12-10'), newDraws: [{ title: 'Capylulu Draw' }, { title: 'Capylulu Headgear Draw' }, { title: 'Holiday Cheer Draw' }], calendar: [] } });
    assert.deepStrictEqual(r2.lookAlikes, ['Capylulu Draw / Capylulu Headgear Draw'], 'a bare <X> Draw beside a longer one is flagged, nothing else');
    assert.match(JSON.stringify(buildBriefing({ stats: {}, readiness: r2 })), /Might be one draw/);
    const r3 = draftReadiness({ draft: { active: true, bpStart: D('2026-12-10'), calendar: [{ title: 'Wasteland 141 Themed Event', category: 'event' }, { title: 'Fallout: Wasteland 141 Themed Event', category: 'event' }, { title: 'Capylulu Event', category: 'event' }] } });
    assert.deepStrictEqual(r3.lookAlikeRows, ['Wasteland 141 Themed Event / Fallout: Wasteland 141 Themed Event']);
});
console.log(`seasonAutoFields: ${n} passed`);
