import { Container, Graphics, Text } from 'pixi.js';
import type { FoeId } from '../sim/foes';
import { squad } from '../sim/hit';
import type { World } from '../sim/sim';
import { heading, HOVER } from '../sim/place';
import { clamp } from '../sim/geom';
import { S } from './scale';
import { Draw } from './furniture';
import { bloom, Motor } from './vehicles';

/** Whoever's behind the week has sent some men, and these are what they turn up in: their own colours, and whatever it says on the side. */
export interface Paint { body: number; band: number; fin: number; /** The two lamps underneath. */ lamps: [number, number]; /** Something on the door. */ mark?: (d: Draw, x: number, y: number, f: number) => void }
export const LAW: Paint = { body: 0xe9eef8, band: 0x2456c8, fin: 0xffd83a, lamps: [0x3b7bff, 0xff3b4e] };
/** A helicopter, going that way. `busy`: the door's open and there's somebody on the rope. */
export function chopper(F: Draw, x: number, y: number, f: number, t: number, busy: boolean, P: Paint) {
  const u = (v: number) => x + f * v;
  F.p([u(-1.6), y - 0.35, u(-5.4), y - 0.75, u(-5.4), y - 0.5, u(-1.4), y + 0.35], P.band).p([u(-5.1), y - 0.7, u(-5.8), y - 1.5, u(-5.35), y - 1.5, u(-4.8), y - 0.65], P.fin).e(x, y, 1.95, 0.85, P.body).p([u(-1.8), y + 0.05, u(1.9), y + 0.05, u(1.7), y + 0.4, u(-1.5), y + 0.4], P.band).p([u(0.75), y - 0.66, u(1.5), y - 0.45, u(1.88), y - 0.02, u(0.75), y - 0.02], 0x18233f).r(Math.min(u(-0.75), u(0.5)), y - 0.55, 1.25, 0.95, busy ? 0x0b0f1f : 0x9fb4dc);
  P.mark?.(F, x, y, f); F.r(Math.min(u(-1.5), u(1.7)), y + 1.12, 3.2, 0.08, 0x4a5c8a).l([u(-0.8), y + 0.75, u(-1), y + 1.12], 0.06, 0x4a5c8a).l([u(0.8), y + 0.75, u(1), y + 1.12], 0.06, 0x4a5c8a).r(x - 0.06, y - 1.2, 0.12, 0.45, 0x4a5c8a);
  const a = Math.abs(Math.sin(t * 17)) * 2.6 + 1.2; F.r(x - 3.9, y - 1.24, 7.8, 0.05, 0xc8d4ee, 0.35).r(x - a, y - 1.26, a * 2, 0.08, 0xc8d4ee, 0.8).c(u(-5.6), y - 1.05, 0.5, 0xc8d4ee, 0.3);
  const on = Math.sin(t * 7) > 0, [A, B] = P.lamps; F.c(u(0.2), y + 0.86, 0.1, on ? A : 0x26304e).c(u(-0.2), y + 0.86, 0.1, on ? 0x26304e : B).c(u(on ? 0.2 : -0.2), y + 0.86, 0.9, on ? A : B, 0.14);
}
const INK = 0x141a2e, GOLD = 0xd9ab4e, CREAM = 0xf6efd8, WHITE = 0xffffff;
interface Ride { k: 'hatch' | 'van' | 'pickup'; hue: number; dim: number; says?: string; /** Or painted on somewhere else: what, how high, how wide, what colour. */ sign?: [string, number, number, number]; /** Which of the usual odds and ends are in the back. */ n?: number; size?: number; /** No lights, no engine. */ dark?: boolean; /** Anything else about it, on top of the paint. */ trim?: (d: Draw, f: number) => void; /** And anything that moves. */ live?: (d: Draw, t: number) => void; air: Paint }
const tail = (d: Draw, x: number, y: number, f: number, v: number, w: number, c: number) => d.p([x + f * v, y - 0.34, x + f * (v - w), y - 0.44, x + f * (v - w), y - 0.24], c);
export const RIDES: Record<FoeId, Ride> = {
  lord: { k: 'van', hue: 0x2c2933, dim: 0x1d1b24, says: 'BAILIFFS', trim: (d) => { d.r(0.05, -1.08, 3.0, 0.05, GOLD).r(0.05, -2.24, 3.0, 0.04, GOLD); }, air: { body: 0x2c2933, band: 0x8a2f50, fin: GOLD, lamps: [GOLD, 0xff3b4e] } },
  twins: { k: 'hatch', hue: 0xc23a30, dim: 0x8f241f, trim: (d, f) => { for (const y of [-0.98, -0.86]) d.r(0.12, y, 4.05, 0.06, WHITE, 0.92); d.c(2.28, -0.82, 0.24, WHITE).l([[-0.08, -0.9], [-0.04, -0.96], [0.04, -0.95], [0.05, -0.87], [-0.08, -0.7], [0.08, -0.7]].flatMap(([x, y]) => [2.28 + x * f, y]), 0.045, INK); }, air: { body: 0xc23a30, band: 0xf6efd8, fin: 0xc23a30, lamps: [0xffffff, 0xffffff] } },
  surgeon: { k: 'van', hue: 0xeef3f6, dim: 0xc2d2d8, says: 'AMBULANCE', trim: (d) => { for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) d.r(0.06 + k * 0.38, -1.12 + i * 0.17, 0.38, 0.17, (i + k) % 2 ? 0x2fa88f : 0xe8f26a); d.rr(3.3, -2.5, 0.5, 0.16, 0.05, 0x2f6ad0); }, live: (d, t) => { if (Math.sin(t * 9) > 0) bloom(d, 3.55, -2.44, 1.3, 0x3b7bff, 1); }, air: { body: 0xeef3f6, band: 0x2fa88f, fin: 0xc23a30, lamps: [0x3fe0c0, 0xffffff], mark: (d, x, y, f) => { d.r(x - f * 1.25 - 0.06, y - 0.42, 0.12, 0.38, 0xc23a30).r(x - f * 1.25 - 0.19, y - 0.29, 0.38, 0.12, 0xc23a30); } } },
  major: { k: 'pickup', hue: 0x66713e, dim: 0x48522b, n: 0, trim: (d) => { d.l([4.5, -1.0, 4.46, -1.36, 4.3, -1.6], 0.045, CREAM).l([4.46, -1.32, 4.62, -1.56], 0.04, CREAM).l([4.42, -1.44, 4.24, -1.42], 0.035, CREAM).l([4.6, -1.0, 4.74, -1.3, 4.92, -1.46], 0.045, CREAM).l([4.74, -1.28, 4.7, -1.56], 0.04, CREAM); for (const [x, y] of [[0.4, -0.72], [1.5, -0.62], [2.85, -0.78], [4.3, -0.7]]) d.e(x, y, 0.3, 0.1, 0x3b4424, 0.7); }, air: { body: 0x66713e, band: 0x48522b, fin: 0xb08a4e, lamps: [0xffc24a, 0xff5a3a], mark: (d, x, y, f) => { d.e(x - f * 1.2, y - 0.25, 0.36, 0.14, 0x3b4424).e(x - f * 0.9, y + 0.22, 0.4, 0.1, 0x3b4424); } } },
  overtime: { k: 'hatch', hue: 0x7a4a22, dim: 0x553216, trim: (d) => { d.p([0.08, -0.8, 4.2, -0.8, 4.25, -0.72, 0.05, -0.72], 0xf0a83a).p([0.05, -0.7, 4.26, -0.7, 4.27, -0.63, 0.04, -0.63], CREAM); d.c(2.28, -0.84, 0.23, GOLD).c(2.28, -0.84, 0.19, CREAM).l([2.28, -0.84, 2.28, -0.97], 0.03, INK).l([2.28, -0.84, 2.37, -0.8], 0.03, INK); }, air: { body: 0x7a4a22, band: 0xf0a83a, fin: CREAM, lamps: [0xffc24a, 0xffc24a], mark: (d, x, y, f) => { d.c(x - f * 1.25, y - 0.28, 0.22, CREAM).l([x - f * 1.25, y - 0.28, x - f * 1.25, y - 0.42], 0.03, INK).l([x - f * 1.25, y - 0.28, x - f * 1.25 + 0.1, y - 0.23], 0.03, INK); } } },
  switch: { k: 'van', hue: 0xf0801f, dim: 0xb95c10, says: 'REMOVALS', trim: (d) => { d.r(0.05, -1.08, 3.0, 0.07, WHITE, 0.9); }, air: { body: 0xf0801f, band: 0xf6efd8, fin: 0x2b3147, lamps: [0xffffff, 0xff9a2e] } },
  everyman: { k: 'hatch', hue: 0x9aa3b4, dim: 0x737d90, air: { body: 0x9aa3b4, band: 0x737d90, fin: 0x9aa3b4, lamps: [0xffffff, 0xff5a5a] } },
  hush: { k: 'van', hue: 0x43326a, dim: 0x2b1f46, dark: true, trim: (d) => { d.r(0.05, -2.2, 3.0, 1.14, 0x43326a); }, air: { body: 0x43326a, band: 0x2b1f46, fin: 0x2b1f46, lamps: [0x2b1f46, 0x2b1f46] } },
  clown: { k: 'hatch', hue: 0xffc21a, dim: 0xe0561f, size: 0.74, trim: (d) => { for (const [x, y, c] of [[0.4, -0.86, 0x2a9ae0], [1.3, -0.94, 0xff4a3a], [1.95, -0.7, 0x2fae5a], [2.6, -0.92, 0xff8ac0], [3.7, -0.84, 0x2a9ae0]] as const) d.c(x, y, 0.13, c); d.c(4.36, -0.66, 0.17, 0xff3b2e).c(4.32, -0.72, 0.05, WHITE, 0.8).l([1.7, -1.5, 1.72, -1.72], 0.03, INK).p([1.72, -1.96, 2.08, -1.84, 1.72, -1.7], 0xff4a3a); }, air: { body: 0xffc21a, band: 0xe0561f, fin: 0x2a9ae0, lamps: [0xff4a3a, 0x2fae5a], mark: (d, x, y, f) => { for (const [v, h, c] of [[-1.3, -0.3, 0x2a9ae0], [-0.95, 0.25, 0x2fae5a], [1.0, 0.3, 0xff8ac0]] as const) d.c(x + f * v, y + h, 0.13, c); d.c(x + f * 1.98, y, 0.18, 0xff3b2e); } } },
  whaler: { k: 'van', hue: 0xd6e4ea, dim: 0x5f93a8, sign: ['FRESH FISH', -1.62, 2.1, 0x2c5f78], trim: (d) => { d.e(1.55, -2.62, 1.0, 0.27, 0x6fa8bd).e(1.6, -2.55, 0.85, 0.16, 0xdfeef2).p([0.66, -2.62, 0.3, -2.9, 0.42, -2.62, 0.3, -2.36], 0x5f93a8).c(2.2, -2.68, 0.06, WHITE).c(2.21, -2.68, 0.03, INK).p([1.5, -2.86, 1.3, -3.0, 1.75, -2.88], 0x5f93a8).r(1.1, -2.42, 0.06, 0.1, INK).r(2.0, -2.42, 0.06, 0.1, INK); }, air: { body: 0xd9b01f, band: 0x3a4438, fin: 0x5f93a8, lamps: [0xffffff, 0x3fe0ff], mark: (d, x, y, f) => { d.e(x - f * 1.2, y - 0.25, 0.28, 0.1, 0x5f93a8); tail(d, x, y + 0.09, f, -1.42, 0.2, 0x5f93a8); } } },
  inspector: { k: 'van', hue: 0x26406e, dim: 0x18294a, sign: ['RAIL REPLACEMENT', -1.27, 2.6, CREAM], trim: (d) => { d.r(0.05, -2.2, 3.05, 1.14, 0x26406e); for (let i = 0; i < 4; i++) d.rr(0.2 + i * 0.7, -2.12, 0.58, 0.5, 0.05, 0xffe2a8, 0.92).c(0.49 + i * 0.7, -1.78, 0.1, INK, i % 2 ? 0.75 : 0).r(0.36 + i * 0.7, -1.7, 0.26, 0.08, INK, i % 2 ? 0.75 : 0); d.r(0.05, -0.94, 5.2, 0.06, 0xd8383f); }, air: { body: 0x26406e, band: 0xd8383f, fin: GOLD, lamps: [0xffffff, 0xff3b4e] } },
  foreman: { k: 'pickup', hue: 0xf0c81f, dim: 0xb8921a, n: 1, trim: (d) => { for (let i = 0; i < 7; i++) d.p([0.06 + i * 0.34, -0.68, 0.22 + i * 0.34, -0.68, 0.36 + i * 0.34, -0.84, 0.2 + i * 0.34, -0.84], INK); d.l([0.1, -1.5, 3.2, -1.86], 0.06, 0xc9ccd6).l([0.1, -1.66, 3.2, -2.02], 0.06, 0xc9ccd6); for (let i = 0; i < 9; i++) d.l([0.3 + i * 0.34, -1.52 - i * 0.04, 0.3 + i * 0.34, -1.68 - i * 0.04], 0.04, 0xc9ccd6); d.rr(2.7, -1.86, 0.36, 0.17, 0.05, 0xff8a1e); }, live: (d, t) => { if (Math.sin(t * 8) > -0.2) bloom(d, 2.88, -1.8, 1.4, 0xff9a2e, 1); }, air: { body: 0xf0c81f, band: 0x2b2f3a, fin: 0xff8a1e, lamps: [0xff9a2e, 0xff9a2e], mark: (d, x, y, f) => { for (let i = 0; i < 4; i++) d.p([x - f * (1.7 - i * 0.28), y + 0.4, x - f * (1.58 - i * 0.28), y + 0.4, x - f * (1.44 - i * 0.28), y + 0.06, x - f * (1.56 - i * 0.28), y + 0.06], 0xf0c81f); } } },
};
const LONG = { hatch: 4.3, van: 5.3, pickup: 5 };
/** The car in the street, or what's over the roof. */
export class Posse {
  sky = new Graphics(); /** How loud the rotors are from where you are. */ chop = 0; private root: Container | null = null; private car: Motor | null = null; private over = new Graphics(); private at = NaN; private wheel = 0; private heli: { x: number; y: number; v: number } | null = null; private hang = 0; private dip = 0; private seen = 0;
  constructor(private rides: Container) {}
  reset() { this.root?.destroy({ children: true }); this.root = this.car = null; this.at = NaN; this.heli = null; this.hang = this.dip = this.seen = 0; this.sky.clear(); this.chop = 0; }
  private build(by: FoeId, f: number) {
    const q = RIDES[by], m = new Motor(q.k, q.hue, q.dim, q.n ?? 2).car(q.n ?? 2, q.says ?? '').crew(!!q.dark), trim = new Graphics(), root = new Container(); q.trim?.(new Draw(trim), f); m.root.addChild(trim, this.over = new Graphics()); this.over.blendMode = 'add';
    if (q.sign) { const [says, y, wide, fill] = q.sign, t = new Text({ text: says, style: { fontFamily: 'Anton', fontSize: 30, fill, letterSpacing: 2 }, resolution: 2 }); t.anchor.set(0.5); t.scale.set((wide * S) / t.width); t.position.set(1.6 * S, y * S); m.root.addChild(t); } m.face(f);
    m.root.pivot.x = (LONG[q.k] / 2) * S; m.root.scale.set(q.size ?? 1); root.addChild(m.root); this.rides.addChild(root); this.root = root; this.car = m;
  }
  /** `t`: the time; `dt`: how much of the game's just gone by. */
  draw(w: World, dt: number, t: number) {
    const q = w.hit; this.sky.clear(); this.chop = 0; if (!q || q.st === 'ready' || (q.st === 'called' && q.t > 6)) { if (this.root) this.root.visible = false; if (!q || q.st === 'ready') { this.at = NaN; this.heli = null; } return; } if (q.air) this.fly(w, new Draw(this.sky), dt, t); else this.drive(w, dt, t);
  }
  private drive(w: World, dt: number, t: number) {
    const q = w.hit!, here = q.st === 'here', k = here ? 0 : q.t / 2.6; if (!this.car) this.build(q.by, q.f); const R = RIDES[q.by], root = this.root!, m = this.car!; root.visible = k < 1; if (k >= 1) return;
    const f = q.f, x = q.x - f * k * k * 24, gone = Number.isNaN(this.at) ? 0 : (x - this.at) * f; this.at = x; this.wheel += gone / (0.36 * (R.size ?? 1)); root.position.set(x * S, 0); root.scale.set(f, 1);
    if (here && this.seen !== q.out) { this.seen = q.out; this.dip = 1; } this.dip = Math.max(0, this.dip - dt * 3.2); const cl = q.by === 'clown'; m.root.rotation = here ? Math.sin(this.dip * Math.PI * (cl ? 3 : 1)) * (cl ? 0.035 : 0.012) * this.dip : k < 0.25 ? 0.035 * Math.sin((k / 0.25) * Math.PI) : -0.012;
    m.live(t, dt, this.wheel, false, false, !R.dark && k > 0 && k < 0.35); if (here && q.out >= q.n) m.empty(); this.over.clear(); R.live?.(new Draw(this.over), t);
  }
  private fly(w: World, F: Draw, dt: number, t: number) {
    const q = w.hit!, h = w.hero, up = q.lost < 0 && w.guards.some((g) => g.rope && !g.cop) && !!w.place, px = up ? q.ax : q.x, py = up ? q.ay : q.y, P = RIDES[q.by].air, B = w.lv.building, f = w.lv.out?.rail || w.lv.out?.road || w.lv.out?.mech || w.lv.out?.blimp ? heading(w.lv) : Math.sign((B.x0 + B.x1) / 2 - px) || 1;
    const rope = squad(w).some((g) => g.rope), busy = rope || (q.st === 'here' && q.out < q.n); this.hang = busy ? 1.2 : this.hang - dt; const away = q.st === 'here' && !busy && this.hang <= 0; if (away && this.heli && Math.abs(this.heli.x - px) > 55) { this.heli = null; this.hang = -1; return; } if (away && !this.heli) return;
    const k = q.st === 'here' ? 0 : clamp((q.t - 0.4) / 5.6, 0, 1), X = w.place?.left ? h.x + f * 60 : away ? px - f * 75 : px - f * k * k * 60, Y = py + HOVER - k * 4 - (away ? 5 : 0), o = (this.heli ??= { x: X, y: Y, v: 0 }), e = 1 - Math.exp(-dt * 2.6), was = o.x; o.x += away || w.place?.left ? clamp((X - o.x) * e, -17 * dt, 17 * dt) : q.st === 'called' ? X - o.x : (X - o.x) * e; o.y += (Y - o.y) * e; o.v += ((dt > 0 ? (o.x - was) / dt : 0) * 0.02 - o.v) * e;
    const y = o.y + Math.sin(t * 1.7 + 1) * 0.15, x = o.x; if (!RIDES[q.by].dark) this.chop = Math.max(0, 1 - Math.hypot(x - h.x, y - h.y) / 45); else this.chop = Math.max(0, 0.35 - Math.hypot(x - h.x, y - h.y) / 60);
    if (!RIDES[q.by].dark && !away) { const sw = Math.sin(t * 0.7) * 2.2, gx = x + f * 1.5 + sw, gy = py; F.p([x + f * 1.9, y + 0.75, gx - 1.5, gy, gx + 1.5, gy], 0xeaf4ff, 0.1); F.c(x + f * 1.9, y + 0.75, 0.14, WHITE); }
    if (busy) F.l([px, y + 0.8, px, py - 0.2], 0.045, 0xd8c79a); chopper(F, x, y, f, t, busy, P);
  }
}
