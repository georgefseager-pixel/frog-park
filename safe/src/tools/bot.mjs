// A test player: sensible, not clever. Used to check that fights finish and roughly how hard they are.
import { STORE, price, purse, buy } from '../data/grub.js'; import { Fight, def, dist, moveOf, ammoOf, powersOf, pow, wide, has as knows } from '../sim/fight.js'; import { Run } from '../sim/run.js'; import { T } from '../data/tuning.js'; import * as House from '../sim/house.js'; import { ROOMS } from '../data/house.js'; import { planOf, mothOf, hunted, under } from '../sim/moth.js';
export function playTurn(F) {
  const s = F.s; F._g = {};
  for (let guard = 0; guard < 40 && !s.over; guard++) {
    for (const o of F.up) if (o.ap === 0 && F.can(o, 'word') && best(F, o).v > 0.5) F.power(o, 'word');
    const u = F.up.filter(o => o.ap > 0).sort((a, b) => best(F, b).v - best(F, a).v)[0]; if (!u) break;
    const n = JSON.stringify([u.ap, u.x, u.z, u.ammo]); act(F, u); if (JSON.stringify([u.ap, u.x, u.z, u.ammo]) === n) { u.ap = 0; }
    if (F.homeward && F.canLeave() && (!F.strays.length || F.up.length < 2 || s.turn > 34)) { F.leave(); }
  }
}
const best = (F, u, x = u.x, z = u.z) => { let v = 0, t = null; if (u.ammo < 1) return { v, t }; for (const m of F.targets(u, x, z)) { const o = F.odds(u, m, { x, z }), avg = Math.max(1, (o.dmg[0] + o.dmg[1]) / 2 - F.soak(m, { x, z })); let q = o.hit / 100 * avg + (avg >= m.hp ? o.hit / 40 : 0) + o.crit / 100; if (m.kind === 'clutch' && F.inView().length > 1) q *= 0.4; if (m.kind === 'luna') q *= 1.3; if (m.kind === 'great') q *= 1.15; if (m.lob) q *= 1.25; if (m.wind) q *= 1.4; if (m.kind === 'mantis') q *= 1.3; if (m.kind === 'blister') q *= F.up.some(o => Math.hypot((o === u ? x : o.x) - m.x, (o === u ? z : o.z) - m.z) <= T.burst) ? 0.15 : F.moths.some(o => o !== m && dist(o, m) <= T.burst) ? 1.5 : 1.1; if (q > v) { v = q; t = m; } } return { v, t }; };
// where the job wants somebody to be
function aim(F, u) {
  const k = F.kind, van = { id: 'van', x: F.level.exit[0], z: F.level.exit[1] }, near = l => [...l].sort((a, b) => dist(a, u) - dist(b, u))[0];
  if (F.s.failed) return van;
  if (k === 'join') { const c = F.caller; return c.alone ? c : van; }
  if (k === 'rescue') { const need = F.job.need; return F.s.stats.saved >= need ? van : near(F.civs) || van; }
  if (k === 'hold') return F.genny || van;
  if (k === 'relight') return near(F.boxes.filter(b => !b.on)) || van;
  return near(F.clutches) || near(F.moths.filter(m => !m.up)) || near(F.up.filter(o => o !== u)) || van;
}
// somebody who's taken their shot and can still move (In and out): somewhere out of the way
function hide(F, u) { const r = F.range(u), foes = F.inView().filter(m => !def(m).still), bad = (x, z) => foes.reduce((s, m) => s + (F.field.sees(m.x, m.z, x, z) ? def(m).cover ? [3, 1.4, .5][F.field.coverFrom(x, z, m.x, m.z)] : 1 : 0), 0); let b = null, bs = 1e9; for (const [i, c] of r.cost) { if (c > moveOf(u)) continue; const x = i % F.field.w, z = Math.floor(i / F.field.w), s = bad(x, z) + c * 0.02; if (s < bs) { bs = s; b = [x, z, i]; } } return b && b[2] !== r.start ? F.move(u, b[0], b[1]) : F.overwatch(u); }
// The powers this player usually leaves alone, for tools/skills.mjs: Bolt, Leap, After you, Barrier, Slip before a shot, Flare and All channels. F.clever turns them on. The balance numbers in the notes are all without
function more(F, u, has, foes) {
  const keen = o => o !== u && o.ap === 0 && !o.alone && best(F, o).v > 0.9, idle = F.up.filter(keen), here = best(F, u);
  if (has('channels') && idle.length > 1) return F.power(u, 'channels'); if (has('after')) { const o = F.powerTargets(u, 'after').filter(keen).sort((a, b) => best(F, b).v - best(F, a).v)[0]; if (o) return F.power(u, 'after', o); }
  if (has('swap') && knows(u, 'static')) { const o = F.powerTargets(u, 'swap').find(o => o.side === 'squad' && keen(o)) || F.powerTargets(u, 'swap').find(o => o.side === 'moth' && !o.stun && def(o).cover && dist(o, u) > 5 && F.field.coverFrom(o.x, o.z, u.x, u.z) > 0 && pow(u, 'swap').cost === 0 && 0); if (o) return F.power(u, 'swap', o); }
  const score = (x, z) => best(F, u, x, z).v * 1.6 - foes.reduce((s, m) => s + (!def(m).still && F.field.sees(m.x, m.z, x, z) ? def(m).cover ? [3, 1.4, .5][F.field.coverFrom(x, z, m.x, m.z)] : Math.hypot(m.x - x, m.z - z) < 7 ? 1.2 : 0 : 0), 0) * 0.6, now = score(u.x, u.z);
  const jump = (id, l) => { let b = null, bs = now + 1; for (const [x, z] of l) { const s = score(x, z); if (s > bs) { bs = s; b = [x, z]; } } return b && F.power(u, id, b); };
  if (foes.length && has('bolt') && u.ap > 0 && u.ammo > 0) { const e = jump('bolt', [...F.range(u).cost].filter(([, c]) => c > 0 && c <= F.boltOf(u)).map(([i]) => [i % F.field.w, Math.floor(i / F.field.w)])); if (e) return e; }
  if (foes.length && has('leap') && u.ammo > 0 && (u.ap > 1 || pow(u, 'leap').cost === 0)) { const e = jump('leap', F.leapSpots(u)); if (e) return e; }
  if (has('slip') && knows(u, 'nowhere') && u.ap > 1 && here.t) return F.power(u, 'slip');
  if (has('flare') && u.ap > 1) { const r = knows(u, 'dazzle') ? T.dazzle : T.flareRadius, m = foes.filter(m => dist(m, u) <= pow(u, 'flare').range).map(m => [foes.filter(o => dist(o, m) <= r && !o.stun).length, m]).sort((a, b) => b[0] - a[0])[0]; if (m && m[0] > 1) return F.power(u, 'flare', [m[1].x, m[1].z]); }
  if (has('barrier') && u.ap > 1) { const m = foes.filter(m => def(m).cover && F.field.sees(m.x, m.z, u.x, u.z) && !F.field.coverFrom(u.x, u.z, m.x, m.z)).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (m) { const d = dist(m, u), x = Math.round(u.x + (m.x - u.x) / d * 1.2), z = Math.round(u.z + (m.z - u.z) / d * 1.2), n = F.barrierTiles(u, x, z).length; if (n > 1) return F.power(u, 'barrier', [x, z]); } }
}
export function act(F, u) {
  const mv = moveOf(u), P = powersOf(u), down = F.squad.filter(o => o.state === 'down' && !o.steady), foes = F.inView(), has = p => P.includes(p) && F.can(u, p);
  if (has('patch')) { const h = F.powerTargets(u, 'patch').find(o => o.state === 'down' || o.hp <= o.max - 4); if (h) return F.power(u, 'patch', h); }
  // time to go: whoever's nearest fetches anybody who's still lying out there, and carries them straight to the van
  if (u.load) { if (F.inZone(u)) return F.drop(u); const to = F.field.reach(F.level.exit[0], F.level.exit[1], 60).cost, [i] = [...F.range(u).cost].filter(([, c]) => c <= mv * u.ap).sort((a, b) => (to.get(a[0]) ?? 60) - (to.get(b[0]) ?? 60) || a[1] - b[1])[0]; return F.move(u, i % F.field.w, Math.floor(i / F.field.w)); }
  const lost = F.homeward ? F.strays.filter(o => !o.arms) : []; if (lost.length && F.can(u, 'carry')) return F.carry(u, F.liftable(u)[0]);
  if (F.savable(u).length) return F.steady(u, F.savable(u)[0]);
  if (F.can(u, 'switch') && (!foes.length || F.boxes.filter(b => !b.on).length === 1 || u.ap === 1)) return F.switchOn(u);
  const c = F.caller; if (c?.alone && !F.s.failed) { const r = F.range(u), m = [...r.cost].filter(([, q]) => q <= mv * u.ap).map(([i, q]) => ({ x: i % F.field.w, z: Math.floor(i / F.field.w), q })).filter(p => Math.max(Math.abs(p.x - c.x), Math.abs(p.z - c.z)) === 1 && F.field.clear(p.x, p.z, c.x, c.z)).sort((a, b) => a.q - b.q)[0]; if (m) return F.move(u, m.x, m.z); }
  if (u.shot) return hide(F, u); if (F.clever) { const e = more(F, u, has, foes); if (e) return e; }
  if (has('thump') && F.blast(u.x, u.z, wide(pow(u, 'thump'))).length >= 2) return F.power(u, 'thump');
  if (has('arc')) { const t = F.powerTargets(u, 'arc').find(m => F.arcChain(m, u).length >= 2 || m.hp <= 2); if (t) return F.power(u, 'arc', t); }
  if (has('frag')) for (const m of foes) if (dist(m, u) <= 8) { const b = F.blast(m.x, m.z, 1.9, true); if (b.length >= 2 && b.every(o => o.side === 'moth')) return F.power(u, 'frag', [m.x, m.z]); }
  if (has('mark')) { const t = F.powerTargets(u, 'mark').sort((a, b) => b.hp - a.hp)[0]; if (t && t.hp > 3 && F.up.filter(o => o.ap > 0).length > 1) return F.power(u, 'mark', t); }
  if (has('salvo') && F.targets(u).length >= (knows(u, 'boo') || knows(u, 'settled') ? 2 : 3) && u.ammo > 0) return F.power(u, 'salvo');
  if (has('lunge')) { const t = F.powerTargets(u, 'lunge').sort((a, b) => (a.hp > 6) - (b.hp > 6) || b.hp - a.hp)[0]; if (t && (t.hp <= 6 || foes.length === 1)) return F.power(u, 'lunge', t); }
  if (has('mine') && u.ap === 2 && foes.length) { const m = foes.filter(o => def(o).melee && !def(o).flies).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (m) { const x = Math.round(u.x + (m.x - u.x) * 0.5), z = Math.round(u.z + (m.z - u.z) * 0.5); if (F.mineSpot(u, x, z)) return F.power(u, 'mine', [x, z]); } }
  if (has('curl') && u.ap === 1 && hunted(F, u)) return F.power(u, 'curl'); if (has('slip') && u.ap === 1 && hunted(F, u)) return F.power(u, 'slip');
  if (has('guard') && u.ap === 1 && foes.some(m => def(m).melee && dist(m, u) < 7)) return F.power(u, 'guard');
  if (has('curl') && u.ap === 1) { const near = foes.filter(m => def(m).melee && dist(m, u) < 8).length, shy = F.up.filter(o => o !== u && Math.max(Math.abs(o.x - u.x), Math.abs(o.z - u.z)) <= 1).length; if (near >= 2 && (near + shy >= 3 || u.hp <= 5)) return F.power(u, 'curl'); }
  if (u.ammo < 1) return F.reload(u);
  const here = best(F, u), r = F.range(u), list = [...r.cost].filter(([, c]) => c <= mv * Math.min(1, u.ap));
  const plan = planOf(F), big = mothOf(F), prey = hunted(F, u);   // out from under its shadow, and out of its sight if it's coming for them
  const acid = (x, z) => F.moths.some(m => m.lob && Math.hypot(m.lob[0] - x, m.lob[1] - z) <= T.acid), loud = (x, z) => F.moths.some(m => m.wind && Math.hypot(m.x - x, m.z - z) <= T.scream);
  const danger = (x, z) => { let s = (acid(x, z) ? 30 : 0) + (loud(x, z) ? 2 : 0) + (plan?.do === 'drop' && under(F, plan, { x, z }) ? 40 : prey && F.field.sees(big.x, big.z, x, z, T.mothSight) ? 2.5 : 0); for (const m of foes) if (!def(m).still && F.field.sees(m.x, m.z, x, z)) s += def(m).cover ? [3, 1.4, .5][F.field.coverFrom(x, z, m.x, m.z)] : Math.hypot(m.x - x, m.z - z) < 7 ? 1.2 : 0; return s; };
  const mine = lost.find(o => F.team.filter(q => !q.load).sort((a, b) => dist(a, o) - dist(b, o))[0] === u), goal = mine || down[0] || aim(F, u); if (!goal) return; const k = F.kind, hurry = F.s.failed || k === 'relight' || k === 'rescue' || k === 'join';
  const key = goal.id; F._g ??= {}; F._g[key] ??= F.field.reach(goal.x, goal.z, 60).cost; const far = i => { const d = F._g[key].get(i) ?? 60; return k === 'hold' && !F.s.failed ? Math.max(0, d - 4) : d; };
  if (u.ap === 2 || acid(u.x, u.z) || (plan?.do === 'drop' && under(F, plan, u)) || (!here.t && (F.s.turn < 2 || hurry))) {
    let bi = null, bs = -1e9;
    for (const [i, c] of list) { const x = i % F.field.w, z = Math.floor(i / F.field.w), b = best(F, u, x, z), cov = Math.max(...F.field.covers(x, z)); const s = (u.ap === 2 ? b.v * 1.6 : 0) - danger(x, z) * (F.s.turn > 20 ? 0.3 : 1) - far(i) * (foes.length ? (hurry ? 0.14 : 0.03) + Math.max(0, F.s.turn - 14) * 0.03 : 0.25) + cov * (foes.length ? 0.4 : 0.15) - c * 0.02 - (F.up.some(o => o !== u && Math.hypot(o.x - x, o.z - z) < 1.5) ? 0.3 : 0); if (s > bs) { bs = s; bi = i; } }
    if (bi !== null && bi !== r.start) return F.move(u, bi % F.field.w, Math.floor(bi / F.field.w));
  }
  if (here.t && F.odds(u, here.t).hit >= 25) return F.shoot(u, here.t);
  if (u.ammo < Math.min(2, ammoOf(u))) return F.reload(u);
  return F.overwatch(u);
}
// anybody who's come far enough picks one of the two. how: 0 or 1 for always that one
export function choose(R, how) { for (const c of R.choices) R.learn(c.kind, c.pair[how ?? (R.s.seed + c.n + c.kind.length + R.s.night) % 2].id); }
export function finishFight(F, max = 45) { while (!F.s.over && F.s.turn < max) { playTurn(F); F.endTurn(); } return F; }
export function playFight(level, seed, who) { return finishFight(Fight.begin(level, seed, who)); }
// The best things in the building on whoever's going, one each before anybody gets two. Everything else goes to whoever's staying
const LIKES = 'wraps legs boots cell stim flares camo wall sentry soles drum spare keen motion claw bipod glass sleeve loader scope plates hollow barbs dressing mask gland shot brain core skin resin trauma react jelly lens shell'.split(' ');   // by what each does for this player (tools/kit.mjs), which isn't always what it would do for you
export function outfit(R) {
  const s = R.s, on = s.going.map(k => R.who(k)), off = R.alive.filter(p => !s.going.includes(p.kind)); for (const p of R.alive) while (p.kit.length) R.equip(p.kind, 0, null);
  const l = [...s.stash].sort((a, b) => LIKES.indexOf(b) - LIKES.indexOf(a)); for (const who of [on, off]) for (let k = 0; k < T.carry; k++) for (const p of who) if (l.length) R.equip(p.kind, k, l.shift());
}
// plays a whole run and says how it went
// what somebody has who's spent this much in Grub's shop, always on the cheapest thing in it that's any help in a fight
const USEFUL = STORE.filter(t => t.id !== 'dress');
export function spree(xp) { const B = { xp }, least = () => Math.min(...USEFUL.map(t => price(B, t.id) ?? Infinity)); while (least() <= purse(B)) buy(B, USEFUL.find(t => price(B, t.id) === least()).id); return B; }
export function playRun(seed, each, how = process.env.HOUSE || 'sensible', help = {}) {   // help: what Grub is big enough to do, as helps() gives it
  const R = Run.begin(seed, help); const pick = l => [...l].sort((a, b) => LIKES.indexOf(b) - LIKES.indexOf(a))[0]; while (R.s.gifts) R.gift(pick(R.s.gifts)); while (!R.s.over) {
    if (how !== 'none') day(R, how);
    const v = o => (o.reward === 'recruit' ? (R.alive.length < 6 ? 3 : 1) : o.reward === 'medic' ? 1.4 : 1.5) - o.threat * 0.45 + (+(process.env.CARE ?? 1) && [0.6, 0.8, 0, 0][R.s.lights[o.district]]); const job = R.s.offers.map((o, n) => [v(o), n]).sort((a, b) => b[0] - a[0])[0][1]; R.choose(job); choose(R, help.skill);
    outfit(R);
    const F = finishFight(R.start()); if (!F.s.over) { if (process.env.STUCK) console.error(F.kind, F.level.place, 'turn', F.s.turn, 'failed', F.s.failed, F.homeward, F.s.units.filter(u => u.side !== 'civ' || u.state === 'ok').map(u => `${u.kind} ${u.state} ${u.x},${u.z}${u.load ? ' has ' + u.load : ''}${u.steady ? ' steady' : ''}${u.alone ? ' alone' : ''}`).join(' | ')); F.s.stuck = true; F.finish('lose'); } const res = R.finish(F); each?.(R, F, res); while (R.s.finds) R.take(pick(R.s.finds)); R.next();
  } return R;
}

// A day in the House. Sensible: the hurt to the Medbay, whoever they know best to the office, then the Lab, the workshop and training, and a rest for whoever is left
export function day(R, how = 'sensible', say) {
  const left = Math.max(1, R.s.due - R.s.night), worth = b => LIKES.indexOf(b.id) / b.loops * (b.loops > left * 3 + 3 ? 0.2 : 1);   // nothing too big to get done before the next boss
  R.home(); const s = R.s, best = [...R.alive].sort((a, b) => (b.bond?.lv || 0) - (a.bond?.lv || 0) || (b.bond?.n || 0) - (a.bond?.n || 0) || b.fights - a.fights); let guard = 0;
  const place = () => {
    House.wander(R); if (how === 'lazy') return; const open = room => House.inside(R, room).length < ROOMS[room].spaces, free = () => R.alive.filter(p => s.house.at[p.kind].room === 'rest'), go = (p, room) => { if (p && open(room)) House.put(R, p.kind, room); };
    if (!s.house.build) { const b = House.builds(R).sort((a, b) => (b.n > 0) - (a.n > 0) || worth(b) - worth(a))[0]; if (b) House.setBuild(R, b.id); } if (!s.house.study) { const e = House.studies(R).filter(e => e.open).sort((a, b) => b.n - a.n || (s.slain[b.gives.known] || 0) - (s.slain[a.gives.known] || 0))[0]; if (e) House.setStudy(R, e.id); }
    for (const p of free().sort((a, b) => b.wounds.length - a.wounds.length)) if (p.wounds.length) go(p, 'med');
    for (const p of best) if (free().includes(p) && House.offer(R, p.kind, 'office').ok) go(p, 'office');
    for (const room of ['lab', 'shop', 'train', 'shop', 'train', 'med']) go(free().find(p => House.offer(R, p.kind, room).ok), room);
  };
  place(); while (!s.house.rung && guard++ < 400) { const ev = House.tick(R, 5); if (ev.length) { say?.(ev); place(); } } R.siren();
}
