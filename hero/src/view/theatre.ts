import { Container, Graphics, Text } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import { H, type Level, type Play, type Rect } from '../sim/level';
import { inIt, lines, onStage, SEEN, TRAP } from '../sim/show';
import type { World } from '../sim/sim';
import { drawFigure, pose, type Pose } from './figure';
import { Draw } from './furniture';
import { walkPose } from './motion';
import type { Lent } from './pairs';
import { dress, folkWear, type Mood } from './people';
import { S } from './scale';
import { piece, SETS } from './sets';
/** The play, the people in it and the people watching it. What any of it does is in the sim. */
export const STAGED = new Set(['gasp', 'shush', 'applause', 'blackout', 'lightsup', 'panicked', 'lidopen', 'lidshut', 'loosed', 'flatdown', 'lever', 'hoist', 'heckle']);
const rnd = (n: number) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5; return v - Math.floor(v); }, soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
const SKIN = [0xf0c8a6, 0xd9a07c, 0xe8b894, 0xc98f6d, 0x8a5a3c, 0x7d4e34], MOP = [0x2a1a12, 0x5a3a20, 0x8a4a22, 0xb9bcc6, 0xd9b45c, 0x14121a], GOLD = 0xd9a94a, DIM = 0x8a6a34, PLUSH = 0x9c2c3a, INK = 0x14121a;
const DRESS: Record<Play, number[]> = { panto: [0x4f8fc0, 0xc0585a, 0x5a9a6a, 0xc89a48, 0x8a62ac, 0x56a0a0], opera: [0x2c3046, 0x3a2a48, 0x2c3046, 0x6a2a44, 0x24405a, 0x7a6a4a], mystery: [0x5a6a7c, 0x7c5a4a, 0x4f6a5a, 0x6a5a7a, 0x84744e, 0x44506a], tragedy: [0x44506a, 0x5a4a5a, 0x3f5a5a, 0x6a5a44, 0x54406a, 0x384866] };
/** Who's in it, whereabouts, and which way they'd sooner be going when it goes wrong. */
interface Actor { g: Graphics; x: number; d: number; id: number; scared: number }
interface Seat { x: number; y: number; f: number; row: number; k: number; /** The door he'd use, and where the floor changes on the way. */ out: number; up: [number, number, number] | null }
interface Petal { x: number; y: number; vx: number; vy: number; r: number; c: number; on: boolean; t: number; floor: number }

const curtain = (d: Draw, x0: number, x1: number, y0: number, y1: number, c = 0x8a2434) => { d.r(x0, y0, x1 - x0, y1 - y0, c); for (let x = x0 + 0.1; x < x1; x += 0.34) d.r(x, y0, 0.1, y1 - y0, 0x000008, 0.2).r(x + 0.15, y0, 0.05, y1 - y0, 0xffffff, 0.07); d.r(x0, y1 - 0.24, x1 - x0, 0.1, GOLD); for (let x = x0 + 0.05; x < x1 - 0.02; x += 0.11) d.r(x, y1 - 0.13, 0.05, 0.13, DIM); };

export class Playhouse {
  /** Painted once: the set, the seats and the boxes. */ readonly set = new Container();
  /** Actors, the band and everybody who paid. */ readonly crowd = new Container(); private cast: Actor[] = []; private seated = new Graphics(); private band = new Graphics(); private live = new Graphics();
  /** Ropes, scenery and trapdoors. */ readonly rig = new Graphics(); /** Light, over everything. */ readonly beams = new Graphics(); /** What's thrown, and what's on its way down. */ readonly fore = new Graphics();
  private seats: Seat[] = []; private roses: Petal[] = []; private jolt = 0; private hop = 0; private lid: number[] = []; private lidV: number[] = []; private sway: number[] = []; private thud: number[] = []; private pull = 0; private said = new Map<string, number>(); private clock = 0; private tabs = 0;
  /** Somebody in the audience, or on the stage, says something. */ say: ((slot: number, x: number, y: number, text: string) => void) | null = null;
  constructor(private lv: Level) {
    this.beams.blendMode = 'add'; const q = lv.show; if (!q) return; const flat = new Graphics(), back = new Graphics(), edge = new Graphics(), a = q.stage; edge.rect(a.x0 * S, a.y0 * S, (a.x1 - a.x0) * S, (a.y1 - a.y0) * S).fill(0xffffff); this.set.addChild(edge, flat, back); flat.mask = edge; this.crowd.addChild(this.live, this.band); SETS[q.play](new Draw(flat), a.x0, a.x1, a.y1, this.high());
    this.paint(new Draw(back)); this.billing(); const L = q.stage.x1 - q.stage.x0, who = { panto: 2, opera: 2, mystery: 3, tragedy: 2 }[q.play]; for (let i = 0; i < who; i++) { const g = new Graphics(), at = who === 3 ? [0.16, 0.42, 0.84][i] : [0.24, 0.76][i]; g.scale.set(0.88); this.cast.push({ g, x: q.stage.x0 + L * at, d: at < 0.5 ? 1 : -1, id: i, scared: 0 }); this.crowd.addChild(g); } this.crowd.addChild(this.seated);
    for (const s of q.seats) {
      const step = lv.stairs.find((o) => !o.ladder && Math.abs(o.y0 - s.y) < 0.1 && Math.abs(o.y0 - o.y1) < 1.6 && (s.f > 0 ? Math.max(o.x0, o.x1) < s.x0 + 0.6 : Math.min(o.x0, o.x1) > s.x1 - 0.6)), rows = s.y > 0.5 || s.y - q.stage.y0 > 6 ? 3 : 2, house = q.house.find((r) => s.x0 > r.x0 - 1 && s.x1 < r.x1 + 1);
      for (let row = rows - 1; row >= 0; row--) for (let x = s.x0 + 0.3 + (row % 2) * 0.36, i = 0; x < s.x1 - 0.1; x += 0.72, i++) { const k = Math.floor(rnd(x * 3 + row * 17 + s.y) * 1e4); if (row === 0 && k % 11 === 0) continue; this.seats.push({ x, y: s.y, f: s.f, row, k, out: s.f > 0 ? (house?.x0 ?? s.x0) - 0.2 : (house?.x1 ?? s.x1) + 0.2, up: step ? [step.x0, step.x1, step.y1] : null }); }
    }
  }
  /** How much of the stage the audience can see. */ private high() { const q = this.lv.show!; return Math.min(SEEN, q.flies.length ? q.stage.y1 - q.flies[0].y - 0.12 : SEEN); }
  private turn = 0;
  reset() { this.turn = 0; this.roses = []; this.jolt = this.hop = this.tabs = this.pull = 0; this.said.clear(); this.lid = []; this.lidV = []; this.sway = []; this.thud = []; for (const a of this.cast) a.scared = 0; }

  // ---------------------------------------------------------------- painted once
  /** What's on, over the door. */
  private billing() {
    const lv = this.lv, d = new Graphics(), D = new Draw(d), flip = lv.show!.lip.length === 1 && lv.show!.lip[0].f > 0, x = flip ? lv.building.x1 : lv.building.x0, out = flip ? 1 : -1, roof = lv.solids.find((o) => o.k === 'slab' && (flip ? Math.abs(o.x0 - x) < 0.4 && o.x1 < x + 3 : Math.abs(o.x1 - x) < 0.4 && o.x0 > x - 3) && o.y0 < -2); const t = new Text({ text: lv.show!.title.toUpperCase(), style: { fontFamily: 'Anton', fontSize: 26, fill: 0x1a1626, align: 'center', wordWrap: true, wordWrapWidth: 150, letterSpacing: 1 }, resolution: 2 }); t.anchor.set(0.5);
    if (roof) { const w = roof.x1 - roof.x0 - 0.45, h = 0.86, a = roof.x0 + (flip ? 0.4 : 0.05), y = roof.y0; D.r(a - 0.05, y - h - 0.05, w + 0.1, h + 0.05, 0x8a2434).r(a, y - h, w, h - 0.04, 0xf6ecd2); for (let u = a + 0.1; u < a + w; u += 0.2) D.c(u, y - h - 0.05, 0.045, 0xffe9a8); t.scale.set(Math.min((w - 0.2) * S / t.width, (h - 0.16) * S / t.height, 0.9)); t.position.set((a + w / 2) * S, (y - h / 2 - 0.02) * S); }
    else { const m = x + out * 1.5; D.p([m - 0.42, 0, m - 0.34, -1.15, m + 0.34, -1.15, m + 0.42, 0], 0x5a3626).r(m - 0.32, -1.08, 0.64, 0.86, 0x1f2430).r(m - 0.2, -1.0, 0.4, 0.05, 0xe9c476); t.style.fill = 0xf6ecd2; t.scale.set(Math.min((0.58 * S) / t.width, (0.6 * S) / t.height, 0.6)); t.position.set(m * S, -0.58 * S); }
    this.set.addChild(d, t);
  }
  private paint(d: Draw) {
    const q = this.lv.show!, s = q.stage, h = this.high(), top = s.y1 - h;
    d.r(s.x0, s.y0, s.x1 - s.x0, top - s.y0, 0x11121f, 0.72); for (let y = top - 1.5; y > s.y0 + 0.8; y -= 1.7) { d.l([s.x0 + 0.2, y, s.x1 - 0.2, y], 0.05, 0x3f4664); for (let x = s.x0 + 0.8; x < s.x1 - 0.4; x += 1.5) d.r(x - 0.09, y, 0.18, 0.13, 0x2a2f46).p([x - 0.1, y + 0.13, x + 0.1, y + 0.13, x + 0.14, y + 0.4, x - 0.14, y + 0.4], 0x333a56).r(x - 0.14, y + 0.38, 0.28, 0.04, 0xffe0a0, 0.6); }
    for (let x = s.x0; x < s.x1 - 0.05; x += 0.62) { const w = Math.min(0.62, s.x1 - x); d.e(x + w / 2, top + 0.12, w / 2, 0.3, 0x7a2030).e(x + w / 2, top + 0.1, w / 2 - 0.05, 0.25, 0x8f2a3a); } d.r(s.x0, top - 0.3, s.x1 - s.x0, 0.42, 0x8f2a3a).r(s.x0, top - 0.34, s.x1 - s.x0, 0.07, GOLD); if (q.lip.length === 1) { const f = q.lip[0].f, x = f < 0 ? s.x1 - 0.42 : s.x0; d.r(x, top - 0.2, 0.42, h + 0.2, 0x1a1826); for (const u of [0.05, 0.17, 0.29]) d.r(x + u, top - 0.2, 0.05, h + 0.2, 0x2a2738); }
    for (const r of q.house) this.hall(d, r); if (q.pit) { const p = q.pit; d.r(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0, 0x2c2433); for (let x = p.x0 + 0.1; x < p.x1; x += 0.36) d.r(x, p.y0 + 0.3, 0.05, p.y1 - p.y0 - 0.3, 0x40354a); }
  }
  /** Where the audience is: gilt if it's a proper one, brick and black cloth if it isn't. */
  private hall(d: Draw, r: Rect) {
    const q = this.lv.show!, W = r.x1 - r.x0, tall = r.y1 - r.y0 > 8, gilt = tall && q.lip.length === 1, lip = q.lip.find((o) => Math.abs(o.x - (o.f < 0 ? r.x1 : r.x0)) < 0.5), side = lip && lip.f > 0 ? 1 : -1, edge = side < 0 ? r.x1 : r.x0;
    if (gilt) {
      d.r(r.x0, r.y0, W, 0.5, 0x5f1a28).r(r.x0, r.y0 + 0.5, W, 0.08, GOLD); for (let x = r.x0 + 0.4; x < r.x1 - 0.2; x += 0.8) d.c(x, r.y0 + 0.27, 0.13, DIM).c(x, r.y0 + 0.27, 0.07, 0x5f1a28);
      for (const [k, y] of [-0.35, -H - 0.3].entries()) for (let i = 0; i < 2; i++) { const x = edge + side * (1.45 + i * 2.3); if (x < r.x0 + 1 || x > r.x1 - 1 || y - 2.1 < r.y0) continue; d.rr(x - 0.92, y - 2.1, 1.84, 2.1, 0.5, DIM).rr(x - 0.82, y - 2.0, 1.64, 2.0, 0.44, 0x2a1020); for (const m of [-1, 1]) d.p([x + m * 0.82, y - 1.95, x + m * 0.2, y - 1.95, x + m * 0.42, y - 1.2, x + m * 0.66, y - 0.5, x + m * 0.82, y - 0.5], 0x8a2434); for (let n = 0; n < 2; n++) this.head(d, x - 0.26 + n * 0.5, y - 0.92, side < 0 ? 1 : -1, Math.floor(rnd(k * 9 + i * 31 + n * 7) * 999), 0.95, 0.75); d.p([x - 1.02, y - 0.62, x + 1.02, y - 0.62, x + 0.86, y + 0.1, x - 0.86, y + 0.1], 0x9a7a4a).r(x - 1.06, y - 0.7, 2.12, 0.12, GOLD).p([x - 0.86, y + 0.1, x + 0.86, y + 0.1, x + 0.3, y + 0.4, x - 0.3, y + 0.4], DIM); for (let n = -2; n <= 2; n++) d.c(x + n * 0.36, y - 0.26, 0.09, 0xc9a050); }
      const w = edge + side * 0.16; d.r(w - 0.16, r.y0, 0.32, r.y1 - r.y0, 0xa8843c).r(w - 0.05, r.y0, 0.05, r.y1 - r.y0, 0xd9b45c); for (let y = r.y0 + 0.8; y < r.y1; y += 1.15) d.c(w, y, 0.13, 0xd9b45c).c(w, y, 0.06, 0x7a5a24);
    } else { for (let y = r.y0 + 0.3, k = 0; y < r.y1 - 0.2; y += 0.34, k++) for (let x = r.x0 + (k % 2) * 0.4 + 0.1; x < r.x1 - 0.6; x += 0.8) if (rnd(x * 7 + y * 3) > 0.62) d.rr(x, y, 0.68, 0.24, 0.03, 0xffffff, 0.045); const y = r.y0 + 1; d.l([r.x0 + 0.2, y, r.x1 - 0.2, y], 0.06, 0x4a4058).l([r.x0 + 0.2, y + 0.34, r.x1 - 0.2, y + 0.34], 0.04, 0x4a4058); for (let x = r.x0 + 0.5; x < r.x1 - 0.4; x += 0.7) d.l([x, y, x + 0.35, y + 0.34, x + 0.7, y], 0.025, 0x4a4058); for (let x = r.x0 + 1.3; x < r.x1 - 0.8; x += 2.1) d.r(x - 0.11, y + 0.36, 0.22, 0.12, 0x23202e).p([x - 0.11, y + 0.48, x + 0.11, y + 0.48, x - side * 0.3 + 0.13, y + 0.78, x - side * 0.3 - 0.13, y + 0.72], 0x2c2838); }
    for (const o of q.seats) if (o.x0 > r.x0 - 1 && o.x1 < r.x1 + 1) {
      const up = o.y < r.y1 - 1; if (up) { const x = o.f > 0 ? o.x1 + 0.5 : o.x0 - 0.5; d.r(Math.min(x, x - o.f * (o.x1 - o.x0 + 1.7)), o.y + 0.02, o.x1 - o.x0 + 1.7, 0.02, GOLD, 0.01); }
      const rows = o.y > 0.5 || o.y - q.stage.y0 > 6 ? 3 : 2; for (let row = rows - 1; row >= 0; row--) for (let x = o.x0 + 0.3 + (row % 2) * 0.36; x < o.x1 - 0.1; x += 0.72) this.chair(d, x, o.y - row * 0.46, o.f, row);
    }
  }
  private chair(d: Draw, x: number, y: number, f: number, row: number) {
    const c = [PLUSH, 0x74202e, 0x561a28][row], e = [0x6f1c2a, 0x511624, 0x3c121e][row]; if (row) { d.rr(x - f * 0.3 - 0.13, y - 1.02, 0.26, 0.62, 0.1, c).r(x - 0.5, y - 0.46, 0.72, 0.48, e); return; }
    d.r(x - 0.05, y - 0.4, 0.1, 0.4, INK).p([x - f * 0.2, y - 0.4, x - f * 0.3, y - 1.04, x - f * 0.42, y - 1.04, x - f * 0.32, y - 0.36], c).c(x - f * 0.36, y - 1.04, 0.062, c).rr(Math.min(x - f * 0.26, x + f * 0.2), y - 0.5, 0.46, 0.14, 0.05, c).l([x - f * 0.28, y - 0.66, x + f * 0.1, y - 0.66], 0.05, INK);
  }

  // ---------------------------------------------------------------- the audience
  /** Anybody's head, with the light from the stage on his face. */
  private head(d: Draw, x: number, y: number, f: number, k: number, z: number, lit: number) {
    const skin = SKIN[k % 6], mop = MOP[(k >> 3) % 6], cut = (k >> 5) % 6, play = this.lv.show!.play, r = 0.125 * z, ink = 1 - lit; d.c(x, y, r, skin);
    if (cut === 0) d.p([x - f * r * 1.05, y + r * 0.4, x - f * r * 1.1, y - r * 0.4, x - f * r * 0.5, y - r * 1.05, x + f * r * 0.5, y - r * 1.05, x + f * r * 0.85, y - r * 0.5, x + f * r * 0.1, y - r * 0.35, x - f * r * 0.3, y + r * 0.5], mop); else if (cut === 1) d.c(x - f * r * 0.3, y - r * 0.4, r * 0.98, mop).c(x - f * r * 1.05, y - r * 0.75, r * 0.5, mop); else if (cut === 2) d.p([x - f * r * 1.3, y + r * 1.3, x - f * r * 1.35, y - r * 0.4, x - f * r * 0.5, y - r * 1.2, x + f * r * 0.5, y - r * 1.15, x + f * r * 0.9, y - r * 0.5, x + f * r * 0.1, y - r * 0.3, x - f * r * 0.1, y + r * 1.1], mop); else if (cut === 3) d.p([x - f * r * 1.05, y + r * 0.5, x - f * r * 1.1, y - r * 0.2, x - f * r * 0.6, y - r * 0.1, x - f * r * 0.5, y + r * 0.5], mop); else if (cut === 4) { d.p([x - f * r * 1.05, y + r * 0.3, x - f * r * 1.1, y - r * 0.5, x + f * r * 0.8, y - r * 0.5, x - f * r * 0.3, y + r * 0.4], mop); if (play === 'panto') d.p([x - r * 0.9, y - r * 0.7, x + r * 0.9, y - r * 0.7, x, y - r * 2.9], [0xffc93a, 0xe5506a, 0x4fb4d8][k % 3]); else d.r(x - r * 1.05, y - r * 0.75, r * 2.1, r * 0.35, mop).r(x - r * 0.75, y - r * 1.5, r * 1.5, r * 0.8, mop); } else d.c(x - f * r * 0.15, y - r * 0.35, r * 1.08, mop).p([x + f * r * 0.3, y - r * 0.4, x + f * r * 1.1, y - r * 0.3, x + f * r * 0.8, y + r * 0.9, x + f * r * 0.1, y + r * 0.9], skin);
    if (k % 5 === 0) d.o(x + f * r * 0.6, y - r * 0.05, r * 0.32, 0.012, INK); if (ink > 0.02) d.c(x, y, r * 1.28, 0x120a1c, ink); d.p([x + f * r * 0.72, y - r * 0.68, x + f * r * 1.02, y, x + f * r * 0.72, y + r * 0.7, x + f * r * 0.55, y + r * 0.4, x + f * r * 0.7, y, x + f * r * 0.55, y - r * 0.5], 0xffe9c4, 0.55 * lit);
  }
  private sitting(d: Draw, w: World, t: number, near: (x: number, y: number, m: number) => boolean) {
    const s = w.show!, play = this.lv.show!.play, clap = s.clap > 0 && s.on, gasp = clamp(this.jolt, 0, 1), black = s.black > 0;
    for (const q of this.seats) {
      if (!near(q.x, q.y - 1, 1.5)) { if (s.on) continue; } const y0 = q.y - q.row * 0.46, a = rnd(q.k), b = rnd(q.k + 5), f = q.f, c = DRESS[play][q.k % 6], lit = (black ? 0.3 : [0.92, 0.66, 0.44][q.row]), small = play === 'panto' && q.k % 3 === 0 ? 0.82 : 1, shade = (n: number) => { const m = lit * 0.85; return (Math.round(((n >> 16) & 255) * m) << 16) | (Math.round(((n >> 8) & 255) * m) << 8) | Math.round((n & 255) * Math.min(1, m + 0.12)); };
      if (!s.on && s.t > 0.25 + a * 0.9 + q.row * 0.35) { this.legging(d, q, s.t - 0.25 - a * 0.9 - q.row * 0.35, shade(c), a, near); continue; }
      const beat = clap ? Math.abs(Math.sin(t * (11 + a * 5) + b * 6)) : 0, up = clap ? beat * 0.02 : 0, on = Math.sin(t * 0.7 + a * 9) * 0.012, lean = gasp * -0.09 + (clap ? 0.05 : 0) + (this.hop > 0 && a > 0.4 ? 0.09 : 0) + on, hx = q.x - f * (0.1 - lean), hy = y0 - 1.2 * (small < 1 ? 0.9 : 1) - up + gasp * 0.01, sx = q.x - f * (0.13 - lean * 0.8), sy = y0 - (small < 1 ? 0.9 : 1.02) - up;
      const col = shade(c); if (q.row) { d.p([sx - 0.17 * small, y0 - 0.4, sx - 0.15 * small, sy + 0.02, sx - 0.05, sy - 0.07, sx + 0.05, sy - 0.07, sx + 0.15 * small, sy + 0.02, sx + 0.17 * small, y0 - 0.4], col); this.head(d, hx, hy, f, q.k, small, lit); if (clap && beat > 0.4) d.c(q.x + f * 0.19, y0 - 0.92, 0.045, SKIN[q.k % 6], lit); if (gasp > 0.3 && b > 0.5) d.c(hx + f * 0.09, hy + 0.05, 0.03, INK, gasp); continue; }
      const legs = shade(q.k % 2 ? 0x3a4056 : 0x4a3a3a), hip = [q.x - f * 0.1, y0 - 0.52], knee = [q.x + f * 0.3 * small, y0 - 0.54], arm = shade((c & 0xfefefe) >> 1 | 0x1c1c28), hand = SKIN[q.k % 6];
      d.l([...hip, ...knee, q.x + f * 0.3 * small, y0 - (small < 1 ? 0.2 : 0.05), q.x + f * 0.42 * small, y0 - (small < 1 ? 0.2 : 0.05)], 0.12, legs).p([hip[0] - f * 0.1, hip[1] + 0.06, sx - f * 0.13, sy + 0.05, sx - f * 0.04, sy - 0.06, sx + f * 0.1, sy, hip[0] + f * 0.14, hip[1] + 0.06], col); if (play === 'opera' && q.k % 2) d.p([sx + f * 0.02, sy - 0.02, sx + f * 0.1, sy, hip[0] + f * 0.12, hip[1] - 0.12], shade(0xffffff));
      const hands = clap ? [q.x + f * 0.24, y0 - 0.94 - beat * 0.02, 0.055 * (1 - beat) + 0.005] : gasp > 0.25 && a > 0.35 ? [hx + f * 0.12, hy + 0.09, 0.02] : [q.x + f * 0.14, y0 - 0.63, 0.03]; for (const m of [-1, 1]) d.l([sx, sy + 0.06, (sx + hands[0]) / 2 - f * 0.02, Math.max(sy, hands[1]) + 0.14, hands[0] + m * hands[2] * 0.6, hands[1] + m * hands[2]], 0.07, m < 0 ? arm : col).c(hands[0] + m * hands[2] * 0.6, hands[1] + m * hands[2], 0.042, hand, lit);
      this.head(d, hx, hy, f, q.k, small, lit); if (gasp > 0.25) d.c(hx + f * 0.085, hy + 0.055, 0.028, INK, gasp); else if (clap || this.hop > 0) d.l([hx + f * 0.06, hy + 0.045, hx + f * 0.1, hy + 0.045], 0.028, INK, 0.8);
    }
  }
  /** Out, and quickly. */
  private legging(d: Draw, q: Seat, t: number, c: number, a: number, near: (x: number, y: number, m: number) => boolean) {
    const dir = Math.sign(q.out - q.x) || -1, v = 3.4 + a * 1.9, x = q.x + dir * v * Math.max(0, t - 0.25), left = (q.out - x) * dir; if (left < 0) return; let y = q.y - q.row * 0.46 * clamp(1 - t * 0.8, 0, 1); if (q.up) { const [x0, x1, top] = q.up, k = clamp((x - x0) / (x1 - x0), 0, 1); y = lerp(y, top, k); }
    if (!near(x, y - 1, 1.2)) return; const up = clamp(t / 0.25, 0, 1), p = up < 1 ? pose({ hip: [-0.05, lerp(0.5, 0.92, up)], neck: [0.04, lerp(1.0, 1.45, up)], head: [0.08, lerp(1.18, 1.65, up)] }) : walkPose((x * dir * 2.6 + a * 6) % (Math.PI * 2) + Math.PI * 2, 1); if (up >= 1 && a > 0.5) { p.hl = [-0.1, 1.9]; p.hr = [0.3, 1.86]; }
    const n = drawFigure(d.g, x, y, dir, p, { near: c, far: (c >> 1) & 0x7f7f7f, body: c, head: SKIN[q.k % 6], hero: false, bulk: 1, leg: 0x3a4056 }, S); this.head(d, n.head[0] / S, n.head[1] / S, dir, q.k, 1, 1); d.c(n.head[0] / S + dir * 0.08, n.head[1] / S + 0.055, 0.03, INK);
  }

  // ---------------------------------------------------------------- the ones being paid
  private playing(w: World, t: number, dt: number) {
    const q = this.lv.show!, s = w.show!, L = q.stage.x1 - q.stage.x0; for (const a of this.cast) {
      const g = a.g.clear(), K = folkWear(q.play, a.id), mad = w.guards.find((e) => Math.abs(e.y - q.stage.y1) < 1.2 && Math.abs(e.x - a.x) < 2.2 && (e.st === 'fight' || e.st === 'lift' || e.st === 'held')); a.scared = clamp(a.scared + (mad || this.jolt > 0.4 ? dt * 5 : -dt * 0.8), 0, 1); const gone = s.on ? 0 : Math.max(0, s.t - 0.35 - a.id * 0.2), way = q.lip.length > 1 ? Math.sign(a.x - (q.stage.x0 + L / 2)) || 1 : 1, x = a.x + way * gone * 4.6; g.visible = x < q.stage.x1 + 0.2 && x > q.stage.x0 - 0.2; if (!g.visible) continue;
      g.position.set(x * S, (q.stage.y1 - 0.05) * S); g.tint = s.on ? 0x9aa0be : 0xd8d8e6; let f = a.d, p: Pose, mood: Mood = 'calm', say = 0;
      if (gone > 0) { p = walkPose((x * way * 2.6) % (Math.PI * 2) + Math.PI * 2, 1); p.hl = [-0.2, 1.86]; p.hr = [0.36, 1.84]; f = way; mood = 'shock'; } else { [p, f, mood, say] = this.act(q.play, a, t, w); const k = soft(a.scared); if (k > 0.02) { for (const n of ['hl', 'hr'] as const) { p[n][0] = lerp(p[n][0], n === 'hl' ? 0.3 : 0.36, k); p[n][1] = lerp(p[n][1], n === 'hl' ? 1.5 : 1.36, k); } p.neck[0] -= 0.1 * k; p.head[0] -= 0.13 * k; if (k > 0.5) { mood = 'shock'; say = 0; if (mad) f = Math.sign(mad.x - a.x) || f; } } }
      drawFigure(g, 0, 0, f, p, K.skin, S, (d2) => { dress(g, d2, p, K, { id: a.id, t, f, vx: 0, floor: 0, far: false, mood, say }); if (q.play === 'tragedy' && a.id === 0 && !gone) { const [X, Y] = d2.hand, D = new Draw(g), u = X / S, v = Y / S - 0.12; D.c(u, v, 0.1, 0xe9e4d2).rr(u - 0.05, v + 0.06, 0.1, 0.09, 0.02, 0xd9d2ba).c(u - 0.035, v, 0.026, INK).c(u + 0.035, v, 0.026, INK).r(u - 0.035, v + 0.1, 0.07, 0.012, INK); } if (q.play === 'mystery' && a.id === 0) { const [X, Y] = d2.hand, D = new Draw(g); D.o(X / S + 0.07 * f, Y / S - 0.1, 0.085, 0.022, GOLD).c(X / S + 0.07 * f, Y / S - 0.1, 0.075, 0xcfe6f4, 0.45); } if (q.play === 'tragedy' && a.id === 1) { const [X, Y] = d2.hand, D = new Draw(g); D.l([X / S, Y / S + 0.55, X / S, Y / S - 0.75], 0.04, GOLD).c(X / S, Y / S - 0.8, 0.07, 0xd9a94a); } });
    }
  }
  /** What they do all night. */
  private act(play: Play, a: Actor, t: number, w: World): [Pose, number, Mood, number] {
    const s = w.show!, c = Math.sin(t * 1.3 + a.id * 2), talk = Math.max(0, Math.sin(t * 9 + a.id * 3)) * +(Math.floor(t / 2.6 + a.id) % 2 === 0), other = this.cast[(a.id + 1) % this.cast.length], f = Math.sign(other.x - a.x) || 1, breath = Math.sin(t * 2.2 + a.id) * 0.008; if (s.black > 0) return [pose(), a.d, 'shock', 0];
    if (play === 'opera') { const big = Math.sin(t * 0.8 + a.id * 3.14) > -0.2, v = Math.sin(t * 24) * 0.01; return [big ? pose({ neck: [-0.02, 1.47 + breath], head: [0.0, 1.69 + v], hr: [0.46, 1.35 + c * 0.16], hl: [-0.42, 1.3 - c * 0.12], fl: [-0.18, 0], fr: [0.18, 0] }) : pose({ hr: [0.12, 1.2], hl: [0.05, 1.12] }), a.d, big ? 'glad' : 'calm', big ? 0.9 + Math.sin(t * 24) * 0.1 : 0]; }
    if (play === 'panto') { if (a.id === 0) { const k = Math.sin(t * 5.2), b = Math.abs(k) * 0.05; return [pose({ hip: [k * 0.07, 0.9 + b], neck: [-k * 0.05, 1.42 + b], head: [-k * 0.04, 1.62 + b], hr: [0.28 + k * 0.1, 0.98], hl: [-0.28 + k * 0.1, 0.98], fl: [-0.16, 0], fr: [0.17, 0] }), a.d, 'glad', talk]; } const up = this.hop > 0 ? 1 : 0; return [pose({ hip: [0, 0.93 + breath], hr: up ? [0.3, 1.9] : [0.13, 0.96], hl: [-0.24, 0.98], fl: [-0.22, 0], fr: [0.24, 0] }), f, 'glad', talk]; }
    if (play === 'mystery') { if (a.id === 0) { const point = Math.floor(t / 3) % 2 === 0; return [pose({ neck: [0.05, 1.43], head: [0.1, 1.63], hr: point ? [0.62, 1.42 + c * 0.03] : [0.34, 1.5], hl: [-0.16, 0.92], fl: [-0.16, 0], fr: [0.2, 0] }), f, 'wary', talk]; } if (a.id === 1) return [pose({ hr: [0.22, 1.12], hl: [0.16, 1.1], neck: [0.02, 1.44 + breath] }), -1, 'worry', talk * 0.6]; return [pose({ neck: [-0.02, 1.47], head: [0, 1.67], hl: [-0.2, 0.96], hr: [0.08, 1.26], fl: [-0.12, 0], fr: [0.14, 0] }), -1, 'cross', talk]; }
    if (a.id === 0) { const kneel = Math.floor(t / 9) % 3 === 2; return kneel ? [pose({ hip: [-0.06, 0.5], neck: [0.05, 1.02], head: [0.1, 1.21], hr: [0.44, 1.22 + c * 0.04], hl: [-0.2, 0.62], fl: [-0.36, 0.02], fr: [0.26, 0] }), a.d, 'worry', talk] : [pose({ neck: [0.03, 1.45 + breath], head: [0.08, 1.65], hr: [0.48, 1.34 + c * 0.05], hl: [-0.26, 1.02 - c * 0.1], fl: [-0.18, 0], fr: [0.2, 0] }), a.d, 'worry', talk]; } return [pose({ hr: [0.34, 1.2], hl: [-0.14, 0.95], neck: [0, 1.46 + breath] }), a.d, 'cross', talk];
  }
  /** Down in the pit, getting through it. */
  private fiddling(w: World, t: number) {
    const p = this.lv.show!.pit, g = this.band.clear(); if (!p) return; const s = w.show!, n = Math.max(2, Math.floor((p.x1 - p.x0 - 0.3) / 0.95)), d = new Draw(g), K = folkWear('fiddle', 0), y = p.y1; if (!s.on && s.t > 0.8) { for (let i = 0; i < n; i++) d.r(p.x0 + 0.55 + i * 0.95 - 0.2, y - 0.46, 0.4, 0.06, INK).r(p.x0 + 0.55 + i * 0.95 - 0.17, y - 0.42, 0.04, 0.42, INK).r(p.x0 + 0.55 + i * 0.95 + 0.13, y - 0.42, 0.04, 0.42, INK); return; }
    for (let i = 0; i < n; i++) { const x = p.x0 + 0.55 + i * 0.95, b = Math.sin(t * (6 + i) + i * 2) * (s.black > 0 ? 0 : 0.13), z = pose({ hip: [-0.05, 0.5], neck: [0, 1.02], head: [0.05, 1.21], hl: i % 2 ? [0.26, 0.95] : [0.3, 1.1], hr: i % 2 ? [0.26 + b, 0.72] : [0.3 + b, 1.02 - b * 0.4], fl: [0.24, 0], fr: [0.36, 0] }); d.r(x - 0.22, y - 0.47, 0.42, 0.06, INK).r(x - 0.2, y - 0.42, 0.04, 0.42, INK); if (i % 2) d.e(x + 0.3, y - 0.42, 0.19, 0.24, 0x9a5a2a).e(x + 0.3, y - 0.72, 0.15, 0.17, 0x9a5a2a).l([x + 0.3, y - 0.8, x + 0.22, y - 1.35], 0.05, 0x4a2a18); drawFigure(g, x, y, 1, z, K.skin, S, (d2) => dress(g, d2, z, K, { id: i, t, f: 1, vx: 0, floor: y, far: false, mood: 'calm' })); if (i % 2) d.l([x + 0.04 + b, y - 0.62, x + 0.56 + b, y - 0.6], 0.02, 0xe9dcc0); else d.e(x + 0.2, y - 1.12, 0.14, 0.055, 0xb0683a).l([x + 0.3, y - 1.12, x + 0.46, y - 1.16], 0.03, 0x4a2a18).l([x + 0.22 + b, y - 1.3 + b, x + 0.3 + b, y - 0.92 - b], 0.018, 0xe9dcc0); d.l([x + 0.62, y, x + 0.62, y - 0.9], 0.025, INK).p([x + 0.52, y - 0.86, x + 0.74, y - 0.96, x + 0.76, y - 1.2, x + 0.54, y - 1.1], 0xf4ecd8).c(x + 0.64, y - 1.26, 0.07, 0xffe2a0, 0.55); }
  }

  // ---------------------------------------------------------------- every frame
  draw(w: World, dt: number, t: number, near: (x: number, y: number, m: number) => boolean) {
    const q = this.lv.show, s = w.show; if (!q || !s) return; this.clock = t; this.jolt = Math.max(0, this.jolt - dt * 0.9); this.hop = Math.max(0, this.hop - dt); this.pull = Math.max(0, this.pull - dt); const st = q.stage; /* people sitting still don't need drawing sixty times a second: not all at once, either */ const n = this.turn++, busy = s.clap > 0 || this.jolt > 0 || this.hop > 0;
    if (n % 2 === 0 || !s.on) { if (near((st.x0 + st.x1) / 2, st.y1 - 2, (st.x1 - st.x0) / 2 + 3)) this.playing(w, t, n && s.on ? dt * 2 : dt); }
    if (!s.on || n < 1 || n % (busy ? 2 : 4) === 1) this.sitting(new Draw(this.seated.clear()), w, t, near); if (!s.on || n < 1 || n % 4 === 3) { if (q.pit && near(q.pit.x0, q.pit.y1, 4)) this.fiddling(w, t); else this.band.clear(); }
    const L = new Draw(this.live.clear()); this.moving(L, w, t); this.tabs = s.on ? 0 : clamp((s.t - 1.1) / 1.0, 0, 1); if (this.tabs > 0) { const h = this.high(), top = st.y1 - h, k = this.tabs < 0.75 ? (this.tabs / 0.75) ** 2 : 1 - Math.sin(((this.tabs - 0.75) / 0.25) * Math.PI) * 0.035; curtain(L, st.x0, st.x1, top, top + h * k); }
    if (!s.on) for (const o of this.seats) if (o.row === 0 && o.k % 3 === 0 && s.t > 0.8 + rnd(o.k) && near(o.x, o.y, 1)) L.p([o.x + 0.2, o.y - 0.02, o.x + 0.38, o.y - 0.03, o.x + 0.42, o.y - 0.09, o.x + 0.24, o.y - 0.08], 0xe9dcc0, 0.8);
    this.rigging(w, dt, t); this.light(w, t); this.throwing(dt);
  }
  /** The bits of the set that move. */
  private moving(d: Draw, w: World, t: number) {
    const q = this.lv.show!, s = q.stage, L = s.x1 - s.x0, m = s.x0 + L * 0.5, y = s.y1, dark = !!w.show!.black;
    if (q.play === 'mystery') { for (let i = 0; i < 5; i++) { const h = 0.34 + Math.sin(t * (7 + i) + i * 2) * 0.1 + Math.sin(t * 13 + i) * 0.05, x = m - 0.36 + i * 0.18; d.p([x - 0.12, y - 0.12, x + 0.12, y - 0.12, x + Math.sin(t * 9 + i) * 0.04, y - 0.12 - h], i % 2 ? 0xffb43a : 0xff7a2a, 0.95); } d.r(m - 0.46, y - 0.16, 0.92, 0.1, 0x3a2016); const a = Math.atan2(w.hero.y - 1 - (y - 2.52), w.hero.x - m); for (const u of [-0.065, 0.065]) d.e(m + u, y - 2.54, 0.036, 0.026, 0xffffff).c(m + u + Math.cos(a) * 0.016, y - 2.54 + Math.sin(a) * 0.01, 0.015, INK); if (Math.floor(t / 0.13) % 47 === 0) d.r(s.x0 + L * 0.19 - 0.68, y - 2.65, 1.36, 2.6, 0xcfe2ff, 0.5); }
    if (q.play === 'tragedy' && !dark) for (let i = 0; i < 5; i++) { const x = s.x0 + ((i * 0.23 + t * 0.012 * (1 + (i % 2))) % 1) * L; d.e(clamp(x, s.x0 + 1, s.x1 - 1), y - 0.12 - (i % 3) * 0.12, 1, 0.13, 0xb9c4e0, 0.16); }
    if (q.play === 'panto') for (let i = 0; i < 8; i++) { const k = Math.max(0, Math.sin(t * 2 + i * 1.9)); if (k > 0.4) { const x = s.x0 + rnd(i + 3) * L, v = y - 1.8 - rnd(i + 8) * 2; d.p([x, v - 0.09 * k, x + 0.02, v - 0.02, x + 0.09 * k, v, x + 0.02, v + 0.02, x, v + 0.09 * k, x - 0.02, v + 0.02, x - 0.09 * k, v, x - 0.02, v - 0.02], 0xfff3b0, k * 0.8); } }
    const lv = this.lv, B = lv.building, sign = lv.solids.find((o) => o.k === 'slab' && o.y0 < -2 && ((Math.abs(o.x1 - B.x0) < 0.4 && o.x0 > B.x0 - 3) || (Math.abs(o.x0 - B.x1) < 0.4 && o.x1 < B.x1 + 3))); if (sign) for (let x = sign.x0 + 0.12, i = 0; x < sign.x1 - 0.05; x += 0.2, i++) d.c(x, sign.y1 + 0.03, 0.05, (i + Math.floor(t * 5)) % 3 ? 0xa87a34 : 0xfff0b8);
  }
  /** Boards, ropes, and what's on the end of them. */
  private rigging(w: World, dt: number, t: number) {
    const q = this.lv.show!, s = w.show!, st = q.stage, d = new Draw(this.rig.clear()), f2 = new Draw(this.fore.clear()), y = st.y1;
    for (let x = st.x0; x < st.x1 - 0.02; x += 0.9) { const a = x, b = Math.min(st.x1, x + 0.88); for (const [m, n] of this.whole(a, b)) d.r(m, y, n - m, 0.09, 0xa06c42).r(m, y, n - m, 0.025, 0xc8925e); } for (const o of q.lip) d.r(o.x - 0.1 + (o.f < 0 ? -0.05 : 0.15), y - 0.02, 0.1, 0.32, 0xc8925e); for (let x = st.x0 + 0.5; x < st.x1 - 0.3; x += 0.95) if (this.whole(x - 0.14, x + 0.14).length === 1 && this.whole(x - 0.14, x + 0.14)[0][1] - this.whole(x - 0.14, x + 0.14)[0][0] > 0.27) d.p([x - 0.13, y + 0.24, x + 0.13, y + 0.24, x + 0.1, y + 0.13, x - 0.1, y + 0.13], 0x6a5a34).e(x, y + 0.235, 0.12, 0.03, s.black > 0 ? 0x4a4030 : 0xffe9b0);
    q.traps.forEach((o, i) => { // each half hangs off its own side
      const k = s.traps[i], want = k > 0 ? (k < 0.35 ? k / 0.35 : 1) : 0, v = (this.lidV[i] ?? 0) + ((want - (this.lid[i] ?? 0)) * (k > 0 ? 260 : 90) - (this.lidV[i] ?? 0) * 13) * Math.min(dt, 0.03); this.lidV[i] = v; const a = (this.lid[i] = clamp((this.lid[i] ?? 0) + v * Math.min(dt, 0.03), 0, 1.18)), m = (o.x1 - o.x0) / 2, c = Math.cos(a * 1.5), n = Math.sin(a * 1.5);
      for (const g of [-1, 1]) { const hx = g < 0 ? o.x0 : o.x1, P = (u: number, z: number) => [hx - g * (u * c - z * n), o.y + u * n + z * c]; d.p([...P(0, 0), ...P(m - 0.01, 0), ...P(m - 0.01, 0.1), ...P(0, 0.1)], 0x7a4a2a).p([...P(0, 0), ...P(m - 0.01, 0), ...P(m - 0.01, 0.03), ...P(0, 0.03)], 0xe0a868).p([...P(m - 0.26, 0.0), ...P(m - 0.12, 0.0), ...P(m - 0.12, 0.05), ...P(m - 0.26, 0.05)], 0xe9c476); d.r(hx - 0.04, o.y, 0.08, 0.3, 0x3a2a24); } if (a < 0.05) d.r(o.x0 + 0.05, o.y + 0.1, o.x1 - o.x0 - 0.1, 0.06, 0x3a2a24).r(o.x0, o.y + 0.24, o.x1 - o.x0, 0.05, 0x231a1c);
      for (const g of [o.x0, o.x1]) { const e = g === o.x0 ? 1 : -1; d.r(Math.min(g, g + e * 0.16), o.y - 0.012, 0.16, 0.03, 0xffffff, 0.85); } if (k < 0) { const u = 1 + k / TRAP.wind; d.r(o.x0 + 0.1, o.y + 0.32, (o.x1 - o.x0 - 0.2) * u, 0.04, 0xe9c476, 0.8); }
    });
    const lx = q.lever.x, ly = q.lever.y, pulled = soft(this.pull * 2); d.r(lx - 0.16, ly - 0.7, 0.32, 0.7, 0x33405c).r(lx - 0.16, ly - 0.7, 0.32, 0.05, 0x6b80b4).r(lx - 0.025, ly - 0.72, 0.05, 0.06, INK).l([lx, ly - 0.66, lx + lerp(-0.3, 0.32, pulled), ly - lerp(1.22, 1.16, pulled)], 0.05, 0xaab4c8).c(lx + lerp(-0.3, 0.32, pulled), ly - lerp(1.22, 1.16, pulled), 0.07, 0xd8323f);
    const R = q.rail, xs = q.flies.map((o) => o.rope), a = Math.min(...xs) - 0.3, b = Math.max(...xs) + 0.3; d.r(a, R.y - 0.92, b - a, 0.1, 0x6a4430).r(a, R.y - 0.92, b - a, 0.03, 0x9a6a44).r(a, R.y - 0.9, 0.08, 0.9, 0x4a3024).r(b - 0.08, R.y - 0.9, 0.08, 0.9, 0x4a3024);
    q.flies.forEach((o, i) => {
      const k = s.flies[i], [near, far] = lines(w, i), roof = o.top + 0.12, up = k.st === 0, moved = k.y - o.y; this.sway[i] = Math.max(0, (this.sway[i] ?? 0) - dt); this.thud[i] = Math.max(0, (this.thud[i] ?? 0) - dt); const C = 0xc9b28a, X = (near.x0 + near.x1) / 2, held = w.hero.tow === 6 && Math.abs(w.hero.mx1 - o.rope) < 0.05;
      if (k.st < 2) { d.l([(far.x0 + far.x1) / 2 - o.w * 0.3, roof, o.x - o.w * 0.3, k.y - o.h + 0.06], 0.035, C).l([o.x + o.w * 0.3, roof, o.x + o.w * 0.3, k.y - o.h + 0.06], 0.035, C).l([Math.min(o.x - o.w * 0.3, X), roof, Math.max(o.x + o.w * 0.3, X), roof], 0.035, C); }
      for (const x of [o.x - o.w * 0.3, o.x + o.w * 0.3, X]) d.c(x, roof, 0.1, 0x59647c).c(x, roof, 0.04, INK); if (up) { d.l([X, roof, X, R.y - 0.86], 0.04, C).l([X - 0.06, R.y - 0.86, X + 0.06, R.y - 0.78, X - 0.06, R.y - 0.72], 0.045, C).e(X, R.y - 0.6, 0.08, 0.17, C).e(X, R.y - 0.6, 0.035, 0.11, 0x6a4430); } else if (k.st === 1 || held) { const end = held ? w.hero.y - 1.75 : Math.max(roof + 0.3, R.y - 0.86 - moved); d.l([X, roof, X + Math.sin(t * 20) * (held ? 0 : 0.06), end], 0.04, C); } else { const u = this.sway[i] ?? 0; d.l([X, roof, X + Math.sin(t * 9) * u * 0.1, roof + 0.7], 0.04, C); }
      const D = k.st === 1 ? f2 : d, dip = k.st === 2 ? Math.sin(clamp(this.thud[i] / 0.4, 0, 1) * Math.PI * 3) * this.thud[i] * 0.12 : up ? Math.sin(t * 0.8 + i * 2) * 0.015 : 0; piece(D, q.play, o, o.x + dip, k.y); if (k.st < 2) D.l([o.x - o.w * 0.42, k.y - o.h, o.x + o.w * 0.42, k.y - o.h], 0.06, 0x6a4430);
      if (up && w.hero.st !== 'dead' && Math.abs(w.hero.x - o.rope) < (Math.abs(w.hero.y - R.y) < 0.5 ? 1.0 : 2.4) && (Math.abs(w.hero.y - R.y) < 0.5 || Math.abs(w.hero.y - R.up) < 0.5)) { const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2; for (let x = x0; x < x1 - 0.05; x += 0.3) d.r(x, o.floor - 0.07, 0.18, 0.06, 0xffd34d); for (const x of [x0, x1]) for (let v = o.floor - 0.1; v > o.floor - 1.6; v -= 0.3) d.r(x - 0.025, v - 0.16, 0.05, 0.16, 0xffd34d, clamp((v - o.floor + 1.7) / 1.6, 0, 1) * 0.8); }
    });
  }
  /** The bits of that length of floor that aren't trapdoor. */
  private whole(a: number, b: number): [number, number][] { let l: [number, number][] = [[a, b]]; for (const o of this.lv.show!.traps) l = l.flatMap(([m, n]) => (o.x1 <= m || o.x0 >= n ? [[m, n]] : [[m, o.x0], [o.x1, n]].filter(([u, v]) => v - u > 0.02)) as [number, number][]); return l; }
  /** Footlights, and somebody up there following you about with a spot, because you're on. */
  private light(w: World, t: number) {
    const q = this.lv.show!, s = w.show!, st = q.stage, g = this.beams.clear(), h = w.hero; if (s.black > 0 || !s.on) return; const y = st.y1, top = y - this.high();
    for (const o of q.lip) { const r = q.house.find((u) => Math.abs((o.f < 0 ? u.x1 : u.x0) - o.x) < 0.5), far = r ? Math.min(8, r.x1 - r.x0 - 0.5) : 5; for (const [k, a] of [[1, 0.016], [0.84, 0.018], [0.68, 0.02], [0.52, 0.02], [0.36, 0.022], [0.2, 0.022]]) g.poly([o.x * S, top * S, (o.x + o.f * far * k) * S, (top + (y - top) * 0.35) * S, (o.x + o.f * far * k) * S, (y + 0.9) * S, o.x * S, (y + 0.1) * S]).fill({ color: 0xffd9a0, alpha: a }); }
    if (!onStage(w, h) || h.st === 'dead' || h.hid > 0) return; const lip = q.lip.slice().sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], x0 = lip.x - lip.f * 0.5, y0 = top + 0.25, m = h.y - h.h * 0.5, dx = h.x - x0, dy = m - y0, L = Math.hypot(dx, dy) || 1, R = 0.86, nx = (-dy / L) * R, ny = (dx / L) * R, on = w.guards.some((e) => inIt(w, e)) ? 1 : 0.8, a = 0.13 * on; void t;
    g.poly([(x0 - nx * 0.1) * S, (y0 - ny * 0.1) * S, (h.x + nx) * S, (m + ny) * S, (h.x - nx) * S, (m - ny) * S, (x0 + nx * 0.1) * S, (y0 + ny * 0.1) * S]).fill({ color: 0xfff3d0, alpha: a }); g.circle(h.x * S, m * S, R * S).fill({ color: 0xfff3d0, alpha: a * 0.9 }); g.ellipse(h.x * S, (h.y > y - 0.3 ? y : h.y) * S, R * 1.15 * S, 0.12 * S).fill({ color: 0xfff3d0, alpha: a * 2 }); g.circle(x0 * S, y0 * S, 0.13 * S).fill({ color: 0xffffff, alpha: 0.9 });
  }
  private throwing(dt: number) {
    if (!this.roses.length) return; const d = new Draw(this.fore); this.roses = this.roses.filter((r) => (r.t += dt) < 9); for (const r of this.roses) { if (r.t < 0) continue; if (!r.on) { r.vy += 14 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.r += 7 * dt; if (r.y > r.floor - 0.04 && r.vy > 0) { r.y = r.floor - 0.04; r.on = true; r.r = r.c > 0.5 ? 0.15 : 3; } } const c = Math.cos(r.r), n = Math.sin(r.r), a = clamp(9 - r.t, 0, 1); d.l([r.x - c * 0.2, r.y - n * 0.2, r.x + c * 0.12, r.y + n * 0.12], 0.025, 0x4a8a4a, a).c(r.x + c * 0.15, r.y + n * 0.15, 0.065, r.c > 0.3 ? 0xe5304a : 0xfff0f4, a).c(r.x + c * 0.16, r.y + n * 0.14, 0.03, 0xffffff, 0.3 * a); }
  }

  // ---------------------------------------------------------------- what they make of it
  private voice(slot: number, l: string[], where: 'front' | 'cast' = 'front') {
    const q = this.lv.show!, n = this.said.get(l[0]) ?? Math.floor(rnd(this.clock + 1) * l.length), i = n % l.length; this.said.set(l[0], n + 1); if (where === 'cast') { const a = this.cast[0]; if (a) this.say?.(-10 - slot, a.x, q.stage.y1 - 1.9, l[i]); return; }
    const front = this.seats.filter((s) => s.row === 0), s = front[Math.floor(rnd(this.clock * 3 + slot * 7) * front.length)]; const lip = q.lip[slot % q.lip.length], best = front.filter((o) => Math.abs(o.x - lip.x) < 7 && o.y > q.stage.y1 - 0.5), o = best[Math.floor(rnd(this.clock * 5 + slot * 11) * best.length)] ?? s; if (o) this.say?.(-10 - slot, o.x, o.y - 1.45, l[i]);
  }
  event(w: World, n: string, x: number, y: number, v: number, o: Lent) {
    const q = this.lv.show; if (!q) return; const p = q.play, st = q.stage;
    if (n === 'gasp') { this.jolt = 1.5; if (rnd(x + this.clock) > 0.4) this.voice(0, ['Ooh!', 'Is he all right?', 'Mind the scenery!']); }
    if (n === 'shush') { this.jolt = Math.max(this.jolt, 0.5); this.voice(0, ['Shh!', 'Do you mind?', 'Sit down!', 'Some of us have paid.']); }
    if (n === 'applause' || n === 'lightsup') {
      this.hop = 1.2; if (v === 1 || v % 2) this.voice(0, { panto: ['Hooray!', 'Do it again!', 'Get him!', 'Boo!'], opera: ['Bravo!', 'Is this the second act?', 'Encore!'], mystery: ['It was the butler.', 'It\u2019s always the wife.', 'I didn\u2019t see that coming.', 'It\u2019s him. He\u2019s got the shoes.'], tragedy: ['Very realistic.', 'I don\u2019t remember this bit.', 'We did this one at school.', 'Is that everybody?'] }[p]);
      if (v >= 3) for (let i = 0; i < Math.min(7, v + 1); i++) { const lip = q.lip[i % q.lip.length], to = st.x0 + (st.x1 - st.x0) * (0.2 + rnd(i * 3 + this.clock) * 0.6), T = 0.8 + rnd(i + this.clock) * 0.3, x0 = lip.x + lip.f * 1.4; this.roses.push({ x: x0, y: st.y1 - 0.5, vx: (to - x0) / T, vy: -7 * T - 0.4 / T, r: i, c: rnd(i * 7 + this.clock), on: false, t: -i * 0.17 - 0.2, floor: st.y1 }); }
    }
    if (n === 'blackout') { this.jolt = 2; this.voice(0, ['There\u2019s been a murder!'], 'cast'); }
    if (n === 'panicked') { this.jolt = 1; this.voice(0, v === 0 ? ['He\u2019s actually dead!'] : v === 1 ? ['That\u2019s a real gun!'] : v === 2 ? ['Are the police in it?'] : ['That wasn\u2019t a special effect!']); if (v !== 2) this.voice(1, ['Mind out!', 'Where\u2019s my coat?', 'Leave the ices!']); o.shake(0, 0.06); }
    if (n === 'heckle') { this.hop = 1.6; this.voice(0, ['He\u2019s behind you!']); this.voice(1, ['Behind you!']); }
    if (n === 'lidopen') { this.lidV[v] = 9; o.bits('dust', 9, x, y + 0.15, 0, 1.4, 1.6, 0.09, 0.6); o.shake(0, 0.05); } if (n === 'lidshut') { o.bits('dust', 5, x, y - 0.02, 0, -0.8, 1.6, 0.07, 0.4); }
    if (n === 'lever') this.pull = 1; if (n === 'loosed') { this.sway[v] = 2; o.bits('dust', 5, x, y, 0, 1, 1, 0.08, 0.6); }
    if (n === 'flatdown') { const f = q.flies[v]; this.thud[v] = 0.4; o.gust(x, y, 9); o.shake(0, 0.16); o.bits('wood', 10, x, y - 0.1, 0, -4, 5, 0.07, 0.9); o.bits('dust', 12, x, y - f.h * 0.5, 0, -0.5, 3, 0.11, 0.8); if (w.show?.on) this.jolt = Math.max(this.jolt, 0.9); }
    if (n === 'hoist') o.bits('dust', 6, x, y, 0, -2, 1.5, 0.07, 0.4);
  }
}
