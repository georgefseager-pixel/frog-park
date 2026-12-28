import { stepApes, type Monkey } from './monkey';
import { flock } from './pairs';
import { T } from './tuning';
import { armed, clean, clear, disarm, down, DT, fair, fast, free, fx, goTo, has, hurt, knockOut, letGo, noise, offFlight, openDoor, route, say, spanOf, stun, swarm, toAir, under, upright, type Guard, type Hostage, type Walker, type World } from './sim';
import { locked } from './kit';
import { toward } from './geom';

/** The ones that do as they're told, more or less. */
export interface Wolf extends Walker { /** Who it's after is `id`. How many more it'll go for. */ n: number; /** Who it's got. */ haul: number; /** Off after him, on its way back with him, or done. */ ph: 0 | 1 | 2; age: number; had: number[]; /** Nowhere to go. */ lost: number; /** The way it's come since it got him. */ way: [number, number][] }
export interface Cloud { id: number; x: number; y: number; pts: [number, number][]; t: number; again: number }
export interface Fin { y: number; x0: number; x1: number; x: number; f: number; v: number; t: number; /** How many more it's got room for. */ n: number; /** Who it's after: a man, -1 for you, or -2. */ at: number; /** Where it last heard something. */ ear: number; /** Busy eating. */ busy: number; /** Who daren't move. */ stiff: number[] }
export interface BeastS { bees: Cloud[]; apes: Monkey[]; fin: Fin | null }
export const beast0 = (): BeastS => ({ bees: [], apes: [], fin: null });
export const beast1 = (k: BeastS): BeastS => ({ bees: k.bees.length ? k.bees.map((q) => ({ ...q })) : k.bees, apes: k.apes.length ? k.apes.map((q) => ({ ...q })) : k.apes, fin: k.fin && { ...k.fin } });
const FAR = 1e9, one = <X>(l: readonly X[], n: number) => l[Math.abs(Math.floor(n)) % l.length];

// ---------------------------------------------------------------- the wolf

const shut = (w: World, y: number, a: number, b: number) => w.k.locks.some((l) => { const d = w.lv.doors[l.i]; return Math.abs(d.y - y) < 0.5 && (d.x - a) * (d.x - b) < 0; }) || w.k.light.some((s) => s.up && s.y1 > y - 1 && s.y0 < y - 0.2 && (s.x0 - a) * (s.x0 - b) < 0);
/** How far it is on foot, by the doors and the stairs. */
export function trek(w: World, x: number, y: number, X: number, Y: number): number {
  let at = spanOf(w, x, y), d = 0; const to = spanOf(w, X, Y);
  for (let n = 0; n < 8; n++) {
    const s = w.lv.spans[at]; if (!s) return FAR; if (at === to) return shut(w, s.y, x, X) ? FAR : d + Math.abs(X - x); const r = route(w, at, to, true); if (!r) return FAR;
    const q = w.lv.stairs[r.stair], a = r.dir > 0 ? q.x0 : q.x1, b = r.dir > 0 ? q.x1 : q.x0; if (shut(w, s.y, x, a)) return FAR; d += Math.abs(a - x) + Math.hypot(q.x1 - q.x0, q.y1 - q.y0); x = b; at = spanOf(w, b, r.dir > 0 ? q.y1 : q.y0);
  } return FAR;
}
export const tracked = (w: World, g: Guard, x = w.hero.x, y = w.hero.y) => !g.boss && Math.abs(w.lv.spans[spanOf(w, g.x, g.y)].y - g.y) < 3.2 && trek(w, x, y, g.x, g.y) < T.wolfFar;
/** On his feet, on the floor. */
const seat = (w: World) => { const h = w.hero, s = w.lv.spans[spanOf(w, h.x, h.y)]; return s && Math.abs(s.y - h.y) < 0.7 && h.x > s.x0 - 0.5 && h.x < s.x1 + 0.5 ? s : null; };
export const kennel = (w: World) => !w.wolf && !!seat(w);
export function loose(w: World, g: Guard) {
  const h = w.hero, y = seat(w)?.y ?? h.y; w.wolf = { x: h.x, y, px: h.x, py: y, vx: 0, vy: 0, f: Math.sign(g.x - h.x) || 1, id: g.id, t: 0, stair: -1, sdir: 1, go: 0, moving: false, doorT: 0, n: has(w, 'wolf.two') ? 2 : 1, haul: -1, ph: 0, age: 0, had: [], lost: 0, way: [] };
  fx(w, 'wolf', h.x, h.y - 0.6); noise(w, h.x, h.y, 5, 'whoosh'); flock(w, h.x, y, g.id);
}
/** That way, on four legs, straight through anything that opens. */
function lope(w: World, q: Wolf, x: number, y: number, v: number, near: number): boolean {
  q.px = q.x; q.py = q.y; if (q.stair >= 0) { const s = w.lv.stairs[q.stair], L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0); q.go = Math.min(1, q.go + (v * DT) / L); const t = q.sdir > 0 ? q.go : 1 - q.go; q.x = s.x0 + (s.x1 - s.x0) * t; q.y = s.y0 + (s.y1 - s.y0) * t; q.f = Math.sign(s.x1 - s.x0) * q.sdir; if (q.go >= 1) q.stair = -1; return false; }
  w.lv.doors.forEach((d, i) => { if (!w.doors[i].open && !locked(w, i) && Math.abs(d.x - q.x) < 0.9 && Math.abs(d.y - q.y) < 0.6) openDoor(w, i, Math.sign(d.x - q.x) || q.f, 5); });
  const at = goTo(w, q, x, y, v, near, true); if (at) { q.vx = 0; return true; } const X = q.x + q.vx * DT; if (q.vx && (!free(w, X + q.f * 0.25, q.y - 0.05, 0.8) || !under(w, X, q.y))) { q.vx = 0; q.lost += DT; } else { q.x = X; if (!q.vx) q.lost += DT; else q.lost = 0; } return false;
}
/** Halfway up the stairs with a man in its mouth, it goes whichever way you are. */
function about(w: World, q: Wolf) {
  if (q.stair < 0) return; const h = w.hero, s = w.lv.stairs[q.stair], L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), t = q.sdir > 0 ? q.go : 1 - q.go, a = t * L + trek(w, s.x0, s.y0, h.x, h.y), b = (1 - t) * L + trek(w, s.x1, s.y1, h.x, h.y); const d = b < a ? 1 : -1; if (d !== q.sdir) { q.sdir = d; q.go = 1 - q.go; }
}
function sit(w: World, q: Wolf) {
  const next = q.n > 0 ? w.guards.filter((g) => fair(w, g) && !q.had.includes(g.id) && g.st !== 'yield' && tracked(w, g, q.x, q.y)).sort((a, b) => trek(w, q.x, q.y, a.x, a.y) - trek(w, q.x, q.y, b.x, b.y))[0] : undefined;
  if (next) Object.assign(q, { id: next.id, ph: 0, t: 0, age: 0, lost: 0 }); else Object.assign(q, { ph: 2, t: 0, vx: 0 });
}
/** That far behind it, the way it came: up the stairs and round the corner, not through the floor. */
function behind(q: Wolf, R: number): [number, number] | null {
  for (let i = q.way.length - 1; i > 0; i--) { const a = q.way[i - 1], b = q.way[i], A = Math.hypot(a[0] - q.x, a[1] - q.y), B = Math.hypot(b[0] - q.x, b[1] - q.y); if (A >= R && B < R) { const k = (R - B) / (A - B); return [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k]; } } return null;
}
function stepWolf(w: World) {
  const q = w.wolf, h = w.hero; if (!q) return; q.t += DT; q.age += DT; const g = w.guards[q.ph === 1 ? q.haul : q.id];
  if (q.ph === 2) { if (q.t > 1.7) w.wolf = null; return; }
  if (q.ph === 0) {
    if (!g || !fair(w, g) || q.age > T.wolfTime || q.lost > 0.6) { q.had = [...q.had, q.id]; sit(w, q); return; } lope(w, q, g.x, g.y, T.wolfRun, 0.5); if (Math.hypot(g.x - q.x, g.y - q.y) > 0.95) return;
    q.n--; q.had = [...q.had, g.id]; q.f = Math.sign(g.x - q.x) || q.f; fx(w, 'pounce', g.x, g.y - 0.6, 6, g.id); noise(w, g.x, g.y, 6, 'scuffle'); offFlight(w, g); clean(g); if (armed(g)) disarm(w, g); stun(g, 1.4); g.vx = 0; q.haul = g.id; fx(w, 'haul', g.x, g.y - 0.6, 0, g.id); Object.assign(q, { ph: 1, t: 0, age: 0, lost: 0, way: [[g.x, g.y], [q.x, q.y]] }); about(w, q); return;
  }
  // backwards, in tugs, with a man in its teeth
  const off = !g || (g.st !== 'stun' && !down(g)) || g.x < -800, leave = (at: boolean) => { q.haul = -1; if (g && !off && !down(g)) { g.was.floored = true; if (at && has(w, 'wolf.drag')) knockOut(w, g, true); else { g.t = 0; stun(g, T.wolfLeft); } g.vx = 0; fx(w, 'dropped', g.x, g.y - 0.3, 0, g.id); } sit(w, q); };
  if (off || q.age > T.wolfTime || q.lost > 1) return leave(false); const at = q.t > 0.35 && lope(w, q, h.x, h.y, T.wolfTug * (0.72 + 0.28 * Math.sin(q.t * 13)), 0.9);
  const l = q.way[q.way.length - 1]; if (!l || Math.hypot(l[0] - q.x, l[1] - q.y) > 0.06) q.way = [...q.way.slice(-30), [q.x, q.y]];
  const X = g.x - q.x, Y = g.y - q.y, d = Math.hypot(X, Y) || 1; if (d > 1.25) { const p = behind(q, 1.25); if (p && Math.hypot(p[0] - g.x, p[1] - g.y) < 0.8) [g.x, g.y] = p; else { g.x -= (X / d) * (d - 1.25); g.y -= (Y / d) * (d - 1.25); } } if (q.stair < 0 && Math.abs(g.y - q.y) < 0.12) g.y = q.y; g.top = g.y; g.px = g.x; g.vx = g.vy = 0; g.stair = -1; if (g.st === 'stun') g.t = Math.max(g.t, 0.8); q.f = Math.sign(g.x - q.x) || q.f; g.f = -q.f; if (w.tick % 21 === 0) noise(w, q.x, q.y, 3, 'scuffle'); if (at) leave(true);
}
/** Somebody's got him by the sleeve, and it isn't somebody. */
export const hauled = (w: World, g: Guard) => w.wolf?.haul === g.id;

// ---------------------------------------------------------------- the bees

const CELL = 0.5, NX = 81, NY = 61;
interface Air { x0: number; y0: number; d: Int16Array; from: Int16Array }
const skies = new WeakMap<World, { key: string; air: Air }>();
/** Everywhere there's a way to for something the size of a bee, and how far. */
export function airways(w: World, x: number, y: number): Air {
  const key = `${w.tick}:${x.toFixed(2)}:${y.toFixed(2)}`, was = skies.get(w); if (was?.key === key) return was.air;
  const x0 = x - (NX >> 1) * CELL, y0 = y - (NY >> 1) * CELL, wall = new Uint8Array(NX * NY), d = new Int16Array(NX * NY).fill(-1), from = new Int16Array(NX * NY).fill(-1), fill = (b: { x0: number; x1: number; y0: number; y1: number }) => {
    const a = Math.max(0, Math.ceil((b.x0 - 0.1 - x0) / CELL)), c = Math.min(NX - 1, Math.floor((b.x1 + 0.1 - x0) / CELL)), e = Math.max(0, Math.ceil((b.y0 - 0.1 - y0) / CELL)), f = Math.min(NY - 1, Math.floor((b.y1 + 0.1 - y0) / CELL)); for (let j = e; j <= f; j++) for (let i = a; i <= c; i++) wall[j * NX + i] = 1; if (c < a && f >= e && b.x1 > x0 && b.x0 < x0 + NX * CELL) for (let j = e, i = Math.round(((b.x0 + b.x1) / 2 - x0) / CELL); j <= f; j++) if (i >= 0 && i < NX) wall[j * NX + i] = 1; if (f < e && c >= a && b.y1 > y0 && b.y0 < y0 + NY * CELL) for (let i = a, j = Math.round(((b.y0 + b.y1) / 2 - y0) / CELL); i <= c; i++) if (j >= 0 && j < NY) wall[j * NX + i] = 1;
  };
  for (const s of w.lv.solids) fill(s); if (w.lv.out?.road || w.show) for (const s of w.cars) fill(s); for (const s of w.k.light) fill(s); w.lv.doors.forEach((q, i) => { if (!w.doors[i].open) fill({ x0: q.x - 0.1, x1: q.x + 0.1, y0: q.y - q.h, y1: q.y }); }); w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2) fill(p); });
  const s0 = (NY >> 1) * NX + (NX >> 1), q = new Int16Array(NX * NY); let a = 0, n = 0; d[s0] = 0; q[n++] = s0; const max = Math.floor(T.beesFar / CELL);
  while (a < n) { const c = q[a++], i = c % NX; if (d[c] >= max) continue; for (const [o, ok] of [[1, i < NX - 1], [-1, i > 0], [NX, c < NX * (NY - 1)], [-NX, c >= NX]] as const) { const k = c + o; if (!ok || wall[k] || d[k] >= 0) continue; d[k] = d[c] + 1; from[k] = c; q[n++] = k; } }
  const air = { x0, y0, d, from }; skies.set(w, { key, air }); return air;
}
const cellOf = (a: Air, x: number, y: number) => { let best = -1; const I = Math.round((x - a.x0) / CELL), J = Math.round((y - a.y0) / CELL); for (const [i, j] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const p = I + i, q = J + j, k = q * NX + p; if (p >= 0 && p < NX && q >= 0 && q < NY && a.d[k] >= 0 && (best < 0 || a.d[k] < a.d[best] - 1)) best = k; } return best; };
/** Round corners, up the stairs and in at a broken window. Null if everything's shut. */
export function flight(w: World, x: number, y: number, X: number, Y: number): [number, number][] | null {
  const a = airways(w, x, y); let c = cellOf(a, X, Y); if (c < 0) return null; const l: [number, number][] = [[X, Y]]; while (a.from[c] >= 0) { l.push([a.x0 + (c % NX) * CELL, a.y0 + Math.floor(c / NX) * CELL]); c = a.from[c]; } l.push([x, y]); l.reverse();
  const out: [number, number][] = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 24); while (j > i + 1 && !clear(w, l[i][0], l[i][1], l[j][0], l[j][1])) j--; out.push(l[j]); i = j; } return out;
}
const nose = (w: World): [number, number] => [w.hero.x, w.hero.y - w.hero.h * 0.7];
export const smelt = (w: World, g: Guard) => cellOf(airways(w, ...nose(w)), g.x, g.y - 1.2) >= 0;
export const buzz = (w: World, g: Guard) => flight(w, ...nose(w), g.x, g.y - 1.2);
/** Off they go. */
export function hive(w: World, g: Guard) { const pts = buzz(w, g); if (pts) w.k.bees = [...w.k.bees, { id: g.id, x: pts[0][0], y: pts[0][1], pts: pts.slice(1), t: 0, again: 0 }]; }
function stepBees(w: World) {
  for (const q of w.k.bees) {
    q.t += DT; q.again -= DT; let g: Guard | undefined = w.guards[q.id]; if (!fair(w, g) || g.bees > 0) { g = w.guards.filter((o) => fair(w, o) && o.bees <= 0 && Math.hypot(o.x - q.x, o.y - 1.2 - q.y) < 7 && clear(w, q.x, q.y, o.x, o.y - 1.2)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (g) { q.id = g.id; q.pts = [[g.x, g.y - 1.2]]; } }
    if (!g || q.t > 7) { q.t = 99; continue; } const X = g.x, Y = g.y - 1.2; if (Math.hypot(X - q.x, Y - q.y) < 0.6) { fx(w, 'bees', X, Y, 0, g.id); noise(w, g.x, g.y, 5, 'buzz'); offFlight(w, g); swarm(w, g, Math.sign(X - q.x) || 1); q.t = 99; continue; }
    if (q.again <= 0) { q.again = 0.35; if (clear(w, q.x, q.y, X, Y)) q.pts = [[X, Y]]; else if (!q.pts.length || Math.hypot(q.pts[q.pts.length - 1][0] - X, q.pts[q.pts.length - 1][1] - Y) > 1.4) q.pts = flight(w, q.x, q.y, X, Y)?.slice(1) ?? q.pts; }
    let go = T.beesRun * DT; while (go > 0 && q.pts.length) { const [a, b] = q.pts[0], d = Math.hypot(a - q.x, b - q.y); if (d <= go) { q.x = a; q.y = b; go -= d; q.pts = q.pts.slice(1); } else { q.x += ((a - q.x) / d) * go; q.y += ((b - q.y) / d) * go; go = 0; } } if (!q.pts.length) q.again = Math.min(q.again, 0.05);
  } if (w.k.bees.some((q) => q.t >= 99)) w.k.bees = w.k.bees.filter((q) => q.t < 99);
}

// ---------------------------------------------------------------- the shark

/** Which floor you're pointing at, and where on it. */
export function finAt(w: World, dx: number, dy: number): { x: number; y: number; x0: number; x1: number } | null {
  const h = w.hero, m = Math.hypot(dx, dy) || 1, k = Math.min(1, T.finReach / m), X = h.x + dx * k, Y = h.y - 1.1 + dy * k; let best: { x: number; y: number; x0: number; x1: number } | null = null, bd = 3.6;
  for (const s of w.lv.spans) { if (s.x1 - s.x0 < 2) continue; const x = Math.max(s.x0 + 0.5, Math.min(s.x1 - 0.5, X)), d = Math.abs(x - X) + (s.y > Y - 0.4 ? s.y - Y : (Y - s.y) * 3); if (d < bd) { bd = d; best = { x, y: s.y, x0: s.x0, x1: s.x1 }; } } return best;
}
/** On the bit of floor it's in. */
export const wading = (q: { y: number; x0: number; x1: number }, o: { x: number; y: number }) => Math.abs(o.y - q.y) < 0.3 && o.x > q.x0 - 0.3 && o.x < q.x1 + 0.3;
export function release(w: World, dx: number, dy: number): boolean {
  const q = finAt(w, dx, dy), h = w.hero; if (!q || w.k.fin) return false; w.k.fin = { ...q, f: Math.sign(q.x - h.x) || h.f, v: 0, t: T.finTime, n: T.finEats, at: -2, ear: q.x, busy: 0.5, stiff: [] }; fx(w, 'shark', q.x, q.y); noise(w, q.x, q.y, 4, 'splash'); return true;
}
/** Making a noise on its floor, with their feet or with a gun. */
const stirring = (w: World, g: Guard) => Math.abs(g.x - g.px) > 0.008 || w.ev.some((e) => e.k === 'shot' && e.g === g.id);
/** Not a muscle. */
export const petrified = (w: World, g: Guard) => { const q = w.k.fin; return !!q && q.stiff.includes(g.id) && wading(q, g) && upright(g) && g.st !== 'stun'; };
/** Hostages have more sense than any of you. */
export const treading = (w: World, o: Hostage) => { const q = w.k.fin; return !!q && wading(q, o); };
const EEK = ['Don\u2019t. Move.', 'Is that a fin?', 'Nobody move.', 'It can smell fear, Kevin.', 'We\u2019re indoors!'];
function stepFin(w: World) {
  const q = w.k.fin, h = w.hero; if (!q) return; const dive = () => { fx(w, 'dived', q.x, q.y); w.k.fin = null; }; q.t -= DT; if (w.over) return dive(); if (q.busy > 0) { q.busy -= DT; q.v = 0; if (q.busy <= 0 && (q.n <= 0 || q.t <= 0)) dive(); return; } if (q.t <= 0) return dive();
  const men = w.guards.filter((g) => fair(w, g) && !g.tail && g.stair < 0 && g.nook === -1 && g.float <= 0 && wading(q, g)), me = h.st !== 'dead' && !has(w, 'shark.tame') && h.phase <= 0 && h.nook < 0 && wading(q, h) && ((h.st === 'ground' && Math.abs(h.x - h.px) > 0.008) || ['pin', 'strike', 'choke', 'tie', 'untie', 'work', 'mend'].includes(h.st));
  let at = -2, bd = 1e9; const try1 = (i: number, x: number) => { const d = Math.abs(x - q.x) - (q.at === i ? 1.5 : 0); if (d < bd) { bd = d; at = i; } }; for (const g of men) if (stirring(w, g)) try1(g.id, g.x); if (me) try1(-1, h.x);
  if (at !== -2) { if (q.at === -2) fx(w, 'fin', q.x, q.y); q.at = at; q.ear = at < 0 ? h.x : w.guards[at].x; } else if (Math.abs(q.ear - q.x) < 0.3) q.at = -2; // it's lost you
  const hunt = q.at !== -2, d = q.ear - q.x; if (hunt) q.f = Math.sign(d) || q.f; else if (q.x < q.x0 + 1) q.f = 1; else if (q.x > q.x1 - 1) q.f = -1; q.v = toward(q.v, q.f * (hunt ? T.finRun : 2.4), (hunt ? 26 : 8) * DT); q.x = Math.max(q.x0 + 0.2, Math.min(q.x1 - 0.2, q.x + q.v * DT));
  if (hunt && Math.abs(q.x - (q.at < 0 ? h.x : w.guards[q.at].x)) < 0.75) {
    if (q.at < 0) { // it's not fussy
      const g = h.st === 'pin' ? w.guards[h.g] : null, f = Math.sign(h.x - q.x) || -h.f; if (h.g >= 0) letGo(w); w.traps = [...w.traps, { x: h.x, y: q.y, t: 0.2, n: 0, ids: g && fair(w, g) ? [g.id] : [], hosts: [], ate: [], pool: true }]; q.n--; if (g) { stun(g, 2); g.vx = 0; } else hurt(w, f); if ((h.st as string) !== 'dead') { h.y -= 0.02; toAir(h); h.vx = f * 4.5; h.vy = -9; h.peak = h.y; h.leapt = true; h.inv = Math.max(h.inv, 0.7); }
    } else { const g = w.guards[q.at]; q.n--; w.traps = [...w.traps, { x: g.x, y: q.y, t: 0.2, n: 0, ids: [g.id], hosts: [], ate: [], pool: true }]; stun(g, 2); g.vx = 0; q.stiff = q.stiff.filter((i) => i !== g.id); }
    noise(w, q.x, q.y, 6, 'splash'); q.busy = q.at < 0 ? 2.6 : 1.5; q.at = -2; q.ear = q.x; const l = men.filter((g) => g.st !== 'stun' && !q.stiff.includes(g.id) && Math.abs(g.x - q.x) > 0.8 && Math.abs(g.x - q.x) < 13 && clear(w, g.x, g.y - 1.5, q.x, q.y - 0.6)); scare(w, l); return;
  }
  scare(w, men.filter((g) => g.st !== 'stun' && !fast(g) && !q.stiff.includes(g.id) && (q.x - g.x) * g.f > 0 && Math.abs(q.x - g.x) < 3.4 && Math.abs(q.x - g.x) > 0.9 && q.t < T.finTime - 0.5 && clear(w, g.x, g.y - 1.5, q.x, q.y - 0.3)));
}
function scare(w: World, l: Guard[]) { const q = w.k.fin; if (!q || !l.length) return; q.stiff = [...q.stiff, ...l.map((g) => g.id)]; l.forEach((g, i) => { g.vx = 0; g.aimT = 0; g.job = 'none'; g.f = Math.sign(q.x - g.x) || g.f; fx(w, 'frozen stiff', g.x, g.y - 1.6, 0, g.id); if (i < 2) say(w, g, one(EEK, g.id + w.tick + i)); }); }

/** A tick of all of them, once everybody's moved. */
export function stepBeasts(w: World) { stepWolf(w); stepBees(w); stepApes(w); stepFin(w); }
