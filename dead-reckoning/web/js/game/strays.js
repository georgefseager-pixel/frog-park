// The ones and twos. Every street has some of them standing about in it, as well as the hordes, and each one's real: it's where it looks to be,
// it comes to a noise, and when it's killed there's one fewer. How many there are follows from how busy a place used to be. No screen in here.
import { net, snap, streetAt } from '../streets.js';
import { across } from '../ground.js';
import { R, busy, day } from './sim.js';
import { barred, behind } from './hold.js';
import { gone, ready, seen, sight } from './dead.js';

const REACH = 900, MOST = 420; export const HORDE = 8;               // fewer than this and it's just some of them
const off = (a, x, y) => Math.hypot(a.x - x, a.y - y), half = v => Math.round(v * 2) / 2;
// How many you'd expect in a hundred metres of street
export const thick = (x, y, cls = 1) => (.1 + busy(x, y) * 1.15) * (cls ? 1 : .3);
let sum = { k: '', list: [], n: 0, mass: new Map() }; const PART = 40, cell = (x, y) => Math.round(x / PART) * 65536 + Math.round(y / PART), put = (m, x, y, v) => { const k = cell(x, y); m.set(k, (m.get(k) || 0) + v); };
function streets(g) {
  const k = g.base.id + ':' + net.edges.length; if (sum.k === k) return sum; const list = [], mass = new Map(); let n = 0;
  net.edges.forEach((e, id) => { const m = e.p.length >> 2 << 1, x = e.p[m], y = e.p[m + 1]; if (e.len < 8 || Math.hypot(x - g.base.x, y - g.base.y) > REACH) return; const v = e.len / 100 * thick(x, y, e.cls); n += v; list.push([n, id]); const k = Math.max(1, Math.round(e.len / 20)); for (let i = 0; i < k; i++) put(mass, ...point(id, e.len * (i + .5) / k), v / k); });
  return sum = { k, list, n, mass };
}
function drop(g, min, eyes) {                                        // one of them, somewhere likely
  const { list, n } = streets(g), t = R(g) * n; let a = 0, b = list.length - 1; while (a < b) { const m = (a + b) >> 1; if (list[m][0] < t) a = m + 1; else b = m; }
  const id = list[a]?.[1]; if (id === undefined) return null; const [x, y] = across(id, R(g) * net.edges[id].len).at, q = { x: half(x), y: half(y) };
  return Math.hypot(x - g.base.x, y - g.base.y) < min || behind(g, x, y) || eyes && seen(g, { ...q, n: 1 }, eyes) ? null : q;
}
// The first time the streets are there, and every few hours after. Clear a street and it stays quiet for days, until others wander in from further out
const wanted = (g, n) => Math.min(MOST, Math.round(n * (1 + Math.min(day(g.t) - 1, 40) * .018)));
export function fill(g) {
  if (!ready(g)) return; const want = wanted(g, streets(g).n);
  if (!g.loose) { g.loose = []; for (let i = 0; i < want * 2 && g.loose.length < want; i++) { const q = drop(g, day(g.t) < 2 ? 45 : 25); if (q) g.loose.push(q); } return; }
  g.loose = g.loose.filter(q => off(q, g.base.x, g.base.y) < REACH + 200); const eyes = sight(g); for (let i = Math.ceil((want - g.loose.length) * .06); i > 0; i--) { const q = drop(g, 260, eyes); if (q) g.loose.push(q); }
}

/* How many there are round here, against how many there usually would be: 1 is usual, under a half is a street that's been cleared, over one is
   a bad place to be. Danger's worked out from it (sim.js), so killing them makes somewhere safer and leaving them to gather makes it worse.
   `told` counts only the ones somebody's seen, and takes the streets nobody's looked down lately to be as bad as usual */
const NEAR = 3, SOME = 4; let packs = { k: '' };
export function pack(g, x, y, told) {
  if (!g.loose || !ready(g)) return 1; const { n, mass } = streets(g), k = [g.seed, g.base.id, net.edges.length, Math.floor(g.t / 10), g.loose.length, g.killed || 0].join();
  if (packs.k !== k) { packs = { k, all: new Map(), saw: new Map(), real: new Map(), told: new Map(), seen: new Map(), eyes: null, s: n ? wanted(g, n) / n : 1 }; for (const q of g.loose) { put(packs.all, q.x, q.y, 1); if (q.s) put(packs.saw, q.s[0], q.s[1], 1); } }
  const at = cell(x, y), memo = told ? packs.told : packs.real; if (memo.has(at)) return memo.get(at); const X = Math.round(x / PART), Y = Math.round(y / PART); let want = 0, is = 0;
  for (let i = -NEAR; i <= NEAR; i++) for (let j = -NEAR; j <= NEAR; j++) { if (i * i + j * j > 11) continue; const c = (X + i) * 65536 + Y + j, w = (mass.get(c) || 0) * packs.s; want += w; if (!told) is += packs.all.get(c) || 0; else { if (!packs.seen.has(c)) packs.seen.set(c, looked(g, (X + i) * PART, (Y + j) * PART, packs.eyes ||= sight(g)) < 720); is += packs.seen.get(c) ? packs.saw.get(c) || 0 : Math.max(w, packs.saw.get(c) || 0); } }
  const v = Math.max(.3, Math.min(1.6, (is + SOME) / (want + SOME))); memo.set(at, v); return v;
}

/* Getting about. They keep to the streets, and a barricade stops them */
const spots = new WeakMap(), here = q => { let p = spots.get(q); if (p && p.n === net.edges.length && p.x === q.x && p.y === q.y) return p; const s = snap(q.x, q.y); if (!s) return null; spots.set(q, p = { n: net.edges.length, id: s.id, d: s.along, x: q.x, y: q.y, way: 0 }); return p; };
function point(id, d) { const p = net.edges[id].p; let run = 0; for (let k = 0; ; k += 2) { const dx = p[k + 2] - p[k], dy = p[k + 3] - p[k + 1], l = Math.hypot(dx, dy); if (run + l >= d || k === p.length - 4) { const t = l ? Math.max(0, Math.min(1, (d - run) / l)) : 0; return [p[k] + dx * t, p[k + 1] + dy * t]; } run += l; } }
function step(g, q, m) {
  const p = here(q), to = q.to; if (!p) return; const cuts = barred(g), far = (id, d) => { const [x, y] = point(id, d); return Math.hypot(x - to[0], y - to[1]); };
  for (let k = 0; k < 4 && m > .5; k++) {
    let e = net.edges[p.id]; const end = p.d <= .05 ? e.a : p.d >= e.len - .05 ? e.b : undefined;
    if (end !== undefined && (to || p.way)) {                         // at a junction: whichever way gets nearest to what they heard, or any way at all
      const ways = net.links[end].filter(id => net.edges[id].len > 1); if (!ways.length) break; let id = p.id;
      if (to) { const now = far(p.id, p.d), v = id => { const o = net.edges[id], s = Math.min(o.len, 9); return far(id, o.a === end ? s : o.len - s); }; id = ways.reduce((a, b) => v(b) < v(a) ? b : a); if (v(id) >= now) break; } else { const o = ways.filter(id => id !== p.id); if (o.length) id = o[Math.floor(R(g) * o.length)]; }
      e = net.edges[id]; p.id = id; p.d = e.a === end ? 0 : e.len; p.way = e.a === end ? 1 : -1;
    } else if (to) p.way = far(p.id, Math.min(e.len, p.d + 2)) < far(p.id, Math.max(0, p.d - 2)) ? 1 : -1; else p.way ||= R(g) < .5 ? 1 : -1;
    const d = Math.max(0, Math.min(e.len, p.d + p.way * m)), lo = Math.min(p.d, d), hi = Math.max(p.d, d); if (cuts.get(p.id)?.some(c => c > lo - 1.5 && c < hi + 1.5)) { p.way = -p.way; break; } m -= Math.abs(d - p.d) || m; p.d = d; if (to && far(p.id, d) < 9) break;
  }
  const [x, y] = point(p.id, p.d); p.x = q.x = half(x); p.y = q.y = half(y);
}
// Every other minute. Most of them just stand there
export function amble(g) {
  if (!g.loose || !ready(g)) return; const ten = g.t % 10 === 0;
  for (const q of g.loose) if (q.to) { if (g.t > q.to[2]) delete q.to; else if (off(q, q.to[0], q.to[1]) > 9) step(g, q, 6.4); } else if (ten && !(q.stay > g.t) && R(g) < .07) step(g, q, 6 + R(g) * 22);
  if (g.t % 30 === 0) bunch(g);
}
export function hear(g, x, y, r, p = .65) { let n = 0; for (const q of g.loose || []) if (off(q, x, y) < r && R(g) < p) { q.to = [Math.round(x + R(g) * 24 - 12), Math.round(y + R(g) * 24 - 12), g.t + 70 + Math.round(R(g) * 160)]; n++; } return n; }
// Enough of them drawn to one spot, and it's a horde
function bunch(g) { for (const q of g.loose) if (q.to) { const lot = g.loose.filter(o => off(o, q.x, q.y) < 24 && behind(g, o.x, o.y) === behind(g, q.x, q.y)); if (lot.length >= HORDE) { const m = muster(g, lot); m.rest = 90 + Math.floor(R(g) * 160); return; } } }
export const fell = (g, lot) => { g.loose = g.loose.filter(q => !lot.includes(q)); killed(g, lot.length); };
// Every one of them that's killed is one fewer for a few days, till more come in from further out (dead.js)
export const killed = (g, n) => { g.killed = (g.killed || 0) + n; g.fewer = Math.min(140, (g.fewer || 0) + n); };
// A few of them, taken together as a group, and a group too small to be one going its separate ways. They're marked where the lot of them were last seen
export function muster(g, lot) { const [q] = lot; g.loose = g.loose.filter(o => !lot.includes(o)); const m = { id: g.next++, n: lot.length, x: q.x, y: q.y, pts: null, d: 0, len: 0, mode: 'idle', rest: 120, ...(q.s && { saw: [q.s[0], q.s[1], q.s[2], lot.length] }) }; (g.dead ||= []).push(m); return m; }
export function scatter(g, q, n = q.n) { for (let i = 0; i < n; i++) { const o = { x: q.x, y: q.y }; (g.loose ||= []).push(o); step(g, o, 1 + i * 3 + R(g) * 9); if (q.saw) o.s = [q.saw[0] + o.x - q.x, q.saw[1] + o.y - q.y, q.saw[2]]; } if (n >= q.n) gone(g, q); else q.n -= n; }

/* What you know. Where you last saw each of them, and which streets anybody's had eyes on lately */
export const FORGET = 1440, SQ = 40, key = (x, y) => Math.round(x / SQ) * 65536 + Math.round(y / SQ);
export function notice(g, eyes) { for (const q of g.loose || []) if (seen(g, { x: q.x, y: q.y, n: 1 }, eyes)) q.s = [q.x, q.y, g.t]; else if (q.s && (g.t - q.s[2] > FORGET || seen(g, { x: q.s[0], y: q.s[1], n: -14 }, eyes))) delete q.s; }
export const known = g => (g.loose || []).filter(q => q.s);
// More of them about than there were this time last week
export const worse = g => day(g.t) > 8 && ready(g) && (g.loose?.length || 0) > streets(g).n * (1 + Math.min(day(g.t) - 8, 40) * .018);
export function stamp(g, x, y) { (g.eyes ||= {})[key(x, y)] = Math.floor(g.t); }
export function looked(g, x, y, eyes = sight(g)) {                   // minutes since anybody saw this bit of road
  if (behind(g, x, y) || seen(g, { x, y, n: 0 }, eyes)) return 0; let t = -Infinity; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) t = Math.max(t, g.eyes?.[(Math.round(x / SQ) + i) * 65536 + Math.round(y / SQ) + j] ?? -Infinity); return g.t - t;
}
// The parts of a route nobody's seen lately: how far, how many of them there might be, and the names of the streets
export function blind(g, legs, hours = 8) {
  const eyes = sight(g), st = {}; let len = 0, n = 0, never = true; for (const l of legs) { let run = 0; for (let i = 1; i < l.pts.length; i++) { const [ax, ay] = l.pts[i - 1], [bx, by] = l.pts[i], s = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.round(s / 40)); for (let j = 0; j < k; j++) { const t = (j + .5) / k, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; const m = looked(g, x, y, eyes); if (m > hours * 60) { if (m < Infinity) never = false; const o = s / k, w = streetAt(l, run + s * t); len += o; n += o / 100 * thick(x, y); if (w) st[w] = (st[w] || 0) + o; } } run += s; } }
  return { len: Math.round(len), n, never, st: Object.entries(st).filter(e => e[1] > 45).sort((a, b) => b[1] - a[1]).map(e => e[0]) };
}
const seg = (ax, ay, bx, by, x, y) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return [Math.hypot(ax + dx * t - x, ay + dy * t - y), t]; };
export const onway = (g, legs, lot = known(g), at = q => q.s) => lot.filter(q => { const [x, y] = at(q); return legs.some(l => { for (let i = 1; i < l.pts.length; i++) if (seg(...l.pts[i - 1], ...l.pts[i], x, y)[0] < 12) return true; return false; }); });
// Makes any street with some of them in it further, a bit for each one, for picking a way
export function shy(g) { const m = new Map(); for (const w of g.wrecks || []) if (w.kind !== 'van' && !w.open) { const p = snap(w.x, w.y); if (p) m.set(p.id, 14); } for (const q of known(g)) { const p = snap(q.s[0], q.s[1]); if (p) m.set(p.id, (m.get(p.id) || 1) + .3); } return id => m.get(id) || 1; }

/* Near something */
export const around = (g, x, y, r) => (g.loose || []).filter(q => off(q, x, y) < r && !behind(g, q.x, q.y));
export const horde = (g, x, y, r) => (g.dead || []).filter(q => off(q, x, y) < r && !behind(g, q.x, q.y)).sort((a, b) => b.n - a.n)[0];
// The next of them on the road ahead of a run, and whichever others are standing with it
export function ahead(g, r, v) {
  if (!g.loose?.length) return null; const from = r.d, to = Math.min(r.path.len, r.d + v + 3), bits = []; let run = 0; for (let i = 1; i < r.path.pts.length && run < to; i++) { const [ax, ay] = r.path.pts[i - 1], [bx, by] = r.path.pts[i], l = Math.hypot(bx - ax, by - ay); if (run + l > from) bits.push([ax, ay, bx, by, run, l]); run += l; } if (!bits.length) return null;
  const [x0, y0] = bits[0]; let best = null; for (const q of g.loose) { if (q.pass > g.t || Math.abs(q.x - x0) > 260 || Math.abs(q.y - y0) > 260) continue; for (const [ax, ay, bx, by, s, l] of bits) { const [d, t] = seg(ax, ay, bx, by, q.x, q.y), at = s + l * t; if (d < 10 && at >= from && at <= to && (!best || at < best.d)) best = { d: at, q }; } }
  const in_ = (x, y) => behind(g, x, y); if (!best || in_(best.q.x, best.q.y) !== in_(x0, y0)) return null; return { d: best.d, lot: [best.q, ...g.loose.filter(o => o !== best.q && !(o.pass > g.t) && off(o, best.q.x, best.q.y) < 22 && in_(o.x, o.y) === in_(x0, y0))] };
}
