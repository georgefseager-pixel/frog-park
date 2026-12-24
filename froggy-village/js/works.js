// The great works: a windmill, a lighthouse and a fountain that the whole town builds in
// stages over many days, and the deeds by which a town earns its later sizes.
// Nothing here draws or touches the page.
import { KINDS, SIZES, rect, tierOf, UPGRADES, bedsOf, canPay, shortOf, pay, buildingById } from './town.js';
import { areaAt } from './world.js';
import { seasonOf, SEASON_DAYS, dayOfSeason } from './seasons.js';
import { record } from './lives.js';

// ---- building in stages ----

export const stagesOf = (kind) => KINDS[kind].stages || null;
export const isGreat = (b) => !!KINDS[b.kind].stages;
// A great work stands idle between stages until the town pays for the next.
export const isWaiting = (b) => !b.built && !!b.waiting;
export const finished = (town, kind) => town.buildings.some((b) => b.kind === kind && b.built);

// Work done on a site. A great work stops at the end of each stage it has been given goods for.
export function workOn(sim, b, amount) {
  const stages = stagesOf(b.kind);
  if (!stages) { b.progress += amount; if (b.progress >= 1) sim.finish(b); return; }
  const n = stages.length, paid = b.stage || 1;
  b.progress = Math.min(paid / n, b.progress + amount);
  if (b.progress < paid / n - 1e-9) return;
  const r = rect(b);
  if (paid >= n) {
    record(sim, 'work', [], `${KINDS[b.kind].name} finished: ${KINDS[b.kind].done}`);
    sim.finish(b);
    return;
  }
  b.waiting = true;
  for (const f of sim.here) if (f.site === b.id) f.site = null;
  record(sim, 'work', [], `The ${KINDS[b.kind].name.toLowerCase()} has its ${stages[paid - 1].name}.`);
  sim.emit('stage', { b: b.id, kind: b.kind, stage: paid, of: n, name: stages[paid - 1].name, next: stages[paid].name, x: r.mx, y: r.my });
}

export function stageBlock(sim, b) {
  if (!b || !isWaiting(b)) return 'Nothing to pay for yet';
  const cost = stagesOf(b.kind)[b.stage || 1].cost;
  return canPay(sim.town, cost) ? '' : shortOf(sim.town, cost);
}
// Hands over the goods for the next stage, and the frogs set to again.
export function nextStage(sim, id) {
  const b = buildingById(sim.town, id);
  if (stageBlock(sim, b)) return false;
  pay(sim.town, stagesOf(b.kind)[b.stage || 1].cost);
  b.stage = (b.stage || 1) + 1;
  b.waiting = false;
  const r = rect(b);
  sim.emit('placed', { b: b.id, kind: b.kind, x: r.mx, y: r.my });
  return true;
}

// ---- deeds ----

const levelled = (town, level) => town.buildings.filter((b) => b.built && UPGRADES[b.kind] && tierOf(b) >= level).length;
const bedsIn = (town, area) => town.buildings.reduce((n, b) => n + (b.built && areaAt(rect(b).mx) === area ? bedsOf(b) : 0), 0);

// Each says how far along the town is: [now, wanted]. Once done, a deed stays done.
const count = (P, k) => P.count[k] || 0;
export const DEEDS = {
  winter: { name: 'Come through a winter with 10 pies to spare, and nobody starved', at: (sim, P) => [count(P, 'sparePies'), 10] },
  valley: { name: 'Clear a way out of the meadow', at: (sim) => [sim.town.open.length - 1, 1] },
  better: { name: 'Improve 8 buildings to level 2', at: (sim) => [levelled(sim.town, 2), 8] },
  both: { name: 'Beds for 6 frogs in Reed Marsh, and for 6 on Pebble Hill', at: (sim) => [Math.min(6, bedsIn(sim.town, 'marsh')) + Math.min(6, bedsIn(sim.town, 'hill')), 12] },
  scholars: { name: 'Teach 5 froglets at the school', at: (sim, P) => [count(P, 'taught'), 5] },
  finest: { name: 'Bring 4 buildings to level 3', at: (sim) => [levelled(sim.town, 3), 4] },
  windmill: { name: 'Finish the windmill', at: (sim) => [finished(sim.town, 'windmill') ? 1 : 0, 1] },
  bravely: { name: 'See off 8 rabbits or more in one raid, and lose nobody', at: (sim, P) => [count(P, 'bigRaid'), 8] },
  feasts: { name: 'Hold 4 feasts', at: (sim, P) => [count(P, 'feasts'), 4] },
  lighthouse: { name: 'Finish the lighthouse', at: (sim) => [finished(sim.town, 'lighthouse') ? 1 : 0, 1] },
  plenty: { name: 'Come through a winter with 40 pies to spare, and nobody starved', at: (sim, P) => [count(P, 'sparePies'), 40] },
  grand: { name: 'Bring 15 buildings to level 3', at: (sim) => [levelled(sim.town, 3), 15] },
};

// The deeds a town must do to grow into this size: { id, name, now, want, done }.
export function deedsFor(sim, size) {
  const P = sim.progress;
  return (size?.deeds || []).map((id) => {
    const [now, want] = DEEDS[id].at(sim, P), done = !!P.deeds[id] || now >= want;
    return { id, name: DEEDS[id].name, now: done ? want : Math.min(now, want), want, done };
  });
}

// Keeps count of what the deeds need, and marks the ones that are done.
export function deedTick(sim) {
  const P = sim.progress, town = sim.town;
  // The first morning of spring: how many pies are left from the winter?
  if (town.day > SEASON_DAYS * 4 && seasonOf(town.day) === 'spring' && dayOfSeason(town.day) === 1 && P.count.springDay !== town.day) {
    P.count.springDay = town.day;
    if (!(P.count.starvedDay > town.day - SEASON_DAYS - 1)) P.count.sparePies = Math.max(count(P, 'sparePies'), town.pies || 0);
  }
  if (town.size < 3) return;
  for (let s = 4; s < SIZES.length; s++) {
    if (s < town.size + 1) continue;
    for (const id of SIZES[s].deeds) {
      if (P.deeds[id]) continue;
      const [now, want] = DEEDS[id].at(sim, P);
      if (now < want) continue;
      P.deeds[id] = town.day;
      if (s === town.size + 1 && !P.quiet) sim.emit('deed', { id, name: DEEDS[id].name });
    }
  }
}
export function deedEvent(sim, type, e) {
  const c = sim.progress.count, add = (k) => { c[k] = (c[k] || 0) + 1; };
  if (type === 'taught') add('taught');
  else if (type === 'feast') add('feasts');
  else if (type === 'dive') add('dives');
  else if (type === 'death' && e.cause === 'hunger') c.starvedDay = sim.town.day;
  else if (type === 'raidOver' && e.lost === 0) c.bigRaid = Math.max(c.bigRaid || 0, e.n);
}
