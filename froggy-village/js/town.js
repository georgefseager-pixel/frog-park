// The town: its clock, its stores of flies and reeds, and the buildings on the grid.
// Nothing here draws or touches the page.
import { BOUNDS, pondDepth } from './world.js';

export const CELL = 50;     // buildings sit on a grid of squares this big
export const DAY = 240;     // seconds in one day
export const NIGHT_AT = 0.75; // the share of the day that is light; the rest is night
export const WORK_FROM = 0.03, WORK_TO = 0.64, BED_AT = 0.735;

// w, h: size in grid squares.  cost: reeds to place.  work: seconds of frog labour to build.
// jobs: places for workers.  makes / every: what a worker produces, and how many seconds each takes.
// beds: frogs that can live there.  flies / reeds: how much the town can store because of it.
// solid: frogs walk round it and bounce off it.  tall: how high it stands.
export const KINDS = {
  stump: {
    name: 'Town stump', w: 2, h: 2, cost: 0, work: 0, solid: true, tall: 92, flies: 15, reeds: 40, herbs: 4,
    about: 'The heart of the town. Holds a few flies and the reed pile.',
  },
  house: {
    name: 'Mushroom house', w: 2, h: 2, cost: 10, work: 36, solid: true, tall: 96, beds: 2, hp: 30,
    about: 'Beds for two frogs.',
  },
  farm: {
    name: 'Bug farm', w: 3, h: 2, cost: 8, work: 28, solid: false, tall: 14, jobs: 2, makes: 'flies', every: 17, job: 'Bug catcher', hp: 10,
    about: 'Two bug catchers raise flies here. Flies are food.',
  },
  reeds: {
    name: 'Reed bed', w: 2, h: 2, cost: 5, work: 20, solid: false, tall: 14, jobs: 2, makes: 'reeds', every: 13, job: 'Reed cutter',
    about: 'Two reed cutters grow reeds here. Reeds are for building.',
  },
  larder: {
    name: 'Larder', w: 2, h: 2, cost: 12, work: 36, solid: true, tall: 80, flies: 40, hp: 34,
    about: 'Keeps 40 more flies and stops them spoiling.',
  },
  nursery: {
    name: 'Nursery pond', w: 2, h: 2, cost: 8, work: 26, solid: false, tall: 14, jobs: 1, every: 7, job: 'Nursery minder', tool: 'net', brood: 6,
    about: 'Couples lay their eggs here. A minder feeds the tadpoles flies until they hop out as froglets.',
  },
  graveyard: {
    name: 'Graveyard', w: 3, h: 2, cost: 6, work: 24, solid: false, tall: 16, jobs: 1, every: 30, job: 'Undertaker', tool: 'sickle', plots: 8,
    about: 'A quiet place to rest. The undertaker carries the departed here, and families come to visit.',
  },
  well: {
    name: 'Well', w: 1, h: 1, cost: 6, work: 18, solid: true, tall: 40, hp: 20,
    about: 'Clean water close to hand, whatever the weather: in a drought, and when the ponds freeze.',
  },
  herbs: {
    name: 'Herb garden', w: 2, h: 2, cost: 6, work: 22, solid: false, tall: 14, jobs: 1, makes: 'herbs', every: 34, job: 'Herbalist', tool: 'sickle',
    about: 'A herbalist grows herbs here for the clinic. Nothing grows in winter.',
  },
  clinic: {
    name: 'Clinic', w: 2, h: 2, cost: 14, work: 40, solid: true, tall: 88, jobs: 1, every: 30, job: 'Nurse', tool: 'none', ward: 2, herbs: 8, hp: 30,
    about: 'Drop a sick frog here and the nurse will treat it. Two beds. Most cures take a herb.',
  },
  // ---- against the rabbits ----
  hedge: {
    name: 'Hedge', w: 1, h: 1, cost: 2, work: 7, solid: false, tall: 34, hp: 8, fence: true,
    about: 'A thick bramble hedge. Frogs hop over it; rabbits have to chew through. Build them in a row.',
  },
  snare: {
    name: 'Snare', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 10, trap: true, hp: 10,
    about: 'Catches the first rabbit that steps in it and holds it for a while. Set again each dawn.',
  },
  guard: {
    name: 'Guard post', w: 2, h: 2, cost: 8, work: 24, solid: false, tall: 30, jobs: 2, every: 30, job: 'Guard', tool: 'spear', hp: 14,
    about: 'Two guards drill here with reed spears. When rabbits come, the guards fight them, day or night.',
  },
  tower: {
    name: 'Watchtower', w: 1, h: 1, cost: 10, work: 30, solid: true, tall: 150, jobs: 1, every: 30, job: 'Lookout', tool: 'none', post: true, hp: 24,
    about: 'A lookout up top spots a raid half a day sooner, sees where it will come from, and throws pebbles at rabbits.',
  },
  // ---- for a bigger town ----
  flowers: {
    name: 'Flower bed', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 18, deco: true, hp: 6,
    about: 'Pretty flowers. Frogs nearby are a little happier.',
  },
  lantern: {
    name: 'Lantern', w: 1, h: 1, cost: 5, work: 12, solid: true, tall: 70, deco: true, hp: 10,
    about: 'A glow-worm lantern on a post. Frogs nearby are a little happier, and it lights the way at night.',
  },
  // More decorations. Each lifts the mood of frogs nearby, like the flower bed, and has a
  // little touch of its own. near: how close a frog must be for that touch.
  bench: {
    name: 'Log bench', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 20, deco: true, hp: 8, near: 80,
    about: 'Frogs like to sit by it, and a sit here rests them a little.',
  },
  dew: {
    name: 'Dew bowl', w: 1, h: 1, cost: 5, work: 12, solid: true, tall: 30, deco: true, hp: 10, near: 130,
    about: 'A stone bowl of rain and dew. Frogs nearby dry out more slowly.',
  },
  ring: {
    name: 'Fairy ring', w: 2, h: 2, cost: 6, work: 14, solid: false, tall: 14, deco: true, hp: 8, near: 50,
    about: 'A ring of little toadstools. Idle frogs hop in to dance, which is great fun.',
  },
  owl: {
    name: 'Owl totem', w: 1, h: 1, cost: 6, work: 16, solid: true, tall: 80, deco: true, hp: 14, near: 150,
    about: 'A carved owl on a post. Rabbits near it get nervous and take shorter hops.',
  },
  chimes: {
    name: 'Wind chimes', w: 1, h: 1, cost: 4, work: 10, solid: true, tall: 64, deco: true, hp: 8, near: 150,
    about: 'Shells and reeds that tinkle in the breeze. Frogs asleep in houses nearby rest better.',
  },
  statue: {
    name: 'Frog statue', w: 1, h: 1, cost: 12, work: 30, solid: true, tall: 70, deco: true, hp: 30, reach: 240, weight: 2,
    about: 'A stone frog, striking a pose. Cheers up frogs from further away, and counts as two decorations.',
  },
  // One keeper looks after the water for about twenty-five frogs.
  hut: {
    name: 'Pond hut', w: 1, h: 1, cost: 6, work: 18, solid: true, tall: 56, jobs: 1, every: 9, job: 'Pond keeper', tool: 'net', keeps: true, hp: 16,
    about: 'A pond keeper goes round the banks from here and skims the ponds clean. Dirty water gives frogs pond rot.',
  },
  bell: {
    name: 'Alarm bell', w: 1, h: 1, cost: 5, work: 14, solid: true, tall: 74, hp: 16, alarm: true,
    about: 'Ring it when rabbits come, and the frogs hide in the houses and the ponds.',
  },
};
// The order they appear in the build menu.
export const BUILDABLE = ['farm', 'reeds', 'house', 'larder', 'nursery', 'graveyard', 'well', 'hut', 'herbs', 'clinic', 'hedge', 'snare', 'guard', 'bell', 'tower',
  'bench', 'flowers', 'dew', 'ring', 'owl', 'chimes', 'statue', 'lantern'];

// The town grows in sizes. Each needs so many frogs, and reeds to grow the stump;
// each unlocks more buildings and lets the stump hold more.
export const SIZES = [
  { name: 'Camp', frogs: 0, cost: 0, flies: 0, reeds: 0, unlocks: ['farm', 'reeds', 'house', 'larder', 'nursery', 'graveyard', 'bench'] },
  { name: 'Hamlet', frogs: 8, cost: 20, flies: 10, reeds: 20, unlocks: ['well', 'hut', 'herbs', 'clinic', 'hedge', 'snare', 'guard', 'bell', 'tower', 'dew', 'ring', 'owl'] },
  { name: 'Village', frogs: 14, cost: 35, flies: 20, reeds: 40, unlocks: ['flowers', 'bighouse', 'chimes', 'statue'] },
  { name: 'Town', frogs: 24, cost: 50, flies: 35, reeds: 60, unlocks: ['lantern'] },
];
// Buildings that can be made bigger where they stand: what it costs, and what they hold then.
export const ENLARGE = {
  house: { name: 'Big mushroom house', cost: 12, beds: 4, about: 'Beds for four frogs.', offer: 'Make it big enough for 4' },
  larder: { name: 'Big larder', cost: 16, flies: 100, about: 'Keeps 100 flies and stops them spoiling.', offer: 'Add jars, to hold 100 flies' },
};
// Which size first allows this building (or 'bighouse', the bigger houses and larders).
export function sizeFor(kind) {
  const i = SIZES.findIndex((z) => z.unlocks.includes(kind));
  return i < 0 ? 0 : i;
}
export const unlocked = (town, kind) => (town.size ?? 0) >= sizeFor(kind);
// The size the town could grow into next, or null at the top.
export const nextSize = (town) => SIZES[(town.size ?? 0) + 1] || null;

// How many frogs can sleep in a building.
export const bedsOf = (b) => (KINDS[b.kind].beds ? (b.big ? ENLARGE.house.beds : KINDS[b.kind].beds) : 0);

export function makeTown() {
  return { day: 1, clock: 0.06 * DAY, flies: 12, reeds: 40, herbs: 0, size: 0, buildings: [], nextId: 1, weather: { kind: 'clear', from: 0, to: 0 }, dry: 0, murk: [0, 0], warned: [] };
}

// How far through the day it is: 0 is dawn, NIGHT_AT is nightfall.
export const dayFrac = (town) => town.clock / DAY;
export const isNight = (town) => dayFrac(town) >= NIGHT_AT;
export const isBedtime = (town) => dayFrac(town) >= BED_AT;
export const isWorkTime = (town) => { const f = dayFrac(town); return f >= WORK_FROM && f < WORK_TO; };
// A short lunch break at midday, when the town downs tools and mingles.
export const LUNCH = [0.3, 0.35];
export const isLunch = (town) => { const f = dayFrac(town); return f >= LUNCH[0] && f < LUNCH[1]; };

// The ground a building covers, in meadow units.
export function rect(b) {
  const k = KINDS[b.kind];
  const x0 = b.cx * CELL, y0 = b.cy * CELL, x1 = x0 + k.w * CELL, y1 = y0 + k.h * CELL;
  return { x0, y0, x1, y1, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 };
}

// Just outside the front of a building, where frogs come and go.
export function door(b) {
  const r = rect(b);
  return { x: r.mx, y: r.y1 + 16 };
}

// Where a frog stands to do something at a building.
export function spot(b, what, slot = 0) {
  const r = rect(b);
  // A lookout goes in at the watchtower's door and climbs up.
  if (what === 'work' && KINDS[b.kind].post) what = 'door';
  if (what === 'work') {
    // In an open plot, one worker each side, facing in.
    const left = slot % 2 === 0;
    return { x: left ? r.x0 + 24 : r.x1 - 24, y: r.my + 10 + (slot > 1 ? -26 : 0), face: { x: r.mx, y: r.my + 10 } };
  }
  if (what === 'build') {
    // Builders gather along the front and at the two sides.
    // The last four are for extra hands the player sends once those are taken.
    const places = [[r.x0 + 26, r.y1 + 12], [r.x1 - 26, r.y1 + 12], [r.x0 - 13, r.my + 12], [r.x1 + 13, r.my + 12],
      [r.mx, r.y1 + 30], [r.x0 - 13, r.y0 + 14], [r.x1 + 13, r.y0 + 14], [r.mx, r.y0 - 12]];
    const [x, y] = places[slot % places.length];
    return { x, y, face: { x: r.mx, y: r.my } };
  }
  // Eating and going indoors both happen at the door, spread out a little.
  const d = door(b);
  return { x: d.x + ((slot % 3) - 1) * 24, y: d.y + (slot > 2 ? 14 : 0), face: { x: r.mx, y: r.my } };
}

export const buildingById = (town, id) => town.buildings.find((b) => b.id === id) || null;

// The building whose ground covers this point, if any.
export function buildingAt(town, x, y, pad = 0) {
  for (const b of town.buildings) {
    const r = rect(b);
    if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return b;
  }
  return null;
}

// A finished, solid building that a hopping frog may not land inside.
export function wallAt(town, x, y, pad = 12) {
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const r = rect(b);
    if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return b;
  }
  return null;
}

// How much of something one building holds.
export const holds = (b, what) => (b.big && ENLARGE[b.kind]?.[what]) || KINDS[b.kind][what] || 0;

// How much the town can hold.
// Whether a workplace has stopped because the town cannot hold any more of what it makes.
// (`stalled` alone lingers until the next batch, which in winter never comes.)
export const storeFull = (town, b) => { const what = KINDS[b.kind].makes; return !!what && b.stalled && town[what] >= capacity(town, what); };

export function capacity(town, what) {
  let n = 0;
  for (const b of town.buildings) if (b.built) n += holds(b, what);
  // A grown stump holds more.
  if (town.buildings.some((b) => b.kind === 'stump')) n += SIZES[town.size ?? 0][what] || 0;
  return n;
}

export function bedCount(town) {
  let n = 0;
  for (const b of town.buildings) if (b.built) n += bedsOf(b);
  return n;
}

// ---- the grid ----

const inPond = (world, x, y) => world.ponds.some((p) => pondDepth(p, x, y) > -0.05);

// Can anything be built on this grid square at all? It must be inside the meadow and on dry land.
export function squareIsLand(world, cx, cy) {
  const x0 = cx * CELL, y0 = cy * CELL;
  if (x0 < BOUNDS.minX + 10 || x0 + CELL > BOUNDS.maxX - 10 || y0 < BOUNDS.minY + 10 || y0 + CELL > BOUNDS.maxY - 30) return false;
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
    if (inPond(world, x0 + u * CELL, y0 + v * CELL)) return false;
  }
  return true;
}

// Squares taken by buildings ('b') and the strip kept clear in front of each solid one's door ('f').
function taken(town, skip = null) {
  const map = new Map();
  for (const b of town.buildings) {
    if (b === skip) continue;
    const k = KINDS[b.kind];
    for (let i = 0; i < k.w; i++) {
      for (let j = 0; j < k.h; j++) map.set(`${b.cx + i},${b.cy + j}`, 'b');
      if (k.solid) { const key = `${b.cx + i},${b.cy + k.h}`; if (!map.has(key)) map.set(key, 'f'); }
    }
  }
  return map;
}

// Whether a building of this kind fits with its top-left corner on square (cx, cy).
// Returns { ok, why } where `why` is a short reason for the player.
export function canPlace(town, world, kind, cx, cy) {
  const k = KINDS[kind];
  if (!k) return { ok: false, why: 'Unknown building' };
  if (!unlocked(town, kind)) return { ok: false, why: `Unlocks when the town is a ${SIZES[sizeFor(kind)].name.toLowerCase()}` };
  const map = taken(town);
  for (let i = 0; i < k.w; i++) {
    for (let j = 0; j < k.h; j++) {
      if (!squareIsLand(world, cx + i, cy + j)) return { ok: false, why: inPond(world, (cx + i + 0.5) * CELL, (cy + j + 0.5) * CELL) ? 'Too wet here' : 'Outside the meadow' };
      if (map.has(`${cx + i},${cy + j}`)) return { ok: false, why: map.get(`${cx + i},${cy + j}`) === 'b' ? 'Something is already here' : 'That would block a door' };
    }
    if (k.solid) {
      // The door needs a clear square in front of it.
      if (!squareIsLand(world, cx + i, cy + k.h)) return { ok: false, why: 'No room for the door' };
      if (map.get(`${cx + i},${cy + k.h}`) === 'b') return { ok: false, why: 'No room for the door' };
    }
  }
  if (town.reeds < k.cost) return { ok: false, why: `Needs ${k.cost} reeds` };
  return { ok: true, why: '' };
}

// The nearest square to a point where this kind of building's middle would sit.
export function squareFor(kind, x, y) {
  const k = KINDS[kind];
  return { cx: Math.round(x / CELL - k.w / 2), cy: Math.round(y / CELL - k.h / 2) };
}

export function addBuilding(town, kind, cx, cy, built = false) {
  const b = { id: town.nextId++, kind, cx, cy, built, progress: built ? 1 : 0, workers: [], residents: [], make: 0, stalled: false };
  if (KINDS[kind].trap) { b.armed = true; b.holding = null; }
  town.buildings.push(b);
  return b;
}

// ---- finding the way ----

export const COLS = 20, ROWS = 36;

// Is the straight line between two points clear of walls?
export function clearWay(town, ax, ay, bx, by, pad = 14) {
  const d = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.ceil(d / 10));
  for (let i = 1; i < n; i++) {
    const u = i / n;
    if (wallAt(town, ax + (bx - ax) * u, ay + (by - ay) * u, pad)) return false;
  }
  return true;
}

// A route for a hopping frog from one point to another, round the buildings.
// Returns the corners to head for in turn, ending with the destination itself; an
// empty list means there is no way through.
// Whether a straight hop from a to b stays out of the water (ice counts as dry).
// The furthest any pond's wobbly shore reaches, as a multiple of its radii.
const reach = new WeakMap();
const shoreMax = (p) => { let m = reach.get(p); if (m === undefined) { m = 1 + p.wob.reduce((a, [amp]) => a + Math.abs(amp), 0); reach.set(p, m); } return m; };
// Whether a point is in (or nearly in) a pond. Points plainly too far out skip the sums.
const nearWater = (p, x, y, edge) => {
  const dx = (x - p.cx) / p.rx, dy = (y - p.cy) / p.ry;
  if (Math.hypot(dx, dy) - shoreMax(p) >= -edge) return false;
  return pondDepth(p, x, y) > edge;
};

function dryWay(world, ax, ay, bx, by) {
  if (world.frozen) return true;
  const d = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.ceil(d / 12));
  for (let i = 1; i <= n; i++) {
    const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
    if (world.ponds.some((p) => nearWater(p, x, y, -0.02))) return false;
  }
  return true;
}

// Which solid buildings come near each square, so a line of sight only checks those.
function wallIndex(town, pad) {
  const cells = Array.from({ length: COLS * ROWS }, () => null);
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const r = rect(b);
    const x0 = clampInt(Math.floor((r.x0 - pad) / CELL), 0, COLS - 1), x1 = clampInt(Math.floor((r.x1 + pad) / CELL), 0, COLS - 1);
    const y0 = clampInt(Math.floor((r.y0 - pad) / CELL), 0, ROWS - 1), y1 = clampInt(Math.floor((r.y1 + pad) / CELL), 0, ROWS - 1);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) (cells[cy * COLS + cx] ||= []).push(r);
  }
  return (x, y) => {
    const list = cells[clampInt(Math.floor(y / CELL), 0, ROWS - 1) * COLS + clampInt(Math.floor(x / CELL), 0, COLS - 1)];
    if (list) for (const r of list) if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return true;
    return false;
  };
}

// Squares that never change: the meadow's edge, and which squares are pond. Worked out once.
const edgeGrid = (() => {
  const g = new Uint8Array(COLS * ROWS);
  for (let cy = 0; cy < ROWS; cy++) {
    for (let cx = 0; cx < COLS; cx++) {
      const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
      // A square whose middle is past the edge of the meadow is a last resort: the strip left
      // between a building and the edge is too narrow for frogs to pass each other in, but a
      // frog chased into it still has to be able to get out (and a body there fetched).
      if (x < BOUNDS.minX || x > BOUNDS.maxX || y < BOUNDS.minY - 10 || y > BOUNDS.maxY + 10) g[cy * COLS + cx] = 2;
    }
  }
  return g;
})();
const wetGrids = new WeakMap();
function wetGrid(world) {
  let g = wetGrids.get(world);
  if (!g) {
    g = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < g.length; i++) {
      const x = ((i % COLS) + 0.5) * CELL, y = (Math.floor(i / COLS) + 0.5) * CELL;
      g[i] = world.ponds.some((p) => pondDepth(p, x, y) > -0.1) ? 1 : 0;
    }
    wetGrids.set(world, g);
  }
  return g;
}

export function findPath(town, world, from, to) {
  // Frogs on their way somewhere dry go round the ponds rather than swim across them.
  const wetGoal = !world.frozen && world.ponds.some((p) => pondDepth(p, to.x, to.y) > -0.15);
  // The same test as clearWay, against only the buildings near each point.
  const wall = wallIndex(town, 14);
  const clear = (ax, ay, bx, by) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 10));
    for (let i = 1; i < n; i++) { const u = i / n; if (wall(ax + (bx - ax) * u, ay + (by - ay) * u)) return false; }
    return true;
  };
  const open_ = (a, b) => clear(a.x, a.y, b.x, b.y) && (wetGoal || dryWay(world, a.x, a.y, b.x, b.y));
  if (open_(from, to)) return [{ x: to.x, y: to.y }];
  const cellOf = (p) => [clampInt(Math.floor(p.x / CELL), 0, COLS - 1), clampInt(Math.floor(p.y / CELL), 0, ROWS - 1)];
  const blocked = edgeGrid.slice();
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const k = KINDS[b.kind];
    for (let i = 0; i < k.w; i++) for (let j = 0; j < k.h; j++) blocked[(b.cy + j) * COLS + b.cx + i] = 1;
  }
  const [sx, sy] = cellOf(from), [tx, ty] = cellOf(to);
  const start = sy * COLS + sx, goal = ty * COLS + tx;
  blocked[start] = 0; blocked[goal] = 0;
  // Swimming is slow, so water counts as further than grass.
  const wetCost = world.frozen ? 1 : wetGoal ? 2.2 : 12;
  const wetMap = wetGrid(world);
  const wet = (i) => (wetMap[i] ? wetCost : 1);

  const cost = new Float32Array(COLS * ROWS).fill(Infinity);
  const prev = new Int32Array(COLS * ROWS).fill(-1);
  const open = [start];
  cost[start] = 0;
  const guess = (i) => Math.hypot((i % COLS) - tx, Math.floor(i / COLS) - ty);
  // Each square's cost so far plus its straight-line distance on, kept rather than worked out
  // again for every comparison.
  const score = new Float64Array(COLS * ROWS);
  score[start] = guess(start);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (score[open[i]] < score[open[bi]]) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    const cx = cur % COLS, cy = Math.floor(cur / COLS);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const ni = ny * COLS + nx;
        if (blocked[ni] === 1) continue;
        // No squeezing diagonally between two buildings.
        if (dx && dy && (blocked[cy * COLS + nx] === 1 || blocked[ny * COLS + cx] === 1)) continue;
        const c = cost[cur] + (dx && dy ? 1.414 : 1) * wet(ni) * (blocked[ni] ? 10 : 1);
        if (c < cost[ni]) {
          if (cost[ni] === Infinity) open.push(ni);
          cost[ni] = c;
          score[ni] = cost[ni] + guess(ni);
          prev[ni] = cur;
        }
      }
    }
  }
  if (prev[goal] < 0 && goal !== start) return [];
  const cells = [];
  for (let i = goal; i !== start && i >= 0; i = prev[i]) {
    cells.push({ x: clampInt(((i % COLS) + 0.5) * CELL, BOUNDS.minX, BOUNDS.maxX), y: clampInt((Math.floor(i / COLS) + 0.5) * CELL, BOUNDS.minY, BOUNDS.maxY) });
  }
  cells.reverse();
  cells[cells.length - 1] = { x: to.x, y: to.y };
  // Cut the corners: from each point, head for the furthest one in plain sight.
  const path = [];
  let at = from, i = 0;
  while (i < cells.length) {
    let far = i;
    for (let j = cells.length - 1; j > i; j--) if (open_(at, cells[j])) { far = j; break; }
    path.push(cells[far]);
    at = cells[far];
    i = far + 1;
  }
  return path;
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
