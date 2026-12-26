import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import { BED, bullet, cross, muzzle, steady, TALL, type Punch, type Slab, type Spot } from '../sim/kit';
import { has, upright, type Guard, type World } from '../sim/sim';
import { T } from '../sim/tuning';
import { pose, type Drawn, type Pose } from './figure';
import { walkPose } from './motion';
import type { Lent } from './pairs';
import { Pin } from './people';
import { S } from './scale';
/** A rifle, a pair of holes in the world, walls made of light, a trampoline and some keys. */

export type KitView =
  | { k: 'gate'; p: Spot; x: number; y: number; n: number } | { k: 'slab'; s: (Slab & { ok: boolean }) | null; x: number; y: number } | { k: 'tramp'; p: { x: number; y: number; ok: boolean }; x: number; y: number }
  | { k: 'inch'; p: Punch | null; hole: boolean; x: number; y: number } | { k: 'rush'; ids: number[]; end: [number, number]; x: number; y: number };
export const DOES = new Set(['scope', 'stung', 'strung', 'folded', 'warp', 'warped', 'shut', 'portal', 'hard', 'fizz', 'bounce', 'boing', 'behind', 'pocket', 'locked', 'handle', 'banged', 'inch', 'inched', 'flurry', 'cutdown', 'pulled', 'flurried', 'pinged']);

const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); }, wob = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const soft = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); }, spring = (t: number) => (t >= 1 ? 1 : Math.max(0, 1 - Math.exp(-5 * t) * Math.cos(9 * t) * (1 - t)));
const RED = 0xff4b4b, OK = 0xffc400, LIGHT = 0xffe98a, INK = 0x14171f;
/** One end, and the other. */
const ENDS: [number, number][] = [[0x5ff5d2, 0x12685f], [0xdc8cff, 0x5d2494]];

/** A hole in the world. `part`: what's down it, or what's round the edge of it. */
function hole(g: Graphics, x: number, y: number, flat: boolean, i: number, k: number, live: number, t: number, part: 'in' | 'rim', a = 1) {
  const cx = x, cy = flat ? y - 0.03 : y - TALL / 2, rx = (flat ? 0.74 : 0.36) * k, ry = (flat ? 0.13 : TALL / 2) * k, [c, d] = ENDS[i], P = (r: number, q: number): [number, number] => [(cx + Math.cos(q) * rx * r) * S, (cy + Math.sin(q) * ry * r) * S]; if (k < 0.02) return;
  if (part === 'in') {
    g.ellipse(cx * S, cy * S, rx * S, ry * S).fill({ color: 0x070410, alpha: 0.94 * a }); for (let n = 0; n < 3; n++) { const o = t * (live ? 2.6 : 0.5) + n * 2.094; g.moveTo(...P(0.95, o)); for (let j = 1; j <= 14; j++) g.lineTo(...P(0.95 * (1 - j / 14), o + j * 0.3)); g.stroke({ width: (flat ? 2.5 : 5) * k, color: mix(d, c, live ? 0.4 : 0), alpha: (live ? 0.75 : 0.35) * a, cap: 'round' }); }
    if (live) for (let n = 0; n < 9; n++) { const u = (t * 0.7 + wob(n)) % 1, q = wob(n + 20) * 6.283 + u * 2.2, [X, Y] = P(1 - u, q); g.circle(X, Y, 2.4 * (1 - u) + 0.5).fill({ color: 0xffffff, alpha: Math.min(1, u * 5) * a }); } return;
  }
  const ring = (r: number, w: number, col: number, al: number) => { for (let j = 0; j <= 28; j++) { const q = (j / 28) * 6.283, e = r + Math.sin(q * 5 + t * 5) * 0.025 + Math.sin(q * 3 - t * 7.3) * 0.02, [X, Y] = P(e, q); if (j) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath().stroke({ width: w, color: col, alpha: al * a, join: 'round' }); };
  ring(1.1, 12, c, live ? 0.25 : 0.12); ring(1.03, 6, c, live ? 0.95 : 0.5); ring(1, 2, 0xffffff, live ? 0.9 : 0.4); if (live) for (let n = 0; n < 7; n++) { const u = (t * 1.1 + wob(n + 3)) % 1, q = wob(n + 11) * 6.283 + t * 0.4, [X, Y] = P(1.08 + u * (flat ? 0.4 : 0.55), q); g.circle(X, Y - (flat ? u * 20 : 0), 2.6 * (1 - u)).fill({ color: c, alpha: (1 - u) * a }); }
}
/** Something solid, and it's made of nothing but light. */
function shine(g: Graphics, q: { x0: number; x1: number; y0: number; y1: number; up: boolean }, t: number, a: number, col = LIGHT, grow = 1) {
  const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, w = (q.x1 - q.x0) * (q.up ? 1 : grow), h = (q.y1 - q.y0) * (q.up ? grow : 1), x = cx - w / 2, y = cy - h / 2; for (const [e, al] of [[0.22, 0.08], [0.12, 0.13]]) g.roundRect((x - e) * S, (y - e) * S, (w + e * 2) * S, (h + e * 2) * S, e * S).fill({ color: col, alpha: al * a });
  g.rect(x * S, y * S, w * S, h * S).fill({ color: col, alpha: 0.72 * a }); const L = q.up ? h : w; for (let i = 0; i < 3; i++) { const u = ((t * 0.55 + i / 3) % 1) * L, l = Math.min(0.5, L - u); if (q.up) g.rect(x * S, (y + u) * S, w * S, l * S); else g.rect((x + u) * S, y * S, l * S, h * S); g.fill({ color: 0xffffff, alpha: 0.5 * a }); }
  g.rect(x * S, y * S, w * S, h * S).stroke({ width: 2.5, color: 0xffffff, alpha: 0.95 * a }); const n = Math.max(2, Math.round(L / 0.45)); for (let i = 1; i < n; i++) { const u = (i / n) * L; if (q.up) g.moveTo(x * S, (y + u) * S).lineTo((x + w) * S, (y + u) * S); else g.moveTo((x + u) * S, y * S).lineTo((x + u) * S, (y + h) * S); } g.stroke({ width: 1.2, color: 0xb98a1a, alpha: 0.5 * a });
}
/** Out of somebody's garden. `sag`: how far down the middle of it is. `k`: how far it's unfolded. */
function tramp(g: Graphics, x: number, y: number, sag: number, k: number, a = 1, col = 0x2f6fe0) {
  const q = new Pin(g, (u, v) => [(x + u * k) * S, (y - v * (0.25 + 0.75 * k)) * S], undefined, a), B = BED; for (const [u, w] of [[-0.88, -0.98], [-0.42, -0.5], [0.42, 0.5], [0.88, 0.98]]) q.l(0.05, 0x59647c, u, B - 0.02, w, 0.02).l(0.05, 0x59647c, w - 0.09, 0.02, w + 0.09, 0.02);
  q.l(0.045, 0x8a96b0, -0.98, 0.2, -0.5, 0.2).l(0.045, 0x8a96b0, 0.98, 0.2, 0.5, 0.2); const n = 14, m: number[] = []; for (let i = 0; i <= n; i++) { const u = lerp(-0.8, 0.8, i / n); m.push(u, B - 0.015 - sag * (1 - (u / 0.8) ** 2)); } for (let i = 0; i < 7; i++) for (const s of [-1, 1]) if (!i) q.l(0.02, 0xc3ccdc, s * 0.9, B - 0.02, s * 0.78, B - 0.02 - sag * 0.05);
  q.l(0.06, INK, ...m); for (const s of [-1, 1]) q.p(col, s * 0.72, B + 0.05, s * 1.02, B + 0.05, s * 1.04, B - 0.045, s * 0.74, B - 0.05).p(mix(col, 0xffffff, 0.4), s * 0.72, B + 0.05, s * 1.02, B + 0.05, s * 1.02, B + 0.022, s * 0.72, B + 0.022);
}
/** A yard of steel, and something to look down. */
function gun(g: Graphics, x: number, y: number, ux: number, uy: number, f: number, dart: boolean) {
  const s = ux < 0 || (ux === 0 && f < 0) ? -1 : 1, q = new Pin(g, (u, v) => [(x + u * ux + v * uy * s) * S, (y + u * uy - v * ux * s) * S]), W = dart ? 0x4f6b4a : 0x5a3a22; q.p(W, -0.26, 0.03, 0.12, 0.05, 0.1, -0.03, -0.02, -0.035, -0.24, -0.13).p(mix(W, 0xffffff, 0.22), -0.26, 0.03, 0.12, 0.05, 0.12, 0.028, -0.26, 0.008).p(INK, -0.29, 0.035, -0.255, 0.035, -0.235, -0.135, -0.28, -0.135);
  q.p(0x2a3040, 0.08, 0.05, 0.42, 0.045, 0.42, -0.01, 0.08, -0.02).l(0.038, INK, 0.4, 0.024, 1.08, 0.024).l(0.012, 0x7d8aa6, 0.42, 0.036, 1.06, 0.036).l(0.062, INK, 0.98, 0.024, 1.12, 0.024).l(0.03, INK, 0.05, -0.02, 0.02, -0.14); q.l(0.075, INK, 0.02, 0.115, 0.36, 0.115).l(0.095, INK, -0.02, 0.115, 0.05, 0.115).l(0.1, INK, 0.33, 0.115, 0.4, 0.115).c(0.405, 0.115, 0.032, 0x9fe0ff).l(0.02, INK, 0.1, 0.05, 0.1, 0.1).l(0.02, INK, 0.28, 0.05, 0.28, 0.1);
}
/** Down on one knee, looking along it. `a`: how far up. */
export function kneel(a: number, up: number): Pose { const c = Math.cos(a), n = Math.sin(a); return up ? pose({ hip: [-0.06, 0.72], neck: [0.02, 1.24], head: [0.1 + n * 0.03, 1.41], hr: [0.16 + c * 0.1, 1.12 + n * 0.12], hl: [0.12 + c * 0.44, 1.16 + n * 0.46], fl: [-0.4, 0.22], fr: [0.22, 0.4], nod: n * 0.6 }) : pose({ hip: [-0.17, 0.5], neck: [-0.05, 1.03], head: [0.06, 1.19], hr: [0.08 + c * 0.1, 0.93 + n * 0.12], hl: [0.06 + c * 0.44, 0.98 + n * 0.44], fl: [-0.56, 0.04], fr: [0.24, 0], kl: [-0.16, 0.03], kr: [0.24, 0.5], nod: n * 0.6 }); }
/** Anything he does, he does, half a step behind him and as quiet as anything. */
export function creep(ph: number, v: number, t: number): Pose { const go = Math.min(1, v / 1), p = walkPose(ph, v > 2.5 ? 0.6 : 0), b = Math.sin(t * 2.4) * 0.008; return pose({ hip: [lerp(-0.04, p.hip[0], go), lerp(0.82, p.hip[1] - 0.08, go)], neck: [0.12, 1.32 + b], head: [0.21, 1.5 + b], hl: [0.36, 1.26 + b + Math.sin(ph * 6.283) * 0.02 * go], hr: [0.3, 1.16 + b - Math.sin(ph * 6.283) * 0.02 * go], fl: [lerp(-0.14, p.fl[0], go), p.fl[1] * go], fr: [lerp(0.16, p.fr[0], go), p.fr[1] * go], tl: 0.35, tr: 0.35 }); }
/** Too quick to see, and then stopped dead with an arm out while it catches up with them. */
export const rushing = (t: number): Pose => pose({ hip: [-0.2, 0.62], neck: [0.26, 0.96], head: [0.42, 1.06], hl: [-0.4, 0.96], hr: [0.62, 0.9 + Math.sin(t * 60) * 0.05], fl: [-0.84, 0.24], fr: [0.1, 0.1] });
export const still = (k: number): Pose => pose({ hip: [-0.12 + k * 0.08, 0.56 + k * 0.1], neck: [0.04, 1.05 + k * 0.12], head: [0.08, 1.23 + k * 0.12], nod: -0.45 * (1 - k), hl: [-0.62, 1.16], hr: [0.24, 0.86], fl: [-0.62, 0.02], fr: [0.36, 0], el: [-0.32, 1.12] });

export class Kits {
  /** How open each of them is, and where. */ private gates: { x: number; y: number; flat: boolean; i: number; k: number; off: boolean }[] = []; private tr = new Map<number, { t: number; sag: number; v: number }>(); /** Who's had a door shut in his face lately. */ private shook = new Map<number, number>(); private cuts: { id: number; a: number; t: number }[] = []; private cracks: { x: number; y: number; a: number; t: number }[] = []; private kick = 0; private seen: number[] = []; /** Not in his hand any more. */ private put = 1; private at: [number, number] = [0, 0];
  reset() { this.gates = []; this.tr.clear(); this.shook.clear(); this.cuts = []; this.cracks = []; this.kick = 0; this.put = 1; }
  /** He's just let one off. */ fired() { this.kick = 1; }
  /** Which way the end of it's jumped. */ get jump() { return this.kick; }

  event(w: World, n: string, x: number, y: number, v: number, id: number, o: Lent) {
    const { F } = o, h = w.hero; switch (n) {
      case 'stung': o.star(x, y, 0.3, 0xfff0b0); break;
      case 'strung': o.bits('spark', 7, x, y, 0, -1, 3, 0.05, 0.4); break;
      case 'warp': case 'warped': { const c = ENDS[v]?.[0] ?? LIGHT; for (const k of [0.8, 1.25]) F.cone(x, y, 0, c, k, 0.2 + k * 0.1); o.bits('spark', n === 'warp' ? 8 : 14, x, y, 0, 0, 5, 0.05, 0.4); if (n === 'warped') o.gust(x, y + 1, 6); break; }
      case 'portal': { const c = ENDS[v][0]; o.star(x, y, 1, c); F.cone(x, y, 0, c, 1.7, 0.36); o.bits('spark', 24, x, y, 0, 0, 7, 0.06, 0.6); if (v) o.flood(c, 0.12, 0.3); break; }
      case 'shut': o.bits('spark', 14, x, y, 0, 0, 4, 0.05, 0.5); break;
      case 'hard': o.star(x, y, 0.8, LIGHT); o.bits('spark', 18, x, y, 0, -0.6, v ? 3 : 6, 0.05, 0.5); o.flood(LIGHT, 0.12, 0.25); break;
      case 'fizz': o.bits('spark', 26, x, y, 0, 0.6, v ? 3 : 6, 0.05, 0.6); break;
      case 'pinged': o.bits('spark', 6, x, y, 0, -1, 3, 0.05, 0.35); F.cone(x, y, 0, LIGHT, 0.42, 0.2); break;
      case 'bounce': o.bits('dust', 12, x, o.floor - 0.05, 0, -0.7, 4, 0.14, 0.45); break;
      case 'folded': o.bits('dust', 8, x, o.floor - 0.05, 0, -0.6, 3, 0.12, 0.4); break;
      case 'boing': { const q = w.k.tramps.find((r) => Math.abs(r.x - x) < 0.1 && Math.abs(r.y - BED - y) < 0.1); if (!q) break; const r = this.tr.get(q.id) ?? { t: 1, sag: 0, v: 0 }; r.v += 2 + Math.min(7, Math.abs(v) * 0.42); this.tr.set(q.id, r); o.gust(x, o.floor, 4); if (id === -1) o.shake(0, 0.1); break; }
      case 'behind': o.bits('dust', 3, x, o.floor - 0.04, 0, -0.4, 1.2, 0.08, 0.3); break;
      case 'pocket': for (let i = 0; i < 5; i++) F.send('slug', x, y, h.x, h.y - 1, { him: true, late: true, wait: i * 0.05, len: 0.2, arc: 0.3, end: 'gone', z: 1.5, vr: 9 }); break;
      case 'locked': o.star(x, y, 0.35, OK); o.bits('spark', 5, x, y, 0, -1, 2, 0.04, 0.3); break;
      case 'handle': case 'banged': this.shook.set(Math.round(x * 100), n === 'banged' ? 1 : 0.45); if (n === 'banged') o.bits('dust', 4, x, y - 0.9, 0, -0.2, 1.6, 0.1, 0.5); break;
      case 'inch': o.star(x, y, 0.45, 0xffffff); for (const k of [0.35, 0.7, 1.1]) F.cone(x, y, v, 0xffffff, k, 0.14 + k * 0.12); o.shake(Math.cos(v) * 0.12, Math.sin(v) * 0.12); break;
      case 'inched': { const c = Math.cos(v), s = Math.sin(v); this.cracks.push({ x, y, a: v, t: 0 }); o.bits('dust', 22, x, y, c * 6, s * 6 - 1, 4, 0.18, 0.7); o.bits('wood', 9, x, y, c * 8, s * 8 - 1.5, 4, 0.08, 0.9); for (const k of [0.8, 1.4]) F.cone(x + c * 0.3, y + s * 0.3, v, 0xffffff, k, 0.2 + k * 0.1); o.rock(0.08); break; }
      case 'flurry': o.gust(x, y + 0.9, 12); o.star(x, y, 0.8, 0xffffff); o.bits('dust', 16, x, o.floor - 0.05, -h.f * 6, -1, 3, 0.16, 0.5); break;
      case 'cutdown': this.cuts.push({ id, a: wob(id + v) * 1.4 - 0.7, t: 0 }); break;
      case 'pulled': o.gust(x, y + 0.9, 9); o.bits('dust', 18, x, o.floor - 0.05, v * 7, -1, 2.5, 0.16, 0.5); break;
      case 'flurried': o.flood(0xffffff, 0.22, 0.2); o.shake(0.16, 0.12); break;
    }
  }
  /** On the floor and on the doors, behind everybody. */
  back(g: Graphics, w: World, dt: number, t: number) {
    const k = w.k; for (const q of this.gates) q.off = true; k.gates.forEach((a, i) => { const q = this.gates.find((o) => o.x === a.x && o.y === a.y && o.i === i); if (q) q.off = false; else this.gates.push({ ...a, i, k: 0, off: false }); }); this.gates = this.gates.filter((q) => (q.k = clamp(q.k + (q.off ? -dt * 5 : dt * 3.4), 0, 1)) > 0 || !q.off); for (const q of this.gates) hole(g, q.x, q.y, q.flat, q.i, q.off ? q.k : spring(q.k), +(k.gates.length > 1), t, 'in');
    for (const q of k.tramps) { const r = this.tr.get(q.id) ?? { t: 0, sag: 0, v: 0 }; r.t += dt; for (let i = 0; i < 3; i++) { r.v += (-900 * r.sag - 13 * r.v) * (dt / 3); r.sag += r.v * (dt / 3); } this.tr.set(q.id, r); tramp(g, q.x, q.y, clamp(r.sag, -0.22, 0.46), spring(r.t / 0.35), 1, w.ups.includes('bounce.high') ? 0xe0452f : undefined); }
    for (const l of k.locks) { const d = w.lv.doors[l.i], key = Math.round(d.x * 100), j = this.shook.get(key) ?? 0; this.shook.set(key, Math.max(0, j - dt * 3.5)); const X = d.x + Math.sin(t * 70) * 0.03 * j, y = d.y - 1.04, q = new Pin(g, (u, v) => [(X + u) * S, (y - v) * S]), worn = l.hp > 1e6 ? 0 : 1 - l.hp / T.lockTime; for (let i = 0; i < Math.round(worn * 6); i++) { const a = wob(i + key) * 6.283, L = 0.16 + wob(i + 4) * 0.3; q.l(0.018, 0x2a1a10, Math.cos(a) * 0.07, 0.1 + Math.sin(a) * 0.1, Math.cos(a + 0.4) * 0.09, Math.sin(a) * L + 0.1); } q.l(0.034, 0xd9dfec, -0.055, 0.02, -0.055, 0.1, -0.03, 0.135, 0.03, 0.135, 0.055, 0.1, 0.055, 0.02).p(0x7a5510, -0.105, 0.035, 0.105, 0.035, 0.105, -0.135, -0.105, -0.135).p(0xffcf4a, -0.092, 0.022, 0.092, 0.022, 0.092, -0.12, -0.092, -0.12).c(0, -0.035, 0.022, 0x3a2608).l(0.02, 0x3a2608, 0, -0.035, 0, -0.085); }
    for (const q of this.cracks) { q.t += dt; const a = clamp(1.6 - q.t, 0, 1), c = Math.cos(q.a), s = Math.sin(q.a); for (let i = 0; i < 7; i++) { const b = wob(i + q.x) * 6.283, L = 0.25 + wob(i + 9) * 0.42, u = -Math.abs(s) * Math.cos(b) * L, v = -Math.abs(c) * Math.sin(b) * L; g.moveTo(q.x * S, q.y * S).lineTo((q.x + u * 0.5 + wob(i) * 0.05) * S, (q.y + v * 0.5) * S).lineTo((q.x + u) * S, (q.y + v) * S); } g.stroke({ width: 2.5, color: 0x0c0f18, alpha: a * 0.85 }); } this.cracks = this.cracks.filter((q) => q.t < 1.6);
  }
  /** In front of everybody. `d`: where the rest of him has got to. */
  front(g: Graphics, w: World, d: Drawn | null, f: number, dt: number, t: number) {
    const k = w.k, h = w.hero, live = k.gates.length > 1, going = live && k.gateT < 2 ? 0.55 + Math.sin(t * (12 + (2 - k.gateT) * 9)) * 0.4 : 1; for (const q of this.gates) hole(g, q.x, q.y, q.flat, q.i, q.off ? q.k : spring(q.k), +live, t, 'rim', going);
    const all = T.lightTime * (has(w, 'hard.long') ? 3 : 1); for (const q of k.light) shine(g, q, t, q.t < 2 ? 0.6 + Math.sin(t * (14 + (2 - q.t) * 10)) * 0.35 : 1, LIGHT, q.v ? 1 : spring((all - q.t) / 0.3)); if (k.light.some((q) => q.v)) for (const q of k.light) if (q.v) for (let i = 0; i < 7; i++) { const y = lerp(q.y0, q.y1, wob(i + Math.floor(t * 20))), s = Math.sign(q.v); g.moveTo((q.x0 - s * 0.2) * S, y * S).lineTo((q.x0 - s * (0.9 + wob(i) * 1.4)) * S, y * S).stroke({ width: 3, color: LIGHT, alpha: 0.5 }); }
    if (k.wire) { const q = k.wire, a = q.t < 2 ? 0.4 + Math.abs(Math.sin(t * 9)) * 0.6 : 1, m = Math.hypot(q.x2 - q.x, q.y2 - q.y), sag = h.st === 'zip' && !h.tow ? 0 : m * 0.012; g.moveTo(q.x * S, q.y * S).quadraticCurveTo(((q.x + q.x2) / 2) * S, ((q.y + q.y2) / 2 + sag) * S, q.x2 * S, q.y2 * S).stroke({ width: 3, color: 0xe9ecf6, alpha: a }).circle(q.x2 * S, q.y2 * S, 4).fill({ color: 0x59647c, alpha: a }); }
    for (const q of k.darts) { const e = w.guards[q.id]; if (!e || !upright(e)) continue; const X = e.x - e.f * 0.06, Y = e.y - 1.42; new Pin(g, (u, v) => [(X - u * e.f) * S, (Y - v) * S]).l(0.026, 0xc3ccdc, 0, 0, 0.11, 0.03).p(RED, 0.1, 0.035, 0.19, 0.1, 0.17, 0.045, 0.2, 0.01, 0.11, 0.02); }
    for (const q of this.cuts) { q.t += dt; const e = w.guards[q.id]; if (!e || q.t > 0.5) continue; const a = q.t < 0.1 ? 1 : clamp((0.5 - q.t) / 0.4, 0, 1), c = Math.cos(q.a), s = Math.sin(q.a), X = e.x, Y = e.y - 1.05, L = 1.25 * Math.min(1, q.t / 0.05); g.poly([(X - c * L) * S, (Y - s * L) * S, (X + s * 0.07) * S, (Y - c * 0.07) * S, (X + c * L) * S, (Y + s * L) * S, (X - s * 0.07) * S, (Y + c * 0.07) * S]).fill({ color: 0xffffff, alpha: a }); } this.cuts = this.cuts.filter((q) => q.t < 0.5);
    this.kick = Math.max(0, this.kick - dt * 3.2); if (k.scope && d && h.st !== 'dead') { const [ux, uy] = this.along(w); gun(g, d.neck[0] / S + f * 0.04 - ux * this.kick * 0.16, d.neck[1] / S + 0.05 - uy * this.kick * 0.16, ux, uy, f, has(w, 'rifle.dart')); }
  }
  /** Which way he's pointing it. */
  along(w: World): [number, number] { if (!w.k.scope) return [w.hero.f, 0]; const [x, y] = muzzle(w), [a, b] = cross(w), m = Math.hypot(a - x, b - y) || 1; return [(a - x) / m, (b - y) / m]; }

  /** What you're about to do. */
  preview(g: Graphics, w: World, c: KitView, t: number, col: number) {
    const h = w.hero, hx = h.x, hy = h.y - h.h * 0.6, dash = (x: number, y: number, q: number) => { const dx = x - hx, dy = y - hy, L = Math.hypot(dx, dy) || 1; for (let i = 0.6; i < L - 0.3; i += 0.5) g.moveTo((hx + (dx / L) * i) * S, (hy + (dy / L) * i) * S).lineTo((hx + (dx / L) * (i + 0.2)) * S, (hy + (dy / L) * (i + 0.2)) * S); g.stroke({ width: 3, color: q, alpha: 0.8 }); };
    const no = (x: number, y: number) => g.moveTo((x - 0.22) * S, (y - 0.22) * S).lineTo((x + 0.22) * S, (y + 0.22) * S).moveTo((x + 0.22) * S, (y - 0.22) * S).lineTo((x - 0.22) * S, (y + 0.22) * S).stroke({ width: 5, color: RED, cap: 'round' }), ring = (e: Guard, q: number) => g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: q });
    if (c.k === 'gate') { const { p } = c; dash(p.x, p.flat ? p.y : p.y - 0.9, p.ok ? ENDS[c.n][0] : RED); if (!p.ok) return void no(p.x, p.y - 0.9); hole(g, p.x, p.y, p.flat, c.n, 1, 0, t, 'in', 0.6); hole(g, p.x, p.y, p.flat, c.n, 1, 1, t, 'rim', 0.9); const a = w.k.gates[0]; if (a) { const X = (a.x + p.x) / 2, Y = Math.min(a.y, p.y) - TALL - 0.9; g.moveTo(a.x * S, (a.y - (a.flat ? 0.3 : TALL)) * S).quadraticCurveTo(X * S, Y * S, p.x * S, (p.y - (p.flat ? 0.3 : TALL)) * S).stroke({ width: 2.5, color: 0xffffff, alpha: 0.35 }); } }
    else if (c.k === 'slab') { if (!c.s) return void no(c.x, c.y); if (!c.s.ok) { const q = c.s; g.rect(q.x0 * S, q.y0 * S, (q.x1 - q.x0) * S, (q.y1 - q.y0) * S).fill({ color: RED, alpha: 0.35 }).stroke({ width: 3, color: RED }); return; } shine(g, c.s, t, 0.7); }
    else if (c.k === 'tramp') { dash(c.p.x, c.p.y - 0.5, c.p.ok ? OK : RED); if (!c.p.ok) return void no(c.p.x, c.p.y - 0.5); tramp(g, c.p.x, c.p.y, 0, 1, 0.75); const u = (t * 0.9) % 1; for (let i = 0; i < 3; i++) { const v = (u + i / 3) % 1, Y = c.p.y - 0.9 - v * 1.5; g.moveTo((c.p.x - 0.18) * S, (Y + 0.12) * S).lineTo(c.p.x * S, Y * S).lineTo((c.p.x + 0.18) * S, (Y + 0.12) * S).stroke({ width: 5, color: OK, alpha: Math.sin(v * Math.PI), cap: 'round', join: 'round' }); } }
    else if (c.k === 'inch') {
      const p = c.p, on = p && (p.id >= 0 || c.hole); if (!p) { return void no(c.x, c.y); } const q = on ? OK : 0x8fa0c4, vx = -p.uy, vy = p.ux, far = T.inchFar * (has(w, 'inch.far') ? 2 : 1), e = w.guards[p.id], L = e ? Math.max(0.5, Math.abs(p.ux ? e.x - p.x2 : e.y - 1 - p.y2)) : far; g.moveTo((p.x + vx * 0.5) * S, (p.y + vy * 0.5) * S).lineTo((p.x - vx * 0.5) * S, (p.y - vy * 0.5) * S).stroke({ width: 6, color: q, cap: 'round' });
      for (let i = 0; i < Math.ceil(L / 0.5); i++) { const u = (i + ((t * 2.4) % 1)) * 0.5; if (u > L) continue; const r = 0.26 + u * 0.05, X = p.x2 + p.ux * u, Y = p.y2 + p.uy * u; g.moveTo((X + vx * r - p.ux * 0.12) * S, (Y + vy * r - p.uy * 0.12) * S).quadraticCurveTo((X + p.ux * 0.14) * S, (Y + p.uy * 0.14) * S, (X - vx * r - p.ux * 0.12) * S, (Y - vy * r - p.uy * 0.12) * S).stroke({ width: 5, color: q, alpha: on ? 0.95 - (u / (L + 0.5)) * 0.4 : 0.5, cap: 'round' }); } if (e) ring(e, OK);
    } else {
      const pts: [number, number][] = [[hx, h.y - 0.95], ...c.ids.map((i): [number, number] => [w.guards[i].x, w.guards[i].y - 0.95]), ...(c.ids.length ? [[c.end[0], c.end[1] - 0.95] as [number, number]] : [])]; if (pts.length > 1) { g.moveTo(pts[0][0] * S, pts[0][1] * S); for (const [x, y] of pts.slice(1)) g.lineTo(x * S, y * S); g.stroke({ width: 7, color: col, alpha: 0.85, cap: 'round', join: 'round' }); const [ex, ey] = pts[pts.length - 1]; g.ellipse(ex * S, (ey + 0.95) * S, 0.42 * S, 0.09 * S).stroke({ width: 4, color: col }); }
      const from = pts[Math.max(0, c.ids.length)]; if (!Number.isNaN(c.x) && from) { g.moveTo(from[0] * S, from[1] * S).lineTo(c.x * S, c.y * S).stroke({ width: 3, color: col, alpha: 0.45, cap: 'round' }).circle(c.x * S, c.y * S, 9).stroke({ width: 3, color: col, alpha: 0.7 }); } c.ids.forEach((i) => ring(w.guards[i], OK));
    }
  }
  /** What you can see down it: who's in the way, and whether it'd get there. In the world. */
  sight(g: Graphics, w: World) {
    this.seen = []; if (!w.k.scope || !w.hero.ammo.rifle || !steady(w)) return; const [X, Y] = cross(w), b = bullet(w, X, Y); this.seen = [b.men.length, b.hostages.length, +b.there]; if (b.legs.length > 1) for (const [x, y, x2, y2] of b.legs.slice(1)) g.moveTo(x * S, y * S).lineTo(x2 * S, y2 * S).stroke({ width: 3, color: RED, alpha: 0.6 });
    for (const i of b.men) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 3, color: RED, alpha: 0.9 }); } for (const i of b.hostages) { const q = w.hostages[i], x = q.x * S, y = (q.y - 0.8) * S; g.circle(x, y, 0.95 * S).stroke({ width: 5, color: 0xffffff }).moveTo(x - 18, y - 18).lineTo(x + 18, y + 18).moveTo(x + 18, y - 18).lineTo(x - 18, y + 18).stroke({ width: 5, color: RED }); }
    if (!b.there) { const [, , x2, y2] = b.legs[0]; g.moveTo((x2 - 0.13) * S, (y2 - 0.13) * S).lineTo((x2 + 0.13) * S, (y2 + 0.13) * S).moveTo((x2 + 0.13) * S, (y2 - 0.13) * S).lineTo((x2 - 0.13) * S, (y2 + 0.13) * S).stroke({ width: 4, color: 0xffffff, alpha: 0.85 }); }
  }
  /** The glass itself. On the screen, not in the world. */
  glass(g: Graphics, w: World, at: [number, number] | null, W: number, H: number, dt: number) {
    this.put = clamp(this.put + (w.k.scope && at ? -dt * 6 : dt * 7), 0, 1); if (at) this.at = at; if (this.put >= 1) return; const [x, y] = this.at, k = soft(1 - this.put), R = H * lerp(0.95, 0.44, k), bump = this.kick * 9; g.rect(-9, -9, W + 18, H + 18).fill({ color: 0x04060c, alpha: 0.8 * k }).circle(x, y, R).cut(); g.circle(x, y, R + 3).stroke({ width: 9, color: 0x04060c, alpha: k }).circle(x, y, R - 2).stroke({ width: 2, color: 0x59647c, alpha: 0.7 * k });
    const [men, folk, there] = this.seen, hot = folk ? 0xffffff : men ? RED : there ? 0xffffff : 0x8a96b0, Y = y - bump, line = (a: number, b: number, c: number, d: number, wide: number) => { g.moveTo(x + a, Y + b).lineTo(x + c, Y + d).stroke({ width: wide + 2, color: 0x04060c, alpha: 0.75 * k }).moveTo(x + a, Y + b).lineTo(x + c, Y + d).stroke({ width: wide, color: hot, alpha: k }); };
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { line(u * 13, v * 13, u * R * 0.55, v * R * 0.55, 1.5); line(u * R * 0.55, v * R * 0.55, u * (R - 6), v * (R - 6), 4); for (let i = 1; i < 4; i++) { const q = 13 + i * (R * 0.55 - 13) * 0.25; line(u * q - v * 4, v * q - u * 4, u * q + v * 4, v * q + u * 4, 1.5); } } g.circle(x, Y, 4).fill({ color: 0x04060c, alpha: 0.8 * k }).circle(x, Y, 2.6).fill({ color: hot, alpha: k }); if (men && !folk) g.circle(x, Y, 13).stroke({ width: 2.5, color: RED, alpha: k });
    if (w.hero.wait.rifle! > 0 && w.hero.ammo.rifle) { const a = 1 - w.hero.wait.rifle! / T.bolt; g.moveTo(x, Y - 24).arc(x, Y, 24, -Math.PI / 2, -Math.PI / 2 + a * 6.283).stroke({ width: 3, color: 0xffffff, alpha: 0.8 }); }
  }
}
