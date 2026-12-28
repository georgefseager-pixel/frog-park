import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
import type { Doing } from '../sim/routine';
import { doing } from '../sim/routine';
import type { Guard, World } from '../sim/sim';
import { pose, type Pose } from './figure';
import { Pin } from './people';
import { S } from './scale';
/** What men do when nobody's bothering them, and what they sit on while they do it. */

const INK = 0x141824, STEEL = 0x8c98b8, OAK = 0x9a6a40, WOOD = 0x6b4527, BAIZE = 0x2f7a52, CREAM = 0xf1ead9;
const stood = (g: Graphics, x: number, y: number, f = 1) => new Pin(g, (u, v) => [(x + u * f) * S, (y - v) * S]);
const soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
/** In and out, every so often: 0 for most of it, 1 in the middle. */
const now = (t: number, every: number, len: number) => { const q = ((t % every) + every) % every; return q > len ? 0 : soft(Math.min(q, len - q) / (len * 0.3)); };

/** A folding chair, seen from the side. */
function folding(q: Pin) { q.l(0.045, STEEL, -0.27, 0, 0.2, 0.46).l(0.045, 0x6a7694, 0.2, 0, -0.24, 0.46, -0.32, 1.0).p(0x3a4460, -0.27, 0.43, 0.24, 0.43, 0.24, 0.49, -0.27, 0.49).p(0x3a4460, -0.36, 0.78, -0.29, 0.78, -0.31, 1.04, -0.38, 1.04); }
/** An old armchair. `front`: the near side of it, which goes over whoever's in it. */
function armchair(q: Pin, front: boolean, id: number) {
  const [c, hi, lo] = [[0x7a4a3a, 0x9a6450, 0x55302a], [0x4a6048, 0x66805f, 0x33442f], [0x46587a, 0x60769c, 0x2f3c56]][id % 3];
  if (front) { q.p(c, -0.34, 0.08, 0.3, 0.08, 0.32, 0.5, 0.26, 0.6, -0.3, 0.6, -0.36, 0.5).p(hi, -0.32, 0.52, 0.31, 0.52, 0.27, 0.62, -0.28, 0.62).l(0.02, lo, -0.3, 0.14, 0.27, 0.14).c(0.27, 0.54, 0.055, hi); return; }
  q.p(lo, -0.3, 0, -0.24, 0, -0.24, 0.1, -0.3, 0.1).p(lo, 0.2, 0, 0.26, 0, 0.26, 0.1, 0.2, 0.1).p(c, -0.5, 0.1, -0.26, 0.1, -0.24, 1.12, -0.32, 1.2, -0.48, 1.16, -0.56, 0.9).p(hi, -0.5, 0.95, -0.3, 0.95, -0.28, 1.12, -0.34, 1.18, -0.46, 1.14).p(hi, -0.28, 0.36, 0.3, 0.36, 0.32, 0.5, -0.28, 0.52);
}
function set(g: Graphics, x: number, y: number, f: number, t: number, on: boolean) {
  const q = stood(g, x, y, f); q.l(0.035, WOOD, -0.2, 0, -0.14, 0.52).l(0.035, WOOD, 0.2, 0, 0.14, 0.52).p(OAK, -0.26, 0.5, 0.26, 0.5, 0.26, 0.56, -0.26, 0.56).p(0x20242f, 0.24, 0.6, -0.12, 0.58, -0.2, 0.64, -0.2, 1.14, -0.12, 1.2, 0.24, 1.18).l(0.018, STEEL, 0.02, 1.2, -0.16, 1.62).l(0.018, STEEL, 0.02, 1.2, 0.2, 1.58);
  if (!on) { q.p(0x0c0f18, -0.2, 0.68, -0.16, 0.68, -0.16, 1.1, -0.2, 1.1); return; } const k = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.9); q.p(0xbfe4ff, -0.22, 0.67, -0.16, 0.67, -0.16, 1.11, -0.22, 1.11);
  g.poly([(x - f * 0.22) * S, (y - 1.1) * S, (x - f * 0.22) * S, (y - 0.68) * S, (x - f * 2.3) * S, (y - 0.12) * S, (x - f * 2.3) * S, (y - 1.72) * S]).fill({ color: 0x9fd0ff, alpha: 0.13 * k });
}
function table(q: Pin, on: boolean) { q.l(0.05, WOOD, -0.5, 0, -0.42, 0.7).l(0.05, WOOD, 0.5, 0, 0.42, 0.7).p(OAK, -0.66, 0.68, 0.66, 0.68, 0.66, 0.74, -0.66, 0.74).p(BAIZE, -0.6, 0.74, 0.6, 0.74, 0.56, 0.775, -0.56, 0.775); if (!on) return; q.p(CREAM, -0.08, 0.775, 0.06, 0.775, 0.06, 0.83, -0.08, 0.83).l(0.02, 0xc0392b, -0.06, 0.8, 0.04, 0.8).p(0xe0b04a, 0.24, 0.775, 0.32, 0.775, 0.32, 0.84, 0.24, 0.84).p(0xc0392b, -0.34, 0.775, -0.27, 0.775, -0.27, 0.82, -0.34, 0.82); }
/** A kettle on whatever was handy. */
function kettle(g: Graphics, x: number, y: number, on: boolean, t: number) { const q = stood(g, x, y); q.p(0x5a4636, -0.3, 0, 0.3, 0, 0.3, 0.72, -0.3, 0.72).p(0x7a604a, -0.34, 0.72, 0.34, 0.72, 0.34, 0.78, -0.34, 0.78).l(0.015, 0x3c2e22, 0, 0.06, 0, 0.7).c(-0.05, 0.4, 0.02, STEEL).c(0.05, 0.4, 0.02, STEEL).p(0xd4dbe8, -0.2, 0.8, 0.02, 0.8, 0, 1.0, -0.05, 1.05, -0.13, 1.05, -0.18, 1.0).l(0.03, INK, -0.17, 1.0, -0.24, 0.96, -0.23, 0.84).l(0.035, 0xd4dbe8, 0.0, 0.9, 0.07, 0.99).p(CREAM, 0.14, 0.78, 0.24, 0.78, 0.25, 0.9, 0.13, 0.9); if (on) wisp(g, x + 0.09, y - 1.02, t, 1, 0.7); }
/** Steam, or smoke. */
function wisp(g: Graphics, x: number, y: number, t: number, k: number, high: number, drift = 0) { for (let i = 0; i < 2; i++) for (let n = 0; n < 6; n++) { const at = (q: number): [number, number] => [(x + Math.sin(q * 6 - t * 2.6 + i * 2.1) * 0.05 * (0.3 + q) + drift * q * q) * S, (y - q * high) * S]; g.moveTo(...at(n / 6)).lineTo(...at((n + 1) / 6)).stroke({ width: 4 - n * 0.3, color: 0xffffff, alpha: 0.5 * k * (1 - (n + 1) / 6.4), cap: 'round' }); } }

/** How far into it he is. */
const into = (w: World, e: Guard) => w.shift[e.id]?.t ?? 0;
/** The rod, the line, and now and then something on the end of it. */
export function angle(g: Graphics, w: World, e: Guard, hand: [number, number], t: number) {
  const f = e.f < 0 ? -1 : 1, T = into(w, e), up = soft((T - 14.3) / 0.6) * (1 - soft((T - 17.6) / 0.6)), nod = Math.sin(t * 1.4 + e.id) * 0.02 + (T > 13.4 && T < 14.4 ? Math.sin(t * 26) * 0.05 : 0), hx = hand[0] / S, hy = hand[1] / S, tx = hx + f * lerp(1.45, 0.9, up), ty = hy - lerp(0.62, 1.25, up) + nod, sea = w.lv.out?.sea ?? hy + 2, by = lerp(sea + 0.02 + Math.sin(t * 2.2) * 0.03, ty + 1.05, up), bx = tx + f * (0.12 - 0.1 * up) + Math.sin(t * 5) * 0.05 * up;
  g.moveTo((hx - f * 0.22) * S, (hy + 0.12) * S).lineTo(hx * S, hy * S).stroke({ width: 4, color: INK, cap: 'round' }); g.moveTo(hx * S, hy * S).quadraticCurveTo((hx + f * 0.8) * S, (hy - lerp(0.55, 0.95, up)) * S, tx * S, ty * S).stroke({ width: 2.6, color: OAK, cap: 'round' }); g.circle((hx + f * 0.08) * S, (hy + 0.03) * S, 3.2).fill(STEEL);
  g.moveTo(tx * S, ty * S).quadraticCurveTo((tx + f * 0.02) * S, ((ty + by) / 2) * S, bx * S, by * S).stroke({ width: 1.2, color: 0xffffff, alpha: 0.65 }); if (up < 0.15) { g.circle(bx * S, by * S, 3.4).fill(0xe0483a); g.circle(bx * S, by * S - 2, 2).fill(0xffffff); return; }
  const q = stood(g, bx, by + 0.36, f); if ((w.shift[e.id].n + e.id) % 3) q.p(0x3c2e22, -0.12, 0.34, 0.06, 0.34, 0.07, 0.12, 0.22, 0.08, 0.22, 0, -0.12, 0).p(0x5a4636, -0.13, 0.36, 0.07, 0.36, 0.07, 0.29, -0.13, 0.29); // a boot
  else q.p(0x9fb4c8, 0, 0.36, 0.09, 0.22, 0.03, 0.06, 0.1, -0.03, -0.1, -0.03, -0.03, 0.06, -0.09, 0.22).c(0.02, 0.28, 0.018, INK);
}
/** A bit of dinner, on its way over the rail. */
export function lob(g: Graphics, w: World, e: Guard, x: number, y: number) {
  const f = e.f < 0 ? -1 : 1, T = into(w, e); if (T > 6.6) return; const k = ((T - 1.1) % 1.8) / 0.75; if (T < 1.1 || k > 1) return; const px = x + f * (0.4 + k * 2.3), py = y - 1.7 - k * 1.6 + k * k * 4.2, a = k * 7, c = Math.cos(a), n = Math.sin(a), q = stood(g, px, py), P = (u: number, v: number) => [u * c + v * n, -u * n + v * c];
  q.p(0xc0392b, ...P(-0.12, -0.07), ...P(0.1, -0.08), ...P(0.13, 0.05), ...P(-0.08, 0.09)).p(CREAM, ...P(0.08, -0.03), ...P(0.22, -0.03), ...P(0.22, 0.03), ...P(0.08, 0.03));
}

/** Everything there is to sit on, behind whoever's sitting on it. */
export function furnish(g: Graphics, w: World, t: number, near: (x: number, y: number) => boolean) {
  w.lv.rota?.forEach((R, i) => { const q = R?.stops[0]; if (!R || !q || (R.k !== 'telly' && R.k !== 'nap') || !near(q.x, q.y)) return; const e = w.guards[i], d = e ? doing(w, e) : null; armchair(stood(g, q.x, q.y, q.f), false, i); if (R.k === 'telly') { const r = w.lv.rooms.findIndex((o) => q.x > o.x0 && q.x < o.x1 && q.y > o.y0 && q.y < o.y1 + 0.3); set(g, q.x + q.f * 1.9, q.y, q.f, t, d !== 'nap' && !(w.shift[i]?.n > 0) && !(r >= 0 && w.blown[r] > 0)); } });
  w.lv.rota?.forEach((R) => { const q = R?.stops[0]; if (R?.k !== 'fish' || !q || R.pane !== undefined || !near(q.x, q.y)) return; stood(g, q.x - q.f * 0.12, q.y).p(0x4a5674, -0.17, 0, 0.17, 0, 0.13, 0.42, -0.13, 0.42).p(0x6a7694, -0.14, 0.38, 0.14, 0.38, 0.13, 0.44, -0.13, 0.44); stood(g, q.x - q.f * 0.72, q.y).p(0x3f6a58, -0.2, 0, 0.2, 0, 0.2, 0.2, -0.2, 0.2).p(0x58907a, -0.22, 0.2, 0.22, 0.2, 0.22, 0.26, -0.22, 0.26).l(0.02, STEEL, -0.08, 0.26, 0, 0.34, 0.08, 0.26); });
  w.lv.meets?.forEach((M, i) => {
    if (!near(M.x, M.y)) return; if (M.k === 'tea') { const m = w.meets[i], a = w.guards[M.men[0]]; kettle(g, M.x + 0.42 * 1, M.y, m.on === 1 && !!a && doing(w, a) === 'brew', t); }
    if (M.k === 'cards') M.at.forEach((q, n) => { if (n < 2) folding(stood(g, q.x, q.y, q.f)); else stood(g, q.x, q.y).p(0x3a4460, -0.2, 0.42, 0.2, 0.42, 0.2, 0.48, -0.2, 0.48).l(0.04, STEEL, -0.16, 0, -0.14, 0.44).l(0.04, STEEL, 0.16, 0, 0.14, 0.44); });
  });
}
/** And what goes in front of them. */
export function overlay(g: Graphics, w: World, near: (x: number, y: number) => boolean) {
  w.lv.rota?.forEach((R, i) => { const q = R?.stops[0]; if (R && q && (R.k === 'telly' || R.k === 'nap') && near(q.x, q.y)) armchair(stood(g, q.x, q.y, q.f), true, i); });
  w.lv.meets?.forEach((M, i) => { if (M.k === 'cards' && near(M.x, M.y)) table(stood(g, M.x, M.y), w.meets[i].on !== 9); });
}
/** His hands are full, or he's sat on it. */
export const idling = (d: Doing | null) => !!d && d !== 'door' && d !== 'wait';
/** How he's standing, or sitting, or neither. `walk`: how he'd be walking, if he is. `talks`: his mouth's going. */
export function pastime(g: Guard, d: Doing, t0: number, walk: () => Pose, idle: () => Pose, talks: boolean, into = 0, sits = true): Pose | null {
  const t = t0 + g.id * 2.7, b = Math.sin(t * 1.9) * 0.008, say = talks ? 1 : 0;
  if (d === 'smoke') { const k = now(t, 3.6, 1.5); return pose({ hip: [0.08, 0.9], neck: [0.34, 1.36 + b], head: [0.46, 1.54 + b], hl: [0.42, 1.12], hr: [lerp(0.72, 0.56, k), lerp(1.12, 1.52, k)], fl: [-0.2, 0], fr: [0.1, 0] }); }
  if (d === 'fish') { const up = soft((into - 14.3) / 0.6) * (1 - soft((into - 17.6) / 0.6)), j = (into > 13.4 && into < 14.4 ? Math.sin(t0 * 26) * 0.03 : 0) + b, hr: [number, number] = [0.42, lerp(0.92, 1.08, up) + j]; if (!sits) return pose({ hip: [0.04, 0.9], neck: [0.2, 1.4 + b], head: [0.31, 1.59 + b], hl: [0.34, 1.02], hr: [0.52, 1.12 + j], fl: [-0.18, 0], fr: [0.12, 0] }); return pose({ hip: [-0.12, 0.5], neck: [lerp(-0.02, -0.12, up), 1.02 + b], head: [lerp(0.06, -0.02, up), 1.22 + b], hl: [0.26, lerp(0.8, 0.94, up) + j], hr, fl: [0.16, 0.01], fr: [0.3, 0.02] }); }
  if (d === 'feed') { const c = into < 0.5 || into > 6.6 ? 0 : ((into - 0.4) % 1.8) / 1.8, k = c < 0.22 ? soft(c / 0.22) : c < 0.45 ? 1 - soft((c - 0.22) / 0.23) : 0, up = c >= 0.22 && c < 0.7 ? Math.sin(((c - 0.22) / 0.48) * Math.PI) : 0; return pose({ hip: [-0.06 * k, 0.9 - 0.12 * k], neck: [0.04 + 0.26 * k + 0.05 * up, 1.42 - 0.26 * k], head: [0.1 + 0.36 * k + 0.08 * up, 1.61 - 0.3 * k], hl: [0.2, 0.98 - 0.12 * k], hr: [lerp(lerp(0.24, 0.3, k), 0.5, up), lerp(lerp(1.0, 0.42, k), 1.78, up)], fl: [-0.17, 0], fr: [0.16, 0] }); }
  if (d === 'sick') { const a = 1 - soft((into - 4.2) / 0.7), v = Math.max(0, 1 - Math.abs(into - 1.05) / 0.35, 1 - Math.abs(into - 2.95) / 0.35), wipe = into > 5 ? now(into - 5, 9, 1.3) : 0; return pose({ hip: [lerp(0, -0.14, a), 0.88], neck: [lerp(0.06, 0.3, a) + 0.05 * v, lerp(1.4, 1.14, a) - 0.05 * v + b], head: [lerp(0.13, 0.49, a) + 0.06 * v, lerp(1.59, 1.14, a) - 0.1 * v + b], hl: [lerp(0.14, 0.24, a), lerp(0.92, 0.66, a)], hr: [lerp(lerp(0.2, 0.18, wipe), 0.38, a), lerp(lerp(0.9, 1.5, wipe), 0.82, a)], fl: [-0.2, 0], fr: [0.14, 0] }); }
  if (d === 'phone') { const p = g.moving ? walk() : idle(), k = say * (0.5 + 0.5 * Math.sin(t * 5)); p.hr = [p.head[0] - 0.07, p.head[1] - 0.07]; if (say) p.hl = [0.24 + k * 0.1, 1.1 + k * 0.22]; p.er = [p.neck[0] + 0.12, 1.16]; return p; }
  if (d === 'chat' || d === 'tea') { const p = idle(); if (talks) { const k = Math.sin(t * 4.3), j = Math.sin(t * 2.1); p.hr = [0.34 + k * 0.05, 1.12 + j * 0.1]; if (j > 0) p.hl = [0.26 - k * 0.05, 1.08 + j * 0.08]; p.head = [p.head[0] + 0.03, p.head[1] + Math.sin(t * 6) * 0.01]; } else { const n = now(t, 3.1, 0.7) * Math.sin(t * 11) * 0.02; p.head = [p.head[0] + 0.02, p.head[1] - Math.abs(n)]; p.hl = [0.14, 0.96]; if (d === 'chat') p.hr = [0.2, 0.92]; } if (d === 'tea') { const k = now(t, 3.4, 1.4); p.hr = [lerp(0.27, 0.17, k), lerp(1.14, 1.52, k)]; } return p; }
  if (d === 'cards' || d === 'telly' || d === 'nap') {
    const z = d === 'nap' ? 1 : 0, c = d === 'cards', p = pose({ hip: [-0.07, 0.56], neck: [lerp(c ? 0.03 : -0.14, -0.16, z), lerp(1.07, 1.05, z) + b], head: [lerp(c ? 0.1 : -0.1, -0.06, z), lerp(1.27, 1.2, z) + b * (1 + z)], hl: [0.12, 0.62], hr: [0.2, 0.64], fl: [c ? 0.2 : 0.46, 0.01], fr: [c ? 0.32 : 0.6, 0.02] });
    if (z) { p.head = [0.04, 1.2 + Math.sin(t * 1.3) * 0.014]; p.neck = [-0.13, 1.07 + Math.sin(t * 1.3) * 0.01]; p.hl = [0.04, 0.72]; p.hr = [0.08, 0.7]; }
    if (c) { const k = now(t, 5.3, 1.1); p.hl = [0.38, 0.97]; p.hr = [lerp(0.42, 0.78, k), lerp(0.98, 0.84, k)]; if (talks) p.head = [p.head[0] + 0.03, p.head[1] + Math.sin(t * 7) * 0.012]; else p.head = [p.head[0] + now(t + 1.4, 6, 1.4) * 0.05, p.head[1]]; }
    if (d === 'telly' && now(t, 9, 1.6) > 0) { const k = now(t, 9, 1.6); p.hr = [lerp(0.2, 0.1, k), lerp(0.64, 1.2, k)]; } return p; // crisps
  }
  if (d === 'brew') { const p = idle(), k = Math.sin(t * 7); p.hr = [0.5 + k * 0.04, 1.02]; p.hl = [0.36, 0.96]; p.head = [0.12, 1.61]; return p; }
  if (d === 'mug') { const p = g.moving ? walk() : idle(); p.hr = [0.36, 1.1 + Math.sin(t * 6) * 0.006]; p.er = [0.12, 1.02]; return p; }
  if (d === 'door') { const p = idle(); p.hl = [0.13, 0.9]; p.hr = [0.18, 0.88]; p.fl = [-0.17, 0]; p.fr = [0.17, 0]; return p; }
  if (d === 'wait') { const p = idle(), k = now(t, 2.6, 1.2); p.hl = [lerp(p.hl[0], 0.24, k), lerp(p.hl[1], 1.2, k)]; p.head = [p.head[0] + 0.05 * k, p.head[1] - 0.04 * k]; return p; }
  return null;
}
/** And what's in his hand. `hand`: where that is, on the screen. */
export function inHand(g: Graphics, d: Doing, f: number, hand: [number, number], head: [number, number], t: number, id: number) {
  const F = f < 0 ? -1 : 1, q = new Pin(g, (u, v) => [hand[0] + u * F * S, hand[1] - v * S]);
  if (d === 'smoke') { const k = now(t + id * 2.7, 3.6, 1.5); q.l(0.026, 0xffffff, 0.02, 0.02, 0.1, 0.05).c(0.11, 0.054, 0.02, k > 0.8 ? 0xffb03a : 0xff6a3a); wisp(g, hand[0] / S + F * 0.11, hand[1] / S - 0.07, t + id, 0.7, 0.55, F * 0.12); const o = (((t + id * 2.7) % 3.6) - 1.4) / 1.6; if (o > 0 && o < 1) for (let i = 0; i < 3; i++) g.circle(head[0] + F * (0.16 + o * (0.5 + i * 0.16)) * S, head[1] - (o * 0.18 + i * 0.05 * o) * S, (0.05 + o * 0.12) * S).fill({ color: 0xffffff, alpha: 0.32 * (1 - o) }); }
  if (d === 'phone') q.p(INK, -0.035, -0.09, 0.035, -0.09, 0.035, 0.1, -0.035, 0.1).p(0x8fd0ff, -0.045, -0.06, -0.033, -0.06, -0.033, 0.07, -0.045, 0.07);
  if (d === 'cards') for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.35, c = Math.cos(a), n = Math.sin(a), P = (u: number, v: number) => [0.01 + u * c + v * n, -u * n + v * c]; q.p(i % 2 ? CREAM : 0xffffff, ...P(-0.04, 0), ...P(0.04, 0), ...P(0.04, 0.13), ...P(-0.04, 0.13)); q.c(P(0, 0.07)[0], P(0, 0.07)[1], 0.015, i % 2 ? INK : 0xc0392b); }
  if (d === 'mug' || d === 'tea') { q.p(0xf4f7fc, 0.0, -0.05, 0.13, -0.05, 0.14, 0.1, -0.01, 0.1).p(0xe0483a, 0.0, 0.0, 0.133, 0.0, 0.136, 0.04, -0.004, 0.04); wisp(g, hand[0] / S + F * 0.07, hand[1] / S - 0.12, t + id, 0.7, 0.3); }
}

/** For the plan: a little picture of what he'll be doing there. */
export function chip(g: Graphics, k: string, x: number, y: number, r = 0.34) {
  g.circle(x * S, y * S, r * S).fill({ color: 0x0b1024, alpha: 0.92 }).stroke({ width: 3, color: 0xffd34d }); const q = new Pin(g, (u, v) => [(x + (u * r) / 0.34) * S, (y - (v * r) / 0.34) * S]), W = 0xffffff;
  if (k === 'smoke') q.p(W, -0.2, -0.08, 0.06, -0.08, 0.06, 0, -0.2, 0).p(0xff8a3a, 0.08, -0.08, 0.14, -0.08, 0.14, 0, 0.08, 0).l(0.03, 0xc9d3e6, 0.11, 0.05, 0.15, 0.12, 0.09, 0.19);
  else if (k === 'chat') q.p(W, -0.2, 0.16, 0.2, 0.16, 0.2, -0.08, 0.02, -0.08, -0.1, -0.2, -0.08, -0.08, -0.2, -0.08).c(-0.09, 0.04, 0.03, INK).c(0.0, 0.04, 0.03, INK).c(0.09, 0.04, 0.03, INK);
  else if (k === 'cards') q.p(W, -0.16, -0.16, 0.0, -0.18, 0.02, 0.1, -0.14, 0.12).p(0xffd0c8, 0.0, -0.16, 0.16, -0.12, 0.11, 0.16, -0.04, 0.12).c(0.06, 0.0, 0.035, 0xc0392b);
  else if (k === 'telly') q.p(W, -0.19, -0.12, 0.19, -0.12, 0.19, 0.12, -0.19, 0.12).p(0x3a78b8, -0.15, -0.08, 0.15, -0.08, 0.15, 0.08, -0.15, 0.08).l(0.025, W, 0, 0.12, -0.08, 0.21).l(0.025, W, 0, 0.12, 0.08, 0.21);
  else if (k === 'nap') q.l(0.045, W, -0.14, 0.12, 0.08, 0.12, -0.14, -0.12, 0.08, -0.12).l(0.03, W, 0.1, 0.19, 0.2, 0.19, 0.1, 0.07, 0.2, 0.07);
  else if (k === 'phone') q.p(W, -0.09, -0.19, 0.09, -0.19, 0.09, 0.19, -0.09, 0.19).p(0x3a78b8, -0.065, -0.1, 0.065, -0.1, 0.065, 0.13, -0.065, 0.13).c(0, -0.145, 0.022, INK);
  else if (k === 'tea') q.p(W, -0.14, 0.08, 0.08, 0.08, 0.05, -0.15, -0.11, -0.15).l(0.035, W, 0.07, 0.03, 0.15, 0.01, 0.13, -0.08, 0.06, -0.08).l(0.022, 0xc9d3e6, -0.07, 0.12, -0.04, 0.2).l(0.022, 0xc9d3e6, 0.02, 0.12, 0.05, 0.2);
  else if (k === 'fish') q.p(W, 0.2, 0.02, 0.06, 0.12, -0.08, 0.03, -0.19, 0.12, -0.19, -0.1, -0.08, -0.01, 0.06, -0.09).c(0.1, 0.035, 0.024, INK);
  else if (k === 'feed') q.l(0.06, W, -0.1, -0.08, 0.1, 0.08).c(-0.14, -0.06, 0.05, W).c(-0.08, -0.13, 0.05, W).c(0.14, 0.06, 0.05, W).c(0.08, 0.13, 0.05, W);
  else if (k === 'sick') q.c(0, 0.02, 0.17, 0x9fd36a).l(0.026, INK, -0.1, 0.1, -0.05, 0.05).l(0.026, INK, -0.1, 0.05, -0.05, 0.1).l(0.026, INK, 0.05, 0.1, 0.1, 0.05).l(0.026, INK, 0.05, 0.05, 0.1, 0.1).l(0.028, INK, -0.08, -0.06, -0.03, -0.03, 0.02, -0.07, 0.07, -0.03);
  else if (k === 'door') q.l(0.045, W, -0.14, -0.1, 0.12, 0.1).l(0.045, W, 0.12, 0.1, 0.12, -0.03).l(0.045, W, 0.12, 0.1, 0, 0.1).l(0.045, 0xffd34d, 0.14, -0.14, -0.1, -0.14);
}
