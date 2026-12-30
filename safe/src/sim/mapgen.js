// Builds the street for a job. The same job always makes the same street, so only the job has to be saved.
// job: { seed, kind, district, place (one of data/places.js, or nothing for a street), night, threat, dark: how many districts have gone dark }
import { BLOCKS, FOOT, KINDS } from '../data/blocks.js'; import { PLACES } from '../data/places.js';
import { DISTRICTS, MISSIONS } from '../data/districts.js';
import { MOTHS } from '../data/units.js';
import { T } from '../data/tuning.js';
import { Field } from './field.js';

const W = 20, D = 8;
export const dice = seed => { let s = seed >>> 0 || 1; const f = () => { let t = (s = (s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.n = n => Math.floor(f() * n); f.of = a => a[f.n(a.length)]; f.mix = a => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = f.n(k + 1); [a[k], a[j]] = [a[j], a[k]]; } return a; }; return f; };
const flipX = (x, w = 1) => W - x - w;

function lay(L, B, id, z0, flip, r) {
  for (const row of B.ground) L.ground.push(flip ? [...row].reverse().join('') : row);
  for (const w of B.walls || []) { const z = w.z + z0, x = !flip ? w.x : w.side === 'e' ? W - 2 - w.x : flipX(w.x); if (z < 0 || L.place && L.walls.some(o => o.side === w.side && o.x === x && o.z === z)) continue; L.walls.push({ side: w.side, kind: w.kind, x, z, ...(w.look && { look: w.look }) }); }
  const put = ([k, x, z, w, d]) => { const kind = Array.isArray(k) ? r.of(k) : k, K = KINDS[kind]; L.props.push({ kind: K.as || kind, x: flip ? flipX(x, w) : x, z: z + z0, w, d, h: K.h, ...(K.low && { low: true }), ...(K.top && { top: true }), color: r.n(4), rot: r.n(2), side: flip ? 'e' : 'w', maybe: L.soft }); };
  L.soft = false; for (const p of B.props) if (r() > 0.1 || ['bus', 'digger', 'statue', 'van'].includes(p[0])) put(p); L.soft = true; for (const p of B.maybe || []) if (r() < 0.5) put(p); delete L.soft;
  const at = a => (a || []).map(([x, z, ...o]) => [flip ? W - x : x, z + z0, ...o]), tile = a => (a || []).map(([x, z]) => [flip ? flipX(x) : x, z + z0]);
  L.lamps.push(...at(B.lamps)); L.fires.push(...at(B.fire)); L.glows.push(...at(B.glow)); L.spots.civ.push(...tile(B.civ)); L.spots.box.push(tile(B.box)); if (B.cross) L.cross.push([z0 + B.cross[0], z0 + B.cross[1]]);
  if (B.shop) L.shop = { x: flip ? flipX(B.shop.x, B.shop.w) : B.shop.x, z: z0 + B.shop.z, w: B.shop.w, d: B.shop.d, flip };
  if (id) L.blocks.push({ id, z: z0, flip }); if (L.place) { L.holes.push(...tile(B.hole)); for (const k of ['nest', 'hold']) if (B[k]) L.at[k][z0 / D] = tile([B[k]])[0]; }
}
const clearAt = (L, x, z, w, d) => { L.props = L.props.filter(p => p.x + p.w <= x || p.x >= x + w || p.z + p.d <= z || p.z >= z + d); };

// what the street's called, or wherever it is
export const nameFor = job => { const P = PLACES[job.place], all = P ? P.names[job.district] || Object.values(P.names)[0] : DISTRICTS[job.district].streets; return all[dice(job.seed).n(all.length)]; };

function draft(job, seed) {
  const r = dice(seed), Q = MISSIONS[job.kind], place = DISTRICTS[job.district], L = { id: 'job', job, w: W, h: 28, ground: [], walls: [], props: [], lamps: [], fires: [], glows: [], blocks: [], cross: [], spots: { civ: [], box: [] }, start: FOOT.start.map(([x, z]) => [x, z + 24]), exit: [FOOT.exit[0], FOOT.exit[1] + 24], pods: [], civilians: [], civilianCount: 0, boxes: [] };
  L.name = nameFor(job); L.mission = job.kind; L.dark = job.kind === 'relight'; L.weather = dice(job.seed + 5).of(['rain', 'rain', 'drizzle', 'storm']);
  const P = PLACES[job.place]; if (P) { L.place = job.place; L.name = nameFor(job); L.weather = dice(job.seed + 5).of(P.weather); if (P.rim !== undefined) L.rim = P.rim; return indoors(L, P, job, r); }
  // three different pieces, the ones that suit the district more often
  let ids = Object.keys(BLOCKS); if (job.kind === 'last' || job.kind === 'beast') ids = ids.filter(b => b !== 'yard' && b !== 'shop'); const pick = [];
  while (pick.length < 3) { const pool = ids.filter(b => !pick.includes(b) && !(b === 'depot' && pick.length === 2)), w = pool.map(b => 0.25 + (BLOCKS[b].in[job.district] || 0) * 2); let k = r() * w.reduce((a, b) => a + b, 0), n = 0; while ((k -= w[n]) > 0) n++; pick.push(pool[n]); }
  pick.forEach((b, n) => lay(L, BLOCKS[b], b, n * D, r() < 0.5, r)); lay(L, FOOT, null, 24, false, r);
  tidy(L);
  // the clutch, with silk round it
  const nest = z => { clearAt(L, 7, z - 1, 6, 5); L.props.push({ kind: 'silk', x: 8, z: z - 1, w: 1, d: 2, h: 0.7 }, { kind: 'silk', x: 11, z: z - 1, w: 1, d: 2, h: 0.7 }, { kind: 'silk', x: 9, z: z - 1, w: 2, d: 1, h: 1.4 }); return [r.n(2) + 9, z]; };
  L.nests = Q === MISSIONS.clutch ? [nest(1 + r.n(2))] : job.kind === 'last' ? [nest(1), nest(8 + r.n(2)), nest(15 + r.n(2))] : [];
  if (job.kind === 'beast') { clearAt(L, 7, 5, 6, 5); L.lair = [9 + r.n(2), 7]; L.weather = 'storm'; }   // somewhere wide enough for it to come down
  if (job.kind === 'hold') genny(L, r, 8 + r.n(4), 14 + r.n(3), -1);
  fit(L); return { L, r };
}
// only one thing in each spot
const tidy = L => { L.props = L.props.filter((p, n) => !p.maybe || !L.props.some((q, m) => m !== n && (!q.maybe || m < n) && p.x < q.x + q.w && q.x < p.x + p.w && p.z < q.z + q.d && q.z < p.z + p.d)); };
// nothing in a wall or the water, or where somebody gets out of the van
const fit = L => { L.props = L.props.filter(p => [...Array(p.w * p.d).keys()].every(k => { const g = L.ground[p.z + Math.floor(k / p.w)]?.[p.x + k % p.w]; return g && g !== '#' && g !== 'w'; }) && !L.start.concat([L.exit]).some(([x, z]) => x >= p.x && x < p.x + p.w && z >= p.z && z < p.z + p.d)); };
function genny(L, r, x, z) { clearAt(L, x - 1, z - 1, 3, 3); L.genny = [x, z]; for (const [dx, dz] of r.mix([[-2, -2], [1, -2], [-2, 2], [1, 2], [-3, 0], [3, 0]]).slice(0, 4)) if (!L.props.some(p => x + dx < p.x + p.w + 1 && p.x < x + dx + 3 && z + dz < p.z + p.d && p.z < z + dz + 1)) L.props.push({ kind: 'barrier', x: x + dx, z: z + dz, w: 2, d: 1, h: 0.7, low: true }); }

// Anywhere but a street. The same three pieces and the van, but each place has its own, and says where a clutch or a generator can go
function indoors(L, P, job, r) {
  L.holes = []; L.at = { nest: [], hold: [] }; const Q = P.pieces, ids = Object.keys(Q), free = ids.filter(b => !Q[b].last), end = ids.filter(b => Q[b].last), all = r() < 0.5, turn = () => P.one ? all : r() < 0.5, pick = [];
  const need = n => job.kind === 'clutch' && n === 0 ? 'nest' : job.kind === 'hold' && n === 1 ? 'hold' : null;
  for (const n of job.kind === 'hold' ? [1, 0, 2] : [0, 1, 2]) pick[n] = r.of((n === 2 && end.length ? end : free).filter(b => !pick.includes(b) && (!need(n) || Q[b][need(n)])));
  pick.forEach((b, n) => lay(L, Q[b], b, n * D, turn(), r)); lay(L, { ...FOOT, ...P.foot }, null, 24, false, r); tidy(L);
  L.nests = []; if (job.kind === 'clutch') { const [x, z] = L.at.nest[0]; clearAt(L, x - 2, z - 1, 5, 4); L.props.push({ kind: 'silk', x: x - 1, z: z - 1, w: 1, d: 2, h: 0.7 }, { kind: 'silk', x: x + 1, z: z - 1, w: 1, d: 2, h: 0.7 }, { kind: 'silk', x, z: z - 1, w: 1, d: 1, h: 1.4 }); L.nests.push([x, z]); }
  if (job.kind === 'hold') genny(L, r, ...L.at.hold[1]); delete L.at; fit(L); L.from = P.from || ''; return { L, r };
}

// Fill a street with moths, up to its budget
export const budgetFor = job => (T.budget[0] + T.budget[1] * (job.night - 1)) * T.threat[(job.threat || 2) - 1] * ({ hold: 1.75, relight: 1.2, rescue: 1.25, join: 1.15, last: T.nestBudget, beast: T.mothBudget }[job.kind] || 1) + (job.kind === 'beast' ? 0 : (job.dark || 0) * T.darkBudget);   // the Moth has more health instead: mothDark
const LATE = 9, likely = (k, night) => { const [a, b] = MOTHS[k].often; return a + (b - a) * Math.min(1, (night - 1) / (LATE - 1)); }, able = (k, budget, night, out) => MOTHS[k].cost && MOTHS[k].cost <= budget + 0.01 && MOTHS[k].from <= night && out.filter(o => o === k).length < (MOTHS[k].most || 9) && !(k === 'luna' && !out.length);
// a kind of Ant nobody has seen before tonight, if there is one
const debut = (r, night) => { const l = Object.keys(MOTHS).filter(k => MOTHS[k].cost && MOTHS[k].from === night && night > 1 && k !== 'luna'); return l.length ? r.of(l) : null; };
export function gang(r, budget, night, most = 3, first) {   // a group that sticks together. first: one that has to be in it
  const out = []; if (first && able(first, budget, night, out)) { out.push(first); budget -= MOTHS[first].cost; } while (out.length < most) { const can = Object.keys(MOTHS).filter(k => able(k, budget, night, out)); if (!can.length) break; const w = can.map(k => likely(k, night)); let k = r() * w.reduce((a, b) => a + b, 0), n = 0; while ((k -= w[n]) > 0) n++; out.push(can[n]); budget -= MOTHS[can[n]].cost; } return { who: out, left: budget };
}

export function makeLevel(job) {
  for (let n = 0; n < 60; n++) {
    const { L, r } = draft(job, (job.seed + n * 7919) >>> 0), F = new Field(L), walk = F.reach(...L.start[0], 90), ok = ([x, z]) => F.standAt(x, z) === 0 && walk.cost.has(F.i(x, z));
    if (![...L.start, L.exit].every(ok)) continue; if (L.nests.some(([x, z]) => !ok([x, z + 1]) || F.standAt(x, z) !== 0)) continue; if (L.genny && !ok([L.genny[0], L.genny[1] + 1])) continue; if (L.lair && !ok(L.lair)) continue;
    // nearly all of the street has to be walkable, or it feels like a corridor
    const open = []; for (let z = 0; z < 24; z++) for (let x = 0; x < W; x++) if (ok([x, z])) open.push([x, z]); let cut = 0; F.f.stand.forEach((h, i) => { if (h === 0 && !walk.cost.has(i)) cut++; }); if (open.length < 170 || cut > 6) continue;
    const used = [...L.nests, ...(L.genny ? [L.genny] : []), ...(L.lair ? [L.lair] : [])], away = (p, d) => used.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= d), seen = p => L.start.some(s => F.sees(...s, ...p, T.sight));
    if (job.kind === 'relight') { L.boxes = L.spots.box.map(list => r.mix(list).find(p => ok(p))).filter(Boolean); if (L.boxes.length < 3) continue; used.push(...L.boxes); }
    // one of ours, cut off at the far end, somewhere with a bit of cover
    if (job.kind === 'join') { const can = open.filter(([x, z]) => z > 0 && z < 6 && x > 1 && x < W - 2 && Math.max(...F.covers(x, z)) > 0 && !seen([x, z])), best = can.filter(p => F.covers(...p).filter(Boolean).length > 1); L.far = can.length && r.of(best.length ? best : can); if (!L.far) continue; }
    const Q = MISSIONS[job.kind]; L.civilians = r.mix(L.spots.civ.filter(p => ok(p) && away(p, 2))); L.civilianCount = job.kind === 'rescue' ? Q.count : job.kind === 'clutch' ? 2 : 0; if (job.kind === 'rescue') { const extra = r.mix(open.filter(p => L.ground[p[1]][p[0]] !== 'r' && p[1] < 20 && away(p, 2))); while (L.civilians.length < Q.count + 1 && extra.length) { const p = extra.pop(); if (L.civilians.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 4)) L.civilians.push(p); } L.civilians = L.civilians.filter(p => p[1] < 22); if (L.civilians.length < Q.count) continue; }
    // groups of moths, spread up the street and out of sight of the van
    let left = budgetFor(job), first = left * ({ hold: 0.25, relight: 0.6, rescue: 0.62, join: 0.68, beast: 0.4 }[job.kind] || 1); L.wave = (left - first) / ({ hold: 4, relight: 3, rescue: 3, join: 3, beast: 3 }[job.kind] || 1);
    const zones = r.mix([[0, 7], [0, 7], [8, 15], [8, 15], [4, 11], [14, 19]]), groups = [], fresh = debut(r, job.night), most = job.kind === 'last' ? 5 : 6, size = Math.max(4.6 + job.night * 0.3, first / most); let guard = 0;   // more of them means bigger groups, not more groups: there's only so much street
    while (first >= 1 && guard++ < most + 1) { const cap = Math.min(first, size), g = gang(r, cap, job.night, size > 6.6 ? 4 : 3, groups.length ? null : fresh); if (!g.who.length) break; first -= cap - g.left; groups.push(g.who); } if (job.kind === 'last') groups.unshift(['atlas']);   // the big one that guards it
    let bad = false; groups.forEach((who, k) => { const [a, b] = zones[k % zones.length], close = L.pods.flatMap(p => p.at[0]), can = open.filter(p => p[1] >= a && p[1] <= b && !seen(p) && away(p, 3) && !(L.far && F.sees(...L.far, ...p, 6)) && !(L.far && Math.hypot(p[0] - L.far[0], p[1] - L.far[1]) < 4.5) && close.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 4.5) && p[1] < 19); if (!can.length) { bad = true; return; } const c = r.of(can), near = open.filter(p => p !== c && !seen(p) && Math.hypot(p[0] - c[0], p[1] - c[1]) < 2.9 && away(p, 2) && !L.civilians.some(q => q[0] === p[0] && q[1] === p[1])); const at = [c, ...r.mix(near)].slice(0, who.length); if (at.length < who.length) { bad = true; return; } L.pods.push({ at: [at], who, guard: L.nests.some(q => Math.hypot(c[0] - q[0], c[1] - q[1]) < 5) }); });
    if (bad) continue;
    if (L.far) L.civilians = L.civilians.filter(p => p[0] !== L.far[0] || p[1] !== L.far[1]); L.civilians = L.civilians.filter(p => !L.pods.some(g => g.at[0].some(q => q[0] === p[0] && q[1] === p[1]))); if (job.kind === 'rescue' && L.civilians.length < Q.count) continue;
    // where more of them can come in from
    L.edges = open.filter(L.place ? ([x, z]) => z < 20 && (L.holes.some(q => q[0] === x && q[1] === z) || L.from.includes(L.ground[z][x]) && (z === 0 || x === 0 || x === W - 1 || L.ground[z][x - 1] === 'w' && x < 6 || L.ground[z][x + 1] === 'w' && x > 13)) : ([x, z]) => (z === 0 || ((x === 0 || x === W - 1) && L.ground[z][x] !== 'i')) && z < 20); if (!L.edges.length) continue; L.tries = n; delete L.spots; return L;
  }
  throw new Error('no street for ' + JSON.stringify(job));
}
