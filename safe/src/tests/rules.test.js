import test from 'node:test'; import assert from 'node:assert/strict';
import { STREET } from '../data/street.js'; import { Fight, def, dist } from '../sim/fight.js'; import { Field } from '../sim/field.js'; import { playFight, playTurn } from '../tools/bot.mjs'; import { WEAPONS } from '../data/weapons.js'; import { T } from '../data/tuning.js';

const flat = (over = {}) => ({ id: 'flat', w: 14, h: 14, ground: Array(14).fill('r'.repeat(14)), walls: [], props: [], start: [[2, 12], [4, 12], [6, 12], [8, 12]], exit: [2, 13], nests: [[13, 0]], pods: [], civilians: [], civilianCount: 0, ...over });
const box = (x, z, h, low) => ({ kind: 'crates', x, z, w: 1, d: 1, h, low });
const fight = (level, moths = [], who = ['rabbit', 'frog', 'lizard', 'doctor']) => { const F = Fight.begin(level, 5, who); F.s.units = F.s.units.filter(u => u.side !== 'moth'); for (const [kind, x, z, awake = true] of moths) F.add({ side: 'moth', kind, x, z, pod: 1, awake }); F.look(); F.ev = []; return F; };
const sure = F => { F.roll = n => 0; };   // every shot hits (and is critical)

test('the street is well formed, and everywhere that matters can be walked to', () => {
  const L = STREET, F = new Field(L); L.ground.forEach(r => assert.equal(r.length, L.w)); assert.equal(L.ground.length, L.h);
  const r = F.reach(...L.start[0], 200);
  for (const [x, z] of [...L.start, ...L.civilians, L.exit, ...L.pods.flatMap(p => p.at.flat())]) { assert.equal(F.standAt(x, z), 0, `${x},${z} is blocked`); assert.ok(r.cost.has(F.i(x, z)), `${x},${z} can't be reached`); }
  assert.ok(F.covers(...L.nests[0]) && r.cost.has(F.i(L.nests[0][0], L.nests[0][1] + 1)));
});
test('sight is the same both ways, everywhere on the street', () => {
  const F = new Field(STREET), pts = []; for (let z = 0; z < F.h; z += 2) for (let x = z % 4 ? 1 : 0; x < F.w; x += 2) if (F.standAt(x, z) >= 0) pts.push([x, z]);
  for (const a of pts) for (const b of pts) assert.equal(F.sees(...a, ...b), F.sees(...b, ...a), `${a} ${b}`);
});
test('low cover does not block sight, high cover does, and you can lean round it', () => {
  const F = new Field(flat({ props: [box(5, 5, 0.7), box(9, 5, 1.6), box(8, 5, 1.6), box(10, 5, 1.6)] }));
  assert.ok(F.clear(5, 7, 5, 3)); assert.ok(!F.clear(9, 7, 9, 3)); assert.ok(!F.sees(9, 7, 9, 3));
  const G = new Field(flat({ props: [box(9, 5, 1.6)] })); assert.ok(!G.clear(9, 6, 9, 2)); assert.ok(G.sees(9, 6, 9, 2));
});
test('cover only counts from the side it is on', () => {
  const F = new Field(flat({ props: [box(5, 5, 0.7), box(8, 5, 1.6)] }));
  assert.equal(F.coverFrom(5, 6, 5, 1), 1); assert.equal(F.coverFrom(5, 6, 5, 12), 0); assert.equal(F.coverFrom(5, 6, 12, 6), 0); assert.equal(F.coverFrom(8, 6, 8, 1), 2);
});
test('getting round cover removes the penalty and makes criticals likely', () => {
  const F = fight(flat({ props: [box(5, 5, 0.7)] }), [['duster', 5, 4]]), u = F.squad[2], m = F.moths[0];
  const front = F.odds(u, m, { x: 5, z: 9 }), side = F.odds(u, m, { x: 10, z: 4 });
  assert.equal(front.cover, 1); assert.ok(!front.flanked); assert.ok(side.flanked); assert.ok(side.hit > front.hit); assert.equal(side.crit, WEAPONS.lmg.crit + T.flankCrit);
  assert.equal(front.parts.reduce((s, p) => s + p[1], 0), front.hit);
});
test('the bus: only a leap gets a person on top, and height helps', () => {
  const F = fight(STREET, [['duster', 9, 10]]), frog = F.squad[1]; F.s.seen.fill(1); frog.x = 9; frog.z = 17; F.look();
  assert.ok(!F.range(frog).cost.has(F.field.i(9, 15))); assert.ok(F.leapSpots(frog).some(s => s[0] === 9 && s[1] === 14));
  F.power(frog, 'leap', [9, 14]); assert.equal(F.high(frog), 1.7); assert.equal(frog.ap, 1); assert.equal(frog.cd.leap, 2);
  assert.ok(F.odds(frog, F.moths[0]).parts.some(p => p[0] === 'High ground'));
  assert.ok(F.range(frog).cost.has(F.field.i(9, 17)), 'can drop back down');
});
test('a move costs one action, or two if it is a long one', () => {
  const F = fight(flat()), u = F.squad[1]; F.move(u, 4, 8); assert.equal(u.ap, 1); assert.deepEqual(F.move(u, 4, 1), []); F.move(u, 4, 4); assert.equal(u.ap, 0);
});
test('spotting a new pod does not stop you: it scatters and you finish the move', () => {
  const wall = Array.from({ length: 13 }, (_, x) => box(x, 7, 1.6)), F = fight(flat({ props: wall }), [['duster', 9, 4, false]]), u = F.squad[0]; u.x = 11; u.z = 11; F.look();
  const ev = F.move(u, 13, 3); assert.ok(ev.some(e => e.t === 'reveal')); assert.ok(F.moths[0].awake); assert.deepEqual([u.x, u.z], [13, 3]); assert.ok(ev.filter(e => e.t === 'move' && e.id === u.id).length === 2, 'the walk is told in two parts, either side of the contact');
});
test('in whole fights, everybody still standing always gets where they were sent', () => {
  let moves = 0, met = 0; for (let n = 1; n <= 60; n++) { const F = Fight.begin(STREET, n * 31), real = F.move.bind(F); F.move = (u, x, z) => { const ev = real(u, x, z); if (ev.length) { moves++; if (ev.some(e => e.t === 'reveal')) met++; if (u.state === 'ok') assert.deepEqual([u.x, u.z], [x, z], `seed ${n * 31}`); } return ev; }; while (!F.s.over && F.s.turn < 40) { playTurn(F); F.endTurn(); } }
  assert.ok(moves > 500 && met > 60, `${moves} moves, ${met} contacts`);
});
test('shooting uses ammo and ends the turn; a miss makes the next shot easier', () => {
  const F = fight(flat(), [['atlas', 2, 6]]), u = F.squad[0], m = F.moths[0], before = F.odds(u, m).hit; F.rand = () => 0.999; F.shoot(u, m);
  assert.equal(u.ap, 0); assert.equal(u.ammo, 2); assert.equal(F.odds(u, m).hit, before + T.dialledIn);
});
test("Rae's first kill each turn gives an action back", () => { const F = fight(flat(), [['grub', 2, 10], ['grub', 9, 1]]), u = F.squad[0]; sure(F); F.shoot(u, F.moths[0]); assert.equal(u.ap, 1); });
test('overwatch shoots once at whatever moves, and Bolt cannot be shot at', () => {
  const F = fight(flat(), [['atlas', 2, 6]]), u = F.squad[2]; F.overwatch(u); assert.ok(u.ow); F.walk(F.moths[0], [[3, 6], [4, 6], [5, 6]]); assert.equal(F.ev.filter(e => e.t === 'react').length, 1);
  const G = fight(flat(), [['duster', 2, 6]]); G.moths[0].ow = true; const ev = G.power(G.squad[0], 'bolt', [3, 9]); assert.ok(!ev.some(e => e.t === 'react')); assert.equal(G.squad[0].ap, 2);
});
test('down, bleeding, steadied, patched up, and dead', () => {
  const F = fight(flat(), [['grub', 12, 1]]), [rae, frog, , willow] = F.squad; F.harm(rae, 99); assert.equal(rae.state, 'down'); assert.equal(rae.bleed, T.bleedTurns);
  frog.x = 3; frog.z = 12; F.steady(frog, rae); assert.ok(rae.steady); willow.x = 3; willow.z = 11; F.power(willow, 'patch', rae); assert.equal(rae.state, 'ok'); assert.equal(rae.hp, 3);
  F.harm(frog, 99); for (let n = 0; n < T.bleedTurns; n++) { assert.equal(frog.state, 'down'); F.s.side = 'squad'; F.endTurn(); } assert.equal(frog.state, 'dead');
});
test('thump and frag break low cover, a barrier makes high cover and then goes', () => {
  const F = fight(flat({ props: [box(3, 11, 0.7, true)] }), [['grub', 2, 10], ['atlas', 12, 0]]), [rae, , greg] = F.squad; F.power(rae, 'thump'); assert.equal(F.field.standAt(3, 11), 0); assert.ok(F.s.f.gone.includes(0));
  F.power(greg, 'barrier', [6, 10]); assert.equal(F.field.coverFrom(6, 11, 6, 2), 2); F.s.units = F.s.units.filter(u => u.side !== 'moth' || u.kind === 'atlas'); F.endTurn(); F.endTurn(); assert.equal(F.field.coverFrom(6, 11, 6, 2), 0);
});
test('frag hurts friends, but not much if they are curled up', () => {
  const F = fight(flat(), [['atlas', 6, 7]], ['rabbit', 'frog', { kind: 'lizard', hp: 9, extra: [['frag', 2]] }, 'doctor']), [rae, , greg] = F.squad; rae.x = 5; rae.z = 7; F.power(greg, 'frag', [6, 7]); assert.equal(rae.hp, 5);
  greg.ap = 2; greg.x = 6; greg.z = 8; F.power(greg, 'curl'); assert.equal(F.through(greg, 3, { pierce: true }), 1); assert.equal(F.through(rae, 3, { pierce: true }), 1);
});
test('curl up: he hardly feels it, whoever is right beside him is better off, and it is over by his next turn', () => {
  const F = fight(flat({ walls: [] }), [['atlas', 6, 10]]), [rae, frog, greg, willow] = F.squad, ant = F.moths[0]; greg.x = 6; greg.z = 11; rae.x = 7; rae.z = 12; frog.x = 8; frog.z = 11; F.power(greg, 'curl'); assert.equal(greg.ap, 0); assert.ok(greg.curl);
  F.harm(greg, 7, ant, { crit: true }); assert.equal(greg.hp, 8); F.harm(rae, 5, ant); assert.equal(rae.hp, 5); F.harm(rae, 2, ant); assert.equal(rae.hp, 4); F.harm(frog, 5, ant); assert.equal(frog.hp, 1); F.harm(ant, 4, willow); assert.equal(ant.hp, 7);
  F.s.units = F.s.units.filter(u => u !== ant); F.add({ side: 'moth', kind: 'atlas', x: 13, z: 0, awake: false }); F.endTurn(); assert.ok(!greg.curl); assert.ok(greg.cd.curl > 0 && !F.can(greg, 'curl')); F.endTurn(); assert.ok(F.can(greg, 'curl')); F.power(greg, 'curl'); greg.ap = 1; F.move(greg, 6, 12); assert.ok(!greg.curl);
});
test('civilians get out when somebody reaches them', () => { const F = fight(flat(), [['grub', 13, 0]]); F.add({ side: 'civ', kind: 'civ', x: 2, z: 8, hp: 2, max: 2 }); F.move(F.squad[0], 2, 9); assert.equal(F.s.stats.saved, 1); });
test('a saved fight carries on exactly as it would have', () => {
  const A = Fight.begin(STREET, 77); for (let n = 0; n < 3; n++) { playTurn(A); A.endTurn(); }
  const B = new Fight(STREET, JSON.parse(JSON.stringify(A.s))); for (const F of [A, B]) for (let n = 0; n < 3 && !F.s.over; n++) { playTurn(F); F.endTurn(); }
  assert.equal(JSON.stringify(A.s), JSON.stringify(B.s));
});
test('sixty whole fights finish, nobody shares a tile, and nobody stands in a wall', () => {
  for (let s = 0; s < 60; s++) { const F = Fight.begin(STREET, 1000 + s); while (!F.s.over && F.s.turn < 60) { playTurn(F); F.endTurn(); const here = F.s.units.filter(u => u.state === 'ok' || u.state === 'down'); assert.equal(new Set(here.map(u => u.x + ',' + u.z)).size, here.length); for (const u of here) assert.ok(F.field.standAt(u.x, u.z) >= 0, u.kind); } assert.ok(F.s.over); }
});
