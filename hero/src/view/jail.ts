import { Container, Graphics, Text } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import { H, type Level, type Spot } from '../sim/level';
import { along, FALL, lampAt, REACH, SHUT, shining, WARN } from '../sim/nick';
import { RISE, type Lag } from '../sim/lags';
import { powerless } from '../sim/place';
import type { Guard, World } from '../sim/sim';
import { drawFigure, pose, type Pose } from './figure';
import { Draw } from './furniture';
import { cuffPose, pace, walkPose } from './motion';
import type { Lent } from './pairs';
import { dress, lagWear } from './people';
import { S } from './scale';
/** A prison: the cells and who's in them, bars that come down, nets, a searchlight, and a hole somebody's dug. What any of it does is in the sim. */
export const LOCKED = new Set(['klaxon', 'gates', 'gatedown', 'gatesup', 'bent', 'lampon', 'cellopen', 'cellshut', 'burrow', 'surfaced', 'escaped', 'conned', 'grassed', 'unlocked', 'netcut', 'netted', 'beamed', 'posted', 'chuted', 'laundered', 'scrape', 'boing']);
const rnd = (n: number) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5; return v - Math.floor(v); }, soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
const INK = 0x14121a, STEEL = 0x6b7787, BAR = 0x46505f, SHINE = 0x8d99ab, RED = 0xd0323f, AMBER = 0xffb43a, GREEN = 0x3ff0a8, CREAM = 0xf1e6d0, ROPE = 0xc9b48a, SOIL = 0x2a1c16, SOIL2 = 0x3b281d, WOOD = 0x7a4a2c;
/** Half as wide as a cell is, and how tall. */
const CW = 0.84, CH = 2.22;

export class Jailhouse {
  /** Painted once, behind everything. */ readonly set = new Container();
  /** Who's still in there, and the bars in front of him. */ readonly crowd = new Container(); private folk = new Graphics(); private front = new Graphics(); private dug = new Graphics();
  /** Gates, handles and nets. */ readonly rig = new Graphics(); /** Light, over everything. */ readonly beams = new Graphics(); /** Sheets. */ readonly fore = new Graphics();
  private swing: number[] = []; private sag: { v: number; d: number }[] = []; private fell: { i: number; t: number }[] = []; private pull: number[] = []; private lever = 0; private sheets: { x: number; y: number; vx: number; vy: number; r: number; vr: number; t: number; c: number }[] = []; private last = 0; private jolt = 0; private poster = 0;
  constructor(private lv: Level) {
    this.beams.blendMode = 'add'; const q = lv.nick; if (!q) return; const d = new Draw(new Graphics()), rim = new Draw(new Graphics()); this.set.addChild(d.g, rim.g);
    if (q.legs) this.legs(d); if (q.chute) this.duct(d, q.chute); q.cells.forEach((c, i) => { const dig = !!q.dig && !q.horse && q.dig[0].x === c.x && q.dig[0].y === c.y; this.cell(d, c.x, c.y, i, c.who?.pass, dig); if (!c.who) this.bars(rim, c.x, c.y, dig ? 0.8 : rnd(i * 5.3 + c.x) > 0.62 ? 0.8 : 0); this.plate(c.x, c.y, String(11 + i), !!c.who); });
    for (const g of q.gates) this.hatch(rim, g.x, g.y); if (q.dig) this.tunnel(new Draw(this.dug), q.dig, !!q.horse); this.crowd.addChild(this.dug, this.folk, this.front);
  }
  reset() { this.swing = this.lv.nick?.cells.map(() => 0) ?? []; this.sag = this.lv.nick?.nets.map(() => ({ v: 0, d: 0 })) ?? []; this.fell = []; this.pull = this.lv.nick?.alarms.map(() => 0) ?? []; this.lever = 0; this.sheets = []; this.jolt = this.poster = 0; }

  // ---------------------------------------------------------------- painted once
  private plate(x: number, y: number, text: string, on: boolean) { const t = new Text({ text, style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 24, fill: on ? 0x1a1626 : 0x5b5648, letterSpacing: 0.5 }, resolution: 2 }); t.anchor.set(0.5); const W = Math.min(CW * 2 - 0.1, Math.max(0.34, (t.width * 0.2) / (24 / 48) / S / 1.15 + 0.16)), d = new Graphics(); new Draw(d).rr(x - W / 2 - 0.02, y - 2.67, W + 0.04, 0.29, 0.03, 0x2a2620, 0.6).rr(x - W / 2, y - 2.65, W, 0.25, 0.02, on ? CREAM : 0xa79f86).c(x - W / 2 + 0.035, y - 2.525, 0.012, 0x6a6250).c(x + W / 2 - 0.035, y - 2.525, 0.012, 0x6a6250); t.scale.set(Math.min(((W - 0.12) * S) / t.width, (0.24 * S) / t.height)); t.position.set(x * S, (y - 2.522) * S); this.set.addChild(d, t); }
  private cell(d: Draw, x: number, y: number, i: number, pass: number | undefined, dig: boolean) {
    const k = rnd(i * 3.1 + x), l = x - CW, r = x + CW, t = y - CH, f = k > 0.5 ? 1 : -1; d.r(l - 0.07, t - 0.07, CW * 2 + 0.14, CH + 0.07, 0x6f6a58).r(l, t, CW * 2, CH, pass === 5 ? 0x2c3036 : 0x34343a); d.r(l, y - 1.1, CW * 2, 1.1, 0x000000, 0.12); for (let v = 0; v < 6; v++) for (let u = 0; u < 3; u++) d.r(l + 0.06 + ((u + (v % 2) * 0.5) * CW * 2) / 3, t + 0.12 + v * 0.36, 0.4, 0.012, 0x000000, 0.18);
    d.p([l, y, l + 0.14, y - 0.12, r - 0.14, y - 0.12, r, y], 0x24242a); d.r(l + 0.14, t, 0.015, CH - 0.12, 0x000000, 0.25).r(r - 0.155, t, 0.015, CH - 0.12, 0x000000, 0.25); // the back wall's a bit further off
    { const X = x + f * 0.08, w = 0.42; d.r(X - w / 2 - 0.03, t + 0.13, w + 0.06, 0.38, 0x23232a).r(X - w / 2, t + 0.16, w, 0.32, 0x2a4a86).c(X + w * 0.2, t + 0.25, 0.05, 0xdfe6ff, 0.8); for (let u = 0; u < 4; u++) d.r(X - w / 2 + 0.06 + u * 0.1, t + 0.16, 0.022, 0.32, 0x15151b); }
    // a bunk, and a bucket
    const bx = f > 0 ? l + 0.12 : r - 1.12; d.r(bx, y - 0.62, 1.0, 0.05, STEEL).r(bx + 0.02, y - 0.6, 0.05, 0.5, STEEL).r(bx + 0.93, y - 0.6, 0.05, 0.5, STEEL).rr(bx + 0.03, y - 0.74, 0.94, 0.13, 0.05, pass === 5 ? 0xd9dee6 : [0x6a7690, 0x7a6a5a, 0x5f7a6a][i % 3]).rr(f > 0 ? bx + 0.04 : bx + 0.7, y - 0.82, 0.26, 0.11, 0.05, 0xc9cdd6); if (pass !== 5 && k < 0.6) d.p([bx + 0.3, y - 0.74, bx + 0.8, y - 0.74, bx + 0.74, y - 0.42, bx + 0.42, y - 0.5], 0x4d566c);
    const X = f > 0 ? r - 0.3 : l + 0.3; d.p([X - 0.14, y - 0.4, X + 0.14, y - 0.4, X + 0.1, y - 0.1, X - 0.1, y - 0.1], 0x9aa4b2).e(X, y - 0.4, 0.14, 0.035, INK);
    if (dig) return; const m = Math.floor(k * 97) % 5, u = x - f * 0.36, v = y - 1.42; // something on the wall
    if (pass === 5) { d.r(x - 0.5, y - 1.36, 1, 0.035, 0x8a8f9c); for (let q = 0; q < 7; q++) d.r(x - 0.44 + q * 0.09, y - 1.6 + (q % 3) * 0.02, 0.07, 0.24 - (q % 3) * 0.02, [0x5a2430, 0x24405a, 0x3a3a44][q % 3]); d.p([x + 0.28, y - 1.36, x + 0.3, y - 1.46, x + 0.34, y - 1.5, x + 0.38, y - 1.46, x + 0.4, y - 1.36], CREAM); return; } // it's very tidy
    if (pass === 4) { for (let q = 0; q < 38; q++) { const a = l + 0.22 + (q % 13) * 0.1, b = t + 0.72 + Math.floor(q / 13) * 0.2; if (q % 5 === 4) d.l([a - 0.4, b + 0.12, a - 0.02, b + 0.02], 0.014, 0xb9b5a4, 0.8); else d.l([a, b, a, b + 0.13], 0.014, 0xb9b5a4, 0.8); } return; } // it's been a while
    if (m === 0) for (let q = 0; q < 14; q++) { const a = u - 0.2 + (q % 5) * 0.08, b = v - 0.2 + Math.floor(q / 5) * 0.18; if (q % 5 === 4) d.l([a - 0.34, b + 0.11, a - 0.03, b + 0.02], 0.014, 0xb9b5a4, 0.7); else d.l([a, b, a, b + 0.12], 0.014, 0xb9b5a4, 0.7); }
    else if (m === 1) { d.r(u - 0.17, v - 0.24, 0.34, 0.44, 0xd9cda6).p([u - 0.12, v + 0.14, u, v - 0.12, u + 0.13, v + 0.14], 0x4f7a9c).c(u + 0.08, v - 0.13, 0.035, 0xe9c476); } else if (m === 2) { for (const [a, b, c] of [[-0.12, -0.16, 0xc0585a], [0.05, -0.1, 0xd9dee6], [-0.06, 0.06, 0xe9c476]]) d.r(u + a, v + b, 0.14, 0.18, c).r(u + a + 0.02, v + b + 0.02, 0.1, 0.1, 0x2a2434, 0.5); }
    else if (m === 3) { d.r(u - 0.2, v + 0.1, 0.42, 0.03, STEEL).rr(u - 0.14, v - 0.02, 0.09, 0.12, 0.02, 0x4f7a9c).r(u + 0.02, v - 0.07, 0.06, 0.17, 0x9c3140).r(u + 0.09, v - 0.05, 0.05, 0.15, 0x3f7a58); }
  }
  /** `at`: how far along it's been slid. */
  private bars(d: Draw, x: number, y: number, at: number, bent = false) {
    const l = x - CW, w = 0.92, D = l + 0.38 + at * (CW * 2 - 0.38 - 0.1), t = y - CH; d.r(l, t, CW * 2, 0.06, BAR).r(l, y - 0.05, CW * 2, 0.05, BAR); for (let u = l + 0.05; u < l + CW * 2; u += 0.155) if (u < l + 0.38 || u > l + 0.38 + w - 0.04 || bent) d.r(u, t, 0.036, CH, BAR).r(u, t, 0.012, CH, SHINE, 0.6); d.r(l, y - 1.2, 0.38, 0.05, BAR).r(l + 0.38 + w, y - 1.2, CW * 2 - 0.38 - w, 0.05, BAR);
    for (let u = 0; u < 7; u++) { const X = D + 0.02 + u * 0.146; if (X > x + CW - 0.02) break; d.r(X, t + 0.06, 0.036, CH - 0.1, 0x535f70).r(X, t + 0.06, 0.012, CH - 0.1, SHINE, 0.7); } const e = Math.min(x + CW, D + w); d.r(D, t + 0.05, e - D, 0.05, 0x535f70).r(D, y - 1.24, e - D, 0.07, 0x535f70).r(D, y - 0.1, e - D, 0.05, 0x535f70); d.rr(D + 0.0, y - 1.34, 0.15, 0.26, 0.02, 0x3a4250).c(D + 0.075, y - 1.22, 0.024, at > 0.4 ? GREEN : 0xe9c476);
  }
  /** What the gate runs in, and where not to stand. */
  private hatch(d: Draw, x: number, y: number) { const t = y - H + 0.3; d.r(x - 0.42, y - 0.06, 0.84, 0.06, 0xe0b32e); for (let i = 0; i < 6; i++) d.p([x - 0.42 + i * 0.15, y, x - 0.36 + i * 0.15, y - 0.06, x - 0.29 + i * 0.15, y - 0.06, x - 0.35 + i * 0.15, y], INK); for (const s of [-1, 1]) d.r(x + s * 0.3 - 0.03, t, 0.06, H - 0.36, 0x000000, 0.16).r(x + s * 0.3 - 0.012, t, 0.024, H - 0.36, 0x7a8698, 0.5); }
  private legs(d: Draw) { const q = this.lv.nick!.legs!, C = 0x3a4763, D = 0x2a3450; for (const [k, c] of [[0.5, D], [0, C]] as const) { const a = q.x0 + 0.25 + k, b = q.x1 - 0.25 - k; for (const [u, v] of [[a, a - 0.25 + k * 0.4], [b, b + 0.25 - k * 0.4]]) d.p([u - 0.09, q.y0, u + 0.09, q.y0, v + 0.11, 0, v - 0.11, 0], c); if (!k) { const n = 4, h = (q.y1 - q.y0) / n; for (let i = 0; i < n; i++) { const y0 = q.y0 + i * h, y1 = y0 + h, w0 = (i / n) * 0.25, w1 = ((i + 1) / n) * 0.25; d.l([a - w0, y0 + 0.04, b + w1, y1], 0.05, C).l([b + w0, y0 + 0.04, a - w1, y1], 0.05, C).l([a - w0, y0 + 0.04, b + w0, y0 + 0.04], 0.07, C); } } } for (const u of [q.x0, q.x1]) d.rr(u - 0.25, -0.18, 0.5, 0.18, 0.03, 0x4a5678); }
  private duct(d: Draw, [a, b]: [Spot, Spot]) {
    const m = { x: (a.x + b.x) / 2, y: a.y + H * 0.7 }, l = [a.x, a.y - 0.75, a.x, a.y - 0.3, m.x, m.y - 0.4, b.x, b.y - 1.7, b.x, b.y - 1.35]; d.l(l, 0.94, 0x2f3642).l(l, 0.84, 0x7c8899).l(l, 0.62, 0x566274).l(l, 0.02, 0x9fb0c4, 0.7); for (let i = 1; i < 3; i++) for (let k = 0.2; k < 1; k += 0.27) { const x = lerp(l[i * 2], l[i * 2 + 2], k), y = lerp(l[i * 2 + 1], l[i * 2 + 3], k); d.r(x - 0.46, y - 0.03, 0.92, 0.06, 0x8d99ab, 0.8); }
    d.rr(a.x - 0.52, a.y - 1.42, 1.04, 1.12, 0.05, 0x39424f).rr(a.x - 0.45, a.y - 1.35, 0.9, 0.98, 0.04, 0x15171f); d.p([b.x - 0.5, b.y - 1.42, b.x + 0.5, b.y - 1.42, b.x + 0.42, b.y - 1.12, b.x - 0.42, b.y - 1.12], 0x8d99ab).r(b.x - 0.42, b.y - 1.16, 0.84, 0.05, INK); const t = new Text({ text: 'LAUNDRY', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 22, fill: 0x1a1626 }, resolution: 2 }), g = new Graphics(); new Draw(g).rr(a.x - 0.36, a.y - 1.72, 0.72, 0.23, 0.02, CREAM); t.anchor.set(0.5); t.scale.set((0.56 * S) / t.width); t.position.set(a.x * S, (a.y - 1.605) * S); this.set.addChild(g, t);
  }
  /** Cut through, so you can see down it. */
  private tunnel(d: Draw, way: Spot[], horse: boolean) {
    // if it starts down there already, it comes out of the wall
    const end = way[way.length - 1], l = way.flatMap((p, i) => (i ? [p.x, i === way.length - 1 ? 0.74 : p.y - 0.55] : way.length > 4 ? [p.x, p.y + 1] : [0.55, p.y - 0.55])), wall = way.length > 4 ? null : new Graphics().rect(-9 * S, 0, (9 - 0.02) * S, 9 * S).fill(0xffffff); if (wall) { this.crowd.addChild(wall); d.g.mask = wall; }
    d.l(l, 1.5, 0x120c0c).l(l, 1.34, SOIL2).l(l, 1.18, SOIL); const at = (u: number) => along(way, u); let L = 0; for (let i = 1; i < way.length; i++) L += Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y);
    for (let u = 1.9, i = 0; u < L - 1.9; u += 1.5, i++) { const p = at(u); if (Math.abs(p.up) > 0.6) continue; const y = p.y; d.r(p.x - 0.05, y - 1.08, 0.1, 1.06, WOOD).r(p.x - 0.32, y - 1.14, 0.64, 0.09, 0x8a5634); if (i % 2 === 0) d.l([p.x, y - 1.05, p.x + 0.3, y - 0.98], 0.015, 0x2a2434).c(p.x + 0.3, y - 0.94, 0.05, 0xffe2a0).c(p.x + 0.3, y - 0.94, 0.3, 0xffc66a, 0.12); }
    for (let i = 0; i < 26; i++) { const p = at(1.5 + rnd(i * 3.7) * (L - 3)); if (Math.abs(p.up) < 0.6) d.c(p.x + rnd(i) * 0.5, p.y - 0.02 - rnd(i * 7) * 0.05, 0.03 + rnd(i * 2.3) * 0.05, i % 3 ? 0x4a3426 : 0x6a5a4a); }
    // the street end: a hole, what came out of it, and a spoon
    d.e(end.x, end.y - 0.01, 0.62, 0.13, 0x4a3426).e(end.x, end.y - 0.02, 0.48, 0.09, 0x0b0809); d.p([end.x + 0.5, end.y, end.x + 0.72, end.y - 0.3, end.x + 0.95, end.y - 0.42, end.x + 1.2, end.y - 0.25, end.x + 1.45, end.y], 0x4a3426).p([end.x + 0.8, end.y - 0.3, end.x + 0.95, end.y - 0.42, end.x + 1.15, end.y - 0.27, end.x + 1.0, end.y - 0.2], 0x5f4532).l([end.x + 0.98, end.y - 0.36, end.x + 1.08, end.y - 0.62], 0.03, 0xc9d3e6).e(end.x + 1.1, end.y - 0.67, 0.045, 0.07, 0xc9d3e6);
    if (horse) { const { x, y } = way[0]; d.e(x, y - 0.01, 0.55, 0.09, 0x0b0809); }
  }
  private horse(d: Draw, x: number, y: number, k: number) { const Y = y - k * 0.18, a = k * 0.12; d.p([x - 0.78, Y, x - 0.62, Y - 0.98, x + 0.62, Y - 0.98 - a, x + 0.78, Y - a], 0xb07a48); for (const v of [0.25, 0.5, 0.75]) d.l([x - 0.78 + v * 0.16, Y - v * 0.98, x + 0.78 - v * 0.16, Y - a - v * 0.98], 0.03, 0x6a4226); for (const s of [-1, 1]) d.rr(x + s * 0.4 - 0.12, Y - 0.62 - a / 2, 0.24, 0.07, 0.03, 0x4a2c1a); d.rr(x - 0.74, Y - 1.2 - a / 2, 1.48, 0.26, 0.12, 0xe6dcc4).rr(x - 0.74, Y - 1.06 - a / 2, 1.48, 0.1, 0.05, 0xb9a988).l([x - 0.5, Y - 0.1, x - 0.4, Y - 0.9], 0.02, 0xd9a874, 0.6); }

  // ---------------------------------------------------------------- every frame
  event(w: World, n: string, x: number, y: number, v: number, o: Lent) {
    const L = w.lv.nick!; switch (n) {
      case 'klaxon': { const i = L.alarms.findIndex((q) => Math.abs(q.x - x) < 0.2 && Math.abs(q.y - 1.4 - y) < 0.4); if (i >= 0) this.pull[i] = 1; o.ring(x, y, 5); break; }
      case 'gatedown': o.bits('dust', 7, x, y - 0.05, 0, -0.6, 4, 0.16, 0.5); o.bits('spark', 6, x, y - 0.05, 0, -2, 4, 0.04, 0.3); this.jolt = 1; if (Math.hypot(x - w.hero.x, y - w.hero.y) < 9) o.shake(0, 0.1); break;
      case 'bent': o.bits('spark', 14, x, y, v * 3, -2, 5, 0.05, 0.4); o.shake(v * 0.12, 0.04); break;
      case 'burrow': o.bits('dust', 12, x, y, 0, -1, 2.2, 0.16, 0.6); this.poster = 1; break;
      case 'surfaced': o.bits('dust', 14, x, y - 0.1, 0, -2.4, 2.4, 0.16, 0.6); this.poster = 1; break;
      case 'scrape': o.bits('dust', 2, x, y, 0, -0.2, 1, 0.09, 0.4); break;
      case 'netcut': this.fell.push({ i: v, t: 0 }); break; case 'boing': L.nets.forEach((q, i) => { if (x > q.x0 - 0.5 && x < q.x1 + 0.5 && Math.abs(y - q.y) < 1.2) this.sag[i].v = 5; }); break;
      case 'laundered': for (let i = 0; i < 6; i++) this.sheets.push({ x: x + (rnd(i + w.tick) - 0.5) * 0.6, y: y - 0.7, vx: (rnd(i * 3 + w.tick) - 0.5) * 4, vy: -3 - rnd(i * 7 + w.tick) * 2, r: i, vr: (rnd(i * 9) - 0.5) * 8, t: 0, c: i % 3 }); break;
      case 'posted': for (let i = 0; i < 3; i++) { const b = L.chute![1]; this.sheets.push({ x: b.x, y: b.y - 0.8, vx: (i - 1) * 1.6, vy: -3, r: i, vr: 3, t: 0, c: i % 3 }); } break;
      case 'unlocked': this.lever = 1; o.bits('spark', 8, x, y, 0, -1, 3, 0.05, 0.35); break; case 'conned': o.bits('spark', 5, x, y, 0, -1.4, 1.4, 0.05, 0.4); break; case 'escaped': o.bits('dust', 5, x, y + 0.9, 1, -0.4, 1.4, 0.12, 0.4); break;
    }
  }
  /** `near`: worth drawing. `say`: where his voice is coming from, while he's still in there. */
  draw(w: World, dt: number, t: number, near: (x: number, y: number, m: number) => boolean, reach: (x: number, y: number, dx: number, dy: number) => number, say: (id: number, at: Spot | null) => void) {
    const L = w.lv.nick, n = w.nick; if (!L || !n) return; const F = this.folk.clear(), f = new Draw(this.front.clear()), r = new Draw(this.rig.clear()), b = new Draw(this.beams.clear()), o = new Draw(this.fore.clear()), h = w.hero, out = powerless(w), red = n.st > 0 && n.st < 4, spin = t * 5.2;
    // who's in, and his bars
    for (const q of w.mob?.lags ?? []) {
      const c = L.cells[q.cell], who = c?.who; if (!who) continue; const to = q.st === 'in' && !q.done ? 0 : q.crime === 'informing' && q.st === 'in' ? 0 : 1; this.swing[q.cell] += clamp(to - this.swing[q.cell], -dt * 3, dt * 3); const k = soft(this.swing[q.cell]); if (q.st === 'in') say(q.id, { x: c.x, y: c.y - 2.05 }); else say(q.id, null); if (!near(c.x, c.y, 2)) continue;
      if (q.st === 'in') { const s = this.within(q.id, who.pass, c.x, h.x, Math.abs(h.x - c.x) < 3 && Math.abs(h.y - c.y) < 1.5, t), K = lagWear(q.wear); drawFigure(F, c.x + s.x, c.y - 0.08, s.f, s.p, K.skin, S, (d) => dress(F, d, s.p, K, { id: q.id, t, mood: who.pass === 5 ? 'calm' : 'glad', f: s.f, say: s.say })); s.draw?.(new Draw(F), c.x + s.x, c.y - 0.08); }
      this.bars(f, c.x, c.y, k * 0.8);
    }
    // handles, and the big lever
    L.alarms.forEach((q, i) => {
      this.pull[i] = red ? Math.min(1, this.pull[i] + (n.by !== -1 && this.pull[i] > 0 ? dt * 8 : 0)) : Math.max(0, this.pull[i] - dt * 1.2); if (!near(q.x, q.y, 1)) return; const { x, y } = q, k = soft(this.pull[i]), a = lerp(-0.9, 0.95, k), ok = !out && !red && n.cd <= 0; r.rr(x - 0.2, y - 1.62, 0.4, 0.62, 0.05, 0x4a1218).rr(x - 0.17, y - 1.59, 0.34, 0.56, 0.04, RED).rr(x - 0.1, y - 1.47, 0.12, 0.36, 0.03, 0x4a1218); const X = x - 0.04 + Math.cos(a) * 0.2, Y = y - 1.29 + Math.sin(a) * 0.2; r.l([x - 0.04, y - 1.29, X, Y], 0.05, 0xd9dee6).c(X, Y, 0.05, INK).c(x + 0.1, y - 1.5, 0.032, out ? 0x3a1218 : red ? 0xffe2d0 : ok ? GREEN : AMBER);
      r.rr(x - 0.1, y - 2.42, 0.2, 0.07, 0.02, 0x3a4250).rr(x - 0.075, y - 2.58, 0.15, 0.17, 0.05, red ? 0xff5a4a : 0x7a1e26); if (red) this.beacon(b, x, y - 2.5, spin);
    });
    if (L.panel && near(L.panel.x, L.panel.y, 1)) { const { x, y } = L.panel, k = soft(this.lever = n.thrown ? 1 : Math.max(0, this.lever - dt)); r.rr(x - 0.36, y - 1.86, 0.72, 0.98, 0.04, 0x2a3140).rr(x - 0.32, y - 1.82, 0.64, 0.9, 0.03, 0x46505f); L.cells.slice(0, 15).forEach((_, i) => { const q = w.mob?.lags.find((p) => p.cell === i); r.c(x - 0.24 + (i % 5) * 0.12, y - 1.73 + Math.floor(i / 5) * 0.1, 0.03, out ? INK : q && q.st === 'in' && !q.done ? RED : q ? GREEN : 0x20262f); }); r.rr(x - 0.035, y - 1.42, 0.07, 0.42, 0.02, INK).l([x, y - 1.21, x, y - 1.36 + k * 0.32], 0.05, 0xd9dee6).rr(x - 0.13, y - 1.42 + k * 0.32, 0.26, 0.08, 0.03, RED); }
    // bars that come down
    this.jolt = Math.max(0, this.jolt - dt * 4); L.gates.forEach((g, i) => { if (near(g.x, g.y, 2)) this.gate(r, b, g.x, g.y, g.h, n.bent[i], n.down, n.st, n.t, t, i, out); });
    // nets
    L.nets.forEach((q, i) => { const s = this.sag[i]; s.v += (-s.d * 260 - s.v * 7) * dt; s.d = clamp(s.d + s.v * dt, -0.4, 0.75); if (!n.cut[i] && near((q.x0 + q.x1) / 2, q.y, 3)) { const on = h.st === 'ground' && Math.abs(h.y - q.y) < 0.15 && h.x > q.x0 && h.x < q.x1 ? 0.16 : 0; this.net(r, q.x0, q.x1, q.y, 0.2 + Math.max(0, s.d) * 0.6 + on, on ? h.x : (q.x0 + q.x1) / 2); } });
    for (const q of this.fell) { q.t += dt; const e = L.nets[q.i], m = (e.x0 + e.x1) / 2; let floor = e.y + H; for (const s of w.lv.solids) if ((s.k === 'slab' || s.k === 'ground') && s.x0 < m && s.x1 > m && s.y0 > e.y + 1) { floor = Math.min(floor === e.y + H ? 1e9 : floor, s.y0); } const y = Math.min(floor, e.y + 5.5 * q.t * q.t + 0.4 * q.t), k = clamp((y - e.y) / Math.max(1, floor - e.y), 0, 1); if (y < floor) this.net(r, e.x0 + k * 0.3, e.x1 - k * 0.3, y, 0.2 - k * 0.5, m); else this.heap(r, e.x0 + 0.3, e.x1 - 0.3, floor); for (const [x, s] of [[e.x0, 1], [e.x1, -1]]) r.l([x, e.y, x + s * 0.08, e.y + 0.3], 0.03, ROPE); }
    // the way out, and the washing
    this.poster = Math.max(0, this.poster - dt * 0.7); if (L.dig && near(L.dig[0].x, L.dig[0].y, 2)) { const { x, y } = L.dig[0]; if (L.horse) this.horse(r, x, y, soft(this.poster * 2)); else this.pinup(r, x, y - 0.1, soft(this.poster * 2)); }
    if (L.chute) { const [a, q] = L.chute, open = n.trip?.wash && n.trip.d < 1.4 ? 1 : 0; if (near(a.x, a.y, 2)) { const k = Math.max(open, 0); r.p([a.x - 0.42, a.y - 1.32, a.x + 0.42, a.y - 1.32, a.x + 0.42 - k * 0.06, a.y - 0.42 - k * 0.72, a.x - 0.42 + k * 0.06, a.y - 0.42 - k * 0.72], 0x9fb0c4).r(a.x - 0.18, a.y - 0.62 - k * 0.6, 0.36, 0.05, 0x39424f); } if (near(q.x, q.y, 2)) this.basket(r, q.x, q.y, n.wash.length, t); }
    for (const s of this.sheets) { s.t += dt; s.vy += 7 * dt; s.vx *= 1 - dt * 1.2; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; const a = 1 - clamp((s.t - 0.9) / 0.4, 0, 1), c = Math.cos(s.r) * 0.26, z = Math.sin(s.r) * 0.26; o.p([s.x + c, s.y + z, s.x - z * 0.6, s.y + c * 0.6, s.x - c, s.y - z, s.x + z * 0.6, s.y - c * 0.6], [0xf1f4fa, 0xb9d4ee, 0xf0d9c0][s.c], a); } this.sheets = this.sheets.filter((s) => s.t < 1.3);
    this.light(w, r, b, near, reach, t, dt);
  }
  /** What he does all day. */
  private within(id: number, pass: number, x: number, hx: number, by: boolean, t: number): { x: number; f: number; p: Pose; say?: number; draw?: (d: Draw, x: number, y: number) => void } {
    const s = Math.sin(t * 2 + id), f = by ? Math.sign(hx - x) || 1 : rnd(id) > 0.5 ? 1 : -1;
    if (pass === 0) { if (by) return { x: f * 0.12, f, p: pose({ hip: [-0.02, 0.88], neck: [0.1, 1.42], head: [0.2, 1.6], hr: [0.4, 1.36], hl: [0.3, 1.3], fl: [-0.26, 0], fr: [0.22, 0] }) }; const k = Math.max(0, Math.sin(t * 2.4 + id)); return { x: 0, f, p: pose({ hip: [0, 0.5 + k * 0.42], neck: [0.02, 1.02 + k * 0.42], head: [0.05, 1.22 + k * 0.42], hl: [-0.24, 1.94], hr: [0.28, 1.94], fl: [-0.2, 0.2 + k * 0.4], fr: [-0.12, 0.14 + k * 0.4] }), draw: (d, X, y) => { d.r(X - 0.7, y - 2.0, 1.4, 0.05, STEEL); } }; } // pull-ups
    if (pass === 1) return { x: f * 0.2, f, p: by ? pose({ hip: [-0.02, 0.9], neck: [0.06, 1.44], head: [0.13, 1.63], hr: [0.46, 1.16 + s * 0.07], hl: [-0.08, 0.95], fl: [-0.12, 0], fr: [0.2, 0] }) : pose({ hip: [-0.05, 0.9], neck: [-0.05, 1.44], head: [-0.02, 1.64], hr: [0.2, 1.15], hl: [0.22, 1.1], fl: [-0.1, 0], fr: [0.14, 0] }) };
    if (pass === 2) { if (by) return { x: -f * 0.3, f, p: pose({ neck: [-0.02, 1.43], head: [-0.02, 1.64 + s * 0.01], hl: [-0.24, 0.92], hr: [-0.2, 0.88], fl: [-0.08, 0], fr: [0.1, 0] }) }; const k = Math.sin(t * 9) * 0.07; return { x: -f * 0.2, f: -f, p: pose({ hip: [-0.12, 0.45], neck: [0.12, 0.9], head: [0.24, 1.05], hr: [0.5 + k, 0.5 + k], hl: [0.36, 0.62], fl: [-0.34, 0], fr: [0.2, 0] }), draw: (d, X, y) => { const Y = y - 0.5 - k, Z = X - f * (0.56 + k); d.l([Z, Y, Z - f * 0.14, Y + 0.05], 0.03, 0xd9e2f0).c(Z - f * 0.18, Y + 0.06, 0.04, 0xd9e2f0); } }; }
    if (pass === 3) return { x: f * 0.3, f, p: pose({ hip: [-0.06, 0.86], neck: [0.12, 1.34], head: [0.27, 1.49 + (by ? s * 0.02 : 0)], hr: [0.4, 1.46], hl: [0.34, 1.08], fl: [-0.2, 0], fr: [0.16, 0] }) };
    if (pass === 4) { const T = Math.sin(t * 5) * 0.03; return { x: -0.12, f: 1, p: pose({ hip: [-0.12, 0.8], neck: [-0.06, 1.32], head: [0.02, 1.5], hr: [0.24, 1.1 + T], hl: [0.2, 1.08 - T], fl: [0.24, 0.18], fr: [0.34, 0.16] }), draw: (d, X, y) => { d.l([X + 0.18, y - 1.02 - T, X + 0.44, y - 1.2], 0.018, 0xd9dee6).l([X + 0.2, y - 1.12 + T, X + 0.46, y - 1.0], 0.018, 0xd9dee6).p([X + 0.16, y - 1.02, X + 0.36, y - 1.02, X + 0.4, y - 0.52, X + 0.2, y - 0.5], 0x9c3f6a).r(X + 0.18, y - 0.86, 0.2, 0.06, 0xf1ead9).r(X + 0.19, y - 0.7, 0.2, 0.06, 0xf1ead9); } }; } // knitting
    return { x: 0, f: Math.sign(hx - x) || 1, p: pose({ hip: [0, 0.94], neck: [0.0, 1.48], head: [0.02, 1.68], hl: [-0.17, 0.86], hr: [-0.13, 0.84], fl: [-0.07, 0], fr: [0.08, 0] }) };
  }
  private gate(d: Draw, b: Draw, x: number, y: number, h: number, bent: boolean, down: number, st: number, age: number, t: number, i: number, out: boolean) {
    const top = y - h, warn = st === 1 ? age / WARN : 0, z = st === 1 ? Math.sin(t * 60) * 0.012 : this.jolt * Math.sin(t * 70) * 0.014; d.r(x - 0.42, top, 0.84, 0.17, 0x2a3140).r(x - 0.42, top + 0.13, 0.84, 0.05, 0x46505f); // what it lives in
    const L = 0.12 + down * (h - 0.12) + (st === 2 && age < FALL ? 0.02 : 0) - (st === 1 ? -0.05 * warn : 0), Y = top + L; if (bent) { for (let k = 0; k < 5; k++) { const X = x - 0.3 + k * 0.15, s = k < 2 ? -1 : k > 2 ? 1 : i % 2 ? 1 : -1, w = 0.3 + (k === 2 ? 0.05 : 0); d.l([X, top + 0.1, X + s * 0.02, y - 1.9, X + s * w, y - 1.15, X + s * w * 0.9, y - 0.6, X + s * 0.03, y - 0.05], 0.06, BAR).l([X - 0.012, top + 0.1, X + s * 0.02 - 0.012, y - 1.9, X + s * w - 0.012, y - 1.15, X + s * w * 0.9, y - 0.6], 0.016, SHINE, 0.7); } d.r(x - 0.34, y - 2.3, 0.68, 0.07, BAR); return; }
    for (let k = 0; k < 5; k++) { const X = x - 0.3 + k * 0.15 + z; d.r(X - 0.03, top + 0.1, 0.06, L - 0.14, BAR).r(X - 0.03, top + 0.1, 0.018, L - 0.14, SHINE, 0.75).p([X - 0.03, Y - 0.06, X + 0.03, Y - 0.06, X, Y + (down >= 1 ? 0 : 0.04)], SHINE); } for (const v of [0.18, 1.1, 2.05]) if (L > v + 0.1) d.r(x - 0.36 + z, Y - v - 0.07, 0.72, 0.075, 0x5a6678).r(x - 0.36 + z, Y - v - 0.07, 0.72, 0.02, SHINE, 0.8);
    const on = st > 0 && st < 4 && !out; d.rr(x + 0.44, top + 0.02, 0.18, 0.13, 0.05, on ? 0xff5a4a : 0x5a1a20); if (!on) return; this.beacon(b, x + 0.53, top + 0.1, t * 5.2 + i); if (st === 3 && age > SHUT - 1.5) d.r(x - 0.42, y - 0.06, 0.84, 0.06, 0xffffff, 0.25 + Math.sin(t * 16) * 0.2);
  }
  /** It goes round. */
  private beacon(b: Draw, x: number, y: number, a: number) { const c = Math.cos(a), k = 0.75 + 0.25 * Math.sin(a); for (const [r, q] of [[0.1, 0.5], [0.2, 0.2], [0.34, 0.1]]) b.c(x, y, r, 0xff3a2a, q * k); b.p([x, y - 0.03, x + c * 1.5, y + 0.26, x + c * 1.5, y + 0.6, x, y + 0.04], 0xff3a2a, 0.09 * Math.abs(c)); }
  /** `m`: where it's lowest. */
  private net(d: Draw, x0: number, x1: number, y: number, sag: number, m: number) {
    const L = x1 - x0, at = (x: number) => { const u = x < m ? (x - x0) / Math.max(0.2, m - x0) : (x1 - x) / Math.max(0.2, x1 - m); return y + 0.02 + sag * Math.sin((clamp(u, 0, 1) * Math.PI) / 2); }, n = Math.max(6, Math.round(L / 0.24)), X = (i: number) => x0 + (i / n) * L, top: number[] = []; for (let i = 0; i <= n; i++) top.push(X(i), at(X(i)));
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1), p = at(a), q = at(b); d.l([a, p, b, q + 0.2], 0.018, ROPE, 0.75).l([b, q, a, p + 0.2], 0.018, ROPE, 0.75); } d.l(top.map((v, i) => (i % 2 ? v + 0.2 : v)), 0.022, ROPE, 0.8).l(top, 0.05, 0x8a7750).l(top, 0.026, 0xe6d6ae); for (const [x, s] of [[x0, 1], [x1, -1]]) d.c(x + s * 0.02, y + 0.02, 0.07, 0x3a4250).c(x + s * 0.02, y + 0.02, 0.035, 0xe9c476);
  }
  private heap(d: Draw, x0: number, x1: number, y: number) { const n = 9; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1.4) / n), p = 0.05 + rnd(i * 2.7) * 0.16; d.l([a, y - 0.03, (a + b) / 2, y - p, b, y - 0.03], 0.03, ROPE, 0.9).l([a, y - p * 0.7, b, y - 0.04], 0.02, 0x8a7750, 0.9); } }
  /** Whoever it is on the poster, she's hiding something. */
  private pinup(d: Draw, x: number, y: number, k: number) { const a = x - 0.4, t = y - 1.72; d.p([x - 0.33, y - 0.4, x - 0.4, y - 1.0, x - 0.24, y - 1.45, x + 0.18, y - 1.5, x + 0.4, y - 1.05, x + 0.34, y - 0.42], 0x0b0809).l([x - 0.38, y - 0.9, x - 0.26, y - 1.42, x + 0.18, y - 1.5, x + 0.38, y - 1.05], 0.03, 0x6a6250); const w = 0.82 * (1 - k * 0.72), g = k * 0.3; d.p([a, t, a + w, t + g, a + w, t + 1.3 + g * 0.6, a, t + 1.3], 0xf1e2c0).p([a + w * 0.07, t + 0.07, a + w * 0.93, t + 0.07 + g, a + w * 0.93, t + 0.98 + g * 0.7, a + w * 0.07, t + 0.98], 0xe07a4a); if (k > 0.6) return; const c = a + w * 0.52, Y = t + 0.5 + g * 0.6; d.c(a + w * 0.72, t + 0.27 + g, 0.12 * (1 - k * 0.5), 0xffe08a).p([a + w * 0.07, t + 0.98, a + w * 0.07, t + 0.72, a + w * 0.93, t + 0.8 + g * 0.7, a + w * 0.93, t + 0.98 + g * 0.7], 0x3f7a9c).p([c - 0.1 * (1 - k), Y + 0.42, c - 0.13 * (1 - k), Y + 0.12, c, Y + 0.05, c + 0.13 * (1 - k), Y + 0.12, c + 0.1 * (1 - k), Y + 0.42], 0xc23a5a).c(c, Y - 0.05, 0.075, 0xf0c8a6).p([c - 0.09, Y + 0.06, c - 0.1, Y - 0.1, c, Y - 0.16, c + 0.1, Y - 0.1, c + 0.09, Y + 0.06, c + 0.05, Y - 0.08, c - 0.05, Y - 0.08], 0x5a2a1a).r(a + w * 0.18, t + 1.07, w * 0.64, 0.07, 0x2a2434).r(a + w * 0.28, t + 1.18, w * 0.44, 0.04, 0x2a2434, 0.7); }
  private basket(d: Draw, x: number, y: number, n: number, t: number) {
    for (const s of [-1, 1]) d.c(x + s * 0.5, y - 0.07, 0.07, INK).c(x + s * 0.5, y - 0.07, 0.03, STEEL); d.e(x, y - 0.8, 0.62, 0.17, 0xe6ebf4).e(x - 0.24, y - 0.86, 0.26, 0.14, 0xb9d4ee).e(x + 0.25, y - 0.84, 0.27, 0.13, 0xf0d9c0).e(x + 0.02, y - 0.92, 0.24, 0.1, 0xffffff);
    for (let i = 0; i < Math.min(3, n); i++) { const X = x - 0.3 + i * 0.32, a = Math.sin(t * 1.4 + i * 2) * 0.03, c = [0x2f3850, 0x4a3a34, 0x3a4a3f][i]; for (const s of [-0.09, 0.09]) d.l([X + s, y - 0.78, X + s * 1.7 + a, y - 1.2, X + s * 2 + a * 1.6, y - 1.46], 0.12, c).l([X + s * 2 + a * 1.6, y - 1.5, X + s * 2 + 0.16 + a, y - 1.56], 0.11, 0x1a1720); } // whoever that is, he isn't getting up
    d.p([x - 0.66, y - 0.82, x + 0.66, y - 0.82, x + 0.56, y - 0.15, x - 0.56, y - 0.15], 0xc9b48a).p([x - 0.66, y - 0.82, x + 0.66, y - 0.82, x + 0.645, y - 0.7, x - 0.645, y - 0.7], 0xe0cfa6).l([x - 0.66, y - 0.82, x + 0.66, y - 0.82], 0.045, 0x8a7750); for (const u of [-0.38, 0, 0.38]) d.l([x + u, y - 0.7, x + u * 0.88, y - 0.17], 0.02, 0x9a865c);
  }
  private light(w: World, r: Draw, b: Draw, near: (x: number, y: number, m: number) => boolean, reach: (x: number, y: number, dx: number, dy: number) => number, t: number, dt: number) {
    const q = w.lv.nick!.lamp, n = w.nick!; if (!q) return; const on = shining(w), a = lampAt(w); { const { x, y } = q.at; if (near(x, y, 1)) { r.r(x - 0.03, y - 0.95, 0.06, 0.95, STEEL).rr(x - 0.24, y - 1.12, 0.48, 0.2, 0.03, 0x39424f).c(x - 0.12, y - 1.03, 0.04, n.on && !powerless(w) ? GREEN : RED); r.l([x + 0.06, y - 1.1, x + 0.1 + (n.on ? 0.05 : -0.05), y - 1.3], 0.04, 0xd9dee6).c(x + 0.1 + (n.on ? 0.05 : -0.05), y - 1.32, 0.045, INK); } }
    this.last = on ? Math.min(1, this.last + dt * 7) : Math.max(0, this.last - dt * 9); if (!near(a.x, a.y, 3) && !near(a.x + n.side * Math.sin(n.a) * 12, a.y + Math.cos(n.a) * 12, 13)) return;
    const s = n.side, k = n.dark > 0 ? 0.25 : n.a, dx = Math.sin(k) * s, dy = Math.cos(k), P = (u: number, v: number) => [a.x + dx * u - dy * v, a.y + dy * u + dx * v]; r.l([q.x + s * (q.w - 0.55), a.y - 0.12, a.x, a.y - 0.05], 0.08, 0x46505f).p([...P(-0.2, -0.13), ...P(0.22, -0.24), ...P(0.22, 0.24), ...P(-0.2, 0.13)], 0x39424f).l([...P(0.22, -0.23), ...P(0.22, 0.23)], 0.06, on ? 0xfff6d8 : 0x8a90a0); if (this.last <= 0.02) return;
    const hot = n.got > 0 || w.guards[q.man]?.st === 'fight', C = hot ? 0xffe2c0 : 0xfff4d0, H1 = 0.13, N = 16, edge = (half: number) => { const l: number[] = [...P(0.24, -0.2)]; for (let i = 0; i <= N; i++) { const u = k + lerp(half, -half, i / N), ux = Math.sin(u) * s, uy = Math.cos(u), R = Math.min(1, reach(a.x, a.y, ux * REACH, uy * REACH)) * REACH; l.push(a.x + ux * R, a.y + uy * R); } l.push(...P(0.24, 0.2)); return l; }, A = this.last * (0.96 + Math.sin(t * 31) * 0.02);
    b.p(edge(H1), C, 0.17 * A); b.p(edge(H1 * 0.62), C, 0.12 * A); b.c(...(P(0.3, 0) as [number, number]), 0.5, C, 0.3 * A); const R = Math.min(1, reach(a.x, a.y, dx * REACH, dy * REACH)) * REACH; if (R < REACH - 0.5) b.e(a.x + dx * R, a.y + dy * R, Math.min(1.6, R * 0.13 / Math.max(0.35, dy)), 0.13, C, 0.35 * A);
  }
}
/** How far down the hole he is, in metres. */
export const sunk = (q: Lag | undefined): number => { if (!q || (q.st !== 'up' && q.st !== 'down')) return 0; const k = clamp(q.st === 'up' ? q.t / RISE : 1 - q.t / (RISE * 0.72), 0, 1); return k < 0.16 ? 1.9 : k < 0.36 ? lerp(1.9, 1.12, soft((k - 0.16) / 0.2)) : k < 0.84 ? lerp(1.12, 0, soft((k - 0.36) / 0.48)) : 0; };
/** Up on his hands, then a knee, then his feet. */
function hauling(at: number): Pose {
  const rim = at + 0.02; if (at > 1) return pose({ hip: [0, 0.92], neck: [0.02, 1.44], head: [0.05, 1.63], hr: [0.38, rim], hl: [-0.36, rim], fl: [-0.1, 0.1], fr: [0.12, 0] }); if (at > 0.45) return pose({ hip: [-0.02, 0.92], neck: [0.12, 1.42], head: [0.2, 1.6], hr: [0.36, rim], hl: [-0.3, rim], fl: [-0.1, 0], fr: [0.3, 0.45] });
  return pose({ hip: [-0.05, 0.72 + (0.45 - at) * 0.4], neck: [0.12, 1.2 + (0.45 - at) * 0.5], head: [0.2, 1.4 + (0.45 - at) * 0.5], hr: [0.3, Math.max(rim, 0.55)], hl: [-0.22, 0.75], fl: [-0.16, 0], fr: [0.26, at] });
}
/** A bit of the floor that opens. */
export function trapdoor(g: Graphics, q: Lag, f: number) {
  if (!q.from || !['up', 'out', 'down'].includes(q.st)) return; const { x, y } = q.from, k = q.st === 'up' ? (q.t < 0 ? 0 : q.t < 0.11 ? soft(q.t / 0.11) : 1 - Math.sin(Math.min(1, (q.t - 0.11) / 0.25) * Math.PI) * 0.1) : q.st === 'out' ? 1 - soft((q.t - 0.15) / 0.22) : q.t < 0.12 ? soft(q.t / 0.12) : 1 - soft((q.t - RISE * 0.78) / 0.16), d = new Draw(g), a = k * 1.95, s = f || 1, X = x + s * 0.47, ux = -s * Math.cos(a), uy = -Math.sin(a), L = 0.94, W = 0.055, nx = -uy * s, ny = ux * s;
  if (k > 0.03) d.p([x - 0.47, y, x + 0.47, y, x + 0.4, y + 0.045, x - 0.4, y + 0.045], INK); d.r(x - 0.52, y - 0.012, 0.06, 0.05, 0x46505f).r(x + 0.46, y - 0.012, 0.06, 0.05, 0x46505f);
  d.p([X, y, X + ux * L, y + uy * L, X + ux * L - nx * W, y + uy * L - ny * W, X - nx * W, y - ny * W], 0x8a5634).p([X, y, X + ux * L, y + uy * L, X + ux * L - nx * 0.018, y + uy * L - ny * 0.018, X - nx * 0.018, y - ny * 0.018], 0x5a3420); for (const v of [0.3, 0.62]) d.l([X + ux * L * v, y + uy * L * v, X + ux * L * v - nx * W, y + uy * L * v - ny * W], 0.014, 0x5a3420); d.c(X + ux * L * 0.88 - nx * (W + 0.02), y + uy * L * 0.88 - ny * (W + 0.02), 0.03, SHINE).c(X, y - 0.02, 0.035, 0x46505f);
}
/** On his feet, and what he turned out to be. `hit`: his arm's still out. */
export function lagPose(w: World, g: Guard, q: Lag, ph: number, v: number, hit: number, t: number, still: () => Pose): Pose {
  if (q.st === 'up' || q.st === 'down') return hauling(sunk(q));
  if (q.wind > 0 || hit > 0) return cuffPose(hit > 0 ? 1 + (0.26 - hit) / 0.2 : clamp(1 - q.wind / 0.35, 0, 1) * 0.74); const go = Math.abs(g.vx) > 0.3;
  if (q.crime === 'quiet') { const p = go ? walkPose(ph, pace(v)) : pose({ neck: [0.01, 1.47], head: [0.03, 1.67], fl: [-0.07, 0], fr: [0.08, 0] }); p.hl = [-0.17, 0.88]; p.hr = [-0.13, 0.85]; return p; }
  if (w.mob!.con?.lag === g.id) { const a = Math.sin(t * 3.4), b = Math.sin(t * 2.1 + 1); return pose({ hip: [0, 0.91], neck: [0.06, 1.43], head: [0.12 + b * 0.02, 1.62], hr: [0.46 + a * 0.06, 1.2 + a * 0.12], hl: [0.32 - b * 0.07, 1.06 + b * 0.1], fl: [-0.14, 0], fr: [0.2, 0] }); }
  const p = go ? walkPose(ph, pace(v)) : still(); if (q.crime === 'assault' && !go) { p.hr = [0.34, 1.2]; p.hl = [0.26, 1.24]; } if (q.crime === 'informing') { p.head = [p.head[0] + 0.05, p.head[1] - 0.05]; p.neck = [p.neck[0] + 0.03, p.neck[1] - 0.04]; } return p;
}
/** On hands and knees, or getting up or down a hole. */
function onKnees(a: number, up: number): Pose {
  const s = Math.sin(a) * 0.16, c = Math.cos(a); if (Math.abs(up) > 0.6) return pose({ hip: [-0.06, 0.62], neck: [0.02, 1.1], head: [0.06, 1.28], hl: [-0.24, 1.4 + s], hr: [0.28, 1.4 - s], fl: [-0.2, 0.2 - s * 0.6], fr: [0.2, 0.2 + s * 0.6] });
  return pose({ hip: [-0.3, 0.5], neck: [0.2, 0.62], head: [0.4, 0.68], hr: [0.36 + s, 0.05 + Math.max(0, c) * 0.09], hl: [0.32 - s, 0.05 + Math.max(0, -c) * 0.09], fl: [-0.78 - s * 0.7, 0.08], fr: [-0.7 + s * 0.7, 0.08], tl: -1.2, tr: -1.2 });
}
/** Whoever's come down the tunnel after you. */
export function mole(w: World, x: number, y: number): Pose | null {
  const l = w.lv.nick?.dig; if (!l || w.nick?.trip === undefined) return null; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], m = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / (m * m))); if (Math.hypot(a.x + (b.x - a.x) * k - x, a.y + (b.y - a.y) * k - y) > 0.3) continue; const up = (b.y - a.y) / m; if ((i === 1 && k < 0.12) || (i === l.length - 1 && k > 0.88)) return null; return onKnees((x + y) * 4.4, up); } return null;
}
/** On your hands and knees; or flat on your back, feet first. */
export function burrowing(w: World, t: number): Pose | null {
  const q = w.nick?.trip; if (!q) return null; if (q.wash) { const z = Math.sin(t * 17) * 0.03; return pose({ rot: -0.35, hip: [-0.05, 0.3], neck: [-0.42, 0.62], head: [-0.5, 0.82], hl: [-0.2, 1.1 + z], hr: [-0.06, 1.14 - z], fl: [0.5, 0.5], fr: [0.56, 0.38] }); }
  return onKnees(q.d * 4.4, along(q.way, q.d).up);
}
/** Behind the poster, or the flap. */
export const unseen = (w: World) => (w.nick!.trip!.wash ? w.nick!.trip!.d < 0.5 : inWall(w, w.hero.x, w.hero.y));
const inWall = (w: World, x: number, y: number) => { const B = w.lv.building, d = w.lv.nick!.dig; return !!d && y < d[0].y + 0.75 && x > B.x0 - 0.1 && x < B.x1 && !w.lv.nick!.horse; };
/** And so is he, if he's coming too. */
export const lost = (w: World, x: number, y: number) => !!mole(w, x, y) && inWall(w, x, y);
