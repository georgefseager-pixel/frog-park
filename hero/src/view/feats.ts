import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import type { Fin } from '../sim/beasts';
import { has, type World } from '../sim/sim';
import { T } from '../sim/tuning';
import type { Thing } from '../sim/wreck';
import { drawApe } from './beasts4';
import { drawFigure, pose, type Pose } from './figure';
import type { Lent } from './pairs';
import { S } from './scale';
import type { Wind } from './smoke';
/** Webs across doorways, bees that know the way, a fin in the carpet, a gale, and a light in the sky. */

/** What the reworked ones will do, if you let go now. */
export type FeatView =
  | { k: 'jolt'; x: number; y: number; lamps: Thing[]; q: { q: Thing; men: { id: number; x: number; y: number }[] } | null }
  | { k: 'fin'; x: number; y: number; q: { x: number; y: number; x0: number; x1: number } | null }
  | { k: 'strand'; x: number; y: number; q: { x: number; y0: number; y1: number } | null; men?: number[] }
  | { k: 'trail'; id: number; x: number; y: number; pts: [number, number][]; what: 'bees' | 'wolf' | 'ape'; men?: number[] }
  | { k: 'lamp'; id: number; x: number; y: number; men?: number[] }
  | { k: 'drop'; x: number; y: number; q: { x: number; y: number; out: number[]; dead: number[] } | null }
  | { k: 'trade'; g: number; q: number; x: number; y: number; hosts: number[]; men?: number[] };
export const FEATS = new Set(['livewire', 'panic', 'adrift', 'landed', 'shoved', 'splat', 'lugged', 'spun', 'stuck', 'torn', 'puffed', 'gripped', 'dropped', 'hive', 'fin', 'dived', 'skylight', 'healed']);

const wob = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); }, soft = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const RED = 0xff4b4b, OK = 0xffc400, VOLT = 0x7fe9ff, SILK = 0xf2f6ff, BEAM = 0xbfffdf, SWAP = 0xd29bff;

/** Strung up across the way through. You're looking at most of it edge on. */
function web(g: Graphics, q: { x: number; y0: number; y1: number }, k: number, t: number, tug: number, a = 1) {
  const cy = (q.y0 + q.y1) / 2, ry = (q.y1 - q.y0) / 2, rx = Math.min(0.46, ry * 0.36), N = 12, P = (i: number, r: number): [number, number] => { const o = (i / N) * 6.283 + 0.13, z = Math.sin(t * 34 + i * 2.1) * 0.035 * tug * (1 - r); return [(q.x + Math.cos(o) * rx * r * k + z + Math.sin(t * 1.3 + r * 3) * 0.012) * S, (cy + Math.sin(o) * ry * r * k) * S]; };
  for (let i = 0; i < N; i++) { g.moveTo(...P(i, 0)).lineTo(...P(i, 1)); } g.stroke({ width: 1.7, color: SILK, alpha: 0.8 * a, cap: 'round' });
  for (const [n, r] of [0.17, 0.32, 0.47, 0.62, 0.77, 0.9].entries()) { if (k < 0.3 + n * 0.12) break; g.moveTo(...P(0, r)); for (let i = 1; i <= N; i++) { const [x, y] = P(i, r), [u, v] = P(i - 0.5, r * 0.86); g.quadraticCurveTo(u, v, x, y); } g.stroke({ width: n < 2 ? 2 : 1.5, color: SILK, alpha: 0.72 * a, cap: 'round' }); }
  for (const [y, s] of [[q.y0, 1], [q.y1, -1]] as const) for (const u of [-0.42, 0.42]) { const [x2, y2] = P(s > 0 ? (u < 0 ? 8.2 : 9.8) : u < 0 ? 3.8 : 2.2, 0.84); g.moveTo((q.x + u) * S, y * S).lineTo(x2, y2); } g.stroke({ width: 1.7, color: SILK, alpha: 0.8 * a * Math.min(1, k * 1.4) });
  for (let i = 0; i < 4; i++) { const [x, y] = P(i * 3.1 + 1, 0.55 + (i % 2) * 0.22), z = Math.max(0, Math.sin(t * 1.9 + i * 1.7)) ** 6; if (z > 0.05) g.circle(x, y, 2.6 * z).fill({ color: 0xffffff, alpha: a }); }
}
/** A dozen or so of them, none of them happy. */
function swarm(g: Graphics, x: number, y: number, t: number, n: number, wide: number, vx = 0) {
  for (let i = 0; i < n; i++) { const a = t * (6 + (i % 5)) + i * 2.4, r = wide * (0.35 + wob(i + 3) * 0.65), X = (x + Math.cos(a) * r - vx * wob(i + 7) * 0.05) * S, Y = (y + Math.sin(a * 1.23 + i) * r * 0.8) * S, f = Math.sign(-Math.sin(a) + vx * 0.4) || 1; g.ellipse(X - f, Y - 4, 4.2, 2.6).fill({ color: 0xffffff, alpha: 0.6 }); g.ellipse(X, Y, 5.6, 4).fill(0xffc62e); g.rect(X - f * 1.2 - 1, Y - 3.6, 2, 7.2).fill(0x2a1c08); g.rect(X - f * 4 - 0.8, Y - 2.6, 1.6, 5.2).fill(0x2a1c08); g.circle(X + f * 4.6, Y - 0.4, 2.2).fill(0x2a1c08); }
}
/** As much of it as you're going to see till it's too late. `up`: how far out. `go`: how hard it's swimming. */
function fin(g: Graphics, x: number, y: number, f: number, up: number, go: number, t: number, a = 1) {
  if (up < 0.02) return; const h = 0.5 * up, w = 0.62 + go * 0.5, E = (u: number, v: number, rx: number, ry: number, c: number, al: number) => g.ellipse((x + u * f) * S, (y + v) * S, rx * S, ry * S).fill({ color: c, alpha: al * a }); E(-0.25, 0, w + 0.3, 0.075, 0x173a5c, 0.55); E(-0.2, -0.004, w, 0.05, 0x3f8fc4, 0.7);
  for (let i = 0; i < 4; i++) { const u = (t * (0.8 + go * 1.6) + i / 4) % 1, L = 0.35 + u * (0.8 + go * 1.3), al = (1 - u) * (0.35 + go * 0.55) * a; for (const s of [-1, 1]) g.moveTo((x + (0.34 - u * 0.2) * f) * S, (y + s * 0.012) * S).quadraticCurveTo((x - L * 0.5 * f) * S, (y + s * 0.03 * (1 + u)) * S, (x - L * f) * S, (y + s * 0.055 * (1 + u)) * S).stroke({ width: 2.2, color: 0xd9f4ff, alpha: al, cap: 'round' }); }
  const P = (u: number, v: number): [number, number] => [(x + u * f) * S, (y - v * h * 2) * S], sway = Math.sin(t * (5 + go * 14)) * 0.05; // the tail, a good way back
  g.moveTo(...P(-0.98 + sway, 0)).quadraticCurveTo(...P(-1.1 + sway, 0.2), ...P(-1.24 + sway, 0.3)).quadraticCurveTo(...P(-1.13 + sway, 0.14), ...P(-1.14 + sway, 0)).fill({ color: 0x4a5e78, alpha: a });
  g.moveTo(...P(0.3, 0)).quadraticCurveTo(...P(0.14, 0.42), ...P(-0.2, 0.5)).quadraticCurveTo(...P(-0.06, 0.24), ...P(-0.13, 0)).fill({ color: 0x59708c, alpha: a }); g.moveTo(...P(0.27, 0.05)).quadraticCurveTo(...P(0.12, 0.4), ...P(-0.17, 0.485)).stroke({ width: 3.2, color: 0x8ea6c0, alpha: a, cap: 'round' });
  for (let i = 0; i < 5; i++) { const u = (t * (2 + go * 3) + wob(i)) % 1; g.circle((x + (0.28 + u * 0.16) * f) * S, (y - 0.02 - Math.sin(u * Math.PI) * (0.06 + go * 0.2) * (0.5 + wob(i + 5))) * S, (0.022 + go * 0.022) * (1 - u) * S).fill({ color: 0xffffff, alpha: 0.85 * a * up }); }
}
/** Along the wiring: up the wall, over the ceiling, and out at the light. `q`: how far it's got; `k`: how much is left of it. */
export function wire(g: Graphics, x: number, y: number, x2: number, y2: number, t: number, q: number, k: number) {
  const top = y2 - 0.3, L = [Math.abs(y - top), Math.abs(x2 - x), 0.3], all = L[0] + L[1] + L[2], at = (d: number): [number, number] => (d <= L[0] ? [x, lerp(y, top, d / Math.max(0.01, L[0]))] : d <= L[0] + L[1] ? [lerp(x, x2, (d - L[0]) / Math.max(0.01, L[1])), top] : [x2, lerp(top, y2, (d - L[0] - L[1]) / L[2])]), n = Math.max(6, Math.ceil(all / 0.22)), step = Math.floor(t * 30);
  for (const [w, c, a] of [[11, 0x4aa8ff, 0.4], [3.4, 0xffffff, 1]]) { for (let i = 0; i <= n * q; i++) { const [X, Y] = at((all * i) / n), j = i % n ? 0.1 : 0; const u = (X + (wob(i * 3.1 + step) - 0.5) * j * 2) * S, v = (Y + (wob(i * 5.3 + step) - 0.5) * j * 2) * S; if (i) g.lineTo(u, v); else g.moveTo(u, v); } g.stroke({ width: w * k, color: c, alpha: a * Math.min(1, k * 1.5), cap: 'round', join: 'round' }); }
  if (q < 1) { const [X, Y] = at(all * q); g.circle(X * S, Y * S, 11).fill({ color: 0x9fe6ff, alpha: 0.6 }).circle(X * S, Y * S, 5).fill(0xffffff); }
}

// ---------------------------------------------------------------- what they look like

/** Leaning into it, and going backwards anyway. */
export function windswept(t: number, id: number): Pose { const z = Math.sin(t * 23 + id) * 0.03, u = Math.sin(t * 9 + id) * 0.06; return pose({ hip: [-0.1, 0.72], neck: [0.2, 1.17 + z * 0.3], head: [0.34, 1.29 + z], hl: [0.6, 1.36 + z], hr: [0.54, 1.2 - z], fl: [-0.46 + u, 0], fr: [0.16 + u * 0.6, 0.0], tl: 0.35, tr: 0.35 }); }
/** Hanging on to the frame, and flying from it like washing. */
export function washing(t: number, id: number): Pose { const z = Math.sin(t * 17 + id) * 0.07, y = Math.sin(t * 13 + id) * 0.05; return pose({ hip: [-0.92, 1.18 + y], neck: [-0.44, 1.26], head: [-0.27, 1.38 + z * 0.2], hl: [0.06, 1.44], hr: [0.08, 1.14], fl: [-1.6, 1.1 + z], fr: [-1.52, 1.32 - z], tl: 1.4, tr: 1.4 }); }
/** Something's got its hands over his eyes. One of his is trying to get them off, and the other's feeling for the wall. */
export function blindfold(t: number, ph: number, v: number): Pose { const k = soft(v / 1.2), z = Math.sin(t * 15) * 0.03, s = Math.sin(t * 3.7) * 0.07, u = Math.sin(ph) * 0.3 * k, a = Math.max(0, Math.cos(ph)) * 0.12 * k, b = Math.max(0, -Math.cos(ph)) * 0.12 * k; return pose({ hip: [-0.06 + s * 0.5, 0.83], neck: [-0.02 + s, 1.34], head: [0.03 + s * 1.2, 1.52], hl: [0.08 + s + z, 1.62 + z], hr: [0.56 + Math.sin(t * 5.3) * 0.07, 1.26 + Math.sin(t * 4.1) * 0.18], fl: [-0.19 - u, b], fr: [0.17 + u, a] }); }
/** On your knees with your hands behind your back, and keeping your head down. */
export const captive = (t: number): Pose => { const z = Math.sin(t * 2.1) * 0.006; return pose({ hip: [-0.06, 0.53], neck: [0.02, 1.03 + z], head: [0.12, 1.17 + z], hl: [-0.24, 0.6], hr: [-0.22, 0.56], fl: [-0.5, 0], fr: [-0.46, 0], tl: -1.1, tr: -1.1 }); };
/** Nothing holding you down. */
export const weightless = (t: number, vx: number, vy: number): Pose => { const v = Math.min(1, Math.hypot(vx, vy) / 5), z = Math.sin(t * 2.2) * 0.06, y = Math.cos(t * 1.7) * 0.05; return pose({ rot: Math.sin(t * 0.9) * 0.16 * (1 - v) + v * 0.95, hip: [-0.05, 0.88], neck: [0.03, 1.4], head: [0.08, 1.6], hl: [-0.42 - z, 1.3 + y - v * 0.5], hr: [0.3 + v * 0.1, 1.52 + z + v * 0.3], fl: [-0.3, 0.2 + z], fr: [0.16, 0.24 - z] }); };

export class Feats {
  private ways = new Map<string, number>(); private out = 0; private puff = 0; private dir = 1; private last: Fin | null = null; private pets = new Map<object | number, [number, number, number]>();
  reset() { this.ways.clear(); this.out = this.puff = 0; this.last = null; this.pets.clear(); }

  event(w: World, n: string, x: number, y: number, v: number, o: Lent) {
    const { F } = o; switch (n) {
      case 'livewire': o.star(x, y, 0.35, VOLT); o.bits('spark', 12, x, y, 0, -0.6, 3, 0.05, 0.5); break;
      case 'panic': o.bits('dust', 7, x - v * 0.2, o.floor - 0.05, -v * 3, -0.8, 2, 0.13, 0.45); break;
      case 'adrift': for (const r of [0.8, 1.3]) F.cone(x, y, -Math.PI / 2, 0xc9a6ff, r, 0.3 + r * 0.1); break;
      case 'landed': o.bits('dust', 5, x, o.floor - 0.05, 0, -0.5, 2, 0.1, 0.4); break;
      case 'shoved': o.star(x - v * 0.3, y, 0.55, 0xffffff); for (const r of [0.6, 1]) F.cone(x, y, v < 0 ? Math.PI : 0, 0xc9a6ff, r, 0.22 + r * 0.08); break;
      case 'splat': o.star(x, y, 0.85, 0xffffff); o.bits('dust', 12, x, y, 0, 0.4, 4, 0.14, 0.5); o.shake(0.1, 0.05); break;
      case 'lugged': o.bits('spark', 10, x, y, Math.sign(w.hero.x - x) * 5, -1, 3, 0.05, 0.4); F.tug(w.hero.x, w.hero.y - 1, x, y); break;
      case 'spun': this.ways.set(key(x), 0); o.star(x, y - v / 2, 0.3, SILK); o.star(x, y + v / 2, 0.3, SILK); break;
      case 'stuck': o.star(x, y, 0.5, SILK); o.shake(0.05, 0); break;
      case 'torn': for (let i = 0; i < 12; i++) o.bits('dust', 1, x + (wob(i) - 0.5) * 0.5, y + (wob(i + 4) - 0.5) * 2, 0, 0.5, 1.2, 0.07, 0.6); break;
      case 'puffed': o.bits('dust', 4, x + v * 0.3, y, v * 1.4, -0.2, 0.5, 0.09, 0.5); break;
      case 'gripped': o.bits('dust', 4, x, y, v * 2, 0, 1, 0.08, 0.35); break;
      case 'dropped': o.bits('dust', 9, x, o.floor - 0.05, 0, -0.6, 2.4, 0.13, 0.45); break;
      case 'hive': o.star(x, y, 0.4, 0xffc62e); break;
      case 'fin': o.bits('wet', 9, x, y - 0.05, 0, -2, 2, 0.06, 0.5); break;
      case 'dived': o.bits('wet', 14, x, y - 0.05, 0, -2.6, 2.4, 0.07, 0.6); break;
      case 'skylight': o.bits('wood', 16, x, y + 0.2, 0, 1.5, 3, 0.1, 1.2); o.bits('dust', 18, x, y, 0, 1, 3, 0.18, 0.8); for (const u of [-v, v]) o.bits('spark', 10, x + u, y, 0, 2, 2.5, 0.06, 0.6); o.shake(0, 0.12); break;
      case 'healed': F.cone(x, y, -Math.PI / 2, 0x8dffb0, 0.8, 0.3); break;
    }
  }
  /** Up on the walls and across the doorways, behind everybody. */
  back(g: Graphics, w: World, dt: number, t: number) {
    const k = w.k; for (const q of k.webs) { const i = key(q.x), n = Math.min(1, (this.ways.get(i) ?? 1) + dt * 4.5); this.ways.set(i, n); web(g, q, soft(n), t, q.pull > 0 ? 1 : 0); } if (!k.webs.length && this.ways.size) this.ways.clear();
    for (const i of k.live) { const r = w.lv.rooms[i], x = r.sw, y = r.y1 - 1.3, n = Math.floor(t * 9 + i); if (wob(n) > 0.45) for (let j = 0; j < 2; j++) { const a = wob(n + j * 3) * 6.283, L = 0.14 + wob(n + j) * 0.16; g.moveTo(x * S, y * S).lineTo((x + Math.cos(a + 0.5) * L * 0.6) * S, (y + Math.sin(a + 0.5) * L * 0.6) * S).lineTo((x + Math.cos(a) * L) * S, (y + Math.sin(a) * L) * S).stroke({ width: 2.4, color: 0xbff2ff, cap: 'round', join: 'round' }); } }
  }
  /** In front of the men. */
  front(g: Graphics, w: World, dt: number, t: number) {
    this.apes(g, w, dt, t);
    const k = w.k, q = k.fin; for (const o of k.webs) if (o.pull > 0 || w.guards.some((e) => e.web > 0 && Math.abs(e.x - o.x) < 0.5)) web(g, o, 1, t, 1, 0.45);
    if (q) this.last = { ...q }; const hid = !q || q.busy > 0, f = q ?? this.last; this.out = clamp(this.out + (hid ? -dt * 6 : dt * 3.2), 0, 1); if (f && this.out > 0) { const go = clamp((Math.abs(f.v) - 1.6) / 5, 0, 1); this.dir += (f.f - this.dir) * (1 - Math.exp(-dt * 14)); fin(g, f.x, f.y, this.dir < 0 ? -1 : 1, soft(this.out) * (0.62 + go * 0.38), go, t); } if (!q && this.out <= 0) this.last = null;
    for (const b of k.bees) { const [x2, y2] = b.pts[0] ?? [b.x, b.y], m = Math.hypot(x2 - b.x, y2 - b.y) || 1, k2 = Math.min(1, b.t * 3); for (let i = 1; i < 7; i++) g.circle((b.x - ((x2 - b.x) / m) * i * 0.2 + Math.sin(t * 20 + i * 2) * 0.05) * S, (b.y - ((y2 - b.y) / m) * i * 0.2 + Math.cos(t * 17 + i) * 0.05) * S, 3.2 - i * 0.35).fill({ color: i % 2 ? 0xffc62e : 0x2a1c08, alpha: 0.7 - i * 0.09 }); swarm(g, b.x, b.y, t, Math.round(5 + k2 * 11), 0.2 + k2 * 0.22, ((x2 - b.x) / m) * 5); }
  }
  /** On its way there, or on its way back. It runs where there's something to run on. */
  apes(g: Graphics, w: World, dt: number, t: number) {
    if (!w.k.apes.length) { if (this.pets.size) this.pets.clear(); return; } w.k.apes.forEach((q, i) => {
      if (q.st === 'on') { this.pets.set(i, [q.x, q.y + 0.2, 0]); return; } const m = q.st === 'go' ? w.guards[q.id] : null, far = m ? Math.hypot(m.x - q.x, m.y - 1.2 - q.y) : 9, fl = floorOf(w, q.x, q.y - 0.2), run = fl - q.y < 1.75 && far > 1.9, y = run ? fl : q.y + 0.35, was = this.pets.get(i) ?? [q.x, y, 0], jump = Math.hypot(q.x - was[0], q.y - was[1]) > 3.5, k = 1 - Math.exp(-dt * 16), p: [number, number, number] = jump ? [q.x, y, 0] : [lerp(was[0], q.x, 1 - Math.exp(-dt * 40)), lerp(was[1], y, k), 0];
      this.pets.set(i, p); drawApe(g, p[0], p[1], q.f, t, run && Math.abs(p[1] - fl) < 0.22 ? 'run' : 'leap', S, q.gun ? (h, a, f) => gun(g, h, a, f, q.gun === 'shot' || q.gun === 'snipe') : null, q.id, 0);
    });
  }
  /** All that breath has to go somewhere. */
  gusts(w: World, dt: number, blow: (q: Wind) => void) {
    const q = w.k.gale, h = w.hero; if (!q) { this.puff = 0; return; } this.puff += dt * (q.up ? 60 : 44); while (this.puff > 1) { this.puff--; const i = Math.floor(Math.random() * q.ways.length), f = q.ways[i], d = Math.random() ** 0.8 * Math.min(q.far[i], T.galeFar), y0 = h.y - h.h * 0.82, y = h.y - 0.2 - Math.random() * 2; blow({ x: h.x + f * (0.3 + d), y: lerp(y0, y, Math.min(1, d / 3)), d: f, t: 0, v: lerp(21, 9, d / T.galeFar), L: 0.9 + Math.random() * 1.7, ph: Math.random() * 6, curl: Math.random() < 0.2, hot: has(w, 'x.hot') }); }
  }

  /** What you're about to do. */
  preview(g: Graphics, w: World, c: FeatView, t: number) {
    const h = w.hero, hx = h.x, hy = h.y - h.h * 0.6, line = (pts: [number, number][], col: number, a = 0.8, wide = 3) => { let left = 0; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i - 1], dx = pts[i][0] - x, dy = pts[i][1] - y, L = Math.hypot(dx, dy); let d = left; for (; d < L; d += 0.42) g.moveTo((x + (dx / L) * d) * S, (y + (dy / L) * d) * S).lineTo((x + (dx / L) * Math.min(L, d + 0.2)) * S, (y + (dy / L) * Math.min(L, d + 0.2)) * S); left = d - L; } g.stroke({ width: wide, color: col, alpha: a, cap: 'round' }); };
    const no = (x: number, y: number) => g.moveTo((x - 0.22) * S, (y - 0.22) * S).lineTo((x + 0.22) * S, (y + 0.22) * S).moveTo((x + 0.22) * S, (y - 0.22) * S).lineTo((x - 0.22) * S, (y + 0.22) * S).stroke({ width: 5, color: RED, cap: 'round' }), ring = (e: { x: number; y: number }, col: number, r = 1.05) => g.circle(e.x * S, (e.y - 0.9) * S, r * S).stroke({ width: 5, color: col }), men = w.guards;
    if (c.k === 'jolt') {
      const on = c.q?.q; for (const q of c.lamps) if (q !== on) g.circle(q.x * S, (q.y0 + 0.45) * S, (0.3 + Math.sin(t * 5 + q.x) * 0.025) * S).stroke({ width: 3, color: 0xffffff, alpha: 0.85 }); if (!c.q) { if (!Number.isNaN(c.x)) no(c.x, c.y); return; } const q = c.q.q, y = q.y0 + 0.45, low = floorOf(w, q.x, y), top = q.y0 + 0.12; line([[hx, hy], [hx, Math.min(hy, top)], [q.x, top], [q.x, y]], VOLT, 0.95, 4);
      g.poly([(q.x - 0.16) * S, y * S, (q.x + 0.16) * S, y * S, (q.x + T.voltWide) * S, low * S, (q.x - T.voltWide) * S, low * S]).fill({ color: VOLT, alpha: 0.13 }); g.moveTo((q.x - T.voltWide) * S, low * S).lineTo((q.x + T.voltWide) * S, low * S).stroke({ width: 4, color: VOLT, alpha: 0.9 }); g.circle(q.x * S, y * S, 0.36 * S).stroke({ width: 5, color: VOLT });
      for (const m of c.q.men) { const e = men[m.id]; if (m.x !== q.x || Math.abs(m.y - q.y0 - 0.5) > 0.1) line([[m.x, m.y], [e.x, e.y - 1]], VOLT, 0.9, 4); ring(e, VOLT); }
    } else if (c.k === 'strand') { const q = c.q; if (!q) { if (!Number.isNaN(c.x)) { line([[hx, hy], [c.x, c.y]], RED); no(c.x, c.y); } return; } line([[hx, hy], [q.x, clamp(c.y, q.y0 + 0.3, q.y1 - 0.3)]], SILK); web(g, q, 1, t, 0, 0.85); g.moveTo((q.x - 0.5) * S, q.y1 * S).lineTo((q.x + 0.5) * S, q.y1 * S).moveTo((q.x - 0.5) * S, q.y0 * S).lineTo((q.x + 0.5) * S, q.y0 * S).stroke({ width: 5, color: OK, cap: 'round' });
    } else if (c.k === 'trail') {
      const e = men[c.id]; if (!e || !c.pts.length) { if (!Number.isNaN(c.x)) g.circle(c.x * S, c.y * S, 7).stroke({ width: 3, color: 0xffffff, alpha: 0.6 }); return; } const col = c.what === 'bees' ? 0xffc62e : c.what === 'ape' ? 0xeac39a : 0xe6ecf8; let d = c.what === 'wolf' ? 0.5 : 0, n = 0; const gap = c.what === 'bees' ? 0.4 : c.what === 'ape' ? 0.85 : 0.62;
      for (let i = 1; i < c.pts.length; i++) { const [x, y] = c.pts[i - 1], dx = c.pts[i][0] - x, dy = c.pts[i][1] - y, L = Math.hypot(dx, dy); if (L < 0.01) continue; for (; d < L; d += gap) { const X = x + (dx / L) * d, Y = y + (dy / L) * d, z = 0.6 + 0.4 * Math.sin(t * 9 - n * 0.7); if (c.what === 'bees') g.circle(X * S, (Y + Math.sin(n * 1.3 + t * 7) * 0.05) * S, 4.6).fill({ color: n % 2 ? col : 0x2a1c08, alpha: 0.95 }); else if (c.what === 'ape') { const u = ((t * 1.6) % 1) * gap, A = X + (dx / L) * u, B = Y + (dy / L) * u; g.moveTo((A - 0.26) * S, (B + 0.12) * S).quadraticCurveTo(A * S, (B - 0.3) * S, (A + 0.26) * S, (B + 0.12) * S).stroke({ width: 8, color: 0x3a2418, alpha: z, cap: 'round' }).stroke({ width: 4, color: col, cap: 'round' }); } else paw(g, X, Y - 0.04 + (n % 2) * 0.08, Math.atan2(dy, dx), col, z); n++; } d -= L; } ring(e, col);
    } else if (c.k === 'fin') {
      if (!c.q) { line([[hx, hy], [c.x, c.y]], RED); return void no(c.x, c.y); } const { x, y, x0, x1 } = c.q; line([[hx, hy], [x, y - 0.4]], 0x8fd0ff); g.rect(x0 * S, (y - 0.1) * S, (x1 - x0) * S, 0.17 * S).fill({ color: 0x3f8fc4, alpha: 0.5 }); for (let u = x0 + ((t * 0.5) % 1) * 0.8; u < x1; u += 0.8) g.moveTo(u * S, (y - 0.02) * S).quadraticCurveTo((u + 0.2) * S, (y - 0.09) * S, (u + 0.4) * S, (y - 0.02) * S); g.stroke({ width: 3, color: 0xd9f4ff, alpha: 0.85, cap: 'round' }); fin(g, x, y, x < h.x ? -1 : 1, 1, 0.3, t, 0.95);
    } else if (c.k === 'lamp') {
      const e = men[c.id]; if (!e) { if (!Number.isNaN(c.x)) g.circle(c.x * S, c.y * S, 7).stroke({ width: 3, color: BEAM, alpha: 0.7 }); return; } line([[hx, hy], [e.x, e.y - 1]], BEAM); shaft(g, w, e.x, e.y, 0.5 + Math.sin(t * 6) * 0.08); ring(e, BEAM);
    } else if (c.k === 'drop') {
      if (!c.q) { line([[hx, hy], [c.x, c.y]], RED); return void no(c.x, c.y); } const { x, y, out, dead } = c.q, bad = dead.length > 0, col = bad ? RED : BEAM; shaft(g, w, x, y, 0.5 + Math.sin(t * 6) * 0.08, col); drawFigure(g, x, y, 1, pose({ hl: [-0.4, 1.7], hr: [0.42, 1.66], fl: [-0.2, 0.16], fr: [0.2, 0.2] }), { near: col, far: col, body: col, head: col, hero: true, bulk: 1 }, S); for (const i of [...out, ...dead]) if (Math.hypot(men[i].x - x, men[i].y - y) < 30 && men[i].st !== 'away') ring(men[i], dead.includes(i) ? RED : OK); if (bad) g.ellipse(x * S, y * S, 0.6 * S, 0.12 * S).stroke({ width: 5, color: RED });
    } else {
      const e = men[c.g] ?? w.hostages[c.q], col = SWAP; for (const i of c.hosts) if (i !== c.q || men[c.g]) { const q = w.hostages[i]; g.circle(q.x * S, (q.y - 0.7) * S, (0.8 + Math.sin(t * 5) * 0.03) * S).stroke({ width: 3, color: 0xffffff, alpha: 0.85 }); } if (!e) { if (!Number.isNaN(c.x)) g.circle(c.x * S, c.y * S, 7).stroke({ width: 3, color: 0x8d78dc }); return; } const ey = e.y - (men[c.g] ? 0.9 : 0.7), dx = e.x - hx, dy = ey - hy, m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, u = (t * 0.9) % 1;
      for (const s of [-1, 1]) { const P = (q: number): [number, number] => { const b = Math.sin(q * Math.PI) * 0.55 * s; return [hx + dx * q + nx * b, hy + dy * q + ny * b]; }, pts: [number, number][] = []; for (let i = 0; i <= 14; i++) pts.push(P(0.1 + (i / 14) * 0.8)); line(pts, col, 0.75); const q = s > 0 ? 0.1 + u * 0.8 : 0.9 - u * 0.8, [X, Y] = P(q), [X2, Y2] = P(q + 0.02 * s), a = Math.atan2(Y2 - Y, X2 - X), A = (r: number, o: number): [number, number] => [(X + Math.cos(a + o) * r) * S, (Y + Math.sin(a + o) * r) * S]; g.poly([...A(0.24, 0), ...A(0.2, 2.4), ...A(0.2, -2.4)]).fill(col); } g.circle(e.x * S, ey * S, (men[c.g] ? 1.05 : 0.85) * S).stroke({ width: 5, color: col });
    }
  }
}
const key = (x: number) => x.toFixed(2);
/** What's under there. */
const gun = (g: Graphics, h: [number, number], a: number, f: number, long: boolean) => { const c = Math.cos(a) * f, s = Math.sin(a), L = long ? 0.5 : 0.2; g.moveTo(h[0], h[1]).lineTo(h[0] + c * L * S, h[1] + s * L * S).stroke({ width: 0.07 * S, color: 0x23283a, cap: 'round' }).moveTo(h[0], h[1]).lineTo(h[0] - c * 0.03 * S, h[1] + 0.1 * S).stroke({ width: 0.06 * S, color: 0x23283a, cap: 'round' }); };
function floorOf(w: World, x: number, y: number): number { let best = y + 9; for (const s of w.lv.solids) if (x > s.x0 && x < s.x1 && s.y0 > y && s.y0 < best) best = s.y0; return best; }
/** From wherever they're parked. */
function shaft(g: Graphics, w: World, x: number, y: number, k: number, col = BEAM) { const top = (w.lv.building.y0 - 14) * S, X = x * S, Y = y * S; g.poly([X - 0.3 * S, top, X + 0.3 * S, top, X + 0.75 * S, Y, X - 0.75 * S, Y]).fill({ color: col, alpha: 0.3 * k }).poly([X - 0.14 * S, top, X + 0.14 * S, top, X + 0.36 * S, Y, X - 0.36 * S, Y]).fill({ color: 0xffffff, alpha: 0.25 * k }).ellipse(X, Y, 0.75 * S, 0.11 * S).fill({ color: 0xffffff, alpha: 0.6 * k }); }
/** One foot. There'll be others. */
function paw(g: Graphics, x: number, y: number, a: number, col: number, al: number) { const P = (u: number, v: number): [number, number] => [(x + Math.cos(a) * u - Math.sin(a) * v) * S, (y + Math.sin(a) * u + Math.cos(a) * v) * S]; g.circle(...P(-0.02, 0), 4.4).fill({ color: col, alpha: al }); for (const [u, v] of [[0.09, -0.09], [0.13, -0.03], [0.13, 0.04], [0.08, 0.1]]) g.circle(...P(u, v), 2.2).fill({ color: col, alpha: al }); }
