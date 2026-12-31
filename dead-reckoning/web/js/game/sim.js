// The rules of the game. No screen in here, so tests can play it on its own (tests/balance.mjs).
// Time is in minutes since midnight before day 1. Places are in metres (geo.js).
import { expect, rand, stock, grim, GOODS, LABEL } from './stock.js';
import { crew, has, he, He, himself, his } from './people.js';
import { along, cut, net, snap, streetAt, turned, way } from '../streets.js';
import { about, called, fits, on, true_, window_, indoors, round as beside } from '../place.js';
import { START, TROUBLE, risen, count, whereat, whoall } from './trouble.js';
import { SCRAPS } from './scraps.js';
import * as L from './lives.js';
import * as Sg from './siege.js';
import * as D from './drama.js';
import * as N from './nerve.js';
import * as Mo from './morale.js';
import * as T from './town.js';
import * as Hu from './hunt.js';
import * as O from './others.js';
import * as Wa from './ways.js';
import * as E from './errand.js';
import { avoid, blocks, bump, drift, fill, go, gone, group, known, notice, outside, pass, peel, raid, ready, seen, sortie, stir, walk, wide } from './dead.js';
import * as S from './strays.js';
import { arms, behind, butts, canClaim, checked, claim, creep, doing, enclosed, having, held, inside as held_in, next, posted, power, price, thrift, unfinished, work, spread, sweep, breakout, inner, clearing, spoken } from './hold.js';
import { full as solid_, share } from './jobs.js';

export const DAY = 1440, MAXBOARDS = 20, POT = 9;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const day = t => Math.floor(t / DAY) + 1, hour = t => t % DAY / 60, dark = t => hour(t) < 5.5 || hour(t) >= 20.5;
export const clock = t => `${String(Math.floor(hour(t))).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const mins = m => m < 9.5 ? Math.round(m) < 2 ? '1 minute' : `${Math.round(m)} minutes` : m < 58 ? `${Math.max(5, Math.round(m / 5) * 5)} minutes` : m < 75 ? 'an hour' : `${(Math.round(m / 30) / 2).toString().replace('.5', '½').replace(/^0/, '')} hours`;
// How far, for a label (`far`) and for somebody to say (`kms`). Never nought: next door's still a few metres. And materials, which come in ones as well
export const far = m => m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1).replace('.0', '')} km`;
export const kms = m => m < 875 ? `${Math.max(50, Math.round(m / 50) * 50)} metres` : m < 1250 ? 'a kilometre' : `${m < 4750 ? (Math.round(m / 500) / 2).toString().replace('.5', '½') : Math.round(m / 1000)} kilometres`;
export const wood = n => `${n} material${n === 1 ? '' : 's'}`;
export const sentence = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
export const list = bag => GOODS.filter(k => bag[k] >= 1).map(k => `${Math.floor(bag[k])} ${LABEL[k].toLowerCase()}`.replace(/^1 materials$/, '1 material'));

let crowd = () => .3; export const setup = f => { crowd = f; }, busy = (x, y) => crowd(x, y);
export const R = g => { const f = rand(g.r); g.r = (g.r + 0x6D2B79F5) >>> 0; return f(); };
export const pick = (g, a) => a[Math.floor(R(g) * a.length)];
export const living = g => g.people.filter(p => !p.dead), member = (g, id) => g.people.find(p => p.id === id), out = (g, p) => g.runs.some(r => r.who.includes(p.id)), home = g => living(g).filter(p => !out(g, p));
export const party = (g, r) => r.who.map(id => member(g, id));
export const note = (g, text, kind, at) => log(g, text, kind, at);
export const stops = t => t.replace(/([^.])\.\.(?=[^.]|$)/g, '$1.');      // some places have a full stop in their name
const log = (g, text, kind = '', at) => { g.log.push({ t: Math.floor(g.t), text: stops(text), ...(kind && { kind }), ...(at && { at }) }); if (g.log.length > 160) g.log.shift(); };

/* Danger: how many of them are about, how long it's been, how much noise you've made, and the dark. How many is how busy it used to be, and then
   whether they've been killed or left to gather (`pack`, strays.js). `guess` is the same from what anybody's seen, and it's what the player's told */
export const danger = (g, x, y, t, in_) => risk_(g, x, y, t, false, in_), guess = (g, x, y, t, in_) => risk_(g, x, y, t, true, in_);
function risk_(g, x, y, t = g.t, told, in_) {
  if (held_in(g, x, y)) return .02 + Math.min(.3, inner(g).length * .025);
  let h = 0; for (const [hx, hy, v] of g.heat) h += v * Math.max(0, 1 - Math.hypot(hx - x, hy - y) / 450);
  const k = S.pack(g, x, y, told); return clamp(.06 + crowd(x, y) * .76 * (in_ ? .6 + .4 * k : k) + Math.min(day(t) - 1, 30) * .011 + Math.min(h, .4) + (dark(t) ? .13 : 0) - (g.rain ? .04 : 0));
}
export const emptied = (g, id) => enclosed(g, id) && checked(g, id) && !g.places[id]?.nest;      // inside the barricades, and somebody's been through it
export const siteDanger = (g, s, t, f = danger) => s.look ? f(g, s.x, s.y, t) : held(g, s.id) || emptied(g, s.id) ? .02 : enclosed(g, s.id) ? clamp(.12 + grim(s) * .8) : clamp(f(g, s.x, s.y, t, true) + grim(s));      // killing the ones in the street does nothing about the ones indoors, but fewer have got in
// The same, with whoever's been seen standing about outside it. What the player's told
export const risky = (g, s) => { if (enclosed(g, s.id)) return siteDanger(g, s); const q = known(g).filter(q => Math.hypot(q.x - s.x, q.y - s.y) < 95 + q.n * .4).sort((a, b) => b.n - a.n)[0], n = S.known(g).filter(o => Math.hypot(o.s[0] - s.x, o.s[1] - s.y) < 60).length; return clamp(siteDanger(g, s, g.t, guess) + n * .012 + (q ? .12 + q.n * .006 : 0)); };
export function heat(g, x, y, v) { stir(g, x, y, v); if (g.rain) v *= .7;      // rain covers a lot of it
  const o = g.heat.find(h => Math.hypot(h[0] - x, h[1] - y) < 150); if (o) o[2] = Math.min(.5, o[2] + v); else g.heat.push([Math.round(x), Math.round(y), Math.min(.5, v)]); }
export function roadDanger(g, legs, t) { let sum = 0, n = 0, top = 0; for (const l of legs) for (let d = 0; d <= l.len; d += 120) { const [x, y] = along(l, d), v = guess(g, x, y, t); sum += v; n++; top = Math.max(top, v); } return n ? .6 * sum / n + .4 * top : 0; }

/* Starting */
export function begin(site, seed, hands) {
  const g = { ...(hands && { hands }), v: 2, seed, r: seed, t: 7 * 60, base: site, boards: 0, rain: false, stock: {}, kit: {}, people: [], runs: [], places: {}, heat: [], log: [], ask: null, next: 1, eaten: 0, runsDone: 0, walls: [], held: [], zone: null, dead: null };
  g.people = crew(() => R(g)); const own = stock(site, seed, 1), start = { food: 13, water: 13, medicine: 1, materials: 5, fuel: 1, ammo: 0 };
  for (const k of GOODS) g.stock[k] = start[k] + own.left[k];
  if (own.find) g.kit[own.find] = 1;
  g.places[site.id] = { left: Object.fromEntries(GOODS.map(k => [k, 0])), all: 0, day: 1 };
  log(g, `${sentence(g.people.map(p => p.name))} got into ${spoken(site)} and shut the door.`);
  L.ready(g); fill(g); share(g); return g;
}
// What a building holds: known once you've been, worked out the first time someone goes in
export const inside = (g, s) => g.places[s.id] ||= { ...(O.been(g, s) ? { left: Object.fromEntries(GOODS.map(k => [k, 0])), all: 0, stripped: true, by: O.been(g, s).id } : stock(s, g.seed, day(g.t), rich(g))), day: day(g.t) };
// One thing out of a house, whatever there's least of at home. That's all anybody picks up when they're only seeing if it's empty
export function pickup(g, s) { const pl = inside(g, s); if (pl.kept) return ''; const k = wanted(g, { bag: {} }, pl.left); if (!k || pl.left[k] < 1) return ''; pl.left[k]--; g.stock[k]++; pl.all = GOODS.reduce((n, q) => n + pl.left[q], 0); return k; }
export const rich = g => g.hands ? 2.4 : 1;                          // gone through by hand, there's more to find

/* Setting off */
export const pace = (g, who, mode, t = g.t) => ({ quiet: 55, fast: 85, haul: 30 })[mode] * (mode === 'haul' ? 1 : 1 + .3 * T.wheels(g)) * (dark(t) ? .8 : 1) * Math.min(...who.map(p => (p.hp < 40 ? .75 : 1) * (p.wound ? .85 : 1) * (has(p, 'wheezy') ? .88 : 1) * (p.tired > 80 ? .85 : 1)));
/* How far they'll get in the next minute, so they can be drawn in between. It's nowhere if they've stopped for anything, and only as far as whatever's going to stop them: guessing any further pulled them back and forth */
const next_ = new WeakMap();
export function strides(g, r) {
  if (g.deed?.go && g.deed.run === r.id) return Math.min(g.deed.go, Math.max(0, r.path.len - 1 - r.d)); if (r.phase !== 'walk' || r.camp || r.sit || r.wait > 0 || g.deed || g.ask) return 0; const o = next_.get(r); if (o && o.t === g.t && o.d === r.d && o.path === r.path) return o.n;
  let n = Math.min(pace(g, party(g, r), r.mode), Math.max(0, r.path.len - r.d)); if (!r.lure) { const h = S.ahead(g, r, n); n = horde(g, r) ? 0 : h ? Math.min(n, Math.max(0, h.d - 4 - r.d)) : n; } next_.set(r, { t: g.t, d: r.d, path: r.path, n }); return n;
}
export function packing(g, who, armed) {
  const n = who.length, used = k => g.runs.reduce((s, r) => s + (r.kit[k] || 0), 0), o = {};
  for (const [k, m] of [['pack', n], ['vest', n], ['crowbar', 1]]) { const v = Math.min(m, (g.kit[k] || 0) - used(k)); if (v > 0) o[k] = v; }
  return { kit: o, ammo: armed ? Math.min(6, Math.floor(g.stock.ammo)) : 0 };
}
export const carry = (g, who, kit, mode) => Math.round((who.reduce((s, p) => s + (has(p, 'strong') ? 11 : 8), 0) + (kit.pack || 0) * 4) * (mode === 'fast' ? 1.25 : 1) * (1 + .5 * T.wheels(g)));
export const fit = p => !p.dead && p.hp >= 20 && p.tired < 90 && !p.shut && !p.sick && !p.strike && !p.bite?.late && !p.cool;
const rate = (who, mode) => who.reduce((s, p) => s + (p.skill === 'scavenge' ? 1.7 : 1), 0) * (mode === 'fast' ? .4 : .24);
export function forecast(g, { who, mode, stops, legs, armed }) {
  const w = who.map(id => member(g, id)), { kit, ammo } = packing(g, w, armed), cap = carry(g, w, kit, mode), v = pace(g, w, mode, Math.max(g.t, 0)), walk = legs.reduce((s, l) => s + l.len, 0) / v + (stops.some(s => s.fetch) ? legs.at(-1).len / 30 - legs.at(-1).len / v : 0), look = stops.every(s => s.look || s.camp || s.fetch) ? stops.reduce((n, s) => n + (s.hunt ? 150 : s.clear ? 40 : s.camp ? 20 : 12), 0) : stops.length * 10 + cap / rate(w, mode);
  const back = g.t + walk + look, list = g.dead ? known(g) : [], met = Math.max(0, ...list.filter(q => legs.some(l => blocks(l, q))).map(q => .16 + q.n * .007)) + (g.loose ? S.onway(g, legs).length * .02 + S.blind(g, legs).n * .018 : 0) + O.danger(g, legs, stops.at(-1).camp), trip = journey(g, who, legs, mode, look), here = clamp(.55 * roadDanger(g, legs, (g.t + back) / 2) + .45 * Math.max(...stops.map(s => risky(g, s))) + met), risk = clamp(1 - (1 - here) * Math.exp(-trip.n * (trip.alone ? .36 : .2)));
  return { back, cap, kit, ammo, risk, trip, first: legs[0].len / v, len: legs.reduce((s, l) => s + l.len, 0) };
}
// `legs` go base, stop, stop…; `homes[i]` is the way back from stop i
export function send(g, { who, mode, want = 'need', stops, legs, homes, armed, claim, easy, due, visit }) {
  const w = who.map(id => member(g, id)), { kit, ammo } = packing(g, w, armed);
  const r = { id: g.next++, who: [...who], went: [...who], sore: w.filter(p => p.wound).map(p => p.id), mode, want, stops, legs, homes, kit, ammo, cap: carry(g, w, kit, mode), leg: 0, path: legs[0], d: 0, home: false, phase: 'walk', wait: 0, bag: {}, met: 0, left: g.t, due, ...(claim && { claim }), ...(easy && { easy, auto: true }), ...(visit && { visit }), ...(stops.every(s => !s.look && enclosed(g, s.id)) && { near: true }) };
  if (!visit && stops.at(-1).camp) O.pack(g, r); g.stock.ammo -= ammo; for (const p of w) { p.task = 'rest'; delete p.doing; delete p.lie; p.tired = Math.min(100, p.tired + 8); }
  g.runs.push(r); log(g, visit?.quiet ? visit.quiet : stops[0].hunt ? `${sentence(w.map(p => p.name))} went hunting in ${stops[0].title}.` : stops[0].snares ? `${w[0].name} went to look at the snares in ${stops[0].title}.` : stops[0].fetch ? `${sentence(w.map(p => p.name))} went to fetch ${T.the(stops[0].fetch)}.` : stops[0].clear ? `${sentence(w.map(p => p.name))} went to clear ${stops[0].title}.` : stops[0].look ? `${sentence(w.map(p => p.name))} went to have a look at ${spoken(stops[0])}.` : claim ? `${sentence(w.map(p => p.name))} went to ${easy ? 'take over' : 'clear out'} ${spoken(stops[0])}.` : `${sentence(w.map(p => p.name))} set off for ${sentence(stops.map(spoken))}.`); return r;
}

/* What's been seen of London. Everything near home, and a good way either side of wherever somebody's walked. The rest is dark until one of you
   goes and looks. George: "It should clear out much more if you get near the edge of the known map" */
export const KNOWN = 780, SIGHT = 340, SCOUT = 560;
export const clear = (g, x, y) => Math.hypot(x - g.base.x, y - g.base.y) < KNOWN || !!g.known?.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
export function scout(g, x, y, r = SIGHT) { if (Math.hypot(x - g.base.x, y - g.base.y) < KNOWN - r * .6) return; g.known ||= []; if (g.known.some(([a, b, c]) => Math.hypot(x - a, y - b) < Math.max(20, c - r * .7))) return; g.known = g.known.filter(([a, b, c]) => Math.hypot(x - a, y - b) + c > r); g.known.push([Math.round(x), Math.round(y), r]); if (g.known.length > 900) g.known.shift(); }
// A game from before they could see that far, or from before there was any fog: everywhere they've been, seen properly
export function resee(g) { if (g.known && g.far === SIGHT) return; const old = g.known || Object.keys(g.places).map(id => [Math.floor(+id / 65536), +id % 65536, SIGHT]); g.known = []; g.far = SIGHT; for (const [x, y, r] of old) scout(g, x, y, r >= 380 ? SCOUT : SIGHT); for (const h of g.heat || []) h[2] = Math.min(.5, h[2]); }

/* On the way */
const join = (a, b) => ({ pts: [...a.pts, ...b.pts.slice(1)], len: a.len + b.len, main: (a.main * a.len + b.main * b.len) / (a.len + b.len || 1), names: [...a.names, ...b.names.map(n => [n[0] + a.len, n[1]])] });
export const near = r => (r.phase === 'mop' || r.phase === 'hunt') && r.spot ? [r.spot[0], r.spot[1]] : along(r.path, Math.min(r.d, r.path.len));
/* What's true where something's happening, in a few words: what sort of road or path, what's beside it (place.js), whether it's dark, and how many
   of them there are. It's kept with the event as `c.f`, and every line that says there's a window, a bus or somebody else there has to ask it.
   George: "This kind of thing is what your pass to make sure systems were integrated was meant to catch!" */
export function here(g, r) {
  const at = r ? near(r) : [g.base.x, g.base.y], w = r ? party(g, r) : home(g).filter(p => !p.shut), f = about(...at); f.push(dark(g.t) ? 'dark' : 'day', w.length > 1 ? 'two' : 'alone'); if (w.length > 2) f.push('three'); if (g.rain) f.push('rain');
  if (r) { if (list(r.bag).length) f.push('bags'); if (r.ammo >= 1) f.push('gun'); if (away(g, ...at)) f.push('far'); const s = r.phase === 'search' && r.stops[r.leg]; if (s && !s.look && !s.camp && s.kind) f.push(...indoors(s)); } else { if (g.zone) f.push('walls'); if (g.kit.dog) f.push('dog'); if (g.stock.ammo >= 1) f.push('gun'); if (g.base.floors > 1) f.push('upstairs'); if (L.yard(g)) f.push('yard'); f.push('home'); } return f;
}
// What you'd call where they are, or a bit further on: the name of the road, or 'the path' in a park. Never the last road they walked down
export const roadAt = (r, more = 0) => on(...(more ? along(r.path, Math.min(r.d + more, r.path.len)) : near(r)), streetAt(r.path, r.d + more) || 'the road');
export function back(g, r, called_, but) {                          // the shorter of the way they came and the way on, and never through whatever it is they've turned round for (`but`)
  if (r.home) return; if (r.phase === 'hunt') Hu.leave(g, r); if (r.phase === 'mop') swept(g, r, called_ ? 'called' : 'turned'); else if (r.phase === 'search' && r.stops[r.leg].look && !r.skip && r.wait < 7) sawit(g, r);
  if (r.phase === 'search') { r.path = r.homes[r.leg]; r.d = 0; }
  else {
    const past = turned(cut(r.path, r.d)); let p = r.leg ? join(past, r.homes[r.leg - 1]) : past;
    const on = r.path.len - r.d + r.homes[r.leg].len; if (on < p.len && !(but && (blocks(r.path, but, r.d, Infinity, but.r) || blocks(r.homes[r.leg], but, 0, Infinity, but.r)))) { const l = r.path.len; p = join(turned(cut(turned(r.path), l - r.d)), r.homes[r.leg]); }
    r.path = p; r.d = 0;
  }
  if (!r.lure && !r.ran) miss(r, called_ ? 'called' : 'turned', r.stops.slice(r.phase === 'walk' || r.phase === 'search' && r.stops[r.leg].look && !r.looked ? r.leg : r.leg + 1));
  r.home = true; r.phase = 'walk'; r.wait = 0; delete r.then; delete r.sit; delete r.hide; if (r.bed && !r.camp) { delete r.bed; r.dusk = false; } clearway(g, r); r.due = (r.camp ? dawn(g.t) : g.t) + r.path.len / pace(g, party(g, r), r.mode);
}
// Somewhere they were sent and never got to, and why. It's told when they're back, or it looks as if it was forgotten
const dawn = t => t - t % DAY + (hour(t) < 5.5 ? 0 : DAY) + 330;
const miss = (r, why, list) => { if (list.length) r.short = { why, at: list.map(s => s.title === LOOK ? '' : spoken(s)).filter(Boolean), ...(list.length === r.stops.length && { all: true }) }; };
export const LOOK = 'Have a look round';
export const fellshort = (m, w) => { const They = w.length > 1 ? 'They' : He(w[0]), they = w.length > 1 ? 'they' : he(w[0]), to = m.at.length ? `get to ${sentence(m.at)}` : 'have a look round', got = m.at.length ? `got to ${sentence(m.at)}` : 'had a look round'; return m.why === 'called' ? `${They} ${w.length > 1 ? 'were' : 'was'} called home before ${they} ${got}.` : m.why === 'turned' ? `${They} turned back before ${they} ${got}.` : m.why === 'dark' ? `${They} didn’t ${to}. It was too dark by then.` : `${They} didn’t ${to}. ${They} couldn’t carry any more.`; };
// One of them turns round and goes home alone, whatever the rest do. Nobody running from a horde runs through it (`from`), so if there's no other way home it doesn't happen
export function split(g, r, p, from) {
  const q = { id: g.next++, who: [p.id], mode: 'fast', want: r.want, stops: r.stops, legs: r.legs, homes: r.homes, kit: {}, ammo: 0, cap: 8, leg: r.leg, path: r.path, d: r.d, home: r.home, phase: r.phase === 'walk' ? 'walk' : 'search', wait: 0, bag: {}, met: 9, left: g.t, due: r.due, past: { ...r.past }, ran: true, auto: true };
  back(g, q); if (from && blocks(q.path, from, q.d)) { const [x, y] = near(q), lot = avoid([{ x: from.x, y: from.y, n: from.n, k: Infinity, r: Math.max(8, Math.min(wide(from) + 12, Math.hypot(from.x - x, from.y - y) - 5)) }], 14), w = way({ x, y }, g.base, 'fast', busy, ...lot); if (!w) return null; q.path = w; q.d = 0; }
  r.who = r.who.filter(id => id !== p.id); r.cap = carry(g, party(g, r), r.kit, r.mode); g.runs.push(q); return q;
}
/* One of them goes straight on and the rest go round (`path`). They really are apart, and they're together again where the two ways meet. Whoever's there first waits */
export function part(g, r, p, path, mob) {
  const old = r.path, to = Math.min(old.len, mob ? beyond(r, mob) : r.d + 150); let hold = old.len; for (let m = to; m < old.len; m += 10) { const [x, y] = along(old, m); if (blocks(path, { x, y }, 0, Infinity, 5)) { hold = m; break; } }
  const q = { id: g.next++, who: [p.id], mode: r.mode, want: r.want, stops: r.stops, legs: r.legs, homes: r.homes, kit: {}, ammo: 0, cap: 8, leg: r.leg, path: old, d: to, home: r.home, phase: 'walk', wait: 0, bag: {}, met: 9, left: g.t, due: r.due, past: { ...r.past }, auto: true, meet: r.id, hold };
  r.who = r.who.filter(id => id !== p.id); r.cap = carry(g, party(g, r), r.kit, r.mode); round(r, path); r.meet = q.id; g.runs.push(q); return q;
}
function joined(g, r) {                                              // true if there's nothing more for this lot to do this minute
  const o = g.runs.find(q => q.id === r.meet), [m, q] = o && o.hold !== undefined ? [r, o] : [o, r]; if (!o || o.home !== r.home || o.leg !== r.leg || g.t - q.left > 120) { const alone = r.hold !== undefined; delete r.meet; delete r.hold; if (alone) { delete r.auto; if (!r.home) back(g, r); } return false; }
  const at = along(q.path, q.hold), here_ = near(m), close = Math.hypot(at[0] - here_[0], at[1] - here_[1]) < 30; if (q.d < q.hold) return r === m && close; q.d = q.hold; if (!close) return r === q;
  const names = whoall(party(g, m)), who = party(g, q)[0]; m.who.push(...q.who); m.cap = carry(g, party(g, m), m.kit, m.mode); delete m.meet; g.runs = g.runs.filter(x => x !== q); if (who) { log(g, `${names} met up with ${who.name} again ${Math.hypot(at[0] - g.base.x, at[1] - g.base.y) < 25 ? 'at the house' : `on ${on(...at)}`}.`); g.toast = g.log.at(-1).text; } return true;
}
// The way on from here without meeting them, if there is one. The rest they know about, they'd sooner not meet either
export function detour(g, r, q) {
  if (!g.dead || !ready(g)) return null; const [x, y] = near(r), to = r.home ? g.base : r.stops[r.leg]; if (Math.hypot(to.x - g.base.x, to.y - g.base.y) > 1000) { const s = snap(to.x, to.y); if (!s || Math.hypot(s.x - to.x, s.y - to.y) > 80) return null; }      // miles away, those streets might not be loaded
  const d = Math.hypot(q.x - x, q.y - y), r_ = Math.max(8, Math.min(wide(q) + 12, d - 5)), list = [{ x: q.x, y: q.y, n: q.n, k: Infinity, r: r_ }, ...known(g).filter(o => o.id !== q.id)],      // from right beside them, anything that isn't closer still will do
    [a, b] = avoid(list, 14), s = S.shy(g), p = way({ x, y }, to, r.mode, busy, id => a(id) * s(id), b); return p && !blocks(p, q, 0, Infinity, Math.min(wide(q) - 1, r_ - 2)) ? p : null;
}
export const round = (r, p) => { r.path = join(cut(r.path, r.d), p); if (r.bed) { delete r.bed; r.dusk = false; } };
/* A bus or a pile-up somebody's found across a road. It's still there the next time anybody comes this way, so it's kept, it's on the map (acts.js), and
   whoever knows about it goes some other way (`shy`, strays.js). `n` is how many of the dead are stuck in it */
export const wrecks = g => g.wrecks || [], shuts = w => w.kind !== 'van' && !w.open;      // a van's only got things in it, and `open` is one they've made a way through
export function bypass(g, r, w, far = 1.8) {
  if (!ready(g)) return null; const [x, y] = near(r), to = r.home ? g.base : r.stops[r.leg], end = snap(to.x, to.y); if (!end || Math.hypot(end.x - to.x, end.y - to.y) > 80) return null; const reach = Math.max(6, Math.min(14, Math.hypot(w.x - x, w.y - y) - 3)), [a, b] = avoid([{ x: w.x, y: w.y, n: 0, k: Infinity, r: reach }, ...(g.dead ? known(g) : [])], 14), s = S.shy(g), p = way({ x, y }, to, r.mode, busy, id => a(id) * s(id), b);
  return p && p.len < (r.path.len - r.d) * far + 500 && !blocks(p, w, 0, Infinity, reach - 2) ? p : null;
}
function clearway(g, r) { for (const w of wrecks(g)) if (shuts(w) && !r.thru?.includes(w.id) && blocks(r.path, w, r.d, Infinity, 6)) { const p = bypass(g, r, w); if (p) round(r, p); } }      // before they set off, if they know
// How far along they'll be once they're out the other side of a group. Nowhere further, if they aren't in the way
export function beyond(r, q) { let to = r.d; for (let d = r.d; d <= Math.min(r.path.len, r.d + 320); d += 6) { const [x, y] = along(r.path, d); if (Math.hypot(x - q.x, y - q.y) < wide(q) + 6) to = d + 6; } return Math.min(r.path.len, to); }
// Back along the way they've come, out of sight, to wait until the road's clear. Then on again. It's what there is to do when home's on the other side of them
export function pullback(g, r, q) {
  const l = Math.min(r.d, 90 + wide(q) * 2), from = r.path.len - r.d, done = cut(r.path, r.d), tail = cut(turned(done), l), rest = turned(cut(turned(r.path), from)); r.path = join(join(done, tail), join(turned(tail), rest)); r.hide = { id: q.id, d: r.d + l, to: r.d + l * 2 + 130 }; (r.past ||= {})[q.id] = g.t + 40; return on(...along(r.path, r.d + l));
}
// Somewhere to spend the night: the first building they'd come to
export function lodging(g, r) { for (let d = r.d; d < Math.min(r.path.len - 20, r.d + 450); d += 15) { const [x, y] = along(r.path, d), l = beside(x, y, 24).filter(b => b[3] !== 'outbuilding' && b[7] !== g.base.id && !enclosed(g, b[7])), b = l.find(b => b[3] === 'home') || l[0], st = on(x, y); if (b) return { d, at: /^the (road|path|foot)/.test(st) ? called(b) : `${called(b)} on ${st}` }; } return null; }
export const longer = (g, r, p) => Math.max(1, Math.round((p.len - (r.path.len - r.d)) / pace(g, party(g, r), r.mode)));
// They look where they're going. If it's only a few minutes, they go round without being asked
function steer(g, r) {
  if (!g.dead?.length || !ready(g)) return; const [x, y] = near(r);
  for (const q of g.dead) { if (q.n >= S.HORDE || r.past?.[q.id] > g.t || r.tried === q.id || Math.hypot(q.x - x, q.y - y) > 150 + wide(q) || !blocks(r.path, q, r.d, r.d + 190) || !seen(g, q)) continue; r.tried = q.id; const p = detour(g, r, q), m = p && longer(g, r, p); if (!p || m > (r.mode === 'fast' ? 2 : 7)) continue; r.round = { t: g.t, n: q.n, st: roadAt(r, 60), m }; round(r, p); return; }
}
// Out past them to somewhere they'll all turn round and look. George: "Drawing off also seems to play out in the scene before they even leave the house, let alone actually drawing them off". So somebody really walks there, and nothing's told until they've started banging
export function lead(g, p, q, odds) {
  if (!g.dead || !ready(g)) return null; const from = { x: g.base.x, y: g.base.y }, w = wide(q), near_ = Math.hypot(q.x - from.x, q.y - from.y), all = [{ x: q.x, y: q.y, n: q.n }, ...known(g).filter(o => o.id !== q.id)], spots = [];
  for (let i = 0; i < 20; i++) { const a = i * .3142, d = w + 45 + i % 4 * 12, s = snap(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d), off = s ? Math.hypot(s.x - q.x, s.y - q.y) : 0; if (off > w + 28 && off < w + 100 && !behind(g, s.x, s.y) && Math.hypot(s.x - from.x, s.y - from.y) > 30) spots.push({ x: s.x, y: s.y, v: Math.hypot(s.x - from.x, s.y - from.y) }); }
  let best = null; for (const s of spots.sort((a, b) => b.v - a.v).slice(0, 14)) { const a = way(from, s, 'fast', busy, ...avoid(all, 14)); if (!a || blocks(a, q, 0, Infinity, Math.max(3, Math.min(w - 1, near_ - 6)))) continue; const c = way(q, s, 'fast', busy), off = Math.hypot(s.x - q.x, s.y - q.y); if (!c) continue; const v = s.v - a.len * .3 - Math.max(0, c.len - off * 1.15) * 1.5; if (!best || v > best.v) best = { v, a, s }; }
  const back_ = best && way(best.s, from, 'fast', busy, ...avoid(all, 14)); if (!back_) return null;
  const r = { id: g.next++, who: [p.id], mode: 'fast', want: 'need', stops: [{ ...g.base }], legs: [best.a], homes: [back_], kit: {}, ammo: 0, cap: 8, leg: 0, path: best.a, d: 0, home: false, phase: 'walk', wait: 0, bag: {}, met: 9, left: g.t, due: g.t + (best.a.len + back_.len) / 85 + 12, lure: true, lead: q.id, odds, past: { [q.id]: g.t + 600 } }; p.task = 'rest'; delete p.doing; delete p.lie; g.runs.push(r); return r;
}
// Somewhere and back, if there's a way that keeps clear of all the dead they know about
export function thereback(g, to) { if (!ready(g)) return null; const all = g.dead ? known(g) : [], o = avoid(all, 14), a = way(g.base, to, 'quiet', busy, ...o), b = a && way(to, g.base, 'quiet', busy, ...o); return b && !all.some(q => blocks(a, q) || blocks(b, q)) ? [a, b] : null; }
export const led = (g, q) => g.runs.find(r => r.lead === q.id && !r.home);
function bang(g, r) {                                                // they're there. Now make a noise, and see if they come
  const q = g.dead.find(o => o.id === r.lead), [x, y] = near(r), name = party(g, r)[0].name; r.d = Math.min(r.d, r.path.len);
  if (!q || Math.hypot(q.x - x, q.y - y) > wide(q) + 175) { slip(g, r); log(g, `${name} got there, but the dead had already moved on.`); g.toast = g.log.at(-1).text; return; }
  ask(g, 'banging', r, { gid: q.id }); D.commit(g, 0); go(g, q, x, y, 'noise');
}
// Home again, the long way round
export function slip(g, r) { const q = g.dead.find(o => o.id === r.lead), [x, y] = near(r), p = way({ x, y }, g.base, 'fast', busy, ...avoid(q ? [{ x: q.x, y: q.y, n: q.n }] : [], 14)); if (p) { r.path = p; r.d = 0; } else back(g, r); r.home = true; r.phase = 'walk'; delete r.framed; }
export function stayIn(g, r) { g.stock.ammo += r.ammo; for (const p of party(g, r)) p.tired = Math.max(0, p.tired - 8); g.runs = g.runs.filter(q => q !== r); }      // they never got further than the door
export const place = (g, r) => g.places[r.stops[r.leg].id];
export const skip = (r, m) => { r.wait += m; }, camp = r => { r.camp = true; }, sit = (g, r, q, to) => { r.sit = { id: q.id, till: g.t + 150, t: g.t, ...(to && { to }) }; };
export const armed = r => r.ammo >= 2;
export const spend = (g, k, n) => { g.stock[k] = Math.max(0, g.stock[k] - n); };
const full = r => GOODS.reduce((s, k) => s + (r.bag[k] || 0), 0) >= r.cap;
export function take(r, k, n) { n = Math.min(n, r.cap - GOODS.reduce((s, q) => s + (r.bag[q] || 0), 0)); if (n > 0) r.bag[k] = (r.bag[k] || 0) + n; return Math.max(0, n); }

/* Odds. Bases are for an ordinary pair somewhere of middling danger */
export const nerves = w => w.reduce((m, p) => m * (has(p, 'steady') ? .87 : 1) * (has(p, 'clumsy') ? 1.17 : 1) * (p.tired > 70 ? 1.15 : 1) * (p.hp < 40 ? 1.15 : 1) * (p.mood < 25 ? 1.1 : p.mood > 72 ? .95 : 1), 1);
const local = (g, r) => { const s = r.phase === 'search' && r.stops[r.leg], [x, y] = near(r); return (.35 + 1.3 * (s ? siteDanger(g, s) : danger(g, x, y))) * worse(g); };
export const worse = g => 1.3 + Math.min(1, .03 * (day(g.t) - 1));
const lone = (g, r) => r.who.length < 2 && away(g, ...near(r)) ? 1.6 : 1;      // miles from home with nobody to look the other way, or pull you out
export const sneak = (g, r, p) => { const w = party(g, r); return clamp(lone(g, r) * p * local(g, r) * nerves(w) * L.together(g, w) * (r.mode === 'quiet' ? .85 : 1.15) * (.8 + .1 * w.length), .01, .85); };
export const fight = (g, r, p) => { const w = party(g, r); return clamp(lone(g, r) * p * local(g, r) * nerves(w) * L.together(g, w) * (w.some(q => q.skill === 'fight') ? .6 : 1) * (r.kit.crowbar ? .8 : 1) * [1, 1.35, 1, .8, .7][Math.min(4, w.length)] / arms(g), .01, .85); };
export const hold = (g, p, hand) => { const w = home(g); return clamp(p * (.35 + 1.3 * danger(g, g.base.x, g.base.y)) * worse(g) * nerves(w) * (hand && w.some(q => q.skill === 'fight') ? .6 : 1) * (hand ? [1, 1.35, 1, .85, .75][Math.min(4, w.length)] : 1), .01, .85); };

// Holding a line against `n` of them. `worn` is how good the thing in front of you still is, 0 to 1
export const press = (g, who, n, k, worn, ready) => clamp(k * n / (n + 8 * power(g, who)) * worse(g) * nerves(who) * (1.35 - .7 * worn) * (ready ? 1 : 1.4), .01, .85);

/* Harm */
// How somebody died, in words
export const died = how => /^(hunger|thirst)$|^a wound|^a bite|^a fever/.test(how) ? `died of ${how}` : /^a (bad )?fall/.test(how) ? `died after ${how}` : /^a (fight|gunfight)/.test(how) ? `died in ${how}` : `died ${how}`;
export function lose(g, id, n, how) {
  const p = member(g, id); if (p.dead) return; p.hp -= n;
  if (p.hp <= 0) { p.hp = 0; p.dead = { t: Math.floor(g.t), how }; L.mourn(g, p); log(g, `${p.name} ${died(how)}.`, 'dead'); }
}
export function hurt(g, r, how, who, soft = 1) {
  if (g.fate) { const t = g.fate; g.fate = null; return t; }                 // it's already happened, and you decided who to (drama.js)
  const in_ = home(g), up = in_.filter(p => !p.shut), w = (who || (r ? party(g, r) : up.length ? up : in_)).filter(p => !p.dead); if (!w.length) return '';
  const odds = w.map(p => has(p, 'quick') ? .5 : 1); let x = R(g) * odds.reduce((a, b) => a + b), i = 0; while ((x -= odds[i]) > 0 && i < w.length - 1) i++;
  const p = w[i], d = clamp(r ? .2 + danger(g, ...near(r)) : .5), n = Math.round((14 + R(g) * 46 * (.5 + d)) * (r && r.kit.vest ? .6 : 1) * (r && r.who?.length ? lone(g, r) ** .6 : 1) * soft * T.padded(g));
  const had = p.wound; lose(g, p.id, n, how); g.hurts = p.id; if (p.dead) return D.last(g, p, how, r);
  if (day(g.t) > 2 && !p.bite && L.teeth(how) && R(g) < .07) return L.bitten(g, p) ? `One of them bit ${p.name} through ${his(p)} sleeve.` : `${p.name}’s bleeding. ${He(p)} says ${he(p)} cut ${himself(p)} on some glass.`;
  if (!had && R(g) < .55) p.wound = true; return D.harm(g, p, n, had, L.teeth(how), how, r);
}

/* Trouble */
// Everything that isn't urgent waits its turn. Nobody starts on a story, or turns up wanting to borrow something, straight after a fight
export const lull = (g, m = 50) => !(g.last > g.t - m);
function ask(g, kind, r, c = {}) { g.last = g.t; const own = Sg.BEGIN[kind] || L.BEGIN[kind] || D.BEGIN[kind] || N.BEGIN[kind] || Mo.BEGIN[kind] || T.BEGIN[kind] || O.BEGIN[kind] || Wa.BEGIN[kind]; (g.had ||= {})[kind] = day(g.t); g.ask = { kind, run: r?.id ?? 0, c: { ...(own && { who: [] }), ...c, ...(own || START[kind] || N.START[kind] || T.START[kind] || Hu.START[kind] || O.START[kind] || Wa.START[kind])(g, r, { ...c, f: c.f = here(g, r) }), ...(own && { home: true }), f: c.f } }; if (r) r.met++; if (kind === 'knock') N.knocked(g); }
export const demand = ask;
export function options(g) { const a = g.ask, r = g.runs.find(q => q.id === a.run); const all = (TROUBLE[a.kind] || Sg.CHOICE[a.kind] || L.CHOICE[a.kind] || D.CHOICE[a.kind] || N.CHOICE[a.kind] || Mo.CHOICE[a.kind] || T.CHOICE[a.kind] || Hu.CHOICE[a.kind] || O.CHOICE[a.kind] || Wa.CHOICE[a.kind])(g, r, a.c), left = a.c.only?.map(i => all[i]).filter(o => o && !o.off); return left?.length ? left : r?.haul && (a.kind === 'crowd' || a.kind === 'chased') ? T.laden(g, r, all.filter(o => !o.off)) : all.filter(o => !o.off); }      // `only`: somebody's already decided (nerve.js)
export function choose(g, i, how, mum) {
  const o = options(g)[i], r = g.runs.find(q => q.id === g.ask.run), dead = g.people.filter(p => p.dead).length, { home: told, title, art, who } = g.ask.c; g.ask = null; g.toast = null;
  const hit = how ?? (o.risk !== undefined && R(g) < o.risk), got = o.act(hit), text = got?.text ?? got, died = g.people.filter(p => p.dead).length > dead;
  if (r) tidy(g, r); if (text && !mum) log(g, text, hit && !(o.miss && !g.hurts) ? 'hurt' : '');
  return { text, hit, died, over: over(g), ...(told && { told: { title: got?.title || title, art: got?.art || art, who } }) };
}
export function tidy(g, r) {                                                // the dead stay where they fell, and so does what nobody's left to carry
  r.who = r.who.filter(id => !member(g, id).dead);
  if (!r.who.length) { for (const k in r.kit) g.kit[k] -= r.kit[k]; g.runs = g.runs.filter(q => q !== r); return; }
  const n = GOODS.reduce((s, k) => s + (r.bag[k] || 0), 0), c = carry(g, party(g, r), r.kit, r.mode); r.cap = c;
  if (n > c) for (const k of GOODS) r.bag[k] = Math.floor((r.bag[k] || 0) * c / n);
}
export const over = g => !living(g).length;

// Past the streets you can see, nobody knows what's out there. How likely each hundred metres is to have something in it
export const NEAR = 850, away = (g, x, y) => Math.hypot(x - g.base.x, y - g.base.y) > NEAR;
const wilds = (g, x, y, w) => clamp(.015 + danger(g, x, y) * .16) * (w.some(p => has(p, 'streets')) ? .75 : 1) * (g.kit.radio ? .85 : 1);
// How many times they'd run into trouble on the way there and back, and whether they've the legs for it
export function journey(g, who, legs, mode = 'quiet', look = 40) {
  const w = who.map(id => member(g, id)), len = legs.reduce((s, l) => s + l.len, 0); let n = 0; for (const l of legs) for (let d = 50; d < l.len; d += 100) { const [x, y] = along(l, d); if (away(g, x, y)) n += wilds(g, x, y, w); }
  const hrs = len / pace(g, w, mode, 720) / 60, worn = p => p.tired + 8 + (hrs + look / 60) * (mode === 'fast' ? 24 : 19), beat = [...w].sort((a, b) => worn(b) - worn(a))[0];
  return { n, len, hrs, alone: w.length < 2, ...(beat && worn(beat) > 96 && { beat, never: worn(beat) - beat.tired > 96 }) };
}
// How often each comes up, and what there has to be there for it to happen at all
const ROAD = [['block', 3, 'road wide'], ['crowd', 3], ['van', 2, 'road'], ['fall', 1.4], ['shout', .9, 'up'], ['people', 1], ['lying', .6, 'road']];
function meet(g, r) {
  const [x, y] = near(r); if (behind(g, x, y)) return; const d = danger(g, x, y), w = party(g, r), calm = (g.hands ? .45 : 1) * (w.some(p => has(p, 'streets')) ? .75 : 1) * (g.kit.radio ? .8 : 1) / (1 + r.met * .5);
  const far = away(g, x, y), real = g.dead && !far;                    // close to home, the crowds are ones you can see. Further out you walk into them
  if (far ? r.d < (r.clear || 0) || R(g) >= wilds(g, x, y, w) * pace(g, w, r.mode) / 100 * (r.mode === 'fast' ? 1.35 : 1) : R(g) >= d * (r.mode === 'fast' ? .05 : .03) * calm * (real ? .62 : 1)) return; r.clear = r.d + 220;
  const spot = along(r.path, Math.min(r.d + 18, r.path.len)), shut = r.path.len - r.d > 45 && fits(about(...spot), 'road wide') && !behind(g, ...spot) && Math.hypot(spot[0] - g.base.x, spot[1] - g.base.y) > 60 && !wrecks(g).some(w => Math.hypot(w.x - spot[0], w.y - spot[1]) < 150);
  const f = here(g, r), kinds = ROAD.concat(r.mode === 'fast' ? [['chased', 4]] : [['chased', far ? 2 : .6]]).concat(far ? [['crowd', 3]] : []).filter(k => !real || k[0] !== 'crowd' && k[0] !== 'chased').filter(k => fits(f, k[2]) && (k[0] !== 'block' || shut) && (k[0] !== 'crowd' || !far || r.path.len - r.d > 100) && (k[0] !== 'chased' || !far || r.d > 45) && (k[0] !== 'shout' || window_(x, y)) && (k[0] !== 'lying' || day(g.t) > 1 && !r.robbed) && k[0] !== r.last && !((k[0] === 'van' || k[0] === 'people') && full(r))); let n = R(g) * kinds.reduce((s, k) => s + k[1], 0), k = 0; while ((n -= kinds[k][1]) > 0) k++;
  r.last = kinds[k][0]; if (g.dead && far && /crowd|chased/.test(r.last)) return throng(g, r, r.last === 'chased'); const b = r.last === 'shout' && window_(x, y); ask(g, r.last, r, { st: r.last === 'block' ? on(...spot) : roadAt(r), ...(b && { at: [b[1], b[2], b[4], b[5]], in: called(b) }), ...(r.last === 'block' && { spot }) });
}
// Past the streets near home nobody knows who's standing about till somebody gets there. Then they're as real as any of the others
function throng(g, r, after) {
  const [x, y] = along(r.path, after ? r.d - 32 : r.d + 62), q = { id: g.next++, n: after ? 5 + Math.floor(R(g) * 4) : 10 + Math.floor(R(g) * 26), x, y, pts: null, d: 0, len: 0, mode: after ? 'chase' : 'idle', rest: after ? 0 : 90 + Math.floor(R(g) * 200), ...(after && { run: r.id, since: g.t }) }; g.dead.push(q); return crossed(g, { r, q });
}

function move(g, r) {
  if (r.phase === 'inside') { if (!g.raid && !g.event) g.event = { kind: 'inside', run: r.id }; return; }
  if (r.wait > 0) { if (!--r.wait && r.then) O.done(g, r); return; }
  if (r.camp) { if (!dark(g.t)) { r.camp = false; risen(g, r); if (!g.runs.includes(r)) return; r.due = g.t + (r.path.len - r.d + (r.home ? 0 : r.homes[r.leg].len)) / pace(g, party(g, r), r.mode); } return; }
  if (r.sit) {                                                       // watching from a doorway till the road's clear, or it's been so long you'd want to think again
    const q = g.dead?.find(o => o.id === r.sit.id), on = q && blocks(r.path, q, r.d - 15, r.sit.to ?? r.d + 130); if (on && g.t < r.sit.till) return;
    r.due += g.t - (r.sit.t ?? g.t); delete r.sit; if (q) r.past[q.id] = on ? 0 : g.t + 4; if (!on) g.toast = `They’ve gone. ${whoall(party(g, r))} ${r.who.length > 1 ? 'are' : 'is'} on the move again.`; return;
  }
  if (r.phase === 'search') return r.stops[r.leg].look && !r.skip ? looked(g, r) : search(g, r);
  if (r.phase === 'mop') return mop(g, r); if (r.phase === 'hunt') return Hu.stalk(g, r, prowl);
  if (r.lead && !r.home) { const q = g.dead?.find(o => o.id === r.lead), [x, y] = near(r); if (r.d >= r.path.len || q && r.d > 40 && Math.hypot(q.x - x, q.y - y) < wide(q) + 3) return bang(g, r); }      // there, or they've been seen already
  if (r.meet && joined(g, r)) return;
  const v = pace(g, party(g, r), r.mode); { const w = !r.lure && wrecks(g).find(w => (shuts(w) || w.left > 0 && !r.haul && space(r) > 0) && !r.thru?.includes(w.id) && blocks(r.path, w, r.d, r.d + v, 5)); if (w) { (r.thru ||= []).push(w.id); if (r.haul || w.left) { const at = [w.x, w.y]; return ask(g, w.left ? 'van' : 'block', r, { st: on(...at), spot: at, wreck: w.id }); } r.wait += 5; return; } }      // they know where the gap is
  if (!r.lure) { const h = S.ahead(g, r, v), q = horde(g, r); if (q) return crossed(g, { r, q }); if (h) { r.d = Math.max(r.d, h.d - 4); return brush(g, r, h.lot); } }
  for (let d = r.d; d < Math.min(r.d + v + 60, r.path.len); d += 30) S.stamp(g, ...along(r.path, d)); r.d += v; if (g.t % 2 === 0) scout(g, ...near(r)); if (r.hide && r.d >= r.hide.d) { const { id, d, to } = r.hide; delete r.hide; r.d = d; return sit(g, r, { id }, to); } if (r.bed && r.d >= r.bed.d) { r.d = r.bed.d; camp(r); return log(g, `${whoall(party(g, r))} stopped for the night in ${r.bed.at}.`); } if (r.haul && T.heave(g, r)) return; if (Hu.smells(g, r)) return ask(g, 'dogs', r, { st: roadAt(r) }); { const o = O.road(g, r); if (o) return ask(g, o[0], r, o[1]); }
  const left = (r.path.len - r.d + (r.home ? 0 : r.homes[r.leg].len)) / v;
  if (dark(g.t) && !r.dusk && !r.lure && hour(g.t) >= 20) { r.dusk = true; if (left > 14 && !behind(g, ...near(r))) return ask(g, 'dusk', r, { st: roadAt(r), left, bed: lodging(g, r) }); }
  if (!r.lure) steer(g, r); if (r.d < r.path.len) return r.lure ? 0 : meet(g, r); if (r.lead && !r.home) return;
  if (r.home) return arrive(g, r);
  if (r.visit) { const s = r.stops[r.leg]; r.d = r.path.len; scout(g, s.x, s.y); r.phase = 'search'; r.skip = true; return O.there(g, r); }
  { const s = r.stops[r.leg], m = !s.fetch && !s.clear && O.lives(g, s); if (m && !s.camp) { s.camp = m.id; s.title = O.at(m.base); delete r.claim; } }      // somebody lives there, whichever way it was picked
  if (r.stops[r.leg].camp) { const s = r.stops[r.leg]; r.d = r.path.len; scout(g, s.x, s.y); r.phase = 'search'; r.skip = true; if (O.camp(g, s.camp)) { r.talked = s.camp; return ask(g, 'theirgate', r, { id: s.camp }); } log(g, `There was nobody left at ${s.title}.`); return; }
  if (r.stops[r.leg].hunt) { const s = r.stops[r.leg]; r.d = r.path.len; scout(g, s.x, s.y, SCOUT); return Hu.begin(g, r, s); }
  if (r.stops[r.leg].snares) { r.d = r.path.len; r.phase = 'search'; Hu.check(g, r); r.wait = 8; return onward(g, r); }
  if (r.stops[r.leg].fetch) { const k = r.stops[r.leg].fetch; r.d = r.path.len; r.phase = 'search'; if (T.pickup(g, r, k)) { r.wait = 10; log(g, `They’ve got hold of ${T.the(k)}.`); } return onward(g, r); }
  if (r.stops[r.leg].clear) { r.phase = 'mop'; r.mop = 0; r.d = r.path.len; r.spot = null; return; }
  if (r.stops[r.leg].look) { const s = r.stops[r.leg]; scout(g, s.x, s.y, SCOUT); r.d = r.path.len; r.wait = 12; r.phase = 'search'; return; }
  { const o = !r.auto && O.rival(g, r, r.stops[r.leg]); if (o) { r.d = Math.max(0, r.path.len - 1); return ask(g, 'rivals', r, o); } }
  const s = r.stops[r.leg], first = !g.places[s.id], pl = inside(g, s), d = siteDanger(g, s); scout(g, s.x, s.y); r.phase = 'search'; r.look = 0; r.settle = 6; r.grab = r.skip = false; r.d = r.path.len;
  if (g.hands && !r.auto && (pl.all || pl.find || r.claim || E.waiting(g, s.id))) { r.phase = 'inside'; return; }
  if (pl.stripped && first) { const m = O.camp(g, pl.by); log(g, `${m?.known > 1 ? O.lot(m) : 'Somebody'} had already emptied ${spoken(s)}.`); g.toast = g.log.at(-1).text; return; }
  if (!first && !pl.all || r.easy) return;
  const c = { at: whereat(s) };
  if (first) { if (enclosed(g, s.id)) { if (R(g) < .1 + d * .5) pl.nest = true; } else if (!g.kit.dog && !g.runs.some(q => q.stray) && !r.met && R(g) < .02) return ask(g, 'dog', r, c); else if (R(g) < .1 + d * .6) pl[s.kind !== 'home' && R(g) < .35 ? 'locked' : 'nest'] = true; }      // and it stays that way until somebody sorts it out
  if (pl.locked) ask(g, 'locked', r, c); else if (pl.nest) ask(g, 'inside', r, c);
}
// A horde across the road up ahead, before they've walked into it. What you do about it is up to you
// One you know about, you're looking out for. One you don't, it depends how much there is in the way
function horde(g, r) { const [x, y] = near(r), far = q => (q.first !== undefined && g.t - q.first > 60 ? 115 : 48 + (q.id * 37 + r.id * 53) % 68) * (dark(g.t) ? .6 : 1); return (g.dead || []).find(q => { const see = far(q); return q.n >= S.HORDE && !(r.past?.[q.id] > g.t) && !(q.mode === 'chase' && q.run === r.id) && Math.hypot(q.x - x, q.y - y) < see + 60 && blocks(r.path, q, r.d, r.d + see) && !behind(g, q.x, q.y) && seen(g, q); }); }
// One or two of them on the way. More often than not they're dealt with, or they never look round
function brush(g, r, lot) {
  const w = party(g, r), n = lot.length, st = roadAt(r), [x, y] = [lot[0].x, lot[0].y];
  if (n > 2 || n > 1 && w.length < 2) { const q = S.muster(g, lot); return crossed(g, { r, q }); }
  if (R(g) > (r.mode === 'quiet' ? .5 : .8) * (w.some(p => has(p, 'clumsy')) ? 1.3 : 1) * (dark(g.t) ? .85 : 1)) { for (const q of lot) q.pass = g.t + 20; return; }
  if (R(g) < fight(g, r, .16 * n)) { const q = S.muster(g, lot); (r.past ||= {})[q.id] = g.t + 45; return ask(g, 'close', r, { st, gid: q.id, n, who: [pick(g, w).id] }); }
  S.fell(g, lot); r.wait += n * 2; r.fell = { t: g.t, n, st }; S.hear(g, x, y, 34, .5);
}
// Sent out to clear a street: one after another till there's nobody left standing in it
function mop(g, r) {
  const s = r.stops[r.leg], w = party(g, r), [x, y] = near(r), at = q => Math.hypot(q.x - x, q.y - y), st = roadAt(r, r.path.len); if (r.took_) { if (!group(g, r.took_.id)) r.mop += r.took_.n; delete r.took_; }
  for (const o of [...g.dead || []]) if (o.n < S.HORDE && o.mode !== 'hunt' && o.mode !== 'chase' && Math.hypot(o.x - s.x, o.y - s.y) < 105 && !behind(g, o.x, o.y)) S.scatter(g, o);      // a few of them together are still some of them
  const lot = S.around(g, s.x, s.y, 95).sort((a, b) => at(a) - at(b)), q = lot[0], big_ = (g.dead || []).find(q => q.n >= S.HORDE && !(r.past?.[q.id] > g.t) && Math.hypot(q.x - s.x, q.y - s.y) < 115); if (big_) return crossed(g, { r, q: big_ });
  if (!q || r.quit || r.mop >= 5 + w.length * 5 || dark(g.t)) { swept(g, r, dark(g.t) ? 'dark' : 'tired'); r.phase = 'search'; return onward(g, r); }
  const m = lot.filter(o => Math.hypot(o.x - q.x, o.y - q.y) < 11).slice(0, w.length + 1); r.spot = [q.x, q.y]; r.wait = 3 + m.length * 2; S.stamp(g, q.x, q.y);
  if (R(g) < fight(g, r, .085 * m.length)) { const o = S.muster(g, m); (r.past ||= {})[o.id] = g.t + 45; r.took_ = { id: o.id, n: m.length }; return ask(g, 'close', r, { st, gid: o.id, n: m.length, who: [pick(g, w).id] }); } r.mop += m.length; S.fell(g, m); S.hear(g, q.x, q.y, 45, .4);
}
function swept(g, r, why) {
  const s = r.stops[r.leg], w = party(g, r), st = roadAt(r, r.path.len), left = S.around(g, s.x, s.y, 95).length; r.cleared = { n: r.mop, left, st, x: s.x, y: s.y, ...(goeson(st, s) && { part: true }), ...(left && { why }) }; delete r.spot; delete r.took_; delete r.quit; scout(g, s.x, s.y);
  if (r.mop) log(g, `${whoall(w)} killed ${count(r.mop)} of them on ${st}.${left ? left === 1 ? ' There’s still one there.' : ' There are still some there.' : ''}`);
}
const goeson = (st, s) => net.edges.some(e => e.name === st && e.p.some((v, i) => i % 2 === 0 && Math.hypot(v - s.x, e.p[i + 1] - s.y) > 130));      // a long road, and they've only done one bit of it
// In the park, somebody might be lying in the long grass. Near home it's one of the ones who's really there. Further out nobody knows
function prowl(g, r) {
  const [x, y] = r.spot, w = party(g, r), mob = (g.dead || []).find(q => q.n >= S.HORDE && !(r.past?.[q.id] > g.t) && Math.hypot(q.x - x, q.y - y) < 95); if (mob) { crossed(g, { r, q: mob }); return true; }
  const lot = S.around(g, x, y, 12).filter(q => !(q.pass > g.t)); if (lot.length) { if (R(g) > .55) { for (const q of lot) q.pass = g.t + 25; return false; } if (lot.length > 2 || R(g) < fight(g, r, .2 * lot.length)) { const q = S.muster(g, lot); (r.past ||= {})[q.id] = g.t + 60; ask(g, 'grass', r, { gid: q.id, n: lot.length, p: pick(g, w).id }); return true; } S.fell(g, lot); r.wait += 2 * lot.length; return false; }
  if (away(g, x, y) && r.met < 3 && R(g) < wilds(g, x, y, w) * .055) { ask(g, 'grass', r, { n: 1 + Math.floor(R(g) * 3), p: pick(g, w).id }); return true; } return false;
}
// They've had their look round, and they can say what's there
const ROUND = { 'the path': 'the park', 'the footpath': 'the streets out there', 'the road': 'the streets out there' };
function sawit(g, r) { const s = r.stops[r.leg], at = roadAt(r), st = ROUND[at] || at; r.looked = { x: s.x, y: s.y, st, f: here(g, r) }; log(g, `${sentence(party(g, r).map(p => p.name))} had a good look round ${st}.`); }
function looked(g, r) { sawit(g, r); return onward(g, r); }
function search(g, r) {
  const s = r.stops[r.leg], pl = inside(g, s), sum = () => GOODS.reduce((n, k) => n + pl.left[k], 0);
  if (r.skip) return onward(g, r); if (r.easy && !(r.settle > 0)) return onward(g, r);      // it's empty, and it's been checked. All they've got to do is move in
  if (r.settle > 0) { r.settle--; return; }
  if (pl.find) { g.kit[pl.find] = (g.kit[pl.find] || 0) + 1; r.kit[pl.find] = (r.kit[pl.find] || 0) + 1; log(g, FOUND[pl.find](spoken(s)), 'find'); r.found = pl.find; pl.find = null; r.cap = carry(g, party(g, r), r.kit, r.mode); }
  r.look += rate(party(g, r), r.mode);
  while (r.look >= 1 && !full(r) && sum() && !(r.grab && (r.near = (r.near || 0) + 1) > 6)) { r.look--; const k = wanted(g, r, pl.left); pl.left[k]--; r.bag[k] = (r.bag[k] || 0) + 1; }
  pl.all = sum(); if (full(r) || !pl.all || r.near > 6) { r.near = 0; if (R(g) < .16) { g.scraps ||= []; const left = SCRAPS.map((_, i) => i).filter(i => !g.scraps.includes(i)); if (left.length) { const i = pick(g, left); g.scraps.push(i); log(g, SCRAPS[i], 'scrap', s.title); r.scrap = SCRAPS[i]; } } onward(g, r); }
}
const FOUND = { pack: t => `A decent rucksack in ${t}.`, crowbar: t => `A crowbar in ${t}. That’ll open most doors.`, vest: t => `A stab vest in ${t}.`, radio: t => `A wind-up radio in ${t}. It still works.` };
const TARGET = { food: 36, water: 36, medicine: 4, materials: 7, fuel: 4, ammo: 8 }, WORTH = { food: 1, water: 1, medicine: .8, materials: .35, fuel: .4, ammo: .6 };
function wanted(g, r, left) {
  const opts = GOODS.filter(k => left[k] > 0); if (left[r.want] > 0) return r.want;
  return opts.sort((a, b) => score(b) - score(a))[0];
  function score(k) { const goal = TARGET[k] + (k === 'materials' ? Math.min(20, price(g, unfinished(g))) : 0); return WORTH[k] * goal / TARGET[k] / (.25 + (g.stock[k] + (r.bag[k] || 0)) / goal); }
}
export function onward(g, r) {
  if (r.claim || r.mine) { const s = r.stops[r.leg], pl = inside(g, s); if ((g.hands && !r.auto ? r.mine === s.id : !r.skip && !pl.nest && !pl.locked) && canClaim(g, s)) { claim(g, s, pl, r); r.took = spoken(s); delete r.miss; } }
  delete r.clear; if (!r.haul && !full(r) && r.leg < r.stops.length - 1 && !dark(g.t)) { r.leg++; r.path = r.legs[r.leg]; } else { if (!r.home) miss(r, r.haul || full(r) ? 'full' : 'dark', r.stops.slice(r.leg + 1)); r.path = r.homes[r.leg]; r.home = true; }
  r.d = 0; r.phase = 'walk'; r.look = 0;
}
/* Out of one building with room still in the bags, and another right there. George: "there should be an option to keep going and
   continuing to search. A kind of risk/reward thing for people to consider if you've still got space for items" */
export const space = r => Math.floor(r.cap - GOODS.reduce((s, k) => s + (r.bag[k] || 0), 0));
export const could = (g, r) => !!r && !!g.hands && g.runs.includes(r) && r.home && r.phase === 'walk' && !r.d && !r.auto && !r.haul && !r.claim && !r.lure && space(r) >= 3 && !g.ask && !g.deed && hour(g.t + r.wait) < 19.5 && !dark(g.t + r.wait) && party(g, r).some(p => p.hp >= 20 && p.tired + r.wait * .32 < 90);
const worth = (g, b) => { const p = g.places[b.id], e = p ? p.left : expect(b, rich(g)); return GOODS.reduce((s, k) => s + Math.min(e[k] || 0, 14) * WORTH[k], 0); };
export function doors(g, r, all) {                                    // the best few, and only one ordinary house among them
  const s = r.stops[r.leg], been = new Set([g.base.id, ...g.held.map(b => b.id), ...g.runs.flatMap(q => q.stops.slice(0, q === r ? q.leg + 1 : undefined).map(o => o.id))]), off = b => Math.hypot(b.x - s.x, b.y - s.y); let house = false;
  return all.filter(b => !been.has(b.id) && b.kind !== 'outbuilding' && off(b) < 125 && worth(g, b) >= 2.5).map(b => [worth(g, b) * (1 - .6 * risky(g, b)) / (55 + off(b)), b]).sort((a, b) => b[0] - a[0]).map(q => q[1]).filter(b => b.kind !== 'home' || !house && (house = true)).slice(0, 5);
}
export function another(g, r, s, to, from) {
  r.stops = [...r.stops.slice(0, r.leg + 1), s]; r.legs = [...r.legs.slice(0, r.leg + 1), to]; r.homes = [...r.homes.slice(0, r.leg + 1), from]; r.leg++; r.path = to; r.d = 0; r.home = false; r.more = (r.more || 0) + 1; if (r.near && !enclosed(g, s.id)) delete r.near;
  const w = party(g, r); r.due = g.t + r.wait + (to.len + from.len) / pace(g, w, r.mode) + 10 + space(r) / rate(w, r.mode); log(g, `${sentence(w.map(p => p.name))} went on to ${spoken(s)}.`);
}
function arrive(g, r) {
  const more = Hu.landed(g, r), news = E.told(g, r); if (r.stray) { g.kit.dog = 1; note(g, 'There’s a dog in the house now. It’s eaten, and it’s asleep by the door.', 'joined'); }
  if (r.load) for (const k in r.load) { const n = Math.min(r.load[k], r.bag[k] || 0); if (n > 0) { r.bag[k] -= n; g.stock[k] += n; } } Wa.brought(g, r);
  for (const k of GOODS) g.stock[k] += r.bag[k] || 0; g.stock.ammo += r.ammo; g.runs = g.runs.filter(q => q !== r); g.runsDone++; { const w = party(g, r), n = GOODS.reduce((s, k) => s + (r.bag[k] || 0), 0); L.ready(g); if (r.newfrom && w.some(p => p.id === r.new)) { const x = member(g, r.new), l = w.filter(p => p !== x); note(g, l.length ? `${x.name} came home with ${whoall(l)} from ${r.newfrom}.` : `${x.name} got here on ${his(x)} own, from ${r.newfrom}.`, 'joined'); } for (const p of w) { p.did.runs++; p.did.got += n / w.length; for (const q of w) if (q.id > p.id) L.bond(g, p, q, r.hurt || r.lost ? 9 : 5); } }
  const w = party(g, r), went = (r.went || r.who).map(id => member(g, id)), dead = went.filter(p => p?.dead), sore = r.hurt || w.filter(p => p.wound && !r.sore?.includes(p.id)).length, camp = r.talked && O.camp(g, r.talked), been = r.stops.slice(0, r.leg + 1).filter(s => !s.look && !s.camp && !(r.short?.all)), visit = camp && { n: camp.known > 1 ? O.lot(camp) : '' };
  const got = list(r.bag), who = w.map(p => p.name), t = `${sentence(who)} ${who.length > 1 ? 'are' : 'is'} back${got.length ? `${r.snares ? ' from the snares' : ''} with ${sentence(got)}` : r.snares && r.fresh === 0 ? '. There was nothing in the snares' : r.looked || r.cleared || r.haul || r.pups || visit || r.short?.all ? '' : r.took ? ` from ${r.took}` : ', empty-handed'}.${r.short && w.length ? ` ${fellshort(r.short, w)}` : ''}`;
  if (r.lure) { const q = r.led && g.dead?.find(o => o.id === r.lead); log(g, `${who[0]} is back.${q && q.mode === 'noise' ? ' The dead are still going the other way.' : ''}`, 'back'); g.toast = g.log.at(-1).text; return; }
  log(g, t, 'back'); if (O.homecoming(g, r)) return; if (r.stolen) O.coming(g, 1, 'unasked', r.stolen); if ((r.ate || r.gave || r.stolen) && !sore) { g.toast = t; return; } if (r.haul) { T.landed(g, r); if (!dead.length && !r.behind && !r.new) return; } const hunted = r.hunted && { ...r.hunted, more, fresh: Math.floor(r.fresh || 0), ...(r.pups && { pups: true }) };
  const plain = !sore && !dead.length && !r.behind && !r.new && !r.found; if (g.hands && (r.near && r.took || r.snares) && plain && !news) g.toast = t; else if (g.hands) (r.took && !got.length && plain && !news) || (g.backs ||= []).push({ ...(news && { news }), ...(r.short && { short: fellshort(r.short, w), ...(r.short.all && { none: r.short.why }) }), ...(visit && { visit }), ...(r.freed && { freed: r.freed }), ...(been.length && been.every(s => g.places[s.id]?.all && !GOODS.some(k => g.places[s.id].left[k] >= 1)) && { bare: true }), ...(r.fell && { fought: true }), ...(dead.length && { died: dead.map(p => ({ id: p.id, how: p.dead.how })) }), ...(g.dead?.some(q => q.mode === 'chase' && q.run === r.id || q.mode === 'hunt') && { after: true }), ...(r.ran && { ran: true }), ...(r.near && { near: true }), ...(r.looked && { looked: r.looked }), ...(r.cleared && { cleared: r.cleared }), ...(hunted && { hunted }), ...(r.took && { took: r.took }), ...(r.miss && { miss: r.miss }), who: [...r.who], bag: Object.fromEntries(GOODS.filter(k => r.bag[k] >= 1).map(k => [k, Math.floor(r.bag[k])])), lost: dead.length, ...(r.behind && { left: r.behind }), hurt: sore, find: r.found || null, new: r.new || null }); else g.toast = t;
}

/* Life at home */
export const need = g => { const w = living(g); return { food: (1 - .28 * doing(g, 'kitchen')) * w.reduce((s, p) => s + 2 * (has(p, 'small') ? .5 : has(p, 'big') ? 1.5 : 1), 0) + (g.kit.dog ? 1 : 0) + (T.barks(g) ? 1 : 0) + (g.ways?.captive ? 2 : 0), water: (w.length + (g.ways?.captive ? 1 : 0)) * 2 }; };
export const days = (g, k) => { const n = need(g)[k]; return n ? g.stock[k] / n : 0; };
// Whoever's up. And whether the house would know something was out there: it's light, or somebody's up who isn't meant to be watching, or it's
// whoever's on watch, the dog or a light sleeper. In the small hours that's been settled for the night (`night`), and before then it's them, not last night's
export const awake = g => home(g).filter(p => !p.shut && !asleep(g, p)), heeds = g => !dark(g.t) || awake(g).some(p => p.task !== 'watch') || (g.watched ?? !!(awake(g).length || g.kit.dog || T.barks(g) || home(g).some(p => !p.shut && has(p, 'sleeper'))));
export const asleep = (g, p) => g.ask?.c?.up?.includes ? !g.ask.c.up.includes(p.id) : !(p.roused > g.t) && p.task !== 'watch' && !(g.late > g.t && ['wall', 'board', 'fit', 'sweep'].includes(p.task)) && (hour(g.t) >= 22 || hour(g.t) < 6 || p.lie > g.t && p.task === 'rest');      // through the night, or the morning after sitting up through one
// Slowly, and not in the middle of anything else, so it has to be told on its own
export function fade(g, p, n, how) { if (g.deed && (g.deed.a === p.id || g.deed.who?.includes?.(p.id)) && p.hp <= n) { p.hp = 1; return; } const r = g.runs.find(q => q.who.includes(p.id)), told = p.bite?.known, shut = !!p.shut, by = !r && !shut && p.hp <= n && L.closest(g, p, awake(g)), at = r && (r.camp ? 'while they were holed up for the night' : r.home ? 'on the way home' : r.phase === 'walk' ? 'on the way out' : r.stops[r.leg].look && r.phase !== 'hunt' ? 'out on the road' : `in ${spoken(r.stops[r.leg])}`);
  lose(g, p.id, n, how); if (p.dead) (g.gone ||= []).push({ id: p.id, how, out: !!r, ...(told && { told: true }), ...(r ? { at, alone: r.who.length < 2 } : { shut, by: by?.id || 0 }) }); }
function meal(g) {
  const n = need(g), w = living(g);
  for (const [k, miss, hit] of [['food', 'hungry', 4], ['water', 'dry', 9]]) {
    const want = n[k] / 3, short = clamp(1 - g.stock[k] / want); spend(g, k, want); if (k === 'food') Hu.eaten(g, want);
    for (const p of w) if (short > .02) { p[miss] += short; fade(g, p, hit * short, k === 'food' ? 'hunger' : 'thirst'); } else p[miss] = 0;
    if (short > .5 && !g['out' + k]) { g['out' + k] = true; log(g, k === 'food' ? 'There’s nothing left to eat.' : 'The water’s gone.', 'hurt'); g.toast = g.log.at(-1).text; } else if (short < .02) g['out' + k] = false;
  }
}
function hourly(g) {
  Sg.aftermath(g);
  const h = Math.floor(hour(g.t)), at = home(g), medic = at.some(p => p.skill === 'heal' && !asleep(g, p)), saving = L.short(g);
  for (const p of living(g)) {
    const away = out(g, p), r = away && g.runs.find(q => q.who.includes(p.id)), sleep = !away && asleep(g, p) || r?.camp;
    p.tired = clamp(p.tired + (sleep ? -9 * (1 + .5 * doing(g, 'beds')) : p.task === 'wall' && !away ? 8 : away ? (r.mode === 'fast' ? 24 : 19) : p.task === 'rest' || p.task === 'apart' ? -2 : 5), 0, 100);
    if (p.wound) {
      if (!away && !asleep(g, p) && g.stock.medicine >= 1 && !saving) { g.stock.medicine--; p.wound = false; p.hp = Math.min(100, p.hp + (medic ? 10 : 4) + 6 * doing(g, 'infirmary')); log(g, `${p.name}’s wound is clean and dressed.`); }
      else { fade(g, p, .6, 'a wound that wouldn’t close'); if (R(g) < .02 && g.ask?.kind !== 'dose') p.wound = false; }
    } else if (!away && !p.hungry && !p.dry && !p.dead) p.hp = Math.min(100, p.hp + (.08 + (p.task === 'rest' ? .07 : 0)) * (has(p, 'tough') ? 1.6 : 1) * (1 + .5 * doing(g, 'beds') + 1.1 * doing(g, 'infirmary')));
  }
  if (h === 8 || h === 13 || h === 19) meal(g);
  if (h === 0) { g.heat = g.heat.map(([x, y, v]) => [x, y, v * .55]).filter(q => q[2] > .02); g.night = 60 + Math.floor(R(g) * 210); }
  if (h === 12) { delete g.watched; delete g.dozed; } if (h % 4 === 2) fill(g);
  if (day(g.t) > 1 && h > 8 && h < 18 && g.dead && at.length && !outside(g).length && R(g) < .012 + crowd(g.base.x, g.base.y) * .03) drift(g, 380);
  if (h === 6) morning(g);
  if (h === 10 && at.length && !g.runs.some(r => r.phase === 'x') && day(g.t) > 2 && !g.deed && !g.ask && !outside(g).length && !g.dead?.some(q => q.mode === 'hunt') && R(g) < T.dealers(g) * Wa.dealers(g)) trader(g);
  T.hourly(g, h); Hu.rounds(g, h); O.hourly(g, h); Wa.hourly(g, h); L.live(g, h); breakout(g); N.roam(g);
}
// Every ten minutes, so nothing's lost if they're called away
function chores(g) {
  { const a = home(g); if (a.length && !g.runs.length && a.every(p => p.shut)) for (const p of a) if (p.shut.why !== 'bite') L.release(p); }      // nobody left to keep the door shut on them. Somebody who's been bitten stays put, because that's what they chose
  for (const p of home(g)) {
    if (p.dead || asleep(g, p)) continue;
    if (p.task === 'board' && g.boards < solid_(g) && g.stock.materials > .05) { const n = Math.min((p.skill === 'build' ? 1 : .5) * L.zeal(p) / 6, g.stock.materials / 1.5 / thrift(g), solid_(g) - g.boards); spend(g, 'materials', n * 1.5 * thrift(g)); g.boards += n; if (g.boards > 5) g.broke = false; }
    if (p.task === 'boil') { if (!(p.pot > 0) && g.stock.fuel >= 1) { spend(g, 'fuel', 1); p.pot = POT; } if (p.pot > 0 && --p.pot === 0) g.stock.water += 8; }
  }
}
function morning(g) {
  const at = home(g), medic = at.some(p => p.skill === 'heal'), treated = [];
  if (!L.short(g)) for (const p of at.sort((a, b) => a.hp - b.hp)) if (p.hp < 65 && g.stock.medicine >= 1) { g.stock.medicine--; p.hp = Math.min(100, p.hp + (medic ? 13 : 8)); treated.push(p.name); }
  if (treated.length) log(g, `${sentence(treated)} had some of the medicine.`);
  if (g.rain) { const n = 4 + Math.min(8, Math.floor(g.base.area / 120)); g.stock.water += n; log(g, `We caught some rain in the buckets: ${n} water.`); }
  g.dry = g.rain ? 0 : (g.dry || 0) + 1; const tubs = having(g, 'water').length; if (tubs) { const n = butts(doing(g, 'water'), tubs, g.rain, g.dry); g.stock.water += n; log(g, `${n} water from the butts.${!g.rain && g.dry >= 3 ? ' It hasn’t rained for days, and they’re nearly empty.' : ''}`); }
  Hu.rot(g);
  g.rain = R(g) < .34; log(g, `Day ${day(g.t)}.`, 'day'); if (day(g.t) > 2) creep(g);
}
function trader(g) {
  const rich = GOODS.filter(k => k !== 'ammo' && g.stock[k] >= 6).sort((a, b) => g.stock[b] / TARGET[b] - g.stock[a] / TARGET[a]).slice(0, 2), poor = GOODS.filter(k => !rich.includes(k)).sort((a, b) => g.stock[a] / TARGET[a] - g.stock[b] / TARGET[b]);
  const val = { food: 1, water: 1, medicine: 2.5, materials: 1, fuel: 1.6, ammo: 2 };
  const deals = rich.map((a, i) => { const b = poor[i], n = 6; return [a, n, b, Math.max(1, Math.round(n * val[a] / val[b] * (T.bargain(g) + Wa.bargain(g))))]; }); if (deals.length) ask(g, 'swap', null, { deals });
}
// How likely it is that some of them come tonight. The fewer there are round here, the less likely
export function tonight(g) { const zone = g.zone; g.zone = null; const d = danger(g, g.base.x, g.base.y) + grim(g.base) * .5; g.zone = zone; return clamp((d - .06) * .7 - (g.base.cover - 3) * .04 - g.boards * .006, .02, .75) * (day(g.t) === 2 ? .35 : 1); }
function night(g) {
  g.boards = Math.max(0, g.boards - .7);
  g.night = null; const at = home(g); if (!at.length) return;
  const w = at.filter(p => p.task === 'watch').length + at.filter(p => p.task !== 'watch' && has(p, 'sleeper')).length * .5 + (g.kit.dog || T.barks(g) ? .5 : 0) + .6 * doing(g, 'lookout'); { const s = spread(g), need = Math.max(1, s.thin); g.watched = w >= need || R(g) < w / need; g.dozed = Mo.dozed(g); if (g.dozed) g.watched = false; }
  if (R(g) >= tonight(g)) { if (day(g.t) > 2 && (!g.drawn || R(g) < .1 + crowd(g.base.x, g.base.y) * .3)) g.drawn = !!drift(g, g.drawn ? 520 : 320) || g.drawn; return; } if (!ready(g) || !g.dead) { const c = { ready: heeds(g), woke: wake(g) }; return ask(g, 'door', null, c); }
  raid(g); if (day(g.t) > 12 && R(g) < .2 + day(g.t) * .008) raid(g);
}
// Everybody out of bed, and who had to be woken
const wake = g => { const l = home(g).filter(p => !p.shut && asleep(g, p)).map(p => p.id); D.rouse(g, 60); return l; };
/* How the house found out, at night: who heard them, or why nobody did. `woke` is whoever was in bed. With nobody in bed there's nothing to explain, unless
   there was somebody at the window. George: "'Whoever was on watch' also sounds stupid". We always know who it was */
export function alarm(g, { ready: saw = g.watched !== false, woke = [] } = {}) {
  if (!dark(g.t)) return ''; const at = home(g).filter(p => !p.shut && !p.sick), up = at.find(p => p.task === 'watch' && p.name !== g.dozed), slept = at.filter(p => woke.includes(p.id)), late = at.find(p => p !== up && p.name !== g.dozed && !slept.includes(p)), them = q => { const l = slept.filter(p => p !== q); return !l.length ? '' : l.length > 1 && l.length >= at.length - 1 ? 'everybody' : l.length > 2 ? 'the others' : sentence(l.map(p => p.name)); };
  if (!saw) return up ? `${up.name} was on watch, and didn’t see them in time.` : g.dozed ? `${g.dozed} was meant to be on watch, and had gone to sleep.` : 'Nobody was on watch.';
  if (up) return them() ? `${up.name} was on watch, and has woken ${them()} up.` : `${up.name} was on watch, and saw them coming.`; if (!slept.length) return ''; if (late) return `${late.name} was still up, and has woken ${them()}.`;
  if (g.kit.dog || T.barks(g)) return `The dog’s barking, and it’s woken ${them()} up.`; const ear = slept.find(p => has(p, 'sleeper')); return ear ? them(ear) ? `${ear.name} heard them, and has woken ${them(ear)} up.` : `${ear.name} heard them.` : '';
}
// Some of them have reached something of yours
function besiege(g, { q, wall: w, door, run }) {
  if (door && Math.hypot(q.x - g.base.x, q.y - g.base.y) > 60) return; q.knows = g.t; const at = home(g); if (!at.length) { q.mode = 'idle'; q.rest = 60; return; }
  const who = at.filter(p => p.hp >= 40 && p.tired < 88 && !p.shut && !p.sick).map(p => p.id), saw = heeds(g); if (g.table) { const l = at.filter(p => g.table.who.includes(p.id)); delete g.table; if (l.length) note(g, l.length > 1 ? 'Nobody finished their dinner.' : `${l[0].name} didn’t finish ${his(l[0])} dinner.`); } ask(g, 'siege', null, { gid: q.id, wid: w?.id || 0, round: 0, n: q.n, ready: saw, woke: wake(g), who: who.length ? who : at.slice(0, 1).map(p => p.id), st: w?.st || 'the alley' });
}
export function defend(g, id) { const c = g.ask.c; c.who = c.who.includes(id) ? c.who.filter(x => x !== id) : [...c.who, id]; }
function look(g) {                                                    // the first you know of it
  for (const q of g.dead) if (q.mode === 'hunt' && !q.told && seen(g, q)) { q.told = true; if (!heeds(g) && !held_in(g, q.x, q.y) && Math.hypot(q.x - g.base.x, q.y - g.base.y) > 90) { q.told = false; continue; } g.alert = { id: q.id, n: q.n, x: q.x, y: q.y }; }
}

/* One minute. Stops at anything that needs you. If there's nobody left, whatever they were in the middle of is never finished */
export function tick(g) {
  if (over(g)) { delete g.deed; return false; } if (g.ask) return false; const doing_ = g.deed; if (doing_ && g.t >= doing_.due) { D.settle(g); return true; } const busy_ = () => g.ask || g.deed;
  if (doing_) { if (g.night) g.night = Math.max(g.night, g.t % DAY + 2); } else if (g.gone?.length && !g.event) g.event = { kind: 'died', ...g.gone.shift() }; if (!doing_ && g.backs?.length && !g.event) g.event = { kind: 'back', ...g.backs.shift() }; if (!doing_ && Array.isArray(g.post) && g.post.length && !g.event) g.event = g.post.shift();
  if (doing_?.go) { const r = g.runs.find(r => r.id === doing_.run); if (r) r.d += strides(g, r); }      // they're creeping past, or running, and it gets them somewhere
  g.t++; if (g.t % 60 === 0) hourly(g);
  if (g.night && g.t % DAY === g.night && !busy_()) night(g);
  if (g.table && g.t >= g.table.due && !busy_()) Mo.served(g);
  if (g.t % 10 === 0) { chores(g); work(g); sweep(g); clearing(g); share(g); if (g.sweep && !g.deed) { g.sweep = false; shutIn(g); } if (!busy_()) disturbed(g); L.soon(g); O.soon(g); }
  const met = walk(g); if (g.dead) { look(g); if (g.t % 5 === 0 || g.runs.some(r => r.phase === 'walk')) notice(g); if (!busy_()) street(g); } if (met && !busy_()) besiege(g, met); if (!busy_()) { const b = bump(g); if (b) crossed(g, b); }
  for (const r of [...g.runs]) { if (busy_()) break; tidy(g, r); if (g.runs.includes(r)) move(g, r); }
  return true;
}
function crossed(g, { r, q }) {                                      // a run meets some of them on the street
  const at = (r.past ||= {}, near(r)), m = Math.hypot(q.x - at[0], q.y - at[1]), wall_ = Math.sqrt(g.base.area) / 2, st = on(q.x, q.y, roadAt(r)), old = q.old && g.t - q.old[3] < 45 ? on(q.old[0], q.old[1]) : '', met = q.first !== undefined && g.t - q.first > 25, after = q.mode === 'chase' && q.run === r.id;
  const door = Math.hypot(q.x - g.base.x, q.y - g.base.y) < 62 + wall_ && (r.home ? Math.hypot(at[0] - g.base.x, at[1] - g.base.y) < 160 : !r.leg && r.d < 14 + wall_); r.past[q.id] = Math.max(r.past[q.id] || 0, g.t + 45); notice(g);
  const c = { st, gid: q.id, n: q.n, m: Math.round(m), ...(q.mode === 'hunt' && { hunt: true }), ...(q.n >= S.HORDE && { big: true, met, close: m < 80, ...(old && old !== st && !/^the /.test(old) && { was: old }) }), ...(door && { door: r.home ? 'in' : 'out' }) }, own = !after && N.crowd(g, r, c);
  own ? ask(g, own[0], r, { ...own[1], ...START.crowd(g, r, { ...c, f: here(g, r) }), text: '' }) : ask(g, after ? 'chased' : 'crowd', r, c);
}
/* The ones right outside. They don't know you're in, and it's best if it stays that way */
export const loud = g => home(g).filter(p => !asleep(g, p) && (['board', 'fit', 'wall'].includes(p.task)));
export function hush(g, m = 0) { g.still = true; if (m) g.hushed = g.t + m; share(g); }
function street(g) {
  const at = home(g), here = at.length ? outside(g) : [], after = q => q.mode === 'hunt' || q.mode === 'chase'; if (!heeds(g)) return;
  for (const q of g.dead) { const on = here.includes(q); if (on && !q.out) { q.out = g.t; if (!q.pts || q.mode === 'drift' || q.mode === 'noise') { g.alert = { id: q.id, out: true }; } } else if (!on && q.out && !after(q)) { const t = g.t - q.out; delete q.out; if (!here.length && t > 20 && at.length && !g.dead.some(o => after(o) && Math.hypot(o.x - g.base.x, o.y - g.base.y) < 220)) g.alert = { clear: true, n: S.around(g, g.base.x, g.base.y, 60).length }; } }      // gone off the doorstep to come at the house isn't gone
  if (g.still && !here.length && !(g.hushed > g.t)) { g.still = null; delete g.hushed; share(g); }
  // One that's going to come right past. Better to hear about it while there's something to be done
  if (g.t % 5 === 0 && !g.zone && !(g.warned > g.t - 2000) && at.some(p => !asleep(g, p) && !p.shut) && !g.event) for (const q of g.dead) if (q.n >= S.HORDE && q.mode !== 'hunt' && q.mode !== 'chase' && !led(g, q) && q.saw?.[2] === g.t && !here.includes(q) && !(q.warned > g.t - 480)) { const m = pass(g, q); if (m !== null && m > 8 && m < 130) { q.warned = g.warned = g.t; return ask(g, 'outside', null, { gid: q.id, coming: Math.round(m), st: on(q.x, q.y) }); } }
}
function disturbed(g) {                                              // some of them find people working on a barricade
  if (!g.dead) return; const noisy = loud(g), near_ = noisy.length && outside(g)[0];
  if (near_ && R(g) < .03 * (dark(g.t) ? 2 : 1)) { const m = peel(g, near_, sortie(g)); if (go(g, m, g.base.x, g.base.y, 'hunt')) { m.told = true; note(g, 'Some of them have heard the hammering, and they’re coming to the house.', 'hurt'); g.toast = g.log.at(-1).text; } } else if (!near_ && noisy.length && g.t % 60 === 0 && R(g) < (dark(g.t) ? .2 : .06)) stir(g, g.base.x, g.base.y, .1);
  const crew = home(g).filter(p => posted(g, p)), w = crew.length && next(g); if (!w || w.made >= 1) return;
  const q = g.dead.find(q => !(q.spared > g.t) && Math.hypot(q.x - w.at[0], q.y - w.at[1]) < 36 && !behind(g, q.x, q.y)); if (q) { q.spared = g.t + 270; ask(g, 'caught', null, { gid: q.id, wid: w.id, n: q.n, st: w.st || 'the alley', who: crew.map(p => p.id) }); }
  else if (g.t % 60 === 0 && R(g) < .16) stir(g, ...w.at, .08);
  const lot = g.ask ? [] : (g.loose || []).filter(o => Math.hypot(o.x - w.at[0], o.y - w.at[1]) < 22); if (!lot.length) return;      // and the odd one or two that turn up while they're working
  if (lot.length > 3) { const o = S.muster(g, lot); o.spared = g.t + 270; return ask(g, 'caught', null, { gid: o.id, wid: w.id, n: o.n, st: w.st || 'the alley', who: crew.map(p => p.id) }); }
  if (R(g) < press(g, crew, lot.length, .5, .5, true)) { const o = S.muster(g, lot); o.spared = g.t + 270; return ask(g, 'close', null, { gid: o.id, wid: w.id, n: o.n, st: w.st || 'the alley', who: [pick(g, crew).id], by: 'on the barricade' }); } S.fell(g, lot);
}
function shutIn(g) {                                                 // closing the ring with some of them on the wrong side of it
  const q = (g.dead || []).filter(q => behind(g, q.x, q.y)); if (!q.length || g.ask) return; const [a, ...rest] = q; for (const b of rest) { a.n += b.n; gone(g, b); }
  ask(g, 'shutin', null, { gid: a.id, n: a.n, who: home(g).filter(p => p.hp >= 40).map(p => p.id) });
}
