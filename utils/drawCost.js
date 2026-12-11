// ==========================================
// DRAW REMAINDER MATH
// ==========================================
// "I have done N pulls -- what is left?" Every figure here is a slice or a sum of DRAW_DATA's existing per-pull arrays; nothing is stored and nothing is hand-typed, which is the same rule DRAW_DATA's own header comment sets out. Deliberately knows NOTHING about money -- utils/ cpPackages.js handles that half. Design: docs/superpowers/specs/2026-08-15-draw-cost-calculator-design.md.
//
// ⚠️ PULL COUNTS ARE NOT UNIFORMLY TEN. sevenSpinLegendaryWeapon and pickYourRewardCard have SEVEN pulls. Every bound below derives from draws.length for that reason; a hardcoded 10 would pass testing on the seven common draws and silently overcount on the other two.
//
// ⚠️ ABSENT DATA RETURNS null, NEVER AN ESTIMATE. No draw is missing data any more (doubleEpicCharacters' 20 and 30 CP figures arrived 2026-10-27 21:59 EDT, the mythic upgrades at 20 CP on 2026-10-16), but the rule stands for the next draw type added with partial figures. The gaps were deliberate -- Harkirat refused to ship a speculative estimate as real pricing -- so callers render the existing "haven't done the research yet" placeholder rather than computing around them.
const { DRAW_DATA, MYTHIC_UPGRADE, upgradeFullAmount, SERIES_ARMORY, armorySpinCp, isVaultKey, ADVANCED_DOUBLE_LEGENDARY, ADVANCED_DOUBLE_LEGENDARY_CHARACTER } = require('../commands/drawprices');

// ==========================================
// ADVANCED DOUBLE LEGENDARY DRAWS (2026-10-18 21:51 EDT, his go)
// ==========================================
// A set holds 2 items (rebuilt 2026-10-18 22:31 EDT, Harkirat: "what if someone had done 1/2 for set 1, 2/2 for set 2 ... purchasing the remaining part of the set later on costs as much as the regular spin"). A Regular spin gives 1 random item of the set, an Advanced spin both, and the other item bought later costs the set's Regular price again. A line stores `pullsDone` (sets spun) and `bothSets` (the spun sets it holds both items from). With no luck, the last set holds the draw's 2 headline items and the one before it the other 2, so a GOAL is the items wanted from those two sets, or every item of every set. Every set before the last one wanted must be spun to reach it. reg < adv < 2 x reg at every set in every region, so each set's cheapest choice is also the cheapest plan.
const ADVANCED_KEYS = ['advancedWeapon', 'advancedCharacter'];
// Items wanted from [second-to-last set, last set]; null is everything. 'all4' first: it is the default and is stored as absent. mid2_top1 (2026-10-18 22:42 EDT, his yes): the tier dropped from /draw prices on 2026-08-07, Reg 1-8 → Adv 9 → Reg 10. one_each is Regular pulls only. mid1 (2026-10-18 22:43 EDT, his yes) is 1 random item of the second-to-last set, Reg 1-9.
const ADVANCED_GOAL_WANTS = { all4: [2, 2], top2: [1, 2], mid2_top1: [2, 1], one_each: [1, 1], mid2: [2, 0], mid1: [1, 0], everything: null };
const ADVANCED_GOALS = Object.keys(ADVANCED_GOAL_WANTS);
// The first build's goals, still on lines saved before the rebuild.
const LEGACY_GOALS = { all: 'all4', two: 'top2', one: 'one_each' };
function isAdvancedKey(key) { return ADVANCED_KEYS.includes(key); }
function advancedGoal(line) {
    const g = line && line.goal;
    const goal = LEGACY_GOALS[g] || g;
    return ADVANCED_GOALS.includes(goal) ? goal : 'all4';
}
function advancedArrays(region, key) {
    if (key === 'advancedWeapon') { const d = ADVANCED_DOUBLE_LEGENDARY[region]; return d ? { reg: d.reg, adv: d.adv } : null; }
    const a = ADVANCED_DOUBLE_LEGENDARY_CHARACTER[region];
    const reg = DRAW_DATA[region] && DRAW_DATA[region].legendaryCharacterWeapon && DRAW_DATA[region].legendaryCharacterWeapon.draws;
    return a && reg ? { reg, adv: a.adv } : null;
}
// The line's sets with both items: whole numbers from 1 to the sets spun, so lowering the progress drops the rest.
function advancedBoth(line, pullsDone) {
    const done = Math.max(0, Math.floor(Number(pullsDone) || 0));
    const sets = ((line && line.bothSets) || []).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= done);
    return [...new Set(sets)].sort((a, b) => a - b);
}
// The full sets finished the long way, a Regular pull then the other item bought (2026-10-18 23:24 EDT, his yes): only sets that are also in bothSets.
function advancedLater(line, pullsDone) {
    const both = advancedBoth(line, pullsDone);
    return advancedBoth({ bothSets: (line && line.laterSets) || [] }, pullsDone).filter(n => both.includes(n));
}
// A pull of the line is a set; its Regular price is what one set costs to spin, which is what the progress dropdown counts.
function advancedEntry(region, key) {
    const arr = advancedArrays(region, key);
    return arr ? { draws: arr.reg } : null;
}
// What is still to buy for a goal, set by set: an unspun set wanted whole is one Advanced spin, any other unspun set up to the last one wanted is one Regular spin, and a spun set holding 1 item that is wanted whole costs a Regular price for its other item.
function advancedRemaining(region, key, pullsDone, line, goal = advancedGoal(line)) {
    const arr = advancedArrays(region, key);
    if (!arr) return null;
    const n = arr.reg.length;
    const done = Math.min(n, Math.max(0, Math.floor(Number(pullsDone) || 0)));
    const both = new Set(advancedBoth(line, done));
    const wants = ADVANCED_GOAL_WANTS[goal];
    const last = !wants ? n : wants[1] > 0 ? n : wants[0] > 0 ? n - 1 : 0;
    let total = 0;
    for (let i = 1; i <= last; i++) {
        const want = !wants ? 2 : i === n ? wants[1] : i === n - 1 ? wants[0] : 0;
        if (i > done) total += want === 2 ? arr.adv[i - 1] : arr.reg[i - 1];
        else if (want === 2 && !both.has(i)) total += arr.reg[i - 1];
    }
    return total;
}
// What the spun sets cost: a full set is one Advanced pull, or two Regular prices when it was finished later; any other spun set is one Regular pull.
function advancedSpent(region, key, pullsDone, line) {
    const arr = advancedArrays(region, key);
    if (!arr) return null;
    const done = Math.min(arr.reg.length, Math.max(0, Math.floor(Number(pullsDone) || 0)));
    const both = new Set(advancedBoth(line, done));
    const later = new Set(advancedLater(line, done));
    let total = 0;
    for (let i = 1; i <= done; i++) total += !both.has(i) ? arr.reg[i - 1] : later.has(i) ? 2 * arr.reg[i - 1] : arr.adv[i - 1];
    return total;
}
// Every goal's remainder for the line as it stands, for the Goal pop-up.
function advancedGoalTotals(region, key, line = {}) {
    if (!advancedArrays(region, key)) return null;
    return Object.fromEntries(ADVANCED_GOALS.map(g => [g, advancedRemaining(region, key, (line && line.pullsDone) || 0, line, g)]));
}

// ==========================================
// SERIES ARMORY LINES (2026-10-18 12:13 EDT)
// ==========================================
// An armory is priced per ITEM, not per spin: each item is guaranteed after a fixed number of spins at one flat price (commands/drawprices.js SERIES_ARMORY: 75 / 100 / 120 spins at 50 / 80 / 120 CP a spin). A line stores `size` (items in the armory) and its `pullsDone` counts ITEMS collected, so every ladder sum below holds with one "pull" = one item. `spinsIn`, the spins already done toward the next item, comes off what is left (Harkirat, 2026-10-18 11:59 EDT: "sure, sounds fine"). Every function that prices a line takes the line as an optional last argument, because an armory's ladder depends on the line's own size.
const ARMORY_SIZES = [3, 4, 5, 6];
// NO DEFAULT SIZE (2026-10-18 15:12 EDT, Harkirat: "why did it assume 4 weapons as the default"). A Legendary armory picked as a draw type has no size until Set Up Armory sets one, and until then it is not priced. A season armory's size is its own item count. THE MYTHIC WEAPON ARMORY HOLDS 3 WEAPONS, ALWAYS (2026-10-18 15:12 EDT, Harkirat: "limit the mythic weapon armory to 3 weapons ... it was composed of 3 weapons only"), so its upgrade pop-up can give each weapon its own level.
const MYTHIC_ARMORY_SIZE = 3;
function isArmoryKey(key) { return Boolean(SERIES_ARMORY[key]); }
// A line's item count, or null when it has none yet. A season draw's count may fall outside 3–6, so only 1–25 is enforced.
function armorySize(line) {
    if (line && line.drawKey === 'armoryMythicWeapon') return MYTHIC_ARMORY_SIZE;
    // A SERIES VAULT (2026-12-11 12:07 EST): the line's `size` is the vouchers its chosen rewards cost, and `capVouchers` the ones already traded from Bottle Caps, which no spin pays for. What is left to SPIN for is the difference, so its ladder is that many vouchers (0 once the caps cover everything: finished, not unset). null until Set Up Vault picks the rewards.
    if (line && isVaultKey(line.drawKey)) {
        const need = Math.floor(Number(line.size) || 0);
        if (need <= 0) return null;
        return Math.max(0, need - Math.max(0, Math.floor(Number(line.capVouchers) || 0)));
    }
    const n = Math.floor(Number(line && line.size) || 0);
    return n > 0 ? Math.min(25, n) : null;
}
function armoryEntry(region, key, line) {
    const a = SERIES_ARMORY[key];
    const perSpin = armorySpinCp(key, region);
    if (!a || !perSpin) return null;
    if (armorySize({ ...(line || {}), drawKey: key }) === null) return null;
    return { draws: Array(armorySize({ ...(line || {}), drawKey: key })).fill(a.spins * perSpin), perSpin, spinsPerItem: a.spins };
}
// The CP already spent toward the next item: 0 once the armory is finished, and never a whole item's worth.
function spinsInCp(region, key, line, pullsDone) {
    const e = isArmoryKey(key) ? armoryEntry(region, key, line) : null;
    if (!e || pullsDone >= e.draws.length) return 0;
    return Math.max(0, Math.min(e.spinsPerItem - 1, Math.floor(Number(line && line.spinsIn) || 0))) * e.perSpin;
}
// A Mythic Weapon armory's weapons upgrade exactly like the Mythic Weapon draw's (Harkirat, 2026-10-18 11:36 EDT: "yes, same upgrade process"), from the same Mythic Cards.
function upgradeKeyOf(key) {
    if (key === 'armoryMythicWeapon') return 'mythicWeapon';
    return MYTHIC_UPGRADE[key] ? key : null;
}

function entryFor(region, key, line = null) {
    if (isArmoryKey(key)) return armoryEntry(region, key, line);
    if (isAdvancedKey(key)) return advancedEntry(region, key);
    const regionData = DRAW_DATA[region];
    if (!regionData) return null;
    return regionData[key] || null;
}

function pullCount(region, key, line = null) {
    const entry = entryFor(region, key, line);
    return entry ? entry.draws.length : null;
}

function sumRange(draws, from, to) {
    let total = 0;
    for (let i = from; i < to; i++) total += draws[i];
    return total;
}

function spentSoFar(region, key, pullsDone, line = null) {
    if (isAdvancedKey(key)) return advancedSpent(region, key, pullsDone, line);
    const entry = entryFor(region, key, line);
    if (!entry) return null;
    return sumRange(entry.draws, 0, Math.min(pullsDone, entry.draws.length)) + spinsInCp(region, key, line, pullsDone);
}

function remainingToFinish(region, key, pullsDone, line = null) {
    if (isAdvancedKey(key)) return advancedRemaining(region, key, pullsDone, line);
    const entry = entryFor(region, key, line);
    if (!entry) return null;
    return sumRange(entry.draws, Math.min(pullsDone, entry.draws.length), entry.draws.length) - spinsInCp(region, key, line, pullsDone);
}

// targetPull is 1-indexed as a player counts them: "get me to pull 9" means through draws[8].
function remainingToPull(region, key, pullsDone, targetPull) {
    const entry = entryFor(region, key);
    if (!entry) return null;
    const to = Math.min(targetPull, entry.draws.length);
    return sumRange(entry.draws, Math.min(pullsDone, to), to);
}

function upgradeCost(region, key) {
    const entry = entryFor(region, key);
    if (!entry || !entry.upgrade) return null;
    return entry.upgrade.perDraw * entry.upgrade.count;
}

// ==========================================
// MYTHIC UPGRADES BY TIER (2026-10-17 13:12 EDT, Harkirat's build go)
// ==========================================
// A line's upgrade is a HAVE and a WANT, each an array: weapon `[level]` (0-5); character `[battle, arm, color, finalForm]` (tiers 0-3, then 0/1). Stored on the line as `upHave`/`upWant` (models/DrawBasket.js). HAVE only counts on a line whose draw is finished: upgrades unlock only after the last spin, so any earlier line has nothing upgraded yet. A line with no stored WANT has no upgrade; `includeUpgrades` is no longer read (see upgradeState).
function upgradeShape(key) {
    // One level per weapon in the Mythic Weapon armory.
    if (key === 'armoryMythicWeapon') return Array(MYTHIC_ARMORY_SIZE).fill(MYTHIC_UPGRADE.mythicWeapon.levels.length);
    const u = MYTHIC_UPGRADE[upgradeKeyOf(key)];
    if (!u) return null;
    return u.levels ? [u.levels.length] : [...u.paths.map(() => u.tiers.length), 1];
}
function cleanUpgradeArray(arr, max) {
    if (!Array.isArray(arr) || arr.length !== max.length) return null;
    const out = arr.map((v, i) => Math.max(0, Math.min(max[i], Math.floor(Number(v) || 0))));
    return out;
}
function upgradeState(banner, { complete, includeUpgrades }) {
    const max = upgradeShape(banner.drawKey);
    if (!max) return null;
    const zero = max.map(() => 0);
    const have = (complete && cleanUpgradeArray(banner.upHave, max)) || zero;
    const stored = cleanUpgradeArray(banner.upWant, max);
    // No stored target means no upgrade (2026-10-17 19:15 EDT). Lines used to fall back to the old basket-wide Upgrade: YES toggle, so a calculation copied from one with the toggle on showed every newly added Mythic draw at Max (Harkirat: "confused why it's assuming max upgrade for #4 and #5?"). The toggle left the UI with the tier pop-ups, and the calculator has never shipped, so no player's saved price changes.
    const want = (stored || zero).map((w, i) => Math.max(w, have[i]));
    return { have, want, explicit: Boolean(stored) };
}
function sumTiers(tiers, from, to) { let n = 0; for (let t = from; t < to; t++) n += tiers[t]; return n; }
// What a line still has to collect, in its own currency. Final Form only counts when the wanted tiers reach its minimum; finalFormBlocked says it was asked for and could not be.
function upgradeNeed(key, have, want) {
    // The Mythic Weapon armory: each weapon climbs the Mythic Weapon ladder on its own, from the same cards.
    if (key === 'armoryMythicWeapon') {
        const at = [0, ...MYTHIC_UPGRADE.mythicWeapon.levels];
        return { need: want.reduce((n, w, i) => n + (w > have[i] ? at[w] - at[have[i]] : 0), 0), finalFormBlocked: false };
    }
    const u = MYTHIC_UPGRADE[upgradeKeyOf(key)];
    if (!u) return { need: 0, finalFormBlocked: false };
    if (u.levels) {
        const at = [0, ...u.levels];
        return { need: want[0] > have[0] ? at[want[0]] - at[have[0]] : 0, finalFormBlocked: false };
    }
    let need = 0;
    for (let p = 0; p < u.paths.length; p++) need += sumTiers(u.tiers, have[p], want[p]);
    const tiersWanted = want.slice(0, u.paths.length).reduce((a, b) => a + b, 0);
    const ffWanted = want[u.paths.length] === 1 && have[u.paths.length] !== 1;
    const ffAllowed = tiersWanted >= u.finalForm.minTiers;
    if (ffWanted && ffAllowed) need += u.finalForm.cost;
    return { need, finalFormBlocked: ffWanted && !ffAllowed };
}
// The character presets (Harkirat 2026-10-17 12:12 EDT: "full path, cheapest to final form, everything"), always from what the player already has. Brute force over every wanted tier set at or above HAVE: at most 4^3 = 64 cases, so it is exact rather than a greedy guess.
function characterPreset(have, preset) {
    const u = MYTHIC_UPGRADE.mythicCharacter;
    const P = u.paths.length, T = u.tiers.length;
    const ff = have[P] === 1 ? 1 : 0;
    if (preset === 'none') return [...have.slice(0, P), ff];
    if (preset === 'all') return [...u.paths.map(() => T), 1];
    // Two Full Paths (2026-10-18 13:05 EDT, his ask): the two paths closest to done, finished.
    if (preset === 'path2') {
        const order = have.slice(0, P).map((t, p) => [t, p]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 2).map(x => x[1]);
        return [...have.slice(0, P).map((t, p) => (order.includes(p) ? T : t)), ff];
    }
    if (preset === 'path') {
        if (have.slice(0, P).some(t => t === T)) return [...have.slice(0, P), ff];
        let best = 0;
        for (let p = 1; p < P; p++) if (have[p] > have[best]) best = p;
        return [...have.slice(0, P).map((t, p) => (p === best ? T : t)), ff];
    }
    if (preset === 'ff') {
        let best = null;
        const walk = (p, acc) => {
            if (p === P) {
                if (acc.reduce((a, b) => a + b, 0) < u.finalForm.minTiers) return;
                const cost = acc.reduce((n, t, i) => n + sumTiers(u.tiers, have[i], t), 0);
                if (!best || cost < best.cost) best = { cost, tiers: [...acc] };
                return;
            }
            // Highest tier first, and only a strictly cheaper set replaces the best, so a tie finishes the earlier path: Battle Tech complete, the other two at Tier 2.
            for (let t = T; t >= have[p]; t--) walk(p + 1, [...acc, t]);
        };
        walk(0, []);
        return [...best.tiers, 1];
    }
    return null;
}
// THE SHARED POOL (Harkirat 2026-10-17 12:12 EDT: Mythic Cards and Coins are "shared"). Every line's need is added up per currency BEFORE converting to spins, because what one spin over-collects carries to the next weapon: two weapons needing 400 cards each are ceil(800 / 197.5) = 5 spins, never 3 + 3. The held balance comes off the pooled need. Spins use integer arithmetic (need × count ÷ full, rounded up) so 2,820 coins is exactly 14 spins, never 15 from a float.
function upgradePlan(basket) {
    const region = basket.region;
    const lines = [];
    (basket.banners || []).forEach((b, index) => {
        const upgradeKey = upgradeKeyOf(b.drawKey);
        if (!upgradeKey) return;
        if (isArmoryKey(b.drawKey)) {
            // A LEVEL PER WEAPON (2026-10-18 15:12 EDT, his call: nothing assumes every weapon is upgraded). Weapon i's "already at" counts only once it is collected.
            const got = Math.min(b.pullsDone || 0, MYTHIC_ARMORY_SIZE);
            // The stored target, never one raised by a weapon's "already at": a weapon not collected has nothing upgraded, so its "already at" must not lift its target either.
            const max = upgradeShape(b.drawKey);
            const storedHave = cleanUpgradeArray(b.upHave, max) || max.map(() => 0);
            const storedWant = cleanUpgradeArray(b.upWant, max);
            const have = storedHave.map((h, i) => (i < got ? h : 0));
            const want = (storedWant || max.map(() => 0)).map((w, i) => Math.max(w, have[i]));
            lines.push({ index, drawKey: b.drawKey, upgradeKey, have, want, explicit: Boolean(storedWant), ...upgradeNeed(b.drawKey, have, want) });
            return;
        }
        const total = pullCount(region, b.drawKey);
        const st = upgradeState(b, { complete: total !== null && b.pullsDone >= total, includeUpgrades: basket.includeUpgrades });
        lines.push({ index, drawKey: b.drawKey, upgradeKey, ...st, ...upgradeNeed(b.drawKey, st.have, st.want) });
    });
    // Pooled by the UPGRADE's draw, never the line's: a Mythic Weapon armory's weapons and the Mythic Weapon draw's spend the same Mythic Cards, and pooling them apart would take the held cards off twice.
    const pools = Object.keys(MYTHIC_UPGRADE).filter(key => lines.some(l => l.upgradeKey === key)).map(key => {
        const u = MYTHIC_UPGRADE[key];
        const need = lines.filter(l => l.upgradeKey === key).reduce((n, l) => n + l.need, 0);
        const held = Math.max(0, Math.floor(Number(basket[u.heldField]) || 0));
        const short = Math.max(0, need - held);
        const entry = entryFor(region, key);
        const full = upgradeFullAmount(key);
        const count = entry && entry.upgrade ? entry.upgrade.count : null;
        const spins = count ? Math.floor((short * count + full - 1) / full) : null;
        const perDraw = entry && entry.upgrade ? entry.upgrade.perDraw : null;
        return { drawKey: key, currency: u.currency, need, held, short, spins, perDraw, cp: spins !== null && perDraw !== null ? spins * perDraw : null, perSpin: count ? full / count : null };
    });
    const cp = pools.reduce((n, p) => n + (p.cp || 0), 0);
    return { lines, pools, cp, missing: pools.filter(p => p.short > 0 && p.cp === null) };
}

// Budget mode, the inverse question: "I can spend this much -- how far does it get me?" cpShortOfNext is what they would still need for the pull AFTER the one they can reach, and is null when the budget finishes the draw outright.
function reachableWithBudget(region, key, pullsDone, budgetCp) {
    const entry = entryFor(region, key);
    if (!entry) return null;
    let used = 0;
    let pull = pullsDone;
    while (pull < entry.draws.length && used + entry.draws[pull] <= budgetCp) {
        used += entry.draws[pull];
        pull++;
    }
    return {
        pullsReachable: pull,
        cpUsed: used,
        cpShortOfNext: pull < entry.draws.length ? entry.draws[pull] - (budgetCp - used) : null
    };
}

// The basket cost model (added 2026-08-27 11:41 EDT, the saved-basket redesign) -- one call over the WHOLE flat banner list, never a per-type loop, because the basket has no per-type grouping left to loop over (docs/superpowers/specs/2026-08-27-draw-calculator-multi-draw-design.md §1). Upgrades are added PER BANNER, not once per draw type -- three Mythic Weapon banners each carry their own upgrade cost when the toggle is on, because each is an independently in-progress draw.
//
// An unpriced banner (no DRAW_DATA at this region) is EXCLUDED from the total and reported with `priced: false` rather than silently dropped or estimated -- spec §9, and the same never-interpolate rule DRAW_DATA's own header sets out. Upgrades are no longer a per-line CP figure (2026-10-17 13:17 EDT): they are pooled per currency (upgradePlan), so `cost` is the draw alone, each line's `upgrade` is its tier state and need in cards or coins, and the pooled upgrade CP joins `total` once. `held` carries the basket's mythicCards/mythicCoins.
function basketCost(region, banners, includeUpgrades, held = {}) {
    let drawTotal = 0;
    const upgrades = upgradePlan({ region, banners, includeUpgrades, ...held });
    const perBanner = (banners || []).map((b, i) => {
        const remaining = remainingToFinish(region, b.drawKey, b.pullsDone, b);
        const priced = remaining !== null;
        const cost = priced ? remaining : 0;
        if (priced) drawTotal += cost;
        return { drawKey: b.drawKey, pullsDone: b.pullsDone, cost, priced, upgrade: upgrades.lines.find(l => l.index === i) || null };
    });
    return { total: drawTotal + upgrades.cp, drawTotal, perBanner, upgrades };
}

module.exports = { pullCount, spentSoFar, remainingToFinish, remainingToPull, upgradeCost, reachableWithBudget, basketCost, upgradePlan, upgradeState, upgradeNeed, characterPreset, isArmoryKey, armorySize, upgradeKeyOf, ARMORY_SIZES, MYTHIC_ARMORY_SIZE, ADVANCED_KEYS, ADVANCED_GOALS, isAdvancedKey, advancedGoal, advancedGoalTotals, advancedBoth, advancedLater };
