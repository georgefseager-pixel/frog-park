import { Container, Graphics, Text } from 'pixi.js';
import type { Level } from '../sim/level';
import { bridge, mood, rearOf, ROAD, TAR, type Rig } from '../sim/road';
import type { World } from '../sim/sim';
import { Draw } from './furniture';
import { S } from './scale';
import { bloom, Motor, wheel } from './vehicles';
const RIM = 0x9aa7bf, INK = 0x10141f, LAMP = 0xfff3cf, CREAM = 0xf1ead9, AMBER = 0xffb43a;
/** Paint, and the same paint in the shade. */
const PAINT: [number, number][] = [[0xc23b4e, 0x8f2a3b], [0x3f7fd0, 0x2c5c9c], [0xe0a13a, 0xa87424], [0x3f9a86, 0x2b6e60], [0xcfd6e6, 0x98a3bd], [0x8a62c4, 0x634590]];
const SAYS: Record<Rig['k'], string[]> = { lorry: ['HOW’S MY DRIVING?', 'THIS VEHICLE IS REVERSING', 'IF YOU CAN READ THIS, GET OFF'], bus: ['SORRY, NOT IN SERVICE', 'EXPRESS. STOPS FOR NOBODY'], open: ['SEE THE CITY FROM ABOVE', 'SIGHTS NOT INCLUDED'], bank: ['NO MONEY LEFT IN THIS VEHICLE OVERNIGHT'], flat: ['WIDE LOAD', 'LONG VEHICLE. TALL, TOO'] }, VANS = ['WE MOVE BEES', 'FISH', 'DRAINS', 'MOBILE DISCO', 'WINDOWS', 'PIANOS TUNED'], EXITS = ['DOCKS', 'MUSEUM', 'MERCER STREET', 'FUNFAIR', 'HOSPITAL', 'CITY CENTRE', 'BANK QUARTER'];
/** A number between nought and one that's always the same for the same two. */
const roll = (a: number, b: number) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
/** Things by the roadside, going round and round. `k`: how fast they go past, against the road itself. */
interface Strip { gap: number; k: number; all: Container[] }
/** The motorway going past, and everything that's on it with you. */
export class RoadArt {
  /** How far down the road it's got. */ run = 0; private t = 0; private sway: number[] = [];
  /** Hills, town, trees and signs. */ far = new Container(); /** Everything with an engine. */ rides = new Container(); private shine = new Graphics();
  private strips: Strip[] = []; private cars: Motor[] = []; private cabs: Motor[] = []; private axles: Graphics[] = []; private bang: [number, number] | null = null;
  /** A loud noise, for anybody near enough. */
  loud(x: number, y: number) { this.bang = [x, y]; }
  private text(s: string, x: number, y: number, h: number, wide: number, fill: number, mid = false) { const t = new Text({ text: s, style: { fontFamily: 'Anton', fontSize: 30, fill, letterSpacing: 3 }, resolution: 2 }); t.anchor.set(mid ? 0.5 : 0, 0.5); t.scale.set(Math.min((h * S) / 30, (wide * S) / t.width)); t.position.set(x * S, y * S); return t; }
  private strip(gap: number, k: number, make: (d: Draw, i: number, c: Container) => void) { const all: Container[] = []; for (let i = 0; i < Math.ceil(210 / gap); i++) { const c = new Container(), g = new Graphics(); c.addChild(g); make(new Draw(g), i, c); c.y = TAR * S; all.push(c); this.far.addChild(c); } this.strips.push({ gap, k, all }); }
  private scenery() {
    this.strip(17, 0.05, (d, i) => { d.e(0, 0.6, 13, 5 + ((i * 7) % 5) * 0.6, 0x141f42); });
    // a town, with some of its lights on
    this.strip(9, 0.12, (d, i) => {
      const n = 2 + Math.floor(roll(i, 1) * 2); let x = -4 + roll(i, 2); for (let b = 0; b < n; b++) {
        const w = 1.9 + roll(i, 10 + b) * 1.7, h = 3 + roll(i, 20 + b) ** 1.6 * 7, c = [0x111a38, 0x131e40, 0x0f1732][(i + b) % 3], cool = roll(i, 60 + b) < 0.25; d.r(x, -h, w, h, c).r(x, -h, w, 0.06, 0x1f2c56); if (roll(i, 30 + b) < 0.35) d.r(x + w * 0.3, -h - 0.45, w * 0.4, 0.45, c); if (h > 7) d.r(x + w / 2 - 0.03, -h - 1.5, 0.06, 1.5, 0x1f2c56).c(x + w / 2, -h - 1.5, 0.08, 0xff3b4e), bloom(d, x + w / 2, -h - 1.5, 0.45, 0xff3b4e, 0.7, 6);
        for (let u = x + 0.2; u < x + w - 0.24; u += 0.32) for (let v = -h + 0.3, k = 0; v < -0.9; v += 0.42, k++) { const q = roll(i * 7 + b * 31 + Math.round(u * 13), k); if (q < 0.26) d.r(u, v, 0.15, 0.2, cool ? 0x9fd0ff : 0xffcf7a, 0.25 + q * 1.5); } x += w + 0.1 + roll(i, 40 + b) * 0.9;
      }
    });
    this.strip(4.2, 0.34, (d, i) => { const h = 1.4 + ((i * 37) % 11) * 0.14; if (i % 3) { d.p([-1, -0.6, 0, -0.8 - h, 1, -0.6], 0x0c142c).p([-0.7, -0.6 - h * 0.45, 0, -1 - h, 0.7, -0.6 - h * 0.45], 0x0e1832); } else d.r(-0.05, -1.2, 0.1, 0.7, 0x0c142c).e(0, -0.9 - h * 0.6, 0.95, h * 0.62, 0x0c142c).e(-0.3, -1.1 - h * 0.6, 0.5, h * 0.4, 0x0f1935); });
    this.strip(52, 0.62, (d, i, c) => { // where you could have got off
      if (i % 3 === 2) { d.r(-0.05, -3.4, 0.1, 2.9, 0x3a4668).rr(-0.32, -4, 0.64, 0.7, 0.06, AMBER).c(0.05, -3.66, 0.16, INK).c(0.05, -3.66, 0.07, 0x86c5ef); return; }
      d.r(-1.6, -5, 0.1, 4.5, 0x3a4668).r(1.5, -5, 0.1, 4.5, 0x3a4668).rr(-2.2, -5.6, 4.4, 1.75, 0.1, 0xe9eef8).rr(-2.13, -5.53, 4.26, 1.61, 0.08, i % 2 ? 0x1e5b8f : 0x1d6b4c); d.l([1.35, -4.35, 1.75, -4.95], 0.12, 0xe9eef8).p([1.5, -5.0, 1.86, -5.14, 1.86, -4.74], 0xe9eef8); c.addChild(this.text(EXITS[i % EXITS.length], -1.95, -5.05, 0.5, 3, 0xf4f7ff), this.text(`EXIT ${3 + i * 4}`, -1.95, -4.35, 0.36, 2, 0xffd34d));
    });
  }
  /** What doesn't change about the big ones: chassis, cab and load. */
  fixed(l: Level, d: Draw): Text[] {
    const r = l.out!.road!, out: Text[] = [], write = (...a: Parameters<RoadArt['text']>) => { out.push(this.text(...a)); }, axle = (x: number, R: number) => { const g = wheel(R, true); g.position.set(x * S, (TAR - R) * S); this.axles.push(g); this.rides.addChild(g); }; this.scenery();
    r.rigs.forEach((q, n) => {
      const [P, Q] = PAINT[q.hue], a = q.x0 + 1.3, c = q.body, X = q.x1, bus = q.k === 'bus' || q.k === 'open', bank = q.k === 'bank', flat = q.k === 'flat', body = bank ? 0x5d6b86 : flat ? 0x3a4663 : P, dim = bank ? 0x434f68 : flat ? 0x28324c : Q, at = bus ? [a + 2.3] : bank ? [a + 1.5, a + 2.6] : [a + 0.9, a + 1.95, a + 3, c - 0.7], cab = l.solids.find((s) => s.k === 'cab' && Math.abs(s.x1 - X) < 0.05)!, says = SAYS[q.k][(n + q.hue) % SAYS[q.k].length]; d.oy = TAR;
      // underneath, then the skirt, with a lamp every so often
      d.r(q.x0, -0.92, X - q.x0 - (bus ? 0.1 : 0.5), 0.3, INK).r(q.x0 + 0.1, -0.64, c - q.x0 - 0.4, 0.12, 0x1c2438); if (!bus) d.r(c, -0.82, 0.4, 0.16, 0x4a5272).l([c - 0.3, -1.6, c + 0.15, -1.2, c + 0.5, -1.7], 0.035, 0x1c2438);
      if (bus) d.rr(a, -0.92, cab.x0 - a + 0.05, 0.66, 0.06, body).r(a, -0.42, cab.x0 - a, 0.16, dim); else d.r(a, -0.92, c - a, 0.42, body).r(a, -0.56, c - a, 0.06, dim); d.r(a, -0.92, (bus ? cab.x0 : c) - a, 0.03, 0xffffff, 0.25);
      for (let x = a + 1.2; x < c - 0.6; x += 2.4) d.rr(x, bus ? -0.38 : -0.6, 0.14, 0.07, 0.02, AMBER); if (bank) for (let x = a + 0.2; x < c; x += 0.4) d.c(x, -0.86, 0.028, 0xaab6cf); if (flat) for (let x = a + 0.2; x < c - 0.4; x += 0.8) d.p([x, -0.6, x + 0.35, -0.6, x + 0.55, -0.72, x + 0.2, -0.72], 0xffc24a);
      for (const x of at) d.p([x - 0.62, -0.3, x - 0.52, -0.82, x - 0.3, -1.04, x + 0.3, -1.04, x + 0.52, -0.82, x + 0.62, -0.3], INK); if (!bus) for (const x of [at[0] - 0.68, at[at.length - 1 - +!bank] - 0.68]) d.r(x, -0.8, 0.05, 0.62, 0x1c2438); if (!bus && !bank) d.rr(a + 4.3, -0.5, 1.5, 0.3, 0.05, 0x2a3350).rr(a + 6, -0.5, 1.1, 0.36, 0.12, 0x6a7896).r(a + 6.2, -0.5, 0.05, 0.36, 0x3a4663).r(a + 6.85, -0.5, 0.05, 0.36, 0x3a4663);
      d.rr(q.x0 - 0.06, -0.98, 0.16, 0.42, 0.04, 0x2a3350).r(q.x0 + 0.1, -0.5, 0.5, 0.1, RIM); write(says, a + (bus ? 3.4 : 4.2), TAR - 0.73, 0.28, c - a - (bus ? 7 : 5.6), flat ? 0xffd34d : q.hue === 4 && !bank ? INK : CREAM); if (flat) d.rr(a + 4.06, -0.93, out[out.length - 1].width / S + 0.28, 0.4, 0.04, INK); d.oy = 0;
      for (const x of at) axle(x, 0.48);
      const m = new Motor(q.k, flat ? P : bus ? body : Q, flat ? Q : bus ? dim : PAINT[q.hue][1] - 0x101010, n); this.cabs.push(m); this.rides.addChild(m.root);
      if (bus) { m.nose(cab.x0, X, cab.y0, q.k === 'open' ? 'TOURS' : String(7 + q.hue * 13), q.k === 'open', X - 1.5); if (q.k === 'open') { for (let x = a; x < c; x += 0.02 + (c - a) / 14) d.r(x, -3.4 - 0.9, 0.05, 0.9, 0xcdd6ee); d.r(a, -4.33, c - a, 0.07, 0xcdd6ee); } d.r(a - 0.06, q.top, 0.08, -q.top, body); }
      else m.cab(cab.x0, X, cab.y0, X - 1.15);
      axle(X - (bus ? 1.5 : 1.15), 0.48); d.r(c - 0.02, flat ? -0.02 : q.top + 0.3, 0.07, flat ? 0.4 : -q.top - 0.3, 0x4a62a0); if (!bus && !flat) { d.r(a, q.top + 0.19, c - a, 0.1, body); d.r(q.x0 + 1.24, q.top + 0.1, 0.07, -q.top - 2.4, body); if (!bank) for (let x = a + 0.8; x < c; x += 1.6) d.rr(x, q.top + 0.21, 0.12, 0.06, 0.02, AMBER); }
      if (q.cargo) this.load(d, q.cargo.k, q.cargo.x, q.cargo.w, q.hue, write);
    });
    r.cars.forEach((c, i) => { const [P, Q] = PAINT[c.hue], m = new Motor(c.k, P, Q, c.hue + i); this.cars.push(m.car(c.hue + i, c.k === 'tow' ? 'BREAKDOWNS' : VANS[(c.hue + i * 2) % VANS.length])); this.rides.addChild(m.root); });
    this.shine.blendMode = 'add'; this.rides.addChild(this.shine); return out;
  }
  private load(d: Draw, k: NonNullable<Rig['cargo']>['k'], x: number, w: number, hue: number, write: (s: string, x: number, y: number, h: number, wide: number, fill: number, mid?: boolean) => void) {
    const Y = 0xffb43a, y2 = 0xc98320, GLASS = 0x5f93c4; if (k === 'digger') {
      d.rr(x, -0.72, 2.8, 0.72, 0.34, INK).rr(x + 0.1, -0.62, 2.6, 0.52, 0.26, 0x2a3350); for (let i = 0; i < 4; i++) d.c(x + 0.42 + i * 0.65, -0.36, 0.21, 0x4a5272).c(x + 0.42 + i * 0.65, -0.36, 0.08, INK); for (let i = 0; i < 9; i++) d.r(x + 0.25 + i * 0.28, -0.74, 0.12, 0.05, 0x3a4663);
      d.rr(x, -1.7, 2.8, 1, 0.12, Y).r(x, -1.05, 2.8, 0.12, y2).r(x + 0.05, -1.68, 2.7, 0.04, 0xffe39a); for (let i = 0; i < 4; i++) d.r(x + 0.18, -1.55 + i * 0.1, 0.6, 0.045, y2); d.rr(x + 0.9, -3.1, 1.7, 1.45, 0.1, Y).rr(x + 1.05, -2.95, 1.42, 1.18, 0.06, 0x202a48).rr(x + 1.32, -2.3, 0.14, 0.5, 0.05, 0x3a4663).l([x + 1.9, -1.8, x + 1.98, -2.2], 0.04, 0x3a4663).p([x + 1.25, -1.77, x + 1.75, -2.95, x + 1.95, -2.95, x + 1.45, -1.77], 0xffffff, 0.14).r(x + 0.95, -3.08, 1.6, 0.04, 0xffe39a).r(x + 0.15, -1.98, 0.5, 0.3, y2).r(x + 0.32, -2.35, 0.1, 0.4, 0x4a5272);
      d.l([x + 2.7, -1.5, x + 3.5, -3.3, x + 5, -2.5], 0.34, Y).l([x + 2.78, -1.6, x + 3.5, -3.22], 0.06, 0xffe39a).l([x + 5, -2.5, x + 5.3, -0.9], 0.26, y2).c(x + 3.5, -3.3, 0.14, INK).c(x + 5, -2.5, 0.12, INK).l([x + 2.8, -1.9, x + 3.35, -2.8], 0.12, 0x6a7896).l([x + 3.1, -2.4, x + 3.7, -2.9], 0.06, 0xe9eef8).l([x + 3.75, -3.0, x + 4.8, -2.3], 0.05, 0xe9eef8).p([x + 4.7, -0.9, x + 5.8, -0.9, x + 5.6, 0, x + 4.9, 0], y2).r(x + 4.75, -0.86, 1, 0.08, Y); for (let i = 0; i < 3; i++) d.p([x + 4.95 + i * 0.22, 0, x + 5.05 + i * 0.22, 0, x + 5 + i * 0.22, -0.12], RIM);
    } else if (k === 'pipes') for (const [cx, cy, r] of [[0.75, -0.75, 0.75], [2.25, -0.75, 0.75], [3.75, -0.75, 0.75], [1.45, -2.12, 0.68], [3.05, -2.12, 0.68], [2.25, -3.43, 0.67]]) d.c(x + cx, cy, r, 0x8b95ac).e(x + cx - r * 0.25, cy - r * 0.62, r * 0.45, r * 0.2, 0xd6deec, 0.6).c(x + cx, cy, r * 0.76, 0x121931).o(x + cx, cy, r - 0.03, 0.05, 0xc9d1e2).o(x + cx, cy, r * 0.76, 0.04, 0x5f6b88).e(x + cx, cy + r * 0.52, r * 0.42, r * 0.12, 0x33406a);
    else if (k === 'head') { // somebody important, on his back
      d.rr(x, -2.5, 4.2, 2.5, 0.7, 0x9fa8bc).p([x + 1.55, -2.45, x + 1.75, -3.3, x + 2.55, -3.3, x + 2.75, -2.45], 0xb4bccd).p([x + 1.75, -3.3, x + 2.0, -3.3, x + 1.85, -2.45, x + 1.55, -2.45], 0xccd3e0).rr(x, -2.4, 0.95, 2.4, 0.3, 0x7f889e).p([x + 3.6, -2.42, x + 4.2, -1.9, x + 4.2, -0.4, x + 3.3, 0], 0x8d96ab).e(x + 1.3, -2.3, 0.28, 0.13, 0x5f6880).l([x + 2.98, -2.45, x + 3.05, -2.05], 0.09, 0x5f6880).e(x + 1.9, -1.1, 0.3, 0.45, 0x7f889e).e(x + 1.9, -1.1, 0.16, 0.28, 0x6b748a).r(x + 0.3, -0.1, 3.6, 0.1, 0x5b3423); for (let i = 0; i < 5; i++) d.e(x + 0.18 + (i % 2) * 0.3, -2.2 + i * 0.47, 0.2, 0.24, 0x8e97ad); d.r(x + 0.7, -2.47, 0.75, 0.05, 0xd6deec, 0.6).r(x + 2.7, -2.47, 0.9, 0.05, 0xd6deec, 0.6).l([x + 3.4, -1.4, x + 3.55, -1.1, x + 3.42, -0.85], 0.03, 0x5f6880);
    } else if (k === 'boat') { d.p([x, -1.8, x + 6.4, -1.8, x + 5.4, -0.25, x + 0.5, -0.25], CREAM).p([x + 0.32, -0.95, x + 5.86, -0.95, x + 5.4, -0.25, x + 0.5, -0.25], 0xc23b4e).p([x + 0.29, -1.04, x + 5.92, -1.04, x + 5.86, -0.95, x + 0.32, -0.95], 0x2c5c9c).r(x, -1.86, 6.4, 0.12, 0x7a4a2c).r(x, -1.86, 6.4, 0.03, 0xb07a4c); for (let i = 0; i < 6; i++) d.r(x + 3.4 + i * 0.5, -2.2, 0.035, 0.36, RIM); d.r(x + 3.4, -2.22, 2.6, 0.035, RIM).rr(x + 1.2, -3.2, 1.8, 1.4, 0.08, CREAM).r(x + 1.1, -3.24, 2, 0.12, 0x7a4a2c); for (const u of [1.4, 2.15]) d.rr(x + u - 0.04, -2.99, 0.68, 0.63, 0.08, 0x7a4a2c).rr(x + u, -2.95, 0.6, 0.55, 0.06, GLASS).p([x + u + 0.1, -2.4, x + u + 0.3, -2.95, x + u + 0.42, -2.95, x + u + 0.22, -2.4], 0xffffff, 0.3); d.o(x + 3.35, -1.98, 0.17, 0.09, 0xe0502f).p([x + 0.9, 0, x + 1.3, -0.4, x + 1.7, 0], INK).p([x + 4.2, 0, x + 4.6, -0.4, x + 5, 0], INK); write('UNSINKABLE II', x + 3.1, -1.4, 0.32, 2.6, 0x2c5c9c); }
    else if (k === 'house') { d.r(x - 0.14, -3.52, w + 0.28, 0.14, 0x9c5a44); for (let i = 0; i < 9; i++) d.r(x - 0.1 + (i * w) / 9, -3.4, w / 9 - 0.05, 0.24, i % 2 ? 0xb06a50 : 0xa25e46); for (const e of [x - 0.1, x + w]) for (let i = 0; i < 9; i++) d.r(e, -3.1 + i * 0.35, 0.1, 0.28, i % 2 ? 0xb06a50 : 0xa25e46); }
    else { d.r(x, -3.42, w, 0.24, PAINT[hue][1]).r(x, -3.42, w, 0.04, PAINT[hue][0]); for (const e of [x - 0.06, x + w - 0.08]) { d.r(e, -3.4, 0.14, 3.4, PAINT[hue][1]); for (const y of [-3.42, -0.14]) d.r(e - 0.02, y, 0.18, 0.14, INK); } }
    if (k !== 'house' && k !== 'box') d.l([x - 0.35, 0, x + 0.25, k === 'digger' ? -1.1 : -0.9], 0.05, 0xff9a2e).l([x + w + 0.35, 0, x + w - 0.25, -0.7], 0.05, 0xff9a2e);
  }
  draw(l: Level, w: World, gdt: number, cx: number, half: number, K: Draw, M: Draw, F: Draw, G: Draw) {
    const r = l.out!.road!, p = w.place!, h = w.hero; this.t += gdt; if (h.stop <= 0) this.run += gdt * ROAD; const D = this.run, x0 = cx - half, x1 = cx + half, W = x1 - x0; K.oy = M.oy = TAR;
    const wrap = (i: number, gap: number, k: number) => { const L = Math.ceil(W / gap + 1) * gap; let x = (i * gap - D * k - cx * k) % L; if (x < 0) x += L; return cx + (x > L / 2 ? x - L : x); }, each = (gap: number, k: number, f: (x: number, i: number) => void) => { for (let i = 0; i < Math.ceil(W / gap + 1); i++) f(wrap(i, gap, k), i); };
    for (const q of this.strips) { const L = q.all.length * q.gap; q.all.forEach((c, i) => { let x = (i * q.gap - (D + cx) * q.k) % L; if (x < -L / 2) x += L; else if (x > L / 2) x -= L; c.visible = Math.abs(x) < half + 14; c.x = (cx + x) * S; }); }
    // the other carriageway, going home
    K.r(x0, -0.95, W, 0.95, 0x182140).r(x0, -0.95, W, 0.06, 0x2c3a66); for (let i = 0; i < 4; i++) { const L = W + 40, x = cx + L / 2 - ((D * 2.1 + i * 31 + cx) % L), v = i % 2; K.p(v ? [x, -0.6, x, -1.35, x + 2.2, -1.35, x + 2.2, -0.6] : [x, -0.6, x + 0.1, -0.84, x + 0.7, -1.1, x + 1.5, -1.1, x + 1.9, -0.84, x + 1.9, -0.6], 0x0b1022).p(v ? [x + 0.08, -0.95, x + 0.08, -1.28, x + 0.6, -1.28, x + 0.6, -0.95] : [x + 0.45, -0.86, x + 0.75, -1.05, x + 1.4, -1.05, x + 1.6, -0.86], 0x2c3a66).c(x, -0.72, 0.08, LAMP).c(x + 0.24, -0.72, 0.08, LAMP).e(x, -0.72, 1.3, 0.28, LAMP, 0.16).p([x, -0.76, x - 5, -0.95, x - 5, -0.45, x, -0.66], LAMP, 0.08); }
    each(14, 1, (x) => { K.r(x - 0.06, -9.6, 0.12, 9, 0x24345c).r(x - 1.5, -9.62, 1.5, 0.1, 0x24345c).r(x - 1.65, -9.58, 0.8, 0.14, LAMP); for (let i = 0; i < 4; i++) { const k = 1 - i * 0.2, X = x - 1.25; K.e(X, -9.5, 1.5 * k, 0.6 * k, 0xffd993, 0.05).p([X - 0.35 * k, -9.45, X + 0.35 * k, -9.45, X + 2.5 * k, -0.3, X - 2.5 * k, -0.3], 0xffd993, 0.017); } });
    K.r(x0, -0.62, W, 0.13, 0x4a5c8a).r(x0, -0.62, W, 0.03, 0x8fa6da).r(x0, -0.42, W, 0.06, 0x33426b); each(2.4, 1, (x, i) => K.r(x, -0.5, 0.09, 0.5, 0x33426b).r(x + 0.01, -0.57, 0.07, 0.05, i % 2 ? 0xff5a6a : LAMP, 0.9));
    M.r(x0, -0.06, W, 5, 0x1b2138).r(x0, -0.06, W, 0.06, 0x3a4568); each(14, 1, (x) => { for (let i = 0; i < 6; i++) M.e(x - 1.25, 0.5, 3.6 * (1 - i / 7), 0.6 * (1 - i / 7.5), 0xffd993, 0.022); }); each(5, 1, (x) => M.r(x, 0.72, 2.4, 0.08, 0xcdd6ee, 0.75).r(x + 3.6, 0.73, 0.14, 0.05, LAMP, 0.9)); M.r(x0, 1.6, W, 0.09, 0xcdd6ee, 0.35); each(3.1, 1, (x, i) => M.r(x, 0.25 + ((i * 7) % 5) * 0.24, 1.3, 0.02, 0x2c3558));
    const gl = new Draw(this.shine.clear()), n = 14, sweep = (a: number, b: number, y: number) => { for (let i = Math.floor((a + (D % n)) / n) - 1; i * n - (D % n) < b + 4; i++) { const m = i * n - (D % n) - 1.25; for (const [q, al] of [[2.6, 0.08], [1.5, 0.12], [0.6, 0.16]]) { const e = Math.max(a, m - q), f = Math.min(b, m + q); if (f > e) gl.r(e, y - 0.02, f - e, 0.05, 0xffd993, al * 2).r(e, y + 0.03, f - e, 0.22, 0xffd993, al * 0.5); } } }, bang = this.bang; this.bang = null;
    const near = (a: number, b: number, y: number, m: Motor) => { if (bang && bang[0] > a - 7 && bang[0] < b + 7 && Math.abs(bang[1] - y) < 5) m.scare(); return h.x > a && h.x < b && h.y < y + 0.4 && h.y > y - 2.5; };
    r.cars.forEach((c, i) => {
      const m = p.go ? mood(c, p.t) : 0, X = rearOf(c, p.t), v = this.cars[i], on = c.parts[c.parts.length - 1]; this.sway[i] = (this.sway[i] ?? 0) + (m - (this.sway[i] ?? 0)) * (1 - Math.exp(-gdt * 6)); if (!(v.root.visible = X < x1 + 1 && X + c.L + 7 > x0)) return;
      v.root.position.set(X * S, (TAR + Math.sin(this.t * 23 + i * 2) * 0.012) * S); v.root.rotation = -this.sway[i] * 0.012; M.e(X + c.L / 2, 0.05, c.L / 2 + 0.2, 0.12, 0x05070f, 0.5); const [, a, b, y] = c.k === 'pickup' ? c.parts[1] : c.k === 'van' ? c.parts[0] : on; v.live(this.t + i * 7, gdt, D * 2.4, near(X + a, X + b, y, v), h.x > X - 1 && h.x < X + c.L && h.y < 1.1 && h.y > -4, m < 0); sweep(X + a, X + b, y); if (c.k === 'pickup') sweep(X + 3.9, X + 5, 0.2);
      if (m > 0) for (let q = 0; q < 5; q++) { const k = (this.t * 2.4 + q / 5) % 1; M.c(X - 0.2 - k * 2.6, -0.42 - k * 0.5, 0.1 + k * 0.4, 0xb9c4e0, 0.4 * (1 - k)); }
    });
    for (const g of this.axles) g.rotation = D * 2; r.rigs.forEach((q, i) => {
      const m = this.cabs[i]; if (!(m.root.visible = q.x0 < x1 + 6 && q.x1 > x0 - 7)) return; const a = q.x0 + 1.3, bus = q.k === 'bus' || q.k === 'open', y = l.solids.find((s) => s.k === 'cab' && Math.abs(s.x1 - q.x1) < 0.05)!.y0; M.e((q.x0 + q.x1) / 2, 0.05, (q.x1 - q.x0) / 2 + 0.2, 0.13, 0x05070f, 0.5);
      m.live(this.t + i * 11, gdt, D * 2, near(q.body, q.x1, y, m), q.k === 'flat' && h.x > a && h.x < q.body, false); sweep(q.body + 0.4, q.x1 - 0.4, y); if (q.k !== 'flat') sweep(a, q.body, q.k === 'open' ? -4.33 : q.top);
      M.c(q.x0, -0.78, 0.09, 0xff3b4e); bloom(M, q.x0, -0.78, 0.7, 0xff3b4e, 0.9, 7);
      for (const R of l.rooms) if (bus && R.style === 'coach' && R.x0 > q.x0 && R.x1 <= q.x1) for (let x = R.x0 + 0.7; x < R.x1 - 1.3; x += 1.8) { const y = R.y1 - 2.35; G.rr(x - 0.05, y - 0.05, 1.5, 1.05, 0.12, 0x4a5c8a).rr(x, y, 1.4, 0.95, 0.09, 0x16224a); for (let i = 0; i < 4; i++) { const g = (((i * 17 - D * 0.8) % 68) + 68) % 68, u = q.x0 - 20 + g, e = Math.max(x, u), b = Math.min(x + 1.4, u + 0.8); if (b > e) G.r(e, y + 0.3 + (i % 3) * 0.16, b - e, 0.05, 0xffcf7a, 0.8); } }
    });
    K.oy = M.oy = 0; const b = bridge(l, p.go ? p.t : -99); if (b !== null && b > x0 - 4 && b < x1 + 4) { const y = r.ceil; F.r(b - 0.9, y - 1.9, 1.8, 1.95, 0x33426b).r(b - 0.9, y - 0.05, 1.8, 0.1, 0x8fa6da).r(b - 0.9, y - 0.75, 1.8, 0.5, 0xffc24a); for (let q = 0; q < 3; q++) F.p([b - 0.8 + q * 0.6, y - 0.25, b - 0.55 + q * 0.6, y - 0.25, b - 0.3 + q * 0.6, y - 0.75, b - 0.55 + q * 0.6, y - 0.75], INK); F.r(b - 0.9, y - 2.8, 0.06, 0.9, 0x5a70ac).r(b + 0.84, y - 2.8, 0.06, 0.9, 0x5a70ac).r(b - 0.9, y - 2.8, 1.8, 0.06, 0x5a70ac); K.r(b - 0.65, y, 1.3, TAR - y, 0x3f4d78).r(b - 0.65, y, 0.14, TAR - y, 0x6a7cb0).r(b + 0.35, y, 0.3, TAR - y, 0x2c3760); }
  }
}
