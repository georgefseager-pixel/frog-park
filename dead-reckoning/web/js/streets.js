// The street network: which way people walk. Loaded in 2 km squares as needed (format in tools/streets.py).
import { get } from './net.js';

const CELL = 2000, HASH = 80;
const loaded = new Map(), nodes = new Map(), edges = [], links = [], bins = new Map();
export const NONE = 0, SIDE = 1, THROUGH = 2, MAIN = 3;

function parse(buf) {
  const b = new Uint8Array(buf), dec = new TextDecoder(); let i = 0;
  const v = () => { let n = 0, m = 1, c; do { c = b[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; };
  const z = () => { const n = v(); return n % 2 ? -(n + 1) / 2 : n / 2; };
  const names = ['']; for (let k = v(); k > 0; k--) { const l = v(); names.push(dec.decode(b.subarray(i, i + l))); i += l; }
  while (i < b.length) {
    const name = names[v()], h = v(), cls = h >> 6, n = (h & 63) || v(), p = new Float64Array(n * 2);
    let x = v(), y = v(); p[0] = x / 2; p[1] = y / 2;
    const from = node(x, y); let len = 0;
    for (let k = 1; k < n; k++) { const dx = z(), dy = z(); x += dx; y += dy; len += Math.hypot(dx, dy) / 2; p[k * 2] = x / 2; p[k * 2 + 1] = y / 2; }
    const e = { a: from, b: node(x, y), len, cls, name, p }, id = edges.push(e) - 1;
    links[e.a].push(id); if (e.b !== e.a) links[e.b].push(id);
    const seen = new Set();
    for (let k = 0; k < n - 1; k++) {                              // file under every small square it passes through
      const ax = p[k * 2], ay = p[k * 2 + 1], bx = p[k * 2 + 2], by = p[k * 2 + 3], s = Math.ceil(Math.hypot(bx - ax, by - ay) / 40) || 1;
      for (let q = 0; q <= s; q++) { const g = Math.floor((ax + (bx - ax) * q / s) / HASH) * 4096 + Math.floor((ay + (by - ay) * q / s) / HASH); if (!seen.has(g)) { seen.add(g); bins.get(g)?.push(id) || bins.set(g, [id]); } }
    }
  }
}
function node(x, y) { const k = x * 1048576 + y; let i = nodes.get(k); if (i === undefined) { i = links.push([]) - 1; nodes.set(k, i); at.push(x / 2, y / 2); } return i; }
const at = [];
export const net = { at, edges, links, bins, HASH, node: (x, y) => nodes.get(Math.round(x * 2) * 1048576 + Math.round(y * 2)) };

export async function load(x0, y0, x1, y1) {
  const jobs = [];
  for (let c = Math.floor(x0 / CELL); c <= Math.floor(x1 / CELL); c++) for (let r = Math.floor(y0 / CELL); r <= Math.floor(y1 / CELL); r++) {
    const k = c + '-' + r;
    if (!loaded.has(k)) loaded.set(k, get(`streets-1/${k}.bin.gz`).then(b => b && parse(b)).catch(e => { loaded.delete(k); throw e; }));
    jobs.push(loaded.get(k));
  }
  await Promise.all(jobs);
}

// The nearest point on any street
export function snap(x, y) {
  let best = null, d = Infinity;
  for (let r = 1; r <= 12; r++) {
    const cx = Math.floor(x / HASH), cy = Math.floor(y / HASH);
    for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) {
      if (r > 1 && Math.max(Math.abs(i - cx), Math.abs(j - cy)) < r) continue;
      for (const id of bins.get(i * 4096 + j) || []) {
        const e = edges[id], p = e.p; let run = 0;
        for (let k = 0; k < p.length - 2; k += 2) {
          const ax = p[k], ay = p[k + 1], dx = p[k + 2] - ax, dy = p[k + 3] - ay, l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), px = ax + dx * t, py = ay + dy * t, q = Math.hypot(px - x, py - y);
          if (q < d) { d = q; best = { id, k, x: px, y: py, along: run + l * t }; }
          run += l;
        }
      }
    }
    if (best && d < (r - .5) * HASH) break;
  }
  return best;
}

// Quiet keeps to back streets and away from crowds. Fast takes the main roads.
const COST = { quiet: [.95, 1, 1.5, 2.3], fast: [1.15, 1.05, .95, .9], haul: [1.4, 1, 1.1, 1.3] };      // nobody pushes a piano across a park

export async function route(from, to, mode, crowd, more, part) {
  const m = 700; await load(Math.min(from.x, to.x) - m, Math.min(from.y, to.y) - m, Math.max(from.x, to.x) + m, Math.max(from.y, to.y) + m);
  return way(from, to, mode, crowd, more, part);
}
// The same, for streets already loaded. `more(edge id)` makes a street dearer, or closed if it says Infinity. `part(points)` does it for the bit of street at either end
export function way(from, to, mode, crowd, more, part = () => 1) {
  const A = snap(from.x, from.y), B = snap(to.x, to.y); if (!A || !B) return null;
  const w = COST[mode], own = e => e.w?.[mode] ?? ((e.w ||= {})[mode] = e.len * w[e.cls] * (mode === 'quiet' ? 1 + 1.6 * crowd(e.p[0], e.p[1]) : 1)), cost = more ? (e, id) => own(e) * more(id) : own, low = Math.min(...w);
  const ea = edges[A.id], eb = edges[B.id], best = new Map(), came = new Map(), done = new Set(), heap = [];
  const h = n => Math.hypot(at[n * 2] - B.x, at[n * 2 + 1] - B.y) * low;
  const push = (n, g, via) => { if (g >= (best.get(n) ?? Infinity)) return; best.set(n, g); came.set(n, via); add(heap, [g + h(n), n]); };
  if (A.id === B.id) return finish(slice(ea.p, A, B), ea.name, ea.cls);
  const end_ = (n, c, k) => { if (k < Infinity) push(n, c * k, null); }, to_ = { [eb.b]: part(slice(eb.p, B, null)), [eb.a]: part(slice(eb.p, null, B)) };
  end_(ea.a, own(ea) * A.along / (ea.len || 1), part(slice(ea.p, null, A))); end_(ea.b, own(ea) * (1 - A.along / (ea.len || 1)), part(slice(ea.p, A, null)));
  let end = null, total = Infinity;
  while (heap.length) {
    const [f, n] = take(heap); if (f >= total) break; if (done.has(n)) continue; done.add(n);
    const g = best.get(n);
    if (n === eb.a || n === eb.b) { const t = g + (to_[n] === Infinity ? Infinity : own(eb) * to_[n] * (n === eb.a ? B.along : eb.len - B.along) / (eb.len || 1)); if (t < total) { total = t; end = n; } }
    for (const id of links[n]) { const e = edges[id], o = e.a === n ? e.b : e.a; if (!done.has(o)) { const c = cost(e, id); if (c < Infinity) push(o, g + c, [n, id]); } }
  }
  if (end === null) return null;
  const parts = []; let n = end;
  while (came.get(n)) { const [p, id] = came.get(n), e = edges[id]; parts.unshift([e.a === p && e.b === n ? [...e.p] : flip(e.p), e.name, e.cls]); n = p; }
  parts.unshift([n === ea.a ? flip(slice(ea.p, null, A)) : slice(ea.p, A, null), ea.name, ea.cls]);
  parts.push([end === eb.a ? slice(eb.p, null, B) : flip(slice(eb.p, B, null)), eb.name, eb.cls]);
  return finish(...parts.reduce((o, p) => { o[0].push(p); return o; }, [[]]));

  function finish(p, name, cls) {                                  // one line from door to door, with the street names met on the way
    const list = Array.isArray(p[0]) ? p : [[p, name, cls]], pts = [[r1(from.x), r1(from.y)]], names = []; let len = 0, main = 0;
    for (const [q, nm, c] of list) { const s = len; for (let i = 0; i < q.length; i += 2) step(q[i], q[i + 1]); if (nm && names.at(-1)?.[1] !== nm) names.push([Math.round(s), nm]); if (c >= THROUGH) main += len - s; }
    step(to.x, to.y); return { pts, len: Math.round(len), main: len ? main / len : 0, names };
    function step(x, y) { const l = pts.at(-1), d = Math.hypot(x - l[0], y - l[1]); if (d < .5) return; len += d; pts.push([r1(x), r1(y)]); }
  }
}
const r1 = v => Math.round(v * 2) / 2;
function flip(p) { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; }
function slice(p, a, b) {                                         // part of a street, from point a to point b (either way round)
  if (a && b && a.along > b.along) return flip(slice(p, b, a));
  const o = a ? [a.x, a.y] : [p[0], p[1]];
  for (let k = a ? a.k + 2 : 2; k < (b ? b.k + 2 : p.length); k += 2) o.push(p[k], p[k + 1]);
  if (b) o.push(b.x, b.y);
  return o;
}
// Part of a street as points, from one distance along it to another, either way round
export function stretch(id, a, b) {
  const p = edges[id].p, at = d => { let run = 0; for (let k = 0; k < p.length - 2; k += 2) { const dx = p[k + 2] - p[k], dy = p[k + 3] - p[k + 1], l = Math.hypot(dx, dy); if (run + l >= d || k === p.length - 4) { const t = l ? Math.max(0, Math.min(1, (d - run) / l)) : 0; return { k, along: d, x: p[k] + dx * t, y: p[k + 1] + dy * t }; } run += l; } };
  const q = a <= .01 && b >= edges[id].len - .01 ? p : b <= .01 && a >= edges[id].len - .01 ? flip(p) : slice(p, at(a), at(b)), o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o;
}
function add(h, v) { let i = h.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function take(h) { const top = h[0], v = h.pop(); if (h.length) { h[0] = v; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } } return top; }

// Where someone is, a given distance along a route, and which street that's on
export const along = (rt, d) => bend(rt, d).slice(0, 2);
// The same, and which bend they've got to. Kept apart: that number once got passed on as how far they could see, and as how loud a gun is
export function bend(rt, d) {
  let left = d;
  for (let i = 1; i < rt.pts.length; i++) { const [ax, ay] = rt.pts[i - 1], [bx, by] = rt.pts[i], l = Math.hypot(bx - ax, by - ay); if (left <= l) { const t = l ? left / l : 0; return [ax + (bx - ax) * t, ay + (by - ay) * t, i]; } left -= l; }
  return [...rt.pts.at(-1), rt.pts.length - 1];
}
export const streetAt = (rt, d) => rt.names.filter(n => n[0] <= d + 5).at(-1)?.[1] || rt.names[0]?.[1] || '';
export const turned = rt => { const pts = [...rt.pts].reverse(); return { pts, len: rt.len, main: rt.main, names: rt.names.map((n, i, a) => [rt.len - (a[i + 1]?.[0] ?? rt.len), n[1]]).reverse() }; };
export function cut(rt, d) {                                      // the part already walked
  const [x, y, i] = bend(rt, d); return { pts: [...rt.pts.slice(0, i), [x, y]], len: d, main: rt.main, names: rt.names.filter(n => n[0] <= d) };
}
