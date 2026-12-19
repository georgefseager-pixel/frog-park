// Random floors: a little map of rooms, what blocks are in each, and which enemies turn up.
import { TYPES, BOSSES } from './enemies.js';

export const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
export const OPP = { n: 's', s: 'n', w: 'e', e: 'w' };
const rnd = n => (Math.random() * n) | 0;
const pick = a => a[rnd(a.length)];
const key = (x, y) => x + ',' + y;

export function generateFloor(floorNum, W, H) {
  const rooms = new Map();
  const mk = (gx, gy, type) => { const r = { gx, gy, type, doors: {}, cleared: type !== 'normal' && type !== 'boss', seen: false, visited: false, blocks: [], pedestals: [], pickups: [] }; rooms.set(key(gx, gy), r); return r; };
  const neighbours = (x, y) => Object.values(DIRS).filter(([dx, dy]) => rooms.has(key(x + dx, y + dy))).length;
  // a free cell next to exactly one room
  const spots = () => { const out = []; for (const r of rooms.values()) for (const [dx, dy] of Object.values(DIRS)) { const x = r.gx + dx, y = r.gy + dy; if (!rooms.has(key(x, y)) && neighbours(x, y) === 1) out.push([x, y, r]); } return out; };

  const start = mk(0, 0, 'start');
  const want = Math.min(11, 5 + floorNum * 2 + rnd(2));
  while (rooms.size < want) { const s = spots(); if (!s.length) break; const [x, y] = pick(s); mk(x, y, 'normal'); }

  const far = r => Math.abs(r.gx) + Math.abs(r.gy);
  // boss: as far from the start as possible; treasure rooms: anywhere but beside the start or the boss
  let s = spots().filter(c => c[2] !== start).sort((a, b) => far({ gx: b[0], gy: b[1] }) - far({ gx: a[0], gy: a[1] }));
  const boss = mk(s[0][0], s[0][1], 'boss'); boss.boss = pick(BOSSES);
  for (let i = 0; i < 2; i++) {
    s = spots().filter(c => c[2].type === 'normal');
    if (s.length) mk(...pick(s).slice(0, 2), 'item');
  }
  for (const r of rooms.values()) for (const d in DIRS) { const o = rooms.get(key(r.gx + DIRS[d][0], r.gy + DIRS[d][1])); if (o) r.doors[d] = o; }
  for (const r of rooms.values()) if (r.type === 'normal') r.blocks = layout(W, H);
  return { rooms, start, boss };
}

// Blocks, as tile coordinates. Lanes to the doors and the middle stay clear.
function layout(W, H) {
  const cx = (W - 1) / 2, cy = (H - 1) / 2, out = new Set();
  const put = (i, j) => { if (i < 1 || j < 1 || i > W - 2 || j > H - 2) return; if (i === cx || j === cy) return; out.add(key(i, j)); };
  const sym = (i, j) => { put(i, j); put(W - 1 - i, j); put(i, H - 1 - j); put(W - 1 - i, H - 1 - j); };
  switch (rnd(7)) {
    case 0: break;
    case 1: sym(1, 1); sym(2, 1); sym(1, 2); break;
    case 2: sym(cx - 1, cy - 1); break;
    case 3: sym(cx - 2, cy - 2); sym(cx - 2, cy - 1); sym(cx - 1, cy - 2); break;
    case 4: for (let n = 4 + rnd(4); n--;) put(1 + rnd(W - 2), 1 + rnd(H - 2)); break;
    case 5: sym(2, 2); sym(cx - 1, 1); break;
    case 6: if (W > H) { sym(3, 1); sym(3, 2); } else { sym(1, 3); sym(2, 3); } break;
  }
  return [...out].map(k => { const [i, j] = k.split(',').map(Number); return { x: i - cx, z: j - cy }; });
}

// Which enemies show up in a room.
export function makeFormation(floorNum) {
  const pool = Object.keys(TYPES).filter(t => !TYPES[t].boss && !TYPES[t].rare && TYPES[t].floor <= floorNum);
  let budget = 3 + floorNum * 1.6 + Math.random() * 2;
  const out = [];
  const kinds = Math.random() < 0.35 ? [pick(pool)] : [pick(pool), pick(pool)];
  while (budget >= 1 && out.length < 9) {
    const t = kinds[out.length % kinds.length], c = TYPES[t].cost;
    if (c > budget) { if (budget >= 1) out.push('wobble'); budget -= 1; continue; }
    out.push(t); budget -= c;
  }
  // now and then, some of Friggle Fraggle's team turn up
  if (Math.random() < 0.08) out.splice(0, 2, Math.random() < 0.5 ? 'biggle' : 'tiggle', 'tiggle');
  return out;
}
