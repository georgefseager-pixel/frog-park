// The end of the first day: the great Ant coming down, going for somebody, and what it does. Added on to Play, like acts.js.
import * as THREE from 'three';
import { SQUAD, MOTHS } from '../data/units.js'; import { VOICE } from '../data/story.js'; import { DREAD } from './dread.js';
// how long to look at what's just happened before anybody says anything about it, and which of those they're all looking at rather than at whoever is talking
const BEAT = { dead: 1.15, land: 0.55, rise: 0.45, shove: 0.4, swoop: 0.3, line: 0.5, cry: 0.25, other: 0.4 }, SAW = new Set(['dead', 'land', 'rise', 'swoop']);
const ease = t => t * t * (3 - 2 * t), up = (B, a, d, y) => [B[0] + Math.sin(a) * d, y, B[2] + Math.cos(a) * d];

export const LAST = {
  // straight up, and out of sight
  async on_rise(e) {
    const a = this.of(e.id), r = a.rig; await this.cam(a.x, a.z, { slack: 1, dist: 18 }); if (a.moth) this.eyes(null); if (e.hurt) { r.speed = 7; r.set(DREAD.raise); this.snd.screech(); this.fx.ichor([a.x, a.y + 1.9, a.z], 2); this.tween(0.8, k => { this.st.shake = Math.max(this.st.shake, 0.24 * Math.sin(k * Math.PI)); }); await this.wait(0.9); } a.open = 0; r.speed = 9; r.set(DREAD.curl); await this.wait(0.35); this.snd.screech(0.5); this.snd.leap(); this.st.shake = 0.35; this.fx.dust([a.x, a.y, a.z], 16, undefined, 0.2, 0.7); r.speed = 16; r.set({ ...DREAD.raise, wing: 0.9 });
    await this.tween(0.5, k => { a.lift = k * k * 17; }); a.gone = true; a.lift = 0; if (a.moth) a.on = false; await this.wait(0.45);
  },
  // out of the sky. van: what it lands on, if that's what it's after
  async on_land(e) {
    const u = this.F.unit(e.id), a = this.actor({ ...u, x: e.x, z: e.z }), at = [e.x + 0.5, 0.05, e.z + 0.5], n = e.van; if (n !== undefined) { const p = this.F.level.props[n]; at[0] = p.x + p.w / 2; at[2] = p.z + p.d / 2; }
    this.snd.tune('none'); this.hud.radio.innerHTML = ''; a.on = false; a.gone = true; a.dying = undefined; await this.cutBack(0); this.st.speed = 4; this.st.look(at[0], at[2], { dist: 19 }); await this.wait(0.5);
    const g = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x05030a, transparent: true, opacity: 0, depthWrite: false })); g.position.set(at[0], n !== undefined ? 1.62 : 0.05, at[2]); this.world.add(g); this.snd.fall(); for (const o of this.actors.values()) if (o.side === 'squad' && o.state === 'ok') { o.aimAt(at[0], at[2]); o.rig.goal.hx = -0.5; }
    await this.tween(1.05, k => { g.scale.setScalar(0.3 + k * k * 1.9); g.material.opacity = 0.2 + k * 0.55; this.st.shake = Math.max(this.st.shake, k * 0.1); });
    [a.x, a.z, a.y] = [at[0], at[2], n !== undefined ? 0.72 : 0]; a.gone = false; a.on = true; a.fade = 1; a.awake = true; a.moving = true; const near = this.nearest(a); if (near) { a.aimAt(near.x, near.z); a.a = a.face; } a.rig.snap(DREAD.curl); await this.tween(0.15, k => { a.lift = 13 * (1 - k); }); a.lift = 0; this.world.remove(g); g.geometry.dispose(); g.material.dispose();
    this.st.shake = 1.1; this.hud.jolt(); this.snd.boom(); this.snd.thump(); this.fx.thump(at, 3.2); this.fx.dust(at, 34, undefined, 0.34, 0.9); if (n !== undefined) this.crush(n); for (const o of this.actors.values()) if (o.side === 'squad' && o.state === 'ok') { const d = Math.hypot(o.x - a.x, o.z - a.z); if (d < 6) { o.pop = 0.5; o.rig.pose.lean -= 0.7 * (1 - d / 6); } o.rig.face?.('hurt'); } else if (o.side === 'moth' && o !== a && o.state === 'ok') { o.aimAt(a.x, a.z); o.rest(); }
    await this.wait(0.55); const B = [a.x, a.y, a.z], F0 = a.a, w = this.st.wide, list = []; for (const h of [0.42, 1.1]) for (const q of [0.35, -0.35, 0.8, -0.8, 0, 1.3, -1.3, 1.9, -1.9]) for (const d of [w ? 4.6 : 5, 3.9]) list.push({ kind: 'both', need: 'T', secs: 2, fov: w ? 46 : 58, at: up(B, F0 + q, d, h), look: [B[0], a.y + 1.2, B[2]], to: { at: up(B, F0 + q * 0.8, d * 0.86, 0.36), look: [B[0], a.y + 2.05, B[2]], fov: w ? 44 : 55 } });
    const shot = this.film(this.room(list, [a]), { T: [B[0], a.y + 1.6, B[2]] }, [a], [MOTHS[u.kind].name, '']); a.moving = false; if (shot) { const [x, , z] = shot.at; a.aimAt(x, z); a.a = a.face; }   // it unfolds facing whoever is watching
    if (shot) await this.wait(0.15); a.rig.speed = 3.2; a.rig.set(DREAD.raise); this.snd.screech(); this.snd.tune('dread'); this.tween(0.9, k => { this.st.shake = Math.max(this.st.shake, 0.22 * Math.sin(k * Math.PI)); }); await this.wait(1.15); a.rest(); if (near) a.aimAt(near.x, near.z); await this.wait(0.35);  this.st.speed = 7;
  },
  // from wherever it is to right in front of somebody
  async on_swoop(e) {
    const a = this.of(e.id), t = this.of(e.to), x = a.x, z = a.z, y = a.y, X = e.x + 0.5, Z = e.z + 0.5, far = Math.hypot(X - x, Z - z), r = a.rig; await this.cutBack(0); a.gone = false; a.on = true; a.fade = 1; this.st.speed = 5; t.aimAt(X, Z); t.rig.face?.('hurt'); if (far < 1.2) { a.aimAt(t.x, t.z); this.st.look(t.x, t.z, { dist: 13 }); await this.wait(0.35); return; }
    this.st.look(x, z, { dist: 17 }); a.aimAt(X, Z); r.speed = 12; r.set(DREAD.curl); await this.wait(0.3); this.snd.leap(); this.snd.whoosh(); this.st.shake = 0.25; this.st.look((X + t.x) / 2, (Z + t.z) / 2, { dist: 14 }); r.speed = 16; r.set({ ...DREAD.raise, lean: 0.5, wing: 0.9 }); a.moving = true;
    await this.tween(0.32 + Math.min(0.4, far * 0.035), k => { const q = ease(k); a.x = x + (X - x) * q; a.z = z + (Z - z) * q; a.y = y * (1 - q); a.lift = Math.sin(k * Math.PI) * (1.6 + far * 0.16); }); a.moving = false; a.lift = 0; [a.x, a.z, a.y] = [X, Z, this.floor(e.x, e.z)]; r.speed = 20; r.set(DREAD.curl); a.aimAt(t.x, t.z); this.st.shake = 0.6; this.snd.thump(); this.fx.dust([X, a.y, Z], 14, undefined, 0.22, 0.6); this.fx.ring([X, a.y, Z], 1.7, '#8a6f8f', 0.45); await this.wait(0.22); a.rest();
  },
  async on_slay(e) {
    const a = this.of(e.from), t = this.of(e.to), r = a.rig; a.aimAt(t.x, t.z); t.aimAt(a.x, a.z); t.moving = false; t.rest(); t.rig.face?.('shout');
    this.film(this.over(a, t), { T: [a.x, a.y + 1.8, a.z] }, [a, t], ['', ''], []); if (!this.filmed) this.st.look((a.x + t.x) / 2, (a.z + t.z) / 2, { dist: 11 }); r.speed = 6; r.set(DREAD.raise); this.snd.growl('dread'); this.busyness = 0; await this.wait(0.85); const x = a.x, z = a.z, dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz) || 1, go = Math.max(0, d - 1.25);
    r.speed = 32; r.set(DREAD.strike); this.snd.slash(); await this.tween(0.1, k => { a.x = x + dx / d * go * k; a.z = z + dz / d * go * k; }); this.st.shake = 0.7; this.snd.bite(); this.snd.thump(); this.hud.jolt(); t.body = true; t.push = [dx / d, dz / d]; t.blow = 1.7; t.rest(); this.slowmo(0.22, 0.28); this.wait(0.7).then(() => { a.rest(); this.tween(0.4, k => { if (a.moving) return; a.x = x + dx / d * go * (1 - k); a.z = z + dz / d * go * (1 - k); }); });
  },
  // over somebody's shoulder, up at it
  over(a, t) {
    const w = this.st.wide, S = [t.x, t.y, t.z], B = [a.x, a.y, a.z], f = this.lens.frame(S, B), list = [];
    for (const q of [1, -1]) for (const [back, side, h] of [[1.9, 0.75, 1.0], [1.6, 1.2, 1.2], [2.3, 0.4, 1.9]]) { const s = q * this.lens.flip; list.push({ kind: 'both', need: 'T', secs: 1.5, fov: w ? 50 : 62, at: this.lens.put(S, f, -back, s * side, h), look: this.lens.put(B, f, 0, 0, 1.75), to: { at: this.lens.put(S, f, -back * 0.85, s * side * 0.9, h * 0.85), look: this.lens.put(B, f, 0, 0, 1.9), fov: w ? 46 : 57 } }); }
    return this.room(list, [a, t]);
  },
  // shots with nobody else's head right in front of the camera come first
  room(list, star) { const o = [...this.actors.values()].filter(q => q.on && !star.includes(q) && q.state === 'ok'), bad = s => o.some(q => Math.hypot(q.x - s.at[0], q.z - s.at[2]) < 1.7 && s.at[1] < 2.2); return list.filter(s => !bad(s)).concat(list.filter(bad)); },
  // somebody knocked off the roof
  async on_jumpoff(e) { const a = this.of(e.id), x = a.x, z = a.z, y = a.y, Y = this.floor(e.x, e.z); a.aimAt(e.x + 0.5, e.z + 0.5); this.snd.leap(); await this.tween(0.4, k => { a.x = x + (e.x + 0.5 - x) * k; a.z = z + (e.z + 0.5 - z) * k; a.y = y + (Y - y) * k; a.lift = Math.sin(k * Math.PI) * 0.6; }); a.lift = 0; a.rest(); },
  crush(n) { const m = this.city.props[n]; if (!m) return; m.scale.y = 0.44; m.rotation.z = 0.05; m.rotation.x = -0.03; for (const s of this.city.signs || []) { s.position.y *= 0.5; s.scale.y = 0.5; } const p = [m.position.x, 0.7, m.position.z]; this.fx.rubble(p, 2, 3, ['#2a3147', '#3b4562', '#7fc4e8', '#ffb02e']); this.fx.boom([p[0], 0.4, p[2]], 1.6); this.snd.crash(); this.smoke = { p, t: 0 }; },
  // people shouting. What they're shouting about gets a moment to itself first, with nothing in front of it. Then one at a time along the bottom, long enough to read, and a breath between each. A tap moves on to the next
  async on_cry(e, ev, k) {
    const rest = secs => { this.busyness = 0; return this.wait(secs); }, before = ev.slice(0, k).findLast(q => q.t !== 'vis' && q.t !== 'talk'), who = SAW.has(before?.t) && this.of(before.t === 'swoop' ? before.to : before.id), fell = before?.t === 'dead' && who.rig.rag?.heart, at = fell ? { x: fell[0], z: fell[2] } : who, look = (o, dist = 15) => { this.st.speed = 4; this.st.look(o.x, o.z, { dist }); }; this.hurry = false;
    // somebody's dead: out of the close-up, and a look at where they've ended up with that thing standing over them
    if (fell) { const b = this.F.moths.map(m => this.of(m.id)).find(q => q?.kind === 'dread'); await rest(0.35); look(b ? { x: (b.x + at.x) / 2, z: (b.z + at.z) / 2 } : at, b ? Math.max(14, Math.min(19, 11 + Math.hypot(b.x - at.x, b.z - at.z) * 1.6)) : 13); await this.cutBack(0); this.hurry = false; } await rest(BEAT[before?.t] ?? BEAT.other); this.hurry = false;
    if (this.filmed) await this.cutBack(0); for (const [n, l] of e.list.entries()) {
      const a = l.id && this.of(l.id); this.hurry = false; if (a) { a.rig.face?.('shout'); a.pop = 0.35; } if (at) { if (!n && !fell) look(at); } else if (a) { look(a); await rest(0.2); }
      await this.hud.yell(l, n); if (this.stop) return; if (l.how === 'quiet') this.snd.blip(VOICE[l.who]); else { this.snd.swipe(); this.snd.shout(l.who === 'you' ? [150, 'triangle'] : VOICE[l.who]); this.st.shake = Math.max(this.st.shake, l.how ? 0.05 : 0.14); }
      await rest(0.85 + l.text.length * 0.041 + (l.how === 'quiet' ? 0.7 : 0)); this.hurry = false; this.hud.hush(); await rest(0.34);
    }
    await rest(0.2);
  },
  async on_hush(e) { const a = this.of(e.id); this.hud.bannerEl.className = 'banner'; this.snd.tune('none'); await this.cutBack(0); this.st.speed = 2.5; this.st.look(a.x, a.z, { dist: 10 }); a.rig.face?.('hurt'); await this.wait(1.1); },
};
