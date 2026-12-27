// A test player: sensible, not clever. Used to check that fights finish and roughly how hard they are.
import { Fight, def, dist } from '../sim/fight.js';
export function playTurn(F, log) {
  const s = F.s;
  for (let guard = 0; guard < 40 && !s.over; guard++) {
    const u = F.up.filter(o => o.ap > 0).sort((a, b) => best(F, b).v - best(F, a).v)[0]; if (!u) break;
    const n = JSON.stringify([u.ap, u.x, u.z, u.ammo]); act(F, u); if (JSON.stringify([u.ap, u.x, u.z, u.ammo]) === n) { u.ap = 0; }
  }
}
const best = (F, u, x = u.x, z = u.z) => { let v = 0, t = null; if (u.ammo < 1) return { v, t }; for (const m of F.targets(u, x, z)) { const o = F.odds(u, m, { x, z }), avg = (o.dmg[0] + o.dmg[1]) / 2 - (m.armour || 0); let q = o.hit / 100 * avg + (avg >= m.hp ? o.hit / 40 : 0) + o.crit / 100; if (m.kind === 'clutch' && F.inView().length > 1) q *= 0.4; if (q > v) { v = q; t = m; } } return { v, t }; };
export function act(F, u) {
  const d = def(u), down = F.squad.filter(o => o.state === 'down' && !o.steady);
  if (F.can(u, 'patch')) { const h = F.powerTargets(u, 'patch').find(o => o.state === 'down' || o.hp <= o.max - 4); if (h) return F.power(u, 'patch', h); }
  if (F.savable(u).length) return F.steady(u, F.savable(u)[0]);
  if (F.can(u, 'thump') && F.blast(u.x, u.z, 2.3).length >= 2) return F.power(u, 'thump');
  if (F.can(u, 'arc')) { const t = F.powerTargets(u, 'arc').find(m => F.arcChain(m).length >= 2 || m.hp <= 2); if (t) return F.power(u, 'arc', t); }
  if (F.can(u, 'frag')) for (const m of F.inView()) if (dist(m, u) <= 8) { const b = F.blast(m.x, m.z, 1.9, true); if (b.length >= 2 && b.every(o => o.side === 'moth')) return F.power(u, 'frag', [m.x, m.z]); }
  if (u.ammo < 1) return F.reload(u);
  const foes = F.inView(), here = best(F, u), r = F.range(u), list = [...r.cost].filter(([, c]) => c <= d.move * Math.min(1, u.ap));
  const danger = (x, z) => { let s = 0; for (const m of foes) if (!def(m).still && F.field.sees(m.x, m.z, x, z)) s += def(m).cover ? [3, 1.4, .5][F.field.coverFrom(x, z, m.x, m.z)] : Math.hypot(m.x - x, m.z - z) < 7 ? 1.2 : 0; return s; };
  const goal = down[0] || F.moths.find(m => m.kind === 'clutch') || F.moths[0]; if (!goal) return;
  F._g ??= {}; const key = goal.id + ':' + F.s.turn; F._g[key] ??= F.field.reach(goal.x, goal.z, 60).cost; const far = i => F._g[key].get(i) ?? 60;
  if (u.ap === 2 || (!here.t && F.s.turn < 2)) {
    let bi = null, bs = -1e9;
    for (const [i, c] of list) { const x = i % F.field.w, z = Math.floor(i / F.field.w), b = best(F, u, x, z), cov = Math.max(...F.field.covers(x, z)); const s = (u.ap === 2 ? b.v * 1.6 : 0) - danger(x, z) - (foes.length ? 0 : far(i) * 0.25) - (foes.length ? far(i) * 0.03 : 0) + cov * 0.4 - c * 0.02 - (F.up.some(o => o !== u && Math.hypot(o.x - x, o.z - z) < 1.5) ? 0.3 : 0); if (s > bs) { bs = s; bi = i; } }
    if (bi !== null && bi !== r.start) return F.move(u, bi % F.field.w, Math.floor(bi / F.field.w));
  }
  if (here.t && F.odds(u, here.t).hit >= 25) return F.shoot(u, here.t);
  if (u.ammo < 2) return F.reload(u);
  return F.overwatch(u);
}
export function playFight(level, seed) { const F = Fight.begin(level, seed); while (!F.s.over && F.s.turn < 60) { playTurn(F); F.endTurn(); } return F; }
