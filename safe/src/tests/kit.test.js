// Every piece of equipment does what it says on it, and nothing else.
import test from 'node:test'; import assert from 'node:assert/strict';
import { KIT, TIERS, ODDS, PAYS, PLAIN, RARE, RANKS, rankOf, nextRank, ofTier } from '../data/kit.js'; import { POWERS } from '../data/powers.js'; import { T } from '../data/tuning.js'; import { SQUAD } from '../data/units.js'; import { LONG } from '../data/phases.js'; import { Fight, def, moveOf, powersOf } from '../sim/fight.js'; import { Run } from '../sim/run.js'; import { pull } from '../sim/house.js'; import { dice, makeLevel } from '../sim/mapgen.js'; import { finishFight } from '../tools/bot.mjs';

// an empty street with one of them on it wearing something, anybody else asked for beside them, and Ants so far to the right and down. There's a clutch in the far corner, so killing the rest isn't the end of it
const wear = id => { const k = KIT[id]; return { mod: { ...k?.mod }, extra: k?.power ? [k.power] : [] }; };
const flat = () => ({ id: 'flat', w: 24, h: 24, ground: Array(24).fill('r'.repeat(24)), walls: [], props: [], start: [[6, 12], [6, 13], [6, 14], [6, 15]], exit: [2, 23], nests: [[23, 0]], pods: [], civilians: [], civilianCount: 0 });
const set = (id, ants = [], who = 'rabbit', others = []) => { const F = Fight.begin(flat(), 5, [{ kind: who, ...wear(id) }, ...others]); F.s.units = F.s.units.filter(u => u.side !== 'moth' || u.kind === 'clutch'); const u = F.squad[0], m = ants.map(([kind, dx, dz = 0]) => F.add({ side: 'moth', kind, x: u.x + dx, z: u.z + dz, pod: 1, awake: true })); F.look(); F.ev = []; return { F, u, m }; };
const has = (ev, t, what) => ev.filter(e => e.t === t && (!what || e.what === what)), sure = F => { F.s.sure = true; };

test('there are enough of every tier, with a name, a colour and somewhere to come from', () => {
  assert.equal(TIERS.length, 5); for (const n of [1, 2, 3, 4]) { assert.ok(ofTier(n).length >= 7, `tier ${n}`); if (n > 1) assert.ok(TIERS[n].loops > TIERS[n - 1].loops); assert.match(TIERS[n].color, /^#/); } assert.equal(PLAIN.length + RARE.length, Object.keys(KIT).length); assert.equal(new Set(Object.values(KIT).map(k => k.name)).size, Object.keys(KIT).length);
  for (const T of [ODDS, PAYS]) for (const [k, row] of T.entries()) { assert.equal(row.reduce((a, b) => a + b, 0), 100); if (k) { const m = r => r.reduce((s, n, i) => s + n * (i + 1), 0); assert.ok(m(row) > m(T[k - 1]), 'later is better'); } }
});
test('pulling one out: as likely as it says, never one you have, and the next best if there are none left', () => {
  const r = dice(4), n = [0, 0, 0, 0]; for (let k = 0; k < 4000; k++) n[KIT[pull(r, ODDS[4].map((w, i) => i ? w : 0), [])].tier - 1]++; assert.equal(n[0], 0); for (const k of [1, 2, 3]) assert.ok(Math.abs(n[k] / 40 - ODDS[4][k]) < 4, n.join());
  for (let k = 0; k < 300; k++) { const id = pull(r, [0, 0, 1, 0], ofTier(3)); assert.equal(KIT[id].tier, 2); assert.equal(pull(r, [0, 0, 1, 0], Object.keys(KIT).filter(q => KIT[q].tier < 4)), null, 'not out of the nest'); }
});
test('a job says how good what it pays is, and pays it', () => {
  const seen = {}; for (let s = 1; s < 120; s++) { const R = Run.begin(s); for (const o of R.s.offers) if (o.reward === 'kit') { assert.ok(o.tier >= 1 && o.tier <= 3); (seen[o.threat] ||= []).push(o.tier); } const n = R.s.offers.findIndex(o => o.reward === 'kit'); if (n < 0) continue; R.choose(n); const F = R.start(); F.s.over = 'win'; R.finish(F); const l = R.s.finds, t = R.s.job.tier; assert.equal(new Set(l).size, l.length); assert.equal(Math.max(...l.map(k => KIT[k].tier)), t); assert.equal(KIT[l[0]].tier, t, 'the best is at the top'); assert.equal(R.s.picks, R.s.job.threat === 3 ? 2 : 1); }
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length; const m = Object.keys(seen).sort().map(k => mean(seen[k])); for (let k = 1; k < m.length; k++) assert.ok(m[k] > m[k - 1], 'worse streets pay better');
});
test('numbers: aim, damage, criticals, health, moving, shots', () => {
  const at = (id, who = 'frog') => { const { F, u, m } = set(id, [['duster', 4]], who); return { ...F.odds(u, m[0]), u, F }; }, plain = at();
  assert.equal(at('scope').hit, Math.min(100, plain.hit + 10)); assert.equal(at('hollow').dmg[0], plain.dmg[0] + 1); assert.equal(at('resin').dmg[1], plain.dmg[1] + 2); assert.equal(at('keen').crit, plain.crit + 20); assert.equal(at('shell').u.max, plain.u.max + 4); assert.equal(moveOf(at('legs').u), moveOf(plain.u) + 2); assert.equal(at('drum').u.ammo, plain.u.ammo + 2); assert.equal(at('loader').u.ammo, plain.u.ammo + 1);
});
test('a bipod only helps somebody who has stayed where they are', () => { const { F, u, m } = set('bipod', [['duster', 7]], 'rabbit'), b = set(null, [['duster', 7]], 'rabbit'), was = b.F.odds(b.u, b.m[0]).hit; assert.equal(F.odds(u, m[0]).hit, was + 20); assert.equal(F.odds(u, m[0], { x: u.x + 1, z: u.z }).hit, b.F.odds(b.u, b.m[0], { x: u.x + 1, z: u.z }).hit, 'not from somewhere they would have to walk to'); F.move(u, u.x, u.z + 1); assert.ok(F.odds(u, m[0]).hit <= was); F.s.units = F.s.units.filter(o => o !== m[0]); F.endTurn(); assert.ok(!u.moved); });
test('barbs, a mask, and plates that take the first hit', () => {
  const { F, u, m } = set('barbs', [['atlas', 1]]); sure(F); const hp = m[0].hp; F.ev = []; F.fire(m[0], u); assert.ok(u.hp < u.max); assert.equal(m[0].hp, hp - 2); assert.equal(has(F.ev, 'status', 'barbs').length, 1);
  const A = set('mask', [['bombardier', 6], ['cicada', 2]]); A.m[0].lob = [A.u.x, A.u.z]; A.m[1].wind = 1; A.u.brace = false; const ev = A.F.endTurn(); assert.ok(has(ev, 'status', 'sealed').length >= 2); assert.ok(!A.u.daze); assert.equal(has(ev, 'hurt').filter(e => e.id === A.u.id && !ev.some(q => q.t === 'melee' && q.to === A.u.id)).length, 0);
  const B = set('react'); B.F.ev = []; B.F.harm(B.u, 5); assert.equal(B.u.hp, B.u.max - 1); assert.ok(has(B.F.ev, 'hurt')[0].plate); B.F.harm(B.u, 3); assert.equal(B.u.hp, B.u.max - 4, 'only the first');
});
test('a stim patch is three actions, once', () => { const { F, u } = set('stim', [], 'rabbit', ['frog']); assert.equal(u.ap, 3); assert.equal(F.squad[1].ap, 2); F.s.units = F.s.units.filter(o => o.side === 'squad'); F.s.over = null; F.endTurn(); if (!F.s.over) assert.equal(u.ap, 2); });
test('reloading for nothing, and going through armour and low cover', () => {
  const { F, u } = set('loader', [], 'rabbit'); u.ammo = 0; F.reload(u); assert.equal(u.ap, 2); const A = set('core', [['atlas', 4]], 'frog'), B = set(null, [['atlas', 4]], 'frog'); for (const q of [A, B]) { sure(q.F); q.m[0].hp = q.m[0].max = 40; q.F.fire(q.u, q.m[0], { quiet: true }); } assert.ok(40 - A.m[0].hp > 40 - B.m[0].hp);
});
test('something they could do already comes round sooner, and something they could not, they can', () => {
  for (const [id, p] of [['camo', 'slip'], ['wall', 'barrier'], ['claw', 'lunge']]) { const own = Object.keys(SQUAD).find(k => SQUAD[k].powers.includes(p)), other = Object.keys(SQUAD).find(k => !SQUAD[k].powers.includes(p)); assert.ok(own, p); const A = set(id, [], own), B = set(id, [], other); assert.equal(powersOf(A.u).filter(q => q === p).length, 1); assert.ok(powersOf(B.u).includes(p)); assert.equal(A.u.quick[p], 2); assert.ok(!B.u.quick); }
  const { F, u } = set('camo', [], Object.keys(SQUAD).find(k => SQUAD[k].powers.includes('slip'))); F.power(u, 'slip'); assert.equal(u.cd.slip, Math.max(1, POWERS.slip.cd - 2)); const t = set('trauma', [], 'rabbit'); assert.equal(t.u.uses.patch, 2);
});
test('a sentry shoots twice, and nothing can react to somebody in silk', () => {
  const { F, u, m } = set('sentry', [['duster', 7], ['duster', 8]], 'rabbit'); F.overwatch(u); assert.equal(u.ow, 2); for (const q of m) q.hp = q.max = 60; F.ev = []; const step = q => { q.x -= 1; F.look(); F.reactions(q); }; for (let k = 0; k < 4; k++) step(m[0]); const n = has(F.ev, 'react'); assert.equal(n.length, 2); assert.ok(n[0].again && !n[1].again); assert.ok(!u.ow);
  const A = set('wraps', [['duster', 4]], 'rabbit'); A.m[0].ow = true; A.F.ev = []; A.F.reactions(A.u); assert.equal(has(A.F.ev, 'react').length, 0); assert.ok(A.m[0].ow);
});
test('jelly mends, a skin hides, and blister rounds go off', () => {
  const { F, u } = set('jelly', [], 'rabbit'); F.s.units.push(...[]); u.hp -= 3; const was = u.hp, ev = F.endTurn(); if (!F.s.over) { assert.ok(u.hp >= was + 1 || has(ev, 'hurt').length); assert.equal(has(ev, 'status', 'regen').length, 1); }
  const A = set('skin', [['duster', 3], ['duster', 6]], 'frog'); sure(A.F); A.m[0].hp = 1; A.F.ev = []; A.F.fire(A.u, A.m[0]); assert.equal(A.m[0].state, 'dead'); assert.ok(A.u.hid); assert.equal(has(A.F.ev, 'status', 'shed').length, 1);
  const B = set('gland', [['duster', 3], ['duster', 4], ['duster', 4, 1]], 'frog', ['rabbit']); sure(B.F); B.F.squad[1].x = B.m[0].x; B.F.squad[1].z = B.m[0].z - 1; for (const q of B.m) q.hp = 9; B.m[0].hp = 1; const hp = B.F.squad[1].hp; B.F.ev = []; B.F.fire(B.u, B.m[0]); assert.equal(B.m[1].hp, 6); assert.equal(B.m[2].hp, 6); assert.equal(B.F.squad[1].hp, hp, 'and nobody of yours'); assert.equal(has(B.F.ev, 'burst').length, 1);
});
test('a whole fight works with every one of them', () => { for (const [n, id] of Object.keys(KIT).entries()) { const L = makeLevel({ seed: 90 + n, kind: ['clutch', 'rescue', 'hold', 'relight'][n % 4], district: 'docks', night: 6, threat: 3, dark: 0 }), F = finishFight(Fight.begin(L, n + 1, ['rabbit', 'frog', 'lizard', 'doctor'].map(kind => ({ kind, ...wear(id) })))); assert.ok(F.s.over, id); assert.deepEqual(JSON.parse(JSON.stringify(F.s)), F.s, `${id} doesn't survive being saved`); } });

test('there is always another rank to get to, and every one gives them something', () => {
  assert.ok(RANKS.length >= 12); assert.equal(new Set(RANKS.map(r => r.name)).size, RANKS.length); for (const [n, r] of RANKS.entries()) {
    if (!n) { assert.equal(r.fights, 0); assert.deepEqual(r.mod, {}); continue; } const was = RANKS[n - 1]; assert.ok(r.fights > was.fights); assert.ok(Object.keys(r.gives).length && r.text.length > 5 && r.text.length < 36, r.name);
    for (const k of new Set([...Object.keys(r.mod), ...Object.keys(was.mod)])) assert.equal(r.mod[k], (was.mod[k] || 0) + (r.gives[k] || 0), `${r.name} ${k}`); assert.equal(rankOf({ fights: r.fights }), r); assert.equal(rankOf({ fights: r.fights - 1, drill: 3 }), r, 'three sessions are a fight'); assert.equal(rankOf({ fights: r.fights - 1, drill: 2 }), was); }
  assert.ok(RANKS.at(-1).fights > 27 && RANKS.at(-1).fights > LONG, 'nobody runs out of them just by turning up'); assert.deepEqual([nextRank({ fights: 4 }).name, nextRank({ fights: 4 }).left, nextRank({ fights: 4, drill: 4 }).left, nextRank({ fights: 99 })], ['Hardened', 2, 1, undefined]);
  // what the four there used to be were worth, so nobody halfway through a run lost anything
  for (const [n, aim, hp] of [[2, 5, 0], [4, 5, 1], [6, 10, 2]]) { const m = rankOf({ fights: n }).mod; assert.ok(m.aim >= aim && (m.hp || 0) >= hp); }
});

test('what a rank gives really happens in a fight', () => {
  const go = fights => { const R = Run.begin(5, {}), p = R.s.roster[0]; p.fights = fights; R.choose(0); if (!R.s.going.includes(p.kind)) R.s.going[0] = p.kind; return R.start().squad.find(u => u.kind === p.kind); };
  const a = go(0), b = go(30); assert.equal(b.ap, a.ap + 1); assert.equal(b.max, a.max + 5); assert.equal(moveOf(b), moveOf(a) + 1); for (const [k, n] of [['aim', 15], ['crit', 15], ['cd', 1], ['dmg', 1]]) assert.equal((b.mod[k] || 0) - (a.mod[k] || 0), n, k);
});
