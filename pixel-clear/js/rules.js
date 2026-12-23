// Pixel-clear puzzle: pure rules. No graphics, no timing, no randomness.
// The whole state is plain JSON, so it can be saved after every tap.
//
// A level is { picture, palette, slots, entry, columns, links } plus, for the
// later chapters, any of these extras:
//   a box with c: '*'           eats any colour (a rainbow frog). It is extra:
//                               the other boxes can clear the picture without it
//   a box with g: { k, ... }    cannot be sent until its gate opens:
//       { k: 'timer', n }         after n taps made while it waits at the front
//       { k: 'lock', i }          when the key on picture cell i is eaten
//       { k: 'nap', c, n }        once n pixels of colour c have been eaten
//   walls: [{ rect: [x0, y0, x1, y1], n }]
//                               that part of the picture is frozen solid until
//                               n pixels have been eaten anywhere
//   closed: [n, ...]            that many of the slots (the last ones) start
//                               shut, each opening once n pixels have been eaten

export const EMPTY = '.';
export const ANY = '*';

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
  for (const k of Object.keys(palette)) if (k.length !== 1 || k === EMPTY || k === ANY) fail(`palette code "${k}" must be one letter`);
  const h = picture.length, w = picture[0].length;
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
      if (b.c !== ANY && !(b.c in palette)) fail(`box "${b.id}" has a colour that is not in the palette`);
      if (!Number.isInteger(b.n) || b.n < 1) fail(`box "${b.id}" needs a capacity of at least 1`);
      if (b.g) {
        const g = b.g;
        if (g.k === 'timer') { if (!Number.isInteger(g.n) || g.n < 1) fail(`box "${b.id}" has a timer without a count`); }
        else if (g.k === 'lock') {
          if (!Number.isInteger(g.i) || g.i < 0 || g.i >= w * h || picture[(g.i / w) | 0][g.i % w] === EMPTY) fail(`box "${b.id}" has a lock whose key is not on the picture`);
        } else if (g.k === 'nap') {
          if (!(g.c in palette) || !Number.isInteger(g.n) || g.n < 1 || g.n > (pixelCount[g.c] || 0)) fail(`box "${b.id}" sleeps for more of a colour than the picture has`);
        } else fail(`box "${b.id}" has an unknown gate`);
      }
      colOf[b.id] = ci;
      if (b.c !== ANY) capacity[b.c] = (capacity[b.c] || 0) + b.n;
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
  for (const wall of level.walls || []) {
    const r = wall && wall.rect;
    if (!Array.isArray(r) || r.length !== 4 || r.some((v) => !Number.isInteger(v)) || r[0] < 0 || r[1] < 0 || r[2] >= w || r[3] >= h || r[0] > r[2] || r[1] > r[3]) fail('a wall does not fit on the picture');
    if (!Number.isInteger(wall.n) || wall.n < 1) fail('a wall needs a count');
  }
  for (const n of level.closed || []) if (!Number.isInteger(n) || n < 1) fail('a closed slot needs a count');
  if (checkCapacity) {
    // Rainbow boxes do not count. The coloured boxes must cover the picture by
    // themselves, or a rainbow box sent at the wrong moment would eat what
    // they needed and leave pixels that nothing can take.
    let short = 0;
    for (const c of Object.keys(pixelCount)) short += Math.max(0, pixelCount[c] - (capacity[c] || 0));
    if (short > 0) fail(`the boxes cannot hold the whole picture (${short} pixels too many)`);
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
// frozen (optional): cells that are solid but cannot be taken for now.
export function analyse(grid, w, h, entry, frozen) {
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
    if (grid[i] === null || (frozen && frozen[i])) continue;
    if (isEdge(entry, w, h, i % w, (i / w) | 0) || nbs(i, w, h).some((j) => flooded[j])) rmask[i] = 1;
  }
  return { flooded, rmask };
}

// Whether the pixel at cell i can be taken, going by which open cells are joined to the outside
// (`flooded`, from analyse): it sits on the edge things are eaten from, or beside such a cell.
// The renderer asks this of the picture as it stands on screen, so that a treat is never seen to
// go while the treats in front of it are still there.
export const exposed = (flooded, w, h, entry, i) => isEdge(entry, w, h, i % w, (i / w) | 0) || nbs(i, w, h).some((j) => flooded[j]);

// Works out reach and rows from the grid: reachable pixels per colour, and the
// same split by picture row, so the lowest reachable pixel of a colour is
// found without a full scan.
function survey(s) {
  const { flooded, rmask } = analyse(s.grid, s.w, s.h, s.entry, s.frozen);
  s.flooded = flooded; s.rmask = rmask; s.open = 0;
  for (const c of Object.keys(s.reach)) { s.reach[c] = 0; s.rows[c].fill(0); }
  for (let i = 0; i < s.grid.length; i++) {
    if (!rmask[i]) continue;
    s.open++; s.reach[s.grid[i]]++; s.rows[s.grid[i]][(i / s.w) | 0]++;
  }
}

// ---------- state ----------

export function createState(level, opts) {
  validateLevel(level, opts);
  const h = level.picture.length, w = level.picture[0].length;
  const grid = [];
  for (const row of level.picture) for (const ch of row) grid.push(ch === EMPTY ? null : ch);
  const reach = {}, rows = {}, left = {}, ate = {};
  for (const c of Object.keys(level.palette)) { reach[c] = 0; rows[c] = new Array(h).fill(0); left[c] = 0; ate[c] = 0; }
  let pixels = 0;
  for (const c of grid) if (c !== null) { pixels++; left[c]++; }
  // frozen: 0, or 1 + the number of the wall that holds the cell
  const walls = (level.walls || []).map((wall) => ({ rect: wall.rect.slice(), n: wall.n, open: false }));
  const frozen = walls.length ? new Array(w * h).fill(0) : null;
  walls.forEach((wall, k) => {
    const [x0, y0, x1, y1] = wall.rect;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (grid[y * w + x] !== null) frozen[y * w + x] = k + 1;
  });
  const boxes = {}, keys = {}, naps = [];
  const columns = level.columns.map((col, ci) => col.map((b) => {
    const box = { id: b.id, c: b.c, n: b.n, r: b.n, link: null, col: ci, where: 'col', slot: -1, g: null };
    if (b.g) {
      box.g = { ...b.g, open: false };
      if (b.g.k === 'timer') box.g.left = b.g.n;
      if (b.g.k === 'lock') keys[b.g.i] = b.id;
      if (b.g.k === 'nap') naps.push(b.id);
    }
    boxes[b.id] = box;
    return b.id;
  }));
  for (const [a, b] of level.links || []) { boxes[a].link = b; boxes[b].link = a; }
  const count = level.slots === undefined ? 5 : level.slots;
  // shut[k]: the count at which slot k opens, or 0 for an open slot
  const shut = new Array(count).fill(0);
  (level.closed || []).slice(0, count - 1).forEach((n, k) => { shut[count - 1 - k] = n; });
  const s = {
    levelId: level.id, w, h, entry: level.entry || 'all', grid, flooded: null, rmask: null, frozen, reach, rows, open: 0,
    pixels, left, ate, eaten: 0, walls, keys, naps, shut,
    slots: new Array(count).fill(null),
    columns, boxes, status: 'play', taps: 0,
  };
  survey(s);
  updateStatus(s);
  return s;
}

// How many pixels a box of colour c could take right now.
export const canEat = (s, c) => (c === ANY ? s.open : s.reach[c]);

// Lowest on screen first, then leftmost. Returns a cell index, or -1.
export function pickPixel(s, c) {
  if (c === ANY) {
    if (!s.open) return -1;
    for (let i = s.w * (s.h - 1); i >= 0; i -= s.w) for (let x = 0; x < s.w; x++) if (s.rmask[i + x]) return i + x;
    return -1;
  }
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
  s.grid[i] = null; s.rmask[i] = 0; s.reach[c]--; s.rows[c][(i / s.w) | 0]--; s.open--; s.pixels--; s.left[c]--;
  s.flooded[i] = 1;
  const stack = [i];
  while (stack.length) {
    for (const j of nbs(stack.pop(), s.w, s.h)) {
      if (s.grid[j] === null) {
        if (!s.flooded[j]) { s.flooded[j] = 1; stack.push(j); }
      } else if (!s.rmask[j] && !(s.frozen && s.frozen[j])) {
        s.rmask[j] = 1; s.open++; s.reach[s.grid[j]]++; s.rows[s.grid[j]][(j / s.w) | 0]++;
      }
    }
  }
}

// A box eats pixel i: everything that counts pixels hears about it.
function eat(s, i, events) {
  const c = s.grid[i];
  removePixel(s, i);
  s.eaten++; s.ate[c]++;
  if (s.keys[i] !== undefined) {
    const id = s.keys[i];
    delete s.keys[i];
    s.boxes[id].g.open = true;
    events.push({ t: 'key', i, id });
  }
  for (let k = s.naps.length - 1; k >= 0; k--) {
    const g = s.boxes[s.naps[k]].g;
    if (g.c !== c || s.ate[c] < g.n) continue;
    g.open = true;
    events.push({ t: 'wake', id: s.naps[k] });
    s.naps.splice(k, 1);
  }
  for (let k = 0; k < s.shut.length; k++) {
    if (s.shut[k] && s.eaten >= s.shut[k]) { s.shut[k] = 0; events.push({ t: 'bloom', slot: k }); }
  }
  let melted = false;
  s.walls.forEach((wall, k) => {
    if (wall.open || s.eaten < wall.n) return;
    wall.open = true; melted = true;
    for (let j = 0; j < s.frozen.length; j++) if (s.frozen[j] === k + 1) s.frozen[j] = 0;
    events.push({ t: 'melt', wall: k });
  });
  if (melted) survey(s);
}

export function freeSlots(s) {
  let n = 0;
  for (let k = 0; k < s.slots.length; k++) if (s.slots[k] === null && !s.shut[k]) n++;
  return n;
}

function freeSlot(s) {
  for (let k = 0; k < s.slots.length; k++) if (s.slots[k] === null && !s.shut[k]) return k;
  return -1;
}

const gated = (b) => !!(b.g && !b.g.open);

// null when column col can be tapped, otherwise the reason it cannot.
export function whyNot(s, col) {
  if (s.status !== 'play') return 'over';
  const column = s.columns[col];
  if (!column || !column.length) return 'empty';
  const b = s.boxes[column[0]];
  if (gated(b)) return 'gate';
  if (b.link) {
    const p = s.boxes[b.link];
    if (p.where !== 'col' || s.columns[p.col][0] !== p.id || gated(p)) return 'partner';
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

// A box has finished when it is full, or when the picture has nothing left for it.
const finished = (s, b) => b.r === 0 || (b.c === ANY ? s.pixels === 0 : s.left[b.c] === 0);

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
      const c = s.grid[p];
      box.r--;
      events.push({ t: 'take', id, slot: si, i: p, c });
      eat(s, p, events);
      progressed = true;
    }
  }
  for (let si = 0; si < s.slots.length; si++) {
    const id = s.slots[si];
    if (id === null) continue;
    const box = s.boxes[id];
    if (!finished(s, box)) continue;
    if (box.link && !finished(s, s.boxes[box.link])) continue; // held for its partner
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
  // every other box waiting at the front with a timer hears this tap
  const waiting = s.columns.map((c) => c[0]).filter((id) => id !== undefined && !group.includes(s.boxes[id]));
  for (const g of group) {
    s.columns[g.col].shift();
    const slot = freeSlot(s);
    s.slots[slot] = g.id; g.where = 'slot'; g.slot = slot;
    events.push({ t: 'enter', id: g.id, slot, col: g.col });
  }
  s.taps++;
  for (const id of waiting) {
    const g = s.boxes[id].g;
    if (!g || g.open || g.k !== 'timer') continue;
    g.left--;
    if (g.left === 0) g.open = true;
    events.push({ t: 'tick', id, left: g.left });
  }
  settle(s, events);
  return { ok: true, reason: null, events };
}
