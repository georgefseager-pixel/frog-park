// What you hold: barricades, the ground shut in behind them, and the buildings you've taken.
import { net, snap, stretch } from '../streets.js';
import { MATERIALS, WORK, crossed, flood, shut, trim, within } from '../ground.js';
import { home, asleep, spend, R, note, day, danger, sentence, demand, dark, hour, pickup, press, wood } from './sim.js';
import { has } from './people.js';
import { GOODS } from './stock.js';
import { ready } from './dead.js';
import * as S from './strays.js';
import { zeal } from './lives.js';
import { mark } from './morale.js';
import { first, jobs, share, well } from './jobs.js';
import { ASKED, FOUND, MORE } from './uses.js';
import * as T from './town.js';
import { theirs } from './others.js';

export const world = { near: [] };                                   // buildings round the base, filled in from the map
export const TOUGH = [0, 45, 95, 160], LEVEL = ['', 'Bins and doors', 'Timber and scaffold', 'Cars, two deep'];
// What the spare room, or a place next door, can be: its name, what it does somewhere made for it, what it does anywhere else, and its picture
export const JOB = {
  kitchen: ['Pantry', 'Food goes 40% further', 'Food goes 20% further', 'pantry'], water: ['Rain butts', '6 water every morning', '4 water every morning', 'butts'], beds: ['Bunk room', 'Sleep does half as much good again', 'Sleep does a quarter more good', 'bunks'],
  infirmary: ['Sick bay', 'The hurt mend twice as fast, and fevers pass sooner', 'The hurt mend half as fast again, and fevers pass a bit sooner', 'sickbay'], workshop: ['Workshop', 'Building costs a third less', 'Building costs a sixth less', 'workshop'],
  lookout: ['Watch post', 'Somebody’s always keeping an eye out, and can see for streets', 'You see them coming a bit sooner', 'post'], armoury: ['Gun room', 'Everybody fights 40% better', 'Everybody fights 20% better', 'armoury'],
  ...MORE
};
export const BASIC = Object.keys(JOB).filter(j => !MORE[j]);             // what they can always make. The rest have to be thought of, or found (town.js)
// George: "when a building is small and classified as a shed, seems like that should limit its uses". So a shed's a shed: a bench, a rack, some
// straw, a bolt on the door. Nobody eats, sleeps or watches a film in one. A garage with room for a van is a building like any other
const SHED = ['workshop', 'armoury', 'water', 'garden', 'cells', 'butcher', 'smokehouse', 'snares', 'hens', 'kennels'];
export const tiny = b => b.kind === 'outbuilding' && b.area < 60, fits = (b, j) => !tiny(b) || SHED.includes(j);
export const FITOUT = 4, BOARD = 5, HOURS = 4;                      // materials, materials, and how long it takes a builder
const SUITS = { home: ['beds'], hotel: ['beds', 'kitchen'], eats: ['kitchen'], food: ['kitchen'], medicine: ['infirmary'], tools: ['workshop'], industry: ['workshop'], fuel: ['workshop'], outbuilding: ['workshop'], arms: ['armoury'], gear: ['armoury'], worship: ['lookout'], landmark: ['lookout'], station: ['lookout'], learning: ['beds'], office: ['lookout'], civic: ['beds'], shop: ['workshop'], tech: ['workshop'], farm: ['kitchen'] };
export const suits = b => [...(SUITS[b.kind] || []), ...(b.area >= 450 ? ['water'] : []), ...(b.floors >= 5 && !(SUITS[b.kind] || []).includes('lookout') ? ['lookout'] : [])];
export const all = g => [g.base, ...g.held], held = (g, id) => all(g).find(b => b.id === id);
// The same question for anything: is this a good place for it?
export const fine = (b, j) => BASIC.includes(j) ? suits(b).includes(j) : (q => !!q && (q.suits.includes(b.kind) || q.tall <= b.floors))(ASKED[j] || FOUND[j]);
// You can have as many of each as you like. George: "right now can you only have one of each house type? That seems weird". Each one helps, and
// the next one helps less, except for water, which only adds up
const worth = (b, j) => fine(b, j) ? 1 : .55, tally = (j, a) => j === 'water' || j === 'homes' ? a.reduce((s, v) => s + v, 0) : Math.min(2, a.sort((x, y) => y - x).reduce((s, v, i) => s + v * [1, .5, .3, .2][Math.min(i, 3)], 0));
export const having = (g, job) => all(g).filter(b => b.job === job), doing = (g, job) => tally(job, having(g, job).filter(b => !b.off).map(b => worth(b, job)));      // `off`: there's no fuel for it
// What they do between them, and what one more here would make it
const between = (j, d, n) => ({ kitchen: () => `food goes ${Math.round((1 / (1 - .28 * d) - 1) * 20) * 5}% further`, water: () => `there’s ${butts(d, n)} water every morning`, beds: () => `sleep does ${Math.round(d * 10) * 5}% more good`, infirmary: () => `the hurt mend ${(1 + 1.1 * d).toFixed(1).replace('.0', '')} times as fast`, workshop: () => `building costs ${Math.round(d * 6) * 5}% less`, lookout: () => 'you can see the streets round each of them', armoury: () => `everybody fights ${Math.round(d * 8) * 5}% better`,
  garden: () => `there’s ${Math.round(4 * d)} food every morning, once it’s grown`, hens: () => `there’s ${Math.round(4.6 * d)} food every morning`, growroom: () => `there’s ${Math.round(6.4 * d)} food every morning`, homes: () => `${housed(n, d)} people get their own front door` })[j]?.() ?? `they do ${Math.max(5, Math.round((d - 1) * 20) * 5)}% more good than one would`;
export const housed = (n, d) => Math.round(2 * n + (d - .55 * n) / .45);      // three in somewhere that suits it, two anywhere else
export const butts = (d, n, rain) => Math.round((rain ? 9 : 5) * d + n);
export function together(g, j) { const n = having(g, j).length; return n > 1 ? `Between the ${['', '', 'two', 'three', 'four', 'five', 'six'][n] || n} of them, ${between(j, doing(g, j), n)}` : ''; }
export function adds(g, b, j) { const had = having(g, j).filter(o => o !== b); return !had.length ? does(b, j) : `We’ve got ${had.length > 1 ? had.length : 'one'} already. With this as well, ${between(j, tally(j, [...had, b].map(o => worth(o, j))), had.length + 1)}`; }
export const lookouts = g => having(g, 'lookout').map(b => ({ x: b.x, y: b.y, reach: (170 + Math.min(b.floors, 20) * 32) * (.5 + .5 * worth(b, 'lookout')) }));
export const thrift = g => 1 - .3 * doing(g, 'workshop');
export const does = (b, j) => JOB[j][fine(b, j) ? 1 : 2], price1 = (g, b) => b.fitted ? 1 : Math.ceil(FITOUT * thrift(g));
export const pace = (g, p) => zeal(p) * (p.skill === 'build' ? 1 : .6) * (1 + .5 * doing(g, 'workshop')) / HOURS;      // how much of a room somebody gets done in an hour

/* Barricades */
export const solid = g => g.walls.filter(w => w.made >= 1 && w.hp > 0), unfinished = g => g.walls.filter(w => w.made < 1);
let bars = { k: '', m: new Map() }; export const barred = g => { const k = g.seed + ':' + net.edges.length + ':' + solid(g).map(w => w.id).join(); if (bars.k !== k) bars = { k, m: shut(solid(g)) }; return bars.m; };
export const price = (g, walls) => Math.ceil(walls.reduce((s, w) => s + MATERIALS[w.cls] * (1 - (w.made || 0)), 0) * thrift(g) - .01);
export function plan(g, add) { g.walls = [...g.walls.filter(w => w.made > 0), ...add.map(({ at, a, b, st, cls }) => ({ id: g.next++, at, a, b, st, cls, lvl: 1, hp: TOUGH[1], made: 0 }))]; }
export function put(g, { at, a, b, st, cls }) { const w = { id: g.next++, at, a, b, st, cls, lvl: 1, hp: TOUGH[1], made: 0 }; g.walls.push(w); return w; }
// Somewhere on the far side of a barricade: along the street it's on, a junction further each step
export function beyond(g, w, steps) {
  const [id] = crossed(w).sort((a, b) => net.edges[b[0]].cls - net.edges[a[0]].cls)[0] || []; if (id === undefined) return null; const P = n => [net.at[n * 2], net.at[n * 2 + 1]], e = net.edges[id]; let from = behind(g, ...P(e.a)) ? e.a : e.b, on = from === e.a ? e.b : e.a, was = e;
  for (let i = 0; i < steps; i++) { const [x, y] = P(on), [px, py] = P(from), dir = Math.atan2(y - py, x - px), turn = o => { const [a, b] = P(o.a === on ? o.b : o.a); return Math.abs(Math.atan2(Math.sin(Math.atan2(b - y, a - x) - dir), Math.cos(Math.atan2(b - y, a - x) - dir))); }, ways = net.links[on].map(k => net.edges[k]).filter(o => o !== was && o.a !== o.b).sort((a, b) => turn(a) - (a.name === was.name ? 1 : 0) - turn(b) + (b.name === was.name ? 1 : 0)); if (!ways.length) break; from = on; was = ways[0]; on = was.a === on ? was.b : was.a; }
  return P(on);
}
export const wall = (g, id) => g.walls.find(w => w.id === id);
export const street = w => w.st || 'the alley'; export const on = w => w.st ? `on ${w.st}` : 'in the alley';
// What gets worked on next: whichever you've asked for, then anything half done, then the nearest gap, then damage, then making them stronger
const from = (g, w) => Math.hypot(w.at[0] - g.base.x, w.at[1] - g.base.y), sorted = (g, a) => a.sort((x, y) => !!y.first - !!x.first || (y.made > 0) - (x.made > 0) || from(g, x) - from(g, y));
export const line = g => sorted(g, unfinished(g)), worn = w => w.made >= 1 && w.hp < TOUGH[w.lvl] * .97;
export const next = g => line(g)[0] || sorted(g, g.walls.filter(worn))[0] || sorted(g, g.walls.filter(w => w.want > w.lvl))[0];
export const fixes = g => g.walls.reduce((s, w) => s + MATERIALS[w.cls] * (w.made < 1 ? 1 - w.made : worn(w) ? .6 * (1 - w.hp / TOUGH[w.lvl]) : w.want > w.lvl ? 1.2 * (1 - (w.up || 0)) : 0), 0) * thrift(g);      // materials all that would take
export const quick = (g, p, w) => zeal(p) * (p.skill === 'build' ? 1 : .55) * (1 + .5 * doing(g, 'workshop') + .3 * doing(g, 'forge')) / WORK[w.cls];
export const posted = (g, p) => p.task === 'wall' && !p.dead && !asleep(g, p) ? next(g) : null;
// Turning rooms into something, and boarding up what's outside the ring, a bit at a time. The materials go in as the work does
function fit(g) {
  const crew = home(g).filter(p => p.task === 'fit' && !p.dead && !asleep(g, p));
  for (const b of all(g)) {
    if (b.work) { const w = crew.filter(p => p.doing === 'fit' + b.id), cost = b.work.cost || 0, n = Math.min(1 - b.work.made, w.reduce((s, p) => s + pace(g, p), 0) / 6, cost ? g.stock.materials / cost : 1); if (w.length && n > 0) { spend(g, 'materials', n * cost); b.work.made += n; } if (b.work.made >= 1 - 1e-6) {
      const { job } = b.work; b.job = job; b.fitted = true; b.since = Math.floor(g.t); delete b.off; delete b.fed; delete b.work; g.order = (g.order || []).filter(o => o !== 'fit' + b.id); note(g, `${JOB[job][0]} finished, in ${b === g.base ? 'the spare room' : b.title}.`, 'joined'); mark(g, 'fitted', 3, `Getting the ${JOB[job][0].toLowerCase()} finished`, 2); const e = { kind: 'fitted', id: b.id, job, who: w.map(p => p.id) }; if (g.event) (g.post ||= []).push(e); else g.event = e; } }
    if (b.seal !== undefined) { const w = crew.filter(p => p.doing === 'shut' + b.id), cost = BOARD * thrift(g), n = Math.min(1 - b.seal, w.reduce((s, p) => s + pace(g, p) * 1.6, 0) / 6, g.stock.materials / cost); if (w.length && n > 0) { spend(g, 'materials', n * cost); b.seal += n; } if (b.seal >= 1 - 1e-6) { delete b.seal; b.shut = true; g.order = (g.order || []).filter(o => o !== 'shut' + b.id); note(g, `${b.title} is boarded up.`, 'wall'); g.toast = g.log.at(-1).text; } }
  }
}
export function work(g) {                                            // every ten minutes
  fit(g);
  const crew = home(g).filter(p => posted(g, p)); if (!crew.length) return;
  for (const p of crew) {
    const w = next(g); if (!w) break; const q = quick(g, p, w) / 6, full = MATERIALS[w.cls] * thrift(g);
    const kind = w.made < 1 ? 'build' : w.hp < TOUGH[w.lvl] * .97 ? 'mend' : 'raise'; let step = { build: q, mend: q * 1.6, raise: q * .9 }[kind]; const cost = full * step * { build: 1, mend: .6, raise: 1.2 }[kind];
    const enough = Math.min(1, g.stock.materials / cost); step *= enough; spend(g, 'materials', cost * enough);
    if (kind === 'build') { w.made += step; if (w.made >= 1 - 1e-6) up(g, w); }
    else if (kind === 'mend') { w.hp = Math.min(TOUGH[w.lvl], w.hp + TOUGH[w.lvl] * step); if (w.hp >= TOUGH[w.lvl] * .97) { w.hp = TOUGH[w.lvl]; note(g, `The barricade ${on(w)} is sound again.`, 'wall'); } }
    else { w.up = (w.up || 0) + step; if (w.up >= 1) { w.up = 0; w.lvl++; w.hp = TOUGH[w.lvl]; note(g, `The barricade ${on(w)} is stronger now. ${LEVEL[w.lvl]}.`, 'wall'); g.toast = g.log.at(-1).text; } }
  }
}
function up(g, w) {
  w.made = 1; delete w.first; w.hp = TOUGH[w.lvl]; settle(g); const n = unfinished(g).length; if (!g.event) { note(g, `The barricade ${on(w)} is up. ${n ? `${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || n} to go.` : ''}`.trim(), 'wall'); g.toast = g.log.at(-1).text; }
}
export function breach(g, w) { w.made = .4; w.hp = 0; w.lvl = 1; w.up = 0; w.want = 1; const had = g.zone; settle(g); if (had && !g.zone) { note(g, `They’ve broken through ${on(w)}. There’s nothing to stop them coming in.`, 'hurt'); mark(g, 'broke', -7, 'The barricade going', 3); g.breached = Math.floor(g.t); } }
export function remove(g, w) { const back = Math.floor(MATERIALS[w.cls] * w.made * .6); g.walls = g.walls.filter(o => o !== w); g.stock.materials += back; settle(g); return back; }

/* The ground inside. Kept as lines along the streets, so it's there even if the street map isn't */
const cells = new WeakMap(), C = 11, key = (x, y) => Math.floor(x / C) * 65536 + Math.floor(y / C);
function grid(z) {
  let s = cells.get(z); if (s) return s; s = new Set(); cells.set(z, s);
  for (const p of z.ways) for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6) || 1; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; for (const dx of [-C, 0, C]) for (const dy of [-C, 0, C]) s.add(key(x + dx, y + dy)); } }
  return s;
}
export const inside = (g, x, y) => !!g.zone && grid(g.zone).has(key(x, y));
// Exactly which side of a barricade something in the street is on. The lines above are only good to a few metres
let area = { k: '', m: null, x0: 0, y0: 0, x1: 0, y1: 0 };
export function behind(g, x, y) {
  if (!g.zone) return false; if (!ready(g)) return inside(g, x, y); const k = g.seed + ':' + net.edges.length + ':' + solid(g).map(w => w.id).join();
  if (area.k !== k) {
    const f = flood(g.base, barred(g)), m = new Map(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    if (f && !f.open) for (const [id, a, b] of f.parts) { m.get(id)?.push([a, b]) || m.set(id, [[a, b]]); const p = net.edges[id].p; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } }
    area = { k, m, x0: x0 - 60, y0: y0 - 60, x1: x1 + 60, y1: y1 + 60 };
  }
  if (x < area.x0 || x > area.x1 || y < area.y0 || y > area.y1) return false;
  const s = snap(x, y); return !!area.m.get(s.id)?.some(([a, b]) => s.along >= a && s.along <= b);
}
const sets = new WeakMap(); export const enclosed = (g, id) => { if (!g.zone) return false; let s = sets.get(g.zone); if (!s) sets.set(g.zone, s = new Set(g.zone.ids)); return s.has(id); };
export const shutIn = f => { const xs = [], ys = []; for (const [id] of f.parts) { const p = net.edges[id].p; for (let i = 0; i < p.length; i += 2) { xs.push(p[i]); ys.push(p[i + 1]); } } const x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 60, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 60; return world.near.filter(b => b.x > x0 && b.x < x1 && b.y > y0 && b.y < y1 && within(f, b.x, b.y)); };
export const names = f => { const m = {}; for (const [id, a, b] of f.parts) { const s = net.edges[id].name; if (s) m[s] = (m[s] || 0) + (b - a) * (net.edges[id].cls ? 1 : .25); } return Object.entries(m).sort((a, b) => b[1] - a[1]).map(e => e[0]); };
export function settle(g, quiet) {
  if (!ready(g)) return; const w = solid(g), was = g.zone, { use, f } = trim(g.base, w);
  if (!f || f.open) { g.zone = null; return; }
  const spare = w.filter(x => !use.includes(x)), ids = shutIn(f).map(b => b.id), r = v => Math.round(v * 2) / 2;
  g.zone = { ways: f.parts.map(([id, a, b]) => stretch(id, a, b).map(p => p.map(r))), ids: ids.length || !was ? ids : was.ids, name: names(f)[0] || g.base.title, len: Math.round(f.len), since: was?.since ?? Math.floor(g.t), grew: Math.floor(g.t) };
  if (spare.length) { const back = spare.reduce((s, x) => s + Math.floor(MATERIALS[x.cls] * .6), 0); g.walls = g.walls.filter(x => !spare.includes(x)); g.stock.materials += back; note(g, `The old barricades come down: ${wood(back)} back.`, 'wall'); }
  if (!was || g.zone.len > was.len + 5) g.sweep = true;
  if (!quiet && (!was || g.zone.len > was.len + 5)) { g.rings = (g.rings || 0) + 1; mark(g, 'ring', 5, was ? 'More room behind the barricades' : 'The road’s shut off', 3); g.event = { kind: 'closed', first: g.rings === 1, dead: g.loose ? g.loose.filter(q => behind(g, q.x, q.y)).length : 0, again: g.rings > 1 && !was, n: g.zone.ids.length, before: was?.ids.length || 0, walls: use.length, names: names(f).slice(0, 3) }; note(g, `${sentence(names(f).slice(0, 2)) || 'The street'} ${names(f).length > 1 ? 'are' : 'is'} shut off, and ${names(f).length > 1 ? 'they’re' : 'it’s'} yours.`, 'won'); }
}

/* Taking buildings */
const beside = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < (Math.sqrt(a.area) + Math.sqrt(b.area)) * .62 + 14;
export const canClaim = (g, b) => !held(g, b.id) && !theirs(g, b) && (enclosed(g, b.id) || all(g).some(h => beside(h, b)));
export function claim(g, s, p, r) {
  const was = g.lost?.find(b => b.id === s.id); if (was) g.lost = g.lost.filter(b => b !== was); const big = g.finds?.find(f => f.id === s.id && f.state === 'there'); if (big) big.state = 'home'; g.held.push({ ...s, job: was?.job || big?.k || null, shut: false, ...((was?.fitted || big) && { fitted: true, since: Math.floor(g.t) }) });      // whatever they'd found in there stays where it is
  const got = GOODS.filter(k => p.left[k] >= 1).map(k => [k, p.left[k]]); for (const [k, n] of got) { g.stock[k] += n; p.left[k] = 0; } p.all = 0; const find = p.find || null; if (find) { g.kit[find] = (g.kit[find] || 0) + 1; p.find = null; } share(g);
  g.event = { kind: 'claimed', id: s.id, title: s.title, got, ...(find && { find }), ...(big && { big: big.k }), who: [...(r?.who || [])], rooms: p.kept?.rooms.length || 0, ...(r?.easy && { easy: true }), killed: p.killed || 0, again: !!was }; if (!r?.easy) mark(g, 'took', 3, was ? 'Got a place back' : 'Somewhere new', 1.5); note(g, `${s.title} is yours${was ? ' again' : ''}.`, 'won');
}
// Ask for a room to be made into something. Somebody gets on with it when there's the wood and the daylight
export function fitOut(g, b, job) {
  if (b.job === job) { delete b.work; g.order = (g.order || []).filter(o => o !== 'fit' + b.id); return share(g); }
  if (b.work?.job !== job) b.work = { job, made: b.work ? b.work.made * .5 : 0, cost: b.work ? b.work.cost : price1(g, b) }; first(g, 'fit' + b.id);
}
export const boardable = g => Math.ceil(BOARD * thrift(g));
export function boardUp(g, b) { if (b.shut) return; b.seal ??= 0; first(g, 'shut' + b.id); }
export function taken(g, b) { g.held = g.held.filter(o => o !== b); (g.places[b.id] ||= { left: Object.fromEntries(GOODS.map(k => [k, 0])), all: 0, day: day(g.t) }).nest = true; (g.lost ||= []).push({ id: b.id, title: b.title, job: b.job, fitted: b.fitted, t: g.t }); mark(g, 'lost', -5, `Lost ${called(b)}`, 2); }
export function creep(g) {                                           // in the night, into anything of yours the ring doesn't cover. It's found out in the morning, and it can be won back
  if (g.event) return; const thin = Math.max(.8, Math.min(2.4, spread(g).thin)); for (const b of [...g.held]) if (!enclosed(g, b.id) && R(g) < danger(g, b.x, b.y, g.t - 240) * .15 * (b.shut ? .2 : 1) * thin) { taken(g, b); note(g, `Something got into ${b.title} in the night.`, 'hurt'); g.event = { kind: 'gotin', id: b.id, title: b.title, job: b.job, x: b.x, y: b.y }; return; }
}

/* Holding a line */
export const able = g => home(g).filter(p => p.hp >= 20 && p.tired < 97 && !p.shut && !p.sick);
export const arms = g => (1 + .4 * doing(g, 'armoury')) * T.punch(g);      // what they've got to fight with, wherever they are
export const power = (g, who) => Math.max(.4, who.reduce((s, p) => s + (p.skill === 'fight' ? 1.8 : 1) * (p.hp < 45 ? .7 : 1) * (p.tired > 75 ? .8 : 1) * (has(p, 'steady') ? 1.1 : has(p, 'clumsy') ? .9 : 1), 0) * arms(g) + (g.kit.crowbar ? .3 : 0));

/* What's shut in with you. A barricade keeps things out, and anything already inside it in */
export const checked = (g, id) => !!held(g, id) || !!g.clear?.includes(id), unchecked = g => g.zone ? g.zone.ids.filter(id => !checked(g, id)) : [];
export function clear(g, id) { g.clear ||= []; if (!g.clear.includes(id)) g.clear.push(id); }
// The ones standing about in the road on your side of them. Closing the ring shuts them in with you, and till they're dealt with it isn't safe to be out there
const sides = new WeakMap(), held_ = (g, q) => { let o = sides.get(q); if (!o || o.x !== q.x || o.y !== q.y || o.a !== area) { const v = behind(g, q.x, q.y); sides.set(q, o = { x: q.x, y: q.y, a: area, v }); } return o.v; };
let within_ = { k: '', list: [] }; export function inner(g) { if (!g.zone || !g.loose) return []; const k = [g.seed, g.t, g.loose.length, g.zone.len, net.edges.length].join(); if (within_.k !== k) within_ = { k, list: g.loose.filter(q => held_(g, q)) }; return within_.list; }
export const road = g => { const d = q => Math.hypot(q.x - g.base.x, q.y - g.base.y); return (g.zone ? [...inner(g)] : S.around(g, g.base.x, g.base.y, 42 + Math.sqrt(g.base.area) / 2)).sort((a, b) => d(a) - d(b)); };      // with no barricades, it's the ones outside the door
export function clearing(g) {                                        // every ten minutes. About one every quarter of an hour each, and quieter than you'd think
  const crew = home(g).filter(p => p.task === 'road' && !asleep(g, p)); if (!crew.length || g.ask || g.deed || g.event) return; const lot = road(g); if (!lot.length) return over(g);
  g.mopped = (g.mopped || 0) + crew.length * .6; while (g.mopped >= 1) {
    const [q] = road(g); g.mopped--; if (!q) break; const by = pick_(g, crew), m = road(g).filter(o => Math.hypot(o.x - q.x, o.y - q.y) < 11).slice(0, crew.length + 1), st = net.edges[snap(q.x, q.y)?.id]?.name || 'the road';
    if (R(g) < S_press(g, crew, m.length)) { const o = S.muster(g, m); o.spared = g.t + 270; return demand(g, 'close', null, { gid: o.id, n: o.n, st, who: [by.id], by: 'clearing the road' }); }
    S.fell(g, m); g.done_ = (g.done_ || 0) + m.length;
  }
  if (!road(g).length) over(g);
}
const pick_ = (g, a) => a[Math.floor(R(g) * a.length)], S_press = (g, who, n) => press(g, who, n, .55, .4, true);
function over(g) { const n = g.done_ || 0; delete g.done_; delete g.mopped; delete g.tidying; if (g.now === 'road') delete g.now; note(g, g.zone ? `The road inside the barricades is clear. They killed ${n}.` : `The road outside is clear. They killed ${n}.`, 'won'); g.toast = g.zone ? 'The road’s clear. It’s safe to walk about in here now.' : 'The road outside is clear, for now.'; share(g); }
// Going round the houses inside the barricades, a door at a time, nearest first. Most of them are empty
export const called = b => b.name || `the ${b.what.toLowerCase()} on ${b.street}`;
let nextup = { k: '', list: [] }; export function doors(g) {            // everything still to look in, nearest first, leaving out what's been marked
  const k = [g.seed, g.t, g.clear?.length, g.held.length, g.zone?.ids.length, world.near.length, Object.keys(g.marked || {}).length].join(); if (nextup.k === k) return nextup.list;
  const open = new Set(unchecked(g).filter(id => !(g.marked?.[id] > g.t))), off = b => Math.hypot(b.x - g.base.x, b.y - g.base.y); nextup = { k, list: world.near.filter(b => open.has(b.id)).sort((a, b) => off(a) - off(b)) }; return nextup.list;
}
export function house(g) { const s = g.sweeping, list = doors(g); return s && list.find(b => b.id === s.id) || list[0] || null; }
const slow = b => 3.2 * Math.max(.6, Math.min(3, Math.sqrt(b.area * b.floors) / 14)), odds = (g, b) => b.what === 'Shed' || b.what === 'Garage' ? 0 : .035 + danger(g, b.x, b.y) * .12;      // ten-minutes of one person's time, and the chance there's something in it
/* All of them in a day. Quicker, because everybody goes and nobody looks twice, and worse if there's something in there, because they've split up */
const RUSH = 3.5, STOP = 19.5; export const everyone = g => home(g).filter(p => well(p) && p.own !== 'rest' && !p.worn && !(p.lie > g.t)), work_ = (g, n, k = 1) => doors(g).reduce((s, b) => s + slow(b), 0) * 10 / n / k;
export const long = (g, n) => work_(g, n, RUSH), slowly = g => Math.max(1, Math.round(work_(g, 1.5) / 60 / 13));      // minutes, and days
export const canRush = g => !!g.zone && !g.still && !g.allout && !inner(g).length && hour(g.t) >= 6.5 && hour(g.t) < 17 && doors(g).length > 3 && everyone(g).length > 0 && jobs(g).some(j => j.id === 'sweep');
export const hiding = g => { let n = 0; for (const b of doors(g)) if (R(g) < odds(g, b)) n += b.area * b.floors > 400 ? 2 + Math.floor(R(g) * 3) : 1 + Math.floor(R(g) * 2); return n; }, likely = g => doors(g).reduce((s, b) => s + odds(g, b) * 1.7, 0);
export function allout(g) { g.allout = { t: g.t, n: doors(g).length, made: 0, hits: 0 }; g.swept = { n: 0, got: {} }; for (const p of everyone(g)) if (p.own && p.own !== 'sweep') delete p.own; first(g, 'sweep'); }
export function cleared(g, ids) { for (const id of ids) clear(g, id); g.sweeping = null; delete g.swept; delete g.allout; }
const looked = (g, b) => { const s = g.swept ||= { n: 0, got: {} }, k = pickup(g, b); s.n++; if (k) s.got[k] = (s.got[k] || 0) + 1; clear(g, b.id); };
function finished(g, who) {                                           // that's the lot, or it's got dark on them
  const s = g.swept || { n: 0, got: {} }, left = unchecked(g).length, o = g.allout; delete g.allout; delete g.swept; g.sweeping = null; if (g.now === 'sweep') delete g.now;
  g.event = { kind: 'swept', n: s.n, left, dusk: !!o && doors(g).length > 0, got: GOODS.filter(k => s.got[k]).map(k => [k, s.got[k]]), who: who.map(p => p.id) }; note(g, left ? `${s.n} of the houses inside the barricades have been checked. There are ${left} left.` : 'Every house inside the barricades has been checked.', 'won'); share(g);
}
function rush(g, crew) {
  const o = g.allout; if (!g.zone) { delete g.allout; return; } if (hour(g.t) >= STOP || hour(g.t) < 6 || !doors(g).length || !crew.length && !everyone(g).length) return finished(g, crew); if (!crew.length) return;
  o.made += crew.length * RUSH; for (let k = 0, b; (b = doors(g)[0]) && o.made >= slow(b); k++) {
    o.made -= slow(b); const p = crew[k % crew.length];
    if (o.hits < 4 && !(o.last > g.t - 25) && R(g) < odds(g, b) * 1.3) { o.hits++; o.last = g.t; return demand(g, 'found', null, { id: b.id, at: called(b), n: 1 + Math.floor(R(g) * (b.area * b.floors > 400 ? 3 : 2)), who: [p.id], alone: true }); }
    looked(g, b);
  }
  if (!doors(g).length) finished(g, crew);
}
export function sweep(g) {
  const crew = home(g).filter(p => p.task === 'sweep' && !asleep(g, p)); if (g.ask || g.deed || g.event) return; if (g.allout) return rush(g, crew); if (!crew.length) return; const b = house(g); if (!b) return; if (g.sweeping?.id !== b.id) g.sweeping = { id: b.id, made: 0 };
  const s = g.sweeping; s.made += crew.length / slow(b); if (s.made < 1) return;
  if (b.what !== 'Shed' && b.what !== 'Garage' && !(g.found > g.t - 300) && R(g) < odds(g, b)) { s.made = .7; g.found = g.t; return demand(g, 'found', null, { id: b.id, at: called(b), n: b.area * b.floors > 400 ? 2 + Math.floor(R(g) * 4) : 1 + Math.floor(R(g) * 2), who: crew.map(p => p.id) }); }
  looked(g, b); g.sweeping = null; if (!unchecked(g).length) finished(g, crew);
}
// What's been shut in there all this time doesn't always stay shut in. Looked at every hour
export function breakout(g) {
  const loose = unchecked(g); if (!loose.length || g.ask || g.event || g.deed || g.t - g.zone.since < 1200 || g.inner > g.t || !home(g).length) return; if (R(g) > Math.min(.013, loose.length * .0009) * (dark(g.t) ? 2 : 1)) return;
  const b = world.near.filter(b => loose.includes(b.id) && b.what !== 'Shed' && b.what !== 'Garage').sort((a, c) => ((a.id * 7919) % 997) - ((c.id * 7919) % 997))[0], s = b && snap(b.x, b.y); if (!s || !g.dead) return; const n = 2 + Math.floor(R(g) * Math.min(5, 1 + b.area * b.floors / 160)), id = Math.max(0, ...g.dead.map(q => q.id)) + 1;
  g.inner = g.t + 2600; clear(g, b.id); g.dead.push({ id, n, x: s.x, y: s.y, pts: null, mode: 'idle', rest: 60, told: true }); for (const p of home(g)) if (!p.shut) p.roused = Math.max(p.roused || 0, g.t + 60); note(g, `Something got out of ${called(b)}, on our side of the barricades.`, 'hurt');
  demand(g, 'shutin', null, { gid: id, n, outof: called(b), who: home(g).filter(p => p.hp >= 40 && !p.shut).map(p => p.id) });
}
// How much there is to look after, against how many there are to look after it. Over 1 and things get missed
export function spread(g) {
  const w = able(g).length || .5, up = solid(g).length, far = g.held.filter(b => !enclosed(g, b.id)), need = 1 + up * .3 + far.reduce((s, b) => s + (b.shut ? .5 : 1), 0) + (all(g).length - 1 - far.length) * .15, thin = need / w;
  const what = [up && `${up} barricade${up > 1 ? 's' : ''}`, far.length && `${far.length} building${far.length > 1 ? 's' : ''} outside ${up ? 'them' : 'on their own'}`].filter(Boolean), n = Math.ceil(need);
  return { thin, need: n, far, bad: thin > 1.25, text: !what.length ? '' : thin > 1.25 ? `${sentence(what)[0].toUpperCase()}${sentence(what).slice(1)}, and ${w < 1 ? 'nobody' : w === 1 ? 'one' : w} of us to watch it all. It needs ${n}. Things will get missed at night.` : far.length ? `Anything outside the barricades is the hardest to watch.` : '' };
}
