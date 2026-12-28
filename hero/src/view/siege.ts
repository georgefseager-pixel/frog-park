import { Container, Graphics } from 'pixi.js';
import { beside } from '../sim/besiege';
import { clamp, lerp } from '../sim/geom';
import type { Breach, Level } from '../sim/level';
import { roomAt, type Guard, type World } from '../sim/sim';
import type { Rig } from '../sim/siege';
import { T } from '../sim/tuning';
import { pose, type Pose } from './figure';
import { Draw } from './furniture';
import { rungPose, walkPose } from './motion';
import type { Lent } from './pairs';
import { S } from './scale';
import { Motor } from './vehicles';
/** The van, the ladders and what the witness has to say about it. What any of it does is in the sim. */
export const ASSAULT = new Set(['raise', 'propped', 'toppled', 'dropped', 'pickup', 'van', 'raid', 'found', 'nicked', 'told', 'comeon', 'refuse', 'gotthem', 'bolted', 'clear', 'burst', 'rescued']);
const SAYS: Record<string, string[]> = {
  told: ['Here?', 'Behind this?', 'How long for?'], comeon: ['Coming.', 'Right behind you.', 'Wait for me.'], refuse: ['I\u2019m not going out there.', 'Out there? That\u2019s where they are.', 'I\u2019ll wait here.'], nicked: ['They\u2019ve shot me!', 'I\u2019m bleeding!'], rescued: ['Is that the police?', 'It took them long enough.', 'In here! We\u2019re in here!'], clear: ['Is that all of them?', 'Is it over?', 'Can I go home now?'], first: ['Is that them?', 'They\u2019re here!', 'Oh no.'],
  loved: ['You came!', 'Thank God. It\u2019s you.'], feared: ['Are you here for me?', 'Please don\u2019t hurt me.'], new: ['Who are you?', 'Did the police send you?'],
};
const VANS: [number, number][] = [[0x39415c, 0x272d42], [0x6b3a3f, 0x4a272b], [0x3f5a50, 0x2b3f38], [0x7d7666, 0x585246]];
const PEG = 0x8f9ab2, PALE = 0xc9d2e4, DARK = 0x4a546c;
/** Two rails and some rungs, from here to there; `n` is how much of it there is. */
function ladder(g: Graphics, x0: number, y0: number, x1: number, y1: number) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, w = 0.19, nx = -uy * w, ny = ux * w, P = (d: number, s: number): [number, number] => [(x0 + ux * d + nx * s) * S, (y0 + uy * d + ny * s) * S];
  for (let d = 0.22; d < L - 0.1; d += 0.34) g.moveTo(...P(d, -1)).lineTo(...P(d, 1)); g.stroke({ width: 4, color: PALE }); for (const s of [-1, 1]) g.moveTo(...P(-0.05, s)).lineTo(...P(L, s)); g.stroke({ width: 8, color: DARK, cap: 'round' }); for (const s of [-1, 1]) g.moveTo(...P(-0.05, s)).lineTo(...P(L, s)); g.stroke({ width: 4.5, color: PEG, cap: 'round' }); for (const s of [-1, 1]) g.circle(...P(0, s), 5).fill(0x1b2030);
}
/** A scaffold board, seen from the side. */
function board(g: Graphics, x0: number, y0: number, x1: number, y1: number) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / L) * 0.045, ny = ((x1 - x0) / L) * 0.045, up = ny < 0 ? -1 : 1, P = (k: number, s: number) => [(x0 + (x1 - x0) * k + nx * s * up) * S, (y0 + (y1 - y0) * k + ny * s * up) * S];
  g.poly([...P(0, -1), ...P(1, -1), ...P(1, 1.4), ...P(0, 1.4)]).fill(0xa9824f).stroke({ width: 2, color: 0x4b3620 }); g.poly([...P(0, -1), ...P(1, -1), ...P(1, -0.3), ...P(0, -0.3)]).fill(0xd2aa70); for (const k of [0, 1 - 0.18 / L]) g.poly([...P(k, -1.2), ...P(k + 0.18 / L, -1.2), ...P(k + 0.18 / L, 1.6), ...P(k, 1.6)]).fill(0x7c879e);
}
const FALL = T.gravity / 2;
const inQuad = (k: number) => k * k;
export class Assault {
  private vans: { m: Motor; at: number; wheel: number }[] = []; private fall: { from: number; t: number; hit: boolean }[] = []; private shook: number[] = []; private said = -99; private met = false; private lines = 0; /** How somebody without a gun gets a word in. */ say: (text: string) => void = () => {}; play: (n: string) => void = () => {};
  constructor(private lv: Level, private rides: Container) {}
  reset() { for (const v of this.vans) v.m.root.destroy({ children: true }); this.vans = []; this.fall = []; this.shook = []; this.said = -99; this.met = false; this.lines = 0; }
  private speak(k: string, t: number) { if (t - this.said < 1.6 && k !== 'nicked') return; this.said = t; const l = SAYS[k]; this.say(l[this.lines++ % l.length]); }
  event(w: World, n: string, x: number, y: number, v: number, g: number, o: Lent, t: number) {
    const s = this.lv.siege; if (!s) return; const b = s.ways[g] as Breach | undefined;
    if (n === 'propped') { this.shook[g] = 1; o.bits('dust', 10, x, y, 0, -0.4, 2.2, 0.12, 0.6); o.rock(0.03); }
    if (n === 'toppled' && b) { this.fall[g] = { from: 0, t: 0, hit: false }; o.shake(b.side * 0.1, 0.04); }
    if (n === 'dropped') o.bits('dust', 4, x, y, 0, -0.2, 1.4, 0.1, 0.5);
    if (n === 'bolted') o.bits('spark', 4, x, y, 0, -1, 1.6, 0.03, 0.25);
    if (n === 'nicked') o.bits('wet', 1, x, y, v * 2, -1, 0.5, 0.01, 0.1);
    if (n === 'raid' && v === 0) this.speak('first', t);
    if (n === 'clear' && w.hostages[0].st !== 'dead' && !w.siege?.safe) this.speak('clear', t);
    if (n in SAYS && n !== 'clear') this.speak(n, t);
  }
  /** Vans in the street, ladders on the wall, bars across the doors. Behind everybody. `P`: how much of the clock's running. */
  back(g: Graphics, w: World, dt: number, t: number, o: Lent | null) {
    const s = w.siege, L = this.lv.siege; if (!s || !L) return; if (!this.met && w.tick > 50) { this.met = true; if (s.n === 0) this.speak(w.mixed || w.rep === 0 ? 'new' : w.rep > 0 ? 'loved' : 'feared', t); }
    s.vans.forEach((q, i) => {
      if (!this.vans[i]) { const [a, b] = VANS[(i + this.lv.id.length + this.lv.id.charCodeAt(this.lv.id.length - 3)) % VANS.length], m = new Motor('van', a, b, i * 3 + 1).car(i * 3 + 1, ''); this.rides.addChild(m.root); this.vans[i] = { m, at: NaN, wheel: 0 }; }
      const c = this.vans[i], n = beside(this.lv, q.side), edge = q.side < 0 ? n.x1 : n.x0, f = -q.side, k = clamp(1 - q.t / 2, 0, 1), x = edge + f * (0.9 - 5.3 - q.n * 5.9) - f * k * k * 24, gone = Number.isNaN(c.at) ? 0 : (x - c.at) * f; c.at = x; c.wheel += gone / 0.38; c.m.root.position.set(x * S, 0); c.m.root.scale.set(f, 1); c.m.root.rotation = k > 0 && k < 0.28 ? f * 0.02 * Math.sin((k / 0.28) * Math.PI) : 0; c.m.live(t, dt, c.wheel, false, false, k > 0 && k < 0.4); if (q.t > 2.2) c.m.empty();
    }); for (let i = s.vans.length; i < this.vans.length; i++) this.vans[i].m.root.visible = false; for (let i = 0; i < s.vans.length; i++) this.vans[i].m.root.visible = true;
    s.rigs.forEach((r, i) => { const b = L.ways[i]; if (b.k !== 'door') this.rig(g, w, b, r, i, dt, t, o); });
    for (const l of w.k.locks) if (l.hand) { const d = this.lv.doors[l.i], j = Math.max(0, 1 - l.hp / 5) * 0.4, X = d.x + Math.sin(t * 70) * 0.02 * (l.hp < 4.9 && w.guards.some((q) => q.doorT > 0 && Math.abs(q.x - d.x) < 1) ? 1 : 0), D = new Draw(g); for (const y of [d.y - 0.62, d.y - 1.5]) { D.r(X - 0.3, y - 0.055, 0.6, 0.11, 0x2a3040).r(X - 0.28, y - 0.04, 0.56, 0.055, 0x9aa6bf).r(X - 0.23, y - 0.1, 0.08, 0.2, 0x59647c).r(X + 0.15, y - 0.1, 0.08, 0.2, 0x59647c); if (j > 0.08) D.l([X - 0.05, y - 0.05, X + 0.03, y + 0.01 + j * 0.1, X + 0.1, y - 0.04], 0.02, 0x1b2030); } }
  }
  private rig(g: Graphics, w: World, b: Breach, r: Rig, i: number, dt: number, t: number, o: Lent | null) {
    const plank = b.k === 'plank', L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), put = plank ? board : ladder, end = Math.atan2(b.y1 - b.y0, b.x1 - b.x0), n = beside(this.lv, b.side); if (r.st !== 3) delete this.fall[i]; if (this.shook[i] > 0) this.shook[i] = Math.max(0, this.shook[i] - dt * 3);
    if (r.st === 0) { if (!r.here) return; const by = r.by >= 0 ? w.guards[r.by] : null, half = Math.min(L * (plank ? 0.5 : 0.28), 2.4); if (by) { const x = by.x, y = by.y - 1.42 + Math.sin(t * 9) * 0.015; put(g, x - by.f * half, y + 0.06, x + by.f * half, y - 0.06); } else put(g, r.x - half, r.y - 0.06, r.x + half, r.y - 0.06); return; }
    if (r.st === 1) { // stood on its end, run out to its full length, and let go
      const k = clamp(r.t, 0, 1), out = plank ? 1 : lerp(0.5, 1, clamp(k / 0.6, 0, 1)), up = -Math.PI / 2 + b.side * (plank ? 0.12 : 0.34), to = plank ? (b.side < 0 ? end : end < 0 ? end : end - Math.PI * 2) : end, a = lerp(up, to, inQuad(clamp((k - 0.5) / 0.5, 0, 1))); put(g, b.x0, b.y0 - (plank ? 0.05 : 0), b.x0 + Math.cos(a) * L * out, b.y0 + Math.sin(a) * L * out); return;
    }
    if (r.st === 2) { const load = w.guards.reduce((m, q) => { const p = w.siege!.men[q.id]; return p?.ph === 'on' && p.way === i && p.t < 1 ? Math.max(m, Math.sin(p.t * Math.PI)) : m; }, 0), j = Math.sin(t * 60) * 0.03 * (this.shook[i] ?? 0); if (!plank) { put(g, b.x0, b.y0, b.x1 + j, b.y1 + j * 0.4); return; } const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2 + load * 0.07 + j; put(g, b.x0 + b.side * 0.45, b.y0 - 0.03, mx, my); put(g, mx, my, b.x1 - b.side * 0.35, b.y1 - 0.03); return; }
    const q = (this.fall[i] ??= { from: 0, t: 3, hit: true }); q.t += dt;
    if (plank) { const y = Math.min(FALL * q.t * q.t, 40), mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, floor = -0.08, a0 = Math.atan2(b.y1 - b.y0, b.x1 - b.x0), drop = floor - my, land = Math.sqrt(Math.max(0, drop) / FALL), k = clamp(q.t / land, 0, 1), a = a0 + (q.t < land ? b.side * 0.9 * Math.sin(k * Math.PI) : 0), H2 = Math.min(L / 2, Math.abs(n ? (b.side < 0 ? this.lv.building.x0 - n.x1 : n.x0 - this.lv.building.x1) : 9) / 2 - 0.1), cx = lerp(mx, (b.side < 0 ? (n.x1 + this.lv.building.x0) / 2 : (n.x0 + this.lv.building.x1) / 2), k), cy = Math.min(floor, my + y), A = lerp(a, a0 > 1 || a0 < -1 ? Math.PI : 0, k * k); if (q.t >= land && !q.hit) { q.hit = true; this.play('clatter'); o?.bits('dust', 16, cx, 0, 0, -0.8, 4, 0.16, 0.7); } put(g, cx - Math.cos(A) * H2, cy - Math.sin(A) * H2, cx + Math.cos(A) * H2, cy + Math.sin(A) * H2); return; }
    const room = Math.max(0.6, b.side < 0 ? b.x0 - n.x1 : n.x0 - b.x0), rest = room >= L ? 0.03 : Math.acos(clamp(room / L, 0, 1)), start = Math.abs(end + Math.PI / 2), TT = 0.95, k = clamp(q.t / TT, 0, 1), lean = lerp(-start, Math.PI / 2 - rest, inQuad(k)), over = q.t > TT ? Math.abs(Math.sin((q.t - TT) * 11)) * 0.09 * Math.exp(-(q.t - TT) * 5) : 0, a = -Math.PI / 2 + b.side * (lean - over); if (k >= 1 && !q.hit) { q.hit = true; this.play('clatter'); o?.bits('dust', 16, b.x0 + b.side * Math.min(L, room) * 0.7, 0, 0, -0.8, 4, 0.16, 0.7); } put(g, b.x0, b.y0 - 0.03, b.x0 + Math.cos(a) * L, b.y0 - 0.03 + Math.sin(a) * L);
  }
  /** Carrying it, putting it up and going up it. `h`: how far he is off the ground. */
  pose(w: World, e: Guard, ph: number, run: number, x: number, y: number, t: number): Pose | null {
    const s = w.siege, r = s?.men[e.id]; if (!s || !r || !this.lv.siege) return null; const b = this.lv.siege.ways[r.way], o = s.rigs[r.way];
    if (r.ph === 'on') { if (r.t >= 1) { const k = clamp(r.t - 1, 0, 1); return pose({ hip: [-0.05, lerp(0.62, 0.7, k)], neck: [0.22, 1.12], head: [0.32, 1.28], hl: [0.45, 0.98], hr: [0.5, 0.86], fl: [lerp(-0.25, -0.1, k), 0], fr: [0.34, lerp(0.42, 0.04, k)] }); } if (b.k === 'ladder') return rungPose(b.y0 - y); const k = Math.sin(t * 3 + e.id) * 0.1; return { ...walkPose(ph, run), hl: [-0.5, 1.3 + k], hr: [0.55, 1.3 - k] }; }
    if (o.by !== e.id) return null; if (o.st === 0) { const p = e.moving ? walkPose(ph, run) : pose(); return { ...p, hl: [-0.12, 1.5], hr: [0.26, 1.46] }; } if (o.st !== 1) return null; const k = Math.sin(clamp(o.t / 0.6, 0, 1) * 15) * 0.16; void x; return pose({ hip: [-0.08, 0.86], neck: [0.02, 1.4], head: [0.04, 1.58], hl: [0.2, 1.62 + k], hr: [0.26, 1.2 - k], fl: [-0.3, 0], fr: [0.24, 0] });
  }
  /** Up in the air with nothing under him but rungs. */
  aloft(w: World, e: Guard) { return w.siege?.men[e.id]?.ph === 'on'; }
  /** Inside, and who isn't. */
  indoors(w: World, x: number, y: number) { return roomAt(w.lv, x, y - 0.8) >= 0; }
}
