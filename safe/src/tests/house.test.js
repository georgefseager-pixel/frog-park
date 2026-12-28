// The S.A.F.E. House: time only moves when it should, nothing gets lost, and nobody can be in two places.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Run, rankOf } from '../sim/run.js'; import * as H from '../sim/house.js'; import { ROOMS, HOUSE, WORK, EXPERIMENTS, BETTER, BONDS } from '../data/house.js'; import { KIT } from '../data/kit.js'; import { POWERS } from '../data/powers.js'; import { SQUAD, MOTHS } from '../data/units.js'; import { Fight, pow, powersOf, def } from '../sim/fight.js'; import { makeLevel } from '../sim/mapgen.js'; import { finishFight, day } from '../tools/bot.mjs';

const FIRST = ['rabbit', 'frog', 'lizard', 'doctor'], start = (seed = 5, o = {}) => { const R = Run.begin(seed, { first: FIRST, ...o }); R.home(); R.s.house.siren = 1e6; return R; };
// let it run until something happens
const until = (R, max = 1000) => { let ev = [], n = 0; while (!ev.length && n++ < max) ev = H.tick(R, 0.25); return ev; };

test('everything on offer is real', () => {
  assert.deepEqual(Object.keys(WORK).sort(), Object.keys(KIT).sort()); for (const k in SQUAD) { const b = BETTER[k]; assert.ok(SQUAD[k].powers.includes(b.id), k); assert.ok(b.text.length < 60); for (const q in b.change) assert.ok(q === 'turns' || q in POWERS[b.id], q); }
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
test('the Medbay heals, then clears wounds, then has nothing left to do', () => {
  const R = start(), p = R.who('doctor'); p.hp = R.maxHp(p) - 5; p.wounds = [{ id: 'arm', nights: 3 }]; H.put(R, 'doctor', 'med'); assert.equal(H.offer(R, 'doctor', 'med').text, 'Heals 4'); const next = () => { let e; do e = until(R).find(e => e.kind === 'doctor'); while (!e); return e; };
  assert.equal(next().text, '+4 health'); assert.equal(H.offer(R, 'doctor', 'med').text, 'Heals 1'); next(); assert.equal(p.hp, R.maxHp(p)); assert.equal(p.wounds.length, 1); next(); assert.equal(p.wounds.length, 0); assert.equal(H.offer(R, 'doctor', 'med').ok, false); assert.ok(H.wander(R).includes('doctor')); assert.equal(R.s.house.at.doctor.room, 'rest');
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
  const R = start(), h = R.s.house, p = R.who('rabbit'); let ups = 0; for (let k = 0; k < 20 && H.offer(R, 'rabbit', 'office').ok; k++) if (H.finish(R, 'rabbit', 'office').level) ups++; assert.equal(ups, 3); assert.equal(p.bond.lv, 3); assert.equal(BONDS.length, 4); assert.equal(h.at.rabbit.room, 'rest');
  R.siren(); R.choose(0); if (!R.s.going.includes('rabbit')) R.s.going[0] = 'rabbit'; const F = R.start(), u = F.squad.find(u => u.kind === 'rabbit'), o = F.squad.find(u => u.kind !== 'rabbit'); assert.ok(powersOf(u).includes('word')); assert.ok(!powersOf(o).includes('word')); assert.equal(pow(u, 'thump').dmg, POWERS.thump.dmg + 1); assert.equal(pow(u, 'bolt'), POWERS.bolt);
  assert.equal(F.can(u, 'word'), false, 'they still have both'); u.ap = 0; assert.ok(F.can(u, 'word')); F.power(u, 'word'); assert.equal(u.ap, 1); u.ap = 0; assert.equal(F.can(u, 'word'), false, 'only once'); u.hp = 1; F.harm(u, 5); o.hp = 1; F.harm(o, 5); if (def(o).passive.id !== 'red') assert.equal(u.bleed, o.bleed + 1);
});
test('left behind, people get to the end of what they were on. Taken along, they do not', () => {
  const R = start(3); R.join('shark'); R.s.roster.at(-1).since = 0; R.home(); for (const [k, room] of [['shark', 'train'], ['rabbit', 'train']]) { H.put(R, k, room); } for (let k = 0; k < 20; k++) H.tick(R, 0.25); R.siren(); R.choose(0); R.s.going = FIRST; const F = finishFight(R.start()); R.finish(F); while (R.s.finds) R.take(R.s.finds[0]); if (R.s.over) return; R.next(); assert.equal(R.who('shark').drill, 1); assert.equal(R.who('rabbit').drill || 0, 0);
  R.home(); if (R.who('rabbit').state === 'ok') { assert.ok(H.doneIn(R, 'rabbit', 'train') > 0); assert.ok(H.again(R).includes('rabbit')); assert.equal(R.s.house.at.rabbit.room, 'train'); }
});
test('a run from before there was a House carries on', () => { const R = Run.begin(4); for (const p of R.s.roster) { delete p.rested; delete p.drill; delete p.bond; } delete R.s.house; delete R.s.slain; const Q = new Run(JSON.parse(JSON.stringify(R.s))); Q.choose(0); Q.finish(finishFight(Q.start())); while (Q.s.finds) Q.take(Q.s.finds[0]); if (!Q.s.over) { Q.next(); Q.home(); day(Q); assert.equal(Q.s.stage, 'map'); } });
test('a closed page picks up exactly where it was', () => { const R = start(8); H.put(R, 'rabbit', 'office'); H.put(R, 'frog', 'train'); for (let k = 0; k < 33; k++) H.tick(R, 0.2); const Q = new Run(JSON.parse(JSON.stringify(R.s))); const go = r => { const out = []; for (let k = 0; k < 300; k++) out.push(...H.tick(r, 0.2)); return out; }; assert.deepEqual(go(Q), go(R)); });
test('nothing left to win is not a screen with nothing on it', () => { const R = Run.begin(2); R.s.stash = Object.keys(KIT); R.choose(0); R.s.job = { ...R.s.job, reward: 'kit' }; const F = R.start(); F.s.over = 'win'; R.finish(F); assert.equal(R.s.finds, null); });
