// What it costs when a district goes dark, and that it's all given back when the lights are.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Run } from '../sim/run.js'; import * as H from '../sim/house.js'; import { budgetFor } from '../sim/mapgen.js'; import { Fight, ammoOf } from '../sim/fight.js'; import { Talk, BOOK } from '../sim/talk.js';
import { DISTRICTS, LIGHTS } from '../data/districts.js'; import { ROOMS, HOUSE } from '../data/house.js'; import { SQUAD } from '../data/units.js'; import { WEAPONS } from '../data/weapons.js'; import { T } from '../data/tuning.js'; import { CHAT } from '../data/home.js';

const D = Object.keys(DISTRICTS), FIRST = ['rabbit', 'frog', 'lizard', 'doctor'];
const run = (...out) => { const R = Run.begin(5, { first: FIRST }); for (const d of D) R.s.lights[d] = out.includes(d) ? 0 : 2; R.dawn(); return R; };
const send = R => { R.s.offers[0] = { ...R.s.offers[0], kind: 'clutch', place: undefined, seed: 77 }; R.choose(0); return R.start(); };

test('every district costs something, and says what in few enough words', () => { for (const d of D) { const l = DISTRICTS[d].lost; assert.ok(l.mod || l.slow || l.siren, d); for (const k of ['icon', 'short', 'why', 'text', 'back']) assert.ok(l[k], `${d} has no ${k}`); assert.ok(l.short.length < 20 && l.text.length < 50 && l.why.length < 70); } });
test('nothing costs anything while there is a light left', () => { const R = run(); for (const d of D) R.s.lights[d] = 1; assert.equal(R.dark, 0); assert.deepEqual(R.lost, []); for (const k of FIRST) assert.equal(R.maxHp(R.who(k)), SQUAD[k].hp); R.dawn(); assert.ok(R.s.offers.every(o => o.dark === 0)); });
test('Linden Park: a health off everybody. Cinder Row: a round. The Lanes: a turn to get to somebody. Gallows Hill: two tiles of sight', () => {
  const F = send(run()), G = send(run('linden', 'cinder', 'lanes', 'gallows')); for (const [n, u] of G.squad.entries()) { const w = F.squad[n]; assert.equal(u.kind, w.kind); assert.equal(u.max, w.max - 1); assert.equal(u.hp, u.max); assert.equal(ammoOf(u), WEAPONS[SQUAD[u.kind].weapon].ammo - 1); assert.equal(u.ammo, ammoOf(u)); assert.equal(G.sightOf(u), F.sightOf(w) - 2); }
  for (const Q of [F, G]) Q.harm(Q.squad[0], 99); assert.equal(F.squad[0].bleed, T.bleedTurns); assert.equal(G.squad[0].bleed, T.bleedTurns - 1);
  const R = run('gallows'); R.s.offers[0] = { ...R.s.offers[0], kind: 'relight', place: undefined }; R.choose(0); const K = R.start(); assert.equal(K.sightOf(K.squad[0]), T.darkSight, 'it is no worse on a street that has no lights anyway');
});
test('Old Docks: the Workshop takes twice as long, and nothing else does. Bellwether: less of a day', () => {
  const R = run('docks'); R.home(); for (const k in ROOMS) assert.equal(H.secsOf(R, k), ROOMS[k].secs * (k === 'shop' ? 2 : 1)); R.s.house.siren = 1e6; H.setBuild(R, H.builds(R)[0].id); H.put(R, 'lizard', 'shop'); H.put(R, 'rabbit', 'train'); let t = 0; const first = {}; while (Object.keys(first).length < 2 && t < 200) { t += 0.25; for (const e of H.tick(R, 0.25)) first[e.room] ??= R.s.house.t; } assert.ok(Math.abs(first.shop - ROOMS.shop.secs * 2) < 0.3, first.shop); assert.ok(Math.abs(first.train - ROOMS.train.secs) < 0.3, first.train);
  let a = 0, b = 0; for (let s = 1; s < 60; s++) { const A = Run.begin(s, { first: FIRST }), B = Run.begin(s, { first: FIRST }); B.s.lights.bellwether = 0; A.home(); B.home(); a += A.s.house.siren; b += B.s.house.siren; assert.ok(B.s.house.siren >= HOUSE.siren[0] * 0.75); } assert.ok(b / a > 0.77 && b / a < 0.83, b / a);
});
test('and more Ants for every one of them, whatever the job is, except that the Moth gets more health instead', () => {
  for (const kind of ['clutch', 'rescue', 'hold', 'relight', 'join', 'last']) assert.ok(Math.abs(budgetFor({ kind, night: 4, threat: 2, dark: 3 }) - budgetFor({ kind, night: 4, threat: 2, dark: 0 }) - 3 * T.darkBudget) < 1e-9, kind); assert.equal(budgetFor({ kind: 'beast', night: 9, threat: 3, dark: 3 }), budgetFor({ kind: 'beast', night: 9, threat: 3, dark: 0 }));
  for (const o of run('docks', 'linden').s.offers) assert.equal(o.dark, 2);
});
test('winning there puts it right, two lights for a job that was about them, and there is usually a call to do it', () => {
  const R = run('cinder'); R.s.offers[0] = { ...R.s.offers[0], kind: 'relight', district: 'cinder', place: undefined, seed: 5 }; R.choose(0); const F = R.start(); assert.equal(F.squad[0].ammo, WEAPONS.shotgun.ammo - 1); F.s.over = 'win'; const r = R.finish(F); assert.deepEqual(r.lights[0], ['cinder', 0, 2]); assert.deepEqual(R.lost, []); assert.equal(R.sheet(R.who('rabbit')).ammo, WEAPONS.shotgun.ammo);
  let n = 0; for (let s = 1; s <= 300; s++) { const Q = Run.begin(s); Q.s.lights.docks = 0; Q.s.night = 2; Q.dawn(); if (Q.s.offers.some(o => o.kind === 'relight' && o.district === 'docks')) n++; } assert.ok(n > 300 * T.relight * 0.85 && n < 300 * (T.relight + 0.15), n + ' of 300');
});
test('a run starts with some of the city already a light down, and never with any of it dark', () => { const worn = new Set(); for (let s = 1; s < 80; s++) { const l = Object.entries(Run.begin(s).s.lights), less = l.filter(([, n]) => n < LIGHTS); assert.equal(less.length, T.worn); assert.ok(l.every(([, n]) => n >= LIGHTS - 1)); for (const [d] of less) worn.add(d); } assert.equal(worn.size, 6); });
test('people notice: everybody has something to say in the House, and there is something about every one of them on the radio', () => { for (const k in SQUAD) assert.ok(CHAT[k].dark.length > 1, k); const all = Object.values(BOOK.open).flat(); for (const d of D) assert.ok(all.some(e => e.need.includes('dark ' + d)), d); assert.deepEqual(run('docks').news().out, ['docks']); });
