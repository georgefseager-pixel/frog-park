// Picking somebody up, and not driving off without them.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { Fight, moveOf, def } from '../sim/fight.js'; import { T } from '../data/tuning.js'; import { STREET } from '../data/street.js'; import { SQUAD } from '../data/units.js'; import { CHATTER } from '../data/chatter.js'; import { finishFight } from '../tools/bot.mjs'; import { makeLevel } from '../sim/mapgen.js';
const flat = o => ({ ...STREET, id: 'flat', w: 14, h: 30, props: [], ground: Array(30).fill('r'.repeat(14)), nests: [], pods: [], civilians: [], civilianCount: 0, start: [[5, 12], [6, 12], [8, 12], [10, 12]], exit: [6, 29], edges: [], wave: 0, awake: true, terms: { need: 1, count: 1, every: 0 }, ...o }), has = (ev, t) => ev.filter(e => e.t === t);
function fight(kind = 'rescue', o) { const F = Fight.begin(flat({ mission: kind, ...o }), 5, ['rabbit', 'frog', 'lizard', 'doctor']); const m = F.add({ side: 'moth', kind: 'grub', x: 0, z: 0, awake: false, pod: 1 }); m.stun = true; F.add({ side: 'civ', kind: 'civ', x: 13, z: 0, hp: 2, max: 2, look: 0 }); F.look(); F.ev.length = 0; F.done(); return F; }
const put = (u, x, z) => { u.x = x; u.z = z; };

test('somebody down can be picked up, carried and put down again', () => {
  const F = fight(), [rae, frog, greg] = F.squad; F.harm(frog, 99); F.ev.length = 0; assert.ok(F.can(rae, 'carry')); assert.ok(!F.can(greg, 'carry'), 'too far away'); const ap = rae.ap; let ev = F.carry(rae, frog); assert.equal(has(ev, 'carry').length, 1); assert.equal(rae.ap, ap - 1);
  for (const p of ['fire', 'overwatch', 'reload', 'bolt', 'thump', 'carry', 'steady']) assert.ok(!F.can(rae, p), p + ' with both hands full'); assert.ok(F.can(rae, 'drop')); assert.equal(moveOf(rae), def(rae).move - T.load);
  F.move(rae, 5, 16); assert.deepEqual([rae.x, rae.z, frog.x, frog.z], [5, 16, 5, 16]); assert.equal(F.at(5, 16), rae); ev = F.drop(rae); assert.equal(has(ev, 'lower').length, 1); assert.ok(!rae.load && !frog.arms); assert.equal(Math.max(Math.abs(frog.x - rae.x), Math.abs(frog.z - rae.z)), 1); assert.equal(frog.state, 'down'); assert.equal(F.at(frog.x, frog.z), frog);
});
test('nobody bleeds while they are being carried, and nothing can hit them', () => {
  const F = fight(), [rae, frog] = F.squad; F.harm(frog, 99); F.carry(rae, frog); const was = frog.bleed; F.endTurn(); F.s.side = 'squad'; assert.equal(frog.bleed, was); assert.ok(!F.blast(rae.x, rae.z, 3, true).includes(frog)); rae.ap = 2; F.drop(rae); F.endTurn(); assert.equal(frog.bleed, was - 1);
});
test('they are dropped if whoever has them goes down, and can be patched up in somebody\'s arms', () => {
  const F = fight(), [rae, frog, , willow] = F.squad; F.harm(frog, 99); F.carry(rae, frog); F.harm(rae, 99); assert.ok(!frog.arms && !rae.load); assert.equal(frog.state, 'down'); assert.notDeepEqual([frog.x, frog.z], [rae.x, rae.z]);
  const G = fight(), [r, f, , w] = G.squad; G.harm(f, 99); G.carry(r, f); put(w, r.x + 1, r.z + 1); G.power(w, 'patch', f); assert.equal(f.state, 'ok'); assert.ok(!f.arms && !r.load); assert.notDeepEqual([f.x, f.z], [r.x, r.z]); void willow;
});
test('you are told straight away when it is time to go and somebody is down, once each', () => {
  const F = fight('rescue'), [rae, frog, greg] = F.squad; F.harm(frog, 99); assert.equal(has(F.done(), 'stray').length, 0, 'not before'); F.s.stats.saved = 1; let ev = F.brace(rae); assert.deepEqual(has(ev, 'stray')[0].ids, [frog.id]); assert.equal(has(F.brace(greg), 'stray').length, 0, 'only the once');
  F.harm(greg, 99); assert.deepEqual(has(F.done(), 'stray')[0].ids, [greg.id], 'and somebody who goes down after that');
  const G = fight('hold'); G.harm(G.squad[1], 99); G.fail('genny_dead'); assert.equal(has(G.done(), 'stray').length, 1, 'or when it has gone wrong');
});
test('the van never leaves by itself with somebody still out there', () => {
  const F = fight('rescue'), [rae, frog, greg, willow] = F.squad; F.harm(frog, 99); F.s.stats.saved = 1; put(greg, 5, 27); put(willow, 7, 27); put(rae, 6, 26); F.check(); assert.ok(!F.s.over); assert.deepEqual(F.strays, [frog]); assert.ok(F.canLeave());
  put(rae, frog.x, frog.z + 1); rae.ap = 2; F.carry(rae, frog); put(rae, 6, 26); F.check(); assert.equal(F.s.over, 'win'); assert.notEqual(frog.state, 'dead');
  const G = fight('rescue'), [a, b, c, d] = G.squad; G.harm(b, 99); G.s.stats.saved = 1; put(a, 5, 27); put(c, 6, 27); put(d, 7, 27); G.leave(); assert.equal(G.s.over, 'win'); assert.equal(b.state, 'dead'); assert.ok(b.left);
});
test('everybody has something to say when they pick somebody up', () => { for (const k in SQUAD) assert.ok(CHATTER.carry[SQUAD[k].name.split(' ')[0]]?.length > 1, k); });
test('the test player fetches people', () => { let n = 0, left = 0; for (let s = 1; s <= 40; s++) { const L = makeLevel({ seed: s * 991, kind: s % 2 ? 'rescue' : 'join', district: 'docks', night: 6, threat: 3, dark: 0, reward: 'kit', ...(s % 2 ? {} : { who: 'wasp' }) }), F = Fight.begin(L, s, ['rabbit', 'frog', 'lizard', 'doctor']), c = F.carry; F.carry = function (...a) { n++; return c.apply(this, a); }; finishFight(F); assert.ok(F.s.over || F.s.turn >= 45); left += F.squad.filter(u => u.left).length; for (const u of F.squad) assert.ok(!u.load || F.unit(u.load).arms === u.id); } assert.ok(n > 0, 'nobody was carried'); console.log(`# carried ${n}, left behind ${left}`); });
