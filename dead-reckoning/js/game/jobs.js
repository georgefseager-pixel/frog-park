// What needs doing, who's doing it, and if nobody is, why not. The player says what gets done. People sort out who between them,
// rest when they're worn out and go back to it, unless they've been asked for by name. No screen in here.
import { asleep, clock, dark, days, home, hour, living, LOOK, MAXBOARDS, member, note, out, roadAt, sentence, spend } from './sim.js';
import { all, called, spoken, house, inner, long, road, spread, unchecked, held, JOB, BOARD, fixes, line, next, on, pace, price1, quick, street, thrift, TOUGH, unfinished, wall } from './hold.js';
import { outside, rough } from './dead.js';
import { resting, till } from './morale.js';
import { the } from './town.js';
import { He, he, his } from './people.js';

export const DAWN = 6.5, DOWN = 20, DUSK = 19, SOUND = 10;          // when the tools come out and go away, when somebody goes up to the window, and how many boards make a decent front door
export const full = g => g.thick ? MAXBOARDS : SOUND, WORK = { wall: 'Barricades', board: 'Front door', boil: 'Boiling water', watch: 'Night watch', fit: 'Fitting out', sweep: 'Checking the houses', road: 'Clearing the road', rest: 'Rest' };
const EPS = .25, tools = g => g.late > g.t || hour(g.t) >= DAWN && hour(g.t) < DOWN, H = t => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t) % 60).padStart(2, '0')}`, round = t => H(Math.round(t / 10) * 10), lc = t => t[0].toLowerCase() + t.slice(1);

export function ready(g) {                                          // and saves from before there was a list
  g.order ||= ['board']; g.skip ||= []; if (g.still && typeof g.still === 'object') g.still = true; delete g.rota;
  for (const b of all(g)) if (b.work && b.work.cost === undefined) b.work.cost = 0; for (const p of g.people) delete p.set; return g;
}

/* The list, in the order it'll be done, and what's left of the materials by the time each one gets some */
export const place = (g, b) => b === g.base ? 'the spare room' : called(b);
export function jobs(g) {
  ready(g); const L = [], w = next(g), at = id => { const i = g.order.indexOf(id); return i < 0 ? 99 : i; };
  if (w) L.push({ id: 'wall', task: 'wall', name: 'Barricades', the: 'the barricades', max: 4, cost: fixes(g), w });
  for (const b of all(g)) {
    if (b.work) L.push({ id: 'fit' + b.id, task: 'fit', b, name: JOB[b.work.job][0], the: `the ${JOB[b.work.job][0].toLowerCase()}`, max: 2, cost: b.work.cost * (1 - b.work.made) });
    if (b.seal !== undefined) L.push({ id: 'shut' + b.id, task: 'fit', b, seal: true, name: b.title, the: `boarding up ${called(b)}`, max: 1, cost: BOARD * thrift(g) * (1 - b.seal) });
  }
  if (g.boards < full(g) - 2 || g.boards < full(g) - .05 && g.people.some(p => p.task === 'board')) L.push({ id: 'board', task: 'board', name: 'Front door', the: 'the front door', max: 1, cost: (full(g) - g.boards) * 1.5 * thrift(g) });
  if (g.zone || g.tidying) { const n = road(g).length; if (n) L.push({ id: 'road', task: 'road', name: 'Clear the road', the: 'the road', max: 3, cost: 0, n, dead: true }); }
  if (g.zone && !unfinished(g).length) { const h = house(g); if (h) L.push({ id: 'sweep', task: 'sweep', name: 'Check the houses', the: 'the houses', max: 2, cost: 0, h, n: unchecked(g).length }); }
  L.sort((a, b) => at(a.id) - at(b.id)); let left = g.stock.materials, before = null;
  for (const j of L) { if (g.skip.includes(j.id)) { j.hold = true; j.got = 0; continue; } j.got = Math.min(left, j.cost); j.dry = j.cost > .02 && j.got < Math.min(EPS, j.cost); if (j.dry && before && g.stock.materials > EPS) j.after = before; left = Math.max(0, left - j.cost); before = j; }
  return L;
}
export const find = (g, id) => jobs(g).find(j => j.id === id), hands = (g, id) => home(g).filter(p => !p.dead && p.doing === id && !asleep(g, p));
// The last thing you asked for gets the materials first, and somebody to do it even if they have to be taken off something else
export function first(g, id) { ready(g); g.now = id; g.order = [id, ...g.order.filter(o => o !== id)]; g.skip = g.skip.filter(o => o !== id); share(g); }
export function pause(g, id, on = !g.skip.includes(id)) { ready(g); g.skip = g.skip.filter(o => o !== id); if (on) { if (id === 'sweep') delete g.allout; g.skip.push(id); if (g.now === id) delete g.now; } share(g); }
// On through the night, till it's light or they drop. You can hear it three streets away
export function late(g, id) { g.late = g.t - g.t % 1440 + (hour(g.t) < DAWN ? 0 : 1440) + DAWN * 60; first(g, id); }
// Out of bed, worn out or not, and on to this until it's done or they drop
export function rouse(g, id) { const p = member(g, tired(g)[0]?.id); if (!p) return first(g, id); p.up = id; p.worn = false; delete p.lie; first(g, id); return p; }
const tired = g => home(g).filter(p => well(p) && p.own !== 'rest' && (p.worn || p.lie > g.t) && p.tired < 94).sort((a, b) => a.tired - b.tired);

/* Water on the stove: when it's running low, or when you've said so */
export const boils = g => !g.skip?.includes('boil') && (g.people.some(p => p.pot > 0) || g.stock.fuel >= 1 && (!!g.boil || days(g, 'water') < 3));

/* Who does what. Worked out every ten minutes, and whenever anything changes */
export const well = p => !p.dead && !p.shut && !p.sick && !p.wound && p.hp >= 35 && !p.bite?.late && !p.cool;
export const goes = (p, j) => !(p.strike && OUTSIDE.includes(j.task)); const OUTSIDE = ['wall', 'road', 'sweep'];      // on strike (morale.js): they'll still hammer indoors, and sit up
export const TASKS = ['wall', 'board', 'fit', 'road', 'sweep', 'boil', 'watch', 'rest'];
export function put(g, p, own) { ready(g); if (own) p.own = own; else delete p.own; if (own && own !== 'rest') { delete p.lie; p.worn = false; } share(g); }
const keenest = (j, w) => { const v = p => (p.up === j.id ? -200 : 0) + (p.doing === j.id ? -30 : 0) + (p.skill === 'build' ? -60 : 0) + (p.own && p.own !== j.task ? 40 : 0) + p.tired; return [...w].sort((a, b) => v(a) - v(b))[0]; };      // whoever'd be taken off something else for it
const can = (g, j) => !j.hold && !j.dry && tools(g) && !g.still && !resting(g) && !g.table && !(j.id === 'wall' && g.spook > g.t) && !(j.h && inner(g).length);
export function share(g) {
  const at = home(g), J = jobs(g), h = hour(g.t), night = h >= DUSK || h < 6, on = new Set(), set = (p, task, id = '') => { p.task = task; if (id) p.doing = id; else delete p.doing; on.add(p); };
  if (g.now && !J.some(j => j.id === g.now)) delete g.now; const now = g.now && J.find(j => j.id === g.now);
  for (const p of at) { if (p.up && (p.tired >= 97 || !J.some(j => j.id === p.up) || !tools(g))) delete p.up; p.worn = p.tired >= (p.up ? 97 : p.own && p.own !== 'rest' ? 92 : 80) || !!p.worn && p.tired > 45; if (!well(p) || p.own === 'rest') set(p, p.shut ? 'apart' : 'rest'); }
  const able = at.filter(p => well(p)), free = () => able.filter(p => !on.has(p)); if (g.table) for (const p of free()) if (g.table.who.includes(p.id)) set(p, 'rest');      // they're having their dinner
  // What you've just asked for comes before the stove and the window
  if (g.allout && now?.id === 'sweep' && can(g, now)) for (const p of free().filter(p => !p.worn && !(p.lie > g.t) && goes(p, now))) set(p, 'sweep', 'sweep');
  else if (now && can(g, now)) { const p = keenest(now, free().filter(p => !p.worn && !(p.lie > g.t) && goes(p, now))); if (p) set(p, now.task, now.id); }
  // Somebody at the window, dusk to dawn, and in bed till noon after it
  if (night) {
    const n = at.length > 12 || at.length > 5 && spread(g).need > 5 || g.guard && able.length > 3 ? 2 : at.length > 1 || able[0]?.tired < (g.guard ? 80 : 40) ? 1 : 0, mine = free().filter(p => (p.own === 'watch' || p.vigil > g.t) && p.tired < 97), tonight = p => p.task === 'watch' && p.tired < 97, v = p => p.tired + (g.t - (p.sat ?? -9999) < 2000 ? 45 : 0) + (p.skill === 'build' ? 12 : 0) + (p.own ? 25 : 0);
    for (const p of mine) set(p, 'watch', 'watch'); for (const p of free().filter(p => p.tired < 97).sort((a, b) => tonight(b) - tonight(a) || v(a) - v(b))) { if (able.filter(q => on.has(q) && q.task === 'watch').length >= n) break; set(p, 'watch', 'watch'); }
    for (const p of on) if (p.task === 'watch') p.sat = g.t;
  } else for (const p of free()) if (p.task === 'watch') { p.lie = g.t - (g.t % 60) + 360; set(p, 'rest'); }
  for (const p of free()) if (p.lie > g.t || p.worn) set(p, 'rest'); else delete p.lie;
  const W = [...(boils(g) && h >= 6 && h < 22 ? [{ id: 'boil', task: 'boil', max: 1 }] : []), ...J.filter(j => can(g, j))], n = id => able.filter(p => on.has(p) && p.doing === id).length, take = (p, j) => set(p, j.task, j.id);
  for (const p of free()) if (p.own) { const lot = W.filter(j => j.task === p.own && goes(p, j)), j = lot.find(j => j.id === p.doing) || lot.sort((a, b) => n(a.id) - n(b.id))[0]; if (j) take(p, j); }
  const best = j => free().filter(p => goes(p, j)).map(p => [(p.doing === j.id ? 30 : 0) + (p.skill === 'build' ? j.id === 'boil' ? -60 : 60 : 0) - p.tired, p]).sort((a, b) => b[0] - a[0])[0]?.[1];
  for (const j of W) if (!n(j.id)) { const p = best(j); if (p) take(p, j); }                 // everything gets somebody, if there's somebody
  for (const j of W) while (n(j.id) < j.max && able.filter(p => on.has(p) && p.doing).length < Math.ceil(able.length / 2)) { const p = best(j); if (!p) break; take(p, j); }
  for (const p of free()) set(p, 'rest');
  const was = g.stops || {}; g.stops = {}; for (const j of J) { const s = stopped(g, j, J); g.stops[j.id] = s ? s.why : ''; if (s?.why === 'materials' && was[j.id] === '' && !(g.t - (g.short?.[j.id] ?? -9999) < 1200)) { (g.short ||= {})[j.id] = g.t; note(g, `No materials left for ${j.the}.`, 'hurt'); g.toast = `${j.the[0].toUpperCase() + j.the.slice(1)} ${/^the (barricades|rain butts|kennels)$/.test(j.the) ? 'have' : 'has'} stopped. There’s nothing left to build with.`; } }
}

/* Why nobody's on it, and what would help. `calm` ones sort themselves out */
export function stopped(g, j) {
  if (hands(g, j.id).length) return null; const all_ = living(g), one = all_.length < 2 && all_[0], Will = one ? `${He(one)}’ll` : 'They’ll', at = home(g), able = at.filter(well), more = Math.max(1, Math.ceil(j.cost - g.stock.materials)), again = (j.w ? g.walls.some(w => w.made > 0) : j.seal ? j.b.seal > 0 : j.b ? j.b.work.made > 0 : g.boards > 1) ? 'go back to it' : 'start';
  if (j.hold) return { why: 'hold', text: 'On hold, because you said so.', fix: 'go', act: 'Carry on' };
  if (j.after) return { why: 'after', text: `The materials are going on ${j.after.the} first.`, fix: 'first', act: 'Do this first', calm: true };
  if (j.dry) return { why: 'materials', text: `No materials left. It needs ${more} more.`, fix: 'materials', act: 'Find some' };
  if (!at.length) return { why: 'out', text: one ? `${one.name}’s out. ${Will} ${again} when ${he(one)}’s back.` : `Everybody’s out. They’ll ${again} when they’re back.`, calm: true };
  if (g.still) return { why: 'quiet', text: j.h || j.dead ? 'They’re right outside. Nobody’s going out there.' : 'They’re right outside, and hammering’s loud.', fix: 'outside', act: 'What can we do?' };
  if (g.table) return { why: 'table', text: `${one ? `${one.name}’s` : 'They’re'} having dinner. ${Will} ${again} ${hour(g.table.due) < DOWN || g.late > g.table.due ? `about ${round(g.table.due)}` : 'in the morning'}.`, calm: true };
  if (resting(g)) return { why: 'off', text: `${one ? `${one.name}’s` : at.length < all_.length ? 'Everybody at home has' : 'Everybody’s'} got the day off, ${till(g)}.`, fix: 'work', act: 'Back to work', calm: true };
  if (j.h && inner(g).length) return { why: 'road', text: `There ${inner(g).length === 1 ? 'is still one' : `are still ${inner(g).length}`} of them out in the road. That comes first.`, calm: true };
  if (!tools(g)) return { why: 'night', text: `Stopped for the night. ${Will} ${again} at 06:30.`, fix: 'late', act: 'Work through tonight', small: j.h || j.dead ? 'It’s a different job in the dark' : 'Hammering carries at night', calm: true };
  if (j.id === 'wall' && g.spook > g.t) return { why: 'spook', text: `${one ? `${one.name} was` : 'They were'} chased off it. ${Will} go back about ${round(g.spook)}.`, calm: true };
  if (!able.length) return { why: 'hurt', text: at.length > 1 ? at.some(p => p.shut) ? 'Nobody at home can do it. They’re ill, hurt or shut away.' : 'Nobody at home is well enough.' : `${at[0].name} ${at[0].shut ? at[0].shut.why === 'cells' ? 'is locked up till the morning' : 'is shut away on ' + his(at[0]) + ' own' : 'isn’t well enough'}.` };
  if (able.every(p => !goes(p, j))) return { why: 'strike', text: `${able.length > 1 ? `${sentence(able.map(p => p.name))} won’t` : `${able[0].name} won’t`} go outside.` };
  const up = able.filter(p => p.own !== 'rest' && goes(p, j)).map(p => [wakes(g, p), p]).sort((a, b) => a[0] - b[0])[0]; if (!up) return { why: 'told', text: `You’ve told ${able.length > 1 ? 'everybody' : able[0].name} to rest.`, fix: 'who', act: 'Pick somebody' };
  const busy = able.filter(p => goes(p, j) && p.own !== 'rest' && !p.worn && !(p.lie > g.t) && p.task !== 'rest'), rest = able.length - busy.length, nap = tired(g)[0];
  if (busy.length) { const p = keenest(j, busy); return { why: 'busy', text: `${busy.length > 2 ? rest > 0 ? `${['Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][busy.length - 3] || 'Most of us'} are on something else` : 'Everybody’s on something else' : busy.length > 1 && busyat(g, busy[0]) === busyat(g, busy[1]) ? `${sentence(busy.map(q => q.name))} are ${lc(busyat(g, busy[0]))}` : sentence(busy.map(q => `${q.name}’s ${lc(busyat(g, q))}`))}${rest > 0 ? `${busy.length > 1 ? ',' : ''} and ${rest > 1 ? 'the others are' : `${able.find(q => !busy.includes(q)).name}’s`} worn out` : ''}.`, fix: 'first', act: `Put ${p.name} on it` }; }
  if (up[0] > g.t) return { why: 'tired', text: `${able.length > 1 ? 'Everybody’s' : `${up[1].name}’s`} worn out. ${able.length > 1 ? up[1].name : He(up[1])} can ${again} ${soon(g, up[0])}.`, ...(nap && { fix: 'rouse', act: `Get ${nap.name} up now` }), calm: true };
  return { why: 'busy', text: 'Nobody’s started yet.', fix: 'first', act: 'Start now' };
}
// When they'll be fit for work again
export function wakes(g, p) { if (p.lie > g.t) return p.lie; if (!p.worn && !asleep(g, p)) return g.t; const h = hour(g.t), t = g.t + (p.tired - 45) / 2 * 60, bed = h >= 22 || h < 6, six = g.t - g.t % 1440 + (h < DAWN ? 0 : 1440) + DAWN * 60; return bed || t > six ? six : hour(t) >= DOWN || hour(t) < DAWN ? six : t; }
export const soon = (g, t) => Math.floor(t / 1440) > Math.floor(g.t / 1440) && hour(t) <= 7 ? 'in the morning' : hour(t) === DAWN ? 'at half past six' : `about ${round(t)}`;

/* How it's going, in words */
export const are = w => `${sentence(w.map(p => p.name))} ${w.length > 1 ? 'are' : 'is'}`, a = t => `${/^[aeiou]/i.test(t) ? 'an' : 'a'} ${t}`, into = j => j === 'water' ? 'somewhere to catch rain' : a(JOB[j][0].toLowerCase());
export function done(g, hrs) { if (!(hrs < 1e6)) return ''; if (hrs < .3) return 'Nearly done'; if (g.late > g.t && g.t + hrs * 60 < g.late) return `Done about ${round(g.t + hrs * 60)}`; const h = hour(g.t) + hrs; return h <= DOWN + .2 ? `Done about ${round(g.t + hrs * 60)}` : h - DOWN <= DOWN - DAWN ? 'Done tomorrow' : `Done in ${Math.ceil((h - DOWN) / (DOWN - DAWN))} days`; }
export function going(g, j) {
  const w = hands(g, j.id), s = stopped(g, j), left = g.stock.materials, lack = !s && j.got < j.cost - .5 ? (n => `It needs ${n} more material${n > 1 ? 's' : ''} to finish.`)(Math.ceil(j.cost - j.got)) : '', run = f => w.reduce((n, p) => n + f(p), 0);
  if (j.w) { const o = j.w, todo = unfinished(g).length, all_ = g.walls.length, v = run(p => quick(g, p, o)), kind = o.made < 1 ? 'build' : o.hp < TOUGH[o.lvl] * .97 ? 'mend' : 'raise', bit = kind === 'build' ? 1 - o.made : kind === 'mend' ? (.97 - o.hp / TOUGH[o.lvl]) / 1.6 : (1 - (o.up || 0)) / .9;
    return { who: w, stop: s, say: w.length ? `${are(w)} ${{ build: 'building', mend: 'mending', raise: 'making it stronger' }[kind]} ${on(o)}.` : '', bar: kind === 'raise' ? o.up || 0 : o.made < 1 ? o.made : null, more: [todo ? `${all_ - todo} of ${all_} up.` : 'All up.', w.length && done(g, bit / v) && `${todo > 1 ? `This one: ${lc(done(g, bit / v))}` : done(g, bit / v)}.`, lack].filter(Boolean).join(' ') }; }
  if (j.dead) return { who: w, stop: s, say: w.length ? `${are(w)} clearing the road.` : '', bar: null, more: g.zone ? 'Some of them got shut in with us. It isn’t safe to be out there till they’re gone.' : `There are ${rough(j.n)} of them outside the front door.` };
  if (j.h && g.allout) return { who: w, stop: s, say: w.length ? `${w.length > 2 ? 'Everybody’s' : are(w)} going through the houses.` : '', bar: 1 - j.n / Math.max(1, g.allout.n), more: `${Math.max(0, g.allout.n - j.n)} done, ${j.n} to go.${w.length ? ` ${done(g, long(g, w.length) / 60)}.` : ''}` };
  if (j.h) return { who: w, stop: s, say: w.length ? `${are(w)} going through ${called(j.h)}.` : '', bar: g.sweeping?.id === j.h.id ? g.sweeping.made : 0, more: `${j.n === 1 ? 'The last one' : `${j.n} still to check`}. Whatever’s shut in with us could get out at night.` };
  if (j.b) { const m = j.seal ? j.b.seal : j.b.work.made, v = run(p => j.seal ? pace(g, p) * 1.6 : pace(g, p)); return { who: w, stop: s, say: w.length ? j.seal ? `${are(w)} boarding up ${called(j.b)}.` : `${are(w)} turning ${place(g, j.b)} into ${into(j.b.work.job)}.` : '', bar: m, more: [w.length && `${done(g, (1 - m) / v)}.`, lack].filter(Boolean).join(' ') }; }
  const v = run(p => p.skill === 'build' ? 1 : .5); return { who: w, stop: s, say: w.length ? `${are(w)} boarding up the front door.` : '', bar: g.boards / full(g), more: [w.length && `${done(g, (full(g) - g.boards) / v)}.`, lack].filter(Boolean).join(' ') };
}
// What the ones who are out are up to, to go after 'is' or 'are'. Holed up is wherever they'd got to, which isn't where they were going
export function outat(g, r) {
  const s = r.stops[Math.min(r.leg, r.stops.length - 1)], at = roadAt(r), st = /^the /.test(at) ? '' : ` on ${at}`, to = s.fetch ? `going to fetch ${the(s.fetch)}` : s.snares ? `on the way to the snares in ${s.title}` : s.hunt ? `on the way to hunt in ${s.title}` : s.clear ? `on the way to clear ${s.title}` : s.camp ? r.visit?.k === 'follow' ? 'following the drips of red paint' : /^(letter|offering|payoff|handback)$/.test(r.visit?.k) ? `on the way to ${s.title}` : `on the way to talk to ${/^(the|an?|one) /.test(s.title) ? 'the people in ' : ''}${s.title}` : s.title === LOOK ? 'going to have a look round' : `on the way to ${spoken(s)}`;
  return r.camp ? `holed up${r.bed ? ` in ${r.bed.at}` : st} till morning` : r.sit ? 'waiting for the road to clear' : r.hide ? 'keeping back out of sight' : r.bed ? `on the way to ${r.bed.at} for the night` : r.hold !== undefined && r.d >= r.hold ? 'waiting for the others' : r.lure ? r.home ? 'on the way home' : 'drawing them off' : r.haul && r.home ? `bringing ${the(r.haul)} home` : r.home ? 'on the way home' : r.phase === 'walk' ? to : r.phase === 'hunt' ? `hunting in ${s.title}` : r.phase === 'mop' ? `clearing ${s.title}` : s.snares ? 'at the snares' : s.camp ? `talking to ${s.title}` : s.look ? `having a look round${st}` : `in ${spoken(s)}`;
}
// One person, in a few words
export function busyat(g, p) {
  const r = g.runs.find(r => r.who.includes(p.id)); if (r) { const t = outat(g, r); return r.camp || r.sit || r.hide || r.hold !== undefined && r.d >= r.hold || r.lure && !r.home ? `Out, ${t}` : t[0].toUpperCase() + t.slice(1); }
  if (p.shut) return p.shut.why === 'cells' ? 'Locked up till the morning' : 'Shut in the box room'; if (p.cool) return 'On the step, calming down'; const F = g.deed ? { c: g.deed.ask.c, k: g.deed.ask.kind, who: g.deed.who } : g.ask ? { c: g.ask.c, k: g.ask.kind, who: g.ask.c.who } : null;
  if (F && /^(siege|through|caught|shutin|door|outside)$/.test(F.k) && (!Array.isArray(F.who) || F.who.includes(p.id)) && (F.k !== 'outside' || g.deed)) return F.k === 'siege' && F.c.wid || F.k === 'caught' || F.k === 'through' ? `At the barricade ${(w => w ? on(w) : F.c.st ? `on ${F.c.st}` : '')(wall(g, F.c.wid))}`.trim() : F.k === 'shutin' ? 'Out, clearing the streets' : F.k === 'outside' ? /^Go out/.test(g.deed.label) ? 'Outside, with them' : 'At the window' : 'At the front door';
  if (g.table?.who.includes(p.id) && !p.shut && !asleep(g, p)) return 'Having dinner';
  if (p.sick) return 'Ill in bed'; if (p.roused > g.t && p.task === 'rest' && dark(g.t)) return 'Up, and listening'; const j = p.doing && p.doing !== 'watch' && p.doing !== 'boil' ? find(g, p.doing) : null;
  if (p.task === 'watch') return 'On watch'; if (asleep(g, p)) return p.lie > g.t ? 'Asleep. Up all night' : 'Asleep'; if (p.task === 'boil') return 'Boiling water'; if (p.task === 'board') return 'Boarding up the front door'; if (p.task === 'wall' && j) return `${j.w.made < 1 ? 'Building the barricade' : j.w.hp < TOUGH[j.w.lvl] * .97 ? 'Mending the barricade' : 'Making the barricade stronger'} ${on(j.w)}`; if (p.task === 'sweep') return j && !g.allout ? `Going through ${called(j.h)}` : 'Going through the houses'; if (p.task === 'road') return 'Out, clearing the road'; if (p.task === 'fit' && j) return j.seal ? `Boarding up ${called(j.b)}` : `Fitting out the ${JOB[j.b.work.job][0].toLowerCase()}`;
  return p.wound || p.hp < 35 ? 'Resting. Hurt' : p.own === 'rest' ? 'Resting. You said so' : p.worn ? `Resting. Worn out till ${soon(g, wakes(g, p)).replace(/^(in|about|at) /, '')}` : resting(g) ? 'Got the day off' : p.strike ? 'Won’t go out' : 'Free';
}
export const idle = (g, p) => !out(g, p) && well(p) && p.task === 'rest' && !p.worn && !asleep(g, p) && p.own !== 'rest' && !resting(g) && !g.table;
// How good they'd be at it
export const suited = (p, task) => task === 'watch' || task === 'boil' || task === 'rest' ? '' : p.skill === 'build' ? 'Twice as quick' : '';
export const queue = (g, w) => line(g).indexOf(w);
