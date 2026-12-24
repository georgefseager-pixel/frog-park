// The valley: its areas, ponds, lily pads and scenery. No drawing here.
// A town starts with one area, the home meadow. Others lie beside it, each the same size,
// and join on to it as they are opened (see valley.js).
import { clamp, makeRng } from './rng.js';

export const W = 1000;
export const H = 1800;
// Frogs stay inside this box; the ring outside it is bushes and trees.
// (This is the home meadow's; `world.bounds` is the box round every area that is open.)
export const BOUNDS = { minX: 78, maxX: W - 78, minY: 104, maxY: H - 84 };

// The areas of the valley. `col` is where each lies: -1 is one to the west of home.
// dry: how much faster skin dries out there.  gap: where the way in starts, at the edge of home.
export const AREAS = {
  home: { id: 'home', name: 'Home Meadow', col: 0 },
  marsh: { id: 'marsh', name: 'Reed Marsh', col: -1, side: 'west', gap: { x: BOUNDS.minX, y: 620 } },
  hill: { id: 'hill', name: 'Pebble Hill', col: 1, side: 'east', dry: 1.4, gap: { x: BOUNDS.maxX, y: 620 } },
};
export const AREA_IDS = Object.keys(AREAS);
// Which area a spot is in (or would be in, if it were open).
export function areaAt(x) {
  const col = Math.floor(x / W);
  return AREA_IDS.find((id) => AREAS[id].col === col) || 'home';
}
// The whole ground covered by the open areas, from edge to edge.
export const spanOf = (world) => ({ x0: world.bounds.minX - BOUNDS.minX, x1: world.bounds.maxX + BOUNDS.minX });

// Lily pads are round; the camera's tilt flattens them on screen.
export const PAD_FLAT = 1;
// Ponds are real dips in the ground. Heights are in meadow units, up from the grass.
export const WATER_Z = -3;
export const POND_DEPTH = 42;
export const PAD_Z = -1.5;

export function groundAt(world, x, y) {
  return pondAt(world, x, y) ? -POND_DEPTH : 0;
}

// A pond is a wobbly ellipse. `pondM` is how far the shore is from the centre
// at a given angle, as a multiple of the base radii.
export function pondM(p, th) {
  let m = 1;
  for (const [amp, k, ph] of p.wob) m += amp * Math.sin(k * th + ph);
  return m;
}

// Positive inside the pond, negative outside. Roughly "fraction of the way in".
export function pondDepth(p, x, y) {
  const dx = (x - p.cx) / p.rx;
  const dy = (y - p.cy) / p.ry;
  return pondM(p, Math.atan2(dy, dx)) - Math.hypot(dx, dy);
}

export function pondAngle(p, x, y) {
  return Math.atan2((y - p.cy) / p.ry, (x - p.cx) / p.rx);
}

export function pondEdge(p, th, scale = 1) {
  const m = pondM(p, th) * scale;
  return { x: p.cx + p.rx * m * Math.cos(th), y: p.cy + p.ry * m * Math.sin(th) };
}

// The pond under this point, if there is open water there. In winter the ponds are
// frozen over, and count as ground.
export function pondAt(world, x, y) {
  if (world.frozen) return null;
  for (const p of world.ponds) if (pondDepth(p, x, y) > 0) return p;
  return null;
}

export function padAt(world, x, y, slack = 1) {
  for (let i = 0; i < world.pads.length; i++) {
    const pad = world.pads[i];
    const dx = (x - pad.x) / (pad.r * slack);
    const dy = (y - pad.y) / (pad.r * PAD_FLAT * slack);
    if (dx * dx + dy * dy < 1) return i;
  }
  return -1;
}

export function clampToBounds(pt, b = BOUNDS) {
  pt.x = clamp(pt.x, b.minX, b.maxX);
  pt.y = clamp(pt.y, b.minY, b.maxY);
  return pt;
}

// Thick mud, which slows down anyone hopping through it. Hard as stone in winter.
export function inMud(world, x, y) {
  if (!world.mud.length || world.frozen) return false;
  for (const m of world.mud) {
    const dx = (x - m.x) / m.rx, dy = (y - m.y) / m.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

export function makeWorld(rng) {
  const ponds = [
    {
      id: 0, cx: 500, cy: 880, rx: 300, ry: 212,
      wob: [[0.1, 2, 0.6], [0.07, 3, 2.1], [0.035, 5, 4.0]],
    },
    {
      id: 1, cx: 270, cy: 1440, rx: 118, ry: 78,
      wob: [[0.09, 2, 1.9], [0.06, 3, 0.4]],
    },
  ];
  // rev goes up whenever the land changes, so anything worked out from it knows to start again.
  const world = { ponds, pads: [], props: [], patches: [], mud: [], frozen: false, open: ['home'], bounds: { ...BOUNDS }, rev: 1 };

  // Lily pads on the big pond.
  const main = ponds[0];
  let tries = 0;
  while (world.pads.length < 7 && tries++ < 400) {
    const th = rng.range(0, Math.PI * 2);
    const e = pondEdge(main, th, rng.range(0.18, 0.74));
    const r = rng.range(25, 32);
    if (world.pads.some((o) => Math.hypot(o.x - e.x, o.y - e.y) < o.r + r + 22)) continue;
    world.pads.push({
      x: e.x, y: e.y, r, rot: rng.range(0, Math.PI * 2), phase: rng.range(0, 6),
      flower: world.pads.length % 3 === 1, occupant: null, bob: 0, bobV: 0, pond: 0,
    });
  }

  const onLand = (x, y, gap) => ponds.every((p) => pondDepth(p, x, y) < -gap);

  // Soft lighter and darker patches in the grass.
  for (let i = 0; i < 46; i++) {
    world.patches.push({
      x: rng.range(40, W - 40), y: rng.range(40, H - 40),
      rx: rng.range(50, 130), ry: rng.range(26, 60), light: rng.chance(0.55),
    });
  }

  const scatter = (count, make, gap = 0.1) => {
    let n = 0, guard = 0;
    while (n < count && guard++ < count * 30) {
      const x = rng.range(50, W - 50), y = rng.range(70, H - 50);
      if (!onLand(x, y, gap)) continue;
      world.props.push({ x, y, seed: rng(), ...make() });
      n++;
    }
  };
  scatter(190, () => ({ type: 'tuft', s: rng.range(0.8, 1.3) }));
  scatter(86, () => ({ type: 'flower', s: rng.range(0.85, 1.25), color: rng.int(0, 3) }));
  scatter(10, () => ({ type: 'mushroom', s: rng.range(0.85, 1.2), color: rng.int(0, 1) }), 0.14);
  scatter(16, () => ({ type: 'pebble', s: rng.range(0.7, 1.3) }));

  // Cattails around the ponds.
  for (const p of ponds) {
    const n = p.id === 0 ? 15 : 6;
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + rng.range(-0.15, 0.15);
      const e = pondEdge(p, th, rng.range(1.0, 1.07));
      world.props.push({ type: 'reed', x: e.x, y: e.y, seed: rng(), s: rng.range(0.85, 1.25), n: rng.int(2, 3) });
    }
  }

  // The ring of bushes and trees that fences the meadow.
  const ring = (x, y) => {
    const tree = rng.chance(0.3);
    world.props.push({
      type: tree ? 'tree' : 'bush', x, y, seed: rng(),
      s: tree ? rng.range(0.9, 1.25) : rng.range(0.85, 1.25),
    });
  };
  for (let x = 10; x < W; x += 58) {
    ring(x + rng.range(-12, 12), 52 + rng.range(-16, 14));
    ring(x + rng.range(-12, 12), H - 22 + rng.range(-12, 16));
  }
  for (let y = 90; y < H - 40; y += 62) {
    ring(26 + rng.range(-14, 14), y + rng.range(-12, 12));
    ring(W - 26 + rng.range(-14, 14), y + rng.range(-12, 12));
  }

  world.props.sort((a, b) => a.y - b.y);
  return world;
}

// ---- the areas beyond home ----

const PONDS = {
  marsh: [
    { id: 2, cx: -560, cy: 640, rx: 235, ry: 168, wob: [[0.12, 2, 1.1], [0.08, 3, 0.3], [0.04, 5, 2.2]] },
    { id: 3, cx: -360, cy: 1350, rx: 165, ry: 112, wob: [[0.1, 2, 2.6], [0.07, 3, 1.4]] },
  ],
};

// Joins an area on to the land that is already open: its ponds, mud, plants and stones.
// Everything in it comes from the town's seed, so it is the same each time the town is loaded.
export function openArea(world, id, seed) {
  const A = AREAS[id];
  if (!A || world.open.includes(id)) return false;
  const rng = makeRng((seed ^ Math.imul(A.col + 9, 0x51ab3f7)) >>> 0 || 1);
  const x0 = A.col * W, x1 = x0 + W;
  world.open.push(id);
  world.open.sort((a, b) => AREAS[a].col - AREAS[b].col);
  const cols = world.open.map((o) => AREAS[o].col), lo = Math.min(...cols), hi = Math.max(...cols);
  world.bounds.minX = lo * W + BOUNDS.minX;
  world.bounds.maxX = (hi + 1) * W - BOUNDS.minX;
  world.rev++;

  const ponds = (PONDS[id] || []).map((p) => ({ ...p }));
  world.ponds.push(...ponds);
  for (const [i, p] of ponds.entries()) {
    const want = i === 0 ? 6 : 3;
    let tries = 0, n = 0;
    while (n < want && tries++ < 400) {
      const e = pondEdge(p, rng.range(0, Math.PI * 2), rng.range(0.15, 0.7)), r = rng.range(24, 33);
      if (world.pads.some((o) => Math.hypot(o.x - e.x, o.y - e.y) < o.r + r + 20)) continue;
      world.pads.push({
        x: e.x, y: e.y, r, rot: rng.range(0, Math.PI * 2), phase: rng.range(0, 6), flower: n % 2 === 0,
        occupant: null, bob: 0, bobV: 0, pond: p.id,
      });
      n++;
    }
  }
  const onLand = (x, y, gap) => world.ponds.every((p) => pondDepth(p, x, y) < -gap);

  if (id === 'marsh') {
    let tries = 0;
    while (world.mud.length < 11 && tries++ < 500) {
      const m = { x: rng.range(x0 + 130, x1 - 110), y: rng.range(170, H - 170), rx: rng.range(62, 118), ry: rng.range(44, 82) };
      if (ponds.some((p) => pondDepth(p, m.x, m.y) > -0.35)) continue;
      if (world.mud.some((o) => Math.hypot((o.x - m.x) / (o.rx + m.rx), (o.y - m.y) / (o.ry + m.ry)) < 0.95)) continue;
      world.mud.push(m);
    }
  }
  for (let i = 0; i < 46; i++) {
    world.patches.push({ x: rng.range(x0 + 30, x1 - 30), y: rng.range(40, H - 40), rx: rng.range(50, 130), ry: rng.range(26, 60), light: rng.chance(id === 'hill' ? 0.65 : 0.4) });
  }

  const props = [];
  const scatter = (count, make, gap = 0.1, dry = false) => {
    let n = 0, guard = 0;
    while (n < count && guard++ < count * 30) {
      const x = rng.range(x0 + 50, x1 - 50), y = rng.range(70, H - 50);
      if (!onLand(x, y, gap) || (dry && inMud(world, x, y))) continue;
      props.push({ x, y, seed: rng(), area: id, ...make() });
      n++;
    }
  };
  if (id === 'marsh') {
    scatter(210, () => ({ type: 'tuft', s: rng.range(0.95, 1.6) }));
    scatter(34, () => ({ type: 'flower', s: rng.range(0.85, 1.2), color: rng.pick([0, 3, 3]) }), 0.1, true);
    scatter(16, () => ({ type: 'mushroom', s: rng.range(0.9, 1.35), color: rng.int(0, 1) }), 0.14, true);
    scatter(46, () => ({ type: 'reed', s: rng.range(1.0, 1.5), n: 3 }), 0.06);
    // Bulrushes standing in the mud.
    for (const m of world.mud) {
      for (let i = 0; i < 5; i++) {
        const a = rng.range(0, Math.PI * 2);
        props.push({ type: 'reed', x: m.x + Math.cos(a) * m.rx * 0.95, y: m.y + Math.sin(a) * m.ry * 0.95, seed: rng(), area: id, s: rng.range(0.9, 1.4), n: 3 });
      }
    }
  } else {
    scatter(120, () => ({ type: 'tuft', s: rng.range(0.6, 1.05) }));
    scatter(52, () => ({ type: 'flower', s: rng.range(0.75, 1.05), color: rng.pick([0, 2, 2, 1]) }));
    scatter(120, () => ({ type: 'pebble', s: rng.range(0.8, 2) }));
    scatter(20, () => ({ type: 'rock', s: rng.range(0.6, 1.15) }));
  }
  for (const p of ponds) {
    const n = p.id === 2 ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const e = pondEdge(p, (i / n) * Math.PI * 2 + rng.range(-0.12, 0.12), rng.range(1.0, 1.08));
      props.push({ type: 'reed', x: e.x, y: e.y, seed: rng(), area: id, s: rng.range(1.0, 1.55), n: 3 });
    }
  }

  // The fence of bushes and trees goes round the outside of all the open land, so the one
  // between this area and its neighbour comes down.
  const ring = (x, y) => {
    const tall = rng.chance(0.34);
    props.push({
      type: tall ? (id === 'hill' ? 'pine' : 'tree') : id === 'hill' && rng.chance(0.45) ? 'rock' : 'bush', x, y, seed: rng(), area: id, ring: true,
      s: tall ? rng.range(0.9, 1.25) : rng.range(0.9, 1.35),
    });
  };
  for (let x = x0 + 10; x < x1; x += 58) {
    ring(x + rng.range(-12, 12), 52 + rng.range(-16, 14));
    ring(x + rng.range(-12, 12), H - 22 + rng.range(-12, 16));
  }
  for (let y = 90; y < H - 40; y += 62) {
    ring(x0 + 26 + rng.range(-14, 14), y + rng.range(-12, 12));
    ring(x1 - 26 + rng.range(-14, 14), y + rng.range(-12, 12));
  }
  const fence = (p) => p.type === 'tree' || p.type === 'bush' || p.type === 'pine' || p.ring;
  world.props = world.props.concat(props).filter((p) => !fence(p) || p.y < BOUNDS.minY - 14 || p.y > BOUNDS.maxY
    || p.x < world.bounds.minX || p.x > world.bounds.maxX).sort((a, b) => a.y - b.y);
  return true;
}
