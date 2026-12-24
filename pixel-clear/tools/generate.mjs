// Offline level generator.
//   node pixel-clear/tools/generate.mjs              every chapter that has art (one process per core)
//   node pixel-clear/tools/generate.mjs cino pep     just those chapters
//   ... --quick                                      fewer candidates per level: fast, for trying things out
//   ... --levels=1-5                                 only those levels of each chapter (the rest are kept)
//
// Each level is designed by playing its picture with the real rules: boxes are
// invented one at a time and tapped in, some of them too big to finish at
// once, so the winning order genuinely needs several slots. The boxes are then
// dealt into columns, linked and given their gates, and the result is proven
// by replay. Writes js/levels/<chapter>.js and js/levels/index.js (shipped)
// and tools/solutions/<chapter>.json (for the tests).

import { writeFileSync, readFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawn } from 'node:child_process';
import { cpus, tmpdir } from 'node:os';
import { createState, tap, legalTaps, freeSlots, canEat, ANY } from '../js/rules.js';
import { chapterArt } from './art/index.mjs';
import { CHAPTERS, LEVELS_PER_CHAPTER } from '../js/chapters.js';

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
const round5 = (v) => 5 * Math.round(v / 5);
const shuffle = (list, rng) => {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
};

const MAX_DEPTH = 14;

// ---------- how hard each level should be ----------

// d runs from 0 (the first level of the first chapter) to 1 (the last level of
// the last chapter): 80% from how far down the menu the chapter is, 20% from
// how far into its chapter the level is. So each chapter climbs, and the next
// one starts a little below where the last one ended: a breather, then on up.
// Everything else follows from d and from the chapter's own list of extras
// (js/chapters.js), which come in one at a time.
//   slots    slots the player gets; the designed solution needs every one
//   stall    how often the designer plays a box that cannot finish at once
//   target   wanted win rate for the best of three simple ways to play (see
//            simpleRates): how forgiving the level is. This is what grades
//            the first half. The owner found levels far too easy at 80% and
//            good fun, won mostly first time, at 46%.
//   plan     wanted win rate for the planner (see plannerRate). A person who
//            thinks ahead plays like the planner, and the planner wins every
//            level that is merely unforgiving. So past d = 0.6 a level must
//            beat the planner some of the time, which takes twists in
//            combination: that is what grades the second half.
//   hi       the largest box; bigger pictures get bigger boxes
const HOW_MANY = {
  links: (u, d) => 1 + Math.round(u * (1 + 2 * d)),
  mystery: (u, d) => 1 + Math.round(u * (2 + 3 * d)),
  timer: (u, d) => 1 + Math.round(u * (1 + 2 * d)),
  lock: (u, d) => 1 + Math.round(u * (0.5 + 1.5 * d)),
  nap: (u, d) => 1 + Math.round(u * (1 + 2 * d)),
  closed: (u) => (u > 0.5 ? 2 : 1),
  wall: (u, d) => (u > 0.6 && d > 0.6 ? 2 : 1),
  rainbow: (u) => (u > 0.5 ? 2 : 1),
};
const CAP = { links: 4, mystery: 6, timer: 4, lock: 3, nap: 3, closed: 2, wall: 2, rainbow: 2 };
// The three-skull chapter may carry more of everything.
const CAP_MOST = { links: 5, mystery: 8, timer: 5, lock: 4, nap: 4, closed: 2, wall: 2, rainbow: 2 };

// The first seventeen chapters are the rungs of the ladder, Friggle at 0 and
// Fraggle at 16, by their place on the menu. A chapter added since says where
// it stands itself (`rung` in chapters.js), so that adding one never changes
// the levels of the others: Gecko on 17, the skull chapter on 18, Frog Bros
// on 2.5 (between Tiggle and Froggle) and Frighead on 5.5 (Princess and Pip).
// The two-skull chapters stand on 21, three rungs above the skull chapters,
// and the three-skull chapter on 25: it also asks far less of the planner
// (see `plan` below), brings its twists in two to a level, and may use every
// kind of them in one level.
// The group chapters close their grade: Girlbosses and The OGs on 9.5 (Pep and
// Chriggle), Frog Hat, Friggle Fraggle (Retro), Coffeeshop and Little Ones on 13.5
// (Fig and Glitter), Myth & Magic
// and Learn to Chill on 17 with Gecko.
const TOP_RUNG = 16;
const LADDER = CHAPTERS.filter((ch) => ch.rung == null); // the first seventeen, in menu order
export function specFor(chapter, ci, k, size) {
  const rung = chapter.rung ?? Math.min(LADDER.indexOf(chapter), TOP_RUNG);
  const t = k / (LEVELS_PER_CHAPTER - 1), d = (rung / TOP_RUNG) * 0.8 + t * 0.2;
  const spec = {
    d, slots: d < 0.15 ? 5 : d < 0.85 ? 4 : 3, cols: size <= 26 && d < 0.2 ? 4 : 5, stall: d < 0.6 ? 0.62 + 0.05 * d : 0.5 + 0.25 * d,
    // The player is at home in this kind of game, so even the first chapter
    // has to be thought about: no simple way of playing wins it reliably.
    target: d < 0.6 ? 0.6 - 0.8 * d : Math.max(0, 0.75 - 1.05 * d), plan: d <= 0.6 ? 1 : Math.max(chapter.stars >= 8 ? 0.04 : 0.15, 1 - 1.6 * (d - 0.6)),
    hi: round5(50 + ((size - 24) / 16) * 40),
    links: 0, mystery: 0, timer: 0, lock: 0, nap: 0, closed: 0, wall: 0, rainbow: 0,
  };
  // The gentler chapters bring their extras in slowly: level 4, 7, 10... The
  // four and five star chapters cannot wait that long, and mix more at once.
  const [first, step, most] = chapter.stars >= 8 ? [1, 0.5, 6] : chapter.stars === 7 ? [1, 1, 5] : chapter.stars === 6 ? [1, 1, 4] : chapter.stars === 5 ? [1, 2, 4] : chapter.stars === 4 ? [2, 2, 3] : [3, 3, 3];
  const live = [];
  chapter.extras.forEach((x, p) => {
    const intro = first + step * p;
    if (k < intro) return;
    const u = (k - intro) / (LEVELS_PER_CHAPTER - 1 - intro);
    live.push({ x, n: Math.min((chapter.stars >= 8 ? CAP_MOST : CAP)[x], HOW_MANY[x](u, d)), fresh: k - intro < 2 });
  });
  // Links and mystery frogs go with anything. Of the rest a level has three
  // kinds at most (four in the hardest chapters), so that it stays readable:
  // always the newest, and the others take turns.
  const plain = live.filter((e) => e.x === 'links' || e.x === 'mystery');
  const rest = live.filter((e) => e.x !== 'links' && e.x !== 'mystery');
  let keep = rest;
  if (rest.length > most) {
    const fresh = rest.filter((e) => e.fresh), old = rest.filter((e) => !e.fresh);
    keep = fresh.slice(0, most);
    for (let j = 0; keep.length < most && j < old.length; j++) keep.push(old[(k + j) % old.length]);
  }
  for (const e of [...plain, ...keep]) spec[e.x] = e.n;
  if (spec.slots === 3) spec.closed = Math.min(1, spec.closed); // three pads with two of them shut is no game
  return spec;
}

// ---------- playing ----------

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

// The same, keeping a record: which tap sent each box, what had been eaten
// before each tap, and which pixels each tap ate.
function trace(level, order) {
  const s = createState(level), steps = [], tapOf = {};
  for (const id of order) {
    const b = s.boxes[id];
    if (b.where !== 'col') continue;
    const before = { ...s.ate }, result = tap(s, b.col);
    if (!result.ok) return null;
    for (const e of result.events) if (e.t === 'enter') tapOf[e.id] = steps.length;
    steps.push({ before, takes: result.events.filter((e) => e.t === 'take').map((e) => e.i) });
  }
  return s.status === 'won' ? { steps, tapOf } : null;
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

const anyMove = (s, moves, rng) => moves[Math.floor(rng() * moves.length)];

// A careful but short-sighted player: always the move whose boxes can fill the
// largest share of themselves right now, never looking ahead.
function greedyMove(s, moves, rng) {
  let best = [], top = -1;
  for (const col of moves) {
    const b = s.boxes[s.columns[col][0]];
    const group = b.link ? [b, s.boxes[b.link]] : [b];
    const score = group.reduce((sum, g) => sum + Math.min(g.n, canEat(s, g.c)) / g.n, 0) / group.length;
    if (score > top + 1e-9) { top = score; best = [col]; } else if (score > top - 1e-9) best.push(col);
  }
  return best[Math.floor(rng() * best.length)];
}

export const randomRate = (level, games, rng) => playouts(level, games, rng, anyMove);
export const carefulRate = (level, games, rng) => playouts(level, games, rng, greedyMove);
// A casual player: careful seven moves in ten and careless the rest.
export const casualRate = (level, games, rng) =>
  playouts(level, games, rng, (s, moves) => (rng() < 0.3 ? anyMove : greedyMove)(s, moves, rng));
// How forgiving a level is: the win rate of the best of the three simple ways
// to play. Any one alone can be fooled: a level that trips the greedy player
// every time may still be won half the time by tapping at random, and one the
// casual player rarely wins may fall every time to plain greed. A person does
// at least as well as the best of them. `into` carries a running tally, so
// more games can be added to an earlier score.
export function simpleRates(level, games, rng, into) {
  const t = into || { n: 0, casual: 0, greedy: 0, random: 0, ease: 0 };
  const more = { casual: casualRate(level, games, rng), greedy: carefulRate(level, games, rng), random: randomRate(level, games, rng) };
  for (const k of ['casual', 'greedy', 'random']) t[k] = (t[k] * t.n + more[k] * games) / (t.n + games);
  t.n += games;
  t.ease = Math.max(t.casual, t.greedy, t.random);
  return t;
}

// A player who thinks ahead. Before each move it plays every choice out k
// times, greedily from there on, and takes the one that does best (a win, or
// failing that, the most eaten). It sees the hidden frogs, which a person does
// not, but a person reasons better: levels this player always wins, a careful
// person mostly wins first time.
function plannerGame(level, k, rng) {
  const s = createState(level), total = s.pixels;
  while (s.status === 'play') {
    const moves = legalTaps(s);
    let pick = moves[0];
    if (moves.length > 1) {
      const snap = JSON.stringify(s);
      let top = -1;
      for (const col of moves) {
        let score = 0;
        for (let g = 0; g < k; g++) {
          const t = JSON.parse(snap);
          tap(t, col);
          while (t.status === 'play') tap(t, greedyMove(t, legalTaps(t), rng));
          score += t.status === 'won' ? 1 : 0.3 * (1 - t.pixels / total);
        }
        if (score > top) { top = score; pick = col; }
      }
    }
    tap(s, pick);
  }
  return s.status === 'won';
}
export function plannerRate(level, games, k, rng) {
  let wins = 0;
  for (let g = 0; g < games; g++) if (plannerGame(level, k, rng)) wins++;
  return wins / games;
}

// ---------- extras that shape the design ----------

// Frozen walls: a band right across the picture, or a block. Each melts after a
// share of what can be eaten while it still stands, so it can never seal the
// level shut.
function makeWalls(w, h, count, rng) {
  const rects = [];
  for (let k = 0; k < count; k++) {
    let made = null;
    for (let attempt = 0; attempt < 30 && !made; attempt++) {
      let r;
      if (rng() < 0.5) {
        const thick = randInt(rng, Math.max(2, Math.round(h * 0.12)), Math.round(h * 0.24));
        const y0 = randInt(rng, Math.round(h * 0.08), Math.round(h * 0.6));
        r = [0, y0, w - 1, Math.min(h - 5, y0 + thick - 1)];
      } else {
        const bw = randInt(rng, Math.round(w * 0.35), Math.round(w * 0.62)), bh = randInt(rng, Math.round(h * 0.22), Math.round(h * 0.42));
        const x0 = randInt(rng, 0, w - bw), y0 = randInt(rng, 0, h - bh - 4);
        r = [x0, y0, x0 + bw - 1, y0 + bh - 1];
      }
      if (r[3] < r[1] + 1) continue;
      if (rects.some((o) => r[0] <= o[2] + 1 && o[0] <= r[2] + 1 && r[1] <= o[3] + 1 && o[1] <= r[3] + 1)) continue;
      made = r;
    }
    if (!made) return null;
    rects.push(made);
  }
  // what can be eaten while walls k and later still stand
  const eatable = (from) => {
    const solid = new Uint8Array(w * h), seen = new Uint8Array(w * h), stack = [];
    for (const r of rects.slice(from)) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) solid[y * w + x] = 1;
    for (let x = 0; x < w; x++) { const i = (h - 1) * w + x; if (!solid[i]) { seen[i] = 1; stack.push(i); } }
    let n = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      n++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, j = ny * w + nx;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || solid[j] || seen[j]) continue;
        seen[j] = 1; stack.push(j);
      }
    }
    return n;
  };
  const walls = [];
  let last = 0;
  for (let k = 0; k < rects.length; k++) {
    const room = eatable(k), n = Math.max(last + 15, round5(room * (0.45 + 0.4 * rng())));
    if (n > room * 0.9 || n < 10) return null;
    walls.push({ rect: rects[k], n });
    last = n;
  }
  return walls;
}

// ---------- designing one level ----------

// What is left of each colour that no box on a slot is already waiting for.
function unclaimed(s) {
  const rem = { ...s.left };
  for (const id of s.slots) {
    if (id === null) continue;
    const b = s.boxes[id];
    if (b.c !== ANY) rem[b.c] = Math.max(0, rem[b.c] - b.r);
  }
  return rem;
}

// 1. Design a winning order by playing the picture with the real rules.
function design(spec, base, rng) {
  let s = createState({ ...base, slots: spec.slots, columns: [[]], links: [] }, { checkCapacity: false });
  s.status = 'play';
  const lo = 10, hi = spec.hi, size = (a, b) => 5 * randInt(rng, a / 5, b / 5);
  const order = [], counter = {}, meals = []; // meals: what each rainbow box ate, and where in the order it came
  let wild = 0;
  const weighted = (keys, w) => {
    let pick = rng() * keys.reduce((sum, c) => sum + w[c], 0);
    for (const c of keys) { pick -= w[c]; if (pick < 0) return c; }
    return keys[keys.length - 1];
  };
  while (s.pixels > 0) {
    if (order.length > 5 * MAX_DEPTH) return null;
    const rem = unclaimed(s);
    const any = Object.keys(rem).filter((c) => rem[c] > 0);
    if (!any.length) return null;
    let done = false;
    for (let attempt = 0; attempt < 40 && !done; attempt++) {
      const ready = any.filter((c) => s.reach[c] > 0);
      let colour, n;
      // A rainbow box comes when things are tight (little to choose from), and now and then besides.
      if (wild < spec.rainbow && order.length >= 3 && s.open >= 10 && rng() < (ready.length <= 1 ? 0.6 : 0.06)) {
        colour = ANY;
        n = Math.min(size(10, 30), s.pixels);
      } else {
        const bold = freeSlots(s) >= 2 && rng() < spec.stall;
        if (!bold && !ready.length) break;
        // A bold box is one that cannot finish yet: a buried colour if there is
        // one, and on the large side.
        const buried = any.filter((c) => s.reach[c] === 0);
        colour = bold ? weighted(buried.length ? buried : any, rem) : weighted(ready, s.reach);
        n = Math.min(rem[colour], bold ? size(Math.min(30, hi), hi) : size(lo, hi));
        if (rem[colour] - n < lo) n = rem[colour];
      }
      for (let pass = 0; pass < 2 && !done; pass++) {
        const t = clone(s);
        const key = colour === ANY ? 'x' : colour.toLowerCase(); // no colour is called X
        const id = key + ((counter[key] || 0) + 1);
        t.boxes[id] = { id, c: colour, n, r: n, link: null, col: 0, where: 'col', slot: -1, g: null };
        t.columns[0] = [id];
        tap(t, 0);
        const took = n - t.boxes[id].r;
        if (colour === ANY && took < n) { if (pass === 0 && took >= 5) { n = took; continue; } break; }
        if (t.pixels > 0) {
          t.status = 'play';
          const next = unclaimed(t);
          const alive = freeSlots(t) >= 1 && Object.keys(next).some((c) => next[c] > 0 && t.reach[c] > 0);
          if (!alive) {
            // Too greedy for the room left: shrink to what it could take, once.
            if (pass === 0 && took >= 1 && took < n) { n = took; continue; }
            break;
          }
        }
        if (colour === ANY) {
          wild++;
          meals.push({ at: order.length, ate: Object.fromEntries(Object.keys(s.left).map((c) => [c, s.left[c] - t.left[c]]).filter((e) => e[1] > 0)) });
        }
        s = t; counter[key] = (counter[key] || 0) + 1;
        order.push({ id, c: colour, n });
        done = true;
      }
    }
    if (!done) return null;
  }
  if (wild < spec.rainbow) return null;
  // A rainbow box is a bonus. The coloured boxes must be able to clear the
  // picture without it, or a player who sends it at another moment than this
  // design does is left with treats that nothing can eat. So whatever it ate
  // here is also given to a coloured box: the last of that colour, which then
  // leaves when its colour runs out, as it did before. If no box of that
  // colour comes after the rainbow, a new one does, straight after it. (In
  // this order it finds its colour gone and hops off; the level is replayed
  // by the real rules afterwards, which throws out any design this spoils.)
  const owed = {};
  for (const meal of meals) for (const c of Object.keys(meal.ate)) owed[c] = { n: (owed[c] ? owed[c].n : 0) + meal.ate[c], after: meal.at };
  const extra = [];
  for (const c of Object.keys(owed)) {
    let last = -1;
    order.forEach((b, i) => { if (b.c === c) last = i; });
    if (last > owed[c].after) { order[last].n += owed[c].n; continue; }
    const key = c.toLowerCase();
    counter[key] = (counter[key] || 0) + 1;
    extra.push({ after: owed[c].after, box: { id: key + counter[key], c, n: owed[c].n } });
  }
  extra.sort((a, b) => b.after - a.after);
  for (const e of extra) order.splice(e.after + 1, 0, e.box);
  return order;
}

export function candidate(spec, id, art, rng) {
  const h = art.picture.length, w = art.picture[0].length;
  const base = { id, name: art.name, entry: 'bottom', slots: spec.slots, palette: art.palette, picture: art.picture };
  if (spec.wall) {
    base.walls = makeWalls(w, h, spec.wall, rng);
    if (!base.walls) return null;
  }
  if (spec.closed) {
    base.closed = [round5(w * h * (0.08 + 0.12 * rng()))];
    if (spec.closed > 1) base.closed.push(round5(w * h * (0.25 + 0.15 * rng())));
  }
  const order = design(spec, base, rng);
  if (!order) return null;

  // 2. Deal into columns, keeping solution order inside each column.
  let cols = spec.cols;
  while (cols < 5 && Math.ceil(order.length / cols) + 1 > MAX_DEPTH) cols++;
  const cap = Math.ceil(order.length / cols) + 1;
  if (cap > MAX_DEPTH) return null;
  const columns = Array.from({ length: cols }, () => []);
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
  shuffle(spots, rng);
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

  // 4. Gates. Each is set so that the designed order still works: the box is
  //    sent in that order only after its gate would have opened.
  if (spec.timer || spec.lock || spec.nap) {
    const tr = trace(level, ids);
    if (!tr) return null;
    const linked = new Set(level.links.flat());
    const pool = shuffle(order.filter((b) => b.c !== ANY && !linked.has(b.id)), rng);
    const start = createState(level);
    let timers = 0, locks = 0, naps = 0;
    const keys = new Set();
    // a key is drawn three cells wide: keep it off the number on a wall, and off other keys
    const wide = level.picture[0].length, xy = (i) => [i % wide, Math.floor(i / wide)];
    const labels = (level.walls || []).map((wl) => [(wl.rect[0] + wl.rect[2]) / 2, (wl.rect[1] + wl.rect[3]) / 2]);
    const roomFor = (i) => {
      const [x, y] = xy(i);
      return labels.every(([cx, cy]) => Math.abs(x - cx) > 4 || Math.abs(y - cy) > 2.5)
        && [...keys].every((k) => Math.abs(xy(k)[0] - x) > 3 || Math.abs(xy(k)[1] - y) > 3);
    };
    for (const b of pool) {
      const at = tr.tapOf[b.id], depth = depthOf[b.id];
      if (timers < spec.timer) {
        // taps made in the designed order while this box waits at the front
        const gap = at - (depth ? tr.tapOf[columns[colOf[b.id]][depth - 1].id] + 1 : 0);
        if (gap >= 2) { b.g = { k: 'timer', n: Math.min(gap, randInt(rng, 2, 5)) }; timers++; continue; }
      }
      if (locks < spec.lock && at >= 3) {
        // the key sits on a pixel that the designed order eats shortly before, and that starts out buried
        let cell = -1;
        for (let back = 1; back <= 3 && cell < 0; back++) {
          const takes = tr.steps[at - back].takes.filter((i) => !keys.has(i) && !start.rmask[i] && roomFor(i));
          if (takes.length) cell = takes[Math.floor(rng() * takes.length)];
        }
        if (cell >= 0) { b.g = { k: 'lock', i: cell }; keys.add(cell); locks++; continue; }
      }
      if (naps < spec.nap && at >= 2) {
        const before = tr.steps[at].before;
        const colours = Object.keys(before).filter((c) => before[c] >= 10 && c !== b.c);
        if (colours.length) {
          const c = colours[Math.floor(rng() * colours.length)];
          b.g = { k: 'nap', c, n: Math.max(5, 5 * Math.floor((before[c] * (0.6 + 0.4 * rng())) / 5)) };
          naps++;
        }
      }
    }
    if ((spec.timer && !timers) || (spec.lock && !locks) || (spec.nap && !naps)) return null;
    if (!replay(level, ids)) return null;
  }

  // 5. Slot check: the smallest slot count that wins with the solution order.
  let minSlots = 1;
  while (!replay({ ...level, slots: minSlots }, ids)) minSlots++;
  if (minSlots > spec.slots) return null;

  // 6. Mystery boxes: hidden until they reach the front. Display only.
  const deep = order.filter((b) => depthOf[b.id] >= 1 && !b.g && b.c !== ANY);
  for (let k = 0; k < spec.mystery && deep.length; k++) deep.splice(Math.floor(rng() * deep.length), 1)[0].q = 1;
  return { level, order: ids, minSlots };
}

export function best(spec, id, art, seed, effort) {
  const rng = rngFrom(seed);
  const pool = [];
  let spare = null;
  for (let tries = 0; tries < effort.tries && pool.length < effort.made; tries++) {
    // a little more or less stalling each time, so that the designs on offer cover a range of difficulty
    const stall = Math.max(0.1, Math.min(0.95, spec.stall + (rng() - 0.5) * 0.4));
    const c = candidate({ ...spec, stall }, id, art, rng);
    if (!c) continue;
    if (c.minSlots < spec.slots) { spare = spare || c; continue; } // the solution should need every slot
    c.tally = simpleRates(c.level, effort.games, rng);
    c.rate = c.tally.ease;
    pool.push(c);
  }
  if (!pool.length) return spare ? Object.assign(spare, { rng }) : null;
  let top;
  if (spec.plan >= 1) {
    // A score from a few games is rough, and the design that looks nearest the
    // target is partly just lucky. Play the nearest few many more times, then choose.
    const miss = (c) => Math.abs(c.rate - spec.target);
    const finalists = pool.sort((a, b) => miss(a) - miss(b)).slice(0, effort.finalists);
    for (const c of finalists) c.rate = simpleRates(c.level, effort.more, rng, c.tally).ease;
    top = finalists.sort((a, b) => miss(a) - miss(b))[0];
  } else {
    // The level has to trouble the planner, but only as much as asked: among
    // designs that no simple player wins, some the planner always wins and
    // some it never does, and the simple scores cannot tell which. So the
    // planner plays a few games of every design that is unforgiving enough,
    // and then, as above, many more of the nearest few. If none of those
    // comes close, the next few get the same.
    const unkind = (c) => Math.abs(c.rate - spec.target);
    const hard = pool.sort((a, b) => unkind(a) - unkind(b)).slice(0, effort.hard);
    for (const c of hard) c.plan = plannerRate(c.level, effort.planGames, 1, rng);
    const miss = (c) => Math.abs(c.plan - spec.plan) + unkind(c);
    hard.sort((a, b) => miss(a) - miss(b));
    const fair = [];
    for (let at = 0; at < Math.min(hard.length, effort.planFinalists * 3) && !(fair.length && miss(fair[0]) <= 0.15); at += effort.planFinalists) {
      for (const c of hard.slice(at, at + effort.planFinalists)) {
        c.plan = (c.plan * effort.planGames + plannerRate(c.level, effort.planMore, 1, rng) * effort.planMore) / (effort.planGames + effort.planMore);
        // One the quick planner never wins must still fall to a more careful
        // one. If it does not, winning it is closer to luck than to skill: out.
        if (c.plan === 0 && !(plannerRate(c.level, 6, 3, rng) > 0)) continue;
        fair.push(c);
      }
      fair.sort((a, b) => miss(a) - miss(b));
    }
    top = fair[0] || null;
  }
  if (top) top.rng = rng;
  return top;
}

// Some pictures cannot carry everything asked of them. Ask for a little less
// each time until a level comes out.
function relaxed(spec, step) {
  const s = { ...spec };
  if (step >= 1) { for (const x of ['timer', 'lock', 'nap', 'links', 'mystery']) s[x] = Math.ceil(s[x] / 2); s.wall = Math.min(1, s.wall); s.closed = Math.min(1, s.closed); }
  if (step >= 2) { s.wall = 0; s.closed = 0; s.rainbow = Math.min(1, s.rainbow); }
  if (step >= 3) { s.timer = s.lock = s.nap = 0; s.links = Math.min(1, s.links); }
  if (step >= 4) { s.slots = 5; s.links = 0; s.rainbow = 0; }
  return s;
}

const levelPath = (id) => join(here, `../js/levels/${id}.js`);
const solutionPath = (id) => join(here, `solutions/${id}.json`);

async function readLevels(id) {
  if (!existsSync(levelPath(id))) return [];
  return (await import(`${levelPath(id)}?t=${Date.now()}`)).LEVELS;
}

// A level whose first draw came out far from its target can be drawn again: give it a number here
// (1, 2, 3... each is a different draw) and run the chapter with --levels=n-n. Every other level
// keeps its own seed, so nothing else changes.
const RESEED = { 'bookshelf-18': 1, 'bookshelf-20': 2, 'bookshelf-22': 1, 'bookshelf-26': 1,
  'bigpengin-5': 2, 'bigpengin-8': 2,
  'ebi-1': 2, 'ebi-3': 1,
  'tonkatsu-5': 2, 'tonkatsu-22': 2,
  'rae-21': 1, 'rae-22': 1, 'rae-25': 1,
  'frorge-3': 2, 'frorge-4': 1, 'frorge-5': 1, 'frorge-12': 1,
  'toadsie-5': 2, 'toadsie-13': 2, 'toadsie-14': 1, 'toadsie-23': 2, 'toadsie-26': 1, 'toadsie-28': 1,
  'reverse-3': 2, 'reverse-5': 1, 'reverse-10': 2, 'reverse-21': 1, 'reverse-22': 1, 'reverse-26': 2,
  'frobbit-11': 1, 'frobbit-16': 2, 'frobbit-18': 1, 'frobbit-23': 1,
  'retro-11': 2, 'retro-22': 1, 'retro-23': 1,
  'froghat-4': 1, 'froghat-9': 1, 'froghat-15': 1, 'froghat-22': 1,
  'gang-6': 2, 'gang-12': 1, 'gang-13': 1, 'gang-17': 1, 'gang-19': 1, 'gang-27': 2, 'gang-29': 1,
  'gentlefrogs-1': 1, 'gentlefrogs-13': 1, 'gentlefrogs-17': 1,
  'carollers-1': 1, 'carollers-5': 1, 'carollers-8': 1, 'carollers-20': 1, 'carollers-22': 1, 'carollers-26': 2, 'carollers-27': 2,
  'friggliarchy-1': 1, 'friggliarchy-3': 5, 'friggliarchy-4': 1, 'friggliarchy-7': 1, 'friggliarchy-8': 1, 'friggliarchy-13': 1, 'friggliarchy-18': 5, 'friggliarchy-22': 1, 'friggliarchy-24': 2, 'friggliarchy-26': 1,
  'frogpocalypse-3': 3,
  'frogpocalypse-4': 1,
  'frogpocalypse-6': 2,
  'frogpocalypse-7': 4,
  'frogpocalypse-10': 1,
  'frogpocalypse-12': 2,
  'frogpocalypse-15': 1,
  'frogpocalypse-16': 2,
  'frogpocalypse-25': 1,
  'frogpocalypse-30': 1,
  'littleones-13': 1,
  'impostor-1': 5,
  'impostor-6': 1,
  'impostor-7': 2,
  'impostor-11': 2,
  'impostor-14': 1 };

async function generateChapter(chapter, opts) {
  const ci = CHAPTERS.indexOf(chapter), art = await chapterArt(chapter.id);
  const effort = opts.quick ? { tries: 200, made: 8, games: 30, finalists: 2, more: 60, hard: 3, planGames: 4, planFinalists: 1, planMore: 4 }
    : { tries: 900, made: 48, games: 60, finalists: 6, more: 300, hard: 30, planGames: 6, planFinalists: 4, planMore: 24 };
  const old = await readLevels(chapter.id);
  const oldSolutions = existsSync(solutionPath(chapter.id)) ? JSON.parse(readFileSync(solutionPath(chapter.id))) : {};
  const levels = [], solutions = {};
  for (let k = 0; k < Math.min(art.length, LEVELS_PER_CHAPTER); k++) {
    const id = `${chapter.id}-${k + 1}`;
    if (opts.levels && (k + 1 < opts.levels[0] || k + 1 > opts.levels[1])) {
      if (opts.part) continue; // a helper makes only its own levels (see generateInParts)
      const kept = old.find((l) => l.id === id);
      if (kept) { levels.push(kept); solutions[id] = oldSolutions[id]; }
      continue;
    }
    let seed = 1000;
    for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
    seed += (opts.reseed ?? RESEED[id] ?? 0) * 7919;
    const size = art[k].picture.length, asked = specFor(chapter, ci, k, size);
    let made = null, step = 0, spec = asked;
    for (; step <= 4 && !made; step++) { spec = relaxed(asked, step); made = best(spec, id, art[k], seed + step, effort); }
    if (!made) throw new Error(`Level ${id} (${art[k].name}): no valid candidate`);
    step--;
    const rng = made.rng, level = made.level;
    const simple = simpleRates(level, opts.quick ? 150 : 400, rng), two = (x) => Math.round(x * 100) / 100;
    const plan = made.plan === undefined ? null : plannerRate(level, opts.quick ? 6 : 30, 1, rng);
    level.chapter = chapter.id; level.n = k + 1;
    level.meta = { d: two(spec.d), ease: two(simple.ease), casual: two(simple.casual), greedy: two(simple.greedy), random: two(simple.random), boxes: made.order.length, minSlots: made.minSlots };
    if (plan !== null) level.meta.plan = two(plan);
    levels.push(level);
    solutions[id] = made.order;
    const all = level.columns.flat(), gates = (k2) => all.filter((b) => b.g && b.g.k === k2).length, pct = (x) => (x * 100).toFixed(0).padStart(3);
    const extras = [['links', level.links.length], ['mystery', all.filter((b) => b.q).length], ['timer', gates('timer')], ['lock', gates('lock')], ['nap', gates('nap')],
      ['closed', (level.closed || []).length], ['wall', (level.walls || []).length], ['rainbow', all.filter((b) => b.c === ANY).length]]
      .filter((e) => e[1]).map((e) => `${e[0]} ${e[1]}`).join(', ');
    console.log(`${id.padEnd(13)} ${art[k].name.padEnd(20).slice(0, 20)} d ${spec.d.toFixed(2)}  ${String(made.order.length).padStart(2)} boxes in ${level.columns.length}  ` +
      `slots ${level.slots} (min ${made.minSlots})  simple ${pct(simple.ease)}% (want ${Math.round(spec.target * 100)}%)  ` +
      `${plan === null ? 'planner  -  ' : `planner ${pct(plan)}% (want ${Math.round(spec.plan * 100)}%)`}  casual ${pct(simple.casual)}% greedy ${pct(simple.greedy)}% random ${pct(simple.random)}%` +
      `${extras ? '  ' + extras : ''}${step ? `  [relaxed ${step}]` : ''}`);
  }
  if (opts.part) return writeFileSync(opts.part, JSON.stringify({ levels, solutions }));
  writeChapter(chapter, levels, solutions);
}

function writeChapter(chapter, levels, solutions) {
  mkdirSync(dirname(levelPath(chapter.id)), { recursive: true });
  mkdirSync(dirname(solutionPath(chapter.id)), { recursive: true });
  const lines = levels.map((l) => '  ' + JSON.stringify(l)).join(',\n');
  writeFileSync(levelPath(chapter.id), `// Generated by tools/generate.mjs. Do not edit by hand.\nexport const LEVELS = [\n${lines}\n];\n`);
  writeFileSync(solutionPath(chapter.id), JSON.stringify(solutions, null, 1) + '\n');
}

// One chapter by itself: its levels are made several at once, a process to a level, as many as
// there are cores. Every level has its own seed, so the chapter comes out exactly the same as when
// it is made in one process. (The lines are printed as the levels finish, not in order.)
async function generateInParts(chapter, flags) {
  const count = Math.min((await chapterArt(chapter.id)).length, LEVELS_PER_CHAPTER);
  const dir = mkdtempSync(join(tmpdir(), 'froggy-levels-')), queue = Array.from({ length: count }, (_, k) => k + 1);
  let failed = false;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(cpus().length, count)) }, async () => {
    while (queue.length && !failed) {
      const n = queue.shift();
      await new Promise((done) => {
        const child = spawn(process.execPath, [fileURLToPath(import.meta.url), chapter.id, '--child', `--levels=${n}`, `--part=${join(dir, `${n}.json`)}`, ...flags], { stdio: ['ignore', 'inherit', 'inherit'] });
        child.on('close', (code) => { if (code) failed = true; done(); });
      });
    }
  }));
  if (!failed) {
    const levels = [], solutions = {};
    for (let n = 1; n <= count; n++) {
      const part = JSON.parse(readFileSync(join(dir, `${n}.json`)));
      levels.push(...part.levels);
      Object.assign(solutions, part.solutions);
    }
    writeChapter(chapter, levels, solutions);
  }
  rmSync(dir, { recursive: true, force: true });
  if (failed) throw new Error(`${chapter.id}: a level failed, nothing written`);
}

// The list of what exists, for the menu: how many levels each chapter has, and
// a stamp that changes whenever any level does (a half-played level saved on
// the phone is dropped when it no longer matches).
function writeIndex() {
  const djb = (text, h = 5381) => { for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0; return h; };
  let hash = 5381;
  const counts = {}, sigs = {};
  for (const chapter of CHAPTERS) {
    if (!existsSync(levelPath(chapter.id))) continue;
    const body = readFileSync(levelPath(chapter.id), 'utf8');
    hash = djb(body, hash);
    // A stamp for each level, of what the player meets (not the notes on how
    // hard it is). The game keeps it with the tick for a finished level, so
    // the tick lasts exactly as long as the level stays the same.
    sigs[chapter.id] = body.split('\n').filter((line) => line.startsWith('  {"id"')).map((line) => {
      const { meta, ...played } = JSON.parse(line.replace(/,$/, ''));
      return djb(JSON.stringify(played)).toString(36);
    });
    counts[chapter.id] = sigs[chapter.id].length;
  }
  writeFileSync(join(here, '../js/levels/index.js'),
    `// Generated by tools/generate.mjs. Do not edit by hand.\n` +
    `export const LEVELS_VERSION = "${hash.toString(36)}";\n` +
    `export const LEVEL_COUNT = ${JSON.stringify(counts)};\n` +
    `export const LEVEL_SIGS = ${JSON.stringify(sigs)};\n`);
}

async function main() {
  const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith('--')), names = args.filter((a) => !a.startsWith('--'));
  const opts = { quick: flags.includes('--quick'), levels: null, reseed: null, part: (flags.find((f) => f.startsWith('--part=')) || '').slice(7) || null };
  const again = flags.find((f) => f.startsWith('--reseed=')); // try a number out before writing it into RESEED (with --part, so that nothing is overwritten)
  if (again) opts.reseed = Number(again.split('=')[1]);
  const range = flags.find((f) => f.startsWith('--levels='));
  if (range) { const [a, b] = range.split('=')[1].split('-').map(Number); opts.levels = [a, b || a]; }
  if (flags.includes('--index')) return writeIndex(); // only rebuild js/levels/index.js from the level files
  const hasArt = (c) => existsSync(join(here, `art/${c.id}.mjs`));
  const chapters = (names.length ? names.map((n) => CHAPTERS.find((c) => c.id === n) || (() => { throw new Error(`No chapter called ${n}`); })()) : CHAPTERS).filter(hasArt);
  if (chapters.length === 1 && !flags.includes('--child') && !opts.levels && cpus().length > 1) {
    await generateInParts(chapters[0], flags);
  } else if (flags.includes('--child') || chapters.length === 1) {
    for (const chapter of chapters) await generateChapter(chapter, opts);
  } else {
    // one process per chapter, as many at once as there are cores
    const queue = chapters.slice(), jobs = Math.max(1, Math.min(cpus().length, queue.length));
    let failed = false;
    await Promise.all(Array.from({ length: jobs }, async () => {
      while (queue.length) {
        const chapter = queue.shift();
        await new Promise((done) => {
          const child = spawn(process.execPath, [fileURLToPath(import.meta.url), chapter.id, '--child', ...flags], { stdio: ['ignore', 'pipe', 'inherit'] });
          let out = '';
          child.stdout.on('data', (chunk) => { out += chunk; });
          child.on('close', (code) => { process.stdout.write(out); if (code) { failed = true; console.error(`${chapter.id}: failed`); } done(); });
        });
      }
    }));
    if (failed) process.exitCode = 1;
  }
  writeIndex();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
