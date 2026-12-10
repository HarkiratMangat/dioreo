// scripts/doubleCpEmoji.test.js -- a Double CP row wears the 2X CP emoji on /calendar and /calendar's Today page (2026-11-11 22:03 EST, Harkirat: "use our 2x cp emoji as well. and add the emoji beside the calendar event as well"). The emoji is read at render time, so each bot shows its own copy.
const assert = require('assert');
const emojis = require('../utils/emojiMap');
const cal = require('../commands/calendar');
assert.ok(emojis.doubleCp, 'the map has the 2X CP emoji');
const doc = { bpEnd: new Date('2027-01-01T00:00:00Z'), calendar: [], newDraws: [], returningDraws: [] };
const row = (isDoubleCP) => ({ title: '2X COD Points Event', date: new Date('2026-11-10T00:00:00Z'), endDate: new Date('2026-11-20T00:00:00Z'), category: 'event', isDoubleCP });
const now = Date.parse('2026-11-12T00:00:00Z');
assert.ok(cal.buildEntryLine(row(true), doc, now).includes(emojis.doubleCp), 'a Double CP row shows the emoji');
assert.ok(!cal.buildEntryLine(row(false), doc, now).includes(emojis.doubleCp), 'any other row does not');
console.log('  ✓ a Double CP row wears the 2X CP emoji on /calendar; any other row does not');
// Offers and sales (2026-12-09 20:56 EST, his "% badge for offers, cp on fire for sales"): each row wears its own emoji and never the other's.
const flagged = (f) => ({ ...row(false), title: 'X', ...f });
assert.ok(cal.buildEntryLine(flagged({ isSale: true }), doc, now).includes(emojis.sale) && !cal.buildEntryLine(flagged({ isSale: true }), doc, now).includes(emojis.offer), 'a sale wears the sale emoji only');
assert.ok(cal.buildEntryLine(flagged({ isOffer: true }), doc, now).includes(emojis.offer) && !cal.buildEntryLine(flagged({ isOffer: true }), doc, now).includes(emojis.sale), 'an offer wears the offer emoji only');
console.log('  ✓ a sale wears the CP-on-fire emoji and an offer the % badge');
// A live row whose end is not announced yet reads end TBA, never "ends with the season"; an All Season row still runs with the season.
const live = { title: 'Mothership Secret Cache', date: new Date('2026-11-10T00:00:00Z'), endDate: null, category: 'draw' };
assert.ok(cal.buildEntryLine({ ...live, isOngoing: false }, doc, now).includes('end TBA'), 'TBA end');
assert.ok(!cal.buildEntryLine({ ...live, isOngoing: true }, doc, now).includes('TBA'), 'an All Season row is not TBA');
console.log('  ✓ a live row with no announced end reads end TBA');

// The Draws page stays under Discord's 4,000 characters however many draws a season holds (2026-12-09 21:27 EST: Season 11's draft measured 4,879 and Discord refused the page), dropping whole entries, never cutting a line.
{
    const big = { bpStart: new Date('2026-12-10T00:00:00Z'), bpEnd: new Date('2027-01-13T00:00:00Z'), calendar: [], newDraws: [], returningDraws: [] };
    for (let i = 0; i < 40; i++) {
        const t = `Returning Draw Number ${i} With A Long Title`, start = new Date(Date.UTC(2026, 11, 10 + (i % 30)));
        big.returningDraws.push({ title: t, date: start, items: [] });
        big.calendar.push({ title: t, category: 'draw', date: start, endDate: new Date(start.getTime() + 14 * 86400000), isOngoing: false });
        if (i < 15) { const n = `New Draw ${i} Title`; big.newDraws.push({ title: n, date: start, items: [] }); big.calendar.push({ title: n, category: 'draw', date: start, endDate: new Date(start.getTime() + 14 * 86400000), isOngoing: false }); }
    }
    const texts = [];
    const walk = x => { if (Array.isArray(x)) return x.forEach(walk); if (x && typeof x === 'object') { if (x.type === 10) texts.push(x.content); Object.values(x).forEach(walk); } };
    // The Returning Draws page, the long one since New and Returning became two pages (2026-12-10 02:06 EST).
    walk(JSON.parse(JSON.stringify(cal.buildContainer(big, cal.RETURNING_PAGE, undefined, true, 'all', null, { nowMs: Date.parse('2026-12-10T12:00:00Z') }))));
    const total = texts.reduce((n, t) => n + t.length, 0);
    assert.ok(total <= 4000, `the Draws page holds ${total} characters, over Discord's 4,000`);
    assert.ok(texts.some(t => /\*\*…and \d+ more\. Pick a filter to see them\.\*\*/.test(t)), 'the hidden entries are counted, in bold');
    assert.ok(!texts.join('\n').split('\n').some(l => /<t:\d*$|<a?:\w*$/.test(l)), 'no line ends inside a timestamp or emoji tag');
    console.log(`  ✓ a 55-draw season's Draws page fits Discord's 4,000 characters (${total})`);
}
