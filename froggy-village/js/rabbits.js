// Rabbits: raids on the town for its food, and the hedges, guards, watchtowers, snares
// and alarm bell that stand against them. Nothing here draws or touches the page.
import { levelOf } from './levels.js';
import { makeRng, clamp } from './rng.js';
import { AREAS, W, H, BOUNDS, inMud, pondDepth, pondEdge, pondAngle } from './world.js';
import {
  KINDS, CELL, dayFrac, gridOf, search, rect, spot, buildingById, capacity, isWorkTime, isLunch, bedsOf, hpOf, speedOf,
} from './town.js';
import { die, grown, record, ashore } from './lives.js';
import { has } from './social.js';
import { seasonOf } from './seasons.js';
import { raidLimit, forTheTaking } from './stores.js';
import { raidFrom, lookoutSees, misty } from './valley.js';

// size: how big next to a frog.  hp: how much harm it takes to kill.  hop / dur / rest: a
// bound's length, how long it is in the air, and the pause between bounds.  load: the flies
// it carries off.  stomp: how much harm a stomp does to a frog (1 is a whole healthy frog).
// flicks: how many flicks of the finger before it gives up (0: it cannot be flicked).
// chew: how fast it gets through a hedge (and, for a bruiser, a wall).  aggro: how far off
// it spots a frog to go after.
export const RABBITS = {
  scout: {
    name: 'Scout', size: 1.45, hp: 2, hop: 76, dur: 0.3, rest: 0.12, load: 5, stomp: 0, flicks: 1, chew: 0.6, aggro: 0,
    about: 'Small and quick. Steals a little food and runs. One flick sends it packing.',
  },
  raider: {
    name: 'Raider', size: 2.15, hp: 6, hop: 66, dur: 0.36, rest: 0.24, load: 12, stomp: 1, flicks: 3, chew: 1.2, aggro: 190,
    about: 'The usual rabbit. Steals food and stomps frogs. Guards and snares stop it, or a few flicks.',
  },
  bruiser: {
    name: 'Bruiser', size: 2.9, hp: 15, hop: 60, dur: 0.46, rest: 0.4, load: 16, stomp: 1.4, flicks: 0, chew: 5, aggro: 160, smash: true,
    about: 'Huge. Smashes hedges and houses. Too heavy to flick: a poke only stuns it. Needs guards and watchtowers.',
  },
  digger: {
    name: 'Digger', size: 1.85, hp: 5, hop: 64, dur: 0.34, rest: 0.26, load: 10, stomp: 0.8, flicks: 2, chew: 1, aggro: 170, digs: true,
    about: 'Tunnels under hedges and pops up inside the town. Keep guards inside the walls.',
  },
};

export const FIRST_SCOUT = 12;   // the first autumn: a lone scout, as a lesson
export const FIRST_RAID = 17;    // the first winter: the first real raid
export const ARRIVE = 0.66;      // rabbits come out of the woods in the evening
const WARN_AT = 0.75;            // without a lookout, the thumping starts the evening before
const MIST_AT = 0.45;            // and out of the marsh mist, only on the day
const FEAR = 150;                // how close a rabbit gets before a frog runs for it
const SHELTER = 3;               // extra frogs a house takes in during a raid, beyond its beds
const NERVE = 0.35;              // a rabbit this badly hurt drops its loot and runs
const GIVE_UP = 80;              // seconds in town before a rabbit gives up and goes home
const STOMP_GAP = 1.7;
const LEAP = 140;                // the furthest a rabbit can pounce
const JAB_GAP = 0.7;
const GUARD_HURT = 0.45;        // a guard this badly hurt gets out of the fight
const GUARD_REACH = 400;        // guards hold the ground this far round their post
const JAB_HARM = 1.5;
const PEBBLE_GAP = 1.3;
const PEBBLE_HARM = 0.8;
const TOWER_REACH = 330;
const SNARE_REACH = 24;
const GRAVITY = 1500;
const SPOOK = 85;                // a frog this near sends the scout back to the woods
const BODY_DAYS = 3;             // a rabbit body nobody clears away is gone in this many days

export const rabbitRadius = (r) => 12 * RABBITS[r.kind].size;
export const buildingHp = hpOf;

export function newRaids() {
  return { next: FIRST_SCOUT, n: 0, id: 1 };
}

// A rabbit that is up and about in the raid: one that can still do harm, or be harmed.
export const active = (r) => r.state !== 'dead' && r.state !== 'gone' && r.state !== 'watch' && r.state !== 'wait';
const inMeadow = (sim, x, y, pad = 0) => { const b = sim.world.bounds; return x > b.minX - pad && x < b.maxX + pad && y > b.minY - pad && y < b.maxY + pad; };
export const raidOn = (sim) => !!sim.raid && sim.raid.stage === 'on';
// The bell has been rung, and the frogs are hiding.
export const alarm = (sim) => !!sim.raid && !!sim.raid.bell;
const living = (sim) => sim.here.filter((f) => !f.dead && f.state !== 'gone');
const builtOf = (sim, kind) => sim.town.buildings.filter((b) => b.built && b.kind === kind);
export const rabbitById = (sim, id) => sim.rabbits.find((r) => r.id === id) || null;

// A frog with a job at a finished building of this kind.
function jobKind(sim, f) {
  if (f.job === null || f.job === undefined) return null;
  const b = buildingById(sim.town, f.job);
  return b && b.built ? b.kind : null;
}
export const isGuard = (sim, f) => jobKind(sim, f) === 'guard' && grown(f);
export const isLookout = (sim, f) => jobKind(sim, f) === 'tower' && grown(f);
// Someone up the watchtower, keeping an eye on the woods.
export function lookoutOn(sim, raid = null) {
  const on = sim.here.filter((f) => !f.dead && f.state !== 'gone' && !f.away && f.ward === null && isLookout(sim, f));
  return raid ? lookoutSees(sim, raid, on) : on.length > 0;
}
export const hasBell = (sim) => builtOf(sim, 'bell').length > 0;

// Whether a carved owl stands near this rabbit.
export function nearOwl(sim, r) {
  for (const b of sim.town.buildings) {
    if (b.kind !== 'owl' || !b.built) continue;
    const c = rect(b);
    if (Math.hypot(c.mx - r.x, c.my - r.y) < KINDS.owl.near) return true;
  }
  return false;
}

// ---- planning the raids ----

// How many rabbits come, and of what kinds, for a town this size with this much food.
function roster(sim) {
  const rr = sim.raidRng, n = sim.raids.n, town = sim.town;
  if (n === 0) return ['scout'];
  const pop = living(sim).length;
  let size = 2 + Math.floor(pop / 9) + Math.floor(town.flies / 60);
  if (n === 1) size = Math.min(size, 3);
  const L = levelOf(sim);
  // More land, more ways in: each area opened lets a couple more through.
  size = clamp(Math.round(size * L.raid), L.fewest, L.most + 2 * (sim.world.open.length - 1));
  const hedges = builtOf(sim, 'hedge').length;
  const kinds = [];
  for (let i = 0; i < size; i++) {
    const bruisers = kinds.filter((k) => k === 'bruiser').length;
    if (n >= 2 && town.day >= 24 && size >= 4 && bruisers < Math.floor(size / 4) && rr.chance(0.6)) kinds.push('bruiser');
    else if (n >= 2 && hedges >= 3 && rr.chance(0.3)) kinds.push('digger');
    else if (rr.chance(0.22)) kinds.push('scout');
    else kinds.push('raider');
  }
  if (!kinds.includes('raider') && !kinds.includes('bruiser')) kinds[0] = 'raider';
  return kinds;
}

function planRaid(sim, day) {
  const rr = sim.raidRng;
  // They come from the woods on the side the town's food is nearest, give or take.
  const { side, area } = rr.pick(raidEdges(sim.world));
  const kinds = roster(sim);
  sim.raid = {
    id: sim.raids.id++, day, side, area, kinds, stage: 'coming', warned: false, told: false, bell: false,
    stolen: 0, lost: [], dead: 0, routed: 0, spawned: 0, thumpT: 2, fearT: 0, shots: [], broken: false,
  };
  if (lookoutOn(sim, sim.raid)) warn(sim);
}

// For testing: a raid right now, sized for the town as it is (never just the lone scout).
export function raidNow(sim) {
  if (raidOn(sim)) return false;
  if (!sim.raid) {
    const n = sim.raids.n;
    sim.raids.n = Math.max(n, 1);
    planRaid(sim, sim.town.day);
    sim.raids.n = n;
  }
  sim.raid.day = sim.town.day;
  if (!sim.raid.warned) warn(sim);
  arriveRaid(sim);
  return true;
}

// The thumping starts, and a rabbit is seen on the hill. A lookout also makes out how many
// are coming and from where.
function warn(sim) {
  const raid = sim.raid;
  if (!raid.warned) {
    raid.warned = true;
    // The scout, which peeps out of the woods now and then to look the town over.
    const p = edgePoint(sim, raid, 0.5, 50);
    const r = newRabbit(sim, 'scout', p.x, p.y, 'watch');
    r.hidden = true;
    r.peek = { phase: 'hide', t: 1 };
    sim.rabbits.push(r);
  }
  const told = lookoutOn(sim, raid);
  if (told) raid.told = true;
  sim.emit('raidWarn', { side: raid.side, n: raid.kinds.length, kinds: [...raid.kinds], told: raid.told, day: raid.day, from: raidFrom(sim, raid), mist: misty(sim, raid) });
}

// The open sides of the land that rabbits can come from: the west and the east end of it, and
// the north of every area.
export function raidEdges(world) {
  const open = world.open;
  return [{ side: 'west', area: open[0] }, { side: 'east', area: open.at(-1) }, ...open.map((area) => ({ side: 'north', area }))];
}

// A point at the edge of the meadow on the side a raid is coming from, `u` of the way along it, `out` beyond it.
function edgePoint(sim, raid, u, out) {
  const b = sim.world.bounds;
  if (raid.side === 'west') return { x: b.minX - out, y: b.minY + 120 + u * (b.maxY - b.minY - 240) };
  if (raid.side === 'east') return { x: b.maxX + out, y: b.minY + 120 + u * (b.maxY - b.minY - 240) };
  const x0 = AREAS[raid.area || 'home'].col * W;
  return { x: x0 + BOUNDS.minX + 80 + u * (BOUNDS.maxX - BOUNDS.minX - 160), y: b.minY - out };
}

// The middle of the town: where the buildings are.
function townMiddle(sim) {
  let x = 0, y = 0, n = 0;
  for (const b of sim.town.buildings) { const r = rect(b); x += r.mx; y += r.my; n++; }
  return n ? { x: x / n, y: y / n } : { x: W / 2, y: H / 2 };
}

function newRabbit(sim, kind, x, y, state = 'run') {
  const K = RABBITS[kind];
  return {
    id: sim.raids.id++, kind, x, y, z: 0, dir: 0, hp: K.hp, state, t: 0, hop: null, path: null, pathT: 0,
    load: 0, flicks: 0, stompT: 0, pokeT: 0, hitT: 0, leaving: false, routed: false, age: 0,
    prey: null, foe: null, goal: null, chew: null, air: null, dig: false, dead: null, carrier: null, claim: null, chewT: 0,
  };
}

function arriveRaid(sim) {
  const raid = sim.raid;
  raid.stage = 'on';
  raid.most = raidLimit(sim.town, levelOf(sim));
  // The scout slips back into the woods.
  sim.rabbits = sim.rabbits.filter((r) => !(r.state === 'watch' && r.hidden));
  const mid = townMiddle(sim);
  const ends = [edgePoint(sim, raid, 0, 0), edgePoint(sim, raid, 1, 0)];
  const along = raid.side === 'north' ? (mid.x - ends[0].x) / (ends[1].x - ends[0].x) : (mid.y - ends[0].y) / (ends[1].y - ends[0].y);
  raid.kinds.forEach((kind, i) => {
    const u = clamp(along + (i - (raid.kinds.length - 1) / 2) * 0.07 + sim.raidRng.range(-0.03, 0.03), 0, 1);
    const p = edgePoint(sim, raid, u, 50);
    const r = newRabbit(sim, kind, p.x, p.y, 'wait');
    r.t = i * 2.2 + sim.raidRng.range(0, 1);
    r.dir = raid.side === 'west' ? Math.PI / 2 : raid.side === 'east' ? -Math.PI / 2 : 0;
    sim.rabbits.push(r);
  });
  raid.spawned = raid.kinds.length;
  // Guards and lookouts are roused from their beds.
  for (const f of sim.here) {
    if (f.dead || f.state === 'gone' || f.ward !== null || f.away) continue;
    if (!isGuard(sim, f) && !isLookout(sim, f)) continue;
    if (f.state === 'inside') sim.comeOut(f, buildingById(sim.town, f.home ?? f.nest));
    else if (f.state === 'act' && f.act.type === 'sleep') sim.idle(f, 0.1);
  }
  sim.emit('raid', { from: raidFrom(sim, raid), side: raid.side, n: raid.kinds.length, kinds: [...raid.kinds] });
}

// The raid is over: count up what it cost, and plan the next one.
function endRaid(sim) {
  const raid = sim.raid, town = sim.town;
  const n = raid.kinds.length;
  const pop = living(sim).length;
  // About one raid a season for a hamlet, two for a town, and more in winter.
  let gap = pop >= 20 ? 3 : pop >= 12 ? 4 : 5;
  if (seasonOf(town.day) === 'winter' || seasonOf(town.day + Math.round(gap)) === 'winter') gap *= 0.75;
  gap *= levelOf(sim).gap;
  sim.raids.n++;
  sim.raids.next = sim.raids.n === 1 ? Math.max(FIRST_RAID, town.day + 3) : town.day + Math.max(2, Math.round(gap + sim.raidRng.range(-1, 1)));
  const lost = raid.lost.filter((id) => sim.frogs[id]);
  const scout = n === 1 && raid.kinds[0] === 'scout';
  let text = scout ? 'A rabbit scout came sniffing round the town' : `${n} rabbits raided the town from ${raidFrom(sim, raid)}`;
  const bits = [];
  if (raid.stolen) bits.push(`${raid.stolen} flies stolen`);
  if (raid.dead) bits.push(`${raid.dead} rabbit${raid.dead > 1 ? 's' : ''} killed`);
  text += bits.length ? `: ${bits.join(', ')}.` : '.';
  if (lost.length) text += ` ${lost.map((id, i) => `{${i}}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${lost.length > 1 ? 'were' : 'was'} lost.`;
  record(sim, 'raid', lost, text);
  sim.emit('raidOver', { stolen: raid.stolen, lost: lost.length, dead: raid.dead, n, scout });
  sim.raid = null;
}

// ---- each moment ----

export function raidTick(sim, dt) {
  const town = sim.town;
  let raid = sim.raid;
  if (!raid && !sim.raids.off && town.day >= sim.raids.next - 1 && living(sim).some(grown)) {
    planRaid(sim, Math.max(sim.raids.next, town.day + 1));
    raid = sim.raid;
  }
  if (raid && raid.stage === 'coming') {
    const frac = dayFrac(town);
    // (The marsh mist hides them until a few hours before, unless a lookout there is watching.)
    const due = misty(sim, raid) ? town.day >= raid.day && frac >= MIST_AT : (town.day === raid.day - 1 && frac >= WARN_AT) || town.day >= raid.day;
    if (!raid.warned && (due || (misty(sim, raid) && lookoutOn(sim, raid)))) warn(sim);
    else if (raid.warned && !raid.told && lookoutOn(sim, raid)) warn(sim);
    if (raid.warned && (raid.thumpT -= dt) <= 0) {
      raid.thumpT = sim.raidRng.range(3, 7);
      const p = edgePoint(sim, raid, 0.5, 40);
      sim.emit('thump', { x: p.x, y: p.y, loud: town.day >= raid.day ? 0.8 : 0.4 });
    }
    if (town.day > raid.day || (town.day === raid.day && frac >= ARRIVE)) arriveRaid(sim);
  }

  for (const r of sim.rabbits) rabbitTick(sim, r, dt);
  if (sim.rabbits.length > 40) sim.rabbits = sim.rabbits.filter((r) => r.state !== 'gone');

  if (raid && raid.stage === 'on') {
    if ((raid.fearT -= dt) <= 0) { raid.fearT = 0.2; fearTick(sim); }
    towers(sim, dt);
    for (const s of raid.shots) {
      if ((s.t -= dt) > 0) continue;
      const r = rabbitById(sim, s.r);
      if (r && active(r) && r.state !== 'air') hurtRabbit(sim, r, PEBBLE_HARM, null);
    }
    raid.shots = raid.shots.filter((s) => s.t > 0);
    // Half the raid dead or routed: the rest lose their nerve.
    if (!raid.broken && raid.dead + raid.routed >= Math.ceil(raid.kinds.length / 2) && raid.kinds.length > 1) {
      raid.broken = true;
      for (const r of sim.rabbits) if (active(r) && !r.leaving) runOff(sim, r, 'nerve');
      sim.emit('rout', {});
    }
    if (!sim.rabbits.some((r) => active(r) || r.state === 'wait')) endRaid(sim);
  }
  separate(sim);
}

// Dawn: any rabbits still in town go home, snares are set again, and dents are patched up.
export function raidDawn(sim) {
  const town = sim.town;
  if (raidOn(sim)) for (const r of sim.rabbits) if (active(r)) runOff(sim, r, 'dawn');
  if (sim.raid && sim.raid.stage === 'on') sim.raid.bell = false;
  for (const b of town.buildings) {
    if (b.built) b.wear = 0;
    if (KINDS[b.kind].trap) { b.armed = true; b.holding = null; }
  }
  sim.rabbits = sim.rabbits.filter((r) => r.state !== 'gone' && !(r.state === 'dead' && town.day - r.dead >= BODY_DAYS));
}

// ---- one rabbit ----

function rabbitTick(sim, r, dt) {
  const K = RABBITS[r.kind];
  if (r.state === 'gone') return;
  if (r.hitT > 0) r.hitT -= dt;
  if (r.state === 'dead') { dragged(sim, r); return; }
  if (r.state === 'air') { fly(sim, r, dt); return; }
  if (r.state === 'watch') { scoutTick(sim, r, dt); return; }
  if (r.state === 'wait') {
    if ((r.t -= dt) <= 0) r.state = 'run';
    return;
  }
  r.age += dt;
  if (r.stompT > 0) r.stompT -= dt;
  if (r.pokeT > 0) r.pokeT -= dt;
  if (r.spareT > 0) r.spareT -= dt;
  if (r.age > GIVE_UP && !r.leaving) runOff(sim, r, 'bored');
  switch (r.state) {
    case 'stun':
    case 'snared':
      if ((r.t -= dt) <= 0) {
        if (r.state === 'snared') {
          const b = buildingById(sim.town, r.snare);
          if (b) b.holding = null;
          sim.emit('free', { r: r.id, x: r.x, y: r.y });
        }
        r.state = 'run';
        r.hop = null; r.path = null;
        r.pokeT = 2.5; // shaken off: it will not be stunned again straight away
      }
      return;
    case 'stomp': stomping(sim, r, dt); return;
    case 'loot': looting(sim, r, dt); return;
    case 'chew': chewing(sim, r, dt); return;
    case 'paddle': paddling(sim, r, dt); return;
    default:
  }
  // Running: in the middle of a bound, or about to start the next.
  if (r.hop) {
    const h = r.hop;
    h.t += dt;
    if (h.t < 0) return;
    const u = Math.min(1, h.t / h.dur);
    r.x = h.sx + (h.tx - h.sx) * u;
    r.y = h.sy + (h.ty - h.sy) * u;
    r.z = 4 * h.h * u * (1 - u);
    if (u < 1) return;
    r.z = 0;
    r.hop = null;
    r.dig = false;
    if (landed(sim, r)) return;
  }
  bound(sim, r, K);
}

// The scout before a raid: it hops out of the woods, sits up and looks the town over,
// thumps a foot, and hops back in, to peep out somewhere else a little later. It never stays
// once there is no raid to scout for, and a fright sends it off for good.
function scoutTick(sim, r, dt) {
  const K = RABBITS.scout;
  const wanted = !!sim.raid && sim.raid.stage === 'coming' && !r.scared;
  // (A scout from an older save has no plan yet, and is sitting out in the open.)
  const k = (r.peek ||= { phase: 'sit', t: 5 });
  if (r.thump > 0) r.thump -= dt;
  if (r.hop) {
    const h = r.hop;
    if ((h.t += dt) < 0) return;
    const u = Math.min(1, h.t / h.dur);
    r.x = h.sx + (h.tx - h.sx) * u;
    r.y = h.sy + (h.ty - h.sy) * u;
    r.z = 4 * h.h * u * (1 - u);
    if (u < 1) return;
    r.z = 0;
    r.hop = null;
  }
  if (k.phase === 'hide') {
    if (!wanted) { r.state = 'gone'; return; }
    if ((k.t -= dt) > 0) return;
    // Out it comes, at a fresh spot with nothing in the way.
    for (let i = 0; i < 8; i++) {
      const u = sim.raidRng.range(0.15, 0.85), seat = edgePoint(sim, sim.raid, u, -30);
      if (blockerAt(sim, seat.x, seat.y, 'wall') || blockerAt(sim, seat.x, seat.y, 'hedge') || isWet(sim, seat.x, seat.y)) continue;
      const from = edgePoint(sim, sim.raid, u, 50);
      r.x = from.x; r.y = from.y;
      k.seat = seat;
      k.phase = 'in';
      r.hidden = false;
      return;
    }
    k.t = 10;
    return;
  }
  if (k.phase === 'sit') {
    const mid = townMiddle(sim);
    r.dir = Math.atan2(mid.x - r.x, mid.y - r.y);
    k.t -= dt;
    if ((r.t -= dt) <= 0) { r.t = sim.raidRng.range(2, 4); r.thump = 0.5; }
    const near = sim.here.some((f) => !f.dead && f.state !== 'inside' && Math.hypot(f.x - r.x, f.y - r.y) < SPOOK);
    if (k.t <= 0 || near || !wanted) k.phase = 'out';
    return;
  }
  // On its way out to its seat, or back into the trees.
  const to = k.phase === 'in' ? k.seat : woodsBy(sim, r);
  const dx = to.x - r.x, dy = to.y - r.y, d = Math.hypot(dx, dy);
  if (d < 4) {
    if (k.phase === 'in') { k.phase = 'sit'; k.t = sim.raidRng.range(7, 12); r.t = 1.5; } else { k.phase = 'hide'; k.t = sim.raidRng.range(16, 32); r.hidden = true; }
    return;
  }
  if (k.phase === 'in' && !wanted) { k.phase = 'out'; return; }
  const len = Math.min(d, K.hop * (r.scared ? 0.9 : 0.55));
  r.dir = Math.atan2(dx, dy);
  r.hop = { sx: r.x, sy: r.y, tx: r.x + (dx / d) * len, ty: r.y + (dy / d) * len, t: -(r.scared ? 0.03 : 0.16), dur: K.dur, h: r.scared ? 30 : 20 };
}

// The nearest bit of wood to a rabbit at the edge of the meadow.
function woodsBy(sim, r) {
  const BOUNDS = sim.world.bounds;
  const west = r.x - BOUNDS.minX, east = BOUNDS.maxX - r.x, north = r.y - BOUNDS.minY;
  if (north <= west && north <= east) return { x: r.x, y: BOUNDS.minY - 50 };
  return west < east ? { x: BOUNDS.minX - 50, y: r.y } : { x: BOUNDS.maxX + 50, y: r.y };
}

// A tap, a swipe or a thrown frog: the scout leaps up and bolts, and does not come back.
function spook(sim, r) {
  if (r.hidden || r.scared) return false;
  r.scared = true;
  r.hop = null; r.z = 0;
  r.peek = { phase: 'out', t: 0 };
  sim.emit('scoutOff', { r: r.id, x: r.x, y: r.y });
  return true;
}

// Just come down from a bound: into a snare, or out of the meadow and away.
function landed(sim, r) {
  if (r.leaving && !inMeadow(sim, r.x, r.y, 30)) {
    r.state = 'gone';
    return true;
  }
  for (const b of sim.town.buildings) {
    if (!b.built || !KINDS[b.kind].trap || !b.armed) continue;
    const c = rect(b);
    if (Math.hypot(c.mx - r.x, c.my - r.y) > SNARE_REACH + rabbitRadius(r) * 0.4) continue;
    b.armed = false;
    b.holding = r.id;
    r.snare = b.id;
    r.x = c.mx; r.y = c.my;
    r.state = 'snared';
    r.t = r.kind === 'bruiser' ? 5 : r.kind === 'scout' ? 9 : 13;
    sim.emit('snared', { r: r.id, kind: r.kind, x: r.x, y: r.y });
    hurtRabbit(sim, r, 1, null);
    return true;
  }
  return false;
}

// Picks where to go, and sets off on the next bound towards it.
function bound(sim, r, K) {
  const goal = think(sim, r, K);
  if (!goal) { runOff(sim, r, 'lost'); return; }
  const d = Math.hypot(goal.x - r.x, goal.y - r.y);
  // Close enough to do what it came for.
  if (goal.prey) {
    const f = sim.frogs[goal.prey];
    if (d < rabbitRadius(r) + 44 && r.stompT <= 0) { startStomp(sim, r, f); return; }
  } else if (goal.loot && d < 26) {
    r.state = 'loot'; r.t = 0.5; r.chew = goal.b;
    sim.emit('sniff', { r: r.id, x: r.x, y: r.y });
    return;
  } else if (goal.smash && d < 30) {
    r.state = 'chew'; r.chew = goal.b; r.chewT = 0;
    return;
  }
  // The way there, round water and walls; the hedges it has to chew through.
  if (!r.path || (r.pathT -= K.dur + K.rest) <= 0 || Math.hypot(r.path.to.x - goal.x, r.path.to.y - goal.y) > 40) {
    r.path = route(sim, r, goal);
    r.path.to = { x: goal.x, y: goal.y };
    r.pathT = 1.4;
  }
  const path = r.path;
  while (path.length > 1 && Math.hypot(path[0].x - r.x, path[0].y - r.y) < 18) path.shift();
  const next = path[0] || goal;
  const dx = next.x - r.x, dy = next.y - r.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  // Bounding after a frog, it stretches out.
  let len = Math.min(dist, goal.prey ? K.hop * 1.35 : K.hop);
  if (len < 4) len = Math.min(K.hop, 20);
  // An owl totem nearby puts it on edge: it takes shorter hops.
  if (nearOwl(sim, r)) len *= 0.72;
  // So does thick mud, for a rabbit.
  const bogged = inMud(sim.world, r.x, r.y);
  if (bogged) len *= 0.7;
  const tx = r.x + ux * len, ty = r.y + uy * len;
  // A hedge in the way: chew through it, or (a digger) tunnel under it.
  const hedge = blockerAt(sim, tx, ty, 'hedge');
  if (hedge && !K.digs) { r.state = 'chew'; r.chew = hedge.id; r.chewT = 0; r.dir = Math.atan2(ux, uy); return; }
  const wall = blockerAt(sim, tx, ty, 'wall');
  if (wall) {
    if (K.smash && wall.kind !== 'stump') { r.state = 'chew'; r.chew = wall.id; r.chewT = 0; r.dir = Math.atan2(ux, uy); return; }
    r.path = null;
    len *= 0.4;
  }
  if (isWet(sim, tx, ty)) { r.path = null; len *= 0.3; }
  const chasing = !!goal.prey;
  const wait = (bogged ? 1.6 : 1) * (chasing ? K.rest * 0.5 : K.rest) * sim.raidRng.range(0.8, 1.2);
  r.hop = { sx: r.x, sy: r.y, tx: r.x + ux * len, ty: r.y + uy * len, t: -wait, dur: K.dur, h: 18 + K.size * 8 };
  r.dig = !!(hedge && K.digs);
  r.dir = Math.atan2(ux, uy);
}

// Where this rabbit is headed now: a frog to stomp, food to steal, a house to smash,
// or home to the woods.
function think(sim, r, K) {
  if (r.leaving) return homeward(sim, r);
  const town = sim.town;
  // A frog close by: after it, unless it already has its load.
  if (K.stomp > 0 && r.load < K.load) {
    // A guard that has been jabbing at it comes first; then the frog it was already after.
    let prey = r.foe !== null ? sim.frogs[r.foe] : null;
    if (prey && (!stompable(prey) || Math.hypot(prey.x - r.x, prey.y - r.y) > K.aggro * 1.5)) prey = null;
    r.foe = prey ? r.foe : null;
    if (!prey && r.prey !== null && (r.chase -= K.dur + K.rest * 0.5) > 0) {
      prey = sim.frogs[r.prey];
      if (prey && (!stompable(prey) || Math.hypot(prey.x - r.x, prey.y - r.y) > K.aggro * 1.6)) prey = null;
    }
    if (!prey) {
      r.prey = null;
      let best = null, bestD = K.aggro;
      for (const f of sim.here) {
        if (!stompable(f) || (f.id === r.spare && r.spareT > 0)) continue;
        const d = Math.hypot(f.x - r.x, f.y - r.y);
        if (d < bestD) { best = f; bestD = d; }
      }
      prey = best;
      // It gives up on a frog it cannot catch in a while.
      if (prey) { r.prey = prey.id; r.chase = 7; }
    }
    if (prey) return { x: prey.x, y: prey.y, prey: prey.id };
  }
  // A bruiser goes for a house with frogs hiding in it (one house a raid is enough for it).
  if (K.smash && r.load === 0 && !r.smashed) {
    let best = null, bestD = 320;
    for (const b of town.buildings) {
      if (!b.built || !KINDS[b.kind].beds) continue;
      if (!sim.here.some((f) => f.state === 'inside' && (f.shelter === b.id || f.home === b.id || f.nest === b.id))) continue;
      const c = rect(b);
      const d = Math.hypot(c.mx - r.x, c.my - r.y);
      if (d < bestD) { best = b; bestD = d; }
    }
    if (best) { const c = rect(best); return { x: c.mx, y: c.y1 + 14, smash: true, b: best.id }; }
  }
  // Food: the larder or the stump while there are flies in them, or else the crops in the bug farms.
  // Once the raid has all it can carry between them, the rest go home too.
  const spoils = forTheTaking(sim);
  if (town.flies > 0 && !spoils) { r.leaving = true; return homeward(sim, r); }
  if (r.load < K.load) {
    let best = null, bestD = Infinity, crop = false;
    if (spoils > 0) {
      for (const b of town.buildings) {
        if (!b.built || !KINDS[b.kind].flies) continue;
        const c = rect(b);
        const d = Math.hypot(c.mx - r.x, c.my - r.y);
        if (d < bestD) { best = b; bestD = d; }
      }
    }
    if (!best) {
      for (const b of town.buildings) {
        if (!b.built || b.kind !== 'farm') continue;
        const c = rect(b);
        const d = Math.hypot(c.mx - r.x, c.my - r.y);
        if (d < bestD) { best = b; bestD = d; crop = true; }
      }
    }
    if (best) {
      const s = crop ? { x: rect(best).mx, y: rect(best).my } : spot(best, 'door', (r.id % 3));
      return { x: s.x, y: s.y + (crop ? 0 : 6), loot: true, b: best.id };
    }
  }
  if (r.load > 0) { r.leaving = true; return homeward(sim, r); }
  // Nothing to steal: a rabbit that stomps goes looking for frogs instead, for a while.
  if (K.stomp > 0 && r.age < GIVE_UP * 0.6) {
    let best = null, bestD = Infinity;
    for (const f of sim.here) {
      if (!stompable(f)) continue;
      const d = Math.hypot(f.x - r.x, f.y - r.y);
      if (d < bestD) { best = f; bestD = d; }
    }
    if (best) return { x: best.x, y: best.y };
  }
  return null;
}

// Keeps a rabbit from straying further than the first trees round the meadow.
function inWoods(sim, p) {
  const b = sim.world.bounds;
  p.x = clamp(p.x, b.minX - 68, b.maxX + 68);
  p.y = clamp(p.y, 10, H - 10);
  return p;
}

// Back the way it came, or to the nearest edge of the meadow.
function homeward(sim, r) {
  const side = sim.raid ? sim.raid.side : 'north', BOUNDS = sim.world.bounds;
  const near = [
    { x: BOUNDS.minX - 70, y: r.y, d: r.x - BOUNDS.minX },
    { x: BOUNDS.maxX + 70, y: r.y, d: BOUNDS.maxX - r.x },
    { x: r.x, y: BOUNDS.minY - 70, d: r.y - BOUNDS.minY },
  ];
  const back = side === 'west' ? near[0] : side === 'east' ? near[1] : near[2];
  const nearest = near.reduce((a, b) => (b.d < a.d ? b : a));
  const way = back.d < nearest.d + 250 ? back : nearest;
  return inWoods(sim, { x: way.x, y: way.y });
}

export function runOff(sim, r, why) {
  if (r.leaving || !active(r)) return;
  r.leaving = true;
  r.prey = null; r.foe = null; r.path = null;
  if (r.state === 'loot' || r.state === 'chew') r.state = 'run';
  if (why === 'hurt' || why === 'flicked' || why === 'nerve') {
    if (!r.routed && why !== 'nerve' && sim.raid) sim.raid.routed++;
    r.routed = true;
    dropLoot(sim, r);
  }
  sim.emit('rabbitFlee', { r: r.id, x: r.x, y: r.y, why });
}

// It lets go of the flies it was carrying; the frogs gather them back up.
function dropLoot(sim, r) {
  if (r.load <= 0) return;
  const town = sim.town;
  const back = Math.min(r.load, Math.max(0, capacity(town, 'flies') - town.flies));
  town.flies += back;
  if (sim.raid) sim.raid.stolen = Math.max(0, sim.raid.stolen - back);
  sim.emit('dropLoot', { r: r.id, x: r.x, y: r.y, n: back });
  r.load = 0;
}

// ---- stomping ----

// A frog out in the open, on its feet or asleep on the grass: not indoors, not in the
// water, and not up in the air.
function stompable(f) {
  if (f.dead || f.state === 'gone') return false;
  if (f.state === 'hop') return f.z < 10;
  return f.state === 'idle' || f.state === 'act' || f.state === 'dizzy' || (f.state === 'drop' && f.z < 6);
}

function startStomp(sim, r, f) {
  r.state = 'stomp';
  r.prey = f.id;
  r.hop = { sx: r.x, sy: r.y, tx: f.x, ty: f.y + 2, t: -0.2, dur: 0.42, h: 40 + RABBITS[r.kind].size * 6 };
  r.dir = Math.atan2(f.x - r.x, f.y - r.y);
  sim.emit('leap', { r: r.id, x: r.x, y: r.y });
}

function stomping(sim, r, dt) {
  const h = r.hop;
  h.t += dt;
  if (h.t < 0) return;
  // It steers in the air, coming down wherever the frog has got to (within reach).
  const f = sim.frogs[r.prey];
  if (f && stompable(f)) {
    const dx = f.x - h.sx, dy = f.y - h.sy;
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.min(d, LEAP) / d;
    h.tx = h.sx + dx * m; h.ty = h.sy + dy * m + 2;
  }
  const u = Math.min(1, h.t / h.dur);
  r.x = h.sx + (h.tx - h.sx) * u;
  r.y = h.sy + (h.ty - h.sy) * u;
  r.z = 4 * h.h * u * (1 - u);
  if (u < 1) return;
  r.z = 0;
  r.hop = null;
  r.state = 'run';
  r.stompT = STOMP_GAP;
  const K = RABBITS[r.kind];
  let hit = null;
  for (const f of sim.here) {
    if (!stompable(f)) continue;
    if (Math.hypot(f.x - r.x, f.y - r.y) < 16 + 8 * K.size) { hit = f; break; }
  }
  if (!hit) { sim.emit('stomp', { r: r.id, x: r.x, y: r.y, hit: false }); return; }
  stompFrog(sim, r, hit, K);
}

function stompFrog(sim, r, f, K) {
  let harm = K.stomp;
  if (isGuard(sim, f)) {
    // A guard often sees it coming and steps aside, and its reed armour takes most of the rest.
    const level = Math.min(5, 1 + Math.floor((f.skill.guard || 0) / 300));
    if (sim.raidRng.chance(0.3 + 0.06 * level)) {
      sim.emit('dodge', { id: f.id, r: r.id, x: f.x, y: f.y });
      return;
    }
    harm *= 0.35;
  }
  if (has(f, 'hardy')) harm *= 0.85;
  if (f.stage === 'froglet') harm *= 1.4;
  f.health = Math.max(0, f.health - harm);
  if (!f.harm) f.harm = {};
  f.harm.rabbit = (f.harm.rabbit || 0) + harm;
  f.hurtBy = 'rabbit';
  if (f.health <= 0.001) {
    if (f.state === 'act' || f.state === 'hop') { f.act = null; f.hop = null; }
    die(sim, f, 'rabbit');
    ashore(sim, f); // caught at the water's edge: it lies on the bank
    f.flat = 1;
    if (sim.raid) sim.raid.lost.push(f.id);
    sim.emit('stomp', { r: r.id, id: f.id, x: f.x, y: f.y, hit: true, kill: true });
    return;
  }
  // Flattened, but alive: it picks itself up, dazed. The rabbit leaves it be for a while.
  r.prey = null;
  if (r.foe === f.id) r.foe = null;
  r.spare = f.id; r.spareT = 5;
  f.act = null; f.errand = null; f.hop = null; f.path = null;
  f.state = 'dizzy';
  f.t = 1.2;
  f.z = 0;
  f.sq = 0.45; f.sqV = 0;
  f.mood = Math.max(0, f.mood - 0.15);
  f.scared = 2;
  sim.emit('stomp', { r: r.id, id: f.id, x: f.x, y: f.y, hit: true, kill: false });
}

// ---- stealing and smashing ----

function looting(sim, r, dt) {
  const K = RABBITS[r.kind];
  const b = buildingById(sim.town, r.chew);
  if (!b || !b.built) { r.state = 'run'; return; }
  const town = sim.town;
  const crop = b.kind === 'farm';
  // A bruiser knocks the place about while it helps itself.
  if (K.smash && KINDS[b.kind].solid && wear(sim, b, 2 * dt)) { r.state = 'run'; return; }
  if (crop) {
    b.make = 0;
    if (wear(sim, b, 1.4 * dt)) { r.state = 'run'; return; }
  }
  if ((r.t -= dt) > 0) return;
  r.t = 0.55;
  let n;
  if (crop) n = 1;
  else {
    n = Math.min(1, forTheTaking(sim), K.load - r.load);
    town.flies -= n;
    if (sim.raid) sim.raid.stolen += n;
  }
  if (n > 0) {
    r.load += n;
    sim.emit('steal', { r: r.id, x: r.x, y: r.y, n, crop });
  }
  if (r.load >= K.load || (!crop && forTheTaking(sim) <= 0)) {
    r.state = 'run';
    r.chew = null;
    if (r.load >= K.load) { r.leaving = true; r.path = null; }
  }
}

// Gnawing at a hedge, or (a bruiser) battering a wall.
function chewing(sim, r, dt) {
  const K = RABBITS[r.kind];
  const b = buildingById(sim.town, r.chew);
  if (!b || !b.built) { r.state = 'run'; r.chew = null; r.path = null; return; }
  if ((r.chewT -= dt) <= 0) {
    r.chewT = K.smash ? 0.5 : 0.7;
    const c = rect(b);
    sim.emit(K.smash ? 'smash' : 'chew', { r: r.id, b: b.id, x: c.mx, y: c.my });
  }
  if (wear(sim, b, K.chew * dt)) {
    if (KINDS[b.kind].beds) r.smashed = true;
    r.state = 'run'; r.chew = null; r.path = null;
  }
}

// Damage to a building. Returns true once it is wrecked.
export function wear(sim, b, amount) {
  if (!b.built) return true;
  if (b.kind === 'stump') return false;
  if (KINDS[b.kind].great) return true; // far too well built: it gives up
  b.wear = (b.wear || 0) + amount;
  if (b.wear < buildingHp(b)) return false;
  wreck(sim, b);
  return true;
}

// Knocked down. What is left has to be built again (most of the way: the frogs have
// the bits). Anyone inside tumbles out.
export function wreck(sim, b) {
  const town = sim.town;
  const c = rect(b);
  b.built = false;
  b.ruin = true;
  b.progress = KINDS[b.kind].fence ? 0.3 : 0.45;
  b.wear = 0;
  b.make = 0;
  if (KINDS[b.kind].trap) { b.armed = false; b.holding = null; }
  for (const f of sim.here) {
    if (f.dead) continue;
    const here = f.home === b.id || f.nest === b.id || f.shelter === b.id || f.post === b.id || f.ward === b.id;
    if (f.state === 'inside' && here) {
      if (f.ward === b.id) { f.ward = null; if (b.patients) b.patients = b.patients.filter((id) => id !== f.id); }
      f.shelter = null; f.post = null;
      sim.comeOut(f, b);
      f.scared = 2;
    }
    if (f.home === b.id) sim.leaveHome(f);
  }
  if (b.patients) b.patients = [];
  // A larder knocked down spills the flies it was keeping.
  const cap = capacity(town, 'flies');
  if (town.flies > cap) {
    if (sim.raid) sim.raid.stolen += town.flies - cap;
    town.flies = cap;
  }
  town.reeds = Math.min(town.reeds, capacity(town, 'reeds'));
  town.herbs = Math.min(town.herbs, capacity(town, 'herbs'));
  sim.refreshBoxes();
  sim.emit('wrecked', { b: b.id, kind: b.kind, x: c.mx, y: c.my });
}

// ---- getting about ----

// A finished hedge, or a finished solid building, covering this point.
function blockerAt(sim, x, y, what) {
  for (const b of sim.town.buildings) {
    if (!b.built) continue;
    const k = KINDS[b.kind];
    if (what === 'hedge' ? !k.fence : !k.solid) continue;
    const c = rect(b);
    const pad = what === 'hedge' ? 4 : 8;
    if (x > c.x0 - pad && x < c.x1 + pad && y > c.y0 - pad && y < c.y1 + pad) return b;
  }
  return null;
}

// Rabbits cannot swim. Frozen ponds they cross like anywhere else.
function isWet(sim, x, y, margin = -0.08) {
  if (sim.world.frozen) return false;
  return sim.world.ponds.some((p) => pondDepth(p, x, y) > margin);
}

// A route across the grid for this rabbit: round water, round walls (a bruiser goes
// through them), and through hedges only where going round would be a long way.
function route(sim, r, to) {
  const K = RABBITS[r.kind];
  const grid = gridOf(sim.world), { ox, cols, rows } = grid;
  const cost = new Float32Array(grid.n).fill(1);
  for (let i = 0; i < grid.n; i++) if (isWet(sim, grid.x(i), grid.y(i), -0.12)) cost[i] = Infinity;
  for (const b of sim.town.buildings) {
    if (!b.built) continue;
    const k = KINDS[b.kind];
    let c = 1;
    if (k.fence) c = K.digs ? 1.5 : K.smash ? 2 : 2 + (k.tough || 8) / K.chew;
    else if (k.solid) c = K.smash && b.kind !== 'stump' ? 9 : Infinity;
    if (c === 1) continue;
    for (let i = 0; i < k.w; i++) for (let j = 0; j < k.h; j++) {
      const cx = b.cx + i - ox, cy = b.cy + j;
      if (cx >= 0 && cy >= 0 && cx < cols && cy < rows) cost[cy * cols + cx] = c;
    }
  }
  const start = grid.at(r.x, r.y), goal = grid.at(to.x, to.y);
  cost[start] = 1;
  if (cost[goal] === Infinity) cost[goal] = 1;
  const prev = search(grid, start, goal, cost, (i) => cost[i] > 1);
  if (prev[goal] < 0) return [{ x: to.x, y: to.y }];
  const cells = [];
  for (let i = goal; i !== start && i >= 0; i = prev[i]) cells.push({ x: grid.x(i), y: grid.y(i) });
  cells.reverse();
  cells[cells.length - 1] = { x: to.x, y: to.y };
  // Cut the corners where the way is plainly open.
  const open_ = (a, b) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const m = Math.max(1, Math.ceil(d / 12));
    for (let i = 1; i <= m; i++) {
      const x = a.x + ((b.x - a.x) * i) / m, y = a.y + ((b.y - a.y) * i) / m;
      if (isWet(sim, x, y) || blockerAt(sim, x, y, 'wall') || (!K.digs && blockerAt(sim, x, y, 'hedge'))) return false;
    }
    return true;
  };
  const path = [];
  let at = r, i = 0;
  while (i < cells.length) {
    let far = i;
    for (let j = Math.min(cells.length - 1, i + 8); j > i; j--) if (open_(at, cells[j])) { far = j; break; }
    path.push(cells[far]);
    at = cells[far];
    i = far + 1;
  }
  return path;
}

// Rabbits shoulder each other apart, and push past frogs standing in the way.
function separate(sim) {
  const rs = sim.rabbits.filter((r) => active(r) && r.state !== 'air' && r.state !== 'snared');
  for (let i = 0; i < rs.length; i++) {
    for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], b = rs[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.01;
      const want = (rabbitRadius(a) + rabbitRadius(b)) * 0.7;
      if (d >= want) continue;
      const push = (want - d) * 0.5;
      if (!a.hop) { a.x -= (dx / d) * push; a.y -= (dy / d) * push; }
      if (!b.hop) { b.x += (dx / d) * push; b.y += (dy / d) * push; }
    }
  }
}

// ---- frogs and rabbits ----

// Frogs that see a rabbit coming run for it: into the water if it is near, into a house
// if there is room, or just away.
function fearTick(sim) {
  const threats = sim.rabbits.filter((r) => active(r) && r.state !== 'air' && !r.leaving && inMeadow(sim, r.x, r.y, 60));
  if (!threats.length) return;
  for (const f of sim.here) {
    if (f.dead || f.state === 'gone' || f.state === 'inside' || f.state === 'held' || f.state === 'air' || f.state === 'swim' || f.state === 'pad') continue;
    if (f.stage === 'egg' || f.stage === 'tadpole') continue;
    if (isGuard(sim, f) && f.health > GUARD_HURT) continue;
    if (f.carrying !== null && f.carrying !== undefined) continue;
    const sleeping = f.state === 'act' && f.act.type === 'sleep';
    let reach = has(f, 'timid') ? FEAR * 1.3 : has(f, 'brave') ? FEAR * 0.7 : FEAR;
    if (sleeping) reach = 70;
    let r = null, rd = reach;
    for (const o of threats) {
      const reachO = o.state === 'snared' || o.state === 'stun' ? reach * 0.4 : reach;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      if (d < rd && d < reachO) { r = o; rd = d; }
    }
    if (!r) continue;
    if (f.scared > 0.6 && f.errand && (f.errand.type === 'flee' || f.errand.type === 'shelter') && rd > 60) continue;
    flee(sim, f, r);
  }
}

function flee(sim, f, r) {
  const town = sim.town;
  const ax = f.x - r.x, ay = f.y - r.y;
  const ad = Math.hypot(ax, ay) || 1;
  const away = { x: ax / ad, y: ay / ad };
  const safe = (p) => {
    const dx = p.x - f.x, dy = p.y - f.y;
    const d = Math.hypot(dx, dy) || 1;
    return (dx / d) * -away.x + (dy / d) * -away.y < 0.35;
  };
  if (!f.scared || f.scared <= 0) sim.emit('scared', { id: f.id, x: f.x, y: f.y });
  f.scared = 3;
  f.fright = 1.2;
  if (f.state === 'act' && f.act && f.act.type === 'social') f.invite = null;
  f.act = null;
  f.state = 'idle';
  f.sit = false;
  // Water, close by and not past the rabbit.
  if (!sim.world.frozen) {
    for (const p of sim.world.ponds) {
      const e = pondEdge(p, pondAngle(p, f.x, f.y), 0.75);
      if (Math.hypot(e.x - f.x, e.y - f.y) < 240 && safe(e)) {
        f.errand = null;
        f.target = { x: e.x, y: e.y };
        f.path = null;
        sim.nextHop(f, 0.02);
        return;
      }
    }
  }
  // A house with room.
  const house = shelterFor(sim, f, 230, safe);
  if (house) { send(sim, f, 'shelter', house, spot(house, 'door', f.id % 3)); return; }
  // Anywhere away from it.
  for (let k = 0; k < 6; k++) {
    const a = Math.atan2(away.y, away.x) + sim.raidRng.range(-0.6, 0.6) * (1 + k * 0.3);
    const p = sim.clampToMeadow({ x: f.x + Math.cos(a) * 170, y: f.y + Math.sin(a) * 170 });
    if (sim.town && !blockerAt(sim, p.x, p.y, 'wall')) {
      send(sim, f, 'flee', null, p);
      return;
    }
  }
  send(sim, f, 'flee', null, sim.clearSpot(f.x + away.x * 120, f.y + away.y * 120));
}

// Sends a frog off on an errand (the same as the town's own errands).
function send(sim, f, type, b, at, extra = null) {
  // Rabbits stand in the woods past the edge, where a frog cannot hop: go to the edge instead.
  at = sim.clampToMeadow({ ...at });
  f.errand = { type, b: b ? b.id : null, x: at.x, y: at.y, face: at.face || null, ...extra };
  f.errandT = 0;
  f.dodge = 0;
  f.sit = false;
  f.target = { x: at.x, y: at.y };
  f.path = null;
  f.act = null;
  if (f.state === 'act' || f.state === 'dizzy') f.state = 'idle';
  sim.nextHop(f, 0.03);
}

// The frog's own home, or any house with room for one more during a raid.
function shelterFor(sim, f, reach = Infinity, ok = () => true) {
  const town = sim.town;
  const own = buildingById(town, f.home ?? f.nest);
  if (own && own.built) {
    const c = rect(own);
    if (Math.hypot(c.mx - f.x, c.my - f.y) < reach && ok({ x: c.mx, y: c.y1 })) return own;
  }
  let best = null, bestD = reach;
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].beds) continue;
    const inside = sim.here.filter((o) => !o.dead && (o.shelter === b.id || (o.state === 'inside' && (o.home === b.id || o.nest === b.id)) || (o.errand && o.errand.type === 'shelter' && o.errand.b === b.id))).length;
    if (inside >= bedsOf(b) + SHELTER) continue;
    const c = rect(b);
    const d = Math.hypot(c.mx - f.x, c.my - f.y);
    if (d < bestD && ok({ x: c.mx, y: c.y1 })) { best = b; bestD = d; }
  }
  return best;
}

// Part of a frog's plan: guards and lookouts to their posts, and everyone else into hiding
// when the bell rings. Returns true if the frog now has something to do.
export function defend(sim, f) {
  const raid = sim.raid;
  if (!raid || f.dead || f.away || f.ward !== null) return false;
  const town = sim.town;
  const evening = town.day === raid.day && dayFrac(town) >= ARRIVE - 0.06;
  if (isGuard(sim, f) && f.health > GUARD_HURT) {
    if (raid.stage === 'on') {
      const r = quarry(sim, f);
      if (r) {
        const d = Math.hypot(r.x - f.x, r.y - f.y);
        if (d < rabbitRadius(r) + 22) { sim.startAct(f, { type: 'fight', r: r.id, jab: 0.3 }, r); return true; }
        send(sim, f, 'fight', null, { x: r.x, y: r.y }, { r: r.id });
        return true;
      }
    }
    if (raid.stage === 'on' || evening) {
      const post = buildingById(town, f.job);
      const s = spot(post, 'work', Math.max(0, post.workers.indexOf(f.id)));
      if (Math.hypot(s.x - f.x, s.y - f.y) > 20) send(sim, f, 'ready', post, s);
      else sim.startAct(f, { type: 'ready', t: 1.5 }, s.face);
      return true;
    }
    return false;
  }
  if (isLookout(sim, f) && (raid.stage === 'on' || evening) && f.health > 0.25) {
    const tower = buildingById(town, f.job);
    send(sim, f, 'work', tower, spot(tower, 'door', 0));
    return true;
  }
  if (!raid.bell) return false;
  // The bell: into a house, or the pond, or failing that keep low by the stump.
  const house = shelterFor(sim, f);
  if (house) { send(sim, f, 'shelter', house, spot(house, 'door', f.id % 3)); return true; }
  if (!sim.world.frozen) {
    let best = null, bestD = Infinity;
    for (const p of sim.world.ponds) {
      const e = pondEdge(p, pondAngle(p, f.x, f.y), 0.7);
      const d = Math.hypot(e.x - f.x, e.y - f.y);
      if (d < bestD) { best = e; bestD = d; }
    }
    if (best) {
      f.errand = null;
      f.target = { x: best.x, y: best.y };
      f.path = null;
      sim.nextHop(f, 0.05);
      return true;
    }
  }
  const stump = town.buildings.find((b) => b.kind === 'stump');
  if (stump) {
    const s = spot(stump, 'door', f.id % 6);
    if (Math.hypot(s.x - f.x, s.y - f.y) > 30) { send(sim, f, 'hide', stump, s); return true; }
    sim.startAct(f, { type: 'hide', t: 3 });
    return true;
  }
  return false;
}

// The rabbit a guard goes after: the nearest one to it, within reach of its post.
function quarry(sim, f) {
  const post = buildingById(sim.town, f.job);
  const c = post ? rect(post) : { mx: f.x, my: f.y };
  let best = null, bestD = Infinity;
  for (const r of sim.rabbits) {
    if (!active(r) || r.state === 'air' || !inMeadow(sim, r.x, r.y, 40)) continue;
    if (Math.hypot(r.x - c.mx, r.y - c.my) > GUARD_REACH) continue;
    // The ones already running away are let go, unless they are close.
    const d = Math.hypot(r.x - f.x, r.y - f.y) * (r.leaving ? 2.5 : 1);
    if (d < bestD) { best = r; bestD = d; }
  }
  return best;
}

// A guard at work on a rabbit, or standing ready; a frog hiding by the stump.
export function guardAct(sim, f, dt) {
  const a = f.act;
  if (a.type === 'hide') {
    if ((a.t -= dt) <= 0 || !alarm(sim)) sim.idle(f, 0.2);
    return;
  }
  if (a.type === 'ready') {
    if ((a.t -= dt) <= 0) sim.idle(f, 0.1);
    return;
  }
  // Fighting, until it is too badly hurt to carry on.
  const r = rabbitById(sim, a.r);
  if (f.health <= GUARD_HURT || !r || !active(r) || r.state === 'air' || Math.hypot(r.x - f.x, r.y - f.y) > rabbitRadius(r) + 34) { sim.idle(f, 0.05); return; }
  f.dirGoal = Math.atan2(r.x - f.x, r.y - f.y);
  if ((a.jab -= dt) > 0) return;
  a.jab = JAB_GAP * sim.raidRng.range(0.85, 1.15);
  a.thrust = 0.25;
  const level = Math.min(5, 1 + Math.floor((f.skill.guard || 0) / 300));
  const harm = JAB_HARM * (1 + 0.18 * (level - 1)) * (has(f, 'brave') ? 1.25 : has(f, 'timid') ? 0.8 : 1) * (f.health < 0.4 ? 0.7 : 1);
  f.skill.guard = (f.skill.guard || 0) + 4;
  f.sqV += 1.2;
  sim.emit('jab', { id: f.id, r: r.id, x: (f.x + r.x) / 2, y: (f.y + r.y) / 2 });
  // The spear keeps it at bay: it is knocked back a step and put off its stomp.
  r.stompT = Math.max(r.stompT, 0.9);
  if (r.state === 'loot') { r.state = 'run'; r.chew = null; }
  if (r.state === 'run' && !r.hop) {
    const d = Math.hypot(r.x - f.x, r.y - f.y) || 1;
    r.x += ((r.x - f.x) / d) * 10; r.y += ((r.y - f.y) / d) * 10;
  }
  hurtRabbit(sim, r, harm, f);
}

// Harm done to a rabbit. Badly hurt, it drops its loot and runs; with no strength left it dies.
export function hurtRabbit(sim, r, harm, by) {
  if (!active(r)) return;
  r.hp -= harm;
  r.hitT = 0.3;
  if (by && !r.leaving && RABBITS[r.kind].stomp > 0 && r.foe === null && sim.raidRng.chance(0.5)) r.foe = by.id;
  if (r.hp <= 0) { killRabbit(sim, r); return; }
  sim.emit('rabbitHurt', { r: r.id, x: r.x, y: r.y });
  if (r.hp <= RABBITS[r.kind].hp * NERVE) runOff(sim, r, 'hurt');
}

function killRabbit(sim, r) {
  if (r.snare) { const b = buildingById(sim.town, r.snare); if (b && b.holding === r.id) b.holding = null; }
  dropLoot(sim, r);
  r.state = 'dead';
  r.dead = sim.town.day;
  r.hop = null; r.z = 0;
  if (sim.raid) sim.raid.dead++;
  sim.emit('rabbitDead', { r: r.id, kind: r.kind, x: r.x, y: r.y });
}

// The lookout throws pebbles at any rabbit in reach of the tower.
function towers(sim, dt) {
  for (const b of sim.town.buildings) {
    if (!b.built || b.kind !== 'tower') continue;
    if (!sim.here.some((f) => f.state === 'inside' && f.post === b.id)) continue;
    if ((b.pebT = (b.pebT || 0) - dt) > 0) continue;
    const c = rect(b);
    let best = null, bestD = TOWER_REACH;
    for (const r of sim.rabbits) {
      if (!active(r) || r.state === 'air' || !inMeadow(sim, r.x, r.y, 30)) continue;
      const d = Math.hypot(r.x - c.mx, r.y - c.my);
      if (d < bestD) { best = r; bestD = d; }
    }
    if (!best) continue;
    b.pebT = PEBBLE_GAP / speedOf(b);
    const fly = 0.3 + bestD / 900;
    sim.raid.shots.push({ r: best.id, t: fly });
    sim.emit('pebble', { b: b.id, x0: c.mx, y0: c.my, z0: KINDS.tower.tall * 0.92, x: best.x, y: best.y, t: fly });
  }
}

// ---- the alarm bell ----

// Rings the bell (or calls the all-clear). Everyone but the guards and lookouts drops
// what it is doing and hides.
export function ringBell(sim, on = true) {
  if (!sim.raid || !hasBell(sim) || !!sim.raid.bell === on) return false;
  sim.raid.bell = on;
  const bell = builtOf(sim, 'bell')[0];
  const c = rect(bell);
  if (on) {
    for (const f of sim.here) {
      if (f.dead || f.away || f.ward !== null || isGuard(sim, f) || isLookout(sim, f)) continue;
      if (f.carrying !== null && f.carrying !== undefined) continue;
      if (f.state === 'idle') f.t = Math.min(f.t, 0.1 + sim.raidRng.range(0, 0.4));
      else if (f.state === 'act' && f.act.type !== 'social') { f.errand = null; sim.idle(f, 0.1 + sim.raidRng.range(0, 0.4)); }
      else if (f.state === 'hop' && f.hop) { f.errand = null; f.target = { x: f.hop.tx, y: f.hop.ty }; f.path = null; }
    }
  }
  sim.emit('bell', { on, x: c.mx, y: c.my });
  return true;
}

// ---- the finger ----

// A tap on a rabbit stuns it for a moment.
export function pokeRabbit(sim, id) {
  const r = rabbitById(sim, id);
  if (!r) return false;
  r.tag = 2;
  if (r.state === 'watch') return spook(sim, r);
  if (!active(r) || r.state === 'air' || r.state === 'snared') return false;
  if (r.pokeT > 0 || r.state === 'stun') { sim.emit('shrugRabbit', { r: r.id, x: r.x, y: r.y }); return false; }
  stun(sim, r, r.kind === 'bruiser' ? 1.1 : 1.6);
  return true;
}

function stun(sim, r, t) {
  if (r.state === 'loot' || r.state === 'chew') r.chew = null;
  r.state = 'stun';
  r.t = t;
  r.hop = null; r.z = 0;
  sim.emit('stun', { r: r.id, x: r.x, y: r.y });
}

// A flick of the finger across a rabbit sends it flying, if it is not too big. `vx`, `vy`
// are the finger's speed over the ground.
export function flick(sim, id, vx, vy) {
  const r = rabbitById(sim, id);
  if (r && r.state === 'watch') return spook(sim, r);
  if (!r || r.state === 'gone' || r.state === 'air' || r.state === 'wait') return false;
  const K = RABBITS[r.kind];
  if (r.state !== 'dead' && !K.flicks) {
    // Far too heavy: it barely rocks.
    r.hitT = 0.3;
    if (r.pokeT <= 0 && r.state !== 'stun') stun(sim, r, 0.5);
    sim.emit('shrugRabbit', { r: r.id, x: r.x, y: r.y, heavy: true });
    return false;
  }
  if (r.state === 'snared') {
    const b = buildingById(sim.town, r.snare);
    if (b) b.holding = null;
  }
  if (r.carrier !== null) {
    const c = sim.frogs[r.carrier];
    if (c) c.hauling = null;
    r.carrier = null;
  }
  let speed = Math.hypot(vx, vy);
  const scale = speed > 0 ? Math.min(speed * 0.45, 720) / speed : 0;
  vx *= scale; vy *= scale;
  speed = Math.hypot(vx, vy);
  const heavy = r.state === 'dead' ? 1.3 : K.size / 1.6;
  r.air = { vx: vx / heavy, vy: vy / heavy, vz: 300 + speed * 0.15, dead: r.state === 'dead', spin: (vx >= 0 ? 1 : -1) * (6 + speed / 60) };
  r.state = 'air';
  r.hop = null; r.path = null;
  if (!r.air.dead) {
    r.flicks++;
    dropLoot(sim, r);
    if (r.flicks >= K.flicks) runOff(sim, r, 'flicked');
  }
  sim.emit('flick', { r: r.id, x: r.x, y: r.y, speed });
  return true;
}

function fly(sim, r, dt) {
  const a = r.air;
  r.x += a.vx * dt;
  r.y += a.vy * dt;
  a.vz -= GRAVITY * dt;
  r.z += a.vz * dt;
  r.spin = (r.spin || 0) + a.spin * dt;
  if (r.z > 0) return;
  r.z = 0;
  r.spin = 0;
  inWoods(sim, r);
  const out = !inMeadow(sim, r.x, r.y, 10);
  sim.emit('rabbitLand', { r: r.id, x: r.x, y: r.y, out });
  if (a.dead) {
    r.air = null;
    // A body dropped in a pond sinks out of sight; one thrown out of the meadow is gone too.
    const wet = !out && !sim.world.frozen && sim.world.ponds.some((p) => pondDepth(p, r.x, r.y) > 0);
    if (wet) sim.emit('splash', { x: r.x, y: r.y, strength: 1, small: false });
    r.state = out || wet ? 'gone' : 'dead';
    return;
  }
  r.air = null;
  if (out) {
    // Flung right out of town: it does not come back this raid.
    r.state = 'gone';
    if (!r.routed && sim.raid) { sim.raid.routed++; r.routed = true; }
    return;
  }
  const pond = sim.world.frozen ? null : sim.world.ponds.find((p) => pondDepth(p, r.x, r.y) > 0);
  if (pond) {
    // In the water: it splashes about and scrambles for the bank, and has had enough.
    sim.emit('splash', { x: r.x, y: r.y, strength: 1, small: false });
    r.state = 'paddle';
    r.pond = pond.id;
    runOff(sim, r, 'flicked');
    return;
  }
  r.state = 'run';
  stun(sim, r, 1.1);
}

function paddling(sim, r, dt) {
  const p = sim.world.ponds[r.pond];
  if (!p) { r.state = 'run'; return; }
  const e = pondEdge(p, pondAngle(p, r.x, r.y), 1.12);
  const dx = e.x - r.x, dy = e.y - r.y;
  const d = Math.hypot(dx, dy);
  if (d < 6 || pondDepth(p, r.x, r.y) < -0.05) { r.state = 'run'; r.hop = null; return; }
  r.x += (dx / d) * 40 * dt;
  r.y += (dy / d) * 40 * dt;
  r.dir = Math.atan2(dx, dy);
}

// A thrown frog that hits a rabbit knocks it silly.
export function thrownAt(sim, f, x, y, z, speed) {
  if (!sim.rabbits.length || speed < 150 || f.hitRabbit) return false;
  for (const r of sim.rabbits) {
    if ((!active(r) && (r.state !== 'watch' || r.hidden)) || r.state === 'air') continue;
    const reach = rabbitRadius(r) + 14;
    if (Math.abs(r.x - x) > reach || Math.abs(r.y - y) > reach || z > 26 * RABBITS[r.kind].size) continue;
    if (Math.hypot(r.x - x, r.y - y) > reach) continue;
    f.hitRabbit = r.id;
    if (r.state === 'watch') { spook(sim, r); return true; }
    if (r.state !== 'snared') stun(sim, r, r.kind === 'bruiser' ? 1.2 : 2.4);
    hurtRabbit(sim, r, 0.6, null);
    sim.emit('bonkRabbit', { id: f.id, r: r.id, x: r.x, y: r.y });
    return true;
  }
  return false;
}

// ---- clearing up ----

// A body being dragged off by the undertaker trails along behind it.
function dragged(sim, r) {
  if (r.carrier === null) return;
  const f = sim.frogs[r.carrier];
  if (!f || f.dead || f.hauling !== r.id || f.state === 'held' || f.state === 'air' || f.state === 'inside') {
    if (f && f.hauling === r.id) f.hauling = null;
    r.carrier = null;
    return;
  }
  r.x = f.x - Math.sin(f.dir) * 34;
  r.y = f.y - Math.cos(f.dir) * 34;
  r.dir = f.dir;
}

// The undertaker's other job: dragging dead rabbits out of town. Returns true if it has one to do.
// The player's finger picks up a dead rabbit by the scruff, carries it about and lets go.
export function holdRabbit(sim, id) {
  const r = rabbitById(sim, id);
  if (!r || r.state !== 'dead' || r.held) return false;
  if (r.carrier !== null) {
    const c = sim.frogs[r.carrier];
    if (c && c.hauling === r.id) c.hauling = null;
    r.carrier = null;
  }
  r.held = true;
  sim.emit('liftRabbit', { r: r.id, x: r.x, y: r.y });
  return true;
}

export function carryRabbit(sim, id, x, y, z) {
  const r = rabbitById(sim, id);
  if (!r || !r.held) return;
  r.x = x; r.y = y;
  inWoods(sim, r);
  r.z = z;
}

// Let go: thrown if the finger was moving, otherwise it just drops where it is.
export function letGoRabbit(sim, id, vx, vy, toss) {
  const r = rabbitById(sim, id);
  if (!r || !r.held) return;
  r.held = false;
  if (toss) { flick(sim, id, vx, vy); return; }
  r.air = { vx: 0, vy: 0, vz: 0, dead: true, spin: 0 };
  r.state = 'air';
}

export function haulRabbit(sim, f) {
  if (f.hauling !== null && f.hauling !== undefined) {
    const r = rabbitById(sim, f.hauling);
    if (r && r.state === 'dead' && r.carrier === f.id) {
      send(sim, f, 'dump', null, sim.clampToMeadow(edgeNear(sim, f)));
      return true;
    }
    f.hauling = null;
  }
  let best = null, bestD = Infinity;
  for (const r of sim.rabbits) {
    if (r.state !== 'dead' || r.held || r.carrier !== null || !inMeadow(sim, r.x, r.y)) continue;
    if (r.claim !== null && r.claim !== f.id && sim.frogs[r.claim] && !sim.frogs[r.claim].dead) continue;
    const d = Math.hypot(r.x - f.x, r.y - f.y);
    if (d < bestD) { best = r; bestD = d; }
  }
  if (!best) return false;
  best.claim = f.id;
  send(sim, f, 'haul', null, { x: best.x, y: best.y + rabbitRadius(best) * 0.6 + 8 }, { r: best.id });
  return true;
}

function edgeNear(sim, f) {
  const BOUNDS = sim.world.bounds;
  const opts = [
    { x: BOUNDS.minX + 4, y: f.y, d: f.x - BOUNDS.minX },
    { x: BOUNDS.maxX - 4, y: f.y, d: BOUNDS.maxX - f.x },
    { x: f.x, y: BOUNDS.minY + 4, d: f.y - BOUNDS.minY },
  ];
  return opts.reduce((a, b) => (b.d < a.d ? b : a));
}

// Arriving at the end of a rabbit errand. Returns true if it was one.
export function rabbitErrand(sim, f, e) {
  switch (e.type) {
    case 'haul': {
      const r = rabbitById(sim, e.r);
      if (r && r.state === 'dead' && r.carrier === null && Math.hypot(r.x - f.x, r.y - f.y) < 60 + rabbitRadius(r)) {
        r.carrier = f.id;
        r.claim = null;
        f.hauling = r.id;
        f.sqV += 2;
        sim.emit('lift', { id: f.id, x: f.x, y: f.y });
      }
      sim.idle(f, 0.3);
      return true;
    }
    case 'dump': {
      const r = f.hauling !== null ? rabbitById(sim, f.hauling) : null;
      if (r && r.carrier === f.id) {
        r.state = 'gone';
        r.carrier = null;
        sim.emit('dumped', { id: f.id, x: r.x, y: r.y });
      }
      f.hauling = null;
      sim.idle(f, 0.4);
      return true;
    }
    case 'fight': {
      const r = rabbitById(sim, e.r);
      if (r && active(r)) sim.startAct(f, { type: 'fight', r: r.id, jab: 0.25 }, r);
      else sim.idle(f, 0.05);
      return true;
    }
    case 'ready':
      sim.startAct(f, { type: 'ready', t: 1.5 }, e.face);
      return true;
    case 'hide':
      sim.startAct(f, { type: 'hide', t: 3 });
      return true;
    case 'flee':
      sim.idle(f, 0.15);
      return true;
    case 'shelter': {
      const b = buildingById(sim.town, e.b);
      if (b && b.built && (raidOn(sim) || alarm(sim))) {
        f.shelter = b.id;
        sim.goInside(f, b);
      } else sim.idle(f, 0.2);
      return true;
    }
    default:
      return false;
  }
}

// While a guard is on its way to a rabbit, it keeps its eye on where the rabbit has got to.
export function chaseTick(sim, f) {
  const e = f.errand;
  if (!e || e.type !== 'fight') return;
  const r = rabbitById(sim, e.r);
  if (!r || !active(r)) { f.errand = null; return; }
  if (Math.hypot(r.x - e.x, r.y - e.y) > 30) {
    e.x = r.x; e.y = r.y;
    f.path = null;
  }
  if (Math.hypot(r.x - f.x, r.y - f.y) < rabbitRadius(r) + 22) {
    f.errand = null;
    if (f.state === 'hop' && f.hop && f.hop.t >= 0) return; // let it land first
    f.hop = null;
    f.z = 0;
    sim.startAct(f, { type: 'fight', r: r.id, jab: 0.2 }, r);
  }
}

// ---- saving ----

export function saveRaids(sim) {
  return {
    raids: { ...sim.raids },
    raid: sim.raid && { ...sim.raid, kinds: [...sim.raid.kinds], lost: [...sim.raid.lost], shots: [] },
    rabbits: sim.rabbits.filter((r) => r.state !== 'gone').map((r) => ({
      id: r.id, kind: r.kind, x: r.x, y: r.y, dir: r.dir, hp: r.hp, load: r.load, flicks: r.flicks, leaving: r.leaving, routed: r.routed, age: r.age,
      state: r.state === 'dead' || r.state === 'watch' || r.state === 'wait' ? r.state : r.state === 'air' && r.air?.dead ? 'dead' : 'run', t: r.t, dead: r.dead,
      ...(r.state === 'watch' ? { hidden: !!r.hidden, scared: !!r.scared, peek: r.peek && { ...r.peek } } : {}),
    })),
    rr: sim.raidRng.getState(),
  };
}

export function restoreRaids(sim, data) {
  if (!data) {
    sim.raids = newRaids();
    sim.raids.next = Math.max(FIRST_SCOUT, sim.town.day + 2);
    return;
  }
  sim.raids = { ...data.raids };
  sim.raid = data.raid ? { ...data.raid, kinds: [...data.raid.kinds], lost: [...data.raid.lost], shots: [] } : null;
  sim.rabbits = (data.rabbits || []).map((o) => ({ ...newRabbit(sim, o.kind, o.x, o.y, o.state), ...o, z: 0, carrier: null, claim: null }));
  if (data.rr !== undefined) sim.raidRng.setState(data.rr);
}

export function makeRaidRng(seed) {
  return makeRng(((seed * 69069) ^ 0x1b873593) >>> 0 || 1);
}
