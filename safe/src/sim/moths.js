// What the moths do with their turn.
import { T } from '../data/tuning.js';
import { def, dist, gun } from './fight.js'; import { stalk } from './moth.js';

const seen = F => F.up.filter(u => !u.hid);   // anybody who has slipped out of sight can't be gone after

const who = m => ({ climbs: def(m).climbs, smashes: def(m).smashes });
const spots = (F, m, max) => { const r = F.field.reach(m.x, m.z, max, F.taken(m), who(m)); return { r, list: [...r.cost.keys()].filter(i => F.field.f.stand[i] >= 0).map(i => ({ i, x: i % F.field.w, z: Math.floor(i / F.field.w), c: r.cost.get(i) })) }; };
const go = (F, m, r, i, dash) => { const p = r.path(i).slice(1); if (p.length) F.walk(m, p, { how: def(m).flies ? 'fly' : 'run', dash }); };

// how exposed a tile is to everybody who could shoot at it
const danger = (F, x, z) => { let s = 0; for (const u of F.up) if (Math.hypot(u.x - x, u.z - z) < 13 && F.field.sees(u.x, u.z, x, z)) s += [22, 9, 3][F.field.coverFrom(x, z, u.x, u.z)]; return s; };

// Just been spotted: run for cover, for free, without attacking
export function scatter(F, m) {
  const d = def(m), { r, list } = spots(F, m, d.move * 0.75); if (!F.up.length) return;
  let best = null, bs = -1e9; const near = p => Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z)));
  for (const p of list) { const s = d.cover ? -danger(F, p.x, p.z) - Math.abs(near(p) - 7) - p.c * 0.3 : -Math.abs(near(p) - 5) * 1.5 - (F.up.some(u => F.field.sees(u.x, u.z, p.x, p.z)) ? 4 : 0) - p.c * 0.1; if (s > bs) { bs = s; best = p; } }
  if (best && best.i !== r.start) go(F, m, r, best.i, true);
}

// civilians are only in danger once you can see them: nobody should die where you couldn't have known
const prey = F => [...seen(F), ...F.civs.filter(c => F.visible(c)), ...F.items.filter(i => i.kind === 'genny')];

function biter(F, m) {
  const d = def(m), once = spots(F, m, d.move), twice = d.move * 2; let act = m.stun ? 1 : 2;
  // somebody it can get to and still bite?
  const next = (p, t) => Math.max(Math.abs(p.x - t.x), Math.abs(p.z - t.z)) === 1 && F.field.clear(p.x, p.z, t.x, t.z);
  let best = null, bs = -1e9;
  for (const t of prey(F)) for (const p of act === 2 ? once.list : [once.list.find(q => q.c === 0)]) if (p && next(p, t)) {
    let s = 20 - p.c * 0.4 + (t.side === 'civ' ? -9 : t.side === 'item' ? -3 : 0) + (t.hp <= d.melee[1] ? 6 : 0) - t.hp * 0.5 - F.moths.filter(o => o !== m && next(o, t)).length * 3 - danger(F, p.x, p.z) * 0.05;
    if (s > bs) { bs = s; best = { p, t }; }
  }
  if (best) { go(F, m, once.r, best.p.i); if (m.state === 'ok' && next(m, best.t) && best.t.state === 'ok') F.fire(m, best.t); if (d.dives && act === 2 && m.state === 'ok' && !F.s.over) flyOff(F, m, d.move - best.p.c); return; }
  // otherwise get closer, but stop short of the open where it can
  const all = spots(F, m, act === 2 ? twice : d.move), goal = nearest(F, m); if (!goal) return;
  let bp = null; bs = -1e9;
  for (const p of all.list) { const w = pathGuess(F, p, goal); const s = -w - (danger(F, p.x, p.z) ? 1.5 : 0); if (s > bs) { bs = s; bp = p; } }
  if (bp) go(F, m, all.r, bp.i);
}
// real walking distance to a target, worked out once for each target and turn
function pathGuess(F, p, goal) { const k = goal.x + ',' + goal.z; if (F.maps?.key !== k + F.s.turn) { const r = F.field.reach(goal.x, goal.z, 60, new Set(), { climbs: true }); F.maps = { key: k + F.s.turn, cost: r.cost }; } return F.maps.cost.get(p.i ?? F.field.i(p.x, p.z)) ?? 99; }
const nearest = (F, m) => prey(F).filter(u => u.side !== 'civ' || dist(u, m) < 5).sort((a, b) => dist(a, m) - dist(b, m))[0];

function shooter(F, m) {
  const d = def(m), w = gun(m), { r, list } = spots(F, m, d.move); const act = m.stun ? 1 : 2;
  let best = null, bs = -1e9; const here = list.find(p => p.c === 0);
  const value = p => {
    let shot = 0, at = null;
    for (const t of prey(F)) { if (Math.hypot(t.x - p.x, t.z - p.z) > w.range || !F.field.sees(p.x, p.z, t.x, t.z)) continue; const o = t.side !== 'squad' ? { hit: 60, dmg: w.dmg, crit: 0, flanked: false } : F.odds(m, t, { x: p.x, z: p.z }); const v = o.hit * 0.3 + (o.flanked ? 7 : 0) + (t.hp <= o.dmg[1] ? 5 : 0) + (t.side === 'civ' ? -9 : t.side === 'item' ? -5 : 0) + (w.webs ? (t.web ? -8 : t.ap ? 2 : 0) : 0); if (v > shot) { shot = v; at = t; } }
    return { shot, at };
  };
  for (const p of act === 2 ? list : [here]) {
    const v = value(p), near = Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z)));
    const s = v.shot - danger(F, p.x, p.z) * 0.8 - (near < 3 ? 8 : 0) - p.c * 0.25 - (v.at ? 0 : near * 0.8) + (F.field.standAt(p.x, p.z) > 1 ? 1 : 0);
    if (s > bs) { bs = s; best = { p, at: v.at }; }
  }
  if (!best) return;
  if (best.p !== here) go(F, m, r, best.p.i);
  if (m.state !== 'ok') return;
  const now = value({ x: m.x, z: m.z });
  if (now.at) { const o = now.at.side !== 'squad' ? { hit: 60 } : F.odds(m, now.at); if (o.hit >= 22) { F.fire(m, now.at); return; } }
  m.ow = true; if (F.visible(m)) F.ev.push({ t: 'status', id: m.id, what: 'overwatch' });
}

// Hawk: in, bite, and away again with whatever is left of its move
function flyOff(F, m, left) { const { r, list } = spots(F, m, Math.max(3, left)); let best = null, bs = -1e9; for (const p of list) { const near = Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z)), 12), s = near - danger(F, p.x, p.z) * 0.12; if (s > bs) { bs = s; best = p; } } if (best && best.c > 0) go(F, m, r, best.i); }
// Luna: doesn't fight. Stays in the middle of the others, out of the way of whoever is hunting it
function keeper(F, m) {
  const { r, list } = spots(F, m, def(m).move), others = F.moths.filter(o => o !== m && o.awake && !def(o).still); let best = null, bs = -1e9;
  for (const p of list) { const near = Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z))), s = others.filter(o => Math.hypot(o.x - p.x, o.z - p.z) <= T.ward).length * 6 - danger(F, p.x, p.z) * 0.35 - Math.max(0, 6 - near) * 2 - (others.length ? Math.min(...others.map(o => Math.hypot(o.x - p.x, o.z - p.z))) * 0.6 : 0) - p.c * 0.1; if (s > bs) { bs = s; best = p; } }
  if (best && best.c > 0) go(F, m, r, best.i);
}

const ORDER = ['great', 'weaver', 'duster', 'atlas', 'grub', 'hawk', 'luna', 'clutch'];
export function mothTurn(F) {
  for (const m of F.moths) m.ow = false;
  for (const m of [...F.moths].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))) {
    if (m.state !== 'ok' || F.s.over || def(m).still) continue;
    if (!m.awake) { wander(F, m); continue; }
    if (m.fresh) { m.fresh = false; continue; }          // only just met: it had its scramble
    if (!prey(F).length) break;
    if (def(m).big) { stalk(F, m); continue; }
    if (F.visible(m)) F.ev.push({ t: 'focus', id: m.id });
    if (def(m).wards) keeper(F, m); else if (def(m).melee) biter(F, m); else shooter(F, m);
    m.stun = false;
  }
  F.look();
}
// Unaware ones drift towards the last thing they heard
function wander(F, m) {
  const n = F.s.noise; if (F.moths.filter(o => o.awake && !def(o).still).length > 2) return;   // enough going on already
  if (!n || m.guard || Math.hypot(n[0] - m.x, n[1] - m.z) > T.hearing) return;
  const { r, list } = spots(F, m, T.drift); let best = null, bd = 1e9;
  for (const p of list) { const d = Math.hypot(p.x - n[0], p.z - n[1]); if (d < bd) { bd = d; best = p; } }
  if (best && best.c > 0) { go(F, m, r, best.i); F.look(); F.notice(); }
}
