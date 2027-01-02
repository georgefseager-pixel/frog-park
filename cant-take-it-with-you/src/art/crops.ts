/**
 * Food you've grown: the planter it grows in, the packet it came out of, and what you get. Crops are in the order of `vegSeeds` in
 * the catalogue. A planter's state is which crop, how far on it is, how badly it wants watering, whether there's anything to grow in, and how much has been picked. Metres.
 */
import { type BufferGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng, type Rng } from '../rng';
import { dull, Parts, pieces, shiny, type State, strut, tube, type XYZ } from './build';
import { disc, fill, LOUD, SANS, say, SERIF, stroke } from './draw';
import { picture } from './ornaments';
import type { Ctx } from './paint';
import { Foliage, GREENS, leafy, LOBED, OVAL } from './plants';
import { plank, wood } from './surfaces';

const TAU = Math.PI * 2;
const [WIDE, DEEP, TALL] = [0.94, 0.42, 0.36];
const SOIL = TALL - 0.045;

const tomato = () => shiny('#c8361f', 0.22, 0, 0.6);
const unripe = () => shiny('#9ab04a', 0.3, 0, 0.5);
const carrot = () => shiny('#d8702a', 0.6, 0, 0.25);
const courgette = () => shiny('#3a5f2a', 0.35, 0, 0.45);
const radish = () => shiny('#c22a52', 0.3, 0, 0.5);

/** A tomato, with its green hat on. */
function tomatoAt(parts: Parts, skin: Standard, stem: Standard, [x, y, z]: XYZ, r: number, lean = 0): void {
  const shape = new SphereGeometry(r, pieces(22, 9), pieces(16, 7));
  const p = shape.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
    const ribs = 1 + Math.cos(Math.atan2(c, a) * 6) * 0.025 * Math.hypot(a, c) / r;
    const dent = b > 0 ? 1 - 0.2 * Math.exp(-((Math.hypot(a, c) / (r * 0.35)) ** 2)) : 1;
    p.setXYZ(i, a * ribs, b * 0.84 * dent, c * ribs);
  }
  shape.computeVertexNormals();
  parts.add(shape, skin, [x, y, z], [lean, 0, lean * 0.6]);
  const top: XYZ = [x - Math.sin(lean * 0.6) * r * 0.7, y + Math.cos(lean) * r * 0.69, z + Math.sin(lean) * r * 0.7];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + lean; parts.add(strut(top, [top[0] + Math.cos(a) * r * 0.5, top[1] - r * 0.05, top[2] + Math.sin(a) * r * 0.5], r * 0.075, 4, r * 0.02), stem); }
  parts.add(strut(top, [top[0], top[1] + r * 0.3, top[2]], r * 0.06, 5), stem);
}

type Crop = { readonly parts: Parts; readonly leaves: Foliage; readonly rng: Rng; /** 0 to 1. */ readonly grown: number; readonly ripe: boolean; /** Whether each fruit's still there, counting along. */ readonly left: (n: number) => boolean; readonly sag: number; readonly stem: Standard; readonly leaf: Standard; readonly pale: Standard };
/** One plant of each, at a place along the planter. */
const CROPS: readonly { readonly whole?: true; readonly spots: readonly (readonly [x: number, z: number])[]; readonly grow: (crop: Crop, x: number, z: number, i: number) => void }[] = [
  // Tomatoes, up canes.
  {
    spots: [[-0.3, 0.01], [0, -0.01], [0.3, 0.01]],
    grow: ({ parts, leaves, rng, grown, ripe, left, sag, stem, leaf, pale }, x, z, i) => {
      const tall = 0.2 + grown * 0.42;
      parts.add(strut([x + 0.018, SOIL - 0.02, z - 0.012], [x + 0.012, SOIL + 0.72, z - 0.012], 0.0045, 6), dull('#a88a52', 0.8));
      const on = (t: number): XYZ => [x + Math.sin(t * 9 + i) * 0.012, SOIL + tall * t * (1 - sag * 0.12 * t), z + Math.cos(t * 7 + i) * 0.01];
      parts.add(tube(Array.from({ length: 8 }, (_, k) => on(k / 7)), 0.0042, 20, 5), stem);
      const rows = 4 + Math.round(grown * 6);
      for (let k = 1; k <= rows; k++) {
        const at = on(k / rows);
        const yaw = k * 2.4 + i;
        const long = (0.07 + grown * 0.06) * between(rng, 0.8, 1.15) * (1.15 - (k / rows) * 0.4);
        const end: XYZ = [at[0] + Math.cos(yaw) * long, at[1] + long * (0.25 - sag * 0.9), at[2] + Math.sin(yaw) * long * 0.8];
        parts.add(tube([at, [(at[0] + end[0]) / 2, at[1] + long * (0.3 - sag * 0.4), (at[2] + end[2]) / 2], end], 0.0018, 8, 4), stem);
        // Each stalk has five leaves, in pairs and one on the end.
        for (const [t, turn] of [[0.5, 1.1], [0.5, -1.1], [0.82, 0.9], [0.82, -0.9], [1, 0]] as const) leaves.leaf(k % 3 ? leaf : pale, [at[0] + (end[0] - at[0]) * t, at[1] + (end[1] - at[1]) * t + long * 0.06 * (1 - t), at[2] + (end[2] - at[2]) * t], yaw + turn, 0.25 - sag, 0.036 + grown * 0.022, 0.022 + grown * 0.012, LOBED, 1.1 + sag, 0.3);
      }
      if (!ripe) return;
      const [red, green] = [tomato(), unripe()];
      for (let k = 0; k < 7; k++) {
        if (!left(k + i)) continue;
        const at = on(0.28 + k * 0.1);
        const yaw = k * 2.1 + i * 1.3;
        const r = 0.024 - k * 0.0013;
        const spot: XYZ = [at[0] + Math.cos(yaw) * 0.045, at[1] - 0.025, at[2] + Math.sin(yaw) * 0.045 + 0.012];
        parts.add(tube([at, [(at[0] + spot[0]) / 2, at[1] + 0.006, (at[2] + spot[2]) / 2], [spot[0], spot[1] + r * 0.7, spot[2]]], 0.0014, 8, 4), stem);
        tomatoAt(parts, k > 4 ? green : red, stem, spot, r);
      }
    },
  },
  // Carrots: feathers, and a bit of orange showing when they're ready.
  {
    whole: true,
    spots: Array.from({ length: 12 }, (_, i) => [-0.385 + (i % 6) * 0.154 + (i > 5 ? 0.05 : 0), i > 5 ? 0.075 : -0.075] as const),
    grow: ({ parts, leaves, rng, grown, ripe, sag, stem, leaf, pale }, x, z, i) => {
      for (let k = 0; k < 4 + Math.round(grown * 3); k++) {
        const yaw = k * 2.4 + i * 1.7;
        const [tall, out] = [(0.07 + grown * 0.15) * between(rng, 0.75, 1.1), 0.025 + grown * 0.04];
        const on = (t: number): XYZ => [x + Math.cos(yaw) * out * t ** 1.6 * (1 + sag), SOIL + tall * (t - sag * 0.45 * t ** 3), z + Math.sin(yaw) * out * t ** 1.6 * (1 + sag)];
        parts.add(tube([on(0), on(0.5), on(1)], 0.0013, 7, 4), stem);
        for (let n = 2; n <= 6; n++) for (const side of [-1, 1]) leaves.leaf((n + k) % 2 ? leaf : pale, on(n / 6), yaw + side * 1.15, 0.5 - sag, 0.016 + grown * 0.014, 0.0055, [0.5, 1, 0.5, 0.9, 0.3, 0.02], 0.7, 0.2);
      }
      if (ripe) parts.turned([[0.0125, -0.004], [0.0135, 0.006], [0.01, 0.014], [0, 0.016]], carrot(), [x, SOIL, z]);
    },
  },
  // Lettuces, in two rows.
  {
    whole: true,
    spots: [[-0.33, -0.05], [-0.11, 0.05], [0.11, -0.05], [0.33, 0.05]],
    grow: ({ leaves, rng, grown, ripe, sag, leaf, pale }, x, z, i) => lettuceAt(leaves, rng, [x, SOIL, z], 0.35 + grown * 0.65 + (ripe ? 0.1 : 0), sag, leaf, pale, i),
  },
  // Courgettes, going where they like.
  {
    spots: [[-0.29, 0], [0.02, -0.02], [0.31, 0.01]],
    grow: ({ parts, leaves, rng, grown, ripe, left, sag, stem, leaf, pale }, x, z, i) => {
      const count = 5 + Math.round(grown * 4);
      for (let k = 0; k < count; k++) {
        const yaw = k * 2.4 + i * 1.1;
        const [tall, out] = [(0.07 + grown * 0.15) * between(rng, 0.7, 1.1), (0.04 + grown * 0.08) * between(rng, 0.7, 1.1)];
        const top: XYZ = [x + Math.cos(yaw) * out, SOIL + tall * (1 - sag * 0.5), z + Math.sin(yaw) * out * 0.9];
        parts.add(tube([[x, SOIL, z], [x + Math.cos(yaw) * out * 0.35, SOIL + tall * 0.62, z + Math.sin(yaw) * out * 0.32], top], 0.0042, 9, 5), stem);
        const size = (0.07 + grown * 0.07) * between(rng, 0.85, 1.1);
        for (const turn of [0, 1.15, -1.15]) leaves.leaf(k % 3 ? leaf : pale, top, yaw + turn, 0.3 - sag, size * (turn ? 0.78 : 1), size * 0.85, LOBED, 0.9 + sag, 0.22);
      }
      if (!ripe) return;
      const yellow = leafy('#e0a82a');
      for (const [turn, long, n] of [[0.9, 0.135, 0], [2.5, 0.11, 1]] as const) {
        if (!left(i * 2 + n)) continue;
        const yaw = turn + i * 0.5;
        const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
        courgetteAt(parts, [x + c * 0.02, SOIL + 0.022, z + s * 0.02], [x + c * (0.02 + long), SOIL + 0.03, z + s * (0.02 + long) * 0.85]);
        for (let p = 0; p < 5; p++) leaves.leaf(yellow, [x + c * (0.02 + long), SOIL + 0.032, z + s * (0.02 + long) * 0.85], yaw + (p - 2) * 0.6, 0.5, 0.034, 0.022, OVAL, 0.3, 0.3);
      }
    },
  },
  // Radishes, shoulder to shoulder.
  {
    whole: true,
    spots: Array.from({ length: 16 }, (_, i) => [-0.4 + (i % 8) * 0.113 + (i > 7 ? 0.03 : 0), i > 7 ? 0.08 : -0.08] as const),
    grow: ({ parts, leaves, rng, grown, ripe, sag, leaf, pale }, x, z, i) => {
      for (let k = 0; k < 4 + Math.round(grown * 2); k++) leaves.leaf(k % 2 ? leaf : pale, [x, SOIL + 0.004, z], k * 1.9 + i, 1.15 - sag - rng() * 0.3, 0.05 + grown * 0.05, 0.022 + grown * 0.01, [0.14, 0.2, 0.5, 0.95, 1, 0.5], 1.2 + sag * 0.6, 0.3);
      if (ripe) parts.ball([0.0165, 0.015, 0.0165], radish(), [x, SOIL + 0.003, z], undefined, 14);
    },
  },
];

function lettuceAt(leaves: Foliage, rng: Rng, [x, y, z]: XYZ, size: number, sag: number, leaf: Standard, pale: Standard, turn = 0): void {
  // Frilled outer leaves lying open, then tighter and paler to the middle.
  for (const [n, rise, long, wide, tone, curl] of [[8, 0.1, 0.1, 0.085, leaf, 0.95], [7, 0.5, 0.087, 0.075, leaf, 0.7], [6, 0.95, 0.07, 0.06, pale, 0.5], [4, 1.3, 0.052, 0.045, pale, 0.2]] as const)
    for (let k = 0; k < n; k++) leaves.leaf(tone, [x, y + 0.006, z], (k / n) * TAU + rise * 3 + turn, rise * between(rng, 0.85, 1.1) - sag * 0.5, long * size * between(rng, 0.9, 1.1), wide * size, [0.3, 0.62, 0.86, 1.05, 0.9, 1, 0.62, 0.3], -curl + sag, 0.32);
}
function courgetteAt(parts: Parts, from: XYZ, to: XYZ): void {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const shape = new CylinderGeometry(0.0155, 0.0115, long, 8, 3);
  const p = shape.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / long; p.setX(i, p.getX(i) * (1 - 0.3 * t * t)), p.setZ(i, p.getZ(i) * (1 - 0.3 * t * t)); }
  shape.computeVertexNormals();
  const yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  parts.add(shape, courgette(), [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], [Math.PI / 2 - Math.asin((to[1] - from[1]) / long), 0, 0].map((v, i) => (i === 1 ? yaw : v)) as unknown as XYZ);
  parts.ball([0.0104, 0.0104, 0.0104], courgette(), from, undefined, 10).ball([0.0139, 0.0139, 0.0139], courgette(), to, undefined, 10);
}

function planter(look: string, [kind = 0, stage = 0, thirst = 0, soil = 0, picked = 0]: State = []): Group {
  const parts = new Parts();
  const [w, d, h] = [WIDE, DEEP, TALL];
  if (look === 'zinc') {
    const zinc = shiny('#8d9292', 0.48, 0.65, 0.55);
    for (const side of [-1, 1]) {
      parts.box([w - 0.03, h - 0.02, 0.006], zinc, [0, h / 2, side * (d / 2 - 0.016)], [side * 0.03, 0, 0]).box([0.006, h - 0.02, d - 0.03], zinc, [side * (w / 2 - 0.016), h / 2, 0], [0, 0, -side * 0.03]);
      parts.add(strut([-w / 2 + 0.01, h - 0.008, side * (d / 2 - 0.01)], [w / 2 - 0.01, h - 0.008, side * (d / 2 - 0.01)], 0.008, 8), zinc).add(strut([side * (w / 2 - 0.01), h - 0.008, -d / 2 + 0.01], [side * (w / 2 - 0.01), h - 0.008, d / 2 - 0.01], 0.008, 8), zinc);
      for (const y of [0.12, 0.23]) parts.box([w - 0.036, 0.008, 0.005], zinc, [0, y, side * (d / 2 - 0.016 + (y - h / 2) * 0.03 + 0.003)]);
      parts.add(tube([[side * (w / 2 - 0.016), h - 0.07, -0.06], [side * (w / 2 + 0.012), h - 0.075, -0.05], [side * (w / 2 + 0.012), h - 0.075, 0.05], [side * (w / 2 - 0.016), h - 0.07, 0.06]], 0.006, 18, 7), zinc);
    }
    parts.box([w - 0.05, 0.01, d - 0.05], zinc, [0, 0.015, 0]);
  } else if (look === 'terracotta') {
    const clay = dull('#9c5c3e', 0.95);
    for (const side of [-1, 1]) {
      parts.box([w - 0.03, h - 0.07, 0.022], clay, [0, h / 2 - 0.035, side * (d / 2 - 0.028)], [side * 0.05, 0, 0]).box([0.022, h - 0.07, d - 0.03], clay, [side * (w / 2 - 0.028), h / 2 - 0.035, 0], [0, 0, -side * 0.05]);
      parts.add(new RoundedBoxGeometry(w, 0.07, 0.034, pieces(3, 1), 0.01), clay, [0, h - 0.035, side * (d / 2 - 0.017)]).add(new RoundedBoxGeometry(0.034, 0.07, d, pieces(3, 1), 0.01), clay, [side * (w / 2 - 0.017), h - 0.035, 0]);
      // Swags along the front, out of a mould.
      for (let i = 0; i < 4; i++) parts.add(tube(Array.from({ length: 7 }, (_, k): XYZ => [-0.33 + i * 0.22 - 0.09 + k * 0.03, 0.22 - Math.sin((k / 6) * Math.PI) * 0.05, side * (d / 2 - 0.0135)]), 0.0075, 16, 6), clay);
    }
    parts.box([w - 0.07, 0.014, d - 0.07], clay, [0, 0.012, 0]);
  } else {
    const board = wood('pine');
    for (const side of [-1, 1]) {
      for (const y of [0.075, 0.19, 0.3]) plank(parts, [w - 0.03, 0.108, 0.02], board, [0, y, side * (d / 2 - 0.02)]), plank(parts, [0.02, 0.108, d - 0.06], board, [side * (w / 2 - 0.024), y, 0]);
      for (const z of [-1, 1]) plank(parts, [0.045, h - 0.005, 0.045], board, [side * (w / 2 - 0.0225), (h - 0.005) / 2, z * (d / 2 - 0.0225)]);
    }
    plank(parts, [w - 0.05, 0.014, d - 0.05], board, [0, 0.03, 0]);
  }
  const [inW, inD] = [w - 0.062, d - 0.062];
  const grow = kind ? CROPS[kind - 1] : undefined;
  if (!soil && !grow) parts.box([inW, 0.003, inD], dull('#3a2f26', 1), [0, 0.04, 0]);
  else {
    const wet = !!grow && thirst === 0;
    const earth = dull(wet ? '#2b1f17' : '#4a392c', 1);
    const top = new PlaneGeometry(inW, inD, pieces(28, 8), pieces(12, 4));
    const p = top.getAttribute('position');
    const rng = makeRng(17);
    for (let i = 0; i < p.count; i++) { const edge = Math.min(1, (inD / 2 - Math.abs(p.getY(i))) * 30, (inW / 2 - Math.abs(p.getX(i))) * 30); p.setZ(i, (rng() * 0.009 + Math.sin(p.getX(i) * 11) * 0.003) * edge); }
    top.computeVertexNormals();
    parts.add(top, earth, [0, SOIL - 0.004, 0], [-Math.PI / 2, 0, 0]);
    if (grow) {
      const tones = GREENS[Math.min(thirst, 2)]!;
      const leaves = new Foliage(parts);
      const [stem, leaf, pale] = [dull(tones.stem, 0.85), leafy(tones.leaf), leafy(tones.pale)];
      const plants = makeRng(kind * 131);
      const left = (n: number) => n % 3 >= picked;
      grow.spots.forEach(([x, z], i) => {
        // Roots and lettuces come up whole.
        if (grow.whole && stage >= 4 && !left(i)) return;
        if (stage === 2) {
          const top_ = SOIL + 0.034 * (1 - thirst * 0.2);
          parts.add(strut([x, SOIL - 0.004, z], [x + 0.002, top_, z], 0.0016, 5), stem);
          for (const turn of [0, Math.PI]) leaves.leaf(pale, [x + 0.002, top_, z], turn + i, 0.5 - thirst * 0.5, 0.021, 0.014, OVAL, 0.6, 0.3);
        } else if (stage > 2) grow.grow({ parts, leaves, rng: plants, grown: stage === 3 ? 0.35 : 1, ripe: stage >= 4, left, sag: thirst * 0.28, stem, leaf, pale }, x, z, i);
      });
      leaves.done();
      // So you know what it is before it comes up.
      parts.add(strut([w / 2 - 0.1, SOIL - 0.02, d / 2 - 0.085], [w / 2 - 0.1, SOIL + 0.075, d / 2 - 0.09], 0.0035, 5), wood('pale')).add(new PlaneGeometry(0.052, 0.036), new Standard({ roughness: 0.8, map: packetFront(kind - 1, true) }), [w / 2 - 0.1, SOIL + 0.085, d / 2 - 0.0845], [-0.1, 0, 0]).box([0.054, 0.038, 0.002], dull('#d8cfb4', 0.9), [w / 2 - 0.1, SOIL + 0.085, d / 2 - 0.086], [-0.1, 0, 0]);
    }
  }
  for (const side of [-1, 1]) parts.solid([w, h, 0.04], [0, h / 2, side * (d / 2 - 0.02)]).solid([0.04, h, d], [side * (w / 2 - 0.02), h / 2, 0]);
  return parts.solid([w - 0.04, soil || grow ? SOIL : 0.05, d - 0.04], [0, (soil || grow ? SOIL : 0.05) / 2, 0]).build();
}

// Packets ---------------------------------------------------------------------------------

const PACKETS = ['TOMATOES', 'CARROTS', 'LETTUCES', 'COURGETTES', 'RADISHES'] as const;
const VEG: readonly ((ctx: Ctx) => void)[] = [
  (ctx) => {
    for (const [x, y, r] of [[62, 142, 42], [128, 122, 46], [110, 192, 44]] as const) {
      disc(ctx, '#8f2416', x, y + 3, r), disc(ctx, '#d2402a', x, y, r), disc(ctx, '#ee8a6a', x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.13, -0.6);
      for (let i = 0; i < 5; i++) { const a = i * 1.257 - 0.3; fill(ctx, '#4f7a3c', [[x + Math.cos(a) * 5 + 4, y - r * 0.6], [x + Math.cos(a) * r * 0.5, y - r * 0.6 + Math.sin(a) * r * 0.34], [x - Math.sin(a) * 6, y - r * 0.55]]); }
    }
  },
  (ctx) => {
    for (const [x, lean] of [[60, 0.3], [100, 0], [140, -0.3]] as const) {
      ctx.save(), ctx.translate(x, 128), ctx.rotate(lean);
      for (let i = -3; i <= 3; i++) stroke(ctx, i % 2 ? '#5d8a3c' : '#7aa24a', 4, [[0, 0], [i * 4, -24], [i * 9, -48 + Math.abs(i) * 5]]);
      fill(ctx, '#d8702a', [[-15, 2], [-9, -5], [9, -5], [15, 2], [9, 52], [1, 104], [-7, 52]]);
      for (const y of [16, 34, 52]) stroke(ctx, '#b05218', 2.5, [[-9, y], [2, y + 2]]);
      ctx.restore();
    }
  },
  (ctx) => {
    for (const [n, r, tone] of [[11, 66, '#4f8038'], [9, 50, '#6f9c44'], [7, 33, '#93b85a'], [5, 17, '#bcd07e']] as const) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r; disc(ctx, tone, 100 + Math.cos(a) * r * 0.72, 158 + Math.sin(a) * r * 0.66, r * 0.42, r * 0.34, a), stroke(ctx, 'rgba(230,240,200,.4)', 2, [[100 + Math.cos(a) * r * 0.3, 158 + Math.sin(a) * r * 0.3], [100 + Math.cos(a) * r, 158 + Math.sin(a) * r * 0.92]]); }
  },
  (ctx) => {
    for (const [x, y, lean] of [[78, 130, 0.5], [112, 160, 0.42], [92, 200, 0.55]] as const) {
      ctx.save(), ctx.translate(x, y), ctx.rotate(lean);
      disc(ctx, '#2f4f22', 0, 2, 70, 19), disc(ctx, '#47722f', 0, 0, 70, 18);
      for (const k of [-9, -2, 6]) stroke(ctx, 'rgba(170,200,110,.55)', 2, [[-60, k * 0.7], [0, k], [60, k * 0.7]]);
      fill(ctx, '#8aa04a', [[-66, -7], [-84, -5], [-84, 6], [-66, 7]]), ctx.restore();
    }
  },
  (ctx) => {
    for (const [x, y] of [[58, 172], [100, 190], [142, 170]] as const) {
      for (const k of [-1, 0, 1]) disc(ctx, k ? '#5f8f42' : '#7aa850', x + k * 15, y - 62, 11, 32, k * 0.4);
      disc(ctx, '#8f1f3c', x, y + 2, 26, 27), disc(ctx, '#c8305a', x, y, 26, 27), disc(ctx, '#f0c0cc', x - 9, y - 9, 5, 7, 0.6), fill(ctx, '#ece0d8', [[x - 9, y + 22], [x + 9, y + 22], [x + 2, y + 50]]);
    }
  },
];
/** One firm's idea of a packet, or just the name of it on a stick. */
const packetFront = (kind: number, short = false) =>
  picture(`veg-${short ? 'label' : 'seeds'}-${kind}`, short ? 96 : 200, short ? 66 : 280, (ctx) => {
    if (short) {
      ctx.fillStyle = '#e6ddc2', ctx.fillRect(0, 0, 96, 66);
      say(ctx, PACKETS[kind]!.slice(0, 1) + PACKETS[kind]!.slice(1).toLowerCase(), 48, 34, 21, '#3a4a2c', { font: SERIF, slant: true, wide: 86 });
      return;
    }
    ctx.fillStyle = '#efe6c8', ctx.fillRect(0, 0, 200, 280);
    ctx.fillStyle = '#2f5d6a', ctx.fillRect(0, 0, 200, 66), ctx.fillRect(0, 252, 200, 28);
    VEG[kind]!(ctx);
    say(ctx, 'Dibber’s', 100, 18, 18, '#e6b93c', { font: SERIF, slant: true }), say(ctx, PACKETS[kind]!, 100, 44, 34, '#efe6c8', { font: LOUD, wide: 180 });
    say(ctx, 'PUT IN GROUND. WAIT.', 100, 267, 12, '#efe6c8', { font: SANS, wide: 180 });
  });
function vegSeeds(look: string): Group {
  const kind = Math.max(['tomatoes', 'carrots', 'lettuces', 'courgettes', 'radishes'].indexOf(look), 0);
  return new Parts()
    .add(new RoundedBoxGeometry(0.086, 0.006, 0.122, pieces(2, 1), 0.0028), dull('#efe6c8', 0.9), [0, 0.003, 0])
    .add(new PlaneGeometry(0.084, 0.118), new Standard({ map: packetFront(kind), roughness: 0.7 }), [0, 0.0062, 0], [-Math.PI / 2, 0, 0])
    .build();
}

// What you get ----------------------------------------------------------------------------

/** Tapering, and a bit bent. */
function root(long: number, r: number): BufferGeometry {
  const shape = new CylinderGeometry(r, r * 0.16, long, pieces(14, 7), pieces(8, 3));
  const p = shape.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = 0.5 - p.getY(i) / long;
    const k = (1 - t * 0.35) * (1 + Math.sin(t * 40) * 0.02);
    p.setXYZ(i, p.getX(i) * k + Math.sin(t * 2.4) * r * 0.5, p.getY(i), p.getZ(i) * k);
  }
  shape.computeVertexNormals();
  shape.rotateX(-Math.PI / 2);
  return shape;
}

function veg(look: string): Group {
  const parts = new Parts();
  const leaves = new Foliage(parts);
  const rng = makeRng(look.length * 19);
  const tones = GREENS[0];
  const [stem, leaf, pale] = [dull(tones.stem, 0.85), leafy(tones.leaf), leafy(tones.pale)];
  if (look === 'tomatoes') {
    const red = tomato();
    for (const [x, y, z, r, lean] of [[-0.041, 0.034, -0.036, 0.041, 0.2], [0.043, 0.033, -0.04, 0.0395, -0.3], [-0.043, 0.032, 0.046, 0.0385, 0.5], [0.041, 0.0335, 0.044, 0.04, 0.1]] as const) tomatoAt(parts, red, stem, [x, y, z], r, lean);
  } else if (look === 'carrots') {
    const orange = carrot();
    for (const [x, y, turn] of [[-0.05, 0.016, 0.16], [-0.017, 0.016, 0.05], [0.018, 0.016, -0.06], [0.05, 0.016, -0.17], [-0.032, 0.04, 0.1], [0.002, 0.041, 0], [0.035, 0.04, -0.1]] as const) {
      parts.add(root(0.11, 0.0165), orange, [x - Math.sin(turn) * 0.02, y, 0.03], [0, turn, 0]);
      const neck: XYZ = [x * 0.72 - Math.sin(turn) * 0.035, y, -0.027];
      for (let k = 0; k < 3; k++) leaves.leaf(k % 2 ? leaf : pale, neck, -Math.PI / 2 + between(rng, -0.35, 0.35), 0.3, 0.06, 0.02, [0.12, 0.3, 0.7, 1, 0.75, 0.3], 0.7, 0.4), parts.add(strut(neck, [neck[0] * 1.1 + (k - 1) * 0.008, neck[1] + 0.008, neck[2] - 0.022], 0.0019, 5), stem);
    }
    parts.add(tube([[-0.05, 0.02, -0.03], [-0.03, 0.055, -0.032], [0.03, 0.055, -0.032], [0.05, 0.02, -0.03], [0.02, 0.006, -0.03], [-0.02, 0.006, -0.03]], 0.0016, 30, 5, true), dull('#c9b98a', 1));
  } else if (look === 'lettuces') lettuceAt(leaves, rng, [0, 0, 0], 0.92, 0, leaf, pale), parts.turned([[0, 0], [0.012, 0], [0.014, 0.008], [0, 0.009]], dull('#d8d8b0', 0.8), [0, 0, 0]);
  else if (look === 'courgettes') {
    for (const [x, y, turn] of [[-0.044, 0.017, 0.06], [0.0, 0.017, -0.04], [0.043, 0.017, 0.05], [-0.02, 0.046, 0.02]] as const) {
      courgetteAt(parts, [x + turn * 0.07, y, 0.066], [x - turn * 0.07, y, -0.056]);
      parts.add(strut([x - turn * 0.07, y, -0.06], [x - turn * 0.085, y + 0.002, -0.08], 0.0058, 5, 0.0074), dull('#8aa04a', 0.8));
    }
  } else if (look === 'radishes') {
    const pink = radish();
    for (const [x, y, z] of [[-0.052, 0.019, 0.03], [-0.017, 0.019, 0.044], [0.019, 0.019, 0.042], [0.053, 0.019, 0.028], [-0.033, 0.047, 0.028], [0.0, 0.049, 0.034], [0.034, 0.047, 0.027]] as const) {
      parts.ball([0.0185, 0.018, 0.02], pink, [x, y, z], undefined, 16).add(strut([x, y, z + 0.018], [x * 1.1, y - 0.004, z + 0.042], 0.0028, 5, 0.0006), dull('#e0d2cc', 0.8));
      for (let k = 0; k < 3; k++) leaves.leaf(k % 2 ? leaf : pale, [x * 0.9, y, z - 0.015], -Math.PI / 2 + between(rng, -0.4, 0.4) - x * 2, 0.25, 0.085, 0.032, [0.12, 0.14, 0.45, 0.95, 1, 0.55], 0.6, 0.35);
    }
  } else {
    // Whatever it was, it's mostly juice.
    const gone = [dull('#4a3a24', 0.5), dull('#6a5230', 0.6), dull('#8a8c78', 1)];
    for (let i = 0; i < 9; i++) { const a = i * 2.4; const r = 0.02 + i * 0.006; parts.ball([between(rng, 0.018, 0.034), between(rng, 0.01, 0.02), between(rng, 0.018, 0.03)], gone[i % 3]!, [Math.cos(a) * r * 1.1, 0.012, Math.sin(a) * r * 1.1], [0, a, 0], 12); }
    parts.turned([[0, 0.003], [0.07, 0.002], [0.078, 0.0005], [0, 0]], shiny('#3a2c18', 0.2, 0, 0.5), [0, 0, 0]);
    const brown = leafy('#6a5a30');
    for (let i = 0; i < 6; i++) leaves.leaf(brown, [0, 0.016, 0], i, 0.2, 0.075, 0.03, OVAL, 0.7, 0.3);
  }
  leaves.done();
  return parts.solid([0.15, 0.055, 0.15], [0, 0.0275, 0]).build();
}

export const CROP_MODELS = { planter, vegSeeds, veg };
/** How many kinds of crop there are. */
export const CROPS_THERE_ARE = CROPS.length;
