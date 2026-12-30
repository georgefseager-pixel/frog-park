// What you hold: barricades, the ground shut in behind them, and the buildings you've taken.
import { net, snap, stretch } from '../streets.js';
import { MATERIALS, WORK, crossed, flood, shut, trim, within } from '../ground.js';
import { home, hour, asleep, spend, R, note, day, danger, sentence } from './sim.js';
import { has } from './people.js';
import { GOODS } from './stock.js';
import { ready } from './dead.js';

export const world = { near: [] };                                   // buildings round the base, filled in from the map
export const TOUGH = [0, 45, 95, 160], LEVEL = ['', 'Bins and doors', 'Timber and scaffold', 'Cars, two deep'];
export const JOB = {
  beds: ['Beds', 'Sleep does more good'], kitchen: ['Kitchen', 'Food goes further'], infirmary: ['Infirmary', 'People mend faster'], workshop: ['Workshop', 'Materials go further'],
  water: ['Rain butts', 'Water every morning'], lookout: ['Lookout', 'See them sooner'], armoury: ['Armoury', 'They drop faster']
};
export const FITOUT = 4, BOARD = 5;
const SUITS = { home: ['beds'], hotel: ['beds', 'kitchen'], eats: ['kitchen'], food: ['kitchen'], medicine: ['infirmary'], tools: ['workshop'], industry: ['workshop'], fuel: ['workshop'], outbuilding: ['workshop'], arms: ['armoury'], gear: ['armoury'], worship: ['lookout'], landmark: ['lookout'], station: ['lookout'], learning: ['beds'], office: ['lookout'], civic: ['beds'], shop: ['workshop'], tech: ['workshop'], farm: ['kitchen'] };
export const suits = b => [...(SUITS[b.kind] || []), ...(b.area >= 450 ? ['water'] : []), ...(b.floors >= 5 && !(SUITS[b.kind] || []).includes('lookout') ? ['lookout'] : [])];
export const all = g => [g.base, ...g.held], held = (g, id) => all(g).find(b => b.id === id);
export const doing = (g, job) => { const b = all(g).find(b => b.job === job); return b ? suits(b).includes(job) ? 1 : .55 : 0; };
export function lookout(g) { const b = all(g).find(b => b.job === 'lookout'); return b && { x: b.x, y: b.y, reach: (170 + Math.min(b.floors, 20) * 32) * (.5 + .5 * doing(g, 'lookout')) }; }
export const thrift = g => 1 - .3 * doing(g, 'workshop');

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
export const street = w => w.st || 'the alley';
// What gets worked on next: anything half done, then the nearest gap, then damage, then making them stronger
export function next(g) {
  const from = w => Math.hypot(w.at[0] - g.base.x, w.at[1] - g.base.y), sort = a => a.sort((x, y) => (y.made > 0) - (x.made > 0) || from(x) - from(y))[0];
  return sort(unfinished(g)) || sort(g.walls.filter(w => w.hp < TOUGH[w.lvl] * .97)) || sort(g.walls.filter(w => w.want > w.lvl));
}
export const posted = (g, p) => p.task === 'wall' && !p.dead && hour(g.t) >= 6.5 && hour(g.t) < 20 && !asleep(g, p) ? next(g) : null;
export function work(g) {                                            // every ten minutes
  const crew = home(g).filter(p => posted(g, p)); if (!crew.length) return;
  for (const p of crew) {
    const w = next(g); if (!w) break; const quick = (p.skill === 'build' ? 1 : .55) * (1 + .5 * doing(g, 'workshop')) / 6 / WORK[w.cls], full = MATERIALS[w.cls] * thrift(g);
    const kind = w.made < 1 ? 'build' : w.hp < TOUGH[w.lvl] * .97 ? 'mend' : 'raise', step = { build: quick, mend: quick * 1.6, raise: quick * .9 }[kind], cost = full * step * { build: 1, mend: .6, raise: 1.2 }[kind];
    if (g.stock.materials < cost) { if (!g.short) { g.short = true; note(g, 'No materials left for the barricades.', 'hurt'); g.toast = g.log.at(-1).text; } return; } g.short = false; spend(g, 'materials', cost);
    if (kind === 'build') { w.made += step; if (w.made >= 1 - 1e-6) up(g, w); }
    else if (kind === 'mend') { w.hp = Math.min(TOUGH[w.lvl], w.hp + TOUGH[w.lvl] * step); if (w.hp >= TOUGH[w.lvl] * .97) { w.hp = TOUGH[w.lvl]; note(g, `The barricade on ${street(w)} is sound again.`, 'wall'); } }
    else { w.up = (w.up || 0) + step; if (w.up >= 1) { w.up = 0; w.lvl++; w.hp = TOUGH[w.lvl]; note(g, `${street(w)[0].toUpperCase() + street(w).slice(1)}: ${LEVEL[w.lvl].toLowerCase()}, now.`, 'wall'); g.toast = g.log.at(-1).text; } }
  }
  if (!next(g)) for (const p of crew) p.task = 'rest';
}
function up(g, w) {
  w.made = 1; w.hp = TOUGH[w.lvl]; settle(g); const n = unfinished(g).length; if (!g.event) { note(g, `The barricade on ${street(w)} is up. ${n ? `${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || n} to go.` : ''}`.trim(), 'wall'); g.toast = g.log.at(-1).text; }
}
export function breach(g, w) { w.made = .4; w.hp = 0; w.lvl = 1; w.up = 0; w.want = 1; const had = g.zone; settle(g); if (had && !g.zone) note(g, `They’re through on ${street(w)}. The way in’s open.`, 'hurt'); }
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
let area = { k: '', m: null };
export function behind(g, x, y) {
  if (!g.zone) return false; if (!ready(g)) return inside(g, x, y); const k = g.seed + ':' + net.edges.length + ':' + solid(g).map(w => w.id).join();
  if (area.k !== k) { const f = flood(g.base, barred(g)), m = new Map(); if (f && !f.open) for (const [id, a, b] of f.parts) m.get(id)?.push([a, b]) || m.set(id, [[a, b]]); area = { k, m }; }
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
  if (spare.length) { const back = spare.reduce((s, x) => s + Math.floor(MATERIALS[x.cls] * .6), 0); g.walls = g.walls.filter(x => !spare.includes(x)); g.stock.materials += back; note(g, `The old barricades come down: ${back} materials back.`, 'wall'); }
  if (!was || g.zone.len > was.len + 5) g.sweep = true;
  if (!quiet && (!was || g.zone.len > was.len + 5)) { g.rings = (g.rings || 0) + 1; g.event = { kind: 'closed', first: g.rings === 1, again: g.rings > 1 && !was, n: g.zone.ids.length, before: was?.ids.length || 0, walls: use.length, names: names(f).slice(0, 3) }; note(g, `${sentence(names(f).slice(0, 2)) || 'The street'} ${names(f).length > 1 ? 'are' : 'is'} shut off, and ${names(f).length > 1 ? 'they’re' : 'it’s'} yours.`, 'won'); }
}

/* Taking buildings */
const beside = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < (Math.sqrt(a.area) + Math.sqrt(b.area)) * .62 + 14;
export const canClaim = (g, b) => !held(g, b.id) && (enclosed(g, b.id) || all(g).some(h => beside(h, b)));
export function claim(g, s, p) {
  g.held.push({ ...s, job: null, shut: false }); const got = GOODS.filter(k => p.left[k] >= 1).map(k => [k, p.left[k]]); for (const [k, n] of got) { g.stock[k] += n; p.left[k] = 0; } p.all = 0;
  g.event = { kind: 'claimed', id: s.id, title: s.title, got }; note(g, `${s.title} is yours.`, 'won');
}
export function fitOut(g, b, job) { for (const o of all(g)) if (o.job === job) o.job = null; if (b.job !== job) { spend(g, 'materials', b.fitted ? 1 : FITOUT * thrift(g)); b.job = job; b.fitted = true; } }
export function boardUp(g, b) { spend(g, 'materials', BOARD * thrift(g)); b.shut = true; }
export function creep(g) {                                           // at night, into anything of yours the ring doesn't cover
  for (const b of [...g.held]) if (!enclosed(g, b.id) && R(g) < danger(g, b.x, b.y) * .26 * (b.shut ? .2 : 1)) { g.held = g.held.filter(o => o !== b); (g.places[b.id] ||= { left: Object.fromEntries(GOODS.map(k => [k, 0])), all: 0, day: day(g.t) }).nest = true; note(g, `Something got into ${b.title} in the night. It’s theirs now.`, 'hurt'); }
}

/* Holding a line */
export const able = g => home(g).filter(p => p.hp >= 20 && p.tired < 97);
export const power = (g, who) => Math.max(.4, who.reduce((s, p) => s + (p.skill === 'fight' ? 1.8 : 1) * (p.hp < 45 ? .7 : 1) * (p.tired > 75 ? .8 : 1) * (has(p, 'steady') ? 1.1 : has(p, 'clumsy') ? .9 : 1), 0) * (1 + .4 * doing(g, 'armoury')) + (g.kit.crowbar ? .3 : 0));
