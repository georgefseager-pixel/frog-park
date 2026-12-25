import type { Level } from '../sim/level';
import { bridge, mood, rearOf, ROAD, type Road, type Vehicle } from '../sim/road';
import type { World } from '../sim/sim';
import { Draw } from './furniture';
const TYRE = 0x0b0f1c, RIM = 0x8fa6da, GLASS = 0x86c5ef, INK = 0x141a2c, LAMP = 0xfff3cf;
/** The motorway going past, and the five things that are on it with you. */
export class RoadArt {
  private run = 0; private t = 0; private sway: number[] = [];
  private wheel(d: Draw, x: number, r: number, a: number) { d.c(x, -r, r, TYRE).o(x, -r, r * 0.62, 0.05, RIM); for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3, q = r * 0.55; d.l([x - Math.cos(b) * q, -r - Math.sin(b) * q, x + Math.cos(b) * q, -r + Math.sin(b) * q], 0.04, 0x5a70ac); } }
  draw(l: Level, w: World, gdt: number, cx: number, K: Draw, M: Draw, F: Draw) {
    const r = l.out!.road!, p = w.place!; this.t += gdt; if (w.hero.stop <= 0) this.run += gdt * ROAD; const D = this.run, x0 = cx - 34, x1 = cx + 34, W = x1 - x0;
    const wrap = (i: number, gap: number, k: number) => { const L = Math.ceil(W / gap) * gap; let x = (i * gap - D * k - cx * k) % L; if (x < 0) x += L; return cx + (x > L / 2 ? x - L : x); }, each = (gap: number, k: number, f: (x: number, i: number) => void) => { for (let i = 0; i < Math.ceil(W / gap); i++) f(wrap(i, gap, k), i); };
    // far to near: hills, blocks with their lights on, trees, the other carriageway
    each(17, 0.05, (x, i) => K.e(x, 0.6, 13, 5 + ((i * 7) % 5) * 0.6, 0x141f42)); each(7.5, 0.13, (x, i) => { const h = 3.4 + ((i * 53) % 7) * 0.75; K.r(x, -h, 3.6, h, 0x111a38); for (let q = 0; q < 6; q++) if ((i * 5 + q * 3) % 7 < 3) K.r(x + 0.5 + (q % 3) * 1, -h + 0.6 + Math.floor(q / 3) * 1.1, 0.4, 0.5, 0xffcf7a, 0.45); });
    each(4.2, 0.34, (x, i) => { const h = 1.5 + ((i * 37) % 11) * 0.12; K.p([x - 1, -0.6, x, -0.8 - h, x + 1, -0.6], 0x0d1530); }); K.r(x0, -0.95, W, 0.95, 0x182140).r(x0, -0.95, W, 0.06, 0x2c3a66);
    for (let i = 0; i < 4; i++) { const L = W + 40, x = cx + L / 2 - ((D * 2.1 + i * 31 + cx) % L); K.c(x, -0.72, 0.09, LAMP).c(x + 0.5, -0.72, 0.09, LAMP).e(x + 0.2, -0.72, 1.5, 0.3, LAMP, 0.16).p([x, -0.72, x - 5, -0.95, x - 5, -0.45], LAMP, 0.07); }
    each(12, 1, (x) => { K.r(x - 0.06, -7.6, 0.12, 7, 0x24345c).r(x - 1.5, -7.62, 1.5, 0.1, 0x24345c).r(x - 1.6, -7.56, 0.7, 0.1, LAMP).p([x - 1.6, -7.45, x - 0.9, -7.45, x + 0.9, -0.3, x - 3.4, -0.3], 0xffd993, 0.05); });
    K.r(x0, -0.62, W, 0.13, 0x4a5c8a).r(x0, -0.62, W, 0.03, 0x8fa6da); each(2.4, 1, (x) => K.r(x, -0.5, 0.09, 0.5, 0x33426b));
    M.r(x0, -0.06, W, 5, 0x1b2138).r(x0, -0.06, W, 0.06, 0x3a4568); each(5, 1, (x) => M.r(x, 0.72, 2.4, 0.08, 0xcdd6ee, 0.75)); M.r(x0, 1.6, W, 0.09, 0xcdd6ee, 0.35); each(3.1, 1, (x, i) => M.r(x, 0.25 + ((i * 7) % 5) * 0.24, 1.3, 0.02, 0x2c3558));
    r.cars.forEach((c, i) => { const m = p.go ? mood(c, p.t) : 0; this.sway[i] = (this.sway[i] ?? 0) + (m - (this.sway[i] ?? 0)) * (1 - Math.exp(-gdt * 6)); this.one(M, c, rearOf(c, p.t), m, D, i, r); });
    const b = bridge(l, p.go ? p.t : -99); if (b !== null && b > x0 - 4 && b < x1 + 4) { const y = r.ceil; F.r(b - 0.7, y - 1.15, 1.4, 1.2, 0x33426b).r(b - 0.7, y - 0.05, 1.4, 0.1, 0x8fa6da).r(b - 0.7, y - 0.85, 1.4, 0.4, 0xffc24a); for (let q = 0; q < 3; q++) F.p([b - 0.6 + q * 0.45, y - 0.45, b - 0.4 + q * 0.45, y - 0.45, b - 0.2 + q * 0.45, y - 0.85, b - 0.4 + q * 0.45, y - 0.85], INK); K.r(b - 0.5, y, 1, -y - 0.5, 0x24345c); }
  }
  private one(d: Draw, c: Vehicle, X: number, m: number, D: number, i: number, r: Road) {
    const a = D * 2.2 + i, jig = Math.sin(this.t * 23 + i * 2) * 0.012, x = (v: number) => X + v, R = (u: number, y: number, w: number, h: number, col: number, al = 1) => d.r(x(u), y + jig, w, h, col, al), Q = (u: number, y: number, w: number, h: number, q: number, col: number, al = 1) => d.rr(x(u), y + jig, w, h, q, col, al), P = (l: number[], col: number, al = 1) => d.p(l.map((v, k) => (k % 2 ? v + jig : x(v))), col, al), L = c.L;
    d.e(x(L / 2), 0.05, L / 2 + 0.2, 0.12, 0x05070f, 0.5);
    if (c.k === 'tow') {
      R(0, -0.75, 7.2, 0.35, INK); R(0, -1.15, 5.2, 0.14, 0xffc24a); R(0, -1.03, 5.2, 0.3, 0xd79b2a); for (let q = 0; q < 6; q++) P([0.2 + q * 0.85, -0.73, 0.55 + q * 0.85, -0.73, 0.8 + q * 0.85, -1.01, 0.45 + q * 0.85, -1.01], INK); d.l([x(4.6), -1.1, x(4.9), -2.7, x(3.5), -3.2], 0.13, 0xd79b2a).l([x(3.5), -3.2, x(3.5), -2.55], 0.03, 0xdfe6f2).c(x(3.5), -2.48, 0.09, 0xdfe6f2);
      Q(5.2, -2.35, 2, 1.8, 0.18, 0xffc24a); P([6.2, -2.2, 6.9, -2.2, 7.15, -1.55, 6.2, -1.55], GLASS); Q(5.3, -2.2, 0.75, 0.65, 0.08, GLASS, 0.8); R(6.9, -1.15, 0.5, 0.6, 0xd79b2a); const on = Math.sin(this.t * 9) > 0; Q(5.9, -2.55, 0.5, 0.2, 0.06, 0xff9a2e); if (on) d.c(x(6.15), -2.45, 1, 0xff9a2e, 0.2); for (const u of [1.1, 2, 6.1]) this.wheel(d, x(u), 0.42, a);
    } else if (c.k === 'hatch') {
      Q(0, -1.1, 4.3, 0.75, 0.2, 0xc23b4e); P([0.35, -1.05, 0.65, -1.5, 2.6, -1.5, 3.2, -1.05], 0x9c2c3e); P([0.6, -1.08, 0.8, -1.42, 1.55, -1.42, 1.55, -1.08], GLASS); P([1.68, -1.08, 1.68, -1.42, 2.5, -1.42, 2.95, -1.08], GLASS); R(1.7, -0.85, 0.3, 0.05, 0xf1ead9); for (const u of [0.85, 3.4]) this.wheel(d, x(u), 0.33, a * 1.2);
    } else if (c.k === 'carrier') {
      R(0, -0.95, 11.2, 0.14, RIM); R(0, -0.81, 11.4, 0.36, 0x2b3b70); R(0.4, -3.55, 10.2, 0.14, RIM); R(0.4, -3.41, 10.2, 0.1, 0x2b3b70); for (const u of [0.5, 3.6, 6.1, 10.35]) R(u, -3.4, 0.14, 2.5, 0x4a5c8a); d.l([x(0.6), -0.95, x(3.6), -3.4], 0.05, 0x4a5c8a).l([x(3.7), -3.4, x(6.1), -0.95], 0.05, 0x4a5c8a);
      Q(6.4, -1.75, 3.8, 0.62, 0.18, 0xe9e2cf); P([6.8, -1.7, 7.1, -2.3, 9, -2.3, 9.6, -1.7], 0xcfc6ae); P([7, -1.76, 7.25, -2.22, 8, -2.22, 8, -1.76], GLASS); P([8.12, -1.76, 8.12, -2.22, 8.9, -2.22, 9.35, -1.76], GLASS); for (const u of [7.2, 9.4]) d.c(x(u), -1.22, 0.27, TYRE).o(x(u), -1.22, 0.16, 0.04, RIM);
      Q(11.5, -2.9, 1.8, 2.45, 0.16, 0x3f7fd0); P([12.3, -2.7, 13.05, -2.7, 13.3, -1.85, 12.3, -1.85], GLASS); R(11.5, -1.5, 1.9, 0.1, 0xf1ead9); for (const u of [1.6, 2.6, 3.6, 10.6, 12.5]) this.wheel(d, x(u), 0.42, a);
    } else if (c.k === 'lorry') {
      R(0, -1, 10.8, 0.4, INK); R(0, -4, 8.6, 3, 0x2a7f86); R(0, -4, 8.6, 0.12, 0x9fe6dc); R(0, -1.12, 8.6, 0.12, 0x1d5a60); for (let q = 1; q < 8; q++) R(q * 1.07, -3.88, 0.04, 2.76, 0x226b72); P([1.4, -1.9, 2.6, -3.2, 3.4, -3.2, 2.2, -1.9], 0xf1ead9, 0.9); P([3, -1.9, 4.2, -3.2, 5, -3.2, 3.8, -1.9], 0xf1ead9, 0.9); P([4.6, -1.9, 5.8, -3.2, 6.6, -3.2, 5.4, -1.9], 0xf1ead9, 0.9); for (let q = 0; q < 8; q++) R(-0.1, -3.7 + q * 0.33, 0.12, 0.06, 0xdfe6f2); R(-0.1, -3.8, 0.05, 2.7, 0xdfe6f2);
      Q(9, -3, 2.1, 2.5, 0.18, 0xe06a3a); P([9.9, -2.8, 10.75, -2.8, 11.05, -1.9, 9.9, -1.9], GLASS); R(9, -1.4, 2.2, 0.12, 0xf1ead9); for (const u of [1.1, 2.1, 3.1, 8, 10.1]) this.wheel(d, x(u), 0.46, a);
    } else {
      R(0, -0.8, 5.6, 0.4, INK); Q(0, -2.7, 4.35, 2.1, 0.1, 0x5d6b86); R(0, -2.7, 4.3, 0.12, 0xaab6cf); R(0, -1.45, 4.3, 0.22, 0xffc24a); for (const u of [0.15, 1.5, 2.85, 4.1]) for (const y of [-2.45, -1.75, -0.8]) d.c(x(u), y, 0.045, 0xaab6cf); d.c(x(2.15), -2.02, 0.36, 0xffc24a).o(x(2.15), -2.02, 0.26, 0.05, 0x5d6b86); R(2.11, -2.2, 0.08, 0.36, 0x5d6b86);
      Q(4.25, -2.1, 1.5, 1.6, 0.16, 0x4b5873); P([4.7, -1.95, 5.35, -1.95, 5.65, -1.35, 4.7, -1.35], GLASS); for (const u of [1.1, 4.7]) this.wheel(d, x(u), 0.42, a);
      if (r.to === i) { const on = Math.sin(this.t * 6 + 1) > 0; d.c(x(0.1), -2.55, 0.08, on ? 0xff3b4e : 0x4a1520); }
    }
    // tail, head, brakes, exhaust
    const ty = c.k === 'hatch' ? -0.85 : -0.68, hy = c.k === 'hatch' ? -0.8 : -0.85; d.c(x(0.04), ty, 0.09, m < 0 ? 0xff5a6a : 0x8a1f30); if (m < 0) d.c(x(0), ty, 0.55, 0xff3b4e, 0.35).c(x(0), ty, 1.3, 0xff3b4e, 0.16).e(x(-0.6), 0.05, 1.8, 0.12, 0xff3b4e, 0.25);
    d.c(x(L - 0.06), hy, 0.1, LAMP).p([x(L), hy - 0.06, x(L + 5.5), hy - 0.45, x(L + 5.5), 0, x(L), hy + 0.1], LAMP, 0.1);
    if (m > 0) for (let q = 0; q < 5; q++) { const k = (this.t * 2.4 + q / 5) % 1; d.c(x(-0.2 - k * 2.6), -0.42 - k * 0.5, 0.1 + k * 0.4, 0xb9c4e0, 0.4 * (1 - k)); }
  }
}
