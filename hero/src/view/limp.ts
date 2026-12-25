import { clamp } from '../sim/geom';
import { boarded, type World } from '../sim/sim';
import { T } from '../sim/tuning';
import { pose, type Pose } from './figure';
import { ago, follow, type Body } from './motion';
import { FOOT_L, FOOT_R, HEAD, HIP, joints, NECK, Rag, type Around, type Box, type Lead, type Rider, type Thud } from './ragdoll';
/** What put him down, where it caught him, and which way it was going. */
export interface Blow { k: string; x: number; y: number; vx: number; vy: number }
/** Anybody the game keeps track of. */
export interface Thing { x: number; y: number; px: number; py: number; vx: number; vy: number }
const HALF = 0.29, P = pose;
/** What's going on with him while he's down. */
export interface Ways { slope?: Box | null; adrift?: boolean; wet?: number; /** Whoever's on top of him, and whether he's still awake to mind. */ on?: Thing | null; awake?: boolean; time?: number }
/** The world as it'd be if he were a grown man in it. */
const sized = <Q extends Thing>(q: Q, z: number): Thing => (z === 1 ? q : { x: q.x / z, y: q.y / z, px: q.px / z, py: q.py / z, vx: q.vx / z, vy: q.vy / z }), fit = (b: Box, z: number): Box => (z === 1 ? b : { x0: b.x0 / z, x1: b.x1 / z, y0: b.y0 / z, y1: b.y1 / z });

/** Everything hard near here, as things stand. Not what `who`'s going fast enough to go straight through: his head gets there before the rest of him. */
export function around(w: World, x: number, y: number, who: Thing | null = null, R = 2.3): Box[] {
  const go = who && 'flung' in who && (who.flung as number) > 0 ? who : null, l: Box[] = [], near = (b: Box) => b.x1 > x - R && b.x0 < x + R && b.y1 > y - R && b.y0 < y + R; for (const s of w.lv.solids) if (near(s)) l.push(s); for (const s of w.cars) if (near(s) && !(s.k === 'car' && y - s.y0 > 0.5)) l.push(s);
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st === 0 && near(p) && !(go && Math.abs(p.flat ? go.vy : go.vx) >= T.glassSpeed && !boarded(w, i))) l.push(p); }); w.lv.doors.forEach((d, i) => { if (w.doors[i].open || (go && Math.abs(go.vx) >= T.doorSpeed)) return; const b = { x0: d.x - 0.08, x1: d.x + 0.08, y0: d.y - d.h, y1: d.y }; if (near(b)) l.push(b); }); return l;
}
/** How long till somebody going at `vx`, `vy` from here meets a floor, allowing for walls on the way. */
function landing(w: World, x: number, y: number, vx: number, vy: number) {
  const h = 1 / 30, on = (s: Box, X: number) => X + HALF > s.x0 && X - HALF < s.x1, far = Math.abs(vx) * 2.2 + 0.6, l: Box[] = []; for (const s of w.lv.solids) if (s.x1 > x - far && s.x0 < x + far && s.y1 > y - 2) l.push(s); for (const s of w.cars) if (s.x1 > x - far && s.x0 < x + far) l.push(s);
  for (let t = 0; t < 2.6; t += h) {
    const X = x + vx * h; if (l.some((s) => on(s, X) && !on(s, x) && y - 0.1 > s.y0 && y - 0.9 < s.y1)) vx = 0; else x = X; vy = Math.min(26, vy + T.gravity * h); const Y = y + vy * h; let f = Infinity; if (vy > 0) for (const s of l) if (on(s, x) && s.y0 >= y - 0.05 && s.y0 < f) f = s.y0;
    if (f <= Y) return t + (h * Math.max(0, f - y)) / Math.max(0.001, Y - y); y = Y;
  } return 2.6;
}
/** Flat out with somebody kneeling on him, and not happy about it. */
const heldDown = (back: boolean, t: number): Pose => { const a = Math.sin(t * 11), b = Math.sin(t * 8.3 + 1); return back ? P({ rot: 1.5708, hip: [0.01, 0.92], neck: [0.03, 1.45], head: [0.08 + a * 0.015, 1.65], hl: [0.34 + a * 0.05, 1.42 + b * 0.05], hr: [0.38 + b * 0.05, 1.22 + a * 0.05], fl: [0.02, 0.06], fr: [0.05, 0.3 + b * 0.09], tl: -0.2, tr: 0.1 }) : P({ rot: -1.5708, hip: [0, 0.92], neck: [-0.02, 1.45], head: [-0.05 + a * 0.015, 1.64], hl: [0.03, 1.62 + b * 0.04], hr: [0.02, 1.3 + a * 0.05], fl: [-0.05, 0.05], fr: [-0.18 + b * 0.12, 0.1], tl: -1.3, tr: -1.3 }); };

/** One person's body, for as long as they're not the one in charge of it. */
export class Limp {
  rag: Rag | null = null; /** What's just hit him, till it's been felt. */ blow: Blow | null = null; /** Getting up: for how long, and off his back or his face. */ up: { t: number; back: boolean } | null = null;
  /** The floor he was on when he was landed on. */ home = NaN; /** Which way he was going. */ dir = 1; /** How big he is, against a grown man. */ private z = 1; private stamp = false; private hold = 0; private lvx = 0; private lvy = 0;
  /** He's lost the use of his legs, from wherever he'd got to. */
  fall(w: World, b: Body, p: Pose, q: Thing, x: number, y: number, f: number, bulk = 1, z = 1, n = 0) {
    const time = landing(w, x, y, q.vx, q.vy); this.z = z; q = sized(q, z); x /= z; y /= z; if (this.blow && z !== 1) this.blow = { ...this.blow, x: this.blow.x / z, y: this.blow.y / z };
    const F = f < 0 ? -1 : 1, at = x + F * (0.87 - (p.piv ?? 0.12)) * Math.sin(p.rot), g = (this.rag = new Rag(joints(p, at, y, F), joints(ago(b, 1 / 60), at, y, F), F, 0, 0, bulk)), o = this.blow, sp = Math.hypot(q.vx, q.vy), k = o?.k ?? ''; this.up = null; this.hold = 0; this.blow = null;
    const s = Math.sign(q.vx || o?.vx || 0) || -F, air = Math.max(0.24, time); this.stamp = false;
    if (k === 'stamp' && o) { this.stamp = true; this.dir = s; g.keep(1, 0.5); g.launch(o.vx * 0.5, 0.5, x, y - 1, 0, 0); }
    else if (k === 'ride' && o) { this.dir = s; g.keep(0.6, 0.12); g.launch(o.vx, Math.min(o.vy, 1) - 1.2, x - s * 0.12, y - 1.3, 0.6); g.land(s, 0.3, 0); }
    else if (k === 'boom' && sp > 2) { g.keep(0.4, 0.05 + ((n * 7) % 5) * 0.03); g.launch(q.vx, q.vy, x - s * 0.2, y - [0.5, 1.3, 0.8][n % 3], 0.45); g.land(n % 4 === 1 ? -s : s, air, 9 - (n % 3) * 2); }
    else if (sp > 4) { g.keep(0.6, 0.1); g.launch(q.vx, q.vy, x - s * 0.12, y - 1.3, 0.6); g.land(s, air, 7); }
    else if (k === 'punch' && o) { const v = q.vx || o.vx; g.keep(1, 0.15); g.launch(v, -1.5, x - s * 0.1, y - 1.62, 0.45); g.land(s, 0.4, 0); }
    else if (k === 'shot' && o) { g.keep(0.8, 0.1); g.launch(q.vx, q.vy, x, y - 1, 0); g.poke(o.x, o.y, o.vx, o.vy, 0.32); g.buckle(0.6); }
    else if (k === 'zapped') { g.keep(1, 0.45); g.launch(q.vx || -F * 0.8, q.vy, x, y - 1.5, 0.5); }
    else if (k === 'sleep') { g.keep(0.3, 0.05); g.weight = 0.55; g.launch(q.vx, 0, x, y - 1, 0); g.buckle(1.2); }
    else if (q.vy > 2 || k === 'crush') { g.keep(0.2, 0.05); g.launch(q.vx, Math.max(q.vy, 9), x, y - 1, 0.2); }
    else { g.keep(0.5, 0.08); g.weight = 0.75; g.launch(q.vx, Math.min(0, q.vy), x, y - 1.2, 0.3); g.buckle(1); }
    this.lvx = q.vx; this.lvy = q.vy;
  }
  /** He was already like that when we got here. */
  lying(q: Thing, near: Around, f: number, n: number, bulk = 1, z = 1) {
    this.z = z; q = sized(q, z); near = { ...near, boxes: near.boxes.map((b) => fit(b, z)) };
    const F = f < 0 ? -1 : 1, back = n % 5 < 3, l = P({ rot: (back ? 1 : -1) * 1.4, hl: [[0.05, 0.85], [0, 1.8], [-0.05, 1.3]][n % 3] as [number, number], hr: [[0.2, 1.7], [0.18, 1.1], [0.1, 0.9]][(n >> 1) % 3] as [number, number], fr: [0.1 + (n % 4) * 0.06, 0.12] }), at = q.x + F * 0.75 * Math.sin(l.rot), j = joints(l, at, q.y - 0.12, F), g = (this.rag = new Rag(j, j, F, 0, 0, bulk));
    for (let i = 0; i < 80 && !g.asleep; i++) g.go(1 / 60, { x: q.x, y: q.y, vx: 0, vy: 0, down: true }, near); g.thud = null; g.age = 9; this.lvx = this.lvy = 0; this.blow = null;
  }
  /** On by `dt`. The pose he's in goes into `p`; anything he hit on the way comes back. */
  go(w: World, b: Body, p: Pose, who: Thing, X: number, Y: number, dt: number, o: Ways = {}): Thud | null {
    const g = this.rag!, z = this.z, q = sized(who, z), x = X / z, y = Y / z; let ly = y, rider: Rider | null = null; const m = this.blow, near: Around = g.asleep && !m && !o.on ? { boxes: [] } : { boxes: around(w, X, Y, who).map((r) => fit(r, z)), slope: o.slope && fit(o.slope, z), adrift: o.adrift, wet: o.wet && o.wet / z };
    if (o.on) { // he goes down, and stays down, but nothing's pulling him up off the floor
      ly = Math.max(y, this.home); const low = clamp(1 - (ly - o.on.y) / 0.5, 0, 1), calm = clamp(1 - Math.abs(o.on.vx) / 7, 0, 1); this.hold = o.awake ? Math.min(13, this.hold + dt * 60 * low * calm) : 0; const back = this.dir * g.f < 0, l = heldDown(back, o.time ?? 0), at = o.on.x + this.dir * (0.3 - 1.33); rider = { x: o.on.x, y: o.on.y, stamp: this.stamp, hold: this.hold, pose: joints(l, at, ly, g.f) };
    } else this.hold = 0;
    if (m) { this.blow = null; const s = Math.hypot(q.vx - this.lvx, q.vy - this.lvy); if (m.k === 'punch') { const [hx, hy] = g.at(HEAD); g.poke(hx, hy, m.vx * 0.6 || this.dir * 1.5, o.on ? 3.5 : -1.5, 0.35); } else if (!o.on && s > 2.5 && Math.hypot(q.vx, q.vy) > 3) g.launch(q.vx, q.vy, m.x, Math.min(m.y, y - 0.1), 0.6); else if (m.k === 'shot') g.poke(m.x, m.y, m.vx * 0.7, -1.2, 0.35); else if (m.k === 'boom') g.poke(x, y, m.vx, -4, 0.8); }
    else if (!o.on && Math.hypot(q.vx, q.vy) > Math.hypot(this.lvx, this.lvy) + 3) g.launch(q.vx, q.vy, x, y - 0.2, 0.5); // something else has sent him off
    { const a = this.lvx, b = q.vx; if (!o.on && !m && Math.abs(a) > 4 && a * b > 0 && Math.abs(a) - Math.abs(b) > 1) g.slow(b / a); }
    this.lvx = q.vx; this.lvy = q.vy; const stairs = !!o.slope, floor = stairs || near.boxes.some((s) => x + HALF > s.x0 && x - HALF < s.x1 && Math.abs(s.y0 - ly) < 0.07) || g.asleep, lead: Lead = { x: o.on ? x - this.dir * 0.15 : x, y: ly, vx: q.vx, vy: q.vy, down: floor, land: floor ? 0 : landing(w, X, ly * z, who.vx, Math.max(who.vy, -20)) };
    { const own = (q.x - q.px) - q.vx / 60, c = floor && !o.on && !stairs && Math.abs(own) < 0.5 && Math.abs(own) > 0.004 ? own * 60 * dt : 0; if (c) g.shift(c, 0); } // the floor's moving, and he's on it
    g.go(dt, lead, near, rider); g.pose(p, x, y); follow(b, p, dt); const t = g.thud; g.thud = null; return t && { ...t, x: t.x * z, y: t.y * z };
  }
  /** He's getting up. */
  rise() { const g = this.rag; if (!g) return; const H = g.at(HIP), K = g.at(NECK); this.up = { t: 0, back: (K[0] - H[0]) * g.f < 0 }; this.rag = null; this.blow = null; }
  /** He's under his own power again, wherever he'd got to. */
  end() { this.rag = null; this.up = null; this.blow = null; }
  /** Where his heels are dragging. */
  heels(): [number, number] { const a = this.rag!.at(FOOT_L), b = this.rag!.at(FOOT_R), q = a[1] > b[1] ? a : b; return [q[0] * this.z, q[1] * this.z]; }
  /** The middle of him, and how fast that's going. */
  middle(): [number, number, number, number] { const [x, y] = this.rag!.centre(), [u, v] = this.rag!.speed(), z = this.z; return [x * z, y * z, u * z, v * z]; }
}
