// What nobody on the squad sees: the first time the nest is beaten, after they've gone home, the great Ant comes down to look at what's left of it. Added on to Play, like last.js.
import { DREAD } from './dread.js';
const ease = t => t * t * (3 - 2 * t);
// The nest's street, afterwards: the silk burnt off it, a clear bit of road in the middle, and `burnt` for the city to draw what's left
export function burn(L) {
  const mid = [...L.nests].sort((a, b) => Math.abs(a[0] - L.w / 2) + Math.abs(a[1] - 12) * 0.6 - Math.abs(b[0] - L.w / 2) - Math.abs(b[1] - 12) * 0.6)[0], near = p => Math.hypot(p.x + p.w / 2 - mid[0] - 0.5, p.z + p.d / 2 - mid[1] - 2.5) < 7, silk = L.props.filter(p => p.kind === 'silk');
  return { ...L, mid, burnt: [...L.nests.map(([x, z]) => [x + 0.5, z + 0.5, 1.35]), ...silk.map(p => [p.x + p.w / 2, p.z + p.d / 2, 0.75])], props: L.props.filter(p => p.kind !== 'silk' && !(['barrier', 'crates', 'table', 'bins', 'stall'].includes(p.kind) && near(p))) };
}
export const AFTER = {
  // an empty street, the van gone, and smoke where each clutch was.
  deserted() {
    const F = this.F, L = F.level; for (const u of F.s.units) u.state = 'gone'; F.s.vis.fill(1); F.s.seen.fill(1); this.sync(true); for (const a of this.actors.values()) { a.gone = true; a.on = false; a.fade = 0; } this.hud.game.clear(); this.st.see(F.s.vis, F.s.seen, true); this.st.want?.fill(1);
    const n = L.props.findIndex(p => p.kind === 'van'); if (this.city.props[n]) this.city.props[n].visible = false; for (const s of this.city.signs || []) s.visible = false; this.fires = (L.nests || []).map(([x, z]) => ({ p: [x + 0.5, 0.15, z + 0.5], t: Math.random() * 0.2 }));
    for (const f of this.fires) for (let k = 0; k < 14; k++) this.fx.rubble([f.p[0], 0.2, f.p[2]], 1, 1, ['#2a1c2c', '#3d2a36', '#15101a']);
  },
  smoulder(d) { for (const f of this.fires || []) if ((f.t += d) > 0.16) { f.t = 0; const [x, y, z] = f.p; this.fx.puffs.add({ p: [x + Math.random() * 0.9 - 0.45, y, z + Math.random() * 0.9 - 0.45], v: [0.22, 0.8 + Math.random() * 0.4, -0.06], c: ['#1b1a24', '#2b2733', '#3a2c30'][Math.floor(Math.random() * 3)], s: 0.17, life: 2.6, grow: true }); if (Math.random() < 0.4) this.fx.sparks.add({ p: [x, y + 0.1, z], v: [Math.random() - 0.5, 1.4 + Math.random(), Math.random() - 0.5], c: '#ff9a4d', s: 0.04, life: 1 }); } },
  async arrive(caption) {
    const F = this.F, L = F.level, st = this.st, w = st.wide, [tx, tz] = F.free(L.mid[0], L.mid[1] + 2) || L.mid, X = tx + 0.5, Z = tz + 0.5, u = F.add({ side: 'moth', kind: 'dread', x: tx, z: tz, pod: 901, awake: true }), a = this.actor(u); a.gone = true; a.on = false; a.fade = 1;
    const shoot = (list, T, S) => { const s = this.lens.pick(list, S ? { T, S } : { T }, []) || list[0]; st.film(s); this.filmed = true; return s; }, at = (q, d, h, y = 0) => [X + Math.sin(q) * d, h, Z + Math.cos(q) * d]; this.snd.tune('none'); this.wait(3.2).then(() => caption(false));
    // nobody there. The smoke going up, and the road out
    st.speed = 1.6; Object.assign(st.goal, { x: X, z: Z + 2.5, dist: w ? 21 : 25, tilt: 0.78, yaw: 0.42 }); Object.assign(st.view, { ...st.goal, z: Z + 6, dist: w ? 25 : 30 }); caption(true); await this.wait(3.4);
    // and then a shadow
    const g = this.hud.game.marks; g.shade('ringDrop', tx, tz, 2.4, '#ff4d5e'); const M = g.parts.ringDrop; for (const c of M.children) if (c !== M.dark) c.visible = false; M.dark.scale.setScalar(0.25); M.dark.material.opacity = 0; this.snd.fall(); await this.tween(1.15, k => { M.dark.scale.setScalar(0.25 + k * k * 0.75); M.dark.material.opacity = k * 0.72; st.shake = Math.max(st.shake, k * 0.1); });
    [a.x, a.z, a.y] = [X, Z, 0]; a.gone = false; a.on = true; a.fade = 1; a.state = 'ok'; a.moving = true; a.a = a.face = Math.PI * 0.1; a.rig.snap(DREAD.curl); await this.tween(0.13, k => { a.lift = 13 * (1 - k); }); a.lift = 0; a.moving = false; g.drop('ringDrop'); st.shake = 1.1; this.snd.boom(); this.snd.thump(); this.fx.thump([X, 0.05, Z], 3); this.fx.dust([X, 0.05, Z], 34, undefined, 0.34, 0.9); await this.wait(0.6); this.snd.tune('dread');
    // it gets up out of it, slowly, and doesn't make a sound
    const list = []; for (const q of [0.5, -0.5, 0.9, -0.9, 0.2, -0.2, 1.3, -1.3]) for (const d of [w ? 4.7 : 5.2, 4]) list.push({ kind: 'both', need: 'T', secs: 3.6, fov: w ? 46 : 58, at: at(q, d, 0.42), look: [X, 1.05, Z], to: { at: at(q * 0.7, d * 0.9, 0.36), look: [X, 1.95, Z], fov: w ? 43 : 54 } }); shoot(list, [X, 1.6, Z]); a.rig.speed = 1.5; a.rig.set(DREAD.loom); await this.wait(2.5);
    // it looks at what they've done: one way, and then the other
    a.rig.speed = 2.6; a.rig.set({ ...DREAD.still, twist: 0.55 }); this.snd.growl('dread', 0.5); await this.wait(1.15); a.rig.set({ ...DREAD.still, twist: -0.5 }); await this.wait(1.2);
    // and then down the road, the way they went. From behind it, and there's nothing down there but rain
    a.aimAt(X, Z + 9); a.a = a.face = 0; a.rig.speed = 3; a.rig.set(DREAD.loom); const back = []; for (const s of [1, -1]) for (const [d, h] of [[2.7, 2.5], [3.3, 2.9], [2.3, 3.1]]) back.push({ kind: 'both', need: 'S', secs: 3.4, fov: w ? 50 : 62, at: [X + s * 1.35, h, Z - d], look: [X - s * 0.5, 1.5, Z + 7], to: { at: [X + s * 1.15, h - 0.25, Z - d + 0.35], look: [X - s * 0.4, 1.35, Z + 9], fov: w ? 47 : 58 } }); shoot(back, [X, 1.9, Z], [X, 1.2, Z + 5]); await this.wait(2.7);
    // it's seen everything it needs to
    const face = []; for (const q of [0.12, -0.12, 0.35, -0.35]) for (const d of [w ? 2.7 : 3, 2.5]) face.push({ kind: 'both', need: 'T', secs: 2.6, fov: w ? 34 : 42, at: at(q, d, 1.75), look: [X, 2.25, Z + 0.2], to: { at: at(q * 0.6, d * 0.8, 1.9), look: [X, 2.3, Z + 0.2], fov: w ? 30 : 37 } }); shoot(face, [X, 2.2, Z + 0.4]); a.rig.speed = 2; a.rig.set({ ...DREAD.still, twist: 0 }); this.snd.growl('dread', 1); await this.wait(2.3);
  },
};
