// Offline level generator. Run: node pixel-clear/tools/generate.mjs
// Designs each level by playing its picture with the real rules: boxes are
// invented one at a time and tapped in, some of them too big to finish at
// once, so the winning order genuinely needs several slots. The boxes are then
// dealt into columns and linked, and the result is proven by replay.
// Writes js/levels.js (shipped) and tools/solutions.json (for the tests).

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createState, tap, legalTaps } from '../js/rules.js';
import { art as drawArt } from './pictures.mjs';

const here = dirname(fileURLToPath(import.meta.url));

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
const clone = (o) => JSON.parse(JSON.stringify(o));

// One level per entry, in play order.
//   art      picture name in tools/pictures.mjs
//   slots    slots the player gets; slack = how many of them the designed
//            solution leaves unused (0 = no room for error)
//   stall    how often the designer plays a box that cannot finish at once
//   links    linked pairs; mystery = boxes shown as "?" until they reach the front
//   target   wanted win rate for random play (see randomRate)
const SPECS = [
  { art: 'sailboat', cols: 4, slots: 5, slack: 0, stall: 0.5, links: 0, mystery: 0, target: 0.3 },
  { art: 'mushroom', cols: 4, slots: 5, slack: 0, stall: 0.55, links: 0, mystery: 0, target: 0.25 },
  { art: 'house', cols: 4, slots: 5, slack: 0, stall: 0.6, links: 1, mystery: 0, target: 0.2 },
  { art: 'cherries', cols: 4, slots: 5, slack: 0, stall: 0.6, links: 1, mystery: 0, target: 0.15 },
  { art: 'cactus', cols: 5, slots: 5, slack: 0, stall: 0.65, links: 1, mystery: 2, target: 0.12 },
  { art: 'fish', cols: 5, slots: 5, slack: 0, stall: 0.65, links: 2, mystery: 2, target: 0.1 },
  { art: 'donut', cols: 5, slots: 4, slack: 0, stall: 0.7, links: 2, mystery: 2, target: 0.08 },
  { art: 'lighthouse', cols: 5, slots: 4, slack: 0, stall: 0.7, links: 2, mystery: 3, target: 0.06 },
  { art: 'butterfly', cols: 5, slots: 4, slack: 0, stall: 0.7, links: 2, mystery: 3, target: 0.05 },
  { art: 'owl', cols: 5, slots: 4, slack: 0, stall: 0.75, links: 3, mystery: 4, target: 0.04 },
  { art: 'rainbow', cols: 5, slots: 4, slack: 0, stall: 0.75, links: 3, mystery: 4, target: 0.03 },
  { art: 'planet', cols: 5, slots: 4, slack: 0, stall: 0.75, links: 3, mystery: 5, target: 0.03 },
];

// Box capacities are multiples of 5 in this range; the last box of a colour takes what is left.
const BOX = [10, 50];

const MAX_DEPTH = 12;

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

function playouts(level, games, rng, choose) {
  const template = JSON.stringify(createState(level));
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const s = JSON.parse(template);
    while (s.status === 'play') tap(s, choose(s, legalTaps(s), rng));
    if (s.status === 'won') wins++;
  }
  return wins / games;
}

// Difficulty score 1: a uniformly random legal box each move.
export const randomRate = (level, games, rng) =>
  playouts(level, games, rng, (s, moves) => moves[Math.floor(rng() * moves.length)]);

// Difficulty score 2: a careful but short-sighted player. It always takes the
// move whose boxes can fill the largest share of themselves right now, and
// never looks ahead. Levels this bot wins easily are easy for a person.
export const carefulRate = (level, games, rng) =>
  playouts(level, games, rng, (s, moves) => {
    let best = [], top = -1;
    for (const col of moves) {
      const b = s.boxes[s.columns[col][0]];
      const group = b.link ? [b, s.boxes[b.link]] : [b];
      const score = group.reduce((sum, g) => sum + Math.min(g.n, s.reach[g.c]) / g.n, 0) / group.length;
      if (score > top + 1e-9) { top = score; best = [col]; } else if (score > top - 1e-9) best.push(col);
    }
    return best[Math.floor(rng() * best.length)];
  });

const freeCount = (s) => s.slots.filter((v) => v === null).length;

// 1. Design a winning order by playing the picture with the real rules.
function design(spec, base, rng) {
  let s = createState({ ...base, slots: spec.slots - spec.slack, columns: [[]], links: [] }, { checkCapacity: false });
  s.status = 'play';
  const rem = {};
  for (const c of s.grid) if (c !== null) rem[c] = (rem[c] || 0) + 1;
  const [lo, hi] = BOX, size = (a, b) => 5 * randInt(rng, a / 5, b / 5);
  const order = [], counter = {};
  const weighted = (keys, w) => {
    let pick = rng() * keys.reduce((sum, c) => sum + w[c], 0);
    for (const c of keys) { pick -= w[c]; if (pick < 0) return c; }
    return keys[keys.length - 1];
  };
  while (s.pixels > 0) {
    let done = false;
    for (let attempt = 0; attempt < 40 && !done; attempt++) {
      const ready = Object.keys(rem).filter((c) => rem[c] > 0 && s.reach[c] > 0);
      const any = Object.keys(rem).filter((c) => rem[c] > 0);
      const bold = freeCount(s) >= 2 && rng() < spec.stall;
      if (!bold && !ready.length) break;
      // A bold box is one that cannot finish yet: a buried colour if there is
      // one, and on the large side.
      const buried = any.filter((c) => s.reach[c] === 0);
      const colour = bold ? weighted(buried.length ? buried : any, rem) : weighted(ready, s.reach);
      let n = Math.min(rem[colour], bold ? size(30, hi) : size(lo, hi));
      if (rem[colour] - n < lo) n = rem[colour];
      for (let pass = 0; pass < 2 && !done; pass++) {
        const t = clone(s);
        const id = colour.toLowerCase() + ((counter[colour] || 0) + 1);
        t.boxes[id] = { id, c: colour, n, r: n, link: null, col: 0, where: 'col', slot: -1 };
        t.columns[0] = [id];
        tap(t, 0);
        const took = n - t.boxes[id].r;
        if (t.pixels > 0) {
          t.status = 'play';
          const next = { ...rem, [colour]: rem[colour] - n };
          const alive = freeCount(t) >= 1 && Object.keys(next).some((c) => next[c] > 0 && t.reach[c] > 0);
          if (!alive) {
            // Too greedy for the room left: shrink to what it could take, once.
            if (pass === 0 && took >= 1 && took < n) { n = took; continue; }
            break;
          }
        }
        s = t; rem[colour] -= n; counter[colour] = (counter[colour] || 0) + 1;
        order.push({ id, c: colour, n });
        done = true;
      }
    }
    if (!done) return null;
  }
  return order;
}

function candidate(spec, id, art, rng) {
  const base = { id, name: art.name, entry: spec.entry || 'bottom', slots: spec.slots, palette: art.palette, picture: art.picture };
  const order = design(spec, base, rng);
  if (!order) return null;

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
  const level = { ...base, columns, links: [] };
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
  // Prefer partners that end up side by side, so the link reads at a glance.
  const depthOf = {};
  columns.forEach((col) => col.forEach((b, d) => { depthOf[b.id] = d; }));
  const apart = (i) => Math.abs(colOf[ids[i]] - colOf[ids[i + 1]]) * 2 + Math.abs(depthOf[ids[i]] - depthOf[ids[i + 1]]);
  spots.sort((x, y) => apart(x) - apart(y));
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

  // 5. Mystery boxes: hidden until they reach the front. Display only.
  const deep = order.filter((b) => depthOf[b.id] >= 1);
  for (let k = 0; k < spec.mystery && deep.length; k++) deep.splice(Math.floor(rng() * deep.length), 1)[0].q = 1;
  return { level, order: ids, minSlots };
}

function generate() {
  const levels = [], solutions = {};
  SPECS.forEach((spec, n) => {
    const id = n + 1;
    const rng = rngFrom(1000 + id * 7919);
    const art = drawArt(spec.art);
    let best = null;
    for (let tries = 0, made = 0; tries < 900 && made < 60; tries++) {
      const c = candidate(spec, id, art, rng);
      if (!c) continue;
      if (c.minSlots < spec.slots) continue; // the solution must need every slot
      made++;
      c.rate = randomRate(c.level, 120, rng);
      if (!best || Math.abs(c.rate - spec.target) < Math.abs(best.rate - spec.target)) best = c;
    }
    if (!best) throw new Error(`Level ${id}: no valid candidate`);
    const careful = carefulRate(best.level, 1000, rng), random = randomRate(best.level, 2000, rng);
    const boxes = best.order.length;
    best.level.meta = { careful: Math.round(careful * 100) / 100, random: Math.round(random * 1000) / 1000, boxes, minSlots: best.minSlots };
    levels.push(best.level);
    solutions[id] = best.order;
    const depth = Math.max(...best.level.columns.map((c) => c.length));
    console.log(`level ${String(id).padStart(2)} ${spec.art.padEnd(10)} ${art.picture[0].length}x${art.picture.length}  ${boxes} boxes  depth ${depth}  ` +
      `slots ${best.level.slots} (min ${best.minSlots})  links ${best.level.links.length}  ` +
      `random ${(random * 100).toFixed(1)}% (target ${Math.round(spec.target * 100)}%)  careful ${(careful * 100).toFixed(1)}%`);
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
