import test from 'node:test'; import assert from 'node:assert/strict';
import { GROWTH, FORMS, formOf, levelOf, helps, worth, total, together, regrow, bigger } from '../data/grub.js'; import { Run } from '../sim/run.js'; import { KIT } from '../data/kit.js'; import { SQUAD } from '../data/units.js'; import { existsSync } from 'node:fs';

test('Grub only ever gets better', () => {
  let last = helps(0); assert.deepEqual(last, { gifts: 0, undos: 0, want: false, fights: 0, more: 0, close: false }); assert.equal(levelOf(0), 1);
  for (const g of GROWTH.slice(1)) { assert.equal(levelOf(g.at - 1) + 1, levelOf(g.at)); const h = helps(g.at); for (const k in h) assert.ok(+h[k] >= +last[k], g.id + ' took away ' + k); last = h; }
  assert.deepEqual(last, { gifts: 2, undos: 2, want: true, fights: 2, more: 1, close: true });
});

test('she changes shape a few times on the way, only when she learns something, and never by much', () => {
  assert.equal(FORMS[0].at, 0); for (const [k, f] of FORMS.entries()) { assert.ok(GROWTH.some(g => g.at === f.at), 'not at one of her sizes: ' + f.at); assert.equal(formOf(f.at), k); if (!k) continue; assert.equal(formOf(f.at - 1), k - 1); const by = f.size / FORMS[k - 1].size; assert.ok(by > 1.04 && by < 1.15, `${by}`); assert.ok(f.name && f.text && f.lines.length); for (const l of f.lines) assert.ok(['you', 'grub'].includes(l[0]) && ['neutral', 'happy', 'upset'].includes(l[2]), l.join()); for (const m of ['neutral', 'happy', 'upset']) assert.ok(existsSync(new URL(`../pictures/grub-${m}-${k + 1}.webp`, import.meta.url)), 'no picture'); }
  assert.ok(FORMS.length < GROWTH.length / 2, 'not for every one'); assert.equal(formOf(1e6), FORMS.length - 1);
});

test('growing got slower in build 31, and nobody lost anything by it', () => {
  const was = [0, 40, 110, 190, 290, 420, 540, 680, 840]; let last = -1; for (let xp = 0; xp < 1500; xp++) { const now = regrow(xp); assert.equal(levelOf(now), was.filter(a => xp >= a).length, `${xp}`); assert.ok(now >= last, 'always as far on as before'); last = now; }
  const B = { xp: 480 }; bigger(B); const x = B.xp; bigger(B); assert.equal(B.xp, x, 'only once'); assert.equal(levelOf(x), 6);
  const O = { xp: 123, owed: { from: 40, to: 123, won: false, rows: [['Nights held', 3, 30], ['Ants killed', 38, 38], ['People saved', 5, 15]] } }; bigger(O); assert.equal(O.owed.from, 100); assert.equal(O.xp, 183); assert.equal(O.owed.to, 183); assert.deepEqual(O.owed.rows[1], ['Ants killed', 38, 38, 'kill']);
});

test('what a run was worth, line by line', () => {
  const L = { won: false, night: 5, kills: 20, saved: 2, slain: { grub: 11, duster: 1, hawk: 5, weaver: 3 }, bosses: ['nest'], at: null }, rows = worth(L); assert.equal(rows[1][4], '11 Nippers, 5 Hawks, 3 Weavers'); assert.equal(total(L), 40 + 20 + 6 + 40); assert.equal(total({ ...L, slain: undefined }), total(L), 'runs from before it was written down');
  assert.equal(worth({ ...L, slain: { atlas: 2, clutch: 2, great: 1 } })[1][4], '2 Atlases, 2 Clutches'); const two = together(rows, worth({ ...L, bosses: [] })); assert.equal(two.reduce((n, r) => n + r[2], 0), total(L) + total({ ...L, bosses: [] })); assert.equal(two.length, 4); assert.equal(rows[0][1], 4, 'the first is left alone');
});

test('a longer run is worth more, and even the worst one is worth something by the second night', () => {
  const sum = L => worth(L).reduce((n, r) => n + r[2], 0), run = (night, won = false) => ({ night, won, kills: night * 6, saved: night });
  for (let n = 1; n < 9; n++) assert.ok(sum(run(n + 1)) > sum(run(n))); assert.ok(sum(run(9, true)) > sum(run(9))); assert.ok(sum(run(1)) > 0); const nest = { ...run(9), bosses: ['nest'] }, all = { ...run(9, true), bosses: ['nest', 'moth'] }; assert.ok(sum(all) > sum(nest) && sum(nest) > sum(run(9)), 'every boss counts'); assert.ok(sum(all) < GROWTH.at(-1).at / 2, 'not all of it in a couple of goes');
});

test('the first day has who the story says, and what she kept', () => {
  for (let seed = 1; seed < 60; seed++) {
    const R = Run.begin(seed, { first: ['rabbit', 'lizard', 'frog', 'doctor'] }); assert.deepEqual(R.s.roster.map(r => r.kind).sort(), ['doctor', 'frog', 'lizard', 'rabbit']); assert.equal(R.s.undos, 0); assert.equal(R.s.gifts, null);
    const Q = Run.begin(seed, { first: ['ghost'], fights: 2, undos: 2, gifts: 2 }); assert.equal(Q.s.roster.length, 4); assert.equal(new Set(Q.s.roster.map(r => r.kind)).size, 4); assert.ok(Q.s.roster.some(r => r.kind === 'ghost')); assert.ok(Q.s.roster.every(r => r.fights === 2 && SQUAD[r.kind])); assert.equal(Q.s.undos, 2);
    const g = Q.s.gifts; assert.equal(new Set(g).size, g.length); assert.ok(g.length > 2 && g.every(k => KIT[k])); assert.equal(Q.gift('nothing'), false); assert.ok(Q.gift(g[0])); assert.ok(!Q.s.gifts.includes(g[0])); assert.equal(Q.gift(g[0]), false); assert.ok(Q.gift(g[1])); assert.equal(Q.s.gifts, null); assert.deepEqual(Q.s.stash, [g[0], g[1]]); assert.equal(Q.gift(g[2]), false);
    assert.deepEqual(JSON.parse(JSON.stringify(Q.s)), Q.s); assert.equal(Run.begin(seed, { more: 1 }).alive.length, 5); assert.equal(Run.begin(seed, { more: 1 }).s.waiting.length, 3);
  }
});
