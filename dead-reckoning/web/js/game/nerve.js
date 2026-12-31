// What people do before anybody's told them to. George: "sometimes you don't get a choice. Sometimes characters make bad decisions on
// their own and you have to deal with it." Everybody has a way of behaving when it's bad (p.nature). Nobody knows what it is until
// they've seen it (p.shown), and then it's on their page and in the planner, so it's something to think about when choosing who goes.
import { true_ } from '../place.js';
import { R, asleep, back, dark, day, days, demand, home, hour, lose, member, note, party, pick, round, sentence, sneak, send, busy, split } from './sim.js';
import { along } from '../streets.js';
import { way } from '../streets.js';
import { avoid, group, known, many, outside, ready } from './dead.js';
import { world } from './hold.js';
import { site } from '../building.js';
import { seek, mins } from './matter.js';
import { wound } from './drama.js';
import * as L from './lives.js';
import * as S from './strays.js';
import { nerves } from './town.js';
import { level, mark } from './morale.js';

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
const next = (g, key, list, f = []) => { list = true_(f, list); const n = (g.told ||= {})[key] ??= Math.floor(R(g) * list.length); g.told[key] = n + 1; return list[n % list.length]; };
const say = (t, a, b) => t.replace(/\{a\}/g, a?.name).replace(/\{b\}/g, b?.name), Big = t => t[0].toUpperCase() + t.slice(1), minutes = m => `${m} minute${m === 1 ? '' : 's'}`;

/* ---- Half way through something that's gone wrong (SNAG in drama.js). Which way they've already gone, and what it looks like */
const back_ = ['{b} is already running back.', '“Go! Leave me!” shouts {a}. {b} takes no notice, and goes back.', '{b} doesn’t stop to think about it, and goes back.'];
const SNAP = {
  grabbed: [['loyal', 'b', / goes back$/, back_], ['bolt', 'b', /keeps running$/, ['For a second or two {b} doesn’t move. Then {b} turns and runs.', '{a} shouts for help. {b} is already running the other way.', '“I can’t,” says {b}, and runs.']]],
  corner: [['bolt', 'a', /^Over/, ['{a} panics, and goes straight for the wall.', '{a} doesn’t look for another way out. {a} is already climbing.']], ['rash', 'a', /^Over/, ['{a} is already climbing the wall.']], ['soft', 'a', /^Bang/, ['{a} runs to where the light is and starts banging on the glass.']]],
  arm: [['loyal', 'b', /lets go, and pulls$/, ['{b} has already let go of the barricade.', '“Keep hold of it!” somebody shouts. {b} has already let go.']]],
  hall: [['loyal', 'b', /goes in after it$/, ['{b} is already going in.', '“Wait,” somebody says. {b} doesn’t.']], ['rash', 'b', /goes in after it$/, ['{b} is already going in.']], ['bolt', 'a', /out of the window$/, ['{a} already has one leg out of the window.']]],
  under: [['loyal', 'b', /^.* goes back for /, back_], ['bolt', 'b', /^Nobody stops/, ['{b} looks at {a}, and then carries on running. Nobody else has noticed.']]]
};
/* Do they choose for you? Marks the question so there's only the one way it can go */
export function snap(g, ask, list) {
  const c = ask.c, a = P(g, c.a), b = P(g, c.b), hit = (SNAP[ask.kind] || []).find(([k, w]) => { const p = w === 'a' ? a : b; return p && (is(p, k) || k === 'loyal' && a && b && L.tie(g, a, b) >= 78 && !is(p, 'bolt')); });
  if (!hit || !may(g, 500)) { const p = b || a; if (p && is(p, 'cool') && !p.shown && (p.waited = (p.waited || 0) + 1) > 1) p.shown = Math.floor(g.t); return ask; }
  const [k, w, re, lines] = hit, p = w === 'a' ? a : b, i = list.findIndex(o => re.test(o.label)); if (i < 0 || R(g) > odds(g, p.shown ? .5 : .62)) return ask;
  const known_ = is(p, k) ? did(g, p) : (g.wilful = g.t, 0); c.only = [i]; c.by_ = p.id; c.learn = known_; c.text = `${c.text} ${say(next(g, 'nerve' + ask.kind + k, lines), a, b)}`; return ask;
}

/* ---- On the road, with a horde in front of them */
export function crowd(g, r, c) {
  if (!c.big || c.door || r.home && r.d < 1 || !may(g)) return null; const w = party(g, r).filter(p => !p.dead); if (w.length < 2) return null;
  const p = w.find(p => is(p, 'rash') || is(p, 'bolt')); if (!p || R(g) > odds(g, p.shown ? .38 : .55)) return null; const learn = did(g, p), rest = w.filter(q => q !== p);
  if (is(p, 'rash')) return ['charge', { ...c, p: p.id, learn }];
  split(g, r, p); for (const q of rest) L.bond(g, p, q, -12); note(g, `${p.name} ran for home when they saw the horde.`, 'hurt'); mark(g, 'ran', -4, `${p.name} ran, and left the others`, 2); return ['bolted', { ...c, p: p.id, learn }];
}
export const START = {
  charge(g, r, c) {
    const p = P(g, c.p), q = party(g, r).find(q => q !== p && !q.dead), n = many(c.n);
    return { ...c, text: next(g, 'charge', [`There are ${n} of them across ${c.st}. Before anybody’s decided what to do, ${p.name} is walking straight at them with a bit of pipe.`, `There’s a horde on ${c.st}, ${n} of them. “We can get through that,” says ${p.name}, and goes. ${q.name} makes a grab for ${p.name}’s sleeve and misses.`, `${Big(n)} of them are standing across ${c.st}. ${p.name} says there isn’t time to go round, and starts running at them.`]) };
  },
  bolted(g, r, c) {
    const p = P(g, c.p), w = party(g, r).filter(q => !q.dead), n = many(c.n);
    return { ...c, text: next(g, 'bolted', [`There are ${n} of them across ${c.st}. ${p.name} took one look, turned round and ran. ${p.name} is already round the corner, heading for home alone.`, `There’s a horde on ${c.st}, ${n} of them. When ${w[0].name} looks round to say something, ${p.name} isn’t there. ${p.name} is running for home.`, `“No. No, I’m not doing this,” says ${p.name}, and runs. That leaves ${sentence(w.map(q => q.name))} on ${c.st}, with ${n} of them up ahead.`]) };
  }
};
const at = (g, c) => group(g, c.gid) || { id: c.gid, n: c.n, x: 0, y: 0 }, later = (r, q, t) => { (r.past ||= {})[q.id] = t; };
export const CHOICE = {
  charge(g, r, c) {
    const p = P(g, c.p), rest = party(g, r).filter(q => q !== p && !q.dead), q = at(g, c), k = .5 + q.n / 26; if (!p || !rest.length) return [{ label: 'Go on', act: () => '' }];
    const on = () => { r.d = Math.min(r.path.len, r.d + 150); }, chase = () => { q.mode = 'chase'; q.run = r.id; q.since = g.t; q.rest = 0; q.pts = null; }, by = [p.id, ...rest.map(q => q.id)], names = sentence(rest.map(q => q.name)), are = rest.length > 1;
    return [
      { label: `Go after ${p.name}`, cost: 'Everybody goes through', by, risk: sneak(g, r, .3 * k), beats: [`“Oh, for God’s sake,” says ${rest[0].name}. “Come on.”`, `${names} ${are ? 'run' : 'runs'} after ${p.name}, into the middle of them.`, 'There are hands on every side.'], act: hit => { later(r, q, g.t + 90); on(); for (const o of rest) L.bond(g, p, o, 5); if (R(g) < (hit ? .95 : .6)) chase(); const tail = q.mode === 'chase' ? ' Now the whole lot of them are following.' : ''; if (!hit) return `They all got through.${tail}`; const o = pick(g, [p, ...rest]); return `They got through, but one of them caught ${o.name}. ${wound(g, o, 20 + R(g) * 26, 'pushing through a horde', .22)}${tail}`; } },
      { label: `Let ${p.name} go`, cost: `${names} ${are ? 'go' : 'goes'} round`, by: [p.id], risk: Math.min(.8, sneak(g, { ...r, who: [p.id] }, .3 * k) * 1.3), beats: [`${p.name} gets in among them.`, `${names} can’t see ${p.name} any more.`, 'Somebody’s shouting.'], act: hit => {
        later(r, q, g.t + 240); if (c.path) round(r, c.path); else { on(); r.wait += 25; } if (hit) { const t = wound(g, p, 30 + R(g) * 34, 'running at a horde', .3); return p.dead ? `${p.name} got about half way. ${t} ${names} had to go round.` : `${p.name} got through, but not in one piece. ${t} ${names} went round, and found ${p.name} sitting against a wall on the far side.`; }
        r.wait += 6; return `${p.name} got through without a scratch. ${names} went the long way round, and ${p.name} was on the far side, waiting.`; } },
      { label: `Shout for ${p.name} to come back`, cost: 'The dead might hear it', by: [rest[0].id, p.id], slow: true, beats: [`“${p.name}! Get back here!”`, `${p.name} looks round.`, 'So do the nearest of the dead.'], act: () => { L.bond(g, p, rest[0], -5); if (R(g) < .5) { chase(); later(r, q, g.t + 3); return `${p.name} came back, but the dead heard the shouting as well. They’re coming.`; } later(r, q, g.t); return `${p.name} came back, and the dead lost interest. They’re all still in the way, though.`; } }
    ];
  },
  bolted(g, r, c) {
    const p = P(g, c.p), w = party(g, r).filter(q => !q.dead), l = p && g.runs.find(q => q !== r && q.who.includes(p.id)); if (!l || !w.length) return [{ label: 'Go on', act: () => '' }]; const names = sentence(w.map(q => q.name)), are = w.length > 1;
    return [
      { label: `Go after ${p.name}`, cost: 'Everybody goes home', by: w.map(q => q.id), slow: true, beats: [`${names} ${are ? 'back' : 'backs'} away from the crowd without making a noise.`, `${p.name} is a long way ahead, and not looking back.`], act: () => { back(g, r); r.d = Math.min(r.path.len, Math.max(r.d, l.d)); r.who.push(p.id); g.runs = g.runs.filter(q => q !== l); for (const q of w) L.bond(g, p, q, 8); return `${names} caught up with ${p.name} at the lights. ${p.name} was shaking, and said sorry. They’re coming home.`; } },
      { label: `Let ${p.name} go, and carry on`, cost: are ? `That leaves ${w.length} of them` : `${w[0].name} would be alone`, act: () => { const { p: _, learn, text, title, ...was } = c; demand(g, 'crowd', r, was); const n = many(c.n); g.ask.c.text = `${names} ${are ? 'are' : 'is'} still on ${c.st}. ${Big(n)} of them are in the way, and none of them have looked round yet.`; return ''; } }
    ];
  },
  /* Gone out without telling anybody */
  wander(g, _, c) {
    const p = P(g, c.p), r = g.runs.find(q => q.id === c.r), up = home(g).filter(q => q !== p && !asleep(g, q) && !q.shut && q.hp > 40), q = up.length ? L.closest(g, p, up) : null; if (!p || !r) return [{ label: 'Go on', act: () => '' }];
    return [
      ...(q ? [{ label: `${q.name} goes too`, cost: 'So at least there are two of them', by: [q.id], slow: true, beats: [`${q.name} grabs a coat and goes after ${p.name}.`], act: () => { q.task = 'rest'; delete q.doing; delete q.lie; r.who.push(q.id); r.wait += 4; r.cap = Math.round(r.cap * 2); L.bond(g, p, q, 10); return `${q.name} caught up with ${p.name} at the end of the road. They’re going together.`; } },
        { label: `${q.name} fetches ${p.name} back`, cost: `${p.name} won’t like it`, by: [q.id, p.id], slow: true, beats: [`${q.name} runs up the road after ${p.name}.`, `“You can’t just walk off,” says ${q.name}.`], act: () => { L.bond(g, p, q, -12); if (R(g) < .62) { g.runs = g.runs.filter(o => o !== r); p.mood = Math.max(0, p.mood - 8); return `They argued about it in the middle of the road. ${p.name} is back in the house, and isn’t speaking to ${q.name}.`; } return `They argued about it in the middle of the road, and ${p.name} went anyway. ${q.name} came back alone.`; } }] : []),
      { label: `Let ${p.name} go`, cost: `It’s ${minutes(c.m)} each way, alone`, act: () => { p.mood = Math.min(100, p.mood + 4); return `Nobody went after ${p.name}.`; } }
    ];
  }
};
export const BEGIN = {
  wander(g, _, { p: id, r, title, why, m }) {
    const p = P(g, id), q = L.closest(g, p, home(g).filter(o => o !== p && !asleep(g, o) && !o.shut));
    return { title: `${p.name}’s gone out`, art: 'leaving', who: [id, ...(q ? [q.id] : [])], beats: q ? [[q.id, next(g, 'gone', [`“Has anybody seen ${p.name}?”`, `“${p.name}’s coat’s gone,” says ${q.name}.`, `“Who left the back door unlocked?” says ${q.name}.`])]] : [], text: `${p.name} has gone to ${title}, alone, and didn’t tell anybody. ${why}` };
  }
};
/* At home. Somebody at the door, and somebody who's already opened it */
export function knocked(g) {
  const c = g.ask.c, p = home(g).find(p => is(p, 'soft') && !asleep(g, p) && !p.shut && p.hp > 20); if (!p || !c.folk?.length || !may(g, 700) || R(g) > odds(g, .65)) return;
  c.learn = did(g, p); c.by_ = p.id; c.only = [0, 1]; c.text = `${c.text} ${next(g, 'letin', [`${p.name} has already opened the door, and is telling ${c.folk.length > 1 ? 'them' : c.folk[0].name} to come in.`, `By the time anybody else gets to the hall, ${p.name} has got the bolts off and the door open.`])}`;
}
const NEEDS = { water: 'We’re nearly out of water', food: 'We’re nearly out of food', medicine: 'There’s nothing left in the medicine box' };
/* And somebody who's sick of waiting for a decision */
export function roam(g) {
  const h = hour(g.t); if (day(g.t) < 3 || h < 7 || h > 15 || dark(g.t) || g.runs.length || g.ask || g.event || g.deed || g.raid || !world.near.length || !ready(g) || !may(g, 4200) || outside(g).length) return;
  const at_ = home(g), p = at_.find(p => is(p, 'stray') && !asleep(g, p) && !p.shut && p.hp > 55 && !p.wound && p.tired < 65); if (!p || at_.filter(q => q.hp > 40).length < 3 || !at_.some(q => q !== p && !asleep(g, q) && !q.shut) || R(g) > .3) return;      // nobody's missed until somebody's up
  const k = days(g, 'water') < 2.5 ? 'water' : days(g, 'food') < 3 ? 'food' : at_.some(q => q.wound || q.sick) && g.stock.medicine < 1 ? 'medicine' : ''; if (!k) return; const b = seek(g, k, world.near.filter(b => b.away > 60 && b.away < 420)); if (!b) return;
  const lot = avoid(known(g).map(q => ({ ...q })), 14), shy = S.shy(g), path = (a, z) => way(a, z, 'quiet', busy, id => lot[0](id) * shy(id), lot[1]), a = path(g.base, b), z = a && path(b, g.base); if (!z) return;
  const learn = did(g, p), r = send(g, { who: [p.id], mode: 'quiet', want: k, stops: [site(b)], legs: [a], homes: [z] }); r.own = true; demand(g, 'wander', null, { p: p.id, r: r.id, title: b.title, why: `${NEEDS[k]}.`, m: mins(b), learn });
}
/* Indoors. Somebody who runs out on a fight, and somebody who starts one */
export function flee(g, r, n) {
  if (n < 3 || !may(g)) return null; const w = party(g, r).filter(p => !p.dead); if (w.length < 2) return null; const p = w.find(p => is(p, 'bolt')); if (!p || R(g) > odds(g, p.shown ? .25 : .5)) return null;
  const first = did(g, p); split(g, r, p); for (const q of w) if (q !== p) L.bond(g, p, q, -14); note(g, `${p.name} ran for it, and left ${sentence(w.filter(q => q !== p).map(q => q.name))} there.`, 'hurt'); mark(g, 'ran', -4, `${p.name} ran, and left the others`, 2);
  return { e: 'ran', who: p.id, learn: first, text: next(g, 'fled', [`${p.name} has gone. ${p.name} went out of the door and down the road without looking back.`, `“I’m sorry,” says ${p.name}, and runs. ${p.name} is out of the door before anybody can say anything.`, `When ${w.find(q => q !== p).name} looks round, ${p.name} isn’t there any more, and the front door’s open.`]) };
}
export function pounce(g, r) {
  if (!may(g)) return null; const w = party(g, r).filter(p => !p.dead), p = w.length > 1 && w.find(p => is(p, 'rash')); if (!p || R(g) > odds(g, p.shown ? .25 : .45)) return null; return { e: 'charge', who: p.id, learn: did(g, p) };
}
