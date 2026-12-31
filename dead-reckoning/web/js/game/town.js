// What it's turning into: a few people in a house, or a town. George: "a ragtag group of survivors has different needs than a growing
// town", "new ones unlocking through events as you get more people", and "you’re searching a building and then you stumble upon arcade
// cabinets, pinball machines and a generator to power them. Someone suggests taking them home. It’s long and difficult and risky."
// uses.js is the list. This is how they come about, what they do, and getting the big things home. No screen in here.
import * as Wa from './ways.js';
import { rotten } from './siege.js';
import { R, asleep, back, dark, day, demand, heat, home, hour, hurt, living, lull, member, note, party, pick, sentence, spend } from './sim.js';
import { ASKED, FOUND } from './uses.js';
import { BASIC, JOB, all, doing, fine, fits, having, held, tiny, world } from './hold.js';
import { TRAIT, has } from './people.js';
import { mark } from './morale.js';
import { streetAt } from '../streets.js';
import * as L from './lives.js';
import * as S from './strays.js';
import { bound, named } from './dead.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], count = n => COUNT[n] || String(n), Big = t => t[0].toUpperCase() + t.slice(1), low = t => t[0].toLowerCase() + t.slice(1);
const next = (g, key, list) => { const n = (g.told ||= {})[key] ??= Math.floor(R(g) * list.length); g.told[key] = n + 1; return list[n % list.length]; }, up = g => home(g).filter(p => !asleep(g, p) && !p.shut && !p.sick && p.hp > 25);

/* ---- How big it's got. It never goes back down: they don't forget what they've had */
export const STAGE = ['Getting by', 'A household', 'A street', 'A village', 'A town'], NEED = [null, [5, 3], [9, 5], [14, 9], [20, 14]];
export const size = g => { const n = living(g).length, b = all(g).length; let s = 0; while (s < 4 && n >= NEED[s + 1][0] && b >= NEED[s + 1][1]) s++; return s; }, stage = g => g.grew || 0;
const GREW = [null,
  (n, b) => `There are ${count(n)} of us now, in ${count(b)} buildings. People have started asking for more than a tin and somewhere to lie down. They’ll have ideas for the empty houses.`,
  (n, b) => `${Big(count(n))} people, and ${count(b)} buildings. There’s somebody in the road at most times of the day, and not everybody knows everybody any more. People want their own space, and somewhere to go in the evening.`,
  (n, b) => `${Big(count(n))} people live here now. Somebody’s painted the names of the streets back on the walls. With this many, things need organising, and people are asking who decides.`,
  (n, b) => `${n} people and ${b} buildings. New people coming in through the barricades ask where the shops are, and there’s an answer.`];
export function grow(g) {
  const s = size(g); if (s <= stage(g)) return false; g.grew = s; const n = living(g).length, b = all(g).length; mark(g, 'grew', 6, `It’s turning into ${low(STAGE[s])}`, 4); note(g, `${STAGE[s]} now: ${n} people, and ${b} buildings.`, 'won');
  g.ideaAt = Math.min(g.ideaAt ?? 1e9, g.t + 5 * H); L.post(g, { kind: 'news', title: STAGE[s], text: GREW[s](n, b), art: 'grown' + s, who: home(g).slice(0, 4).map(p => p.id), sound: 'good' }); return true;
}
// For the top of the Places page: what it is now, and what the next one takes
export function standing(g) { const s = stage(g), q = NEED[s + 1]; return { name: STAGE[s], s, next: q ? `${STAGE[s + 1]} is ${q[0]} people and ${q[1]} buildings. We’ve got ${living(g).length} and ${all(g).length}.` : '' }; }

/* ---- What can be made of a place. The basics always, whatever people have thought of, and whatever's been found and brought home */
export const spare = (g, k) => (g.finds || []).filter(f => f.k === k && f.state === 'home').length - all(g).filter(b => (b.work?.job || b.job) === k).length - (g.lost || []).filter(b => b.job === k).length;
export const waiting = g => [...new Set((g.finds || []).map(f => f.k))].filter(k => spare(g, k) > 0);
export function kinds(g, b) { const now = b.work?.job || b.job, ok = k => fits(b, k) || k === now || k === b.job; return (b === g.base ? BASIC : [...BASIC, ...Object.keys(ASKED).filter(k => g.can?.[k]), ...Object.keys(FOUND).filter(k => k === now || k === b.job || spare(g, k) > 0)]).filter(ok); }
export const empties = (g, k) => g.held.filter(b => !b.job && !b.work && fits(b, k)).sort((a, b) => fine(b, k) - fine(a, k) || Math.hypot(a.x - g.base.x, a.y - g.base.y) - Math.hypot(b.x - g.base.x, b.y - g.base.y));

/* ---- What they do. Everything that's worth something in the evening counts, and each one after the first counts for less */
const FUN = { local: 7, arcade: 7, cinema: 7, brewery: 5, musicroom: 6, library: 4, railway: 4, broadcast: 5, boxinggym: 3 }, POWER = ['arcade', 'cinema', 'growroom'];
export const powered = k => POWER.includes(k), grown = (g, b) => b.job !== 'garden' || g.t - (b.since ?? 0) >= 5 * DAY;
export const fun = g => { const a = Object.entries(FUN).map(([k, n]) => [n * Math.min(1.3, doing(g, k)), k]).filter(q => q[0] > 0).sort((x, y) => y[0] - x[0]); return { n: Math.min(17, a.reduce((s, [v], i) => s + v * [1, .6, .4, .25, .15][Math.min(i, 4)], 0)), list: a.map(q => q[1]) }; };
// Reasons for how they feel (lives.js). A house can manage without any of this. A village can't
export function feels(g, p) {
  const out = [], f = fun(g), s = stage(g), d = day(g.t); if (f.n) out.push([f.n, f.list.length > 2 ? `The ${JOB[f.list[0]][0].toLowerCase()}, the ${JOB[f.list[1]][0].toLowerCase()} and the rest` : `The ${f.list.map(k => JOB[k][0].toLowerCase()).join(' and the ')}`]); else if (s >= 1 && d >= 7) out.push([-2 - 2 * Math.min(s, 3), 'Nothing to do in the evenings']);
  if (p.lives) out.push([6, 'Their own front door']); else if (s >= 2 && !having(g, 'homes').length) out.push([-3 - s, 'Never on their own']);
  if (doing(g, 'wash')) out.push([Math.round(4 * Math.min(1, doing(g, 'wash'))), 'Hot water']); if (doing(g, 'canteen')) out.push([3, 'Eating together']); if (doing(g, 'meeting')) out.push([2, 'Having a say']); else if (s >= 3) out.push([-5, 'Nobody’s in charge']); return out;
}
const less = (g, k, v) => 1 - v * Math.min(1, doing(g, k));      // how much of something bad is left
export const ills = g => less(g, 'wash', .5) * rotten(g), rows = g => less(g, 'meeting', .5) * less(g, 'boxinggym', .25), crimes = g => less(g, 'cells', .5) * less(g, 'meeting', .3), nerves = g => less(g, 'meeting', .3), padded = g => less(g, 'sewing', .22), punch = g => 1 + .2 * doing(g, 'forge') + .15 * doing(g, 'boxinggym'), wheels = g => Math.min(1.5, doing(g, 'bikes'));
export const canteen = g => doing(g, 'canteen') >= 1;
// Somewhere to put whoever started it, till they've had a night to think about it
export const locks = (g, p) => doing(g, 'cells') ? [{ label: `Lock ${p.name} up till tomorrow`, cost: 'Everybody else will feel safer', act: () => { p.shut = { why: 'cells', until: (Math.floor(g.t / DAY) + 1) * DAY + 8 * H }; p.task = 'apart'; p.held = true; p.mood = clamp((p.mood ?? 50) - 6, 0, 100); for (const o of home(g)) if (o !== p) o.mood = clamp((o.mood ?? 50) + 4, 0, 100); return `${p.name} went without any fuss. There’s a mattress in there, and a bucket. Somebody will let ${p.name} out in the morning.`; } }] : [];
export const callers = g => (1 + 1.6 * doing(g, 'broadcast')) * Wa.callers(g), dealers = g => .14 + .24 * doing(g, 'market'), bargain = g => .8 + .22 * Math.min(1.3, doing(g, 'market')) + .12 * Math.min(1, doing(g, 'brewery')) + .1 * Math.min(1, doing(g, 'smokehouse'));
export const barks = g => having(g, 'kennels').length > 0;
// Everything that's worth having in the evening can be heard from the street, and a generator can be heard from the next one
const LOUD = { broadcast: .05, arcade: .08, cinema: .08, growroom: .05, musicroom: .06, local: .05, brewery: .03 };
export const din = g => all(g).filter(b => LOUD[b.job] && !b.off && !b.work).map(b => [b, LOUD[b.job]]), noisy = k => (LOUD[k] || 0) >= .05;

/* ---- Every hour, from lives.js */
export function hourly(g, h) {
  power(g); if (doing(g, 'remember')) for (const p of living(g)) if (p.grief) p.grief.until -= H * Math.min(1, doing(g, 'remember'));
  if (h === 20) for (const [b, v] of din(g)) heat(g, b.x, b.y, v);
  if (h === 21) house(g); if (h === 6) morning(g); if (h >= 8 && h <= 20) { if (!grow(g)) idea(g, h); } trail(g);
}
// The generators. One fuel lasts two days
function power(g) { for (const b of all(g)) if (POWER.includes(b.job) && !b.quiet) { if (b.fed > g.t) continue; const j = JOB[b.job][0].toLowerCase(); if (g.stock.fuel >= 1) { spend(g, 'fuel', 1); b.fed = g.t + 2 * DAY; if (b.off) { delete b.off; note(g, `The ${j}’s running again.`, 'won'); g.toast = g.log.at(-1).text; } } else if (!b.off) { b.off = true; note(g, `The ${j} has stopped. There’s no fuel for the generator.`, 'hurt'); g.toast = g.log.at(-1).text; } } }
export function quiet(g, b) { b.quiet = !b.quiet; if (b.quiet) b.off = true; else { delete b.off; delete b.fed; power(g); } }      // turned off, to save the fuel
// Whose front door is whose. The ones who get on live together
function house(g) {
  const n = having(g, 'homes'); let left = n.map(b => [b, fine(b, 'homes') ? 3 : 2]); const w = living(g); for (const p of w) if (p.lives && !left.some(([b]) => b.id === p.lives)) delete p.lives;
  for (const q of left) { const in_ = w.filter(p => p.lives === q[0].id); for (const p of in_.slice(q[1])) delete p.lives; while (w.filter(p => p.lives === q[0].id).length < q[1]) { const here = w.filter(p => p.lives === q[0].id), free = w.filter(p => !p.lives && !p.shut); if (!free.length) break; free.sort((a, b) => (here.length ? L.tie(g, here[0], b) - L.tie(g, here[0], a) : 0) || a.id - b.id)[0].lives = q[0].id; } }
}
const LEARN = { streets: 'the back streets', steady: 'keeping calm when it goes wrong', quick: 'how to move, and when to run' };
function morning(g) {
  const got = [], add = (k, n, from) => { if (n > 0) { g.stock[k] += n; got.push(`${n} ${k} from the ${from}`); } }, ripe = having(g, 'garden').filter(b => grown(g, b)), all_ = having(g, 'garden');
  if (ripe.length) add('food', Math.max(1, Math.round(4 * doing(g, 'garden') * ripe.length / all_.length)), ripe.length > 1 ? 'veg gardens' : 'veg garden'); add('food', Math.round(4.6 * doing(g, 'hens')), 'hens'); add('food', Math.round(6.4 * doing(g, 'growroom')), 'grow room');
  if (doing(g, 'lab')) { g.brew = (g.brew || 0) + .5 * doing(g, 'lab'); const n = Math.floor(g.brew + 1e-6); if (n) { g.brew -= n; add('medicine', n, 'laboratory'); } } if (got.length) note(g, `${Big(sentence(got))}.`);
  { const n = 1.2 * Math.min(1, doing(g, 'canteen')) + .7 * Math.min(1, doing(g, 'musicroom')), ring = 5 * Math.min(1, doing(g, 'boxinggym')), w = n || ring ? home(g).filter(p => !p.shut) : []; for (const a of w) for (const b of w) if (a.id < b.id) { const t = L.tie(g, a, b); if (t < 45) L.bond(g, a, b, n + (t < 15 ? ring : 0)); } }
  if (doing(g, 'radioroom') && g.dead) { const lot = g.dead.filter(q => q.n >= S.HORDE && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 950), n = Math.ceil(lot.length * (doing(g, 'radioroom') >= 1 ? 1 : .5)); for (const q of lot.sort((a, b) => Math.hypot(a.x - g.base.x, a.y - g.base.y) - Math.hypot(b.x - g.base.x, b.y - g.base.y)).slice(0, n)) { q.name ||= named(g, q); q.first ??= g.t; q.saw = [Math.round(q.x), Math.round(q.y), Math.floor(g.t), q.n, bound(g, q)]; } if (n) note(g, n > 1 ? `There are ${count(n)} hordes nearby. Somebody on the radio had seen them.` : 'There’s one horde nearby. Somebody on the radio had seen it.'); }
  if (doing(g, 'classroom')) { g.lesson = (g.lesson || 0) + (doing(g, 'classroom') >= 1 ? 1 / 3 : 1 / 5) * (1 + .5 * Math.min(1, doing(g, 'library'))); if (g.lesson >= 1 - 1e-6 && lesson(g)) g.lesson = 0; }
}
function lesson(g) {
  const w = up(g).length > 1 ? up(g) : home(g).filter(p => !p.shut); for (const k of ['streets', 'steady', 'quick']) { const p = w.filter(q => !has(q, k) && q.traits.length < 4 && !(k === 'steady' && has(q, 'clumsy'))).sort((a, b) => a.traits.length - b.traits.length || a.id - b.id)[0], by = w.find(q => q !== p && has(q, k)) || w.find(q => q !== p); if (!p || !by) continue;
    p.traits.push(k); L.bond(g, p, by, 6); note(g, `${by.name} has taught ${p.name} ${LEARN[k]}.`, 'won'); L.post(g, { kind: 'news', title: `${p.name} has learned something`, text: next(g, 'lesson', [`${by.name} has been teaching ${p.name} ${LEARN[k]}, an hour every morning. From now on: ${TRAIT[k][1]}.`, `It’s taken a few days, but ${p.name} has got the hang of it. ${by.name} has been going over ${LEARN[k]} with anybody who’d listen. From now on: ${TRAIT[k][1]}.`]), art: 'classroom', who: [p.id, by.id], sound: 'good' }); return true; }
  return false;
}

/* ---- Ideas. Somebody asks for something, because of what's happened or how many of them there are now */
const had = (g, ...k) => k.some(q => g.had?.[q] !== undefined);
const WHEN = {
  garden: g => day(g.t) >= 4 && !!g.zone, wash: g => had(g, 'sick') || day(g.t) >= 9, remember: g => g.people.some(p => p.dead), cells: g => had(g, 'fight', 'thief', 'row'), local: g => day(g.t) >= 6, market: g => had(g, 'swap'), radioroom: g => !!g.kit.radio,
  homes: () => true, canteen: () => true, classroom: () => true, meeting: () => true, snares: g => had(g, 'game'), butcher: g => (g.bagged || 0) >= 12, smokehouse: g => !!g.spoiled || (g.meat || []).reduce((s, m) => s + m.n, 0) >= 12
}, FIRST = ['remember', 'cells', 'smokehouse', 'butcher', 'snares', 'radioroom', 'market', 'local', 'garden', 'wash', 'homes', 'canteen', 'meeting', 'classroom'];
export const ripe = g => FIRST.filter(k => !g.can?.[k] && stage(g) >= ASKED[k].at && WHEN[k](g)), locked = g => Object.keys(ASKED).filter(k => !g.can?.[k]).length;
function idea(g, h) {
  g.ideaAt ??= 3 * DAY + 10 * H; if (g.t < g.ideaAt || !lull(g) || g.ask || g.deed || g.event || g.post?.length || g.still || h < 9 || h > 19 || !g.held.length) return false; const w = up(g), k = ripe(g)[0]; if (w.length < 2 || !k) return false;
  g.ideaAt = g.t + (stage(g) >= 2 ? 1.1 : 1.6) * DAY + R(g) * 8 * H; demand(g, 'idea', null, { k, p: asker(g, k, w).id }); return true;
}
const asker = (g, k, w) => { const s = { garden: 'scavenge', wash: 'heal', cells: 'fight', butcher: 'fight', smokehouse: 'build', snares: 'scavenge', market: 'scavenge', radioroom: 'build', canteen: 'heal', classroom: 'heal' }[k], a = k === 'remember' ? w.find(p => p.grief) : null; return a || w.find(p => p.skill === s) || w[Math.floor(R(g) * w.length)]; };
const parkname = g => { const q = [...parks()].sort((a, b) => a.away - b.away)[0]; return q?.name || 'the park'; };
export const START = {
  // Half way home with something enormous
  stuck(g, r, c) { const F = FOUND[r.haul], w = party(g, r), p = pick(g, w), them = F.many ? 'them' : 'it'; return { ...c, p: p.id, text: next(g, 'stuck', [`They’ve got ${F.the} as far as ${c.st}, and a wheel’s come off the trolley. “Give me a minute,” says ${p.name}. It’s going to take more than a minute.`, `${p.name} has to stop. They’re on ${c.st} with ${F.the}, and everybody’s arms have gone. They’re in the middle of the road, and there’s nowhere to hide ${them}.`, `They hit the kerb on ${c.st}, and ${F.the} went over. It made a terrible noise. ${p.name} is standing completely still, listening.`]) }; }
}, BEGIN = {
  idea(g, _, { k, p }) { const q = member(g, p), dead = g.people.filter(o => o.dead).at(-1); return { k, p, title: ASKED[k].title, art: JOB[k][3], who: [p], text: next(g, 'idea' + k, ASKED[k].says).replaceAll('{p}', q.name).replaceAll('{n}', count(living(g).length)).replaceAll('{dead}', dead?.name || 'them').replaceAll('{park}', parkname(g)) }; }
};
export const CHOICE = {
  idea(g, _, { k }) {
    const n = empties(g, k).length; return [
      { label: 'Pick somewhere for it', cost: n ? `${n === 1 ? 'There’s one empty building' : `There are ${n} empty buildings`}. It’d take up a whole one` : g.held.some(b => !b.job && !b.work && tiny(b)) ? 'The only empty places we’ve got are too small for it' : 'There’s nowhere empty at the moment', act: () => { unlock(g, k); g.placing = k; return ''; } },
      { label: 'Not now', cost: 'You can always do it later', act: () => { unlock(g, k); return `It’s on the list. You can choose it for any empty building, whenever there’s one to spare.`; } }];
  },
  stuck(g, r, c) {
    const w = party(g, r), p = member(g, c.p) || w[0], F = FOUND[r.haul]; if (!r.haul || !p) return [{ label: 'Go on', act: () => '' }]; const q = w.find(o => o !== p), [x, y] = [c.x, c.y], them = F.many ? 'them' : 'it', risk = clamp(.12 + S.around(g, x, y, 140).length * .03 + (dark(g.t) ? .12 : 0) + (day(g.t) * .004), .1, .5);
    return [
      { label: 'Sort it out here', cost: 'Twenty minutes, and it’s loud', by: w.map(o => o.id), risk, beats: [`${p.name} kneels down in the road and starts banging.`, `${q ? `${q.name} stands` : 'Nobody’s there to stand'} at the corner and keep${q ? 's' : ''} a lookout.`, 'Something’s moving, further up the road.'], act: hit => { r.wait += 20; S.hear(g, x, y, 110, .7); if (hit) { const o = pick(g, w); return `They got ${them} moving again, but one of them had come out from between the cars. ${hurt(g, r, 'moving something heavy', [o])}`; } return `They got ${them} moving again, and nothing came.`; } },
      { label: `Carry ${them} the rest of the way`, cost: 'They’ll be exhausted', by: w.map(o => o.id), slow: true, beats: ['They take a corner each.', `They have to put ${them} down every fifty metres.`], act: () => { for (const o of w) o.tired = Math.min(97, o.tired + 24); r.wait += 12; return `They’re still going. Nobody’s got the breath to talk.`; } },
      { label: `Leave ${them} here`, cost: `Somebody can come back for ${them} another day`, act: () => { shed(g, r); return `They’ve pushed ${F.the} up against a wall on ${c.st}, with a sheet over the top. Somebody can come back for ${them}.`; } }];
  }
};
export const unlock = (g, k) => { (g.can ||= {})[k] ??= Math.floor(g.t); };

/* ---- The big things. One turns up every few days, at the back of somewhere, and it stays there till somebody comes for it */
export const find = (g, k, ...states) => (g.finds || []).find(f => f.k === k && (!states.length || states.includes(f.state)));
export function stash(g, z, s, pl, i) {                              // going into a building for the first time (raid.js). `i` is the furthest room from the door
  if (!g.hands || z.first || pl.been || z.rooms.length < 3 || g.t < (g.bigAt ??= 2.6 * DAY + R(g) * DAY) || Math.hypot(s.x - g.base.x, s.y - g.base.y) > 800 || g.errand?.id === s.id) return false;
  const lot = Object.keys(FOUND).filter(k => FOUND[k].where.includes(s.kind) && fits(s, k) && !(FOUND[k].tall > s.floors) && !find(g, k)); if (!lot.length) return false; const k = pick(g, lot); g.bigAt = g.t + (3.2 + R(g) * 2) * DAY; z.dead = z.dead.filter(q => q.room !== i); z.rooms[i].items.push({ id: z.next++, big: k }); return true;
}
export const the = k => FOUND[k].the, parks = () => world.greens || [];
export const strength = w => w.reduce((s, p) => s + (has(p, 'strong') ? 2 : 1) * (p.hp < 35 ? .5 : 1), 0), able = (w, k) => strength(w) >= FOUND[k].need;
// They've seen it. From now on everybody knows where it is
export function spot(g, k, s) { if (find(g, k)) return; (g.finds ||= []).push({ k, id: s.id, title: s.title, x: s.x, y: s.y, state: 'there', t: Math.floor(g.t) }); note(g, `We found ${FOUND[k].the} in ${s.title}.`, 'find'); }
export function lift(g, r, k) { const f = find(g, k); f.state = 'moving'; f.run = r.id; r.haul = k; r.mode = 'haul'; delete r.claim; for (const o of (g.places[f.id]?.kept?.rooms || [])) o[2] = o[2].filter(t => t.big !== k); }
export function pickup(g, r, k) { const f = find(g, k, 'street'); if (!f || !able(party(g, r), k)) { note(g, f ? `There weren’t enough of them to carry ${the(k)}.` : `Somebody else had already moved ${the(k)}.`, 'hurt'); g.toast = g.log.at(-1).text; return false; } lift(g, r, k); return true; }
export function shed(g, r, x, y) { const f = find(g, r.haul), [a, b] = x === undefined ? at(r) : [x, y]; f.state = 'street'; f.x = Math.round(a); f.y = Math.round(b); f.title = streetAt(r.path, r.d) || 'the road'; f.t = Math.floor(g.t); delete f.run; delete r.haul; r.mode = 'quiet'; return f; }
const at = r => { let run = 0; for (let i = 1; i < r.path.pts.length; i++) { const [a, b] = r.path.pts[i - 1], [c, d] = r.path.pts[i], l = Math.hypot(c - a, d - b); if (run + l >= r.d) { const k = l ? (r.d - run) / l : 0; return [a + (c - a) * k, b + (d - b) * k]; } run += l; } return r.path.pts.at(-1); };
// A minute on the road with it. You can hear it coming, and it takes everybody who started
export function heave(g, r) {
  const w = party(g, r), F = FOUND[r.haul]; if (!able(w, r.haul)) { const f = shed(g, r); note(g, `There weren’t enough of them left to carry ${F.the}. ${F.many ? 'They’re' : 'It’s'} on ${f.title}.`, 'hurt'); g.toast = g.log.at(-1).text; return true; }
  const [x, y] = at(r); if (g.t % 6 === 0) S.hear(g, x, y, 62, .3); if (!r.stuck && r.d > r.path.len * (.3 + (r.id % 5) * .08) && r.path.len > 120) { r.stuck = true; if (R(g) < .75) { demand(g, 'stuck', r, { st: streetAt(r.path, r.d) || 'the road', x, y }); return true; } } return false;
}
// What you can't do with a piano
export const laden = (g, r, list) => { const F = FOUND[r.haul]; return [...list.filter(o => !/^(Push through|Slip past|Run\b|Climb|Use the back door)/.test(o.label)), { label: `Leave ${F.many ? 'them' : 'it'} and run`, cost: 'Somebody can come back for it', by: r.who, risk: .07, beats: [`They let go of ${F.the} and run.`, 'Nobody looks back till the end of the road.'], act: hit => { shed(g, r); back(g, r); return hit ? `They’ve left ${F.the} in the road. ${hurt(g, r, 'running from a crowd')}` : `They’ve left ${F.the} in the road, and got away. They’re on their way home.`; } }]; };
export function landed(g, r) { const f = find(g, r.haul); f.state = 'home'; delete f.run; mark(g, 'haul' + r.haul, 7, `They got ${the(r.haul)} home`, 3); note(g, `They got ${FOUND[r.haul].the} home.`, 'won'); L.post(g, { kind: 'hauled', k: r.haul, who: [...r.who], hurt: r.hurt || 0, bag: Object.fromEntries(Object.entries(r.bag).filter(([, n]) => n >= 1).map(([k, n]) => [k, Math.floor(n)])) }); }
// Somebody died, or they were called off: nothing's ever just gone
function trail(g) { for (const f of g.finds || []) if (f.state === 'moving' && !g.runs.some(r => r.haul === f.k)) f.state = 'street'; }
export const fetchable = g => (g.finds || []).filter(f => (f.state === 'there' && !held(g, f.id) || f.state === 'street') && Math.hypot(f.x - g.base.x, f.y - g.base.y) < 1200);
