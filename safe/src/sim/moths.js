// What the moths do with their turn.
import { T } from '../data/tuning.js';
import { def, dist, gun, mod, has } from './fight.js'; import { stalk } from './moth.js';

const seen = F => F.up.filter(u => !u.hid);   // anybody who has slipped out of sight can't be gone after
const fit = m => m.state === 'ok' && !m.halt;   // still able to do anything? (Gregor can stop them where they are)
const lure = t => (t.curl && has(t, 'bait') ? T.lure : 0);   // and he can make himself the one they want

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
// something with a shell turns it to whoever's closest
export function square(F, m) { if (!def(m).shell || m.state !== 'ok' || !F.up.length) return; const t = nearest(F, m) || [...F.up].sort((a, b) => dist(a, m) - dist(b, m))[0]; m.way = Math.atan2(t.x - m.x, t.z - m.z); F.ev.push({ t: 'face', id: m.id, way: m.way }); }

// civilians are only in danger once you can see them: nobody should die where you couldn't have known
const prey = F => [...seen(F), ...F.civs.filter(c => F.visible(c)), ...F.items.filter(i => i.kind === 'genny')];

function biter(F, m) {
  const d = def(m), once = spots(F, m, d.move), twice = d.move * 2; let act = m.stun ? 1 : 2;
  // somebody it can get to and still bite?
  const next = (p, t) => Math.max(Math.abs(p.x - t.x), Math.abs(p.z - t.z)) === 1 && F.field.clear(p.x, p.z, t.x, t.z);
  let best = null, bs = -1e9;
  for (const t of prey(F)) for (const p of act === 2 ? once.list : [once.list.find(q => q.c === 0)]) if (p && next(p, t)) {
    let s = 20 + lure(t) - p.c * 0.4 + (t.side === 'civ' ? -9 : t.side === 'item' ? -3 : 0) + (t.hp <= d.melee[1] ? 6 : 0) - t.hp * 0.5 - F.moths.filter(o => o !== m && next(o, t)).length * 3 - danger(F, p.x, p.z) * 0.05;
    if (s > bs) { bs = s; best = { p, t }; }
  }
  if (best) { go(F, m, once.r, best.p.i); if (fit(m) && next(m, best.t) && best.t.state === 'ok') F.fire(m, best.t); if (d.dives && act === 2 && fit(m) && !F.s.over) flyOff(F, m, d.move - best.p.c); return; }
  // otherwise get closer, but stop short of the open where it can
  const all = spots(F, m, act === 2 ? twice : d.move), goal = nearest(F, m); if (!goal) return;
  let bp = null; bs = -1e9;
  for (const p of all.list) { const w = pathGuess(F, p, goal); const s = -w - (danger(F, p.x, p.z) ? 1.5 : 0); if (s > bs) { bs = s; bp = p; } }
  if (bp) go(F, m, all.r, bp.i);
}
// real walking distance to a target, worked out once for each target and turn
function pathGuess(F, p, goal) { const k = goal.x + ',' + goal.z; if (F.maps?.key !== k + F.s.turn) { const r = F.field.reach(goal.x, goal.z, 60, new Set(), { climbs: true }); F.maps = { key: k + F.s.turn, cost: r.cost }; } return F.maps.cost.get(p.i ?? F.field.i(p.x, p.z)) ?? 99; }
const nearest = (F, m) => prey(F).filter(u => u.side !== 'civ' || dist(u, m) < 5).sort((a, b) => dist(a, m) - lure(a) - dist(b, m) + lure(b))[0];

function shooter(F, m) {
  const d = def(m), w = gun(m), { r, list } = spots(F, m, d.move); const act = m.stun ? 1 : 2;
  let best = null, bs = -1e9; const here = list.find(p => p.c === 0);
  const value = p => {
    let shot = 0, at = null;
    for (const t of prey(F)) { if (Math.hypot(t.x - p.x, t.z - p.z) > w.range || !F.field.sees(p.x, p.z, t.x, t.z)) continue; const o = t.side !== 'squad' ? { hit: 60, dmg: w.dmg, crit: 0, flanked: false } : F.odds(m, t, { x: p.x, z: p.z }); const v = o.hit * 0.3 + lure(t) + (o.flanked ? 7 : 0) + (t.hp <= o.dmg[1] ? 5 : 0) + (t.side === 'civ' ? -9 : t.side === 'item' ? -5 : 0) + (w.webs ? (t.web ? -8 : t.ap ? 2 : 0) : 0); if (v > shot) { shot = v; at = t; } }
    return { shot, at };
  };
  for (const p of act === 2 ? list : [here]) {
    const v = value(p), near = Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z)));
    const s = v.shot - danger(F, p.x, p.z) * 0.8 - (near < 3 ? 8 : 0) - p.c * 0.25 - (v.at ? 0 : near * 0.8) + (F.field.standAt(p.x, p.z) > 1 ? 1 : 0);
    if (s > bs) { bs = s; best = { p, at: v.at }; }
  }
  if (!best) return;
  if (best.p !== here) go(F, m, r, best.p.i);
  if (!fit(m)) return;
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

// ---- the later ones ----
const gap = (F, p) => Math.min(...F.up.map(u => Math.hypot(u.x - p.x, u.z - p.z)), 40), beside = (F, p, t) => Math.max(Math.abs(p.x - t.x), Math.abs(p.z - t.z)) === 1 && F.field.clear(p.x, p.z, t.x, t.z);
// Blister: walks up to as many of them as it can find in one place, and goes off
function burster(F, m) {
  const d = def(m), once = spots(F, m, d.move), worth = p => F.blast(p.x, p.z, T.burst, true).reduce((s, o) => s + (o === m ? 0 : o.side === 'moth' ? -7 : o.side === 'squad' ? 10 + lure(o) + (o.hp <= T.burstDmg[1] ? 5 : 0) : 4), 0); let best = null, bs = 0;
  if (!m.stun) for (const p of once.list) if (prey(F).some(t => beside(F, p, t))) { const s = worth(p) - p.c * 0.3 - danger(F, p.x, p.z) * 0.03; if (s > bs) { bs = s; best = p; } }
  if (best) { go(F, m, once.r, best.i); if (fit(m) && !F.s.over && prey(F).some(t => beside(F, m, t))) F.pop(m); return; }
  closer(F, m, m.stun ? d.move : d.move * 2);
}
// nearer to somebody, and not in the open for the sake of it
function closer(F, m, far, shy = 0) { const { r, list } = spots(F, m, far), goal = nearest(F, m); if (!goal) return; let best = null, bs = -1e9; for (const p of list) { const s = -pathGuess(F, p, goal) - (danger(F, p.x, p.z) ? 1.5 : 0) - (shy && gap(F, p) <= shy ? 30 : 0); if (s > bs) { bs = s; best = p; } } if (best && best.c > 0) go(F, m, r, best.i); }
// Bombardier: lets go of what it was aiming, finds somewhere out of the way, and aims again
function lobber(F, m) {
  if (m.lob) { const [x, z] = m.lob; m.lob = null; F.ev.push({ t: 'acid', id: m.id, x, z }); const hit = F.blast(x, z, T.acid, true); F.shatter(x, z, 1.2); F.look(); for (const o of hit) if (!F.s.over) if (mod(o, 'sealed')) { F.ev.push({ t: 'status', id: o.id, what: 'sealed' }); F.say(o.id, 'sealed'); } else F.harm(o, F.between(T.acidDmg), m, { pierce: true }); if (F.s.over || !fit(m)) return; if (!hit.some(o => o.side === 'squad')) F.say(null, 'acid_miss'); }
  const { r, list } = spots(F, m, def(m).move); let best = null, bs = -1e9; if (!m.stun) for (const p of list) { const n = gap(F, p), s = -danger(F, p.x, p.z) * 0.8 - Math.abs(n - 8) * 1.2 - (n > T.lob ? 20 : 0) - p.c * 0.2; if (s > bs) { bs = s; best = p; } } if (best && best.c > 0) go(F, m, r, best.i); if (!fit(m) || F.s.over || m.stun) return;
  let at = null, most = 0; for (const u of seen(F)) if (dist(u, m) <= T.lob) for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = { x: u.x + dx, z: u.z + dz }; if (!F.field.inside(p.x, p.z) || F.field.standAt(p.x, p.z) < 0) continue; const s = F.up.reduce((q, o) => q + (Math.hypot(o.x - p.x, o.z - p.z) <= T.acid ? 10 + Math.max(...F.field.covers(o.x, o.z)) * 1.5 + (o.hp <= T.acidDmg[1] ? 3 : 0) - (o.mod?.move || 0) : 0), 0) - F.moths.filter(o => Math.hypot(o.x - p.x, o.z - p.z) <= T.acid).length * 8 - (dx || dz ? 1 : 0) - (F.moths.some(o => o.lob && Math.hypot(o.lob[0] - p.x, o.lob[1] - p.z) < 3) ? 9 : 0) + F.rand(); if (s > most) { most = s; at = [p.x, p.z]; } }
  if (at) { m.lob = at; F.ev.push({ t: 'lob', id: m.id, x: at[0], z: at[1] }); F.say(null, 'acid'); }
}
// Mantis: comes in where it can't be seen, cuts somebody, and has to be there for a turn before it can get away again
function lurker(F, m) {
  if (m.stun) return; const d = def(m), once = spots(F, m, d.move); let best = null, bs = -1e9;
  if (!m.struck) for (const t of prey(F)) for (const p of once.list) if (beside(F, p, t)) { const s = 20 + lure(t) - p.c * 0.3 + (t.side !== 'squad' ? -14 : 0) + (t.hp <= d.melee[1] ? 8 : 0) - F.up.filter(u => u !== t && Math.hypot(u.x - t.x, u.z - t.z) < 4).length * 2; if (s > bs) { bs = s; best = { p, t }; } }
  if (best) { go(F, m, once.r, best.p.i); if (!fit(m) || F.s.over) return; m.hid = false; F.ev.push({ t: 'unhide', id: m.id }); if (beside(F, m, best.t) && best.t.state === 'ok') { F.fire(m, best.t); m.struck = true; } return; }
  const was = m.hid; m.struck = false; if (was) { closer(F, m, d.move, T.lurk + 0.6); if (!F.visible(m) && gap(F, m) < 11) { F.ev.push({ t: 'rustle', x: m.x + F.roll(3) - 1, z: m.z + F.roll(3) - 1 }); F.say(null, 'rustle'); } return; }
  const away = spots(F, m, d.move * 1.5); let bp = null; bs = -1e9; for (const p of away.list) { const n = gap(F, p), s = (n <= T.lurk ? -40 : 0) - danger(F, p.x, p.z) * 0.1 - Math.abs(n - 7) - p.c * 0.05; if (s > bs) { bs = s; bp = p; } } if (bp && bp.c > 0) go(F, m, away.r, bp.i); if (fit(m) && gap(F, m) > T.lurk && !F.isLit(m.x, m.z)) { m.hid = true; F.ev.push({ t: 'vanish', id: m.id }); F.say(null, 'vanish'); }
}
// Cicada: gets in among them and winds itself up. A turn later it goes off
function screamer(F, m) {
  if (m.wind) { m.wind = 0; const hit = F.up.filter(u => dist(u, m) <= T.scream); F.ev.push({ t: 'scream', id: m.id, x: m.x, z: m.z }); for (const u of hit) if (mod(u, 'sealed')) F.ev.push({ t: 'status', id: u.id, what: 'sealed' }); else { u.daze = true; F.ev.push({ t: 'status', id: u.id, what: 'daze' }); } const ears = hit.find(u => u.daze); if (ears) F.say(ears.id, 'daze'); else if (hit.length) F.say(hit[0].id, 'sealed'); else F.say(null, 'scream_miss'); for (const o of F.moths) if (!o.awake && !def(o).still) { o.awake = true; o.fresh = true; } return; }
  if (m.stun) return; const { r, list } = spots(F, m, def(m).move); let best = null, bs = -1e9; const all = p => F.up.filter(u => Math.hypot(u.x - p.x, u.z - p.z) <= T.scream - 0.6).length; for (const p of list) { const s = all(p) * 7 - danger(F, p.x, p.z) * 0.35 - gap(F, p) * 0.6 - (gap(F, p) < 2.5 ? 6 : 0) - p.c * 0.1; if (s > bs) { bs = s; best = p; } } if (best && best.c > 0) go(F, m, r, best.i);
  if (fit(m) && !F.s.over && all(m)) { m.wind = 1; F.ev.push({ t: 'wind', id: m.id }); F.say(null, 'wind'); }
}

const ORDER = ['great', 'bombardier', 'cicada', 'weaver', 'hornet', 'duster', 'stag', 'atlas', 'mantis', 'grub', 'hawk', 'blister', 'luna', 'clutch'];
export function mothTurn(F) {
  for (const m of F.moths) m.ow = false;
  for (const m of [...F.moths].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))) {
    m.halt = false; if (m.state !== 'ok' || F.s.over || def(m).still) continue;
    if (!m.awake) { wander(F, m); continue; }
    if (m.fresh) { m.fresh = false; continue; }          // only just met: it had its scramble
    if (!prey(F).length) break;
    if (def(m).big) { stalk(F, m); continue; }
    if (F.visible(m)) F.ev.push({ t: 'focus', id: m.id });
    const d = def(m); if (d.wards) keeper(F, m); else if (d.bursts) burster(F, m); else if (d.lobs) lobber(F, m); else if (d.lurks) lurker(F, m); else if (d.screams) screamer(F, m); else if (d.melee) biter(F, m); else shooter(F, m);
    m.stun = false; if (m.state === 'ok' && !F.s.over) square(F, m);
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
