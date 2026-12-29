// Firing a gun: getting the eye to the sights, the kick, the round landing and whoever it hits. Added on to Play, like acts.js.
import * as THREE from 'three';
import { SQUAD, MOTHS } from '../data/units.js'; import { WEAPONS } from '../data/weapons.js';

// how each one feels. n: rounds in a close-up. gap: between rounds. kick: how hard it comes back. flash: how big the flame is. cam: how much the camera feels it. wide: how thick a round looks. case: the colour of the empty
const FEEL = {
  shotgun:  { n: 1, kick: 1.35, flash: 1.3, cam: 1, wide: 0.016, pellets: 9, heavy: 1, pump: 1, case: '#b3261f', big: 1.5 },
  rifle:    { n: 1, kick: 1.05, flash: 1.15, cam: 0.85, wide: 0.04, heavy: 1, case: '#c99a45', big: 1.25 },
  lmg:      { n: 9, gap: 0.075, kick: 0.42, flash: 0.95, cam: 0.34, wide: 0.026, case: '#c99a45' },
  smg:      { n: 5, gap: 0.066, kick: 0.32, flash: 0.62, cam: 0.24, wide: 0.02, case: '#c99a45' },
  pistols:  { n: 4, gap: 0.115, kick: 0.55, flash: 0.58, cam: 0.28, wide: 0.02, case: '#c99a45', twin: 1 },
  carbine:  { n: 3, gap: 0.082, kick: 0.48, flash: 0.82, cam: 0.4, wide: 0.026, case: '#c99a45' },
  launcher: { n: 3, gap: 0.17, kick: 0.85, flash: 0.9, cam: 0.6, wide: 0.05, case: '#7a35c9', slug: 1 },
};
const TINT = { doctor: '#ffe6d8', frog: '#c8ffa0', wasp: '#fff0a0', alien: '#ffc0e0', shark: '#eaf4ff', ghost: '#d9b8ff', lizard: '#a8d4ff' }, rnd = k => (Math.random() - 0.5) * 2 * k, V = new THREE.Vector3(), BIG = a => a.kind === 'lizard' ? 1.14 : 1;
const ends = (ev, k, id) => ev?.slice?.(k + 1, k + 4).some(o => (o.t === 'dead' || o.t === 'down') && o.id === id);

export const SHOOT = {
  gunTip(a, left) { const r = a.rig, g = r.d.gun; r.solve(0); a.g.updateMatrixWorld(true); return V.set(0, g ? 0.04 : 0.03, r.tipLen || 0.5).applyMatrix4((left && r.d.twin ? r.bone.gun2 : r.bone.gun).matrixWorld).toArray(); },
  // the empty, out of the side of it
  shell(a, c, left) { const g = a.rig.d.gun, b = left && a.rig.d.twin ? a.rig.bone.gun2 : a.rig.bone.gun; if (!g) return; const p = V.set(...g.eject).applyMatrix4(b.matrixWorld).toArray(), s = Math.sin(a.a), q = Math.cos(a.a), k = 1.1 + Math.random() * 0.7; this.fx.shell(p, [-q * k - s * 0.3 + rnd(0.2), 1.7 + Math.random() * 0.8, s * k - q * 0.3 + rnd(0.2)], c, a.y, c === '#c99a45' ? 0.7 : 1.15); this.wait(0.42 + Math.random() * 0.1).then(() => this.snd.tink()); },
  // one round leaves the gun
  bang(a, w, end, o = {}) {
    const F = o.F, left = F.twin && o.i % 2 === 1, dir = [Math.sin(a.a) * Math.cos(a.rig.goal.up || 0), Math.sin(a.rig.goal.up || 0), Math.cos(a.a) * Math.cos(a.rig.goal.up || 0)], from = this.gunTip(a, left); a.rig.fire(F.kick * (0.9 + Math.random() * 0.2), left); this.snd.shot(w.sound, o.i); this.fx.muzzle(from, dir, F.flash, F.slug ? '#a066ff' : a.kind === 'alien' ? '#ff5fb8' : '#ff8a2a', TINT[a.kind]); this.st.kick(F.cam); this.st.shake = Math.max(this.st.shake, F.cam * 0.07);
    this.rounds(from, end, a, F); if (F.pump) this.wait(0.3).then(() => { a.rig.pump(); this.snd.rack(); }).then(() => this.wait(0.13)).then(() => this.shell(a, F.case)); else if (!F.slug) this.shell(a, F.case, left);
  },
  rounds(from, end, a, F) { const n = F.pellets || 1; for (let q = 0; q < n; q++) this.fx.tracer(from, n > 1 ? end.map(v => v + rnd(0.3)) : end, TINT[a.kind] || '#ffe0a0', F.wide); },
  // a round goes in. dir: which way it was going. last: the one that counts
  land(t, p, dir, F, last, kill) {
    const moth = t.side === 'moth', k = F.heavy ? 1 : last ? 0.6 : 0.34; this.fx.hit(p, dir, (F.big || 0.8) * (last ? 1 : 0.7), moth ? '#ffb84a' : '#ffd9a0'); if (moth) this.fx.spray(p, dir, last ? (F.heavy ? 14 : 9) : 4); if (F.slug) this.fx.dust(p, 3, ['#4a3a66', '#7a5aa8', '#2c2636'], 0.1, 0.5); this.snd.thud(k);
    this.struck(t, dir, k * (last ? 1.15 : 0.8)); if (last && kill && t.rig.limbs && !t.curl) { t.fall(); t.rig.rag?.tick(0.07); } else t.rig.springs?.(0.03);   // the frame that's held is one where they're already moving
    if (last) { this.st.shake = Math.max(this.st.shake, F.heavy ? 0.16 : 0.1); this.stop1(F.heavy ? 0.07 : 0.05, kill ? [0.55, 0.36] : null); }
  },
  // the body takes it: the shoulders go back (or forward, if it came from behind), and the feet slide a bit
  struck(t, dir, k) { const j = t.rig.jolt, d = Math.hypot(dir[0], dir[2]) || 1, on = -(dir[0] * Math.sin(t.a) + dir[2] * Math.cos(t.a)) / d, heft = { atlas: 0.35, dread: 0.12, luna: 1.1, clutch: 0.2 }[t.kind] || 1; if (j) { j.vy += 11 * k * heft * (on >= 0 ? 0.35 + on * 0.65 : -0.35 + on * 0.65); j.vs += rnd(3) * k * heft; } else { t.pop = Math.max(t.pop, 0.25 * k * heft); if (t.rig.bones) t.rig.rear += 0.35 * k; } if (t.rig.pose && t.state === 'ok') t.rig.pose.hx -= 0.25 * k * on; (t.nudge ||= [0, 0]); t.nudge[0] += dir[0] / d * 0.09 * k * heft; t.nudge[1] += dir[2] / d * 0.09 * k * heft; },
  // everything holds still for an instant, then (for a kill) goes slow
  stop1(secs, then) { this.slowmo(0.03, secs); this.slowNext = then || null; },
  // what's behind them, for a round that misses: the first solid thing, or the ground
  behind(from, dir, far = 9) { const hit = this.lens.first(from, dir, far); if (hit) return hit; const y = from[1] + dir[1] * far; return y < 0.05 && dir[1] < 0 ? from.map((v, i) => v + dir[i] * (from[1] - 0.02) / -dir[1]) : from.map((v, i) => v + dir[i] * far); },
  duck(t) { if (!t.rig.pose || t.state !== 'ok' || t.kind === 'dread' || t.curl) return; const r = t.rig; r.speed = 20; r.set({ ...r.goal, aim: 0, hip: r.d.hip * 0.62, lean: 0.55, hx: 0.35, twist: rnd(0.4) }); this.wait(0.55).then(() => { if (t.state === 'ok' && !t.moving) t.rest(); }); },

  async on_shot(e, ev, k) {
    const a = this.of(e.from), t = this.of(e.to), squad = a.side === 'squad', key = (squad ? SQUAD : MOTHS)[a.kind].weapon, w = WEAPONS[key], F = FEEL[key], kill = ends(ev, k, t.id); this.show(a, true); a.fade = 1; const old = this.st.goal.dist;
    const lean = this.lean(a, t); a.aimAt(t.x, t.z); this.shift(a, lean?.a, 0.3); if (!e.reaction) this.shift(t, lean?.t, 0.3, 0.4); const ax = a.x + (lean?.a[0] || 0) * 0.6, az = a.z + (lean?.a[1] || 0) * 0.6, tx = t.x + (!e.reaction && lean?.t[0] || 0) * 0.4, tz = t.z + (!e.reaction && lean?.t[1] || 0) * 0.4, d = Math.hypot(ax - tx, az - tz) || 1, th = this.tall(t);
    if (a.rig.set) { a.rig.speed = squad ? 11 : 9; a.rig.free = !squad; a.rig.set(squad ? { ...this.aimPose(), up: Math.max(-0.5, Math.min(0.5, Math.atan2(t.y + th * 0.6 - a.y - 1.3, d))) } : { hL: [0.14, 0.3, 0.46], hR: [-0.14, 0.3, 0.46], lean: 0.05, hip: 0.6, wing: 0.55, fL: [0.13, 0.16], fR: [-0.13, -0.16] }); }
    // where the cameras go
    const S = [ax, a.y, az], T = [tx, t.y, tz], up = (p, y) => [p[0], p[1] + y, p[2]], pts = { S: up(S, 1.05), T: up(T, th * 0.62) }, label = squad ? [SQUAD[a.kind].callsign, w.name] : null, L = this.lens; let shot = null;
    if (squad && !e.more) { L.flip = Math.random() < 0.5 ? 1 : -1; const front = L.front(S, T, BIG(a), a.rig.tipLen), over = L.shoulder(S, T, th); shot = this.film([...(d < 3.2 && this.st.wide ? L.both(S, T, th) : []), ...(e.reaction || Math.random() < 0.4 ? [...over, ...front] : [...front, ...over])], pts, [a, t], label, [t]); }
    if (!shot) { const mx = (ax + tx) / 2, mz = (az + tz) / 2, narrow = innerWidth < innerHeight; this.st.speed = 6; this.st.look(squad ? mx * 0.4 + tx * 0.6 : mx, squad ? mz * 0.4 + tz * 0.6 : mz, { dist: Math.max(squad && kill ? 11 : 13, Math.min(old, d * (narrow ? 2.5 : 1.9) + 5)) }); } else { a.rig.face?.(a.rig.d.look || 'aim'); this.st.goal.x = tx; this.st.goal.z = tz; }
    const u = [(tx - ax) / d, 0, (tz - az) / d], chest = t.chest(), slant = (chest[1] - a.y - 1.25) / d, dir = [u[0], slant, u[2]], spot = () => chest.map((q, i) => q + rnd(i === 1 ? 0.14 : 0.09));
    // a miss: over a shoulder and into whatever's behind
    const side = Math.random() < 0.5 ? -1 : 1, off = () => { const s = side * (0.34 + Math.random() * 0.22), p = [chest[0] - u[2] * s, chest[1] + 0.12 + Math.random() * 0.3, chest[2] + u[0] * s]; return { by: p, end: this.behind(p, [u[0] - u[2] * side * 0.05, slant - 0.05, u[2] + u[0] * side * 0.05]) }; };
    const after = shot2 => { this.st.goal.dist = old; a.low = this.F.field.covers(Math.floor(a.x), Math.floor(a.z)).includes(1); if (lean) { const back = v => v && [-v[0], -v[1]]; this.wait(shot2 ? 0.5 : 0.1).then(() => { this.shift(a, back(lean.a), 0.3); if (!e.reaction && t.state === 'ok') this.shift(t, back(lean.t), 0.3, 0.4); }); } this.wait(squad ? (F.pump ? 0.75 : 0.5) : 0.35).then(() => { if (!a.moving && a.state === 'ok') { a.rest(); a.rig.face?.('calm'); } }); };
    t.push = [u[0], u[2]]; t.blow = F ? (F.heavy ? 1.6 : 0.95) : 0.7;
    if (!squad) { await this.wait(e.reaction || e.more ? 0.22 : 0.6); if (this.stop) return; await this.dusted(e, a, t, w, d, chest, off, kill); after(null); if (e.hit) return; await this.wait(0.4); return; }
    await this.wait(shot ? (e.reaction ? 0.36 : 0.62) : e.reaction || e.more ? 0.26 : 0.46); if (this.stop) return;
    if (shot && !e.reaction && e.hit && ev?.slice?.(k + 1, k + 4).some(o => o.t === 'hurt' && o.id === t.id && o.crit)) { this.snd.slam(); await this.wait(this.hud.glare(a.kind, this.rate)); this.hud.glare(); if (this.stop) return; }   // this is going to be a good one
    if (shot) this.st.tight(e.reaction ? 0.1 : 0.2); a.rig.speed = 16; await this.wait(shot && !e.reaction ? 0.2 : 0.06); if (this.stop) return;   // breathe out
    const one = F.n === 1, n = shot || one ? F.n : Math.min(F.n, 4), cut = e.hit && shot && shot.kind !== 'both', first = cut ? (one ? 1 : Math.ceil(n * 0.5)) : n, near = p => p.map((q, i) => q - dir[i] * Math.min(d * 0.8, 2.6)); let i = 0;
    for (; i < first; i++) {   // from where they're standing
      const last = i === n - 1, m = e.hit ? null : off(), p = m ? m.end : spot(); this.bang(a, w, p, { F, i }); const fly = Math.min(0.09, 0.02 + d * 0.005);
      if (!cut) { if (e.hit) { if (last) { await this.wait(fly); this.land(t, p, dir, F, true, kill); } else this.wait(fly).then(() => this.land(t, p, dir, F)); } else { if (!i) { this.wait(fly * 0.6).then(() => { this.duck(t); this.snd.miss(); }); } this.wait(fly).then(() => { this.fx.chip(p, dir, F.heavy ? 1.4 : 0.8); this.snd.chip(); }); } } if (!last) await this.wait(i === first - 1 ? 0.03 : F.gap); if (this.stop) return;
    }
    if (cut) {   // and where it lands, the moment it lands
      await this.wait(one ? 0.13 : 0.02); const all = L.hit(S, T, th, this.size(t)), there = this.film(kill ? [...all.map(s => ({ ...s, need: 'TL' })), ...all] : all, { ...pts, L: up(T, 0.25) }, [t], label); if (there) this.follow(there, t);
      if (one) { const p = spot(); this.rounds(near(p), p, a, F); await this.wait(there ? 0.034 : 0); this.land(t, p, dir, F, true, kill); }
      else for (; i < n; i++) { const last = i === n - 1, p = spot(); if (there) { this.rounds(near(p), p, a, F); this.snd.shot(w.sound, i, true); a.rig.fire(F.kick, F.twin && i % 2 === 1); } else this.bang(a, w, p, { F, i }); await this.wait(0.025); this.land(t, p, dir, F, last, kill); if (!last) await this.wait(Math.max(0.03, F.gap - 0.02)); if (this.stop) return; }
    }
    if (!e.hit) { await this.wait(0.12); this.hud.float(t, 'Miss', 'miss'); await this.wait(shot ? 0.7 : 0.4); } after(shot);
  },
  // the camera on somebody who's been hit goes with them if they fall
  follow(shot, t) { const at = [...shot.look], from = [t.x, t.z, t.y]; shot.look = () => { const h = t.rig.rag?.heart; if (h) { const q = 0.09; at[0] += (h[0] + shot.look0[0] - from[0] - at[0]) * q; at[2] += (h[2] + shot.look0[2] - from[1] - at[2]) * q; at[1] += (Math.max(h[1] + 0.12, 0.3 + t.y) - at[1]) * q; } return at; }; shot.look0 = [...at]; this.st.shot.look = shot.look; if (this.st.shot.to) this.st.shot.to = { ...this.st.shot.to, look: undefined }; },
  // what the Ants throw: a rolling cloud of dust, or silk
  async dusted(e, a, t, w, d, chest, off, kill) {
    const from = [a.x + Math.sin(a.a) * 0.45, a.chest()[1] + 0.12, a.z + Math.cos(a.a) * 0.45], m = e.hit ? null : off(), end = m ? m.by.map((v, i) => v + (i === 1 ? 0 : (v - from[i]) * 0.35)) : chest; this.snd.shot(w.sound); this.fx.flash(from, 0xffb347, 8); if (a.rig.jolt) a.rig.jolt.vy -= 5; if (m) this.wait(Math.min(0.4, d * 0.03)).then(() => this.duck(t));
    await this.tween(Math.min(0.55, 0.16 + d * 0.036), q => { for (let j = 0; j < 2; j++) { const s = Math.sin(q * 20 + j * 3) * 0.12, p = [0, 1, 2].map(z => from[z] + (end[z] - from[z]) * q + (z !== 1 ? s : Math.abs(s))); this.fx.sparks.add({ p, c: w.webs ? '#efe4ff' : j ? '#ffb347' : '#c77dff', s: 0.07, life: 0.35 }); this.fx.puffs.add({ p, v: [0, 0.2, 0], c: w.webs ? '#ffffff' : '#b8a89a', s: w.webs ? 0.05 : 0.07, life: w.webs ? 0.6 : 0.4, grow: true }); } });
    if (e.hit) { this.fx.hit(chest, [t.push[0], 0, t.push[1]], 0.8, w.webs ? '#ffffff' : '#ffb347'); if (!kill) this.fx.dust(chest, 6, w.webs ? ['#ffffff', '#e4dcf0'] : ['#cfc4b8', '#a89a94', '#c77dff'], 0.12, 0.4); this.struck(t, [t.push[0], 0, t.push[1]], 0.6); this.st.shake = Math.max(this.st.shake, 0.1); this.stop1(0.04); } else { this.hud.float(t, 'Miss', 'miss'); this.snd.miss(); }
  },
};
export { ends };
