import { Text } from 'pixi.js';
import type { Level } from '../sim/level';
import { bridge, mood, rearOf, ROAD, TAR, type Rig, type Vehicle } from '../sim/road';
import type { World } from '../sim/sim';
import { Draw } from './furniture';
import { S } from './scale';
const TYRE = 0x0b0f1c, RIM = 0x8fa6da, GLASS = 0x86c5ef, INK = 0x141a2c, LAMP = 0xfff3cf, CREAM = 0xf1ead9;
/** Paint, and the same paint in the shade. */
const PAINT: [number, number][] = [[0xc23b4e, 0x8f2a3b], [0x3f7fd0, 0x2c5c9c], [0xe0a13a, 0xa87424], [0x3f9a86, 0x2b6e60], [0xcfd6e6, 0x98a3bd], [0x8a62c4, 0x634590]];
const SAYS: Record<Rig['k'], string[]> = { lorry: ['HOW’S MY DRIVING?', 'THIS VEHICLE IS REVERSING', 'IF YOU CAN READ THIS, GET OFF'], bus: ['SORRY, NOT IN SERVICE', 'EXPRESS. STOPS FOR NOBODY'], open: ['SEE THE CITY FROM ABOVE', 'SIGHTS NOT INCLUDED'], bank: ['NO MONEY LEFT IN THIS VEHICLE OVERNIGHT'], flat: ['WIDE LOAD', 'LONG VEHICLE. TALL, TOO'] };
/** The motorway going past, and everything that's on it with you. Vehicles are measured up from the tarmac. */
export class RoadArt {
  /** How far down the road it's got. */ run = 0; private t = 0; private sway: number[] = [];
  private wheel(d: Draw, x: number, r: number, a: number) { d.c(x, -r, r, TYRE).o(x, -r, r * 0.62, 0.05, RIM); for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3, q = r * 0.55; d.l([x - Math.cos(b) * q, -r - Math.sin(b) * q, x + Math.cos(b) * q, -r + Math.sin(b) * q], 0.04, 0x5a70ac); } }
  /** What doesn't change about the big ones: chassis, cab and load. */
  fixed(l: Level, d: Draw): Text[] {
    const r = l.out!.road!, out: Text[] = [], write = (s: string, x: number, y: number, h: number, wide: number, fill: number, mid = false) => { const t = new Text({ text: s, style: { fontFamily: 'Anton', fontSize: 30, fill, letterSpacing: 3 }, resolution: 2 }); t.anchor.set(mid ? 0.5 : 0, 0.5); t.scale.set(Math.min((h * S) / 30, (wide * S) / t.width)); t.position.set(x * S, y * S); out.push(t); };
    r.rigs.forEach((q, n) => {
      const [P, Q] = PAINT[q.hue], a = q.x0 + 1.3, c = q.body, X = q.x1, bus = q.k === 'bus' || q.k === 'open', bank = q.k === 'bank', body = bank ? 0x5d6b86 : q.k === 'flat' ? 0x3a4663 : P, dim = bank ? 0x434f68 : q.k === 'flat' ? 0x28324c : Q; d.oy = TAR;
      d.r(q.x0, -0.92, X - q.x0 - (bus ? 0 : 0.5), 0.3, INK); if (!bus) d.r(a, -0.92, c - a, 0.42, body).r(a, -0.56, c - a, 0.06, dim).r(c, -0.8, 0.4, 0.14, 0x5a6172); else d.rr(a, -0.92, X - a, 0.62, 0.08, body).r(a, -0.4, X - a, 0.08, dim);
      if (bank) for (let x = a + 0.2; x < c; x += 0.55) d.c(x, -0.84, 0.035, 0xaab6cf); if (q.k === 'flat') for (let x = a + 7.6; x < c - 1.6; x += 0.8) d.p([x, -0.52, x + 0.35, -0.52, x + 0.6, -0.6, x + 0.25, -0.6], 0xffc24a);
      write(SAYS[q.k][(n + q.hue) % SAYS[q.k].length], a + (bus ? 3.4 : 3.9), TAR - 0.73, 0.3, c - a - 5, q.k === 'flat' ? 0xffd34d : q.hue === 4 && !bank ? INK : CREAM); d.oy = 0;
      if (bus) { // the front of it, and whoever's driving
        const m = l.solids.find((s) => s.k === 'cab' && Math.abs(s.x1 - X) < 0.05)!, y = m.y0; d.r(m.x0, y, X - m.x0, 0.9 - y, body).r(m.x0, y, X - m.x0, 0.32, INK).rr(m.x0 + 0.25, y + 0.55, 0.95, 1.4, 0.08, GLASS, 0.85).p([X - 1, y + 0.55, X - 0.12, y + 0.55, X - 0.02, y + 1.95, X - 1, y + 1.95], GLASS); this.driver(d, X - 0.95, y + 1.9); d.r(m.x0, y + 2.25, X - m.x0, 0.08, dim).r(X - 0.1, 0.35, 0.2, 0.35, 0x8fa6da); write(q.k === 'open' ? 'TOURS' : String(7 + q.hue * 13), (m.x0 + X) / 2, y + 0.17, 0.24, 1.9, 0xffc24a, true); if (q.k === 'open') for (let x = a; x < c; x += 0.02 + (c - a) / 14) d.r(x, -3.4 - 0.9, 0.05, 0.9, 0xcdd6ee); if (q.k === 'open') d.r(a, -4.33, c - a, 0.07, 0xcdd6ee); d.r(a - 0.06, q.top, 0.08, -q.top, body);
      } else {
        const m = l.solids.find((s) => s.k === 'cab' && Math.abs(s.x1 - X) < 0.05)!, y = m.y0, x = m.x0, hue = bank ? 0x4b5873 : q.k === 'flat' ? P : Q, nose = X - 0.02; d.rr(x, y, X - x, 0.65 - y, 0.2, hue).r(x, y + 0.24, 0.3, 0.2, 0x000000, 0.15); d.p([nose - 1.35, y + 0.22, nose - 0.32, y + 0.22, nose - 0.04, y + 1.12, nose - 1.35, y + 1.12], GLASS); this.driver(d, nose - 1.02, y + 1.1); d.r(nose - 1.42, y + 0.2, 0.04, 0.55 - y, 0x000000, 0.25).r(nose - 1.3, y + 1.35, 0.28, 0.05, CREAM).r(x + 0.1, y + 1.25, X - x - 0.1, 0.09, bank ? 0xffc24a : CREAM, 0.85).r(nose - 0.35, 0.3, 0.42, 0.42, 0x8fa6da); if (!bank) d.r(x + 0.12, y - 0.75, 0.12, 0.95, RIM).c(x + 0.18, y - 0.75, 0.09, INK); else d.c(x + 0.62, y + 0.75, 0.3, 0xffc24a).c(x + 0.62, y + 0.75, 0.21, 0x4b5873).r(x + 0.58, y + 0.6, 0.08, 0.3, 0xffc24a);
      }
      d.r(c - 0.02, q.k === 'flat' ? -0.02 : q.top + 0.3, 0.07, q.k === 'flat' ? 0.4 : -q.top - 0.3, 0x4a62a0); if (!bus && q.k !== 'flat') { d.r(a, q.top + 0.19, c - a, 0.1, body); d.r(q.x0 + 1.24, q.top + 0.1, 0.07, -q.top - 2.4, body); }
      if (q.cargo) this.load(d, q.cargo.k, q.cargo.x, q.cargo.w, q.hue, write);
    }); return out;
  }
  private driver(d: Draw, x: number, y: number) { d.rr(x - 0.2, y - 0.4, 0.42, 0.4, 0.1, 0x2a3556).c(x + 0.03, y - 0.55, 0.16, 0xd7a07a).r(x - 0.15, y - 0.74, 0.38, 0.1, 0x9c3140); }
  private load(d: Draw, k: NonNullable<Rig['cargo']>['k'], x: number, w: number, hue: number, write: (s: string, x: number, y: number, h: number, wide: number, fill: number, mid?: boolean) => void) {
    const Y = 0xffb43a, y2 = 0xc98320; if (k === 'digger') {
      d.rr(x, -0.72, 2.8, 0.72, 0.34, INK); for (let i = 0; i < 4; i++) d.c(x + 0.4 + i * 0.67, -0.36, 0.22, 0x4a5272); d.rr(x, -1.7, 2.8, 1, 0.12, Y).r(x, -1.05, 2.8, 0.12, y2).rr(x + 0.9, -3.1, 1.7, 1.45, 0.1, Y).rr(x + 1.1, -2.92, 1.3, 1, 0.06, GLASS).r(x + 0.15, -1.98, 0.5, 0.3, y2);
      d.l([x + 2.7, -1.5, x + 3.5, -3.3, x + 5, -2.5], 0.34, Y).l([x + 5, -2.5, x + 5.3, -0.9], 0.26, y2).c(x + 3.5, -3.3, 0.14, INK).c(x + 5, -2.5, 0.12, INK).l([x + 2.8, -1.9, x + 3.7, -2.9], 0.08, RIM).p([x + 4.7, -0.9, x + 5.8, -0.9, x + 5.6, 0, x + 4.9, 0], y2); for (let i = 0; i < 3; i++) d.p([x + 4.95 + i * 0.22, 0, x + 5.05 + i * 0.22, 0, x + 5 + i * 0.22, -0.12], RIM);
    } else if (k === 'pipes') for (const [cx, cy, r] of [[0.75, -0.75, 0.75], [2.25, -0.75, 0.75], [3.75, -0.75, 0.75], [1.45, -2.12, 0.68], [3.05, -2.12, 0.68], [2.25, -3.43, 0.67]]) d.c(x + cx, cy, r, 0x9aa3b8).c(x + cx, cy, r * 0.74, 0x1a2038).o(x + cx, cy, r - 0.03, 0.05, 0xc9d1e2).e(x + cx, cy + r * 0.5, r * 0.4, r * 0.12, 0x33406a);
    else if (k === 'head') { // somebody important, on his back
      d.rr(x, -2.5, 4.2, 2.5, 0.7, 0x9fa8bc).p([x + 1.55, -2.45, x + 1.75, -3.3, x + 2.55, -3.3, x + 2.75, -2.45], 0xb4bccd).rr(x, -2.4, 0.95, 2.4, 0.3, 0x7f889e).p([x + 3.6, -2.42, x + 4.2, -1.9, x + 4.2, -0.4, x + 3.3, 0], 0x8d96ab).e(x + 1.3, -2.3, 0.28, 0.13, 0x5f6880).l([x + 2.98, -2.45, x + 3.05, -2.05], 0.09, 0x5f6880).e(x + 1.9, -1.1, 0.3, 0.45, 0x7f889e).e(x + 1.9, -1.1, 0.16, 0.28, 0x6b748a).r(x + 0.3, -0.1, 3.6, 0.1, 0x5b3423);
    } else if (k === 'boat') { d.p([x, -1.8, x + 6.4, -1.8, x + 5.4, -0.25, x + 0.5, -0.25], CREAM).p([x + 0.32, -0.95, x + 5.86, -0.95, x + 5.4, -0.25, x + 0.5, -0.25], 0xc23b4e).r(x, -1.86, 6.4, 0.12, 0x7a4a2c).rr(x + 1.2, -3.2, 1.8, 1.4, 0.08, CREAM).r(x + 1.1, -3.24, 2, 0.12, 0x7a4a2c).rr(x + 1.4, -2.95, 0.6, 0.55, 0.06, GLASS).rr(x + 2.15, -2.95, 0.6, 0.55, 0.06, GLASS).p([x + 0.9, 0, x + 1.3, -0.4, x + 1.7, 0], INK).p([x + 4.2, 0, x + 4.6, -0.4, x + 5, 0], INK); write('UNSINKABLE II', x + 3.1, -1.4, 0.32, 2.6, 0x2c5c9c); }
    else if (k === 'house') { const m = x + w / 2; d.r(x - 0.14, -3.52, w + 0.28, 0.14, 0x9c5a44); for (let i = 0; i < 9; i++) d.r(x - 0.1 + (i * w) / 9, -3.4, w / 9 - 0.05, 0.24, 0xb06a50); for (const e of [x - 0.1, x + w]) for (let i = 0; i < 9; i++) d.r(e, -3.1 + i * 0.35, 0.1, 0.28, 0xb06a50); void m; }
    else { d.r(x, -3.42, w, 0.24, PAINT[hue][1]); for (const e of [x - 0.06, x + w - 0.08]) d.r(e, -3.4, 0.14, 3.4, PAINT[hue][1]); }
    if (k !== 'house' && k !== 'box') d.l([x - 0.35, 0, x + 0.25, k === 'digger' ? -1.1 : -0.9], 0.05, 0xff9a2e).l([x + w + 0.35, 0, x + w - 0.25, -0.7], 0.05, 0xff9a2e);
  }
  draw(l: Level, w: World, gdt: number, cx: number, half: number, K: Draw, M: Draw, F: Draw, G: Draw) {
    const r = l.out!.road!, p = w.place!; this.t += gdt; if (w.hero.stop <= 0) this.run += gdt * ROAD; const D = this.run, x0 = cx - half, x1 = cx + half, W = x1 - x0; K.oy = M.oy = TAR;
    const wrap = (i: number, gap: number, k: number) => { const L = Math.ceil(W / gap + 1) * gap; let x = (i * gap - D * k - cx * k) % L; if (x < 0) x += L; return cx + (x > L / 2 ? x - L : x); }, each = (gap: number, k: number, f: (x: number, i: number) => void) => { for (let i = 0; i < Math.ceil(W / gap + 1); i++) f(wrap(i, gap, k), i); };
    // far to near: hills, blocks with their lights on, trees, the other carriageway
    each(17, 0.05, (x, i) => K.e(x, 0.6, 13, 5 + ((i * 7) % 5) * 0.6, 0x141f42)); each(7.5, 0.13, (x, i) => { const h = 3.4 + ((i * 53) % 7) * 0.75; K.r(x, -h, 3.6, h, 0x111a38); for (let q = 0; q < 6; q++) if ((i * 5 + q * 3) % 7 < 3) K.r(x + 0.5 + (q % 3) * 1, -h + 0.6 + Math.floor(q / 3) * 1.1, 0.4, 0.5, 0xffcf7a, 0.45); });
    each(4.2, 0.34, (x, i) => { const h = 1.5 + ((i * 37) % 11) * 0.12; K.p([x - 1, -0.6, x, -0.8 - h, x + 1, -0.6], 0x0d1530); }); K.r(x0, -0.95, W, 0.95, 0x182140).r(x0, -0.95, W, 0.06, 0x2c3a66);
    for (let i = 0; i < 4; i++) { const L = W + 40, x = cx + L / 2 - ((D * 2.1 + i * 31 + cx) % L); K.c(x, -0.72, 0.09, LAMP).c(x + 0.5, -0.72, 0.09, LAMP).e(x + 0.2, -0.72, 1.5, 0.3, LAMP, 0.16).p([x, -0.72, x - 5, -0.95, x - 5, -0.45], LAMP, 0.07); }
    each(14, 1, (x) => { K.r(x - 0.06, -9.6, 0.12, 9, 0x24345c).r(x - 1.5, -9.62, 1.5, 0.1, 0x24345c).r(x - 1.6, -9.56, 0.7, 0.1, LAMP).p([x - 1.6, -9.45, x - 0.9, -9.45, x + 1.2, -0.3, x - 3.7, -0.3], 0xffd993, 0.05); });
    K.r(x0, -0.62, W, 0.13, 0x4a5c8a).r(x0, -0.62, W, 0.03, 0x8fa6da); each(2.4, 1, (x) => K.r(x, -0.5, 0.09, 0.5, 0x33426b));
    M.r(x0, -0.06, W, 5, 0x1b2138).r(x0, -0.06, W, 0.06, 0x3a4568); each(5, 1, (x) => M.r(x, 0.72, 2.4, 0.08, 0xcdd6ee, 0.75)); M.r(x0, 1.6, W, 0.09, 0xcdd6ee, 0.35); each(3.1, 1, (x, i) => M.r(x, 0.25 + ((i * 7) % 5) * 0.24, 1.3, 0.02, 0x2c3558));
    r.cars.forEach((c, i) => { const m = p.go ? mood(c, p.t) : 0, X = rearOf(c, p.t); this.sway[i] = (this.sway[i] ?? 0) + (m - (this.sway[i] ?? 0)) * (1 - Math.exp(-gdt * 6)); if (X < x1 && X + c.L + 6 > x0) this.one(M, c, X, m, D, i); });
    for (const q of r.rigs) if (q.x0 < x1 + 6 && q.x1 > x0 - 6) {
      const a = q.x0 + 1.3, bus = q.k === 'bus' || q.k === 'open'; M.e((q.x0 + q.x1) / 2, 0.05, (q.x1 - q.x0) / 2 + 0.2, 0.13, 0x05070f, 0.5); for (const x of bus ? [a + 2.3, q.x1 - 1.5] : q.k === 'bank' ? [a + 1.5, a + 2.6, q.x1 - 1.1] : [a + 0.9, a + 1.9, a + 2.9, q.body - 0.7, q.x1 - 1.15]) this.wheel(M, x, 0.48, D * 2 + x);
      M.c(q.x0 + 0.05, -0.78, 0.09, 0xff3b4e).c(q.x0, -0.78, 0.5, 0xff3b4e, 0.16).c(q.x1 - 0.02, -0.75, 0.11, LAMP).p([q.x1, -0.82, q.x1 + 6, -1.2, q.x1 + 6, 0, q.x1, -0.65], LAMP, 0.1);
      for (const R of l.rooms) if (R.style === 'coach' && R.x0 > q.x0 && R.x1 <= q.x1) for (let x = R.x0 + 0.7; x < R.x1 - 1.3; x += 1.8) { const y = R.y1 - 2.35; G.rr(x - 0.05, y - 0.05, 1.5, 1.05, 0.12, 0x4a5c8a).rr(x, y, 1.4, 0.95, 0.09, 0x16224a); for (let i = 0; i < 4; i++) { const g = (((i * 17 - D * 0.8) % 68) + 68) % 68, u = q.x0 - 20 + g, e = Math.max(x, u), b = Math.min(x + 1.4, u + 0.8); if (b > e) G.r(e, y + 0.3 + (i % 3) * 0.16, b - e, 0.05, 0xffcf7a, 0.8); } }
    }
    K.oy = M.oy = 0; const b = bridge(l, p.go ? p.t : -99); if (b !== null && b > x0 - 4 && b < x1 + 4) { const y = r.ceil; F.r(b - 0.9, y - 1.9, 1.8, 1.95, 0x33426b).r(b - 0.9, y - 0.05, 1.8, 0.1, 0x8fa6da).r(b - 0.9, y - 0.75, 1.8, 0.5, 0xffc24a); for (let q = 0; q < 3; q++) F.p([b - 0.8 + q * 0.6, y - 0.25, b - 0.55 + q * 0.6, y - 0.25, b - 0.3 + q * 0.6, y - 0.75, b - 0.55 + q * 0.6, y - 0.75], INK); F.r(b - 0.9, y - 2.8, 0.06, 0.9, 0x5a70ac).r(b + 0.84, y - 2.8, 0.06, 0.9, 0x5a70ac).r(b - 0.9, y - 2.8, 1.8, 0.06, 0x5a70ac); K.r(b - 0.65, y, 1.3, TAR - y, 0x3f4d78).r(b - 0.65, y, 0.14, TAR - y, 0x6a7cb0).r(b + 0.35, y, 0.3, TAR - y, 0x2c3760); }
  }
  /** One of the small ones. */
  private one(d: Draw, c: Vehicle, X: number, m: number, D: number, i: number) {
    const a = D * 2.2 + i, jig = Math.sin(this.t * 23 + i * 2) * 0.012, x = (v: number) => X + v, R = (u: number, y: number, w: number, h: number, col: number, al = 1) => d.r(x(u), y + jig, w, h, col, al), Q = (u: number, y: number, w: number, h: number, q: number, col: number, al = 1) => d.rr(x(u), y + jig, w, h, q, col, al), P = (l: number[], col: number, al = 1) => d.p(l.map((v, k) => (k % 2 ? v + jig : x(v))), col, al), L = c.L, [hue, dim] = PAINT[c.hue];
    d.e(x(L / 2), 0.05, L / 2 + 0.2, 0.12, 0x05070f, 0.5);
    if (c.k === 'tow') {
      R(0, -0.75, 7.2, 0.35, INK); R(0, -1.15, 5.2, 0.14, 0xffc24a); R(0, -1.03, 5.2, 0.3, 0xd79b2a); for (let q = 0; q < 6; q++) P([0.2 + q * 0.85, -0.73, 0.55 + q * 0.85, -0.73, 0.8 + q * 0.85, -1.01, 0.45 + q * 0.85, -1.01], INK); d.l([x(4.6), -1.1, x(4.9), -2.7, x(3.5), -3.2], 0.13, 0xd79b2a).l([x(3.5), -3.2, x(3.5), -2.55], 0.03, 0xdfe6f2).c(x(3.5), -2.48, 0.09, 0xdfe6f2);
      Q(5.2, -2.35, 2, 1.8, 0.18, 0xffc24a); P([6.2, -2.2, 6.9, -2.2, 7.15, -1.55, 6.2, -1.55], GLASS); Q(5.3, -2.2, 0.75, 0.65, 0.08, GLASS, 0.8); R(6.9, -1.15, 0.5, 0.6, 0xd79b2a); const on = Math.sin(this.t * 9) > 0; Q(5.9, -2.55, 0.5, 0.2, 0.06, 0xff9a2e); if (on) d.c(x(6.15), -2.45, 1, 0xff9a2e, 0.2); for (const u of [1.1, 2, 6.1]) this.wheel(d, x(u), 0.42, a);
    } else if (c.k === 'hatch') {
      Q(0, -1.1, 4.3, 0.75, 0.2, hue); P([0.35, -1.05, 0.65, -1.5, 2.6, -1.5, 3.2, -1.05], dim); P([0.6, -1.08, 0.8, -1.42, 1.55, -1.42, 1.55, -1.08], GLASS); P([1.68, -1.08, 1.68, -1.42, 2.5, -1.42, 2.95, -1.08], GLASS); R(1.7, -0.85, 0.3, 0.05, CREAM); for (const u of [0.85, 3.4]) this.wheel(d, x(u), 0.33, a * 1.2);
    } else if (c.k === 'van') {
      R(0, -0.7, 5.2, 0.3, INK); Q(0, -2.35, 4.25, 1.8, 0.14, hue); Q(3.4, -1.25, 1.9, 0.75, 0.16, hue); P([3.1, -2.15, 4, -2.15, 4.55, -1.25, 3.1, -1.25], GLASS); R(0, -1.15, 5.2, 0.14, dim); R(2.95, -2.2, 0.04, 1.5, dim); R(0.15, -2.35, 3.8, 0.07, 0xffffff, 0.35); P([0.8, -1.35, 1.1, -2, 1.7, -2, 1.4, -1.35], CREAM, 0.7); P([1.6, -1.35, 1.9, -2, 2.5, -2, 2.2, -1.35], CREAM, 0.7); for (const u of [0.95, 4.2]) this.wheel(d, x(u), 0.38, a * 1.1);
    } else {
      R(0, -0.65, 4.9, 0.25, INK); Q(0, -1.02, 5, 0.6, 0.12, hue); R(0.05, -0.9, 2.3, 0.1, dim); Q(2.35, -1.7, 1.55, 1.1, 0.14, hue); P([2.55, -1.58, 3.45, -1.58, 3.8, -1.05, 2.55, -1.05], GLASS); for (let q = 0; q < 3; q++) R(0.3 + q * 0.65, -0.94, 0.5, 0.1, 0x9a6a44); for (const u of [0.95, 4]) this.wheel(d, x(u), 0.4, a * 1.1);
    }
    // tail, head, brakes, exhaust
    const ty = c.k === 'tow' ? -0.68 : -0.85, hy = -0.8; d.c(x(0.04), ty, 0.09, m < 0 ? 0xff5a6a : 0x8a1f30); if (m < 0) d.c(x(0), ty, 0.55, 0xff3b4e, 0.35).c(x(0), ty, 1.3, 0xff3b4e, 0.16).e(x(-0.6), 0.05, 1.8, 0.12, 0xff3b4e, 0.25);
    d.c(x(L - 0.06), hy, 0.1, LAMP).p([x(L), hy - 0.06, x(L + 5.5), hy - 0.45, x(L + 5.5), 0, x(L), hy + 0.1], LAMP, 0.1);
    if (m > 0) for (let q = 0; q < 5; q++) { const k = (this.t * 2.4 + q / 5) % 1; d.c(x(-0.2 - k * 2.6), -0.42 - k * 0.5, 0.1 + k * 0.4, 0xb9c4e0, 0.4 * (1 - k)); }
  }
}
