// A simple stand-in for a careful player, for the long tests: it builds what the town
// needs as reeds allow and gives every grown frog with nothing to do a job.
import { KINDS, UPGRADES, COLS, ROWS, canPlace, bedCount, rect, unlocked, capacity, jobsOf, tierOf, upgradeCost, costOf, canPay, sizeCost, nextSize } from '../js/town.js';
import { growBlock, living } from '../js/progress.js';
import { enlargeBlock } from '../js/goods.js';
import { grown, freePlot } from '../js/lives.js';
import { daysToWinter, isWinter } from '../js/seasons.js';
import { wardFree } from '../js/health.js';
import { checkup } from '../js/checkup.js';
import { AREAS, areaAt } from '../js/world.js';
import { deedsFor, isWaiting, isGreat, stagesOf } from '../js/works.js';
import { trails, atGap, openBlock, priceOf, crewSize, neighbourhoods } from '../js/valley.js';

const count = (t, kind) => t.buildings.filter((b) => b.kind === kind).length;

// What to build next, or null.
function wanted(sim) {
  const t = sim.town;
  const frogs = living(sim);
  // Allowed, and not already found to have no room today.
  const ok = (k) => unlocked(t, k) && sim.full?.[k] !== t.day;
  const adults = frogs.filter(grown).length;
  if (ok('farm') && !count(t, 'farm')) return 'farm';
  if (ok('reeds') && !count(t, 'reeds')) return 'reeds';
  // With winter a week off, food for everyone comes before spare beds and the rest.
  const farmsBuilding = t.buildings.some((b) => b.kind === 'farm' && !b.built);
  if (ok('farm') && !isWinter(t) && daysToWinter(t.day) <= 8 && !farmsBuilding && count(t, 'farm') < Math.ceil(frogs.length / 4)) return 'farm';
  if (ok('house') && bedCount(t) < 130 && bedCount(t) + 2 * t.buildings.filter((b) => b.kind === 'house' && !b.built).length < adults + 2) return 'house';
  if (ok('larder') && !count(t, 'larder')) return 'larder';
  if (ok('nursery') && !count(t, 'nursery')) return 'nursery';
  if (ok('graveyard') && !count(t, 'graveyard') && t.day >= 3) return 'graveyard';
  if (ok('well') && !count(t, 'well') && t.day >= 4) return 'well';
  if (ok('herbs') && !count(t, 'herbs') && t.day >= 5) return 'herbs';
  if (ok('clinic') && !count(t, 'clinic') && t.day >= 6) return 'clinic';
  // Before the rabbits come: guards, a bell to hide everyone, a lookout and snares by the food.
  if (ok('guard') && !count(t, 'guard') && t.day >= 8) return 'guard';
  if (ok('bell') && !count(t, 'bell') && t.day >= 9) return 'bell';
  if (ok('tower') && !count(t, 'tower') && t.day >= 10) return 'tower';
  if (ok('snare') && count(t, 'snare') < 2 && t.day >= 11) return 'snare';
  // A bigger town needs more guards.
  if (ok('guard') && t.day >= 11 && count(t, 'guard') < Math.ceil(frogs.length / 12)) return 'guard';
  // Winter is coming: larders enough to see everyone through five days with no flies.
  const need = frogs.length * 5.5 + 8;
  const stores = capacity(t, 'flies') + 40 * t.buildings.filter((b) => b.kind === 'larder' && !b.built).length;
  if (ok('larder') && daysToWinter(t.day) <= 9 && stores < need) return 'larder';
  // Then whatever the stump's card says the town is short of.
  const short = checkup(sim).filter((c) => !c.ok && /\bbuild (a|another) (?!herb)/.test(c.text)).map((c) => ({ water: 'hut', care: 'clinic', food: 'farm', graves: 'graveyard' })[c.id]).filter(Boolean);
  for (const k of ['graveyard', 'hut', 'clinic']) if (short.includes(k) && ok(k)) return k;
  if (ok('herbs') && count(t, 'herbs') < count(t, 'clinic')) return 'herbs';
  if (ok('nursery') && t.day > 20 && count(t, 'nursery') < Math.ceil(frogs.length / 25)) return 'nursery';
  if (ok('farm') && count(t, 'farm') < Math.ceil(frogs.length / (daysToWinter(t.day) <= 8 ? 4 : 6)) && !isWinter(t)) return 'farm';
  if (ok('reeds') && count(t, 'reeds') < Math.ceil(frogs.length / 12) && t.reeds < capacity(t, 'reeds') * 0.5) return 'reeds';
  const yards = t.buildings.filter((b) => b.kind === 'graveyard');
  if (ok('graveyard') && yards.length && yards.every((b) => (b.graves || []).length >= KINDS.graveyard.plots - 1 && freePlot({ ...b, graves: [...b.graves, ...b.graves].slice(0, KINDS.graveyard.plots) }, sim) < 0)) return 'graveyard';
  return null;
}

// Anywhere at all that it is allowed, the borders between areas included.
function anySpot(sim, kind) {
  const xs = sim.world.open.map((id) => AREAS[id].col * COLS);
  for (let cy = 1; cy < ROWS - 2; cy++) for (let cx = Math.min(...xs); cx < Math.max(...xs) + COLS; cx++) if (canPlace(sim.town, sim.world, kind, cx, cy).ok) return { cx, cy };
  return null;
}

// The free square nearest the middle of the meadow above the pond. A town that has spread
// tries the emptiest of its areas first.
function findSpot(sim, kind, gap = 1) {
  if (sim.world.open.length === 1) return spotIn(sim, kind, 'home', gap);
  if (KINDS[kind].only) return spotIn(sim, kind, KINDS[kind].only, gap);
  const n = (id) => sim.town.buildings.filter((b) => areaAt(rect(b).mx) === id).length;
  for (const id of [...sim.world.open].sort((a, b) => n(a) - n(b))) { const at = spotIn(sim, kind, id, gap); if (at) return at; }
  return null;
}
function spotIn(sim, kind, area, gap) {
  let best = null, bestD = Infinity;
  const left = AREAS[area].col * COLS;
  for (let cy = 1; cy < ROWS - 2; cy++) {
    for (let cx = left + 1; cx < left + COLS - 2; cx++) {
      if (!canPlace(sim.town, sim.world, kind, cx, cy).ok) continue;
      // Leave a gap round every building so frogs can get between them.
      const k = KINDS[kind];
      const clash = sim.town.buildings.some((b) => {
        const o = KINDS[b.kind];
        return cx < b.cx + o.w + gap && cx + k.w + gap > b.cx && cy < b.cy + o.h + 1 && cy + k.h + 1 > b.cy;
      });
      if (clash) continue;
      const d = Math.hypot(cx - left - 9, cy - 8);
      if (d < bestD) { best = { cx, cy }; bestD = d; }
    }
  }
  // No roomy spot left: side by side will do.
  return best || (gap ? spotIn(sim, kind, area, 0) : null);
}

// Off into the valley: explore, save up, clear the way, and settle what is opened.
function valleyStep(sim) {
  const t = sim.town, V = sim.valley, ways = trails(sim);
  const well = (f) => !f.dead && grown(f) && !f.ill && f.health > 0.8 && f.ward === null && !f.trail && ['idle', 'hop', 'act'].includes(f.state);
  const unseen = ways.find((id) => !V.seen[id]);
  if (unseen && living(sim).length >= 10 && !V.trips.length && t.clock > 20 && t.clock < 90 && !sim.here.some((f) => f.trail)) {
    const f = sim.here.find((o) => well(o) && o.stage === 'adult' && o.job === null) || sim.here.find((o) => well(o) && o.stage === 'adult');
    if (f && atGap(sim, f, unseen).what === 'explore') { f.act = null; f.errand = null; f.state = 'idle'; f.t = 0; f.trail = unseen; }
  }
  for (const id of ways) if (!openBlock(sim, id)) sim.openArea(id);
  if (V.opening && crewSize(sim) < 4 && t.clock > 15 && t.clock < 110) {
    const f = sim.here.find((o) => well(o) && !o.clearing && ['farm', 'reeds', undefined].includes(t.buildings.find((b) => b.id === o.job)?.kind));
    if (f) { f.act = null; f.errand = null; f.state = 'idle'; f.t = 0; f.clearing = true; }
  }
}
const canPlaceCottage = (sim) => unlocked(sim.town, 'cottage') && sim.town.pebbles >= KINDS.cottage.stone;
// Putting reeds by for the way into the next area.
// The same for a bigger town once its deeds are done, and for the next stage of a great work.
const grand = (sim) => {
  const t = sim.town, size = nextSize(t);
  if (daysToWinter(t.day) <= 3 || isWinter(t)) return false;
  return t.buildings.some(isWaiting) || (t.size >= 3 && size && !deedsFor(sim, size).some((d) => !d.done));
};
const saving = (sim) => grand(sim) || sim.town.size >= 2 && !sim.valley.opening && trails(sim).some((id) => sim.valley.seen[id]) && capacity(sim.town, 'reeds') >= priceOf(sim).reeds && daysToWinter(sim.town.day) > 5 && !isWinter(sim.town);
function valleyWants(sim) {
  const t = sim.town, open = sim.world.open;
  if (open.length === 1) return null;
  const has = (k) => t.buildings.some((b) => b.kind === k);
  if (open.includes('hill') && !has('quarry')) return ['quarry', null];
  if (open.includes('marsh') && !has('bigreeds')) return ['bigreeds', null];
  for (const n of neighbourhoods(sim)) {
    const k = /well/.test(n.needs) ? 'well' : /larder/.test(n.needs) ? 'larder' : /guards/.test(n.needs) ? 'guard' : /clinic/.test(n.needs) ? 'clinic' : null;
    if (k && !t.buildings.some((b) => b.kind === k && areaAt(rect(b).mx) === n.id)) return [k, n.id];
  }
  return null;
}

// Workshops, a storehouse, better buildings and feasts, for a town with frogs to spare.
const WORKSHOPS = [['ropewalk', 16], ['store', 20], ['kitchen', 26], ['kiln', 26], ['still', 34], ['school', 24], ['band', 24], ['cafe', 30], ['windmill', 30], ['board', 30], ['lighthouse', 30], ['fountain', 30]];
function goodsWants(sim) {
  const t = sim.town, n = living(sim).length;
  for (const [k, many] of WORKSHOPS) if (n >= many && unlocked(t, k) && !t.buildings.some((b) => b.kind === k)) return k;
  if (n >= 60 && t.rope < 20 && unlocked(t, 'ropewalk') && t.buildings.filter((b) => b.kind === 'ropewalk').length < Math.ceil(n / 50)) return 'ropewalk';
  for (const k of ['quarry', 'kiln']) if (t.size >= 5 && n >= 60 && t.bricks < 40 && unlocked(t, k) && t.buildings.filter((b) => b.kind === k).length < 2) return k;
  // Big plans need room for the goods.
  if (t.size >= 4 && n >= 30 && t.buildings.filter((b) => b.kind === 'store').length < Math.min(3, t.size - 2)) return 'store';
  return null;
}
// What a player would improve first: what the town is shortest of.
const FIRST = ['larder', 'store', 'farm', 'house', 'clinic', 'guard', 'hut', 'nursery', 'cottage', 'reeds', 'ropewalk', 'kiln', 'quarry', 'bigreeds', 'kitchen', 'tower', 'herbs', 'well', 'graveyard', 'still'];
function improve(sim) {
  const t = sim.town;
  const all = t.buildings.filter((b) => b.built && UPGRADES[b.kind] && !enlargeBlock(sim, b)).sort((a, b) => tierOf(a) - tierOf(b) || FIRST.indexOf(a.kind) - FIRST.indexOf(b.kind));
  // Workshops come before finery: their rope is put by.
  // So do the next stage of a great work, and growing the town once its deeds are done.
  const next = goodsWants(sim), put = {};
  const by = (cost) => { for (const g in cost || {}) if (g !== 'reeds') put[g] = Math.max(put[g] || 0, cost[g]); };
  if (next) by(costOf(next));
  for (const b of t.buildings) if (isGreat(b) && !b.built && (b.stage || 1) < stagesOf(b.kind).length) by(stagesOf(b.kind)[b.stage || 1].cost);
  const size = nextSize(t);
  if (size && !deedsFor(sim, size).some((d) => !d.done)) by(sizeCost(size));
  const pick = all.find((b) => Object.entries(upgradeCost(b)).every(([g, n]) => t[g] - n >= (put[g] || 0)));
  if (pick) sim.enlarge(pick.id);
}

export function playerStep(sim, valley = false) {
  if (valley) { valleyStep(sim); if (!saving(sim) && sim.town.reeds >= 30) improve(sim); if (isWinter(sim.town) || sim.town.pies > 60) sim.feast(); for (const b of sim.town.buildings) if (isWaiting(b)) sim.payStage(b.id); }
  const t = sim.town;
  // Great works and the diving board are begun as soon as they can be paid for, whatever else is wanted.
  if (valley && sim.triedBig !== t.day && t.clock > 20) {
    sim.triedBig = t.day;
    for (const k of ['windmill', 'board', 'lighthouse', 'fountain']) {
      if (!unlocked(t, k) || t.buildings.some((b) => b.kind === k) || !canPay(t, costOf(k))) continue;
      // Squeezed in between the others if need be.
      const at = findSpot(sim, k) || anySpot(sim, k);
      if (at) { sim.place(k, at.cx, at.cy); break; }
    }
  }
  // The rabbits are here: ring the bell.
  if (sim.raid && sim.raid.stage === 'on' && !sim.raid.bell) sim.ringBell(true);
  // Grow the town as soon as it can, and make houses bigger when there are reeds to spare.
  if (!growBlock(sim)) sim.growTown();
  const small = t.buildings.find((b) => b.kind === 'larder' && b.built && !b.big && capacity(t, 'flies') < living(sim).length * 5.5)
    || t.buildings.find((b) => b.kind === 'house' && b.built && !b.big);
  const save = valley && saving(sim);
  if (small && unlocked(t, 'bighouse') && t.reeds >= 30 && !save) sim.enlarge(small.id);
  let kind = wanted(sim);
  if (save && !['farm', 'larder', 'guard', 'clinic', 'hut'].includes(kind)) kind = null;
  const far = valley && !(kind === 'farm') && valleyWants(sim);
  if (far) {
    if (t.reeds >= KINDS[far[0]].cost) { const at = far[1] ? spotIn(sim, far[0], far[1], 1) : findSpot(sim, far[0]); if (at) sim.place(far[0], at.cx, at.cy); }
    kind = null;
  }
  if (kind === 'house' && valley && canPlaceCottage(sim)) kind = 'cottage';
  if (valley && !save && !['farm', 'larder', 'guard', 'clinic', 'hut'].includes(kind) && goodsWants(sim)) kind = canPay(t, costOf(goodsWants(sim))) ? goodsWants(sim) : kind;
  if (kind && t.reeds >= KINDS[kind].cost) {
    // Looking over the whole meadow is slow: once it is full, look again only the next day.
    const full = (sim.full ||= {});
    const at = full[kind] === t.day ? null : findSpot(sim, kind);
    if (at) sim.place(kind, at.cx, at.cy);
    else {
      full[kind] = t.day;
      // No room for something the town cannot do without, and more reeds than it can use:
      // a reed bed makes way.
      const beds = t.buildings.filter((b) => b.kind === 'reeds' && b.built);
      if (['larder', 'clinic', 'farm', 'graveyard'].includes(kind) && beds.length > 1 && t.reeds >= capacity(t, 'reeds') * 0.7) { sim.remove(beds[beds.length - 1].id); sim.full = {}; }
    }
  }
  // Plans nobody is building: send two frogs over, as a player would drop them there.
  for (const site of t.buildings.filter((b) => !b.built && !isWaiting(b))) {
    const free = (f) => !f.dead && grown(f) && !f.ill && f.site === null && f.ward === null && f.state !== 'inside' && f.state !== 'held' && f.state !== 'air';
    let hands = sim.frogs.filter((f) => f.site === site.id).length;
    for (const f of sim.frogs.filter(free).sort((x, y) => (x.job === null ? 0 : 1) - (y.job === null ? 0 : 1))) {
      if (hands >= (isGreat(site) ? 6 : 2)) break;
      if (sim.useBuilding(f, site, true) === 'build') hands++;
    }
  }
  // The sick go to the clinic, the worst first.
  const sick = sim.frogs.filter((f) => !f.dead && (f.ill || f.health < 0.45) && f.ward === null && f.state !== 'inside' && f.state !== 'held' && f.state !== 'air')
    .sort((a, b) => a.health - b.health);
  for (const f of sick) {
    const clinic = t.buildings.find((x) => x.kind === 'clinic' && x.built && wardFree(x));
    if (clinic) sim.useBuilding(f, clinic);
  }
  // Posts that cannot stand empty: if everyone is busy, a reed cutter or herbalist is moved over.
  const urgent = t.buildings.filter((b) => b.built && !b.workers.length && (
    (b.kind === 'graveyard' && sim.frogs.some((f) => f.state === 'dead'))
    || (b.kind === 'nursery' && (b.brood || []).length)
    || b.kind === 'hut'
    || (b.kind === 'clinic' && (b.patients || []).length)));
  if (valley && t.reeds > 25 && t.flies > living(sim).length) urgent.push(...t.buildings.filter((b) => b.built && KINDS[b.kind].uses && !b.workers.length && t[KINDS[b.kind].makes] < capacity(t, KINDS[b.kind].makes)));
  if (valley) urgent.push(...t.buildings.filter((b) => b.built && ['quarry', 'school', 'cafe'].includes(b.kind) && !b.workers.length));
  // Guards that have fallen are replaced.
  if (t.day >= 10) urgent.push(...t.buildings.filter((b) => b.built && b.kind === 'guard' && b.workers.length < jobsOf(b)));
  for (const b of urgent) {
    const spare = sim.frogs.find((f) => !f.dead && grown(f) && !f.ill && f.ward === null && f.state !== 'inside' && f.state !== 'held' && f.state !== 'air'
      && (f.job === null || ['reeds', 'herbs', ...(t.flies > 40 ? ['farm'] : [])].includes(t.buildings.find((x) => x.id === f.job)?.kind)));
    if (spare) sim.useBuilding(spare, b, true);
  }
  // Jobs: undertaker and nursery minder first, then food, then reeds.
  const order = ['graveyard', 'nursery', 'hut', 'farm', 'guard', ...(valley ? ['ropewalk', 'kitchen', 'kiln', 'still', 'school', 'cafe'] : []), 'reeds', 'bigreeds', 'quarry', 'clinic', 'herbs', 'tower'];
  for (const f of sim.frogs) {
    if (f.dead || !grown(f) || f.job !== null || f.ill || f.ward !== null || f.state === 'inside' || f.state === 'held' || f.state === 'air') continue;
    for (const k of order) {
      const b = t.buildings.find((x) => x.kind === k && x.built && x.workers.length < jobsOf(x));
      if (b) { sim.useBuilding(f, b); break; }
    }
  }
}

export const middle = (b) => { const r = rect(b); return [r.mx, r.my]; };

// A player who does the least they can: one farm, one reed bed, one house, and no more.
export function carelessStep(sim) {
  const t = sim.town;
  const kind = !count(t, 'farm') ? 'farm' : !count(t, 'reeds') ? 'reeds' : !count(t, 'house') ? 'house' : null;
  if (kind && t.reeds >= KINDS[kind].cost) {
    const at = findSpot(sim, kind);
    if (at) sim.place(kind, at.cx, at.cy);
  }
  for (const f of sim.frogs) {
    if (f.dead || !grown(f) || f.job !== null || f.state === 'inside' || f.state === 'held' || f.state === 'air') continue;
    for (const k of ['farm', 'reeds']) {
      const b = t.buildings.find((x) => x.kind === k && x.built && x.workers.length < jobsOf(x));
      if (b) { sim.useBuilding(f, b); break; }
    }
  }
}
