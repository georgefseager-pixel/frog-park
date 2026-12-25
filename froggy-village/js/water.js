// The water in the ponds: it gets dirty as frogs use it, clears by itself, and can be
// kept clean by pond keepers. Dirty water gives frogs pond rot. Nothing here draws.
import { DAY, rect } from './town.js';
import { areaAt, pondEdge } from './world.js';
import { inDrought, raining } from './seasons.js';
import { finished } from './works.js';

// How dirty a pond is runs from 0 (clear) to 1 (foul), kept in town.murk by pond number.
const DIP = 0.006;          // what one frog's dip in the big pond adds; a smaller pond dirties sooner
const SICK_DIP = 2.5;         // a frog with pond rot dirties it as much as this many
const CLEARS = 0.24 / DAY;  // what clears by itself in a second: about what twenty-odd frogs put in
const SKIM = 0.05;          // what a keeper takes out with each sweep of the net
export const MURKY = 0.4;   // past this it can give a frog pond rot
const SETTLED = 0.22;       // and it has to clear to this before it counts as clean again
const WORST = 0.045;        // the chance of pond rot from one dip in the foulest water
const DROUGHT_ROT = 0.006;  // and from the mud of a drought, however clean

export const POND_NAMES = ['The big pond', 'The little pond', 'Heron Water', 'The marsh pool'];
export const pondName = (id) => POND_NAMES[id] || 'The pond';
export const murkOf = (town, id) => (town.murk && town.murk[id]) || 0;
export const murkWord = (m) => (m < 0.12 ? 'Clear' : m < MURKY ? 'A little cloudy' : m < 0.75 ? 'Murky' : 'Foul');
export const isMurky = (town, id) => murkOf(town, id) >= MURKY;

const smallness = (p) => (p.id === 0 ? 1 : p.id === 2 ? 1.3 : 2);

function stir(sim, p, by) {
  const town = sim.town, before = murkOf(town, p.id);
  if (!town.murk) town.murk = [];
  const now = Math.min(1, Math.max(0, before + by));
  town.murk[p.id] = now;
  if (!town.warned) town.warned = [];
  if (now >= MURKY && !town.warned[p.id]) {
    town.warned[p.id] = true;
    sim.emit('murky', { pond: p.id, x: p.cx, y: p.cy });
  } else if (now <= SETTLED && town.warned[p.id]) {
    town.warned[p.id] = false;
    sim.emit('cleared', { pond: p.id, x: p.cx, y: p.cy });
  }
}

// A frog gets into a pond. Returns the chance that the water gives it pond rot.
export function dip(sim, f, p) {
  const m = murkOf(sim.town, p.id), drought = inDrought(sim.town);
  const sick = f.ill && f.ill.kind === 'rot';
  stir(sim, p, DIP * smallness(p) * (sick ? SICK_DIP : 1) * (drought ? 1.6 : 1));
  if (sick) return 0;
  return (m < MURKY ? 0 : (WORST * (0.35 + m - MURKY)) / (1.35 - MURKY)) + (drought ? DROUGHT_ROT : 0);
}

// Every so often: the water clears, faster in the rain and slower in a drought.
export function waterTick(sim, dt) {
  const rate = CLEARS * (sim.world.frozen ? 0.5 : raining(sim.town) ? 2 : inDrought(sim.town) ? 0.3 : 1) * (finished(sim.town, 'fountain') ? 1.6 : 1);
  for (const p of sim.world.ponds) if (murkOf(sim.town, p.id) > 0) stir(sim, p, -rate * dt);
}

// A keeper's sweep of the net.
export function skim(sim, pondId) {
  const p = sim.world.ponds[pondId];
  if (p) stir(sim, p, -SKIM * smallness(p));
}

// Where a keeper goes next: a clear bit of bank on the dirtiest pond. In a town of several
// areas, each keeper minds the ponds in its own (or if there are none there, all of them).
export function keeperSpot(sim, hut = null) {
  const town = sim.town, all = sim.world.ponds;
  const own = hut && sim.world.open.length > 1 ? all.filter((o) => areaAt(o.cx) === areaAt(rect(hut).mx)) : all;
  const ponds = own.length ? own : all;
  let p = ponds[0];
  for (const o of ponds) if (murkOf(town, o.id) > murkOf(town, p.id) + 0.05) p = o;
  const a = sim.shoreAngle(null, p, sim.rng.range(0, Math.PI * 2), 0);
  const at = pondEdge(p, a, p.id === 0 ? 1.09 : 1.2);
  return { x: at.x, y: at.y, face: { x: p.cx, y: p.cy }, pond: p.id };
}
