// The Moth: the second boss. It always shows what it's going to do a turn before it does it, and the squad gets that turn to do something about it.
// F.s.moth is all it remembers: id, plan (what it's about to do), last (who it went for), hunts (since it was last in the air), rage (0, 1 or 2)
//   { do: 'wait' }                 it's only just seen them
//   { do: 'hunt', who: [ids] }     it's watching them. If it can see them on its turn, it's on them
//   { do: 'drop', x, z }           it's up out of sight, and that's where its shadow is
import { T } from '../data/tuning.js'; import { room } from './stand.js';
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const mothOf = F => F.s.moth && F.unit(F.s.moth.id), planOf = F => (mothOf(F)?.state === 'ok' && F.s.moth.plan) || null;
export const hunted = (F, u) => { const p = planOf(F); return p?.do === 'hunt' && p.who.includes(u.id); };
// can it see somebody? It's tall enough to look over low things, and it doesn't miss much
export const spies = (F, m, t) => t.state === 'ok' && !t.hid && F.field.sees(m.x, m.z, t.x, t.z, T.mothSight);
export const under = (F, p, u) => gap(p, u) <= T.dropRadius + 0.01;

export function wake(F, [x, z], dark = 0) { const m = F.add({ side: 'moth', kind: 'great', x, z, pod: 900, awake: true }); m.hp = m.max = T.mothHp + dark * T.mothDark; F.s.moth = { id: m.id, plan: { do: 'wait' }, last: [], hunts: 0, rage: 0 }; return m; }

// its turn: do what it said it would, then make up its mind about the next one
export function stalk(F, m) {
  const B = F.s.moth, p = B.plan, rage = m.hp <= m.max / 3 ? 2 : m.hp <= m.max * 2 / 3 ? 1 : 0; m.open = 0; F.ev.push({ t: 'focus', id: m.id });
  if (p.do === 'drop') { if (!drop(F, m, p)) return; B.hunts = 0; B.rage = Math.max(B.rage, rage); return watch(F, m); }
  if (rage > B.rage) { B.rage = rage; return rise(F, m, true); }   // it's been hurt, and it's had enough of that
  if (p.do === 'hunt') { for (const id of p.who) { const t = F.unit(id); if (m.state !== 'ok' || F.s.over) return; if (t.state === 'ok') hunt(F, m, t); } if (m.state !== 'ok' || F.s.over) return; B.hunts++; }
  if (p.do !== 'wait' && B.hunts >= T.mothHunts) return rise(F, m); watch(F, m);
}
// somebody it was watching. If they've got out of its sight it comes looking, but it doesn't get to touch them
function hunt(F, m, t) {
  const found = spies(F, m, t); if (!found) F.ev.push({ t: 'lost', id: m.id, to: t.id }); if (found || !t.hid) { const [x, z] = room(F, t, m); if (x !== m.x || z !== m.z || found) { m.x = x; m.z = z; F.ev.push({ t: 'swoop', id: m.id, x, z, to: t.id }); F.look(); F.ev.push({ t: 'vis', vis: [...F.s.vis] }); F.reactions(m); F.trip(m); if (m.state === 'ok') F.riposte(m); } }
  if (found && m.state === 'ok' && t.state === 'ok' && !F.s.over) F.fire(m, t);
}
// who's next: somebody it can see, and not whoever it's just been for if there's anybody else
function watch(F, m) {
  const B = F.s.moth, all = F.up.filter(u => !u.hid); if (!all.length || F.s.over) return; const near = u => gap(u, m) + (spies(F, m, u) ? 0 : 30) + (B.last.includes(u.id) ? 12 : 0) + F.rand() * 5, who = all.map(u => [near(u), u.id]).sort((a, b) => a[0] - b[0]).slice(0, B.rage > 1 ? 2 : 1).map(q => q[1]);
  B.last = who; B.plan = { do: 'hunt', who }; F.ev.push({ t: 'watch', id: m.id, who }); F.say(who[0], who.length > 1 ? 'moth_two' : 'moth_watch');
}
// up, out of sight, calling the others in on its way. Its shadow settles on whichever bit of the street has most of them in it
function rise(F, m, hurt) {
  const B = F.s.moth; let best = null, most = -1; for (const u of F.up) { const n = F.up.filter(o => gap(o, u) <= T.dropRadius).length - gap(u, m) * 0.01 + (F.field.standAt(u.x, u.z) === 0 ? 0.1 : 0); if (n > most) { most = n; best = u; } }
  F.ev.push({ t: 'rise', id: m.id, hurt: !!hurt }); m.up = true; m.x = m.z = -9; m.mark = 0; B.plan = { do: 'drop', x: best.x, z: best.z }; F.ev.push({ t: 'shadow', x: best.x, z: best.z, r: T.dropRadius }); F.say(null, 'moth_up'); if (F.moths.filter(o => o !== m && !F.still(o)).length < T.mothPack) F.reinforce();
}
// and down again. Whoever is still under it gets hurt. If nobody is, it's hit the road with everything it had, and it's stuck there for a turn
function drop(F, m, p) {
  const f = F.field, on = F.up.concat(F.civs).filter(u => under(F, p, u)), at = F.free(p.x, p.z), gone = []; F.level.props.forEach((q, n) => { if (q.kind === 'van' || F.s.f.gone.includes(n) || q.h > 2.6) return; const x = Math.max(q.x, Math.min(p.x, q.x + q.w - 1)), z = Math.max(q.z, Math.min(p.z, q.z + q.d - 1)); if (Math.hypot(x - p.x, z - p.z) <= 1.5 && !F.s.units.some(u => u.state === 'ok' && f.propAt(u.x, u.z) === n) && f.smash(n)) gone.push(n); });
  const [x, z] = F.free(p.x, p.z) || at; m.up = false; m.x = x; m.z = z; F.look(); F.ev.push({ t: 'drop', id: m.id, x, z, gone, vis: [...F.s.vis] }); for (const u of on) if (!F.s.over) F.harm(u, F.between(T.dropDmg), m, { bite: true });
  if (F.s.over) return false; if (!on.length) { m.open = 1; F.ev.push({ t: 'stuck', id: m.id }); F.say(null, 'moth_stuck'); } F.trip(m); if (m.state === 'ok') F.riposte(m); return m.state === 'ok' && !F.s.over;
}
