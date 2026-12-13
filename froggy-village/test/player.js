// A simple stand-in for a careful player, for the long tests: it builds what the town
// needs as reeds allow and gives every grown frog with nothing to do a job.
import { KINDS, COLS, ROWS, canPlace, bedCount, rect } from '../js/town.js';
import { grown } from '../js/lives.js';

const count = (t, kind) => t.buildings.filter((b) => b.kind === kind).length;

// What to build next, or null.
function wanted(sim) {
  const t = sim.town;
  const living = sim.frogs.filter((f) => !f.dead);
  const adults = living.filter(grown).length;
  if (!count(t, 'farm')) return 'farm';
  if (!count(t, 'reeds')) return 'reeds';
  if (bedCount(t) + 2 * t.buildings.filter((b) => b.kind === 'house' && !b.built).length < adults + 2) return 'house';
  if (!count(t, 'larder')) return 'larder';
  if (!count(t, 'nursery')) return 'nursery';
  if (!count(t, 'graveyard') && t.day >= 3) return 'graveyard';
  if (count(t, 'farm') < Math.ceil(living.length / 6)) return 'farm';
  if (count(t, 'reeds') < Math.ceil(living.length / 12)) return 'reeds';
  const yards = t.buildings.filter((b) => b.kind === 'graveyard');
  if (yards.length && yards.every((b) => (b.graves || []).length >= KINDS.graveyard.plots - 1)) return 'graveyard';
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
  const kind = wanted(sim);
  if (kind && t.reeds >= KINDS[kind].cost) {
    const at = findSpot(sim, kind);
    if (at) sim.place(kind, at.cx, at.cy);
  }
  // Jobs: undertaker and nursery minder first, then food, then reeds.
  const order = ['graveyard', 'nursery', 'farm', 'reeds'];
  for (const f of sim.frogs) {
    if (f.dead || !grown(f) || f.job !== null || f.state === 'inside' || f.state === 'held' || f.state === 'air') continue;
    for (const k of order) {
      const b = t.buildings.find((x) => x.kind === k && x.built && x.workers.length < KINDS[k].jobs);
      if (b) { sim.useBuilding(f, b); break; }
    }
  }
}

export const middle = (b) => { const r = rect(b); return [r.mx, r.my]; };
