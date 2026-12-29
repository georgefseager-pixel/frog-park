import { Container, Graphics } from 'pixi.js';
import { END, F1, hopper, TOP, YARD } from '../sim/lab';
import { SLAB, type Level } from '../sim/level';
import type { Guard, World } from '../sim/sim';
import type { Draw } from './furniture';
import { Draw as Pen } from './furniture';
import type { Pose } from './figure';
import type { Mood, Outfit, Pin } from './people';
import { S } from './scale';
/** The lock-up: brick, a railway over the top, and robots made out of what was in the bins. */

const INK = 0x14111b, TIN = 0x9aa6b4, SHADE = 0x6d7988, PALE = 0xc6d0da, RUST = 0xa8623a;
/** The one eye: what it thinks of you. */
const LAMP: Record<Mood, number> = { calm: 0x6ff0c0, glad: 0x6ff0c0, wary: 0xffc24a, worry: 0xffc24a, dazed: 0xffc24a, cross: 0xff3b4e, shock: 0xffffff, out: 0x2a3038, dead: 0x2a3038 };
const eye = (q: Pin, u: number, v: number, r: number, t: number, id: number, m: Mood) => {
  const c = LAMP[m], off = m === 'out' || m === 'dead', on = off ? 0 : m === 'dazed' ? (Math.sin(t * 23 + id) > 0.2 ? 1 : 0.25) : 1; q.c(u, v, r + 0.022, INK).c(u, v, r, 0x2a3038); if (off) { q.l(0.012, 0x4a5462, u - r * 0.5, v + r * 0.4, u + r * 0.4, v - r * 0.4); return; } q.c(u, v, r * 1.9, c, 0.16 * on).c(u, v, r, c, on).c(u + r * 0.25, v + r * 0.3, r * 0.34, 0xffffff, 0.85 * on);
};
/** A mop bucket, a toaster and a saucepan. */
const HEADS: ((q: Pin, id: number, t: number, m: Mood) => void)[] = [
  (q, id, t, m) => { q.p(INK, -0.135, -0.155, 0.15, -0.155, 0.185, 0.2, -0.17, 0.2).p(TIN, -0.115, -0.135, 0.13, -0.135, 0.162, 0.18, -0.148, 0.18).p(SHADE, -0.115, -0.135, -0.04, -0.135, -0.055, 0.18, -0.148, 0.18).p(PALE, -0.112, -0.1, 0.133, -0.1, 0.136, -0.066, -0.115, -0.066).l(0.018, INK, -0.12, 0.1, -0.17, 0.0, -0.13, -0.09); eye(q, 0.075, 0.045, 0.052, t, id, m); q.l(0.014, INK, 0.0, 0.19, -0.01, 0.31).c(-0.01, 0.325, 0.022, RUST); },
  (q, id, t, m) => { q.p(INK, -0.18, -0.13, 0.19, -0.13, 0.2, 0.08, 0.15, 0.17, -0.14, 0.17, -0.19, 0.08).p(0xb8504a, -0.16, -0.11, 0.17, -0.11, 0.178, 0.075, 0.137, 0.15, -0.128, 0.15, -0.168, 0.075).p(0x8a3834, -0.16, -0.11, 0.17, -0.11, 0.172, -0.05, -0.163, -0.05).p(PALE, -0.09, 0.15, 0.1, 0.15, 0.1, 0.172, -0.09, 0.172); if (m === 'shock' || m === 'cross') q.p(0xd9a45a, -0.06, 0.165, 0.07, 0.165, 0.07, 0.27, 0.035, 0.29, -0.03, 0.29, -0.06, 0.27).p(0xf0cf8a, -0.04, 0.17, 0.05, 0.17, 0.05, 0.255, -0.04, 0.255); eye(q, 0.085, 0.03, 0.046, t, id, m); q.p(INK, -0.19, 0.0, -0.215, 0.0, -0.215, 0.05, -0.19, 0.05); },
  (q, id, t, m) => { q.p(INK, -0.16, -0.14, 0.17, -0.14, 0.18, 0.12, -0.17, 0.12).p(0x4f8f94, -0.14, -0.12, 0.15, -0.12, 0.158, 0.1, -0.148, 0.1).p(0x35686e, -0.14, -0.12, -0.05, -0.12, -0.055, 0.1, -0.148, 0.1).p(INK, -0.19, 0.105, 0.2, 0.105, 0.2, 0.14, -0.19, 0.14).p(PALE, -0.12, 0.14, 0.13, 0.14, 0.06, 0.19, -0.05, 0.19).c(0.005, 0.21, 0.026, INK).l(0.035, INK, -0.17, 0.06, -0.33, 0.085); eye(q, 0.075, -0.005, 0.05, t, id, m); },
];
const FRONTS: ((c: Pin, id: number) => void)[] = [
  (c) => c.c(0.03, 0.56, 0.115, 0xf1ede2).o(0.03, 0.56, 0.085, 0.028, 0xd0323f).c(0.03, 0.56, 0.03, 0xd0323f), // a paper target
  (c) => { c.p(INK, -0.08, 0.36, 0.12, 0.36, 0.12, 0.76, -0.08, 0.76).p(0xd9c79a, -0.065, 0.38, 0.105, 0.38, 0.105, 0.74, -0.065, 0.74); for (const v of [0.68, 0.58, 0.48]) c.l(0.012, 0x6a5a3a, -0.045, v, 0.08, v); c.c(0.02, 0.43, 0.02, 0xd0323f); }, // the back off a wireless
  (c) => { for (const v of [0.72, 0.6, 0.48, 0.36]) c.l(0.022, INK, -0.07, v, 0.11, v); c.c(0.12, 0.86, 0.02, 0xffc24a); },
];
const worn = new Map<number, Outfit>();
/** What he's made of. `bare`: somebody's gone off with his panels. */
export function tinman(id: number, bare = false): Outfit {
  const k = ((id % 3) + 3) % 3; if (bare) { const o = tinman(k); return { ...o, skin: { ...o.skin, body: 0x39424e, bulk: 0.95 }, chest: (c) => { for (const v of [0.18, 0.36, 0.54, 0.72, 0.9]) c.l(0.022, 0x8b98a6, -0.1, v, 0.12, v); c.l(0.02, 0xd0323f, -0.06, 0.95, 0.02, 0.6, -0.05, 0.3, 0.04, 0.05).l(0.02, 0x3f7fd0, 0.08, 0.95, 0.03, 0.66, 0.1, 0.4, 0.06, 0.05).c(0.02, 0.5, 0.05, 0xffc24a); } }; }
  let o = worn.get(k); if (o) return o; const body = [TIN, 0x8f9a86, 0xa89a82][k];
  o = { masked: true, hair: INK, skin: { near: 0x5d6978, far: 0x3d4654, body, head: SHADE, bulk: 1.22, hero: false, leg: 0x59626f, legFar: 0x3a424e, boot: 0x2a2f38, hand: 0x353c48 }, hat: (q, i, t, m) => HEADS[k](q, i, t, m),
    chest: (c, i) => { FRONTS[k](c, i); for (const [u, v] of [[-0.12, 0.92], [0.15, 0.94], [-0.1, 0.1], [0.12, 0.1]]) c.c(u, v, 0.013, INK); c.l(0.016, 0x5a6472, -0.13, 0.2, 0.14, 0.2); } };
  worn.set(k, o); return o;
}
/** Joints, on top of everything, so nobody takes him for a person in a bucket. */
export const jointed = (g: Graphics, d: { hand: [number, number]; hip: [number, number]; neck: [number, number] }) => { g.circle(d.hand[0], d.hand[1], 0.065 * S).fill(0x2a2f38).circle(d.hand[0], d.hand[1], 0.034 * S).fill(0xb8c2cc); g.circle(d.hip[0], d.hip[1], 0.055 * S).fill(0x2a2f38).circle(d.hip[0], d.hip[1], 0.026 * S).fill(0xb8c2cc); };

// ---------------------------------------------------------------- what's in it
type D = (d: Draw, x: number, y: number) => void;
export const KIT: Record<string, D> = {
  corkboard: (d, x, y) => { d.r(x - 1.1, y - 2.55, 2.2, 1.3, 0x5b3423).r(x - 1.03, y - 2.48, 2.06, 1.16, 0xc08a52); for (const [u, v, w, h, c] of [[-0.93, 0.1, 0.5, 0.42, 0x9fb8c8], [-0.3, 0.06, 0.34, 0.44, 0xf4f1e8], [0.2, 0.14, 0.7, 0.5, 0xdfe6d0], [-0.86, 0.66, 0.3, 0.38, 0xf4f1e8], [-0.4, 0.62, 0.46, 0.34, 0xf2d36b], [0.36, 0.76, 0.32, 0.26, 0xe58a9a]] as const) d.r(x + u, y - 2.48 + v, w, h, c); d.r(x + 0.3, y - 2.22, 0.5, 0.015, 0x7a8a6a).r(x + 0.42, y - 2.3, 0.015, 0.42, 0x7a8a6a).r(x + 0.66, y - 2.3, 0.015, 0.42, 0x7a8a6a).r(x - 0.88, y - 2.2, 0.4, 0.17, 0x4a5a7a).l([x - 0.68, y - 2.3, x - 0.14, y - 2.36, x + 0.55, y - 2.1, x - 0.18, y - 1.74, x - 0.7, y - 1.7], 0.018, 0xd0323f); for (const [u, v] of [[-0.68, 0.18], [-0.14, 0.12], [0.55, 0.38], [-0.18, 0.74], [-0.7, 0.78]]) d.c(x + u, y - 2.48 + v, 0.035, 0xd0323f); },
  mat: (d, x, y) => { d.rr(x - 1.5, y - 0.12, 3, 0.12, 0.04, 0x2f5fa8).r(x - 1.5, y - 0.045, 3, 0.045, 0x234a86); for (const u of [-0.75, 0, 0.75]) d.r(x + u - 0.012, y - 0.12, 0.024, 0.12, 0x1b3a6c); },
  punchbag: (d, x, y) => { d.r(x - 0.62, y - 0.08, 0.8, 0.08, 0x2a2f38).r(x - 0.58, y - 2.35, 0.08, 2.3, 0x3a424e).r(x - 0.58, y - 2.38, 0.72, 0.07, 0x3a424e).l([x - 0.52, y - 1.95, x - 0.16, y - 2.32], 0.05, 0x3a424e).l([x + 0.08, y - 2.32, x + 0.08, y - 2.05], 0.025, 0x8a94a4).rr(x - 0.14, y - 2.06, 0.44, 1.32, 0.12, 0x8a3a30).r(x - 0.14, y - 1.5, 0.44, 0.13, 0xb9c2cc).r(x - 0.14, y - 1.12, 0.44, 0.09, 0xb9c2cc); },
  tarp: (d, x, y) => { d.e(x, y - 0.06, 1.5, 0.12, 0x7dffb0, 0.3).p([x - 1.45, y, x - 1.36, y - 0.42, x - 0.72, y - 0.74, x - 0.4, y - 1.18, x + 0.38, y - 1.2, x + 0.74, y - 0.74, x + 1.38, y - 0.4, x + 1.46, y, x + 1.1, y - 0.09, x + 0.7, y - 0.02, x + 0.2, y - 0.1, x - 0.3, y - 0.02, x - 0.8, y - 0.1, x - 1.15, y - 0.01], 0x4a5f7a).l([x - 0.7, y - 0.72, x + 0.72, y - 0.72], 0.02, 0x33445a).l([x - 0.4, y - 1.16, x - 0.62, y - 0.4, x - 0.82, y - 0.14], 0.02, 0x33445a).l([x + 0.38, y - 1.18, x + 0.5, y - 0.5, x + 0.72, y - 0.08], 0.02, 0x33445a).r(x - 1.46, y - 0.05, 0.4, 0.05, 0x7dffb0, 0.8).r(x + 0.86, y - 0.05, 0.5, 0.05, 0x7dffb0, 0.8); },
  circle: (d, x, y) => { d.o(x, y - 1.5, 0.92, 0.04, 0xf1ede2, 0.8).o(x, y - 1.5, 0.76, 0.025, 0xf1ede2, 0.7); const P = (i: number) => [x + Math.sin(i * 2.513) * 0.76, y - 1.5 - Math.cos(i * 2.513) * 0.76]; d.l([0, 1, 2, 3, 4, 5].flatMap(P), 0.03, 0xf1ede2, 0.75); for (const [u, h] of [[-0.8, 0.26], [-0.55, 0.16], [0.5, 0.2], [0.78, 0.3]]) d.r(x + u - 0.045, y - h, 0.09, h, 0xe9dcc0).e(x + u, y - h - 0.07, 0.03, 0.06, 0xffb43a).e(x + u, y - 0.02, 0.09, 0.025, 0xe9dcc0); },
  cattree: (d, x, y) => { d.r(x - 0.55, y - 0.1, 1.1, 0.1, 0x9a7a56).r(x - 0.4, y - 1.2, 0.14, 1.1, 0xd9b98a).r(x + 0.2, y - 2.1, 0.14, 2, 0xd9b98a); for (let i = 0; i < 9; i++) d.r(x + 0.2, y - 2 + i * 0.21, 0.14, 0.03, 0xb08f60); for (const [a, b] of [[-0.52, 1.2], [0, 2.1]]) d.rr(x + a, y - b - 0.1, 0.62, 0.12, 0.04, 0x9a7a56); d.l([x + 0.26, y - 1.2, x + 0.34, y - 0.9], 0.02, 0xb83a30).l([x + 0.21, y - 1.0, x + 0.3, y - 0.66], 0.02, 0x7a5a3a).l([x - 0.38, y - 0.8, x - 0.3, y - 0.4], 0.02, 0x7a5a3a).l([x + 0.55, y - 2.02, x + 0.58, y - 1.72], 0.015, INK).c(x + 0.58, y - 1.66, 0.06, 0xd0323f); },
  dummy: (d, x, y) => { d.r(x - 0.4, y - 0.1, 0.8, 0.1, 0x5b3423).rr(x - 0.14, y - 1.75, 0.28, 1.68, 0.08, 0xb8854a).r(x - 0.14, y - 1.4, 0.28, 0.04, 0x8a5c30); for (const [v, f] of [[1.45, -1], [1.3, 1], [1.02, -1]]) d.l([x, y - v, x + f * 0.46, y - v - 0.1], 0.07, 0x9a6c3a); d.l([x, y - 0.55, x - 0.26, y - 0.42, x - 0.3, y - 0.12], 0.08, 0x9a6c3a); },
};

// ---------------------------------------------------------------- round the outside, and over the top
const brick = (d: Draw, x0: number, y0: number, x1: number, y1: number, c: number, line: number) => { d.r(x0, y0, x1 - x0, y1 - y0, c); for (let y = y0 + 0.24, k = 0; y < y1; y += 0.24, k++) { d.r(x0, y, x1 - x0, 0.02, line, 0.7); for (let x = x0 + (k % 2) * 0.3; x < x1; x += 0.6) d.r(x, y - 0.24, 0.02, 0.24, line, 0.5); } };
interface Flap { t: number; x: number; y: number }
export class Workshop {
  /** Behind everybody. */ back = new Container(); /** In front of whoever's still in the hopper. */ front = new Container();
  private live = new Graphics(); private flaps = new Map<number, Flap>(); private flags: { id: number; t: number }[] = []; private on: boolean;
  constructor(lv: Level) {
    this.on = !!lv.lab; if (!this.on) return; const b = new Pen(new Graphics()), f = new Pen(new Graphics()), W = 0x5a3b34, L = 0x3d2622;
    brick(b, YARD - 9, -4.4, YARD, 0, 0x4a3a40, 0x332830); b.r(YARD - 9, -4.52, 9.08, 0.14, 0x7a6a70); for (let x = YARD - 8.6; x < YARD; x += 0.5) b.l([x, -4.52, x + 0.14, -4.72, x + 0.28, -4.52], 0.02, 0x8a94a4); // the yard wall, and what's along the top of it
    brick(b, END, TOP - 3.6, END + 24, 0, W, L); for (let x = END + 4; x < END + 22; x += 9) { b.c(x + 2.6, -3.1, 2.6, 0x2b1d20).r(x, -3.1, 5.2, 3.1, 0x2b1d20).o(x + 2.6, -3.1, 2.7, 0.2, 0x7a5248); } // more of the same, bricked up
    brick(f, 0, TOP - 3.6, END, TOP, W, L); f.r(-0.35, TOP - 3.75, END + 25, 0.3, 0x8a6a5c).r(-0.35, TOP - 3.45, END + 25, 0.06, 0x2b1d20).r(-0.2, TOP - 0.02, END + 0.2, 0.09, 0x2b1d20); for (let x = 1.2; x < END; x += 2.6) f.r(x, TOP - 3.42, 0.5, 0.3, 0x6e4a40);
    for (const d of lv.guards) { const y = hopper(lv, d), x = d.x, yard = x < 0; if (yard) { for (const u of [-0.62, 0.54]) f.r(x + u, y, 0.08, -y, 0x3a424e); f.l([x - 0.58, -1.6, x + 0.58, -0.4], 0.04, 0x3a424e).l([x + 0.58, -1.6, x - 0.58, -0.4], 0.04, 0x3a424e).r(x - 0.7, y - 0.08, 1.4, 0.1, 0x3a424e); } if (yard || y > -5) f.r(x - 0.46, yard ? y - 2.1 : TOP + SLAB, 0.92, yard ? 2.1 : F1 - TOP - SLAB, 0x6a7684).r(x - 0.46, yard ? y - 2.1 : TOP + SLAB, 0.2, yard ? 2.1 : F1 - TOP - SLAB, 0x515c6a).r(x - 0.46, yard ? y - 1.2 : F1 - 1.6, 0.92, 0.07, 0x3a424e).r(x - 0.46, yard ? y - 2.1 : F1 - 2.7, 0.92, 0.07, 0x3a424e).r(x - 0.46, F1, yard ? 0 : 0.92, yard ? 0 : SLAB, 0x515c6a); f.p([x - 0.5, y - 0.04, x + 0.5, y - 0.04, x + 0.62, y + 0.3, x - 0.62, y + 0.3], 0x7f8b99).p([x - 0.5, y - 0.04, x - 0.28, y - 0.04, x - 0.36, y + 0.3, x - 0.62, y + 0.3], 0x5d6876).r(x - 0.64, y + 0.28, 1.28, 0.06, 0x3a424e); }
    this.back.addChild(b.g); this.front.addChild(this.live, f.g);
  }
  reset() { this.flaps.clear(); this.flags = []; }
  event(n: string, x: number, y: number, id: number) { if (!this.on) return; if (n === 'hatch') this.flaps.set(id, { t: 0, x, y }); if (n === 'flag') { this.flags = this.flags.filter((q) => q.id !== id); this.flags.push({ id, t: 0 }); } }
  /** The cable he's on, and the lid. */
  draw(w: World, dt: number) {
    if (!this.on || !w.lab) return; const d = new Pen(this.live.clear()); for (const [id, q] of this.flaps) { q.t += dt; const g = w.guards[id]; if (g?.rope) { d.l([q.x, q.y - 0.4, g.x + 0.02, g.y - 1.7], 0.035, 0x1c2028); q.t = Math.min(q.t, 0.5); } if (q.t > 1.1) this.flaps.delete(id); }
    for (const q of this.flags) q.t += dt; this.flags = this.flags.filter((q) => q.t < 3.2);
    for (const d2 of w.lab.base.guards) { const x = d2.x, y = hopper(w.lab.base, d2) + 0.33, a = Math.max(0, ...[...this.flaps.values()].filter((q) => Math.abs(q.x - x) < 0.1).map((q) => Math.min(1, q.t * 7) * Math.min(1, (1.1 - q.t) * 5))) * 1.35; for (const s of [-1, 1]) d.l([x + s * 0.56, y, x + s * (0.56 - Math.cos(a) * 0.54), y + Math.sin(a) * 0.54], 0.05, 0x9aa6b4); }
  }
  /** What comes out of the end of his gun. `u`: which way it's pointing. */
  flag(g: Graphics, id: number, X: number, Y: number, ux: number, uy: number) {
    const q = this.flags.find((o) => o.id === id); if (!q) return; const k = Math.min(1, q.t * 9) * Math.min(1, (3.2 - q.t) * 6), over = 1 + Math.exp(-q.t * 7) * Math.sin(q.t * 26) * 0.25, x = X + ux * 0.27 * S, y = Y + uy * 0.27 * S, L = 0.3 * k * over * S, sway = Math.sin(q.t * 5) * 0.03 * S, s = ux < 0 ? -1 : 1, x1 = x + ux * L, y1 = y + uy * L, w = 0.5 * k * S, h = 0.32 * k * S; g.moveTo(x, y).lineTo(x1, y1).stroke({ width: 0.025 * S, color: 0x8a5c30 });
    g.poly([x1, y1, x1 + s * w, y1 + sway, x1 + s * w, y1 + h + sway, x1, y1 + h]).fill(0xf1ede2).stroke({ width: 0.02 * S, color: 0xd0323f }); const b = (n: number) => x1 + s * w * 0.5 + (n * w) / 5.4, m = y1 + h / 2 + sway / 2, z = h * 0.24, t = Math.max(1.4, 0.032 * S * k); // BANG
    g.moveTo(b(-1.75), m - z).lineTo(b(-1.75), m + z).lineTo(b(-1.25), m + z * 0.5).lineTo(b(-1.75), m).lineTo(b(-1.3), m - z * 0.5).lineTo(b(-1.75), m - z).moveTo(b(-0.95), m + z).lineTo(b(-0.65), m - z).lineTo(b(-0.35), m + z).moveTo(b(-0.85), m + z * 0.25).lineTo(b(-0.45), m + z * 0.25).moveTo(b(0), m + z).lineTo(b(0), m - z).lineTo(b(0.55), m + z).lineTo(b(0.55), m - z).moveTo(b(1.6), m - z * 0.7).lineTo(b(1.25), m - z).lineTo(b(0.95), m - z * 0.3).lineTo(b(0.95), m + z * 0.4).lineTo(b(1.25), m + z).lineTo(b(1.6), m + z * 0.6).lineTo(b(1.6), m).lineTo(b(1.3), m).stroke({ width: t, color: 0xd0323f, join: 'round', cap: 'round' });
  }
}
/** Hanging on while he's let down. */
export const lowered = (t: number, id: number, pose: (o: Partial<Pose>) => Pose): Pose => { const q = Math.sin(t * 3 + id) * 0.05; return pose({ hip: [0, 0.8], neck: [0, 1.32], head: [0, 1.52], hl: [-0.02, 1.72], hr: [0.02, 1.72], fl: [-0.1 + q, 0.02], fr: [0.1 + q, 0.02] }); };
export const isTin = (w: World, e: Guard) => !!w.lab && !e.tail && !e.cop;
