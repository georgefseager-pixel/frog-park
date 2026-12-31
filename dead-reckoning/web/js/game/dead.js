// The hordes. They stand about for hours, then move on, to the next street or half a mile away. They come to a noise, they follow people home, and at night
// some of them come for you. You only know about the ones somebody's seen, and only as of when they saw them. The ones and twos are in strays.js.
import { net, snap, stretch, way, along, bend } from '../streets.js';
import { nearby } from '../ground.js';
import { R, busy, dark, day, near } from './sim.js';
import { barred, behind, lookouts, solid } from './hold.js';
import * as S from './strays.js';

const { HORDE } = S, NEAR = 950, BIG = 70, PACE = { idle: 1.3, drift: 1.9, noise: 3.2, hunt: 3.4, chase: 6 };      // metres a minute. People walk at 55
export const many = n => n < 2 ? 'one' : n < 3 ? 'two' : n < 4 ? 'three' : n < 6 ? 'four or five' : n < 8 ? 'half a dozen' : n < 10 ? 'eight or nine' : n < 15 ? 'about a dozen' : n < 25 ? 'about twenty' : n < 35 ? 'about thirty' : n < 48 ? 'forty or so' : 'fifty or more';
export const tally = n => n < 8 ? n : n < 10 ? 8 : n < 15 ? 12 : n < 25 ? 20 : n < 35 ? 30 : n < 48 ? 40 : '50+';      // the same, as a figure for the map
const gap = (g, q) => Math.hypot(q.x - g.base.x, q.y - g.base.y), lengthOf = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
let was = '', yes = false; export const ready = g => { const k = g.base.id + ':' + net.edges.length; if (k !== was) { was = k; yes = net.edges.length > 0 && !!snap(g.base.x, g.base.y); } return yes; };      // are the streets round here loaded?
export const group = (g, id) => g.dead?.find(q => q.id === id);
export const gone = (g, q) => { g.dead = g.dead.filter(o => o !== q); };

// How long they stand about once they've stopped, in minutes
const linger = g => Math.round(80 + R(g) * R(g) * 420 + (dark(g.t) ? 60 : 0));
export const wide = q => 24 + Math.min(q.n, 40) * .3;                 // how much of the street they fill
const LINE = (p, x, y) => { let m = Infinity; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / l)); m = Math.min(m, Math.hypot(p[i] + dx * t - x, p[i + 1] + dy * t - y)); } return m; };
// Are they in the way of this route, somewhere between one distance along it and another?
export function blocks(rt, q, from = 0, to = Infinity, r = wide(q) - 1) { let run = 0; for (let i = 1; i < rt.pts.length && run < to; i++) { const [ax, ay] = rt.pts[i - 1], [bx, by] = rt.pts[i], l = Math.hypot(bx - ax, by - ay); if (run + l > from && LINE([ax, ay, bx, by], q.x, q.y) < r) return true; run += l; } return false; }
// Makes any street with some of them in it `k` times further, for finding a way round
export function avoid(list, k) {
  const shut = new Map(), far = q => q.r ?? wide(q) + 12; for (const q of list) for (const id of nearby(q.x, q.y)) { const v = q.k || k; if (!(shut.get(id) >= v) && LINE(net.edges[id].p, q.x, q.y) < far(q)) shut.set(id, v); }
  return [id => shut.get(id) || 1, p => list.reduce((m, q) => LINE(p, q.x, q.y) < far(q) ? Math.max(m, q.k || k) : m, 1)];
}
// The ones you know about: in sight, or where you last saw them
const OLD = 1080; export function known(g, eyes = sight(g)) { const o = []; for (const q of g.dead || []) if (q.told || seen(g, q, eyes)) o.push({ id: q.id, x: q.x, y: q.y, n: q.n, q }); else if (q.saw && g.t - q.saw[2] < OLD) o.push({ id: q.id, x: q.saw[0], y: q.saw[1], n: q.saw[3], q, at: q.saw[2] }); return o; }
// `told` ones you can hear coming, wherever they are
export function notice(g) {
  const eyes = sight(g); for (const q of g.dead || []) if (seen(g, q, eyes)) { if ((!q.saw || !q.name) && q.n >= HORDE) { const new_ = !q.name; q.name ||= named(g, q); q.first ??= g.t; (g.sighted ||= []).push({ id: q.id, new: new_ }); if (g.sighted.length > 4) g.sighted.shift(); } if (q.saw && g.t - q.saw[2] > 20 && Math.hypot(q.saw[0] - q.x, q.saw[1] - q.y) > 70) q.old = [q.saw[0], q.saw[1], q.saw[2], g.t]; q.saw = [Math.round(q.x), Math.round(q.y), g.t, q.n, bound(g, q)]; }
  else if (q.saw && (g.t - q.saw[2] > OLD || seen(g, { x: q.saw[0], y: q.saw[1], n: Math.min(q.saw[3], 30) - 24 }, eyes))) delete q.saw; S.notice(g, eyes);
}
// Every horde's called after the street it was first seen on, so you can keep track of which is which
export const named = (g, q) => { const s = snap(q.x, q.y), at = s && net.edges[s.id].name, taken = n => g.dead.some(o => o !== q && o.name === n), all = [at, ...[...nearby(q.x, q.y)].map(id => net.edges[id]).filter(e => e.cls).map(e => e.name)].filter(Boolean); return all.find(n => !taken(n)) || all[0] || 'back street'; };
export const called = q => q.name && q.n >= HORDE ? `the ${q.name} horde` : many(q.n);
// Whether they're getting nearer to you (1), further off (-1) or neither, and if they'll come right past, how long till they do
export function bound(g, q) { if (!q.pts) return 0; const a = gap(g, q), [x, y] = q.pts.at(-1), b = Math.hypot(x - g.base.x, y - g.base.y); return pass(g, q) !== null || b < a - 50 ? 1 : b > a + 50 ? -1 : 0; }
export function pass(g, q) { if (!q.pts) return null; let run = 0, best = null; for (let i = 1; i < q.pts.length; i++) { const [ax, ay] = q.pts[i - 1], [bx, by] = q.pts[i], l = Math.hypot(bx - ax, by - ay); if (run + l > q.d && LINE([ax, ay, bx, by], g.base.x, g.base.y) < 60) { best = Math.max(0, run - q.d); break; } run += l; } return best === null ? null : best / PACE[q.mode]; }
// The ones standing right outside your door
export const outside = g => (g.dead || []).filter(q => q.mode !== 'hunt' && q.mode !== 'chase' && gap(g, q) < Math.sqrt(g.base.area) / 2 + 34 + Math.min(q.n, 40) * .3 && !behind(g, q.x, q.y));
// What they look to be up to, from a safe distance
/* George: "'One is shut in here with us' - that seems oddly specific. Why give that much info? Please generally be careful about giving too much info to the player." So nobody's told more than the people in it could see or hear. A few standing in the road in front of you can be counted. Ones nobody can see, or saw hours ago, can't, and nobody knows to the minute when a crowd will turn up, or when it'll go */
export const rough = n => n < 3 ? 'one or two' : n < 8 ? 'a few' : n < 15 ? 'a lot' : 'dozens';
export const soon = m => m < 5 ? 'any minute' : m < 14 ? 'in a few minutes' : m < 40 ? 'before long' : 'in a while';
export const upto = (q, g) => q.mode === 'hunt' ? 'They know where you live.' : q.mode === 'chase' ? 'They’re after somebody.' : q.mode === 'noise' ? 'They’ve heard something.' : q.pts ? g && bound(g, q) > 0 ? 'They’re coming this way.' : g && bound(g, q) < 0 ? 'They’re moving away from us.' : 'They’re on the move.' : q.rest > 50 ? 'They’ve stopped, and they don’t look like going anywhere.' : q.rest > 6 ? 'They’re just standing there.' : 'They’re starting to move about.';
export const arrives = q => q.pts ? (q.len - q.d) / PACE[q.mode] : 0; // minutes until they get where they're going

const local = g => { const { x, y } = g.base; return (busy(x, y) * 2 + busy(x + 400, y) + busy(x - 400, y) + busy(x, y + 400) + busy(x, y - 400)) / 6; };
const room = g => { const c = local(g), d = Math.min(day(g.t), 40); const f = g.fewer || 0; return { groups: Math.max(1, Math.round(2.6 + c * 4.6 + d * .07 - f / 32)), heads: Math.max(20, 50 + c * 170 + d * 6 - f) }; };
export function spawn(g, min, max, n) {
  let best = null; for (let i = 0; i < 7; i++) { const a = R(g) * 6.283, d = min + R(g) * (max - min), s = snap(g.base.x + Math.cos(a) * d, g.base.y + Math.sin(a) * d); if (!s || Math.hypot(s.x - g.base.x, s.y - g.base.y) < min || behind(g, s.x, s.y)) continue; const v = busy(s.x, s.y) + R(g) * .35; if (!best || v > best.v) best = { v, s }; }
  if (!best) return null; const { x, y } = best.s, a = R(g);
  const q = { id: g.next++, n: n || 9 + Math.floor(a * a * (16 + busy(x, y) * 30 + Math.min(day(g.t), 40) * .6)), x, y, pts: null, d: 0, len: 0, mode: 'idle', rest: Math.floor(R(g) * linger(g)) }; g.dead.push(q); return q;
}
// The first time the streets are there, and every few hours after
export function fill(g) {
  if (!ready(g)) return; if (g.fewer) g.fewer = g.fewer < 2 ? 0 : g.fewer * .955; S.fill(g); const w = room(g), first = !g.dead; g.dead ||= []; if (!g.ask && !g.deed) for (const q of [...g.dead]) if (q.n < HORDE - 1 && q.mode === 'idle' && !q.pts && gap(g, q) > 60) S.scatter(g, q);
  if (first) { while (g.dead.length < w.groups && spawn(g, day(g.t) === 1 ? 230 : 170, 900)); return; }
  g.dead = g.dead.filter(q => q.mode !== 'idle' || gap(g, q) < NEAR + 350 || g.runs.some(r => { const [x, y] = near(r); return Math.hypot(q.x - x, q.y - y) < 400; })); const heads = g.dead.reduce((s, q) => s + q.n, 0); if (g.dead.length < w.groups && heads < w.heads) spawn(g, 620, 920);
}

/* Walking */
function set(q, pts, mode) { delete q.gaze; delete q.led; q.pts = pts; q.d = 0; q.len = lengthOf(pts); q.mode = mode; q.rest = 0; }
export function go(g, q, x, y, mode) {                              // round the barricades if there's a way, and up against one if there isn't
  const cuts = barred(g), to = { x, y }, p = (cuts.size && way(q, to, 'fast', busy, id => cuts.has(id) ? Infinity : 1)) || way(q, to, 'fast', busy); if (!p) return false;
  set(q, mode === 'hunt' || p.pts.length < 3 ? p.pts : p.pts.slice(0, -1), mode); q.to = [x, y]; return true;      // only your door is worth leaving the street for
}
// Off somewhere else altogether, a few streets away or right across the map. It takes them hours, and now and then the way there goes past your door
function roam(g, q) {
  const home = R(g) < Math.min(.4, .12 + Math.min(day(g.t), 30) * .004 + (g.light ? .1 : 0) + g.heat.reduce((m, [x, y, v]) => Math.max(m, Math.hypot(x - g.base.x, y - g.base.y) < 200 ? v : 0), 0) * .5) && !(g.t - (g.passed ?? -9999) < 900); let best = null;
  for (let i = 0; i < 6; i++) { const a = R(g) * 6.283, d = home ? 20 + R(g) * 70 : 150 + R(g) * 330, s = snap((home ? g.base.x : q.x) + Math.cos(a) * d, (home ? g.base.y : q.y) + Math.sin(a) * d); if (!s || behind(g, s.x, s.y) || Math.hypot(s.x - g.base.x, s.y - g.base.y) > NEAR - 60) continue; const v = busy(s.x, s.y) + R(g) * .6; if (!best || v > best.v) best = { v, s }; }
  if (!best || !go(g, q, best.s.x, best.s.y, 'idle')) return false; q.left = 0; if (home) g.passed = g.t; return true;
}
// Up from wherever they'd stopped, along a street or two, and then they stop again
function wander(g, q) {
  if (q.n >= HORDE && !(q.left > 0) && R(g) < .6 && roam(g, q)) return;
  const n = net.node(q.x, q.y); q.mode = 'idle'; q.to = null; if (!(q.left > 0)) q.left = 50 + R(g) * 170;
  if (n === undefined) { const s = snap(q.x, q.y); if (!s) { q.rest = 120; return; } const pts = stretch(s.id, s.along, R(g) < .5 ? 0 : net.edges[s.id].len); if (Math.hypot(pts[0][0] - q.x, pts[0][1] - q.y) > .5) pts.unshift([q.x, q.y]); return set(q, pts, 'idle'); }
  const ways = net.links[n].map(id => { const e = net.edges[id], o = e.a === n ? e.b : e.a, x = net.at[o * 2], y = net.at[o * 2 + 1]; return { id, e, on: e.a === n, w: o === n ? 0 : (e.cls ? 1 + e.cls * .3 : .3) * (.15 + busy(x, y)) * (q.from && q.from[0] === x && q.from[1] === y ? .1 : 1) * (Math.hypot(x - g.base.x, y - g.base.y) > NEAR ? .04 : 1) }; });
  let t = R(g) * ways.reduce((s, w) => s + w.w, 0), i = 0; if (!t) { settle(g, q); return; } while ((t -= ways[i].w) > 0 && i < ways.length - 1) i++;
  q.from = [q.x, q.y]; const { id, e, on } = ways[i]; set(q, on ? stretch(id, 0, e.len) : stretch(id, e.len, 0), 'idle');
}
function settle(g, q, m = linger(g)) {
  q.pts = null; q.mode = 'idle'; q.left = 0; q.rest = gap(g, q) < 130 && q.n >= HORDE ? Math.round(m * .5) : m;      // one doesn't stay for ever outside a house where nothing's happening
  if (q.n > 16 && R(g) < .4 && g.loose) S.scatter(g, q, 1 + Math.floor(R(g) * 2));
  for (const o of g.dead) if (o !== q && o.mode === 'idle' && !o.pts && o.n + q.n <= BIG && Math.hypot(o.x - q.x, o.y - q.y) < 24) { q.n += o.n; gone(g, o); break; }      // two groups become one
}
// Away from the house, in no hurry
export function leave(g, q) { q.told = false; for (let i = 0; i < 6; i++) { const a = R(g) * 6.283, d = 170 + R(g) * 130; if (go(g, q, g.base.x + Math.cos(a) * d, g.base.y + Math.sin(a) * d, 'idle')) { q.left = 0; return; } } settle(g, q, 60); }
// Off after a noise, `d` metres or so from where they are, and not back past the house
export function lure(g, q, d, rt, from = 0) {                       // `rt` is a way somebody's about to walk, and there's no sense sending them down it
  let best = null; for (let i = 0; i < 9; i++) { const a = R(g) * 6.283, s = snap(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d); if (!s || behind(g, s.x, s.y)) continue; const v = (rt && blocks(rt, s, from, from + 500, 30) ? -400 : 0) + Math.hypot(s.x - g.base.x, s.y - g.base.y) - Math.abs(Math.hypot(s.x - q.x, s.y - q.y) - d) * .6; if (!best || v > best.v) best = { v, s }; }
  q.told = false; return !!best && go(g, q, best.s.x, best.s.y, 'noise');
}
// After somebody with a bell, and out through the barricades while they're held open (`led`). They stop a few streets away, and they're still about
export function ledout(g, q) {
  let best = null; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, s = snap(q.x + Math.cos(a) * 320, q.y + Math.sin(a) * 320); if (!s || behind(g, s.x, s.y)) continue; const p = way(q, s, 'fast', busy); if (p && p.len > 120 && (!best || p.len < best.len)) best = p; }
  if (!best) return false; set(q, best.pts, 'noise'); q.led = true; q.told = false; return true;
}
// Drawn to your street by nothing in particular. They don't know you're in
export function drift(g, far = 520) {
  if (!g.dead || !ready(g)) return null; const c = g.dead.filter(q => q.mode === 'idle' && gap(g, q) > 110 && gap(g, q) < far && !behind(g, q.x, q.y)).sort((a, b) => gap(g, a) - gap(g, b)), q = c[Math.floor(R(g) * Math.min(3, c.length))] || (R(g) < .4 ? spawn(g, 300, 480) : null); return q && go(g, q, g.base.x, g.base.y, 'drift') ? q : null;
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
  if (!g.dead || !ready(g)) return null; const walls = solid(g); let met = null; if (g.t % 2 === 0) S.amble(g);
  for (const q of [...g.dead]) {
    before.set(q, [q.x, q.y]); if (q.rest > 0) { q.rest--; continue; } if (!g.dead.includes(q)) continue;
    // Whoever they were after has got indoors. They'll come on as far as your street as often as not
    if (q.mode === 'chase') { const r = g.runs.find(o => o.id === q.run); if (!r) { if (gap(g, q) < 700 && R(g) < .6) { const h = R(g) < .5, m = h ? peel(g, q, sortie(g) + 4) : q; if (m !== q) settle(g, q); go(g, m, g.base.x, g.base.y, h ? 'hunt' : 'drift'); } else settle(g, q); } else if (g.t - (q.since || 0) > 100) settle(g, q); else if (g.t % 5 === 0 || !q.pts) go(g, q, ...near(r), 'chase'); }
    if (!q.pts) { wander(g, q); continue; }
    const v = PACE[q.mode], to = Math.min(q.len, q.d + v), hit = walls.length && !q.led ? stopped(q, to, walls) : null;
    if (hit) { const [x, y] = along(q, Math.max(0, hit.d - 9)); q.x = x; q.y = y; if (q.mode === 'hunt' || q.mode === 'chase') { q.pts = null; q.rest = 3; met ||= { q, wall: hit.w }; } else { const back = q.pts.slice(0, bend(q, Math.max(0, hit.d - 9))[2]).reverse(); const m = q.mode === 'idle' ? 6 : linger(g); q.from = null; if (back.length) set(q, [[x, y], ...back], 'idle'); else q.pts = null; q.rest = m; } continue; }
    q.d = to; const [x, y] = along(q, to); q.x = x; q.y = y; if (g.t % 4 === 0 && q.n < BIG && g.loose) { const lot = g.loose.filter(o => Math.hypot(o.x - x, o.y - y) < 13); if (lot.length) { q.n += lot.length; g.loose = g.loose.filter(o => !lot.includes(o)); } }      // and they pick up whoever's in the way
    if (to >= q.len - .01) { const [ex, ey] = q.pts.at(-1), w = q.mode === 'hunt' && solid(g).find(s => Math.hypot(s.at[0] - ex, s.at[1] - ey) < 4); [q.x, q.y] = w ? along(q, Math.max(0, q.len - 9)) : [ex, ey]; q.pts = null; if (q.mode === 'hunt') { q.rest = 3; met ||= w ? { q, wall: w } : { q, door: true }; } else if (q.mode !== 'idle') settle(g, q, linger(g) + (q.mode === 'drift' ? 90 : 0)); else if (!((q.left -= q.len) > 0)) settle(g, q); }
  }
  return met;
}
export function bump(g) {                                            // a run walks into some of them
  if (!g.dead) return null;
  for (const r of g.runs) if (r.phase === 'walk' && !r.camp && !(r.wait > 0)) { const [x, y] = near(r); for (const q of g.dead) if (Math.hypot(q.x - x, q.y - y) < wide(q) && !((r.past ||= {})[q.id] > g.t) && !behind(g, q.x, q.y)) { r.past[q.id] = g.t + 45; return { r, q }; } }
  return null;
}
export function stir(g, x, y, v) {
  if (g.rain) v *= .7; (g.noise ||= []).push({ x: Math.round(x), y: Math.round(y), v }); if (g.noise.length > 5) g.noise.shift();
  S.hear(g, x, y, 50 + v * 1000); if (g.dead && ready(g)) for (const q of g.dead) if ((q.mode === 'idle' || q.mode === 'drift') && Math.hypot(q.x - x, q.y - y) < 90 + v * 1100 && R(g) < .7) go(g, q, x + R(g) * 40 - 20, y + R(g) * 40 - 20, 'noise');
}
// Some of a horde heads off on its own, and the rest of it stays put
export function peel(g, q, n) { if (q.n < n + 4) return q; const m = { id: g.next++, n, x: q.x, y: q.y, pts: null, d: 0, len: 0, mode: 'idle', rest: 0, ...(q.saw && { saw: [...q.saw.slice(0, 3), n, 0] }) }; q.n -= n; g.dead.push(m); return m; }
export const sortie = g => Math.round(4 + R(g) * (5 + Math.min(day(g.t), 45) * .8 + busy(g.base.x, g.base.y) * 9));
export function raid(g) {                                            // some of them set off for your door
  if (!g.dead || !ready(g)) return null;
  const size = sortie(g), c = g.dead.filter(q => q.mode !== 'hunt' && gap(g, q) > 40 && gap(g, q) < 480 && !behind(g, q.x, q.y)).sort((a, b) => gap(g, a) - gap(g, b));
  // Some of the nearest horde. If there isn't one it's whoever's standing about in the next few streets, and if you've cleared those there's nobody to come
  const some = () => { const eyes = sight(g), l = (g.loose || []).filter(o => gap(g, o) > 110 && gap(g, o) < 460 && !behind(g, o.x, o.y) && !seen(g, { ...o, n: 1 }, eyes)); if (l.length < 4) return null; const a = l[Math.floor(R(g) * l.length)]; return S.muster(g, l.sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y)).slice(0, size)); };
  const q = c.length ? peel(g, c[0], size) : g.loose ? some() : spawn(g, 300, 480, size); return q && go(g, q, g.base.x, g.base.y, 'hunt') ? q : null;
}

/* Who can see what. Everything close by, and straight up and down the street they're standing in. What's round the corner they'll find out when they get there */
let own = { k: '', at: null }; const front = g => { const k = g.base.id + ':' + net.edges.length; if (own.k !== k) { const s = ready(g) && snap(g.base.x, g.base.y); let at = null; if (s) { const p = net.edges[s.id].p, l = Math.hypot(p[s.k + 2] - p[s.k], p[s.k + 3] - p[s.k + 1]) || 1; at = [s.x, s.y, 30, (p[s.k + 2] - p[s.k]) / l, (p[s.k + 3] - p[s.k + 1]) / l]; } own = { k, at }; } return own.at; };
export function sight(g) {
  const night = dark(g.t) ? .6 : 1, home = g.people.filter(p => !p.dead && !g.runs.some(r => r.who.includes(p.id))), w = home.some(p => p.task === 'watch' || !dark(g.t) && p.task === 'rest' && !p.shut && !p.sick) ? 70 : 0;
  const o = [[g.base.x, g.base.y, (home.length ? 75 + Math.min(g.base.floors, 14) * 22 + w : 0) * night]]; { const f = home.length && front(g); if (f) o.push([...f, (170 + w) * night]); } for (const l of lookouts(g)) o.push([l.x, l.y, l.reach * (.4 + .6 * night)]);
  for (const r of g.runs) if (r.phase === 'walk' || r.phase === 'mop' || r.phase === 'hunt' || r.phase === 'search' && r.stops[r.leg]?.look) { const [x, y] = near(r), i = r.phase !== 'walk' && r.spot ? r.path.pts.length - 1 : bend(r.path, Math.min(r.d, r.path.len))[2], [ax, ay] = r.path.pts[Math.max(0, i - 1)], [bx, by] = r.path.pts[i] || [x, y], d = Math.hypot(bx - ax, by - ay) || 1; o.push([x, y, 55 * night + 12, (bx - ax) / d, (by - ay) / d, 125 * night]); } for (const s of solid(g)) o.push([...s.at, 55]); return o;
}
export const seen = (g, q, eyes = sight(g)) => { const m = q.n > 0 ? Math.min(q.n, 30) * .5 : q.n; return eyes.some(([x, y, r, ux, uy, far]) => { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy); return d < r + m || far && d < far + m && Math.abs(dx * uy - dy * ux) < 14 + Math.max(0, m) * .4; }); };
