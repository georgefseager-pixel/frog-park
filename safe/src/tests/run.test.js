import test from 'node:test'; import assert from 'node:assert/strict';
import { makeLevel, budgetFor } from '../sim/mapgen.js'; import { Run, rankOf } from '../sim/run.js'; import { Fight, def, dist, moveOf, ammoOf } from '../sim/fight.js'; import { Field } from '../sim/field.js';
import { DISTRICTS, MISSIONS, LIGHTS } from '../data/districts.js'; import { BLOCKS, KINDS } from '../data/blocks.js'; import { KIT, TIERS, WOUNDS } from '../data/kit.js'; import { SQUAD, MOTHS } from '../data/units.js'; import { POWERS } from '../data/powers.js'; import { WEAPONS } from '../data/weapons.js'; import { T } from '../data/tuning.js'; import { PLACES as ELSE, whereabouts } from '../data/places.js'; import { LONG } from '../data/phases.js'; import { existsSync } from 'node:fs';
import { playRun, playFight, finishFight } from '../tools/bot.mjs';

const KINDS5 = Object.keys(MISSIONS), PLACES = Object.keys(DISTRICTS), job = (seed, kind, o = {}) => ({ ...(kind === 'join' && { who: 'rabbit' }), seed, kind, district: PLACES[seed % 6], night: 1 + seed % 9, threat: 1 + seed % 3, dark: seed % 4, ...o });
const flat = (over = {}) => ({ id: 'flat', w: 14, h: 28, ground: Array(28).fill('r'.repeat(14)), walls: [], props: [], start: [[2, 25], [4, 25], [6, 25], [8, 25]], exit: [2, 27], nests: [], pods: [], civilians: [], civilianCount: 0, boxes: [], edges: [[2, 0], [7, 0], [12, 0]], wave: 2, ...over });
const box = (x, z, h, low) => ({ kind: 'crates', x, z, w: 1, d: 1, h, low });
const fight = (level, moths = [], who = ['wasp', 'shark', 'alien', 'ghost']) => { const F = Fight.begin(level, 5, who); for (const [kind, x, z, awake = true, pod = 1] of moths) F.add({ side: 'moth', kind, x, z, pod, awake }); F.look(); F.ev = []; return F; };
const at = (u, x, z) => { u.x = x; u.z = z; return u; }, sure = F => { F.roll = () => 0; };

test('every piece of street is the right shape and only uses things that exist', () => {
  for (const [id, b] of Object.entries(BLOCKS)) { assert.equal(b.ground.length, 8, id); for (const r of b.ground) { assert.equal(r.length, 20, id); assert.equal(r.slice(6, 14).includes('#'), false, id); } for (const p of [...b.props, ...(b.maybe || [])]) { for (const k of [p[0]].flat()) assert.ok(KINDS[k], `${id}: ${k}`); assert.ok(p[1] + p[3] <= 20 && p[2] + p[4] <= 8, `${id}: ${p}`); for (let z = p[2]; z < p[2] + p[4]; z++) for (let x = p[1]; x < p[1] + p[3]; x++) assert.ok(!'#w'.includes(b.ground[z][x]), `${id}: ${p} is in a wall`); } for (const d of Object.keys(b.in)) assert.ok(DISTRICTS[d], id); assert.ok(b.lamps.length && b.box?.length, id); }
});
test('a thousand streets: nothing blocked, nothing overlapping, everybody reachable, nothing waiting in sight of the van', () => {
  for (let s = 1; s <= 150; s++) for (const kind of KINDS5) {
    const J = job(s * 37, kind), L = makeLevel(J), F = new Field(L), r = F.reach(...L.start[0], 200), say = `${kind} ${s * 37}`; assert.equal(L.ground.length, 28); const who = [...L.start, ...L.pods.flatMap(p => p.at[0]), ...L.civilians, ...L.boxes, ...L.nests, ...(L.genny ? [L.genny] : []), ...(L.far ? [L.far] : []), ...(L.lair ? [L.lair] : [])];
    assert.equal(new Set(who.map(String)).size, who.length, say + ': two in one place'); for (const p of [...who, L.exit, ...L.edges]) { assert.equal(F.standAt(...p), 0, `${say}: ${p} is blocked`); assert.ok(r.cost.has(F.i(...p)), `${say}: ${p} can't be reached`); }
    for (const p of L.pods) for (const q of p.at[0]) for (const a of L.start) assert.ok(!F.sees(...a, ...q), say + ': in sight of the van'); const cells = new Set(); for (const p of L.props) for (let z = p.z; z < p.z + p.d; z++) for (let x = p.x; x < p.x + p.w; x++) { const k = x + ',' + z; assert.ok(!cells.has(k), `${say}: ${p.kind} overlaps`); cells.add(k); assert.ok(!'#w'.includes(L.ground[z][x]), say); }
    if (kind === 'relight') assert.equal(L.boxes.length, 3); if (kind === 'rescue') assert.ok(L.civilians.length >= 5); if (kind === 'last') assert.equal(L.nests.length, 3); assert.equal(!!L.lair, kind === 'beast'); assert.equal(!!L.far, kind === 'join'); if (L.far) { assert.ok(L.far[1] < 6 && Math.max(...F.covers(...L.far)) > 0, say); assert.ok(L.pods.every(p => p.at[0].every(q => Math.hypot(q[0] - L.far[0], q[1] - L.far[1]) > 2)), say); } assert.ok(budgetFor(J) > 5);
  }
});
// ---- everywhere that isn't a street ----
test('every piece of every place is the right shape and only uses things that exist', () => {
  for (const [name, P] of Object.entries(ELSE)) { for (const d in P.in) assert.ok(DISTRICTS[d] && P.names[d]?.length, `${name}: ${d}`); for (const [k, b] of Object.entries(P.pieces)) {
    const id = `${name} ${k}`; assert.equal(b.ground.length, 8, id); for (const r of b.ground) assert.equal(r.length, 20, id); const cells = new Set();
    for (const p of [...b.props, ...(b.maybe || [])]) { for (const q of [p[0]].flat()) assert.ok(KINDS[q], `${id}: ${q}`); assert.ok(p[1] + p[3] <= 20 && p[2] + p[4] <= 8, `${id}: ${p}`); for (let z = p[2]; z < p[2] + p[4]; z++) for (let x = p[1]; x < p[1] + p[3]; x++) { assert.ok(!'#w'.includes(b.ground[z][x]), `${id}: ${p} is in something`); assert.ok(!cells.has(x + ',' + z), `${id}: ${p} overlaps`); cells.add(x + ',' + z); } }
    for (const [x, z] of [...(b.civ || []), ...(b.box || []), ...(b.hole || [])]) assert.ok(!'#w'.includes(b.ground[z][x]), `${id}: ${x},${z}`);
  } }
});
test('every place, for every job it can have: nothing blocked, everybody reachable, nothing waiting in sight of the van', () => {
  for (const [name, P] of Object.entries(ELSE)) { const looks = new Set(); for (const kind of ['clutch', 'rescue', 'hold', 'relight', 'join']) for (let s = 1; s <= 24; s++) {
    const J = job(s * 53, kind, { place: name, district: Object.keys(P.in)[s % Object.keys(P.in).length] }), L = makeLevel(J), F = new Field(L), r = F.reach(...L.start[0], 200), say = `${name} ${kind} ${s * 53}`; looks.add(JSON.stringify(L.props)); assert.equal(L.ground.length, 28, say); assert.ok(P.names[J.district].includes(L.name)); assert.ok(P.weather.includes(L.weather), say); assert.ok(L.edges.length >= 3, say + ': few ways in');
    const who = [...L.start, ...L.pods.flatMap(p => p.at[0]), ...L.civilians, ...L.boxes, ...L.nests, ...(L.genny ? [L.genny] : []), ...(L.far ? [L.far] : [])]; assert.equal(new Set(who.map(String)).size, who.length, say + ': two in one place'); for (const p of [...who, L.exit, ...L.edges]) { assert.equal(F.standAt(...p), 0, `${say}: ${p} is blocked`); assert.ok(r.cost.has(F.i(...p)), `${say}: ${p} can't be reached`); }
    for (const p of L.pods) for (const q of p.at[0]) for (const a of L.start) assert.ok(!F.sees(...a, ...q), say + ': in sight of the van'); if (kind === 'relight') assert.equal(L.boxes.length, 3); if (kind === 'rescue') assert.ok(L.civilians.length >= 5); assert.equal(!!L.far, kind === 'join'); assert.equal(!!L.genny, kind === 'hold');
  } assert.ok(looks.size > 60, `${name}: only ${looks.size} different ones`); }
});
test('a run goes to all sorts of places, never twice the same in a night or straight after, and a boss is always on a street', () => {
  const seen = {}; let n = 0; for (let s = 1; s <= 60; s++) { const R = Run.begin(s * 7), been = []; for (let k = 0; k < 10; k++) { const O = R.s.offers, W = O.map(o => o.place).filter(Boolean); assert.equal(new Set(W).size, W.length); for (const o of O) { n++; seen[o.place || 'street'] = (seen[o.place || 'street'] || 0) + 1; if (o.place) { assert.ok(!R.boss, 'a boss'); assert.ok(ELSE[o.place].in[o.district], `${o.place} in ${o.district}`); assert.ok(!been.slice(-3).includes(o.place), 'been there'); } } R.s.job = O[k % O.length]; been.push(R.s.job.place || 'street'); R.start(); R.s.job = null; R.s.night = 2 + k % 4; R.dawn(); } }
  for (const k of [...Object.keys(ELSE), 'street']) assert.ok(seen[k] > n * 0.04, `${k}: ${seen[k]} of ${n}`); assert.ok(seen.street < n * 0.5, `street: ${seen.street} of ${n}`);
});
test('where it was, in words', () => { const t = 'We lost {who} on {street}.'; assert.equal(whereabouts(t, 'Station Approach'), 'We lost {who} on Station Approach.'); assert.equal(whereabouts(t, 'The Mercer Arcade'), 'We lost {who} in the Mercer Arcade.'); assert.equal(whereabouts(t, 'Cinder Row Station'), 'We lost {who} at Cinder Row Station.'); assert.equal(whereabouts(t, 'the street'), 'We lost {who} on the street.'); });
test('the same job always makes the same street, and different ones differ', () => { assert.deepEqual(makeLevel(job(5, 'hold')), makeLevel(job(5, 'hold'))); const all = new Set(); for (let s = 1; s <= 40; s++) all.add(makeLevel(job(s, 'clutch')).ground.join() + JSON.stringify(makeLevel(job(s, 'clutch')).props)); assert.equal(all.size, 40); });

// ---- the jobs ----
test('get them out: three people, then back to the van. Too few left and it has failed', () => {
  const L = flat({ mission: 'rescue', civilians: [[2, 10], [4, 10], [6, 10], [8, 10]], civilianCount: 4 }), F = fight(L), u = F.squad[0]; for (const c of F.civs.slice(0, 3)) { at(u, c.x, c.z + 1); F.rescue(u); F.look(); } F.check(); assert.equal(F.s.over, null, 'not while somebody is up the street'); at(u, 2, 25); F.check(); assert.equal(F.s.over, 'win');
  const G = fight(L); G.harm(G.civs[0], 9); assert.ok(!G.s.failed); G.harm(G.civs[0], 9); assert.ok(G.s.failed); assert.equal(G.s.over, null); G.leave(); assert.equal(G.s.over, 'fail'); assert.ok(G.squad.every(u => u.state === 'ok'));
});
test('hold: it is over after six turns, or when the generator goes', () => {
  const L = flat({ mission: 'hold', genny: [7, 20], edges: [] }), F = fight(L); for (let n = 0; n < 6; n++) { assert.equal(F.s.over, null); F.endTurn(); } assert.equal(F.s.over, 'win');
  const G = fight(L, [['atlas', 7, 18]]); G.harm(G.genny, 99); assert.ok(G.s.failed); G.leave(); assert.equal(G.s.over, 'fail'); const H = fight(L, [['atlas', 7, 18]]); for (const u of H.squad) u.hid = true; H.squad.forEach(u => { u.hid = true; }); H.s.side = 'moth'; const before = H.genny.hp; for (let n = 0; n < 6 && H.genny.hp === before; n++) { H.s.side = 'squad'; H.endTurn(); } assert.ok(H.genny.hp < before, 'they go for it');
});
test('relight: short sight in the dark, lit streets can be seen, three switches and it is won', () => {
  const L = flat({ mission: 'relight', dark: true, boxes: [[2, 4], [7, 4], [12, 4]] }), F = fight(L, [['grub', 2, 7]]), u = at(F.squad[1], 2, 15); F.look(); assert.ok(!F.visible(F.moths[0])); const b = F.boxes[0], v = at(F.squad[0], 3, 5); at(F.moths[0], 7, 4 + 3); F.look(); assert.ok(F.can(v, 'switch')); const ev = F.switchOn(v); assert.ok(b.on); assert.ok(ev.some(e => e.t === 'lights') && ev.some(e => e.t === 'spawn')); assert.ok(F.isLit(2, 7)); void u; for (const o of F.boxes.slice(1)) { at(v, o.x, o.z + 1); v.ap = 2; F.switchOn(v); } assert.equal(F.s.over, 'win');
});
test('the nest: all three clutches, whatever else is left', () => { const F = fight(flat({ mission: 'last', nests: [[7, 2], [7, 9], [7, 16]] }), [['grub', 1, 1]]); assert.equal(F.clutches.length, 3); F.harm(F.clutches[0], 99); F.harm(F.clutches[0], 99); assert.equal(F.s.over, null); F.harm(F.clutches[0], 99); assert.equal(F.s.over, 'win'); });
test('driving away: only from the van, and anybody down up the street is left there', () => { const F = fight(flat({ nests: [[7, 1]] })), [a, b, c] = F.squad; at(a, 5, 10); F.look(); assert.ok(!F.canLeave()); F.harm(a, 99); F.harm(b, 99); assert.ok(F.canLeave()); F.leave(); assert.deepEqual([a.state, b.state, c.state, F.s.over], ['dead', 'down', 'ok', 'fail']); });
test('more of them come in at the edges, out of sight and awake', () => { const F = fight(flat({ nests: [[7, 1]], wave: 5 })); F.reinforce(); const n = F.moths.filter(m => m.kind !== 'clutch'); assert.ok(n.length >= 1 && n.every(m => m.awake && m.z < 3)); });

// ---- the new monsters ----
test('Luna protects the ones near her, and not herself', () => { const F = fight(flat(), [['luna', 7, 10], ['duster', 9, 10], ['duster', 7, 1]]), [l, near, far] = F.moths; assert.deepEqual([F.soak(l), F.soak(near), F.soak(far)], [0, 1, 0]); F.harm(near, 3); assert.equal(near.hp, 2); F.harm(l, 99); assert.equal(F.soak(near), 0); });
test('silk costs whoever it hits an action, once', () => { const F = fight(flat(), [['weaver', 2, 20]]), u = F.squad[0]; F.roll = () => 0; F.fire(F.moths[0], u); assert.ok(u.web); F.moths[0].state = 'dead'; F.add({ side: 'moth', kind: 'clutch', x: 13, z: 0, pod: 9, awake: false }); F.endTurn(); assert.equal(u.ap, 1); F.endTurn(); assert.equal(u.ap, 2); });
test('a Hawk bites and is gone again', () => { const F = fight(flat(), [['hawk', 4, 18]]), h = F.moths[0]; F.endTurn(); assert.ok(F.squad.some(u => u.hp < u.max) || h.state === 'ok'); assert.ok(Math.min(...F.up.map(u => dist(u, h))) > 2.5, 'still next to somebody'); });

// ---- the new powers ----
test('Slip: nothing goes after somebody it cannot see, and seeing a pod does not wake it', () => { const F = fight(flat(), [['grub', 2, 15, false]], ['wasp']), u = F.squad[0]; F.power(u, 'slip'); F.move(u, 2, 20); assert.ok(F.visible(F.moths[0]) && !F.moths[0].awake); F.moths[0].awake = true; const hp = u.hp; F.endTurn(); assert.equal(u.hp, hp); assert.ok(!u.hid); });
test('Mark: 20 more aim and 1 more damage for everybody, until the end of the next turn', () => { const F = fight(flat(), [['atlas', 4, 17]]), [wasp, , , ghost] = F.squad, m = F.moths[0], a = F.odds(ghost, m); F.power(wasp, 'mark', m); const b = F.odds(ghost, m); assert.equal(b.dmg[1], a.dmg[1] + 1); assert.ok(b.parts.some(p => p[0] === 'Marked')); F.moths.forEach(o => { o.stun = true; }); F.endTurn(); assert.ok(m.mark); F.endTurn(); assert.ok(!m.mark); });
test('Lunge runs over and always hits; Guard cuts what comes close, once each', () => { const F = fight(flat(), [['grub', 4, 21]]), doug = F.squad[1]; assert.ok(F.powerTargets(doug, 'lunge').length); F.power(doug, 'lunge', F.moths[0]); assert.equal(F.moths.length, 0); assert.ok(dist(doug, { x: 4, z: 21 }) < 1.5); assert.equal(doug.ap, 0); const G = fight(flat(), [['grub', 4, 20], ['grub', 12, 1, false, 2]], ['shark']), s = at(G.squad[0], 4, 25); G.power(s, 'guard'); G.endTurn(); assert.equal(G.moths.length, 1); assert.equal(s.hp, s.max); });
test('Doug heals when he kills something right next to him, and nobody else does', () => {
  const grubs = [['grub', 4, 21], ['grub', 12, 12], ['grub', 12, 1, false, 2]], F = fight(flat(), grubs), doug = F.squad[1]; doug.hp = 3; F.harm(F.moths[1], 99, doug); assert.equal(doug.hp, 3, 'too far away to count');
  F.power(doug, 'lunge', F.moths[0]); assert.equal(doug.hp, 5); assert.ok(F.moths.length === 1);
  const G = fight(flat(), grubs), d = G.squad[1]; d.hp = d.max - 1; G.power(d, 'lunge', G.moths[0]); assert.equal(d.hp, d.max, 'never past full');
  const H = fight(flat(), grubs), wasp = at(H.squad[0], 4, 20); wasp.hp = 2; H.harm(H.moths[0], 99, wasp); assert.equal(wasp.hp, 2);
});
test('Swap trades places with anybody but a clutch', () => { const F = fight(flat({ nests: [[7, 20]] }), [['duster', 6, 18]]), s = F.squad[2], m = F.moths.find(q => q.kind === 'duster'); assert.ok(!F.powerTargets(s, 'swap').some(q => q.kind === 'clutch')); F.power(s, 'swap', m); assert.deepEqual([s.x, s.z, m.x, m.z], [6, 18, 6, 25]); });
test('Flare: seen through walls, easier to hit, and it goes out', () => { const F = fight(flat({ props: Array.from({ length: 14 }, (_, x) => box(x, 20, 1.6)) }), [['duster', 6, 17]]), m = F.moths[0]; assert.ok(!F.visible(m)); F.power(F.squad[2], 'flare', [6, 17]); assert.ok(F.visible(m)); m.stun = true; F.endTurn(); F.endTurn(); assert.equal(F.s.lit.length, 0); });
test('Salvo: one shot each for one round; a mine only minds moths', () => { const F = fight(flat(), [['grub', 6, 20], ['grub', 8, 20], ['grub', 10, 20]]), e = F.squad[3]; sure(F); const n = e.ammo; F.power(e, 'salvo'); assert.equal(e.ammo, n - 1); assert.equal(F.ev.length, 0); assert.equal(e.shots, 3); const G = fight(flat(), [['grub', 8, 17], ['grub', 1, 1, false, 2]]), f = G.squad[3]; G.power(f, 'mine', [8, 21]); G.walk(G.squad[1], [[7, 21], [8, 22]]); assert.equal(G.s.mines.length, 1); G.walk(G.moths[0], [[8, 18], [8, 19], [8, 20]]); assert.equal(G.s.mines.length, 0); assert.equal(G.moths.length, 1); });

// ---- equipment and wounds ----
test('equipment and wounds change the numbers they say they change', () => {
  const F = Fight.begin(flat({ nests: [[7, 1]] }), 1, [{ kind: 'rabbit', mod: { hp: 2, move: 1, ammo: 2, aim: 10, dmg: 1, crit: 20, cd: 1, bite: 1, adrenaline: 1 }, extra: [['frag', 1], ['patch', 1]] }, 'doctor']), [u, willow] = F.squad; assert.equal(u.max, SQUAD.rabbit.hp + 2); assert.equal(moveOf(u), SQUAD.rabbit.move + 1); assert.equal(ammoOf(u), WEAPONS.shotgun.ammo + 2); assert.ok(F.can(u, 'frag') && u.uses.frag === 1); assert.equal(willow.uses.patch, POWERS.patch.uses);
  const m = F.add({ side: 'moth', kind: 'atlas', x: 2, z: 21, pod: 3, awake: true }); F.look(); const o = F.odds(u, m); assert.deepEqual(o.dmg, WEAPONS.shotgun.dmg.map(d => d + 1)); F.harm(u, 99); assert.equal(u.state, 'ok'); assert.equal(u.hp, 1); F.harm(u, 99); assert.equal(u.state, 'down');
  for (const [id, k] of Object.entries(KIT)) { assert.ok(k.name && k.text && (k.mod || POWERS[k.power[0]])); assert.ok(TIERS[k.tier], id); assert.ok(existsSync(new URL(`../pictures/kit-${id}.webp`, import.meta.url)), `no picture of ${id}`); assert.ok(!/moth/i.test(k.name + k.text)); } for (const w of Object.values(WOUNDS)) assert.ok(Object.values(w.mod)[0] < 0);
});

test('somebody down in a gap does not shut anybody in: the squad steps over, but never stops there or gets shot there', () => {
  const wall = Array.from({ length: 14 }, (_, x) => x).filter(x => x !== 5).map(x => box(x, 20, 1.6)), F = fight(flat({ props: wall }), [['duster', 5, 12]]), [a, b, c, d] = F.squad; at(a, 5, 18); at(b, 5, 20); at(c, 1, 26); at(d, 12, 26); b.state = 'down'; b.steady = true; F.look(); sure(F); const m = F.moths[0]; m.ow = true;
  const r = F.range(a), i = F.field.i(5, 21); assert.ok(r.cost.has(i)); assert.ok(!r.cost.has(F.field.i(5, 20))); assert.deepEqual(F.move(a, 5, 20), []); F.move(a, 5, 21);
  assert.notDeepEqual([a.x, a.z], [b.x, b.z]); b.state = 'ok'; at(a, 5, 18); a.state = 'ok'; a.ap = 2; assert.ok(!F.range(a).cost.has(i));   // somebody on their feet is still in the way
});

// ---- somebody cut off ----
const far = (moths = [], over = {}) => fight(flat({ mission: 'join', job: { kind: 'join', who: 'rabbit', seed: 1, night: 1 }, far: [7, 3], ...over }), moths);
test('whoever put the flare up is on the street, sees what is coming, and cannot be given orders', () => {
  const F = far([['grub', 7, 8, false], ['grub', 1, 1, false, 2]]), c = F.caller; assert.equal(F.squad.length, 5); assert.equal(c.kind, 'rabbit'); assert.ok(c.alone && c.ap === 0 && c.ow && c.brace); assert.equal(F.team.length, 4); assert.ok(F.visible(F.moths[0])); assert.ok(!F.notice(), 'being seen by them wakes nothing'); assert.ok(!F.can(c, 'fire') && !F.can(c, 'overwatch')); assert.deepEqual(F.move(c, 7, 4), []); assert.ok(!F.powerTargets(F.squad[0], 'after').includes(c));
  F.endTurn(); assert.ok(c.ap === 0 && c.ow, 'still holding out'); c.ammo = 0; F.endTurn(); assert.ok(!c.ow && c.ammo > 0, 'reloading'); F.endTurn(); assert.ok(c.ow);
});
test('get next to them and they are one of you: their turn at once, and everybody home wins it', () => {
  const F = far([['grub', 13, 1, false]]), [u] = F.squad, c = F.caller; at(u, 7, 6); F.look(); const ev = F.move(u, 7, 4); assert.ok(ev.some(e => e.t === 'joined' && e.id === c.id)); assert.ok(!c.alone && c.ap === 2 && F.can(c, 'overwatch')); assert.equal(F.s.over, null); F.squad.forEach((q, n) => at(q, n * 2, 25)); at(c, 7, 10); F.check(); assert.equal(F.s.over, null, 'not without them'); at(c, 9, 25); F.check(); assert.equal(F.s.over, 'win');
  const G = far([['grub', 13, 1, false]]); G.squad.slice(0, 4).forEach((q, n) => at(q, n * 2, 25)); G.check(); assert.equal(G.s.over, null, 'nobody has been got to yet');
});
test('swapping places counts, a wall in between does not, and somebody down can still be got to', () => {
  const F = far([['grub', 13, 1, false]]), alien = F.squad[2], c = F.caller; at(alien, 7, 9); F.look(); F.power(alien, 'swap', c); assert.ok(!c.alone); assert.deepEqual([c.x, c.z], [7, 9]);
  const G = far([['grub', 13, 1, false]], { props: [box(7, 4, 1.6)] }); at(G.squad[0], 7, 7); G.look(); G.rescue(at(G.squad[0], 7, 5)); assert.ok(G.caller.alone);
  const H = far([['grub', 13, 1, false]]), h = H.caller; H.harm(h, 99); assert.equal(h.state, 'down'); assert.equal(H.s.failed, false); at(H.squad[0], 7, 6); H.look(); H.move(H.squad[0], 7, 4); assert.ok(!h.alone && h.state === 'down' && h.ap === 0); assert.ok(H.savable(H.squad[0]).includes(h));
});
test('a hit on somebody cut off does 1 less; if they die, it is over; if only they are left, so is everybody else', () => {
  const F = far([['grub', 13, 1, false]]), c = F.caller; F.harm(c, 3); assert.equal(c.hp, c.max - 2); F.harm(c, 99); c.bleed = 1; F.endTurn(); assert.equal(c.state, 'dead'); assert.ok(F.s.failed); F.squad.slice(0, 4).forEach((q, n) => at(q, n * 2, 25)); assert.ok(F.canLeave()); F.leave(); assert.equal(F.s.over, 'fail');
  const G = far([['grub', 13, 1, false]]); for (const u of G.squad.slice(0, 4)) { u.state = 'dead'; } G.check(); assert.equal(G.s.over, 'lose');
});

// ---- the run ----
// a run on its third night, with one of the others calling
const calling = s => { const R = Run.begin(s); R.s.due = 99; R.s.night = 3; for (let n = 0; n < 200 && !R.s.offers.some(o => o.kind === 'join'); n++) { R.s.called = 0; R.dawn(); } return R; };
test('one of the others calls now and then: never on the first night, not again for a while, and always when there are less than four of you, but not two nights running', () => {
  let some = 0; for (let s = 1; s < 120; s++) {
    const R = Run.begin(s), calls = () => R.s.offers.filter(o => o.kind === 'join'), fine = () => { assert.equal(new Set(R.s.offers.map(o => o.kind)).size, 3, R.s.offers.map(o => o.kind).join()); assert.equal(new Set(R.s.offers.map(o => o.district)).size, 3); }; assert.equal(calls().length, 0);
    let last = 0; R.s.due = 99; for (let n = 2; n < 8; n++) { R.s.night = n; R.dawn(); fine(); if (!calls().length) continue; some++; assert.ok(!last || n - last > T.flareGap, `nights ${last} and ${n}`); last = n; assert.equal(calls()[0].who, R.s.waiting[0]); assert.equal(calls()[0].reward, 'recruit'); assert.equal(R.s.offers.filter(o => o.reward === 'recruit').length, 1); }
    for (const d of Object.keys(R.s.lights).slice(0, 1 + s % 4)) R.s.lights[d] = 0; R.alive[0].state = 'dead'; R.s.called = 3; R.s.night = 4; R.dawn(); assert.equal(calls().length, 0); R.s.night = 5; R.dawn(); assert.equal(calls().length, 1); fine();
  } assert.ok(some > 90 && some < 200, some + ' calls in 119 runs');
});
test('who you went for joins if they get home, dies if they die, and is still out there if you leave them', () => {
  const go = how => { const R = calling(6), n = R.s.offers.findIndex(o => o.kind === 'join'), k = R.s.offers[n].who; R.choose(n); const F = R.start(), c = F.caller; assert.equal(c.kind, k); if (how === 'home') { c.alone = false; c.kills = 3; c.fell = true; F.s.over = 'win'; } else if (how === 'dead') { c.state = 'dead'; F.s.over = 'fail'; } else F.s.over = 'fail'; return { R, k, res: R.finish(F), p: R.who(k) }; };
  const a = go('home'); assert.equal(a.res.joined, a.k); assert.ok(a.p.state === 'ok' && a.p.kills === 3 && a.p.wounds.length === 1 && a.p.fights === 1); assert.ok(!a.R.s.waiting.includes(a.k)); a.R.next(); assert.equal(a.p.wounds[0].nights, T.woundNights - 1); assert.ok(a.R.news().fresh.includes(a.k)); assert.equal(a.R.alive.length, 5);
  const b = go('dead'); assert.ok(!b.res.joined && b.p.state === 'dead' && !b.R.s.waiting.includes(b.k)); assert.ok(b.res.people.some(p => p.kind === b.k && p.dead)); assert.equal(b.R.alive.length, 4);
  const c = go('left'); assert.ok(!c.res.joined && !c.p); assert.equal(c.R.s.waiting[0], c.k); assert.equal(c.res.people.length, 4);
});
test('a run starts with four of the eight, and the seed decides who', () => { const firsts = new Set(); for (let s = 1; s < 80; s++) { const R = Run.begin(s); assert.equal(R.alive.length, 4); for (const p of R.alive) assert.ok(!R.s.waiting.includes(p.kind)); assert.equal(R.s.waiting.length, 4); assert.equal(R.s.offers.length, 3); assert.equal(new Set(R.s.offers.map(o => o.district)).size, 3); assert.equal(new Set(R.s.offers.map(o => o.kind)).size, 3); firsts.add(R.alive.map(p => p.kind).join()); } assert.ok(firsts.size > 15); assert.deepEqual(Run.begin(9).s, Run.begin(9).s); });
test('the dead stay dead, health comes back, injuries stay, and the ones who rest get over them sooner', () => {
  const R = Run.begin(3); R.join(R.s.waiting.shift()); R.s.stash.push('plates'); R.choose(0); const [a, b, c] = R.s.going, off = R.alive.find(p => !R.s.going.includes(p.kind)).kind; R.equip(a, 0, 'plates'); assert.equal(R.maxHp(R.who(a)), SQUAD[a].hp + 2); off && (R.who(off).wounds = [{ id: 'leg', nights: 3 }]);
  const F = R.start(); assert.equal(F.squad[0].max, SQUAD[a].hp + 2); F.squad[0].state = 'dead'; F.squad[1].fell = true; F.squad[1].hp = 1; F.squad[2].kills = 2; F.s.over = 'win'; const res = R.finish(F); assert.equal(R.who(a).state, 'dead'); assert.deepEqual(res.back, ['plates']); assert.equal(R.who(b).wounds.length, 1); assert.equal(R.who(c).kills, 2); R.s.finds = null; if (res.reward !== 'medic') { R.next(); assert.equal(R.who(b).wounds[0].nights, T.woundNights - 1); assert.equal(R.who(off).wounds[0].nights, 1); R.home(); R.siren(); R.choose(0); for (const u of R.start().squad) assert.equal(u.hp, u.max, 'everybody starts with all their health'); } assert.ok(!R.toggle(a)); assert.ok(!R.alive.some(p => p.kind === a));
});
test('streets you leave lose a light, and one you win gets one back', () => { const R = Run.begin(12); for (const d in R.s.lights) R.s.lights[d] = 2; const J = R.s.offers.map(o => o.district); R.choose(1); const k = R.s.job.kind, F = R.start(); F.s.over = 'win'; R.finish(F); assert.equal(R.s.lights[J[0]], 1); assert.equal(R.s.lights[J[2]], 1); assert.equal(R.s.lights[J[1]], k === 'relight' ? LIGHTS : 3); });
test('experience: coming back enough times makes people better', () => { assert.equal(rankOf({ fights: 0 }).name, 'New'); assert.equal(rankOf({ fights: 5 }).name, 'Seasoned'); assert.ok(rankOf({ fights: 9 }).mod.aim >= 10); });
test('a saved run carries on exactly as it would have, even in the middle of a fight', () => {
  const go = cut => { let R = Run.begin(21); for (let n = 0; n < 3 && !R.s.over; n++) { R.choose(0); let F = R.start(); if (cut) { for (let k = 0; k < 2; k++) { F.endTurn(); } R = new Run(JSON.parse(JSON.stringify(R.s))); F = new Fight(R.level(), JSON.parse(JSON.stringify(F.s))); } else { F.endTurn(); F.endTurn(); } finishFight(F); if (!F.s.over) F.finish('fail'); R.finish(F); while (R.s.finds) R.take(R.s.finds[0]); R.next(); } return JSON.stringify(R.s); }; assert.equal(go(true), go(false));
});
test('whole runs: every one ends, nobody shares a tile, nobody stands in a wall, and the dead are never sent out', () => {
  let won = 0, dead = 0; for (let s = 1; s <= 12; s++) { const gone = new Set(), R = playRun(s * 104729, (R, F, r) => { assert.ok(!F.s.stuck, `run ${s}, night ${r.night}: ${r.kind} never finished`); const here = F.s.units.filter(u => u.state === 'ok' || u.state === 'down'); assert.equal(new Set(here.map(u => u.x + ',' + u.z)).size, here.length); for (const u of here) assert.ok(F.field.standAt(u.x, u.z) >= 0 || (u.kind === 'great' && u.x < 0), u.kind);   // (the Moth might be up in the sky)
    for (const p of r.people) { assert.ok(!gone.has(p.kind)); if (p.dead) { gone.add(p.kind); dead++; } } }); assert.ok(R.s.over); if (R.s.over === 'win') { won++; assert.equal(R.s.night, LONG); assert.deepEqual(R.s.beaten, ['nest', 'moth']); } } assert.ok(won > 0, `${won} of 12 won`); assert.ok(dead > 2, `only ${dead} died in 12 runs`);
});
test('every kind of moth and every power gets used in whole fights', () => { const moths = new Set(), used = new Set(); for (let s = 1; s <= 32; s++) { const F = Fight.begin(makeLevel(job(s * 13, KINDS5[s % KINDS5.length], { night: s % 2 ? 6 : 9, threat: 2 + s % 2, who: s % 4 > 1 ? 'wasp' : 'frog' })), s, s % 4 < 2 ? ['wasp', 'shark', 'alien', 'ghost'] : ['rabbit', 'frog', 'lizard', 'doctor']), real = F.power.bind(F); F.power = (u, id, a) => { const e = real(u, id, a); if (e.length) used.add(id); return e; }; finishFight(F, 30); F.s.units.forEach(u => { if (u.side === 'moth') moths.add(u.kind); }); } assert.deepEqual([...moths].sort(), Object.keys(MOTHS).filter(k => k !== 'dread').sort(), 'all of them, and never the one from the story'); for (const p of ['mark', 'lunge', 'guard', 'salvo', 'mine', 'arc', 'curl', 'patch', 'thump']) assert.ok(used.has(p), p); void def; void playFight; });

test('after a job goes wrong you can give up the run, and only then', () => {
  const go = (how, dead) => { const R = Run.begin(31); R.choose(0); const F = R.start(); F.squad.slice(0, dead).forEach(u => { u.state = 'dead'; }); F.s.over = how; R.finish(F); return R; };
  const won = go('win', 1); assert.equal(won.canStop, false); assert.equal(won.stop(), false); assert.equal(won.s.over, null);
  const all = go('lose', 4); assert.equal(all.s.over, 'lose'); assert.equal(all.canStop, false); assert.equal(all.ledger().quit, undefined);
  const R = go('lose', 3), n = R.alive.length; assert.ok(n > 0); assert.equal(R.canStop, true); assert.equal(new Run(JSON.parse(JSON.stringify(R.s))).canStop, true); assert.equal(R.stop(), true); assert.equal(R.s.over, 'lose'); assert.equal(R.canStop, false); assert.equal(R.next(), false); const L = R.ledger(); assert.equal(L.quit, true); assert.equal(L.won, false); assert.equal(L.people.filter(p => !p.dead).length, n);
  const on = go('lose', 3), night = on.s.night; assert.equal(on.next(), true); assert.equal(on.s.night, night + 1); assert.equal(on.canStop, false);
});
