import { Container, Graphics, Text } from 'pixi.js';
import type { Level } from '../sim/level';
import { clamp } from '../sim/geom';
import { cars, heading, HOVER, inTunnel, overhead, pace, powerless, SPEED } from '../sim/place';
import type { World } from '../sim/sim';
import { Draw } from './furniture';
import { RoadArt } from './road';
import { S } from './scale';
import { Loco } from './vehicles';
/** How far off the station is, in seconds at full speed. */
const away = (d: number) => (d < -5 ? -2 + (d + 5) : d < -1 ? -((-1 - d) ** 2) / 8 : d < 2 ? 0 : d < 7 ? (d - 2) ** 2 / 10 : 2.5 + d - 7);
const HUE = [0xff5c5c, 0xffd34d, 0x4fd6ff, 0x7dff9a, 0xff8ae0];
/** Everything out of doors that moves, floats, swings or goes past. */
export class Outside {
  private road = new RoadArt(); back = new Container(); win = new Graphics(); mid = new Graphics(); front = new Graphics();
  private b = new Graphics(); private still = new Graphics(); private run = 0; private off = 0; /** How far the ground's gone by since you got off. */ slide = 0; private t = 0; private hang = 0; private heli: { x: number; y: number; v: number } | null = null; /** How loud the helicopter is, 0 to 1. */ chop = 0; /** Nobody's out of it till he's below this. */ hatch = -99;
  /** How high the water is there, this instant. */ swell(sea: number, x: number) { return sea + Math.sin(x * 1.3 + this.t * 1.6) * 0.05 + Math.sin(x * 0.6 - this.t) * 0.04; }
  constructor(private lv: Level) { this.back.addChild(this.b, this.still); if (lv.out) { this.fixed(); this.board(); } if (lv.out?.road) { this.back.addChild(...this.road.fixed(lv, new Draw(this.still))); this.back.addChildAt(this.road.far, 0); this.rides.addChild(this.road.rides); } if (lv.solids.some((s) => s.k === 'engine')) this.rides.addChild((this.loco = new Loco(lv.out!.rail!.f)).root); }
  /** Everything with an engine, and whoever's driving it. */
  rides = new Container(); private loco: Loco | null = null;
  /** Something went off. */
  loud(x: number, y: number) { this.road.loud(x, y); const e = this.lv.solids.find((s) => s.k === 'engine'); if (e && x > e.x0 - 7 && x < e.x1 + 7 && y > -9) this.loco?.scare(); }
  /** The name, on a board by the way in. */
  private board() {
    const l = this.lv, o = l.out!; if (o.rail || o.road) return; const left = l.start.x < l.building.x0, x = left ? l.building.x0 - 2.9 : l.building.x1 + 2.9, t = new Text({ text: (l.place ?? l.name).toUpperCase().replace(/^THE /, ''), style: { fontFamily: 'Anton', fontSize: 34, fill: o.wheel ? 0xffd34d : o.crane ? 0x141a2c : 0xf1ead9, letterSpacing: 2 }, resolution: 2 }); t.anchor.set(0.5); const k = Math.min(1, (4 * S) / t.width); t.scale.set(k); t.position.set(x * S, -2.75 * S);
    const w = t.width / S + 0.4, d = new Draw(this.still); d.r(x - w / 2 + 0.15, -2.4, 0.09, 2.4, 0x35467a).r(x + w / 2 - 0.24, -2.4, 0.09, 2.4, 0x35467a).rr(x - w / 2, -3.12, w, 0.74, 0.06, o.wheel ? 0x7a1f3d : o.crane ? 0xffc24a : 0x1f4058).rr(x - w / 2 + 0.05, -3.07, w - 0.1, 0.64, 0.05, o.wheel ? 0x9c2c4f : o.crane ? 0xffd34d : 0x2a5674); this.back.addChild(t);
  }
  private fixed() {
    const l = this.lv, o = l.out!, d = new Draw(this.still), B = l.building;
    if (o.crane) { const c = o.crane, X = c.mast, y0 = c.jib; for (let y = y0 + 0.4; y < 0; y += 1.1) d.l([X - 0.4, y, X + 0.4, Math.min(0, y + 1.1)], 0.05, 0xa8791c).l([X + 0.4, y, X - 0.4, Math.min(0, y + 1.1)], 0.05, 0xa8791c); d.r(X - 0.46, y0, 0.12, -y0, 0xd79b2a).r(X + 0.34, y0, 0.12, -y0, 0xd79b2a).r(X - 0.8, -0.35, 1.6, 0.35, 0x5a6172); const end = c.x < X ? c.x - 4 : c.x + 4; d.l([X, y0 - 2, end + (c.x < X ? 1 : -1), y0], 0.05, 0xa8791c).l([X, y0 - 2, X + (c.x < X ? 2.6 : -2.6), y0], 0.05, 0xa8791c).r(X - 0.08, y0 - 2, 0.16, 2, 0xd79b2a).c(X, y0 - 2.05, 0.1, 0xff3b4e).c(X, y0 - 2.05, 0.4, 0xff3b4e, 0.2); }
    if (o.crane) for (const x of [B.x0 - 0.25, B.x1 + 0.17]) { d.r(x, B.y0 - 0.2, 0.08, -B.y0 + 0.2, 0x4a5c8a); for (let y = -1.7; y > B.y0; y -= 1.7) d.r(x - 0.35, y, 0.8, 0.06, 0x3a4a74); }
    if (o.water) { const h = l.solids.filter((s) => s.k === 'hull'), x0 = Math.min(...h.map((s) => s.x0)), x1 = Math.max(...h.map((s) => s.x1)), dk = -3.4, low = Math.max(...h.map((s) => s.y1)), f = l.start.x < B.x0 ? 1 : -1, bow = f > 0 ? x1 : x0, st = f > 0 ? x0 : x1; // bow away from the quay
      d.p([bow, dk - 0.6, bow + f * 2.8, dk - 1, bow + f * 1.5, low * 0.4, bow, low], 0x24345c).p([bow, 0.9, bow + f * 1.4, 0.9, bow + f * 0.9, low * 0.6, bow, low], 0x7a2f35).l([bow, dk - 0.6, bow + f * 2.8, dk - 1], 0.08, 0x8fa6da).p([st, dk, st - f * 0.5, dk, st, 0.6], 0x24345c);
      const br = l.spans.find((s) => Math.abs(s.y + 10.2) < 0.2); if (br) { const m = (br.x0 + br.x1) / 2; d.r(m - 0.7, -12.4, 1.4, 2.2, 0x9c3140).r(m - 0.7, -12, 1.4, 0.4, 0xf1ead9).r(m + f * 1.9, -13.4, 0.08, 3.2, 0x5a70ac).c(m + f * 1.94, -13.45, 0.1, 0x7dff9a).c(m + f * 1.94, -13.45, 0.4, 0x7dff9a, 0.2); } }
    if (o.wheel) { for (const r of l.rooms) if (r.style === 'tent') { const m = (r.x0 + r.x1) / 2, y = r.y0 - 0.3; for (let i = 0; i < 8; i++) { const a = r.x0 - 0.5 + ((r.x1 - r.x0 + 1) * i) / 8, e = r.x0 - 0.5 + ((r.x1 - r.x0 + 1) * (i + 1)) / 8; d.p([a, y, m, y - 3.2, e, y], i % 2 ? 0xd8ccb4 : 0x9c3140, 0.75); } d.r(m - 0.04, y - 4.2, 0.08, 1.1, 0x8fa6da).p([m, y - 4.2, m + 0.9, y - 3.95, m, y - 3.7], 0xffd34d); } }
    if (o.bounce) for (const q of o.bounce) { const m = (q.x0 + q.x1) / 2; d.rr(q.x0 - 0.3, -0.42, q.x1 - q.x0 + 0.6, 0.42, 0.18, 0xe0508a).rr(q.x0, -1.9, q.x1 - q.x0, 1.6, 0.3, 0x3f7fd0, 0.75); for (const x of [q.x0 - 0.05, q.x1 + 0.05]) d.rr(x - 0.42, -3, 0.84, 3, 0.3, 0xffc24a).p([x - 0.52, -2.9, x, -3.9, x + 0.52, -2.9], 0xe0508a).c(x, -2, 0.2, 0x7a1f3d); for (let x = q.x0 + 0.7; x < q.x1 - 0.5; x += 0.8) d.rr(x - 0.28, -2.25, 0.56, 0.6, 0.15, 0x3f7fd0, 0.85); void m; }
  }
  /** `cx`: where the camera is. */
  draw(w: World, dt: number, gdt: number, cx = 0, half = 34) {
    const o = w.lv.out, p = w.place; if (!o || !p) { if (w.cops) { this.t += gdt; this.copter(w, new Draw(this.front.clear()), gdt); } return; } this.t += gdt; const M = new Draw(this.mid.clear()), F = new Draw(this.front.clear()), K = new Draw(this.b.clear()), W = new Draw(this.win.clear()), B = w.lv.building; void dt;
    if (o.road) { this.road.draw(w.lv, w, gdt, cx, half, K, M, F, W); if (!p.left) this.off = this.road.run; this.slide = this.road.run - this.off; }
    if (o.rail) {
      const r = o.rail, f = r.f, stop = w.hero.stop > 0; if (!stop) this.run += gdt * SPEED * pace(w.lv, p.t); if (!p.left) this.off = this.run; this.slide = f * (this.run - this.off);
      // things far off move less past the camera, whether that's the train going or you leaving it
      const D = this.run, x0 = cx - 80, x1 = cx + 80, wrap = (i: number, gap: number, k: number) => { const L = Math.ceil((x1 - x0) / gap) * gap; let x = (i * gap - f * D * k - cx * k) % L; if (x < 0) x += L; return cx + (x > L / 2 ? x - L : x); };
      // hills, then trees, then posts
      for (let i = 0; i < Math.ceil((x1 - x0) / 14); i++) { const x = wrap(i, 14, 0.12); K.e(x, 1.4, 11, 4 + (i * 7) % 5, 0x141f42); } for (let i = 0; i < Math.ceil((x1 - x0) / 5); i++) { const x = wrap(i, 5, 0.4), h = 2 + ((i * 37) % 11) * 0.2; K.p([x - 1.1, 1.3, x, 0.6 - h, x + 1.1, 1.3], 0x0f1834).p([x + 0.4, 1.3, x + 1.6, 1.3 - h * 0.7, x + 2.5, 1.3], 0x0f1834); } for (let i = 0; i < Math.ceil((x1 - x0) / 16); i++) { const x = wrap(i, 16, 1); K.r(x - 0.07, -9.8, 0.14, 11, 0x24345c).r(x - 1.1, -9.4, 2.2, 0.09, 0x24345c); }
      K.r(x0, 0.95, x1 - x0, 0.3, 0x1b2442).r(x0, 0.9, x1 - x0, 0.07, 0x8fa6da); for (let i = 0; i < Math.ceil((x1 - x0) / 1); i++) K.r(wrap(i, 1, 1), 1, 0.4, 0.2, 0x33283a);
      const s = r.on.x + f * away(p.t - r.stop) * -SPEED + f * 2; if (Math.abs(s - r.on.x) < 90) { K.r(s - 16, -0.1, 32, 1.3, 0x4a5270).r(s - 16, -0.1, 32, 0.12, 0xffd34d); for (let i = -2; i <= 2; i++) K.r(s + i * 6 - 0.05, -3.6, 0.1, 3.5, 0x24345c).c(s + i * 6, -3.7, 0.18, 0xfff3cf).c(s + i * 6, -3.7, 0.7, 0xffd993, 0.2); K.r(s - 14, -4.6, 28, 0.3, 0x24345c); }
      const q = inTunnel(w.lv, p.t); if (q) { const [a, b] = q, u = B.y0 - 14; K.r(a, r.ceil - 0.2, b - a, 1.5 - r.ceil, 0x0b0f1f); for (let i = 0; i < Math.ceil((x1 - x0) / 9); i++) { const x = wrap(i, 9, 1); if (x > a + 1 && x < b - 1) K.r(x - 0.8, r.ceil + 1.1, 1.6, 0.12, 0xffc56e).e(x, r.ceil + 1.2, 1.7, 0.5, 0xffc56e, 0.15); } F.r(a, u, b - a, r.ceil - u, 0x151a2e).r(a, r.ceil - 0.3, b - a, 0.3, 0x2c3558).r(a, r.ceil, b - a, 1.2 - r.ceil, 0x04060e, 0.22); for (const [x, k] of [[a, 1], [b, -1]] as const) { F.r(x + (k > 0 ? 0 : -1), u, 1, r.ceil - u, 0x5a6172); for (let y = r.ceil - 0.6; y > u; y -= 0.6) F.r(x + (k > 0 ? 0 : -1), y, 1, 0.05, 0x3c4358); F.r(x + (k > 0 ? -0.2 : -1.2), r.ceil - 0.45, 1.4, 0.45, 0x7a8298); K.r(x + (k > 0 ? -0.1 : -0.5), r.ceil, 0.6, 1.2 - r.ceil, 0x3c4358); } }
      for (const R of w.lv.rooms) if (R.style !== 'wagon') for (let x = R.x0 + 0.8; x < R.x1 - 1.3; x += 1.9) { const y = R.y1 - 2.3; W.rr(x - 0.06, y - 0.06, 1.22, 0.97, 0.1, 0xc99a4e).rr(x, y, 1.1, 0.85, 0.08, q && x > q[0] && x < q[1] ? 0x070a14 : 0x16224a); for (let i = 0; i < Math.ceil((x1 - x0) / 7); i++) { const X = wrap(i, 7, 0.9), a = Math.max(x, X), b = Math.min(x + 1.1, X + 0.7); if (b > a) W.r(a, y + 0.35 + (i % 3) * 0.12, b - a, 0.05, 0xffcf7a, 0.8); } }
      const spin = -D * f * 2; for (const s2 of w.lv.solids) if (s2.k === 'slab' && Math.abs(s2.y0) < 0.05 && s2.x1 - s2.x0 > 4) for (const x of [s2.x0 + 1.3, s2.x0 + 2.3, s2.x1 - 2.3, s2.x1 - 1.3]) this.wheel(M, x, 0.58, 0.36, spin);
      { const X = f > 0 ? B.x0 : B.x1; M.r(X - (f > 0 ? 0.2 : -0.08), -2.95, 0.12, 0.3, 0x4a1520); for (const [R, a] of [[0.13, 1], [0.35, 0.35], [0.8, 0.14]]) M.c(X - f * 0.16, -2.8, R, 0xff3b4e, a); }
      for (const e of w.lv.solids) if (e.k === 'engine') this.engine(M, e, f, spin, q, w, gdt); M.r(B.x0 + 0.3, 0.3, B.x1 - B.x0 - 7.5, 0.07, 0x33426b);
    }
    this.copter(w, F, gdt);
    if (o.crane) {
      const c = o.crane, x0 = c.x - c.w / 2, y = p.ly; for (const j of w.lv.solids) if (j.k === 'jib') { M.r(j.x0, j.y0, j.x1 - j.x0, 0.09, 0xffc24a).r(j.x0, j.y1 - 0.09, j.x1 - j.x0, 0.09, 0xd79b2a); for (let x = j.x0; x < j.x1 - 0.3; x += 0.7) M.l([x, j.y1 - 0.05, x + 0.35, j.y0 + 0.05, x + 0.7, j.y1 - 0.05], 0.05, 0xd79b2a); const t = c.x < c.mast ? j.x1 : j.x0; M.r(t - (c.x < c.mast ? 1.1 : 0), j.y1, 1.1, 0.9, 0x5a6172); }
      if (p.load < 2) { if (!p.load) { const g = this.mid, floor = w.lv.solids.filter((s) => (s.k === 'slab' || s.k === 'ground') && s.x0 < c.x + 1 && s.x1 > c.x - 1 && s.y0 > y).sort((a, b) => a.y0 - b.y0)[0]?.y0 ?? 0; M.r(c.x - 0.045, c.jib + 0.35, 0.09, y - c.h - c.jib - 0.8, 0xdfe6f2).l([x0 + 0.2, y - c.h, c.x, y - c.h - 0.5, x0 + c.w - 0.2, y - c.h], 0.05, 0xdfe6f2).c(c.x, y - c.h - 0.5, 0.11, 0xffc24a); for (let q = y + 0.25; q < floor - 0.2; q += 0.55) for (const x of [x0, x0 + c.w]) g.rect((x - 0.025) * S, q * S, 0.05 * S, 0.27 * S).fill({ color: 0xff3b4e, alpha: 0.4 }); for (let x = x0; x < x0 + c.w - 0.1; x += 0.4) M.p([x, floor, x + 0.2, floor, x + 0.4, floor - 0.12, x + 0.2, floor - 0.12], 0xffc24a, 0.8); }
        for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const X = x0 + k * (c.w / 4), Y = y - c.h + (i * c.h) / 3; M.r(X + 0.02, Y + 0.02, c.w / 4 - 0.04, c.h / 3 - 0.04, 0x8a5a44).r(X + 0.02, Y + 0.02, c.w / 4 - 0.04, 0.07, 0xc07a58); } M.r(x0 + 0.5, y - c.h, 0.08, c.h, 0x2a3048).r(x0 + c.w - 0.58, y - c.h, 0.08, c.h, 0x2a3048); }
      else for (let i = 0; i < 9; i++) M.p([c.x - 1.3 + i * 0.3, y, c.x - 1.2 + i * 0.3, y - 0.25 - ((i * 7) % 5) * 0.12, c.x - 0.85 + i * 0.3, y], i % 2 ? 0x8a5a44 : 0xa86a50);
      const L = c.lever; M.r(L.x - 0.35, L.y - 1.05, 0.7, 1.05, 0xd79b2a).r(L.x - 0.28, L.y - 0.98, 0.56, 0.4, 0x2a3048).l([L.x, L.y - 1.05, L.x + (p.load ? 0.35 : -0.3), L.y - 1.5], 0.08, 0xdfe6f2).c(L.x + (p.load ? 0.35 : -0.3), L.y - 1.52, 0.1, 0xff3b4e);
    }
    if (o.water && o.sea !== undefined) {
      const sea = o.sea, wave = (x: number) => this.swell(sea, x); for (const s of w.lv.solids) if (s.k === 'hull') { M.r(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, s.y0 > 2 ? 0x7a2f35 : 0x24345c); if (s.y0 < 2) M.r(s.x0, sea, s.x1 - s.x0, s.y1 - sea, 0x7a2f35); }
      const g = this.front; for (const q of o.water) { const top = q.y0 === sea, pts: number[] = []; for (let x = q.x0; x < q.x1 + 0.01; x += 0.5) pts.push(x * S, (top ? wave(x) : q.y0) * S); pts.push(q.x1 * S, (top ? wave(q.x1) : q.y0) * S); g.poly([...pts, q.x1 * S, q.y1 * S, q.x0 * S, q.y1 * S]).fill({ color: 0x0f3a66, alpha: 0.62 }); if (top) { for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1]); g.stroke({ width: 4, color: 0x9ad8ff, alpha: 0.85 }); for (let x = q.x0 + 0.8; x < q.x1; x += 2.1) F.r(x + Math.sin(this.t + x) * 0.4, sea + 0.35 + ((x * 3) % 1) * 0.5, 0.7, 0.04, 0x9ad8ff, 0.25); } }
      for (const q of p.ice) { const k = q.t < 3 ? 0.6 + Math.sin(this.t * 20) * 0.25 : 1; F.r(q.x0, sea - 0.1, q.x1 - q.x0, 0.36, 0xd8f4ff, 0.9 * k).r(q.x0, sea - 0.1, q.x1 - q.x0, 0.07, 0xffffff, k); for (let x = q.x0 + 0.4; x < q.x1 - 0.3; x += 0.9) F.p([x, sea + 0.26, x + 0.15, sea + 0.7, x + 0.3, sea + 0.26], 0xd8f4ff, 0.7 * k); }
    }
    if (o.wheel) {
      const q = o.wheel, off = powerless(w), g = this.b; K.l([q.x - 2.6, 0, q.x, q.y, q.x + 2.6, 0], 0.2, 0x3a4b7c); for (const r of [q.r, q.r - 0.45]) g.circle(q.x * S, q.y * S, r * S).stroke({ width: 0.09 * S, color: 0x8fa6da });
      for (let i = 0; i < q.n * 2; i++) { const a = p.spin + (i / q.n) * Math.PI; K.l([q.x, q.y, q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r], 0.05, 0x5a70ac); } for (let i = 0; i < 36; i++) { const a = p.spin + (i / 36) * Math.PI * 2, on = !off && (i + Math.floor(this.t * 5)) % 3; K.c(q.x + Math.cos(a) * (q.r - 0.22), q.y + Math.sin(a) * (q.r - 0.22), 0.09, on ? HUE[i % 5] : 0x33426b); if (on) K.c(q.x + Math.cos(a) * (q.r - 0.22), q.y + Math.sin(a) * (q.r - 0.22), 0.24, HUE[i % 5], 0.16); } K.c(q.x, q.y, 0.45, 0xffd34d).c(q.x, q.y, 0.25, 0x9c2c4f);
      cars(w.lv, p.spin).forEach((c, i) => { const m = (c.x0 + c.x1) / 2; K.l([c.x0 + 0.15, c.y0, m, c.y0 - 2.1, c.x1 - 0.15, c.y0], 0.05, 0x8fa6da).p([c.x0 + 0.1, c.y0 - 1.95, m, c.y0 - 2.5, c.x1 - 0.1, c.y0 - 1.95], HUE[i % 5], 0.9); M.rr(c.x0, c.y0, 2.1, 0.28, 0.1, HUE[i % 5]).r(c.x0, c.y0, 2.1, 0.06, 0xffffff, 0.7); });
    }
  }
  /** The police, when there's no road. It catches the train up, hangs over the back while they come down, then keeps pace, and goes up and over when there's a tunnel. */
  private copter(w: World, F: Draw, dt: number) {
    const p = w.lv.police, c = w.cops; this.chop = 0; if (!p || !c) return; const air = !!p.air, busy = w.guards.some((g) => g.rope), t = c.more > 0 ? c.more : c.here || !air ? 0 : c.eta, here = c.here && (air || busy), away = c.more > 9 || (!here && !(t > 0 && t <= 9)); if (busy) this.hang = 1.4; else this.hang -= dt; if (this.heli && !air && this.hang > 0) this.heli.v *= 0.98;
    if (away && this.hang <= 0 && (!this.heli || Math.abs(this.heli.x - c.ax) > 55)) { this.heli = null; return; }
    const B = w.lv.building, f = air ? heading(w.lv) : Math.sign((B.x0 + B.x1) / 2 - c.ax) || 1, fly = away && this.hang <= 0, k = t > 0 && t <= 9 ? Math.min(1, Math.max(0, (t - 0.5) / 8)) : 0, low = air && c.here && !fly && !t && overhead(w, c.ax, 1.8), X = w.place?.left ? w.hero.x + f * 60 : fly ? c.ax - f * 75 : c.ax - f * (busy || !air || t > 0 ? k * k * 60 : 3), Y = low ? B.y0 - 26 : c.ay + HOVER - (busy || t > 0 || !air ? 0 : 1.2) - k * 4 - (fly ? 5 : 0);
    const q = (this.heli ??= { x: X, y: Y, v: 0 }), e = 1 - Math.exp(-dt * 2.2), was = q.x; q.x += fly ? clamp((X - q.x) * e, -16 * dt, 16 * dt) : (X - q.x) * (t > 0 && c.more <= 0 ? 1 : e); q.y += (Y - q.y) * e; q.v += ((dt > 0 ? (q.x - was) / dt : 0) * 0.02 - q.v) * e; const x = q.x, y = q.y + Math.sin(this.t * 1.7) * 0.15, u = (v: number) => x + f * v; this.hatch = y; this.chop = Math.max(0, 1 - Math.hypot(x - w.hero.x, y - w.hero.y) / 45);
    // the light it carries, on the train
    const gx = u(1.5), gy = c.ay - 4.6 + (air ? 0 : 2.6), sw = Math.sin(this.t * 0.7) * 2.2; F.p([u(1.9), y + 0.75, gx + sw - 1.7, gy + 2, gx + sw + 1.7, gy + 2], 0xeaf4ff, 0.13).c(u(1.9), y + 0.75, 0.14, 0xffffff);
    if (busy) F.l([c.ax, y + 0.8, c.ax, c.ay - 0.2], 0.045, 0xd8c79a);
    F.p([u(-1.6), y - 0.35, u(-5.4), y - 0.75, u(-5.4), y - 0.5, u(-1.4), y + 0.35], 0x2456c8).p([u(-5.1), y - 0.7, u(-5.8), y - 1.5, u(-5.35), y - 1.5, u(-4.8), y - 0.65], 0xffd83a).e(x, y, 1.95, 0.85, 0xe9eef8).p([u(-1.8), y + 0.05, u(1.9), y + 0.05, u(1.7), y + 0.4, u(-1.5), y + 0.4], 0x2456c8).p([u(0.75), y - 0.66, u(1.5), y - 0.45, u(1.88), y - 0.02, u(0.75), y - 0.02], 0x18233f).r(Math.min(u(-0.75), u(0.5)), y - 0.55, 1.25, 0.95, busy ? 0x0b0f1f : 0x9fb4dc);
    F.r(Math.min(u(-1.5), u(1.7)), y + 1.12, 3.2, 0.08, 0x4a5c8a).l([u(-0.8), y + 0.75, u(-1), y + 1.12], 0.06, 0x4a5c8a).l([u(0.8), y + 0.75, u(1), y + 1.12], 0.06, 0x4a5c8a).r(x - 0.06, y - 1.2, 0.12, 0.45, 0x4a5c8a);
    const a = Math.abs(Math.sin(this.t * 17)) * 2.6 + 1.2; F.r(x - 3.9, y - 1.24, 7.8, 0.05, 0xc8d4ee, 0.35).r(x - a, y - 1.26, a * 2, 0.08, 0xc8d4ee, 0.8).c(u(-5.6), y - 1.05, 0.5, 0xc8d4ee, 0.3);
    const on = Math.sin(this.t * 7) > 0; F.c(u(0.2), y + 0.86, 0.1, on ? 0x3b7bff : 0x26304e).c(u(-0.2), y + 0.86, 0.1, on ? 0x4a1520 : 0xff3b4e).c(u(on ? 0.2 : -0.2), y + 0.86, 0.9, on ? 0x3b7bff : 0xff3b4e, 0.14);
  }
  private wheel(d: Draw, x: number, y: number, r: number, a: number) { d.c(x, y, r, 0x141a2c).o(x, y, r - 0.04, 0.07, 0x8fa6da); for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3; d.l([x - Math.cos(b) * r * 0.8, y - Math.sin(b) * r * 0.8, x + Math.cos(b) * r * 0.8, y + Math.sin(b) * r * 0.8], 0.045, 0x5a70ac); } }
  private engine(d: Draw, e: { x0: number; x1: number }, f: number, a: number, q: [number, number] | null, w: World, dt: number) {
    const x = f > 0 ? e.x0 : e.x1, X = (v: number) => x + f * v, h = w.hero, g = this.loco!; g.root.position.x = x * S; g.root.scale.x = f; g.live(this.t, dt, a * f, h.x > e.x0 - 0.3 && h.x < e.x1 + 0.3 && h.y < -2 && h.y > -6);
    const top = q && X(5.9) > q[0] && X(5.9) < q[1]; for (let i = 0; i < 14; i++) { const k = (this.t * 1.15 + i / 14) % 1, s = 0.2 + k * 1.15, y = -3.3 - (top ? k * 0.5 : k ** 0.7 * 2.5) + Math.sin(i * 2.4 + this.t) * 0.12; d.c(X(5.9 - k * 11), y, s, 0xaab6d6, 0.2 * (1 - k)).c(X(5.9 - k * 11) - f * s * 0.2, y - s * 0.25, s * 0.6, 0xdfe6f4, 0.2 * (1 - k)); }
  }
}
