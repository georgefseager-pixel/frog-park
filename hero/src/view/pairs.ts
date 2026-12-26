import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import { dead, P, parcelled, pushed } from '../sim/pairs';
import { boomSize, has, type Hero, type World } from '../sim/sim';
import type { Look } from '../looks';
import { pose, type Drawn, type Pose } from './figure';
import { thing, type Flair } from './flair';
import { Pin } from './people';
import { S } from './scale';
/** What two powers look like when they get together. */

const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); }, wob = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const GOLD = 0xffd34d, STEEL = 0xc3ccdc, INK = 0x11131b;
/** What it draws when it hears about it. */
export const DUO = new Set(['pair', 'skated', 'slapshot', 'thawed', 'steamed', 'sonic', 'eject', 'scrapped', 'yanked', 'snap', 'served', 'bankin', 'banked', 'redhot', 'opened', 'sharked', 'puddled', 'yoyo', 'yoyoed', 'buzz', 'signed', 'gulped', 'noon']);
/** What a scene lends out so that things can go off. */
export interface Lent {
  F: Flair; bits: (k: 'dust' | 'spark' | 'wet' | 'wood' | 'glass', n: number, x: number, y: number, vx: number, vy: number, spread: number, size: number, life: number) => void; foam: (n: number, x: number, y: number, vx: number, vy: number, spread: number, size: number, life: number) => void;
  star: (x: number, y: number, big: number, col: number) => void; pow: (x: number, y: number, big: number, a: number | null) => void; shake: (x: number, y: number) => void; rock: (v: number) => void; gust: (x: number, y: number, v: number) => void; flash: (x: number, y: number, big: number, col: number) => void; flood: (col: number, a: number, len: number) => void; ring: (x: number, y: number, r: number) => void; floor: number; suit: number;
}

/** A bolt from here to there, never the same twice. */
function bolt(g: Graphics, x: number, y: number, x2: number, y2: number, seed: number, w = 3, a = 1, n = 5) {
  const dx = x2 - x, dy = y2 - y, m = Math.hypot(dx, dy) || 1; for (const [k, c, q] of [[w * 2.6, 0x4aa8ff, 0.4], [w, 0xffffff, 1]]) { g.moveTo(x * S, y * S); for (let i = 1; i <= n; i++) { const j = i === n ? 0 : (wob(seed + i * 3.7) - 0.5) * 0.34 * Math.min(1, m); g.lineTo((x + (dx * i) / n - (dy / m) * j) * S, (y + (dy * i) / n + (dx / m) * j) * S); } g.stroke({ width: k, color: c, alpha: q * a, cap: 'round', join: 'round' }); }
}
/** The thing itself, pointing the way it's going, and what's coming out of the back of it. */
export function rocket(g: Graphics, x: number, y: number, ux: number, uy: number, t: number) {
  const q = new Pin(g, (u, v) => [(x + u * ux + v * uy) * S, (y + u * uy - v * ux) * S]), k = 0.75 + wob(Math.floor(t * 40)) * 0.6;
  q.p(0xff8a2a, -0.42, 0.1, -0.42 - 0.85 * k, 0, -0.42, -0.1).p(0xffe08a, -0.42, 0.06, -0.42 - 0.5 * k, 0, -0.42, -0.06); q.p(0x8c121d, -0.42, 0.11, -0.2, 0.11, -0.44, 0.27, -0.55, 0.27).p(0x8c121d, -0.42, -0.11, -0.2, -0.11, -0.44, -0.27, -0.55, -0.27).p(0x39425c, -0.42, 0.115, 0.26, 0.115, 0.26, -0.115, -0.42, -0.115).p(0x59657f, -0.42, 0.115, 0.26, 0.115, 0.26, 0.03, -0.42, 0.03).p(0xd3222f, 0.26, 0.115, 0.4, 0.085, 0.56, 0, 0.4, -0.085, 0.26, -0.115).p(0xf4f7fc, 0.06, 0.115, 0.13, 0.115, 0.13, -0.115, 0.06, -0.115);
}
/** One of his blades. */
function star(g: Graphics, x: number, y: number, a: number, r = 0.2) { const l: number[] = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.3 : r; l.push((x + Math.cos(a + i * 0.785) * q) * S, (y + Math.sin(a + i * 0.785) * q) * S); } g.poly(l).fill(0xdfe7f6).stroke({ width: 2, color: 0x2b3350 }).circle(x * S, y * S, 2.4).fill(0x2b3350); }
/** A web, pulled tight. */
const strand = (g: Graphics, x: number, y: number, x2: number, y2: number, w = 3.5) => g.moveTo(x * S, y * S).lineTo(x2 * S, y2 * S).stroke({ width: w, color: 0xf2f6ff, alpha: 0.95, cap: 'round' });
/** Two bees are company. */
function bee(g: Graphics, x: number, y: number, f: number, z: number, t: number) {
  const q = new Pin(g, (u, v) => [(x + u * f * z) * S, (y - v * z) * S], undefined, 1, S * z), b = Math.abs(Math.sin(t * 55)); q.p(0xeaf4ff, -0.1, 0.16, -0.42, 0.3 + b * 0.34, -0.12, 0.34 + b * 0.4, 0.06, 0.16).p(0xffffff, 0, 0.16, -0.2, 0.38 + b * 0.3, 0.08, 0.42 + b * 0.3, 0.14, 0.15);
  q.p(0xffc62e, -0.44, 0, -0.36, 0.16, -0.12, 0.2, 0.18, 0.17, 0.26, 0, 0.18, -0.14, -0.12, -0.19, -0.36, -0.14).p(0x20160a, -0.36, 0.16, -0.26, 0.18, -0.26, -0.17, -0.36, -0.14).p(0x20160a, -0.14, 0.2, -0.03, 0.19, -0.03, -0.18, -0.14, -0.19).p(0x20160a, -0.44, 0.03, -0.44, -0.03, -0.58, 0).c(0.3, 0.02, 0.15, 0x2a1d0c).c(0.35, 0.05, 0.045, 0xffffff).c(0.37, 0.05, 0.022, 0x000000).l(0.028, 0x20160a, 0.32, 0.15, 0.42, 0.3).l(0.028, 0x20160a, 0.38, 0.13, 0.52, 0.24); for (const u of [-0.12, 0.02, 0.14]) q.l(0.026, 0x20160a, u, -0.15, u - 0.05, -0.27);
}
/** On his way to pick somebody up. Shown by the back. */
function fin(g: Graphics, x: number, y: number, f: number, up: number) { const q = new Pin(g, (u, v) => [(x + u * f) * S, (y - v * up) * S]); q.p(0x6f8299, -0.2, 0, 0.17, 0, -0.03, 0.2, -0.17, 0.33).p(0x9db0c6, 0.17, 0, -0.03, 0.2, -0.17, 0.33, -0.06, 0.12); g.ellipse(x * S, y * S, 0.3 * S, 0.03 * S).stroke({ width: 2, color: 0xffffff, alpha: 0.8 }); }

/** Sitting on something that isn't a chair, or hanging off something that isn't a rope. */
export function held(h: Hero, bee: number, t: number): Pose | null {
  const w = Math.sin(t * 9) * 0.05;
  if (h.tow === 1) return pose({ hip: [-0.3, 0.72 + w], neck: [0.1, 1.06], head: [0.26, 1.2], hl: [0.44, 1.36], hr: [0.5, 1.42], fl: [-0.78, 0.44 + w * 2], fr: [-0.66, 0.62 - w * 2] });
  if (h.tow === 2) return pose({ hip: [-0.34, 0.78 + w], neck: [0.02, 1.16], head: [0.18, 1.32], hl: [0.42, 1.52], hr: [0.48, 1.62], fl: [-0.86, 0.5 + w * 2], fr: [-0.7, 0.72] });
  if (h.tow === 4) return pose({ hip: [-0.1, 0.72], neck: [-0.2, 1.2], head: [-0.12, 1.4], hl: [0.36, 1.24 + w], hr: [0.44, 1.06 - w], fl: [0.52, 0.72], fr: [0.6, 0.5] });
  if (bee > 0) return pose({ hip: [-0.06, 0.52], neck: [0.02, 1.02], head: [0.08, 1.22], hl: [0.3, 0.72], hr: [0.34, 0.7], fl: [0.06, 0.1], fr: [0.12, 0.08] });
  return null;
}
/** Behind the chair, pushing. */
export const shove = (ph: number, v: number): Pose => { const a = Math.sin(ph * 6.283) * Math.min(1, v / 3) * 0.34, b = Math.abs(Math.cos(ph * 6.283)) * 0.1 * Math.min(1, v / 3); return pose({ hip: [-0.2, 0.84 - b * 0.4], neck: [0.16, 1.3], head: [0.27, 1.48], hl: [0.6, 1.08], hr: [0.62, 1.02], fl: [-0.24 + a, b], fr: [-0.24 - a, 0.1 - b] }); };

export class Duos {
  private ice: { x: number; y: number; f: number; t: number }[] = []; private brush: { x: number; r: number } | null = null; /** How long since one of them went off. */ private ago = 9; private at = [0, 0];
  star: { look: Look; L: number } | null = null;
  reset() { this.ice = []; this.brush = null; this.ago = 9; }

  event(w: World, n: string, x: number, y: number, v: number, id: number, o: Lent) {
    const { F } = o, h = w.hero, m = w.guards[id];
    switch (n) {
      case 'pair': this.ago = 0; this.at = [x, y]; break;
      case 'skated': this.ice.push({ x, y, f: v, t: 0 }); if (this.ice.length > 60) this.ice.shift(); o.bits('spark', 3, x, y - 0.03, -v * 3, -1.6, 1.6, 0.04, 0.35); break;
      case 'slapshot': o.pow(x, y, 0.95, v > 0 ? 0 : Math.PI); o.shake(v * 0.22, 0.05); o.bits('glass', 12, x, y, v * 7, -2, 4, 0.07, 0.6); break;
      case 'thawed': o.bits('glass', 22, x, y, 0, -2.4, 5, 0.1, 0.8); o.foam(6, x, y, 0, -1, 2.4, 0.2, 0.6); break;
      case 'steamed': o.foam(26, x, y, 0, -2.4, 5, 0.34, 1.1); o.flash(x, y, 4, 0xffffff); o.ring(x, y, v); o.shake(0, 0.08); break;
      case 'sonic': for (const k of [1, 1.9, 3]) F.cone(x, y, 0, k > 2 ? 0xffffff : GOLD, k, 0.24 + k * 0.09); o.ring(x, y, v); o.star(x, y, 1.5, GOLD); o.gust(x, o.floor, 15); o.shake(0.2, 0.3); o.rock(0.2); o.bits('dust', 26, x, o.floor - 0.1, 0, -1, 10, 0.24, 0.7); break;
      case 'eject': o.star(x, y, 1.6, 0xffb52e); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; F.let('plate', x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.5, Math.cos(a) * 11, Math.sin(a) * 9 - 2, { max: 5 }); } o.ring(x, y, v); o.shake(0.18, 0.28); break;
      case 'scrapped': F.let(['spanner', 'tin', 'stapler', 'bedpan'][w.tick % 4], x, y, v * 4.4, -4.2, { max: 5, z: 1.1 }); o.bits('spark', 8, x, y, v * 4, -1, 4, 0.05, 0.4); break;
      case 'yanked': o.bits('dust', 7, x, y + 0.9, 0, -1.4, 2, 0.12, 0.4); break;
      case 'snap': o.flash(x, y, 13, 0xffffff); o.flood(0xffffff, 0.3, 0.3); o.star(x, y, 0.8, 0xffffff); break;
      case 'served': o.star(x, y, 0.75, GOLD); o.shake(v * 0.1, 0.02); break;
      case 'bankin': o.star(x, y, 0.35, 0xa8dcff); F.send('slug', x, y, h.x + h.f * 0.3, h.y - 1.05, { him: true, late: true, len: 0.24, arc: 0.6, end: 'gone', z: 1.9, vr: 14 }); break;
      case 'banked': for (let i = 0; i < Math.min(9, v * 2 + 2); i++) F.let('slug', x, y, (h.f || 1) * (6 + i), (wob(i + w.tick) - 0.6) * 7, { max: 3, z: 1.8 }); o.star(x, y, 1.1, GOLD); break;
      case 'redhot': o.bits('spark', 12, x, y, 0, -3, 2.4, 0.05, 0.6); o.foam(5, x, y, 0, -1.6, 1.2, 0.14, 0.7); o.star(x, y, 0.4, 0xff5a2a); break;
      case 'opened': F.let('lid', x, y - 0.4, 0, -6, { max: 3, vr: 11 }); o.bits('wood', 6, x, y, 0, -3, 3, 0.09, 0.6); break;
      case 'sharked': F.send('shark', x - v * 6.5, y - 0.9, x, y, { len: 0.26, arc: 0.5, vr: 9 * v, end: 'gone', z: 1.25 }); o.pow(x, y, 0.9, null); o.bits('wet', 26, x, y, v * 5, -4, 5, 0.09, 0.9); o.shake(v * 0.2, 0.2); break;
      case 'puddled': o.bits('wet', 8, x, y, 0, -2.4, 1.6, 0.06, 0.5); break;
      case 'yoyo': o.star(x, y, 0.3, 0xf2f6ff); break;
      case 'yoyoed': o.bits('dust', 7, x, y + 0.8, 0, -0.8, 2.6, 0.12, 0.4); break;
      case 'buzz': o.star(x, y, 0.5, GOLD); break;
      case 'signed': F.let('paper', x, y, v * 1.6, -2.4, { max: 4 }); F.let('pen', x, y, -v * 1.2, -2, { max: 3 }); break;
      case 'gulped': for (const k of [0.8, 1.3]) F.cone(x, y, 0, 0xb48cff, k, 0.3); o.flood(0x3a1c8a, 0.24, 0.4); break;
      case 'noon': this.brush = { x: Math.min(h.x, m?.x ?? x) - 2.2, r: 0 }; break;
    }
  }
  /** Behind everybody: on the floor, or in the wall. */
  back(g: Graphics, w: World, dt: number, t: number, box: (x: number, y: number, f: number, rock: number) => void) {
    for (const q of this.ice) { q.t += dt; const k = 1 - q.t / 4; if (k > 0) g.ellipse(q.x * S, (q.y + 0.01) * S, 0.42 * S, 0.035 * S).fill({ color: 0xdff4ff, alpha: k * 0.85 }).moveTo((q.x - 0.3) * S, (q.y + 0.005) * S).lineTo((q.x + 0.16) * S, (q.y + 0.005) * S).stroke({ width: 1.6, color: 0xffffff, alpha: k }); } this.ice = this.ice.filter((q) => q.t < 4);
    const s = w.x.skin; if (s && this.star) this.skin(g, s.x, s.y, s.f, clamp(P.skin - s.t, 0, 9), t);
    for (const q of w.x.blades) { const k = Math.max(0, Math.sin(t * 2.4 + q.x * 5)) ** 8, X = q.x * S, Y = q.y * S; star(g, q.x, q.y, q.x * 7); if (k > 0.05) g.poly([X, Y - 17 * k, X + 2.4, Y - 2.4, X + 17 * k, Y, X + 2.4, Y + 2.4, X, Y + 17 * k, X - 2.4, Y + 2.4, X - 17 * k, Y, X - 2.4, Y - 2.4]).fill({ color: 0xffffff, alpha: k }); }
    for (const q of w.x.crates) { const j = Math.sin(t * 46) * 0.012 * (Math.sin(t * 2.1 + q.x) > -0.3 ? 1 : 0.2); box(q.x + j, q.y, 1, j * 2); for (let i = 0; i < 3; i++) { const a = t * (2.6 + i * 0.7) + i * 2.2; bee(g, q.x + Math.cos(a) * 0.62, q.y - 1.12 - Math.sin(a * 1.7) * 0.22, Math.sin(a) > 0 ? -1 : 1, 0.17, t + i); } }
  }
  /** Nobody's in it. */
  private skin(g: Graphics, x: number, y: number, f: number, left: number, t: number) {
    const { look: c, L } = this.star!, k = Math.min(1, left * 2), q = new Pin(g, (u, v) => [(x + u * f) * S, (y - v) * S], undefined, k), A = mix(c.suit[0], c.suit[1], L), B = mix(c.shade[0], c.shade[1], L), C = mix(c.cape[0], c.cape[1], L), b = Math.sin(t * 1.4) * 0.008;
    q.p(C, -0.55, 0, -0.46, 0.1, -0.1, 0.13 + b, 0.35, 0.07, 0.5, 0).p(mix(A, 0x05070e, 0.3), -0.86, 0, -0.84, 0.07, -0.5, 0.12, -0.44, 0).p(A, -0.62, 0, -0.5, 0.13, -0.16, 0.19 + b, 0.18, 0.17 + b, 0.42, 0.1, 0.5, 0).p(B, -0.92, 0, -0.95, 0.1, -0.84, 0.12, -0.76, 0).l(0.07, A, 0.1, 0.12, 0.36, 0.03, 0.62, 0.03).c(0.66, 0.035, 0.05, B); // legs, then the rest of him
    q.p(A, 0.44, 0, 0.42, 0.12, 0.52, 0.22, 0.68, 0.23, 0.78, 0.12, 0.77, 0).p(INK, 0.55, 0.11, 0.6, 0.16, 0.66, 0.12, 0.6, 0.09).p(INK, 0.69, 0.11, 0.73, 0.15, 0.76, 0.11, 0.73, 0.085).l(0.016, B, -0.42, 0.08, -0.1, 0.13, 0.24, 0.11); // two holes, and nothing looking out
  }
  /** In front of everybody. `d` is where his hand and the rest of him have got to. */
  front(g: Graphics, w: World, d: Drawn | null, f: number, dt: number, t: number) {
    const h = w.hero, x = w.x, hand: [number, number] = d ? [d.hand[0] / S, d.hand[1] / S] : [h.x, h.y - 1];
    this.ago += dt; if (this.ago < 0.34) { const k = this.ago / 0.34, [X, Y] = this.at; for (const s of [-1, 1]) g.circle((X + s * 0.55 * (1 - k)) * S, Y * S, (0.24 + k * 0.62) * S).stroke({ width: 5 * (1 - k), color: GOLD, alpha: 1 - k }); } // two of them, and then one
    if (x.ride) { const q = x.ride; rocket(g, q.x, q.y, q.ux, q.uy, t); if (h.tow === 1) g.moveTo(hand[0] * S, hand[1] * S).lineTo((q.x - q.ux * 0.4) * S, (q.y - q.uy * 0.4) * S).stroke({ width: 3, color: 0xe9ecf6 }); }
    if (h.tow === 2 && w.ball) { const b = w.ball; g.moveTo(hand[0] * S, hand[1] * S).lineTo((b.x - b.d * 0.05) * S, (b.y - 2.5) * S).stroke({ width: 3, color: 0xe9ecf6 }); }
    if (x.yoyo && (h.tow === 4 || h.st === 'air' || h.st === 'pin')) { const q = x.yoyo, X = q.x, Y = q.y - 0.7, slack = h.tow === 4 ? 0 : 0.5, mx = (X + hand[0]) / 2, my = (Y + h.y - 1.1) / 2 + slack; if (slack) g.moveTo(X * S, Y * S).quadraticCurveTo(mx * S, my * S, h.x * S, (h.y - 1.1) * S).stroke({ width: 3, color: 0xf2f6ff, alpha: 0.9 }); else strand(g, X, Y, h.x, h.y - 1.1); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4; strand(g, X, Y, X + Math.cos(a) * 0.26, Y + Math.sin(a) * 0.26, 2.4); } }
    if (w.decoy && w.drone && has(w, 'x.strings')) { const c = w.decoy, q = w.drone, up = c.hop ? 0.5 : 0; for (const [u, v, a] of [[-0.2, 0.95 + up, -0.3], [0.24, 0.98 + up, 0.3], [0.03, 1.72, 0]]) g.moveTo((q.x + a) * S, (q.y + 0.1) * S).lineTo((c.x + u * c.f) * S, (c.y - v) * S).stroke({ width: 1.7, color: 0xffffff, alpha: 0.85 }); g.moveTo((q.x - 0.36) * S, (q.y + 0.1) * S).lineTo((q.x + 0.36) * S, (q.y + 0.1) * S).stroke({ width: 5, color: 0x8a5a34, cap: 'round' }); }
    if (parcelled(w)) { const c = w.decoy!, X = (c.x + c.f * 0.04) * S, Y = (c.y - 1.12) * S, on = Math.floor(t * 5) % 2 === 0, R = boomSize(w); g.moveTo(X - 0.19 * S, Y - 0.16 * S).lineTo(X + 0.19 * S, Y + 0.16 * S).moveTo(X + 0.19 * S, Y - 0.16 * S).lineTo(X - 0.19 * S, Y + 0.16 * S).stroke({ width: 4, color: 0x3a2a1c }).roundRect(X - 0.15 * S, Y - 0.1 * S, 0.3 * S, 0.2 * S, 4).fill(0x20242f).stroke({ width: 2, color: 0xffc400 }).circle(X, Y, 0.045 * S).fill(on ? 0xff3b4e : 0x5a1520); if (on) g.circle(X, Y, 0.24 * S).fill({ color: 0xff3b4e, alpha: 0.35 }); if (R.kill) g.circle(X, Y, R.kill * S).stroke({ width: 2.5, color: 0xff4b6e, alpha: 0.55 }); }
    for (const q of x.air) { const a = Math.atan2(q.y2 - q.y, q.x2 - q.x), L = Math.hypot(q.x2 - q.x, q.y2 - q.y); for (let i = 0.6; i < L; i += 0.55) g.circle((q.x + Math.cos(a) * i) * S, (q.y + Math.sin(a) * i) * S, 1.7).fill({ color: 0xffffff, alpha: 0.5 }); star(g, q.x, q.y, a + Math.sin(t * 1.6 + q.y) * 0.12, 0.23); }
    if (h.scrap > 0 && d) { const n = d.neck, p = d.hip; ['bedpan', 'spanner', 'tin', 'stapler', 'plate', 'spanner'].slice(0, Math.min(6, h.scrap)).forEach((k, i) => { const u = 0.12 + (i % 3) * 0.3, s = i % 2 ? 1 : -1; thing(g, k, lerp(n[0], p[0], u) / S + s * f * 0.17, lerp(n[1], p[1], u) / S, i * 2.1, 1, 0.8); }); }
    if (x.bee > 0) bee(g, h.x - f * 0.02, h.y - 0.1 + Math.sin(t * 11) * 0.02, f, 0.62, t);
    if (x.bank > 0 && d) { const [X, Y] = d.hand; g.circle(X, Y, (0.2 + Math.sin(t * 10) * 0.02 + x.bank * 0.02) * S).fill({ color: GOLD, alpha: 0.32 }); for (let i = 0; i < Math.min(6, x.bank); i++) { const a = t * 5 + (i * 6.283) / Math.min(6, x.bank); thing(g, 'slug', X / S + Math.cos(a) * 0.3, Y / S + Math.sin(a) * 0.12, -a, 1, 1.5); } }
    if (x.core > 0) { const X = h.x * S, Y = (h.y - 0.9) * S; for (const [r, a] of [[1.5, 0.1], [1, 0.16], [0.6, 0.24]]) g.circle(X, Y, (r + Math.sin(t * 17) * 0.05) * S).fill({ color: 0xb8ff3a, alpha: a }); }
    if (h.field > 0 && has(w, 'x.fence')) { const n = Math.floor(t * 14), cy = h.y - h.h * 0.5; for (let i = 0; i < 3; i++) { const a = wob(n + i * 7) * 6.283, b = a + 0.5 + wob(n * 2 + i) * 0.7; bolt(g, h.x + Math.cos(a) * 1.15, cy + Math.sin(a) * 1.15, h.x + Math.cos(b) * 1.2, cy + Math.sin(b) * 1.2, n + i, 2.4, 1, 4); } }
    if (has(w, 'x.thunder')) for (const s of w.smoke) if (!s.dust) { const n = Math.floor(t * 9 + s.x), k = wob(n); if (k > 0.45) { const a = wob(n + 3) * 6.283, b = a + 2 + wob(n + 5) * 2, r = s.r * 0.62; g.circle(s.x * S, s.y * S, s.r * 0.8 * S).fill({ color: 0xcfe4ff, alpha: 0.16 }); bolt(g, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.7, s.x + Math.cos(b) * r, s.y + Math.sin(b) * r * 0.7, n, 2.6, 1, 6); } }
    if (has(w, 'x.deep')) for (const q of w.wet) if (q.n > 0 && !q.fed && !q.spill) { const a = t * 1.5 + q.x; fin(g, q.x + Math.sin(a) * 0.55, q.y - 0.02, Math.cos(a) > 0 ? 1 : -1, clamp(Math.sin(t * 0.8 + q.x * 3) * 3 + 1.4, 0, 1)); }
    if (this.brush && x.noon) { const q = this.brush; q.x += dt * 7; q.r += dt * 9; const by = h.y - 0.36 - Math.abs(Math.sin(q.r * 0.7)) * 0.32; for (let i = 0; i < 7; i++) { const a = q.r + i * 0.9; g.ellipse(q.x * S, by * S, (0.34 - (i % 3) * 0.05) * S, (0.13 + (i % 4) * 0.06) * S); g.moveTo((q.x + Math.cos(a) * 0.34) * S, (by + Math.sin(a) * 0.34) * S).lineTo((q.x + Math.cos(a + 2.4) * 0.3) * S, (by + Math.sin(a + 2.4) * 0.3) * S); } g.stroke({ width: 2.6, color: 0xa87f45 }); } else if (!x.noon) this.brush = null; // there's always one
    if (pushed(w) && Math.abs(h.vx) > 4) for (let i = 0; i < 4; i++) { const u = wob(i + Math.floor(t * 18)); g.moveTo((h.x - f * (1.4 + u)) * S, (h.y - 0.3 - i * 0.4) * S).lineTo((h.x - f * (2.2 + u * 1.6)) * S, (h.y - 0.3 - i * 0.4) * S).stroke({ width: 2, color: 0xffffff, alpha: 0.4 }); }
  }
  /** Things he's got on, or in his hand, because of where he is. A hard hat with a lamp on it, or a clipboard on his knee. */
  wears(g: Graphics, w: World, at: (u: number, v: number) => [number, number], d: Drawn, f: number, Q: number, L: number) {
    const h = w.hero, sparky = !h.gun && h.guise <= 0 && ['ground', 'stairs'].includes(h.st) && has(w, 'x.sparky') && dead(w), boss = h.seat >= 0 && has(w, 'x.manager');
    if (sparky) { const q = new Pin(g, at, undefined, 1, Q), c = mix(0x8a3a0c, 0xff7a1e, Math.max(0.5, L)); q.p(c, -0.17, 0.06, -0.16, 0.16, -0.08, 0.235, 0.04, 0.245, 0.13, 0.18, 0.15, 0.06).p(mix(c, 0xffffff, 0.35), -0.06, 0.24, 0.0, 0.25, 0.02, 0.07, -0.04, 0.07).p(c, -0.2, 0.075, 0.24, 0.075, 0.25, 0.04, -0.2, 0.04).c(0.14, 0.13, 0.045, 0xfff6c8); const [a, b] = at(0.16, 0.13), [m, n] = at(2.6, 0.75), [r, s] = at(2.6, -0.9); g.poly([a, b, m, n, r, s]).fill({ color: 0xfff3b8, alpha: 0.16 }).circle(a, b, 7).fill({ color: 0xfffbe0, alpha: 0.6 }); }
    if (sparky || boss) { const [X, Y] = d.hand, t = mix(0x5a3a1c, 0xb5813f, L); g.poly([X - 2, Y - 0.27 * S, X + f * 0.24 * S, Y - 0.21 * S, X + f * 0.19 * S, Y + 0.09 * S, X - f * 0.05 * S, Y + 0.03 * S]).fill(t).poly([X + f * 3, Y - 0.23 * S, X + f * 0.2 * S, Y - 0.18 * S, X + f * 0.165 * S, Y + 0.05 * S, X, Y]).fill(mix(0x8a92a6, 0xffffff, L)); }
  }
}
/** Wheels, for the box. `q` turns a point of the box into one on the screen. */
export function wheels(g: Graphics, q: (a: number, b: number) => [number, number], spin: number) { for (const u of [-0.32, 0.32]) { const [x, y] = q(u, -0.02); g.circle(x, y, 0.13 * S).fill(INK).circle(x, y, 0.07 * S).fill(STEEL); for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; g.moveTo(x, y).lineTo(x + Math.cos(a) * 0.11 * S, y + Math.sin(a) * 0.11 * S); } g.stroke({ width: 2, color: 0x59657f }); } }
