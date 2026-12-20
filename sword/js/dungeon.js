// Random floors: a little map of rooms, how big each is, where its ponds are, and which enemies turn up.
// Rooms come in sizes measured from the screen's view (VW x VH): the bigger ones scroll.
import { TYPES, BOSSES } from './enemies.js';
import { chapterOf, chapterStart } from './room.js';

export const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
export const OPP = { n: 's', s: 'n', w: 'e', e: 'w' };
const rnd = n => (Math.random() * n) | 0;
const pick = a => a[rnd(a.length)];
const key = (x, y) => x + ',' + y;

export function generateFloor(floorNum, VW, VH, opts = {}) {
  const rooms = new Map();
  if (opts.arena) {   // under the last floor: one big arena, and Jiggle Jaggle in it
    const r = { gx: 0, gy: 0, type: 'boss', boss: 'jiggle', arena: true, doors: {}, cleared: false, seen: true, visited: false, blocks: [], ponds: [], pedestals: [], pickups: [], W: VW + 8, H: VH + 6 };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) r.ponds.push({ x: sx * ((r.W - 1) / 2 - 2 - a), z: sz * ((r.H - 1) / 2 - 2 - b) });
    rooms.set('0,0', r);
    return { rooms, start: r, boss: r };
  }
  const mk = (gx, gy, type) => { const r = { gx, gy, type, doors: {}, cleared: type !== 'normal' && type !== 'boss', seen: false, visited: false, blocks: [], ponds: [], pedestals: [], pickups: [], W: VW, H: VH }; rooms.set(key(gx, gy), r); return r; };
  const neighbours = (x, y) => Object.values(DIRS).filter(([dx, dy]) => rooms.has(key(x + dx, y + dy))).length;
  // a free cell next to exactly one room
  // (opts.shore: the start room's side that's open sea, where Rae lands on floor 1; nothing goes there)
  const sea = opts.shore ? key(...DIRS[opts.shore]) : null;
  const spots = () => { const out = []; for (const r of rooms.values()) for (const [dx, dy] of Object.values(DIRS)) { const x = r.gx + dx, y = r.gy + dy; if (!rooms.has(key(x, y)) && key(x, y) !== sea && neighbours(x, y) === 1) out.push([x, y, r]); } return out; };

  const start = mk(0, 0, 'start'); start.shore = opts.shore;
  const want = Math.min(11, 5 + floorNum * 2 + rnd(2));
  while (rooms.size < want) { const s = spots(); if (!s.length) break; const [x, y] = pick(s); mk(x, y, 'normal'); }

  const far = r => Math.abs(r.gx) + Math.abs(r.gy);
  // boss: as far from the start as possible; treasure rooms: anywhere but beside the start or the boss
  let s = spots().filter(c => c[2] !== start).sort((a, b) => far({ gx: b[0], gy: b[1] }) - far({ gx: a[0], gy: a[1] }));
  const boss = mk(s[0][0], s[0][1], 'boss'); boss.boss = pick(BOSSES);
  // a treasure room: always on the first two floors, then on about three floors in five
  for (let i = 0; i < (floorNum <= 2 || Math.random() < 0.6 || new URLSearchParams(location.search).get('room') === 'item' ? 1 : 0); i++) {
    s = spots().filter(c => c[2].type === 'normal');
    if (s.length) mk(...pick(s).slice(0, 2), 'item').locked = floorNum > 1;   // from floor 2 on its door is locked: it takes a key
  }
  // now and then a rabbit room: a rabbit in a cage, freed by beating waves of frogs
  if (opts.rabbit || Math.random() < (new URLSearchParams(location.search).has('rabbitrooms') ? 1 : 0.2)) {   // ?rabbitrooms: one on every floor (testing)
    s = spots().filter(c => c[2].type === 'normal');
    if (s.length) mk(...pick(s).slice(0, 2), 'rabbit');
  }
  // now and then a shop: Pip sells three things for coins (or, about one time in three, it's Willow's Lab,
  // with love pills). Sometimes its door is locked too.
  const q = new URLSearchParams(location.search);
  if (opts.shop || opts.lab || opts.anyShop || Math.random() < (q.has('shoprooms') || q.has('labrooms') ? 1 : 0.3)) {   // ?shoprooms / ?labrooms: one on every floor (testing)
    s = spots().filter(c => c[2].type === 'normal');
    if (s.length) { const r = mk(...pick(s).slice(0, 2), 'shop'); r.locked = !opts.shop && !opts.lab && Math.random() < 0.35; r.lab = !!opts.lab || q.has('labrooms') || (!opts.shop && !q.has('shoprooms') && Math.random() < 0.35); }
  }
  // one room on each floor always drops a key when it's cleared
  const plain = [...rooms.values()].filter(r => r.type === 'normal');
  if (plain.length) pick(plain).keyRoom = true;
  for (const r of rooms.values()) for (const d in DIRS) { const o = rooms.get(key(r.gx + DIRS[d][0], r.gy + DIRS[d][1])); if (o) r.doors[d] = o; }
  for (const r of rooms.values()) {
    if (r.type === 'normal') { const [dw, dh] = pick([[0, 0], [4, 0], [0, 4], [4, 4], [4, 2], [2, 4]]); r.W = VW + dw; r.H = VH + dh; r.ponds = layout(r.W, r.H); }
    if (r.type === 'boss') { r.W = VW + 2; r.H = VH + 2; r.ponds = bossPonds(r.W, r.H); }
    if (r.type === 'rabbit') { r.W = VW + 2; r.H = VH + 2; }   // room to fight in, no ponds
  }
  return { rooms, start, boss };
}

// Ponds, as tiles (x, z from the middle of the room). The lines through the middle (to the doors) stay
// dry, as does a tile beside each wall, so Rae can always get round.
function layout(W, H) {
  const cx = (W - 1) / 2, cy = (H - 1) / 2, out = new Set();
  const put = (i, j) => { if (i < 1 || j < 1 || i > W - 2 || j > H - 2) return; if (Math.abs(i - cx) < 1 || Math.abs(j - cy) < 1) return; out.add(key(i, j)); };
  const rect = (i0, j0, w, h, sym) => { for (let i = i0; i < i0 + w; i++) for (let j = j0; j < j0 + h; j++) { put(i, j); if (sym) { put(W - 1 - i, j); put(i, H - 1 - j); put(W - 1 - i, H - 1 - j); } } };
  const big = W * H > 90;
  switch (rnd(big ? 7 : 6)) {
    case 0: break;
    case 1: rect(1, 1, 2, 2, true); break;                                              // a pond in each corner
    case 2: rect(cx - 2, cy - 2, 2, 2, true); break;                                    // four ponds round the crossroads
    case 3: if (W > H) rect(2, 1, W > 9 ? 3 : 2, cy - 1, true); else rect(1, 2, cx - 1, H > 9 ? 3 : 2, true); break;   // long ponds
    case 4: for (let n = 2 + rnd(3); n--;) rect(1 + rnd(W - 3), 1 + rnd(H - 3), 1 + rnd(3), 1 + rnd(2), Math.random() < 0.5); break;
    case 5: for (let i = 1; i < W - 1; i += 2) for (let j = 1; j < H - 1; j += 2) if (Math.random() < 0.45) put(i, j); break;   // stepping stones of water
    case 6: rect(2, 2, cx - 2, cy - 2, true); break;                                    // a big pond in every quarter
  }
  return [...out].map(k => { const [i, j] = k.split(',').map(Number); return { x: i - cx, z: j - cy }; });
}
// boss rooms: a little pond in each corner at most, so there's room to fight
function bossPonds(W, H) {
  if (Math.random() < 0.4) return [];
  const out = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) out.push({ x: sx * ((W - 1) / 2 - 1 - a), z: sz * ((H - 1) / 2 - 1 - b) });
  return out;
}

// Which enemies show up in a room.
export function makeFormation(floorNum, room, boost = 0) {
  const wet = room && room.ponds.length > 0;
  // each chapter has its own frogs (TYPES[t].ch, 1 if not given); floor is the first floor they turn up on, counted within the chapter
  const ch = chapterOf(floorNum), first = chapterStart(ch), filler = ['wobble', 'flake', 'monk', 'zomb'][ch - 1] || 'wobble';
  const pool = Object.keys(TYPES).filter(t => { const T = TYPES[t]; return !T.boss && !T.rare && (T.ch || 1) === ch && first - 1 + T.floor <= floorNum && (wet || !T.needsPond); });
  const area = room ? room.W * room.H / 63 : 1;   // bigger rooms, more frogs
  let budget = (3.5 + floorNum * 1.8 + Math.random() * 2) * (0.75 + 0.25 * area) + boost;   // boost: a rabbit room's waves
  const out = [];
  const kinds = Math.random() < 0.35 ? [pick(pool)] : [pick(pool), pick(pool)];
  let n = 0;   // how many frogs: a pack (three baby monkeys, three wisps) counts as three
  while (budget >= 1 && n < 14) {
    const t = kinds[out.length % kinds.length], c = TYPES[t].cost;
    if (c > budget || n + (TYPES[t].pack || 1) > 14) { out.push(filler); n++; budget -= 1; continue; }
    out.push(t); n += TYPES[t].pack || 1; budget -= c;
  }
  // now and then, some of Friggle Fraggle's team turn up
  if (ch === 1 && Math.random() < 0.08) out.splice(0, 2, Math.random() < 0.5 ? 'biggle' : 'tiggle', 'tiggle');
  return out;
}
