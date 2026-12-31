// What people do before anybody's told them to. George: "sometimes you don't get a choice. Sometimes characters make bad decisions on
// their own and you have to deal with it." Everybody has a way of behaving when it's bad (p.nature). Nobody knows what it is until
// they've seen it (p.shown), and then it's on their page and in the planner, so it's something to think about when choosing who goes.
import { on, told } from '../place.js';
import { R, asleep, back, beyond, dark, day, days, demand, home, hour, member, note, part, party, pick, round, sneak, send, busy, split } from './sim.js';
import { He, he, him, put } from './people.js';
import { along, way } from '../streets.js';
import { avoid, group, known, many, outside, ready } from './dead.js';
import { spoken, world } from './hold.js';
import { site } from '../building.js';
import { seek, mins } from './matter.js';
import { wound } from './drama.js';
import * as L from './lives.js';
import * as S from './strays.js';
import { nerves } from './town.js';
import { level, mark } from './morale.js';
import { count, whoall } from './trouble.js';

export const NATURE = {
  cool: 'does what’s been agreed', loyal: 'goes back for people, whatever anybody says', bolt: 'runs when it gets bad',
  rash: 'doesn’t wait to be told', soft: 'can’t turn anybody away', stray: 'goes off without asking'
};
const MIX = ['cool', 'loyal', 'bolt', 'cool', 'rash', 'soft', 'stray', 'cool', 'loyal', 'bolt', 'rash', 'cool'], P = (g, id) => { const p = member(g, id); return p && !p.dead ? p : null; };
// It never changes by itself, and it comes from who they are, so games begun before this have it too
export function nature(p) {
  if (p.nature) return p.nature; let h = 7; for (const c of `${p.name}${p.job}${p.id}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return p.nature = p.traits.includes('steady') ? 'cool' : MIX[(Math.imul(h ^ h >>> 15, 0x9e3779b1) >>> 17) % MIX.length];
}
export const is = (p, k) => nature(p) === k, says = p => `${p.name} ${NATURE[nature(p)]}`;
// Not all the time, or nobody'd be in charge of anything
const GAP = 800, may = (g, gap = GAP) => !(g.wilful > g.t - gap * [.4, .65, 1, 1.4][level(g)]), odds = (g, v) => Math.min(.85, v * nerves(g) * [1.5, 1.2, 1, .75][level(g)]), did = (g, p) => { const first = !p.shown; g.wilful = g.t; p.shown = Math.floor(g.t); return first ? p.id : 0; };
const next = (g, key, list, f = []) => told(g, key, list, f, R);
const Big = t => t[0].toUpperCase() + t.slice(1), minutes = m => `${m} minute${m === 1 ? '' : 's'}`;

/* ---- Half way through something that's gone wrong (SNAG in drama.js). Which way they've already gone, and what it looks like */
const back_ = ['{b} is already running back.', '“Go! Leave me!” shouts {a}. {b} takes no notice, and goes back for {a.him}.', '{b} doesn’t stop to think about it, and goes back.'];
const SNAP = {
  grabbed: [['loyal', 'b', / goes back$/, back_], ['bolt', 'b', /keeps running$/, ['For a second or two {b} doesn’t move. Then {b.he} turns and runs.', '{a} shouts for help. {b} is already running the other way.', '“I can’t,” says {b}, and runs.']]],
  corner: [['bolt', 'a', /^Over/, ['{a} panics, and goes straight for the wall.', '{a} doesn’t look for another way out. {a.He}’s already climbing.']], ['rash', 'a', /^Over/, ['{a} is already climbing the wall.']], ['soft', 'a', /^Bang/, ['{a} runs to where the light is and starts banging on the glass.']]],
  arm: [['loyal', 'b', /lets go, and pulls$/, ['{b} has already let go of the barricade.', ['three', '“Keep hold of it!” somebody shouts. {b} has already let go.']]]],
  hall: [['loyal', 'b', /goes in after it$/, ['{b} is already going in.', ['three', '“Wait,” somebody says. {b} doesn’t.']]], ['rash', 'b', /goes in after it$/, ['{b} is already going in.']], ['bolt', 'a', /out of the window$/, ['{a}’s already got one leg out of the window.']]],
  under: [['loyal', 'b', /^.* goes back for /, back_], ['bolt', 'b', /^Nobody stops/, [['three', '{b} looks at {a}, and then carries on running. Nobody else has noticed {a.him}.'], ['!three', '{b} looks at {a}, and then carries on running.']]]]
};
/* Do they choose for you? Marks the question so there's only the one way it can go */
export function snap(g, ask, list) {
  const c = ask.c, a = P(g, c.a), b = P(g, c.b), hit = (SNAP[ask.kind] || []).find(([k, w]) => { const p = w === 'a' ? a : b; return p && (is(p, k) || k === 'loyal' && a && b && L.tie(g, a, b) >= 78 && !is(p, 'bolt')); });
  if (!hit || !may(g, 500)) { const p = b || a; if (p && is(p, 'cool') && !p.shown && (p.waited = (p.waited || 0) + 1) > 1) p.shown = Math.floor(g.t); return ask; }
  const [k, w, re, lines] = hit, p = w === 'a' ? a : b, i = list.findIndex(o => re.test(o.label)); if (i < 0 || R(g) > odds(g, p.shown ? .5 : .62)) return ask;
  const known_ = is(p, k) && k !== 'soft' ? did(g, p) : (g.wilful = g.t, 0); c.only = [i]; c.by_ = p.id; c.learn = known_; c.text = `${c.text} ${put(next(g, 'nerve' + ask.kind + k, lines, c.f), { a, b })}`; return ask;
}

/* ---- On the road, with a horde in front of them */
export function crowd(g, r, c) {
  if (!c.big || c.door || r.home && r.d < 1 || !may(g)) return null; const w = party(g, r).filter(p => !p.dead); if (w.length < 2) return null;
  const p = w.find(p => is(p, 'rash') || is(p, 'bolt')); if (!p || R(g) > odds(g, p.shown ? .38 : .55)) return null; const rest = w.filter(q => q !== p);
  if (is(p, 'rash')) return ['charge', { ...c, p: p.id, learn: did(g, p) }];
  if (!split(g, r, p, at(g, c))) return null; const learn = did(g, p); for (const q of rest) L.bond(g, p, q, -12); note(g, `${p.name} ran for home when ${rest.length > 1 ? 'they' : `${he(p)} and ${rest[0].name}`} saw the horde.`, 'hurt'); mark(g, 'ran', -4, `${p.name} ran, and left ${rest.length > 1 ? 'the others' : rest[0].name}`, 2); return ['bolted', { ...c, p: p.id, learn }];
}
export const START = {
  charge(g, r, c) {
    const p = P(g, c.p), q = party(g, r).find(q => q !== p && !q.dead), n = many(c.n), st = c.st; return { ...c, text: put(next(g, 'charge', [`There are ${n} of them across ${st}. Before anybody’s decided what to do, {p} is walking straight at them with a bit of pipe.`, `There’s a horde on ${st}, ${n} of them. “We can get through that,” says {p}, and goes. {q} makes a grab for {p.his} sleeve and misses.`, `${Big(n)} of them are standing across ${st}. {p} says there isn’t time to go round, and starts running at them.`, ['dark', `There’s a horde on ${st}, ${n} of them. {p} says they won’t see anything in the dark, and starts running at them.`]], c.f), { p, q }) };
  },
  bolted(g, r, c) {
    const p = P(g, c.p), w = party(g, r).filter(q => !q.dead), n = many(c.n), st = c.st; return { ...c, text: put(next(g, 'bolted', [`There are ${n} of them across ${st}. {p} took one look, turned round and ran. {p.He}’s heading for home, alone.`, `There’s a horde on ${st}, ${n} of them. When {w} looks round to say something, {p} isn’t there. {p.He}’s running for home.`, `“No. No, I’m not doing this,” says {p}, and runs. That leaves ${whoall(w)} on ${st}, with ${n} of them up ahead.`], c.f), { p, w: w[0] }) };
  }
};
const at = (g, c) => group(g, c.gid) || { id: c.gid, n: c.n, x: 0, y: 0 }, later = (r, q, t) => { (r.past ||= {})[q.id] = t; };
export const CHOICE = {
  charge(g, r, c) {
    const p = P(g, c.p), rest = party(g, r).filter(q => q !== p && !q.dead), q = at(g, c), k = .5 + q.n / 26; if (!p || !rest.length) return [{ label: 'Go on', act: () => '' }];
    const on_ = () => { r.d = Math.max(r.d, beyond(r, q)); }, chase = () => { q.mode = 'chase'; q.run = r.id; q.since = g.t; q.rest = 0; q.pts = null; }, by = [p.id, ...rest.map(q => q.id)], names = whoall(rest), are = rest.length > 1, x = { p, o: rest[0] };
    return [
      { label: `Go after ${p.name}`, cost: 'Everybody goes through', by, risk: sneak(g, r, .3 * k), beats: [`“Oh, for God’s sake,” says ${rest[0].name}. “Come on.”`, `${names} ${are ? 'run' : 'runs'} after ${p.name}, into the middle of them.`, 'There are hands on every side.'], act: hit => { later(r, q, g.t + 90); on_(); for (const o of rest) L.bond(g, p, o, 5); if (R(g) < (hit ? .95 : .6)) chase(); const tail = q.mode === 'chase' ? ' All of the dead are following them now.' : ''; if (!hit) return `${are ? 'They all' : `${p.name} and ${rest[0].name}`} got through.${tail}`; const o = pick(g, [p, ...rest]), t = wound(g, o, 20 + R(g) * 26, 'pushing through a horde', .22, He(o)); return o.dead ? `One of them caught ${o.name} on the way through. ${t}${tail}` : `They got through, but one of them caught ${o.name} on the way. ${t}${tail}`; } },
      ...(c.path ? [{ label: `Let ${p.name} go`, cost: `${names} ${are ? 'go' : 'goes'} round`, by: [p.id, ...rest.map(q => q.id)], risk: Math.min(.8, sneak(g, { ...r, who: [p.id] }, .3 * k) * 1.3), beats: [`${p.name} gets in among them.`, put(`${names} can’t see {p.him} any more.`, x), 'Somebody’s shouting.'], act: hit => {
        later(r, q, g.t + 240); const t = hit ? wound(g, p, 30 + R(g) * 34, 'running at a horde', .3, He(p)) : ''; if (p.dead) { round(r, c.path); return `${p.name} got about half way. ${t} ${names} ${are ? 'are' : 'is'} going round.`; }
        part(g, r, p, c.path, q); return put(`${hit ? `{p} got through to the other side. ${t}` : '{p} got through, and {p.he}’s not hurt.'} ${names} ${are ? 'are' : 'is'} going round, and {p.he}’ll wait for ${are ? 'them' : him(rest[0])} further on.`, x); } }] : []),
      { label: `Shout for ${p.name} to come back`, cost: 'The dead might hear it', by: [rest[0].id, p.id], slow: true, beats: [`“${p.name}! Get back here!”`, `${p.name} looks round.`, 'So do the nearest of the dead.'], act: () => { L.bond(g, p, rest[0], -5); if (R(g) < .5) { chase(); later(r, q, g.t + 3); return `${p.name} came back, but the dead heard the shouting as well. They’re coming.`; } later(r, q, g.t); return `${p.name} came back. The dead have stopped looking, but they’re still in the way.`; } }
    ];
  },
  bolted(g, r, c) {
    const p = P(g, c.p), w = party(g, r).filter(q => !q.dead), l = p && g.runs.find(q => q !== r && q.who.includes(p.id)); if (!l || !w.length) return [{ label: 'Go on', act: () => '' }]; const names = whoall(w), are = w.length > 1, x = { p, w: w[0] };
    return [
      { label: `Go after ${p.name}`, cost: w.length > 1 ? 'Everybody goes home' : 'They both go home', by: w.map(q => q.id), slow: true, beats: [`${names} ${are ? 'back' : 'backs'} away from the crowd without making a noise.`, put('{p} is a long way ahead, and {p.he} isn’t looking back.', x)], act: () => { if (!r.home) back(g, r); const st = on(...along(l.path, l.d)); r.path = l.path; r.d = l.d; r.home = true; r.wait += 2; r.who.push(p.id); for (const k in l.bag) r.bag[k] = (r.bag[k] || 0) + l.bag[k]; r.cap = Math.max(r.cap, l.cap); g.runs = g.runs.filter(q => q !== l); for (const q of w) L.bond(g, p, q, 8); return put(`${names} caught up with {p} on ${st}. {p.He} was shaking, and {p.he} said sorry. They’re coming home together.`, x).replace(/ on the (alley)/, ' in the $1'); } },
      { label: `Let ${p.name} go, and carry on`, cost: are ? `That leaves ${count(w.length)} of them` : `${w[0].name} would be alone`, act: () => { const { p: _, learn, text, title, ...was } = c; demand(g, 'crowd', r, was); g.ask.c.text = put(`${names} ${are ? 'are' : 'is'} still on ${c.st}. ${Big(many(c.n))} of them are in the way, and none of them have looked round yet.`, x); return ''; } }
    ];
  },
  /* Gone out without telling anybody */
  wander(g, _, c) {
    const p = P(g, c.p), r = g.runs.find(q => q.id === c.r), up = home(g).filter(q => q !== p && !asleep(g, q) && !q.shut && q.hp > 40), q = up.length ? L.closest(g, p, up) : null; if (!p || !r) return [{ label: 'Go on', act: () => '' }];
    return [
      ...(q ? [{ label: `${q.name} goes too`, cost: 'So at least there are two of them', by: [q.id], slow: true, beats: [put('{q} grabs {q.his} coat and goes after {p}.', { p, q })], act: () => { q.task = 'rest'; delete q.doing; delete q.lie; r.who.push(q.id); r.wait += 4; r.cap = Math.round(r.cap * 2); L.bond(g, p, q, 10); return `${q.name} caught up with ${p.name} at the end of the road, and they’re going together.`; } },
        { label: `${q.name} fetches ${p.name} back`, cost: `${p.name} won’t like it`, by: [q.id, p.id], slow: true, beats: [`${q.name} runs up the road after ${p.name}.`, `“You can’t just walk off,” says ${q.name}.`], act: () => { L.bond(g, p, q, -12); if (R(g) < .62) { g.runs = g.runs.filter(o => o !== r); p.mood = Math.max(0, p.mood - 8); return put('They argued about it in the middle of the road. {p} is back in the house, and {p.he} isn’t speaking to {q}.', { p, q }); } return put('They argued about it in the middle of the road, and {p} went anyway. {q} came back alone.', { p, q }); } }] : []),
      { label: `Let ${p.name} go`, cost: `It’s ${minutes(c.m)} each way, alone`, act: () => { p.mood = Math.min(100, p.mood + 4); return `Nobody’s gone after ${him(p)}.`; } }
    ];
  }
};
export const BEGIN = {
  wander(g, _, { p: id, r, title, why, m }) {
    const p = P(g, id), q = L.closest(g, p, home(g).filter(o => o !== p && !asleep(g, o) && !o.shut));
    return { title: `${p.name}’s gone out`, art: 'leaving', who: [id, ...(q ? [q.id] : [])], beats: q ? [[q.id, next(g, 'gone', [`“Has anybody seen ${p.name}?”`, `“${p.name}’s coat’s gone,” says ${q.name}. “And ${He(p) === 'She' ? 'her' : 'his'} boots.”`, `“Who left the back door unlocked?” says ${q.name}.`])]] : [], text: put(`{p} has gone out alone. {p.He} didn’t tell anybody, but {p.he} left a note on the kitchen table. “${why} Gone to ${title},” it says.`, { p }) };
  }
};
/* At home. Somebody at the door, and somebody who's already opened it */
export function knocked(g) {
  const c = g.ask.c, up = home(g).filter(p => !asleep(g, p) && !p.shut), p = up.find(p => is(p, 'soft') && p.hp > 20), f = up.length > 1 ? ['two'] : []; if (!p || !c.folk?.length || !may(g, 700) || R(g) > odds(g, .65)) return;
  c.learn = did(g, p); c.by_ = p.id; c.only = [0, 1]; c.text = `${c.text} ${next(g, 'letin', [`${p.name} has already opened the door, and is telling ${c.folk.length > 1 ? 'them' : him(c.folk[0])} to come in.`, ['two', `By the time anybody else gets to the hall, ${p.name} has got the bolts off and the door open.`]], f)}`;
}
const NEEDS = { water: 'We’re nearly out of water', food: 'We’re nearly out of food', medicine: 'There’s nothing left in the medicine box' };
/* And somebody who's sick of waiting for a decision */
export function roam(g) {
  const h = hour(g.t); if (day(g.t) < 3 || h < 7 || h > 15 || dark(g.t) || g.runs.length || g.ask || g.event || g.deed || g.raid || !world.near.length || !ready(g) || !may(g, 4200) || outside(g).length) return;
  const at_ = home(g), p = at_.find(p => is(p, 'stray') && !asleep(g, p) && !p.shut && p.hp > 55 && !p.wound && p.tired < 65); if (!p || at_.filter(q => q.hp > 40).length < 3 || !at_.some(q => q !== p && !asleep(g, q) && !q.shut) || R(g) > .3) return;      // nobody's missed until somebody's up
  const k = days(g, 'water') < 2.5 ? 'water' : days(g, 'food') < 3 ? 'food' : at_.some(q => q.wound || q.sick) && g.stock.medicine < 1 ? 'medicine' : ''; if (!k) return; const b = seek(g, k, world.near.filter(b => b.away > 60 && b.away < 420)); if (!b) return;
  const lot = avoid(known(g).map(q => ({ ...q })), 14), shy = S.shy(g), path = (a, z) => way(a, z, 'quiet', busy, id => lot[0](id) * shy(id), lot[1]), a = path(g.base, b), z = a && path(b, g.base); if (!z) return;
  const learn = did(g, p), r = send(g, { who: [p.id], mode: 'quiet', want: k, stops: [site(b)], legs: [a], homes: [z] }); r.own = true; demand(g, 'wander', null, { p: p.id, r: r.id, title: spoken(b), why: `${NEEDS[k]}.`, m: mins(b), learn });
}
/* Indoors. Somebody who runs out on a fight, and somebody who starts one */
export function flee(g, r, n) {
  if (n < 3 || !may(g)) return null; const w = party(g, r).filter(p => !p.dead); if (w.length < 2) return null; const p = w.find(p => is(p, 'bolt')); if (!p || R(g) > odds(g, p.shown ? .25 : .5)) return null;
  const first = did(g, p); split(g, r, p); for (const q of w) if (q !== p) L.bond(g, p, q, -14); note(g, `${p.name} ran for it, and left ${whoall(w.filter(q => q !== p))} there.`, 'hurt'); mark(g, 'ran', -4, `${p.name} ran, and left ${w.length > 2 ? 'the others' : w.find(q => q !== p).name}`, 2);
  return { e: 'ran', who: p.id, learn: first, text: next(g, 'fled', [`${p.name} has gone. ${He(p)} went out of the door and down the road without looking back.`, `“I’m sorry,” says ${p.name}, and runs. ${He(p)}’s out of the door before anybody can say anything.`, `When ${w.find(q => q !== p).name} looks round, ${p.name} isn’t there any more, and the front door’s open.`]) };
}
export function pounce(g, r) {
  if (!may(g)) return null; const w = party(g, r).filter(p => !p.dead), p = w.length > 1 && w.find(p => is(p, 'rash')); if (!p || R(g) > odds(g, p.shown ? .25 : .45)) return null; return { e: 'charge', who: p.id, learn: did(g, p) };
}
