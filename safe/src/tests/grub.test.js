import test from 'node:test'; import assert from 'node:assert/strict';
import { STORE, FORMS, formOf, helps, had, price, purse, cheapest, buy, stock, worth, total, together, regrow, bigger } from '../data/grub.js'; import { TALK } from '../data/stall.js'; import { Run } from '../sim/run.js'; import { KIT, RARE } from '../data/kit.js'; import { SQUAD } from '../data/units.js'; import { existsSync } from 'node:fs';

const none = { gifts: 0, rare: false, undos: 0, craft: 0, keep: 0, want: 0, fights: 0, more: 0, close: false }, everything = { gifts: 2, rare: true, undos: 3, craft: 3, keep: 3, want: 2, fights: 4, more: 2, close: true };

test('everything in the shop costs more the more of it you have, and nothing ever takes anything away', () => {
  assert.deepEqual(helps(), none); const B = { xp: 1e6 }; let last = helps(B.bought), spent = 0, n = 0;
  for (const t of STORE) { assert.ok(t.name && t.levels.length); assert.ok(!['three', 'four', 'five', 'six', 'seven', 'eight'].includes(t.id), 'main.js would read it as somebody'); for (const [k, l] of t.levels.entries()) { assert.ok(l.text && l.text.length < 47, l.text); if (k) assert.ok(l.cost > t.levels[k - 1].cost, t.id + ' gets cheaper'); assert.equal(price(B, t.id), l.cost); assert.equal(buy(B, t.id), true); spent += l.cost; n++; assert.equal(B.spent, spent); assert.equal(purse(B), 1e6 - spent); assert.equal(had(B, t.id), k + 1); const h = helps(B.bought); if (t.id === 'dress') assert.equal(new Set(B.clothes).size, k + 1); else assert.notDeepEqual(h, last, `${t.id} ${k + 1} does nothing`); for (const q in h) assert.ok(+h[q] >= +last[q], t.id + ' took away ' + q); last = h; } assert.equal(price(B, t.id), null); assert.equal(buy(B, t.id), false); assert.equal(B.spent, spent, 'charged for nothing'); }
  assert.deepEqual(last, everything); assert.equal(cheapest(B), Infinity); assert.equal(n, 27); assert.ok(spent > 8000 && spent < 12000, `${spent}`);
});

test('Dress Down finds somebody new every time, whoever that is, until it has found everybody', () => {
  const first = {}, L = STORE.find(t => t.id === 'dress').levels; assert.equal(L.length, Object.keys(SQUAD).length); assert.ok(L.reduce((n, l) => n + l.cost, 0) < 600, 'it is only for looks');
  for (let n = 0; n < 400; n++) { const B = { xp: 1e4 }; for (const _ of L) { const was = B.clothes || []; assert.equal(buy(B, 'dress'), true); assert.deepEqual(B.clothes.slice(0, -1), was); assert.deepEqual(B.off, B.clothes, 'they put it on straight away'); } assert.deepEqual([...B.clothes].sort(), Object.keys(SQUAD).sort()); assert.equal(buy(B, 'dress'), false); assert.equal(B.clothes.length, L.length); first[B.clothes[0]] = 1 + (first[B.clothes[0]] || 0); } for (const k in SQUAD) assert.ok(first[k] > 15, `${k} hardly ever comes first`);
  const B = { xp: 1e4, bought: { dress: 2 }, clothes: ['frog', 'shark'], off: ['shark'] }; buy(B, 'dress'); assert.ok(!B.off.includes('frog'), 'somebody back in uniform stays in it'); assert.deepEqual(helps(B.bought), none, 'and it is no help at all');
});

test('you can only have what you can pay for', () => {
  const B = { xp: 79 }; assert.equal(buy(B, 'gift'), false); assert.equal(purse(B), 79); assert.ok(!B.spent && !had(B, 'gift')); B.xp = 80; assert.equal(cheapest(B), 30); assert.equal(buy(B, 'gift'), true); assert.equal(purse(B), 0); assert.equal(price(B, 'gift'), 300); assert.deepEqual(JSON.parse(JSON.stringify(B)), B);
  const O = { xp: 200, owed: { from: 90, to: 200 } }; assert.equal(purse(O), 90, 'not before it has been added up'); O.owed.shown = true; assert.equal(purse(O), 200);
});

test('she changes shape a few times on the way, and never by much', () => {
  const all = STORE.flatMap(t => t.levels).reduce((n, l) => n + l.cost, 0); assert.equal(FORMS[0].at, 0); for (const [k, f] of FORMS.entries()) { assert.ok(f.at < all / 2, 'too far off'); assert.equal(formOf(f.at), k); const n = k ? '-' + (k + 1) : ''; for (const m of ['neutral', 'happy', 'upset']) for (const big of ['', '-big']) assert.ok(existsSync(new URL(`../pictures/grub-${m}${big}${n}.webp`, import.meta.url)), 'no picture'); if (!k) continue; assert.equal(formOf(f.at - 1), k - 1); const by = f.size / FORMS[k - 1].size; assert.ok(by > 1.04 && by < 1.15, `${by}`); assert.ok(f.name && f.text && f.before[0] && f.lines.length); for (const l of f.lines) assert.ok(['you', 'grub'].includes(l[0]) && ['neutral', 'happy', 'upset'].includes(l[2]), l.join()); }
  assert.equal(formOf(1e6), FORMS.length - 1); assert.equal(TALK.soon.length, FORMS.length - 1);
});

test('she has something to say about everything', () => {
  const line = ([t, m], at) => { assert.ok(t.length > 3 && t.length < 100, `${at}: ${t}`); assert.ok(['neutral', 'happy', 'upset'].includes(m), `${at}: ${m}`); };
  for (const t of STORE) { assert.equal(TALK.look[t.id]?.length, t.levels.length, t.id); for (const l of TALK.look[t.id]) { assert.ok(l.length); l.forEach(q => line(q, t.id)); } } assert.equal(Object.keys(TALK.look).length, STORE.length); for (const [k, l] of Object.entries(TALK)) if (!['look', 'soon'].includes(k)) { assert.ok(l.length); l.forEach(q => line(q, k)); } TALK.soon.flat().forEach(q => line(q, 'soon')); for (const k of ['bad', 'good', 'won', 'short']) for (const [t] of TALK[k]) assert.ok(t.includes('{n}'), t);
});

test('whoever was playing before there was a shop keeps everything they had', () => {
  const old = xp => { const B = { xp, grown: 1 }; stock(B); return B; }; assert.deepEqual(helps(old(0).bought), none); assert.equal(purse(old(60)), 60);
  assert.deepEqual(helps(old(100).bought), { ...none, gifts: 1 }); assert.deepEqual(helps(old(1600).bought), { ...none, gifts: 1, undos: 1, want: 1, fights: 2, more: 1 }); assert.equal(purse(old(1600)), 100); assert.deepEqual(helps(old(4000).bought), { ...none, gifts: 2, rare: true, undos: 2, want: 1, fights: 2, more: 1, close: true }); assert.equal(purse(old(4000)), 400);
  let last = none; for (let xp = 0; xp < 5000; xp += 20) { const B = old(xp), h = helps(B.bought); for (const k in h) assert.ok(+h[k] >= +last[k]); assert.ok(purse(B) >= 0); last = h; } assert.equal(formOf(old(600).spent), 1, 'and her shape'); assert.equal(formOf(old(2100).spent), 2);
  const B = old(700); buy(B, 'undo'); const was = JSON.stringify(B); stock(B); assert.equal(JSON.stringify(B), was, 'only once'); const O = { xp: 183, owed: { from: 90, to: 183 } }; stock(O); assert.deepEqual(O.bought, {}); assert.equal(purse(O), 90); O.owed.shown = true; assert.equal(purse(O), 183);
});

test('growing got slower in build 31, and nobody lost anything by it', () => {
  const was = [0, 40, 110, 190, 290, 420, 540, 680, 840], n = xp => { const B = { xp }; stock(B); return Object.values(B.bought).reduce((a, b) => a + b, 1); }; let last = -1; for (let xp = 0; xp < 1500; xp++) { const now = regrow(xp); assert.equal(n(now), was.filter(a => xp >= a).length + (xp >= 840 ? 1 : 0), `${xp}`); assert.ok(now >= last, 'always as far on as before'); last = now; }
  const B = { xp: 480 }; bigger(B); const x = B.xp; bigger(B); assert.equal(B.xp, x, 'only once'); assert.equal(n(x), 6);
  const O = { xp: 123, owed: { from: 40, to: 123, won: false, rows: [['Nights held', 3, 30], ['Ants killed', 38, 38], ['People saved', 5, 15]] } }; bigger(O); assert.equal(O.owed.from, 100); assert.equal(O.xp, 183); assert.equal(O.owed.to, 183); assert.deepEqual(O.owed.rows[1], ['Ants killed', 38, 38, 'kill']);
});

test('what a run was worth, line by line', () => {
  const L = { won: false, night: 5, kills: 20, saved: 2, slain: { grub: 11, duster: 1, hawk: 5, weaver: 3 }, bosses: ['nest'], at: null }, rows = worth(L); assert.equal(rows[1][4], '11 Nippers, 5 Hawks, 3 Weavers'); assert.equal(total(L), 40 + 20 + 6 + 40); assert.equal(total({ ...L, slain: undefined }), total(L), 'runs from before it was written down');
  assert.equal(worth({ ...L, slain: { atlas: 2, clutch: 2, great: 1 } })[1][4], '2 Atlases, 2 Clutches'); const two = together(rows, worth({ ...L, bosses: [] })); assert.equal(two.reduce((n, r) => n + r[2], 0), total(L) + total({ ...L, bosses: [] })); assert.equal(two.length, 4); assert.equal(rows[0][1], 4, 'the first is left alone');
});

test('a longer run is worth more, and even the worst one is worth something by the second night', () => {
  const sum = L => worth(L).reduce((n, r) => n + r[2], 0), run = (night, won = false) => ({ night, won, kills: night * 6, saved: night });
  for (let n = 1; n < 9; n++) assert.ok(sum(run(n + 1)) > sum(run(n))); assert.ok(sum(run(9, true)) > sum(run(9))); assert.ok(sum(run(1)) > 0); const nest = { ...run(9), bosses: ['nest'] }, all = { ...run(9, true), bosses: ['nest', 'moth'] }; assert.ok(sum(all) > sum(nest) && sum(nest) > sum(run(9)), 'every boss counts'); assert.ok(sum(all) < STORE.flatMap(t => t.levels).reduce((n, l) => n + l.cost, 0) / 4, 'not all of it in a few goes'); assert.ok(sum(run(3)) < 80 && sum({ ...run(4), kills: 30 }) >= 60, 'and the first thing is about one run off');
});

test('the first day has who the story says, and what she kept', () => {
  for (let seed = 1; seed < 60; seed++) {
    const R = Run.begin(seed, { first: ['rabbit', 'lizard', 'frog', 'doctor'] }); assert.deepEqual(R.s.roster.map(r => r.kind).sort(), ['doctor', 'frog', 'lizard', 'rabbit']); assert.equal(R.s.undos, 0); assert.equal(R.s.gifts, null);
    const Q = Run.begin(seed, { first: ['ghost'], fights: 2, undos: 2, gifts: 2, rare: true }); assert.equal(Q.s.roster.length, 4); assert.equal(new Set(Q.s.roster.map(r => r.kind)).size, 4); assert.ok(Q.s.roster.some(r => r.kind === 'ghost')); assert.ok(Q.s.roster.every(r => r.fights === 2 && SQUAD[r.kind])); assert.equal(Q.s.undos, 2);
    const g = Q.s.gifts; assert.equal(new Set(g).size, g.length); assert.ok(g.length > 2 && g.every(k => KIT[k])); assert.equal(Q.gift('nothing'), false); assert.ok(Q.gift(g[0])); assert.ok(!Q.s.gifts.includes(g[0])); assert.equal(Q.gift(g[0]), false); assert.ok(Q.gift(g[1])); assert.equal(Q.s.gifts, null); assert.deepEqual(Q.s.stash, [g[0], g[1]]); assert.equal(Q.gift(g[2]), false);
    assert.deepEqual(JSON.parse(JSON.stringify(Q.s)), Q.s); assert.equal(Run.begin(seed, { more: 1 }).alive.length, 5); assert.equal(Run.begin(seed, { more: 1 }).s.waiting.length, 3);
    const A = Run.begin(seed, { ...everything, close: null, first: ['wasp', 'shark'] }); assert.equal(A.alive.length, 6); assert.ok(A.who('wasp') && A.who('shark')); assert.ok(A.s.roster.every(p => p.fights === 4)); assert.ok(A.s.gifts.some(k => RARE.includes(k))); assert.ok(!Run.begin(seed, { gifts: 2 }).s.gifts.some(k => RARE.includes(k)), 'nothing out of the nest yet');
  }
});
