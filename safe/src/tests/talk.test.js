// People talking in fights: only ever the right people, only when it's true, and not all the time.
import test from 'node:test'; import assert from 'node:assert/strict';
import { BOOK, Talk } from '../sim/talk.js'; import { Fight } from '../sim/fight.js'; import { makeLevel, dice } from '../sim/mapgen.js'; import { SQUAD } from '../data/units.js'; import { finishFight } from '../tools/bot.mjs'; import { hear, job } from '../tools/hear.mjs';

const ALL = Object.keys(SQUAD), four = seed => dice(seed).mix(ALL).slice(0, 4), FIRST = ['rabbit', 'frog', 'lizard', 'doctor'];

test('every line can be read, is short enough, and never says moth', () => {
  let n = 0; for (const [key, set] of Object.entries(BOOK)) for (const [who, list] of Object.entries(set)) { assert.ok(['all', 'any'].includes(who) || SQUAD[who], `${key}: ${who}`); for (const e of list) for (const l of e.lines) { n++; assert.ok(l.text.length > 0 && l.text.length <= (key === 'dead' ? 58 : 100), `${key} ${l.text.length}: ${l.text}`); assert.ok(!/moth/i.test(l.text), l.text); assert.ok(!/^\[|^[A-Z][a-z]+: /.test(l.text), l.text); if (l.who === undefined) assert.notEqual(who, 'all', `${key}: nobody to say "${l.text}"`); } }
  assert.ok(n > 700, n + ' lines'); for (const k of ['down', 'dead']) for (const a of ALL) for (const b of ALL) if (a !== b) assert.ok(BOOK[k][a].some(e => e.lines[0].who === b), `${b} says nothing when ${a} is ${k}`);
});
test('the brackets are all things that can happen', () => {
  const ok = /^!?(clutch|rescue|hold|relight|last|rain|drizzle|storm|early|late|nipper|duster|hawk|weaver|luna|atlas|crit|lucky|sure|again|far|near|roof|marked|watch|three|five|end|saved|big|low|clean|close|lost|(with|to|by|gone|new|sore) (rabbit|frog|wasp|shark|alien|ghost|lizard|doctor))$/;
  for (const [key, set] of Object.entries(BOOK)) for (const list of Object.values(set)) for (const e of list) for (const t of e.need) assert.match(t, ok, `${key}: ${t}`);
});
test('nobody speaks who is not there, or not on their feet', () => {
  let said = 0, orders = 0, turns = 0; const keys = new Set(), kinds = new Set(), N = 45;
  for (let s = 1; s <= N; s++) { const who = four(s), r = hear(s, who); orders += r.orders; turns += r.F.s.turn; for (const g of r.out) { keys.add(g.key); for (const l of g.lines) { said++; kinds.add(l.who); assert.ok(!/[{}\[\]]/.test(l.text), l.text); if (l.who === 'you') continue; assert.ok(who.includes(l.who), `${l.who} isn't there: ${l.text}`); if (g.key !== 'down') assert.ok(g.alive.has(l.id), `${l.who} is down, and says "${l.text}" (${g.key})`); } } }
  assert.equal(kinds.size, 9); for (const k of ['open', 'quiet', 'contact', 'kill', 'gang', 'miss', 'hurt', 'down', 'cry', 'after_dead', 'win', 'bad', 'rescue', 'lights', 'double', 'bleed']) assert.ok(keys.has(k), 'never heard: ' + k);
  const per = said / N, rate = said / orders; assert.ok(per > 14 && per < 70 && rate < 0.75, `${per.toFixed(1)} lines a fight, ${rate.toFixed(2)} an order, ${(turns / N).toFixed(1)} turns`);
});
test('it does not repeat itself from one fight to the next', () => {
  const heard = [], seen = []; for (let s = 1; s <= 8; s++) for (const g of hear(s, FIRST, { heard }).out) if (g.key !== 'cry') seen.push(g.lines[0].text); const twice = seen.length - new Set(seen).size; assert.ok(twice / seen.length < 0.22, `${twice} of ${seen.length} heard before`);
});
test('people who are new, hurt or gone get talked about', () => {
  const at = who => Fight.begin(makeLevel(job(3, 'clutch')), 3, who), count = (F, info, re, n = 40) => { let c = 0; for (let s = 1; s <= n; s++) if (new Talk(F, { rand: dice(s), info }).open().lines.some(l => re.test(l.text))) c++; return c; };
  assert.ok(count(at(['rabbit', 'frog', 'shark', 'doctor']), { fresh: ['shark'] }, /First one back/) > 6); const F = at(FIRST); assert.ok(count(F, { gone: ['shark'] }, /for Doug|lot more room/) > 1); assert.equal(count(F, {}, /for Doug|lot more room/, 200), 0, 'nobody mourns the living');
});
test('nothing said changes the fight', () => { const a = hear(12, FIRST, { kind: 'hold' }).F.s, F = Fight.begin(makeLevel(job(12, 'hold')), 12, FIRST); finishFight(F, 30); assert.equal(JSON.stringify(a), JSON.stringify(F.s)); });
