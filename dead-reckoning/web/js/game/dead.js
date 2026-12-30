// The dead, out in the streets in groups. They stand about for hours, then shuffle on a bit. They come to a noise, and at night some of them come for you.
import { net, snap, stretch, way, along } from '../streets.js';
import { nearby } from '../ground.js';
import { R, busy, dark, day, near } from './sim.js';
import { barred, behind, lookout, solid } from './hold.js';

const NEAR = 950, PACE = { idle: 1.3, drift: 1.9, noise: 3.2, hunt: 3.4, chase: 7 };      // metres a minute. People walk at 55
export const many = n => n < 4 ? 'a few' : n < 7 ? 'half a dozen' : n < 10 ? 'eight or nine' : n < 15 ? 'about a dozen' : n < 25 ? 'about twenty' : n < 35 ? 'about thirty' : n < 48 ? 'forty or so' : 'too many to count';
const gap = (g, q) => Math.hypot(q.x - g.base.x, q.y - g.base.y), lengthOf = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
let was = '', yes = false; export const ready = g => { const k = g.base.id + ':' + net.edges.length; if (k !== was) { was = k; yes = net.edges.length > 0 && !!snap(g.base.x, g.base.y); } return yes; };      // are the streets round here loaded?
export const group = (g, id) => g.dead?.find(q => q.id === id);
export const gone = (g, q) => { g.dead = g.dead.filter(o => o !== q); };

// How long they stand about once they've stopped, in minutes
const linger = g => Math.round(80 + R(g) * R(g) * 420 + (dark(g.t) ? 60 : 0));
export const wide = q => 24 + Math.min(q.n, 40) * .3;                 // how much of the street they fill
const LINE = (p, x, y) => { let m = Infinity; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / l)); m = Math.min(m, Math.hypot(p[i] + dx * t - x, p[i + 1] + dy * t - y)); } return m; };
// Are they in the way of this route, somewhere between one distance along it and another?
export function blocks(rt, q, from = 0, to = Infinity) { let run = 0; for (let i = 1; i < rt.pts.length && run < to; i++) { const [ax, ay] = rt.pts[i - 1], [bx, by] = rt.pts[i], l = Math.hypot(bx - ax, by - ay); if (run + l > from && LINE([ax, ay, bx, by], q.x, q.y) < wide(q) - 1) return true; run += l; } return false; }
// Makes any street with some of them in it `k` times further, for finding a way round
export function avoid(list, k) {
  const shut = new Map(), far = q => wide(q) + 12; for (const q of list) for (const id of nearby(q.x, q.y)) { const v = q.k || k; if (!(shut.get(id) >= v) && LINE(net.edges[id].p, q.x, q.y) < far(q)) shut.set(id, v); }
  return [id => shut.get(id) || 1, p => list.reduce((m, q) => LINE(p, q.x, q.y) < far(q) ? Math.max(m, q.k || k) : m, 1)];
}
// The ones you know about: in sight, or where you last saw them
const OLD = 600; export function known(g, eyes = sight(g)) { const o = []; for (const q of g.dead || []) if (q.told || seen(g, q, eyes)) o.push({ id: q.id, x: q.x, y: q.y, n: q.n, q }); else if (q.saw && g.t - q.saw[2] < OLD) o.push({ id: q.id, x: q.saw[0], y: q.saw[1], n: q.saw[3], q, at: q.saw[2] }); return o; }
export function notice(g) { const eyes = sight(g), sees = (x, y, n) => eyes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + Math.min(n, 30) - 12); for (const q of g.dead || []) if (seen(g, q, eyes)) q.saw = [Math.round(q.x), Math.round(q.y), g.t, q.n]; else if (q.saw && (g.t - q.saw[2] > OLD || sees(q.saw[0], q.saw[1], q.saw[3]))) delete q.saw; }
// The ones standing right outside your door
export const outside = g => (g.dead || []).filter(q => q.mode !== 'hunt' && q.mode !== 'chase' && gap(g, q) < Math.sqrt(g.base.area) / 2 + 34 + Math.min(q.n, 40) * .3 && !behind(g, q.x, q.y));
// What they look to be up to, from a safe distance
export const upto = q => q.mode === 'hunt' ? 'They know where you live.' : q.mode === 'chase' ? 'They’re after somebody.' : q.mode === 'noise' ? 'They’ve heard something.' : q.pts ? 'Shuffling along.' : q.rest > 150 ? 'Settled in for hours, by the look of it.' : q.rest > 50 ? 'An hour or two, and they’ll shuffle on.' : 'Restless. They’ll move on soon.';
export const arrives = q => q.pts ? (q.len - q.d) / PACE[q.mode] : 0; // minutes until they get where they're going

const local = g => { const { x, y } = g.base; return (busy(x, y) * 2 + busy(x + 400, y) + busy(x - 400, y) + busy(x, y + 400) + busy(x, y - 400)) / 6; };
const room = g => { const c = local(g), d = Math.min(day(g.t), 40); return { groups: Math.round(3 + c * 13 + d * .1), heads: 30 + c * 190 + d * 4 }; };
export function spawn(g, min, max, n) {
  let best = null; for (let i = 0; i < 7; i++) { const a = R(g) * 6.283, d = min + R(g) * (max - min), s = snap(g.base.x + Math.cos(a) * d, g.base.y + Math.sin(a) * d); if (!s || Math.hypot(s.x - g.base.x, s.y - g.base.y) < min || behind(g, s.x, s.y)) continue; const v = busy(s.x, s.y) + R(g) * .35; if (!best || v > best.v) best = { v, s }; }
  if (!best) return null; const { x, y } = best.s, a = R(g);
  const q = { id: g.next++, n: n || 3 + Math.floor(a * a * (7 + busy(x, y) * 24 + Math.min(day(g.t), 40) * .6)), x, y, pts: null, d: 0, len: 0, mode: 'idle', rest: Math.floor(R(g) * linger(g)) }; g.dead.push(q); return q;
}
// The first time the streets are there, and every few hours after
export function fill(g) {
  if (!ready(g)) return; const w = room(g), first = !g.dead; g.dead ||= [];
  if (first) { while (g.dead.length < w.groups && spawn(g, day(g.t) === 1 ? 210 : 170, 900)); return; }
  g.dead = g.dead.filter(q => q.mode !== 'idle' || gap(g, q) < NEAR + 350); const heads = g.dead.reduce((s, q) => s + q.n, 0); if (g.dead.length < w.groups && heads < w.heads) spawn(g, 620, 920);
}

/* Walking */
function set(q, pts, mode) { q.pts = pts; q.d = 0; q.len = lengthOf(pts); q.mode = mode; q.rest = 0; }
export function go(g, q, x, y, mode) {                              // round the barricades if there's a way, and up against one if there isn't
  const cuts = barred(g), to = { x, y }, p = (cuts.size && way(q, to, 'fast', busy, id => cuts.has(id) ? Infinity : 1)) || way(q, to, 'fast', busy); if (!p) return false;
  set(q, mode === 'hunt' || p.pts.length < 3 ? p.pts : p.pts.slice(0, -1), mode); q.to = [x, y]; return true;      // only your door is worth leaving the street for
}
// Up from wherever they'd stopped, along a street or two, and then they stop again
function wander(g, q) {
  const n = net.node(q.x, q.y); q.mode = 'idle'; q.to = null; if (!(q.left > 0)) q.left = 50 + R(g) * 170;
  if (n === undefined) { const s = snap(q.x, q.y); if (!s) { q.rest = 120; return; } const pts = stretch(s.id, s.along, R(g) < .5 ? 0 : net.edges[s.id].len); if (Math.hypot(pts[0][0] - q.x, pts[0][1] - q.y) > .5) pts.unshift([q.x, q.y]); return set(q, pts, 'idle'); }
  const ways = net.links[n].map(id => { const e = net.edges[id], o = e.a === n ? e.b : e.a, x = net.at[o * 2], y = net.at[o * 2 + 1]; return { id, e, on: e.a === n, w: o === n ? 0 : (e.cls ? 1 + e.cls * .3 : .3) * (.15 + busy(x, y)) * (q.from && q.from[0] === x && q.from[1] === y ? .1 : 1) * (Math.hypot(x - g.base.x, y - g.base.y) > NEAR ? .04 : 1) }; });
  let t = R(g) * ways.reduce((s, w) => s + w.w, 0), i = 0; if (!t) { settle(g, q); return; } while ((t -= ways[i].w) > 0 && i < ways.length - 1) i++;
  q.from = [q.x, q.y]; const { id, e, on } = ways[i]; set(q, on ? stretch(id, 0, e.len) : stretch(id, e.len, 0), 'idle');
}
function settle(g, q, m = linger(g)) {
  q.pts = null; q.mode = 'idle'; q.left = 0; q.rest = m;
  for (const o of g.dead) if (o !== q && o.mode === 'idle' && !o.pts && o.n + q.n <= 42 && Math.hypot(o.x - q.x, o.y - q.y) < 24) { q.n += o.n; gone(g, o); break; }      // two groups become one
}
// Away from the house, in no hurry
export function leave(g, q) { q.told = false; for (let i = 0; i < 6; i++) { const a = R(g) * 6.283, d = 170 + R(g) * 130; if (go(g, q, g.base.x + Math.cos(a) * d, g.base.y + Math.sin(a) * d, 'idle')) { q.left = 0; return; } } settle(g, q, 60); }
// Off after a noise, `d` metres or so from where they are, and not back past the house
export function lure(g, q, d) {
  let best = null; for (let i = 0; i < 9; i++) { const a = R(g) * 6.283, s = snap(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d); if (!s || behind(g, s.x, s.y)) continue; const v = Math.hypot(s.x - g.base.x, s.y - g.base.y) - Math.abs(Math.hypot(s.x - q.x, s.y - q.y) - d) * .6; if (!best || v > best.v) best = { v, s }; }
  q.told = false; return !!best && go(g, q, best.s.x, best.s.y, 'noise');
}
// Drawn to your street by nothing in particular. They don't know you're in
export function drift(g, far = 520) {
  if (!g.dead || !ready(g)) return null; const c = g.dead.filter(q => q.mode === 'idle' && gap(g, q) > 110 && gap(g, q) < far && !behind(g, q.x, q.y)).sort((a, b) => gap(g, a) - gap(g, b)), q = c[Math.floor(R(g) * Math.min(3, c.length))] || spawn(g, 260, 420); return q && go(g, q, g.base.x, g.base.y, 'drift') ? q : null;
}
function stopped(q, to, walls) {                                     // the first barricade between here and there
  let run = 0; for (let i = 1; i < q.pts.length && run < to; i++) {
    const [ax, ay] = q.pts[i - 1], [bx, by] = q.pts[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); let best = null;
    if (run + l > q.d) for (const w of walls) { const ex = w.b[0] - w.a[0], ey = w.b[1] - w.a[1], z = dx * ey - dy * ex; if (!z) continue; const t = ((w.a[0] - ax) * ey - (w.a[1] - ay) * ex) / z, u = ((w.a[0] - ax) * dy - (w.a[1] - ay) * dx) / z, d = run + t * l; if (t >= 0 && t <= 1 && u >= -.05 && u <= 1.05 && d >= q.d - .01 && d <= to && (!best || d < best.d)) best = { w, d }; }
    if (best) return best; run += l;
  }
  return null;
}
// Moves everyone one minute. Says who has got where they were going: { q, wall }, { q, door } or { q, run }
const before = new WeakMap(); export const spot = (q, k) => { const b = before.get(q); return b && Math.hypot(b[0] - q.x, b[1] - q.y) < 90 ? [b[0] + (q.x - b[0]) * k, b[1] + (q.y - b[1]) * k] : [q.x, q.y]; };      // where to draw one between minutes
export function walk(g) {
  if (!g.dead || !ready(g)) return null; const walls = solid(g); let met = null;
  for (const q of [...g.dead]) {
    before.set(q, [q.x, q.y]); if (q.rest > 0) { q.rest--; continue; } if (!g.dead.includes(q)) continue;
    if (q.mode === 'chase') { const r = g.runs.find(o => o.id === q.run); if (!r) { if (R(g) < .4 && gap(g, q) < 500) go(g, q, g.base.x, g.base.y, 'hunt'); else settle(g, q); } else if (g.t - (q.since || 0) > 100) settle(g, q); else if (g.t % 5 === 0 || !q.pts) go(g, q, ...near(r), 'chase'); }
    if (!q.pts) { wander(g, q); continue; }
    const v = PACE[q.mode], to = Math.min(q.len, q.d + v), hit = walls.length ? stopped(q, to, walls) : null;
    if (hit) { const [x, y] = along(q, Math.max(0, hit.d - 9)); q.x = x; q.y = y; if (q.mode === 'hunt' || q.mode === 'chase') { q.pts = null; q.rest = 3; met ||= { q, wall: hit.w }; } else { const back = q.pts.slice(0, along(q, Math.max(0, hit.d - 9))[2]).reverse(); const m = q.mode === 'idle' ? 6 : linger(g); q.from = null; if (back.length) set(q, [[x, y], ...back], 'idle'); else q.pts = null; q.rest = m; } continue; }
    q.d = to; const [x, y] = along(q, to); q.x = x; q.y = y;
    if (to >= q.len - .01) { [q.x, q.y] = q.pts.at(-1); q.pts = null; if (q.mode === 'hunt') { q.rest = 3; met ||= { q, door: true }; } else if (q.mode !== 'idle') settle(g, q, linger(g) + (q.mode === 'drift' ? 90 : 0)); else if (!((q.left -= q.len) > 0)) settle(g, q); }
  }
  return met;
}
export function bump(g) {                                            // a run walks into some of them
  if (!g.dead) return null;
  for (const r of g.runs) if (r.phase === 'walk' && !r.camp && !(r.wait > 0)) { const [x, y] = near(r); for (const q of g.dead) if (Math.hypot(q.x - x, q.y - y) < wide(q) && !((r.past ||= {})[q.id] > g.t) && !behind(g, q.x, q.y)) { r.past[q.id] = g.t + 45; return { r, q }; } }
  return null;
}
export function stir(g, x, y, v) {
  (g.noise ||= []).push({ x: Math.round(x), y: Math.round(y), v }); if (g.noise.length > 5) g.noise.shift();
  if (g.dead && ready(g)) for (const q of g.dead) if ((q.mode === 'idle' || q.mode === 'drift') && Math.hypot(q.x - x, q.y - y) < 90 + v * 1100 && R(g) < .7) go(g, q, x + R(g) * 40 - 20, y + R(g) * 40 - 20, 'noise');
}
export function raid(g) {                                            // some of them set off for your door
  if (!g.dead || !ready(g)) return null;
  const size = 4 + R(g) * (4 + Math.min(day(g.t), 45) * .75 + busy(g.base.x, g.base.y) * 7), c = g.dead.filter(q => q.mode !== 'hunt' && gap(g, q) > 40 && gap(g, q) < 560 && !behind(g, q.x, q.y)).sort((a, b) => Math.abs(a.n - size) - Math.abs(b.n - size));
  const q = c.length && Math.abs(c[0].n - size) < 7 ? c[0] : spawn(g, 300, 480, Math.round(size)) || c[0]; return q && go(g, q, g.base.x, g.base.y, 'hunt') ? q : null;
}

/* Who can see what */
export function sight(g) {
  const night = dark(g.t) ? .6 : 1, home = g.people.filter(p => !p.dead && !g.runs.some(r => r.who.includes(p.id))), w = home.some(p => p.task === 'watch' || !dark(g.t) && p.task === 'rest' && !p.shut && !p.sick) ? 130 : 0;
  const o = [[g.base.x, g.base.y, (home.length ? 190 + Math.min(g.base.floors, 14) * 20 + w : 0) * night]]; const l = lookout(g); if (l) o.push([l.x, l.y, l.reach * (.4 + .6 * night)]);
  for (const r of g.runs) if (r.phase === 'walk') { const [x, y] = near(r); o.push([x, y, 160 * night + 20]); } for (const s of solid(g)) o.push([...s.at, 55]); return o;
}
export const seen = (g, q, eyes = sight(g)) => eyes.some(([x, y, r]) => Math.hypot(q.x - x, q.y - y) < r + Math.min(q.n, 30));
