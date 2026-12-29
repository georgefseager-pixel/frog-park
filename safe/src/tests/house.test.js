// The S.A.F.E. House: time only moves when it should, nothing gets lost, and nobody can be in two places.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Run, rankOf } from '../sim/run.js'; import * as H from '../sim/house.js'; import { ROOMS, HOUSE, WORK, EXPERIMENTS, BETTER, BONDS } from '../data/house.js'; import { KIT, PLAIN } from '../data/kit.js'; import { CLOSER, STAY } from '../data/closer.js'; import { DEAR } from '../data/home.js'; import { POWERS } from '../data/powers.js'; import { SQUAD, MOTHS } from '../data/units.js'; import { Fight, pow, powersOf, def } from '../sim/fight.js'; import { makeLevel } from '../sim/mapgen.js'; import { finishFight, day } from '../tools/bot.mjs';

const FIRST = ['rabbit', 'frog', 'lizard', 'doctor'], start = (seed = 5, o = {}) => { const R = Run.begin(seed, { first: FIRST, ...o }); R.home(); R.s.house.siren = 1e6; return R; };
// let it run until something happens
const until = (R, max = 1000) => { let ev = [], n = 0; while (!ev.length && n++ < max) ev = H.tick(R, 0.25); return ev; };

test('everything on offer is real', () => {
  assert.deepEqual(Object.keys(WORK).sort(), PLAIN.slice().sort()); for (const k in SQUAD) { const b = BETTER[k]; assert.ok(SQUAD[k].powers.includes(b.id), k); assert.ok(b.text.length < 60); for (const q in b.change) assert.ok(q === 'turns' || q in POWERS[b.id], q); }
  for (const e of Object.values(EXPERIMENTS)) { assert.ok(MOTHS[e.gives.known]); assert.ok(e.loops > 0); assert.ok(!/moth/i.test(e.name + e.text)); }
  for (const r of Object.values(ROOMS)) assert.ok(r.name && r.secs > 5 && r.spaces > 0 && !/moth/i.test(r.text));
});
test('a day starts with everybody in the break room, and the siren never goes too soon or too late', () => {
  const seen = new Set(); for (let s = 1; s <= 200; s++) { const R = Run.begin(s); R.home(); const h = R.s.house; assert.equal(R.s.stage, 'house'); assert.ok(R.alive.every(p => h.at[p.kind].room === 'rest')); assert.ok(h.siren >= HOUSE.siren[0] && h.siren <= HOUSE.siren[1]); seen.add(h.siren); assert.equal(R.s.offers.length, 3); }
  assert.ok(seen.size > 25, 'always the same');
});
test('it stops the moment somebody finishes, and says who', () => {
  const R = start(), h = R.s.house; H.put(R, 'rabbit', 'train'); let t = 0, ev = []; while (!ev.some(e => e.kind === 'rabbit')) { ev = H.tick(R, 0.25); t++; assert.ok(t < 500); } assert.ok(Math.abs(h.t - ROOMS.train.secs) < 1e-6); assert.equal(R.who('rabbit').drill, 1); assert.equal(H.doneIn(R, 'rabbit', 'train'), 0);
});
test('one big step is the same as lots of small ones', () => { const go = step => { const R = start(9); H.put(R, 'frog', 'office'); H.put(R, 'doctor', 'train'); H.put(R, 'lizard', 'shop'); H.setBuild(R, 'flares'); const log = []; let n = 0; while (R.s.house.t < 70 && n++ < 5000) for (const e of H.tick(R, step)) log.push([e.kind, e.room, e.text]); return log; }; assert.deepEqual(go(5), go(0.05)); });
test('moving somebody keeps what they had half done, and it is still there the next night', () => {
  const R = start(), h = R.s.house; H.put(R, 'rabbit', 'train'); for (let k = 0; k < 40; k++) H.tick(R, 0.25); const half = H.doneIn(R, 'rabbit', 'train'); assert.ok(half > 0.4 && half < 0.5); H.put(R, 'rabbit', 'rest'); for (let k = 0; k < 8; k++) H.tick(R, 0.25); assert.equal(H.doneIn(R, 'rabbit', 'train'), half);
  h.siren = h.t; assert.deepEqual(H.tick(R, 1), [{ siren: true }]); assert.deepEqual(H.tick(R, 1), []); assert.equal(H.put(R, 'frog', 'med').ok, false); R.siren(); assert.equal(R.s.stage, 'map'); R.choose(0); R.finish(finishFight(R.start())); if (R.who('rabbit').state !== 'ok') return; while (R.s.finds) R.take(R.s.finds[0]); if (R.s.over) return; R.next(); R.home(); assert.equal(H.doneIn(R, 'rabbit', 'train'), half);
});
test('rooms fill up, and whoever makes way goes back to the break room', () => {
  const R = start(); H.put(R, 'rabbit', 'office'); const r = H.put(R, 'frog', 'office'); assert.equal(r.moved, 'rabbit'); assert.equal(R.s.house.at.rabbit.room, 'rest'); assert.deepEqual(H.inside(R, 'office').map(p => p.kind), ['frog']); H.put(R, 'rabbit', 'shop'); H.put(R, 'lizard', 'shop'); assert.equal(H.put(R, 'doctor', 'shop', 'lizard').moved, 'lizard'); assert.equal(H.inside(R, 'shop').length, 2);
});
test('the Medbay clears injuries one at a time, then has nothing left to do', () => {
  const R = start(), p = R.who('doctor'); assert.equal(H.offer(R, 'doctor', 'med').text, 'No injuries'); p.wounds = [{ id: 'arm', nights: 3 }, { id: 'ribs', nights: 2 }]; assert.ok(H.put(R, 'doctor', 'med').ok); assert.equal(H.offer(R, 'doctor', 'med').text, 'Clears: bad arm'); const next = () => { let e; do e = until(R).find(e => e.kind === 'doctor'); while (!e); return e; };
  assert.equal(next().text, 'Bad arm: gone'); assert.equal(p.wounds.length, 1); next(); assert.equal(p.wounds.length, 0); assert.equal(H.offer(R, 'doctor', 'med').ok, false); assert.ok(H.wander(R).includes('doctor')); assert.equal(R.s.house.at.doctor.room, 'rest');
});
test('three sessions are worth one fight', () => { const R = start(), p = R.who('frog'); p.fights = 1; H.put(R, 'frog', 'train'); assert.equal(H.offer(R, 'frog', 'train').text, '3 more to Steady'); for (let k = 0; k < 3; k++) H.finish(R, 'frog', 'train'); assert.equal(rankOf(p).name, 'Steady'); p.fights = 9; assert.equal(H.offer(R, 'frog', 'train').ok, false); });
test('anybody can carry on what somebody else was building, and it ends up in the stores', () => {
  const R = start(), h = R.s.house; assert.equal(H.offer(R, 'rabbit', 'shop').pick, true); assert.equal(H.offer(R, 'rabbit', 'shop').ok, false); assert.ok(H.setBuild(R, 'flares')); H.finish(R, 'rabbit', 'shop'); H.finish(R, 'frog', 'shop'); assert.equal(h.made.flares, 2); H.setBuild(R, 'boots'); H.finish(R, 'frog', 'shop'); H.setBuild(R, 'flares'); let e; for (let k = 2; k < WORK.flares; k++) e = H.finish(R, 'lizard', 'shop');
  assert.equal(e.made, 'flares'); assert.deepEqual(R.s.stash, ['flares']); assert.equal(h.made.boots, 1); assert.ok(!H.builds(R).some(b => b.id === 'flares')); assert.equal(H.setBuild(R, 'flares'), false);
});
test('the Lab needs something to look at, and what it finds is worth 1 more damage', () => {
  const R = start(); assert.equal(H.offer(R, 'doctor', 'lab').text, 'Nothing to study yet'); assert.equal(H.setStudy(R, 'open_hawk'), false); R.s.slain = { hawk: 2 }; assert.ok(H.setStudy(R, 'open_hawk')); for (let k = 0; k < EXPERIMENTS.open_hawk.loops; k++) H.finish(R, 'doctor', 'lab'); assert.deepEqual(R.s.house.known, ['hawk']); assert.equal(H.setStudy(R, 'open_hawk'), false);
  const L = makeLevel({ seed: 5, kind: 'clutch', district: 'bellwether', night: 3, threat: 2, dark: 0 }), A = Fight.begin(L, 5, FIRST), B = Fight.begin(L, 5, FIRST, { known: ['hawk'] }), at = (F, k) => { const u = F.squad[0], m = F.moths.find(m => m.kind !== 'clutch'); m.kind = k; return F.odds(u, m).dmg; }; assert.equal(at(B, 'hawk')[0], at(A, 'hawk')[0] + 1); assert.equal(at(B, 'duster')[0], at(A, 'duster')[0]);
});
test('knowing you: longer to bleed, a word when it matters, and one power that gets better', () => {
  const R = start(), h = R.s.house, p = R.who('rabbit'); let ups = 0; for (let k = 0; k < 20 && H.offer(R, 'rabbit', 'office').ok; k++) if (H.finish(R, 'rabbit', 'office').level) ups++; assert.equal(ups, 4); assert.equal(p.bond.lv, 4); assert.equal(BONDS.length, 5); assert.deepEqual(p.bond.due, [1, 2, 3, 4]); assert.equal(h.at.rabbit.room, 'rest');
  R.siren(); R.choose(0); if (!R.s.going.includes('rabbit')) R.s.going[0] = 'rabbit'; const F = R.start(), u = F.squad.find(u => u.kind === 'rabbit'), o = F.squad.find(u => u.kind !== 'rabbit'); assert.ok(powersOf(u).includes('word')); assert.ok(!powersOf(o).includes('word')); assert.equal(pow(u, 'thump').dmg, POWERS.thump.dmg + 1); assert.equal(pow(u, 'bolt'), POWERS.bolt);
  assert.equal(F.can(u, 'word'), false, 'they still have both'); u.ap = 0; assert.ok(F.can(u, 'word')); F.power(u, 'word'); assert.equal(u.ap, 1); u.ap = 0; assert.equal(F.can(u, 'word'), false, 'only once'); u.hp = 1; F.harm(u, 5); o.hp = 1; F.harm(o, 5); if (def(o).passive.id !== 'red') assert.equal(u.bleed, o.bleed + 1);
});
test('the clock only stops for something finished', () => {
  const R = start(), ends = (k, room) => H.finish(R, k, room).end, p = R.who('rabbit'); H.setBuild(R, 'scope'); for (let n = 1; n < WORK.scope; n++) assert.equal(ends('rabbit', 'shop'), false, `${n} of ${WORK.scope}`); assert.equal(ends('rabbit', 'shop'), true, 'it is built');
  R.s.slain = { hawk: 1 }; H.setStudy(R, 'open_hawk'); for (let n = 1; n < EXPERIMENTS.open_hawk.loops; n++) assert.equal(ends('doctor', 'lab'), false); assert.equal(ends('doctor', 'lab'), true, 'it is found out');
  assert.equal(ends('frog', 'train'), false); p.wounds = [{ id: 'ribs' }, { id: 'arm' }]; assert.equal(ends('rabbit', 'med'), false, 'one injury left'); assert.equal(ends('rabbit', 'med'), true, 'none left'); assert.equal(ends('frog', 'rest'), true); let up = 0; for (let k = 0; k < 30 && !up; k++) { const e = H.finish(R, 'frog', 'train'); if (e.rank) { up = 1; assert.equal(e.end, false, 'better, and still going'); } } assert.ok(up);
});
test('left behind, people get to the end of what they were on. Taken along, they do not', () => {
  const R = start(3); R.join('shark'); R.s.roster.at(-1).since = 0; R.home(); for (const [k, room] of [['shark', 'train'], ['rabbit', 'train']]) { H.put(R, k, room); } for (let k = 0; k < 20; k++) H.tick(R, 0.25); R.siren(); R.choose(0); R.s.going = FIRST; const F = finishFight(R.start()); R.finish(F); while (R.s.finds) R.take(R.s.finds[0]); if (R.s.over) return; R.next(); assert.equal(R.who('shark').drill, 1); assert.equal(R.who('rabbit').drill || 0, 0);
  R.home(); if (R.who('rabbit').state === 'ok') { assert.ok(H.doneIn(R, 'rabbit', 'train') > 0); assert.ok(H.again(R).includes('rabbit')); assert.equal(R.s.house.at.rabbit.room, 'train'); }
});
test('a run from before there was a House carries on', () => { const R = Run.begin(4); for (const p of R.s.roster) { delete p.rested; delete p.drill; delete p.bond; } delete R.s.house; delete R.s.slain; const Q = new Run(JSON.parse(JSON.stringify(R.s))); Q.choose(0); Q.finish(finishFight(Q.start())); while (Q.s.finds) Q.take(Q.s.finds[0]); if (!Q.s.over) { Q.next(); Q.home(); day(Q); assert.equal(Q.s.stage, 'map'); } });
test('a closed page picks up exactly where it was', () => { const R = start(8); H.put(R, 'rabbit', 'office'); H.put(R, 'frog', 'train'); for (let k = 0; k < 33; k++) H.tick(R, 0.2); const Q = new Run(JSON.parse(JSON.stringify(R.s))); const go = r => { const out = []; for (let k = 0; k < 300; k++) out.push(...H.tick(r, 0.2)); return out; }; assert.deepEqual(go(Q), go(R)); });
test('nothing left to win is not a screen with nothing on it', () => { const R = Run.begin(2); R.s.stash = Object.keys(KIT); R.choose(0); R.s.job = { ...R.s.job, reward: 'kit' }; const F = R.start(); F.s.over = 'win'; R.finish(F); assert.equal(R.s.finds, null); });
test('as close as you get: once a run, the blow that should have killed them does not', () => {
  const R = start(), p = R.who('rabbit'); H.bondOf(p).lv = 4; p.bond.how = 'friend'; assert.equal(H.bondMods(p).stay, 1); R.siren(); R.choose(0); R.s.going = FIRST; const F = R.start(), u = F.squad.find(u => u.kind === 'rabbit'), o = F.squad.find(u => u.kind === 'frog');
  for (const q of [u, o]) { q.hp = 1; for (let k = 0; k < 3 && q.state === 'ok'; k++) { F.harm(q, 9); } assert.equal(q.state, 'down'); }   // down first, as ever
  F.harm(o, 5); assert.equal(o.state, 'dead'); F.ev = []; F.harm(u, 5); assert.equal(u.state, 'down'); assert.ok(u.steady); assert.ok(F.ev.some(e => e.t === 'stay' && e.id === u.id)); assert.ok(!F.ev.some(e => e.t === 'dead'));
  F.harm(u, 5); assert.equal(u.state, 'dead', 'only once'); u.state = 'down'; F.finish('win'); R.finish(F); assert.ok(p.bond.spent); assert.equal(H.bondMods(p).stay, 0, 'and not again this run');
});
test('bleeding out counts as well', () => { const R = start(); H.bondOf(R.who('rabbit')).lv = 4; R.siren(); R.choose(0); R.s.going = FIRST; const F = R.start(), u = F.squad.find(u => u.kind === 'rabbit'); u.state = 'down'; u.hp = 0; u.bleed = 1; for (const m of F.moths) m.awake = false; const ev = F.endTurn(); assert.ok(ev.some(e => e.t === 'stay' && e.id === u.id)); assert.ok(!ev.some(e => e.t === 'dead' && e.id === u.id && e.bled)); });
test('a talk waits until it has been had, and there is one romance a run', () => {
  const R = start(), p = R.who('rabbit'); for (let k = 0; k < 3; k++) H.finish(R, 'rabbit', 'office'); assert.deepEqual(H.dues(R).map(d => d.level), [1, 2]); H.talked(p, 1); assert.deepEqual(new Run(JSON.parse(JSON.stringify(R.s))).who('rabbit').bond.due, [2]); H.talked(p, 2); assert.equal(H.dues(R).length, 0);
  assert.equal(H.love(R), undefined); R.who('frog').bond = { lv: 4, n: 0, how: 'friend' }; assert.equal(H.love(R), undefined); p.bond.how = 'more'; assert.equal(H.love(R).kind, 'rabbit'); p.state = 'dead'; assert.equal(H.love(R).kind, 'rabbit', 'you were, even now');
});
test('everybody has four talks, two ways for the last one to go, and something to say about it', () => {
  const words = []; for (const k in SQUAD) { for (const n of [1, 2, 3, 4]) { const S = CLOSER[k][n], L = [...S.lines, ...(S.friend || []), ...(S.more || [])]; assert.ok(S.lines.length > 8, `${k} ${n}`); for (const l of L) if (Array.isArray(l)) { assert.ok(['', 'you', k].includes(l[0]), `${k} ${n}: ${l[0]}`); assert.ok(!l[0] || ['casual', 'neutral', 'happy', 'upset'].includes(l[2]), l[1]); assert.equal(l[0] === 'you' ? l[2] === 'casual' : l[2] === 'neutral', false, l[1]); assert.ok(l[1].length <= 126, l[1]); words.push([k, l[1]]); } } const F = CLOSER[k][4]; assert.ok(F.ask.friend && F.ask.more && F.friend.length > 4 && F.more.length > 4); assert.ok(STAY[k]); assert.ok(DEAR[k].friend.length && DEAR[k].more.length); }
  for (const [k, t] of words) for (const o in SQUAD) if (o !== k) assert.ok(!t.includes(SQUAD[o].name.split(' ')[0]), `${k} names ${o}, who might be dead: ${t}`);
});
