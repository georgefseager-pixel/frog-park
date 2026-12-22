// Pixel-clear puzzle: pure rules. No graphics, no timing, no randomness.
// The whole state is plain JSON, so it can be saved after every tap.

export const EMPTY = '.';

// ---------- level loading ----------

export function validateLevel(level, { checkCapacity = true } = {}) {
  const name = level && level.id !== undefined ? level.id : '?';
  const fail = (msg) => { throw new Error(`Level ${name}: ${msg}`); };
  if (!level || typeof level !== 'object') fail('not an object');
  const { picture, palette, columns } = level;
  const links = level.links || [];
  if (!Array.isArray(picture) || !picture.length || !picture[0].length) fail('picture is empty');
  if (picture.some((r) => typeof r !== 'string' || r.length !== picture[0].length)) fail('picture rows must have equal length');
  if (!palette || typeof palette !== 'object') fail('palette is missing');
  for (const k of Object.keys(palette)) if (k.length !== 1 || k === EMPTY) fail(`palette code "${k}" must be one letter`);
  const pixelCount = {};
  for (const row of picture) for (const ch of row) {
    if (ch === EMPTY) continue;
    if (!(ch in palette)) fail(`picture letter "${ch}" is not in the palette`);
    pixelCount[ch] = (pixelCount[ch] || 0) + 1;
  }
  const slots = level.slots === undefined ? 5 : level.slots;
  if (!Number.isInteger(slots) || slots < 1) fail('slots must be a whole number of at least 1');
  const entry = level.entry === undefined ? 'all' : level.entry;
  if (entry !== 'all' && entry !== 'bottom') fail('entry must be "all" or "bottom"');
  if (!Array.isArray(columns)) fail('columns is missing');
  const colOf = {};
  const capacity = {};
  columns.forEach((col, ci) => {
    if (!Array.isArray(col)) fail(`column ${ci} is not a list`);
    for (const b of col) {
      if (!b || typeof b.id !== 'string' || !b.id) fail(`a box in column ${ci} has no id`);
      if (b.id in colOf) fail(`box id "${b.id}" is used twice`);
      if (!(b.c in palette)) fail(`box "${b.id}" has a colour that is not in the palette`);
      if (!Number.isInteger(b.n) || b.n < 1) fail(`box "${b.id}" needs a capacity of at least 1`);
      colOf[b.id] = ci;
      capacity[b.c] = (capacity[b.c] || 0) + b.n;
    }
  });
  const linked = {};
  for (const pair of links) {
    if (!Array.isArray(pair) || pair.length !== 2) fail('a link must join exactly two boxes');
    const [a, b] = pair;
    if (!(a in colOf) || !(b in colOf)) fail(`link [${a}, ${b}] names a box that does not exist`);
    if (a === b || colOf[a] === colOf[b]) fail(`linked boxes ${a} and ${b} must sit in different columns`);
    if (a in linked || b in linked) fail(`a box in link [${a}, ${b}] already has a link`);
    linked[a] = b; linked[b] = a;
  }
  if (checkCapacity) {
    for (const c of Object.keys(pixelCount)) {
      if ((capacity[c] || 0) < pixelCount[c]) fail(`colour ${c} has ${pixelCount[c]} pixels but box capacity of only ${capacity[c] || 0}`);
    }
  }
  return true;
}

// ---------- reachability ----------

function isEdge(entry, w, h, x, y) {
  return entry === 'bottom' ? y === h - 1 : (x === 0 || y === 0 || x === w - 1 || y === h - 1);
}

function nbs(i, w, h) {
  const x = i % w, y = (i - x) / w, r = [];
  if (x > 0) r.push(i - 1);
  if (x < w - 1) r.push(i + 1);
  if (y > 0) r.push(i - w);
  if (y < h - 1) r.push(i + w);
  return r;
}

// From-scratch flood fill. grid is a flat array, null for an open cell.
// flooded: open cells joined to the outside. rmask: pixels that can be taken.
export function analyse(grid, w, h, entry) {
  const n = w * h, flooded = new Array(n).fill(0), rmask = new Array(n).fill(0), stack = [];
  for (let i = 0; i < n; i++) {
    if (grid[i] === null && isEdge(entry, w, h, i % w, (i / w) | 0)) { flooded[i] = 1; stack.push(i); }
  }
  while (stack.length) {
    for (const j of nbs(stack.pop(), w, h)) {
      if (grid[j] === null && !flooded[j]) { flooded[j] = 1; stack.push(j); }
    }
  }
  for (let i = 0; i < n; i++) {
    if (grid[i] === null) continue;
    if (isEdge(entry, w, h, i % w, (i / w) | 0) || nbs(i, w, h).some((j) => flooded[j])) rmask[i] = 1;
  }
  return { flooded, rmask };
}

// ---------- state ----------

export function createState(level, opts) {
  validateLevel(level, opts);
  const h = level.picture.length, w = level.picture[0].length;
  const grid = [];
  for (const row of level.picture) for (const ch of row) grid.push(ch === EMPTY ? null : ch);
  const entry = level.entry || 'all';
  const { flooded, rmask } = analyse(grid, w, h, entry);
  // reach: reachable pixels per colour. rows: the same, split by picture row,
  // so the lowest reachable pixel of a colour is found without a full scan.
  const reach = {}, rows = {};
  for (const c of Object.keys(level.palette)) { reach[c] = 0; rows[c] = new Array(h).fill(0); }
  let pixels = 0;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === null) continue;
    pixels++;
    if (rmask[i]) { reach[grid[i]]++; rows[grid[i]][(i / w) | 0]++; }
  }
  const boxes = {};
  const columns = level.columns.map((col, ci) => col.map((b) => {
    boxes[b.id] = { id: b.id, c: b.c, n: b.n, r: b.n, link: null, col: ci, where: 'col', slot: -1 };
    return b.id;
  }));
  for (const [a, b] of level.links || []) { boxes[a].link = b; boxes[b].link = a; }
  const s = {
    levelId: level.id, w, h, entry, grid, flooded, rmask, reach, rows, pixels,
    slots: new Array(level.slots === undefined ? 5 : level.slots).fill(null),
    columns, boxes, status: 'play', taps: 0,
  };
  updateStatus(s);
  return s;
}

// Lowest on screen first, then leftmost. Returns a cell index, or -1.
export function pickPixel(s, c) {
  if (!s.reach[c]) return -1;
  const rows = s.rows[c];
  for (let y = s.h - 1; y >= 0; y--) {
    if (!rows[y]) continue;
    const base = y * s.w;
    for (let x = 0; x < s.w; x++) {
      if (s.grid[base + x] === c && s.rmask[base + x]) return base + x;
    }
  }
  return -1;
}

// Removes a reachable pixel and grows reachability from the hole it leaves.
export function removePixel(s, i) {
  const c = s.grid[i];
  s.grid[i] = null; s.rmask[i] = 0; s.reach[c]--; s.rows[c][(i / s.w) | 0]--; s.pixels--;
  s.flooded[i] = 1;
  const stack = [i];
  while (stack.length) {
    for (const j of nbs(stack.pop(), s.w, s.h)) {
      if (s.grid[j] === null) {
        if (!s.flooded[j]) { s.flooded[j] = 1; stack.push(j); }
      } else if (!s.rmask[j]) { s.rmask[j] = 1; s.reach[s.grid[j]]++; s.rows[s.grid[j]][(j / s.w) | 0]++; }
    }
  }
}

function freeSlots(s) {
  let n = 0;
  for (const v of s.slots) if (v === null) n++;
  return n;
}

// null when column col can be tapped, otherwise the reason it cannot.
export function whyNot(s, col) {
  if (s.status !== 'play') return 'over';
  const column = s.columns[col];
  if (!column || !column.length) return 'empty';
  const b = s.boxes[column[0]];
  if (b.link) {
    const p = s.boxes[b.link];
    if (p.where !== 'col' || s.columns[p.col][0] !== p.id) return 'partner';
    if (freeSlots(s) < 2) return 'slots';
  } else if (freeSlots(s) < 1) return 'slots';
  return null;
}

// Distinct moves: a linked pair counts once, under its lower column.
export function legalTaps(s) {
  const out = [];
  for (let c = 0; c < s.columns.length; c++) {
    if (whyNot(s, c)) continue;
    const b = s.boxes[s.columns[c][0]];
    if (b.link && s.boxes[b.link].col < c) continue;
    out.push(c);
  }
  return out;
}

function updateStatus(s) {
  if (s.pixels === 0) s.status = 'won';
  else if (s.status === 'play' && legalTaps(s).length === 0) s.status = 'lost';
}

function settle(s, events) {
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (let si = 0; si < s.slots.length; si++) {
      const id = s.slots[si];
      if (id === null) continue;
      const box = s.boxes[id];
      if (box.r === 0) continue;
      const p = pickPixel(s, box.c);
      if (p < 0) continue;
      removePixel(s, p);
      box.r--;
      events.push({ t: 'take', id, slot: si, i: p, c: box.c });
      progressed = true;
    }
  }
  for (let si = 0; si < s.slots.length; si++) {
    const id = s.slots[si];
    if (id === null) continue;
    const box = s.boxes[id];
    if (box.r !== 0) continue;
    if (box.link && s.boxes[box.link].r !== 0) continue; // held for its partner
    s.slots[si] = null; box.where = 'gone'; box.slot = -1;
    events.push({ t: 'free', id, slot: si });
  }
  updateStatus(s);
  if (s.status !== 'play') events.push({ t: s.status });
}

// The only input. Changes the state completely and at once; the returned
// events are just a record for the renderer to replay.
export function tap(s, col) {
  const reason = whyNot(s, col);
  if (reason) return { ok: false, reason, events: [] };
  const b = s.boxes[s.columns[col][0]];
  const group = b.link ? [b, s.boxes[b.link]].sort((p, q) => p.col - q.col) : [b];
  const events = [];
  for (const g of group) {
    s.columns[g.col].shift();
    const slot = s.slots.indexOf(null);
    s.slots[slot] = g.id; g.where = 'slot'; g.slot = slot;
    events.push({ t: 'enter', id: g.id, slot, col: g.col });
  }
  s.taps++;
  settle(s, events);
  return { ok: true, reason: null, events };
}
