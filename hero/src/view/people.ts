import type { Graphics } from 'pixi.js';
import type { FoeId } from '../sim/foes';
import type { Kind, Play } from '../sim/level';
import { flatOut, onChest, onHead, type Drawn, type Pose, type Skin, behind, nape, showsBehind } from './figure';
import { S } from './scale';
/** Everybody you'll meet: what they've got on, and what their face is doing about it. */
export type Mood = 'calm' | 'wary' | 'cross' | 'worry' | 'glad' | 'shock' | 'dazed' | 'out' | 'dead';
type At = (u: number, v: number) => [number, number];
type Tint = (c: number) => number;
const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s; return f(16) | f(8) | f(0); };
const dark = (c: number, k = 0.35) => mix(c, 0x0a0814, k), same: Tint = (c) => c;

/** Things pinned to somebody's head or chest, in its own space: forwards, then up, in metres. */
export class Pin {
  constructor(private g: Graphics, private at: At, private tint: Tint = same, private a = 1, private s = S, private rear = false) {}
  p(c: number, ...q: number[]) { if (this.rear && !showsBehind(Math.min(...q.filter((_, i) => i % 2 === 0)), Math.max(...q.filter((_, i) => i % 2 === 1)))) return this; const l: number[] = []; for (let i = 0; i < q.length; i += 2) l.push(...this.at(q[i], q[i + 1])); this.g.poly(l).fill({ color: this.tint(c), alpha: this.a }); return this; }
  l(w: number, c: number, ...q: number[]) { if (this.rear && !showsBehind(Math.min(...q.filter((_, i) => i % 2 === 0)), Math.max(...q.filter((_, i) => i % 2 === 1)))) return this; this.g.moveTo(...this.at(q[0], q[1])); for (let i = 2; i < q.length; i += 2) this.g.lineTo(...this.at(q[i], q[i + 1])); this.g.stroke({ width: w * this.s, color: this.tint(c), alpha: this.a, cap: 'round', join: 'round' }); return this; }
  /** The same thing in his colours. */
  dyed(c: number, k: number) { const f = this.tint; return new Pin(this.g, this.at, (q) => f(mix(q, c, k)), this.a, this.s, this.rear); }
  c(u: number, v: number, r: number, c: number, a = 1) { if (this.rear && u > -0.03) return this; this.g.circle(...this.at(u, v), r * this.s).fill({ color: this.tint(c), alpha: a * this.a }); return this; }
  o(u: number, v: number, r: number, w: number, c: number) { if (this.rear && u > -0.03) return this; this.g.circle(...this.at(u, v), r * this.s).stroke({ width: w * this.s, color: this.tint(c), alpha: this.a }); return this; }
}
type On = (q: Pin, id: number, t: number, m: Mood) => void;
export interface Outfit {
  skin: Skin; hair: number; /** A skirt to his jacket, and how long. */ coat?: number;
  hat?: On; /** It'll come off if he's hit hard enough. */ loose?: boolean; /** What's under it. */ under?: On;
  /** Beards, glasses, whatever's in their ear. */ face?: On; /** Shirts, ties, straps and badges. */ chest?: On; /** Nothing to see but the eyes. */ masked?: boolean;
}
const INK = 0x14111b, WHITE = 0xf1ede2, GOLD = 0xffd34d, RED = 0xd0323f, MOUTH = 0x4a1a1c;
const TONES = [0xd9a07c, 0xe8b894, 0xa86c48, 0xc98f6d, 0x7d4e34, 0xf0c8a6];
const HAIRS = [0x2a1a12, 0x14121a, 0x5a3a20, 0x6a6764, 0x8a4a22];
const wear = (o: { top: number; sleeve?: number; leg?: number; boot?: number; hand?: number; bare?: boolean; bulk?: number; tone: number }): Skin => { const s = o.sleeve ?? dark(o.top, 0.18), l = o.leg ?? dark(o.top, 0.3); return { near: s, far: dark(s, 0.32), body: o.top, head: o.tone, bulk: o.bulk ?? 1, hero: false, leg: l, legFar: dark(l, 0.32), boot: o.boot ?? dark(l, 0.55), hand: o.hand ?? o.tone, bare: o.bare }; };

/** What's on top when nothing else is. */
const SHORT = [-0.135, -0.05, -0.14, 0.06, -0.08, 0.125, 0.02, 0.14, 0.1, 0.1, 0.115, 0.055, 0.02, 0.06, -0.06, 0.02, -0.085, -0.06];
const hair = {
  short: (h: Pin, c: number) => h.p(c, ...SHORT),
  slick: (h: Pin, c: number) => h.p(c, -0.17, -0.07, -0.15, 0.07, -0.07, 0.145, 0.05, 0.145, 0.125, 0.075, 0.05, 0.075, -0.04, 0.045, -0.07, -0.05).l(0.012, mix(c, 0xffffff, 0.35), -0.1, 0.09, -0.01, 0.125, 0.07, 0.115),
  bob: (h: Pin, c: number) => h.p(c, -0.16, -0.14, -0.175, 0.05, -0.1, 0.15, 0.03, 0.165, 0.13, 0.08, 0.07, 0.075, 0.0, 0.05, -0.015, -0.05, -0.03, -0.15),
  long: (h: Pin, c: number) => h.p(c, -0.2, -0.34, -0.185, 0.05, -0.1, 0.15, 0.03, 0.165, 0.13, 0.08, 0.07, 0.075, 0.0, 0.05, -0.02, -0.06, -0.05, -0.3),
  bun: (h: Pin, c: number) => h.c(-0.15, 0.09, 0.07, dark(c, 0.15)).p(c, -0.14, -0.04, -0.15, 0.06, -0.08, 0.14, 0.03, 0.155, 0.125, 0.08, 0.06, 0.075, -0.02, 0.05, -0.07, -0.03),
  tail: (h: Pin, c: number, sway = 0) => h.p(c, -0.12, 0.09, -0.22, 0.06, -0.29 + sway, -0.1, -0.25 + sway, -0.2, -0.19 + sway * 0.6, -0.08, -0.12, 0.0).p(c, ...SHORT),
  tufts: (h: Pin, c: number) => h.p(c, -0.13, -0.08, -0.165, 0.0, -0.13, 0.065, -0.07, 0.05, -0.05, -0.04),
  curls: (h: Pin, c: number) => { for (const [u, v, r] of [[-0.13, -0.05, 0.06], [-0.15, 0.04, 0.07], [-0.1, 0.12, 0.075], [0.0, 0.15, 0.07], [0.09, 0.11, 0.055]]) h.c(u, v, r, c); return h; },
};
type Hair = keyof typeof hair;
const moustache = (h: Pin, c: number, big = 0) => h.p(c, 0.055, -0.052, 0.135, -0.046, 0.15 + big, -0.078 - big * 0.4, 0.1, -0.072, 0.05 - big * 0.4, -0.09 - big * 0.4);
const beard = (h: Pin, c: number, long = 0) => h.p(c, -0.055, 0.0, -0.015, -0.01, 0.045, -0.05, 0.132, -0.045, 0.135, -0.09, 0.105, -0.155 - long, 0.02, -0.15 - long * 0.7, -0.05, -0.09);
const stubble = (h: Pin, tone: number) => h.p(mix(tone, 0x2b2430, 0.32), -0.03, -0.055, 0.05, -0.055, 0.125, -0.055, 0.115, -0.115, 0.07, -0.137, 0.0, -0.105);
const shades = (h: Pin) => h.p(INK, 0.025, 0.04, 0.135, 0.036, 0.128, -0.02, 0.06, -0.026).l(0.014, INK, -0.06, 0.02, 0.04, 0.025).l(0.01, 0x8fa8d8, 0.055, 0.022, 0.085, 0.024);
const specs = (h: Pin, c = INK) => h.o(0.08, 0.012, 0.043, 0.014, c).l(0.013, c, -0.06, 0.02, 0.038, 0.018);
/** A shirt front, and a tie if he's got one. */
const shirt = (c: Pin, tie?: number, w = WHITE) => { c.p(w, 0.03, 1.02, 0.15, 1.0, 0.185, 0.62, 0.11, 0.66); if (tie !== undefined) c.p(tie, 0.1, 0.96, 0.15, 0.96, 0.182, 0.66, 0.15, 0.56, 0.12, 0.66); return c; };
const lapel = (c: Pin, col: number) => c.p(col, -0.02, 1.02, 0.045, 1.02, 0.13, 0.6, 0.075, 0.74);
const belt = (c: Pin, col = 0x15121c, buckle = GOLD) => c.p(col, -0.13, 0.0, 0.13, 0.0, 0.135, 0.09, -0.13, 0.09).p(buckle, 0.075, 0.005, 0.13, 0.005, 0.13, 0.085, 0.075, 0.085);

/** The front of a head: chin, nose, ear, and how they're feeling. */
function face(h: Pin, tone: number, m: Mood, brow: number, shut: boolean, masked: boolean, say = 0) {
  const low = mix(tone, 0x3a1614, 0.42); if (!masked) h.p(tone, -0.02, -0.09, 0.05, -0.138, 0.105, -0.13, 0.128, -0.07, 0.115, 0.0, 0.03, -0.02).p(tone, 0.1, 0.035, 0.17, -0.028, 0.112, -0.05); h.c(-0.034, -0.012, 0.028, low, 0.5);
  if (shut && (m === 'calm' || m === 'wary' || m === 'worry' || m === 'glad')) h.l(0.016, INK, 0.052, 0.01, 0.092, 0.008);
  else switch (m) {
    case 'dead': h.l(0.017, INK, 0.045, 0.038, 0.095, -0.012).l(0.017, INK, 0.045, -0.012, 0.095, 0.038); break;
    case 'out': h.l(0.017, INK, 0.042, 0.014, 0.07, 0.0, 0.1, 0.012); break;
    case 'dazed': h.l(0.017, INK, 0.05, 0.036, 0.096, 0.013, 0.05, -0.01); break;
    case 'shock': h.c(0.07, 0.018, 0.041, 0xffffff).c(0.084, 0.016, 0.018, INK); break;
    case 'worry': h.c(0.072, 0.012, 0.029, 0xffffff).c(0.08, 0.006, 0.016, INK); break;
    default: h.c(0.074, 0.012, 0.02, INK);
  }
  const [a, b, c, d] = { calm: [0.036, 0.056, 0.106, 0.052], wary: [0.03, 0.072, 0.104, 0.068], cross: [0.02, 0.07, 0.12, 0.034], worry: [0.024, 0.044, 0.1, 0.078], glad: [0.034, 0.066, 0.1, 0.066], shock: [0.03, 0.088, 0.104, 0.088], dazed: [0.03, 0.062, 0.1, 0.05], out: [0.034, 0.05, 0.1, 0.05], dead: [0.034, 0.066, 0.1, 0.066] }[m]; h.l(m === 'cross' ? 0.028 : 0.021, brow, a, b, c, d); if (masked) return;
  if (say > 0.12 && m !== 'shock') { const o = say * (m === 'cross' ? 0.05 : 0.038); h.p(MOUTH, 0.06, -0.07, 0.118, -0.066, 0.112, -0.074 - o, 0.072, -0.078 - o); return; }
  if (m === 'cross') h.p(MOUTH, 0.05, -0.055, 0.128, -0.052, 0.116, -0.098, 0.066, -0.095).p(0xffffff, 0.054, -0.056, 0.126, -0.053, 0.123, -0.068, 0.058, -0.069); else if (m === 'shock') h.c(0.094, -0.084, 0.03, MOUTH); else if (m === 'out' || m === 'dazed') h.c(0.096, -0.078, 0.018, MOUTH); else if (m === 'glad') h.p(MOUTH, 0.05, -0.058, 0.12, -0.056, 0.1, -0.1, 0.066, -0.096); else if (m === 'worry') h.l(0.015, low, 0.066, -0.09, 0.09, -0.076, 0.114, -0.088); else h.l(0.014, low, 0.066, -0.078, 0.114, -0.074);
}

// ---- The other side ----
const TIES = [0xa8303a, 0xc99a2e, 0x2f8f86, 0x7a4fb0];
/** Each kind reads from the outline alone. What's in it goes by who he is. */
const KINDS: Record<Kind, (id: number, tone: number, h: number) => Outfit> = {
  gun: (id, tone, h) => ({
    skin: wear({ top: 0x3a2d4a, sleeve: 0x2f253d, leg: 0x231c2f, tone, bulk: 1.12 }), hair: h, coat: 0.26, loose: true,
    hat: (q) => q.p(0x17121f, 0.0, 0.035, 0.265, -0.005, 0.245, 0.045, 0.06, 0.09).p(0x2a2137, -0.155, 0.02, -0.168, 0.1, -0.1, 0.17, 0.03, 0.18, 0.135, 0.12, 0.15, 0.05).p(0x44375a, -0.135, 0.11, -0.09, 0.157, 0.03, 0.166, 0.1, 0.13, 0.0, 0.127).c(-0.01, 0.176, 0.018, 0x17121f),
    chest: (c) => { shirt(c, TIES[id % 4]); lapel(c, 0x251c31); c.p(0xd9d3c4, -0.09, 0.8, -0.05, 0.8, -0.05, 0.75, -0.09, 0.75); },
    face: (q) => { if (id % 3 === 0) moustache(q, h); else if (id % 3 === 1) stubble(q, tone); else q.p(h, -0.09, 0.03, -0.035, 0.03, -0.04, -0.065, -0.075, -0.05); },
  }),
  thug: (id, tone, h) => ({
    skin: wear({ top: 0x7b8097, sleeve: 0x7b8097, leg: 0x3a4060, boot: 0x17151f, tone, bulk: 1.42, bare: true }), hair: h,
    chest: (c) => { c.p(tone, 0.02, 1.02, 0.15, 1.0, 0.16, 0.84, 0.05, 0.86).p(0x666b82, -0.17, 0.98, -0.1, 0.98, -0.12, 0.05, -0.19, 0.05); belt(c, 0x2a1c16, 0xc9d3e6); if (id % 2) c.l(0.045, 0x8f2632, -0.02, 1.0, 0.1, 0.1); else c.c(0.13, 0.86, 0.022, GOLD).l(0.014, GOLD, 0.05, 0.98, 0.13, 0.88); },
    under: (q) => { q.p(mix(tone, 0x2b2430, 0.22), -0.128, -0.02, -0.128, 0.05, -0.075, 0.115, 0.02, 0.127, 0.09, 0.09, 0.0, 0.07, -0.08, 0.02); if (id % 3 === 2) q.p(h, -0.1, 0.08, -0.13, 0.17, -0.04, 0.235, 0.06, 0.225, 0.09, 0.12, 0.0, 0.12); },
    face: (q) => { if (id % 2) beard(q, h); else stubble(q, tone); if (id % 3 === 0) q.l(0.034, 0xf4f1e8, 0.108, 0.01, 0.142, -0.012); q.c(-0.032, -0.045, 0.014, GOLD); },
  }),
  shot: (id, tone, h) => ({
    skin: wear({ top: 0x2b4340, sleeve: 0x233835, leg: 0x1a2322, boot: 0x3a2619, tone, bulk: 1.32 }), hair: h, coat: 0.58, loose: true,
    hat: (q) => q.p(0x1c2b2a, -0.135, 0.05, -0.12, 0.215, -0.04, 0.24, 0.01, 0.215, 0.06, 0.24, 0.13, 0.215, 0.15, 0.05).p(0x6d2a2a, -0.135, 0.065, 0.15, 0.065, 0.146, 0.105, -0.131, 0.105).p(0x121c1c, -0.32, 0.03, -0.14, 0.085, 0.15, 0.085, 0.33, 0.035, 0.31, 0.01, -0.29, 0.005).p(0x334d49, -0.1, 0.19, -0.04, 0.22, 0.01, 0.198, 0.0, 0.18),
    chest: (c) => { c.p(0x8a6f4a, 0.05, 1.0, 0.15, 0.98, 0.18, 0.4, 0.12, 0.4); lapel(c, 0x1b2c2a); c.l(0.075, 0x4a3020, -0.13, 0.94, 0.14, 0.22); for (let i = 0; i < 5; i++) c.l(0.03, 0xc23b34, -0.1 + i * 0.054, 0.92 - i * 0.145, -0.075 + i * 0.054, 0.8 - i * 0.145); },
    face: (q) => { if (id % 3 === 2) moustache(q, h, 0.03); else beard(q, h, id % 3 ? 0 : 0.06); },
  }),
  look: (id, tone, h) => ({
    skin: wear({ top: 0x33477a, sleeve: 0x2a3b66, leg: 0x1d2740, tone, bulk: 0.94 }), hair: h, loose: true,
    hat: (q) => q.p(0x4a63a6, -0.15, 0.03, -0.155, 0.12, -0.06, 0.205, 0.06, 0.185, 0.14, 0.1, 0.145, 0.045).p(0x5f7cc4, -0.12, 0.13, -0.05, 0.188, 0.05, 0.17, 0.0, 0.14).p(0x2a3b66, -0.16, 0.02, 0.15, 0.035, 0.15, 0.075, -0.16, 0.06),
    under: (q) => hair.short(q, h),
    chest: (c) => { c.p(0x27365f, -0.17, 0.55, 0.0, 0.55, 0.0, 0.1, -0.17, 0.1).p(WHITE, 0.06, 1.01, 0.14, 1.0, 0.15, 0.86, 0.1, 0.88).l(0.024, 0x0f1424, -0.02, 1.0, 0.12, 0.5).c(0.03, 0.72, 0.026, GOLD); belt(c); },
    face: (q, _i, t, m) => { q.l(0.024, 0x14161f, -0.05, 0.02, -0.07, 0.13).c(-0.04, -0.01, 0.045, 0x14161f).l(0.015, 0x14161f, -0.03, -0.045, 0.05, -0.115, 0.115, -0.098).c(0.118, -0.096, 0.018, 0x14161f).c(-0.04, -0.01, 0.016, m === 'cross' && Math.sin(t * 14) > 0 ? 0xff3b4e : 0x6f86b8); void id; },
  }),
  taker: (id, tone) => ({
    skin: wear({ top: 0xe0d2b0, sleeve: 0xd0c19d, leg: 0x4a4038, boot: 0x3a2119, tone, bulk: 1.1, hand: 0x3a2a24 }), hair: 0x3a2119, coat: 0.5,
    under: (q) => hair.slick(q, 0x3a2119).l(0.05, 0x3a2119, -0.13, 0.0, -0.19, -0.11),
    chest: (c) => { c.p(0x8f2632, 0.04, 1.01, 0.15, 0.99, 0.18, 0.6, 0.11, 0.66).p(0xc4b48e, -0.02, 1.03, 0.05, 1.02, 0.14, 0.55, 0.08, 0.72); belt(c, 0xa8966c, 0x6b5a38); for (const v of [0.45, 0.25]) c.c(0.07, v, 0.016, 0x6b5a38); void id; },
    face: (q) => { q.p(0x3a2119, 0.07, -0.108, 0.115, -0.105, 0.1, -0.165, 0.08, -0.15); q.l(0.014, mix(tone, 0x7a1f1f, 0.55), 0.02, -0.03, 0.055, 0.045); },
  }),
  snipe: (id, tone) => ({
    skin: wear({ top: 0x44553d, sleeve: 0x3a4a34, leg: 0x2c3827, boot: 0x1a1f17, tone, bulk: 1, hand: 0x22281e }), hair: 0x2a1a12, coat: 0.72, masked: true,
    under: (q) => q.p(0x2f3d2a, -0.21, -0.16, -0.2, 0.1, -0.06, 0.225, 0.09, 0.175, 0.15, 0.07, 0.03, 0.055, -0.045, 0.02, -0.06, -0.16).p(0x46583c, -0.17, 0.09, -0.06, 0.195, 0.06, 0.165, -0.02, 0.13, -0.1, 0.06),
    chest: (c) => { for (const [u, v, r] of [[-0.09, 0.75, 0.055], [0.05, 0.5, 0.06], [-0.05, 0.25, 0.05]]) c.c(u, v, r, id % 2 ? 0x5e6f45 : 0x2c3827); c.l(0.03, 0x1a1f17, -0.1, 0.98, 0.13, 0.4); },
    face: (q, _i, t) => q.p(0x55663f, -0.06, -0.02, 0.05, -0.02, 0.165, -0.022, 0.15, -0.075, 0.1, -0.14, -0.03, -0.12).l(0.02, 0x1a1f17, -0.08, 0.05, 0.06, 0.035).c(0.09, 0.016, 0.042, 0x1a1f17).c(0.1, 0.016, 0.027, 0x8dff9a, 0.75 + Math.sin(t * 5) * 0.25),
  }),
};
/** Police: dark blue, checked cap, bright vest. Nobody else in the building wears yellow. */
const cop = (id: number, tone: number, h: number, vest: boolean): Outfit => ({
  skin: wear({ top: 0x24468f, sleeve: 0x1f3a78, leg: 0x15233f, boot: 0x0c1020, tone, bulk: 1.2 }), hair: h, loose: true,
  hat: (q) => { q.p(0x0b1224, 0.03, 0.035, 0.27, -0.005, 0.24, 0.04, 0.08, 0.075).p(0x16264d, -0.17, 0.06, -0.21, 0.14, -0.05, 0.215, 0.11, 0.2, 0.2, 0.13, 0.15, 0.06); for (let i = 0; i < 4; i++) q.p(i % 2 ? 0x101c3c : 0xffffff, -0.17 + i * 0.08, 0.03, -0.09 + i * 0.08, 0.03, -0.09 + i * 0.08, 0.078, -0.17 + i * 0.08, 0.078); q.c(0.1, 0.135, 0.028, 0xdfe6f4); },
  under: (q, _i, t) => (id % 4 === 1 ? hair.tail(q, h, Math.sin(t * 3 + id) * 0.02) : id % 4 === 3 ? hair.bun(q, h) : hair.short(q, h)),
  chest: (c) => { const v = vest ? 0xd8f23a : 0x8a9a3a; c.p(v, -0.17, 0.1, 0.165, 0.1, 0.18, 0.95, 0.05, 0.98, -0.02, 0.86, -0.1, 0.99, -0.17, 0.95).p(0xeef2f8, -0.17, 0.4, 0.17, 0.4, 0.172, 0.55, -0.17, 0.55).p(dark(v, 0.25), 0.15, 0.1, 0.167, 0.1, 0.18, 0.95, 0.163, 0.95).p(0x14161f, -0.09, 0.86, -0.03, 0.86, -0.03, 0.68, -0.09, 0.68).l(0.014, 0x14161f, -0.06, 0.86, -0.05, 1.02); belt(c, 0x0c1020, 0xc9d3e6); c.p(0x0c1020, -0.17, -0.06, -0.09, -0.06, -0.09, 0.06, -0.17, 0.06); },
  face: (q) => { if (id % 4 === 0) moustache(q, h); else if (id % 4 === 2) stubble(q, tone); },
});

// ---- The ones you came for ----
const cigar = (q: Pin, t: number, m: Mood) => { if (m === 'dead' || m === 'out' || m === 'shock') return; q.l(0.034, 0x6b4426, 0.115, -0.078, 0.2, -0.09).c(0.208, -0.091, 0.02, 0xff7a3a).c(0.24 + (t % 1) * 0.05, -0.03 + (t % 1) * 0.22, 0.02 + (t % 1) * 0.03, 0xdfe3ee, 0.4 * (1 - (t % 1))); };
const white = { top: 0xf6f1e4, sleeve: 0xe9e4d8, leg: 0xe2dccd, boot: 0x2a2433, bulk: 1.3 };
/** A boss nobody's written about yet: white suit, so there's no mistaking them. */
const BOSS: Outfit = {
  skin: wear({ ...white, tone: 0xe0ab88 }), hair: 0x2a1a12, coat: 0.34,
  hat: (q) => q.p(0xf6f1e4, -0.13, 0.05, -0.125, 0.2, -0.03, 0.235, 0.01, 0.205, 0.06, 0.235, 0.13, 0.205, 0.145, 0.05).p(0xd1286a, -0.132, 0.06, 0.146, 0.06, 0.142, 0.108, -0.128, 0.108).p(0xdcd4c0, -0.28, 0.035, -0.14, 0.075, 0.15, 0.075, 0.3, 0.035, 0.28, 0.005, -0.26, 0.005),
  chest: (c) => { shirt(c, 0xd1286a, 0x2a2433); lapel(c, 0xd8d1c0); c.c(-0.06, 0.8, 0.032, 0xd1286a).c(-0.06, 0.8, 0.014, 0x8a1a46); }, face: (q, _i, t, m) => { shades(q); cigar(q, t, m); },
};
/** The ones with a name. All in white, so you can still pick them out, and no two of them the same person. */
const PINK = 0xd1286a, CLOTH = 0xf6f1e4, SHADE = 0xd8d1c0, DEEP = 0xc4bba6;
const inWhite = (tone: number, bulk: number, o: { leg?: number; boot?: number; hand?: number; sleeve?: number } = {}) => wear({ ...white, tone, bulk, ...o });
const LEADERS: Record<string, Outfit> = {
  'Big Sal': { ...BOSS, skin: inWhite(0xe0ab88, 1.62) },
  'The Accountant': { // eyeshade, red glasses, and everything in its own pocket
    skin: inWhite(0x7d4e34, 0.95), hair: 0x14121a, coat: 0.2,
    hat: (q) => q.p(0x1f7a4e, 0.0, 0.075, 0.115, 0.075, 0.27, 0.0, 0.25, 0.045, 0.12, 0.115, 0.0, 0.118).p(0x5fd69a, 0.12, 0.08, 0.255, 0.012, 0.24, 0.042, 0.125, 0.105).l(0.03, 0x14532f, -0.165, 0.055, 0.11, 0.097),
    under: (q) => hair.bob(q, 0x14121a), chest: (c) => { shirt(c, undefined, 0x2a2433); lapel(c, SHADE); for (const [i, k] of [RED, 0x2f6fd8, 0x14121a].entries()) c.l(0.016, k, -0.13 + i * 0.035, 0.7, -0.13 + i * 0.035, 0.82); c.p(SHADE, -0.155, 0.71, -0.03, 0.71, -0.03, 0.6, -0.155, 0.6).p(0x3a4460, 0.05, 0.4, 0.15, 0.4, 0.15, 0.2, 0.05, 0.2).p(0xa8e0b8, 0.065, 0.385, 0.135, 0.385, 0.135, 0.335, 0.065, 0.335); for (const v of [0.3, 0.255]) c.l(0.018, WHITE, 0.07, v, 0.13, v); },
    face: (q) => { specs(q, RED); q.l(0.022, 0xb8323f, 0.078, -0.075, 0.118, -0.073).c(-0.034, -0.058, 0.017, GOLD); },
  },
  'Mother Quill': { // a feather through her bun, and glasses she looks over
    skin: inWhite(0xf0c8a6, 1.02, { boot: 0x3a2a34 }), hair: 0xb9bcc6, coat: 0.8,
    under: (q) => q.c(-0.1, 0.175, 0.095, 0xa6a9b6).c(-0.115, 0.185, 0.06, 0xc9ccd6).p(0xb9bcc6, -0.145, -0.07, -0.16, 0.06, -0.08, 0.14, 0.03, 0.155, 0.125, 0.08, 0.06, 0.075, -0.02, 0.05, -0.07, -0.05).p(PINK, -0.02, 0.15, -0.24, 0.3, -0.43, 0.5, -0.38, 0.32, -0.27, 0.2).l(0.014, 0xffd6e6, 0.05, 0.1, -0.22, 0.25, -0.42, 0.48),
    chest: (c) => { c.p(0x3a3044, -0.2, 1.06, 0.14, 1.06, 0.19, 0.72, 0.1, 0.5, 0.0, 0.74, -0.18, 0.56).p(CLOTH, 0.03, 1.1, 0.15, 1.09, 0.15, 0.98, 0.04, 0.98).c(0.1, 0.94, 0.036, PINK).c(0.1, 0.94, 0.018, 0xffd6e6); for (const u of [-0.13, -0.05, 0.03, 0.12]) c.l(0.012, 0x3a3044, u, 0.66, u, 0.53); c.l(0.028, PINK, -0.15, 0.1, 0.15, 0.1); },
    face: (q) => { q.o(0.088, -0.022, 0.038, 0.012, GOLD).l(0.01, GOLD, -0.05, 0.012, 0.05, -0.018); q.l(0.012, mix(0xf0c8a6, 0x3a1614, 0.4), 0.02, -0.055, 0.045, -0.085).l(0.018, 0x9a2f4a, 0.074, -0.077, 0.114, -0.077).c(-0.034, -0.058, 0.016, WHITE); },
  },
  'Tommy Teeth': { // you see them before you see him
    skin: inWhite(0xe8b894, 1.12), hair: 0xb0532a, coat: 0.22,
    under: (q) => q.p(0xb0532a, -0.155, -0.07, -0.16, 0.06, -0.09, 0.17, 0.02, 0.245, 0.17, 0.235, 0.2, 0.15, 0.13, 0.085, 0.04, 0.075, -0.045, 0.04, -0.07, -0.05).l(0.016, 0xe08a52, -0.08, 0.15, 0.03, 0.2, 0.15, 0.19).p(0xb0532a, -0.06, 0.03, -0.015, 0.02, -0.02, -0.07, -0.05, -0.06),
    chest: (c) => { c.p(0xe8b894, 0.02, 1.04, 0.155, 1.02, 0.17, 0.72, 0.12, 0.62); lapel(c, SHADE); c.p(PINK, -0.02, 1.07, 0.03, 1.08, 0.075, 0.82, 0.02, 0.86).l(0.026, GOLD, 0.04, 0.98, 0.1, 0.78, 0.15, 0.96); belt(c, 0x2a2433); },
    face: (q, _i, t, m) => { if (m === 'dead' || m === 'out') return; q.p(MOUTH, 0.005, -0.036, 0.152, -0.032, 0.142, -0.105, 0.09, -0.125, 0.03, -0.105); q.p(0xffffff, 0.012, -0.042, 0.148, -0.038, 0.142, -0.071, 0.02, -0.074).p(0xffffff, 0.026, -0.082, 0.14, -0.08, 0.128, -0.105, 0.045, -0.105); for (const u of [0.04, 0.068, 0.096, 0.124]) q.l(0.007, 0xa8a2b4, u, -0.04, u, -0.103); q.p(GOLD, 0.07, -0.042, 0.095, -0.042, 0.095, -0.072, 0.07, -0.073); const k = Math.max(0, Math.sin(t * 1.9)) ** 20; if (k > 0.05) q.l(0.012, 0xffffff, 0.082, -0.057 - 0.07 * k, 0.082, -0.057 + 0.07 * k).l(0.012, 0xffffff, 0.082 - 0.07 * k, -0.057, 0.082 + 0.07 * k, -0.057); },
  },
  'The Dentist': { // his own mask, and the mirror's for you
    skin: inWhite(0xc98f6d, 1.08, { hand: 0x8fd8c8, leg: 0xe9e4d8, boot: 0xf1ede2 }), hair: 0x5a5662, coat: 0.3,
    under: (q) => { hair.tufts(q, 0x5a5662); q.l(0.034, 0x3a3f50, -0.145, 0.055, 0.12, 0.078).c(0.09, 0.115, 0.066, 0x9aa6bf).c(0.09, 0.115, 0.054, 0xe6f2ff).c(0.09, 0.115, 0.016, 0x3a3f50).l(0.012, 0xffffff, 0.06, 0.135, 0.08, 0.15); },
    chest: (c) => { c.p(SHADE, 0.02, 1.09, 0.15, 1.07, 0.15, 0.99, 0.02, 1.0).l(0.016, DEEP, 0.0, 1.0, 0.03, 0.03); for (const v of [0.86, 0.66, 0.46, 0.26]) c.c(-0.035, v, 0.017, PINK); c.p(SHADE, 0.06, 0.74, 0.165, 0.73, 0.165, 0.6, 0.06, 0.6).l(0.013, 0x8a94aa, 0.085, 0.7, 0.085, 0.86, 0.105, 0.875).l(0.013, 0x8a94aa, 0.125, 0.7, 0.125, 0.84).c(0.125, 0.86, 0.02, 0xc9d3e6); },
    face: (q) => q.p(PINK, 0.0, -0.035, 0.15, -0.02, 0.145, -0.1, 0.09, -0.145, 0.0, -0.11).l(0.01, 0xe8709c, 0.02, -0.065, 0.14, -0.058).l(0.01, 0xe8709c, 0.03, -0.095, 0.13, -0.09).l(0.012, 0xe8709c, 0.0, -0.05, -0.05, 0.0),
  },
  'Uncle Benny': { // cardigan, cap, and a jumper on under it
    skin: inWhite(0xe8b894, 1.5), hair: 0xe9eaf0, coat: 0.12,
    hat: (q) => q.p(CLOTH, -0.17, 0.035, -0.18, 0.13, -0.06, 0.2, 0.1, 0.165, 0.21, 0.075, 0.12, 0.05).p(DEEP, 0.05, 0.045, 0.25, 0.028, 0.23, 0.07, 0.09, 0.085).l(0.012, DEEP, -0.15, 0.09, -0.02, 0.13, 0.17, 0.09).c(-0.03, 0.19, 0.02, DEEP),
    under: (q) => hair.tufts(q, 0xe9eaf0), chest: (c) => { cardy(c, 0xe4dcc8, 0xf0a8c0); c.p(PINK, 0.045, 1.01, 0.1, 0.965, 0.045, 0.92).p(PINK, 0.155, 1.01, 0.1, 0.965, 0.155, 0.92).c(0.1, 0.965, 0.016, 0x8a1a46); for (const v of [0.72, 0.52, 0.32]) c.c(0.06, v, 0.019, 0x8a5a34); c.p(DEEP, -0.15, 0.28, -0.02, 0.28, -0.02, 0.12, -0.15, 0.12).p(PINK, -0.12, 0.33, -0.05, 0.33, -0.06, 0.27, -0.12, 0.27); },
    face: (q) => { q.c(0.04, -0.038, 0.03, 0xe07a6c, 0.5); moustache(q, 0xf4f5fa, 0.045); specs(q, 0x8a6a2c); },
  },
  'Lady Wick': { // hat, gloves, and a cigarette at the end of something
    skin: inWhite(0xf4d6bc, 0.88, { hand: PINK, boot: PINK, leg: CLOTH }), hair: 0xa83a24, coat: 0.86,
    hat: (q) => q.p(CLOTH, -0.13, 0.08, -0.12, 0.19, -0.02, 0.225, 0.09, 0.195, 0.12, 0.09).p(PINK, -0.132, 0.085, 0.124, 0.095, 0.12, 0.135, -0.13, 0.13).p(SHADE, -0.36, -0.035, -0.2, 0.06, -0.1, 0.1, 0.13, 0.105, 0.24, 0.075, 0.36, -0.01, 0.2, 0.045, -0.12, 0.05).p(PINK, -0.1, 0.12, -0.27, 0.25, -0.3, 0.14, -0.21, 0.09),
    under: (q) => hair.long(q, 0xa83a24), chest: (c) => { c.p(0xf4d6bc, -0.02, 1.06, 0.14, 1.04, 0.13, 0.86, 0.05, 0.82).p(SHADE, -0.24, 1.0, -0.1, 0.86, 0.06, 0.72, 0.2, 0.86, 0.2, 0.72, 0.06, 0.58, -0.12, 0.68, -0.24, 0.84); necklace(c, WHITE); c.l(0.03, PINK, -0.12, 0.12, 0.13, 0.12); },
    face: (q, _i, t, m) => { q.l(0.016, 0x2a1a22, 0.05, 0.034, 0.104, 0.036, 0.118, 0.052).l(0.024, 0xc8203c, 0.076, -0.076, 0.118, -0.073).c(-0.032, -0.062, 0.02, WHITE); if (m === 'dead' || m === 'out' || m === 'shock') return; q.l(0.013, 0x2a2433, 0.112, -0.076, 0.3, -0.045).l(0.02, WHITE, 0.3, -0.045, 0.345, -0.038).c(0.35, -0.037, 0.013, 0xff7a3a).c(0.36 + (t % 1.4) * 0.03, 0.0 + (t % 1.4) * 0.17, 0.014 + (t % 1.4) * 0.02, 0xdfe3ee, 0.35 * (1 - (t % 1.4) / 1.4)); },
  },
  'Two-Times': { // two of everything he could get two of
    skin: inWhite(0xa86c48, 1.22), hair: 0x14121a, coat: 0.34,
    hat: (q) => { for (const y of [0, 0.15]) q.p(CLOTH, -0.13, 0.05 + y, -0.125, 0.19 + y, -0.03, 0.22 + y, 0.01, 0.195 + y, 0.06, 0.22 + y, 0.13, 0.195 + y, 0.145, 0.05 + y).p(PINK, -0.132, 0.06 + y, 0.146, 0.06 + y, 0.142, 0.1 + y, -0.128, 0.1 + y).p(SHADE, -0.27, 0.032 + y, -0.14, 0.072 + y, 0.15, 0.072 + y, 0.29, 0.032 + y, 0.27, 0.008 + y, -0.25, 0.008 + y); },
    under: (q) => hair.short(q, 0x14121a), chest: (c) => { shirt(c, undefined, 0x2a2433); lapel(c, SHADE); c.p(PINK, 0.05, 0.98, 0.095, 0.98, 0.11, 0.66, 0.075, 0.56, 0.05, 0.68).p(GOLD, 0.115, 0.97, 0.155, 0.96, 0.18, 0.68, 0.155, 0.57, 0.13, 0.67); for (const v of [0.8, 0.68]) c.c(-0.08, v, 0.03, PINK).c(-0.08, v, 0.013, 0x8a1a46); for (const v of [0.42, 0.3]) c.l(0.013, GOLD, 0.02, v, 0.07, v - 0.07, 0.13, v + 0.02); },
    face: (q) => { stubble(q, 0xa86c48); moustache(q, 0x14121a); q.p(0x14121a, 0.07, -0.108, 0.115, -0.105, 0.1, -0.165, 0.08, -0.15); },
  },
  'The Upholsterer': { // buttoned like a sofa, with her tape round her neck
    skin: inWhite(0xc98a62, 1.32, { boot: 0x7a4a2c }), hair: 0x3a2119, coat: 0.16,
    hat: (q) => { q.p(PINK, -0.165, 0.01, -0.17, 0.12, -0.06, 0.195, 0.07, 0.18, 0.135, 0.075, 0.0, 0.1, -0.09, 0.045).p(PINK, -0.15, 0.05, -0.29, 0.1, -0.24, 0.01).p(0x9a1a4c, -0.15, 0.04, -0.27, -0.06, -0.19, -0.05); for (const [u, v] of [[-0.12, 0.09], [-0.05, 0.145], [0.04, 0.145]]) q.c(u, v, 0.014, 0xffd6e6); },
    under: (q) => { hair.short(q, 0x3a2119); for (const [u, v] of [[0.1, 0.085], [0.06, 0.1], [0.12, 0.05]]) q.c(u, v, 0.032, 0x3a2119); }, chest: (c) => { for (let i = 0; i < 5; i++) c.l(0.01, DEEP, -0.14, 0.08 + i * 0.2, 0.12, 0.25 + i * 0.2).l(0.01, DEEP, -0.14, 0.25 + i * 0.2, 0.12, 0.08 + i * 0.2); for (let i = 0; i < 5; i++) for (const u of [-0.09, 0.07]) c.c(u + (i % 2) * 0.03, 0.17 + i * 0.18, 0.017, PINK); c.l(0.034, 0xffd34d, -0.1, 0.36, -0.06, 1.02).l(0.034, 0xffd34d, 0.13, 0.5, 0.1, 1.02); for (const v of [0.45, 0.58, 0.71, 0.84]) c.l(0.01, INK, -0.105, v, -0.085, v); belt(c, 0x7a4a2c); },
    face: (q) => { q.l(0.022, 0xb8425a, 0.078, -0.076, 0.118, -0.074).c(-0.034, -0.058, 0.02, GOLD).l(0.008, 0xdfe6f2, 0.115, -0.08, 0.18, -0.07).l(0.008, 0xdfe6f2, 0.112, -0.085, 0.175, -0.095); },
  },
  'Nice Dave': { // no hat, no glasses, nothing up his sleeve
    skin: inWhite(0xf0c8a6, 1.24, { boot: 0x8a5a34 }), hair: 0xe2bd62,
    under: (q) => q.p(0xe2bd62, -0.15, -0.055, -0.165, 0.06, -0.1, 0.145, 0.02, 0.165, 0.12, 0.13, 0.15, 0.06, 0.1, 0.045, 0.07, 0.085, 0.01, 0.06, -0.05, 0.03, -0.08, -0.05).l(0.013, 0xf8e2a2, -0.1, 0.11, 0.0, 0.14, 0.09, 0.115), chest: (c) => { c.p(CLOTH, -0.03, 1.12, 0.14, 1.1, 0.15, 0.98, -0.04, 0.99).l(0.012, DEEP, -0.03, 1.02, 0.145, 1.0); for (const u of [-0.12, -0.03, 0.06, 0.14]) for (let i = 0; i < 5; i++) c.l(0.013, SHADE, u - 0.018, 0.1 + i * 0.17, u + 0.018, 0.185 + i * 0.17, u - 0.018, 0.27 + i * 0.17); c.c(-0.055, 0.7, 0.036, PINK).c(0.0, 0.7, 0.036, PINK).p(PINK, -0.088, 0.685, 0.033, 0.685, -0.027, 0.6).p(SHADE, -0.165, -0.02, 0.165, -0.02, 0.165, 0.05, -0.165, 0.05); },
    face: (q, _i, _t, m) => { q.c(0.045, -0.04, 0.026, 0xf08a7c, 0.55); if (m === 'calm' || m === 'wary' || m === 'cross') q.p(MOUTH, 0.045, -0.05, 0.13, -0.046, 0.11, -0.1, 0.066, -0.098).p(0xffffff, 0.05, -0.051, 0.127, -0.047, 0.122, -0.067, 0.057, -0.068); },
  },
  'Aunt Agatha': { // a good hat, a better handbag
    skin: inWhite(0xf0c8a6, 1.12, { boot: 0x9a5a72, leg: 0xe8c8b4 }), hair: 0xc9b9e6, coat: 0.5,
    hat: (q) => { q.p(CLOTH, -0.12, 0.13, -0.1, 0.225, 0.05, 0.235, 0.09, 0.14).p(SHADE, -0.19, 0.115, 0.17, 0.13, 0.16, 0.16, -0.17, 0.15).p(PINK, -0.115, 0.15, 0.088, 0.158, 0.083, 0.185, -0.108, 0.18); for (const [u, v, k] of [[-0.03, 0.225, 0xff8ac0], [0.02, 0.24, GOLD], [0.06, 0.215, 0xff8ac0]]) q.c(u, v, 0.034, k).c(u, v, 0.012, 0x8a1a46); },
    under: (q) => hair.curls(q, 0xc9b9e6), chest: (c) => { cardy(c, CLOTH, 0xf7c6d8); necklace(c, WHITE); c.c(-0.07, 0.82, 0.032, 0x3f9f92).c(-0.07, 0.82, 0.014, 0xc8fff2); for (const v of [0.7, 0.5, 0.3]) c.c(0.055, v, 0.016, PINK); c.l(0.016, 0x7a2f4c, -0.2, 0.34, -0.13, 0.5, -0.06, 0.34).p(0x9a3a60, -0.24, 0.34, -0.02, 0.34, 0.0, 0.1, -0.26, 0.1).p(0x7a2f4c, -0.24, 0.34, -0.02, 0.34, -0.03, 0.26, -0.23, 0.26).c(-0.13, 0.26, 0.017, GOLD); },
    face: (q) => { specs(q, PINK); q.c(0.035, -0.045, 0.026, 0xf08aa0, 0.5).l(0.022, PINK, 0.076, -0.077, 0.116, -0.075).c(-0.034, -0.06, 0.018, WHITE); },
  },
  'Mister Pike': { // thin, long, and pointed at one end
    skin: inWhite(0xd9c0b0, 0.82, { leg: 0xd8d1c0 }), hair: 0x4a5a66, coat: 0.7,
    hat: (q) => q.p(CLOTH, -0.12, 0.07, -0.13, 0.36, 0.125, 0.36, 0.125, 0.075).p(PINK, -0.123, 0.08, 0.128, 0.08, 0.128, 0.125, -0.124, 0.125).p(SHADE, -0.22, 0.04, -0.13, 0.078, 0.13, 0.082, 0.24, 0.045, 0.2, 0.022, -0.19, 0.02).l(0.018, 0xffffff, -0.08, 0.16, -0.085, 0.33),
    under: (q) => hair.slick(q, 0x4a5a66), chest: (c) => { shirt(c, 0x4a5a66); lapel(c, SHADE); c.p(0x9fb8c4, 0.085, 0.79, 0.15, 0.82, 0.19, 0.8, 0.15, 0.765).p(0x9fb8c4, 0.09, 0.79, 0.055, 0.82, 0.055, 0.755).c(0.165, 0.798, 0.007, INK); for (const v of [0.46, 0.32]) c.c(0.06, v, 0.016, PINK); },
    face: (q) => { q.p(0xd9c0b0, 0.1, 0.04, 0.235, -0.045, 0.1, -0.055).l(0.012, 0xa88a7c, 0.13, -0.05, 0.2, -0.045); q.o(0.08, 0.014, 0.044, 0.013, GOLD).l(0.009, GOLD, 0.05, -0.02, 0.0, -0.14); moustache(q, 0x4a5a66, -0.01); q.p(0x4a5a66, 0.075, -0.115, 0.115, -0.11, 0.115, -0.22); },
  },
};
export const LED = Object.keys(LEADERS);
const FOE: Record<FoeId, Outfit> = {
  lord: {
    skin: wear({ top: 0x3a3048, sleeve: 0x30273d, leg: 0x4a4658, boot: 0x100d16, tone: 0xe8b894, bulk: 1.3, hand: 0xf1ede2 }), hair: 0xdfe0e8, coat: 0.4,
    hat: (q) => q.p(0x2a2238, -0.14, 0.08, -0.155, 0.43, 0.165, 0.43, 0.15, 0.08).p(0x44375a, -0.13, 0.13, -0.14, 0.41, -0.09, 0.41, -0.085, 0.13).p(GOLD, -0.143, 0.085, 0.152, 0.085, 0.154, 0.135, -0.146, 0.135).p(0x1f1a28, -0.26, 0.035, -0.15, 0.09, 0.16, 0.09, 0.27, 0.035, 0.25, 0.02, -0.25, 0.02),
    under: (q) => hair.tufts(q, 0xdfe0e8), chest: (c) => { c.p(0x8a2f50, 0.0, 1.0, 0.16, 1.0, 0.19, 0.12, 0.05, 0.12); shirt(c, 0x2a2238); lapel(c, 0xb39a6a); c.l(0.016, GOLD, 0.03, 0.42, 0.09, 0.34, 0.17, 0.44); for (const [u, v] of [[0.15, 0.36], [0.155, 0.24]]) c.c(u, v, 0.014, GOLD); c.o(-0.1, 0.0, 0.035, 0.014, GOLD).l(0.022, GOLD, -0.1, -0.06, -0.12, -0.16).l(0.022, GOLD, -0.08, -0.06, -0.07, -0.17); },
    face: (q) => { moustache(q, 0xf1f2f6, 0.05); q.o(0.08, 0.014, 0.046, 0.014, GOLD).l(0.01, GOLD, 0.05, -0.02, 0.0, -0.13); },
  },
  twins: {
    skin: wear({ top: 0xc23a2e, sleeve: 0xa02c22, leg: 0x8a261d, boot: 0x1a1016, tone: 0xe0ab88, bulk: 1.3 }), hair: 0x14121a, coat: 0.34,
    hat: (q) => q.p(0xc23a2e, -0.13, 0.05, -0.125, 0.2, -0.03, 0.235, 0.01, 0.205, 0.06, 0.235, 0.13, 0.205, 0.145, 0.05).p(INK, -0.132, 0.06, 0.146, 0.06, 0.142, 0.108, -0.128, 0.108).p(0x9a2a20, -0.28, 0.035, -0.14, 0.075, 0.15, 0.075, 0.3, 0.035, 0.28, 0.005, -0.26, 0.005),
    under: (q) => hair.slick(q, 0x14121a), chest: (c, id) => { shirt(c, id % 2 ? GOLD : INK, INK); lapel(c, 0x7a1f17); c.c(-0.05, 0.78, 0.036, id % 2 ? GOLD : 0xffffff).c(-0.05, 0.78, 0.014, 0x3f8f5a); }, face: (q) => { shades(q); q.l(0.016, 0x14121a, 0.075, -0.056, 0.128, -0.056); },
  },
  surgeon: {
    skin: wear({ top: 0xf6fbfa, sleeve: 0xe3efed, leg: 0x3f9f92, boot: 0xe9eef2, tone: 0xd9a07c, bulk: 1, hand: 0x7fd8c8 }), hair: 0x5a1f2a, coat: 0.5,
    hat: (q) => q.p(0x3fb8a6, -0.165, 0.03, -0.17, 0.14, -0.05, 0.215, 0.09, 0.19, 0.145, 0.06).p(0x2f8f82, -0.165, 0.025, 0.145, 0.05, 0.145, 0.085, -0.168, 0.07),
    under: (q) => q.c(-0.17, 0.0, 0.07, 0x5a1f2a).p(0x5a1f2a, -0.15, -0.05, -0.15, 0.05, -0.05, 0.05, -0.06, -0.03), chest: (c) => { c.p(0x3fb8a6, 0.03, 1.02, 0.15, 1.0, 0.17, 0.72, 0.08, 0.78); lapel(c, 0xcfe0dd); c.l(0.02, 0x2a3448, 0.0, 1.0, 0.1, 0.62).o(0.11, 0.56, 0.026, 0.014, 0xaab6cf).p(0xcfe0dd, -0.13, 0.36, 0.0, 0.36, 0.0, 0.33, -0.13, 0.33).l(0.018, RED, -0.05, 0.36, -0.05, 0.46); },
    face: (q, _i, t) => q.p(0xbfe8e4, 0.0, -0.035, 0.155, -0.02, 0.15, -0.1, 0.09, -0.145, 0.0, -0.11).l(0.012, 0xbfe8e4, 0.0, -0.05, -0.05, 0.0).l(0.02, 0x2a3448, -0.12, 0.05, 0.06, 0.05).p(0x2a3448, 0.05, 0.05, 0.135, 0.045, 0.13, -0.012, 0.05, -0.016).c(0.1, 0.018, 0.02, 0xff6f8a, 0.7 + Math.sin(t * 4) * 0.3),
  },
  major: {
    skin: wear({ top: 0xc99d5a, sleeve: 0xb58a4a, leg: 0xa88350, boot: 0x4a2e1a, tone: 0xe6a888, bulk: 1.35 }), hair: 0xe9eaf0, coat: 0.2,
    hat: (q) => q.p(0xe8d9b0, -0.16, 0.06, -0.13, 0.2, -0.02, 0.265, 0.09, 0.235, 0.17, 0.06).p(0x7a4a2c, -0.163, 0.065, 0.172, 0.065, 0.162, 0.112, -0.156, 0.112).p(0xd2c08e, -0.3, -0.005, -0.17, 0.075, 0.18, 0.075, 0.32, 0.015, 0.28, -0.01, -0.27, -0.03).c(-0.02, 0.268, 0.02, 0xc9b47c),
    under: (q) => hair.tufts(q, 0xe9eaf0), chest: (c) => { c.p(RED, -0.05, 1.04, 0.14, 1.02, 0.15, 0.86, 0.06, 0.8).l(0.05, 0x5a3a22, -0.12, 0.96, 0.13, 0.2); for (let i = 0; i < 3; i++) c.p([0x3f7fd0, GOLD, 0x3f8f63][i], -0.15 + i * 0.045, 0.72, -0.11 + i * 0.045, 0.72, -0.11 + i * 0.045, 0.62, -0.15 + i * 0.045, 0.62).c(-0.13 + i * 0.045, 0.57, 0.018, GOLD); belt(c, 0x4a2e1a); },
    face: (q) => { q.c(0.045, -0.035, 0.032, 0xe07a5c, 0.6); moustache(q, 0xf4f5fa, 0.075); q.p(0xf4f5fa, -0.08, 0.02, -0.02, 0.0, 0.02, -0.06, -0.04, -0.075); q.o(0.08, 0.014, 0.046, 0.012, GOLD); },
  },
  overtime: {
    skin: wear({ top: 0x5a3a1e, sleeve: 0xc9a066, leg: 0x3c2f2a, boot: 0x1f1512, tone: 0xe0ab88, bulk: 1.1 }), hair: 0x8a8580, coat: 0.16,
    hat: (q) => q.p(0x4a2f18, -0.15, 0.06, -0.14, 0.19, -0.05, 0.245, 0.06, 0.245, 0.14, 0.18, 0.15, 0.06).p(0x33200f, -0.25, 0.045, -0.2, 0.085, 0.2, 0.085, 0.25, 0.045, 0.2, 0.03, -0.2, 0.03).l(0.03, 0x8a5a2a, -0.15, 0.09, 0.15, 0.09).c(0.03, 0.12, 0.05, 0xb9843c).c(0.03, 0.12, 0.033, 0xaef0ff).c(0.12, 0.115, 0.044, 0xb9843c).c(0.12, 0.115, 0.028, 0xaef0ff),
    under: (q) => hair.tufts(q, 0x8a8580), chest: (c, _i, t) => { shirt(c, 0x2f6f6a); c.o(-0.02, 0.44, 0.085, 0.026, GOLD).c(-0.02, 0.44, 0.075, 0xf6efd8).l(0.014, INK, -0.02, 0.44, -0.02 + Math.sin(-t * 2) * 0.055, 0.44 + Math.cos(-t * 2) * 0.11).l(0.017, INK, -0.02, 0.44, 0.015, 0.5).l(0.014, GOLD, 0.05, 0.5, 0.14, 0.62); },
    face: (q) => { q.p(0x8a8580, -0.08, 0.03, -0.03, 0.01, 0.0, -0.09, -0.04, -0.12, -0.09, -0.04); moustache(q, 0x8a8580, 0.02); },
  },
  switch: {
    skin: wear({ top: 0xff8a2a, sleeve: 0xe97a20, leg: 0x2b3147, boot: 0x14161f, tone: 0xc98a62, bulk: 1, hand: 0x3a4460 }), hair: 0xf0d27a,
    hat: (q) => q.p(0x2b3147, -0.155, 0.04, -0.16, 0.13, -0.06, 0.205, 0.07, 0.19, 0.145, 0.05).p(0x1b2034, 0.03, 0.045, 0.27, 0.03, 0.25, 0.075, 0.08, 0.095).p(0xff8a2a, -0.02, 0.09, 0.07, 0.09, 0.07, 0.15, -0.02, 0.15),
    under: (q, _i, t) => hair.tail(q, 0xf0d27a, Math.sin(t * 3) * 0.03), chest: (c) => { c.p(0x2b3147, -0.17, 0.62, 0.175, 0.62, 0.17, 0.5, -0.17, 0.5).p(0xf4f7ff, -0.1, 0.86, 0.02, 0.86, 0.02, 0.74, -0.1, 0.74).l(0.016, RED, -0.08, 0.8, 0.0, 0.8).l(0.018, 0xb85a14, 0.12, 1.0, 0.15, 0.05); belt(c, 0x14161f, 0xc9d3e6); },
    face: (q, _i, t, m) => { q.l(0.02, 0xc2455c, 0.08, -0.075, 0.118, -0.073); const k = (t * 0.35) % 1; if (k > 0.55 && (m === 'calm' || m === 'wary')) q.c(0.14 + (k - 0.55) * 0.12, -0.075, 0.02 + (k - 0.55) * 0.15, 0xff8ac0, 0.92); },
  },
  everyman: {
    skin: wear({ top: 0x8f99ab, sleeve: 0x7d8799, leg: 0x667084, boot: 0x2a2f3c, tone: 0xe0ab88, bulk: 1.05 }), hair: 0x5a4a3c, coat: 0.2,
    hat: (q) => q.p(0x667084, -0.135, 0.06, -0.125, 0.19, -0.03, 0.215, 0.02, 0.19, 0.07, 0.215, 0.13, 0.19, 0.15, 0.06).p(0x4a5265, -0.137, 0.065, 0.15, 0.065, 0.146, 0.105, -0.133, 0.105).p(0x5a6478, -0.26, 0.04, -0.15, 0.08, 0.16, 0.08, 0.27, 0.04, 0.25, 0.015, -0.24, 0.015),
    chest: (c) => { shirt(c, 0x5a6478); lapel(c, 0x6d778b); }, face: (q) => specs(q),
  },
  hush: {
    skin: wear({ top: 0x4a3672, sleeve: 0x3f2e63, leg: 0x2b1f46, boot: 0x17102a, tone: 0xe9d9e6, bulk: 0.95, hand: 0x17102a }), hair: 0xf1f2f8, coat: 0.5, masked: true,
    under: (q) => q.p(0xf1f2f8, 0.0, 0.03, 0.1, 0.09, 0.125, 0.0, 0.06, 0.05).p(0x4a3672, -0.215, -0.16, -0.21, 0.12, -0.08, 0.26, 0.1, 0.235, 0.165, 0.08, 0.07, 0.1, -0.03, 0.055, -0.07, -0.16).p(0x6a50a0, -0.18, 0.1, -0.075, 0.23, 0.07, 0.21, -0.02, 0.17, -0.11, 0.08),
    chest: (c) => { c.p(0x33244f, -0.17, 1.04, 0.1, 1.04, 0.05, 0.7, -0.17, 0.62).c(0.05, 0.92, 0.03, 0xc9a6ff).p(0x33244f, 0.13, 1.0, 0.17, 1.0, 0.17, 0.0, 0.13, 0.0); }, face: (q) => q.p(0x17102a, -0.06, -0.025, 0.05, -0.03, 0.165, -0.026, 0.15, -0.08, 0.1, -0.145, -0.03, -0.13).l(0.014, 0xc9a6ff, 0.075, -0.06, 0.125, -0.06),
  },
  clown: {
    skin: wear({ top: 0xffd91f, sleeve: 0x2a9ae0, leg: 0xe8323f, boot: 0xff6a1a, tone: 0xf6f3ee, bulk: 1.35, hand: 0xffffff }), hair: 0xff5a1f, coat: 0.22,
    hat: (q) => q.p(0x7a3ac0, -0.1, 0.17, -0.09, 0.36, 0.07, 0.36, 0.08, 0.17).p(0xffd34d, -0.1, 0.18, 0.08, 0.18, 0.08, 0.215, -0.1, 0.215).p(0x7a3ac0, -0.16, 0.15, 0.14, 0.15, 0.14, 0.18, -0.16, 0.18).l(0.012, 0x3f8f5a, 0.06, 0.34, 0.12, 0.46).c(0.13, 0.48, 0.035, 0xff8ac0).c(0.13, 0.48, 0.014, GOLD),
    under: (q) => { q.c(-0.17, -0.05, 0.075, 0xff5a1f).c(-0.18, 0.05, 0.09, 0xff7a2a).c(-0.1, 0.12, 0.075, 0xff5a1f).c(0.06, 0.12, 0.05, 0xff7a2a); }, chest: (c) => { c.p(WHITE, -0.21, 1.08, -0.12, 0.88, -0.05, 1.0, 0.02, 0.86, 0.09, 0.98, 0.15, 0.85, 0.23, 1.04); for (const [u, v, k] of [[0.08, 0.66, RED], [0.1, 0.44, 0x2a6ae0], [0.09, 0.22, 0x2fae5a]]) c.c(u, v, 0.034, k); },
    face: (q, _i, _t, m) => { q.p(0x2a6ae0, 0.05, 0.1, 0.09, 0.045, 0.1, 0.105).p(RED, 0.035, -0.045, 0.14, -0.04, 0.13, -0.1, 0.06, -0.105); q.l(0.014, m === 'dead' || m === 'out' ? 0x6a1a1c : 0xffffff, 0.055, -0.07, 0.122, -0.066).c(0.155, -0.012, 0.042, 0xff2f3a).c(0.142, 0.002, 0.012, 0xffb0b4); },
  },
  whaler: {
    skin: wear({ top: 0x2c4a5e, sleeve: 0x24404f, leg: 0x4a4436, boot: 0x1f2a2a, tone: 0xc98f6d, bulk: 1.45, hand: 0x5a3a22 }), hair: 0xc9ccd2, coat: 0.62,
    hat: (q) => q.p(0x1c2c3a, -0.16, 0.05, -0.17, 0.15, -0.05, 0.215, 0.1, 0.2, 0.17, 0.12, 0.15, 0.05).p(0x0e1822, 0.03, 0.035, 0.24, 0.02, 0.22, 0.07, 0.06, 0.085).c(0.06, 0.13, 0.034, GOLD).l(0.012, 0x0e1822, 0.06, 0.155, 0.06, 0.105).l(0.012, 0x0e1822, 0.04, 0.115, 0.08, 0.115),
    under: (q) => hair.tufts(q, 0xc9ccd2), chest: (c) => { c.p(0xe8dfc8, -0.06, 1.05, 0.15, 1.02, 0.17, 0.2, 0.02, 0.2); for (const v of [0.86, 0.68, 0.5, 0.32]) c.l(0.012, 0xc4b894, 0.0, v, 0.17, v); lapel(c, 0x1b3040); c.l(0.055, 0xb08a4a, -0.15, 0.95, 0.12, 0.1).l(0.012, 0x7a5a2a, -0.13, 0.88, 0.1, 0.16); belt(c, 0x3a2414, 0xd9a736); },
    face: (q) => { beard(q, 0xc9ccd2, 0.09); moustache(q, 0xe2e4ea, 0.03); q.l(0.012, 0x14161f, -0.09, 0.09, 0.05, 0.02).p(0x14161f, 0.045, 0.04, 0.12, 0.036, 0.112, -0.015, 0.055, -0.015); q.l(0.028, 0xe9e2d2, 0.12, -0.075, 0.2, -0.09).p(0xe9e2d2, 0.18, -0.12, 0.24, -0.11, 0.235, -0.05, 0.19, -0.05); },
  },
  inspector: {
    skin: wear({ top: 0x1f2f52, sleeve: 0x182644, leg: 0x141c30, boot: 0x0e1018, tone: 0xe8c4a8, bulk: 1.05, hand: 0xf1ede2 }), hair: 0x4a4038, coat: 0.44,
    hat: (q) => q.p(0x1f2f52, -0.14, 0.05, -0.17, 0.26, 0.14, 0.275, 0.15, 0.06).p(RED, -0.143, 0.06, 0.152, 0.068, 0.15, 0.115, -0.148, 0.105).p(0x0b0f1a, 0.03, 0.03, 0.26, -0.005, 0.235, 0.055, 0.06, 0.08).c(0.085, 0.19, 0.034, GOLD).c(0.085, 0.19, 0.016, RED),
    under: (q) => hair.slick(q, 0x4a4038), chest: (c) => { shirt(c, RED); lapel(c, 0x141f3a); for (const v of [0.66, 0.46, 0.26]) c.c(0.05, v, 0.017, GOLD).c(0.15, v, 0.017, GOLD); c.l(0.032, 0x6a4424, -0.16, 0.98, 0.12, 0.16).p(0x6a4424, -0.17, 0.22, -0.03, 0.22, -0.03, -0.1, -0.17, -0.1).p(0xf4f1e8, -0.13, 0.86, -0.04, 0.86, -0.04, 0.74, -0.13, 0.74).l(0.01, INK, -0.115, 0.8, -0.055, 0.8); },
    face: (q) => { q.o(0.08, 0.012, 0.04, 0.012, GOLD).l(0.01, GOLD, -0.06, 0.02, 0.04, 0.016); q.l(0.02, 0x4a4038, 0.075, -0.054, 0.13, -0.052); },
  },
  foreman: {
    skin: wear({ top: 0xff7a1a, sleeve: 0x3a4660, leg: 0x2c3448, boot: 0xb8803a, tone: 0xd9a07c, bulk: 1.55, hand: 0xd9a736 }), hair: 0x6a6764,
    hat: (q) => q.p(0xf6f8ff, -0.165, 0.05, -0.14, 0.2, -0.04, 0.265, 0.07, 0.255, 0.15, 0.18, 0.165, 0.05).p(0xd3d9e6, -0.21, 0.035, 0.24, 0.035, 0.22, 0.075, -0.2, 0.075).p(0xd3d9e6, -0.03, 0.08, 0.03, 0.08, 0.03, 0.285, -0.03, 0.285).p(RED, 0.07, 0.11, 0.135, 0.11, 0.13, 0.165, 0.07, 0.175),
    under: (q) => hair.short(q, 0x6a6764), chest: (c) => { c.p(0xf4f7ff, -0.18, 0.62, 0.185, 0.62, 0.18, 0.5, -0.18, 0.5).p(0xf4f7ff, -0.17, 0.3, 0.175, 0.3, 0.17, 0.18, -0.17, 0.18).p(0x3a4660, 0.05, 1.03, 0.14, 1.01, 0.15, 0.7, 0.1, 0.7).p(0x20242e, -0.14, 0.96, -0.05, 0.96, -0.05, 0.72, -0.14, 0.72).l(0.014, 0x20242e, -0.12, 0.95, -0.12, 1.12).c(-0.095, 0.86, 0.02, 0xff4a3a); belt(c, 0x5a3a20, 0xc9d3e6); },
    face: (q, _i, t, m) => { stubble(q, 0xd9a07c); moustache(q, 0x6a6764, 0.05); cigar(q, t, m); },
  },
};
/** Who they work for shows. Each sort keeps his own outline, so you still know what he'll do about you: it's the colours that are the boss's idea. */
const CREW: Partial<Record<FoeId, { c: number; leg: number; k: number; bare?: number; hat?: On; under?: On; face?: On; chest?: On }>> = {
  lord: { c: 0x8a2f50, leg: 0x2a2238, k: 0.55, chest: (c) => c.c(-0.1, 0.84, 0.028, GOLD) },
  twins: { c: 0xb8322a, leg: 0x1c1420, k: 0.7, chest: (c, id) => c.c(-0.1, 0.84, 0.03, id % 2 ? GOLD : WHITE) },
  surgeon: { c: 0xa9dcd6, leg: 0xcfe6e2, k: 0.82, chest: (c, id) => { for (const [u, v] of [[-0.1, 0.8], [0.0, 0.6], [-0.1, 0.4], [0.02, 0.2]]) c.c(u, v, 0.016, 0x3f9f92); if (id % 2) c.l(0.06, WHITE, -0.14, 0.98, 0.12, 0.4); }, face: (q, id) => { if (id % 3 === 0) q.l(0.05, WHITE, -0.13, 0.1, 0.12, 0.085).c(0.06, 0.095, 0.018, RED); else if (id % 3 === 1) q.l(0.03, WHITE, 0.03, -0.03, 0.09, -0.075).l(0.03, WHITE, 0.03, -0.075, 0.09, -0.03); } },
  major: { c: 0xb08a4e, leg: 0x7a6038, k: 0.68, chest: (c) => c.p(RED, -0.02, 1.03, 0.14, 1.01, 0.12, 0.88, 0.05, 0.84) },
  overtime: { c: 0x7a4a22, leg: 0x3c2f2a, k: 0.62, chest: (c, _i, t) => c.o(-0.08, 0.5, 0.05, 0.016, GOLD).c(-0.08, 0.5, 0.042, 0xf6efd8).l(0.011, INK, -0.08, 0.5, -0.08 + Math.sin(t) * 0.032, 0.5 + Math.cos(t) * 0.06) },
  switch: { c: 0xf0801f, leg: 0x2b3147, k: 0.72, chest: (c) => c.p(WHITE, -0.13, 0.86, -0.02, 0.86, -0.02, 0.74, -0.13, 0.74).l(0.014, RED, -0.115, 0.8, -0.035, 0.8) },
  everyman: { c: 0x8f99ab, leg: 0x667084, k: 0.88, chest: (c) => c.l(0.014, 0x3f7fd0, 0.0, 1.0, 0.08, 0.6).p(WHITE, 0.04, 0.6, 0.12, 0.58, 0.12, 0.46, 0.04, 0.48) },
  hush: { c: 0x4a3672, leg: 0x2b1f46, k: 0.75, face: (q) => q.l(0.05, 0x2b1f46, 0.0, -0.075, 0.135, -0.07) },
  clown: { c: 0xffc21a, leg: 0x2a9ae0, k: 0.72, under: (q, id) => { const h = [0xff4a3a, 0x2fae5a, 0x2a6ae0, 0xff8ac0][id % 4]; q.c(-0.17, -0.05, 0.075, h).c(-0.18, 0.05, 0.085, h).c(-0.1, 0.13, 0.08, h).c(0.02, 0.15, 0.065, h); }, face: (q, id) => { q.p(WHITE, 0.02, -0.03, 0.14, -0.025, 0.125, -0.115, 0.04, -0.12).l(0.02, RED, 0.05, -0.075, 0.12, -0.07).c(0.15, -0.012, 0.038, [0xff2f3a, 0x2a6ae0, 0xff2f3a][id % 3]); }, chest: (c, id) => { for (let i = 0; i < 5; i++) c.c(-0.1 + ((i * 7 + id) % 5) * 0.055, 0.15 + i * 0.18, 0.028, [0xe8323f, 0x2a6ae0, 0x2fae5a][(i + id) % 3]); } },
  whaler: { c: 0xd9b01f, leg: 0x3a4438, k: 0.72, chest: (c) => c.l(0.014, 0x7a6408, 0.09, 1.0, 0.11, 0.05).c(0.08, 0.76, 0.017, 0x5a3a14).c(0.09, 0.5, 0.017, 0x5a3a14).c(0.1, 0.26, 0.017, 0x5a3a14) },
  inspector: { c: 0x26406e, leg: 0x141c30, k: 0.75, chest: (c) => { shirt(c, RED); c.c(-0.09, 0.82, 0.03, GOLD).l(0.024, 0x6a4424, -0.16, 0.96, 0.1, 0.16); } },
  foreman: { c: 0xf0c81f, leg: 0x3a4660, k: 0.72, chest: (c) => c.l(0.055, 0xf0f4ff, -0.17, 0.6, 0.18, 0.6).l(0.055, 0xf0f4ff, -0.16, 0.28, 0.165, 0.28), hat: (q) => q.p(0xffc21a, -0.16, 0.05, -0.14, 0.19, -0.04, 0.25, 0.06, 0.245, 0.14, 0.17, 0.16, 0.05).p(0xd19a0c, -0.2, 0.035, 0.23, 0.035, 0.21, 0.07, -0.19, 0.07).p(0xd19a0c, -0.025, 0.08, 0.03, 0.08, 0.03, 0.27, -0.025, 0.27) },
};
const kept = new Map<string, Outfit>();
const keep = (k: string, make: () => Outfit) => { let o = kept.get(k); if (!o) kept.set(k, (o = make())); return o; };
/** Which clothes. Two of them the same is allowed; ten of them isn't. */
export const guardWear = (look: Kind, id: number) => keep(look + (id % 12), () => KINDS[look](id, TONES[(id * 5 + 2) % 6], HAIRS[(id * 3 + 1) % 5]));
/** Skin and hair. */
export const looksOf = (id: number): [number, number] => [TONES[(id * 5 + 2) % 6], HAIRS[(id * 3 + 1) % 5]];
/** The same men, in whatever this villain makes them wear. */
/** `own`: sent by him in person, and not just whoever rents the place. */
export const crewWear = (v: FoeId, look: Kind, id: number, own = false): Outfit => { const q = CREW[v], o = guardWear(look, id); if (!q || (v === 'lord' && !own)) return o; return keep('crew' + v + look + (id % 12), () => {
  const m = (c: number) => mix(c, q.c, q.k), s = o.skin, near = m(s.near), leg = q.leg, swap = q.hat && look !== 'snipe' && look !== 'shot';
  return { ...o, skin: { ...s, near: s.bare ? s.near : near, far: s.bare ? s.far : dark(near, 0.32), body: m(s.body), leg, legFar: dark(leg, 0.32) }, hat: swap ? q.hat : o.hat && ((h, i, t, k) => o.hat!(h.dyed(q.c, 0.5), i, t, k)), loose: swap ? true : o.loose, under: o.masked ? o.under : q.under ?? o.under ?? ((h) => hair.short(h, o.hair)),
    chest: (c, i, t, k) => { o.chest?.(c.dyed(q.c, 0.45), i, t, k); q.chest?.(c, i, t, k); }, face: (h, i, t, k) => { o.face?.(h, i, t, k); if (!o.masked) q.face?.(h, i, t, k); } };
}); };
/** Some of the men have got themselves into the cast. The costume's from the theatre; what's in his hand isn't. */
const PART: Record<Play, { top: number; sleeve: number; leg: number; coat?: number; hat: On; under?: On; chest: On; face?: On }[]> = {
  panto: [
    { top: 0xf4f1e8, sleeve: 0xf4f1e8, leg: 0x3a4a7a, hat: (h) => h.p(0xd8323f, -0.155, 0.02, -0.15, 0.12, -0.04, 0.18, 0.08, 0.15, 0.135, 0.06).p(0xd8323f, -0.14, 0.05, -0.27, -0.06, -0.22, -0.1, -0.13, 0.0).c(-0.03, 0.12, 0.016, 0xffffff).c(0.05, 0.11, 0.016, 0xffffff), chest: (c) => { for (let i = 0; i < 5; i++) c.p(0xd8323f, -0.17, 0.08 + i * 0.19, 0.165, 0.08 + i * 0.19, 0.166, 0.17 + i * 0.19, -0.17, 0.17 + i * 0.19); belt(c, 0x5a3422); }, face: (h) => h.c(0.076, 0.014, 0.04, INK).l(0.014, INK, -0.1, 0.07, 0.07, 0.03) },
    { top: 0x3a6ac0, sleeve: 0x3a6ac0, leg: 0xf4f1e8, coat: 0.3, hat: (h) => h.p(0x23263a, -0.24, 0.06, -0.12, 0.13, -0.08, 0.26, 0.04, 0.27, 0.09, 0.13, 0.22, 0.08, 0.05, 0.05).c(-0.02, 0.18, 0.032, 0xffffff).l(0.018, 0xffffff, -0.06, 0.13, 0.03, 0.13), chest: (c) => { for (const v of [0.85, 0.6, 0.35]) c.c(0.06, v, 0.022, GOLD); c.l(0.035, GOLD, -0.17, 1.0, -0.05, 1.03); belt(c, 0x5a3422); }, face: (h) => beard(h, 0x14121a) },
  ],
  opera: [
    { top: 0x9a2f3a, sleeve: 0x9a2f3a, leg: 0xd9c79a, coat: 0.22, hat: (h) => h.p(0xb9c2d0, -0.15, 0.04, -0.13, 0.16, -0.02, 0.23, 0.1, 0.16, 0.13, 0.05).p(0x8b97a8, -0.24, 0.09, -0.12, 0.04, 0.12, 0.04, 0.25, 0.1, 0.13, 0.075, -0.12, 0.075).l(0.03, 0xe5304a, -0.03, 0.22, -0.12, 0.33, -0.23, 0.3), chest: (c) => c.p(0xb9c2d0, -0.17, 0.98, 0.14, 0.98, 0.18, 0.5, 0.1, 0.3, -0.16, 0.32).l(0.014, 0x8b97a8, 0.04, 0.96, 0.08, 0.34), face: (h) => { moustache(h, 0x2a1a12, 0.03); beard(h, 0x2a1a12, -0.02); } },
    { top: 0x23263a, sleeve: 0x23263a, leg: 0x23263a, coat: 0.5, hat: (h) => h.p(INK, -0.22, 0.05, -0.12, 0.08, -0.1, 0.18, 0.06, 0.2, 0.1, 0.09, 0.24, 0.07, 0.1, 0.04).l(0.035, 0xf4f1e8, -0.06, 0.15, -0.2, 0.26, -0.3, 0.2), chest: (c) => c.p(0xffffff, -0.13, 1.08, 0.18, 1.06, 0.2, 0.96, -0.15, 0.97).l(0.02, 0x9a2f3a, -0.16, 0.9, 0.12, 0.4), face: (h) => h.p(INK, 0.0, 0.045, 0.135, 0.04, 0.13, -0.02, 0.05, -0.02).c(0.076, 0.012, 0.018, 0xffffff) },
  ],
  mystery: [
    { top: 0x23263a, sleeve: 0x23263a, leg: 0x3a3f55, coat: 0.2, hat: (h) => h.p(0x14121a, -0.17, -0.05, -0.15, 0.07, -0.07, 0.145, 0.05, 0.145, 0.125, 0.075, 0.05, 0.07, -0.04, 0.045, -0.07, -0.05), chest: (c) => { shirt(c); c.p(0xf2c94c, 0.05, 0.62, 0.17, 0.62, 0.15, 0.3, 0.07, 0.3).p(INK, 0.06, 1.0, 0.11, 0.97, 0.06, 0.93).p(INK, 0.16, 1.0, 0.11, 0.97, 0.16, 0.93); } },
    { top: 0x1e2030, sleeve: 0x1e2030, leg: 0x1e2030, coat: 0.3, hat: (h) => h.p(0x1e2030, -0.25, 0.05, 0.27, 0.05, 0.25, 0.085, 0.11, 0.1, 0.1, 0.17, -0.1, 0.17, -0.12, 0.1, -0.24, 0.085), chest: (c) => c.p(WHITE, 0.02, 1.04, 0.15, 1.02, 0.15, 0.94, 0.03, 0.95), face: (h) => specs(h) },
  ],
  tragedy: [
    { top: 0xb06a2a, sleeve: 0xc98f6d, leg: 0xc98f6d, coat: 0.2, hat: (h) => h.p(0xd9a63a, -0.16, -0.06, -0.15, 0.1, -0.02, 0.18, 0.1, 0.13, 0.14, 0.05, 0.02, 0.04, -0.02, -0.08).p(0xd0303f, -0.24, 0.02, -0.22, 0.2, -0.04, 0.33, 0.14, 0.26, 0.09, 0.18, -0.04, 0.2, -0.14, 0.1), chest: (c) => { for (let i = 0; i < 4; i++) c.l(0.02, 0x7a4416, -0.16, 0.3 + i * 0.16, 0.16, 0.3 + i * 0.16); c.p(0xd0303f, -0.19, 1.03, -0.05, 1.03, -0.13, 0.05, -0.24, 0.1); belt(c, 0x7a4416); } },
    { top: 0x4a2a6a, sleeve: 0x6a4a9a, leg: 0x2a1a3a, coat: 0.18, hat: (h) => h.p(0x4a2a6a, -0.17, 0.05, -0.18, 0.15, -0.02, 0.19, 0.14, 0.13, 0.15, 0.05).l(0.03, 0xf4f1e8, 0.02, 0.15, -0.14, 0.27, -0.28, 0.17), chest: (c) => { c.p(0xffffff, -0.15, 1.09, 0.19, 1.07, 0.21, 0.96, -0.17, 0.97); for (const u of [-0.12, -0.05, 0.02, 0.09]) c.l(0.02, 0x8a6ac0, u, 0.92, u + 0.02, 0.1); belt(c, 0x2a1a3a); }, face: (h) => beard(h, 0x5a3a20, -0.02) },
  ],
};
export const castWear = (play: Play, look: Kind, id: number): Outfit => keep('cast' + play + look + (id % 12), () => {
  const o = guardWear(look, id), q = PART[play][id % 2], [tone, h] = looksOf(id); return { ...o, masked: false, skin: wear({ top: q.top, sleeve: q.sleeve, leg: q.leg, boot: 0x2a1c1a, tone, bulk: o.skin.bulk }), hair: h, coat: q.coat, hat: q.hat, loose: true, under: (p) => hair.short(p, h), chest: q.chest, face: q.face };
});
export const copWear = (id: number, vest = true) => keep('cop' + (id % 12) + vest, () => cop(id, TONES[(id * 5 + 1) % 6], HAIRS[(id * 2 + 1) % 5], vest));
/** What he had on underneath. */
export const barely = (o: Outfit, k: string, id: number): Outfit => keep('bare' + k + (id % 12), () => {
  const t = o.skin.head, s = [0xf1ede2, 0xbfe0ff, 0xffd1dc, 0xd8f0c4][id % 4], q = [0xd0323f, 0x2f6fd8, 0xd0323f, 0x2f8f46][id % 4];
  return { ...o, coat: undefined, skin: { ...o.skin, near: t, far: dark(t, 0.28), body: WHITE, leg: t, legFar: dark(t, 0.28), boot: 0x2a2738, hand: t, bare: true, bulk: Math.min(o.skin.bulk, 1.15) },
    hat: undefined, under: o.under ?? ((h) => hair.short(h, o.hair)), chest: (c) => { c.p(t, -0.13, 1.04, 0.16, 1.02, 0.17, 0.86, 0.09, 0.74, 0.0, 0.8, -0.05, 0.98).l(0.03, WHITE, 0.02, 1.0, 0.03, 0.8).p(s, -0.18, -0.2, -0.165, 0.15, 0.165, 0.15, 0.2, -0.2, 0.05, -0.2, 0.01, -0.1, -0.03, -0.2).l(0.035, dark(s, 0.3), -0.165, 0.15, 0.165, 0.15); for (const [u, v] of [[-0.1, 0.05], [0.02, 0.02], [0.12, 0.07], [-0.08, -0.12], [0.12, -0.1]]) c.c(u, v, 0.022, q); } };
});
/** Whoever's following you. They all go to the same shop for the coat. */
const MACS: { top: number; hat: On; face: On; hair: number }[] = [
  { top: 0x8a8462, hair: 0x5a3a20, hat: (q) => q.p(0x4a3524, -0.27, 0.035, -0.14, 0.075, 0.15, 0.075, 0.28, 0.02, 0.26, -0.002, -0.24, 0.005).p(0x6a4d34, -0.15, 0.06, -0.135, 0.2, -0.05, 0.225, 0.0, 0.195, 0.07, 0.22, 0.14, 0.185, 0.15, 0.06).p(0x2a1c12, -0.148, 0.07, 0.15, 0.07, 0.148, 0.108, -0.144, 0.108), face: (q) => shades(q) },
  { top: 0x74797f, hair: 0x14121a, hat: (q) => q.p(0x14121a, -0.2, 0.03, 0.22, 0.03, 0.235, 0.065, -0.215, 0.065).p(0x24202c, -0.15, 0.06, -0.145, 0.16, -0.07, 0.235, 0.05, 0.24, 0.13, 0.17, 0.145, 0.06).p(0x4a4456, -0.11, 0.15, -0.05, 0.215, 0.02, 0.222, -0.05, 0.16), face: (q) => { shades(q); moustache(q, 0x14121a, 0.02); } },
  { top: 0x6a7250, hair: 0x6a6764, hat: (q) => q.p(0x59606c, -0.16, 0.04, -0.17, 0.13, -0.05, 0.19, 0.1, 0.15, 0.2, 0.06, 0.24, 0.03, 0.1, 0.045).p(0x747c8a, -0.12, 0.13, -0.04, 0.17, 0.08, 0.135, 0.0, 0.12), face: (q) => { shades(q); beard(q, 0x6a6764); } },
  { top: 0x84705a, hair: 0x2a1a12, hat: (q) => q.p(0x8a5a3a, -0.17, 0.02, -0.2, -0.09, -0.12, -0.08, -0.1, 0.03).p(0xa87048, -0.2, 0.05, -0.12, 0.17, 0.0, 0.215, 0.1, 0.17, 0.24, 0.03, 0.1, 0.05, -0.1, 0.045).c(0.0, 0.215, 0.025, 0x5a3a20).l(0.014, 0x5a3a20, -0.15, 0.09, 0.1, 0.13), face: (q) => { shades(q); q.l(0.026, 0x4a2c18, 0.115, -0.085, 0.2, -0.13, 0.21, -0.1); } },
  { top: 0x8a8462, hair: 0x14121a, hat: (q) => q.p(0x2c3a4a, -0.27, 0.035, -0.14, 0.075, 0.15, 0.075, 0.28, 0.02, 0.26, -0.002, -0.24, 0.005).p(0x3f5266, -0.15, 0.06, -0.135, 0.2, -0.05, 0.225, 0.0, 0.195, 0.07, 0.22, 0.14, 0.185, 0.15, 0.06).p(0x16202c, -0.148, 0.07, 0.15, 0.07, 0.148, 0.108, -0.144, 0.108), face: (q) => { q.o(0.075, 0.015, 0.045, 0.02, INK).l(0.014, INK, -0.06, 0.02, 0.03, 0.018).p(0xf0b48a, 0.1, 0.02, 0.225, -0.035, 0.2, -0.065, 0.1, -0.05); moustache(q, INK, 0.03); } },
];
export const macWear = (n: number): Outfit => { const k = ((n % 5) + 5) % 5, m = MACS[k], tone = TONES[(k * 2 + 1) % 6]; return keep('mac' + k, () => ({
  skin: wear({ top: m.top, sleeve: dark(m.top, 0.1), leg: 0x2c2a34, boot: 0x17151f, tone, bulk: 1.16, hand: 0x3a2a24 }), hair: m.hair, coat: 0.7, loose: true, hat: m.hat, face: m.face,
  chest: (c) => { c.p(0xe9e2d2, 0.05, 1.02, 0.14, 1.0, 0.16, 0.82, 0.09, 0.84).p(0x2a2433, 0.1, 0.98, 0.14, 0.97, 0.155, 0.84, 0.12, 0.84).p(dark(m.top, 0.28), -0.02, 1.02, 0.06, 1.04, 0.15, 0.6, 0.08, 0.74).p(dark(m.top, 0.16), -0.15, 1.08, -0.04, 1.1, 0.03, 0.98, -0.14, 0.94); for (const v of [0.58, 0.36, 0.16]) c.c(0.13, v, 0.017, 0x2a2018).c(0.05, v, 0.017, 0x2a2018); belt(c, dark(m.top, 0.42), 0xb9b2a0); },
})); };
/** What he's hiding behind, and what he's carrying it as when he isn't. */
export function newspaper(g: Graphics, X: number, Y: number, f: number, t: number, open: boolean) {
  const P = (...l: number[]) => { const o: number[] = []; for (let i = 0; i < l.length; i += 2) o.push(X + l[i] * f * S, Y - l[i + 1] * S); return o; };
  if (!open) { g.poly(P(-0.16, -0.035, 0.2, 0.0, 0.2, 0.075, -0.16, 0.04)).fill(0xe8e2d2).poly(P(-0.16, -0.035, 0.2, 0.0, 0.2, 0.022, -0.16, -0.012)).fill(0xb8b2a2); g.moveTo(...(P(-0.08, 0.02) as [number, number])).lineTo(...(P(0.12, 0.04) as [number, number])).stroke({ width: 2, color: 0x6a665c }); return; }
  const b = Math.sin(t * 1.3) * 0.008; g.poly(P(-0.05, -0.22, 0.13, -0.3 + b, 0.13, 0.24 + b, -0.05, 0.27)).fill(0xcfc8b6).poly(P(0.13, -0.3 + b, 0.4, -0.24, 0.4, 0.27, 0.13, 0.24 + b)).fill(0xf1ead9);
  g.poly(P(0.16, 0.2, 0.37, 0.225, 0.37, 0.165, 0.16, 0.14)).fill(0x2a2733); for (let i = 0; i < 4; i++) g.moveTo(...(P(0.165, -0.06 - i * 0.05) as [number, number])).lineTo(...(P(i === 3 ? 0.27 : 0.365, -0.045 - i * 0.045) as [number, number])); g.stroke({ width: 2.2, color: 0x8a8578 });
  for (const u of [0.215, 0.315]) { g.ellipse(...(P(u, 0.055) as [number, number]), 0.034 * S, 0.042 * S).fill(0x14111b); g.circle(...(P(u + 0.008 + Math.sin(t * 0.7) * 0.008, 0.052) as [number, number]), 0.017 * S).fill(0xffffff); } // he's thought of everything
}
/** `who`: what he's called, if he's only running a gang. */
export const bossWear = (v?: FoeId | null, who = ''): Outfit => (v ? FOE[v] : LEADERS[who] ?? BOSS);

// ---- Everybody else ----
interface Folk { top: number; sleeve?: number; leg?: number; boot?: number; tone: number; hair: number; cut?: Hair; hand?: number; bare?: boolean; bulk?: number; coat?: number; hat?: On; face?: On; chest?: On }
const lanyard = (c: Pin, col = 0x3f7fd0) => c.l(0.016, col, 0.0, 1.0, 0.09, 0.55).p(0xffffff, 0.045, 0.56, 0.125, 0.54, 0.125, 0.4, 0.045, 0.42);
const apron = (c: Pin, col: number) => c.p(col, 0.0, 0.8, 0.165, 0.8, 0.175, -0.1, -0.04, -0.1).l(0.02, col, 0.03, 0.8, 0.0, 1.0);
const necklace = (c: Pin, col: number) => { for (const [u, v] of [[0.03, 0.97], [0.075, 0.92], [0.12, 0.9]]) c.c(u, v, 0.02, col); };
const cardy = (c: Pin, col: number, under = WHITE) => c.p(under, 0.04, 1.01, 0.15, 1.0, 0.175, 0.2, 0.11, 0.2).l(0.022, dark(col, 0.25), 0.07, 0.98, 0.11, 0.2);
/** Whoever happened to be in. They're dressed for where they were, not for this. */
const FOLK: Record<string, Folk> = {
  curlers: { top: 0xf0a8c0, leg: 0xf0a8c0, boot: 0xff7aa8, tone: 0xf0c8a6, hair: 0xb07a4a, coat: 0.42, chest: (c) => c.p(0xffffff, 0.02, 1.02, 0.14, 1.0, 0.17, 0.5, 0.1, 0.55).l(0.035, 0xffffff, -0.14, 0.12, 0.15, 0.12), hat: (h) => { for (const [u, v] of [[-0.13, 0.07], [-0.07, 0.135], [0.01, 0.155], [0.08, 0.125]]) h.c(u, v, 0.045, 0xff7aa8).c(u, v, 0.018, 0xc94f7a); } },
  student: { top: 0x6fcf97, leg: 0x4f6ea8, boot: 0xffffff, tone: 0x7d4e34, hair: 0x14121a, cut: 'curls', face: (h) => h.l(0.026, 0xe5484d, -0.05, 0.03, -0.06, 0.17).c(-0.035, -0.005, 0.05, 0xe5484d), chest: (c) => c.p(0x4fae78, -0.17, 1.05, -0.02, 1.03, -0.08, 0.8, -0.18, 0.8).l(0.014, 0xffffff, 0.08, 0.96, 0.09, 0.78) },
  pyjamas: { top: 0xa9c8f4, leg: 0xa9c8f4, boot: 0x8a5a3c, tone: 0xe8b894, hair: 0xb9bcc6, cut: 'tufts', chest: (c) => { for (let i = 0; i < 4; i++) c.l(0.018, 0x6f94cf, -0.14, 0.15 + i * 0.22, 0.15, 0.15 + i * 0.22); }, face: (h) => moustache(h, 0xb9bcc6) },
  teller: { top: 0xf4f6fb, leg: 0x35435e, tone: 0xc98f6d, hair: 0x2a1a12, cut: 'slick', chest: (c) => { c.p(0x4a5f86, -0.17, 0.95, -0.06, 0.98, 0.09, 0.62, 0.11, 0.05, -0.17, 0.05); c.p(0xb8323f, 0.1, 0.96, 0.15, 0.96, 0.18, 0.66, 0.14, 0.58, 0.12, 0.66); }, face: (h) => specs(h) },
  banker: { top: 0x9fb0cc, sleeve: 0x8fa1bf, leg: 0x6f7f9c, tone: 0xe8b894, hair: 0xb9bcc6, cut: 'tufts', bulk: 1.12, coat: 0.2, chest: (c) => { shirt(c, 0xe0902a); for (const u of [-0.12, -0.06, 0.0]) c.l(0.01, 0xd6dff0, u, 0.96, u, 0.02); c.c(-0.05, 0.8, 0.026, 0xff6f8a); } },
  shopper: { top: 0xf2c0a2, leg: 0xb05a6a, tone: 0xf0c8a6, hair: 0x8a4a22, cut: 'bob', coat: 0.4, chest: (c) => necklace(c, 0xffffff) },
  packer: { top: 0xff9d48, sleeve: 0x7f94b8, leg: 0x4a5a7a, tone: 0xa86c48, hair: 0x14121a, chest: (c) => c.p(0xeef2f8, -0.17, 0.28, 0.17, 0.28, 0.17, 0.42, -0.17, 0.42).l(0.05, 0xeef2f8, -0.08, 0.98, -0.08, 0.4), hat: (h) => h.p(0x6f86b8, -0.15, 0.04, -0.15, 0.15, -0.03, 0.2, 0.1, 0.17, 0.14, 0.05).p(0x55699c, 0.02, 0.04, 0.24, 0.02, 0.22, 0.065, 0.06, 0.085) },
  clerk: { top: 0xd6e8c4, leg: 0x6a7a5a, tone: 0xe8b894, hair: 0x5a3a20, cut: 'bun', chest: (c) => { lanyard(c, 0xe5484d); }, face: (h) => specs(h, 0x8a3a5a) },
  office: { top: 0xdfeaff, leg: 0x4a5678, tone: 0xd9a07c, hair: 0x2a1a12, chest: (c) => { c.p(0x3f9f92, 0.1, 0.98, 0.15, 0.98, 0.182, 0.62, 0.15, 0.52, 0.12, 0.62); lanyard(c, 0x7a4fb0); } },
  manager: { top: 0xb48ad6, sleeve: 0xa67cc9, leg: 0x7d5a9f, tone: 0x7d4e34, hair: 0x14121a, cut: 'curls', coat: 0.16, chest: (c) => { shirt(c); lapel(c, 0x8f68b3); necklace(c, GOLD); } },
  it: { top: 0x8fd0c8, bare: true, leg: 0x5a6a8a, tone: 0xe8b894, hair: 0x8a4a22, cut: 'long', bulk: 1.15, chest: (c) => c.c(0.06, 0.62, 0.075, 0xffffff).c(0.06, 0.62, 0.035, 0xe5484d), face: (h) => { beard(h, 0x8a4a22, 0.05); specs(h); } },
  butler: { top: 0x4c5266, sleeve: 0x434960, leg: 0x3a4054, tone: 0xf0c8a6, hair: 0xdfe0e8, cut: 'tufts', hand: 0xffffff, coat: 0.3, chest: (c) => { c.p(0xffffff, 0.0, 1.02, 0.155, 1.0, 0.185, 0.2, 0.08, 0.2).p(INK, 0.09, 0.98, 0.16, 1.0, 0.16, 0.9, 0.09, 0.92); } },
  chef: { top: 0xffffff, leg: 0x8fa1bf, tone: 0xe8b894, hair: 0x14121a, bulk: 1.15, chest: (c) => { for (let i = 0; i < 3; i++) c.c(0.06, 0.3 + i * 0.2, 0.017, 0x35435e).c(0.12, 0.3 + i * 0.2, 0.017, 0x35435e); c.p(RED, -0.02, 1.04, 0.14, 1.02, 0.12, 0.9); }, hat: (h) => h.p(0xffffff, -0.13, 0.06, -0.14, 0.2, 0.13, 0.22, 0.13, 0.07).c(-0.1, 0.25, 0.085, 0xffffff).c(0.0, 0.29, 0.095, 0xffffff).c(0.1, 0.25, 0.08, 0xffffff).p(0xd9e0ee, -0.13, 0.06, 0.13, 0.07, 0.13, 0.105, -0.13, 0.1), face: (h) => h.l(0.018, 0x14121a, 0.1, -0.055, 0.14, -0.062, 0.165, -0.035).l(0.018, 0x14121a, 0.09, -0.055, 0.06, -0.066) },
  lady: { top: 0xe58ab4, sleeve: 0xf0c8a6, leg: 0xe58ab4, boot: 0xc25a88, tone: 0xf0c8a6, hair: 0xf0d27a, cut: 'bun', coat: 0.62, chest: (c) => necklace(c, 0xffffff), face: (h) => h.l(0.02, RED, 0.078, -0.076, 0.116, -0.074).c(-0.032, -0.055, 0.018, 0xffffff) },
  guide: { top: 0x7fb4d6, sleeve: 0x6ea5c9, leg: 0x4a5f7a, tone: 0xa86c48, hair: 0x14121a, cut: 'bob', coat: 0.14, chest: (c) => { shirt(c); lapel(c, 0x5a90b4); c.p(GOLD, -0.1, 0.78, 0.0, 0.78, 0.0, 0.7, -0.1, 0.7); } },
  tourist: { top: 0xffd9a0, bare: true, leg: 0xb99a6a, boot: 0xf4f7ff, tone: 0xf2b49a, hair: 0xd8a85a, bulk: 1.1, chest: (c) => { for (const [u, v, k] of [[-0.1, 0.82, 0xff7a5a], [0.0, 0.5, 0x3fb8a6], [-0.1, 0.3, 0xff7a5a], [0.1, 0.25, 0x3fb8a6]]) c.c(u, v, 0.032, k); c.l(0.016, INK, -0.02, 1.0, 0.13, 0.62).p(0x2a3044, 0.07, 0.68, 0.19, 0.66, 0.19, 0.5, 0.07, 0.52).c(0.14, 0.59, 0.03, 0xaef0ff); }, hat: (h) => h.p(0xf4ecd6, -0.13, 0.06, -0.11, 0.18, 0.1, 0.18, 0.13, 0.06).p(0xd9ccaa, -0.24, 0.02, -0.14, 0.08, 0.14, 0.08, 0.24, 0.03, 0.14, 0.045, -0.14, 0.045) },
  professor: { top: 0xb89468, sleeve: 0xa88458, leg: 0x7a6a58, tone: 0xe8b894, hair: 0xe9eaf0, cut: 'curls', coat: 0.16, chest: (c) => { shirt(c); lapel(c, 0x94734c); c.p(0xb8323f, 0.07, 0.99, 0.165, 0.99, 0.165, 0.9, 0.12, 0.94, 0.07, 0.9); }, face: (h) => { specs(h); beard(h, 0xe9eaf0); } },
  barman: { top: 0xf4f6fb, leg: 0x4a4458, tone: 0xc98f6d, hair: 0x14121a, cut: 'slick', chest: (c) => c.p(0x8a3a6a, -0.17, 0.95, -0.07, 0.98, 0.09, 0.62, 0.11, 0.05, -0.17, 0.05).p(INK, 0.08, 0.98, 0.16, 1.0, 0.16, 0.9, 0.08, 0.92), face: (h) => moustache(h, 0x14121a) },
  dancer: { top: 0xb0a4ff, sleeve: 0x7d4e34, leg: 0xb0a4ff, boot: 0xffffff, tone: 0x7d4e34, hair: 0x2a1a12, cut: 'curls', coat: 0.24, chest: (c, _i, t) => { for (let i = 0; i < 7; i++) c.c(-0.11 + ((i * 7) % 5) * 0.06, 0.12 + i * 0.12, 0.018, 0xffffff, 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i * 2))); }, face: (h) => h.c(-0.032, -0.06, 0.026, GOLD) },
  dj: { top: 0x8fe0ff, bare: true, leg: 0x55618a, boot: 0xffffff, tone: 0xe8b894, hair: 0xff6fb0, chest: (c) => c.p(0xffffff, 0.02, 0.75, 0.12, 0.75, 0.05, 0.55, 0.13, 0.55, 0.04, 0.28, 0.06, 0.48, 0.0, 0.48), face: (h) => { h.l(0.028, INK, -0.04, 0.03, -0.05, 0.17).c(-0.03, -0.005, 0.055, INK); shades(h); } },
  nurse: { top: 0x7fd0e0, bare: true, leg: 0x6fc0d0, boot: 0xffffff, tone: 0xa86c48, hair: 0x14121a, cut: 'bun', chest: (c) => c.p(0xa9e4f0, 0.05, 1.02, 0.15, 1.0, 0.13, 0.82).c(-0.06, 0.74, 0.034, 0xffffff).l(0.014, RED, -0.078, 0.74, -0.042, 0.74).l(0.014, RED, -0.06, 0.7, -0.06, 0.78) },
  doctor: { top: 0xffffff, sleeve: 0xf0f4fa, leg: 0x6a7a94, tone: 0x7d4e34, hair: 0x6a6764, coat: 0.44, chest: (c) => { c.p(0x9cc4ea, 0.04, 1.01, 0.15, 1.0, 0.17, 0.6, 0.1, 0.66); lapel(c, 0xd9e0ee); c.l(0.022, 0x3a4460, 0.0, 1.0, 0.09, 0.62).o(0.1, 0.56, 0.026, 0.014, 0xaab6cf); }, face: (h) => specs(h) },
  patient: { top: 0xc7e6d8, bare: true, sleeve: 0xc7e6d8, leg: 0xe8b894, boot: 0xe8b894, tone: 0xe8b894, hair: 0x5a3a20, coat: 0.36, chest: (c) => { for (const [u, v] of [[-0.1, 0.8], [0.04, 0.62], [-0.08, 0.38], [0.08, 0.24]]) c.c(u, v, 0.017, 0x6fae94); }, hat: (h) => h.p(0xffffff, -0.15, 0.02, -0.15, 0.09, 0.0, 0.135, 0.13, 0.1, 0.13, 0.05, 0.0, 0.075).c(0.07, 0.09, 0.022, 0xe5484d, 0.7) },
  conductor: { top: 0x5a86b8, sleeve: 0x4c76a6, leg: 0x3f5a80, tone: 0xe8b894, hair: 0x6a6764, coat: 0.14, chest: (c) => { shirt(c, 0xb8323f); lapel(c, 0x3f6694); for (const v of [0.45, 0.28, 0.11]) c.c(0.09, v, 0.016, GOLD); }, hat: (h) => h.p(0x4c76a6, -0.15, 0.05, -0.17, 0.17, 0.0, 0.2, 0.16, 0.16, 0.14, 0.05).p(0x8a2f3a, -0.15, 0.05, 0.14, 0.05, 0.143, 0.09, -0.155, 0.09).p(INK, 0.04, 0.05, 0.23, 0.01, 0.2, 0.055, 0.08, 0.075).c(0.1, 0.125, 0.022, GOLD), face: (h) => moustache(h, 0x6a6764, 0.02) },
  commuter: { top: 0xd9c79a, leg: 0x55618a, tone: 0xc98f6d, hair: 0x2a1a12, coat: 0.46, chest: (c) => { c.p(0x3f8f63, -0.06, 1.05, 0.14, 1.03, 0.13, 0.86, 0.02, 0.84).p(0x3f8f63, 0.05, 0.9, 0.12, 0.9, 0.11, 0.45, 0.04, 0.45); belt(c, 0xb39f70, 0x7a6a44); } },
  granny: { top: 0xc7a6e0, leg: 0x8f7aa8, boot: 0x6a4a5a, tone: 0xf0c8a6, hair: 0xe6e8f0, cut: 'curls', bulk: 0.95, coat: 0.44, chest: (c) => { cardy(c, 0xc7a6e0); necklace(c, 0xffffff); }, face: (h) => specs(h, 0xb8323f) },
  builder: { top: 0xff9a3a, sleeve: 0xd9e0ee, leg: 0x6f86b0, boot: 0xa8743c, tone: 0xd9a07c, hair: 0x5a3a20, bulk: 1.12, chest: (c) => c.p(0xf4f7ff, -0.17, 0.3, 0.17, 0.3, 0.17, 0.44, -0.17, 0.44).l(0.05, 0xf4f7ff, -0.09, 0.98, -0.09, 0.42), hat: (h) => h.p(0xffffff, -0.155, 0.05, -0.14, 0.17, -0.04, 0.24, 0.06, 0.235, 0.14, 0.16, 0.155, 0.05).p(0xc9d3e6, -0.18, 0.03, 0.235, 0.03, 0.22, 0.07, -0.17, 0.07).p(0xd9e2f2, -0.02, 0.07, 0.03, 0.07, 0.03, 0.245, -0.02, 0.245), face: (h) => beard(h, 0x5a3a20) },
  architect: { top: 0xf4f6fb, leg: 0x7f8ba4, tone: 0xa86c48, hair: 0x14121a, cut: 'bun', chest: (c) => c.p(0xff9a3a, -0.17, 0.98, -0.04, 0.99, 0.02, 0.05, -0.17, 0.05).p(0xf4f7ff, -0.17, 0.3, 0.0, 0.3, -0.01, 0.42, -0.17, 0.42).p(0xff9a3a, 0.14, 0.98, 0.17, 0.96, 0.17, 0.05, 0.14, 0.05), hat: (h) => h.p(0xffffff, -0.155, 0.05, -0.14, 0.17, -0.04, 0.24, 0.06, 0.235, 0.14, 0.16, 0.155, 0.05).p(0xc9d3e6, -0.18, 0.03, 0.235, 0.03, 0.22, 0.07, -0.17, 0.07) },
  fisher: { top: 0x6fa0cc, leg: 0xf2c94c, boot: 0x3f7f5a, tone: 0xd98f6d, hair: 0xe9eaf0, bulk: 1.12, chest: (c) => { for (let i = 0; i < 4; i++) c.l(0.02, 0x5588b4, -0.15, 0.2 + i * 0.2, 0.15, 0.2 + i * 0.2); c.p(0xf2c94c, -0.1, 0.55, 0.16, 0.55, 0.17, 0.0, -0.17, 0.0).l(0.045, 0xf2c94c, -0.06, 0.55, -0.1, 0.98); }, hat: (h) => h.p(0xe0604a, -0.15, 0.04, -0.15, 0.16, -0.04, 0.23, 0.08, 0.19, 0.14, 0.06).p(0xc24a36, -0.155, 0.03, 0.145, 0.045, 0.145, 0.095, -0.155, 0.08).c(-0.04, 0.26, 0.05, 0xf4f1e8), face: (h) => beard(h, 0xe9eaf0, 0.03) },
  docker: { top: 0xb8c4d8, bare: true, leg: 0x6a7694, boot: 0x4a3226, tone: 0x7d4e34, hair: 0x14121a, bulk: 1.18, chest: (c) => { for (let i = 0; i < 5; i++) c.p(0x4a6aa0, -0.17, 0.1 + i * 0.18, 0.165, 0.1 + i * 0.18, 0.166, 0.17 + i * 0.18, -0.17, 0.17 + i * 0.18); }, hat: (h) => h.p(0x4a5678, -0.145, 0.03, -0.14, 0.13, -0.03, 0.175, 0.08, 0.145, 0.135, 0.06) },
  clown: { top: 0xffd9ec, sleeve: 0x7fd0ff, leg: 0xff8a5a, boot: 0xe5484d, tone: 0xfdf4ee, hair: 0xff6a3a, cut: 'curls', bulk: 1.1, hand: 0xffffff, chest: (c) => { for (const [u, v, k] of [[0.06, 0.72, 0xe5484d], [0.07, 0.48, 0x3f7fd0], [0.08, 0.24, 0xe5484d]]) c.c(u, v, 0.045, k); for (let i = 0; i < 6; i++) c.c(-0.12 + i * 0.05, 1.02, 0.045, i % 2 ? 0xffffff : 0x7fd0ff); }, face: (h) => h.c(0.15, -0.012, 0.048, 0xe5304a).c(0.07, 0.014, 0.048, 0x3f7fd0, 0.45).l(0.03, 0xe5304a, 0.05, -0.075, 0.09, -0.1, 0.125, -0.075) },
  vendor: { top: 0xffffff, bare: true, leg: 0xd05a6a, boot: 0xffffff, tone: 0xc98f6d, hair: 0x5a3a20, cut: 'tail', chest: (c) => { for (let i = 0; i < 4; i++) c.p(0xff7a8a, -0.17 + i * 0.09, 0.02, -0.125 + i * 0.09, 0.02, -0.125 + i * 0.09, 1.0, -0.17 + i * 0.09, 1.0); apron(c, 0xffffff); }, hat: (h) => h.p(0xffffff, -0.12, 0.11, -0.13, 0.2, 0.11, 0.22, 0.12, 0.12).p(0xff7a8a, -0.12, 0.11, 0.12, 0.12, 0.12, 0.15, -0.123, 0.14) },
  strongman: { top: 0xe5604a, sleeve: 0xe8b894, leg: 0xe8b894, boot: 0x5a3422, tone: 0xe8b894, hair: 0x14121a, cut: 'slick', bulk: 1.4, chest: (c) => { c.p(0xe8b894, -0.17, 1.05, 0.0, 1.02, 0.08, 0.72, -0.05, 0.62, -0.17, 0.7); for (let i = 0; i < 3; i++) c.l(0.03, 0xf4f1e8, -0.15, 0.12 + i * 0.17, 0.15, 0.12 + i * 0.17); belt(c, 0x5a3422); }, face: (h) => h.l(0.024, 0x14121a, 0.1, -0.058, 0.15, -0.066, 0.18, -0.03).l(0.024, 0x14121a, 0.09, -0.058, 0.05, -0.068, 0.03, -0.04) },
  // ---- a theatre: who works there, and then who's in it
  ballerina: { top: 0xffd0e4, sleeve: 0xe8b894, leg: 0xffdcec, boot: 0xff9ac0, tone: 0xe8b894, hair: 0x5a3a20, cut: 'bun', bulk: 0.9, chest: (c) => c.p(0xffb8d6, -0.34, 0.12, 0.36, 0.12, 0.28, -0.03, -0.27, -0.03).p(0xffffff, -0.3, 0.17, 0.32, 0.17, 0.35, 0.1, -0.33, 0.1), face: (h) => h.c(0.02, 0.13, 0.03, 0xff9ac0) },
  usher: { top: 0xc23a46, sleeve: 0xa92f3a, leg: 0x2a3050, tone: 0x7d4e34, hair: 0x14121a, chest: (c) => { for (const v of [0.85, 0.65, 0.45, 0.25]) c.c(0.06, v, 0.02, GOLD).c(0.13, v, 0.02, GOLD); c.l(0.03, GOLD, -0.16, 1.0, -0.04, 1.02); }, hat: (h) => h.p(0xc23a46, -0.12, 0.09, -0.125, 0.19, 0.07, 0.215, 0.09, 0.105).l(0.022, GOLD, -0.12, 0.105, 0.09, 0.12) },
  dresser: { top: 0x7fc4b8, leg: 0x4f6a80, tone: 0xf0c8a6, hair: 0x9a9aa6, cut: 'bun', coat: 0.36, chest: (c) => { apron(c, 0x35435e); c.l(0.032, 0xffd34d, -0.02, 0.5, 0.0, 1.02).l(0.032, 0xffd34d, 0.13, 0.42, 0.1, 1.0); }, face: (h) => specs(h, 0xb8323f) },
  understudy: { top: 0xf4f1e8, sleeve: 0xf4f1e8, leg: 0x7a5ac0, boot: 0x2a1a3a, tone: 0xc98f6d, hair: 0x8a4a22, cut: 'curls', chest: (c) => c.p(0x7a5ac0, -0.17, 0.95, -0.03, 0.98, 0.03, 0.05, -0.17, 0.05).p(0xffffff, -0.14, 1.08, 0.18, 1.06, 0.2, 0.96, -0.16, 0.97), face: (h) => h.p(0x2a1a12, 0.09, -0.05, 0.15, -0.04, 0.16, -0.085, 0.11, -0.07) },
  dame: { top: 0xff8a3a, sleeve: 0xff6aa0, leg: 0xffffff, boot: 0x7a3fd0, tone: 0xf0c8a6, hair: 0xb06ae0, coat: 0.62, bulk: 1.34, chest: (c) => { for (const [u, v] of [[-0.1, 0.75], [0.04, 0.58], [-0.08, 0.36], [0.09, 0.28], [-0.02, 0.1]]) c.c(u, v, 0.038, 0xffffff); c.p(0xffffff, -0.12, 1.06, 0.17, 1.03, 0.19, 0.9, 0.05, 0.86); }, hat: (h) => { h.p(0xb06ae0, -0.17, -0.04, -0.21, 0.16, -0.16, 0.42, -0.02, 0.52, 0.11, 0.42, 0.14, 0.12, 0.06, 0.06, -0.05, 0.03); for (const [u, v] of [[-0.16, 0.06], [-0.17, 0.2], [-0.12, 0.34], [0.0, 0.42], [0.08, 0.3], [0.1, 0.16]]) h.c(u, v, 0.055, 0xc88af0); h.p(0xffd34d, -0.1, 0.53, 0.07, 0.53, 0.04, 0.47, -0.07, 0.47).l(0.018, 0x5a3422, -0.015, 0.53, -0.015, 0.68).p(0xffffff, -0.005, 0.67, 0.07, 0.56, -0.005, 0.56); }, face: (h) => h.c(0.05, -0.045, 0.034, 0xff5a7a, 0.85).l(0.03, 0xd0203f, 0.1, -0.075, 0.135, -0.072).l(0.03, 0x3f9fe0, 0.05, 0.048, 0.1, 0.05) },
  hero2: { top: 0x3fae6a, sleeve: 0xf4f1e8, leg: 0xb8794a, boot: 0x6a4226, tone: 0xe8b894, hair: 0x8a4a22, cut: 'bob', coat: 0.16, chest: (c) => { belt(c, 0x6a4226); c.l(0.02, 0xffffff, 0.06, 0.98, 0.13, 0.7).l(0.02, 0xffffff, 0.14, 0.96, 0.07, 0.7); }, hat: (h) => h.p(0x2f8f56, -0.17, 0.05, -0.12, 0.17, 0.02, 0.22, 0.24, 0.05).p(0xe5304a, -0.1, 0.13, -0.2, 0.36, -0.06, 0.2) },
  soprano: { top: 0x8a3a6a, sleeve: 0xf0c8a6, leg: 0x8a3a6a, tone: 0xf0c8a6, hair: 0xf2cc5a, coat: 0.72, bulk: 1.38, chest: (c) => { c.p(0xe9b83a, -0.18, 1.0, 0.16, 1.0, 0.2, 0.55, 0.12, 0.42, -0.16, 0.44).c(0.1, 0.74, 0.075, 0xffe08a).c(-0.04, 0.74, 0.07, 0xffd65a); belt(c, 0x8a5a14); }, hat: (h, _i, t) => { const k = Math.sin(t * 5) * 0.012; h.p(0xf2cc5a, -0.1, -0.05, -0.2 + k, -0.2, -0.17 + k, -0.62, -0.1 + k, -0.62, -0.06, -0.2).p(0xe9b83a, -0.16, 0.03, -0.14, 0.15, 0.0, 0.21, 0.12, 0.13, 0.14, 0.04).p(0xfff3d8, -0.1, 0.12, -0.26, 0.2, -0.27, 0.4, -0.19, 0.27, -0.05, 0.18).p(0xfff3d8, 0.06, 0.14, 0.2, 0.22, 0.24, 0.41, 0.14, 0.29, 0.01, 0.2).l(0.025, 0x8a5a14, -0.155, 0.045, 0.138, 0.055); } },
  tenor: { top: 0x3a3f7a, sleeve: 0xe9ecf6, leg: 0x2a2f5a, boot: 0x14121a, tone: 0xd9a07c, hair: 0x14121a, cut: 'curls', bulk: 1.2, coat: 0.3, chest: (c) => c.p(RED, -0.17, 0.98, -0.06, 1.0, 0.16, 0.3, 0.13, 0.16, 0.05, 0.2).c(-0.06, 0.6, 0.035, GOLD), face: (h) => { moustache(h, 0x14121a, 0.02); beard(h, 0x14121a, -0.03); } },
  // ---- a prison: the ones who are meant to have the keys
  warder: { top: 0xe9ecf6, leg: 0x1f2538, tone: 0xc98f6d, hair: 0x2a1a12, chest: (c) => { shirt(c, 0x14121a, 0xe9ecf6); belt(c, 0x14121a, 0xc9d3e6); c.l(0.05, 0x1f2538, -0.16, 1.02, -0.04, 1.04).l(0.02, 0xc9d3e6, -0.1, 0.05, -0.14, -0.14).c(-0.14, -0.18, 0.04, GOLD).l(0.018, GOLD, -0.14, -0.2, -0.1, -0.3); }, hat: (h) => h.p(0x1f2538, -0.15, 0.08, -0.18, 0.17, 0.02, 0.24, 0.17, 0.17, 0.13, 0.08).p(0x14121a, 0.08, 0.09, 0.2, 0.05, 0.13, 0.05, 0.05, 0.07).c(0.09, 0.14, 0.022, 0xc9d3e6) },
  warder2: { top: 0x2f3a5a, leg: 0x1f2538, tone: 0x8a5a3c, hair: 0x14121a, cut: 'bun', chest: (c) => { for (const v of [0.8, 0.6, 0.4]) c.l(0.014, 0x232c46, -0.16, v, 0.16, v); c.p(0xc9d3e6, 0.04, 0.88, 0.12, 0.88, 0.12, 0.8, 0.04, 0.8); belt(c, 0x14121a, 0xc9d3e6); c.l(0.02, 0xc9d3e6, -0.1, 0.05, -0.14, -0.14).c(-0.14, -0.18, 0.04, GOLD); } },
  governor: { top: 0x5a5262, leg: 0x3f3a4a, tone: 0xf0c8a6, hair: 0xc9ccd6, cut: 'slick', coat: 0.16, chest: (c) => { shirt(c, 0x7a2436); lapel(c, 0x463f50); }, face: (h) => specs(h, 0x8a6a2c) },
  chaplain: { top: 0x23232c, leg: 0x23232c, tone: 0xd9a07c, hair: 0xb9bcc6, cut: 'tufts', bulk: 1.1, chest: (c) => c.p(0xffffff, 0.06, 1.05, 0.14, 1.04, 0.14, 0.99, 0.07, 1.0).l(0.024, GOLD, 0.02, 0.98, 0.11, 0.64).l(0.03, GOLD, 0.11, 0.66, 0.12, 0.5).l(0.03, GOLD, 0.07, 0.6, 0.16, 0.6) },
  keeper: { top: 0x7a8a4a, leg: 0x5a5a38, boot: 0x2a4a34, tone: 0xd9a07c, hair: 0x5a3a20, cut: 'bob', chest: (c) => { belt(c, 0x3a2a1c); c.p(0xf1ead9, 0.03, 0.9, 0.13, 0.9, 0.13, 0.82, 0.03, 0.82).l(0.02, 0x5a6a34, -0.03, 1.04, 0, 0.12); }, hat: (h) => h.p(0xb89a5a, -0.27, 0.05, -0.13, 0.08, -0.11, 0.19, 0.02, 0.22, 0.12, 0.17, 0.13, 0.08, 0.27, 0.04, 0.0, 0.02).p(0x5a3a20, -0.125, 0.1, -0.12, 0.13, 0.125, 0.12, 0.13, 0.085) },
  mascot: { top: 0xe0802c, leg: 0xe0802c, boot: 0xf1e2c6, tone: 0xf0c8a6, hair: 0x8a4a22, bulk: 1.2, chest: (c) => { c.p(0xf1e2c6, 0.02, 0.95, 0.17, 0.95, 0.19, 0.1, 0.0, 0.1); for (const v of [0.85, 0.62, 0.39]) c.l(0.05, 0x2a1a14, -0.2, v, -0.04, v - 0.05); }, hat: (h) => h.p(0xe0802c, -0.17, -0.06, -0.19, 0.08, -0.14, 0.2, 0.0, 0.25, 0.13, 0.18, 0.15, 0.08, 0.03, 0.09, -0.05, 0.02, -0.07, -0.1).c(-0.13, 0.23, 0.055, 0xe0802c).c(-0.13, 0.23, 0.03, 0xf1e2c6).c(0.07, 0.25, 0.05, 0xe0802c).c(0.07, 0.25, 0.027, 0xf1e2c6).l(0.025, 0x2a1a14, -0.04, 0.24, -0.02, 0.17).l(0.025, 0x2a1a14, 0.02, 0.24, 0.02, 0.17) },
  detective: { top: 0x9a7a50, leg: 0x6a5438, tone: 0xe8b894, hair: 0x5a3a20, coat: 0.34, chest: (c) => { c.p(0x7f6340, -0.18, 1.0, 0.13, 1.0, 0.18, 0.55, -0.19, 0.5); for (let i = 0; i < 3; i++) c.l(0.012, 0xc9a873, -0.12 + i * 0.1, 0.98, -0.13 + i * 0.1, 0.05); }, hat: (h) => h.p(0x9a7a50, -0.15, 0.05, -0.13, 0.17, 0.0, 0.205, 0.12, 0.13, 0.135, 0.05).p(0x7f6340, 0.09, 0.05, 0.25, 0.015, 0.22, 0.06, 0.1, 0.1).p(0x7f6340, -0.11, 0.06, -0.26, 0.0, -0.24, 0.05, -0.12, 0.1).c(-0.005, 0.215, 0.022, 0x5a4426), face: (h) => { moustache(h, 0x5a3a20, 0.02); h.l(0.02, 0x3a2416, 0.12, -0.075, 0.22, -0.12).p(0x3a2416, 0.2, -0.09, 0.26, -0.085, 0.25, -0.15, 0.2, -0.15); } },
  maid: { top: 0x23263a, leg: 0x23263a, tone: 0xf0c8a6, hair: 0x8a4a22, cut: 'bun', coat: 0.44, bulk: 0.95, chest: (c) => { c.p(0xffffff, 0.0, 0.85, 0.16, 0.85, 0.18, -0.3, -0.05, -0.3).p(0xffffff, 0.02, 1.04, 0.14, 1.02, 0.12, 0.94, 0.04, 0.94); }, hat: (h) => h.p(0xffffff, -0.13, 0.1, -0.1, 0.19, 0.03, 0.21, 0.1, 0.12) },
  colonel: { top: 0xc23a46, leg: 0x23263a, tone: 0xf0b494, hair: 0xe9eaf0, cut: 'tufts', bulk: 1.18, chest: (c) => { for (const [v, k] of [[0.8, GOLD], [0.72, 0xd9dee6], [0.64, GOLD]] as const) c.c(-0.08, v, 0.024, k); belt(c, 0xf4f1e8); c.l(0.03, 0xf4f1e8, -0.14, 0.98, 0.12, 0.1); }, face: (h) => { moustache(h, 0xf4f1e8, 0.07); h.o(0.08, 0.012, 0.04, 0.012, GOLD); } },
  dane: { top: 0x24263a, sleeve: 0x2f3250, leg: 0x1c1e30, boot: 0x14121a, tone: 0xe8c4a8, hair: 0xe6c878, cut: 'bob', coat: 0.14, chest: (c) => c.p(0xffffff, -0.15, 1.09, 0.19, 1.07, 0.22, 0.95, 0.06, 0.88, -0.17, 0.95).l(0.022, GOLD, -0.08, 0.95, 0.06, 0.62).c(0.06, 0.6, 0.032, GOLD) },
  king: { top: 0x8a2436, leg: 0x4a1a2a, tone: 0xd9a07c, hair: 0xc9ccd6, cut: 'long', coat: 0.74, bulk: 1.25, chest: (c) => { c.p(0xf4f1e8, -0.19, 1.07, 0.17, 1.05, 0.2, 0.84, -0.2, 0.82); for (const [u, v] of [[-0.12, 0.95], [0.0, 0.9], [0.1, 0.97]]) c.l(0.022, INK, u, v, u, v - 0.04); c.l(0.045, 0xf4f1e8, 0.1, 0.84, 0.13, 0.0); }, hat: (h) => h.p(GOLD, -0.14, 0.09, -0.17, 0.25, -0.08, 0.18, -0.02, 0.29, 0.04, 0.18, 0.13, 0.24, 0.12, 0.09).c(-0.02, 0.13, 0.02, RED), face: (h) => beard(h, 0xc9ccd6, 0.1) },
};
/** Who was in when it happened, by the kind of place it is. */
const IN: Record<string, string[]> = {
  flats: ['curlers', 'student', 'pyjamas', 'granny'], bank: ['teller', 'banker', 'shopper', 'clerk'], depot: ['packer', 'clerk', 'docker', 'manager'], tower: ['office', 'manager', 'it', 'clerk'], house: ['butler', 'lady', 'chef', 'granny'],
  museum: ['guide', 'tourist', 'professor', 'student'], club: ['barman', 'dancer', 'dj', 'lady'], hospital: ['nurse', 'patient', 'doctor', 'pyjamas'], train: ['conductor', 'commuter', 'granny', 'student'], site: ['builder', 'architect', 'builder', 'manager'],
  docks: ['fisher', 'docker', 'packer', 'fisher'], fair: ['clown', 'vendor', 'strongman', 'dancer'], road: ['commuter', 'student', 'granny', 'tourist'], lord: ['pyjamas', 'granny', 'student', 'curlers'],
  prison: ['warder', 'warder2', 'governor', 'chaplain'], zoo: ['keeper', 'tourist', 'mascot', 'vendor'], blimp: ['lady', 'professor', 'tourist', 'chef'],
  theatre: ['usher', 'ballerina', 'dresser', 'understudy'], panto: ['dame', 'hero2'], opera: ['soprano', 'tenor'], mystery: ['detective', 'maid', 'colonel'], tragedy: ['dane', 'king'], fiddle: ['barman'],
};
/** Whoever's in the cells. They've all been issued the same thing, and they've all done something to it. */
const ORANGE = 0xe07a2c, number = (c: Pin) => { c.p(0xf1ead9, 0.02, 0.84, 0.14, 0.84, 0.15, 0.74, 0.02, 0.74); for (const u of [0.04, 0.075, 0.11]) c.l(0.012, INK, u, 0.82, u, 0.765); }, tattoo = (c: Pin) => c.l(0.02, 0x3a5a7c, -0.1, 0.7, -0.02, 0.62, -0.09, 0.55);
const LAGS: Folk[] = [
  { top: 0xe9e4d6, sleeve: 0xd9a07c, leg: ORANGE, boot: 0x2a1a14, tone: 0xd9a07c, hair: 0x2a1a12, cut: 'tufts', bulk: 1.5, chest: (c) => { tattoo(c); belt(c, 0xc0621c, 0xc0621c); c.p(ORANGE, -0.2, 0.12, 0.2, 0.12, 0.2, 0.02, -0.2, 0.02); }, face: (h) => { beard(h, 0x2a1a12); h.l(0.016, 0xa8604a, 0.03, 0.06, 0.09, -0.02); } },
  { top: ORANGE, leg: ORANGE, boot: 0x5a2a1a, tone: 0xf0c8a6, hair: 0x14121a, cut: 'slick', chest: (c) => { shirt(c, 0x2f5fa8); lapel(c, 0xb85a14); c.p(0xf1ead9, -0.11, 0.8, -0.04, 0.82, -0.03, 0.74, -0.1, 0.73); }, face: (h) => h.l(0.018, 0x14121a, 0.08, -0.062, 0.15, -0.066) },
  { top: 0xe9e4d6, sleeve: 0xe9e4d6, leg: 0xe9e4d6, boot: 0x3a2a1c, tone: 0xe8b894, hair: 0x5a3a20, cut: 'curls', bulk: 0.92, chest: (c) => { for (const v of [0.95, 0.75, 0.55, 0.35, 0.15]) c.l(0.07, 0x23263a, -0.17, v, 0.17, v - 0.01); }, hat: (h) => h.p(0xe9e4d6, -0.14, 0.06, -0.15, 0.16, 0.0, 0.2, 0.12, 0.15, 0.12, 0.07).p(0x23263a, -0.15, 0.1, -0.15, 0.135, 0.12, 0.14, 0.123, 0.1), face: (h) => h.c(0.05, -0.05, 0.035, 0x6a4a34, 0.6).c(0.1, 0.02, 0.025, 0x6a4a34, 0.6) },
  { top: ORANGE, leg: ORANGE, boot: 0x3a3a44, tone: 0xe8c4a8, hair: 0x8a7a5a, cut: 'short', bulk: 0.88, chest: number, face: (h) => specs(h) },
  { top: 0x7a5a7c, sleeve: 0x6a4c6c, leg: ORANGE, boot: 0x9c3f4a, tone: 0xe8b894, hair: 0xe9eaf0, cut: 'tufts', coat: 0.12, chest: (c) => { c.p(ORANGE, 0.03, 1.02, 0.15, 1.0, 0.185, 0.3, 0.09, 0.3); for (const v of [0.72, 0.52, 0.32]) c.c(0.045, v, 0.018, 0xf1ead9); }, face: (h) => { beard(h, 0xe9eaf0, 0.07); specs(h, 0x8a6a2c); } },
  { top: 0xf1f2f6, sleeve: 0xe2e5ee, leg: 0xf1f2f6, boot: 0x14121a, tone: 0xf0d8c8, hair: 0x3a3a44, cut: 'slick', chest: (c) => { c.l(0.012, 0xb9bfd0, 0.1, 1.0, 0.13, 0.04); c.p(0xd9dce6, -0.13, 1.06, 0.1, 1.05, 0.12, 0.99, -0.12, 0.99); } },
];
export const lagWear = (n: number): Outfit => keep('lag' + n, () => { const q = LAGS[n], cut = q.cut ?? 'short'; return { skin: wear({ ...q, bulk: (q.bulk ?? 1) * 0.95 }), hair: q.hair, coat: q.coat, under: (h) => hair[cut](h, q.hair), hat: q.hat, face: q.face, chest: q.chest }; });
const some = ['office', 'shopper', 'student', 'commuter', 'granny', 'teller'];
export const folkWear = (sort: string | undefined, id: number): Outfit => { const l = IN[sort ?? ''] ?? some, n = l[id % l.length]; return keep('f' + n, () => { const q = FOLK[n], cut = q.cut ?? 'short'; return { skin: wear({ ...q, sleeve: q.sleeve ?? (q.bare ? q.top : undefined), bulk: (q.bulk ?? 1) * 0.92 }), hair: q.hair, coat: q.coat, under: (h) => hair[cut](h, q.hair), hat: q.hat, face: q.face, chest: q.chest }; }); };
export const ALL_FOLK = Object.keys(FOLK);
export const oneFolk = (n: string): Outfit => folkWear(Object.keys(IN).find((k) => IN[k].includes(n)), IN[Object.keys(IN).find((k) => IN[k].includes(n))!].indexOf(n));

/** Paint jobs: shell, shade, stripe. */
const HELMS = [[0xd8392b, 0x8f1f1a, 0xffffff], [0x2f6fd8, 0x1b4391, 0xffd34d], [0xf0b429, 0xa87413, 0x16181f], [0x2b2f3a, 0x14161d, 0xff5a3c], [0xe8ecf2, 0x9aa6b8, 0xd8392b]];
/** A full-face motorbike helmet, drawn around a head at the origin. */
export function helmet(q: Pin, id: number) {
  const [c, d, s] = HELMS[id % HELMS.length];
  q.p(0x0c0f1a, -0.2, 0.0, -0.21, 0.1, -0.16, 0.2, -0.06, 0.255, 0.06, 0.25, 0.16, 0.19, 0.215, 0.1, 0.22, 0.03, 0.27, -0.05, 0.255, -0.15, 0.16, -0.19, 0, -0.185, -0.13, -0.17, -0.19, -0.1) // outline
    .p(c, -0.18, 0.0, -0.19, 0.1, -0.145, 0.185, -0.055, 0.232, 0.055, 0.228, 0.145, 0.175, 0.195, 0.095, 0.2, 0.02, 0.245, -0.055, 0.232, -0.135, 0.15, -0.168, 0, -0.163, -0.12, -0.15, -0.17, -0.09)
    .p(d, -0.18, 0.0, -0.17, -0.09, -0.12, -0.15, 0, -0.163, 0.15, -0.168, 0.232, -0.135, 0.24, -0.1, 0.02, -0.09, -0.06, -0.02) // chin, in shadow
    .p(s, -0.19, 0.1, -0.145, 0.185, -0.055, 0.232, 0.0, 0.231, -0.08, 0.16, -0.115, 0.07, -0.185, 0.05) // stripe over the back
    .p(0x0b1020, 0.0, 0.115, 0.2, 0.105, 0.215, 0.02, 0.235, -0.045, 0.06, -0.045, -0.01, 0.0) // visor
    .p(0x6fb7e8, 0.03, 0.095, 0.12, 0.09, 0.075, 0.005, 0.02, 0.01).p(0xffffff, 0.145, 0.088, 0.17, 0.087, 0.14, -0.01, 0.115, 0).p(0x0c0f1a, 0.15, -0.095, 0.235, -0.09, 0.232, -0.11, 0.15, -0.115).c(-0.02, 0.055, 0.04, 0xdfe6f2);
}

/** The same clothes, on somebody who's been dead, or frozen, or in a bad light. */
export const tinted = (s: Skin, f: Tint): Skin => ({ ...s, near: f(s.near), far: f(s.far), body: f(s.body), head: f(s.head), leg: f(s.leg ?? s.near), legFar: f(s.legFar ?? s.far), boot: f(s.boot ?? s.near), hand: f(s.hand ?? s.head) });
export interface Wearing { id: number; t: number; mood: Mood; f: number; vx?: number; tint?: Tint; /** His hat's gone. */ bald?: boolean; helm?: boolean; /** Sitting down: no coat tails. */ sat?: boolean; /** Too far off for any of this. */ far?: boolean; /** It's somebody else in here, with a face of his own. */ own?: boolean; /** The floor, for coat tails. */ floor?: number; /** How wide open his mouth is. */ say?: number }
/** Everything that goes on after the body and before the near arm. */
export function dress(g: Graphics, d: Drawn, p: Pose, o: Outfit, w: Wearing) {
  if (behind(p)) { // no face, no tie: the back of his coat, his hair and his hat
    const t = w.tint ?? same, [X, Y] = d.hip, B = o.skin.bulk, k = o.coat ? Math.min(o.coat, 0.4) : 0; if (k && !w.sat) g.poly([X - 0.15 * B * S, Y - 0.1 * S, X + 0.15 * B * S, Y - 0.1 * S, X + 0.2 * B * S, Y + k * S, X - 0.2 * B * S, Y + k * S]).fill(t(o.skin.body)).moveTo(X, Y).lineTo(X, Y + k * S).stroke({ width: 0.02 * S, color: t(dark(o.skin.body, 0.3)) });
    const h = new Pin(g, nape(d, S), t, 1, S, true); if (w.helm) { helmet(h, w.id >> 1); return; } if (!w.own && !o.masked) { if (!o.under) g.circle(d.head[0], d.head[1] - 0.025 * S, 0.133 * S).fill(t(o.hair)); if (w.bald || !o.hat || o.under) (o.under ?? ((q: Pin) => hair.short(q, o.hair)))(h, w.id, w.t, w.mood); } if (o.hat && !w.bald) o.hat(h, w.id, w.t, w.mood); return;
  }
  const tint = w.tint ?? same, lie = flatOut(d), f = w.f, ch = onChest(d, f, S), c = new Pin(g, ch, tint);
  if (o.coat && !lie && !w.sat) { const X = d.hip[0], Y = d.hip[1], h = Math.min(o.coat, w.floor === undefined ? 9 : Math.max(0.05, w.floor - 0.03 - Y / S)), dx = -(w.vx ?? 0) * 1.2, b = (o.skin.bulk - 1) * 0.12; g.poly([X - (0.15 + b) * S, Y - 0.14 * S, X + (0.15 + b) * S, Y - 0.14 * S, X + (0.21 + b) * S + dx, Y + h * S, X - (0.21 + b) * S + dx, Y + h * S]).fill(tint(o.skin.body)); g.poly([X - f * (0.15 + b) * S, Y - 0.14 * S, X - f * (0.05 + b) * S, Y - 0.14 * S, X - f * (0.09 + b) * S + dx, Y + h * S, X - f * (0.21 + b) * S + dx, Y + h * S]).fill({ color: 0x05070e, alpha: 0.16 }); if (h > 0.3) g.moveTo(X + f * 0.06 * S, Y - 0.1 * S).lineTo(X + f * 0.09 * S + dx, Y + h * S).stroke({ width: 0.02 * S, color: tint(dark(o.skin.body, 0.3)) }); }
  const B = o.skin.bulk; g.poly([...ch(-0.19 * B, 0.97), ...ch(-0.09 * B, 0.99), ...ch(-0.045 * B, 0.02), ...ch(-0.13 * B, 0.02)]).fill({ color: 0x05070e, alpha: 0.17 }); // the light's in front of him
  if (!w.far) o.chest?.(c, w.id, w.t, w.mood); const h = new Pin(g, onHead(d, p, f, S), tint); if (w.helm) { helmet(h, w.id >> 1); return; }
  if (w.own) { (o.hat ?? o.under)?.(h, w.id, w.t, w.mood); return; } if (!w.far) { face(h, o.skin.head, w.mood, o.masked ? INK : o.hair, Math.sin(w.t * 1.7 + w.id * 2.3) > 0.992, !!o.masked, w.say); o.face?.(h, w.id, w.t, w.mood); } if (w.bald || !o.hat || o.under) (o.under ?? ((q: Pin) => hair.short(q, o.hair)))(h, w.id, w.t, w.mood); else hair.tufts(h, o.hair); if (o.hat && !w.bald) o.hat(h, w.id, w.t, w.mood);
}

/** What he's holding, from the hand out. `u`: which way it's pointing. `k` 0 to 1: how much of it there is to see. */
export function weapon(g: Graphics, k: 'pistol' | 'bat' | 'shotgun' | 'rifle', X: number, Y: number, ux: number, uy: number, f: number, a = 1) {
  const s = f < 0 ? -1 : 1, P = (l: number[]) => { const o: number[] = []; for (let i = 0; i < l.length; i += 2) o.push(X + (ux * l[i] + uy * s * l[i + 1]) * S, Y + (uy * l[i] - ux * s * l[i + 1]) * S); return o; }, p = (c: number, ...l: number[]) => g.poly(P(l)).fill({ color: c, alpha: a });
  if (k === 'pistol') { p(0x14161f, -0.055, 0.0, 0.035, 0.0, 0.01, -0.15, -0.085, -0.14); p(0x232733, -0.075, 0.055, 0.27, 0.055, 0.27, -0.022, -0.075, -0.022); p(0x59647c, -0.075, 0.055, 0.27, 0.055, 0.27, 0.03, -0.075, 0.03); p(0x14161f, 0.04, -0.022, 0.1, -0.022, 0.09, -0.06, 0.05, -0.06); }
  else if (k === 'bat') { p(0xc08a52, 0.02, 0.028, 0.44, 0.058, 0.6, 0.056, 0.645, 0.02, 0.645, -0.02, 0.6, -0.056, 0.44, -0.058, 0.02, -0.028); p(0xe0b078, 0.1, 0.03, 0.44, 0.055, 0.6, 0.05, 0.6, 0.022, 0.1, 0.01); p(0x8f2632, -0.1, 0.028, 0.1, 0.03, 0.1, -0.03, -0.1, -0.028); p(0x5a1720, -0.13, 0.04, -0.09, 0.04, -0.09, -0.04, -0.13, -0.04); }
  else if (k === 'shotgun') { p(0x7a4a2c, -0.36, -0.13, -0.33, 0.015, -0.05, 0.045, 0.06, 0.03, 0.02, -0.05, -0.1, -0.055); p(0x232733, -0.03, 0.05, 0.62, 0.05, 0.62, -0.005, -0.03, -0.025); p(0x59647c, 0.0, 0.05, 0.62, 0.05, 0.62, 0.028, 0.0, 0.028); p(0x8f5a34, 0.18, 0.005, 0.42, 0.005, 0.41, -0.055, 0.19, -0.055); p(0x14161f, 0.6, 0.06, 0.63, 0.06, 0.63, -0.015, 0.6, -0.015); }
  else { p(0x2a3320, -0.32, -0.09, -0.3, 0.03, -0.02, 0.045, 0.1, 0.03, 0.08, -0.04, -0.12, -0.035); p(0x343b4d, 0.0, 0.035, 0.8, 0.028, 0.8, -0.006, 0.0, -0.02); p(0x7d8aa6, 0.0, 0.035, 0.8, 0.028, 0.8, 0.014, 0.0, 0.017); p(0x4a5468, 0.78, 0.04, 0.95, 0.04, 0.95, -0.016, 0.78, -0.016); p(0x14161f, 0.06, -0.02, 0.14, -0.02, 0.16, -0.12, 0.09, -0.12); p(0x3a4458, -0.02, 0.13, 0.27, 0.14, 0.27, 0.07, -0.02, 0.075); p(0x8dff9a, 0.255, 0.137, 0.28, 0.137, 0.28, 0.073, 0.255, 0.073); p(0x14161f, 0.05, 0.08, 0.09, 0.08, 0.09, 0.03, 0.05, 0.03); }
}
