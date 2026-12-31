// What's really round about: how close the buildings are, how tall, what sort, and whether it's a road, a footpath or a park. Read out of the
// same tiles the map's drawn from. George: "someone was trapped in a house and called down for help… But my people weren't anywhere near any
// buildings". Nothing in the game may say there's a window, a bus or a front garden there without asking this first.
import { get } from './net.js';
import { buildings } from './tiles.js';
import { KINDS } from './kinds.js';
import { idToM, toLL } from './geo.js';
import { net, snap } from './streets.js';
import { green, lies } from './greens.js';

const CELL = 64, N = 2 ** 14, tiles = new Map(), had = new Set(), bins = new Map(), SHOPS = new Set(['food', 'eats', 'medicine', 'tools', 'gear', 'tech', 'shop']), LIVE = new Set(['home', 'eats', 'shop', 'food', 'office', 'hotel', 'unknown']);
const tx = l => Math.floor((l + 180) / 360 * N), ty = l => Math.floor((1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2 * N), tile = (x, y) => { const [a, b] = toLL(x, y); return tx(a) + '/' + ty(b); };

function keep(buf) {
  for (const [id, p] of buildings(new Uint8Array(buf))) {
    if (had.has(id)) continue; had.add(id); const [x, y] = idToM(id), k = Math.floor(x / CELL) * 4096 + Math.floor(y / CELL), b = [x, y, KINDS[p.k] || 'unknown', p.f || 1, p.a || 40, p.t || '', id]; bins.get(k)?.push(b) || bins.set(k, [b]);
  }
}
const fetch_ = k => { if (!tiles.has(k)) tiles.set(k, get(`t/14/${k}.pbf.gz`).then(b => { if (b) keep(b); tiles.set(k, true); }).catch(() => { tiles.delete(k); })); return tiles.get(k); };
export async function load(x0, y0, x1, y1) { const [a, b] = toLL(x0, y1), [c, d] = toLL(x1, y0), jobs = []; for (let i = tx(a); i <= tx(c); i++) for (let j = ty(b); j <= ty(d); j++) jobs.push(fetch_(`${i}/${j}`)); await Promise.all(jobs); }
export async function follow(...paths) { const s = new Set(); for (const p of paths) for (const [x, y] of p?.pts || []) for (const [i, j] of [[-60, -60], [60, 60], [60, -60], [-60, 60]]) s.add(tile(x + i, y + j)); await Promise.all([...s].map(fetch_)); }
export const knows = (x, y) => tiles.get(tile(x, y)) === true;

// Every building whose wall's within reach, nearest first. [how far to the wall, x, y, kind, floors, area, what, id]
export function round(x, y, r = 45) {
  const o = [], R = r + 70; for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) for (let j = Math.floor((y - R) / CELL); j <= Math.floor((y + R) / CELL); j++) for (const b of bins.get(i * 4096 + j) || []) { const d = Math.max(0, Math.hypot(b[0] - x, b[1] - y) - Math.sqrt(b[4]) * .5); if (d < r) o.push([d, ...b]); }
  return o.sort((a, b) => a[0] - b[0]);
}
// The road they're on, or walking along the pavement of. The map has a lot of pavements down as footpaths of their own
function road(x, y) {
  const H = net.HASH, cx = Math.floor(x / H), cy = Math.floor(y / H); let best = null, d = 16, seen = new Set();
  for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) for (const id of net.bins.get(i * 4096 + j) || []) {
    const e = net.edges[id], p = e.p; if (!e.cls || seen.has(id)) continue; seen.add(id);
    for (let k = 0; k < p.length - 2; k += 2) { const ax = p[k], ay = p[k + 1], dx = p[k + 2] - ax, dy = p[k + 3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - x, ay + dy * t - y) - e.cls * .7; if (q < d) { d = q; best = e; } }
  }
  return best;
}
/* In a few words. What isn't known isn't there: `path road wide` what they're walking on, `built homes shops up tall gardens` what's beside
   it, `open` nothing near, `grass park` grass underfoot and a proper park, and then which sort: `lawn wood graves field plots`, with `pond` if there's
   water in sight */
export const sort = (q, x, y) => !q ? [] : [q.what === 'park' ? 'lawn' : q.what, ...(q.water?.some(w => Math.hypot(w[0] - x, w[1] - y) < 90) ? ['pond'] : [])];
export function about(x, y) {
  const o = [], s = snap(x, y), cls = road(x, y)?.cls ?? (s && Math.hypot(s.x - x, s.y - y) < 30 ? 0 : -1), g = green(x, y);
  if (cls === 0) o.push('path'); if (cls > 0) o.push('road'); if (cls > 1) o.push('wide'); if (g) o.push('grass'); if (g > 0) o.push('park', ...sort(lies(x, y), x, y)); if (!knows(x, y)) return o;
  const l = round(x, y), by = l.filter(b => b[0] < 24 && b[3] !== 'outbuilding'), homes = by.filter(b => b[3] === 'home');
  if (by.length) o.push('built'); if (homes.length > 1) o.push('homes'); if (by.some(b => SHOPS.has(b[3]))) o.push('shops'); if (by.some(b => b[4] > 1)) o.push('up'); if (by.some(b => b[4] > 3)) o.push('tall'); if (cls > 0 && homes.filter(b => b[0] > 5 && b[4] < 4).length > 1) o.push('gardens'); if (!l.length) o.push('open');
  return o;
}
// A house or a flat over a shop, near enough to shout down from: somebody could really be in it
export const window_ = (x, y) => knows(x, y) && round(x, y, 24).find(b => b[4] > 1 && LIVE.has(b[3])) || null;
const CALLED = { House: 'one of the houses', Homes: 'one of the houses', 'Terraced houses': 'one of the houses', Flats: 'the flats', Building: 'the building', Hotel: 'the hotel', Offices: 'the offices', Shop: 'one of the shops', 'Row of shops': 'one of the shops', 'Empty shop': 'the empty shop' };
export const called = b => CALLED[b[6]] || `the ${b[6].toLowerCase()}`;
// And indoors: `house counter desks` for what you'd expect to find in a building like that, and `stairs` if it's got any
export const indoors = b => [...(b.kind === 'home' ? ['house'] : SHOPS.has(b.kind) ? ['counter'] : b.kind === 'office' ? ['desks'] : []), ...(b.floors > 1 ? ['stairs'] : [])];
// What you'd say you were on. A park path has no name, and it isn't the last road they walked down
export function on(x, y, else_ = '') { const e = road(x, y); if (e) return e.name || 'the road'; const s = snap(x, y); if (!s || Math.hypot(s.x - x, s.y - y) > 30) return else_ || 'the road'; return green(x, y) ? 'the path' : net.edges[s.id].name || 'the footpath'; }

// `need` is words like 'road up !dark', all of which have to be true. 'shops|homes' is either
export const fits = (here, need) => !need || need.split(' ').every(w => w[0] === '!' ? !here.includes(w.slice(1)) : w.split('|').some(t => here.includes(t)));
// Out of a list of ways to say something, the ones that are true here. One that needs something is ['road dark', 'the words']
const tagged = t => Array.isArray(t) && t.length === 2 && typeof t[0] === 'string' && /^[a-z!| ]+$/.test(t[0]);
export const true_ = (here, list) => list.filter(t => !tagged(t) || fits(here, t[0])).map(t => tagged(t) ? t[1] : t);
// The next one that's true here, working through the whole list before any comes round again. `R` is the game's dice, only for where to start
export function told(g, key, list, here, R) {
  const kept = g.told ||= {}, n = kept[key] ??= Math.floor(R(g) * list.length), w = x => tagged(x) ? x[1] : x; for (let i = 0; i < list.length; i++) { const t = list[(n + i) % list.length]; if (!tagged(t) || fits(here, t[0])) { kept[key] = n + i + 1; return w(t); } }
  kept[key] = n + 1; return w(list.find(t => !tagged(t)) || list[n % list.length]);
}
