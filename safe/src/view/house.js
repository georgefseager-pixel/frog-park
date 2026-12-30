// The S.A.F.E. House in 3D: the rooms, who's in them and what they're up to. The rules are in sim/house.js, and the buttons and rings in ui/house.js.
import * as THREE from 'three';
import { SETS, SKY, H, D, T, W, frame, skyline } from './rooms.js'; import { soldier } from './people.js'; import { Build, box, cyl, ball, ring, free } from './kit.js'; import { MAT, U, toon, halo } from './shade.js'; import { SQUAD } from '../data/units.js'; import { ACTS, HOLDS } from './lounge.js'; import { Skin } from './skin.js'; import { offDuty, rest } from './models.js';

export const PLANS = { tall: [['office', 'lab'], ['rest', 'rest'], ['med', 'train'], ['garage', 'shop']], wide: [['office', 'rest', 'rest', 'lab'], ['garage', 'shop', 'train', 'med']] };
const sin = Math.sin, abs = Math.abs, max = Math.max, min = Math.min, pi = Math.PI, ease = k => k * k * (3 - 2 * k), near = (a, b) => { let d = (b - a) % (pi * 2); return d > pi ? d - pi * 2 : d < -pi ? d + pi * 2 : d; }, clamp = (v, a, b) => max(a, min(b, v)), BIG = { lizard: 1.03 };
const built = q => { const g = q.build.mesh(); g.body.material = MAT.home; q.add(g); delete q.build; return g; };

class Person {
  constructor(home, kind) {
    this.home = home; this.kind = kind; this.kit = {}; this.change(); if (!this.rig.off) offDuty([kind], home.models).then(() => { if (home.people.get(kind) === this) this.change(); }); this.t = Math.random() * 20; this.k = Math.random() * 3; this.x = this.y = this.z = 0; this.a = 0; this.way = []; this.act = 'stand'; this.room = null; this.swing = 0; this.vs = 0; this.show = 1; this.rig.snap(ACTS.stand(0));
  }
  // into their own clothes. If those haven't arrived yet they're in armour until they do
  change() {
    const was = this.rig, r = this.rig = soldier(this.kind, SQUAD[this.kind], 'home'); r.free = true; if (r.fit) r.skin = new Skin(r); if (was) { this.home.scene.remove(this.g); free(this.g); this.kit = {}; } this.g = r.root; this.g.scale.setScalar(BIG[this.kind] || 1); this.home.scene.add(this.g); if (was) { r.snap(was.pose); this.g.position.copy(was.root.position); this.g.rotation.copy(was.root.rotation); this.dress(); }
  }
  get spot() { const S = SETS[this.room], s = Array.isArray(S.spots) ? S.spots[this.slot || 0] : S.spots[this.kind], o = this.home.at[this.room]; return { x: o[0] + s.x, y: o[1] + (s.y || 0), z: s.z, a: s.a || 0, act: s.act }; }
  jump() { const s = this.spot; Object.assign(this, s); this.way = []; this.rig.snap(ACTS[s.act](this.t, this.k)); this.done = 0; this.dress(); }
  // put back where they were picked up from
  putBack() { const s = this.spot; this.back = { x: this.x, y: this.y, z: 0.55, t: 0 }; Object.assign(this, { x: s.x, y: s.y, z: s.z }); this.way = []; }
  // into a room. how: 'in' walks from where they were dropped, 'door' leaves by one door and comes in by the other
  enter(room, slot, how) {
    const was = this.room, old = was && this.home.at[was]; this.room = room; this.slot = slot; const s = this.spot, o = this.home.at[room]; this.done = 0; if (!how) return this.jump();
    if (how === 'door' && old) this.way = [{ x: old[0] + SETS[was].door, z: -D + 0.3, out: true }, { x: o[0] + SETS[room].door, y: o[1], z: -D + 0.3, now: true }, { x: s.x, z: s.z }]; else this.way = [{ x: s.x, z: s.z }]; this.act = 'walk';
  }
  tick(dt, on, fast) {
    const r = this.rig, H0 = this.home; this.t += dt; if (on) this.k += dt * (fast ? 2 : 1); let p, turn = 12; const was = this.act;
    if (this.held) { p = ACTS.held(this.t); this.vs += (-this.swing * 90 - this.vs * 7 - (this.vx || 0) * 9) * dt; this.swing = clamp(this.swing + this.vs * dt, -0.7, 0.7); this.a += near(this.a, 0) * (1 - Math.exp(-dt * 10)); this.act = 'held'; r.speed = 16; }
    else {
      this.swing *= Math.exp(-dt * 12); this.vs = 0; const w = this.way[0];
      if (this.drop !== undefined) { this.v = (this.v || 0) + 22 * dt; this.y -= this.v * dt; p = { ...ACTS.held(this.t), hip: 0.6 }; if (this.y <= this.drop) { this.y = this.drop; this.drop = undefined; this.v = 0; this.sat = 0.24; H0.landed(this); } }
      else if (this.back) { this.back.t += dt * 4; p = ACTS.held(this.t); this.act = 'held'; }
      else if (this.sat > 0) { this.sat -= dt; p = { hip: 0.4, lean: 0.4, fL: [0.16, 0.08], fR: [-0.16, -0.04], hL: [0.3, 0.05, 0.2], hR: [-0.3, 0.05, 0.2], hx: 0.1 }; }
      else if (w) {
        if (w.now) { this.x = w.x; this.y = w.y; this.z = w.z; this.show = 0; this.way.shift(); p = ACTS.stand(this.t); } else {
          const dx = w.x - this.x, dz = w.z - this.z, far = Math.hypot(dx, dz), v = (this.way.length > 1 ? 3.4 : 2.6) * dt; this.show = min(1, this.show + dt * 5); if (w.out && far < 0.5) this.show = max(0, far / 0.5); if (far <= v) { this.x = w.x; this.z = w.z; this.way.shift(); if (w.out) this.show = 0; } else { this.x += dx / far * v; this.z += dz / far * v; this.a += near(this.a, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 14)); }
          this.stride = (this.stride || 0) + dt * 9; const s = this.stride, f = o => [sin(s + o) * 0.24, max(0, Math.cos(s + o)) * 0.13], a = f(0), b = f(pi); p = { hip: 0.565 + abs(Math.cos(s)) * 0.03, pel: 0.06, lean: 0.14, fL: [0.09, a[0]], fLy: a[1], fR: [-0.09, b[0]], fRy: b[1], twist: sin(s) * 0.12, hL: [0.21, 0.06, b[0] * 0.8 + 0.06], hR: [-0.21, 0.06, a[0] * 0.8 + 0.06] }; r.speed = 20; }
        this.act = 'walk';
      } else {
        this.show = min(1, this.show + dt * 5); const s = this.spot; if (H0.rung && !this.home.over) { this.act = 'alert'; p = ACTS.alert(this.t); turn = 6; this.a += near(this.a, 0) * (1 - Math.exp(-dt * turn)); this.x = s.x; this.z = max(s.z, this.room === 'rest' ? -0.55 - (this.kind.length % 3) * 0.12 : s.z); r.speed = 9; }
        else { this.x = s.x; this.y = s.y; this.z = s.z; this.done = max(0, (this.done || 0) - dt); const cheer = this.done > 0 && !['bed'].includes(s.act); this.act = this.force || (cheer ? 'cheer' : s.act); p = ACTS[this.act](this.t, this.k); const a = cheer ? 0 : s.a; this.a += near(this.a, a) * (1 - Math.exp(-dt * turn)); r.speed = cheer ? 16 : s.act === 'punch' ? 55 : s.act === 'hammer' ? 40 : s.act === 'lift' ? 20 : 9; if (cheer) this.z = min(-0.3, s.z); }
      }
    }
    if (this.act !== was) this.dress(); if (p.hit && !this.hit && on && !this.held) H0.hit(this); this.hit = p.hit; delete p.hit; r.set(p); r.t += 0; r.solve(dt); if (this.kind === 'alien' && (this.act === 'doze' || this.act === 'bed')) { const w = r.bone.wingL, d = this.act === 'doze'; w.position.set(d ? 0.1 : 0.42, d ? 0.3 : 0.62, (d ? 0.62 : 0.2) + sin(this.t * 1.7) * 0.02); w.rotation.set(d ? 1.1 : 0.6, this.t * 0.8, 0); } if (r.d.cloak || r.d.tails) { const w = this.act === 'bed' ? 0.001 : 1; r.bone.wingL.scale.setScalar(w); r.bone.wingR.scale.setScalar(w); } for (const b of [r.bone.gun, r.bone.gun2]) b.scale.setScalar(0.0001); const B = this.back; if (B) { const k = ease(min(1, B.t)); this.g.position.set(B.x + (this.x - B.x) * k, B.y + (this.y - B.y) * k + sin(k * pi) * 0.25, B.z + (this.z - B.z) * k); if (B.t >= 1) { this.back = null; } } else this.g.position.set(this.x, this.y, this.held ? 0.55 : this.z); this.g.rotation.set(0, this.a, this.swing); const S = (BIG[this.kind] || 1) * max(0.001, ease(this.show)); this.g.scale.setScalar(S); this.g.visible = this.show > 0.02;
    r.face?.(this.held ? 'shout' : this.act === 'doze' ? 'hurt' : 'calm'); this.carry();
  }
  // pick up whatever goes with what they're doing, and keep it in their hands
  dress() { for (const k in this.kit) this.kit[k].visible = false; this.has = (HOLDS[this.act] || []).map((q, n) => { const key = this.act + n; if (!this.kit[key]) { const b = new Build(); q.f(b); const m = this.kit[key] = b.mesh(); m.body.material = MAT.home; m.rotation.set(...(q.r || [0, 0, 0])); if (q.fist && this.rig.fit) this.rig.fit.fistR.add(m); else this.g.add(m); } this.kit[key].visible = true; return [q, this.kit[key]]; }); }
  carry() { const f = this.rig.fit; if (!f || !this.has?.length) return; this.g.updateMatrixWorld(true); const at = e => this.g.worldToLocal(new THREE.Vector3().setFromMatrixPosition(f['fist' + e].matrixWorld)); for (const [q, m] of this.has) { if (q.fist) continue; const p = q.p || [0, 0, 0], v = q.at === 'both' ? at('L').add(at('R')).multiplyScalar(0.5) : at(q.at); m.position.set(v.x + p[0], v.y + p[1], v.z + p[2]); } }
  // where the circle goes: just off their shoulder, and never over the name of the room
  get ring() { const [x, y, z] = this.head, o = this.home.at[this.room], w = this.home.rooms[this.room].w, r = 17 / this.home.px; const S = SETS[this.room], s = Array.isArray(S.spots) ? S.spots[this.slot || 0] : S.spots[this.kind]; return [clamp(x + (s.side ?? (s.act === 'doze' ? -0.6 : 0.5)), o[0] + r, o[0] + w - r), s.over ? min(y + 0.1 * s.over, o[1] + H - r) : min(y - 0.3, o[1] + H - r - 42 / this.home.px), z]; }
  get head() { return [this.x, this.y + (this.rig.top || 1.6) * (BIG[this.kind] || 1) + (this.rig.pose.hip - 0.6) * 1.0 + 0.1, this.held ? 0.55 : this.z]; }
}

export class House {
  constructor(stage, me, models) {
    this.st = stage; this.models = models; rest(false); const s = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(11, 1, 5, 220); MAT.home ||= toon({ rim: 0.1, noDark: true });
    s.add(new THREE.HemisphereLight(0xfff2e4, 0x6a6088, 2.1)); const l = this.sun = new THREE.DirectionalLight(0xfff0dc, 1.9); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.03; s.add(l, l.target);
    this.rooms = {}; this.at = {}; for (const [k, S] of Object.entries(SETS)) { const g = new THREE.Group(), b = new Build(), out = {}, w = S.big ? W * 2 + T : W; S.build(b, w, g, me, out); const mat = toon({ rim: 0.1, noDark: true }), m = b.mesh({ mat }); g.add(m); for (const n in out) if (out[n].build) { const q = built(out[n]); q.body.material = mat; } const glow = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ color: S.tint, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false })); glow.position.set(w / 2, H / 2, 0.02); glow.renderOrder = 6; g.add(glow); s.add(g); this.rooms[k] = { g, mat, glow, out, w, lit: k === 'rest' ? 1 : 0.55, hot: 0 }; }
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...SKY, depthWrite: false, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uRed: { value: 0 } } })); this.sky.renderOrder = -5; s.add(this.sky); this.city = skyline().mesh({ mat: toon({ rim: 0, noDark: true }), ink: false, cast: false }); s.add(this.city);
    this.people = new Map(); this.bits = []; this.t = 0; this.frame = 0; this.resize();
  }
  // ---- where everything goes, whichever way up the phone is ----
  resize(top = 56, bottom = 78) {
    const wide = innerWidth > innerHeight, plan = wide ? 'wide' : 'tall'; this.top = top; this.bottom = bottom;
    if (this.plan !== plan) {
      this.plan = plan; if (this.shell) { this.scene.remove(this.shell); free(this.shell); } const F = this.F = frame(PLANS[plan], wide), g = this.shell = new THREE.Group(); g.add(F.b.mesh({ mat: toon({ rim: 0.12, noDark: true }) }), ...F.lamps, F.beacon, F.plate); this.scene.add(g); PLANS[plan].forEach((row, r) => row.forEach((k, c) => { if (row[c - 1] !== k) { const p = this.at[k] = F.at(c, r); this.rooms[k].g.position.set(p[0], p[1], 0); } }));
      const L = this.sun; L.target.position.set(F.X / 2, F.Y / 2, -1); L.position.set(F.X / 2 - 5, F.Y / 2 + 7, 13); const c = L.shadow.camera, e = max(F.X, F.Y) * 0.62 + 1; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 40; c.updateProjectionMatrix(); for (const p of this.people.values()) if (p.room) p.jump();
    }
    const F = this.F, c = this.cam, tilt = 0.27, tan = Math.tan(c.fov * pi / 360), hpx = innerHeight - top - bottom, hU = (F.Y + 0.25) * Math.cos(tilt) + D * sin(tilt) * 0.4, wU = F.X + (wide ? 0.5 : 0.16), px = min(innerWidth / wU, hpx / (hU + (wide ? 0.35 : 0.2))); this.px = px; const d = innerHeight / px / 2 / tan;   // px: how many pixels one unit comes out as
    const midY = F.Y / 2 + (wide ? 0.12 : 0.1), free = hpx - hU * px, up = clamp(free * 0.42, 0, 60); c.aspect = innerWidth / innerHeight; c.position.set(F.X / 2, midY + sin(tilt) * d, Math.cos(tilt) * d - D / 2); c.lookAt(F.X / 2, midY, -D / 2); c.setViewOffset(innerWidth, innerHeight, 0, (bottom - top) / 2 - up * 0.5, innerWidth, innerHeight); c.near = max(1, d - 12); c.far = d + 60; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const sd = 40, sh = (d + sd) * tan * 2.3; this.sky.scale.set(sh * max(1, c.aspect) * 1.1, sh, 1); this.sky.position.copy(c.position).add(new THREE.Vector3(0, 0, -d - sd).applyQuaternion(c.quaternion)); this.sky.quaternion.copy(c.quaternion); this.city.position.set(F.X / 2 - 7, wide ? -1 : 1.5, 0);
  }
  screen(x, y, z) { const v = (this._v ||= new THREE.Vector3()).set(x, y, z).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
  // where a finger is, on the front of the house
  pick(px, py, z = 0) { const c = this.cam, v = new THREE.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(c).sub(c.position), k = (z - c.position.z) / v.z; return { x: c.position.x + v.x * k, y: c.position.y + v.y * k }; }
  roomAt(x, y, slack = 0.3) { for (const k in this.at) { const [a, b] = this.at[k], w = this.rooms[k].w; if (x > a - T / 2 - slack && x < a + w + T / 2 + slack && y > b - T / 2 - slack * 0.5 && y < b + H + T / 2 + slack * 0.5) { if (x > a - T && x < a + w + T && y > b - T && y < b + H + T) return k; } } return null; }
  // the corners of a room on the screen
  frameOf(k) { const [x, y] = this.at[k], w = this.rooms[k].w, a = this.screen(x, y + H, 0), b = this.screen(x + w, y, 0); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; }
  add(kind) { let p = this.people.get(kind); if (!p) this.people.set(kind, p = new Person(this, kind)); return p; }
  // whoever is nearest a finger
  who(px, py) { let best = null, bd = max(26, this.px * 0.62); for (const p of this.people.values()) { const h = p.head, a = this.screen(h[0], h[1], h[2]), b = this.screen(p.x, p.y + 0.1, h[2]), t = clamp((py - a.y) / (b.y - a.y || 1), 0.05, 1), d = Math.hypot((px - (a.x + (b.x - a.x) * t)) * 1.25, py - (a.y + (b.y - a.y) * t)); if (d < bd) { bd = d; best = p; } } return best; }
  // ---- small effects ----
  bit(o) { const m = new THREE.Mesh(this.dot ||= new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: o.c, transparent: true, toneMapped: false })); m.scale.setScalar(o.s); m.position.set(...o.p); this.scene.add(m); this.bits.push({ m, t: 0, v: o.v, life: o.life || 0.4, g: o.g ?? 6, s: o.s }); }
  hit(p) { const [x, y, z] = [p.x, p.y, p.z]; if (p.act === 'hammer' || p.act === 'solder') { const c = p.act === 'hammer' ? '#ffd27a' : '#8fe0ff', q = this.at.shop, X = p.act === 'hammer' ? q[0] + 0.74 : q[0] + 1.7; for (let k = 0; k < (p.act === 'hammer' ? 5 : 2); k++) this.bit({ p: [X, q[1] + 0.8, -0.52], v: [(Math.random() - 0.5) * 1.6, 1 + Math.random() * 1.6, 0.4 + Math.random() * 0.5], c, s: 0.02 }); } else if (p.act === 'punch') { this.bv = (this.bv || 0) + 1.6; for (let k = 0; k < 2; k++) this.bit({ p: [x + 0.42, y + 1.05, z + 0.1], v: [(Math.random() - 0.5), Math.random(), 0.6], c: '#fff0d0', s: 0.018, life: 0.25 }); } this.noise?.(p.act); }
  landed(p) { for (let k = 0; k < 8; k++) { const a = k / 8 * pi * 2; this.bit({ p: [p.x + sin(a) * 0.1, p.y + 0.04, p.z + Math.cos(a) * 0.1], v: [sin(a) * 1.1, 0.5, Math.cos(a) * 0.8], c: '#d8cdb8', s: 0.035, life: 0.35, g: 1 }); } this.noise?.('land'); }
  // o: on (time is passing), fast, occ (rooms with somebody in), hot (the room under a finger), can (rooms that are any use to them), red (the siren), day 0 to 1
  tick(dt, o) {
    this.t += dt; U.uTime.value = this.t % 1000; this.rung = o.red; for (const p of this.people.values()) p.tick(dt, o.on, o.fast); const e = 1 - Math.exp(-dt * 9), pulse = o.red ? 0.5 + 0.5 * sin(this.t * 7) : 0;
    for (const [k, r] of Object.entries(this.rooms)) { const want = o.can ? (o.hot === k ? 1.28 : o.can[k] ? 0.92 : 0.36) : k === 'rest' || o.occ[k] ? 1 : k === 'garage' ? 0.5 : 0.56; r.lit += (want - r.lit) * e; const c = r.mat.color; c.setScalar(r.lit); if (o.red) { c.r *= 1 + pulse * 0.35; c.g *= 1 - pulse * 0.45; c.b *= 1 - pulse * 0.45; } r.hot += ((o.hot === k && o.can?.[k] ? 0.13 : 0) - r.hot) * e; r.glow.material.opacity = r.hot + pulse * 0.06; r.glow.visible = r.glow.material.opacity > 0.004; }
    const q = this.rooms, bag = q.train.out.bag; this.punchbag(bag, dt); const g = q.lab.out.thing; g.position.y = 0.92 + sin(this.t * 0.9) * 0.05; g.rotation.y = sin(this.t * 0.35) * 0.7; q.shop.out.piece.visible = !!o.piece; const ch = q.rest.out.chair, up = this.people.get('rabbit'); ch.rotation.z += ((up?.act === 'feet' ? 0.3 + sin(up.t * 1.3) * 0.03 : 0) - ch.rotation.z) * e;
    const d = this.sky.material.uniforms; d.uK.value += ((o.day ?? 0) - d.uK.value) * (1 - Math.exp(-dt * 1.5)); d.uT.value = this.t; d.uRed.value = pulse; const K = d.uK.value; this.city.children[0].material.color.setRGB(1 + (1 - K) * 0.9, 1 + (1 - K) * 0.5, 1 + (1 - K) * 0.5); this.F.beacon.material.uniforms.uK.value = o.red ? 0.4 + pulse * 1.1 : 0; for (const l of this.F.lamps) l.material.uniforms.uK.value = 0.12 + K * 0.45;
    for (const b of [...this.bits]) { b.t += dt; const m = b.m; b.v[1] -= b.g * dt; m.position.x += b.v[0] * dt; m.position.y += b.v[1] * dt; m.position.z += b.v[2] * dt; m.material.opacity = max(0, 1 - b.t / b.life); if (b.t > b.life) { this.scene.remove(m); m.material.dispose(); this.bits.splice(this.bits.indexOf(b), 1); } }
    this.draw();
  }
  // it swings, and it gives way to whatever's pushed into it, so nobody's fist ever goes in
  punchbag(bag, dt) {
    this.bv = (this.bv || 0) + (-(this.ba || 0) * 34 - (this.bv || 0) * 2.2) * dt; this.ba = (this.ba || 0) + this.bv * dt; const [X, Y] = this.at.train, v = this._b ||= new THREE.Vector3(), w = this._w ||= new THREE.Vector3();
    for (const p of this.people.values()) { if (p.act !== 'punch' || !p.rig.fit) continue; const f = p.rig.fit, o = p.rig.bone; p.g.updateMatrixWorld(true); for (const [b, r, end] of [[f.fistL, 0.07], [f.fistR, 0.07], [o.handL, 0.07], [o.handR, 0.07], [o.head, 0.16], [o.foreL, 0.09, f.fistL], [o.foreR, 0.09, f.fistR]]) { v.setFromMatrixPosition(b.matrixWorld); if (end) v.lerp(w.setFromMatrixPosition(end.matrixWorld), 0.45); const drop = Y + H - v.y - (b === o.head ? 0.1 : 0), z = v.z - bag.position.z, half = Math.sqrt(max(0, (0.185 + r) ** 2 - z * z)); if (drop < 0.45 || !half) continue; const need = Math.atan2(v.x + half - X - bag.position.x, drop); if (need > this.ba) { this.ba = need; this.bv = max(this.bv, 0.6); } } }
    bag.rotation.z = this.ba = clamp(this.ba, -0.5, 0.55);
  }
  draw() { const r = this.st.r, lamp = U.uLamp.value, fine = U.uFine.value; U.uLamp.value = 0; U.uFine.value = 0.85; r.shadowMap.autoUpdate = false; if (this.frame++ % 2 === 0) r.shadowMap.needsUpdate = true; r.render(this.scene, this.cam); U.uLamp.value = lamp; U.uFine.value = fine; }
  dispose() { rest(true); for (const b of this.bits) b.m.material.dispose(); free(this.scene); this.sky.material.dispose(); this.people.clear(); this.sun.shadow.map?.dispose(); }
}
