// The valley beyond the home meadow: sending frogs to explore it, clearing the way through
// the trees, opening an area, and looking after a town that sprawls over several of them.
// Nothing here draws or touches the page.
import { makeRng } from './rng.js';
import { finished } from './works.js';
import { AREAS, AREA_IDS, openArea, areaAt } from './world.js';
import { KINDS, isWorkTime, isLunch, isBedtime, rect, bedsOf, buildingById, capacity, mealsIn } from './town.js';
import { grown, today, record, wanderer, tooCrowded, ageOf } from './lives.js';
import { has } from './social.js';
import { isWinter } from './seasons.js';
import { levelOf } from './levels.js';
import { admit, nurseOf, wardFree, depart } from './health.js';
import { workRate } from './life.js';

// What clearing the way takes: the goods, paid at the start, then so many seconds of frog labour.
// The second area costs more than the first.
export const PRICES = [{ reeds: 70, flies: 20, work: 420 }, { reeds: 90, flies: 35, work: 640 }];
export const CREW = 6;           // the most frogs that can clear the way at once
const AT_HOME = 4;               // grown frogs that must stay behind when one goes exploring
const NEAR_GAP = 52;             // how close to the gap a frog must be dropped
const MARSH_FROGS = 0.4;         // the share of newcomers who come out of the marsh once it is open

export const newValley = () => ({ open: [], seen: {}, trips: [], n: 0, opening: null, work: 0, names: {} });

const NAMES = { home: 'Home Meadow', marsh: 'Reed Marsh', hill: 'Pebble Hill' };
// What the town calls an area: its own name for it, if it has given it one.
export const areaName = (sim, id) => sim.valley.names[id] || NAMES[id] || AREAS[id].name;
export const isOpen = (sim, id) => sim.world.open.includes(id);
// Has the town spread beyond the home meadow?
export const sprawls = (sim) => sim.world.open.length > 1;
// The areas not open yet, whose gap in the trees can be seen from home.
export const trails = (sim) => (sim.town.size >= 1 ? AREA_IDS.filter((id) => id !== 'home' && !isOpen(sim, id)) : []);

export function saveValley(sim) {
  const V = sim.valley;
  if (!V.n && !V.open.length && !Object.keys(V.names).length) return undefined;
  return { ...V, open: [...V.open], seen: { ...V.seen }, names: { ...V.names }, trips: V.trips.map((t) => ({ ...t })) };
}

export function restoreValley(sim, data) {
  sim.valley = newValley();
  if (!data) return;
  const V = sim.valley;
  V.open = (data.open || []).filter((id) => AREAS[id] && id !== 'home');
  V.seen = { ...data.seen }; V.names = { ...data.names };
  V.n = data.n || 0; V.work = data.work || 0;
  V.opening = AREAS[data.opening] ? data.opening : null;
  V.trips = (data.trips || []).filter((t) => AREAS[t.to]).map((t) => ({ ...t }));
  for (const id of V.open) openArea(sim.world, id, sim.seed);
  sim.town.open = [...V.open];
}

// ---- exploring ----

// The gap in the trees a frog let go at this spot would head into, if any.
export function gapAt(sim, x, y) {
  for (const id of trails(sim)) {
    const g = AREAS[id].gap;
    if (Math.abs(x - g.x) < NEAR_GAP * 0.55 && Math.abs(y - g.y) < NEAR_GAP) return id;
  }
  return null;
}

// The same, but only right between the trees, where it counts for more than a building beside it.
export function inGap(sim, x, y) {
  const id = gapAt(sim, x, y);
  return id && (AREAS[id].side === 'west' ? x < AREAS[id].gap.x + 36 : x > AREAS[id].gap.x - 36) ? id : null;
}

// What letting this frog go at the gap would do: { what: 'explore' | 'clear' | 'no', why }.
export function atGap(sim, f, area) {
  const V = sim.valley, no = (why) => ({ what: 'no', why });
  if (f.dead) return no('Not the place for that');
  if (!grown(f)) return no('Too young');
  if (V.opening === area) return crew(sim, area).filter((o) => o !== f).length >= CREW ? no('Enough frogs already') : { what: 'clear', why: 'Clear the way' };
  if (V.trips.some((t) => t.to === area)) return no('Someone is out there now');
  if (isWinter(sim.town)) return no('Snowed in until spring');
  if (sim.raid && sim.raid.stage === 'on') return no('Not with rabbits about');
  if (f.ill || f.health < 0.5) return no('Not well enough');
  if (sim.here.filter((o) => !o.dead && !o.away && grown(o)).length <= AT_HOME) return no('The town cannot spare it');
  return { what: 'explore', why: `Explore ${AREAS[area].name}` };
}

// A frog is let go at the gap. Returns what it will do, or null if this was not a gap.
export function dropAtGap(sim, f, x, y) {
  const area = gapAt(sim, x, y);
  if (!area) return null;
  const go = atGap(sim, f, area);
  if (go.what === 'explore') f.trail = area;
  else if (go.what === 'clear') { f.clearing = true; f.site = null; }
  sim.emit('gap', { id: f.id, area, what: go.what, why: go.why, x: AREAS[area].gap.x, y: AREAS[area].gap.y });
  return go.what;
}

// Off through the gap, and out of sight.
export function setOff(sim, f) {
  const V = sim.valley, area = f.trail, now = today(sim.town);
  f.trail = null;
  if (!area || atGap(sim, f, area).what !== 'explore') { sim.idle(f, 0.4); return; }
  const seed = (Math.imul(sim.seed, 48271) ^ Math.imul(V.n + 1, 0x9e3779b1) ^ (f.id * 7717)) >>> 0 || 1;
  const rng = makeRng(seed);
  // It is gone for a day or two, and comes back by daylight.
  const back = Math.floor(now + rng.range(0.8, 1.9)) + rng.range(0.08, 0.55);
  V.trips.push({ f: f.id, to: area, out: now, back: back < now + 0.5 ? back + 1 : back, seed, first: V.n === 0 });
  V.n++;
  f.state = 'trip';
  f.act = null; f.errand = null; f.hop = null; f.target = null; f.path = null; f.invite = null;
  if (f.partner !== null) { const p = sim.frogs[f.partner]; if (p && p.invite) p.invite = null; }
  record(sim, 'trip', [f.id], `{0} set off to explore ${AREAS[area].name}.`);
  sim.emit('setoff', { id: f.id, area, x: f.x, y: f.y });
}

// Tales of what is out there: the sight first, then what happened.
const SIGHTS = {
  marsh: [
    'reeds as tall as the stump, and nothing but frogsong for miles',
    'two still ponds full of stars, with mist lying on the water',
    'mud so deep it took one boot, and it was not wearing boots',
    'wild herbs growing thick along every bank',
    'dragonflies the size of rabbits, or so it says',
    'a heron asleep on one leg, and tiptoed all the way round it',
  ],
  hill: [
    'stones of every colour, warm from the sun',
    'so far over the valley that the stump looked like a crumb',
    'a slope of pebbles that rings like bells when you slide down it',
    'no water anywhere, only wind, thyme and sky',
    'a ring of standing stones that hum at noon',
    'rabbit tracks along the north side, quite fresh',
  ],
};
const HURTS = {
  marsh: ['sank up to its chin in the mud and had to be sensible for once', 'was chased home by a very cross heron', 'slipped off a log and landed on its pride'],
  hill: ['took a tumble down the scree', 'was knocked flat by a gust of wind', 'met a rabbit, and did not stop to talk'],
};
// What an explorer might carry home: what, how much, and how to put it.
const FINDS = {
  marsh: [['reeds', 14, 24, 'a great armful of giant reeds'], ['herbs', 3, 5, 'a bundle of wild herbs'], ['flies', 8, 14, 'a sack of fat marsh flies']],
  hill: [['pebbles', 6, 10, 'its cheeks full of pebbles'], ['flies', 8, 14, 'a sack of crunchy hill crickets'], ['herbs', 2, 4, 'a sprig or two of hill thyme'], ['pebbles', 6, 10, 'a hat full of smooth stones']],
};

// Back on its feet at the gap, with something to tell.
function comeHome(sim, trip) {
  const V = sim.valley, f = sim.frogs[trip.f], rng = makeRng(trip.seed);
  rng(); rng(); rng();
  V.trips = V.trips.filter((t) => t !== trip);
  if (!f || f.dead || f.state !== 'trip') return;
  const place = AREAS[trip.to].name, gap = AREAS[trip.to].gap;
  const old = f.stage === 'elder' || ageOf(sim, f) >= f.lifespan;
  const tough = (has(f, 'hardy') ? 0.6 : 1) * (has(f, 'clumsy') ? 1.5 : 1) * (old ? 1.8 : 1) * levelOf(sim).ill;
  // The very first explorer always comes home.
  if (!trip.first && rng.chance(0.045 * tough) && !lit(sim)) {
    f.x = gap.x; f.y = gap.y;
    depart(sim, f, 'lost', `{0} went to explore ${place}, and never came back.`);
    return;
  }
  const at = sim.clearSpot(gap.x, gap.y + 4);
  Object.assign(f, { state: 'idle', t: 1.2, x: at.x, y: at.y, z: 0, dirGoal: 0, tag: 5, joy: 2, trips: (f.trips || 0) + 1 });
  f.dir = 0;
  f.food = Math.max(0.25, f.food - 0.3);
  f.rest = Math.max(0.3, f.rest - 0.3);
  f.wet = Math.max(0.35, f.wet - 0.2);
  f.mood = Math.min(1, f.mood + 0.15);
  f.fun = Math.max(f.fun || 0, 0.3);
  sim.here.push(f);
  sim.here.sort((a, b) => a.id - b.id);
  const seen = V.seen[trip.to] || 0;
  V.seen[trip.to] = seen + 1;
  const sights = SIGHTS[trip.to], sight = sights[(Math.floor(sim.seed % 97) + seen) % sights.length];
  let tale = `{0} came back from ${place}. It saw ${sight}`, find = null, friend = null;
  const hurt = !trip.first && rng.chance(0.22 * tough);
  if (hurt) {
    f.health = Math.min(f.health, rng.range(0.25, 0.4));
    f.harm = { cause: 'trip', day: sim.town.day };
    tale += `, but ${rng.pick(HURTS[trip.to])}.`;
  } else if (seen > 0 && !tooCrowded(sim) && rng.chance(0.25)) {
    friend = wanderer(sim, null, { marsh: trip.to === 'marsh', at });
    tale += `, and brought home a friend, {1}.`;
  } else {
    const [what, lo, hi, words] = rng.pick(FINDS[trip.to]);
    const room = Math.max(0, capacity(sim.town, what) - (sim.town[what] || 0));
    const n = Math.min(room, Math.round(rng.range(lo, hi) * (has(f, 'brainy') ? 1.3 : 1)));
    if (n > 0) {
      sim.town[what] = (sim.town[what] || 0) + n;
      find = { what, n };
      tale += `, and brought back ${words}.`;
    } else tale += '.';
  }
  const ids = friend ? [f.id, friend.id] : [f.id];
  record(sim, 'trip', ids, tale);
  sim.emit('explored', { id: f.id, area: trip.to, tale: tale.replace('{0}', f.name).replace('{1}', friend?.name || ''), hurt, find, friend: friend?.id ?? null, first: seen === 0, x: f.x, y: f.y });
}

// ---- clearing the way ----

export const priceOf = (sim) => PRICES[Math.min(sim.valley.open.length, PRICES.length - 1)];
// Why the town cannot start on this area yet, or '' if it can.
export function openBlock(sim, area) {
  const V = sim.valley, town = sim.town, P = priceOf(sim);
  if (isOpen(sim, area)) return 'Already open';
  if (V.opening) return V.opening === area ? 'The frogs are clearing the way' : `Finish the way into ${AREAS[V.opening].name} first`;
  if (!V.seen[area]) return 'Nobody has been there yet. Send a frog to explore it';
  if (capacity(town, 'reeds') < P.reeds) return `Needs ${P.reeds} reeds, more than the town can store. Grow the town first`;
  if (town.reeds < P.reeds || town.flies < P.flies) return `Needs ${P.reeds} reeds and ${P.flies} flies`;
  return '';
}

export function startOpening(sim, area) {
  if (!AREAS[area] || openBlock(sim, area)) return false;
  const P = priceOf(sim);
  sim.town.reeds -= P.reeds;
  sim.town.flies -= P.flies;
  sim.valley.opening = area;
  sim.valley.work = 0;
  sim.emit('clearing', { area, x: AREAS[area].gap.x, y: AREAS[area].gap.y });
  return true;
}

const isClearing = (f) => (f.errand && f.errand.type === 'clear') || (f.state === 'act' && f.act && f.act.type === 'clear');
const crew = (sim) => sim.here.filter((f) => !f.dead && isClearing(f));
export const crewSize = (sim) => crew(sim).length;

// Where a frog could stand to help clear the way: { x, y, face, slot }, or null if there is no room or no work.
export function clearingSpot(sim, f) {
  const area = sim.valley.opening;
  if (!area) return null;
  const used = new Set(crew(sim).filter((o) => o !== f).map((o) => (o.errand || o.act).slot));
  if (used.size >= CREW) return null;
  let slot = 0;
  while (used.has(slot)) slot++;
  const A = AREAS[area], inward = A.side === 'west' ? 1 : -1;
  const at = sim.clearSpot(A.gap.x + inward * (8 + (slot % 2) * 30), A.gap.y + (Math.floor(slot / 2) - 1) * 44 + (slot % 2) * 14);
  return { ...at, face: { x: A.gap.x - inward * 60, y: at.y }, slot };
}

// A frog hacking away at the undergrowth. Returns false when it stops.
export function clearTick(sim, f, dt) {
  const V = sim.valley, town = sim.town;
  if (!V.opening || f.rest < 0.08 || isBedtime(town) || (f.food < 0.3 && mealsIn(town) > 0)) return false;
  if (!f.clearing && (!isWorkTime(town) || isLunch(town))) return false;
  V.work += dt * workRate(f, 'build');
  f.skill.build = (f.skill.build || 0) + dt;
  if (V.work >= priceOf(sim).work) openUp(sim, V.opening);
  return true;
}

// The last of the undergrowth goes, and the area joins the town.
export function openUp(sim, area) {
  const V = sim.valley;
  if (!openArea(sim.world, area, sim.seed)) return false;
  V.open.push(area);
  V.opening = null;
  V.work = 0;
  sim.town.open = [...V.open];
  for (const f of sim.here) {
    f.clearing = false;
    if (f.trail === area) f.trail = null;
    if (isClearing(f)) { f.errand = null; if (f.state === 'act') { f.joy = 2; f.fun = Math.max(f.fun || 0, 0.4); } }
    f.path = null;
  }
  // Anyone still out there strolls in by the new way.
  for (const t of V.trips) if (t.to === area) t.back = Math.min(t.back, today(sim.town));
  record(sim, 'area', [], `The way was cleared into ${AREAS[area].name}, and the town spread into it.`);
  sim.emit('opened', { area, x: AREAS[area].gap.x, y: AREAS[area].gap.y });
  return true;
}

// ---- a town spread over several areas ----

// Which area a building or a frog belongs to. A frog belongs where it lives.
export const areaOfBuilding = (b) => areaAt(rect(b).mx);
export function areaOfFrog(sim, f) {
  const home = f.home ?? f.nest;
  const b = home !== null && home !== undefined ? buildingById(sim.town, home) : null;
  return b ? areaOfBuilding(b) : isOpen(sim, areaAt(f.x)) ? areaAt(f.x) : 'home';
}

// Where a frog drifts back to at the end of the day: the town stump, or in another
// neighbourhood, its own front door.
export function gatherAt(sim, f) {
  const stump = sim.town.buildings.find((b) => b.kind === 'stump');
  if (!sprawls(sim) || areaOfFrog(sim, f) === 'home') return stump;
  return buildingById(sim.town, f.home ?? f.nest) || sim.town.buildings.find((b) => b.built && KINDS[b.kind].solid && areaOfBuilding(b) === areaAt(f.x)) || stump;
}

// In a sprawling town a sick frog takes itself to the nearest nurse with a bed to spare.
export function selfAdmit(sim, f) {
  if (!sprawls(sim) || !f.ill || f.ward !== null || f.ill.kind === 'sniffles') return null;
  let best = null, bestD = Infinity;
  for (const b of sim.town.buildings) {
    if (!b.built || b.kind !== 'clinic' || !wardFree(b) || !nurseOf(sim, b) || b.workers.includes(f.id)) continue;
    const r = rect(b), d = Math.hypot(r.mx - f.x, r.my - f.y);
    if (d < bestD) { best = b; bestD = d; }
  }
  if (best) { admit(sim, f, best); sim.emit('selfAdmit', { id: f.id, b: best.id }); }
  return best;
}

// Each dawn, frogs who live a long way from their work look for a bed nearer to it.
// Couples weigh up both their walks, and move together.
const FAR = 650, SAVING = 300;
export function settleNearWork(sim) {
  if (!sprawls(sim)) return 0;
  const town = sim.town, mid = (b) => { const r = rect(b); return [r.mx, r.my]; };
  const gap = (a, b) => { const [ax, ay] = mid(a), [bx, by] = mid(b); return Math.hypot(ax - bx, ay - by); };
  let moved = 0;
  for (const f of sim.here) {
    if (f.dead || !grown(f) || f.job === null || f.home === null || f.ward !== null) continue;
    const mate = f.partner !== null ? sim.frogs[f.partner] : null;
    const pair = mate && !mate.dead && mate.home === f.home ? [f, mate] : [f];
    if (pair.length > 1 && mate.id < f.id && mate.job !== null) continue; // the other one has seen to it
    const jobs = pair.map((o) => buildingById(town, o.job)).filter(Boolean), home = buildingById(town, f.home);
    if (!jobs.length || !home) continue;
    const walk = (b) => jobs.reduce((s, j) => s + gap(b, j), 0) / jobs.length, now = walk(home);
    if (now < FAR) continue;
    let best = null, bestD = now - SAVING;
    for (const b of town.buildings) {
      if (!b.built || !KINDS[b.kind].beds || bedsOf(b) - b.residents.length < pair.length) continue;
      const d = walk(b);
      if (d < bestD) { best = b; bestD = d; }
    }
    if (!best) continue;
    for (const o of pair) { sim.leaveHome(o); best.residents.push(o.id); o.home = best.id; }
    moved++;
    sim.emit('moved', { id: f.id, b: best.id, with: pair.length > 1 ? mate.id : null });
  }
  return moved;
}

// How each neighbourhood is getting on: who lives there, and what it has of its own.
export function neighbourhoods(sim) {
  const town = sim.town, out = {};
  for (const id of sim.world.open) out[id] = { id, name: areaName(sim, id), frogs: 0, homes: 0, beds: 0, food: 0, water: 0, care: 0, guards: 0, lookout: 0, buildings: 0, families: new Set() };
  for (const p of sim.world.ponds) out[areaAt(p.cx)].water++;
  for (const b of town.buildings) {
    const n = out[areaOfBuilding(b)];
    if (!n || !b.built) continue;
    n.buildings++;
    if (KINDS[b.kind].beds) { n.homes++; n.beds += bedsOf(b); }
    if (b.kind === 'larder' || b.kind === 'stump') n.food++;
    if (b.kind === 'well') n.water++;
    if (b.kind === 'clinic' && b.workers.length) n.care++;
    if (b.kind === 'guard') n.guards += b.workers.length;
    if (b.kind === 'tower' && b.workers.length) n.lookout++;
  }
  for (const f of sim.here) {
    if (f.dead) continue;
    const n = out[areaOfFrog(sim, f)];
    n.frogs++;
    if (f.partner !== null) n.families.add(Math.min(f.id, f.partner));
  }
  return Object.values(out).map((n) => ({ ...n, families: n.families.size, needs: needsOf(n) }));
}
// The first thing a neighbourhood is short of, in a few words, or ''.
function needsOf(n) {
  if (n.id === 'home' || !n.buildings) return n.buildings ? '' : 'Nobody lives here yet. Build a house';
  if (!n.water) return 'No water near by. Build a well';
  if (!n.homes) return 'Nowhere to sleep. Build a house';
  if (n.frogs >= 6 && !n.food) return 'A long walk to every meal. Build a larder';
  if (n.frogs >= 6 && !n.guards) return 'No guards here. Rabbits can come this way';
  if (n.frogs >= 12 && !n.care) return 'No nurse near by. Build a clinic';
  return '';
}

// Whether a newcomer today comes out of the marsh. (Chance is only drawn once it is open.)
export const fromMarsh = (sim) => isOpen(sim, 'marsh') && sim.luck.chance(MARSH_FROGS);

// ---- watching the edges ----

// How the town speaks of where a raid is coming from.
export function raidFrom(sim, raid) {
  if (!sprawls(sim) || !raid.area) return `the ${raid.side}`;
  return raid.side === 'north' ? `the north of ${areaName(sim, raid.area)}` : `the ${raid.side}, by ${areaName(sim, raid.area)}`;
}
// Whether a lookout can see this raid gathering. In a town of one meadow any lookout can.
// In a bigger one each watchtower minds its own area, but from Pebble Hill you see over
// everything except the marsh and its mist.
const lit = (sim) => finished(sim.town, 'lighthouse');
export function lookoutSees(sim, raid, onDuty) {
  if (lit(sim)) return true;
  if (!sprawls(sim) || !raid.area) return onDuty.length > 0;
  return onDuty.some((f) => {
    const b = buildingById(sim.town, f.job), at = b && areaOfBuilding(b);
    return at === raid.area || (at === 'hill' && raid.area !== 'marsh');
  });
}
export const misty = (sim, raid) => sprawls(sim) && raid.area === 'marsh' && !lit(sim);

// ---- each moment ----

export function valleyTick(sim) {
  const V = sim.valley;
  if (!V.trips.length) return;
  const now = today(sim.town);
  for (const t of [...V.trips]) if (now >= t.back && !(sim.raid && sim.raid.stage === 'on')) comeHome(sim, t);
}

// Whether the frog's own ground helps what it grows: herbs run wild in the marsh.
export const soil = (b) => (b.kind === 'herbs' && areaOfBuilding(b) === 'marsh' ? 1.8 : 1);
