// utils/search.js Shared autocomplete matching used everywhere the bot offers a live dropdown (loadout weapon search across /dmz, /gunsmith mp; /manage's draws + loadouts search; /patch notes' version search). Plain substring matching alone missed real queries like "dlq" against a stored name of "DL Q33" -- the space between "DL" and "Q33" breaks the literal character sequence a naive `.includes()` needs. Stripping spaces/hyphens/underscores/periods from both sides before comparing fixes that specific class of miss without going as far as true fuzzy/subsequence matching (skipping letters), which would start returning noisy, hard-to-predict matches for a dataset this size.
function normalizeForSearch(str) {
    return str.toLowerCase().replace(/[\s\-_.]/g, '');
}

function fuzzyMatch(query, target) {
    if (!query) return true;
    return normalizeForSearch(target).includes(normalizeForSearch(query));
}

// Purpose-built for ONE thing: deciding whether a draw in newDraws/returningDraws and an explicit `category: 'draw'` calendar entry refer to the SAME real draw, for calendar.js's Draws-section auto-merge (added 2026-07-31 13:30 EDT). fuzzyMatch() above requires one full name to be a literal substring of the other, which real admin-typed titles for the same draw routinely fail — verified against Harkirat's own live data: "Persona 5 Royal (Operator) Series Armory" vs "Persona 5 Operator Series Armory" (extra word + parens), "Shadow & Shade Mythic Draw" vs "Shadow and Shade Mythic Drop" (different final word entirely), "Crimson Moonlight Howl Double Draw" vs "Crimson Moonlight Howl (It Goes Two Draw)" (differently-worded double-draw suffix) — none of these are a substring of the other, so fuzzyMatch() silently failed to dedupe any of them.
//
// Instead: tokenize both titles into words, strip out CODM's own generic draw/category vocabulary (these appear in nearly every draw title and carry no distinguishing information on their own -- counting them caused a real false positive: "Free Legendary Weapon (Secret Cache)" vs "Persona 5 Weapon Series Armory" only share the word "weapon"), and require at least 2 shared DISTINCTIVE words. Two, not one, because a single shared distinctive word is still too weak a signal at these title lengths -- "The Chariot Draw" vs "Rewired Draw" share zero distinctive words (correct, they are different draws) once "draw" itself is excluded, but a 1-word threshold using a less complete exclusion list would have false-matched them on "draw" alone. Verified against 8 real title pairs from Harkirat's own data (4 genuine matches, 4 genuine non-matches) — see `scripts/calendarDedup.test.js`.
const GENERIC_DRAW_WORDS = new Set([
    'draw', 'draws', 'drop', 'drops', 'series', 'armory', 'armories', 'redux', 'mythic', 'double',
    'the', 'and', 'for', 'with', 'from', 'into'
]);

function distinctiveDrawTokens(title) {
    return new Set(
        (title || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
            .filter(w => w.length >= 3 && !GENERIC_DRAW_WORDS.has(w))
    );
}

// The same words in any order and case are the same draw, before the distinctive-word count below (2026-10-23 13:31 EDT): Season 9's "Halloween Series Armory" has only one distinctive word, so the two-word rule never matched it even against itself, and /calendar listed it twice (its calendar row and its /draws entry). Word order is ignored so "Halloween Armory Series" matches too.
const allDrawWords = title => (title || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');

// Two titles that each carry a number and share none are two draws (2026-12-09 21:29 EST): Season 11 runs "2025 World Champs Draw" beside "2026 World Champs Final Draw", which share "world" and "champs", so /calendar showed the 2025 row under the 2026 title and /draws could read the other's dates.
const numbersIn = t => new Set((String(t || '').match(/\d+/g) || []));
function isSameDrawTitle(a, b) {
    const na = numbersIn(a), nb = numbersIn(b);
    if (na.size && nb.size && ![...na].some(n => nb.has(n))) return false;
    if (allDrawWords(a) && allDrawWords(a) === allDrawWords(b)) return true;
    const tokensA = distinctiveDrawTokens(a);
    const tokensB = distinctiveDrawTokens(b);
    let shared = 0;
    for (const w of tokensA) if (tokensB.has(w)) shared++;
    return shared >= 2;
}

// WHICH ONE, when several match (found 2026-11-04 00:20 EST, Harkirat's /manage audit): isSameDrawTitle() is a yes/no, and every caller took the FIRST yes. Two different Street Fighter draws ("Champion's Collection ... (Weapons)" and "Hero's Collection ... (Operators)") share three distinctive words, so each matched the other's /calendar row, and a lookup for Hero returned Champion's row: an end date set for one draw would be written to the other's row. The same words in any order win outright; otherwise the candidate sharing the most distinctive words wins; a tie keeps the first, as before.
function bestDrawMatch(items, title, titleOf = x => x.title, same = isSameDrawTitle) {
    const wanted = allDrawWords(title);
    const hits = (items || []).filter(x => same(titleOf(x), title));
    if (hits.length < 2) return hits[0] || null;
    const exact = hits.find(x => wanted && allDrawWords(titleOf(x)) === wanted);
    if (exact) return exact;
    const mine = distinctiveDrawTokens(title);
    const score = x => { let n = 0; for (const w of distinctiveDrawTokens(titleOf(x))) if (mine.has(w)) n++; return n; };
    return hits.reduce((best, x) => (score(x) > score(best) ? x : best), hits[0]);
}

// Category-level search synonyms (2026-07-18, v2 quick-wins follow-up) -- a plain name/category substring match can never surface anything for a query like "pistol", since no stored weapon NAME contains that word for most Secondaries weapons (Combat Knife, J358, Crossbow, ...), and the category itself was never being matched against at all before this -- typing the bot's own category keyword ("smg", "lmg", ...) into /all silently returned nothing unless a weapon's name happened to contain those letters by coincidence. Working assumption behind adding this (Harkirat's own framing): meet the player where they actually are/type, don't require them to already know this bot's exact internal category label. Deliberately limited to REAL, unambiguous weapon-class terminology (the game's own category names + their standard full-word/plural forms, plus the common firearm-class words for Secondaries) -- NOT guessed community slang/nicknames, which risks a confidently wrong mapping worse than no mapping at all. 🔁 WIDENED 2026-10-19 20:30 EDT (Harkirat: "please expand the list for more aliases, such as MR for marksman, etc. or rifle, or pistol"). A value may be a LIST: a word that names several classes ("rifle" covers assault, marksman and sniper rifles) shows every one of them. Two-letter aliases (mr, sr, sg, mg) match only when typed in full; the prefix rule below needs three letters.
const RAW_CATEGORY_SYNONYMS = {
    'ar': 'AR', 'ars': 'AR', 'assault': 'AR', 'assault rifle': 'AR', 'assault rifles': 'AR',
    'smg': 'SMG', 'smgs': 'SMG', 'sub': 'SMG', 'submachine gun': 'SMG', 'submachine guns': 'SMG', 'sub machine gun': 'SMG',
    'lmg': 'LMG', 'lmgs': 'LMG', 'mg': 'LMG', 'light machine gun': 'LMG', 'light machine guns': 'LMG', 'machine gun': 'LMG', 'machine guns': 'LMG',
    'marksman': 'MARKSMAN', 'marksman rifle': 'MARKSMAN', 'marksman rifles': 'MARKSMAN', 'mr': 'MARKSMAN', 'mrs': 'MARKSMAN', 'dmr': 'MARKSMAN', 'dmrs': 'MARKSMAN',
    'sniper': 'SNIPER', 'snipers': 'SNIPER', 'sniper rifle': 'SNIPER', 'sniper rifles': 'SNIPER', 'sr': 'SNIPER', 'srs': 'SNIPER', 'bolt action': 'SNIPER',
    'shotgun': 'SHOTGUN', 'shotguns': 'SHOTGUN', 'sg': 'SHOTGUN', 'sgs': 'SHOTGUN', 'shotty': 'SHOTGUN', 'shottie': 'SHOTGUN',
    'secondary': 'SECONDARIES', 'secondaries': 'SECONDARIES', 'side arm': 'SECONDARIES', 'side arms': 'SECONDARIES',
    'pistol': 'SECONDARIES', 'pistols': 'SECONDARIES', 'handgun': 'SECONDARIES', 'handguns': 'SECONDARIES',
    'launcher': 'SECONDARIES', 'launchers': 'SECONDARIES', 'melee': 'SECONDARIES', 'knife': 'SECONDARIES',
    'rifle': ['AR', 'MARKSMAN', 'SNIPER'], 'rifles': ['AR', 'MARKSMAN', 'SNIPER'],
};
// Pre-normalized once at module load (same normalizeForSearch every match already goes through), so a runtime lookup is a plain object-key check, not a re-normalize-every-key scan per query.
const CATEGORY_SEARCH_SYNONYMS = Object.fromEntries(
    Object.entries(RAW_CATEGORY_SYNONYMS).map(([key, category]) => [normalizeForSearch(key), category])
);

// Returns the `Loadout.category` values a query resolves to via the synonym map above (usually one; "rifle" gives three), or `[]` if it isn't a recognized synonym. Deliberately an exact (normalized) match, not a substring/fuzzy one -- a synonym should only fire on a clear, whole-word query, not an accidental partial hit inside some unrelated longer string.
//
// 🔁 WIDENED 2026-10-19 20:09 EDT (Harkirat, on the dev bot: "i typed assault, which should have showed all AR and the 'all ar builds' option yet nothing. and i typed 'snipe' but that only showed 'all snipers'"). The exact match stays first; after it, a query of 3+ letters that BEGINS one of the synonyms counts too, when every synonym it begins names the same class ("assault" -> AR, "snipe" -> SNIPER, "sub" -> SMG, "light" -> LMG). Typing is incremental, so the class has to appear while the word is still being typed. A prefix shared by two classes resolves to nothing rather than to a guess. 🔁 TYPOS 2026-10-19 20:34 EDT (Harkirat: "also consider typos/nearest relevant", with "shoty" finding nothing and "gun" finding only All SHOTGUN builds). After the exact and prefix rules, a word of 4+ letters one edit away from an alias, or from the start of one, counts too (7+ letters: two edits). An edit is a missing, extra, wrong or swapped letter. The same nearest-match rule applies to weapon names in findWeaponMatches below.
function typoLimit(q) {
    return q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
}

// Optimal-string-alignment distance: insertions, deletions, substitutions and adjacent swaps each cost one. One copy, in utils/textCommands/parse.js (typoDistance); required lazily, like isTypoOf below, so this file adds no load-time edge.
const editDistance = (a, b) => require('./textCommands/parse').typoDistance(a, b);

// How far a typed word is from a target: from the whole target, or from its start (so a half-typed word with a typo still counts). Infinity when it is past the word's typo limit.
function typoDistance(query, target) {
    const q = normalizeForSearch(query), t = normalizeForSearch(target);
    const limit = typoLimit(q);
    if (!limit) return Infinity;
    const best = Math.min(editDistance(q, t), editDistance(q, t.slice(0, q.length)));
    return best <= limit ? best : Infinity;
}

// Words that name no class but mean "a weapon": they show every class row and every weapon rather than whichever class happens to contain the letters ("gun" used to find only SHOTGUN).
const GENERIC_WEAPON_WORDS = new Set(['gun', 'guns', 'weapon', 'weapons', 'all']);
function isGenericWeaponQuery(query) {
    return Boolean(query) && GENERIC_WEAPON_WORDS.has(normalizeForSearch(query));
}

// The one class an alias names, matched exactly (no prefix, no typo rule), or null; a word naming several classes ("rifle") is null. /autobuild's form presets read two- and three-word class names with it (2026-10-25 12:49 EDT), where the prefix and typo rules would turn a run of unrelated words into a class.
function categoryByExactAlias(text) {
    const v = CATEGORY_SEARCH_SYNONYMS[normalizeForSearch(text || '')];
    return v && !Array.isArray(v) ? v : null;
}

function resolveCategorySynonyms(query) {
    if (!query) return [];
    const q = normalizeForSearch(query);
    const asList = (v) => (Array.isArray(v) ? v : [v]);
    if (CATEGORY_SEARCH_SYNONYMS[q]) return asList(CATEGORY_SEARCH_SYNONYMS[q]);
    if (q.length < 3) return [];
    // Every alias the letters begin must name the same classes; a prefix that would mix different ones resolves to nothing rather than to a guess.
    const sets = new Set(Object.entries(CATEGORY_SEARCH_SYNONYMS).filter(([key]) => key.startsWith(q)).map(([, v]) => asList(v).join('|')));
    if (sets.size) return sets.size === 1 ? [...sets][0].split('|') : [];
    // Nearest alias by typo distance; a tie between different classes resolves to nothing.
    const scored = Object.entries(CATEGORY_SEARCH_SYNONYMS).map(([key, v]) => [typoDistance(q, key), asList(v).join('|')]).filter(([dist]) => dist !== Infinity);
    if (!scored.length) return [];
    const nearest = Math.min(...scored.map(([dist]) => dist));
    const nearSets = new Set(scored.filter(([dist]) => dist === nearest).map(([, set]) => set));
    return nearSets.size === 1 ? [...nearSets][0].split('|') : [];
}

// findWeaponMatches (2026-07-18, v2 quick-wins batch; extended same day with synonym support) -- backs the loadout-lookup fallback in /dmz and /gunsmith mp for a short/partial weapon name (e.g. "loc") that doesn't exact-match any stored weaponKey. The slash command's `weapon` option is autocomplete-backed but NOT `.setRequired` to a strict choice list -- Discord still submits whatever raw text a user typed if they hit enter without picking a suggestion (confirmed a real live complaint on mobile, where the autocomplete dropdown is easy to dismiss by accident), and that raw text almost never equals a normalized weaponKey exactly for a partial query. Returns every candidate (from the caller's mode/category-scoped list, expected to carry `weaponKey`/ `weaponName`/`category`) whose weaponName fuzzy-matches the raw query OR whose category matches a resolved synonym (e.g. "pistol" -> every SECONDARIES weapon, not just the ones whose own name happens to contain the word "pistol"), deduped by weaponKey -- so a caller can auto-resolve an unambiguous single match or ask the user to pick from a short list of real candidates instead of just saying "not found" with no explanation. Look-alike characters folded together for weapon search only (Harkirat, 2026-10-25 21:56 EDT: "hso" for "hs0" found nothing): 0 and o, 1 i and l, 5 and s. Not in fuzzyMatch, which draws, patch notes and bulk delete share.
const LOOKALIKE = { 0: 'o', 1: 'l', i: 'l', 5: 's' };
function foldLookalikes(str) {
    return normalizeForSearch(String(str || '')).replace(/[015i]/g, ch => LOOKALIKE[ch]);
}

// The names players actually type for a weapon whose letters never spell it (Harkirat, 2026-11-06 11:41 EST: "does 'shv' work if someone typed that as 'd gs shv' or '/gunsmith mp shv'? If not, then it needs to be added as an alias, along with other common aliases such as sx9 for switchblade x9"). Squashed alias -> the catalogue's weapon name, squashed. Only shorthands no letter, word or typo rule below reaches (measured against the 129 catalogue weapons the same day: shv, sx9, t19, t25 and t63 found nothing); a fragment that already works needs no entry. `s50` for Signal 50 (Harkirat, 2026-11-15 10:55 EST: "make sure that \"s50\" works as an alias to the new Signal 50 weapon"; measured that day, s50 found nothing). An alias whose weapon is not among the candidates matches nothing.
const WEAPON_ALIASES = { '3lr': '3linerifle', kba: 'kiloboltaction', k141: 'kilo141', mkg: 'mxguardian', mxg: 'mxguardian', xbow: 'crossbow', mac: 'mac10', shv: 'statichv', sx9: 'switchbladex9', sbx9: 'switchbladex9', t19: 'type19', t25: 'type25', t63: 'type63', deagle: '50gs', mow: 'manowar', s50: 'signal50' };
function aliasMatches(query, candidates) {
    const target = WEAPON_ALIASES[String(query || '').toLowerCase().replace(/[^a-z0-9]/g, '')];
    return target ? candidates.filter(c => String(c.weaponName || '').toLowerCase().replace(/[^a-z0-9]/g, '') === target) : [];
}

// Every way a shorthand can go wrong, against a list of weapons `{ weaponName, weaponKey?, category? }` (Harkirat, 2026-11-15 11:09 EST: "add some sort of internal check to verify that aliases never interact with each other ... that the alias is available"). Empty means every shorthand is safe. scripts/weaponAliases.test.js runs it on the tracked catalogue seed in npm test; scripts/checkWeaponAliases.js runs it on a live catalogue and its builds.
//   - the key is not lower-case letters and digits (aliasMatches squashes the query, so such a key never matches)
//   - the key is taken: it is a weapon's own name or key, or a class word
//   - the target is not exactly one weapon (none: the shorthand finds nothing; two: pickWeapon falls through)
//   - the shorthand does not open its weapon first in both lookups (/gunsmith's pick and the dropdown), or the dropdown lists a weapon its letters do not reach
function weaponAliasProblems(weapons, aliases = WEAPON_ALIASES) {
    const problems = [];
    for (const [key, target] of Object.entries(aliases)) {
        if (!/^[a-z0-9]+$/.test(key)) problems.push(`${key}: not lower-case letters and digits`);
        const owner = weapons.find(w => squashAll(w.weaponName) === key || squashAll(w.weaponKey) === key);
        if (owner) problems.push(`${key}: already the name of ${owner.weaponName}`);
        // A class word itself (`smg`, `mr`): the shorthand would take it from the class. A key that only BEGINS one (`mac`, "machine gun") is fine, because findWeaponMatches skips the class rules once a shorthand matches.
        if (CATEGORY_SEARCH_SYNONYMS[normalizeForSearch(key)]) problems.push(`${key}: is a class word`);
        const targets = weapons.filter(w => squashAll(w.weaponName) === target);
        if (targets.length !== 1) { problems.push(`${key}: its weapon ${target} matches ${targets.length} weapons, not 1`); continue; }
        const want = targets[0].weaponName;
        const picked = pickWeapon(key, weapons).hit?.weaponName;
        if (picked !== want) problems.push(`${key}: /gunsmith opens ${picked || 'nothing'}, not ${want}`);
        const listed = findWeaponMatches(key, weapons)[0]?.weaponName;
        if (listed !== want) problems.push(`${key}: the dropdown lists ${listed || 'nothing'} first, not ${want}`);
        // Anything else the dropdown lists must be reached by the letters themselves, never pulled in by a class.
        const strays = findWeaponMatches(key, weapons).slice(1).filter(w => !fuzzyMatch(key, w.weaponName)).map(w => w.weaponName);
        if (strays.length) problems.push(`${key}: the dropdown also lists ${strays.slice(0, 3).join(', ')}${strays.length > 3 ? ` and ${strays.length - 3} more` : ''}`);
    }
    return problems;
}

// The classes a typed query brings into the weapon lists (findWeaponMatches, and the /gunsmith suggestions' class rows in utils/autocomplete.js). Found 2026-11-15 11:23 EST sweeping every start of every prod weapon name: the class rules answered letters that were already naming a weapon, so `mac` listed all 14 LMGs ("machine gun"), `mach` and `machine` listed 10 LMGs above MACHINE PISTOL, `shorty` 9 shotguns above SHORTY, `lach` every LMG under LACHMANN-556, `bolt` every sniper above KILO BOLT-ACTION, `asva` 24 Assault Rifles beside AS VAL (Harkirat: "that \"mac\" showing 14 LMGs is a BIG deal!"). So:
//   - a shorthand (WEAPON_ALIASES) names a weapon, never a class: none
//   - a class word typed in full (`smg`, `pistol`, `rifle`): its classes, even when a name also holds the word (MACHINE PISTOL is still listed, first among the Secondaries)
//   - the start of a class word, or one a typo away (`snipe`, `shoty`): its classes only when no weapon name holds the letters
function weaponQueryClasses(query, candidates) {
    if (!query || aliasMatches(query, candidates).length) return [];
    const exact = CATEGORY_SEARCH_SYNONYMS[normalizeForSearch(query)];
    if (exact) return Array.isArray(exact) ? exact : [exact];
    if (candidates.some(c => fuzzyMatch(query, c.weaponName))) return [];
    return resolveCategorySynonyms(query);
}

function findWeaponMatches(query, candidates) {
    const aliased = new Set(aliasMatches(query, candidates).map(c => c.weaponKey));
    const classes = weaponQueryClasses(query, candidates);
    const classWord = Boolean(CATEGORY_SEARCH_SYNONYMS[normalizeForSearch(query || '')]);
    const generic = isGenericWeaponQuery(query);
    const q = normalizeForSearch(query || '');
    // Ranked, so the weapon a person is typing is at the top (2026-11-15 11:28 EST: typing SHORTY or ISO in full listed another weapon first, because results came out in the candidates' own order). Within a rank the candidates' order stands. A shorthand, then the whole name, then a class typed as a class word, then a name that starts with the letters, a word of a name that does, a name that holds them anywhere, a class reached by its start or a typo, and last the generic words' every weapon.
    const rankOf = c => {
        if (aliased.has(c.weaponKey)) return 0;
        const name = normalizeForSearch(c.weaponName || '');
        if (q && name === q) return 1;
        const inClass = classes.includes(c.category);
        if (classWord && inClass) return fuzzyMatch(query, c.weaponName) ? 2 : 2.5; // `mg`: MG42, RAAL MG and MG 82 before the other LMGs; `pistol`: MACHINE PISTOL first
        if (q && name.startsWith(q)) return 3;
        if (q && String(c.weaponName || '').toLowerCase().split(/[^a-z0-9.]+/).some(w => normalizeForSearch(w).startsWith(q))) return 4;
        if (fuzzyMatch(query, c.weaponName)) return 5;
        if (inClass) return 6;
        if (generic) return 7;
        return null;
    };
    const seen = new Set();
    const ranked = [];
    candidates.forEach((c, i) => {
        if (seen.has(c.weaponKey)) return;
        const rank = rankOf(c);
        if (rank === null) return;
        seen.add(c.weaponKey);
        ranked.push([rank, i, c]);
    });
    const results = ranked.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => r[2]);
    if (results.length) return results;
    // Then the same letters with look-alikes folded ("hso" -> HS0405), before the typo distance below, which needs four letters.
    const folded = foldLookalikes(query);
    if (folded) for (const c of candidates) {
        if (foldLookalikes(c.weaponName).includes(folded) && !seen.has(c.weaponKey)) { seen.add(c.weaponKey); results.push(c); }
    }
    if (results.length) return results;
    // Nothing matched the letters or a class: fall back to the nearest weapon names by typo distance ("lokus" -> LOCUS). Only as a fallback, so "shot" lists the shotguns and not SHORTY beside them.
    const near = candidates.map(c => [typoDistance(query, c.weaponName), c]).filter(([dist]) => dist !== Infinity);
    const best = Math.min(...near.map(([dist]) => dist));
    for (const [dist, c] of near) {
        if (dist === best && !seen.has(c.weaponKey)) { seen.add(c.weaponKey); results.push(c); }
    }
    return results;
}

// What /gunsmith shows before anything is typed (Harkirat, 2026-10-25 23:26 EDT: "instead of the example list only being AR weapons, can you list a few weapons from each category ... the more popular ones ... if they have the meta badge or the top badge"). A few from every class, each class's best first by its builds' badges (Meta, then Best › Top 3 › Top 5 › Capable, then Toxic), taken round-robin so every class gets one before any gets a second; shown grouped by class. `weapons`: one entry per weapon with `category`, `weaponName` and the badge fields of its best build.
const RANK_ORDER = { best: 1, top3: 3, top5: 5, capable: 6 };
function featuredScore(w) {
    return (w.isMeta ? 0 : 100) + (RANK_ORDER[w.categoryRank] ?? 50) + (w.isToxic ? 0 : 1);
}
const EXTRA_ORDER = ['AR', 'SMG', 'SNIPER', 'SHOTGUN', 'MARKSMAN', 'SECONDARIES', 'LMG'];
function featuredWeapons(weapons, slots) {
    const byClass = new Map();
    for (const w of weapons) (byClass.get(w.category) || byClass.set(w.category, []).get(w.category)).push(w);
    const classes = [...byClass.keys()].sort(require('./loadoutRender').byClassOrder); // the in-game order (2026-11-03); EXTRA_ORDER below is who gets spare slots, not the display order
    for (const c of classes) byClass.get(c).sort((a, b) => featuredScore(a) - featuredScore(b) || a.weaponName.localeCompare(b.weaponName));
    const picked = new Set();
    // Two from every class first; any slots left go to the classes in EXTRA_ORDER, in that order (Harkirat, 2026-10-25 23:28 EDT: "reduce LMGs to just 2 and increase SMGs to 3", so with 16 slots AR and SMG get three).
    const order = (round) => round < 2 ? classes : [...EXTRA_ORDER.filter(c => byClass.has(c)), ...classes.filter(c => !EXTRA_ORDER.includes(c))];
    for (let round = 0; picked.size < slots && classes.some(c => byClass.get(c)[round]); round++) {
        for (const c of order(round)) { const w = byClass.get(c)[round]; if (w && picked.size < slots) picked.add(w); }
    }
    // Picked by score, shown A-Z inside each class (Harkirat, 2026-10-27 23:48 EDT: "shouldnt these be in alphabetical order?").
    return classes.flatMap(c => byClass.get(c).filter(w => picked.has(w)).sort((a, b) => a.weaponName.localeCompare(b.weaponName)));
}

// CATEGORY_SEARCH_SYNONYMS and GENERIC_WEAPON_WORDS are exported for the site's /commands page (scripts/lib/commandsPage.js), whose weapon search ships this same table so it answers a class word the way the bot does. THE WEAPON SOMEONE MEANT, for a path that ACTS on the answer instead of listing it: a text command (`d gs ak117`) and a /gunsmith name typed and sent without picking a suggestion (utils/loadoutLookup.js resolveWeapon). Harkirat, 2026-10-29 11:05 EDT: `lol` opening the KILO 141 "is a bit too loose ... if someone has typed '142' or 'kilo ar' or 'kilo lol' then sure". findWeaponMatches above is for the dropdown, where a person still chooses, so it matches FRAGMENTS: a substring anywhere, look-alikes across a word gap ("ki-LO 1" is "lol"), a typo against the first letters. Acting on its single result turned chat into builds (lol, op, real, bruh, pls all opened a weapon, measured 2026-10-29 11:05 EDT on the 68 real MP weapons) while missing "142" and "kilo ar". This matches WORDS:
//   - the whole text IS a name or key, the same after look-alike folding (hso405 = HS0405), or the start of exactly one squashed name (dlq = DL Q33);
//   - otherwise every typed word must fit its own word of the name: the same word, its start once 3+ letters are typed, a typo by text commands' own rule (utils/textCommands/parse.js isTypoOf, first letter fixed), or a number one digit off when it has 3+ digits (142 = 141; 1- and 2-digit numbers are too crowded, 19/14/12/10 are all weapons). A class word (ar, smg) narrows to that class: `kilo ar` is the AR Kilo.
// Returns { hit, several, loose }: hit = the one weapon that fits; several = every typed word fit more than one weapon (a real weapon request, `kilo`: Did you mean); loose = no weapon fits by words but the dropdown's search finds these (offered, never run). Pure; candidates are { weaponName, weaponKey, category }.
const squashAll = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const wordsOf = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ').trim().split(/\s+/).filter(Boolean);
function wordFits(typed, word) {
    const typedNum = /^\d+$/.test(typed), wordNum = /^\d+$/.test(word);
    if (typedNum !== wordNum) return false;
    if (typed === word) return true;
    if (typedNum) return typed.length >= 3 && typed.length === word.length && [...typed].filter((c, i) => c !== word[i]).length === 1;
    if (typed.length <= 2) return false;
    return word.startsWith(typed) || (typed.length >= 4 && require('./textCommands/parse').isTypoOf(typed, word));
}
function pickWeapon(query, candidates) {
    const none = { hit: null, several: [], loose: [] };
    const sq = squashAll(query);
    if (sq.length < 2) return none;
    // A known shorthand names its weapon outright (WEAPON_ALIASES above).
    const aliased = aliasMatches(query, candidates);
    if (aliased.length === 1) return { ...none, hit: aliased[0] };
    const whole = candidates.filter(c => squashAll(c.weaponName) === sq || squashAll(c.weaponKey) === sq || foldLookalikes(c.weaponName) === foldLookalikes(query));
    if (whole.length === 1) return { ...none, hit: whole[0] };
    if (whole.length > 1) return { ...none, several: whole };
    // A class or a generic word typed alone asks for many weapons, never the one whose name happens to hold it (2026-11-15 11:28 EST: `pistol` opened MACHINE PISTOL, `rifle` the 3-LINE RIFLE, `gun` the NAIL GUN). It is listed instead; text commands open a class word's class before reaching here (utils/textCommands/commands.js CLASS_WORDS), and resolveWeapon opens a single class's browse.
    if (CATEGORY_SEARCH_SYNONYMS[normalizeForSearch(query)] || isGenericWeaponQuery(query)) return { ...none, loose: findWeaponMatches(query, candidates) };
    let words = wordsOf(query);
    // Typed as ONE run of characters (no space): the start of exactly one name, first as typed, then with look-alikes folded. Harkirat, 2026-11-05 14:06 EST: `d gs hs0`, `d gs hso` and `d build hs0` got nothing on prod while /gunsmith opened the HS0405. This used to require one WORD after wordsOf's letter/digit split, so any start with a digit in it (hs0, ak1, m21e, j35: `hs` + `0`) skipped it, and no look-alike was ever folded here (the dropdown's findWeaponMatches has folded them since 2026-10-25, his "hso"). Measured on prod's 129 MP + 7 DMZ weapons: 567 of 1,188 starts and one-look-alike starts fell through to `loose`, which is silence after `d`. Several look-alike starts (`k1lo`) are several weapons, so Did you mean. A start of two or more names falls through to the word rules below, which settle `cro` and `kilo`.
    if (!/\s/.test(String(query).trim()) && sq.length >= 3) {
        const starts = candidates.filter(c => squashAll(c.weaponName).startsWith(sq));
        if (starts.length === 1) return { ...none, hit: starts[0] };
        if (!starts.length) {
            const folded = foldLookalikes(query);
            const lookalikeStarts = candidates.filter(c => foldLookalikes(c.weaponName).startsWith(folded));
            if (lookalikeStarts.length === 1) return { ...none, hit: lookalikeStarts[0] };
            if (lookalikeStarts.length > 1) return { ...none, several: lookalikeStarts };
        }
    }
    let pool = candidates;
    const classWord = words.length > 1 ? words.find(w => categoryByExactAlias(w) && !candidates.some(c => wordsOf(c.weaponName).includes(w))) : null;
    if (classWord) {
        pool = pool.filter(c => c.category === categoryByExactAlias(classWord));
        words = words.filter(w => w !== classWord);
    }
    const fits = pool.filter(c => {
        const names = wordsOf(c.weaponName);
        const used = new Set();
        return words.every(w => {
            const i = names.findIndex((n, j) => !used.has(j) && wordFits(w, n));
            if (i < 0) return false;
            used.add(i);
            return true;
        });
    });
    if (fits.length === 1) return { ...none, hit: fits[0] };
    if (fits.length > 1) {
        // `m4` fits M4 and not XM4 already; this settles a name every typed word IS, word for word (`type 19` beside a longer name with both words, `iso` beside ISO HEMLOCK). Word for word, not by count alone: counting let a half-typed word pick the one-word name, so `gra` opened GRAV over GRAU 5.56 and `cro` CROSSBOW over Cronen Squall (measured 2026-11-05).
        const exact = fits.filter(c => { const names = wordsOf(c.weaponName); return names.length === words.length && words.every(w => names.includes(w)); });
        return exact.length === 1 ? { ...none, hit: exact[0] } : { ...none, several: fits };
    }
    return { ...none, loose: findWeaponMatches(query, candidates) };
}

module.exports = { WEAPON_ALIASES, weaponAliasProblems, weaponQueryClasses, pickWeapon, featuredWeapons, fuzzyMatch, normalizeForSearch, foldLookalikes, findWeaponMatches, resolveCategorySynonyms, categoryByExactAlias, isGenericWeaponQuery, typoDistance, isSameDrawTitle, bestDrawMatch, CATEGORY_SEARCH_SYNONYMS, GENERIC_WEAPON_WORDS };
