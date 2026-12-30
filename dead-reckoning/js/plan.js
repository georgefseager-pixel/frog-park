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
export function layout(ring, floor, from, seed) {
  const f = rand(seed), { poly, H, from: near } = upright(ring, from), whole = area(poly), want = floor < 60 ? 2 : floor < 130 ? 3 : floor < 260 ? 4 : floor < 700 ? 5 : floor < 1600 ? 6 : floor < 4000 ? 7 : 8;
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
