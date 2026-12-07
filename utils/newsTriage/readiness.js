// utils/newsTriage/readiness.js -- what the Next Season Draft has and lacks, read off the document alone. Moved out of pipeline.js (2026-11-08 12:23 EST) unchanged, so the daily briefing, the promote check and /manage's Needs a Look (handlers/manage/seasonPanel/views.js) all read the same checks, and /manage never requires the stateful pipeline.
const DAY_MS = 24 * 60 * 60 * 1000;

function draftReadiness(d) {
    const draft = d?.draft || {};
    const calendar = draft.calendar || []; const draws = [...(draft.newDraws || []), ...(draft.returningDraws || [])];
    if (!draft.active && !draft.bpStart && !calendar.length && !draws.length) return null;
    const day = x => (x ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date(x).getUTCMonth()]} ${new Date(x).getUTCDate()}` : '');
    const sq = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const part = (title, def, end, tbd) => (title && title !== def ? `${title}${end ? `, ends ${day(end)}` : tbd ? ', end TBD' : ''}` : (end ? `ends ${day(end)}` : ''));
    return {
        title: draft.currentSeasonTitle || '', bpStart: day(draft.bpStart), bpEnd: draft.bpEndTBD ? 'TBD' : day(draft.bpEnd),
        ranked: part(draft.rankTitle, 'Ranked Series', draft.rankEnd, draft.rankEndTBD), dmz: part(draft.dmzTitle, 'DMZ Season', draft.dmzEnd, draft.dmzEndTBD),
        calendar: calendar.length, draws: draws.length, fromNews: [...calendar, ...draws].filter(r => r.newsSource).length,
        noImage: calendar.filter(r => r.category === 'draw' && !draws.some(x => sq(x.title) === sq(r.title))).map(r => r.title),
        noEnd: calendar.filter(r => (!r.endDate && !r.isOngoing) || (r.newsSource && r.newsSource.noEnd)).map(r => r.title),
        // Only rows the AI judged EXPECTED (rank 1). Rank 2 is a confirmed read from #leaks, which reposts CODM's own calendar: 35 of Season 9's 42 drafted rows, so listing it warned about nearly everything (2026-11-05 15:34 EST).
        leakOnly: [...calendar, ...draws].filter(r => r.newsSource && r.newsSource.rank === 1).map(r => r.title),
        stillRunning: draft.bpStart ? (d?.calendar || []).filter(r => !r.endDate && !r.isOngoing && r.date && new Date(r.date) > new Date(new Date(draft.bpStart) - 30 * DAY_MS) && !calendar.some(x => sq(x.title) === sq(r.title))).map(r => r.title) : [],
        // For the promote check (2026-11-05 15:23 EST): rows dated before the season starts that were not carried over (left from an earlier plan), draw rows with no calendar row (no dates on /calendar), the same title twice in one list, and a live season that does not end when this one starts.
        early: draft.bpStart ? calendar.filter(r => r.date && new Date(r.date) < new Date(new Date(draft.bpStart) - DAY_MS) && !(r.newsSource && r.newsSource.carried) && !(r.endDate && new Date(r.endDate) > new Date(draft.bpStart))).map(r => r.title) : [],
        noCalendar: draws.filter(x => !calendar.some(r => r.category === 'draw' && sq(r.title) === sq(x.title))).map(x => x.title),
        twice: [...new Set([...calendar.map(r => `${r.category}|${sq(r.title)}`), ...draws.map(x => `d|${sq(x.title)}`)].filter((k, i, a) => a.indexOf(k) !== i))].length,
        // One item on two /calendar pages (2026-12-06 14:06 EST, his "thats something to flag then"): keyed `category|title`, the check above never saw Fallout Series Vault as a draw row and an event row. A Series Vault is a Series Armory.
        crossPage: [...new Set(calendar.filter(r => calendar.some(x => x !== r && (x.category || 'event') !== (r.category || 'event') && sq(x.title.replace(/series vault/i, 'series armory')) === sq(r.title.replace(/series vault/i, 'series armory')))).map(r => r.title))],
        // Draws staged with the "No image yet" placeholder, waiting for a picture (2026-12-06 14:29 EST).
        pendingPicture: draws.filter(x => require('../placeholders').isPlaceholder(x.thumbnailUrl)).map(x => x.title),
        noPriceType: draws.filter(x => !x.priceType).map(x => x.title),
        // Draws that may be one draw (2026-12-06 20:50 EST, his "flag things like this for my eyes"): a bare "<X> Draw" beside a longer "<X> … Draw" (Capylulu Draw beside Capylulu Headgear Draw, his "just a dupe of headgear draw"). Only flagged, never merged: the same shape is Holiday Draw beside Holiday Cheer Draw, two different draws. Calendar rows that may be one item under two names (the replay's "Wasteland 141 Themed Event" beside "Fallout: Wasteland 141 Themed Event"): one name's words, without kind words, all inside the other's, on the same page. Flagged only.
        lookAlikeRows: (() => { const FILL = new Set(['themed', 'event', 'events', 'mp', 'br', 'mode', 'playlist', 'sale', 'offer', 'the', 'operation', 'a', 'of', 'x', 'codm', 'cod']); const w = t => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x && !FILL.has(x)); const out = []; for (const a of calendar) for (const b of calendar) { if (a === b || (a.category || 'event') !== (b.category || 'event') || a.title === b.title) continue; const x = w(a.title), y = w(b.title); if (x.length && (x.length < y.length || (x.length === y.length && a.title < b.title)) && x.every(t => y.includes(t))) out.push(`${a.title} / ${b.title}`); } return [...new Set(out)]; })(),
        lookAlikes: (() => { const base = t => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); const out = []; for (const a of draws) for (const b of draws) { const x = base(a.title), y = base(b.title); if (a !== b && /\sdraw$/.test(x) && /\sdraw$/.test(y) && y.length > x.length && y.startsWith(x.replace(/ draw$/, ' '))) out.push(`${a.title} / ${b.title}`); } return [...new Set(out)]; })(),
        // The season checklist's own fields (season-auto-draft, 2026-12-06 20:00 EST; local/project/features/season-auto-draft/season-checklist.md): a battle pass end the run pre-filled from the Ranked end and he has not changed, the season emoji, the three /calendar banners.
        bpEndPrefill: Boolean(draft.bpEnd && draft.newsSeasonSet?.bpEnd?.prefill && new Date(draft.newsSeasonSet.bpEnd.value).getTime() === new Date(draft.bpEnd).getTime()),
        noEmoji: !draft.currentSeasonEmoji,
        noBanners: !draft.drawsBannerUrl && !draft.eventsBannerUrl && !draft.playlistsBannerUrl,
        seamGap: draft.bpStart && d?.bpEnd && !d?.bpEndTBD && Math.abs(new Date(draft.bpStart) - new Date(d.bpEnd)) > DAY_MS / 2 ? `this season ends ${day(d.bpEnd)}, next starts ${day(draft.bpStart)}` : '',
        // Consumer audit (2026-11-05 17:18 EST): Promote to Live drops newsSource, so a row still on its placeholder date (a dateless item sits on the season start) reads on /calendar as starting on day one, with nothing left to say no post ever dated it.
        undated: [...calendar, ...draws].filter(r => r.newsSource && r.newsSource.dated === false).map(r => r.title),
        // fullBoxes (a /manage box near its 4,000 characters) retired 2026-11-09: the draft boxes open empty and add or update now (utils/draftPaste.js).
        startsAt: draft.bpStart || null,
        autoPromote: Boolean(draft.autoPromote && draft.bpStart),
    };
}

module.exports = { draftReadiness, DAY_MS };
