import { Graphics, type Container } from 'pixi.js';
import { bagman } from '../sim/courier';
import { clamp, lerp } from '../sim/geom';
import type { Level } from '../sim/level';
import { JAM, type Guard, type World } from '../sim/sim';
import { T } from '../sim/tuning';
import { pose, type Drawn, type Pose } from './figure';
import { Draw } from './furniture';
import type { Lent } from './pairs';
import { S } from './scale';
import { Motor } from './vehicles';
/** The case, whoever's got it, and the car that's waiting for him. What any of it does is in the sim. */
export const BAG = new Set(['casedown', 'casedrop', 'caseup', 'scarper', 'cardoor', 'getaway', 'jammed', 'crank', 'stalled', 'wrecked']);
type Pts = number[];
const DARK = 0x1c1626, HIDE = 0x8a4f2a, LIT = 0xb8754a, DEEP = 0x5f351c, BRASS = 0xffd65a;
/** A briefcase, measured from the middle of its base. `at` puts it wherever it's got to. */
export function satchel(p: (l: Pts, c: number, a?: number) => void, l: (l: Pts, w: number, c: number) => void, at: (u: number, v: number) => [number, number] = (u, v) => [u, v]) {
  const Q = (...n: number[]): Pts => { const o: Pts = []; for (let i = 0; i < n.length; i += 2) o.push(...at(n[i], n[i + 1])); return o; };
  l(Q(-0.1, -0.37, -0.085, -0.46, 0.085, -0.46, 0.1, -0.37), 0.075, DARK); l(Q(-0.1, -0.37, -0.085, -0.46, 0.085, -0.46, 0.1, -0.37), 0.038, LIT);
  p(Q(-0.33, 0.02, -0.33, -0.35, -0.29, -0.4, 0.29, -0.4, 0.33, -0.35, 0.33, 0.02), DARK); p(Q(-0.3, -0.01, -0.3, -0.34, -0.27, -0.37, 0.27, -0.37, 0.3, -0.34, 0.3, -0.01), HIDE); p(Q(-0.28, -0.32, -0.26, -0.355, 0.26, -0.355, 0.28, -0.32), LIT); p(Q(-0.3, -0.2, 0.3, -0.2, 0.3, -0.175, -0.3, -0.175), DEEP); p(Q(0.2, -0.175, 0.3, -0.175, 0.3, -0.01, 0.2, -0.01), DEEP, 0.45);
  for (const s of [-1, 1]) { p(Q(s * 0.31, 0, s * 0.31, -0.1, s * 0.21, 0), BRASS); p(Q(s * 0.31, -0.37, s * 0.31, -0.28, s * 0.22, -0.375), BRASS); p(Q(s * 0.17 - 0.035, -0.235, s * 0.17 + 0.035, -0.235, s * 0.17 + 0.035, -0.145, s * 0.17 - 0.035, -0.145), BRASS); }
}
const CARS: [number, number][] = [[0x2c3246, 0x1d2233], [0x6a2a36, 0x481c26], [0x2f4f42, 0x20382e], [0x8f8264, 0x6c6149]];
/** How long putting it down and picking it up take to look at. */
const BEND = 0.42;
export class Getaway {
  private car: Motor | null = null; private was = NaN; private wheel = 0; private puff = 0; private bend: { id: number; t: number } | null = null; private sway = 0; private two = false; private spud = new Graphics(); private shake = 0; private hue = 0;
  constructor(private lv: Level, private rides: Container) {}
  reset() { this.was = NaN; this.bend = null; this.shake = 0; }
  event(n: string, x: number, y: number, v: number, g: number, o: Lent) {
    if (n === 'casedown' || n === 'caseup') this.bend = { id: g, t: 0 }; if (n === 'casedrop') o.bits('dust', 7, x, y + 0.1, 0, -0.5, 1.8, 0.09, 0.4);
    if (n === 'jammed') { this.shake = 0.9; o.bits('dust', 9, x - v * 0.1, y, -v * 1.2, -0.5, 1.1, 0.14, 0.9); } if (n === 'crank') { this.shake = 0.75; o.bits('dust', 3, x - this.lv.parcel!.car.f * 2.2, -0.5, 0, -0.9, 0.7, 0.12, 0.8); }
    if (n === 'stalled') { const f = this.lv.parcel!.car.f; o.bits('dust', 12, this.lv.parcel!.car.x + f * 1.3, -1.05, 0, -1.4, 0.8, 0.2, 1.4); } if (n === 'wrecked') { this.shake = 0.5; o.bits('spark', 16, x, y, 0, -4, 4, 0.06, 0.5); o.bits('glass', 14, x - v * 0.8, y - 0.4, 0, -3, 3.4, 0.06, 0.8); }
    if (n === 'getaway') { const X = this.lv.parcel!.car.x - v * 1.4; o.bits('dust', 26, X, -0.1, -v * 4, -0.7, 2.4, 0.22, 0.9); o.shake(v * 0.12, 0.03); }
  }
  /** Out in the street with the engine running. */
  back(w: World, dt: number, t: number, o: Lent) {
    const c = w.courier, P = this.lv.parcel; if (!c || !P) return; if (this.bend && (this.bend.t += dt) > BEND) this.bend = null;
    if (!this.car) { const [a, b] = CARS[(this.lv.id.charCodeAt(this.lv.id.length - 3) + this.lv.id.length) % CARS.length]; this.hue = a; this.car = new Motor('hatch', a, b, 2).car(2, '').mob(false); this.two = false; this.car.root.addChild(this.spud); this.rides.addChild(this.car.root); }
    if (c.car.full !== this.two) this.car.mob((this.two = c.car.full)); const m = this.car, f = P.car.f, go = c.car.st ? Math.max(0, c.car.t - 0.18) : 0, x = P.car.x - f * 2.3 + f * 4.6 * go * go, far = Number.isNaN(this.was) ? 0 : (x - this.was) * f; m.root.visible = c.car.st < 2; if (!m.root.visible) return; this.was = x; this.wheel += far / 0.33;
    const bad = c.car.bad; this.shake = Math.max(0, this.shake - dt); const jolt = this.shake > 0 ? Math.sin(t * 46) * 0.03 * Math.min(1, this.shake * 3) : c.ph === 'car' && !bad ? Math.sin(t * 34) * 0.012 : 0; m.root.position.set(x * S, ((bad ? 0 : Math.sin(t * 41) * 0.005) + jolt) * S); m.root.scale.set(f, 1); m.root.rotation = go > 0 ? -f * 0.035 * Math.exp(-go * 1.6) : 0; m.live(t, dt, this.wheel, false, false, c.car.st === 0);
    const h = w.hero, k = bad === 1 ? 1 : h.st === 'work' && h.g === JAM ? clamp(h.t / T.jam, 0, 1) : -1, d = new Draw(this.spud.clear()); d.rr(-0.13, -0.35, 0.22, 0.1, 0.03, DARK).rr(-0.13, -0.34, 0.05, 0.08, 0.02, 0x9aa6bd);
    if (k >= 0) { const X = lerp(-0.42, -0.13, k) + (k < 1 ? Math.sin(t * 22) * 0.025 : 0); d.e(X, -0.3, 0.135, 0.1, 0x4a3118).e(X, -0.3, 0.11, 0.076, 0xd2a45e).e(X - 0.02, -0.325, 0.05, 0.025, 0xecc886).c(X + 0.03, -0.28, 0.011, 0x8a6232).c(X - 0.05, -0.285, 0.01, 0x8a6232); }
    if (bad === 2) { d.p([3.02, -0.98, 3.0, -1.72, 3.12, -1.76, 3.2, -1.0], 0x1c1626).p([3.05, -1.0, 3.04, -1.68, 3.1, -1.7, 3.16, -1.0], this.hue).p([3.1, -0.99, 4.2, -0.9, 4.2, -0.8, 3.1, -0.84], 0x14161f).c(3.5, -0.93, 0.12, 0x2a3042).c(3.85, -0.9, 0.09, 0x2a3042).e(3.6, -0.6, 0.62, 0.3, 0x0b0d16, 0.4); if ((this.puff += dt) > 0.07) { this.puff = 0; o.bits('dust', 1, x + f * (3.4 + Math.sin(t * 9) * 0.3), -1.05, -f * 0.25, -1.9, 0.45, 0.24, 1.9); } return; } if (bad) return;
    if ((this.puff += dt) > (c.car.st ? 0.05 : 0.34)) { this.puff = 0; o.bits('dust', 1, x - f * 0.05, -0.3, -f * 0.7, -0.25, 0.25, 0.11, 1.1); }
  }
  /** Putting it down, picking it up, looking at his watch, and what he does about a car door that's locked. */
  pose(w: World, e: Guard, t: number): Pose | null {
    const c = w.courier; if (!c) return null; const b = this.bend;
    if (b && b.id === e.id && !e.moving) { const k = Math.sin(clamp(b.t / BEND, 0, 1) * Math.PI); return pose({ hip: [lerp(0, -0.16, k), lerp(0.88, 0.56, k)], neck: [lerp(0.03, 0.16, k), lerp(1.4, 1.0, k)], head: [lerp(0.06, 0.27, k), lerp(1.58, 1.14, k)], hr: [lerp(0.16, 0.32, k), lerp(0.82, 0.44, k)], hl: [lerp(-0.12, 0.06, k), lerp(0.86, 0.6, k)], fl: [-0.24 * k - 0.08, 0], fr: [0.12 + 0.08 * k, 0] }); }
    if (c.ph === 'car' && e.id === c.by) { const k = Math.max(0, Math.sin(t * 13)) * 0.13; return pose({ hip: [-0.08 - k, 0.82], neck: [0.02 - k * 0.6, 1.33], head: [0.1 - k * 0.5, 1.5], hr: [0.38, 0.98], hl: [0.4, 0.92], fl: [-0.3, 0], fr: [0.2, 0] }); }
    if (c.set && c.own === e.id && e.st === 'calm' && !e.moving && c.t % 2.7 > 1.1) { const k = Math.min(1, (c.t % 2.7 - 1.1) * 5); return pose({ hl: [lerp(-0.12, 0.27, k), lerp(0.84, 1.2, k)], head: [0.06 + 0.06 * k, 1.6 - 0.05 * k], hr: [0.1, 0.84] }); }
    return null;
  }
  /** It hangs from his hand, and swings when he runs. */
  hold(g: Graphics, w: World, e: Guard, d: Drawn, dt: number, t: number) {
    const c = w.courier; if (!c || (c.law ? c.next : c.by) !== e.id) return; const D = new Draw(g), [X, Y] = [d.hand[0] / S, d.hand[1] / S], v = Math.abs(e.vx), to = clamp(-e.vx * 0.09, -0.5, 0.5) + Math.sin(t * 11) * 0.05 * Math.min(1, v); this.sway += (to - this.sway) * (1 - Math.exp(-dt * 9)); const q = this.sway, C = Math.cos(q), N = Math.sin(q);
    satchel((l, k, a) => { D.p(l, k, a); }, (l, k, a) => { D.l(l, k, a); }, (a, b) => { const u = a * 0.86, r = (b + 0.46) * 0.86; return [X + u * C - r * N, Y + u * N + r * C]; });
  }
}
/** Off his hand and on to the floor: how far up it still is. */
export const falling = (w: World) => { const c = w.courier; if (!c || c.by >= 0) return 0; const t = (w.tick - c.fell) / 60; return t < 0 || c.set ? 0 : t < 0.24 ? 0.7 * (1 - (t / 0.24) ** 2) : t < 0.44 ? 0.13 * Math.sin(((t - 0.24) / 0.2) * Math.PI) : 0; };
/** Where it is, for pointing at. */
export function whereabouts(w: World, al: number): { x: number; y: number; up: number } | null {
  const c = w.courier; if (!c || w.done || c.ph === 'gone') return null; const e = c.by >= 0 ? bagman(w) : null; if (e) return e.st === 'away' ? null : { x: lerp(e.px, e.x, al), y: lerp(e.py, e.y, al), up: 2.05 }; const q = w.loot[0]; return q ? { ...q, up: 0.75 } : null;
}
/** A small one, for the corner of your eye. In pixels. */
export function badge(g: Graphics, X: number, Y: number, k: number, c: number) { g.roundRect(X - 9 * k, Y - 5 * k, 18 * k, 13 * k, 2.5 * k).fill(c).moveTo(X - 4 * k, Y - 5 * k).lineTo(X - 4 * k, Y - 9 * k).lineTo(X + 4 * k, Y - 9 * k).lineTo(X + 4 * k, Y - 5 * k).stroke({ width: 2.4 * k, color: c, join: 'round' }).rect(X - 9 * k, Y + 0.4 * k, 18 * k, 1.8 * k).fill(0x070b18); }
