// People talking in fights: only ever the right people, only when it's true, and not all the time.
import test from 'node:test'; import assert from 'node:assert/strict';
import { BOOK, Talk } from '../sim/talk.js'; import { Fight } from '../sim/fight.js'; import { makeLevel, dice } from '../sim/mapgen.js'; import { SQUAD } from '../data/units.js'; import { finishFight } from '../tools/bot.mjs'; import { BACK, welcome } from '../data/back.js'; import { SCENES } from '../data/story.js'; import { hear, job } from '../tools/hear.mjs';

const ALL = Object.keys(SQUAD), four = seed => dice(seed).mix(ALL).slice(0, 4), FIRST = ['rabbit', 'frog', 'lizard', 'doctor'];

test('every line can be read, is short enough, and never says moth', () => {
  let n = 0; for (const [key, set] of Object.entries(BOOK)) for (const [who, list] of Object.entries(set)) { assert.ok(['all', 'any'].includes(who) || SQUAD[who], `${key}: ${who}`); for (const e of list) for (const l of e.lines) { n++; assert.ok(l.text.length > 0 && l.text.length <= (key === 'dead' ? 58 : 100), `${key} ${l.text.length}: ${l.text}`); assert.ok(!/moth/i.test(l.text) || (/the Moth/.test(l.text) && (e.need.includes('beast') || key.startsWith('moth_'))), l.text); assert.ok(!/^\[|^[A-Z][a-z]+: /.test(l.text), l.text); if (l.who === undefined) assert.notEqual(who, 'all', `${key}: nobody to say "${l.text}"`); } }
  assert.ok(n > 700, n + ' lines'); for (const k of ['down', 'dead']) for (const a of ALL) for (const b of ALL) if (a !== b) assert.ok(BOOK[k][a].some(e => e.lines[0].who === b), `${b} says nothing when ${a} is ${k}`);
});
test('the brackets are all things that can happen', () => {
  const ok = /^!?(clutch|rescue|hold|relight|join|last|beast|rain|drizzle|storm|clear|mist|inside|street|arcade|station|warehouse|baths|park|pier|carpark|cemetery|early|late|nipper|duster|hawk|weaver|luna|atlas|blister|bombardier|hornet|stag|mantis|cicada|crit|kill|lucky|sure|again|far|near|roof|marked|watch|three|five|end|saved|big|low|clean|close|lost|known|two|noise|nearly|word|where|stuck|ff|dark( (bellwether|docks|lanes|linden|cinder|gallows))?|(with|to|by|gone|new|sore) (rabbit|frog|wasp|shark|alien|ghost|lizard|doctor))$/;
  for (const [key, set] of Object.entries(BOOK)) for (const list of Object.values(set)) for (const e of list) for (const t of e.need) assert.match(t, ok, `${key}: ${t}`);
});
test('nobody speaks who is not there, or not on their feet', () => {
  let said = 0, orders = 0, turns = 0; const keys = new Set(), kinds = new Set(), N = 54;
  for (let s = 1; s <= N; s++) { const who = [...four(s)], r = hear(s, who); if (r.F.caller) who.push(r.F.caller.kind); orders += r.orders; turns += r.F.s.turn; for (const g of r.out) { keys.add(g.key); for (const l of g.lines) { said++; kinds.add(l.who); assert.ok(!/[{}\[\]]/.test(l.text), l.text); if (l.who === 'you') continue; assert.ok(who.includes(l.who), `${l.who} isn't there: ${l.text}`); if (g.key !== 'down') assert.ok(g.alive.has(l.id), `${l.who} is down, and says "${l.text}" (${g.key})`); } } }
  assert.equal(kinds.size, 9); for (const k of ['open', 'quiet', 'contact', 'kill', 'gang', 'miss', 'hurt', 'down', 'cry', 'after_dead', 'win', 'bad', 'rescue', 'lights', 'double', 'bleed', 'waiting', 'reached', 'wave_flare']) assert.ok(keys.has(k), 'never heard: ' + k);
  const per = said / N, rate = said / orders; assert.ok(per > 14 && per < 70 && rate < 0.75, `${per.toFixed(1)} lines a fight, ${rate.toFixed(2)} an order, ${(turns / N).toFixed(1)} turns`);
});
// somebody can be dead, or never have been found. So nobody's name comes up in a fight unless something already says that they're there, or that they're gone
test('nobody is talked about as if they were there when they might not be', () => {
  const N = Object.fromEntries(Object.entries(SQUAD).flatMap(([k, d]) => [[d.name.split(' ')[0], k], [d.callsign, k]])); N.Bea = 'wasp';
  for (const [key, set] of Object.entries(BOOK)) for (const [own, list] of Object.entries(set)) for (const e of list) { const here = new Set([own, ...e.lines.map(l => l.who), ...e.need.filter(t => /^(with|to|by|gone|new|sore) /.test(t)).map(t => t.split(' ')[1]), ...(key === 'bolt' ? ['rabbit'] : [])]); for (const l of e.lines) for (const w of l.text.match(/\b[A-Z][a-z]+\b/g) || []) if (N[w]) assert.ok(here.has(N[w]) || (w === 'Doctor' && here.has('doctor')), `${key}: ${w} might not be there: ${l.text}`); }
});
test('the Moth murmurs: only a noise to begin with, nearer to a word the more it is hurt, and home at the very end', () => {
  const how = new Set(), said = new Set(); let won = 0, many = 0, react = 0; const N = 40;
  for (let s = 1; s <= N; s++) for (const known of [false, true]) {
    const who = s % 2 ? four(s) : [...new Set(['frog', ...four(s)])].slice(0, 4), r = hear(s, who, { kind: 'beast', info: { known } }), M = r.murmurs, F = r.F, last = M.filter(m => m.last); many += M.length - last.length; if (F.s.over === 'win') { won++; assert.equal(last.length, 1); assert.equal(M.at(-1), last[0]); const g = r.out.at(-1); assert.equal(g.key, 'moth_dead'); assert.ok(r.out.length > last[0].after); } else assert.equal(last.length, 0);
    for (const m of M) { how.add(m.how); assert.ok(/^\.\.\.[a-z. ]+\.\.\.$/.test(m.text), m.text); assert.ok(!/fred|tim|frayg|brother/i.test(m.text), 'too plain: ' + m.text); if (m.last) continue; assert.ok(!m.fell, 'not while somebody is dying'); if (m.how === 'noise') assert.ok(m.hp > 2 / 3); if (m.how === 'nearly') assert.ok(m.hp <= 2 / 3 && m.hp > 1 / 3); if (m.how === 'word') assert.ok(m.hp <= 1 / 3); if (m.how === 'ff') assert.equal(F.unit(m.to).kind, 'frog'); }
    assert.ok(M.every((m, k) => !k || m.n > M[k - 1].n), 'one at a time'); for (const g of r.out) if (g.key === 'murmur') { react++; for (const l of g.lines) { said.add(l.who); assert.ok(l.who === 'you' || who.includes(l.who), `${l.who} isn't there: ${l.text}`); assert.ok(l.who === 'you' || g.alive.has(l.id), `${l.who} is down: ${l.text}`); if (!known) assert.ok(!/nearly over|Try not to listen|Who are you talking/.test(l.text), l.text); else assert.ok(!/They don't talk|only noise/.test(l.text), l.text); } }
  }
  assert.ok(won > 5, won + ' won'); for (const k of ['noise', 'nearly', 'word', 'where', 'stuck', 'ff', 'last']) assert.ok(how.has(k), 'never heard: ' + k); assert.equal(said.size, 9); const per = many / N / 2; assert.ok(per > 2 && per < 7, per.toFixed(1) + ' a fight'); assert.ok(react / many > 0.75, `${react} of ${many} got an answer`);
});
test('whoever is there, somebody has something to say about it', () => { for (const k of ALL) for (const known of [false, true]) { const T = hear(3, [k, ALL.find(q => q !== k)], { kind: 'clutch' }).T; for (const how of ['noise', 'nearly', 'word', 'stuck', 'where']) assert.ok(BOOK.murmur.all.some(e => e.need.includes(how) && e.lines[0].who === k) || BOOK.murmur.all.some(e => e.need.includes(how) && e.lines[0].who === 'you'), `${k}: ${how}`); assert.ok(BOOK.moth_dead.all.some(e => e.need.includes(known ? 'known' : '!known')) && T); } });
test('it does not repeat itself from one fight to the next', () => {
  const heard = [], seen = []; for (let s = 1; s <= 8; s++) for (const g of hear(s, FIRST, { heard }).out) if (g.key !== 'cry') seen.push(g.lines[0].text); const twice = seen.length - new Set(seen).size; assert.ok(twice / seen.length < 0.22, `${twice} of ${seen.length} heard before`);
});
test('people who are new, hurt or gone get talked about', () => {
  const at = who => Fight.begin(makeLevel(job(3, 'clutch')), 3, who), count = (F, info, re, n = 40) => { let c = 0; for (let s = 1; s <= n; s++) if (new Talk(F, { rand: dice(s), info }).open().lines.some(l => re.test(l.text))) c++; return c; };
  assert.ok(count(at(['rabbit', 'frog', 'shark', 'doctor']), { fresh: ['shark'] }, /First one back/) > 6); const F = at(FIRST); assert.ok(count(F, { gone: ['shark'] }, /for Doug|lot more room/) > 1); assert.equal(count(F, {}, /for Doug|lot more room/, 200), 0, 'nobody mourns the living');
});
test('whoever is cut off always calls in, and what they say when somebody reaches them fits whoever that was', () => {
  for (const k of ALL) for (const b of ALL) if (k !== b) { const who = [b, ...ALL.filter(q => q !== k && q !== b).slice(0, 3)], F = Fight.begin(makeLevel({ ...job(5, 'join', who), who: k }), 5, who), T = new Talk(F, { rand: dice(9) }), first = T.open(); assert.equal(first.lines[0].who, k); const c = F.caller, u = F.squad[0]; F.join(c, u); const e = T.weave(F.done()).find(q => q.t === 'talk'); assert.equal(e.key, 'reached'); assert.equal(e.lines[0].who, k); assert.ok(e.lines.every(l => ['you', k, b].includes(l.who))); }
});
test('nothing said changes the fight', () => { const a = hear(12, FIRST, { kind: 'hold' }).F.s, F = Fight.begin(makeLevel(job(12, 'hold')), 12, FIRST); finishFight(F, 30); assert.equal(JSON.stringify(a), JSON.stringify(F.s)); });

test('whoever is found says hello to the people who are there, and nobody who is not', () => {
  const most = Math.max(...Object.values(SCENES).flatMap(S => S.lines).filter(Array.isArray).map(l => l[1].length)); for (const k of ALL) { for (const b of ALL) assert.ok(k === b || BACK[k].to[b], `${k} and ${b}`);
    for (let s = 1; s <= 60; s++) { const r = dice(s * 7 + 1), rest = r.mix(ALL.filter(q => q !== k)), n = 1 + s % 5, mates = rest.slice(0, n), gone = rest.slice(n, n + s % 4).map(kind => ({ kind, street: 'Station Approach' })), W = welcome(k, { mates, gone, night: 1 + s % 8, first: s % 6 === 0, rand: r }), talk = W.lines.filter(Array.isArray); assert.ok(talk.length >= 5 && talk.length <= 19, talk.length + ' lines');
      assert.ok(talk.some(l => l[0] === k) && talk.some(l => mates.includes(l[0])), k); for (const [who, text, mood] of talk) { assert.ok(['you', 'grub', k, ...mates].includes(who), `${who} isn't there: ${text}`); assert.ok(!/[{}]|undefined/.test(text.replace('{you}', '')), text); assert.ok(text.length <= most, `${text.length} of ${most}: ${text}`); assert.ok((who === 'you' || who === 'grub' ? ['neutral', 'happy', 'upset'] : ['casual', 'happy', 'upset']).includes(mood), `${mood}: ${text}`); assert.ok(!/moth/i.test(text), text); } if (gone.length === 1) assert.ok(talk.some(l => l[1].includes(SQUAD[gone[0].kind].name)), 'nobody noticed'); } }
});

test('somebody brought in by hand, as the lessons do, does not trip it up', () => {
  const F = Fight.begin(makeLevel(job(3, 'clutch')), 3, FIRST), T = new Talk(F, { lesson: true, rand: dice(2) }); for (let k = 0; k < 6; k++) { const u = F.up[k % F.up.length], m = F.add({ side: 'moth', kind: 'grub', x: u.x, z: u.z - 1, pod: 400 + k, awake: true }); F.fire(u, m); F.harm(m, 9, u); for (const e of T.weave(F.done())) assert.notEqual(e.t, 'say'); }
});
