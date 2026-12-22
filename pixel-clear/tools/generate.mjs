// Offline level generator. Run: node pixel-clear/tools/generate.mjs
// Plays each picture backwards to get a winning order, deals the boxes into
// columns, adds links, then proves the result with the real rules code.
// Writes js/levels.js (shipped) and tools/solutions.json (for the tests).

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createState, tap, legalTaps, pickPixel, removePixel } from '../js/rules.js';
import * as pic from './pictures.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const PALETTE = {
  R: '#f0585d', O: '#f59a3c', Y: '#f1d54a', G: '#4cc468',
  C: '#45cbd6', B: '#5b93ff', P: '#b07cf5', K: '#ff8fc0',
};

export function rngFrom(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

// One level per entry. box = [smallest, largest] target capacity.
// target = wanted win rate for random play (the difficulty score).
const SPECS = [
  { picture: () => pic.bands(6, 6, 'RGB'), cols: 2, slots: 5, box: [6, 12], links: 0, target: 0.97 },
  { picture: () => pic.rings(6, 'BYR'), cols: 3, slots: 5, box: [4, 10], links: 0, target: 0.92 },
  { picture: () => pic.diamond(9, 'GRB'), cols: 3, slots: 4, box: [3, 8], links: 0, target: 0.8 },
  { picture: (r) => pic.blocks(8, 8, 2, 'RGBY', r), cols: 3, slots: 3, box: [3, 8], links: 0, target: 0.6 },
  { picture: () => pic.rings(10, 'PYGB'), cols: 4, slots: 3, box: [4, 10], links: 0, target: 0.45 },
  { picture: () => pic.disc(11, 'RBYG'), cols: 4, slots: 4, box: [4, 10], links: 1, target: 0.75 },
  { picture: () => pic.bands(10, 12, 'CROB', 3), entry: 'bottom', cols: 4, slots: 4, box: [4, 10], links: 1, target: 0.5 },
  { picture: (r) => pic.blocks(12, 12, 3, 'RGBYP', r), cols: 4, slots: 3, box: [4, 10], links: 2, target: 0.35 },
  { picture: () => pic.quads(12, 'RGBYP'), cols: 5, slots: 4, box: [5, 12], links: 2, target: 0.65 },
  { picture: () => pic.diamond(15, 'OBGPR', 2), cols: 5, slots: 3, box: [4, 10], links: 2, target: 0.2 },
  { picture: (r) => pic.blocks(16, 14, 2, 'RGBYPC', r), entry: 'bottom', cols: 5, slots: 4, box: [5, 12], links: 3, target: 0.3 },
  { picture: () => pic.disc(19, 'RYBGPC', 2), cols: 5, slots: 3, box: [6, 14], links: 3, target: 0.1 },
];

const MAX_DEPTH = 9;

function paletteFor(picture) {
  const out = {};
  for (const k of Object.keys(PALETTE)) if (picture.some((row) => row.includes(k))) out[k] = PALETTE[k];
  return out;
}

// Treats a linked pair as one tap. True when the order clears the picture.
export function replay(level, order) {
  const s = createState(level);
  for (const id of order) {
    const b = s.boxes[id];
    if (b.where !== 'col') continue;
    if (!tap(s, b.col).ok) return false;
  }
  return s.status === 'won';
}

export function winRate(level, games, rng) {
  const template = JSON.stringify(createState(level));
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const s = JSON.parse(template);
    while (s.status === 'play') {
      const moves = legalTaps(s);
      tap(s, moves[Math.floor(rng() * moves.length)]);
    }
    if (s.status === 'won') wins++;
  }
  return wins / games;
}

function candidate(spec, id, picture, rng) {
  const palette = paletteFor(picture);
  const entry = spec.entry || 'all';
  const base = { id, entry, slots: spec.slots, palette, picture, columns: [], links: [] };

  // 1. Simulate a full clear to get a winning order of boxes.
  const s = createState(base, { checkCapacity: false });
  const order = [];
  const counter = {};
  while (s.pixels > 0) {
    const open = Object.keys(s.reach).filter((c) => s.reach[c] > 0);
    let pick = rng() * open.reduce((sum, c) => sum + s.reach[c], 0), colour = open[0];
    for (const c of open) { pick -= s.reach[c]; if (pick < 0) { colour = c; break; } }
    const want = randInt(rng, spec.box[0], spec.box[1]);
    let n = 0;
    while (n < want) {
      const p = pickPixel(s, colour);
      if (p < 0) break;
      removePixel(s, p); n++;
    }
    counter[colour] = (counter[colour] || 0) + 1;
    order.push({ id: colour.toLowerCase() + counter[colour], c: colour, n });
  }

  // 2. Deal into columns, keeping solution order inside each column.
  const cap = Math.ceil(order.length / spec.cols) + 1;
  if (cap > MAX_DEPTH) return null;
  const columns = Array.from({ length: spec.cols }, () => []);
  const colOf = {};
  for (const b of order) {
    const room = columns.map((c, i) => i).filter((i) => columns[i].length < cap);
    const ci = room[Math.floor(rng() * room.length)];
    columns[ci].push(b); colOf[b.id] = ci;
  }
  const level = { ...base, columns };
  const ids = order.map((b) => b.id);
  if (!replay(level, ids)) return null;

  // 3. Link neighbours in the solution order, keeping each link only if the
  //    real rules still win.
  const spots = [];
  for (let i = 0; i + 1 < order.length; i++) if (colOf[ids[i]] !== colOf[ids[i + 1]]) spots.push(i);
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const used = new Set();
  for (const i of spots) {
    if (level.links.length >= spec.links) break;
    if (used.has(i) || used.has(i + 1)) continue;
    const trial = { ...level, links: [...level.links, [ids[i], ids[i + 1]]] };
    if (replay(trial, ids)) { level.links = trial.links; used.add(i); used.add(i + 1); }
  }
  if (level.links.length < spec.links) return null;

  // 4. Slot check: the smallest slot count that wins with the solution order.
  let minSlots = 1;
  while (!replay({ ...level, slots: minSlots }, ids)) minSlots++;
  if (minSlots > spec.slots) return null;
  return { level, order: ids, minSlots };
}

function generate() {
  const levels = [], solutions = {};
  SPECS.forEach((spec, n) => {
    const id = n + 1;
    const rng = rngFrom(1000 + id * 7919);
    const picture = spec.picture(rng);
    let best = null;
    for (let tries = 0, made = 0; tries < 400 && made < 40; tries++) {
      const c = candidate(spec, id, picture, rng);
      if (!c) continue;
      made++;
      c.rate = winRate(c.level, 200, rng);
      if (!best || Math.abs(c.rate - spec.target) < Math.abs(best.rate - spec.target)) best = c;
    }
    if (!best) throw new Error(`Level ${id}: no valid candidate`);
    const rate = winRate(best.level, 2000, rng);
    const boxes = best.order.length;
    best.level.meta = { winRate: Math.round(rate * 100) / 100, boxes, minSlots: best.minSlots };
    levels.push(best.level);
    solutions[id] = best.order;
    const depth = Math.max(...best.level.columns.map((c) => c.length));
    console.log(`level ${String(id).padStart(2)}  ${picture[0].length}x${picture.length}  ${boxes} boxes  depth ${depth}  ` +
      `slots ${best.level.slots} (min ${best.minSlots})  links ${best.level.links.length}  ` +
      `entry ${best.level.entry}  win rate ${(rate * 100).toFixed(1)}% (target ${spec.target * 100}%)`);
  });

  const body = JSON.stringify(levels);
  let hash = 5381;
  for (let i = 0; i < body.length; i++) hash = ((hash * 33) ^ body.charCodeAt(i)) >>> 0;
  const lines = levels.map((l) => '  ' + JSON.stringify(l)).join(',\n');
  writeFileSync(join(here, '../js/levels.js'),
    `// Generated by tools/generate.mjs. Do not edit by hand.\n` +
    `export const LEVELS_VERSION = "${hash.toString(36)}";\n\nexport const LEVELS = [\n${lines}\n];\n`);
  writeFileSync(join(here, 'solutions.json'), JSON.stringify(solutions, null, 1) + '\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) generate();
