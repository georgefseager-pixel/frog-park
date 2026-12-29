// One of the squad being hurt: what it does to them, how they get over it, and a camera close enough to see it. Added on to Play, like acts.js.
// What happens depends on what hit them, which way it came from, how hard, and how they were standing (`takes` picks). They stay on their own tile
// and move with their own feet. A really hard one takes them off their feet, with the same falling over as anybody else (rag.js), and they get up again.
import * as THREE from 'three';
import { SQUAD } from '../data/units.js'; import { fits } from './gait.js';

// how each of them takes it. give: how far it moves them. quick: how soon they're over it
const TAKES = { rabbit: { give: 1, quick: 1.2 }, frog: { give: 1.1, quick: 0.95 }, wasp: { give: 1.15, quick: 1.25 }, shark: { give: 0.75, quick: 1.05 }, alien: { give: 1.1, quick: 1 }, ghost: { give: 1, quick: 1.05 }, lizard: { give: 0.7, quick: 0.9 }, doctor: { give: 0.95, quick: 0.95 } };
const LEGS = ['hip', 'fL', 'fR', 'fLy', 'fRy', 'kL', 'kR', 'own', 'tL', 'tR'], stance = r => Object.fromEntries(LEGS.map(k => [k, Array.isArray(r.goal[k]) ? [...r.goal[k]] : r.goal[k]])), rnd = k => (Math.random() - 0.5) * 2 * k;
const RIBS = [-0.03, 0.18, 0.16], LOW = { gun: [-0.18, 0.05, 0.17], gr: [0.95, 0.35, 0.15] };   // a hand to where it hurts, and the gun let down

// Every way of being hurt is a list of moments: how long, the pose, and { speed: how fast they get into it, hand: the left hand's off the gun, now: something that happens then, each: every frame of it }
// H: l and f are which way it pushed them, to their left and forwards. k: how hard. s: which foot goes, 1 left, -1 right. legs: how they were standing
const knocked = ({ l, f, s }, k) => ({ sway: 0.1 * k * l, back: 0.1 * k * f, lean: (f < 0 ? 0.36 : 0.5) * k * f, roll: -0.24 * k * l, hx: -f * 0.32 * k, hy: -l * 0.4 * k, twist: s * 0.4 * k, gun: [-0.2, 0.2, 0.1], gr: [0.1, 0.1, 0.5 * k], hL: [0.42, 0.3 + 0.08 * k, 0.02 - f * 0.1], ear: -f * 0.5 * k });
const feet = ({ l, f, s }, far, lift = 0, other = 0) => { const L = [0.13 + l * (s > 0 ? far : other), 0.05 + f * (s > 0 ? far : other)], R = [-0.13 + l * (s > 0 ? other : far), -0.05 + f * (s > 0 ? other : far)]; return { fL: [Math.max(0.05, L[0]), L[1]], fR: [Math.min(-0.05, R[0]), R[1]], [s > 0 ? 'fLy' : 'fRy']: lift }; };
const lurch = (H, k, foot) => [[0.08, { ...knocked(H, 1.1 * k), hip: 0.555, ...feet(H, 0) }, { speed: 34, hand: 1 }], [0.09, { ...knocked(H, k), hip: 0.52, back: 0.19 * k * H.f, sway: 0.19 * k * H.l, ...feet(H, 0.26 * k, 0.1) }, { speed: 26, hand: 1 }], [0.14, { ...knocked(H, 0.35 * k), hip: 0.46, back: 0.27 * k * H.f, sway: 0.25 * k * H.l, lean: 0.12 + 0.14 * H.f, ...feet(H, 0.46 * k, 0, 0.04) }, { speed: 21, hand: 1, now: foot }]];
const WAYS = {
  // hardly anything: it stings, they shake it off
  flinch: (H, P) => [[0.09, { ...H.legs, ...knocked(H, 0.75) }, { speed: 32, hand: 1 }], [0.24, { ...H.legs, ...LOW, hip: H.legs.hip * 0.93, lean: 0.24, hx: 0.3, hy: 0.35, back: 0.05 * H.f, hL: [0.1, 0.33, 0.13] }, { speed: 13, hand: 1 }], [0.12, { ...H.legs, ...P.hold, hip: H.legs.hip, hx: -0.06, hy: -0.2 }, { speed: 12 }]],
  // knocked back a step, and it takes a moment
  stagger: (H, P, foot) => [...lurch(H, 1, foot), [0.42, { ...LOW, hip: 0.49, back: 0.2 * H.f, sway: 0.16 * H.l, lean: 0.44, hx: 0.3, twist: -0.14, hL: RIBS, ...feet(H, 0.46, 0, 0.06) }, { speed: 11, hand: 1 }], [0.13, { ...LOW, hip: 0.54, back: 0.08 * H.f, lean: 0.26, hx: 0.05, hL: RIBS, ...feet(H, 0.2, 0.09) }, { speed: 14, hand: 1 }]],
  // there's a wall behind them
  slam: (H, P, foot, hit) => [[0.07, { ...knocked(H, 1), ...H.legs }, { speed: 34, hand: 1 }], [0.1, { ...knocked(H, 0.7), ...H.legs, hip: 0.54, back: 0.17 * H.f, sway: 0.15 * H.l, hx: -0.35 }, { speed: 30, hand: 1, now: hit }], [0.42, { ...LOW, hip: 0.4, back: 0.15 * H.f, sway: 0.12 * H.l, lean: 0.16, hx: 0.42, roll: -0.08 * H.l, fL: [0.15, 0.24], fR: [-0.14, 0.1], hL: RIBS }, { speed: 9, hand: 1 }]],
  // that was nearly it: down on one knee, breathing
  knee: (H, P, foot, hit) => { const K = { ...P.kneel(H.s), ...LOW, gun: [-0.2, 0.02, 0.2], hL: RIBS, back: 0.12 * H.f }; return [...lurch(H, 0.8, foot), [0.18, { ...K, hip: 0.32, lean: 0.52, hx: 0.42 }, { speed: 16, hand: 1, now: hit }], [0.95, { ...K, hip: 0.32, lean: 0.5, hx: 0.4 }, { speed: 9, hand: 1, each: (q, r) => { const b = Math.sin(q * 15); r.goal.lean = 0.5 + b * 0.055; r.goal.hx = 0.42 - b * 0.07 - q * 0.22; r.goal.hip = 0.32 + b * 0.008; } }], [0.3, { ...LOW, hip: 0.46, lean: 0.5, hx: -0.1, hL: [0.15, 0.02, 0.26], fL: [0.14, 0.2], fR: [-0.13, -0.2], roll: -0.06 * H.s }, { speed: 8, hand: 1 }]]; },
  // down on one knee in cover already: sat on their backside, a hand out behind, and back up to it
  rock: (H, P, foot, hit) => [[0.08, { ...H.legs, ...knocked(H, 0.8) }, { speed: 32, hand: 1 }], [0.26, H.f > 0.3 ? { ...H.legs, ...LOW, hip: 0.3, lean: 0.75, hx: -0.1, back: 0.1, hL: [0.16, 0.05, 0.36] } : { ...H.legs, ...LOW, hip: 0.21, back: -0.16, sway: 0.12 * H.l, lean: -0.24, hx: 0.34, roll: -0.12 * H.l, twist: 0.25, fL: [0.17, 0.3], fR: [-0.17, 0.24], kL: [0.22, 1, 0.5], kR: [-0.22, 1, 0.5], own: 0, hL: [0.34, 0.0, -0.24] }, { speed: 19, hand: 1, now: hit }], [0.24, { ...H.legs, ...LOW, hip: 0.29, lean: 0.1, hx: 0.3, hy: 0.3, hL: RIBS }, { speed: 11, hand: 1, each: (q, r) => { r.goal.hy = Math.sin(q * 11) * 0.3 * (1 - q); } }]],
  // something small has got them by the leg: kick it off
  leg: (H, P, foot, hit, boot) => { const e = H.s > 0 ? 'L' : 'R', x = 0.13 * H.s, Y = `f${e}y`, F = 'f' + e, O = H.s > 0 ? { fR: [-0.1, -0.06] } : { fL: [0.1, -0.06] }; return [[0.1, { ...knocked(H, 0.5), ...O, [F]: [x, -0.14], [Y]: 0.16, hip: 0.5, lean: 0.42, hx: 0.42, hL: [0.36, 0.22, 0.1] }, { speed: 30, hand: 1 }], [0.14, { ...LOW, ...O, [F]: [x, -0.2], [Y]: 0.3, hip: 0.56, lean: 0.34, hx: 0.42, roll: 0.08 * H.s, hL: [0.38, 0.3, 0] }, { speed: 20, hand: 1 }], [0.13, { ...LOW, ...O, [F]: [x, 0.5], [Y]: 0.2, hip: 0.57, back: -0.05, lean: -0.12, hx: 0.3, twist: -0.25 * H.s, hL: [0.36, 0.26, -0.1] }, { speed: 30, hand: 1, now: boot }], [0.13, { ...LOW, ...O, [F]: [x, 0.16], hip: 0.47, lean: 0.36, hx: 0.3, hL: [0.24, 0.16, 0.16] }, { speed: 26, hand: 1, now: foot }], [0.24, { ...LOW, hip: 0.52, lean: 0.3, hx: 0.4, hL: [0.12, -0.02, 0.22] }, { speed: 10, hand: 1 }]]; },
  // a faceful of dust
  choke: (H, P) => [[0.08, { ...H.legs, ...knocked(H, 0.6) }, { speed: 32, hand: 1 }], [0.2, { ...H.legs, ...LOW, hip: H.legs.hip * 0.92, lean: 0.16, hx: 0.2, hy: 0.55, twist: 0.3, back: 0.08 * H.f, hL: [-0.02, 0.46, 0.2] }, { speed: 17, hand: 1 }], [0.62, { ...H.legs, ...LOW, hip: H.legs.hip * 0.88, lean: 0.46, hx: 0.24, hy: 0.25, back: 0.06 * H.f, hL: [-0.01, 0.42, 0.19] }, { speed: 15, hand: 1, each: (q, r) => { const c = Math.max(0, Math.sin(q * 13)) ** 2; r.goal.lean = 0.36 + c * 0.4; r.goal.hx = 0.1 + c * 0.4; r.goal.hip = H.legs.hip * (0.9 - c * 0.08); } }]],
  // poison
  sick: (H, P) => [[0.4, { ...H.legs, ...LOW, hip: H.legs.hip * 0.86, lean: 0.62, hx: 0.36, hL: [-0.02, 0.06, 0.17] }, { speed: 10, hand: 1 }], [0.16, { ...H.legs, ...LOW, hip: H.legs.hip * 0.94, lean: 0.36, hx: 0.12, hL: RIBS }, { speed: 9, hand: 1 }]],
  // a scream, right in their ears
  ears: (H, P) => [[0.85, { ...H.legs, gun: [-0.14, -0.06, -0.23], gr: [-1.5, 0.5, 0], hip: H.legs.hip * 0.82, lean: 0.5, hx: 0.4, hL: [0.15, 0.5, 0.06], hR: [-0.15, 0.5, 0.06] }, { speed: 14, free: 1, each: (q, r) => { r.goal.roll = Math.sin(q * 60) * 0.03 * (1 - q); } }], [0.3, { ...H.legs, ...P.hold, hip: H.legs.hip * 0.94, lean: 0.3, hx: 0.2, sway: 0.05 }, { speed: 8 }]],
  // it missed, just
  dodge: (H, P, foot) => { const x = H.s; return [[0.17, { ...P.hold, gun: [-0.06, 0.27, 0.16], hip: 0.44, sway: 0.24 * x, lean: -0.12, roll: -0.3 * x, twist: -0.45 * x, hy: 0.3 * x, fL: [x > 0 ? 0.42 : 0.1, 0.04], fR: [x > 0 ? -0.1 : -0.42, -0.04], [x > 0 ? 'fLy' : 'fRy']: 0.05 }, { speed: 24 }], [0.22, { ...P.hold, gun: [-0.04, 0.26, 0.2], gr: [0.2, 0.4, 0], hip: 0.43, sway: 0.2 * x, lean: 0.2, fL: [x > 0 ? 0.42 : 0.12, 0.06], fR: [x > 0 ? -0.12 : -0.42, -0.06] }, { speed: 14, now: foot }]]; },
};
// how long everybody waits for it before the next thing happens. The rest of it goes on behind whatever that is
const HOLD = { flinch: 0.34, stagger: 0.78, slam: 0.66, knee: 1.35, rock: 0.62, leg: 0.68, choke: 0.72 };

export const OUCH = {
  // do these one after another, unless something more important happens to them. rest() leaves them alone until it's over
  async act(a, steps, quick = 1) {
    const n = a.acting = a.acts = (a.acts || 0) + 1, r = a.rig, twin = r.d.twin; for (const [secs, pose, o = {}] of steps) { if (a.acting !== n || this.stop) return false; r.speed = (o.speed || 12) * (0.6 + 0.4 * quick); r.freeL = !!o.hand && !twin; r.free = !!o.free; r.set(pose); o.now?.(); await this.tween(secs / quick, o.each && (q => { if (a.acting === n) o.each(q, r); })); }
    if (a.acting !== n || this.stop) return false; this.recover(a, 7); return true;
  },
  recover(a, speed) { a.acting = 0; if (a.state !== 'ok') return; a.rest(); if (speed) a.rig.speed = speed; },
  // which way that was, for them: l to their left, f forwards
  shoved(a, legs) { const [x, z] = a.push || [0, 0], d = Math.hypot(x, z), s = Math.sin(a.a), c = Math.cos(a.a), l = d ? (x * c - z * s) / d : rnd(0.4), f = d ? (x * s + z * c) / d : -0.9; return { l, f, s: Math.abs(l) > 0.45 ? Math.sign(l) : Math.random() < 0.5 ? 1 : -1, legs }; },
  // is there room to be knocked that way?
  space(a, far) { const [x, z] = a.push || [0, 0], p = [a.x, a.y + 0.75, a.z]; return !(x || z) || this.lens.clear(p, [p[0] + x * far, p[1], p[2] + z * far], 0.12); },
  takes(a, e) {
    const by = a.by || {}, low = e.hp <= a.max / 3, hard = e.crit || e.dmg >= 4 || (by.blast && e.dmg > 1); if (hard && a.y < 0.25 && !a.web && !a.wall) return 'floor'; if (low && !a.wall) return 'knee'; if (!this.space(a, 0.55)) return a.low ? 'rock' : 'slam'; if (a.low) return 'rock'; if (a.wall) return hard ? 'stagger' : by.dust ? 'choke' : 'flinch'; if (hard) return 'stagger'; if (by.dust && Math.random() < 0.75) return 'choke'; if (by.leg) return 'leg'; return e.dmg > 2 || (e.dmg > 1 && Math.random() < 0.4) ? 'stagger' : 'flinch';
  },
  // The camera on whoever's about to be hurt: the first time each of them is in a turn, and any time it matters. from: who's doing it
  peek(t, ev, k, from) {
    const h = ev?.slice?.(k + 1, k + 4).find(o => o.t === 'hurt' && o.id === t.id); if (!h || h.slain || t.side !== 'squad' || t.state !== 'ok' || this.filmed || !this.films || t.curl) return null; const more = ev.slice(k + 1).filter(o => o.t === 'hurt').slice(0, 2), big = h.crit || h.dmg >= 4 || h.hp <= t.max / 3; if (!from && more.length > 1 && more[1] === ev[ev.indexOf(more[0]) + 1]) return null;   // (more than one of them at once is better from above)
    const shown = this.shown ||= new Set(); if (shown.has(t.id) && !big) return null; const T = [t.x, t.y, t.z], [px, pz] = t.push || [0, 0], c = t.chest(), th = Math.max(1.1, c[1] - t.y + 0.55), way = px || pz ? Math.atan2(px, pz) : t.a + Math.PI, wide = this.st.wide, far = wide ? 3 : 2.5, near = from && Math.hypot(from.x - T[0], from.z - T[2]) < 3.4 ? [(from.x - T[0]) * 0.58, (from.z - T[2]) * 0.58, from.big] : null;
    // anywhere round them that shows their face, with whatever's doing it not in the way
    const round = (q, y) => { const at = (q, r, y) => [T[0] + Math.sin(q) * r, T[1] + y, T[2] + Math.cos(q) * r]; return { kind: 'hit', fov: wide ? 38 : 48, at: at(q, far, y), look: [T[0] + Math.sin(way) * 0.2, T[1] + th * 0.54, T[2] + Math.cos(way) * 0.2],   // (they're about to go that way)
      to: { at: at(q + 0.07, far * 0.9, y - 0.04) } }; }, all = []; for (let i = 0; i < 18; i++) { const q = i * Math.PI / 9, x = Math.sin(q), z = Math.cos(q), f = Math.cos(q - t.a); if (near) { const on = near[0] * x + near[1] * z; if (on > (near[2] ? -0.03 : 0) && (near[2] || Math.hypot(near[0] - x * on, near[1] - z * on) < 0.5)) continue; } const v = (f > 0 ? 1 - Math.abs(f - 0.68) : f * 0.6) + (1 - Math.abs(Math.cos(q - way))) * 0.25 + Math.random() * 0.2; all.push([round(q, 0.45 + th * 0.3), v], [round(q, 1.95), v - 0.75]); } all.sort((p, q) => q[1] - p[1]);
    const list = all.map(p => p[0]), shot = this.film([...['THKL', 'THK', 'TH'].flatMap(need => list.map(s => ({ ...s, need }))), ...list], { T: c, H: [c[0], t.y + th * 0.88, c[2]], K: [c[0], t.y + 0.28, c[2]], L: [t.x + Math.sin(way) * 0.7, t.y + 0.3, t.z + Math.cos(way) * 0.7] }, from ? [t, from] : [t], null, [t]); if (!shot) return null; shown.add(t.id); this.follow(shot, t); this.watched = { id: t.id, shot }; return shot;
  },

  async wounded(a, e, ev, k) {
    const next = ev[k + 1], again = next?.t === 'hurt' && this.of(next.id)?.side === 'squad' && next.id !== a.id; if (!this.filmed) this.peek(a, ev, k - 1); const p = a.chest(), w = TAKES[a.kind] || TAKES.frog, by = a.by || {}, on = a.push || [0, 0], dir = [on[0], 0.15, on[1]];
    this.fx.blood(p, dir, e.dmg); this.flecks(p, dir, a.kind, e.dmg); this.snd.hurt(); this.hud.jolt(); a.rig.face?.('hurt'); const n = a.sore = (a.sore || 0) + 1;
    if (a.curl || a.guard || e.held) { this.struck(a, dir, 0.6); (a.nudge ||= [0, 0]); a.nudge[0] += on[0] * 0.16; a.nudge[1] += on[1] * 0.16; this.fx.dust([a.x, a.y, a.z], 4, undefined, 0.09, 0.4); this.hud.bars(); await this.wait(again ? 0.08 : this.filmed ? 0.6 : 0.34); this.eased(a, n); return; }
    const way = a.acting && a.rig.rag ? null : this.takes(a, e), H = { ...this.shoved(a, stance(a.rig)), k: w.give }; if (Math.abs(a.rig.jolt.vy) < 3) this.struck(a, dir, 0.45); a.by = null; const q = w.quick * (this.filmed ? 0.92 : 1);
    const foot = () => { this.snd.step(a.kind); this.fx.dust([a.x + on[0] * 0.35, a.y, a.z + on[1] * 0.35], 3, undefined, 0.07, 0.4); }, hit = () => { this.snd.thud(0.7); this.st.shake = Math.max(this.st.shake, 0.12); this.fx.dust([a.x + on[0] * 0.2, a.y + 0.05, a.z + on[1] * 0.2], 6, undefined, 0.1, 0.5); };
    const boot = () => { const o = by.who; if (!o || o.state !== 'ok') return; (o.nudge ||= [0, 0]); o.nudge[0] -= on[0] * 0.5; o.nudge[1] -= on[1] * 0.5; o.rig.rear = (o.rig.rear || 0) + 0.8; o.pop = 0.3; this.wait(0.05).then(() => this.snd.thud(0.8)); this.fx.impact([a.x - on[0] * 0.45, a.y + 0.3, a.z - on[1] * 0.45], '#fff', 5); };   // whatever's on the end of it
    this.hud.bars(); let time = 0.3; if (way === 'floor') { const up = this.floored(a, w, on); (this.flat ||= []).push(up); time = 0; if (!again) await up; } else if (way) { this.act(a, WAYS[way]({ ...H, l: H.l * w.give, f: H.f * w.give }, { hold: this.hold, kneel: this.kneel }, foot, hit, boot), q); time = HOLD[way] / q; if (e.crit || e.dmg > 3 || way === 'knee') this.stop1(0.05, [0.55, 0.22]); }
    this.wait(Math.max(0.8, time)).then(() => this.eased(a, n)); await this.wait(again ? 0.07 : this.filmed ? time : time * 0.72);
  },
  eased(a, n) { if (a.sore === n && a.state === 'ok') a.rig.face?.('calm'); },
  // bits off their armour
  flecks(p, dir, kind, n) { for (let i = 0; i < 3 + n; i++) this.fx.puffs.add({ p: [p[0] + rnd(0.08), p[1] + rnd(0.1), p[2] + rnd(0.08)], v: [dir[0] * 1.6 + rnd(1.5), 1.2 + Math.random() * 1.8, dir[2] * 1.6 + rnd(1.5)], c: i % 3 ? ['#e8ecf6', '#5b6178'][i % 2] : SQUAD[kind].color, s: 0.018 + Math.random() * 0.02, life: 0.7, g: 9, floor: 0.02, spin: 9 }); },

  // Off their feet, and up again. The street is as solid to them as to anybody who falls
  async floored(a, w, on) {
    const n = a.acting = a.acts = (a.acts || 0) + 1, tile = this.tileOf(a), r = a.rig, live = () => a.acting === n && !this.stop && a.state === 'ok'; a.push = on; a.blow = 0.62 + 0.16 * w.give; a.fall(false, { up: 0.45, keep: true }); r.rag?.tick(0.05); this.stop1(0.06, [0.5, 0.3]); await this.wait(0.92 / w.quick + 0.12); if (!live()) return; this.snd.step(a.kind);
    const back = this.gather(a, tile), K = this.kneel(1), ground = [0.3, -0.24, 0.26]; r.speed = 9; r.free = false; r.freeL = !r.d.twin; r.set(back ? { ...LOW, hip: 0.17, back: -0.1, lean: 0.12, hx: 0.3, twist: 0.2, fL: [0.17, 0.34], fR: [-0.16, 0.42], kL: [0.25, 1, 0.4], kR: [-0.25, 1, 0.4], hL: [0.36, 0.02, -0.2] } : { ...K, ...LOW, hip: 0.27, lean: 0.98, hx: -0.35, back: -0.1, hL: ground }); await this.wait(0.36 / w.quick); if (!live()) return;
    r.set({ ...K, ...LOW, hip: 0.32, lean: 0.58, hx: 0.1, hL: ground }); this.home(a, tile); a.face = a.want ?? a.face; await this.wait(0.42 / w.quick); if (!live()) return; a.acting = 0; [a.x, a.z] = [tile[0] + 0.5, tile[1] + 0.5]; a.rest(); r.speed = 7; await this.wait(0.2);
  },
  // from however they landed to getting up, right there on the ground: the whole figure is moved to where the body is, and the body isn't. Says whether they're on their back
  gather(a, tile) {
    const r = a.rig, b = r.bone.hips, g = a.g, h = r.rag.heart; g.updateMatrixWorld(true); const W = b.matrixWorld.clone(), e = W.elements, back = e[9] > 0, X = tile[0] + 0.5, Z = tile[1] + 0.5, f = this.F.field, y = a.y, on = (x, z) => f.standAt(x, z) >= 0 && Math.abs(Math.max(0, f.standAt(x, z)) - y) < 0.3;
    for (const q of [0, 0.25, 0.5, 0.75, 1]) { const x = h[0] + (X - h[0]) * q, z = h[2] + (Z - h[2]) * q; if (q === 1 || (Math.hypot(x - X, z - Z) < 1.3 && fits(f, x, z, 0.2, on))) { a.x = x; a.z = z; break; } }
    const s = back ? -1 : 1; if (Math.hypot(e[4], e[6]) > 0.2) a.a = a.face = Math.atan2(e[4] * s, e[6] * s); a.snugged = [0, 0]; a.snug = [0, 0]; a.nudge = null; g.position.set(a.x, a.y, a.z); g.rotation.set(0, a.a, 0); g.updateMatrixWorld(true); new THREE.Matrix4().copy(r.tip.matrixWorld).invert().multiply(W).decompose(b.position, b.quaternion, new THREE.Vector3()); r.getUp(); return back;
  },
  // which tile is really theirs, wherever they've leant out to
  tileOf(a) { const t = a.tile; return t && Math.hypot(t[0] + 0.5 - a.x, t[1] + 0.5 - a.z) < 1.3 ? t : [Math.floor(a.x), Math.floor(a.z)]; },
  // a bite that misses
  sidestep(t) { if (t.side !== 'squad' || t.state !== 'ok' || t.curl || t.guard || t.firing || t.moving || t.wall || !t.rig.pose) return; if (t.low) return this.duck(t); const H = this.shoved(t, stance(t.rig)); this.act(t, WAYS.dodge(H, { hold: this.hold }, () => this.snd.step(t.kind)), 1.1); },
  // something else that isn't a hit: `sick` or `ears`
  suffer(a, what) { if (a.side !== 'squad' || a.state !== 'ok' || a.curl || a.guard || !a.rig.pose || a.rig.rag) return; this.act(a, WAYS[what](this.shoved(a, stance(a.rig)), { hold: this.hold }), 1); },
};
