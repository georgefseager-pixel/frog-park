import { clamp } from '../sim/geom';
import { T } from '../sim/tuning';
import { elbow, footAt, knee, type Pose } from './figure';
/** A body with nobody in charge of it: eleven points held together by bones. They fall, they hit things, and they end up somewhere.
 *  Where the man is, as far as the game's concerned, is still up to the game: the body as a whole goes along with that, and only how it gets there is its own business. */
export const HIP = 0, NECK = 1, HEAD = 2, ELBOW_L = 3, HAND_L = 4, ELBOW_R = 5, HAND_R = 6, KNEE_L = 7, FOOT_L = 8, KNEE_R = 9, FOOT_R = 10;
const TAU = Math.PI * 2, N = 11, STEP = 1 / 120, MASS = [3.4, 3, 1.1, 0.45, 0.35, 0.45, 0.35, 1.1, 0.75, 1.1, 0.75], ALL = MASS.reduce((a, b) => a + b, 0), INV = MASS.map((m) => 1 / m);
/** One end, the other, how long, and how stiffly it takes to being swung about. */
const BONES: [number, number, number, number][] = [[HIP, NECK, 0.53, 4], [NECK, HEAD, 0.21, 13], [NECK, ELBOW_L, 0.32, 4], [ELBOW_L, HAND_L, 0.3, 4], [NECK, ELBOW_R, 0.32, 4], [ELBOW_R, HAND_R, 0.3, 4], [HIP, KNEE_L, 0.44, 6], [KNEE_L, FOOT_L, 0.44, 6], [HIP, KNEE_R, 0.44, 6], [KNEE_R, FOOT_R, 0.44, 6]];
/** Things that can't get any closer than this: chin and chest, knees and ribs, heel and backside. */
const APART: [number, number, number][] = [[HIP, HEAD, 0.65], [NECK, KNEE_L, 0.42], [NECK, KNEE_R, 0.42], [HIP, FOOT_L, 0.26], [HIP, FOOT_R, 0.26], [NECK, HAND_L, 0.14], [NECK, HAND_R, 0.14]];
/** Knees only go one way, and elbows the other. */
const BENDS: [number, number, number, number][] = [[HIP, KNEE_L, FOOT_L, 1], [HIP, KNEE_R, FOOT_R, 1], [NECK, ELBOW_L, HAND_L, -1], [NECK, ELBOW_R, HAND_R, -1]];
const SIZE = [0.13, 0.135, 0.12, 0.05, 0.05, 0.05, 0.05, 0.07, 0.06, 0.07, 0.06], GRIP = [0.42, 0.42, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.55, 0.5, 0.55], /** How much is knocked off the top corners of things, so a heel slides up over the edge and doesn't hook on it. */ LIP = 0.14;
export interface Box { x0: number; y0: number; x1: number; y1: number }
/** Whatever's hard within reach of him. */
export interface Around { boxes: Box[]; /** A flight of stairs he's on his way down. */ slope?: Box | null; /** Nothing pulling him down: floating, or in the water. */ adrift?: boolean; /** How high the water is, if he's in it. */ wet?: number }
/** Where the game says he is, and how he's going. */
export interface Lead { x: number; y: number; vx: number; vy: number; /** He's on something. */ down: boolean; /** If not, how long till he is. */ land?: number }
/** Somebody on top of him, going where they go. */
export interface Rider { x: number; y: number; /** Standing on him, not kneeling. */ stamp?: boolean; /** Where he ought to finish up lying, and how firmly he's held there. */ pose: number[]; hold: number }
/** Something he's just hit, and how hard. */
export interface Thud { wall: number; v: number; x: number; y: number }

/** Every joint of a figure standing at x, y: hip, neck, head, elbow and hand (far, near), knee and ankle (far, near). */
export function joints(p: Pose, x: number, y: number, f: number, o: number[] = []): number[] {
  const c = Math.cos(p.rot), n = Math.sin(p.rot), py = p.piv ?? 0.12, put = (i: number, a: number, b: number) => { o[i * 2] = x + (a * c - (b - py) * n) * f; o[i * 2 + 1] = y - (py + a * n + (b - py) * c); }, sh: [number, number] = [p.neck[0] - 0.01, p.neck[1] - 0.07];
  put(HIP, ...p.hip); put(NECK, ...p.neck); put(HEAD, ...p.head); put(ELBOW_L, ...(p.el ?? elbow(sh, p.hl))); put(HAND_L, ...p.hl); put(ELBOW_R, ...(p.er ?? elbow(sh, p.hr))); put(HAND_R, ...p.hr);
  for (const [q, a, K, F, at] of [[p.fl, p.tl ?? 0, KNEE_L, FOOT_L, p.kl], [p.fr, p.tr ?? 0, KNEE_R, FOOT_R, p.kr]] as const) { const k = footAt([0, 0], a), e: [number, number] = [q[0] - k[0], q[1] - k[1]]; put(F, ...e); put(K, ...(at ?? knee(p.hip, e))); }
  return o;
}

export class Rag {
  x = new Float64Array(N); y = new Float64Array(N); private ox = new Float64Array(N); private oy = new Float64Array(N); private sx = new Float64Array(N); private sy = new Float64Array(N);
  private shape = new Float64Array(N * 2); private cx = new Float64Array(N); private cy = new Float64Array(N); private push = new Float64Array(N); /** How far he's being pulled along this step, and where he was before that. */ private px = new Float64Array(N); private py = new Float64Array(N); private bx = new Float64Array(N); private by = new Float64Array(N); private fast = new Float64Array(N); private r: number[];
  /** How much he's still holding himself together, and how fast that's going. */ tone = 0; fade = 0.1;
  /** How heavily he falls: less than one and somebody's letting him down gently. */ weight = 1;
  asleep = false; age = 0; /** The hardest knock since anyone last looked. */ thud: Thud | null = null; /** Touching something. */ touch = false;
  private base = Infinity; private lx = NaN; private ly = 0; private acc = 0; private quiet = 0; private lost = 0; private ghost = false; private struck = 0;
  constructor(now: number[], before: number[], public f: number, vx = 0, vy = 0, bulk = 1) {
    this.r = SIZE.map((q, i) => (i < 2 ? q * (0.75 + bulk * 0.25) : q));
    for (let i = 0; i < N; i++) { this.x[i] = this.sx[i] = now[i * 2]; this.y[i] = this.sy[i] = now[i * 2 + 1]; this.ox[i] = this.x[i] - clamp((now[i * 2] - before[i * 2]) * 60 + vx, -20, 20) * STEP; this.oy[i] = this.y[i] - clamp((now[i * 2 + 1] - before[i * 2 + 1]) * 60 + vy, -20, 20) * STEP; }
    this.keep();
  }
  /** Remember the shape he's in now, for as long as he's holding it. */
  keep(tone = this.tone, fade = this.fade) {
    this.tone = tone; this.fade = fade; const [ux, uy] = this.up(), f = this.f;
    for (let i = 0; i < N; i++) { const dx = this.x[i] - this.x[HIP], dy = this.y[i] - this.y[HIP]; this.shape[i * 2] = (dx * -uy + dy * ux) * f; this.shape[i * 2 + 1] = dx * ux + dy * uy; }
  }
  private up(): [number, number] { const dx = this.x[NECK] - this.x[HIP], dy = this.y[NECK] - this.y[HIP], m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; }
  /** The middle of him. */
  centre(): [number, number] { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += this.x[i] * MASS[i]; b += this.y[i] * MASS[i]; } return [a / ALL, b / ALL]; }
  speed(): [number, number] { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += (this.x[i] - this.ox[i]) * MASS[i]; b += (this.y[i] - this.oy[i]) * MASS[i]; } return [a / ALL / STEP, b / ALL / STEP]; }
  /** Something has sent him off at vx, vy, and caught him at x, y. Whatever it caught goes first; the rest of him has to catch up. He turns over at `spin`, if anybody has a view on it. */
  launch(vx: number, vy: number, x: number, y: number, sharp = 0.6, spin?: number) {
    const w = Array.from({ length: N }, (_, i) => 1 - sharp + sharp * 2.4 * Math.exp(-((this.x[i] - x) ** 2 + (this.y[i] - y) ** 2) / 0.17)), mean = w.reduce((a, q, i) => a + q * MASS[i], 0) / ALL;
    for (let i = 0; i < N; i++) { const own = 0.35, ax = (this.x[i] - this.ox[i]) * own, ay = (this.y[i] - this.oy[i]) * own; this.ox[i] = this.x[i] - ax - (vx * w[i] / mean) * STEP; this.oy[i] = this.y[i] - ay - (vy * w[i] / mean) * STEP; }
    this.turn(spin); this.wake();
  }
  /** Have him turning over at this rate, in radians a second, clockwise; or just not too fast. `k` is how much of the difference to make up. */
  private turn(want?: number, k = 1) {
    const [cx, cy] = this.centre(), w = this.turning(), d = ((want ?? clamp(w, -7, 7)) - w) * k; if (Math.abs(d) > 0.001) for (let i = 0; i < N; i++) { this.ox[i] += d * (this.y[i] - cy) * STEP; this.oy[i] -= d * (this.x[i] - cx) * STEP; }
  }
  /** How fast he's turning over, clockwise. */
  private turning() { const [cx, cy] = this.centre(), [mx, my] = this.speed(); let L = 0, I = 0; for (let i = 0; i < N; i++) { const a = this.x[i] - cx, b = this.y[i] - cy; L += MASS[i] * (a * ((this.y[i] - this.oy[i]) / STEP - my) - b * ((this.x[i] - this.ox[i]) / STEP - mx)); I += MASS[i] * (a * a + b * b); } return L / I; }
  /** How far over he is: nothing is upright, a quarter turn clockwise is flat out to the right. It keeps counting. */ private over = 0; private flat: number | null = null;
  /** Have him come down flat: `way` round, 1 or -1, however many times it takes in `t` seconds. */
  land(way: number, t: number, free = 5) { const [ux, uy] = this.up(); this.over = Math.atan2(ux, -uy); const n = Math.max(0, Math.round((free * t - Math.abs(way * 1.5 - this.over)) / TAU)); this.flat = way * (1.5 + n * TAU); this.turn((this.flat - this.over) / Math.max(0.24, t)); }
  /** Keep him at it, now he's on his way. */
  private steer(lead: Lead, adrift: boolean) {
    const [ux, uy] = this.up(), a = Math.atan2(ux, -uy); this.over += turn(a - this.over);
    if (this.flat === null) { if (lead.down || adrift || !((lead.land ?? 0) > 0.26)) return; const w = this.turning(); this.land(Math.sign(Math.abs(w) > 1.5 ? w : Math.abs(lead.vx) > 1 ? lead.vx : a) || 1, lead.land!, 4); } const [, my] = this.centre(), v = this.speed()[1], left = lead.down ? (Math.sqrt(Math.max(0, v * v + 2 * T.gravity * Math.max(0, this.base - my - 0.2))) - v) / T.gravity : lead.land ?? 0; if (this.age > 0.06 && this.sat) { this.flat = null; return; }
    this.turn(clamp((this.flat! - this.over) / Math.max(0.09, left), -13, 13), 1 - Math.exp(-STEP * 14));
  }
  /** Some of him that matters is on the floor. */ private sat = false; /** How long the man's been still: once he is, the body can lie wherever it fits. */ private stopped = 0;
  /** A knock to one part of him. */
  poke(x: number, y: number, vx: number, vy: number, reach = 0.3) { for (let i = 0; i < N; i++) { const k = Math.exp(-((this.x[i] - x) ** 2 + (this.y[i] - y) ** 2) / (reach * reach)); this.ox[i] -= vx * k * STEP; this.oy[i] -= vy * k * STEP; } this.wake(); }
  /** He's ploughed into somebody: he keeps this much of what he had. */
  slow(k: number) { const [u] = this.speed(); for (let i = 0; i < N; i++) this.ox[i] += u * (1 - k) * STEP; }
  /** One joint, by name. */
  knock(i: number, vx: number, vy: number) { this.ox[i] -= vx * STEP; this.oy[i] -= vy * STEP; this.wake(); }
  /** His knees go. */
  buckle(k = 1) { for (const i of [KNEE_L, KNEE_R]) this.knock(i, this.f * 2.6 * k, 0.6 * k); this.knock(HIP, -this.f * 0.9 * k, 1.3 * k); this.knock(NECK, 0, 1.3 * k); this.knock(HEAD, this.f * 0.9 * k, 1.3 * k); }
  wake() { this.asleep = false; this.quiet = this.stopped = 0; }
  /** Everything he's on has moved, or he's been put somewhere else entirely. */
  shift(dx: number, dy: number) { for (let i = 0; i < N; i++) { this.x[i] += dx; this.ox[i] += dx; this.sx[i] += dx; this.y[i] += dy; this.oy[i] += dy; this.sy[i] += dy; } this.lx += dx; this.ly += dy; }

  /** Where he's sagging to, and from: how far along, and how high off the floor. For how long; where the man was; and how long he'd been propped up on something. */ private sag: number[] | null = null; private sat0 = new Float64Array(N * 2); private sagT = 0; private sagX = 0; private propped = 0;
  /** Flat out from about where he is, if there's the room. */
  private laid(near: Around): number[] | null {
    const { x, base } = this, s = Math.sign(x[HIP] - x[NECK]) || 1, [cx] = this.centre(), o = new Array<number>(N * 2), at = (i: number, a: number, up = 0) => { o[i * 2] = a; o[i * 2 + 1] = -this.r[i] - up; };
    // every bone at full stretch and every joint no further round than it goes, or he'll twitch as soon as he's let be
    const from = (j: number, i: number, L: number, way: number, up = 0) => { const d = this.r[i] + up + o[j * 2 + 1]; at(i, o[j * 2] + way * Math.sqrt(L * L - d * d), up); }, limb = (j: number, k: number, i: number, a: number, b: number, way: number) => { from(j, i, a + b, way); for (const c of [0, 1]) o[k * 2 + c] = o[j * 2 + c] + ((o[i * 2 + c] - o[j * 2 + c]) * a) / (a + b); };
    at(HIP, x[HIP]); from(HIP, NECK, 0.53, -s); from(NECK, HEAD, 0.21, -s, 0.02); limb(HIP, KNEE_L, FOOT_L, 0.44, 0.44, s); if (s * this.f > 0) { from(HIP, KNEE_R, 0.44, s, 0.16); from(KNEE_R, FOOT_R, 0.44, s); } else limb(HIP, KNEE_R, FOOT_R, 0.44, 0.44, s);
    for (const [e, i] of [[ELBOW_L, HAND_L], [ELBOW_R, HAND_R]]) limb(NECK, e, i, 0.32, 0.3, Math.sign(x[i] - x[NECK]) || s);
    let m = 0; for (let i = 0; i < N; i++) m += o[i * 2] * MASS[i]; let d = cx - m / ALL; const ends = () => { const l = o.filter((_, i) => i % 2 === 0); return [Math.min(...l) + d - 0.1, Math.max(...l) + d + 0.1]; }, wall = (a: number, b: number) => near.boxes.find((q) => q.x1 > a && q.x0 < b && q.y0 < base - 0.12 && q.y1 > base - 0.3);
    for (let n = 0; n < 3; n++) { const [a, b] = ends(), q = wall(a, b); if (!q) break; if (n === 2) return null; d += (q.x0 + q.x1) / 2 > cx ? q.x0 - b : q.x1 - a; }
    const [a, b] = ends(); if (![a + 0.25, b - 0.25].every((u) => near.boxes.some((q) => u > q.x0 && u < q.x1 && Math.abs(q.y0 - base) < 0.05))) return null; for (let i = 0; i < N; i++) o[i * 2] += d; return o;
  }

  /** On by `dt`. */
  go(dt: number, lead: Lead, near: Around, rider: Rider | null = null) {
    this.age += dt; this.since += dt; this.base = lead.down && !near.slope ? lead.y : Infinity; if (rider || Math.abs(lead.x - this.lx) > 0.003 || Math.abs(lead.y - this.ly) > 0.003) this.wake(); this.lx = lead.x; this.ly = lead.y;
    if (this.asleep) { this.acc = 0; for (let i = 0; i < N; i++) { this.sx[i] = this.x[i]; this.sy[i] = this.y[i]; } return; }
    this.acc = Math.min(this.acc + dt, 0.1); while (this.acc >= STEP) { this.acc -= STEP; this.step(lead, near, rider); }
  }
  /** Where a joint is this instant, between one step and the next. */
  at(i: number): [number, number] { const k = this.asleep ? 1 : this.acc / STEP; return [this.sx[i] + (this.x[i] - this.sx[i]) * k, this.sy[i] + (this.y[i] - this.sy[i]) * k]; }

  private step(lead: Lead, near: Around, rider: Rider | null) {
    const { x, y, ox, oy, sx, sy, push, f } = this, h = STEP, g = near.adrift || this.ghost ? 0 : T.gravity * this.weight * h * h, tired = rider ? 0 : clamp((this.stopped - 1) / 1.5, 0, 1), drag = near.wet !== undefined ? 0.94 : near.adrift ? 0.975 : 0.9992 - tired * 0.12; // wedged somewhere awkward, he gives up twitching after a bit
    this.weight += (1 - this.weight) * h * 2.4; this.struck = Math.max(0, this.struck - h);
    for (const [a, b, , k] of BONES) { // joints don't swing for nothing
      const c = 1 - Math.exp(-h * k), wa = INV[a], wb = INV[b], q = c / (wa + wb), dx = (x[b] - ox[b] - x[a] + ox[a]) * q, dy = (y[b] - oy[b] - y[a] + oy[a]) * q; ox[b] += dx * wb; oy[b] += dy * wb; ox[a] -= dx * wa; oy[a] -= dy * wa;
    }
    for (let i = 0; i < N; i++) { const vx = (x[i] - ox[i]) * drag, vy = (y[i] - oy[i]) * drag; sx[i] = ox[i] = x[i]; sy[i] = oy[i] = y[i]; x[i] += clamp(vx, -0.3, 0.3); y[i] += clamp(vy + g, -0.3, 0.3); push[i] = 0; this.fast[i] = 0; }
    if (this.ghost) { const q = 1 - Math.exp(-h * 30), u = lead.vx * h, v = lead.down ? 0 : lead.vy * h; for (let i = 0; i < N; i++) { ox[i] += (x[i] - ox[i] - u) * q; oy[i] += (y[i] - oy[i] - v) * q; if (lead.down) { const d = (y[i] - lead.y + this.r[i]) * q; if (d > 0) { y[i] -= d; oy[i] -= d; } } } } // he's just being fetched
    if (!rider || rider.hold < 1) this.steer(lead, !!near.adrift || !!near.slope || !!rider);
    // he goes where the game says he's going
    const [mx, my] = this.centre(); if (lead.down) this.span = 0; const dx = lead.x - mx, dy = lead.y - (lead.down ? 0.2 : this.aloft(lead, my)) - my, far = Math.hypot(dx, dy), held = lead.down && near.boxes.some((b) => mx > b.x0 && mx < b.x1 && Math.abs(b.y0 - lead.y) < 0.25);
    if (far > 7) { this.shift(dx, dy); return; } this.lost = far > 1.3 ? this.lost + h : 0; if (this.lost > 0.25) this.ghost = true; if (this.ghost && far < 0.35) this.ghost = false;
    if (!rider && !near.slope && !near.adrift && !this.ghost && Math.abs(lead.vx) > 1) { const d = lead.vx - this.speed()[0], q = Math.sign(d) * Math.max(0, Math.abs(d) - 1.5) * (1 - Math.exp(-h * 9)) * h; for (let i = 0; i < N; i++) ox[i] -= q; } // and about as fast: whatever's caught him, it didn't stop the man
    this.stopped = lead.down && Math.abs(lead.vx) < 0.5 ? this.stopped + h : 0;
    { const slack = rider || near.adrift || near.slope || this.ghost || (lead.down && !held) ? 0 : lead.down ? 0.34 + clamp(this.stopped - 0.8, 0, 0.3) : 0.08, k = 1 - Math.exp(-h * (rider ? 22 : this.ghost ? 15 : near.slope ? 16 : lead.down ? 5 : 10)), kx = Math.max(0, Math.abs(dx) - slack) * Math.sign(dx) * k, ky = near.wet !== undefined ? 0 : this.ghost || near.adrift ? dy * k : !lead.down ? dy * (1 - Math.exp(-h * 13)) : dy < -0.3 ? dy * k : 0; for (let i = 0; i < N; i++) { this.px[i] = kx; this.py[i] = ky; } }
    if (this.touch && !lead.down && !rider && !this.ghost && dy > 0.5) { const q = 1 - Math.exp(-h * 16); for (const [i, b] of [[HIP, 1], [KNEE_L, 0.4], [KNEE_R, 0.4]]) { const a = (lead.x - x[i]) * q * b, c = Math.min(0.12, (lead.y - 0.2 - y[i]) * q * b); this.px[i] += a; this.py[i] += c; } } // he's lying across a hole the man's gone down: he folds, and goes down after him
    for (let i = 0; i < N; i++) { this.bx[i] = x[i]; this.by[i] = y[i]; x[i] += this.px[i]; y[i] += this.py[i]; }
    if (near.wet !== undefined) { const q = 1 - Math.exp(-h * 5); for (let i = 0; i < N; i++) { const d = (near.wet + (i < 3 ? 0 : 0.07) - y[i]) * q; y[i] += d; oy[i] += d * 0.8; } } // he goes under, and comes up again
    // whatever's left of him holds his shape
    this.tone *= Math.exp(-h / this.fade); if (this.tone > 0.01) {
      const [ux, uy] = this.up(), k = 1 - (1 - this.tone) ** 0.5; let rx = 0, ry = 0;
      for (let i = 2; i < N; i++) { const a = this.shape[i * 2] * f, b = this.shape[i * 2 + 1], qx = (x[HIP] + ux * b - uy * a - x[i]) * k * 0.5, qy = (y[HIP] + uy * b + ux * a - y[i]) * k * 0.5; x[i] += qx; y[i] += qy; ox[i] += qx * 0.55; oy[i] += qy * 0.55; rx += qx * MASS[i] * 0.45; ry += qy * MASS[i] * 0.45; }
      const m = MASS[HIP] + MASS[NECK]; for (const i of [HIP, NECK]) { ox[i] += rx / m; oy[i] += ry / m; }
    }
    // lying on his back with his legs in the air, they come down by themselves
    for (const k of [KNEE_L, KNEE_R]) { const a = x[k] - x[NECK], b = y[k] - y[NECK], m = Math.hypot(a, b) || 1, d = Math.max(0, 0.76 - m) * 0.011; x[k] += (a / m) * d; y[k] += (b / m) * d; x[NECK] -= (a / m) * d * 0.35; y[NECK] -= (b / m) * d * 0.35; }
    // an arm doesn't stay up on its own, and legs drawn up slide out straight
    if (this.sat && !rider) { for (const i of [HAND_L, HAND_R]) { const u = y[NECK] - y[i], a = x[i] - x[NECK]; if (u > 0.2 && Math.abs(a) < u) x[i] += (Math.sign(a) || f) * (1 - Math.abs(a) / u) * 22 * h * h; }
      if (!near.slope) for (const [k, i] of [[KNEE_L, FOOT_L], [KNEE_R, FOOT_R]]) { const u = Math.min(y[HIP], y[i]) - y[k]; if (u > 0.06) { const d = (Math.sign(x[i] - x[HIP]) || 1) * Math.min(u, 0.35) * 0.034; x[i] += d; ox[i] += d; } } }
    // and nobody out cold stays propped up on his knees or his elbows: he sags till he's flat
    const prop = this.touch && lead.down && !rider && !near.slope && !near.adrift && Math.abs(lead.vx) < 1.5; const up = (i: number) => this.base - y[i]; this.propped = prop && (up(HIP) > 0.25 || up(NECK) > 0.36 || (this.stopped > 0.5 && (Math.max(up(FOOT_L), up(FOOT_R)) > 0.28 || Math.max(up(HAND_L), up(HAND_R), up(ELBOW_L), up(ELBOW_R)) > 0.38 || Math.max(up(KNEE_L), up(KNEE_R)) > 0.42))) ? this.propped + h : prop ? this.propped * 0.97 : 0; if (!prop) this.sag = null; else if (!this.sag && this.propped > 0.3) { this.sag = this.laid(near); this.sagT = 0; this.sagX = lead.x; this.propped = this.sag ? 0 : -3; for (let i = 0; i < N; i++) { this.sat0[i * 2] = x[i]; this.sat0[i * 2 + 1] = y[i] - this.base; } }
    if (this.sat && !rider && !near.slope && y[NECK] - y[HIP] > 0.16) { // he's sat on his own feet, or folded over them: they come out from under, and the rest of him goes the other way by as much
      const s = Math.sign(x[HIP] - x[NECK]) || 1, d = s * 26 * h * h; let all = 0; const go = (i: number, a: number) => { x[i] += a; all += a * MASS[i]; }; go(HIP, d); for (const i of [KNEE_L, KNEE_R]) go(i, d); for (const i of [FOOT_L, FOOT_R]) go(i, (x[i] - x[HIP]) * s < 0.5 ? d * 3 : d); all /= ALL; for (let i = 0; i < N; i++) x[i] -= all;
    }
    if (rider && this.base - rider.y > 0.22) { const q = 1 - Math.exp(-h * 45); for (const i of [NECK, HEAD]) { const d = (y[i] - rider.y - (rider.stamp ? 0.22 : 0.1)) * q; if (d > 0 && Math.abs(x[i] - rider.x) < 0.9) { y[i] -= d; oy[i] -= d * 0.7; } } } // the two of them go down together: he can't beat whoever's on his back to it
    if (rider) { // pressed down, never pulled up
      const k = 1 - Math.exp(-h * (rider.stamp ? 60 : 24)); for (const i of [HIP, NECK, HEAD]) { const top = Math.min(this.base - this.r[i], rider.y + (rider.stamp ? [0.3, 0.1, -0.1][i] : i === HEAD ? -9 : -0.3)), d = (top - y[i]) * k; if (d > 0 && Math.abs(x[i] - rider.x) < 0.7) { y[i] += d; oy[i] += d * 0.5; } }
      if (rider.hold > 0) { const q = 1 - Math.exp(-h * rider.hold); for (let i = 0; i < N; i++) { const a = (rider.pose[i * 2] - x[i]) * q, b = (rider.pose[i * 2 + 1] - y[i]) * q; x[i] += a; y[i] += b; ox[i] += a * 0.8; oy[i] += b * 0.8; } }
    }
    for (let n = 0; n < 7; n++) {
      for (const [a, b, L] of BONES) this.tie(a, b, L, false);
      for (const [a, b, L] of APART) this.tie(a, b, L, true);
      for (const [a, k, b, s] of BENDS) { const ex = x[b] - x[a], ey = y[b] - y[a], m = Math.hypot(ex, ey); if (m < 0.05) continue; const px = (s * f * ey) / m, py = (-s * f * ex) / m, d = -((x[k] - x[a]) * px + (y[k] - y[a]) * py); if (d > 0) { x[k] += px * d * 0.6; y[k] += py * d * 0.6; x[a] -= px * d * 0.2; y[a] -= py * d * 0.2; x[b] -= px * d * 0.2; y[b] -= py * d * 0.2; } }
      { const [ux, uy] = this.up(), wx = -uy * f, wy = ux * f; for (const k of [KNEE_L, KNEE_R]) { const d = -0.2 - ((x[k] - x[HIP]) * wx + (y[k] - y[HIP]) * wy); if (d > 0) { x[k] += wx * d * 0.5; y[k] += wy * d * 0.5; x[HIP] -= wx * d * 0.25; y[HIP] -= wy * d * 0.25; x[NECK] += wx * d * 0.12; y[NECK] += wy * d * 0.12; } } }
      if (!this.ghost) for (let i = 0; i < N; i++) { for (const b of near.boxes) this.keepOut(i, b); if (near.slope) this.keepUp(i, near.slope); }
    }
    const led = !!this.sag; if (this.sag) { // a leg caught under him comes out sideways, which from here looks like it going straight through
      this.sagT += h; const u = Math.min(1, this.sagT / 0.5), e = u * u * (3 - 2 * u), m = Math.min(1, this.sagT / 0.12), d = lead.x - this.sagX, a = this.sat0, b = this.sag;
      for (let i = 0; i < N; i++) { const X = a[i * 2] + (b[i * 2] - a[i * 2]) * e + d, Y = this.base + Math.min(-this.r[i], a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * e); x[i] += (X - x[i]) * m; y[i] += (Y - y[i]) * m; } if (u >= 1) this.sag = null;
    }
    // being pulled along gives him no speed of his own; and where something held him back, he wasn't
    for (let i = 0; i < N; i++) { const a = this.px[i], b = this.py[i]; ox[i] += clamp(x[i] - this.bx[i], Math.min(0, a), Math.max(0, a)); oy[i] += clamp(y[i] - this.by[i], Math.min(0, b), Math.max(0, b)); }
    // what the floor does about it: it stops him, it slows him, and it gives a little back
    this.touch = this.sat = false; let top = 0; const slide = lead.down && !rider && !near.slope ? lead.vx * h * 0.85 : 0;
    for (let i = 0; i < N; i++) {
      if (!push[i]) continue; this.touch = true; const nx = this.cx[i], ny = this.cy[i]; if (i < 3 && ny < -0.6) this.sat = true; const into = this.fast[i], e = into > 0.012 ? (i < 3 ? 0.26 : 0.16) : 0; const on = ny < -0.6 ? slide : 0; let vx = x[i] - ox[i] - on, vy = y[i] - oy[i]; const vn = vx * nx + vy * ny; vx -= vn * nx; vy -= vn * ny; const vt = Math.hypot(vx, vy), mu = (near.slope ? 0.12 : ny > -0.6 && i > 2 ? 0.1 : GRIP[i]) * (this.age < 0.12 ? 0.35 : 1), k = vt > 0 ? Math.max(0, 1 - (mu * push[i]) / vt) : 0; vx = vx * k + nx * into * e; vy = vy * k + ny * into * e; ox[i] = x[i] - vx - on; oy[i] = y[i] - vy;
      if (i < 3 && into > top) { top = into; const v = into / h; if (v > 1.6 && this.struck <= 0 && (!this.thud || v > this.thud.v)) this.thud = { wall: Math.abs(nx) > 0.7 ? -Math.sign(nx) : 0, v, x: x[i] - nx * this.r[i], y: y[i] - ny * this.r[i] }; }
    }
    if (top / h > 1.6) this.struck = 0.09; if (led) for (let i = 0; i < N; i++) { ox[i] = sx[i]; oy[i] = sy[i]; }
    let most = 0; for (let i = 0; i < N; i++) most = Math.max(most, Math.abs(x[i] - sx[i]), Math.abs(y[i] - sy[i])); this.quiet = most < 0.0016 + tired * 0.007 && this.touch && lead.down ? this.quiet + h : 0; if (this.quiet > 0.35 || (this.stopped > 3.2 && this.touch && !rider && !this.sag)) { this.asleep = true; for (let i = 0; i < N; i++) { ox[i] = x[i]; oy[i] = y[i]; } }
  }
  private from = 0; private span = 0;
  /** How high above where he'll land the middle of him should be: whatever it was when he left the ground, coming down to nothing much by the time he gets there. */
  private aloft(lead: Lead, my: number) { if (!this.span) { this.from = clamp(lead.y - my, 0.2, 1.1); this.span = Math.max(0.08, lead.land ?? 0.4); } return 0.3 + (this.from - 0.3) * clamp((lead.land ?? 0) / this.span, 0, 1); }
  private tie(a: number, b: number, L: number, only: boolean) {
    const { x, y } = this, dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 0.001; if (only && d >= L) return; const q = (d - L) / d / (INV[a] + INV[b]); x[a] += dx * q * INV[a]; y[a] += dy * q * INV[a]; x[b] -= dx * q * INV[b]; y[b] -= dy * q * INV[b];
  }
  private hit(i: number, nx: number, ny: number, d: number) { if (!this.push[i]) { this.cx[i] = nx; this.cy[i] = ny; this.fast[i] = Math.max(0, -((this.x[i] - this.ox[i]) * nx + (this.y[i] - this.oy[i]) * ny)); } this.push[i] += d; this.x[i] += nx * d; this.y[i] += ny * d; }
  private keepOut(i: number, b: Box) {
    const r = this.r[i], px = this.x[i], py = this.y[i]; if (px <= b.x0 - r || px >= b.x1 + r || py <= b.y0 - r || py >= b.y1 + r) return;
    const a = this.sx[i], c = this.sy[i], e = 0.004; // whichever side of it he was on before, he's still on
    if (c > b.y0 - r + e && py < b.y0 + LIP) { const s = px * 2 > b.x0 + b.x1 ? 1 : -1, X = s > 0 ? b.x1 : b.x0, out = (px - X) * s, d = r - (out + b.y0 + LIP - py) * Math.SQRT1_2; if (out > -LIP - r && d < r - out) { if (d > 0) this.hit(i, s * Math.SQRT1_2, -Math.SQRT1_2, d); return; } }
    if (c <= b.y0 - r + e) this.hit(i, 0, -1, py - (b.y0 - r)); else if (a <= b.x0 - r + e) this.hit(i, -1, 0, px - (b.x0 - r)); else if (a >= b.x1 + r - e) this.hit(i, 1, 0, b.x1 + r - px); else if (c >= b.y1 + r - e) this.hit(i, 0, 1, b.y1 + r - py);
    else { const u = py - (b.y0 - r), l = px - (b.x0 - r), q = b.x1 + r - px, w = b.y1 + r - py, m = Math.min(u, l, q, w); if (m > 0.4) return; const k = Math.min(m, 0.03); if (m === u) this.hit(i, 0, -1, k); else if (m === l) this.hit(i, -1, 0, k); else if (m === q) this.hit(i, 1, 0, k); else this.hit(i, 0, 1, k); } // he was already in it: ease him out
  }
  private keepUp(i: number, s: Box) {
    const px = this.x[i], lo = Math.min(s.x0, s.x1), hi = Math.max(s.x0, s.x1); if (px < lo || px > hi) return; const L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), Y = s.y0 + ((px - s.x0) / (s.x1 - s.x0)) * (s.y1 - s.y0); let nx = (s.y1 - s.y0) / L, ny = -(s.x1 - s.x0) / L; if (ny > 0) { nx = -nx; ny = -ny; }
    const d = (this.y[i] - Y) * -ny + this.r[i]; if (d > 0 && d < 1.2) this.hit(i, nx, ny, Math.min(d, 0.06));
  }

  /** Which way each foot's pointing, and how long since anybody looked. */ private feet = [NaN, NaN]; private since = 0;
  /** The figure he makes, seen from x, y. */
  pose(p: Pose, x: number, y: number): Pose {
    const f = this.f, Q = (i: number): [number, number] => { const q = this.at(i); return [(q[0] - x) * f, y - q[1]]; };
    // a loose foot hangs off the end of the leg, and the floor's in the way of it
    const toe = (k: [number, number], a: [number, number]): number => { const s = turn(Math.atan2(a[1] - k[1], a[0] - k[0]) + 1.12), m = Math.asin(clamp((a[1] + this.base - y - 0.045) / 0.15, 0, 1)); return Math.sin(s) >= -Math.sin(m) ? s : Math.abs(turn(s + m)) < Math.abs(turn(s - Math.PI - m)) ? -m : turn(Math.PI + m); };
    const k = 1 - Math.exp(-this.since * 22), ease = (i: number, to: number) => (this.feet[i] = Number.isNaN(this.feet[i]) ? to : this.feet[i] + turn(to - this.feet[i]) * k); this.since = 0;
    p.rot = 0; p.piv = 0.12; p.hip = Q(HIP); p.neck = Q(NECK); p.head = Q(HEAD); p.hl = Q(HAND_L); p.hr = Q(HAND_R); p.el = Q(ELBOW_L); p.er = Q(ELBOW_R); p.kl = Q(KNEE_L); p.kr = Q(KNEE_R);
    const al = Q(FOOT_L), ar = Q(FOOT_R); p.tl = ease(0, toe(p.kl, al)); p.tr = ease(1, toe(p.kr, ar)); p.fl = footAt(al, p.tl); p.fr = footAt(ar, p.tr); p.nod = tipped(p); return p;
  }
}
const turn = (a: number) => a - Math.round(a / TAU) * TAU;
/** How far over his head has gone, from looking straight ahead. */
export const tipped = (p: Pose) => turn(Math.atan2(p.head[1] - p.neck[1], p.head[0] - p.neck[0]) - 1.373);
