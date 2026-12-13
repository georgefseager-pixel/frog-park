// The meadow: its size, ponds, lily pads and scenery. No drawing here.
import { clamp } from './rng.js';

export const W = 1000;
export const H = 1800;
// Frogs stay inside this box; the ring outside it is bushes and trees.
export const BOUNDS = { minX: 78, maxX: W - 78, minY: 104, maxY: H - 84 };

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

export function clampToBounds(pt) {
  pt.x = clamp(pt.x, BOUNDS.minX, BOUNDS.maxX);
  pt.y = clamp(pt.y, BOUNDS.minY, BOUNDS.maxY);
  return pt;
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
  const world = { ponds, pads: [], props: [], patches: [], frozen: false };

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
      flower: world.pads.length % 3 === 1, occupant: null, bob: 0, bobV: 0,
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
