// What it's turning into: a few people in a house, or a town. George: "a ragtag group of survivors has different needs than a growing
// town", "new ones unlocking through events as you get more people", and "you’re searching a building and then you stumble upon arcade
// cabinets, pinball machines and a generator to power them. Someone suggests taking them home. It’s long and difficult and risky."
// uses.js is the list. This is how they come about, what they do, and getting the big things home. No screen in here.
import { told } from '../place.js';
import { lies } from '../greens.js';
import * as Wa from './ways.js';
import { rotten } from './siege.js';
import { R, asleep, back, dark, day, demand, heat, home, hour, hurt, living, lose, lull, member, note, party, pick, roadAt, sentence, spend } from './sim.js';
import { ASKED, FOUND } from './uses.js';
import { BASIC, JOB, all, doing, doors_, enclosed, fine, fits, gain, having, held, own, spoken, world } from './hold.js';
import { He, has, he, him, his, put } from './people.js';
import { called, traps } from './hunt.js';
import { mark } from './morale.js';
import * as L from './lives.js';
import * as S from './strays.js';
import { bound, named } from './dead.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], count = n => COUNT[n] || String(n), Big = t => t[0].toUpperCase() + t.slice(1), low = t => t[0].toLowerCase() + t.slice(1);
const next = (g, key, list, f = []) => told(g, key, list, f, R), up = g => home(g).filter(p => !asleep(g, p) && !p.shut && !p.sick && p.hp > 25);

/* ---- How big it's got. It never goes back down: they don't forget what they've had */
export const STAGE = ['Getting by', 'A household', 'A street', 'A village', 'A town'], NEED = [null, [5, 3], [9, 5], [14, 9], [20, 14]];
export const size = g => { const n = living(g).length, b = all(g).length; let s = 0; while (s < 4 && n >= NEED[s + 1][0] && b >= NEED[s + 1][1]) s++; return s; }, stage = g => g.grew || 0;
const spareone = g => g.held.some(b => !b.job && !b.work), GREW = [null,
  (g, n, b) => `There are ${count(n)} of us now, in ${count(b)} buildings. People have started asking for more than a tin and somewhere to lie down.${spareone(g) ? ' They’ll have ideas for the empty ones.' : ''}`,
  (g, n, b) => `${Big(count(n))} people, and ${count(b)} buildings. ${g.zone ? 'There’s somebody in the road at most times of the day, and not' : 'Not'} everybody knows everybody any more. People want their own space, and somewhere to go in the evening.`,
  (g, n, b) => `${Big(count(n))} people live here now, in ${count(b)} buildings. You can go a whole day without seeing some of them. ${having(g, 'meeting').length ? 'There’s a lot more to agree on every week than there was.' : 'With this many, things need organising, and people are asking who decides.'}`,
  (g, n, b) => `${n} people and ${b} buildings. ${g.zone && having(g, 'market').length ? 'New people coming in through the barricades ask where the shop is, and there’s an answer.' : 'There are people here who’ve never said more than hello to each other.'}`];
export function grow(g) {
  const s = size(g); if (s <= stage(g)) return false; g.grew = s; const n = living(g).length, b = all(g).length; mark(g, 'grew', 6, `It’s turning into ${low(STAGE[s])}`, 4); note(g, `${STAGE[s]} now: ${n} people, and ${b} buildings.`, 'won');
  g.ideaAt = Math.min(g.ideaAt ?? 1e9, g.t + 5 * H); L.post(g, { kind: 'news', title: STAGE[s], text: GREW[s](g, n, b), art: 'grown' + s, who: home(g).slice(0, 4).map(p => p.id), sound: 'good' }); return true;
}
// For the top of the Places page: what it is now, and what the next one takes
export function standing(g) { const s = stage(g), q = NEED[s + 1]; return { name: STAGE[s], s, next: q ? `${STAGE[s + 1]} is ${q[0]} people and ${q[1]} buildings. We’ve got ${living(g).length} and ${all(g).length}.` : '' }; }

/* ---- What can be made of a place. The basics always, whatever people have thought of, and whatever's been found and brought home */
export const spare = (g, k) => (g.finds || []).filter(f => f.k === k && f.state === 'home').length - all(g).filter(b => (b.work?.job || b.job) === k && own(b) !== k).length - (g.lost || []).filter(b => b.job === k && own(b) !== k).length;      // a real cinema's got its own projector
export const waiting = g => [...new Set((g.finds || []).map(f => f.k))].filter(k => spare(g, k) > 0);
export function kinds(g, b) { const now = b.work?.job || b.job, ok = k => fits(b, k) && (k !== 'snares' || !!traps(g)) || k === now || k === b.job; return (b === g.base ? BASIC : [...(own(b) ? [own(b)] : []), ...BASIC, ...Object.keys(ASKED).filter(k => k !== own(b) && g.can?.[k]), ...Object.keys(FOUND).filter(k => k !== own(b) && (k === now || k === b.job || spare(g, k) > 0))]).filter(ok); }
export const empties = (g, k) => g.held.filter(b => !b.job && !b.work && fits(b, k)).sort((a, b) => fine(b, k) - fine(a, k) || Math.hypot(a.x - g.base.x, a.y - g.base.y) - Math.hypot(b.x - g.base.x, b.y - g.base.y));

/* ---- What they do. Everything that's worth something in the evening counts, and each one after the first counts for less */
const FUN = { local: 7, arcade: 7, cinema: 7, brewery: 5, musicroom: 6, library: 4, railway: 4, broadcast: 5, boxinggym: 3 }, POWER = ['arcade', 'cinema', 'growroom'];
export const powered = k => POWER.includes(k), grown = (g, b) => b.job !== 'garden' || g.t - (b.since ?? 0) >= 5 * DAY;
export const fun = g => { const a = Object.entries(FUN).map(([k, n]) => [n * gain(doing(g, k)), k]).filter(q => q[0] > 0).sort((x, y) => y[0] - x[0]); return { n: Math.min(17, a.reduce((s, [v], i) => s + v * [1, .6, .4, .25, .15][Math.min(i, 4)], 0)), list: a.map(q => q[1]) }; };
// Reasons for how they feel (lives.js). A house can manage without any of this. A village can't
export function feels(g, p) {
  const out = [], f = fun(g), s = stage(g), d = day(g.t); if (f.n) out.push([f.n, f.list.length > 2 ? `The ${JOB[f.list[0]][0].toLowerCase()}, the ${JOB[f.list[1]][0].toLowerCase()} and the rest` : `The ${f.list.map(k => JOB[k][0].toLowerCase()).join(' and the ')}`]); else if (s >= 1 && d >= 7) out.push([-2 - 2 * Math.min(s, 3), 'Nothing to do in the evenings']);
  if (p.lives) out.push([6, 'Their own front door']); else if (s >= 2 && !having(g, 'homes').length) out.push([-3 - s, 'Never on their own']);
  if (doing(g, 'wash')) out.push([Math.round(4 * gain(doing(g, 'wash'))), 'Hot water']); if (doing(g, 'canteen')) out.push([3, 'Eating together']); if (doing(g, 'meeting')) out.push([2, 'Having a say']); else if (s >= 3) out.push([-5, 'Nobody’s in charge']); return out;
}
const less = (g, k, v) => 1 - v * gain(doing(g, k));      // how much of something bad is left
export const ills = g => less(g, 'wash', .5) * rotten(g), rows = g => less(g, 'meeting', .5) * less(g, 'boxinggym', .25), crimes = g => less(g, 'cells', .5) * less(g, 'meeting', .3), nerves = g => less(g, 'meeting', .3), padded = g => less(g, 'sewing', .22), punch = g => 1 + .2 * doing(g, 'forge') + .15 * doing(g, 'boxinggym'), wheels = g => gain(doing(g, 'bikes'));
export const canteen = g => doing(g, 'canteen') >= 1;
// Somewhere to put whoever started it, till they've had a night to think about it
export const locks = (g, p) => doing(g, 'cells') ? [{ label: `Lock ${p.name} up till tomorrow`, cost: 'Everybody else will feel safer', act: () => { p.shut = { why: 'cells', until: (Math.floor(g.t / DAY) + 1) * DAY + 8 * H }; p.task = 'apart'; p.held = true; p.mood = clamp((p.mood ?? 50) - 6, 0, 100); for (const o of home(g)) if (o !== p) o.mood = clamp((o.mood ?? 50) + 4, 0, 100); return `${p.name} went without any fuss. There’s a mattress in there, and a bucket. Somebody will let ${him(p)} out in the morning.`; } }] : [];
export const callers = g => (1 + 1.6 * doing(g, 'broadcast')) * Wa.callers(g), dealers = g => .14 + .24 * doing(g, 'market'), bargain = g => .8 + .22 * gain(doing(g, 'market')) + .12 * gain(doing(g, 'brewery')) + .1 * gain(doing(g, 'smokehouse'));
export const barks = g => having(g, 'kennels').length > 0;
// Everything that's worth having in the evening can be heard from the street, and a generator can be heard from the next one
const LOUD = { broadcast: .05, arcade: .08, cinema: .08, growroom: .05, musicroom: .06, local: .05, brewery: .03 };
export const din = g => all(g).filter(b => LOUD[b.job] && !b.off && !b.work).map(b => [b, LOUD[b.job]]), noisy = k => (LOUD[k] || 0) >= .05;

/* ---- Every hour, from lives.js */
export function hourly(g, h) {
  power(g); if (doing(g, 'remember')) for (const p of living(g)) if (p.grief) p.grief.until -= H * gain(doing(g, 'remember'));
  if (h === 20) for (const [b, v] of din(g)) heat(g, b.x, b.y, v);
  if (h === 21) movein(g); if (h === 6) morning(g); if (h >= 8 && h <= 20) { if (!grow(g)) idea(g, h); } trail(g);
}
// The generators. One fuel lasts two days
function power(g) { for (const b of all(g)) if (POWER.includes(b.job) && !b.quiet) { if (b.fed > g.t) continue; const j = JOB[b.job][0].toLowerCase(); if (g.stock.fuel >= 1) { spend(g, 'fuel', 1); b.fed = g.t + 2 * DAY; if (b.off) { delete b.off; note(g, `The ${j}’s running again.`, 'won'); g.toast = g.log.at(-1).text; } } else if (!b.off) { b.off = true; note(g, `The ${j} has stopped. There’s no fuel for the generator.`, 'hurt'); g.toast = g.log.at(-1).text; } } }
export function quiet(g, b) { b.quiet = !b.quiet; if (b.job === 'snares') { if (b.quiet) b.off = true; else delete b.off; } else if (b.quiet) { b.off = true; b.left = Math.max(0, (b.fed || 0) - g.t); delete b.fed; } else { delete b.off; if (b.left > 0) b.fed = g.t + b.left; delete b.left; power(g); } }      // turned off, to save the fuel. What's in the tank stays in it
// Whose front door is whose. The ones who get on live together, as many as there's room for. Whenever there's a new one, or one fewer, and every evening
export function movein(g) {
  const left = having(g, 'homes').map(b => [b, doors_(b)]), w = living(g); for (const p of w) if (p.lives && !left.some(([b]) => b.id === p.lives)) delete p.lives;
  for (const q of left) { const in_ = w.filter(p => p.lives === q[0].id); for (const p of in_.slice(q[1])) delete p.lives; while (w.filter(p => p.lives === q[0].id).length < q[1]) { const here = w.filter(p => p.lives === q[0].id), free = w.filter(p => !p.lives && !p.shut); if (!free.length) break; free.sort((a, b) => (here.length ? L.tie(g, here[0], b) - L.tie(g, here[0], a) : 0) || a.id - b.id)[0].lives = q[0].id; } }
}
// What somebody can teach: only what they can do themselves. What it is, and what it'll mean for whoever's learned it
const LEARN = { streets: ['the back streets', '{p.He}’ll have less trouble getting to places now'], steady: ['how to keep calm when it goes wrong', 'Less will go wrong for {p.him} now'], quick: ['how to move out there, and when to run', '{p.He}’ll be a lot harder to catch now'] };
function morning(g) {
  const got = [], add = (k, n, from) => { if (n > 0) { g.stock[k] += n; got.push(`${n} ${k} from the ${from}`); } }, ripe = having(g, 'garden').filter(b => grown(g, b)), all_ = having(g, 'garden');
  if (ripe.length) add('food', Math.max(1, Math.round(4 * doing(g, 'garden') * ripe.length / all_.length)), ripe.length > 1 ? 'veg gardens' : 'veg garden'); add('food', Math.round(4.6 * doing(g, 'hens')), 'hens'); add('food', Math.round(6.4 * doing(g, 'growroom')), 'grow room');
  if (doing(g, 'lab')) { g.brew = (g.brew || 0) + .5 * doing(g, 'lab'); const n = Math.floor(g.brew + 1e-6); if (n) { g.brew -= n; add('medicine', n, 'laboratory'); } } if (got.length) note(g, `${Big(sentence(got))}.`);
  { const n = 1.2 * gain(doing(g, 'canteen')) + .7 * gain(doing(g, 'musicroom')), ring = 5 * gain(doing(g, 'boxinggym')), w = n || ring ? home(g).filter(p => !p.shut) : []; for (const a of w) for (const b of w) if (a.id < b.id) { const t = L.tie(g, a, b); if (t < 45) L.bond(g, a, b, n + (t < 15 ? ring : 0)); } }
  if (doing(g, 'radioroom') && g.dead) { const d = doing(g, 'radioroom'), lot = g.dead.filter(q => q.n >= S.HORDE && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 950 * Math.max(1, 1 + (d - 1) * .6)), n = Math.ceil(lot.length * (d >= 1 ? 1 : d > .7 ? .75 : .5)); for (const q of lot.sort((a, b) => Math.hypot(a.x - g.base.x, a.y - g.base.y) - Math.hypot(b.x - g.base.x, b.y - g.base.y)).slice(0, n)) { q.name ||= named(g, q); q.first ??= g.t; q.saw = [Math.round(q.x), Math.round(q.y), Math.floor(g.t), q.n, bound(g, q)]; } if (n) note(g, `Somebody on the radio has seen ${n > 1 ? `${count(n)} hordes` : 'a horde'} near here.`); }
  if (doing(g, 'classroom')) { const d = doing(g, 'classroom'); g.lesson = (g.lesson || 0) + (d >= 1 ? gain(d) / 3 : 1 / 5 + (d - .55) / .45 * (2 / 15)) * (1 + .5 * gain(doing(g, 'library'))); if (g.lesson >= 1 - 1e-6) { if (lesson(g)) { g.lesson = 0; delete g.taught; } else if (!g.taught) { g.taught = true; note(g, 'There haven’t been any lessons. There’s nobody at home who can teach the others anything they don’t know.'); } } }
}
function lesson(g) {
  const w = up(g).length > 1 ? up(g) : home(g).filter(p => !p.shut); for (const k of Object.keys(LEARN)) { const p = w.filter(q => !has(q, k) && q.traits.length < 4 && !(k === 'steady' && has(q, 'clumsy'))).sort((a, b) => a.traits.length - b.traits.length || a.id - b.id)[0], by = w.find(q => q !== p && has(q, k)); if (!p || !by) continue;
    const [what, then] = LEARN[k], end = put(then, { p }); p.traits.push(k); L.bond(g, p, by, 6); note(g, `${by.name} has taught ${p.name} ${what}.`, 'won'); L.post(g, { kind: 'news', title: `${p.name} has learned something`, text: next(g, 'lesson', [`${by.name} has been teaching ${p.name} ${what}, whenever they’ve both been in. ${end}.`, `It’s taken a few days, but ${p.name} has got the hang of it. ${by.name} has been going over ${what} with ${him(p)} in the classroom. ${end}.`]), art: 'classroom', who: [p.id, by.id], sound: 'good' }); return true; }
  return false;
}

/* ---- Ideas. Somebody asks for something, because of what's happened or how many of them there are now */
const had = (g, ...k) => k.some(q => g.had?.[q] !== undefined);
// Who somebody would sit and think about: the one they're grieving for, or else the last one to die that they ever knew
const misses = (g, p) => p.grief?.name || g.people.filter(o => o.dead && o.dead.t >= (p.from || 0)).at(-1)?.name || '', teaches = p => Object.keys(LEARN).find(k => has(p, k)) || '';
const lot = g => (g.meat || []).reduce((s, m) => s + m.n, 0) >= 12, houses = g => !!g.zone && world.near.some(b => b.kind === 'home' && enclosed(g, b.id) && b.id !== g.base.id && !g.held.some(o => o.id === b.id && (o.job || o.work)));
const WHEN = {
  garden: g => day(g.t) >= 4 && !!g.zone, wash: g => had(g, 'sick') || day(g.t) >= 9, remember: g => up(g).some(p => misses(g, p)), cells: g => had(g, 'fight', 'thief', 'row'), local: g => day(g.t) >= 6, market: g => had(g, 'swap'), radioroom: g => !!g.kit.radio,
  homes: () => true, canteen: () => true, classroom: g => up(g).some(teaches), meeting: () => true, snares: g => had(g, 'game') && !!traps(g), butcher: g => (g.bagged || 0) >= 12, smokehouse: g => !!g.spoiled || lot(g)
}, FIRST = ['remember', 'cells', 'smokehouse', 'butcher', 'snares', 'radioroom', 'market', 'local', 'garden', 'wash', 'homes', 'canteen', 'meeting', 'classroom'];
export const ripe = g => FIRST.filter(k => !g.can?.[k] && stage(g) >= ASKED[k].at && WHEN[k](g)), locked = g => Object.keys(ASKED).filter(k => !g.can?.[k]).length;
function idea(g, h) {
  g.ideaAt ??= 3 * DAY + 10 * H; if (g.t < g.ideaAt || !lull(g) || g.ask || g.deed || g.event || g.post?.length || g.still || h < 9 || h > 19 || !g.held.length) return false; const w = up(g), k = ripe(g)[0]; if (w.length < 2 || !k) return false;
  g.ideaAt = g.t + (stage(g) >= 2 ? 1.1 : 1.6) * DAY + R(g) * 8 * H; demand(g, 'idea', null, { k, p: asker(g, k, w).id }); return true;
}
const asker = (g, k, w) => { const s = { garden: 'scavenge', wash: 'heal', cells: 'fight', butcher: 'fight', smokehouse: 'build', snares: 'scavenge', market: 'scavenge', radioroom: 'build', canteen: 'heal', classroom: 'heal' }[k], a = k === 'remember' ? w.find(p => p.grief) || w.find(p => misses(g, p)) : k === 'classroom' ? w.find(teaches) : null; return a || w.find(p => p.skill === s) || w[Math.floor(R(g) * w.length)]; };
// The ones that aren't just heavy. What goes wrong with each of them, and what they'd do about it. `quiet` is anything that can be put right without banging
const HITCH = {
  hens: { push: 'Pick the coop up and keep going', fix: p => `${p.name} wedges the coop shut with ${his(p)} foot and starts tying it up.`, says: (p, st) => [['road', `The coop tipped over at the kerb on ${st}, and every hen in it is screaming. ${p.name} is trying to get it the right way up.`], `One end of the coop’s come open on ${st}. ${p.name} has got a hand over the gap, and the hens are going mad.`] },
  bikes: { push: 'Push them the rest of the way', take: 'They take a bike each, and hold on to the other ones.', says: (p, st) => [['two', `The chain’s come off one of the bikes on ${st}. “Give me a minute,” says ${p.name}. It’s going to take more than a minute.`], ['alone', `The chain’s come off one of the bikes on ${st}. ${p.name} is trying to get it back on, and to stop the others falling over.`], `One of the bikes has gone over on ${st}, and it’s bent the front wheel. ${p.name} is trying to push it straight.`] },
  kennels: { quiet: true, push: 'Pull them along', take: 'They hold the leads short, and keep walking.', sort: 'Wait till they settle down', fix: p => `${p.name} crouches down and talks to them quietly.`, says: (p, st) => [`One of the dogs has slipped its lead on ${st}, and it won’t let ${p.name} get near it.`, `The dogs have stopped on ${st}. They can smell something, and they won’t go any further.`, ['two', `The dogs have wound their leads round everybody’s legs on ${st}, and one of them won’t stop barking.`], ['alone', `The dogs have wound their leads round ${p.name}’s legs on ${st}, and one of them won’t stop barking.`]] },
  archery: { quiet: true, fix: p => `${p.name} kneels down and starts tying the boxes up again.`, says: (p, st) => [`One of the boxes has split on ${st}, and there are arrows all over the ground.`, `The string’s come off on ${st}, and ${p.name} has dropped half the bows.`] },
  library: { quiet: true, fix: p => `${p.name} kneels down and starts tying the boxes up again.`, says: (p, st) => [`The bottom’s gone out of one of the boxes on ${st}, and there are books all over the ground.`, ['two', `${p.name} has to stop. They’re on ${st} with the books, and everybody’s arms have gone.`]] },
  lab: { quiet: true, fix: p => `${p.name} kneels down and starts packing it all in again.`, says: (p, st) => [`The bottom’s gone out of one of the boxes on ${st}, and there’s broken glass all over the ground.`, `One of the boxes has tipped over on ${st}. ${p.name} is standing completely still, listening.`] },
  growroom: { quiet: true, fix: p => `${p.name} kneels down and starts winding the cables up again.`, says: (p, st) => [`One of the lamps has come off the top on ${st} and smashed. ${p.name} is standing completely still, listening.`, `The cables have come loose on ${st}, and they’re dragging along the ground. ${p.name} has just tripped over one.`] }
};
export const START = {
  // Half way home with something enormous. What goes wrong depends on what it is, and how many of them have got hold of it
  stuck(g, r, c) {
    const F = FOUND[r.haul], w = party(g, r), p = pick(g, w), it = F.many ? 'them' : 'it', st = c.st, f = c.f || [], k = r.haul;
    const own_ = HITCH[k]?.says(p, st);
    return { ...c, p: p.id, text: next(g, 'stuck' + (own_ ? k : ''), own_ || [['two', `They’ve got ${F.the} as far as ${st}, and they’ve had to put ${it} down. “Give me a minute,” says ${p.name}. It’s going to take more than a minute.`], ['two', `${p.name} has to stop. They’re on ${st} with ${F.the}, and everybody’s arms have gone.`], ['alone', `${p.name} has got ${F.the} as far as ${st}, and has had to put ${it} down. ${He(p)} can’t feel ${his(p)} hands.`], ['road', `They hit the kerb on ${st}, and ${F.the} went over. It made a terrible noise. ${p.name} is standing completely still, listening.`], `It’s slipped, on ${st}, and one corner of it’s come down hard. ${p.name} is standing completely still, listening.`].map(t => F.many && typeof t === 'string' ? `Something’s come loose, on ${st}, and ${p.name} has only just stopped the whole lot going over.` : t), f) };
  }
}, BEGIN = {
  // What they say is only ever about something that's really there: an empty house, a barricade, meat that hasn't been eaten yet
  idea(g, _, { k, p, f = [] }) {
    const q = member(g, p), far = g.lasthunt?.away > 500, dead = misses(g, q), here_ = [...f, ...(empties(g, k).length ? ['empty'] : []), ...(houses(g) ? ['houses'] : []), ...(lot(g) ? ['meat'] : []), ...(far ? ['trek'] : []), ...(dead ? ['dead'] : []), ...(k === 'classroom' ? [teaches(q) || 'none'] : [])];
    return { k, p, title: ASKED[k].title, art: JOB[k][3], who: [p], text: put(next(g, 'idea' + k, ASKED[k].says, here_), { p: q, n: count(living(g).length), dead: dead || 'them', park: far ? g.lasthunt.name : 'the park' }) };
  }
};
export const CHOICE = {
  idea(g, _, { k }) {
    const n = empties(g, k).length, rest = g.held.filter(b => !b.job && !b.work), q = k === 'snares' && traps(g); return [
      { label: 'Pick somewhere for it', cost: `${n ? `${n === 1 ? 'There’s one empty building that’d do, and it’d take up all of it' : `There are ${count(n)} empty buildings that’d do. It’d take up a whole one`}` : rest.length ? k === 'garden' ? 'None of our empty places have got any ground with them' : 'None of our empty places are right for it' : 'There’s nowhere empty at the moment'}${q ? `. The snares would be in ${called(q)}` : ''}`, act: () => { unlock(g, k); g.placing = k; return ''; } },
      { label: 'Not now', cost: 'You can always do it later', act: () => { unlock(g, k); return 'It’s on the list. You can choose it for any empty building that’s right for it, whenever there’s one to spare.'; } }];
  },
  stuck(g, r, c) {
    const w = party(g, r), p = member(g, c.p) || w[0], F = FOUND[r.haul]; if (!r.haul || !p) return [{ label: 'Go on', act: () => '' }]; const q = w.find(o => o !== p), k = r.haul, [x, y] = [c.x, c.y], them = F.many ? 'them' : 'it', f = c.f || [], by = w.map(o => o.id), X = HITCH[k] || {}, solo = !q, near = S.around(g, x, y, 140), risk = clamp(.12 + near.length * .03 + (dark(g.t) ? .12 : 0) + (day(g.t) * .004), .1, .5), They = solo ? `${p.name} has` : 'They’ve';
    const push = X.push || `Pick ${them} up and keep going`;
    return [
      { label: X.sort || 'Sort it out here', cost: X.quiet ? 'Twenty minutes, out in the open' : 'Twenty minutes, and it’s loud', by, risk, beats: [X.fix ? X.fix(p) : `${p.name} gets the ropes back round ${F.the}. ${F.many ? 'They scrape' : 'It scrapes'} on the ground every time ${F.many ? 'they move' : 'it moves'}.`, q ? `${q.name} stands a bit further up and keeps a lookout.` : `There’s nobody to keep a lookout. ${He(p)} stops every so often and listens.`, near.length ? 'Something’s moving, further along.' : 'It’s taking longer than it should.'], act: hit => {
        r.wait += 20; S.hear(g, x, y, X.quiet ? 60 : 110, X.quiet ? .3 : .7); if (!hit) return `${They} got ${them} moving again, and nothing came.`; const o = pick(g, w), lot = S.around(g, x, y, 140).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 1);
        if (!lot.length) return `${They} got ${them} moving again. ${trapped(g, r, o, k)}`; const said = hurt(g, r, 'moving something heavy', [o]), k_ = w.find(a => a !== o && !a.dead) || (o.dead ? null : o); if (k_) S.fell(g, lot); return `${They} got ${them} moving again, but one of the dead had ${X.quiet ? 'come up behind' : 'heard'}, and it got hold of ${o.name}. ${said}${k_ ? ` ${k_ === o ? He(o) : k_.name} killed it.` : ''}`; } },
      { label: push, cost: `${solo ? `${He(p)}’ll` : 'They’ll'} be exhausted`, by, slow: true, beats: solo ? [k === 'kennels' ? `${p.name} holds the leads short, and keeps walking.` : `${p.name} takes a few steps, puts ${them} down, and picks ${them} up again.`, `${He(p)} has to stop every twenty metres.`] : [X.take ? X.take : w.length > 2 ? 'They all get hold of a side.' : 'They take an end each.', `They have to stop every fifty metres.`], act: () => { for (const o of w) o.tired = Math.min(97, o.tired + 24); r.wait += 12; return solo ? `${p.name} is still going, very slowly.` : 'They’re still going. Nobody’s got the breath to talk.'; } },
      { label: k === 'kennels' ? 'Tie them up here' : `Leave ${them} here`, cost: `Somebody can come back for ${them} another day`, act: () => { const at_ = shed(g, r), n = k === 'kennels' ? 0 : X.quiet || k === 'hens' ? 1 : 2, wall = f.includes('built') ? [`up to a railing on ${c.st}`, `down by a wall on ${c.st}`, `up against a wall on ${c.st}`][n] : f.includes('grass') ? [`up to a tree by ${c.st}`, `down under a tree by ${c.st}`, `under a tree by ${c.st}`][n] : [`up at the side of ${c.st}`, `down at the side of ${c.st}`, `over to the side of ${c.st}`][n]; return `${They} ${['tied', 'put', 'pushed'][n]} ${F.the} ${wall}${k === 'hens' ? ', and put some water in with them' : ''}. ${at_ ? `Somebody can come back for ${them}.` : ''}`.trim(); } }];
  }
};
// Nothing got hold of them. It's heavy, and it landed on somebody's hand
const trapped = (g, r, p, k) => { const had_ = p.wound, soft = HITCH[k]?.quiet; lose(g, p.id, 8 + Math.round(R(g) * 14), k === 'kennels' ? 'a bad fall' : 'moving something heavy'); g.hurts = p.id; if (p.dead) return soft ? `${p.name} fell, and didn’t get up again.` : `It came down on ${p.name}. ${He(p)} didn’t get up.`; if (!had_ && (!soft || k === 'growroom' || k === 'lab') && R(g) < .5) p.wound = true; return `${k === 'kennels' ? `One of the dogs pulled ${p.name} over, and ${he(p)} landed on ${his(p)} arm.` : k === 'growroom' || k === 'lab' ? `${p.name} cut ${his(p)} hand on some of the glass.` : soft ? `${p.name} has done something to ${his(p)} back, though.` : `It slipped, and came down on ${p.name}’s hand.`}${p.wound && !had_ ? ` ${He(p)}’s bleeding.` : ''}`; };
export const unlock = (g, k) => { (g.can ||= {})[k] ??= Math.floor(g.t); };

/* ---- The big things. One turns up every few days, at the back of somewhere, and it stays there till somebody comes for it */
export const find = (g, k, ...states) => (g.finds || []).find(f => f.k === k && (!states.length || states.includes(f.state)));
export function stash(g, z, s, pl, i) {                              // going into a building for the first time (raid.js). `i` is the furthest room from the door that'd have one in it, if there is one
  if (i === undefined || !g.hands || z.first || pl.been || z.rooms.length < 3 || g.t < (g.bigAt ??= 2.6 * DAY + R(g) * DAY) || Math.hypot(s.x - g.base.x, s.y - g.base.y) > 800 || g.errand?.id === s.id) return false;
  const lot = Object.keys(FOUND).filter(k => FOUND[k].where.includes(s.kind) && (!FOUND[k].only || FOUND[k].only.test(s.what || '')) && fits(s, k) && !(FOUND[k].tall > s.floors) && !find(g, k)); if (!lot.length) return false; const k = pick(g, lot); g.bigAt = g.t + (3.2 + R(g) * 2) * DAY; z.dead = z.dead.filter(q => q.room !== i); z.rooms[i].items.push({ id: z.next++, big: k }); if (FOUND[k].room) z.rooms[i].name = s.what === 'Church' ? 'Church hall' : FOUND[k].room; return true;
}
export const the = k => FOUND[k].the, parks = () => world.greens || [];
export const strength = w => w.reduce((s, p) => s + (has(p, 'strong') ? 2 : 1) * (p.hp < 35 ? .5 : 1), 0), able = (w, k) => strength(w) >= FOUND[k].need;
// They've seen it. From now on everybody knows where it is
export function spot(g, k, s) { if (find(g, k)) return; const at = spoken(s); (g.finds ||= []).push({ k, id: s.id, title: s.title, at, x: s.x, y: s.y, state: 'there', t: Math.floor(g.t) }); note(g, `We found ${FOUND[k].the} in ${at}.`, 'find'); }
// Whoever saw it never got out to say so, so nobody knows after all
export function unspot(g) { const t = Math.floor(g.t), f = (g.finds || []).filter(f => f.t === t && f.state === 'there'); if (!f.length) return; g.finds = g.finds.filter(q => !f.includes(q)); g.log = g.log.filter(l => !(Math.floor(l.t) === t && f.some(q => l.text === `We found ${FOUND[q.k].the} in ${q.at}.`))); }
// Where one of them is, in a sentence. It keeps the building's name for the map, and `at` for saying out loud
export const lying = f => f.state === 'there' && f.at || f.title;
export function lift(g, r, k) { const f = find(g, k); f.state = 'moving'; f.run = r.id; r.haul = k; r.mode = 'haul'; delete r.claim; for (const o of (g.places[f.id]?.kept?.rooms || [])) o[2] = o[2].filter(t => t.big !== k); }
export function pickup(g, r, k) { const f = find(g, k, 'street', 'there'); if (!f || !able(party(g, r), k)) { note(g, f ? `There weren’t enough of them to carry ${the(k)}.` : (o => o ? `${sentence(party(g, o).map(p => p.name))} had already picked ${FOUND[k].many ? 'them' : 'it'} up.` : find(g, k, 'home') ? `${Big(the(k))} ${FOUND[k].many ? 'are' : 'is'} already at home.` : `Somebody else had already moved ${the(k)}.`)(g.runs.find(q => q !== r && q.haul === k)), 'hurt'); g.toast = g.log.at(-1).text; return false; } lift(g, r, k); return true; }
export function shed(g, r, x, y) { const f = find(g, r.haul), [a, b] = x === undefined ? at(r) : [x, y]; f.state = 'street'; f.x = Math.round(a); f.y = Math.round(b); f.title = whereabouts(r, a, b); f.t = Math.floor(g.t); delete f.on; delete f.run; delete r.haul; r.mode = 'quiet'; return f; }
// 'Acre Lane', or 'the path in Brockwell Park'
const whereabouts = (r, x, y) => { const st = roadAt(r), q = /^the (path|footpath|road)$/.test(st) && lies(x, y); return q ? `${st} in ${called(q)}` : st; };
const at = r => { let run = 0; for (let i = 1; i < r.path.pts.length; i++) { const [a, b] = r.path.pts[i - 1], [c, d] = r.path.pts[i], l = Math.hypot(c - a, d - b); if (run + l >= r.d) { const k = l ? (r.d - run) / l : 0; return [a + (c - a) * k, b + (d - b) * k]; } run += l; } return r.path.pts.at(-1); };
// A minute on the road with it. You can hear it coming, and it takes everybody who started
export function heave(g, r) {
  const w = party(g, r), F = FOUND[r.haul]; { const f = find(g, r.haul); if (f) { const [a, b] = at(r); f.x = Math.round(a); f.y = Math.round(b); if (g.t % 3 === 0) f.on = whereabouts(r, a, b); } } if (!able(w, r.haul)) { const f = shed(g, r); note(g, `There weren’t enough of them left to carry ${F.the}. ${F.many ? 'They’re' : 'It’s'} on ${f.title}.`, 'hurt'); g.toast = g.log.at(-1).text; return true; }
  const [x, y] = at(r); if (g.t % 6 === 0) S.hear(g, x, y, 62, .3); if (!r.stuck && r.d > r.path.len * (.3 + (r.id % 5) * .08) && r.path.len > 120) { r.stuck = true; if (R(g) < .75) { demand(g, 'stuck', r, { st: roadAt(r), x, y }); return true; } } return false;
}
// What you can't do with a piano
export const laden = (g, r, list) => { const F = FOUND[r.haul]; return [...list.filter(o => !/^(Push through|Slip past|Run\b|Climb|Use the back door|Lose them)/.test(o.label)), { label: `Leave ${F.many ? 'them' : 'it'} and run`, cost: `Somebody can come back for ${F.many ? 'them' : 'it'}`, by: r.who, risk: .07, beats: r.who.length > 1 ? [`They let go of ${F.the} and run.`, 'Nobody looks back for a long way.'] : [`${member(g, r.who[0]).name} lets go of ${F.the} and runs.`, `${He(member(g, r.who[0]))} doesn’t look back for a long way.`], act: hit => { shed(g, r); back(g, r); const lone = r.who.length < 2 && member(g, r.who[0]), They = lone ? `${lone.name} has` : 'They’ve'; return hit ? `${They} left ${F.the} behind. ${hurt(g, r, 'running from a crowd')}` : `${They} left ${F.the} behind, and got away. ${lone ? `${He(lone)}’s on ${his(lone)}` : 'They’re on their'} way home.`; } }]; };
export function landed(g, r) { const f = find(g, r.haul), who = r.who.length > 1 ? 'They' : member(g, r.who[0]).name; f.state = 'home'; delete f.run; mark(g, 'haul' + r.haul, 7, `${who} got ${the(r.haul)} home`, 3); note(g, `${who} got ${FOUND[r.haul].the} home.`, 'won'); L.post(g, { kind: 'hauled', k: r.haul, who: [...r.who], hurt: r.hurt || 0, bag: Object.fromEntries(Object.entries(r.bag).filter(([, n]) => n >= 1).map(([k, n]) => [k, Math.floor(n)])) }); }
// Somebody died, or they were called off: nothing's ever just gone
function trail(g) { for (const f of g.finds || []) if (f.state === 'moving' && !g.runs.some(r => r.haul === f.k || r.pups && f.k === 'kennels')) { f.state = 'street'; delete f.run; if (f.on) f.title = f.on; delete f.on; } }
export const fetchable = g => (g.finds || []).filter(f => (f.state === 'there' && !held(g, f.id) || f.state === 'street') && Math.hypot(f.x - g.base.x, f.y - g.base.y) < 1200);
