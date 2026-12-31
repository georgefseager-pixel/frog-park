// Builds the city, a tile at a time, away from the screen: real footprints and floors in, brick and slate out.
import earcut from '../lib/earcut.js';
import { get } from './net.js';
import { KINDS } from './kinds.js';

const words = new TextDecoder(), K = Object.fromEntries(KINDS.map((k, i) => [k, i]));
export const WIDE = 40075016.686 * Math.cos(51.5 * Math.PI / 180) / 2 ** 14;     // how many metres across a tile is
const S = 16;                                                         // positions are kept in sixteenths of a metre
const hash = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
const luck = s => { let n = s | 0; return () => hash(n = n + 0x6d2b79f5 | 0); };

function tile(buf) {                                                  // shapes and facts, by layer
  let i = 0; const dv = new DataView(buf.buffer, buf.byteOffset), v = () => { let n = 0, m = 1, c; do { c = buf[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; };
  const each = (end, fn) => { while (i < end) { const t = v(), f = Math.floor(t / 8), w = t & 7; if (w === 2) { const l = v(), e = i + l; fn(f, e); i = e; } else if (w === 0) fn(f, null, v()); else if (w === 1) { fn(f, null, dv.getFloat64(i, true)); i += 8; } else { fn(f, null, dv.getFloat32(i, true)); i += 4; } } };
  const str = e => { const s = words.decode(buf.subarray(i, e)); i = e; return s; }, out = {};
  each(buf.length, (f, e) => {
    if (f !== 3) return; let name = '', size = 4096; const keys = [], vals = [], feats = [];
    each(e, (f2, e2, c2) => {
      if (f2 === 1) name = str(e2); else if (f2 === 3) keys.push(str(e2)); else if (f2 === 5) size = c2;
      else if (f2 === 4) { let x; each(e2, (a, b, c) => { x = b !== null && b !== undefined ? str(b) : a === 6 ? (c % 2 ? -(c + 1) / 2 : c / 2) : c; }); vals.push(x); }
      else if (f2 === 2) { const q = { tags: [], at: 0, to: 0 }; each(e2, (a, b, c) => { if (a === 1) q.id = c; else if (a === 2) while (i < b) q.tags.push(v()); else if (a === 4) { q.at = i; q.to = b; } }); feats.push(q); }
    });
    if (!['bld', 'road', 'land'].includes(name)) return; const keep = i, m = WIDE / size, list = out[name] = [];
    for (const q of feats) {
      const p = {}; for (let k = 0; k < q.tags.length; k += 2) p[keys[q.tags[k]]] = vals[q.tags[k + 1]];
      i = q.at; let x = 0, y = 0, ring = null; const parts = [], d = n => n % 2 ? -(n + 1) / 2 : n / 2;
      while (i < q.to) { const c = v(), what = c & 7, many = Math.floor(c / 8); if (what === 7) continue; for (let k = 0; k < many; k++) { x += d(v()); y += d(v()); if (what === 1) parts.push(ring = []); ring.push([x * m, WIDE - y * m]); } }
      list.push({ id: q.id, p, parts });
    }
    i = keep;
  });
  return out;
}

const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [p, q] = r[j]; if (b > y !== q > y && x < (p - a) * (y - b) / (q - b) + a) c = !c; } return c; };
function tidy(r) {                                                    // no points that don't turn a corner
  const o = []; for (let i = 0; i < r.length; i++) { const a = o.length ? o[o.length - 1] : r[(i || r.length) - 1], b = r[i], c = r[(i + 1) % r.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < .25) continue; if (l > .01 && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l < .22) continue; o.push(b); }
  return o;
}

// What things are made of
const BRICK = ['#a88b67', '#b39672', '#9a7a58', '#a3644a', '#935a45', '#b0a08a', '#8b6a52', '#c4b79f', '#a98468'], STUCCO = ['#d8d0bf', '#cfc6b4', '#ddd6c8'], CONCRETE = ['#a9a69d', '#9c9a93', '#b5b0a4', '#8e8f8d'], STONE = ['#c2b79f', '#b5aa94', '#cabfa8'], GLASS = ['#7d8a90', '#8a959a', '#6f7d85'];
const SLATE = ['#585e66', '#4f545c', '#646870', '#5b5856'], CLAY = ['#8f5440', '#7d4a3a', '#97604a'], FLAT = ['#8b8a85', '#7c7b78', '#96938b', '#6f7072'];
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const CARS = ['#8d9194', '#3a4046', '#b9bab6', '#5a2f2b', '#2f3f55', '#6d7164', '#c4c0b4', '#22262a', '#7a4a34'].map(rgb);

class Mesh {
  constructor() { this.v = new Int16Array(1 << 16); this.n = 0; this.x = new Uint32Array(1 << 16); this.m = 0; }
  room(v, x) { while ((this.n + v) * 10 > this.v.length) { const a = new Int16Array(this.v.length * 2); a.set(this.v); this.v = a; } while (this.m + x > this.x.length) { const a = new Uint32Array(this.x.length * 2); a.set(this.x); this.x = a; } }
  // position ×3, which building | normal ×3, what it is | colour ×3, luck | windows across, floors up
  put(x, y, z, who, nx, ny, nz, what, c, r, u, w) { const i = this.n * 10, v = this.v, b = q => Math.round(q * 127) & 255; v[i] = Math.round(x * S); v[i + 1] = Math.round(y * S); v[i + 2] = Math.round(z * S); v[i + 3] = who; v[i + 4] = b(nx) | b(ny) << 8; v[i + 5] = b(nz) | what << 8; v[i + 6] = c[0] | c[1] << 8; v[i + 7] = c[2] | r << 8; v[i + 8] = Math.round(u * 64); v[i + 9] = Math.round(w * 64); return this.n++; }
  tri(a, b, c) { this.x[this.m++] = a; this.x[this.m++] = b; this.x[this.m++] = c; }
}
const WALL = 0, ROOF = 1, TOP = 2, BIT = 3;                           // what a surface is
function box(M, who, x, y, z, w, d, h, c, s, col, r) {                // a chimney, a tank, a tower. c, s: which way it faces
  M.room(20, 30); const P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l, a = M.put(p[0], p[1], z, who, nx, ny, 0, BIT, col, r, 0, 0); M.put(q[0], q[1], z, who, nx, ny, 0, BIT, col, r, 0, 0); M.put(q[0], q[1], z + h, who, nx, ny, 0, BIT, col, r, 0, 0); M.put(p[0], p[1], z + h, who, nx, ny, 0, BIT, col, r, 0, 0); M.tri(a, a + 1, a + 2); M.tri(a, a + 2, a + 3); }
  const a = M.n; for (const p of P) M.put(p[0], p[1], z + h, who, 0, 0, 1, BIT, col, r, 0, 0); M.tri(a, a + 1, a + 2); M.tri(a, a + 2, a + 3);
}

export const tall = (p, id) => { const k = KINDS[p.k], f = Math.max(1, p.f || 1); return k === 'outbuilding' ? 2.4 : f * (k === 'worship' || k === 'station' || k === 'landmark' ? 4.6 : k === 'industry' ? 4.2 : k === 'home' ? 2.75 : 3.3) + .5 + hash(id) * .7; };
function building(M, who, id, p, rings) {
  const R = luck(id), k = KINDS[p.k] || 'unknown', H = tall(p, id), f = Math.max(1, p.f || 1), outer = rings[0], A = Math.abs(area(outer)), pick = a => rgb(a[Math.floor(R() * a.length)]), r = Math.floor(R() * 255);
  const big = f > 6 || ['office', 'industry'].includes(k), wall = k === 'outbuilding' ? rgb('#7d6b56') : k === 'worship' || k === 'landmark' || k === 'civic' && A > 700 ? pick(STONE) : f > 9 ? pick(R() < .5 ? GLASS : CONCRETE) : big ? pick(R() < .4 ? BRICK : CONCRETE) : R() < .16 ? pick(STUCCO) : pick(BRICK);
  // Which way it runs: along its longest side
  let best = 0, dx = 1, dy = 0; for (let i = 0; i < outer.length; i++) { const a = outer[i], b = outer[(i + 1) % outer.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; dx = (b[0] - a[0]) / l; dy = (b[1] - a[1]) / l; } }
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, y] of outer) { const a = x * dx + y * dy, b = -x * dy + y * dx; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  if (a1 - a0 < b1 - b0) { [dx, dy] = [-dy, dx]; [a0, a1, b0, b1] = [b0, b1, -a1, -a0]; }
  if (k === 'home' && p.o < 7 && A < 110 && a1 - a0 < 16) { [dx, dy] = [-dy, dx]; [a0, a1, b0, b1] = [b0, b1, -a1, -a0]; }        // a terraced house: its roof runs on into next door's
  const long = a1 - a0, half = (b1 - b0) / 2, mid = (b0 + b1) / 2, full = A / Math.max(1, long * half * 2), ridge = rings.length === 1 && full > .58 && f <= 5 && half < 9.5 && half > .8 && (k === 'home' && (f <= 4 || R() < .5) || ['outbuilding', 'worship', 'farm'].includes(k) || ['eats', 'unknown', 'shop', 'food', 'learning', 'civic'].includes(k) && A < 420 && R() < .75);
  const steep = k === 'worship' ? 1.15 : k === 'outbuilding' ? .35 : .62 + R() * .16, rise = ridge ? Math.min(half * steep, k === 'worship' ? 9 : 3.8) : 0, off = ([x, y]) => -x * dy + y * dx - mid, lift = q => ridge ? H + rise * (1 - Math.min(1, Math.abs(off(q)) / half)) : H;
  const cover = ridge ? pick(k === 'outbuilding' ? FLAT : R() < .72 ? SLATE : CLAY) : pick(FLAT);
  // Walls
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, cells = k === 'outbuilding' || L < 1.7 ? 0 : Math.max(1, Math.round(L / (big ? 3.1 : 2.5))), oa = off(a), ob = off(b), pts = [[a, 0]];
    if (ridge && oa * ob < 0) { const t = oa / (oa - ob); pts.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], t]); } pts.push([b, 1]); M.room(pts.length * 2, pts.length * 6);
    for (let j = 0; j < pts.length - 1; j++) { const [q, t] = pts[j], [s, u] = pts[j + 1], z0 = lift(q), z1 = lift(s), i0 = M.put(q[0], q[1], 0, who, nx, ny, 0, WALL, wall, r, t * cells, 0); M.put(s[0], s[1], 0, who, nx, ny, 0, WALL, wall, r, u * cells, 0); M.put(s[0], s[1], z1, who, nx, ny, 0, WALL, wall, r, u * cells, f * z1 / H); M.put(q[0], q[1], z0, who, nx, ny, 0, WALL, wall, r, t * cells, f * z0 / H); M.tri(i0, i0 + 1, i0 + 2); M.tri(i0, i0 + 2, i0 + 3); }
  }
  const fill = (rs, what, n) => { const flat = [], holes = []; for (const q of rs) { if (flat.length) holes.push(flat.length / 2); for (const [x, y] of q) flat.push(x, y); } const t = earcut(flat, holes); M.room(flat.length / 2, t.length); const at = M.n; for (let i = 0; i < flat.length; i += 2) { const q = [flat[i], flat[i + 1]]; M.put(q[0], q[1], lift(q), who, ...n, what, cover, r, (q[0] * dx + q[1] * dy - a0), off(q)); } for (let i = 0; i < t.length; i += 3) M.tri(at + t[i], at + t[i + 1], at + t[i + 2]); };
  if (!ridge) {
    fill(rings, TOP, [0, 0, 1]);
    if (A > 160) for (let n = Math.min(5, 1 + Math.floor(A / 420)), g = 0; n && g < 14; g++) { const x = a0 + (.15 + R() * .7) * long, y = b0 + (.15 + R() * .7) * half * 2, q = [x * dx - y * dy, x * dy + y * dx], w = .7 + R() * 1.6; if (rings.every((c, i) => inside(c, ...q) !== i > 0) && [[w, w], [-w, w], [w, -w], [-w, -w]].every(([e, h]) => inside(outer, q[0] + e, q[1] + h))) { box(M, who, ...q, H, w, .6 + R() * 1.1, .8 + R() * 1.5, dx, dy, cover.map(c => Math.min(255, c * 1.12)), r); n--; } }
    return H;
  }
  const n = Math.hypot(rise, half); for (const side of [1, -1]) {
    const cut = []; for (let i = 0; i < outer.length; i++) { const a = outer[i], b = outer[(i + 1) % outer.length], oa = off(a) * side, ob = off(b) * side; if (oa >= 0) cut.push(a); if (oa * ob < 0) { const t = oa / (oa - ob); cut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    if (cut.length > 2) fill([cut], ROOF, [-dy * side * rise / n, dx * side * rise / n, half / n]);
  }
  const on = t => [(a0 + t) * dx - mid * dy, (a0 + t) * dy + mid * dx];
  if (k === 'home' || k === 'eats') { const pots = wall.map(c => c * .82), many = Math.max(1, Math.round(long / 6.2)); for (let i = 0; i < many; i++) { const q = on(many === 1 ? (r % 2 ? .75 : long - .75) : (i + .5) * long / many); if (inside(outer, ...q)) box(M, who, ...q, H + rise * .55, .34, .75, rise * .45 + 1.25, dx, dy, pots, r); } }
  if (k === 'worship' && A > 170) { const q = on(r % 2 ? 2.4 : long - 2.4), w = Math.min(2.8, half * .6), T = H * 1.15 + rise + 3; box(M, who, ...q, 0, w, w, T, dx, dy, wall, r); M.room(12, 12); const P = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => [q[0] + a * dx - b * dy, q[1] + a * dy + b * dx]); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = M.put(a[0], a[1], T, who, (b[1] - a[1]) / l * .95, -(b[0] - a[0]) / l * .95, .3, BIT, cover, r, 0, 0); M.put(b[0], b[1], T, who, (b[1] - a[1]) / l * .95, -(b[0] - a[0]) / l * .95, .3, BIT, cover, r, 0, 0); M.put(q[0], q[1], T + w * 4.4, who, (b[1] - a[1]) / l * .95, -(b[0] - a[0]) / l * .95, .3, BIT, cover, r, 0, 0); M.tri(at, at + 1, at + 2); } }
  return H + rise;
}

const CELLS = 4;                                                      // each tile's drawn in sixteen pieces, so what's out of sight costs nothing
async function make(tx, ty) {
  const raw = await get(`t/14/${tx}/${ty}.pbf.gz`); if (!raw) return null; const t = tile(new Uint8Array(raw)), M = new Mesh(), ids = [], tops = [], kinds = [], shapes = [], from = [0], pieces = [], cell = WIDE / CELLS, by = Array.from({ length: CELLS * CELLS }, () => []);
  for (const b of t.bld || []) {
    const parts = b.parts.map(tidy).filter(r => r.length > 2); if (!parts.length) continue; parts.sort((p, q) => Math.abs(area(q)) - Math.abs(area(p))); if (Math.abs(area(parts[0])) < 3) continue;
    const c = parts[0].reduce((s, q) => [s[0] + q[0] / parts[0].length, s[1] + q[1] / parts[0].length], [0, 0]); if (c[0] < 0 || c[1] < 0 || c[0] >= WIDE || c[1] >= WIDE) continue;              // the next tile has it
    if (area(parts[0]) < 0) parts[0].reverse(); const holes = parts.slice(1).filter(r => inside(parts[0], ...r[0])).map(r => area(r) > 0 ? r.reverse() : r); by[Math.floor(c[0] / cell) + Math.floor(c[1] / cell) * CELLS].push([b, [parts[0], ...holes]]);
  }
  by.forEach((list, i) => { const at = M.m; let top = 0; for (const [b, rings] of list) { const h = building(M, ids.length, b.id, b.p, rings); top = Math.max(top, h); ids.push(b.id); tops.push(h); kinds.push(b.p.k || 0); for (const [x, y] of rings[0]) shapes.push(x, y); from.push(shapes.length / 2); } pieces.push([i % CELLS * cell, Math.floor(i / CELLS) * cell, cell, top, at, M.m - at]); });
  // Cars left where they stopped, and trees
  const boxes = [], trees = [], R = luck(tx * 7919 + ty), clear = (x, y) => { const g = by[Math.floor(x / cell) + Math.floor(y / cell) * CELLS]; return x > 0 && y > 0 && x < WIDE && y < WIDE && g && !g.some(([, [r]]) => Math.abs(r[0][0] - x) < 120 && Math.abs(r[0][1] - y) < 120 && inside(r, x, y)); };
  const HALF = { a: 5.4, b: 4.8, c: 4, d: 2.9, m: 7 };
  const roads = (t.road || []).filter(r => HALF[r.p.c]);
  for (const r of roads) for (const line of r.parts) { const w = HALF[r.p.c]; let gap = 4 + R() * 26; for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let d = gap; for (; d < l; d += 7 + R() * R() * 95) {
    const side = R() < .5 ? 1 : -1, mess = R() < .22, o = mess ? (R() - .5) * w * 1.3 : side * (w - 1), x = a[0] + ux * d + uy * o, y = a[1] + uy * d - ux * o; if (!(x > 0 && y > 0 && x < WIDE && y < WIDE) || !clear(x, y)) continue; const yaw = Math.atan2(uy, ux) + (mess ? (R() - .5) * 2.4 : (R() - .5) * .08), c = CARS[Math.floor(R() * CARS.length)], van = R() < .14, burnt = R() < .1, col = burnt ? [38, 32, 30] : c;
    boxes.push(x, y, .28, yaw, van ? 2.5 : 2.05, .9, van ? .75 : .52, ...col, x, y, van ? 1.3 : .95, yaw, van ? 1.75 : 1.05, .82, van ? 1 : .5, ...(burnt ? [26, 22, 21] : [38, 46, 52])); } gap = d - l; } }
  for (const r of roads) if (r.p.c === 'd' || r.p.c === 'c') for (const line of r.parts) { let gap = R() * 30; for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = gap; for (; d < l; d += 12 + R() * 34) { if (R() < .45) continue; const side = R() < .5 ? 1 : -1, o = side * (HALF[r.p.c] + 1.9), x = a[0] + (b[0] - a[0]) / l * d + (b[1] - a[1]) / l * o, y = a[1] + (b[1] - a[1]) / l * d - (b[0] - a[0]) / l * o; if (clear(x, y)) trees.push(x, y, 1.7 + R() * 1.7, R()); } gap = d - l; } }
  const thick = { w: 95, g: 480, c: 330, a: 700, s: 1500, h: 1100, f: 2600 }; for (const g of t.land || []) { const n = thick[g.p.c]; if (!n) continue; for (const ring of g.parts) { if (ring.length < 3) continue; const A = area(ring); if (A > 0) continue; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (const [x, y] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(WIDE, x1); y1 = Math.min(WIDE, y1); const many = Math.min(900, (x1 - x0) * (y1 - y0) / n); for (let i = 0; i < many; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (inside(ring, x, y) && clear(x, y)) trees.push(x, y, 2 + R() * 2.6, R()); } } }
  const v = M.v.slice(0, M.n * 10), x = M.x.slice(0, M.m); return { tx, ty, v, x, pieces, ids: Float64Array.from(ids), tops: Float32Array.from(tops), kinds: Uint8Array.from(kinds), shapes: Float32Array.from(shapes), from: Uint32Array.from(from), boxes: Float32Array.from(boxes), trees: Float32Array.from(trees) };
}
if (typeof self !== 'undefined' && self.postMessage && typeof window === 'undefined') self.onmessage = async e => { const { n, tx, ty } = e.data; try { const r = await make(tx, ty); self.postMessage({ n, r }, r ? [r.v.buffer, r.x.buffer, r.shapes.buffer, r.boxes.buffer, r.trees.buffer] : []); } catch (err) { self.postMessage({ n, bad: err.message }); } };
export { make };
