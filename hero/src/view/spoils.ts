import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import { down, type World } from '../sim/sim';
import { GAS, helped, plankFar, type Throw } from '../sim/spoils';
import { ceiling } from '../sim/stow';
import { pose, type Drawn, type Pose } from './figure';
import type { Lent } from './pairs';
import { Pin } from './people';
import { S } from './scale';
/** A rope with two ends, a balloon, a building on the move and a plank. */

export interface SpoilView { k: 'barb'; s: Throw; /** Where the last one went. */ from: [number, number] | null; pts: [number, number][]; out: number[]; dead: number[]; x: number; y: number }
export const SPOILT = new Set(['speared', 'snagline', 'stuckin', 'winding', 'letgo', 'poked', 'pop', 'giggle', 'caughtit', 'shunt', 'plank', 'plankdown', 'planked', 'planksnap', 'plankswing']);

const HEMP = 0xb08a4a, STEEL = 0xdfe6f2, WOOD = 0xd2a162, WOOD2 = 0xa8763c, PINK = 0xff7fc0, INK = 0x14171f, FOG = [0xff9ad8, 0xffc4ea, 0xd87ad0], rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };

/** Point first. `u`, `v`: which way it's going. */
function spear(g: Graphics, x: number, y: number, u: number, v: number, a = 1) {
  const q = new Pin(g, (p, r) => [(x + u * p - v * r) * S, (y + v * p + u * r) * S], undefined, a); q.l(0.055, 0x7a5a34, -0.62, 0, 0.04, 0).l(0.018, 0x9c7748, -0.6, -0.012, 0, -0.012).p(STEEL, 0.32, 0, 0, -0.12, 0.07, 0, 0, 0.12).p(0x8a96b0, 0.32, 0, 0, 0.12, 0.07, 0);
}
/** From here to there. `sag`: how much of it's spare. */
function rope(g: Graphics, x: number, y: number, X: number, Y: number, sag: number, a = 1) {
  const mx = (x + X) / 2, my = (y + Y) / 2 + sag; g.moveTo(x * S, y * S).quadraticCurveTo(mx * S, my * S, X * S, Y * S).stroke({ width: 5, color: 0x5d4420, alpha: a, cap: 'round' }).moveTo(x * S, y * S).quadraticCurveTo(mx * S, my * S, X * S, Y * S).stroke({ width: 3, color: HEMP, alpha: a, cap: 'round' });
}
/** Two eyes and a big smile. `r`: how full. */
function loon(g: Graphics, x: number, y: number, r: number, tilt: number, string: [number, number]) {
  const q = new Pin(g, (u, v) => [(x + (u * Math.cos(tilt) - v * Math.sin(tilt)) * r) * S, (y + (u * Math.sin(tilt) + v * Math.cos(tilt)) * r) * S], undefined, 1, S * r); const [kx, ky] = [x - Math.sin(tilt) * 0.42 * r, y + Math.cos(tilt) * 0.42 * r];
  g.moveTo(kx * S, ky * S).quadraticCurveTo((kx + string[0]) / 2 * S + 5, (ky + string[1]) / 2 * S, string[0] * S, string[1] * S).stroke({ width: 1.6, color: 0xf4f1e8, alpha: 0.85 });
  const egg = (k: number) => { const l: number[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, b = Math.sin(a); l.push(Math.cos(a) * 0.31 * k * (b > 0 ? 1 - b * 0.14 : 1), b * (b > 0 ? 0.39 : 0.34) * k); } return l; };
  q.p(0xc2418a, ...egg(1.06)).p(PINK, ...egg(1)).p(0xc2418a, -0.05, 0.45, 0.05, 0.45, 0, 0.37); q.l(0.05, 0xffd0ea, -0.2, -0.06, -0.17, -0.19, -0.08, -0.26); q.c(-0.1, -0.04, 0.035, INK).c(0.1, -0.04, 0.035, INK).l(0.032, INK, -0.15, 0.08, -0.08, 0.17, 0, 0.195, 0.08, 0.17, 0.15, 0.08);
}
/** A long bit of wood. `k`: how much of it's side on to you. */
function board(g: Graphics, x: number, y: number, half: number, k: number, a = 0, al = 1) {
  const c = Math.cos(a), s = Math.sin(a), L = Math.max(0.11, half * Math.abs(k)), q = new Pin(g, (u, v) => [(x + u * c - v * s) * S, (y + u * s + v * c) * S], undefined, al); q.p(0x6b4a24, -L - 0.02, -0.085, L + 0.02, -0.085, L + 0.02, 0.085, -L - 0.02, 0.085).p(WOOD, -L, -0.065, L, -0.065, L, 0.02, -L, 0.02).p(WOOD2, -L, 0.02, L, 0.02, L, 0.065, -L, 0.065);
  if (Math.abs(k) > 0.4) for (let i = 0; i < 5; i++) { const u = lerp(-L, L, (i + 0.35 + rnd(i) * 0.3) / 5); q.l(0.012, WOOD2, u - 0.16, -0.03 + rnd(i + 7) * 0.02, u + 0.14, -0.035 + rnd(i + 3) * 0.03); }
}
/** Can't stop. `n`: which of them he is. */
export function giddy(t: number, n: number): Pose {
  const u = t * 15 + n * 1.7, j = Math.sin(u) * 0.028, back = Math.sin(t * 1.9 + n * 2.1) > 0.25; return back ? pose({ hip: [0.03, 0.76 + j * 0.4], neck: [-0.13, 1.24 + j], head: [-0.27, 1.4 + j], nod: 0.55, hl: [0.16, 0.92 + j], hr: [0.2, 0.86 + j], fl: [-0.2, 0], fr: [0.24, 0] }) : pose({ hip: [-0.2, 0.68 + j * 0.4], neck: [0.13, 1.02 + j], head: [0.28, 1.1 + j * 1.4], nod: -0.3, hl: [0.12, 0.8 + j], hr: [0.22, 0.4 + j * 0.5], fl: [-0.22, 0], fr: [0.2, 0], tl: -0.5 });
}
/** Hanging off a hook by his coat. */
export const coathook = (t: number, n: number): Pose => pose({ rot: Math.sin(t * 1.4 + n) * 0.07, hip: [0.02, 0.78], neck: [0, 1.3], head: [0.14, 1.36], nod: -0.6, hl: [-0.2, 0.84], hr: [0.24, 0.8], fl: [-0.07, 0.03], fr: [0.12, 0.06], kl: [-0.02, 0.42], kr: [0.12, 0.44] });
/** Both hands on the floor, and pull. `t`: how long since. */
export const heaving = (t: number): Pose => { const k = clamp(t / 0.12, 0, 1), o = clamp((t - 0.3) / 0.25, 0, 1); return pose({ hip: [-0.3 - k * 0.12 * (1 - o), 0.6 + o * 0.14], neck: [0.08 - k * 0.14, 0.86 + o * 0.3], head: [0.22 - k * 0.12, 0.92 + o * 0.38], nod: 0.3, hr: [0.46 - k * 0.3, 0.05 + o * 0.6], hl: [0.36 - k * 0.3, 0.06 + o * 0.6], fl: [-0.5, 0], fr: [0.3, 0], tl: -0.6 }); };

export class Spoils {
  private n = 0; private age = 9; private heave = { t: 9, f: 0 }; private bits: { x: number; y: number; vx: number; vy: number; a: number; va: number; half: number; t: number }[] = [];
  reset() { this.n = 0; this.age = this.heave.t = 9; this.bits = []; }
  /** How long since he shoved it. */ get since() { return this.heave.t; }
  /** How far the building's jumped, just now. */
  get lurch() { const t = this.heave.t; return t > 0.9 ? 0 : -this.heave.f * 0.85 * (t < 0.07 ? t / 0.07 : (1 - (t - 0.07) / 0.83) ** 2 * Math.cos((t - 0.07) * 9)); }
  event(w: World, n: string, x: number, y: number, v: number, o: Lent) {
    switch (n) {
      case 'speared': o.pow(x + Math.cos(v) * 0.5, y + Math.sin(v) * 0.5, 0.45, v); o.shake(-Math.cos(v) * 0.08, 0); break;
      case 'snagline': o.star(x, y, 0.35, 0xffffff); break;
      case 'stuckin': o.bits('dust', 8, x, y, -Math.cos(v) * 2, -Math.sin(v) * 2, 2, 0.1, 0.5); o.bits('spark', 5, x, y, -Math.cos(v) * 2, -Math.sin(v) * 2, 2, 0.04, 0.3); break;
      case 'winding': o.shake(0, 0.08); break;
      case 'poked': o.star(x, y, 0.3, 0xffffff); break;
      case 'pop': if (!w.lv.lair) { o.star(x, y, 0.6, 0xff8ac0); o.bits('wood', 6, x, y, 0, -1.6, 3.4, 0.06, 0.6); } break;
      case 'shunt': { const f = Math.sign(v), back = Math.abs(v) > 1.5; this.heave = { t: 0, f }; o.shake(f * 0.3, 0.12); o.rock(0.12); if (!back) { o.bits('dust', 16, x + f * 0.2, o.floor - 0.05, 0, -1.2, 3.4, 0.18, 0.6); o.ring(x, o.floor, 1.6); } const h = w.hero; for (let i = 0; i < 16; i++) { const X = h.x - 12 + i * 1.6, c = ceiling(w, X, h.y); if (c !== null) o.bits('dust', 2, X, c + 0.1, f * 0.6, 0.8, 0.8, 0.12, 0.9); } break; }
      case 'plankdown': o.bits('dust', 7, x, y - 0.04, 0, -0.4, 2.6, 0.12, 0.4); break;
      case 'planked': o.pow(x, y, 0.8, v > 0 ? 0 : Math.PI); o.bits('wood', 5, x, y, v * 4, -1.5, 2.4, 0.05, 0.6); o.shake(v * 0.14, 0.04); break;
      case 'planksnap': { const half = plankFar(w) / 2; for (const s of [-1, 1]) this.bits.push({ x: x + s * half, y, vx: s * 2.4, vy: -3.2, a: 0, va: s * 5, half, t: 0 }); o.bits('wood', 16, x, y, 0, -2, 4, 0.08, 0.8); break; }
    }
  }
  /** Behind everybody. */
  back(g: Graphics, w: World, dt: number, t: number) {
    this.age += dt; this.heave.t += dt; const k = w.k, b = k.balloon, p = k.plank;
    for (const e of w.guards) if (e.hung === 'rope' && e.st === 'ko') { const c = ceiling(w, e.x, e.y) ?? e.y - 3, X = e.x - Math.sin(Math.sin(t * 1.4 + e.id) * 0.07) * 1.3 * -e.f; rope(g, X, e.y - 1.36, e.hx, c, 0); g.circle(e.hx * S, (c + 0.03) * S, 5).fill(0x59647c); }
    if (p && !p.held) board(g, p.x, p.y - 0.07, plankFar(w), 1);
    this.bits = this.bits.filter((q) => { q.t += dt; q.vy += 24 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; board(g, q.x, q.y, q.half, 1, q.a, clamp((1 - q.t) * 3, 0, 1)); return q.t < 1; });
    if (b) { const h = w.hero, f = clamp(b.t / 0.45, 0, 1), s = f * f * (3 - 2 * f), x = lerp(h.x + h.f * 0.4, b.x, s) + Math.sin(t * 1.5) * 0.05 * f, y = lerp(h.y - 1.3, b.y, s) - Math.sin(f * 3.14) * 0.4 + Math.sin(t * 1.9) * 0.05 * f; loon(g, x, y, 0.55 + 0.45 * f, Math.sin(t * 1.3) * 0.1, [x + Math.sin(t * 1.3 - 0.7) * 0.12, y + 1.05]); }
  }
  /** Round his shoulders, and in front of everybody. `d`: where the rest of him's got to. */
  front(g: Graphics, w: World, d: Drawn | null, f: number, dt: number, t: number) {
    const k = w.k, r = k.rope, h = w.hero; void dt; if (r) {
      if (r.ends.length !== this.n) { if (r.ends.length > this.n) this.age = 0; this.n = r.ends.length; } const hx = d ? d.hand[0] / S : h.x, hy = d ? d.hand[1] / S : h.y - 1.2, at = r.ends.map((q, i): [number, number] => { const e = w.guards[q.g], x = e ? e.x : q.x, y = e ? e.y - (down(e) ? lerp(1.2, 0.45, clamp(r.pull * 3, 0, 1)) : 1.2) : q.y, a = i === r.ends.length - 1 && !r.pull ? clamp(this.age / 0.09, 0, 1) : 1; return [lerp(hx, x, a), lerp(hy, y, a)]; });
      const taut = r.pull > 0; for (let i = 1; i < at.length; i++) { const [x, y] = at[i - 1], [X, Y] = at[i]; rope(g, x, y, X, Y, taut ? Math.sin(t * 90) * 0.04 : Math.min(0.5, Math.hypot(X - x, Y - y) * 0.06)); } if (!taut) { const [x, y] = at[at.length - 1]; rope(g, x, y, hx, hy, r.t < 1.2 ? 0.5 * (1.2 - r.t) + 0.1 : 0.1, r.t < 1 ? 0.5 + Math.sin(t * 20) * 0.3 : 1); }
      at.forEach(([x, y], i) => { const o = at[i ? i - 1 : 1] ?? [hx, hy], m = Math.hypot(x - o[0], y - o[1]) || 1; spear(g, x - ((x - o[0]) / m) * 0.2, y - ((y - o[1]) / m) * 0.2, (x - o[0]) / m, (y - o[1]) / m); });
    } else { this.n = 0; if (h.tool === 'spear' && d && !['pin', 'dead', 'strike'].includes(h.st)) { const m = Math.hypot(d.hand[0] - d.neck[0], d.hand[1] - d.neck[1]) || 1, u = (d.hand[0] - d.neck[0]) / m; spear(g, d.hand[0] / S + (u || f) * 0.1, d.hand[1] / S, m > 14 ? u : f, m > 14 ? (d.hand[1] - d.neck[1]) / m : 0); } }
    const p = k.plank; if (p?.held && d) {
      const X = d.neck[0] / S, Y = d.neck[1] / S - 0.03, R = plankFar(w), u = p.sw / 0.24, turn = u < 1 ? Math.cos(Math.PI * u) : 1; if (u < 1.6) { const a = clamp(1.6 - u, 0, 1) * 0.3; g.ellipse(X * S, Y * S, R * S, 0.24 * S).fill({ color: 0xffe2b0, alpha: a * 0.5 }).stroke({ width: 3, color: 0xffe2b0, alpha: a }); }
      board(g, X, Y, R, turn, helped(w) ? 0 : -f * 0.035);
    }
    for (const q of k.fumes) { const a = Math.min(1, (GAS.t - q.t) * 2.6, q.t * 0.9); for (let i = 0; i < 14; i++) { const c = i * 2.4 + t * (0.22 + rnd(i) * 0.2), R = GAS.r * 0.88 * a * Math.sqrt((i + 0.5) / 14); g.circle((q.x + Math.cos(c) * R) * S, (q.y + Math.sin(c) * R * 0.62) * S, (0.55 + rnd(i + 3) * 0.4) * a * S).fill({ color: FOG[i % 3], alpha: 0.18 }); } }
  }
  /** What you're about to do. */
  preview(g: Graphics, w: World, c: SpoilView, t: number) {
    const s = c.s, col = !s.ok ? 0xff4b4b : 0xffc400, dx = s.x2 - s.x, dy = s.y2 - s.y, L = Math.hypot(dx, dy) || 1, u = dx / L, v = dy / L; for (let i = 0.4; i < L - 0.5; i += 0.5) g.moveTo((s.x + u * i) * S, (s.y + v * i) * S).lineTo((s.x + u * (i + 0.24)) * S, (s.y + v * (i + 0.24)) * S); g.stroke({ width: 4, color: col, alpha: 0.85 });
    if (c.from && s.ok) rope(g, c.from[0], c.from[1], s.x2, s.y2, 0, 0.45 + Math.sin(t * 6) * 0.1); if (s.ok) spear(g, s.x2 - u * 0.25, s.y2 - v * 0.25, u, v, 0.8); else { const x = s.x2 * S, y = s.y2 * S; g.moveTo(x - 9, y - 9).lineTo(x + 9, y + 9).moveTo(x + 9, y - 9).lineTo(x - 9, y + 9).stroke({ width: 4, color: col }); }
    const e = w.guards[s.g]; if (s.ok && e && !c.out.includes(e.id) && !c.dead.includes(e.id)) g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 4, color: 0xffc400, alpha: 0.7 }); for (let i = 3; i < c.pts.length; i += 3) g.circle(c.pts[i][0] * S, c.pts[i][1] * S, 4).fill({ color: c.dead.length ? 0xff8a7a : 0xffc400, alpha: 0.8 });
    for (const [l, k] of [[c.out, 0xffc400], [c.dead, 0xff4b4b]] as const) for (const i of l) { const o = w.guards[i]; g.circle(o.x * S, (o.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: k }); }
  }
}
