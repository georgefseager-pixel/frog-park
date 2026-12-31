// Turns a real building's outline into a floor plan: rooms, the doors between them, and the ways out.
import { rand } from './game/stock.js';

const area = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2, r1 = v => Math.round(v * 10) / 10;
const inside = (p, x, y) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) o = !o; } return o; };
function clip(poly, [x0, y0, x1, y1]) {                               // what's left of a shape inside a box
  for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const out = [], ok = q => (q[k] - v) * s >= 0; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], t = (v - a[k]) / (b[k] - a[k]); if (ok(a)) out.push(a); if (ok(a) !== ok(b)) out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); }); poly = out; if (poly.length < 3) return []; }
  return poly;
}
// Stood upright and stretched to a sensible shape: 100 wide, up to 130 tall. `from` is where they've come from
export function upright(ring, from) {
  let far = 0, turn = 0; ring.forEach(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], l = Math.hypot(a - x, b - y); if (l > far) { far = l; turn = Math.atan2(b - y, a - x); } });
  const spin = t => ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)], box = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  let t = Math.PI / 2 - turn, p = ring.map(spin(t)), b = box(p); if (b[2] - b[0] > b[3] - b[1]) { t += Math.PI / 2; p = ring.map(spin(t)); b = box(p); }
  let f = spin(t)(from); if (f[1] > (b[1] + b[3]) / 2) { t += Math.PI; p = ring.map(spin(t)); b = box(p); f = spin(t)(from); }      // the way in is at the bottom
  const w = b[2] - b[0] || 1, h = b[3] - b[1] || 1, H = Math.max(100, Math.min(128, 100 * h / w)), m = ([x, y]) => [r1((x - b[0]) / w * 100), r1(H - (y - b[1]) / h * H)];
  return { poly: p.map(m), H, from: m(f) };
}
const count = floor => floor < 60 ? 2 : floor < 130 ? 3 : floor < 260 ? 4 : floor < 700 ? 5 : floor < 1600 ? 6 : floor < 4000 ? 7 : 8;

/* George: "Sometimes house layouts result in very weirdly shaped or distorted rooms." Real outlines have bay windows, wedges and zigzags in them, and slicing one up gives slivers. So every room is a proper rectangle, and out of a couple of hundred ways of dividing it up, this takes the one that comes nearest to the real shape. An L is still an L */
const SIDE = 24, TRIES = 220;
export function layout(ring, floor, from, seed) {
  const f = rand(seed), { poly, H, from: near } = upright(ring, from), want = count(floor), n = 40, sum = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) sum[j + 1][i + 1] = sum[j][i + 1] + sum[j + 1][i] - sum[j][i] + (inside(poly, (i + .5) * 100 / n, (j + .5) * H / n) ? 1 : 0);
  const at_ = (x, y) => { const u = Math.max(0, Math.min(n, x * n / 100)), v = Math.max(0, Math.min(n, y * n / H)), i = Math.min(n - 1, Math.floor(u)), j = Math.min(n - 1, Math.floor(v)), a = u - i, b = v - j; return (sum[j][i] * (1 - a) + sum[j][i + 1] * a) * (1 - b) + (sum[j + 1][i] * (1 - a) + sum[j + 1][i + 1] * a) * b; };
  const has = ([x0, y0, x1, y1]) => (at_(x1, y1) - at_(x0, y1) - at_(x1, y0) + at_(x0, y0)) * (100 * H) / (n * n), size = c => (c[2] - c[0]) * (c[3] - c[1]), whole = has([0, 0, 100, H]) || 1, corners = [0, 1].map(k => [...new Set(poly.map(q => Math.round(q[k])))]);
  const wall = (a, b) => { for (const [k, o] of [[0, 1], [1, 0]]) for (const [p, q] of [[a, b], [b, a]]) if (Math.abs(p[k + 2] - q[k]) < .05) { const lo = Math.max(p[o], q[o]), hi = Math.min(p[o + 2], q[o + 2]); if (hi - lo >= 13) return { k, v: q[k], lo, hi }; } return null; };
  let best = null; for (let t = 0; t < TRIES; t++) {
    let cells = [[0, 0, 100, H]], out = []; for (let k = 0; k < 16; k++) {
      const c = cells.filter(c => c[2] - c[0] >= SIDE * 2 || c[3] - c[1] >= SIDE * 2).sort((a, b) => { const w = c => { const h = has(c), s = size(c); return s + 3 * Math.min(h, s - h); }; return w(b) - w(a); })[f() < .8 ? 0 : 1]; if (!c) break;
      const need = cells.filter(c => has(c) > size(c) * .5).length; if (need >= want && (need > want || f() < .75)) break;
      const w = c[2] - c[0], h = c[3] - c[1], k_ = w < SIDE * 2 ? 1 : h < SIDE * 2 ? 0 : f() < w / (w + h) + (w > h ? .2 : -.2) ? 0 : 1, lo = c[k_] + SIDE, hi = c[k_ + 2] - SIDE, snug = corners[k_].filter(v => v > lo && v < hi), v = snug.length && f() < .6 ? snug[Math.floor(f() * snug.length)] : r1(lo + (hi - lo) * (.2 + f() * .6)), a = [...c], b = [...c]; a[k_ + 2] = v; b[k_] = v; cells.splice(cells.indexOf(c), 1, a, b);
    }
    out = cells.filter(c => has(c) > size(c) * .5); if (!out.length) continue; const seen = new Set([0]), todo = [0]; while (todo.length) { const i = todo.pop(); out.forEach((c, j) => { if (!seen.has(j) && wall(out[i], c)) { seen.add(j); todo.push(j); } }); }
    const off = out.reduce((s, c) => s + size(c) - has(c), 0) + whole - out.reduce((s, c) => s + has(c), 0), S = out.map(size), long = out.reduce((s, c) => { const w = c[2] - c[0], h = c[3] - c[1]; return s + Math.max(0, Math.max(w / h, h / w) - 1.7); }, 0), v = off / whole + long * .16 + Math.abs(out.length - want) * .1 + Math.max(0, Math.max(...S) / Math.min(...S) - 3.5) * .03 + (seen.size < out.length ? 9 : 0);
    if (best && v >= best.v) continue; const o = trace(out); if (o) best = { v, out, o };
  }
  if (!best) { const c = [0, 0, 100, H]; best = { out: [[0, 0, 100, r1(H * .5)], [0, r1(H * .5), 100, H]], o: trace([c]) }; }
  const rooms = best.out.map(c => ({ c: c.map(r1), p: [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], a: size(c) })), links = []; rooms.forEach((a, i) => rooms.forEach((b, j) => { const w = j > i && wall(best.out[i], best.out[j]); if (w) { const s = w.lo + (w.hi - w.lo) * (.4 + f() * .2); links.push({ a: i, b: j, at: w.k ? [r1(s), r1(w.v)] : [r1(w.v), r1(s)], side: w.k ? 'h' : 'v' }); } }));
  // Ways out: each room's own bit of the outside wall, so a front door's never half in one room and half in the next
  const edges = []; rooms.forEach((r, i) => { const [x0, y0, x1, y1] = r.c; for (const [k, v, lo, hi, out] of [[1, y0, x0, x1, [0, -1]], [1, y1, x0, x1, [0, 1]], [0, x0, y0, y1, [-1, 0]], [0, x1, y0, y1, [1, 0]]]) { let free = [[lo, hi]]; rooms.forEach((q, j) => { if (j === i || Math.abs(q.c[out[0] + out[1] > 0 ? k : k + 2] - v) > .05) return; const a = q.c[1 - k], b = q.c[3 - k]; free = free.flatMap(([s, e]) => b <= s || a >= e ? [[s, e]] : [[s, Math.min(e, a)], [Math.max(s, b), e]].filter(([s, e]) => e - s > 1)); }); for (const [s, e] of free) if (e - s > 12) { const m = (s + e) / 2; edges.push({ at: k ? [m, v] : [v, m], out, room: i, l: e - s }); } } });
  const bottom = edges.filter(e => e.out[1] > .5).sort((a, b) => Math.hypot(a.at[0] - 50, a.at[1] - H) - a.l * .5 - Math.hypot(b.at[0] - 50, b.at[1] - H) + b.l * .5)[0] || edges[0];
  const far = new Map([[bottom.room, 0]]), todo = [bottom.room]; while (todo.length) { const n = todo.shift(); for (const l of links) { const o = l.a === n ? l.b : l.b === n ? l.a : -1; if (o >= 0 && !far.has(o)) { far.set(o, far.get(n) + 1); todo.push(o); } } }
  const exits = [bottom]; if (rooms.length >= 4) { const b = edges.filter(e => e !== bottom && far.get(e.room) >= 2 && e.room !== bottom.room).sort((a, b) => far.get(b.room) - far.get(a.room) || b.l - a.l)[0]; if (b) exits.push(b); }
  const total = rooms.reduce((s, r) => s + r.a, 0); return { H: r1(H), poly: best.o, from: near, rooms: rooms.map((r, i) => ({ p: r.p.map(q => q.map(r1)), box: r.c, at: [r1((r.c[0] + r.c[2]) / 2), r1((r.c[1] + r.c[3]) / 2)], far: far.get(i) ?? 9, size: r.a / total })), links, exits: exits.map((e, i) => ({ at: e.at.map(r1), out: e.out, room: e.room, back: i > 0 })) };
}
// The outside of a lot of rectangles put together, as one line. Nothing, if there's a hole in the middle
function trace(cells) {
  const X = [...new Set(cells.flatMap(c => [c[0], c[2]]))].sort((a, b) => a - b), Y = [...new Set(cells.flatMap(c => [c[1], c[3]]))].sort((a, b) => a - b), on = (i, j) => i >= 0 && j >= 0 && i < X.length - 1 && j < Y.length - 1 && cells.some(c => c[0] <= X[i] && c[2] >= X[i + 1] && c[1] <= Y[j] && c[3] >= Y[j + 1]), next = new Map(), key = (i, j) => i + ',' + j;
  for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) if (on(i, j)) for (const [a, b, c, d, u, v] of [[i, j, i + 1, j, 0, -1], [i + 1, j, i + 1, j + 1, 1, 0], [i + 1, j + 1, i, j + 1, 0, 1], [i, j + 1, i, j, -1, 0]]) if (!on(i + u, j + v)) { if (next.has(key(a, b))) return null; next.set(key(a, b), [c, d]); }
  const start = [...next.keys()][0], ring = []; let at = start; do { const [i, j] = next.get(at); ring.push([X[i], Y[j]]); at = key(i, j); } while (at !== start && ring.length < 400); if (ring.length !== next.size) return null;
  return ring.filter(([x, y], i) => { const [a, b] = ring[(i || ring.length) - 1], [c, d] = ring[(i + 1) % ring.length]; return !(a === x && x === c || b === y && y === d); }).map(q => q.map(r1));
}
// How it was done before. Only for buildings somebody went into back then, so they're still as they left them
export function sliced(ring, floor, from, seed) {
  const f = rand(seed), { poly, H, from: near } = upright(ring, from), whole = area(poly), want = count(floor);
  let cells = [[0, 0, 100, H]]; const left = c => { const q = clip(poly, c); return q.length ? area(q) : 0; };
  for (let k = 0; k < 24 && cells.length < want + 2; k++) {
    cells.sort((a, b) => left(b) - left(a)); const c = cells[0], [x0, y0, x1, y1] = c, wide = x1 - x0 > (y1 - y0) * (.8 + f() * .4), at = .4 + f() * .2; if (cells.length >= want && left(c) < whole / want * 1.5) break;
    const cut = wide ? r1(x0 + (x1 - x0) * at) : r1(y0 + (y1 - y0) * at); cells.splice(0, 1, wide ? [x0, y0, cut, y1] : [x0, y0, x1, cut], wide ? [cut, y0, x1, y1] : [x0, cut, x1, y1]);
  }
  let rooms = cells.map(c => { const p = clip(poly, c); return { c, p, a: p.length ? area(p) : 0 }; }).filter(r => r.a > whole / want * .22).slice(0, 9);
  if (!rooms.length) rooms = [{ c: [0, 0, 100, H], p: poly, a: whole }];
  const links = []; rooms.forEach((a, i) => rooms.forEach((b, j) => {                     // a door halfway along whatever wall they share
    if (j <= i) return; for (const [k, o] of [[0, 1], [1, 0]]) for (const [p, q] of [[a, b], [b, a]]) if (Math.abs(p.c[k + 2] - q.c[k]) < .05) {
      const lo = Math.max(p.c[o], q.c[o]), hi = Math.min(p.c[o + 2], q.c[o + 2]), v = q.c[k]; let run = 0, best = null; for (let s = lo + 1; s <= hi; s += 1) { const [x, y] = k ? [s, v] : [v, s], on = inside(poly, x - .6, y - .6) && inside(poly, x + .6, y + .6); run = on ? run + 1 : 0; if (on && (!best || run > best[0])) best = [run, s]; }
      if (best && best[0] >= 12) { const s = best[1] - best[0] / 2; links.push({ a: i, b: j, at: k ? [r1(s), r1(v)] : [r1(v), r1(s)], side: k ? 'h' : 'v' }); }
    }
  }));
  // Ways out: the front, and a back door as far from it as there is
  const mid = r => { const x = r.p.reduce((s, q) => s + q[0], 0) / r.p.length, y = r.p.reduce((s, q) => s + q[1], 0) / r.p.length, c = [(r.c[0] + r.c[2]) / 2, (r.c[1] + r.c[3]) / 2]; return inside(r.p, ...c) ? c : [x, y]; };
  const edges = []; poly.forEach(([x, y], i) => { const [a, b] = poly[(i + 1) % poly.length], l = Math.hypot(a - x, b - y); if (l > 9) { const m = [(x + a) / 2, (y + b) / 2], n = [(b - y) / l, (x - a) / l], out = inside(poly, m[0] + n[0], m[1] + n[1]) ? [-n[0], -n[1]] : n; let room = -1, d = 1e9; rooms.forEach((r, k) => { const c = [Math.max(r.c[0], Math.min(r.c[2], m[0])), Math.max(r.c[1], Math.min(r.c[3], m[1]))], e = Math.hypot(c[0] - m[0], c[1] - m[1]); if (e < d) { d = e; room = k; } }); if (d < 4) edges.push({ at: m, out, room, l }); } });
  const bottom = edges.filter(e => e.out[1] > .5).sort((a, b) => Math.hypot(a.at[0] - 50, a.at[1] - H) - a.l * .5 - Math.hypot(b.at[0] - 50, b.at[1] - H) + b.l * .5)[0] || edges.sort((a, b) => b.at[1] - a.at[1])[0] || { at: [50, H], out: [0, 1], room: 0 };
  const far = new Map([[bottom.room, 0]]), todo = [bottom.room]; while (todo.length) { const n = todo.shift(); for (const l of links) { const o = l.a === n ? l.b : l.b === n ? l.a : -1; if (o >= 0 && !far.has(o)) { far.set(o, far.get(n) + 1); todo.push(o); } } }
  const keep = rooms.map((_, i) => i).filter(i => far.has(i)), id = new Map(keep.map((o, i) => [o, i])), exits = [bottom]; if (keep.length >= 4) { const b = edges.filter(e => e !== bottom && far.get(e.room) >= 2 && e.room !== bottom.room).sort((a, b) => far.get(b.room) - far.get(a.room) || b.l - a.l)[0]; if (b) exits.push(b); }
  return { H: r1(H), poly, from: near, rooms: keep.map(i => { const r = rooms[i], [x, y] = mid(r); return { p: r.p.map(q => q.map(r1)), box: r.c.map(r1), at: [r1(x), r1(y)], far: far.get(i), size: r.a / whole }; }), links: links.filter(l => id.has(l.a) && id.has(l.b)).map(l => ({ ...l, a: id.get(l.a), b: id.get(l.b) })), exits: exits.map((e, i) => ({ at: e.at.map(r1), out: e.out.map(r1), room: id.get(e.room), back: i > 0 })) };
}
// When the shape hasn't come: a plain box of the right size
export const box = s => { const w = Math.sqrt(s.area * .7), h = s.area / w; return [[s.x - w / 2, s.y - h / 2], [s.x + w / 2, s.y - h / 2], [s.x + w / 2, s.y + h / 2], [s.x - w / 2, s.y + h / 2]]; };
