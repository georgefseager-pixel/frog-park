// Holding ground: barricades across real streets, and what's shut in behind them. No screen in here.
import { net, snap, way } from './streets.js';

export const WIDTH = [8, 15, 20, 28], MATERIALS = [2, 4, 5, 8], WORK = [1.5, 2.5, 3.5, 5];      // by street: path, side street, through road, main road
const FAR = 650, LONGEST = 14000;                                     // a ring bigger than this isn't a ring

/* A barricade is a line across the street. It stops every street and path it crosses */
export function across(id, d) {
  const e = net.edges[id], p = e.p; let run = 0;
  for (let k = 0; k < p.length - 2; k += 2) {
    const dx = p[k + 2] - p[k], dy = p[k + 3] - p[k + 1], l = Math.hypot(dx, dy);
    if (run + l >= d || k === p.length - 4) { const t = l ? Math.min(1, (d - run) / l) : 0, x = p[k] + dx * t, y = p[k + 1] + dy * t, h = WIDTH[e.cls] / 2 / (l || 1), r = v => Math.round(v * 10) / 10; return { at: [r(x), r(y)], a: [r(x - dy * h), r(y + dx * h)], b: [r(x + dy * h), r(y - dx * h)], st: e.name, cls: e.cls }; }
    run += l;
  }
}
export function nearby(x, y, r = 1) { const s = new Set(), H = net.HASH, cx = Math.floor(x / H), cy = Math.floor(y / H); for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) for (const id of net.bins.get(i * 4096 + j) || []) s.add(id); return s; }
export function crossed(w) {                                         // [street, how far along it]
  const out = [], [ax, ay] = w.a, bx = w.b[0] - ax, by = w.b[1] - ay;
  for (const id of nearby(...w.at)) {
    const p = net.edges[id].p; let run = 0;
    for (let k = 0; k < p.length - 2; k += 2) {
      const dx = p[k + 2] - p[k], dy = p[k + 3] - p[k + 1], l = Math.hypot(dx, dy), q = bx * dy - by * dx;
      if (q) { const t = ((p[k] - ax) * dy - (p[k + 1] - ay) * dx) / q, u = ((p[k] - ax) * by - (p[k + 1] - ay) * bx) / q; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out.push([id, run + u * l]); }
      run += l;
    }
  }
  return out;
}
const memo = new WeakMap(), cutsOf = w => { const m = memo.get(w); if (m && m.n === net.edges.length) return m.c; const c = crossed(w); memo.set(w, { n: net.edges.length, c }); return c; };      // streets are numbered as they load, so this can't be saved
export function shut(walls) { const m = new Map(); for (const w of walls) for (const [id, d] of cutsOf(w)) m.get(id)?.push(d) || m.set(id, [d]); for (const v of m.values()) v.sort((a, b) => a - b); return m; }

/* Everywhere the dead could walk to from your door. If that's the whole of London, the ring isn't closed */
export function flood(base, cuts, far = FAR) {
  const s = snap(base.x, base.y); if (!s) return null;
  const parts = [], seen = new Set(), todo = []; let len = 0;
  const add = (id, a, b) => { if (b - a > .1) { parts.push([id, a, b]); len += b - a; } }, go = n => { if (!seen.has(n)) { seen.add(n); todo.push(n); } }, done = new Set();
  const e0 = net.edges[s.id], c0 = cuts.get(s.id) || [], lo = c0.filter(d => d <= s.along).at(-1), hi = c0.find(d => d > s.along);
  add(s.id, lo ?? 0, hi ?? e0.len); if (lo === undefined) go(e0.a); if (hi === undefined) go(e0.b); if (lo === undefined && hi === undefined) done.add(s.id + 'a').add(s.id + 'b'); else { if (lo === undefined) done.add(s.id + 'a'); if (hi === undefined) done.add(s.id + 'b'); }
  while (todo.length) {
    const n = todo.pop(); if (Math.hypot(net.at[n * 2] - base.x, net.at[n * 2 + 1] - base.y) > far || len > LONGEST) return { open: true, from: n };
    for (const id of net.links[n]) {
      const e = net.edges[id], c = cuts.get(id);
      if (!c) { if (!done.has(id + 'a')) { done.add(id + 'a').add(id + 'b'); add(id, 0, e.len); } go(e.a === n ? e.b : e.a); continue; }
      if (e.a === n && !done.has(id + 'a')) { done.add(id + 'a'); add(id, 0, c[0]); } if (e.b === n && !done.has(id + 'b')) { done.add(id + 'b'); add(id, c.at(-1), e.len); }
    }
  }
  return { open: false, parts, len, nodes: seen };
}
export const within = (z, x, y) => { const s = snap(x, y); return !!s && z.parts.some(([id, a, b]) => id === s.id && s.along >= a && s.along <= b); };

// What closes the ring once any older barricades inside a newer lot are left out of it
export function trim(base, walls) {
  let use = [...walls], f = use.length ? flood(base, shut(use)) : null; if (!f || f.open) return { use, f }; const off = w => Math.hypot(w.at[0] - base.x, w.at[1] - base.y);
  for (const x of [...walls].sort((a, b) => off(a) - off(b))) { const t = use.filter(y => y !== x), q = t.length && flood(base, shut(t)); if (q && !q.open && q.len > f.len + .5) { use = t; f = q; } }
  return { use, f };
}

/* The cheapest ring that shuts in the places you want and keeps out the ones you don't */
const BIG = 1e6;
let ways = { k: '', m: new Map() };                                  // the way to somewhere has to be inside too, or it's two rings
function toward(base, x, y) {
  const k = base.x + ',' + base.y + ',' + net.edges.length, p = x + ',' + y; if (ways.k !== k) ways = { k, m: new Map() };
  if (!ways.m.has(p)) { const r = way(base, { x, y }, 'quiet', () => .3), s = snap(x, y), out = new Set(); if (s) out.add(net.edges[s.id].a).add(net.edges[s.id].b); for (const q of r?.pts || []) { const n = net.node(...q); if (n !== undefined) out.add(n); } ways.m.set(p, out); }
  return ways.m.get(p);
}
export function ring(base, { size = 60, walls = [], want = [], not = [] } = {}) {
  const cuts = shut(walls), start = snap(base.x, base.y); if (!start) return null;
  const reach = Math.min(FAR - 40, size * 2 + 230 + Math.max(0, ...want.map(p => Math.hypot(p[0] - base.x, p[1] - base.y)))), idx = new Map(), ids = [];
  const local = n => { let i = idx.get(n); if (i === undefined) { i = idx.set(n, idx.size + 2).size + 1; ids.push(n); } return i; };
  const g = [[], []], arc = (a, b, c, id) => { (g[a] ||= []).push({ to: b, c, id, back: (g[b] ||= []).length }); g[b].push({ to: a, c, id, back: g[a].length - 1 }); };
  const todo = [net.edges[start.id].a, net.edges[start.id].b], seen = new Set(todo), used = new Set(), src = new Set(todo), out = new Set();
  for (const [x, y] of want) for (const n of toward(base, x, y)) src.add(n);
  for (const [x, y] of not) { const s = snap(x, y); if (s) for (const n of [net.edges[s.id].a, net.edges[s.id].b]) if (!src.has(n)) out.add(n); }
  for (const n of src) if (!seen.has(n)) { seen.add(n); todo.push(n); }
  while (todo.length) {
    const n = todo.pop(), d = Math.hypot(net.at[n * 2] - base.x, net.at[n * 2 + 1] - base.y), i = local(n);
    if (src.has(n) || d < size && !out.has(n)) arc(0, i, BIG); else if (d > reach || out.has(n)) { arc(i, 1, BIG); if (d > reach) continue; }
    for (const id of net.links[n]) { if (used.has(id)) continue; used.add(id); const e = net.edges[id], o = e.a === n ? e.b : e.a; if (o === n) continue; if (!cuts.has(id)) arc(i, local(o), price(id), id); if (!seen.has(o)) { seen.add(o); todo.push(o); } }
  }
  for (let i = 0; i < idx.size + 2; i++) g[i] ||= [];
  // Push flow until it stops: what's full is the ring
  let flow = 0; for (;;) {
    const via = new Array(g.length), q = [0]; via[0] = [-1, 0]; for (let h = 0; h < q.length && !via[1]; h++) for (const [k, a] of g[q[h]].entries()) if (a.c > 0 && !via[a.to]) { via[a.to] = [q[h], k]; q.push(a.to); }
    if (!via[1]) {      // of all the rings at this price, the roomiest
      const back = new Set([1]), t = [1]; while (t.length) for (const a of g[t.pop()]) if (!back.has(a.to) && g[a.to][a.back].c > 0) { back.add(a.to); t.push(a.to); }
      const mine = i => !back.has(i), edge = []; for (const [n, i] of idx) if (mine(i)) for (const a of g[i]) if (a.id !== undefined && !mine(a.to)) edge.push([a.id, n]); return place(base, walls, edge, flow); }
    let f = Infinity; for (let v = 1; v; v = via[v][0]) f = Math.min(f, g[via[v][0]][via[v][1]].c); if (f >= BIG) return null;
    for (let v = 1; v; v = via[v][0]) { const a = g[via[v][0]][via[v][1]]; a.c -= f; g[v][a.back].c += f; } flow += f;
  }
}
// A pavement beside a road comes free with the road's barricade
const price = id => { const e = net.edges[id]; return e.price ||= e.cls ? MATERIALS[e.cls] * 10 : beside(e) ? 4 : MATERIALS[0] * 10 + 6; };
function beside(e) { const k = e.p.length >> 2 << 1, x = e.p[Math.min(k, e.p.length - 2)], y = e.p[Math.min(k + 1, e.p.length - 1)]; for (const id of nearby(x, y)) { const o = net.edges[id]; if (!o.cls) continue; for (let i = 0; i < o.p.length - 2; i += 2) { const dx = o.p[i + 2] - o.p[i], dy = o.p[i + 3] - o.p[i + 1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - o.p[i]) * dx + (y - o.p[i + 1]) * dy) / l)); if (Math.hypot(o.p[i] + dx * t - x, o.p[i + 1] + dy * t - y) < WIDTH[o.cls] / 2 - 1) return true; } } return false; }

function place(base, walls, edge, flow) {
  const add = []; let left = edge.sort((a, b) => net.edges[b[0]].cls - net.edges[a[0]].cls || net.edges[b[0]].len - net.edges[a[0]].len);
  while (left.length) {
    const [id, n] = left[0], e = net.edges[id], ids = new Set(left.map(l => l[0])); let best = null;
    for (const f of [.5, .4, .6, .3, .7, .2, .8, .1, .9]) { const inner = Math.min(e.len * f, 25 + 90 * f), w = across(id, e.a === n ? inner : e.len - inner), c = new Set(cutsOf(w).map(q => q[0]).filter(i => ids.has(i))); if (c.has(id) && (!best || c.size > best.c.size)) best = { w, c }; }
    if (!best) { left = left.slice(1); continue; }
    add.push(best.w); const hit = best.c; left = left.filter(l => !hit.has(l[0]));
  }
  const { use, f } = trim(base, [...walls, ...add]); return { add: add.filter(w => use.includes(w)), use, zone: f || { open: true }, flow };
}
