// A simple stand-in for a careful player, for the long tests: it builds what the town
// needs as reeds allow and gives every grown frog with nothing to do a job.
import { KINDS, COLS, ROWS, canPlace, bedCount, rect, unlocked } from '../js/town.js';
import { growBlock } from '../js/progress.js';
import { grown } from '../js/lives.js';
import { daysToWinter, isWinter } from '../js/seasons.js';
import { wardFree } from '../js/health.js';

const count = (t, kind) => t.buildings.filter((b) => b.kind === kind).length;

// What to build next, or null.
function wanted(sim) {
  const t = sim.town;
  const living = sim.frogs.filter((f) => !f.dead);
  const ok = (k) => unlocked(t, k);
  const adults = living.filter(grown).length;
  if (ok('farm') && !count(t, 'farm')) return 'farm';
  if (ok('reeds') && !count(t, 'reeds')) return 'reeds';
  // With winter a week off, food for everyone comes before spare beds and the rest.
  const farmsBuilding = t.buildings.some((b) => b.kind === 'farm' && !b.built);
  if (ok('farm') && !isWinter(t) && daysToWinter(t.day) <= 8 && !farmsBuilding && count(t, 'farm') < Math.ceil(living.length / 4)) return 'farm';
  if (ok('house') && bedCount(t) + 2 * t.buildings.filter((b) => b.kind === 'house' && !b.built).length < adults + 2) return 'house';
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
  if (ok('guard') && t.day >= 11 && count(t, 'guard') < Math.ceil(living.length / 12)) return 'guard';
  // Winter is coming: larders enough to see everyone through five days with no flies.
  const need = living.length * 5.5 + 8;
  const stores = 15 + 40 * count(t, 'larder');
  if (ok('larder') && daysToWinter(t.day) <= 9 && stores < need) return 'larder';
  if (ok('farm') && count(t, 'farm') < Math.ceil(living.length / (daysToWinter(t.day) <= 8 ? 4 : 6)) && !isWinter(t)) return 'farm';
  if (ok('reeds') && count(t, 'reeds') < Math.ceil(living.length / 12)) return 'reeds';
  const yards = t.buildings.filter((b) => b.kind === 'graveyard');
  if (ok('graveyard') && yards.length && yards.every((b) => (b.graves || []).length >= KINDS.graveyard.plots - 1)) return 'graveyard';
  return null;
}

// The free square nearest the middle of the meadow above the pond.
function findSpot(sim, kind) {
  let best = null, bestD = Infinity;
  for (let cy = 1; cy < ROWS - 2; cy++) {
    for (let cx = 1; cx < COLS - 2; cx++) {
      if (!canPlace(sim.town, sim.world, kind, cx, cy).ok) continue;
      // Leave a gap round every building so frogs can get between them.
      const k = KINDS[kind];
      const clash = sim.town.buildings.some((b) => {
        const o = KINDS[b.kind];
        return cx < b.cx + o.w + 1 && cx + k.w + 1 > b.cx && cy < b.cy + o.h + 1 && cy + k.h + 1 > b.cy;
      });
      if (clash) continue;
      const d = Math.hypot(cx - 9, cy - 8);
      if (d < bestD) { best = { cx, cy }; bestD = d; }
    }
  }
  return best;
}

export function playerStep(sim) {
  const t = sim.town;
  // The rabbits are here: ring the bell.
  if (sim.raid && sim.raid.stage === 'on' && !sim.raid.bell) sim.ringBell(true);
  // Grow the town as soon as it can, and make houses bigger when there are reeds to spare.
  if (!growBlock(sim)) sim.growTown();
  const small = t.buildings.find((b) => b.kind === 'house' && b.built && !b.big);
  if (small && unlocked(t, 'bighouse') && t.reeds >= 30) sim.enlarge(small.id);
  const kind = wanted(sim);
  if (kind && t.reeds >= KINDS[kind].cost) {
    const at = findSpot(sim, kind);
    if (at) sim.place(kind, at.cx, at.cy);
  }
  // Plans nobody is building: send two frogs over, as a player would drop them there.
  for (const site of t.buildings.filter((b) => !b.built)) {
    const free = (f) => !f.dead && grown(f) && !f.ill && f.site === null && f.ward === null && f.state !== 'inside' && f.state !== 'held' && f.state !== 'air';
    let hands = sim.frogs.filter((f) => f.site === site.id).length;
    for (const f of sim.frogs.filter(free).sort((x, y) => (x.job === null ? 0 : 1) - (y.job === null ? 0 : 1))) {
      if (hands >= 2) break;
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
    || (b.kind === 'clinic' && (b.patients || []).length)));
  // Guards that have fallen are replaced.
  if (t.day >= 10) urgent.push(...t.buildings.filter((b) => b.built && b.kind === 'guard' && b.workers.length < KINDS.guard.jobs));
  for (const b of urgent) {
    const spare = sim.frogs.find((f) => !f.dead && grown(f) && !f.ill && f.ward === null && f.state !== 'inside' && f.state !== 'held' && f.state !== 'air'
      && (f.job === null || ['reeds', 'herbs'].includes(t.buildings.find((x) => x.id === f.job)?.kind)));
    if (spare) sim.useBuilding(spare, b, true);
  }
  // Jobs: undertaker and nursery minder first, then food, then reeds.
  const order = ['graveyard', 'nursery', 'farm', 'guard', 'reeds', 'clinic', 'herbs', 'tower'];
  for (const f of sim.frogs) {
    if (f.dead || !grown(f) || f.job !== null || f.ill || f.ward !== null || f.state === 'inside' || f.state === 'held' || f.state === 'air') continue;
    for (const k of order) {
      const b = t.buildings.find((x) => x.kind === k && x.built && x.workers.length < KINDS[k].jobs);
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
      const b = t.buildings.find((x) => x.kind === k && x.built && x.workers.length < KINDS[k].jobs);
      if (b) { sim.useBuilding(f, b); break; }
    }
  }
}
