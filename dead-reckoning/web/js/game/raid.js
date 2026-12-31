// Inside a building, room by room. Everything you do is a turn: you make a noise, and whatever's in there gets to move.
// No screen in here. Each action returns what happened, in order, for the screen to act out.
import { R, party, member, living, siteDanger, day, hurt, note, heat, tidy, onward, worse, inside as contents, emptied } from './sim.js';
import { has, stranger } from './people.js';
import { GOODS, KIT } from './stock.js';
import { box, layout, sliced } from '../plan.js';
import { arms, canClaim, clear, enclosed } from './hold.js';
import * as T from './town.js';
import * as S from './strays.js';
import { gone } from './dead.js';
import { flee, pounce } from './nerve.js';
import { beds, bond, freshId, ready, together } from './lives.js';

export const LOUD = 6, TURN = 3;                                     // how much noise brings the street in, and minutes a turn
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sum = b => GOODS.reduce((s, k) => s + (b[k] || 0), 0);

// Who's out in the street, near enough to hear. They're the real ones, off the map: bring them in, and they aren't out there any more
const NEARBY = 75, EARSHOT = 120;
export function outside(g) { const z = g.raid, s = run(g)?.stops[run(g).leg]; if (!s || z.within || !g.loose || Math.hypot(s.x - g.base.x, s.y - g.base.y) > 900) return null; const lot = S.around(g, s.x, s.y, NEARBY), q = S.horde(g, s.x, s.y, EARSHOT); return { lot, horde: q, n: lot.length + (q ? q.n : 0) }; }

/* What the rooms are. The first is always the one behind the front door */
const ROOMS = {
  food: ['Shop floor', 'Stockroom', 'Aisles', 'Office', 'Cold store', 'Loading bay', 'Staff room', 'Tills'], eats: ['Bar', 'Kitchen', 'Snug', 'Cellar', 'Back room', 'Toilets', 'Function room', 'Office'],
  medicine: ['Shop', 'Dispensary', 'Stockroom', 'Consulting room', 'Office', 'Toilets', 'Staff room', 'Store'], tools: ['Shop floor', 'Racking', 'Trade counter', 'Office', 'Yard store', 'Aisles', 'Loading bay', 'Staff room'],
  fuel: ['Kiosk', 'Stockroom', 'Workshop', 'Office', 'Store', 'Toilets', 'Yard store', 'Staff room'], arms: ['Front desk', 'Armoury', 'Interview room', 'Cells', 'Locker room', 'Canteen', 'Office', 'Store'],
  gear: ['Shop floor', 'Stockroom', 'Fitting rooms', 'Office', 'Aisles', 'Staff room', 'Loading bay', 'Store'], learning: ['Reception', 'Classroom', 'Canteen', 'Science lab', 'Staff room', 'Hall', 'Library', 'Store'],
  worship: ['Porch', 'Nave', 'Vestry', 'Side chapel', 'Church hall', 'Crypt', 'Office', 'Store'], office: ['Reception', 'Open plan', 'Kitchenette', 'Meeting room', 'Server room', 'Corner office', 'Post room', 'Toilets'],
  industry: ['Loading bay', 'Workshop', 'Racking', 'Office', 'Canteen', 'Machine room', 'Store', 'Locker room'], station: ['Ticket hall', 'Kiosk', 'Platform', 'Ticket office', 'Staff room', 'Control room', 'Store', 'Toilets'],
  hotel: ['Lobby', 'Kitchen', 'Room 12', 'Bar', 'Laundry', 'Room 14', 'Office', 'Cellar'], home: ['Hall', 'Kitchen', 'Bedroom', 'Front room', 'Bathroom', 'Back bedroom', 'Box room', 'Cellar'],
  flats: ['Stairwell', 'Flat 1', 'Flat 2', 'Bin store', 'Flat 3', 'Flat 4', 'Flat 5', 'Flat 6'], outbuilding: ['Doorway', 'Back of the shed', 'Lean-to', 'Loft', 'Store', 'Yard store', 'Coal hole', 'Office'],
  farm: ['Barn', 'Tack room', 'Kitchen', 'Loft', 'Yard store', 'Office', 'Cold store', 'Store'], landmark: ['Entrance', 'Café', 'Gallery', 'Cloakroom', 'Hall', 'Archive', 'Office', 'Store'],
  hospital: ['Reception', 'Pharmacy', 'Ward', 'Waiting room', 'Side room', 'Theatre', 'Store', 'Canteen']
};
Object.assign(ROOMS, { tech: ROOMS.gear, shop: ROOMS.gear, civic: ROOMS.landmark });
const LIKES = [[/Kitchen|Canteen|Café|Bar$|Cellar|Cold|Aisles|Tills|Kiosk|Staff/, { food: 5, water: 4 }], [/Stock|Loading|Shop|Flat/, { food: 3, water: 3, medicine: 2, materials: 2 }], [/Pharm|Dispens|Bathroom|Ward|Theatre|Consult|Side room/, { medicine: 9 }], [/Workshop|Rack|Yard|Trade|Machine|Box room|Shed|Lean|Barn|Bin/, { materials: 7, fuel: 6 }], [/Armoury|Locker/, { ammo: 9 }], [/Bedroom|Vestry|Room 1|Office|Front room/, { medicine: 2, water: 2 }]];
const likes = (name, k) => LIKES.reduce((s, [re, o]) => re.test(name) ? s + (o[k] || 0) : s, 1);
const LOCKED = { food: 'Freezer', eats: 'Drinks cage', medicine: 'Drugs cabinet', tools: 'Tool cage', fuel: 'Strongbox', arms: 'Gun cabinet', learning: 'Vending machine', office: 'Vending machine', station: 'Vending machine', hotel: 'Minibar store', home: 'Locked cupboard', industry: 'Locker', worship: 'Locked chest' };

/* Laying it out. The building's real shape, cut into rooms (plan.js), and always the same way up however they come back to it */
export function plan(g, r, ring) {
  const s = r.stops[r.leg], was = g.places[s.id]?.kept, plain = was ? !!was.plain : !(ring?.length > 3), from = was?.from || r.path.pts.at(-1).slice(0, 2); return { ...(was && !was.tidy ? sliced : layout)(plain || !(ring?.length > 3) ? box(s) : ring, s.area * s.floors, from, (s.id ^ g.seed) >>> 0), src: { from, plain, tidy: !was || !!was.tidy } };
}
// How they left a place: which room's which, what's still in them, what's locked and who's still in there
export function remember(g) {
  const z = g.raid, pl = g.places[z.id]; pl.kept = { t: Math.floor(g.t), ...z.src, plain: z.src?.plain ? 1 : 0, ...(z.src?.tidy && { tidy: 1 }), rooms: z.rooms.map(q => [q.name, q.seen ? 1 : 0, q.items.map(({ spot, ...t }) => t)]), locks: z.exits.map(e => e.locked), dead: z.dead.map(q => ({ id: q.id, room: q.room, n: q.n, hear: q.hear, ...(q.kin && { kin: true }) })), next: z.next, ...(z.errand && { errand: true }) };
}
function again(g, z, pl, d, many) {
  const k = pl.kept, days = (g.t - k.t) / 1440; z.next = k.next; z.back = 'again'; k.rooms.forEach(([name, seen, items], i) => Object.assign(z.rooms[i], { name, seen: !!seen, items: items.map(t => ({ ...t })) })); z.exits.forEach((e, i) => { e.locked = k.locks[i] || 0; }); z.dead = k.dead.map(q => ({ ...q, up: false })); if (k.errand) z.errand = true;
  for (const key of GOODS) {                                         // in case it's been picked over some other way since
    const lots = z.rooms.flatMap(q => q.items.flatMap(t => t.k === key ? [[() => t.n, v => { t.n = v; }]] : t.box ? t.load.filter(l => l[0] === key).map(l => [() => l[1], v => { l[1] = v; }]) : [])), gap = pl.left[key] - lots.reduce((s, l) => s + l[0](), 0);
    if (gap > 0) z.rooms[0].items.push({ id: z.next++, k: key, n: gap }); else { let over = -gap; for (const [get, set] of lots) { const m = Math.min(over, get()); set(get() - m); over -= m; } } }
  for (const q of z.rooms) { for (const t of q.items) if (t.box) t.load = t.load.filter(l => l[1] > 0); q.items = q.items.filter(t => !(t.k && !(t.n > 0)) && !(t.box && !t.load.length) && !(t.find && !pl.find)); }
  // A few days on, something might have wandered in through the door they left open. That room wants listening at
  const lodged = pl.nest && !z.dead.length, n = lodged ? 2 + Math.floor(R(g) * 3) : Math.max(0, Math.min(3, Math.floor(Math.min(days, 6) * d * .5 + R(g) * .9 - .3))); if (n) { const i = lodged ? Math.floor(R(g) * many) : z.exits[0].room; wake_(z, i, n, false, true); z.rooms[i].seen = false; z.back = 'changed'; }
}
export function start(g, r, plan) {
  const s = r.stops[r.leg], pl = contents(g, s), d = siteDanger(g, s), pick = a => a[Math.floor(R(g) * a.length)], names = ROOMS[/Hospital/.test(s.what) ? 'hospital' : /Flats|Halls of/.test(s.what) ? 'flats' : s.kind] || ROOMS.home, many = plan.rooms.length, far = Math.max(...plan.rooms.map(q => q.far));
  const order = plan.rooms.map((q, i) => [i, q.far + R(g) * .9 + (plan.exits[0].room === i ? -9 : 0)]).sort((a, b) => a[1] - b[1]).map(q => q[0]), rooms = []; order.forEach((i, k) => { rooms[i] = { name: names[k] || 'Store', seen: false, items: [] }; });
  const z = g.raid = { run: r.id, id: s.id, title: s.title, kind: s.kind, what: s.what, H: plan.H, poly: plan.poly, rooms: plan.rooms.map((q, i) => ({ ...rooms[i], p: q.p, box: q.box, at: q.at, far: q.far })), links: plan.links.map(l => ({ a: l.a, b: l.b, at: l.at, side: l.side, hold: 0 })), exits: plan.exits.map(e => ({ ...e, locked: 0 })), src: plan.src, at: -1, noise: 0, turn: 0, made: 0, dead: [], coming: [], next: 1, got: {}, killed: 0, first: !g.raids, claim: !!r.claim, within: enclosed(g, s.id) };
  g.raids = (g.raids || 0) + 1; const deep = z.rooms.map((q, i) => i).sort((a, b) => z.rooms[b].far - z.rooms[a].far || z.rooms[b].box[2] - z.rooms[a].box[2]), put = (i, o) => z.rooms[i].items.push({ id: z.next++, ...o });
  const known = pl.kept?.rooms.length === many; if (known) again(g, z, pl, d, many); else {
  // Supplies, in handfuls, where you'd expect them
  const bag = []; for (const k of GOODS) { const size = Math.max(k === 'food' || k === 'water' ? 3 : 2, Math.ceil(pl.left[k] / (many * 1.1))); for (let n = pl.left[k]; n > 0;) { const q = Math.min(n, Math.min(6, size + Math.floor(R(g) * 3) - 1)); bag.push([k, q]); n -= q; } }
  bag.sort(() => R(g) - .5); const crate = many >= 3 && bag.length > 3 && R(g) < .55 ? { box: LOCKED[s.kind] || 'Locked cupboard', load: [] } : null; if (crate) crate.load = bag.splice(0, 2);
  for (const [k, n] of bag) { const w = z.rooms.map((q, i) => q.items.length >= 3 ? 0 : likes(q.name, k) * (1 + q.far * .5)); let x = R(g) * w.reduce((a, b) => a + b, 0), i = 0; if (!x) break; while ((x -= w[i]) > 0 && i < w.length - 1) i++; put(i, { k, n, ...(R(g) < .16 && { tucked: true }) }); }
  if (crate) put(deep[0], crate); if (pl.find) put(deep[Math.min(deep.length - 1, R(g) < .6 ? 0 : 1)], { find: pl.find });
  if (R(g) < .22) put(pick(deep), { scrap: true });
  // The dead
  const expect = many * d * (z.first ? .3 : .8) + (pl.nest ? 2 : 0) + (pl.been ? -.6 : 0); let n = Math.max(0, Math.floor(expect + R(g) * 1.1)); if (z.first) n = 1; if (s.x === undefined || emptied(g, s.id)) n = 0;
  const lair = deep.filter(i => i !== plan.exits[0].room || many < 3); for (; n > 0;) { const q = Math.min(n, 1 + (R(g) < .4 * d + .1 ? 1 : 0) + (R(g) < d * .5 && n > 3 ? 1 : 0)); wake_(z, pick(lair.length ? lair : [0]), q, false, R(g) < .68); n -= q; }
  // Doors. Somebody locks up, now and then
  for (const e of z.exits) if (R(g) < (pl.been ? 0 : e.back ? .4 : s.kind === 'home' ? .3 : .25) && !(z.first && !e.back)) e.locked = 1; if (pl.locked) z.exits[0].locked = 1; }
  // People. Somebody you're looking for, or somebody who's just in there
  const er = g.errand; if (er?.id === s.id && er.state === 'go' && !z.errand) { const i = deep[0]; z.errand = true; z.dead = z.dead.filter(q => q.room !== i); if (er.fate === 'alive') put(i, { who: er.person }); else if (er.fate === 'gone') put(i, { letter: true }); else z.dead.push({ id: z.next++, room: i, n: 1, up: false, hear: true, kin: true }); }
  else if (known) return z;
  else if (!pl.been && !z.first && many >= 3 && living(g).length < beds(g) + 2 && !s.held && R(g) < (living(g).length <= 2 ? .3 : g.raids > 5 && !g.met ? .4 : .08)) { g.met = (g.met || 0) + 1; const i = deep[0]; z.dead = z.dead.filter(q => q.room !== i); put(i, { who: stranger(() => R(g), [...g.people, ...(g.left || [])], freshId(g)) }); }
  else if (!g.kit.dog && !z.first && R(g) < .025) put(deep[0], { dog: true });
  T.stash(g, z, s, pl, deep.find(i => i !== plan.exits[0].room && !z.rooms[i].items.some(t => t.who || t.letter || t.dog) && !z.dead.some(q => q.kin && q.room === i))); return z;
}
function wake_(z, room, n, up, hear) { const q = z.dead.find(q => q.room === room && q.up === up && !q.kin); if (q) { q.n += n; return q; } const o = { id: z.next++, room, n, up, hear }; z.dead.push(o); return o; }

/* What you can see and do from where you are */
export const run = g => g.runs.find(r => r.id === g.raid?.run), crew = g => run(g) ? party(g, run(g)) : [];
export const beside = (z, i) => z.links.map((l, k) => ({ l, k, to: l.a === i ? l.b : l.b === i ? l.a : -1 })).filter(q => q.to >= 0);
export const here = z => z.dead.filter(q => q.room === z.at), seenItems = (g, i) => { const keen = crew(g).some(p => p.skill === 'scavenge'); return g.raid.rooms[i].items.filter(t => !t.tucked || keen); };
export const room = g => { const r = run(g); return r.cap - sum(r.bag); }, heard = (z, i) => !z.rooms[i].seen && z.dead.some(q => q.room === i && (q.up || q.hear));
const nerves = w => w.reduce((m, p) => m * (has(p, 'steady') ? .87 : 1) * (has(p, 'clumsy') ? 1.17 : 1) * (p.tired > 70 ? 1.12 : 1) * (p.hp < 40 ? 1.12 : 1) * (p.mood < 25 ? 1.08 : p.mood > 72 ? .95 : 1), 1), hush = w => w.some(p => has(p, 'clumsy')) ? 1.5 : w.some(p => has(p, 'quick') || has(p, 'steady')) ? .8 : 1;
const power = (g, w) => w.reduce((s, p) => s + (p.skill === 'fight' ? 1.8 : 1) * (p.hp < 45 ? .75 : 1), 0) * arms(g) + (run(g).kit.crowbar ? .6 : 0) + (g.kit.dog && run(g).dog ? .4 : 0);
const hard = g => .82 + .18 * worse(g);
export function odds(g, how) {                                       // the chance somebody's hurt
  const z = g.raid, w = crew(g), q = here(z), n = q.reduce((s, a) => s + a.n, 0), up = q.some(a => a.up); if (how === 'window') return clamp(.1 * nerves(w), .03, .4); if (!n) return 0;
  const base = Math.pow(n, .85) * 2 / Math.max(.8, power(g, w)) * nerves(w) * together(g, w) * hard(g); return clamp({ strike: up ? z.braced ? .085 : .15 : .055, shoot: .05, go: up ? .07 : 0, stay: up ? .15 : 0 }[how] * base, 0, .8);
}
export const forcing = g => crew(g).some(p => p.skill === 'build') || run(g).kit.crowbar ? 1.1 : 2.3;

/* Doing it */
const say = (ev, key, more) => ev.push({ e: 'say', key, ...more });
function harm(g, ev, how) {
  const r = run(g), before = g.people.filter(p => p.dead).length, hp = Object.fromEntries(crew(g).map(p => [p.id, p.hp])), text = hurt(g, r, how, null, crew(g).some(p => p.skill === 'heal') ? .5 : .68), who = Object.keys(hp).find(id => member(g, +id).hp < hp[id]), died = g.people.filter(p => p.dead).length > before;
  if (!died) note(g, text, 'hurt'); r[died ? 'lost' : 'hurt'] = (r[died ? 'lost' : 'hurt'] || 0) + 1; ev.push({ e: died ? 'died' : 'hurt', who: +who, text }); tidy(g, r); if (!r.who.length) { ev.push({ e: 'lost' }); remember(g); g.raid.over = true; }
}
function pass(g, ev, noise, { calm = false } = {}) {                 // the turn's over: noise carries, and the dead get theirs
  const z = g.raid; if (z.over) return ev; z.turn++; noise = Math.round(noise * hush(crew(g)) * 10) / 10; z.noise += noise; z.made += noise; if (noise >= .8) ev.push({ e: 'noise', v: noise, room: z.at });
  const far = dist(z, z.at), close = z.dead.filter(q => q.up && q.room === z.at);
  for (const q of z.dead) if (!q.up && !(q.kin && q.room !== z.at)) { const d = far[q.room] ?? 9, p = noise * [.42, .2, .07, .02][Math.min(3, d)]; if (R(g) < p) { q.up = true; q.new = true; ev.push({ e: 'wake', id: q.id, room: q.room }); } }
  if (close.length && !calm) { const n = close.reduce((s, q) => s + q.n, 0); if (R(g) < odds(g, 'stay')) harm(g, ev, `cornered in ${z.title}`); else ev.push({ e: 'grab', n }); if (z.over) return ev; }
  for (const q of [...z.dead]) if (q.up && q.room !== z.at) {
    if (q.new) { q.new = false; continue; } const path = step(z, q.room, z.at); if (!path) continue; if (path.l.hold > 0) { path.l.hold--; ev.push({ e: path.l.hold ? 'bang' : 'burst', link: path.k }); continue; }
    const from = q.room; q.room = path.to; ev.push({ e: 'walk', id: q.id, from, to: q.room }); const m = z.dead.find(o => o !== q && o.room === q.room && o.up); if (m && !q.kin && !m.kin) { m.n += q.n; z.dead = z.dead.filter(o => o !== q); ev.push({ e: 'merge', id: q.id, into: m.id }); } if (path.to === z.at) ev.push({ e: 'arrive', id: q.id });
  }
  for (const c of [...z.coming]) if (--c.eta <= 0) { z.coming = z.coming.filter(o => o !== c); const q = wake_(z, z.exits[0].room, c.n, true, true); ev.push({ e: 'in', id: q.id, n: c.n, room: q.room }); }
  if (z.noise >= LOUD && z.within) { z.noise = 1.5; const q = z.dead.find(q => !q.up && !q.kin); if (q) { q.up = q.new = true; ev.push({ e: 'wake', id: q.id, room: q.room }); } }      // behind the barricades there's nobody out in the street to hear
  else if (z.noise >= LOUD && outside(g)) {                           // only as many as are really there. A quiet street's worth knowing about, and so is a busy one
    z.noise = 1.5; const s = run(g).stops[run(g).leg], { lot, horde: q } = outside(g), far = o => Math.hypot(o.x - s.x, o.y - s.y), some = lot.sort((a, b) => far(a) - far(b)).slice(0, z.first ? 2 : 3 + Math.floor(R(g) * 4)); heat(g, s.x, s.y, .1);
    if (some.length) { g.loose = g.loose.filter(o => !some.includes(o)); z.coming.push({ n: some.length, eta: 2 }); } if (q) { const n = Math.min(q.n, 6 + Math.floor(R(g) * 7)); q.n -= n; if (q.n < 2) gone(g, q); else { q.rest = 0; } z.coming.push({ n, eta: 3, horde: true }); }
    ev.push(some.length || q ? { e: 'street', n: z.coming.reduce((t, c) => t + c.n, 0), ...(q && { horde: true }) } : { e: 'nobody' });
  } else if (z.noise >= LOUD) { z.noise = 1.5; const s = run(g).stops[run(g).leg], n = 2 + Math.floor(siteDanger(g, s) * 5 * R(g) + day(g.t) * .06 + z.turn * .05); z.coming.push({ n, eta: 2 }); heat(g, s.x, s.y, .1); ev.push({ e: 'street', n }); }
  return ev;
}
function dist(z, from) { const d = { [from]: 0 }, todo = [from]; while (todo.length) { const i = todo.shift(); for (const { to } of beside(z, i)) if (d[to] === undefined) { d[to] = d[i] + 1; todo.push(to); } } return d; }
function step(z, from, to) { const d = dist(z, to); return beside(z, from).sort((a, b) => d[a.to] + a.l.hold * .6 - d[b.to] - b.l.hold * .6)[0]; }
// Something worth taking home, however long it takes. Asked once each visit, and again if they tap it
function bigger(g, ev) { const z = g.raid, t = z.rooms[z.at].items.find(a => a.big); if (!t || here(z).length || z.offered === t.id) return false; z.offered = t.id; T.spot(g, t.big, run(g).stops[run(g).leg]); ev.push({ e: 'big', item: t.id, k: t.big }); return true; }
// They've got hold of it. It comes out with them
export function haul(g, id) { const z = g.raid, r = run(g), t = z.rooms[z.at].items.find(a => a.id === id); if (!t?.big || !T.able(crew(g), t.big)) return false; T.spot(g, t.big, r.stops[r.leg]); T.lift(g, r, t.big); z.rooms[z.at].items = z.rooms[z.at].items.filter(a => a !== t); return true; }
function reveal(g, ev) {
  const z = g.raid, q = z.rooms[z.at], new_ = !q.seen; q.seen = true; if (new_) ev.push({ e: 'lit', room: z.at }); const d = here(z);
  if (d.some(a => a.kin)) return ev.push({ e: 'kin' }); if (d.length) return say(ev, d.some(a => a.up) ? 'dead' : 'asleep', { n: d.reduce((s, a) => s + a.n, 0) });
  const t = seenItems(g, z.at), w = t.find(a => a.who), l = t.find(a => a.letter), dog = t.find(a => a.dog); if (w) return ev.push({ e: 'meet', item: w.id }); if (l) return ev.push({ e: 'letter', item: l.id }); if (dog) return ev.push({ e: 'dog', item: dog.id }); if (bigger(g, ev)) return;
  if (new_) say(ev, t.length ? t.some(a => a.find || a.box) ? 'prize' : 'loot' : 'empty');
}
export function enter(g, k) {
  const z = g.raid, e = z.exits[k], ev = []; if (e.locked) { e.locked = 0; ev.push({ e: 'force' }); z.at = e.room; ev.push({ e: 'go', to: z.at, by: k }); reveal(g, ev); return pass(g, ev, forcing(g), { calm: true }); }
  z.at = e.room; if (e.back) z.turn += 2; ev.push({ e: 'go', to: z.at, by: k }); reveal(g, ev); return pass(g, ev, .3, { calm: true });
}
export function go(g, to) {
  const z = g.raid, b = beside(z, z.at).find(q => q.to === to), ev = []; if (!b) return null; b.l.hold = 0; z.braced = false;
  if (R(g) < odds(g, 'go')) { harm(g, ev, `getting clear in ${z.title}`); if (z.over) return ev; }
  z.at = to; ev.push({ e: 'go', to, link: b.k }); reveal(g, ev); { const q = here(z), p = q.length && !q.some(a => a.up || a.kin) && pounce(g, run(g)); if (p) { ev.push(p); return ev.concat(strike(g) || []); } }       // they were asleep, and somebody couldn't leave it
  return pass(g, ev, .35, { calm: true });
}
export function take(g, id) {
  const z = g.raid, q = z.rooms[z.at], t = q.items.find(a => a.id === id), r = run(g), pl = g.places[z.id], ev = []; if (!t) return null;
  if (t.box) { ev.push({ e: 'force' }); q.items = q.items.filter(a => a !== t); for (const [k, n] of t.load) q.items.push({ id: z.next++, k, n }); ev.push({ e: 'spill', room: z.at }); return pass(g, ev, forcing(g)); }
  if (t.scrap) { q.items = q.items.filter(a => a !== t); ev.push({ e: 'scrap' }); return ev; }
  if (t.find) { q.items = q.items.filter(a => a !== t); g.kit[t.find] = (g.kit[t.find] || 0) + 1; r.kit[t.find] = (r.kit[t.find] || 0) + 1; pl.find = null; r.found = t.find; tidy(g, r); note(g, `${KIT[t.find]}, from ${z.title}.`, 'got'); ev.push({ e: 'find', k: t.find, id }); return pass(g, ev, .2); }
  if (!t.k) return null; const n = Math.min(t.n, room(g)); if (n <= 0) return [{ e: 'full' }];
  r.bag[t.k] = (r.bag[t.k] || 0) + n; z.got[t.k] = (z.got[t.k] || 0) + n; pl.left[t.k] = Math.max(0, pl.left[t.k] - n); t.n -= n; if (!t.n) q.items = q.items.filter(a => a !== t); ev.push({ e: 'take', k: t.k, n, id }); return pass(g, ev, .4);
}
export function drop(g, k) { const z = g.raid, r = run(g), n = Math.min(3, r.bag[k] || 0); if (!n) return; r.bag[k] -= n; if (z.at >= 0) { const q = z.rooms[z.at], t = q.items.find(a => a.k === k); t ? t.n += n : q.items.push({ id: z.next++, k, n }); g.places[z.id].left[k] += n; } }
export function strike(g, gun) {
  const z = g.raid, r = run(g), w = crew(g), q = here(z).sort((a, b) => b.up - a.up), ev = []; if (!q.length) return null; const risk = odds(g, gun ? 'shoot' : 'strike'), was = q.some(a => a.up); if (gun) r.ammo -= 2;
  let k = gun ? 2 + Math.floor(R(g) * 2) + (w.some(p => p.skill === 'fight') ? 1 : 0) : Math.max(1, Math.round(power(g, w) * (.55 + R(g) * .85))), n = 0; ev.push({ e: gun ? 'shoot' : 'hit' });
  for (const a of q) { const m = Math.min(k, a.n); a.n -= m; k -= m; n += m; ev.push({ e: 'fell', id: a.id, n: m, left: a.n }); } z.dead = z.dead.filter(a => a.n > 0); for (const a of here(z)) a.up = true; z.killed += n;
  if (R(g) < risk) harm(g, ev, `a fight in ${z.title}`); if (z.over) return ev; if (!here(z).length) { say(ev, 'clear'); bigger(g, ev); } else { const f = flee(g, r, here(z).reduce((s, a) => s + a.n, 0)); if (f) ev.push(f); }
  return pass(g, ev, gun ? 4 : was ? 1.2 : .6, { calm: true });
}
export function wedge(g, k) { const z = g.raid, l = z.links[k], ev = [{ e: 'wedge', link: k }]; l.hold = crew(g).some(p => p.skill === 'build') ? 4 : 3; return pass(g, ev, .4); }
// They're coming up the road, and you'd sooner have it out with them in the doorway
export function brace(g) { const z = g.raid, ev = []; z.braced = true; say(ev, 'brace'); for (let i = 0; i < 4 && z.coming.length && !z.over; i++) pass(g, ev, 0, { calm: true }); return ev; }
export function join(g, id, yes) {                                   // somebody in here with you
  const z = g.raid, q = z.rooms[z.at], t = q.items.find(a => a.id === id), r = run(g), ev = []; if (!t) return ev; q.items = q.items.filter(a => a !== t);
  if (t.dog) { if (yes) { g.kit.dog = 1; r.dog = true; note(g, `A dog, from ${z.title}. It followed them home.`, 'joined'); } return pass(g, ev, .1); }
  if (yes) { t.who.from = Math.floor(g.t); if (g.people.some(p => p.id === t.who.id)) t.who.id = freshId(g); g.people.push(t.who); ready(g); for (const id of r.who) bond(g, t.who, member(g, id), 16); r.who.push(t.who.id); r.new = t.who.id; t.who.task = 'rest'; tidy(g, r); note(g, `${t.who.name} came home with them from ${z.title}.`, 'joined'); ev.push({ e: 'joined', who: t.who.id }); } else note(g, `They left ${t.who.name} in ${z.title}.`, 'left'); return pass(g, ev, .3);
}
export function letter(g, id) { const q = g.raid.rooms[g.raid.at]; q.items = q.items.filter(a => a.id !== id); }
export function mercy(g, how) { const z = g.raid, q = here(z).find(a => a.kin), ev = []; if (!q) return ev; if (how === 'leave') { q.kin = false; q.hear = true; return ev; } z.dead = z.dead.filter(a => a !== q); ev.push({ e: 'fell', id: q.id, n: 1, left: 0 }); return pass(g, ev, .5, { calm: true }); }

/* Getting out */
export const todo = z => z.rooms.filter((q, i) => !q.seen || z.dead.some(a => a.room === i)).length, cleared = z => !todo(z);
/* Making it yours. Only somewhere next to what you hold, only with every room looked in and nothing left in there, and never with more of them on the way */
export const wanted = g => { const r = run(g); return !!r && canClaim(g, r.stops[r.leg]); }, safe = z => cleared(z) && !z.coming.length;
export function secure(g) { const z = g.raid, r = run(g); if (!wanted(g) || !safe(z)) return []; const who = [...r.who]; r.mine = z.id; z.turn += 5; finish(g, r); return [{ e: 'mine', who, within: z.within }]; }
// By a door, or through a window if there's no door you'd want. It isn't over until finish(), so the screen can act out what happened on the way first
export function slip(g, k) {
  const z = g.raid, ev = []; if (k === 'window') { ev.push({ e: 'window' }); if (R(g) < odds(g, 'window')) harm(g, ev, `a fall from a window at ${z.title}`); } else if (z.at >= 0 && R(g) < odds(g, 'go')) harm(g, ev, `getting out of ${z.title}`);
  z.gone = true; return ev;
}
export function leave(g, k) { const z = g.raid, ev = slip(g, k); if (!z.over) finish(g, run(g)); return ev; }
export function finish(g, r) {
  const z = g.raid, pl = g.places[z.id], s = r.stops[r.leg]; pl.all = sum(pl.left) + (pl.find ? 1 : 0); pl.been = (pl.been || 0) + (z.at >= 0 ? 1 : 0); const left = todo(z); if (!left) clear(g, z.id); const ran = z.coming.reduce((t, c) => t + c.n, 0); if (z.at >= 0) for (const c of z.coming) { wake_(z, z.exits[0].room, c.n, false, true); z.rooms[z.exits[0].room].seen = false; }      // if they run, whoever was coming up the road gets in
  const n = z.dead.reduce((t, q) => t + q.n, 0); pl.nest = n > 1; pl.locked = false; pl.killed = (pl.killed || 0) + z.killed; if (z.at >= 0) heat(g, s.x, s.y, Math.min(.16, z.made * .009));
  remember(g); r.wait = z.turn * TURN; g.raid = null; r.met = 0;
  if (r.claim && r.mine !== z.id && !r.lost) { r.miss = { title: z.title, ran, left, n }; note(g, ran ? `They had to leave ${z.title} to whatever was coming up the road.` : left ? `${z.title} isn’t clear yet. ${left === 1 ? 'One room' : `${left} rooms`} to go.` : `${z.title} is clear, and still empty.`, ran ? 'hurt' : ''); }
  onward(g, r);
}
