// The Moth, on a night it can be beaten. Added on to Play, like acts.js. How it lands and goes for people started out in last.js; this is what's only in this fight.
// The two marks on the ground, who it's watching and where it's coming down, are drawn by eyes() and stay until it has made its move.
import { DREAD } from './dread.js'; import { SQUAD } from '../data/units.js'; import { planOf } from '../sim/moth.js'; import { T } from '../data/tuning.js';
const list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, RED = '#ff4d5e';
export const watched = who => `It's watching ${list(who.map(k => SQUAD[k].name))}`;

export const MOTH = {
  // what it's going to do next, on the ground
  eyes(plan = planOf(this.F)) {
    const M = this.hud.game?.marks; if (!M) return; M.drop('ringPrey0', 'ringPrey1', 'ringDrop'); for (const a of this.actors.values()) a.prey = false; if (!plan) return;
    if (plan.do === 'hunt') plan.who.forEach((id, n) => { const t = this.of(id); if (t.state !== 'ok') return; t.prey = true; const g = M.target('ringPrey' + n, RED); g.on = t; g.y0 = 0.07; });
    if (plan.do === 'drop') M.shade('ringDrop', plan.x, plan.z, T.dropRadius, RED);
  },
  async on_watch(e) {
    const a = this.of(e.id), L = e.who.map(id => this.of(id)); await this.cutBack(0.1); this.st.speed = 4.5; a.aimAt(L[0].x, L[0].z); await this.cam(a.x, a.z, { slack: 1.5, dist: 17 }); a.rig.speed = 5; a.rig.set(DREAD.still); this.snd.growl('dread', 0.8); await this.wait(0.55); this.hud.banner(watched(L.map(t => t.kind)), 'bad'); this.eyes({ do: 'hunt', who: e.who });
    for (const t of L) { this.st.look(t.x, t.z, { dist: 15 }); this.snd.no(); t.aimAt(a.x, a.z); t.pop = 0.3; t.rig.face?.('hurt'); this.wait(1.6).then(() => t.rig.face?.('calm')); await this.wait(0.8); } this.hud.bars(); a.rest(); await this.wait(0.2); this.st.speed = 7;
  },
  // it's trying to say something. close: near enough to see its face, and it looks at whoever it's saying it to
  async on_murmur(e) {
    const a = this.of(e.id), t = e.to !== undefined && e.to !== null && this.of(e.to), r = a.rig, w = this.st.wide, snd = { where: 'utter', stuck: 'utter', nearly: 'utter', word: 'utter', noise: 'mutter', ff: 'huff', last: 'home' }[e.how];
    const say = (at, cls, secs = 3) => { const m = this.hud.mutter(e.text, at, cls); this.wait(secs).then(m.end); };
    if (e.last) {   // face down in the road, from right beside it
      const h = [a.x + Math.sin(a.a) * 2.3, a.y + 0.6, a.z + Math.cos(a.a) * 2.3], S = []; for (const q of [0.55, -0.55, 0.85, -0.85, 0.25, 1.2, -1.2]) for (const d of w ? [2.5, 2.1] : [2.9, 2.4]) for (const y of [0.55, 1]) { const at = k => [h[0] + Math.sin(a.a + q) * d * k, a.y + y, h[2] + Math.cos(a.a + q) * d * k]; S.push({ kind: 'both', need: 'T', secs: 6, fov: w ? 40 : 52, at: at(1), look: [h[0], h[1] + (w ? 0 : 0.1), h[2]], to: { at: at(0.82), fov: w ? 36 : 46 } }); }
      await this.wait(0.35); this.film(this.room(S, [a]), { T: h }, [a], null, []); await this.wait(0.55); this.snd[snd](); say(() => [h[0], h[1] - 0.45, h[2]], 'last', 4); await this.wait(2.6); return;
    }
    if (!a.on || a.state !== 'ok') return; await this.cutBack(0.15); this.busyness = 0; if (t && !a.open) a.aimAt(t.x, t.z); if (!a.open) { r.speed = 4; r.set({ ...DREAD.still, lean: 0.36, hx: 0.12, twist: 0.1 }); } const f = a.face, low = a.open ? 1.35 : 2.05, out = a.open ? 0.75 : 0.35, head = [a.x + Math.sin(f) * out, a.y + low, a.z + Math.cos(f) * out], shots = [];
    for (const q of [0.42, -0.42, 0.7, -0.7, 0.15, 1, -1]) for (const d of w ? [2.9, 2.4] : [3.3, 2.7]) shots.push({ kind: 'both', need: 'T', secs: 3, fov: w ? 42 : 52, at: [head[0] + Math.sin(f + q) * d, a.y + low * 0.72, head[2] + Math.cos(f + q) * d], look: [head[0], head[1] - (w ? 0.1 : 0.25), head[2]], to: { at: [head[0] + Math.sin(f + q) * d * 0.86, a.y + low * 0.78, head[2] + Math.cos(f + q) * d * 0.86], fov: w ? 38 : 47 } });
    await this.wait(0.12); if (!this.film(this.room(shots, [a]), { T: head }, [a], null, [])) { this.st.speed = 4.5; await this.cam(a.x, a.z, { slack: 1, dist: 13 }); } this.snd[snd](); if (this.snd.c) this.snd.dip(0.35, 1.8); say(() => [head[0], head[1] - 0.62, head[2]]);
    this.tween(1.7, q => { if (a.state !== 'ok') return; const s = Math.sin(q * 23) * Math.sin(q * Math.PI); if (a.open) (a.nudge ||= [0, 0])[0] = s * 0.03; else { r.goal.twist = 0.1 + s * 0.16; r.goal.hx = 0.12 + Math.sin(q * 31) * 0.1 * Math.sin(q * Math.PI); } }); await this.wait(1.75);
  },
  // they've got out of its sight
  async on_lost(e) { const a = this.of(e.id), t = this.of(e.to); await this.cam(a.x, a.z, { slack: 2, dist: 17 }); a.rig.speed = 7; a.rig.set({ ...DREAD.still, twist: 0.5 }); this.snd.growl('dread', 0.5); await this.wait(0.3); a.rig.set({ ...DREAD.still, twist: -0.5 }); this.hud.float(t, t.hid ? "It can't see them" : 'Out of sight', 'good'); await this.wait(0.45); },
  async on_shadow(e) { this.st.speed = 4; this.st.look(e.x + 0.5, e.z + 0.5, { dist: 17 }); await this.wait(0.35); this.snd.fall(); this.eyes({ do: 'drop', x: e.x, z: e.z }); this.hud.banner('Get out from under it', 'bad'); for (const o of this.actors.values()) if (o.side === 'squad' && o.state === 'ok' && !o.moving && Math.hypot(o.x - e.x - 0.5, o.z - e.z - 0.5) < 6) { o.aimAt(e.x + 0.5, e.z + 0.5); o.rig.goal.hx = -0.5; } await this.wait(1.3); this.st.speed = 7; },
  // and down, on top of whoever is still there
  async on_drop(e, ev, k) {
    const a = this.of(e.id), at = [e.x + 0.5, 0.05, e.z + 0.5], near = this.nearest({ x: at[0], z: at[2] }); await this.cutBack(0); this.st.speed = 5; this.st.look(at[0], at[2], { dist: 17 }); await this.wait(0.4); this.snd.fall(); const M = this.hud.game.marks.parts.ringDrop; await this.tween(0.6, q => { if (M) M.dark.material.opacity = 0.34 + q * 0.45; this.st.shake = Math.max(this.st.shake, q * 0.12); });
    [a.x, a.z, a.y] = [at[0], at[2], this.floor(e.x, e.z)]; a.gone = false; a.on = true; a.fade = 1; a.moving = true; if (near) { a.aimAt(near.x, near.z); a.a = a.face; } a.rig.snap(DREAD.curl); await this.tween(0.13, q => { a.lift = 13 * (1 - q); }); a.lift = 0; a.moving = false; this.eyes(null);
    for (const n of e.gone || []) this.breakProp(n); this.st.shake = 1; this.hud.jolt(); this.snd.boom(); this.snd.thump(); this.fx.thump(at, T.dropRadius + 0.6); this.fx.dust(at, 30, undefined, 0.32, 0.8); this.see(e.vis);
    for (const o of ev.slice(k + 1).filter(q => q.t === 'hurt').map(q => this.of(q.id))) if (o !== a) { const d = Math.hypot(o.x - a.x, o.z - a.z) || 1; o.push = [(o.x - a.x) / d, (o.z - a.z) / d]; o.blow = 1.3; o.by = { blast: 1 }; } await this.wait(0.3); a.rig.speed = 8; a.rig.set(DREAD.still); await this.wait(0.2);
  },
  async on_stuck(e) { const a = this.of(e.id); a.open = 1; await this.cam(a.x, a.z, { slack: 1, dist: 15 }); a.rig.speed = 14; a.rest(); this.snd.growl('dread', 1); this.hud.banner("It's stuck", 'good'); this.hud.float(a, 'Easier to hurt', 'good'); this.tween(1, q => { this.st.shake = Math.max(this.st.shake, 0.13 * Math.sin(q * 9) ** 2); if (a.nudge = a.nudge || [0, 0]) a.nudge[0] = Math.sin(q * 42) * 0.05; }); await this.wait(1.15); },
  async slash(e) {
    const a = this.of(e.from), t = this.of(e.to), r = a.rig, x = a.x, z = a.z; a.open = 0; if (t.prey) { this.hud.game.marks.drop('ringPrey0', 'ringPrey1'); t.prey = false; this.hud.bars(); } a.aimAt(t.x, t.z); if (t.side === 'squad') { t.aimAt(a.x, a.z); t.rig.face?.('shout'); } this.film(this.over(a, t), { T: [a.x, a.y + 1.8, a.z] }, [a, t], null, [t]); if (!this.filmed) this.st.look((x + t.x) / 2, (z + t.z) / 2, { dist: 12 });
    this.busyness = 0; r.speed = 7; r.set(DREAD.raise); this.snd.growl('dread'); await this.wait(0.62); const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz) || 1, go = Math.max(0, d - 1.35); r.speed = 32; r.set(DREAD.strike); this.snd.slash(); await this.tween(0.1, q => { a.x = x + dx / d * go * q; a.z = z + dz / d * go * q; });
    if (e.hit) { this.st.shake = 0.6; this.snd.bite(); this.snd.thump(); t.push = [dx / d, dz / d]; t.blow = 1.35; this.fx.impact(t.chest(), '#ffe9c8', 12); this.slowmo(0.2, 0.16); } else { this.st.shake = 0.3; this.hud.float(t, 'Dodged', 'miss'); this.snd.miss(); this.fx.dust([t.x, t.y, t.z], 8, undefined, 0.14, 0.4); t.pop = 0.5; }
    this.wait(0.45).then(() => { if (a.state !== 'ok') return; a.rest(); this.tween(0.35, q => { if (a.moving) return; a.x = x + dx / d * go * (1 - q); a.z = z + dz / d * go * (1 - q); }); }); await this.wait(0.3);
  },
  // something on the ground there that it would go straight through
  under(x, z) { const n = this.F.field.propAt(x, z), p = this.F.level.props[n]; return p && p.h <= 1.4 && p.kind !== 'van' ? n : -1; },
  // it gets one last scream in, and then it goes over, the way there's most room, and stays there
  async felled(a) {
    const r = a.rig, f = this.F.field, w = this.st.wide; a.state = 'dead'; a.body = true; a.open = 0; this.eyes(null); this.hud.bars(); this.hud.sync(); this.snd.tune('none'); this.fx.ichor([a.x, a.y + 1.8, a.z], 4); await this.cutBack(0.25);
    let way = a.a, most = -99; for (let k = 0; k < 16; k++) { const q = k / 16 * Math.PI * 2; let n = 0; for (let d = 0.8; d < 3.3; d += 0.6) for (const s of [-1, -0.5, 0, 0.5, 1]) { const px = Math.floor(a.x + Math.sin(q) * d + Math.cos(q) * s), pz = Math.floor(a.z + Math.cos(q) * d - Math.sin(q) * s); if (f.standAt(px, pz) !== 0) n -= this.under(px, pz) < 0 ? 5 : 1.5; if ([...this.actors.values()].some(o => o !== a && o.on && o.state !== 'gone' && Math.floor(o.x) === px && Math.floor(o.z) === pz)) n -= 4; } n -= Math.abs(Math.sin((q - a.a) / 2)); if (n > most) { most = n; way = q; } }
    const at = (q, d, h) => [a.x + Math.sin(way + q) * d, h, a.z + Math.cos(way + q) * d], shots = []; for (const q of [0.75, -0.75, 1.1, -1.1, 1.6, -1.6, 0.4, -0.4]) for (const need of ['TL', 'T']) for (const d of [w ? 4.9 : 5.6, 4.2]) shots.push({ kind: 'both', need, secs: 4, fov: w ? 48 : 60, at: at(q, d, 0.55), look: [a.x, a.y + 1.6, a.z], to: { at: at(q, d * 1.02, 1.5), look: [a.x + Math.sin(way) * 1.1, a.y + 0.55, a.z + Math.cos(way) * 1.1], fov: w ? 47 : 58 } }); shots.sort((p, q) => q.need.length - p.need.length);
    a.aimAt(a.x + Math.sin(way), a.z + Math.cos(way)); const shot = this.film(this.room(shots, [a]), { T: [a.x, a.y + 1.6, a.z], L: [a.x + Math.sin(way) * 1.6, 0.7, a.z + Math.cos(way) * 1.6] }, [a], null, []); if (!shot) await this.cam(a.x, a.z, { slack: 1, dist: 14 });
    r.speed = 5; r.set(DREAD.raise); this.snd.screech(); this.tween(1, q => { this.st.shake = Math.max(this.st.shake, 0.28 * Math.sin(q * Math.PI)); }); await this.wait(1.05); r.speed = 6; r.set({ ...DREAD.curl, twist: 0.4 }); this.fx.ichor([a.x, a.y + 1.6, a.z], 3); this.snd.squelch(); await this.wait(0.4); r.set({ ...DREAD.curl, twist: -0.4, hip: 0.95 }); await this.wait(0.45); this.slowmo(0.4, 0.8); r.speed = 4; r.set(DREAD.fallen);
    await this.tween(0.75, q => { a.tilt = q * q * 1.42; a.lift = q * 0.3; }); this.st.shake = 0.9; this.snd.boom(); this.snd.drop(true); for (let d = 0.8; d < 3.3; d += 0.6) for (const s of [-1, 0, 1]) { const n = this.under(Math.floor(a.x + Math.sin(way) * d + Math.cos(way) * s), Math.floor(a.z + Math.cos(way) * d - Math.sin(way) * s)); if (n >= 0) this.breakProp(n); }
    const g = [a.x + Math.sin(way) * 1.7, a.y + 0.05, a.z + Math.cos(way) * 1.7]; this.fx.thump(g, 2.2); this.fx.dust(g, 34, undefined, 0.32, 1); 
    for (let k = 0; k < 9; k++) { this.fx.puffs.add({ p: [g[0] + (Math.random() - 0.5) * 2, 0.5, g[2] + (Math.random() - 0.5) * 2], v: [0, 0.5 + Math.random() * 0.6, 0], c: ['#cfc4b8', '#a89a94', '#8f7a92'][k % 3], s: 0.12, life: 1.8, grow: true, drag: 1 }); await this.wait(0.13); } await this.wait(0.7);
  },
};
