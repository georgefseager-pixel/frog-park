// Carrying somebody: held in front, in both arms. Backs are full of cloaks and coat tails, and this way the two heads stay apart.
import * as THREE from 'three'; import { SQUAD } from '../data/units.js'; import { Ground } from './rag.js';

// limp, and folded over the two arms that have them. An arm hangs
export const LIMP = { hip: 0.6, lean: 0.3, hx: 0.05, hy: -0.4, fL: [0.09, 0.05], fR: [-0.09, 0.02], fLy: 0.2, fRy: 0.17, kL: [0.1, 0.1, 1], kR: [-0.1, 0.1, 1], hL: [0.3, 0.12, -0.26], hR: [0.02, 0.1, 0.17], pL: [0.8, 0.3, -0.7], pR: [-1, -0.5, -0.2], own: 1, tL: [0.75, 0, 0], tR: [0.75, 0, 0] };
// whatever the rest of them is doing (running, kneeling, being hit), their arms stay where they are, and they lean back against the weight. k: how far into it they are
const ARMS = { hL: [0.24, 0.05, 0.36], hR: [-0.3, 0, 0.36], pL: [0.8, -0.9, -0.5], pR: [-0.8, -0.9, -0.5], gun: [0.02, 0.3, -0.21], gr: [0.9, 1.5, 0] };
export function laden(P, k, pack = 0) { const o = { ...P, aim: P.aim * (1 - k), lean: P.lean + (P.lean * 0.45 - 0.1 - P.lean) * k, twist: P.twist * (1 - k * 0.8), roll: P.roll * (1 - k * 0.5), hy: P.hy * (1 - k * 0.4), hx: P.hx + 0.1 * k }; for (const n in ARMS) o[n] = P[n].map((v, i) => v + (ARMS[n][i] - v) * k); o.gun[2] -= pack * k; return o; }   // pack: how far what's on their back sticks out

// where that puts them: their own up goes along the arms, and their front faces the sky
const TILT = 0.42, turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.cos(TILT), Math.sin(TILT), 0), new THREE.Vector3(-Math.sin(TILT), Math.cos(TILT), 0))), at = new THREE.Vector3(), q = new THREE.Quaternion(), hip = new THREE.Vector3();
export function cradled(by, who, out = { p: new THREE.Vector3(), q: new THREE.Quaternion(), h: new THREE.Vector3() }) {   // h: where their hips are
  const s = by.bone.spine, f = by.fit, H = who.fit ? who.pose.hip * who.fit.hip : who.pose.hip; s.updateWorldMatrix(true, false); s.getWorldQuaternion(q); out.q.copy(q).multiply(turn);
  at.set(-0.08, 0.03 * (f?.up || 1), 0.3 * (f?.out || 1)).applyMatrix4(s.matrixWorld); out.h.copy(at); out.p.copy(at).sub(hip.set(0, H, 0).applyQuaternion(out.q)); return out;
}

// ---- picking up, and putting down ----
const ease = k => k * k * (3 - 2 * k), lap = { p: new THREE.Vector3(), q: new THREE.Quaternion(), h: new THREE.Vector3() }, UP = new THREE.Vector3(0, 1, 0), DOWN_TO = { lean: 1, hx: 0.25 };
export const CARRY = {
  // every frame, once everybody's moved: whoever's being carried goes wherever the arms are. from: where they were lying. down: on their way to the ground. k: how far, to: where, turn: how much they swing round on the way, to fit
  bear() {
    for (const a of this.actors.values()) if (a.arms) {
      const b = this.of(a.arms), { p, q, h } = cradled(b.rig, a.rig, lap), f = a.from; if (f) { p.copy(f.p.clone().lerp(p, f.k)); q.copy(f.q.clone().slerp(q, f.k)); } if (a.down) { const { k, to, turn } = a.down, r = new THREE.Quaternion().setFromAxisAngle(UP, turn * k); q.premultiply(r); p.sub(h).applyQuaternion(r).add(h).addScaledVector(to.clone().sub(h), k); }
      a.g.position.copy(p); a.g.quaternion.copy(q); a.g.updateMatrixWorld(true); a.x = b.x; a.z = b.z; a.y = b.y;
    }
  },
  async on_carry(e) {
    const a = this.of(e.id), b = this.of(e.by), r = b.rig, h = a.rig.rag?.heart || [a.x, a.y, a.z], x0 = b.x, z0 = b.z, dx = h[0] - x0, dz = h[2] - z0, d = Math.hypot(dx, dz) || 1, step = Math.max(0, Math.min(0.55, d - 0.5)) / d;
    await this.cam(b.x, b.z, { slack: 3 }); b.ow = b.brace = b.guard = b.curl = b.hid = false; b.wall = null; b.snug = [0, 0]; b.aimAt(h[0], h[2]); r.arms = true; r.speed = 11; r.set({ ...this.kneel(1), ...DOWN_TO }); this.snd.cloth?.(); await this.tween(0.34, k => { b.x = x0 + dx * step * ease(k); b.z = z0 + dz * step * ease(k); });
    a.from = { p: a.g.position.clone(), q: a.g.quaternion.clone(), k: 0 }; a.arms = b.id; b.load = a.id; a.rest(); this.hud.bars(); this.snd.thud(0.35); await this.tween(0.5, k => { a.from.k = ease(k); }); a.from = null; r.speed = 7; b.rest(); this.hud.float(b, 'Got you', 'good'); this.hud.sync(); await this.tween(0.32, k => { b.x = x0 + dx * step * (1 - ease(k)); b.z = z0 + dz * step * (1 - ease(k)); });
  },
  async on_lower(e) {
    const a = this.of(e.id), b = this.of(e.by), x = e.x + 0.5, z = e.z + 0.5, y = this.floor(e.x, e.z); if (!a.arms) { a.x = x; a.z = z; a.y = y; return; }   // (whoever had them has gone down, and they've already landed)
    await this.cam(b.x, b.z, { slack: 3 }); b.wall = null; b.snug = [0, 0]; b.aimAt(x, z); await this.wait(0.34); b.rig.speed = 9; b.rig.set({ ...this.kneel(1), ...DOWN_TO }); a.down = { k: 0, to: new THREE.Vector3(x, y + 0.26, z), turn: this.fits(x, y, z, new THREE.Vector3(0, 1, 0).applyQuaternion(a.g.quaternion)) };
    await this.tween(0.46, k => { a.down.k = ease(k); }); this.lay(a, x, z, y); this.snd.drop(); b.load = null; b.rig.arms = false; this.hud.bars(); await this.wait(0.2); b.rig.speed = 7; b.rest(); await this.wait(0.2);
  },
  // which way round there's most room to lie down, as a turn from the way they are. up: which way their head is
  fits(x, y, z, up) { const g = new Ground(this.lens, x, y, z), a = Math.atan2(up.x, up.z); let best = 0, most = 1e9; for (const t of [0, 1, -1, 2, -2, 3, -3, 4].map(n => n * Math.PI / 4)) { const s = Math.sin(a + t), c = Math.cos(a + t); let n = Math.abs(t) * 0.3; for (const d of [-0.75, -0.55, -0.35, -0.15, 0.15, 0.35, 0.55, 0.75]) for (const w of [-0.18, 0.18]) if (g.at(x + s * d + c * w, z + c * d - s * w) > y + 0.2) n++; if (n < most) { most = n; best = t; } } return best; },
  // which way to stand with somebody in their arms, so nobody's head is in a wall. want: the way they'd rather look
  roomy(a, x, z, want = a.face) {
    if (a.stood?.[0] === x && a.stood[1] === z && a.stood[2] === want) return a.stood[3]; const y = this.floor(x, z), g = new Ground(this.lens, x + 0.5, y, z + 0.5); let best = want, most = 1e9;
    for (const t of [0, 1, -1, 2, -2, 3, -3, 4].map(n => n * Math.PI / 4)) { const f = want + t, s = Math.sin(f), c = Math.cos(f); let n = Math.abs(t) * 0.25; for (const d of [-0.7, -0.5, -0.25, 0, 0.25, 0.5, 0.7]) for (const w of [0.2, 0.45]) if (g.at(x + 0.5 + s * w + c * d, z + 0.5 + c * w - s * d) > y + 0.6) n++; if (n < most) { most = n; best = f; } }
    a.stood = [x, z, want, best]; return best;
  },
  // out of somebody's arms and onto the ground
  lay(a, x, z, y, push = [0, 0], blow = 0) { a.g.updateMatrixWorld(true); a.arms = a.from = a.down = null; Object.assign(a, { x, z, y }); a.fall(false, { held: true, push, blow, up: 0.1 }); },
  // whoever was carrying them has gone down. e: where they end up
  fumble(b, e) { const a = b.load && this.of(b.load); b.load = null; b.rig.arms = false; if (!a?.arms) return; const x = e ? e.x + 0.5 : a.x, z = e ? e.z + 0.5 : a.z, d = Math.hypot(x - b.x, z - b.z) || 1; this.lay(a, x, z, e ? this.floor(e.x, e.z) : b.y, [(x - b.x) / d, (z - b.z) / d], 0.7); },
  // time to go, and somebody's still lying out there: go and look at each of them, before anybody's halfway to the van
  async on_stray(e) {
    const l = e.ids.map(id => this.of(id)); this.st.speed = 4; for (const [n, a] of l.entries()) { this.st.look(a.x, a.z, { dist: 12 }); if (!n) { this.snd.contact(); this.hud.sync(); this.hud.banner(l.length > 1 ? "Don't leave anybody" : `Don't leave ${SQUAD[a.kind].callsign}`, 'bad', a.kind); } this.fx.ring?.([a.x, a.y, a.z], 1.1, '#ff4d5e', 0.8); await this.wait(n ? 1.1 : 1.6); } this.st.goal.dist = 21;
  },
};
