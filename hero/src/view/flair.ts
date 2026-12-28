import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import type { Kind } from '../sim/level';
import { TO_HAND } from '../sim/powers';
import { drawFigure, elbow, knee, type Pose } from './figure';
import { Pin, weapon } from './people';
import { S } from './scale';
/** Everything that flies about when he uses a power, and what he leaves behind him. None of it matters, except to look at. */

/** What everybody's carrying, half its length, and how far the middle of it is from his hand: pistol, bat, shotgun, binoculars, pistol, rifle, baton. */
export const ARMED: Kind[] = ['gun', 'thug', 'shot', 'look', 'taker', 'snipe'], HELD: Record<Kind, 'pistol' | 'bat' | 'shotgun' | 'rifle'> = { gun: 'pistol', thug: 'bat', shot: 'shotgun', look: 'pistol', taker: 'pistol', snipe: 'rifle' }, LONG = [0.17, 0.38, 0.49, 0.1, 0.17, 0.63, 0.24], MID = [0.1, 0.26, 0.13, 0, 0.1, 0.31, 0];

const INK = 0x11131b, mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); };
/** Small things, drawn about their middles: `u` along, `v` up, in metres, and a size up from life so you can tell what they are. */
const THINGS: Record<string, (q: Pin, t: number, s: number) => void> = {
  jacket: (q, t, s) => { // on its way off, and then in a heap
    const b = Math.sin(t * 13) * 0.05, d = (s >> 1) & 0x7f7f7f; if (t === 0) { q.p(d, -0.36, -0.12, -0.3, -0.05, -0.12, 0.03, 0.05, 0.05, 0.2, -0.01, 0.36, -0.12).p(s, -0.3, -0.12, -0.2, -0.04, -0.04, 0.02, 0.1, -0.02, 0.22, -0.12).l(0.02, d, -0.14, -0.1, -0.02, -0.02); return; }
    q.l(0.1, d, 0.13, 0.17, 0.32, 0.04 - b, 0.36, -0.15 + b).p(s, -0.18, 0.2, -0.05, 0.25, 0.06, 0.25, 0.18, 0.2, 0.2 + b, -0.28, -0.21 + b, -0.28).p(d, -0.05, 0.25, 0.06, 0.25, 0.02, 0.0).l(0.018, d, 0.02, 0.02, 0.0, -0.28).l(0.11, s, -0.14, 0.17, -0.33, 0.05 + b, -0.4, -0.13 - b);
  },
  mug: (q) => q.o(0.15, 0, 0.07, 0.035, 0xe8edf6).p(0xf4f7fc, -0.12, 0.15, 0.12, 0.15, 0.11, -0.15, -0.11, -0.15).p(0x4a2c1c, -0.1, 0.15, 0.1, 0.15, 0.1, 0.115, -0.1, 0.115).p(0xe0483a, -0.115, 0.03, 0.115, 0.03, 0.11, -0.05, -0.11, -0.05),
  stapler: (q) => q.p(0x2a2f3c, -0.24, -0.1, 0.22, -0.1, 0.22, -0.05, -0.24, -0.04).p(0xe0483a, -0.24, -0.02, -0.2, 0.09, 0.24, 0.05, 0.25, -0.03, 0.1, -0.03, -0.14, -0.04).p(0xd7deea, 0.12, -0.03, 0.24, -0.03, 0.24, -0.05, 0.12, -0.05),
  phone: (q) => q.p(0x2a2f3c, -0.2, -0.12, 0.2, -0.12, 0.14, 0.05, -0.14, 0.05).p(0x9aa6bc, -0.08, -0.06, 0.08, -0.06, 0.06, 0.02, -0.06, 0.02).l(0.08, 0x3b4254, -0.2, 0.11, 0.2, 0.11).l(0.1, 0x3b4254, -0.2, 0.09, -0.19, 0.06).l(0.1, 0x3b4254, 0.2, 0.09, 0.19, 0.06),
  keyboard: (q) => { q.p(0xd9dee6, -0.32, -0.07, 0.32, -0.07, 0.32, 0.07, -0.32, 0.07); for (let i = 0; i < 7; i++) for (const v of [-0.035, 0.03]) q.p(0x59647c, -0.28 + i * 0.082, v - 0.022, -0.22 + i * 0.082, v - 0.022, -0.22 + i * 0.082, v + 0.022, -0.28 + i * 0.082, v + 0.022); },
  book: (q) => q.p(0xf4efdf, -0.15, -0.1, 0.16, -0.1, 0.16, 0.09, -0.15, 0.09).p(0x2f6f8f, -0.18, 0.07, 0.17, 0.07, 0.17, 0.11, -0.18, 0.11).p(0x2f6f8f, -0.18, -0.12, 0.17, -0.12, 0.17, -0.08, -0.18, -0.08).p(0x24566f, -0.2, -0.12, -0.15, -0.12, -0.15, 0.11, -0.2, 0.11),
  shoe: (q) => q.p(0x6b4326, -0.22, -0.08, 0.24, -0.08, 0.25, -0.02, 0.12, 0.03, 0.02, 0.05, -0.04, 0.14, -0.2, 0.14).p(0x1c1410, -0.23, -0.11, 0.25, -0.11, 0.25, -0.07, -0.23, -0.07).l(0.016, 0xf1ead9, 0.02, 0.07, 0.07, 0.02).l(0.016, 0xf1ead9, -0.02, 0.1, 0.02, 0.04),
  plant: (q) => { for (const [a, b] of [[-0.18, 0.2], [-0.07, 0.29], [0.06, 0.28], [0.18, 0.19]]) q.p(0x3f8f57, 0, 0, a - 0.05, b * 0.6, a, b, a * 0.6 + 0.05, b * 0.55); q.p(0xb9643c, -0.13, 0.03, 0.13, 0.03, 0.09, -0.2, -0.09, -0.2).p(0xd07a4c, -0.15, 0.06, 0.15, 0.06, 0.15, 0, -0.15, 0); },
  gnome: (q) => q.p(0x35507a, -0.13, -0.2, 0.13, -0.2, 0.1, 0.02, -0.1, 0.02).c(0.01, 0.05, 0.085, 0xe8b894).p(0xf4f7fc, -0.08, 0.06, 0.1, 0.05, 0.06, -0.12, 0, -0.14, -0.05, -0.08).p(0xd0323f, -0.11, 0.09, 0.12, 0.08, -0.02, 0.32).c(0.09, 0.05, 0.028, 0xd98a6a),
  vase: (q) => q.p(0xf1f4fb, -0.05, 0.22, 0.05, 0.22, 0.04, 0.14, 0.13, 0.04, 0.12, -0.08, 0.06, -0.2, -0.06, -0.2, -0.12, -0.08, -0.13, 0.04, -0.04, 0.14).p(0x3b6bd6, -0.13, 0.03, 0.13, 0.03, 0.125, -0.04, -0.125, -0.04).p(0x3b6bd6, -0.045, 0.16, 0.045, 0.16, 0.04, 0.13, -0.04, 0.13),
  bottle: (q) => q.p(0x2f7a4a, -0.075, 0.03, 0.075, 0.03, 0.075, -0.22, -0.075, -0.22).p(0x2f7a4a, -0.075, 0.03, 0.075, 0.03, 0.03, 0.12, 0.03, 0.24, -0.03, 0.24, -0.03, 0.12).p(0xf1e6c8, -0.077, -0.03, 0.077, -0.03, 0.077, -0.14, -0.077, -0.14).p(0xe9c476, -0.035, 0.25, 0.035, 0.25, 0.035, 0.19, -0.035, 0.19),
  record: (q) => q.c(0, 0, 0.22, 0x14161f).o(0, 0, 0.16, 0.008, 0x3a4154).o(0, 0, 0.115, 0.008, 0x3a4154).c(0, 0, 0.075, 0xe0483a).c(0, 0, 0.016, 0xf4f7fc),
  bedpan: (q) => q.p(0xc3ccdc, -0.2, 0.05, 0.2, 0.05, 0.15, -0.11, -0.15, -0.11).p(0xeef2f9, -0.23, 0.08, 0.23, 0.08, 0.21, 0.04, -0.21, 0.04).l(0.05, 0xaab4c6, 0.2, 0.06, 0.34, 0.09),
  sandwich: (q) => q.p(0xeed9a8, -0.2, 0.13, 0.22, 0.13, -0.2, 0.05).p(0x6cb552, -0.2, 0.05, 0.2, 0.07, 0.19, 0.02, -0.2, -0.01).p(0xe07a6a, -0.2, -0.01, 0.19, 0.02, 0.17, -0.03, -0.2, -0.05).p(0xeed9a8, -0.2, -0.05, 0.17, -0.03, 0.14, -0.12, -0.2, -0.13),
  brick: (q) => q.p(0xb2543a, -0.21, 0.1, 0.21, 0.1, 0.21, -0.1, -0.21, -0.1).p(0xc96a4c, -0.21, 0.1, 0.21, 0.1, 0.21, 0.05, -0.21, 0.05).p(0x7d3626, -0.11, 0, 0.11, 0, 0.11, -0.05, -0.11, -0.05),
  fish: (q, t) => { const w = Math.sin(t * 34) * 0.05; q.p(0x8fa6c0, 0.3, 0, 0.2, 0.09, 0, 0.12, -0.16, 0.05 + w, -0.22, w, -0.16, -0.05 + w, 0, -0.11, 0.2, -0.07).p(0xdfe9f4, 0.27, -0.03, 0.18, -0.07, 0, -0.1, -0.14, -0.04 + w, 0, -0.04).p(0x6f87a4, -0.18, w, -0.34, 0.12 + w * 2, -0.29, w * 2, -0.34, -0.12 + w * 2).p(0x6f87a4, 0.06, 0.11, -0.06, 0.18, -0.09, 0.09).c(0.2, 0.03, 0.026, 0xffffff).c(0.207, 0.03, 0.013, INK); },
  skull: (q) => q.c(0.02, 0.04, 0.17, 0xeae4d0).p(0xeae4d0, 0.0, -0.05, 0.17, -0.05, 0.15, -0.2, 0.02, -0.2).c(0.03, 0.02, 0.043, INK).c(0.14, 0.02, 0.038, INK).p(INK, 0.085, -0.03, 0.11, -0.08, 0.06, -0.08).l(0.012, INK, 0.05, -0.12, 0.05, -0.19).l(0.012, INK, 0.1, -0.12, 0.1, -0.19).l(0.014, INK, 0.02, -0.14, 0.16, -0.14),
  wig: (q, t) => { const b = Math.sin(t * 22) * 0.03; q.p(0xf4f1e8, -0.17, -0.06, -0.19, 0.12, -0.08, 0.24, 0.08, 0.24, 0.18, 0.12, 0.15, 0.0, 0.05, 0.04, -0.08, 0.0); for (let i = 0; i < 3; i++) q.c(-0.17 + b * i, -0.07 - i * 0.085, 0.055, 0xd9d4c6).c(0.15 + b * i, -0.05 - i * 0.085, 0.05, 0xe6e1d3); q.l(0.05, 0x2a2438, -0.2, -0.24, -0.12, -0.24); },
  plume: (q) => q.p(0xffa3b8, -0.13, 0.0, -0.04, 0.055, 0.1, 0.035, 0.15, 0.0, 0.08, -0.03, -0.05, -0.04).l(0.01, 0xffd9e2, -0.17, -0.005, 0.11, 0.003),
  banana: (q) => q.p(0xf2c42e, -0.24, 0.12, -0.18, -0.02, -0.02, -0.12, 0.16, -0.1, 0.27, 0.05, 0.13, 0.0, -0.02, -0.01, -0.13, 0.05).p(0xffdf6a, -0.22, 0.1, -0.13, 0.05, -0.02, -0.01, 0.13, 0.0, -0.02, -0.05, -0.15, 0.01).p(0x5a4420, -0.26, 0.19, -0.21, 0.18, -0.2, 0.1, -0.24, 0.1).p(0x5a4420, 0.24, 0.02, 0.29, 0.07, 0.25, 0.07),
  coconut: (q) => q.c(0, 0, 0.17, 0x6b4326).c(-0.03, 0.03, 0.13, 0x7d5232).c(0.05, 0.06, 0.024, 0x2a1810).c(0.11, 0.02, 0.024, 0x2a1810).c(0.05, -0.02, 0.024, 0x2a1810),
  duck: (q) => q.p(0xffc62e, -0.24, 0.06, -0.16, -0.12, 0.12, -0.14, 0.2, -0.02, 0.1, 0.04, -0.06, 0.02).c(0.1, 0.1, 0.11, 0xffd34d).p(0xff8a2a, 0.19, 0.12, 0.3, 0.09, 0.19, 0.06).c(0.13, 0.14, 0.02, INK).p(0xe8a81c, -0.1, -0.02, 0.05, -0.01, -0.02, -0.08),
  cone: (q) => q.p(0xff7a2a, -0.06, 0.24, 0.06, 0.24, 0.16, -0.18, -0.16, -0.18).p(0xf4f7fc, -0.095, 0.08, 0.095, 0.08, 0.122, -0.03, -0.122, -0.03).p(0xd95c14, -0.23, -0.18, 0.23, -0.18, 0.23, -0.24, -0.23, -0.24),
  spanner: (q) => q.l(0.065, 0xb4bfd2, -0.2, 0, 0.18, 0).c(0.21, 0, 0.09, 0xb4bfd2).p(INK, 0.2, 0.035, 0.34, 0.05, 0.34, -0.05, 0.2, -0.035).c(-0.22, 0, 0.07, 0xb4bfd2).c(-0.22, 0, 0.032, INK),
  tin: (q) => q.p(0xc3ccdc, -0.11, 0.16, 0.11, 0.16, 0.11, -0.16, -0.11, -0.16).p(0xe0483a, -0.112, 0.11, 0.112, 0.11, 0.112, -0.11, -0.112, -0.11).p(0xf4efdf, -0.112, 0.04, 0.112, 0.04, 0.112, -0.05, -0.112, -0.05),
  paper: (q, t) => { const b = Math.sin(t * 5) * 0.05; q.p(0xf4f7fc, -0.12, 0.09 + b, 0, 0.09 - b, 0.12, 0.09 + b, 0.12, -0.08 + b, 0, -0.08 - b, -0.12, -0.08 + b); },
  present: (q) => q.p(0xd0323f, -0.24, 0.18, 0.24, 0.18, 0.24, -0.24, -0.24, -0.24).p(0xffd34d, -0.05, 0.18, 0.05, 0.18, 0.05, -0.24, -0.05, -0.24).p(0x7d1a26, -0.24, 0.18, 0.24, 0.18, 0.2, 0.12, -0.2, 0.12),
  lid: (q) => q.p(0xe0483a, -0.28, 0.05, 0.28, 0.05, 0.28, -0.07, -0.28, -0.07).p(0xffd34d, -0.055, 0.05, 0.055, 0.05, 0.055, -0.07, -0.055, -0.07).p(0xffd34d, 0, 0.05, -0.17, 0.19, -0.15, 0.06).p(0xffd34d, 0, 0.05, 0.17, 0.19, 0.15, 0.06),
  goat: (q) => q.l(0.055, 0xcfc8b8, -0.2, -0.1, -0.36, -0.3).l(0.055, 0xcfc8b8, -0.12, -0.1, -0.14, -0.34).l(0.055, 0xe9e2d2, 0.12, -0.1, 0.2, -0.32).l(0.055, 0xe9e2d2, 0.18, -0.08, 0.36, -0.24).p(0xf4efe2, -0.34, 0.1, -0.16, 0.17, 0.14, 0.15, 0.26, 0.05, 0.18, -0.13, -0.18, -0.15, -0.33, -0.05).p(0xf4efe2, 0.14, 0.13, 0.28, 0.32, 0.44, 0.27, 0.52, 0.14, 0.4, 0.1, 0.26, 0.0).p(0x6a5a44, 0.28, 0.31, 0.16, 0.44, 0.06, 0.42, 0.2, 0.36, 0.33, 0.29).c(0.37, 0.22, 0.024, INK).p(0xe9e2d2, 0.42, 0.1, 0.46, 0.13, 0.45, -0.02).p(0xf4efe2, -0.33, 0.06, -0.46, 0.17, -0.33, 0.13),
  shark: (q, t) => { const w = Math.sin(t * 30) * 0.06; q.p(0x6f8299, 0.62, 0.02, 0.4, 0.17, 0.02, 0.22, -0.4, 0.08, -0.6, w, -0.4, -0.08, 0.05, -0.2, 0.42, -0.12).p(0xe4ebf4, 0.58, -0.02, 0.36, -0.12, 0.04, -0.19, -0.36, -0.06, 0.05, -0.05).p(0x59697f, 0.12, 0.2, -0.04, 0.45, -0.16, 0.18).p(0x59697f, 0.1, -0.13, -0.06, -0.34, -0.1, -0.12).p(0x59697f, -0.52, w, -0.78, 0.26 + w, -0.68, w, -0.76, -0.2 + w).p(0x7a1522, 0.58, -0.01, 0.34, -0.01, 0.4, -0.13).c(0.42, 0.08, 0.03, INK); for (let i = 0; i < 4; i++) q.p(0xffffff, 0.37 + i * 0.05, -0.01, 0.41 + i * 0.05, -0.01, 0.39 + i * 0.05, -0.055); },
  sidekick: (q, t, s) => { const d = (s >> 1) & 0x7f7f7f; q.p(d, -0.2, 0.2, -0.5, 0.3 + Math.sin(t * 40) * 0.05, -0.46, 0.05, -0.2, -0.02).c(-0.04, -0.04, 0.27, s).l(0.12, d, 0.0, -0.16, 0.26, -0.06, 0.18, 0.14).c(0.17, 0.2, 0.155, 0xe8b592).p(0x6a4424, 0.02, 0.2, 0.06, 0.36, 0.2, 0.4, 0.3, 0.3, 0.18, 0.28, 0.08, 0.18).l(0.06, d, 0.05, 0.22, 0.31, 0.2).c(0.24, 0.21, 0.022, 0xffffff).l(0.09, s, -0.08, -0.12, 0.18, -0.2); },
  charge: (q, t) => { q.p(0xffc400, -0.2, 0.13, 0.2, 0.13, 0.2, -0.13, -0.2, -0.13).p(0x20242f, -0.18, 0.11, 0.18, 0.11, 0.18, -0.11, -0.18, -0.11).c(0, 0, 0.055, Math.floor(t * 9) % 2 ? 0xff3b4e : 0x5a1520); },
  pen: (q) => q.l(0.035, 0x3b6bd6, -0.12, 0, 0.1, 0).l(0.02, 0xf4f7fc, 0.1, 0, 0.14, 0),
  plate: (q) => q.p(0xaab6cf, -0.15, 0.13, 0.15, 0.13, 0.17, -0.02, 0.06, -0.16, -0.06, -0.16, -0.17, -0.02).p(0xe4ebf8, -0.15, 0.13, 0.15, 0.13, 0.155, 0.08, -0.155, 0.08),
  slug: (q) => q.p(0x4a2f0e, -0.08, 0.06, 0.04, 0.065, 0.1, 0, 0.04, -0.065, -0.08, -0.06).p(0xe9c476, -0.06, 0.04, 0.03, 0.045, 0.075, 0, 0.03, -0.045, -0.06, -0.04).p(0xfff0bf, -0.06, 0.04, 0.03, 0.045, 0.03, 0.015, -0.06, 0.01),
};
/** One of those by itself: how far round it is, and how big. */
export function thing(g: Graphics, what: string, x: number, y: number, r: number, a = 1, z = 1, t = 0, s = 0) { const X = x * S, Y = y * S, c = Math.cos(r) * z, n = Math.sin(r) * z; THINGS[what]?.(new Pin(g, (u, v) => [X + (u * c - v * n) * S, Y - (u * n + v * c) * S], undefined, a, S * z), t, s); }
/** What it does when it hits something: into bits, and what colour; or it just rings. */
const BREAKS: Record<string, number[]> = { mug: [0xf4f7fc, 0xe0483a], plant: [0xb9643c, 0x3f8f57, 0x4a2c1c], gnome: [0xd0323f, 0x35507a, 0xf4f7fc], vase: [0xf1f4fb, 0x3b6bd6], bottle: [0x2f7a4a, 0x4fae72], record: [0x14161f, 0x2a2f3c], brick: [0xb2543a, 0xc96a4c], sandwich: [0xeed9a8, 0x6cb552, 0xe07a6a], keyboard: [0xd9dee6, 0x59647c] };
export const broken = (what: string): number[] | null => BREAKS[what] ?? null;
/** Metal, or as good as. */ const RINGS = new Set(['stapler', 'phone', 'bedpan', 'spanner', 'tin', 'plate', 'arm', 'cone']);

/** Something on its way from here to there. */
interface Flying { what: string; s: number; x: number; y: number; x2: number; y2: number; /** To wherever he's got to by then. */ him: boolean; arc: number; r: number; vr: number; t: number; len: number; /** Rattling, before it goes. */ wait: number; /** Off the mark slowly. */ late: boolean; /** He's felt it already, so it had better get there. */ now: boolean; z: number; end: 'smash' | 'bounce' | 'drop' | 'gone' | 'clank'; seen?: string }
/** Something with nobody holding it. */
interface Loose { what: string; s: number; x: number; y: number; vx: number; vy: number; r: number; vr: number; t: number; max: number; /** Weightless for this much longer, and how high it's going. */ up: number; high: number; ph: number; hits: number; z: number }
/** Where he was a moment ago. */
interface Shade { p: Pose; x: number; y: number; f: number; col: number; t: number; len: number; wait: number; /** Going somewhere: how far, and how high it goes on the way. */ dx: number; dy: number; arc: number; /** Down into the floor, or up out of it. */ sink: number; z: number }
interface Beam { x: number; y: number; h: number; w: number; col: number; t: number; len: number }
interface Dash { x: number; y: number; x2: number; y2: number; w: number; col: number; t: number; len: number }
interface Pool { x: number; y: number; t: number; len: number; seed: number }
interface Cone { x: number; y: number; a: number; r: number; col: number; t: number; len: number }
interface Tug { x: number; y: number; x2: number; y2: number; t: number; seed: number }
export interface Around { floor: (x: number, y: number) => number; solid: (x: number, y: number) => boolean; bits: (n: number, x: number, y: number, vx: number, vy: number, cols: number[]) => void; sound: (n: string, v?: number) => void; him: [number, number]; /** The middle of him, and of any bubble he's in. */ mid: [number, number] }

export class Flair {
  private fly: Flying[] = []; private loose: Loose[] = []; private shades: Shade[] = []; private beams: Beam[] = []; private dashes: Dash[] = []; private pools: Pool[] = []; private tugs: Tug[] = []; private cones: Cone[] = [];
  /** Bullets, stopped in the air. */ private caught: { a: number; t: number; spin: number }[] = []; private time = 0;
  clear() { this.fly = []; this.loose = []; this.shades = []; this.beams = []; this.dashes = []; this.pools = []; this.tugs = []; this.cones = []; this.caught = []; }
  /** Send something from one place to another. */
  send(what: string, x: number, y: number, x2: number, y2: number, o: Partial<Flying> = {}) { if (this.fly.length < 40) this.fly.push({ what, s: 0, x, y, x2, y2, him: false, arc: 0.12, r: Math.random() * 6, vr: 22, t: 0, len: 0.16, wait: 0, late: false, now: false, z: 1, end: 'bounce', ...o }); }
  /** Let go of something. */
  let(what: string, x: number, y: number, vx: number, vy: number, o: Partial<Loose> = {}) { if (this.loose.length < 60) this.loose.push({ what, s: 0, x, y, vx, vy, r: 0, vr: (Math.random() - 0.5) * 16, t: 0, max: 5, up: 0, high: 0, ph: Math.random() * 6, hits: 0, z: 1, ...o }); }
  /** Leave one of himself behind. */
  shade(p: Pose, x: number, y: number, f: number, col: number, o: Partial<Shade> = {}) { if (this.shades.length < 26) this.shades.push({ p: { ...p, hip: [...p.hip], neck: [...p.neck], head: [...p.head], hl: [...p.hl], hr: [...p.hr], fl: [...p.fl], fr: [...p.fr] }, x, y, f, col, t: 0, len: 0.26, wait: 0, dx: 0, dy: 0, arc: 0, sink: 0, z: 1, ...o }); }
  beam(x: number, y: number, col: number, h = 5, w = 0.5, len = 0.34) { this.beams.push({ x, y, h, w, col, t: 0, len }); }
  dash(x: number, y: number, x2: number, y2: number, col: number, w = 0.5, len = 0.22) { this.dashes.push({ x, y, x2, y2, w, col, t: 0, len }); }
  pool(x: number, y: number, len = 0.42) { this.pools.push({ x, y, t: 0, len, seed: Math.random() * 9 }); }
  /** A ring, seen from the side: he's gone through something, or past it. */
  cone(x: number, y: number, a: number, col: number, r = 1, len = 0.34) { this.cones.push({ x, y, a, r, col, t: 0, len }); }
  tug(x: number, y: number, x2: number, y2: number) { this.tugs.push({ x, y, x2, y2, t: 0, seed: Math.random() * 9 }); }
  /** One got as far as the bubble. */
  stop(a: number) { if (this.caught.length < 24) this.caught.push({ a: a + (this.caught.length ? (Math.random() - 0.5) * 0.7 : 0), t: 0, spin: Math.random() * 6 }); }
  /** Is there still one of those in the air? */
  busy(what: string) { return this.fly.some((q) => q.what === what) || this.loose.some((q) => q.what === what); }
  get holding() { return this.caught.length; }
  /** The bubble's gone. Down they come. */
  spill(x: number, y: number, r: number) { for (const q of this.caught) this.let('slug', x + Math.cos(q.a) * r, y + Math.sin(q.a) * r, Math.cos(q.a) * 0.6, 0, { r: q.a, z: 1.6, max: 4, vr: (Math.random() - 0.5) * 8 }); this.caught = []; }
  /** Nothing weighs anything round here. Pick some things that were on the floor. */
  weightless(x: number, y: number, R: number, secs: number, sort: string, o: Around) {
    const l = [...(TO_HAND[sort] ?? TO_HAND.bank), 'paper', 'pen', 'paper'], n = Math.min(22, Math.round(R * 1.7)); for (let i = 0; i < n; i++) { const X = x + ((i + 0.2 + Math.random() * 0.6) / n - 0.5) * 2 * R, f = o.floor(X, y - 0.6); if (Math.abs(f - y) > 0.35 || o.solid(X, f - 0.5)) continue; this.let(l[(i * 5 + Math.floor(x)) % l.length], X, f - 0.1, 0, 0, { up: secs - 0.15 + Math.random() * 0.3, high: 0.5 + Math.random() * 1.7, vr: (Math.random() - 0.5) * 2.6, max: secs + 3.4, r: Math.random() * 0.6 - 0.3 }); }
  }
  /** Behind him, in front of them. */
  back(g: Graphics, real: number) {
    this.time += real;
    for (const q of this.pools) { q.t += real / q.len; const k = 1 - q.t; if (k <= 0) continue; const u = Math.sin(Math.min(1, q.t * 1.5) * Math.PI * 0.5 + (q.t > 0.67 ? (q.t - 0.67) * 4.7 : 0)), w = (0.35 + 0.65 * u) * S * Math.min(1, k * 2.4), X = q.x * S, Y = q.y * S; g.ellipse(X, Y, w * 0.95, w * 0.17).fill(0x05030f).stroke({ width: 4, color: 0x8a6cff, alpha: 0.9 }); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2, h = (0.55 + ((i * 37 + q.seed * 10) % 10) / 9) * u * S * (1 - Math.abs(a) * 0.5), x = X + a * w * 0.85, b = 0.1 * S * (1 - Math.abs(a) * 0.4), n = a * 0.34 * S + Math.sin(this.time * 9 + i) * 5; g.poly([x - b, Y, x + n, Y - h, x + b, Y]).fill(0x05030f).stroke({ width: 2.5, color: 0x8a6cff, alpha: 0.8 }); } }
    for (const q of this.beams) { q.t += real / q.len; const k = 1 - q.t; if (k <= 0) continue; const w = q.w * S * k * k, X = q.x * S, Y = q.y * S, H = q.h * S; g.poly([X - w * 1.5, Y, X - w * 1.1, Y - H, X + w * 1.1, Y - H, X + w * 1.5, Y]).fill({ color: q.col, alpha: 0.45 * k }).poly([X - w * 0.6, Y, X - w * 0.4, Y - H, X + w * 0.4, Y - H, X + w * 0.6, Y]).fill({ color: 0xffffff, alpha: 0.95 * Math.min(1, k * 1.5) }).ellipse(X, Y, (q.w * 2.6 * (1 - k) + 0.3) * S, (q.w * 0.5 * (1 - k) + 0.05) * S).stroke({ width: 5 * k, color: q.col }); }
    for (const q of this.cones) { q.t += real / q.len; const k = 1 - q.t; if (k <= 0) continue; const R = q.r * (0.35 + 0.65 * (1 - k * k)), c = Math.cos(q.a), n = Math.sin(q.a), l: number[] = []; for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.283, u = Math.cos(t) * R * 0.24, v = Math.sin(t) * R; l.push((q.x + u * c - v * n) * S, (q.y + u * n + v * c) * S); } g.poly(l).stroke({ width: 7 * k, color: q.col, alpha: Math.min(1, k * 1.4) }); }
    for (const q of this.dashes) { q.t += real / q.len; const k = 1 - q.t; if (k <= 0) continue; const x = lerp(q.x, q.x2, 1 - k * (2 - k)), y = lerp(q.y, q.y2, 1 - k * (2 - k)), dx = q.x2 - q.x, dy = q.y2 - q.y, m = Math.hypot(dx, dy) || 1, nx = (-dy / m) * q.w * k * S, ny = (dx / m) * q.w * k * S, X = q.x2 * S, Y = q.y2 * S; g.poly([x * S, y * S, X + nx, Y + ny, X + (dx / m) * 0.3 * S, Y + (dy / m) * 0.3 * S, X - nx, Y - ny]).fill({ color: q.col, alpha: 0.75 * k }).poly([x * S, y * S, X + nx * 0.4, Y + ny * 0.4, X - nx * 0.4, Y - ny * 0.4]).fill({ color: 0xffffff, alpha: k }); }
    for (const q of this.shades) { if (q.wait > 0) { q.wait -= real; continue; } q.t += real / q.len; if (q.t >= 1) continue; const u = q.t, e = u * (2 - u), down = q.sink > 0 ? 1 - u * u : q.sink < 0 ? Math.min(1, e * 1.2) : 1, c = mix(q.col, 0x0a0f24, u * 0.55), P = down === 1 ? q.p : { ...q.p, hip: [q.p.hip[0], q.p.hip[1] * down], neck: [q.p.neck[0], q.p.neck[1] * down], head: [q.p.head[0], q.p.head[1] * down], hl: [q.p.hl[0], q.p.hl[1] * down], hr: [q.p.hr[0], q.p.hr[1] * down], el: undefined, er: undefined, kl: undefined, kr: undefined } as Pose; drawFigure(g, (q.x + q.dx * e) / q.z, (q.y + q.dy * e - Math.sin(u * Math.PI) * q.arc) / q.z, q.f, P, { near: c, far: c, body: c, head: c, hero: true, bulk: Math.max(0.08, 1 - u * u) }, S * q.z); }
    this.pools = this.pools.filter((q) => q.t < 1); this.beams = this.beams.filter((q) => q.t < 1); this.dashes = this.dashes.filter((q) => q.t < 1); this.shades = this.shades.filter((q) => q.t < 1); this.cones = this.cones.filter((q) => q.t < 1);
  }
  /** In front of everybody: `slow` is the world's time, `real` is his. */
  front(g: Graphics, slow: number, real: number, o: Around, clock = real) {
    for (const q of this.tugs) { q.t += real * 3.4; const k = 1 - q.t; if (k <= 0) continue; const dx = q.x2 - q.x, dy = q.y2 - q.y, m = Math.hypot(dx, dy) || 1, n = Math.max(5, Math.round(m * 2)); for (const [w, c, a] of [[9, 0x7fd4ff, 0.35], [3, 0xffffff, 0.95]] as const) { g.moveTo(q.x * S, q.y * S); for (let i = 1; i <= n; i++) { const u = i / n, j = Math.sin(u * 9 + q.seed - this.time * 30) * 0.13 * Math.sin(u * Math.PI); g.lineTo((q.x + dx * u - (dy / m) * j) * S, (q.y + dy * u + (dx / m) * j) * S); } g.stroke({ width: w * k, color: c, alpha: a, cap: 'round' }); } g.circle(q.x2 * S, q.y2 * S, (0.35 + (1 - k) * 0.5) * S).stroke({ width: 6 * k, color: 0x7fd4ff }); }
    this.tugs = this.tugs.filter((q) => q.t < 1);
    for (const q of this.fly) {
      const dt = q.now ? clock : q.him ? real : slow; if (q.wait > 0) { q.wait -= dt; const j = () => (Math.random() - 0.5) * 0.09; if (q.what !== 'glob') this.one(g, q.what, q.s, q.x + j(), q.y + j(), q.r + j() * 4, 1, q.z); continue; }
      q.t += dt / q.len; const u = Math.min(1, q.t), e = q.late ? u * u : u, X2 = q.him ? o.him[0] : q.x2, Y2 = q.him ? o.him[1] : q.y2, x = lerp(q.x, X2, e), y = lerp(q.y, Y2, e) - Math.sin(e * Math.PI) * q.arc; q.r += q.vr * dt; if (u < 1) { this.one(g, q.what, q.s, x, y, q.r, 1, q.z); continue; }
      const d = Math.sign(X2 - q.x) || 1, b = BREAKS[q.what]; if (q.end === 'gone') { if (q.seen) o.sound(q.seen); continue; } if (q.end === 'smash' && b) { o.bits(15, x, y, -d * 1.6, -2.4, b); o.sound('crockery'); continue; }
      if (q.end !== 'drop') o.sound(q.what === 'slug' || q.what === 'coin' ? 'tink' : RINGS.has(q.what) ? 'clank' : 'thunk'); this.let(q.what, x - d * 0.06, y, q.what === 'coin' ? 0 : q.end === 'drop' ? d * 0.5 : -d * (1.2 + Math.random() * 1.6), q.end === 'drop' ? -0.6 : -2.6 - Math.random() * 1.4, { s: q.s, r: q.r, vr: -d * (5 + Math.random() * 7), z: q.z, max: q.what === 'coin' ? 1.4 : 5 });
    }
    this.fly = this.fly.filter((q) => q.t < 1);
    const dt = slow; for (const q of this.loose) {
      q.t += dt; const f = o.floor(q.x, q.y - 0.05), half = q.what === 'arm' ? 0.03 : q.what === 'coin' || q.what === 'slug' ? 0.045 : 0.12;
      if (q.up > 0) { q.up -= dt; const y = f - q.high + Math.sin(this.time * 1.7 + q.ph) * 0.1; q.vy += ((y - q.y) * 5 - q.vy * 3) * dt; q.vx *= Math.exp(-dt); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; }
      else {
        q.vy += (q.what === 'paper' ? 7 : q.what === 'jacket' ? 12 : 20) * dt; if (q.what === 'paper' && q.vy > 0) { q.vy = Math.min(q.vy, 1.1 + Math.sin(this.time * 5 + q.ph) * 0.5); q.vx += Math.sin(this.time * 3.4 + q.ph) * 6 * dt; } const X = q.x + q.vx * dt; if (o.solid(X, q.y - 0.02)) { q.vx *= -0.35; q.vr *= -0.6; } else q.x = X; q.y += q.vy * dt; q.r += q.vr * dt;
        if (q.y > f - half && q.vy > 0) { const hard = q.vy; q.y = f - half; if (hard > 1.4 && q.hits++ < 4) { o.sound(q.what === 'coin' ? 'ting' : q.what === 'slug' ? 'tink' : RINGS.has(q.what) ? 'clank' : q.what === 'paper' || q.what === 'pen' || q.what === 'jacket' ? '' : 'thunk', hard); q.vy = -hard * (q.what === 'coin' ? 0.52 : 0.3); q.vx *= 0.62; q.vr *= -0.45; } else { q.vy = 0; q.vx *= Math.exp(-dt * (q.what === 'coin' ? 1.4 : 9)); q.vr = 0; const flat = q.what === 'coin' || q.what === 'jacket' ? 0 : Math.round(q.r / Math.PI) * Math.PI; q.r += (flat - q.r) * (1 - Math.exp(-dt * 14)); } }
      }
      const a = Math.min(1, (q.max - q.t) * 3); if (a > 0) this.one(g, q.what, q.s, q.x, q.y, q.r, a, q.z, q.what === 'jacket' && q.vy === 0 && q.up <= 0 ? 0 : this.time);
    }
    this.loose = this.loose.filter((q) => q.t < q.max);
    // stopped dead, a yard from his nose, and wondering what to do about it
    for (const q of this.caught) { q.t += real; const R = 1.13 - 0.3 * Math.exp(-q.t * 7) * Math.abs(Math.cos(q.t * 16)), a = q.a, x = o.mid[0] + Math.cos(a) * R, y = o.mid[1] + Math.sin(a) * R; if (q.t < 0.35) { const k = q.t / 0.35; for (const m of [1, 0.55]) g.ellipse(x * S, y * S, (0.1 + k * 0.42 * m) * S, (0.1 + k * 0.42 * m) * S).stroke({ width: 5 * (1 - k), color: 0xe6f6ff, alpha: 1 - k }); } this.one(g, 'slug', 0, x, y, -a + Math.PI + Math.sin(q.t * 40 + q.spin) * 0.25 * Math.exp(-q.t * 3), 1, 1.6); }
  }
  private one(g: Graphics, what: string, s: number, x: number, y: number, r: number, a: number, z: number, t = this.time) {
    const X = x * S, Y = y * S, c = Math.cos(r) * z, n = Math.sin(r) * z; if (what === 'arm') { const h = c / z, v = -n / z; weapon(g, HELD[ARMED[s]] ?? 'pistol', X - h * MID[s] * S, Y - v * MID[s] * S, h, v, 1, a); return; }
    if (what === 'coin') { const w = Math.abs(Math.cos(r * 1.7)); g.ellipse(X, Y, Math.max(1.6, w * 6.5) * z, 6.5 * z).fill({ color: 0xffd34d, alpha: a }).stroke({ width: 1.6, color: 0x8a5a10, alpha: a }); if (w > 0.5) g.ellipse(X - 1, Y - 1, w * 3 * z, 3 * z).fill({ color: 0xfff3b8, alpha: a }); return; }
    if (what === 'glob') { g.circle(X, Y, 7 * z).fill({ color: 0x8a1020, alpha: a }).circle(X - 1.5, Y - 1.5, 4 * z).fill({ color: 0xff3b4e, alpha: a }); return; }
    thing(g, what, x, y, r, a, z, t, s);
  }
}

/** What you'd see if you could see right through him. */
export function bones(g: Graphics, x: number, y: number, f: number, p: Pose, k: number) {
  const c = Math.cos(p.rot), n = Math.sin(p.rot), py = p.piv ?? 0.12, F = clamp(f, -1, 1), T = (q: readonly [number, number]): [number, number] => { const a = q[0], b = q[1] - py; return [(x + (a * c - b * n) * F) * S, (y - (py + a * n + b * c)) * S]; }, W = 0xf6fbff, sh: [number, number] = [p.neck[0] - 0.01, p.neck[1] - 0.07], line = (w: number, ...l: [number, number][]) => { g.moveTo(...T(l[0])); for (const q of l.slice(1)) g.lineTo(...T(q)); g.stroke({ width: w * S, color: W, alpha: k, cap: 'round', join: 'round' }); }, knob = (q: [number, number], r: number) => g.circle(...T(q), r * S).fill({ color: W, alpha: k });
  for (const [h, e] of [[p.hl, p.el], [p.hr, p.er]] as const) { const j = e ?? elbow(sh, h); line(0.036, sh, j); line(0.03, j, h); knob(j, 0.032); knob(h, 0.04); } for (const [q, e] of [[p.fl, p.kl], [p.fr, p.kr]] as const) { const a: [number, number] = [q[0] - 0.03, q[1] + 0.07], j = e ?? knee(p.hip, a); line(0.045, p.hip, j); line(0.038, j, a); line(0.035, a, [a[0] + 0.15, a[1] - 0.05]); knob(j, 0.04); }
  line(0.04, p.hip, p.neck); const ux = p.neck[0] - p.hip[0], uy = p.neck[1] - p.hip[1], m = Math.hypot(ux, uy) || 1, vx = -uy / m, vy = ux / m; for (let i = 0; i < 5; i++) { const t = 0.42 + i * 0.115, w = [0.09, 0.115, 0.125, 0.12, 0.09][i], X = p.hip[0] + ux * t, Y = p.hip[1] + uy * t; line(0.022, [X - vx * w - (ux / m) * 0.03, Y - vy * w - (uy / m) * 0.03], [X, Y], [X + vx * w - (ux / m) * 0.03, Y + vy * w - (uy / m) * 0.03]); } line(0.06, [p.hip[0] - vx * 0.07, p.hip[1] - vy * 0.07], [p.hip[0] + vx * 0.07, p.hip[1] + vy * 0.07]);
  const H = T(p.head); g.circle(H[0], H[1] - 0.01 * S, 0.115 * S).fill({ color: W, alpha: k }).roundRect(H[0] - 0.035 * S + F * 0.025 * S, H[1] + 0.05 * S, 0.1 * S, 0.075 * S, 3).fill({ color: W, alpha: k }); for (const e of [0.015, 0.075]) g.circle(H[0] + F * e * S, H[1] - 0.005 * S, 0.028 * S).fill({ color: 0x0b1022, alpha: k });
}
