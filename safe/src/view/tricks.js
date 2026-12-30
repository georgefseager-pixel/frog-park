// What the later Ants do that the first ones don't: burst, drop acid, sting, shove, turn a shell to you, vanish, scream. Added on to Play, like acts.js.
// Anything that lands a turn after it's been aimed is drawn on the ground by omens(), from the state of the fight, and stays there until it has happened.
import { T } from '../data/tuning.js';
const GREEN = '#a6e22e', GOO = ['#c8f04a', '#8fbf2a', '#5d7a1c'], LOUD = '#ffb347', SILK = ['#a7b0c4', '#dfe6f2', '#6f7a94'], rnd = k => (Math.random() - 0.5) * 2 * k;

export const TRICKS = {
  // not: somebody who isn't going to get to do theirs
  omens(not) {
    const M = this.hud.game?.marks; if (!M) return; M.drop(...Object.keys(M.parts).filter(n => n.startsWith('ringLob') || n.startsWith('ringCry')));
    for (const m of this.F.moths) { if (m.id === not || m.state !== 'ok') continue; if (m.lob) this.aimed(m.id, ...m.lob); if (m.wind) this.loud(m); }
  },
  aimed(id, x, z) { const M = this.hud.game?.marks; if (M) M.shade('ringLob' + id, x, z, T.acid, GREEN).beat = 5; },
  loud(m) { const M = this.hud.game?.marks; if (M) M.disc('ringCry' + m.id, m.x, m.z, T.scream, LOUD, M.y(m.x, m.z) - 0.05).beat = 9; },
  quiet(...names) { this.hud.game?.marks?.drop(...names); },
  // green stuff, thrown about. up: how high it goes
  goo(p, n, k = 1, up = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (0.6 + Math.random() * 2.6) * k; this.fx.puffs.add({ p: [p[0] + rnd(0.15), p[1] + rnd(0.15), p[2] + rnd(0.15)], v: [Math.cos(a) * v, (1 + Math.random() * 3.2) * up, Math.sin(a) * v], c: GOO[i % 3], s: 0.035 + Math.random() * 0.05, long: 0.02, life: 0.55 + Math.random() * 0.5, g: 9.5, floor: 0.03 }); } },
  // who's about to be hurt by it gets thrown the right way
  blown(ev, k, x, z, blow) { for (const q of ev.slice(k + 1)) { if (q.t !== 'hurt') continue; const o = this.of(q.id), d = Math.hypot(o.x - x, o.z - z) || 1; o.push = [(o.x - x) / d, (o.z - z) / d]; o.blow = blow; o.by = { blast: blow > 1 }; } },

  // it swells up, and there's nothing left. self: it did it on purpose, right next to somebody
  async swell(a, self) {
    a.state = 'dead'; a.dying = 0; const r = a.rig; if (self) { this.st.speed = 6; await this.cam(a.x, a.z, { slack: 1, dist: Math.min(14, this.st.goal.dist) }); this.snd.growl(a.kind); } else { this.hud.stamp(); if (a.kind !== 'blister') this.snd.death(a.kind); } this.hud.bars(); this.forget(a.id); this.omens(a.id); r.speed = 10; if (a.how?.up) r.set(a.how.up); const b = r.bone?.hips || r.tip, s0 = b.scale.x;
    await this.tween(self ? 0.55 : 0.3, k => { b.scale.setScalar(s0 * (1 + k * k * 0.34 + Math.sin(k * 60) * 0.03 * k)); }); b.scale.setScalar(s0 * 1.4);
  },
  async on_burst(e, ev, k) {
    const a = this.of(e.id), p = [a.x, a.y + 0.55 * (a.kind === 'blister' ? 1 : a.how?.tall || 1), a.z], on = [a.x, a.y, a.z]; this.snd.play('pop'); if (this.snd.c) this.snd.dip(0.45, 0.25); this.fx.flash(p, 0xc8f04a, 80); this.fx.ring(on, T.burst + 0.35, GREEN, 0.45); this.fx.ring(on, T.burst * 0.7, '#f4ffc8', 0.3); this.goo(p, 46, 1.5, 1.2); this.fx.ichor(p, 2); this.fx.dust(on, 16, ['#9ab04a', '#5a6a3a', '#7a6a86'], 0.2, 0.8); this.st.shake = Math.max(this.st.shake, 0.55); a.gone = true; a.lift = 0;
    this.blown(ev, k, a.x, a.z, 1.15); this.slowmo(0.2, 0.12); await this.wait(0.16); if (this.filmed) { await this.wait(0.35); await this.cutBack(0); }
  },

  // it puts its back end up, and there's a mark on the ground
  async on_lob(e) {
    const a = this.of(e.id), x = e.x + 0.5, z = e.z + 0.5; if (a.on) { await this.cam(a.x, a.z, { slack: 2.5 }); a.aimAt(x, z); a.rig.speed = 7; a.rig.set(a.how.up); this.snd.growl(a.kind, 0.8); await this.wait(0.5); }
    this.st.speed = 5; this.st.look(x, z, { dist: 16 }); await this.wait(0.3); this.aimed(a.id, e.x, e.z); this.snd.no(); for (const o of this.actors.values()) if (o.side === 'squad' && o.state === 'ok' && !o.moving && Math.hypot(o.x - x, o.z - z) < T.acid + 1) { o.pop = 0.2; if (o.rig.pose) o.rig.pose.hx -= 0.3; } await this.wait(0.65); this.st.speed = 7;
  },
  // and down it comes
  async on_acid(e, ev, k) {
    const a = this.of(e.id), to = [e.x + 0.5, this.floor(e.x, e.z), e.z + 0.5]; await this.cutBack(0.1); this.busyness = 0; if (a.on) { a.aimAt(to[0], to[2]); a.rig.speed = 24; a.rig.set(a.how.hit); }
    const from = [a.x, a.y + 1.05, a.z], d = Math.hypot(to[0] - a.x, to[2] - a.z), high = 2.6 + d * 0.22; this.snd.play('sting', { rate: 0.6, v: a.on ? 1 : 0.6 }); if (a.on) this.goo(from, 8, 0.5); this.st.speed = 5; this.st.look(to[0], to[2], { dist: 15 });
    await this.tween(0.5 + d * 0.016, q => { const p = [from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q + high * 4 * q * (1 - q), from[2] + (to[2] - from[2]) * q]; for (let i = 0; i < 2; i++) this.fx.puffs.add({ p: [p[0] + rnd(0.07), p[1] + rnd(0.07), p[2] + rnd(0.07)], v: [rnd(0.3), -0.3, rnd(0.3)], c: GOO[i], s: i ? 0.12 : 0.17, life: 0.26 }); this.fx.sparks.add({ p, c: '#e8ff9a', s: 0.12, life: 0.16 }); });
    this.quiet('ringLob' + e.id); this.snd.play('acid'); this.fx.flash([to[0], 0.8, to[2]], 0xa6e22e, 70); this.fx.ring(to, T.acid + 0.2, GREEN, 0.5); this.goo([to[0], to[1] + 0.2, to[2]], 40, 1.3); this.st.shake = Math.max(this.st.shake, 0.32); this.fizz(to, T.acid, 2.4); this.blown(ev, k, to[0], to[2], 0.8); await this.wait(0.25); a.rest();
  },
  // it goes on eating at the ground for a while
  fizz(at, r, secs) { let t = 0; this.tween(secs, (q, dt = 0.016) => { if ((t += dt) < 0.03) return; t = 0; const a = Math.random() * 7, d = Math.sqrt(Math.random()) * r; this.fx.puffs.add({ p: [at[0] + Math.cos(a) * d, at[1] + 0.05, at[2] + Math.sin(a) * d], v: [0, 0.5 + Math.random() * 0.6, 0], c: Math.random() < 0.5 ? '#d8f08a' : '#8a9a5a', s: (0.05 + Math.random() * 0.06) * (1 - q * 0.6), life: 0.6, grow: true }); }); },

  // poison, and having your ears rung
  async ail(e) {
    const a = this.of(e.id); if (e.what === 'venom') { a.venom = T.venomTurns; this.hud.float(a, 'Poisoned', 'ouch', 0.25); this.goo(a.chest(), 6, 0.35, 0.4); }
    else { a.daze = true; this.hud.float(a, 'Loses an action', 'ouch', 0.1); if (a.side === 'squad') this.suffer(a, 'ears'); else if (a.rig.pose) { a.rig.pose.hx += 0.5; a.rig.speed = 6; a.rig.set({ ...a.rig.goal, hx: 0.35, lean: 0.3 }); this.wait(1.3).then(() => { if (a.state === 'ok' && !a.moving && !a.firing) a.rest(); }); } a.rig.face?.('hurt'); this.wait(1.2).then(() => a.rig.face?.('calm')); }
    this.hud.bars(); await this.wait(0.2);
  },
  async on_venom(e) { const a = this.of(e.id); await this.cam(a.x, a.z, { slack: 5 }); a.hp = e.hp; a.venom = e.left; this.hud.float(a, '-1', 'ouch'); this.hud.float(a, 'Poison', 'miss', 0.15); this.hud.ouch(a.id); this.snd.squelch(); this.goo(a.chest(), 6, 0.35, 0.4); this.suffer(a, 'sick'); a.rig.face?.('hurt'); this.wait(0.7).then(() => a.rig.face?.('calm')); this.hud.bars(); await this.wait(0.45); },

  // knocked back, on their feet if they can manage it. by: a Stag
  async on_shove(e) {
    const a = this.of(e.id), by = this.of(e.by), [X, Z] = e.path.at(-1).map(v => v + 0.5), x = a.x, z = a.z, y = a.y, far = Math.hypot(X - x, Z - z), Y = this.floor(X - 0.5, Z - 0.5), r = a.rig; a.moving = true; a.snug = [0, 0]; a.aimAt(by.x, by.z); this.st.look(X, Z);
    if (far > 0.3) { this.snd.skid(a.kind, 5); if (a.side === 'moth') { if (r.set && r.goal) { r.speed = 18; r.set({ ...r.goal, lean: (r.goal.lean || 0) - 0.35, hx: 0.3 }); } } else if (r.set) { r.speed = 18; r.set({ ...r.goal, aim: 0, lean: -0.3, hx: 0.35, hip: r.d.hip * 0.8, fL: [0.19, 0.3], fR: [-0.19, 0.16] }); } let t = 0; await this.tween(0.16 + far * 0.13, (q, dt = 0.016) => { const s = 1 - (1 - q) ** 2; a.x = x + (X - x) * s; a.z = z + (Z - z) * s; a.y = y + (Y - y) * s; if ((t += dt) > 0.03) { t = 0; this.fx.dust([a.x, a.y, a.z], 2, undefined, 0.1, 0.4); } }); }
    else { this.snd.thud(1); this.st.shake = Math.max(this.st.shake, 0.3); this.fx.dust([x, y, z], 8, undefined, 0.14, 0.5); a.pop = 0.4; }   // nowhere to go
    [a.x, a.z, a.y] = [X, Z, Y]; a.tile = [Math.floor(X), Math.floor(Z)]; a.moving = false; this.see(e.vis); a.rest(); await this.wait(0.2);
  },
  // the shell comes round
  async on_face(e) { const a = this.of(e.id); a.face = e.way; if (!a.on) return; a.rest(); this.wait(0.12).then(() => { if (a.on) this.footfall(a); }); await this.wait(0.22); },

  // there one moment. Whatever it looked like it was standing in front of shows through it first
  async on_vanish(e) {
    const a = this.of(e.id); if (!a.on) { a.hid = true; return; } await this.cam(a.x, a.z, { slack: 3 }); a.hid = true; a.rig.speed = 6; a.rest(); this.snd.play('warp', { rate: 1.3, v: 0.6 }); await this.tween(0.6, k => { a.warp = k; if (Math.random() < 0.6) this.fx.sparks.add({ p: [a.x + rnd(0.4), a.y + Math.random() * 1.7, a.z + rnd(0.4)], v: [0, 0.4, 0], c: SILK[Math.floor(Math.random() * 3)], s: 0.045, life: 0.4 }); });
    a.on = false; a.fade = 0; a.warp = 0; this.hud.bars(); await this.wait(0.15);
  },
  async on_unhide(e) {
    const a = this.of(e.id), was = a.on && a.fade > 0.5; a.hid = false; if (a.later) { [a.x, a.z, a.y] = a.later; a.later = null; } this.forget(a.id); a.on = true; a.fade = 1; a.awake = true; const n = this.nearest(a); if (n) { a.aimAt(n.x, n.z); if (!was) a.a = a.face; } if (was) { a.rest(); return; }
    if (this.filmed) await this.cutBack(0); a.warp = 1; a.rig.snap?.(a.how.coil); await this.cam(a.x, a.z, { slack: 1.5, dist: Math.min(15, this.st.goal.dist) }); this.snd.play('draw', { v: 0.8 }); this.snd.growl(a.kind); a.rig.speed = 12; a.rig.set(a.how.up); this.st.shake = Math.max(this.st.shake, 0.14); await this.tween(0.28, k => { a.warp = 1 - k; this.fx.sparks.add({ p: [a.x + rnd(0.5), a.y + Math.random() * 1.8, a.z + rnd(0.5)], v: [0, 0.7, 0], c: SILK[Math.floor(Math.random() * 3)], s: 0.055, life: 0.35 }); }); a.warp = 0; this.hud.bars(); await this.wait(0.35); a.rest();
  },
  // something went past, about there
  async on_rustle(e) { const y = this.floor(e.x, e.z), at = [e.x + 0.5, y, e.z + 0.5]; await this.cam(at[0], at[2], { slack: 6 }); for (const o of this.actors.values()) if (o.side === 'squad' && o.state === 'ok' && !o.moving) o.aimAt(at[0], at[2]); for (let k = 0; k < 3; k++) { this.snd.play('skit', { rate: 0.9 + k * 0.1, v: 1.3 }); this.fx.dust([at[0] + k * 0.3 - 0.3, y, at[2] + rnd(0.3)], 4, undefined, 0.11, 0.45); this.fx.ring([at[0] + k * 0.3 - 0.3, y, at[2]], 0.55, '#8a93a8', 0.5); await this.wait(0.13); } await this.wait(0.35); },

  // winding itself up, for a whole turn
  async on_wind(e) { const a = this.of(e.id), m = this.F.unit(e.id); a.wind = 1; if (a.on) { await this.cam(a.x, a.z, { slack: 2.5, dist: 18 }); a.rig.speed = 5; a.rig.set(a.how.up); } this.snd.play('windup', { v: a.on ? 1 : 0.6 }); await this.wait(0.4); this.loud(m); this.hud.bars(); await this.wait(0.75); },
  async on_scream(e) {
    const a = this.of(e.id), at = [a.x, a.y, a.z]; a.wind = 0; this.st.speed = 5; this.st.look(a.x, a.z, { dist: 19 }); await this.wait(0.35); if (a.on) { a.rig.speed = 26; a.rig.set(a.how.hit); } this.snd.play('cicada', { v: a.on ? 1 : 0.75 }); if (this.snd.c) this.snd.dip(0.25, 1.4); this.quiet('ringCry' + e.id); this.st.kick?.(0.5); this.hud.jolt();
    for (let k = 0; k < 4; k++) { this.fx.ring(at, T.scream, k % 2 ? '#ffe2b0' : LOUD, 0.6); this.st.shake = Math.max(this.st.shake, 0.4 - k * 0.07); await this.wait(0.13); } a.rest(); await this.wait(0.2);
  },
};
