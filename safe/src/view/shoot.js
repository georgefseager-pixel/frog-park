// Firing a gun: getting the eye to the sights, the kick, the round landing and whoever it hits. Added on to Play, like acts.js.
import * as THREE from 'three';
import { SQUAD, MOTHS } from '../data/units.js'; import { WEAPONS } from '../data/weapons.js'; import { fits, ease } from './gait.js';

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
    this.struck(t, dir, k * (last ? 1.15 : 0.8)); if (last && kill && t.rig.limbs && !t.curl && t.kind !== 'blister') { t.fall(); t.rig.rag?.tick(0.07); } else t.rig.springs?.(0.03);   // the frame that's held is one where they're already moving
    if (last) { this.st.shake = Math.max(this.st.shake, F.heavy ? 0.16 : 0.1); this.stop1(F.heavy ? 0.07 : 0.05, kill ? [0.55, 0.36] : null); }
  },
  // the body takes it: the shoulders go back (or forward, if it came from behind), and the feet slide a bit
  struck(t, dir, k) { const j = t.rig.jolt, d = Math.hypot(dir[0], dir[2]) || 1, on = -(dir[0] * Math.sin(t.a) + dir[2] * Math.cos(t.a)) / d, heft = t.how?.heft || { dread: 0.12, clutch: 0.2 }[t.kind] || 1; if (j) { j.vy += 11 * k * heft * (on >= 0 ? 0.35 + on * 0.65 : -0.35 + on * 0.65); j.vs += rnd(3) * k * heft; } else { t.pop = Math.max(t.pop, 0.25 * k * heft); if (t.rig.bones) t.rig.rear += 0.35 * k; t.rig.flinch?.(k); } if (t.rig.pose && t.state === 'ok') t.rig.pose.hx -= 0.25 * k * on; (t.nudge ||= [0, 0]); t.nudge[0] += dir[0] / d * 0.09 * k * heft; t.nudge[1] += dir[2] / d * 0.09 * k * heft; },
  // everything holds still for an instant, then (for a kill) goes slow
  stop1(secs, then) { this.slowmo(0.03, secs); this.slowNext = then || null; },
  // what's behind them, for a round that misses: the first solid thing, or the ground
  behind(from, dir, far = 9) { const hit = this.lens.first(from, dir, far); if (hit) return hit; const y = from[1] + dir[1] * far; return y < 0.05 && dir[1] < 0 ? from.map((v, i) => v + dir[i] * (from[1] - 0.02) / -dir[1]) : from.map((v, i) => v + dir[i] * far); },
  stopped(a, b) { const v = b.map((q, i) => q - a[i]); return this.lens.first(a, v, Math.hypot(...v)) || b; },
  duck(t) { if (!t.rig.pose || t.state !== 'ok' || t.kind === 'dread' || t.curl || t.firing || t.moving || t.acting) return; const r = t.rig; r.speed = 20; r.set({ ...r.goal, aim: 0, hip: r.d.hip * 0.62, lean: 0.55, hx: 0.35, twist: rnd(0.4) }); this.wait(0.55).then(() => { if (t.state === 'ok' && !t.moving && !t.firing) t.rest(); }); },

  // Somewhere to fire from with nothing in the way. The rules say who can be shot at from which tile; this finds where in that tile, or just out round the side of what they're behind, there's really a clear line, and which part of the target it goes to.
  // As little as possible has to move. If it takes both of them, the target is caught looking out. `still`: the target can't move
  clean(a, t, still) {
    const f = this.F.field, L = this.lens, tile = o => [Math.floor(o.x), Math.floor(o.z)], A = tile(a), B = tile(t), eye = a.y + (a.side === 'squad' ? 1.27 * BIG(a) : a.chest()[1] - a.y + 0.12), th = this.tall(t), dx = B[0] - A[0], dz = B[1] - A[1], d = Math.hypot(dx, dz) || 1, r = [-dz / d, dx / d];
    const spots = (T, y, far) => { const c = [T[0] + 0.5, T[1] + 0.5], on = (x, z) => f.standAt(x, z) >= 0 && Math.abs(Math.max(0, f.standAt(x, z)) - y) < 0.3, o = [[...c, 0]], add = (x, z, k) => { if (fits(f, c[0] + x, c[1] + z, 0.16, on)) o.push([c[0] + x, c[1] + z, k]); }; for (const s of [1, -1]) for (const k of [0.2, 0.33]) add(r[0] * s * k, r[1] * s * k, k); for (let i = 0; i < 8; i++) add(Math.cos(i * 0.785) * 0.42, Math.sin(i * 0.785) * 0.42, 0.5); for (const [x, z] of f.leans(...T).slice(1)) for (const k of far) { add((x - T[0]) * k, (z - T[1]) * k, k); if (k > 0.7) for (const j of [0.22, -0.22]) add((x - T[0]) * k + (z - T[1]) * j, (z - T[1]) * k + (x - T[0]) * j, k + 0.05); } return o; };
    const from = spots(A, a.y, [0.45, 0.6, 0.78, 0.98]), to = still || t.side === 'item' || t.kind === 'clutch' || t.kind === 'dread' ? [[t.x, t.z, 0]] : spots(B, t.y, [0.4, 0.6, 0.8, 0.98]), chest = t.chest()[1] - t.y, marks = t.kind === 'grub' ? [[chest, 0], [0.55, 0.04, 1, 0.24], [0.72, 0.07, 1.6, 0.22], [0.86, 0.12, 2, 0.18]] : [[chest, 0], [Math.min(th * 0.78, chest + 0.2), 0.03], [th * 0.9, 0.08]], all = [];
    for (const p of from) for (const q of to) for (const m of marks) all.push({ a: p, t: m[3] ? [q[0] - (q[0] - p[0]) * m[3] / Math.hypot(q[0] - p[0], q[1] - p[1]), q[1] - (q[1] - p[1]) * m[3] / Math.hypot(q[0] - p[0], q[1] - p[1])] : q, at: q, h: m[0], rear: m[2] || 0, cost: p[2] + q[2] * 1.3 + m[1] }); all.sort((p, q) => p.cost - q.cost); const crowd = [...this.actors.values()].filter(o => o !== a && o !== t && o.on && o.state === 'ok' && o.side !== 'item').map(o => [o.x, o.z]), past = c => crowd.some(([x, z]) => { const ux = c.t[0] - c.a[0], uz = c.t[1] - c.a[1], q = ((x - c.a[0]) * ux + (z - c.a[1]) * uz) / (ux * ux + uz * uz || 1); return q > 0.05 && q < 0.95 && Math.hypot(c.a[0] + ux * q - x, c.a[1] + uz * q - z) < 0.26; });
    const clear = c => { const p = [c.a[0], eye, c.a[1]], q = [c.t[0], t.y + c.h, c.t[1]]; return L.clear(p, q, 0) && [0.07, -0.07].every(s => L.clear([p[0] + r[0] * s, p[1] - 0.09, p[2] + r[1] * s], [q[0] + r[0] * s, q[1], q[2] + r[1] * s], 0)); }; let good = null; for (const c of all) { if (good && c.cost > good.cost + 0.45) break; if (good && past(c)) continue; if (!clear(c)) continue; if (!past(c)) { good = c; break; } good ||= c; }
    // dust and silk are thrown, so they can go over the top of something
    if (!good && a.side !== 'squad') for (const arc of [0.5, 0.9, 1.4]) { const c = all[0], at = q => [c.a[0] + (c.t[0] - c.a[0]) * q, eye + (t.y + c.h - eye) * q + arc * 4 * q * (1 - q), c.a[1] + (c.t[1] - c.a[1]) * q]; if ([0, 1, 2, 3, 4, 5, 6, 7].every(q => L.clear(at(q / 8), at((q + 1) / 8), 0))) return { ...c, arc, ok: true, eye }; }
    return { ...(good || all[0]), ok: !!good, eye };
  },
  // a step to one side, with their feet: one goes, then the other
  step(a, x, z, dur = 0.3) {
    const X = a.x, Z = a.z, n = a.steps = (a.steps || 0) + 1; if (Math.hypot(x - X, z - Z) < 0.02) return; const r = a.rig, walks = r.limbs && r.pose && !r.rag && a.kind !== 'dread' && a.kind !== 'luna' && !a.how?.hover && !a.how?.crawl, sx = r.fit?.wide || 1, sz = r.fit?.hip || 1, out = (p, x0, z0) => { const s = Math.sin(a.a), c = Math.cos(a.a); return [x0 + c * p[0] * sx + s * p[1] * sz, z0 - s * p[0] * sx + c * p[1] * sz]; }, back = (p, x0, z0) => { const s = Math.sin(a.a), c = Math.cos(a.a), u = p[0] - x0, v = p[1] - z0; return [(c * u - s * v) / sx, (s * u + c * v) / sz]; };
    let G = null, end; const from = walks && [out(r.pose.fL, X, Z), out(r.pose.fR, X, Z)], first = walks && (from[0][0] - from[1][0]) * (x - X) + (from[0][1] - from[1][1]) * (z - Z) > 0 ? 0 : 1;
    return this.tween(dur, q => {
      if (a.steps !== n || a.moving || a.state !== 'ok') return; const k = ease(q); a.x = X + (x - X) * k; a.z = Z + (z - Z) * k; if (!walks) return; if (r.goal !== G) { G = r.goal; end = [[...G.fL], [...G.fR]]; } if (q >= 1) { G.fL = end[0]; G.fR = end[1]; G.fLy = G.fRy = 0; return; }
      ['fL', 'fR'].forEach((name, i) => { const w = ease(Math.max(0, Math.min(1, i === first ? q / 0.62 : (q - 0.38) / 0.62))), to = out(end[i], x, z), at = back([from[i][0] + (to[0] - from[i][0]) * w, from[i][1] + (to[1] - from[i][1]) * w], a.x, a.z); G[name] = at; r.pose[name] = [...at]; G[name + 'y'] = r.pose[name + 'y'] = Math.sin(w * Math.PI) * 0.1; });
    });
  },
  home(a, t = this.tileOf(a)) { if (a.state === 'ok' && !a.moving) this.step(a, t[0] + 0.5, t[1] + 0.5, 0.32); },

  async on_shot(e, ev, k) {
    const a = this.of(e.from), t = this.of(e.to), squad = a.side === 'squad', key = (squad ? SQUAD : MOTHS)[a.kind].weapon, w = WEAPONS[key], F = FEEL[key], kill = ends(ev, k, t.id); this.show(a, true); a.fade = 1; a.acting = 0; if (squad) a.rig.freeL = false; a.firing = (a.firing || 0) + 1; const old = this.st.goal.dist;
    const A0 = [Math.floor(a.x) + 0.5, Math.floor(a.z) + 0.5], T0 = this.tileOf(t).map(v => v + 0.5), C = this.clean(a, t, e.reaction || t.moving || t.state !== 'ok'), [ax, az] = C.a, [tx, tz] = C.at; a.aimed = C; a.snug = [0, 0]; if (t.state === 'ok') t.snug = [0, 0]; a.face = Math.atan2(tx - ax, tz - az); this.step(a, ax, az); if (Math.hypot(tx - t.x, tz - t.z) > 0.02) this.step(t, tx, tz); if (C.rear && t.rig) { t.rig.want = C.rear; t.aimAt(ax, az); } else if (C.h > t.chest()[1] - t.y + 0.05 && t.rig.set && t.state === 'ok' && !t.curl) { t.rig.speed = 9; t.rig.set({ ...t.rig.goal, hip: t.rig.d.hip * 0.92 }); } const d = Math.hypot(ax - tx, az - tz) || 1, th = this.tall(t);
    if (a.rig.set) { a.rig.speed = squad ? 11 : 9; a.rig.free = !squad; a.rig.set(squad ? { ...this.aimPose(), up: Math.max(-0.5, Math.min(0.5, Math.atan2(t.y + C.h - C.eye, d))) } : a.how.up); }
    // where the cameras go
    const S = [ax, a.y, az], T = [tx, t.y, tz], up = (p, y) => [p[0], p[1] + y, p[2]], pts = { S: up(S, 1.05), T: up(T, th * 0.62) }, label = squad ? [SQUAD[a.kind].callsign, w.name] : null, L = this.lens; let shot = null;
    if (squad && !e.more) { L.flip = Math.random() < 0.5 ? 1 : -1; const front = L.front(S, T, BIG(a), a.rig.tipLen), over = L.shoulder(S, T, th); shot = this.film([...(d < 3.2 && this.st.wide ? L.both(S, T, th) : []), ...(e.reaction || Math.random() < 0.4 ? [...over, ...front] : [...front, ...over])], pts, [a, t], label, [t]); }
    if (!shot) { const mx = (ax + tx) / 2, mz = (az + tz) / 2, narrow = innerWidth < innerHeight; this.st.speed = 6; this.st.look(squad ? mx * 0.4 + tx * 0.6 : mx, squad ? mz * 0.4 + tz * 0.6 : mz, { dist: Math.max(squad && kill ? 11 : 13, Math.min(old, d * (narrow ? 2.5 : 1.9) + 5)) }); } else { a.rig.face?.(a.rig.d.look || 'aim'); this.st.goal.x = tx; this.st.goal.z = tz; }
    const u = [(tx - ax) / d, 0, (tz - az) / d], chest = [C.t[0], t.y + C.h, C.t[1]], slant = (chest[1] - C.eye) / d, dir = [u[0], slant, u[2]], spot = () => { for (let n = 0; n < 4; n++) { const p = chest.map((q, i) => q + rnd(i === 1 ? 0.14 : 0.09)); if (this.lens.clear([ax, C.eye - 0.06, az], p, -0.05)) return p; } return chest; };
    // a miss: over a shoulder and into whatever's behind
    const side = Math.random() < 0.5 ? -1 : 1, off = () => { const s = side * (0.34 + Math.random() * 0.22), p = [chest[0] - u[2] * s, chest[1] + 0.12 + Math.random() * 0.3, chest[2] + u[0] * s]; const o = [ax, C.eye, az], v = p.map((q, i) => q - o[i]); return { by: p, end: this.behind(o, v.map(q => q / Math.hypot(...v)), Math.hypot(...v) + 9) }; };   // whatever it meets first stops it
    const after = shot2 => { this.st.goal.dist = old; const n = a.steps, m = t.steps; a.aimed = null; this.wait(shot2 ? 0.5 : 0.1).then(() => { if (a.steps === n && Math.hypot(a.x - A0[0], a.z - A0[1]) < 1.2) this.home(a); if (t.steps === m && !e.reaction && Math.hypot(t.x - T0[0], t.z - T0[1]) < 1.2) this.home(t); if (C.rear && t.state === 'ok') t.rig.want = 0; }); this.wait(squad ? (F.pump ? 0.75 : 0.5) : 0.35).then(() => { a.firing--; if (!a.firing && !a.moving && a.state === 'ok') { a.rest(); a.rig.face?.('calm'); } }); };
    t.push = [u[0], u[2]]; t.blow = F ? (F.heavy ? 1.6 : 0.95) : 0.7;
    if (!squad) { await this.wait(e.reaction || e.more ? 0.22 : 0.6); if (this.stop) return; await this.dusted(e, a, t, w, d, chest, off, kill, C.arc || 0, () => this.peek(t, ev, k, a)); after(null); if (e.hit) return; await this.wait(0.4); return; }
    await this.wait(shot ? (e.reaction ? 0.36 : 0.62) : e.reaction || e.more ? 0.26 : 0.46); if (this.stop) return;
    if (shot && !e.reaction && e.hit && ev?.slice?.(k + 1, k + 4).some(o => o.t === 'hurt' && o.id === t.id && o.crit)) { this.snd.slam(); await this.wait(this.hud.glare(a.kind, this.rate)); this.hud.glare(); if (this.stop) return; }   // this is going to be a good one
    if (shot) this.st.tight(e.reaction ? 0.1 : 0.2); a.rig.speed = 16; await this.wait(shot && !e.reaction ? 0.2 : 0.06); if (this.stop) return;   // breathe out
    const one = F.n === 1, n = shot || one ? F.n : Math.min(F.n, 4), cut = e.hit && shot && shot.kind !== 'both', first = cut ? (one ? 1 : Math.ceil(n * 0.5)) : n, near = p => p.map((q, i) => q - dir[i] * Math.min(d * 0.8, 2.6)); let i = 0;
    for (; i < first; i++) {   // from where they're standing
      const last = i === n - 1, m = e.hit ? null : off(), p = m ? m.end : spot(); if (last && !cut) this.shout(ev, k); this.bang(a, w, p, { F, i }); const fly = Math.min(0.09, 0.02 + d * 0.005);
      if (!cut) { if (e.hit) { if (last) { await this.wait(fly); this.land(t, p, dir, F, true, kill); } else this.wait(fly).then(() => this.land(t, p, dir, F)); } else { if (!i) { this.wait(fly * 0.6).then(() => { this.duck(t); this.snd.miss(); }); } this.wait(fly).then(() => { this.fx.chip(p, dir, F.heavy ? 1.4 : 0.8); this.snd.chip(); }); } } if (!last) await this.wait(i === first - 1 ? 0.03 : F.gap); if (this.stop) return;
    }
    if (cut) {   // and where it lands, the moment it lands
      this.shout(ev, k); await this.wait(one ? 0.13 : 0.02); const all = L.hit(S, T, th, this.size(t)), there = this.film(kill ? [...all.map(s => ({ ...s, need: 'TL' })), ...all] : all, { ...pts, L: up(T, 0.25) }, [t], label); if (there) this.follow(there, t);
      if (one) { const p = spot(); this.rounds(near(p), p, a, F); await this.wait(there ? 0.034 : 0); this.land(t, p, dir, F, true, kill); }
      else for (; i < n; i++) { const last = i === n - 1, p = spot(); if (there) { this.rounds(near(p), p, a, F); this.snd.shot(w.sound, i, true); a.rig.fire(F.kick, F.twin && i % 2 === 1); } else this.bang(a, w, p, { F, i }); await this.wait(0.025); this.land(t, p, dir, F, last, kill); if (!last) await this.wait(Math.max(0.03, F.gap - 0.02)); if (this.stop) return; }
    }
    if (!e.hit) { await this.wait(0.12); this.hud.float(t, 'Miss', 'miss'); await this.wait(shot ? 0.7 : 0.4); } after(shot);
  },
  // whatever they've got to say about a critical goes out with the shot, so the first word comes in as it lands: a radio takes a moment to open
  shout(ev, k) { for (let j = k + 1; j < (ev?.length || 0) && ev[j].t !== 'shot'; j++) if (ev[j].t === 'talk' && ev[j].key === 'crit' && !this.had.has(ev[j])) { this.had.add(ev[j]); return this.on_talk(ev[j]); } },
  // the camera on somebody who's been hit goes with them if they fall
  follow(shot, t) { const at = [...shot.look], from = [t.x, t.z, t.y]; let fell = false; shot.look = () => { const h = t.rig.rag?.heart; if (!h && fell) { const q = 0.07; at[0] += (t.x + shot.look0[0] - from[0] - at[0]) * q; at[1] += (shot.look0[1] - at[1]) * q; at[2] += (t.z + shot.look0[2] - from[1] - at[2]) * q; } if (h) { fell = true; const q = 0.09; at[0] += (h[0] + shot.look0[0] - from[0] - at[0]) * q; at[2] += (h[2] + shot.look0[2] - from[1] - at[2]) * q; at[1] += (Math.max(h[1] + 0.12, 0.3 + t.y) - at[1]) * q; } return at; }; shot.look0 = [...at]; this.st.shot.look = shot.look; if (this.st.shot.to) this.st.shot.to = { ...this.st.shot.to, look: undefined }; },
  // what the Ants throw: a rolling cloud of dust, or silk
  async dusted(e, a, t, w, d, chest, off, kill, arc, near) {
    t.by = { dust: !w.venom && !w.webs }; let cut = !e.hit; const close = q => { if (!cut && q > 0.7) { cut = true; near(); } };
    const from = [a.x + Math.sin(a.a) * 0.45, a.chest()[1] + (w.venom ? -0.25 : 0.12), a.z + Math.cos(a.a) * 0.45], m = e.hit ? null : off(), end = m && !arc ? this.stopped(from, m.by.map((v, i) => v + (i === 1 ? 0 : (v - from[i]) * 0.35))) : m ? m.by : chest; this.snd.shot(w.sound); this.fx.flash(from, 0xffb347, 8); if (a.how) { a.rig.speed = 22; a.rig.set(a.how.hit); } if (a.rig.jolt) a.rig.jolt.vy -= 5; if (m) this.wait(Math.min(0.4, d * 0.03)).then(() => this.duck(t));
    if (w.venom) await this.tween(Math.min(0.3, 0.07 + d * 0.018), q => { close(q); const at = k => from.map((v, i) => v + (end[i] - v) * k); const p = at(q), o = at(Math.max(0, q - 0.12)); this.fx.tracer(o, p, '#d8ff7a', 0.03); this.fx.puffs.add({ p, v: [0, -0.2, 0], c: '#a6e22e', s: 0.04, life: 0.35 }); });   // a sting's one hard dart
    else await this.tween(Math.min(0.55, 0.16 + d * 0.036), q => { close(q); for (let j = 0; j < 2; j++) { const s = Math.sin(q * 20 + j * 3) * 0.12, p = [0, 1, 2].map(z => from[z] + (end[z] - from[z]) * q + (z !== 1 ? s : Math.abs(s) + arc * 4 * q * (1 - q))); this.fx.sparks.add({ p, c: w.webs ? '#efe4ff' : j ? '#ffb347' : '#c77dff', s: 0.07, life: 0.35 }); this.fx.puffs.add({ p, v: [0, 0.2, 0], c: w.webs ? '#ffffff' : '#b8a89a', s: w.webs ? 0.05 : 0.07, life: w.webs ? 0.6 : 0.4, grow: true }); } });
    if (e.hit) { this.fx.hit(chest, [t.push[0], 0, t.push[1]], 0.8, w.webs ? '#ffffff' : w.venom ? '#c8f04a' : '#ffb347'); if (!kill) this.fx.dust(chest, 6, w.webs ? ['#ffffff', '#e4dcf0'] : w.venom ? ['#c8f04a', '#5d7a1c'] : ['#cfc4b8', '#a89a94', '#c77dff'], 0.12, 0.4); this.struck(t, [t.push[0], 0, t.push[1]], 0.6); this.st.shake = Math.max(this.st.shake, 0.1); this.stop1(0.04); } else { this.hud.float(t, 'Miss', 'miss'); this.snd.miss(); }
  },
};
export { ends };
