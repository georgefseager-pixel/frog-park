// A frog's day: getting hungry and tired, and deciding where to go and what to do there.
// Nothing here draws or touches the page.
import { levelOf } from './levels.js';
import { decoNear } from './progress.js';
import { clamp } from './rng.js';
import { meet, updateSocial, company, has } from './social.js';
import {
  lifeMood, grown, readyToLay, nurseryFor, layEggs, feedTadpole, freePlot, plotSpot, bury, today,
} from './lives.js';
import {
  KINDS, dayFrac, isBedtime, isWorkTime, isLunch, WORK_TO, rect, spot, buildingById, capacity, wallAt, bedsOf, mealsIn, speedOf, gainAt,
} from './town.js';
import { AREAS, pondEdge, pondAngle, pondAt } from './world.js';
import { season, inDrought, isWinter } from './seasons.js';
import { startBatch, finishBatch } from './goods.js';
import { outing, settle, outingAct, OUTINGS, cafeFor, mealAt } from './outings.js';
import { workOn, isWaiting, isGreat, finished } from './works.js';
import { keeperSpot, skim } from './water.js';
import { RATION } from './stores.js';
import { setOff, clearingSpot, clearTick, selfAdmit, gatherAt, soil } from './valley.js';
import { defend, rabbitErrand, guardAct, haulRabbit, alarm, raidOn, isLookout } from './rabbits.js';
import {
  healthWork, healthMood, afterMeal, waterFor, wardTick, depart, wayOut, THIRSTY, PARCHED,
} from './health.js';

const HUNGRY = 0.55;     // a frog goes to eat when its food drops below this (a glutton sooner)
const MEAL = 0.45;       // how much one fly fills it up
const STARVING = 0.06;
const SCRAPS = 0.09;     // how much a beetle grubbed up from the grass fills it
const FORAGE_GAP = [18, 34]; // seconds between one rummage and the next
const FOOD_TIME = 360;   // seconds from full to empty
const REST_TIME = 230;   // seconds awake from fresh to worn out
const BED_SLEEP = 50;    // seconds asleep in a bed to be fresh again
export const ROUGH_SLEEP = 75;  // sleeping outside is slower
const PAD_BED = 0.25;     // chance a frog with no bed sleeps on a lily pad rather than the grass
const DOZE = [16, 30];    // seconds a daytime doze lasts
const DOZE_GAP = [70, 110]; // seconds before the same frog dozes off again
const LEVEL_TIME = 300;  // seconds of work to gain a skill level
export const MAX_LEVEL = 5;
const BUILDERS = 4;      // how many frogs can work on one building site at once
const CREW = 12;         // and on a great work
const crewOf = (b) => (isGreat(b) ? CREW : BUILDERS);
const MILL = 1.5;        // how much faster workshops go with a windmill turning
const BED_AT_SOON = 0.7;  // past this, no more casual dips: bed is coming

// What each new frog starts with.
export function newLife(rng, day) {
  return {
    food: rng.range(0.6, 0.85), rest: rng.range(0.8, 1), mood: 0.6, fun: 0,
    job: null, home: null, site: null, rough: false, skill: {},
    born: day - rng.int(12, 26),
    errand: null, act: null, errandT: 0, dodge: 0,
  };
}

export const asleep = (f) => f.state === 'inside' || (f.state === 'act' && f.act.type === 'sleep') || (f.state === 'pad' && f.padNap);
export const skillLevel = (f, kind) => Math.min(MAX_LEVEL, 1 + Math.floor((f.skill[kind] || 0) / LEVEL_TIME) + (f.taught ? 1 : 0));
export const isStarving = (f) => f.food < STARVING;

// How fast this frog works: happy, fed and practised frogs are quicker.
export function workRate(f, kind) {
  const nature = has(f, 'hardworker') ? 1.2 : has(f, 'lazy') ? 0.85 : 1;
  const age = f.stage === 'elder' ? 0.8 : 1;
  return (0.6 + 0.5 * f.mood) * (isStarving(f) ? 0.5 : 1) * (1 + 0.25 * (skillLevel(f, kind) - 1)) * nature * age * healthWork(f);
}

// A brainy frog picks up skills faster.
const learn = (f) => (has(f, 'brainy') ? 1.4 : 1);
export const hungerAt = (f) => (has(f, 'glutton') ? HUNGRY + 0.1 : HUNGRY);

export function moodWord(f) {
  return f.mood > 0.7 ? 'Happy' : f.mood > 0.45 ? 'Fine' : f.mood > 0.25 ? 'Glum' : 'Miserable';
}

// The one thing a frog most wants the player to notice, for the icon over its head.
export function worry(f) {
  if (f.away) return 'leave';
  if (f.ill) return 'sick';
  if (f.cold) return 'cold';
  if (asleep(f)) return 'sleep';
  if (f.wet < PARCHED) return 'dry';
  if (f.food < 0.3) return 'hungry';
  if (f.rest < 0.12) return 'tired';
  if (f.mood < 0.25) return 'sad';
  return null;
}

export function updateNeeds(sim, f, dt) {
  const sleeping = asleep(f);
  f.food = Math.max(0, f.food - (dt / FOOD_TIME) * (sleeping ? 0.5 : 1) * (has(f, 'glutton') ? 1.15 : 1) * season(sim.town).hunger * levelOf(sim).hunger * (sim.town.thrift ? RATION : 1));
  if (!sleeping) f.rest = Math.max(0, f.rest - dt / REST_TIME);
  if (f.fun > 0) f.fun = Math.max(0, f.fun - dt / 120);
  if (f.breakT > 0) f.breakT -= dt;
  if (f.dozeT > 0) f.dozeT -= dt;
  const home = f.home !== null && buildingById(sim.town, f.home);
  let want = 0.45 + f.fun;
  want += f.food > 0.35 ? 0.2 : isStarving(f) ? -0.3 : 0;
  want += home ? 0.15 : 0;
  want += f.rough ? -0.15 : 0;
  want += f.rest > 0.3 ? 0.1 : -0.1;
  // Easy-going frogs are easier to please, and gluttons love a full larder.
  if (has(f, 'lazy')) want += 0.05;
  if (has(f, 'glutton') && sim.town.flies >= 10) want += 0.05;
  if (sim.town.thrift) want -= 0.06; // short rations
  // Other frogs' company: cheerful ones lift it, grumpy ones drag it down.
  if ((f.companyT = (f.companyT || 0) - dt) <= 0) { f.companyT = 1; f.company = company(sim, f); f.near = decoNear(sim, f); f.deco = f.near.mood; }
  want += (f.company || 0) + (f.deco || 0);
  // Dancing in a fairy ring is fun, and a sit by a bench is restful.
  if (f.near?.ring !== undefined && f.state === 'idle') f.fun = Math.max(f.fun, 0.15);
  if ((f.near?.bench ?? f.near?.hammock) !== undefined && f.sit && f.state === 'idle') f.rest = Math.min(1, f.rest + (dt / REST_TIME) * 1.6);
  // Love, grief, and the sight of a body lying about.
  want += lifeMood(sim, f);
  // Health, damp skin and the weather.
  want += healthMood(sim, f);
  f.mood += (clamp(want, 0, 1) - f.mood) * Math.min(1, dt / 40);
}

// ---- deciding what to do ----

function go(sim, f, type, b, at, slot, extra = null) {
  f.errand = { type, b: b ? b.id : null, x: at.x, y: at.y, face: at.face || null, ...extra };
  if (slot !== undefined) f.errand.slot = slot;
  f.errandT = 0;
  f.dodge = 0;
  f.sit = false;
  f.target = { x: at.x, y: at.y };
  f.path = null;
  sim.nextHop(f, 0.1);
}

const near = (f, list) => {
  let best = null, bestD = Infinity;
  for (const b of list) {
    const r = rect(b);
    const d = Math.hypot(r.mx - f.x, r.my - f.y);
    if (d < bestD) { best = b; bestD = d; }
  }
  return best;
};

// How many frogs are already building, or on their way to build, at this site.
function buildersAt(sim, b, except) {
  let n = 0;
  for (const o of sim.here) {
    if (o === except) continue;
    if ((o.errand && o.errand.type === 'build' && o.errand.b === b.id) || (o.state === 'act' && o.act.type === 'build' && o.act.b === b.id)) n++;
  }
  return n;
}

// A place at the site for this frog, or -1. Frogs the player sent there always get one:
// they take over from a volunteer if they have to, and past that squeeze in at the back.
function freeBuildSlot(sim, b, f) {
  const used = new Map();
  for (const o of sim.here) {
    if (o === f) continue;
    if (o.errand && o.errand.type === 'build' && o.errand.b === b.id) used.set(o.errand.slot, o);
    if (o.state === 'act' && o.act.type === 'build' && o.act.b === b.id) used.set(o.act.slot, o);
  }
  if (isWaiting(b)) return -1;
  const crew = crewOf(b);
  for (let s = 0; s < crew; s++) if (!used.has(s)) return s;
  if (f.site !== b.id) return -1;
  for (let s = 0; s < crew; s++) {
    const o = used.get(s);
    if (o.site !== b.id) {
      // The volunteer steps aside and finds something else to do.
      if (o.state === 'act') sim.idle(o, 0.4);
      else o.errand = null;
      return s;
    }
  }
  for (let s = crew; s < 2 * crew; s++) if (!used.has(s)) return s;
  return -1;
}

// Picks the frog's next errand and sets it going. Returns false when the frog has
// nothing it needs to do, and is free to wander, croak or sit.
export function plan(sim, f) {
  const town = sim.town;
  const rng = sim.rng;

  // Had enough: off to the edge of the meadow with a bundle, and away.
  if (f.away) { go(sim, f, 'leave', null, wayOut(sim, f)); return true; }

  // Rabbits: guards and lookouts to their posts, and everyone into hiding if the bell has rung.
  if (sim.raid && defend(sim, f)) return true;

  // Sent exploring: off through the gap in the trees.
  if (f.trail) { go(sim, f, 'explore', null, AREAS[f.trail].gap); return true; }

  if (f.ill) selfAdmit(sim, f);
  // A patient makes its way to its bed in the clinic.
  if (f.ward !== null) {
    const clinic = buildingById(town, f.ward);
    if (clinic && clinic.built) { go(sim, f, 'ward', clinic, spot(clinic, 'door', f.id)); return true; }
    f.ward = null;
  }

  // Night: home to bed, or failing that, a patch of grass near the stump.
  if (isBedtime(town)) {
    if (f.stage === 'froglet') {
      // A froglet sleeps in with its mum or dad.
      const nest = (f.parents || []).map((id) => sim.frogs[id]).filter((p) => p && !p.dead && p.home !== null)
        .map((p) => buildingById(town, p.home)).find((b) => b && b.built);
      f.nest = nest ? nest.id : null;
      if (nest) { go(sim, f, 'bed', nest, spot(nest, 'door', f.id)); return true; }
    }
    let home = f.home !== null ? buildingById(town, f.home) : null;
    if (!home || !home.built) {
      f.home = null;
      // A frog with no bed takes any that is free.
      if (grown(f)) home = near(f, town.buildings.filter((b) => b.built && KINDS[b.kind].beds && b.residents.length < bedsOf(b)));
      if (home) sim.useBuilding(f, home, true);
    }
    if (home) { go(sim, f, 'bed', home, spot(home, 'door', f.id)); return true; }
    // Or now and then, curled up on a free lily pad out on the pond.
    if (rng.chance(PAD_BED)) {
      const pad = sim.freePad(f);
      if (pad >= 0) { sim.sleepOnPad(f, pad); return true; }
    }
    const stump = gatherAt(sim, f);
    if (stump) {
      const r = rect(stump);
      if (Math.hypot(f.x - r.mx, f.y - (r.y1 + 60)) > 150) {
        go(sim, f, 'rough', null, sim.clearSpot(r.mx + rng.range(-110, 110), r.y1 + rng.range(30, 110)));
        return true;
      }
    }
    sim.startAct(f, { type: 'sleep', nap: false });
    return true;
  }

  // Worn out in the daytime: nap on the spot.
  if (f.rest < 0.08) { sim.startAct(f, { type: 'sleep', nap: true }); return true; }

  // Skin drying out: water comes before everything but sleep.
  if (f.wet < PARCHED && seekWater(sim, f)) return true;

  // Hungry, and there is something to eat.
  if (f.food < hungerAt(f) && mealsIn(town) > 0) {
    const store = near(f, town.buildings.filter((b) => b.built && KINDS[b.kind].flies));
    const cafe = cafeFor(sim, f, store);
    if (cafe) { go(sim, f, 'eat', cafe, spot(cafe, 'table', f.id % 8)); return true; }
    if (store) { go(sim, f, 'eat', store, spot(store, 'door', f.id % 6)); return true; }
  }

  // Starving, with nothing in the store: it rummages in the grass for whatever it can find.
  // It is a poor living, and hardest on the old and the young, but it buys the town time.
  if (f.food < STARVING && mealsIn(town) <= 0 && f.carrying === null && !raidOn(sim) && (f.forageT || 0) <= sim.time) {
    f.forageT = sim.time + rng.range(...FORAGE_GAP);
    const a = rng.range(0, Math.PI * 2), at = sim.clearSpot(f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60);
    if (!pondAt(sim.world, at.x, at.y) || sim.world.frozen) { go(sim, f, 'forage', null, at); return true; }
  }

  const job = f.job !== null ? buildingById(town, f.job) : null;
  // Sent to a building site by the player: stay on it until it is finished.
  if (f.site !== null) {
    const site = buildingById(town, f.site);
    if (site && !site.built && !isWaiting(site)) {
      const slot = freeBuildSlot(sim, site, f);
      if (slot >= 0) { go(sim, f, 'build', site, spot(site, 'build', slot), slot); return true; }
    } else f.site = null;
  }

  // Sent to clear the way into a new area: at it until dusk.
  if (f.clearing) {
    const at = clearingSpot(sim, f);
    if (at) { go(sim, f, 'clear', null, at, at.slot); return true; }
    f.clearing = false;
  }

  // Its workplace knocked down by rabbits: it helps put it back up.
  if (job && !job.built && job.ruin && isWorkTime(town) && !isLunch(town) && grown(f)) {
    const slot = freeBuildSlot(sim, job, f);
    if (slot >= 0) { go(sim, f, 'build', job, spot(job, 'build', slot), slot); return true; }
  }

  // Poorly, with a bed of its own: it stays at home for the day.
  if (f.ill && (f.ill.kind === 'sniffles' || f.ill.kind === 'tummy') && f.food > 0.4) {
    const home = buildingById(town, f.home ?? f.nest);
    if (home && home.built) { go(sim, f, 'sickbed', home, spot(home, 'door', f.id)); return true; }
  }

  // The undertaker fetches any body lying about and carries it to the graveyard.
  if (job && job.built && job.kind === 'graveyard' && (undertake(sim, f, job) || (!isBedtime(town) && !raidOn(sim) && haulRabbit(sim, f)))) return true;
  // In its own time: eggs to lay, or a grave to visit.
  // A farm or herb garden has nothing to do in the dead of winter,
  // and a pond keeper nothing to skim off the ice.
  const idleJob = job && job.built && (KINDS[job.kind].keeps ? sim.world.frozen : KINDS[job.kind].makes && season(town)[KINDS[job.kind].makes] === 0);
  const lunch = isLunch(town);
  const spare = !isWorkTime(town) || !job || !job.built || idleJob || f.breakT > 0 || lunch;
  // A dip, when there is time for one. (In a drought the muddy pond is only worth it when parched.)
  // (Not just before bed, unless it is drying out badly: it would only dawdle in the water.)
  const lateDip = dayFrac(town) > BED_AT_SOON && f.wet > PARCHED * 1.5;
  if (spare && f.wet < THIRSTY && !lateDip && seekWater(sim, f, true)) return true;
  if (spare && readyToLay(sim, f)) {
    const pond = nurseryFor(sim, f);
    go(sim, f, 'lay', pond, spot(pond, 'door', f.id % 6));
    return true;
  }
  if (spare && f.grief > 0 && f.visitDay !== town.day) {
    const gone = f.mourning !== null ? sim.frogs[f.mourning] : null;
    const yard = gone && gone.grave ? buildingById(town, gone.grave.b) : null;
    if (yard) {
      const p = plotSpot(yard, gone.grave.plot);
      go(sim, f, 'mourn', yard, { x: p.x + rng.range(-14, 14), y: p.y + 24, face: { x: p.x, y: p.y } }, undefined, { grave: gone.id });
      return true;
    }
  }

  // School, music, or the diving board.
  const out = spare && outing(sim, f);
  if (out) { go(sim, f, out.type, out.b, out.at, out.slot); return true; }

  // Lazy frogs (and elders, now and then) like a little doze in their own time.
  if (spare && wantsDoze(sim, f)) {
    f.dozeT = rng.range(...DOZE_GAP);
    sim.startAct(f, { type: 'sleep', nap: true, doze: rng.range(...DOZE) });
    return true;
  }

  if (isWorkTime(town) && grown(f)) {
    // On a break: free to wander and see friends for a little while.
    if (job && job.built && (f.breakT > 0 || idleJob || lunch)) return false;
    if (job && job.built) {
      if (KINDS[job.kind].keeps) {
        const at = keeperSpot(sim, job);
        go(sim, f, 'work', job, at, undefined, { pond: at.pond });
        return true;
      }
      const slot = Math.max(0, job.workers.indexOf(f.id));
      go(sim, f, 'work', job, spot(job, 'work', slot));
      return true;
    }
    if (!job && !lunch) {
      f.job = null;
      // Idle hands help: frogs with no job pitch in at the nearest building site.
      const sites = town.buildings.filter((b) => !b.built && !isWaiting(b) && buildersAt(sim, b, f) < crewOf(b));
      const site = near(f, sites);
      if (site) {
        const slot = freeBuildSlot(sim, site, f);
        if (slot >= 0) { go(sim, f, 'build', site, spot(site, 'build', slot), slot); return true; }
      }
      // Or at clearing the way into the next bit of the valley.
      const at = sim.valley.opening ? clearingSpot(sim, f) : null;
      if (at) { go(sim, f, 'clear', null, at, at.slot); return true; }
    }
  }
  return false;
}

// Off to the well for a drink, or into the pond. `easy` means it is not urgent, so a
// muddy pond in a drought is not worth the trip. Returns false if there is no water to be had.
function seekWater(sim, f, easy = false) {
  const w = waterFor(sim, f);
  if (!w) return false;
  if (w.well) {
    go(sim, f, 'drink', w.well, spot(w.well, 'door', f.id));
    return true;
  }
  if (easy && inDrought(sim.town)) return false;
  // Not an errand: it hops into the water and swims about for a while.
  const p = w.pond;
  const e = pondEdge(p, pondAngle(p, f.x, f.y), 0.72);
  f.errand = null;
  f.target = { x: e.x, y: e.y };
  f.path = null;
  f.sit = false;
  sim.nextHop(f, 0.1);
  return true;
}

// A short nap in the daytime, taken for the pleasure of it rather than from being worn out.
function wantsDoze(sim, f) {
  // Not straight after a night's sleep: it has to have been up a while.
  if (f.dozeT > 0 || f.rest > 0.8 || isBedtime(sim.town) || f.food < 0.35 || f.carrying !== null) return false;
  const lazy = has(f, 'lazy'), old = f.stage === 'elder';
  if (!lazy && !old) return false;
  const p = (lazy ? 0.25 : 0) + (old ? 0.06 : 0) + (f.rest < 0.5 ? 0.08 : 0);
  return sim.rng.chance(p);
}

// The frog has reached the place its errand was taking it.
export function arrive(sim, f) {
  const e = f.errand;
  f.errand = null;
  f.dodge = 0;
  if (rabbitErrand(sim, f, e)) return;
  const b = e.b !== null ? buildingById(sim.town, e.b) : null;
  const stay = (act) => { sim.startAct(f, act, e.face); };
  switch (e.type) {
    case 'eat':
      if (b && mealsIn(sim.town) > 0) return stay(b.kind === 'cafe' ? { type: 'eat', t: 3, cafe: b.id } : { type: 'eat', t: 2.4 });
      break;
    case 'lesson': case 'play': case 'listen': case 'dive': {
      const act = settle(sim, f, e, b);
      if (act) return stay(act);
      break;
    }
    case 'forage':
      return stay({ type: 'forage', t: sim.rng.range(4, 6) });
    case 'work':
      // A lookout climbs up into its watchtower.
      if (b && b.built && f.job === b.id && KINDS[b.kind].post) { f.post = b.id; return sim.goInside(f, b); }
      if (b && b.built && f.job === b.id) return stay({ type: 'work', b: b.id, slot: Math.max(0, b.workers.indexOf(f.id)), tool: KINDS[b.kind].tool || (KINDS[b.kind].makes === 'flies' ? 'net' : 'sickle'), pond: e.pond });
      break;
    case 'build':
      if (b && !b.built) return stay({ type: 'build', b: b.id, slot: e.slot, tool: 'hammer' });
      break;
    case 'bed':
      if (b && b.built && (f.home === b.id || f.nest === b.id) && isBedtime(sim.town)) return sim.goInside(f, b);
      break;
    case 'lay':
      if (b && b.built && readyToLay(sim, f)) return stay({ type: 'lay', b: b.id, t: 3 });
      break;
    case 'leave':
      return depart(sim, f);
    case 'explore':
      return setOff(sim, f);
    case 'clear':
      return stay({ type: 'clear', slot: e.slot, tool: 'sickle' });
    case 'ward':
      if (b && b.built && f.ward === b.id) return sim.goInside(f, b);
      f.ward = null;
      break;
    case 'sickbed':
      if (b && b.built && f.ill && (f.home === b.id || f.nest === b.id)) return sim.goInside(f, b);
      break;
    case 'drink':
      if (b && b.built) return stay({ type: 'drink', b: b.id, t: 2.2 });
      break;
    case 'mourn':
      if (b) return stay({ type: 'mourn', b: b.id, grave: e.grave, t: sim.rng.range(5, 8) });
      break;
    case 'fetch': {
      // Picks the body up and holds it overhead.
      const body = sim.frogs[e.body];
      if (body && body.state === 'dead' && body.carrier === null && Math.hypot(body.x - f.x, body.y - f.y) < 50) {
        body.carrier = f.id;
        body.claim = null;
        f.carrying = body.id;
        f.sqV += 2;
        sim.emit('lift', { id: f.id, body: body.id, x: f.x, y: f.y });
      } else if (body && body.claim === f.id) body.claim = null;
      sim.idle(f, 0.4);
      return;
    }
    case 'bury': {
      const body = f.carrying !== null ? sim.frogs[f.carrying] : null;
      if (b && b.built && body && body.carrier === f.id) {
        bury(sim, body, b);
        return stay({ type: 'mourn', b: b.id, grave: body.id, t: 2.5 });
      }
      break;
    }
    case 'rough':
      return stay({ type: 'sleep', nap: false });
    case 'social':
      return meet(sim, f, e);
    default:
  }
  sim.idle(f, 0.3);
}

// A frog standing at its spot, getting on with something.
export function updateAct(sim, f, dt) {
  const town = sim.town, a = f.act;
  if (a.type === 'social') { updateSocial(sim, f, dt); return; }
  if (a.type === 'fight' || a.type === 'ready' || a.type === 'hide') { guardAct(sim, f, dt); return; }
  if (OUTINGS.has(a.type)) { if (!outingAct(sim, f, dt)) { f.z = 0; sim.idle(f, sim.rng.range(0.3, 1.2)); } return; }
  const b = a.b !== undefined ? buildingById(town, a.b) : null;
  switch (a.type) {
    case 'eat':
      a.t -= dt;
      if (a.t > 0) return;
      // Pies are saved for winter, and for when there is nothing else.
      if (town.pies > 0 && (town.flies <= 0 || isWinter(town))) {
        town.pies--;
        f.food = 1;
        f.fun = Math.min(1, f.fun + 0.25);
        f.sqV += 1.6;
        sim.emit('eat', { id: f.id, pie: true, x: f.x, y: f.y });
      } else if (town.flies > 0) {
        town.flies--;
        // Cooked at the café, a fly goes further.
        const cafe = a.cafe !== undefined && buildingById(town, a.cafe), meal = cafe && cafe.built ? mealAt(cafe) : null;
        f.food = Math.min(1, f.food + (meal ? meal.fill : MEAL));
        if (meal) f.fun = Math.min(1, f.fun + meal.fun);
        f.sqV += 1.2;
        sim.emit('eat', { id: f.id, x: f.x, y: f.y });
        if (!meal) afterMeal(sim, f);
      }
      break;
    case 'forage': {
      if ((a.t -= dt) > 0) return;
      const luck = f.stage === 'adult' ? (has(f, 'hardy') || has(f, 'hardworker') ? 0.5 : 0.35) : 0.2;
      if (sim.rng.chance(luck)) {
        f.food = Math.min(1, f.food + SCRAPS);
        f.sqV += 1.2;
        sim.emit('forage', { id: f.id, x: f.x, y: f.y });
      }
      break;
    }
    case 'drink':
      if ((a.t -= dt) > 0) return;
      f.wet = Math.min(1, f.wet + gainAt(b, 'drink', 0.8));
      if (b.level === 3) f.fun = Math.min(1, f.fun + 0.2);
      f.sqV += 1.2;
      sim.emit('drink', { id: f.id, x: f.x, y: f.y });
      break;
    case 'work': {
      if (!b || !b.built || f.job !== b.id) break;
      const k = KINDS[b.kind];
      if (!isWorkTime(town) || isLunch(town) || f.rest < 0.08 || (f.food < 0.3 && mealsIn(town) > 0)) break;
      // Now and then a short break. Lazy frogs take more of them, hard workers fewer.
      if (a.stint === undefined) a.stint = sim.rng.range(55, 95) * (has(f, 'lazy') ? 0.6 : has(f, 'hardworker') ? 1.5 : 1);
      if ((a.stint -= dt) <= 0) { f.breakT = sim.rng.range(10, 16); break; }
      f.skill[b.kind] = (f.skill[b.kind] || 0) + dt * learn(f);
      // The seasons set how fast things grow, and winter slows all work.
      const rate = season(town).work * (k.makes ? season(town)[k.makes] ?? 1 : 1) * soil(b);
      if (rate <= 0) break;
      if (k.uses && !startBatch(sim, b)) return; // nothing to make it from: it waits at its bench
      b.make += (dt * workRate(f, b.kind) * rate * speedOf(b) * (k.uses && finished(town, 'windmill') ? MILL : 1)) / k.every;
      if (k.keeps) {
        // A few sweeps of the net, then along the bank to the next spot.
        if (a.pond === undefined || sim.world.frozen) break;
        if (b.make < 1) return;
        b.make -= 1;
        f.sqV += 0.8;
        skim(sim, a.pond);
        sim.emit('skim', { id: f.id, x: f.x, y: f.y });
        if ((a.sweeps = (a.sweeps || 0) + 1) >= 5) break;
        return;
      }
      if (!k.makes) {
        // A minder feeds the tadpoles a fly each; an undertaker tidies the graves.
        if (b.make >= 1) {
          if (b.kind === 'nursery' && !feedTadpole(sim, b)) b.make = 1;
          else { b.make -= 1; f.sqV += 0.8; }
        }
        return;
      }
      if (b.make >= 1) {
        const batch = k.uses && finishBatch(sim, b);
        if (batch) {
          b.make -= 1;
          b.stalled = false;
          f.sqV += 1;
          sim.emit('produce', { what: k.makes, n: batch, b: b.id, id: f.id, x: f.x, y: f.y });
        } else if (!k.uses && town[k.makes] < capacity(town, k.makes)) {
          town[k.makes]++;
          b.make -= 1;
          b.stalled = false;
          f.sqV += 1;
          sim.emit('produce', { what: k.makes, b: b.id, id: f.id, x: f.x, y: f.y });
        } else {
          // Nowhere to put it.
          b.make = 1;
          b.stalled = true;
        }
      }
      return;
    }
    case 'build': {
      if (!b || b.built || isWaiting(b)) break;
      if (f.rest < 0.08 || isBedtime(town) || (f.food < 0.3 && mealsIn(town) > 0)) break;
      // A site the player dropped the frog on keeps it past the end of the working day, until dusk.
      if (f.site !== b.id && dayFrac(town) >= WORK_TO) break;
      workOn(sim, b, (dt * workRate(f, 'build')) / KINDS[b.kind].work);
      f.skill.build = (f.skill.build || 0) + dt * learn(f);
      return;
    }
    case 'clear':
      if (clearTick(sim, f, dt)) return;
      break;
    case 'lay':
      if ((a.t -= dt) > 0) return;
      layEggs(sim, f, b);
      f.joy = 1.5;
      break;
    case 'mourn':
      // Head bowed at the graveside for a while. It helps, a little.
      if ((a.t -= dt) > 0) return;
      if (a.grave !== undefined && f.mourning === a.grave) {
        f.visitDay = town.day;
        f.grief = Math.max(0, f.grief - gainAt(b, 'ease', 0.4));
        const g = sim.frogs[a.grave];
        if (g && g.grave) g.grave.flowers = (g.grave.flowers || 0) + 1;
      }
      break;
    case 'sleep':
      f.rest = Math.min(1, f.rest + dt / ROUGH_SLEEP);
      if (a.doze !== undefined) {
        if ((a.doze -= dt) > 0 && !isBedtime(town) && !(f.food < 0.25 && mealsIn(town) > 0)) return;
        f.sqV += 1.2;
        break;
      }
      if (a.nap ? f.rest > 0.5 : (!isBedtime(town) && (f.rest > 0.9 || dayFrac(town) > 0.04))) {
        if (!a.nap) f.rough = true;
        break;
      }
      return;
    default:
  }
  sim.idle(f, sim.rng.range(0.2, 0.6));
}

// Tucked up indoors for the night.
export function updateInside(sim, f, dt) {
  const town = sim.town;
  // Up the watchtower: there through the working day, and all through a raid.
  if (f.post !== null) {
    const tower = buildingById(town, f.post);
    const duty = sim.raid && (raidOn(sim) || (town.day === sim.raid.day && dayFrac(town) > 0.58));
    const working = isWorkTime(town) && !isLunch(town) && f.rest > 0.08 && !(f.food < 0.3 && mealsIn(town) > 0) && f.job === f.post;
    if (!tower || !tower.built || !isLookout(sim, f) || (!duty && !working)) sim.comeOut(f, tower);
    else if (!duty) f.skill.tower = (f.skill.tower || 0) + dt * learn(f);
    return;
  }
  // Hiding from rabbits: it stays put until they have gone.
  if (f.shelter !== null) {
    const b = buildingById(town, f.shelter);
    if (b && b.built && (raidOn(sim) || alarm(sim))) return;
    const mine = b && (f.home === b.id || f.nest === b.id) && isBedtime(town);
    f.shelter = null;
    if (!mine) { sim.comeOut(f, b); return; }
  }
  if (f.ward !== null) {
    const clinic = buildingById(town, f.ward);
    if (clinic && clinic.built) wardTick(sim, f, clinic, dt);
    else { f.ward = null; sim.comeOut(f, clinic); }
    return;
  }
  const home = buildingById(town, f.home ?? f.nest);
  // Wind chimes nearby make for a sounder sleep.
  f.rest = Math.min(1, f.rest + (dt / BED_SLEEP) * (f.near?.chimes !== undefined ? 1.25 : 1));
  // Poorly frogs stay in bed through the day, until they are better or need to eat.
  const poorly = f.ill && (f.ill.kind === 'sniffles' || f.ill.kind === 'tummy') && (f.food > 0.3 || mealsIn(town) <= 0) && f.wet > PARCHED;
  if (!home || !home.built || (!poorly && !isBedtime(town) && (f.rest > 0.9 || dayFrac(town) > 0.04))) {
    f.rough = false;
    sim.comeOut(f, home);
  }
}

// The undertaker's round: fetch the nearest body nobody else is fetching, then carry
// it to a free plot. Returns false when there is nothing to do.
function undertake(sim, f, yard) {
  const town = sim.town;
  if (isBedtime(sim.town)) return false;
  if (f.carrying !== null) {
    const body = sim.frogs[f.carrying];
    if (body && body.carrier === f.id && freePlot(yard, sim) >= 0) {
      const p = plotSpot(yard, freePlot(yard, sim));
      go(sim, f, 'bury', yard, { x: p.x, y: p.y + 20, face: p });
      return true;
    }
    if (body && body.carrier === f.id) return false; // nowhere to put it: it stays in its arms
    f.carrying = null;
  }
  if (freePlot(yard, sim) < 0) return false;
  let best = null, bestD = Infinity;
  for (const o of sim.here) {
    if (o.state !== 'dead' || o.carrier !== null || (o.claim !== null && o.claim !== f.id && sim.frogs[o.claim]?.errand?.body === o.id)) continue;
    const d = Math.hypot(o.x - f.x, o.y - f.y);
    if (d < bestD) { best = o; bestD = d; }
  }
  if (!best) return false;
  best.claim = f.id;
  // It stands just below the body, or beside it if a wall is in the way.
  const near = [[0, 14], [0, -16], [-20, 4], [20, 4]].map(([dx, dy]) => ({ x: best.x + dx, y: best.y + dy }))
    .find((p) => !wallAt(town, p.x, p.y)) || { x: best.x, y: best.y + 14 };
  go(sim, f, 'fetch', null, { ...near, face: best }, undefined, { body: best.id });
  return true;
}
