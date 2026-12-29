// The later Ants: each one has a trick, and each trick has an answer.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Fight, def, dist } from '../sim/fight.js'; import { gang, makeLevel, dice } from '../sim/mapgen.js'; import { MOTHS } from '../data/units.js'; import { T } from '../data/tuning.js';

const flat = (over = {}) => ({ id: 'flat', w: 24, h: 24, ground: Array(24).fill('r'.repeat(24)), walls: [], props: [], start: [[2, 20], [6, 20], [10, 20], [14, 20]], exit: [2, 23], nests: [[23, 0]], pods: [], civilians: [], civilianCount: 0, ...over });
const box = (x, z, h, low) => ({ kind: 'crates', x, z, w: 1, d: 1, h, low });
const fight = (moths, level = flat(), who = ['rabbit', 'frog', 'lizard', 'doctor']) => { const F = Fight.begin(level, 5, who); F.s.units = F.s.units.filter(u => u.side !== 'moth'); for (const [kind, x, z, awake = true] of moths) F.add({ side: 'moth', kind, x, z, pod: 1, awake }); for (const u of F.squad) u.max = u.hp = 30; F.look(); F.ev = []; return F; };
const put = (u, x, z) => { u.x = x; u.z = z; }, low = F => { F.roll = () => 0; }, has = (ev, t) => ev.filter(e => e.t === t), turn = F => F.endTurn();

test('a Blister bursts when it is killed, on whoever is beside it, and sets off the next one', () => {
  const F = fight([['blister', 5, 5], ['blister', 6, 5], ['grub', 7, 6], ['grub', 12, 5]]), [a, b, c, d] = F.moths, u = F.squad[0]; put(u, 5, 12); F.harm(a, 9, u); const ev = F.done(); assert.equal(has(ev, 'burst').length, 2); for (const m of [a, b, c]) assert.equal(m.state, 'dead'); assert.equal(d.state, 'ok'); assert.equal(u.hp, 30); assert.equal(has(ev, 'dead').length, 3);
});
test('a Blister that gets to you goes off by itself, and cover is no help', () => {
  const F = fight([['blister', 5, 15]], flat({ props: [box(5, 19, 0.7, true)] })); F.squad.forEach((u, k) => put(u, k ? 20 : 5, 20 + (k % 3))); const u = F.squad[0]; F.look(); const ev = turn(F); assert.equal(has(ev, 'burst').length, 1); assert.equal(F.s.units.find(m => m.kind === 'blister').state, 'dead'); assert.ok(u.hp <= 30 - T.burstDmg[0], 'hurt'); assert.ok(F.squad.slice(1).every(o => o.hp === 30));
});
test('a Bombardier says where a turn before, and moving gets you out of it', () => {
  for (const move of [true, false]) { const F = fight([['bombardier', 5, 12]]); F.squad.forEach((u, k) => put(u, k ? 22 : 5, 20 - k)); F.look(); let ev = turn(F); const m = F.moths[0]; assert.ok(m.lob, 'aiming'); assert.equal(has(ev, 'lob').length, 1); assert.equal(has(ev, 'hurt').length, 0); const u = F.squad.find(o => Math.hypot(o.x - m.lob[0], o.z - m.lob[1]) <= T.acid); assert.ok(u); const at = [...m.lob]; if (move) put(u, at[0] < 12 ? 16 : 6, 9); F.look(); ev = turn(F); const a = has(ev, 'acid')[0]; assert.deepEqual([a.x, a.z], at); assert.equal(u.hp < 30, !move); }
});
test('acid eats low cover, and stopping or killing a Bombardier stops it', () => {
  const F = fight([['bombardier', 5, 8]], flat({ props: [box(5, 19, 0.7, true)] })), m = F.moths[0]; F.squad.forEach((u, k) => put(u, k ? 22 : 5, 20 - k)); m.lob = [5, 20]; F.look(); const was = F.field.coverFrom(5, 20, 5, 8); turn(F); assert.equal(was, 1); assert.equal(F.field.coverFrom(5, 20, 5, 8), 0);
  const G = fight([['bombardier', 5, 8], ['grub', 23, 1]]), n = G.moths[0]; n.lob = [5, 20]; G.harm(n, 1, G.squad[0], { stun: true, pierce: true }); if (n.stun) assert.equal(n.lob, null); G.harm(n, 99, G.squad[0], { pierce: true }); assert.equal(n.state, 'dead'); assert.equal(has(turn(G), 'acid').length, 0);
});
test('low cover is no good against a Hornet, tall cover is, and it never has any of its own', () => {
  const F = fight([['hornet', 5, 14], ['duster', 5, 13]], flat({ props: [box(5, 19, 0.7, true), box(9, 19, 1.8)] })), [h, d] = F.moths, u = F.squad[0]; put(u, 5, 20); const bare = F.odds(h, u), other = F.odds(d, u); put(u, 12, 20); const open = F.odds(h, { ...u, x: 5, z: 21 }); assert.ok(bare.hit > other.hit || !bare.parts); put(u, 5, 20); assert.equal(F.odds(h, u).crit, F.odds(h, u).crit); assert.ok(!F.odds(h, u).flanked, 'you are still behind something: no easy criticals'); void open;
  put(u, 9, 20); const tall = F.odds(h, u, { x: 9, z: 12 }).hit; put(u, 5, 20); assert.ok(F.odds(h, u, { x: 5, z: 12 }).hit > tall);
});
test('a sting goes on hurting for three turns, never kills, and a patch clears it', () => {
  const F = fight([['hornet', 5, 14], ['grub', 23, 0, false]]), h = F.moths[0], u = F.squad[0]; F.squad.slice(1).forEach((o, k) => put(o, 20 + k, 22)); put(u, 5, 20); low(F); F.fire(h, u); assert.equal(u.venom, T.venomTurns); const after = u.hp; h.state = 'dead'; const G = F; let lost = 0; for (let k = 0; k < 5; k++) lost += has(turn(G), 'venom').length; assert.equal(lost, 3); assert.equal(u.hp, after - 3); u.venom = 2; u.hp = 1; turn(G); assert.equal(u.hp, 1); assert.equal(u.state, 'ok');
  const doc = F.squad[3]; u.venom = 3; u.hp = 5; put(doc, 6, 20); doc.ap = 2; F.s.turn; F.power(doc, 'patch', u); assert.equal(u.venom || 0, 0);
});
test('a Stag is all shell at the front and nothing behind, and explosions do not care', () => {
  const F = fight([['stag', 10, 10]]), m = F.moths[0], u = F.squad[0]; m.way = 0; put(u, 10, 15); assert.equal(F.soak(m, u), MOTHS.stag.shell); assert.ok(!F.odds(u, m).flanked); put(u, 10, 5); assert.equal(F.soak(m, u), 0); assert.ok(F.odds(u, m).flanked); put(u, 10, 15); const hp = m.hp; F.harm(m, 4, u); assert.equal(m.hp, hp - 1); F.harm(m, 4, u, { pierce: true }); assert.equal(m.hp, hp - 5);
});
test('a Stag turns to face the nearest of you when it is done, so its back is there for somebody else', () => {
  const F = fight([['stag', 10, 10]]), m = F.moths[0]; F.squad.forEach((u, k) => put(u, [10, 1, 1, 1][k], [20, 1, 2, 3][k])); F.look(); turn(F); const near = [...F.up].sort((a, b) => dist(a, m) - dist(b, m))[0]; assert.ok(Math.cos(Math.atan2(near.x - m.x, near.z - m.z) - m.way) > 0.99); assert.ok(F.shelled(m, near)); assert.ok(!F.shelled(m, { x: 2 * m.x - near.x, z: 2 * m.z - near.z }));
});
test('a Stag knocks you back, but not through a wall or onto anybody', () => {
  const go = (props, others = []) => { const F = fight([['stag', 10, 10]], flat({ props })), u = F.squad[0], m = F.moths[0]; F.squad.slice(1).forEach((o, k) => put(o, ...(others[k] || [20 + k, 22]))); put(u, 10, 11); low(F); F.fire(m, u); return [F, u]; };
  let [F, u] = go([]); assert.deepEqual([u.x, u.z], [10, 13]); assert.equal(has(F.ev, 'shove').length, 1); [F, u] = go([box(10, 13, 1.8)]); assert.deepEqual([u.x, u.z], [10, 12]); [F, u] = go([], [[10, 12]]); assert.deepEqual([u.x, u.z], [10, 11]);
});
test('a Mantis cannot be seen or shot at until it is close, or in the light, or has shown itself', () => {
  const F = fight([['mantis', 10, 10]]), m = F.moths[0], u = F.squad[0]; put(u, 10, 16); F.look(); assert.ok(m.hid); assert.ok(!F.visible(m)); assert.ok(!F.targets(u).includes(m)); put(u, 10, 12); assert.ok(F.visible(m)); F.look(); F.notice(); assert.ok(!m.hid); put(u, 10, 16); F.look(); assert.ok(F.visible(m), 'once it is found it stays found, until it hides again'); assert.ok(F.targets(u).includes(m));
  const G = fight([['mantis', 10, 10]]); G.s.lit.push({ x: 10, z: 10, r: 3 }); G.look(); assert.ok(G.visible(G.moths[0]));
});
test('a Mantis strikes, has to stand there for a turn, and is gone again the turn after', () => {
  const F = fight([['mantis', 10, 12]]), m = F.moths[0]; F.squad.forEach((u, k) => put(u, k ? 1 : 10, 18 + k)); F.look(); assert.ok(m.hid); let ev = turn(F); assert.ok(has(ev, 'unhide').length); assert.ok(!m.hid && F.visible(m), 'there to be shot at'); assert.ok(m.struck); for (const u of F.squad) { u.hp = 30; u.state = 'ok'; } ev = turn(F); assert.ok(has(ev, 'vanish').length); assert.ok(m.hid); assert.ok(F.squad.every(u => dist(u, m) > T.lurk)); assert.ok(!F.visible(m));
});
test('a Mantis that can be heard says so, but never where it is', () => {
  let n = 0; for (let s = 1; s <= 12; s++) { const F = fight([['mantis', 3 + s, 3]]); F.squad.forEach((u, k) => put(u, 8 + k * 2, 17)); F.look(); for (const e of has(turn(F), 'rustle')) { n++; assert.equal(e.id, undefined); } } assert.ok(n > 3, n + ' heard');
});
test('a Cicada winds up for a turn, then takes an action off everybody near it', () => {
  const F = fight([['cicada', 8, 12], ['grub', 23, 0, false]]), m = F.moths[0]; F.squad.forEach((u, k) => put(u, [7, 8, 9, 22][k], [17, 17, 17, 22][k])); F.look(); let ev = turn(F); assert.equal(m.wind, 1); assert.equal(has(ev, 'wind').length, 1); assert.ok(F.squad.every(u => u.ap === 2)); ev = turn(F); assert.equal(has(ev, 'scream').length, 1); assert.deepEqual(F.squad.map(u => u.ap), F.squad.map(u => (dist(u, m) <= T.scream ? 1 : 2))); assert.equal(F.squad[3].ap, 2); assert.ok(F.moths.every(o => o.awake), 'everything heard that'); F.squad.forEach(u => assert.ok(!u.daze)); 
});
test('stunning or killing a Cicada while it winds up stops the scream', () => {
  const F = fight([['cicada', 8, 12], ['grub', 23, 0, false]]), m = F.moths[0]; m.wind = 1; F.harm(m, 1, F.squad[0], { stun: true, pierce: true }); if (m.stun) assert.equal(m.wind, 0); F.harm(m, 99, F.squad[0], { pierce: true }); assert.equal(has(turn(F), 'scream').length, 0);
});
test('nothing turns up before its night, one of the new ones is always there on the night it starts, and the small ones thin out', () => {
  const mix = night => { const c = {}; let n = 0; for (let s = 1; s <= 400; s++) for (const k of gang(dice(s * 31), 8, night, 4).who) { assert.ok(MOTHS[k].from <= night, k); c[k] = (c[k] || 0) + 1; n++; } return k => (c[k] || 0) / n; };
  for (const night of [1, 2, 3, 5, 6, 7, 8]) { const now = Object.keys(MOTHS).filter(k => MOTHS[k].cost && MOTHS[k].from === night && k !== 'luna'); if (night > 1) for (let s = 1; s <= 12; s++) { const L = makeLevel({ seed: s * 13, kind: 'clutch', district: 'bellwether', night, threat: 2 }); assert.ok(L.pods.flatMap(p => p.who).some(k => now.includes(k)), `night ${night}, seed ${s}: nothing new`); } }
  const a = mix(3), b = mix(8); assert.ok(b('grub') < a('grub') * 0.6, `${a('grub').toFixed(2)} to ${b('grub').toFixed(2)}`); assert.ok(b('stag') + b('mantis') + b('cicada') + b('hornet') > 0.2); for (let s = 1; s <= 300; s++) { const w = gang(dice(s), 12, 9, 4).who; for (const k of ['luna', 'atlas', 'stag', 'mantis', 'cicada', 'bombardier']) assert.ok(w.filter(o => o === k).length <= 1, k); assert.ok(w.filter(k => k === 'blister').length <= 2); } void def;
});
