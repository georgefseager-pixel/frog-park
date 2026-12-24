// The rules of the game: how frogs wander, swim, get carried, fly and land, and how
// the town around them keeps time, builds and feeds itself.
// Nothing in here draws or touches the page, so it can run in a test.
import { makeRng, clamp, lerp } from './rng.js';
import {
  PAD_Z, makeWorld, pondAt, pondDepth, pondAngle, pondEdge, padAt, clampToBounds, groundAt, inMud,
} from './world.js';
import {
  GRAVITY, UNIT, TORSO_Z, HEAD, HIPR, makeRag, ragPose, ragSnap, ragStep, ragThrow, ragBounceUp, ragLift, ragFace, torsoFrame, bodyVelocity, INV_MASS, N,
} from './ragdoll.js';
import {
  KINDS, DAY, NIGHT_AT, holds, WORK_TO, isBedtime, makeTown, addBuilding, buildingAt, buildingById, wallAt, canPlace, capacity, rect, spot, dayFrac, findPath, bedsOf, jobsOf, costOf, pay, refundOf, MADE, stoneKey, stonesAt,
} from './town.js';
import { newLife, plan, arrive, updateAct, updateInside, updateNeeds, isStarving, asleep, ROUGH_SLEEP } from './life.js';
import { newCoat } from './coats.js';
import { newProgress, saveProgress, restoreProgress, progressTick, progressEvent, growTown, enlarge } from './progress.js';
import { feast } from './goods.js';
import { nextStage, isWaiting } from './works.js';
import {
  NAMES, LIFESPAN, updateLives, updateBody, maybeNewcomer, marshNewcomer, record, stageOf, grown, canPair, bury, freePlot, ashore, dropBody, die,
} from './lives.js';
import { pickTraits, maybeSocialise, stillWaiting, invite, has, bondTick } from './social.js';
import { seasonOf, isWinter, rollWeather, weatherNow } from './seasons.js';
import {
  updateHealth, nightToll, afterDip, isFrail, hurt, needsCare, wardFree, admit, discharge, patientsOf,
} from './health.js';
import { murkOf, isMurky } from './water.js';
import {
  newRaids, makeRaidRng, raidTick, raidDawn, saveRaids, restoreRaids, thrownAt, chaseTick, alarm, raidOn, flick, pokeRabbit, ringBell, raidNow, holdRabbit, carryRabbit, letGoRabbit,
} from './rabbits.js';
import { isLevel, levelOf, cleanName } from './levels.js';
import { newValley, saveValley, restoreValley, valleyTick, dropAtGap, inGap, startOpening, settleNearWork, gatherAt } from './valley.js';

// How much of the finger's speed a tossed frog keeps, and the fastest it can leave.
const TOSS_SCALE = 0.41;
const TOSS_MAX = 620;
const HARD_TOSS = 500; // faster than this and the frog lands dizzy
const REBOUND = 0.3;   // how much of its falling speed a frog keeps when it bounces off the grass
const REBOUND_MAX = 200;
const REBOUND_KEEP = 0.8;  // each bounce also scrubs off some of its speed along the ground
// Frogs bumping into each other.
const KNOCK_SPEED = 150;      // a flying frog hitting a standing one faster than this bowls it over
const KNOCK_SPEED_HELD = 300; // a frog swung on the finger has to be going faster still
const KNOCK_SPEED_TOP = 80;   // but one coming down on top of another needs hardly any speed
const ON_TOP = 0.55;          // how steeply a frog must come down on another to count as landing on it
const SQUISH = 0.25;          // how bouncy frogs are against each other
const TAU = Math.PI * 2;



export class Sim {
  // `saved` is a game written by save(); without it a new camp is founded.
  // `level` is how hard a new town has it (see levels.js).
  // `name` is what the player called the town.
  constructor(seed = 1, saved = null, level = 'normal', name = '') {
    this.seed = seed;
    this.level = isLevel(level) ? level : 'normal';
    this.name = cleanName(name);
    this.rng = makeRng(seed);
    this.world = makeWorld(makeRng(seed ^ 0x9e3779b9));
    this.frogs = []; // every frog there has ever been, by number
    this.here = [];  // the ones still about: alive, or lying where they fell
    this.events = [];
    this.time = 0;
    this.held = null;
    this.boxes = [];
    this.ground = (x, y) => groundAt(this.world, x, y);
    this.town = makeTown();
    // How much each pair of frogs likes the other, from -1 to 1, keyed "a-b" with a < b.
    this.bonds = {};
    // Births, loves and deaths, for the town's chronicle.
    this.chronicle = [];
    this.nextEgg = 1;
    // Personalities come from their own stream of chance, so they do not shift everything else.
    this.traitRng = makeRng(((seed * 2654435761) ^ 0x5bd1e995) >>> 0 || 1);
    // Illness, lightning and other bad luck have a stream of their own too.
    this.luck = makeRng(((seed * 40503) ^ 0x2f6b1d) >>> 0 || 1);
    // Rabbits, and when they come, have a stream of their own as well.
    this.raidRng = makeRaidRng(seed);
    this.raids = newRaids();
    this.raid = null;
    this.rabbits = [];
    // Milestones, the frog book and how many times the town has been founded.
    this.progress = newProgress();
    // The rest of the valley: who is out exploring it, and which areas have been opened.
    this.valley = newValley();
    if (saved) {
      this.restore(saved);
    } else {
      // The camp starts with its stump, just above where the frogs gather.
      addBuilding(this.town, 'stump', 9, 6, true);
      this.town.flies = levelOf(this).flies;
      this.town.reeds = levelOf(this).reeds;
      this.spawnFrogs(6);
      record(this, 'found', this.frogs.map((f) => f.id), `${this.frogs.map((_, i) => `{${i}}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} founded the camp${this.name ? ` of ${this.name}` : ''}.`);
    }
    this.world.frozen = isWinter(this.town);
    this.sky = weatherNow(this.town);
    this.refreshBoxes();
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
    progressEvent(this, type, data);
  }

  // Hands the queued events to the caller and clears the queue.
  drainEvents() {
    const e = this.events;
    this.events = [];
    return e;
  }

  spawnFrogs(n) {
    const rng = this.rng;
    const names = NAMES.slice(0, 28);
    const taken = [];
    const pond = this.world.ponds[0];
    for (let i = 0; i < n; i++) {
      const name = names.splice(Math.floor(rng() * names.length), 1)[0];
      const { coat, ...look } = newCoat(rng, taken);
      taken.push(coat);
      // They start together on the grass just above the pond, in view when the game opens.
      const spot = clampToBounds({
        x: pond.cx - 115 + (i % 3) * 115 + rng.range(-22, 22),
        y: pond.cy - 425 + Math.floor(i / 3) * 105 + rng.range(-20, 20),
      });
      const dir = rng.range(-0.5, 0.5);
      this.addFrog({
        id: i, name,
        ...look,
        size: rng.range(0.92, 1.1), pitch: rng.range(0.82, 1.25),
        x: spot.x, y: spot.y, dir,
        t: rng.range(0.3, 2.5), blink: rng.range(1, 4), age: rng.range(0, 10),
        traits: pickTraits(this.traitRng),
        ...newLife(rng, this.town.day),
        // From a stream of its own, so nothing else shifts.
        lifespan: LIFESPAN[0] + makeRng((this.seed * 977 + i * 131 + 7) >>> 0 || 1)() * (LIFESPAN[1] - LIFESPAN[0]),
      });
    }
  }

  // Makes a frog from the things that are its own (who it is, where it is, how it
  // feels), filling in everything about what it is doing this instant.
  addFrog(own) {
    const f = {
      // Where the frog stands, how high its feet are, and which way it faces (0 = towards the camera).
      z: 0, dirGoal: own.dir,
      state: 'idle', t: 1,
      hop: null, target: null,
      pond: null, swimTarget: null, swimPause: 0, padGoal: -1, leaving: false, dunk: 0, ripT: 0, bedPad: -1, padNap: false,
      swimFor: null, swimBest: 0, stuckT: 0, stuckN: 0, detour: null, detourT: 0, ghostT: 0,
      pad: -1, padZ: 0,
      grip: HEAD, hx: 0, hy: 0, hz: 0,
      vz: 0, limp: 0, airT: 0, restT: 0, hitCool: 0, wallCool: 0, skips: 0, bounces: 0, hard: false, rebV: 0, rebT: 0, knockT: 0, propped: null,
      thrown: false, hitBox: null,
      sit: false, wave: 0,
      sq: 0, sqV: 0, blink: 2, croakT: 0, joy: 0, tag: 0, age: 0,
      errand: null, act: null, errandT: 0, dodge: 0, path: null,
      invite: null, socialT: 0, traits: [],
      rag: null,
      // Its life: family, love, age, and what became of it.
      lifespan: null, parents: [], partner: null, widowed: null, kids: [], gen: 1, stage: null, grownSize: null,
      dead: null, grave: null, grief: 0, mourning: null, visitDay: -1, dozeT: 0, starve: 0, layT: 0, nearBody: false,
      nest: null, carrier: null, carrying: null, claim: null, rare: null,
      // Its health: how damp its skin is, how well it is, what it has caught, and whether it means to leave.
      wet: 0.85, health: 1, ill: null, ward: null, immune: [], snifT: 0, cold: false, outT: 0, hurtBy: null, harm: null, glumT: 0, away: false,
      // Rabbits: how frightened it is, where it is hiding, its post in a watchtower, a body it is dragging away.
      // The valley: marsh frogs are at home in mud, `trail` is where it is off to explore, `clearing` that it
      // was sent to clear the way, `trips` how often it has been out, and `fav` that the player follows it.
      marsh: false, trail: null, clearing: false, trips: 0, fav: false,
      scared: 0, fright: 0, shelter: null, post: null, hauling: null, hitRabbit: null, flat: 0,
      ...own,
    };
    if (!f.lifespan) f.lifespan = LIFESPAN[0] + ((f.id * 7919) % 15);
    if (!f.grownSize) f.grownSize = f.size;
    if (!f.stage) f.stage = stageOf(this, f);
    f.rag = makeRag(f);
    if (!this.frogs.length) this.here = [];
    this.frogs.push(f);
    this.here.push(f);
    return f;
  }

  frogById(id) {
    return this.frogs[id];
  }

  // ---- what the player's finger does ----

  // Take hold of a frog by one of its body points, and carry that point to (x, y, z).
  grab(id, x, y, z, grip = HEAD) {
    const f = this.frogs[id];
    if (!f || this.held || f.state === 'inside' || f.state === 'gone' || f.state === 'trip') return false;
    if (f.dead) {
      // Someone's body: the undertaker carrying it lets go.
      dropBody(this, f);
      f.state = 'held'; f.grip = grip; f.hx = x; f.hy = y; f.hz = z; f.limp = 0; f.airT = 0;
      this.held = f;
      this.emit('pickupBody', { id, x: f.x, y: f.y });
      return true;
    }
    this.supple(f);
    this.leavePad(f);
    f.act = null; f.errand = null; f.path = null;
    f.state = 'held';
    f.grip = grip;
    f.hx = x; f.hy = y; f.hz = z;
    f.hop = null; f.target = null;
    f.pond = null; f.swimTarget = null; f.leaving = false; f.dunk = 0; f.padGoal = -1;
    f.limp = 0;
    f.airT = 0;
    f.sqV -= 2.6; // plucked up: a stretch, then a wobble
    this.held = f;
    this.emit('pickup', { id, x: f.x, y: f.y, pitch: f.pitch });
    return true;
  }

  moveHeld(x, y, z) {
    const f = this.held;
    if (!f) return;
    const b = this.world.bounds;
    f.hx = clamp(x, b.minX, b.maxX);
    f.hy = clamp(y, b.minY, b.maxY);
    if (z !== undefined) f.hz = z;
  }

  // Let go. With `toss`, the frog flies off as a ragdoll at the given ground speed.
  // Without it, the frog drops straight down and lands on its feet. `tap` means the
  // finger only touched it and let go, which never gives it to a building.
  release(vx = 0, vy = 0, toss = false, tap = false) {
    const f = this.held;
    if (!f) return;
    this.held = null;
    f.skips = 0;
    f.bounces = 0;
    f.hitBox = null;
    f.hitRabbit = null;
    f.thrown = toss;
    this.syncRoot(f);
    if (toss) {
      // The frog leaves a good deal slower than the finger, so a flick stays on screen.
      vx *= TOSS_SCALE; vy *= TOSS_SCALE;
      let speed = Math.hypot(vx, vy);
      if (speed > TOSS_MAX) { vx *= TOSS_MAX / speed; vy *= TOSS_MAX / speed; speed = TOSS_MAX; }
      const vz = clamp(220 + speed * 0.4 + Math.max(0, -vy) * 0.1, 280, 560);
      ragThrow(f.rag, vx, vy, vz, clamp(speed * 0.011, 2.5, 11));
      f.state = 'air';
      f.airT = 0; f.restT = 0; f.hitCool = 0; f.wallCool = 0;
      f.hard = speed > HARD_TOSS;
      this.emit('toss', { id: f.id, x: f.x, y: f.y, speed, pitch: f.pitch, dead: !!f.dead });
      if (f.dead) this.horrify(f);
    } else {
      // Let go over a building: the frog is given to it (a job, a bed, a site to work on).
      // Or at the gap in the trees: it is off to explore, or to help clear the way.
      const b = tap || inGap(this, f.hx, f.hy) ? null : buildingAt(this.town, f.hx, f.hy);
      if (b) this.useBuilding(f, b);
      else if (!tap) dropAtGap(this, f, f.hx, f.hy);
      f.vz = 0;
      f.hard = false;
      if (f.state === 'gone') return;
      if (b && b.built && KINDS[b.kind].solid && f.dead) {
        const d = spot(b, 'door', f.id % 3);
        f.hx = d.x; f.hy = d.y;
      }
      if (b && b.built && KINDS[b.kind].solid && !f.dead) {
        // It cannot land on a roof, so it hops down to the door.
        const d = spot(b, 'door', f.id % 3);
        f.state = 'hop';
        f.target = { x: d.x, y: d.y };
        f.hop = { sx: f.x, sy: f.y, tx: d.x, ty: d.y, t: 0, dur: 0.45, h: 24, z0: f.z, crouched: true };
        f.limp = 0.4;
        f.dirGoal = 0;
      } else {
        // It comes down under the finger, on the ring, however it was swinging.
        f.state = 'drop';
        f.x = f.hx; f.y = f.hy;
        f.limp = 0.75;
        this.faceFromBody(f);
        f.dirGoal = this.rng.range(-0.5, 0.5);
      }
      this.emit('drop', { id: f.id });
    }
  }

  // The finger on a rabbit: a flick sends it flying, a tap stuns it.
  flickRabbit(id, vx, vy) {
    return flick(this, id, vx, vy);
  }

  holdRabbit(id) {
    return holdRabbit(this, id);
  }

  carryRabbit(id, x, y, z) {
    carryRabbit(this, id, x, y, z);
  }

  letGoRabbit(id, vx, vy, toss) {
    letGoRabbit(this, id, vx, vy, toss);
  }

  pokeRabbit(id) {
    return pokeRabbit(this, id);
  }

  // The alarm bell: everyone runs for cover. Rung again, it is the all-clear.
  // The stump grows, and the town moves up a size.
  growTown() {
    return growTown(this);
  }

  // A mushroom house made big enough for four, or a larder with more jars.
  enlarge(id) {
    return enlarge(this, buildingById(this.town, id));
  }

  raidNow() {
    return raidNow(this);
  }

  ringBell(on = true) {
    return ringBell(this, on);
  }

  // A quick tap: the frog croaks, waves and shows its name.
  poke(id) {
    const f = this.frogs[id];
    if (!f) return;
    f.tag = 2.4;
    if (f.dead) return;
    f.wave = 1.8;
    f.sqV += 1.6;
    this.croak(f);
  }

  // ---- the simulation tick ----

  // Long-gone frogs are kept for their families' sake, but take no part in the day.
  // Nor do the ones away exploring, until they are back.
  forget() {
    if (this.here.some((f) => f.state === 'gone' || f.state === 'trip')) this.here = this.here.filter((f) => f.state !== 'gone' && f.state !== 'trip');
  }

  update(dt) {
    this.time += dt;
    this.forget();
    this.tick(dt);
    updateLives(this, dt);
    updateHealth(this, dt);
    bondTick(this, dt);
    raidTick(this, dt);
    valleyTick(this);
    progressTick(this, dt);
    for (const pad of this.world.pads) {
      pad.bobV += (-90 * pad.bob - 7 * pad.bobV) * dt;
      pad.bob += pad.bobV * dt;
    }
    for (const f of this.here) this.updateFrog(f, dt);
    this.collide();
    this.separate();
  }

  // The town's clock: day turns to night and back.
  tick(dt) {
    const town = this.town;
    const before = dayFrac(town);
    town.clock += dt;
    if (before < NIGHT_AT && dayFrac(town) >= NIGHT_AT) this.emit('dusk', { day: town.day });
    if (town.clock >= DAY) {
      const snowed = town.weather && town.weather.kind === 'snow' && town.weather.to > 0.8;
      town.clock -= DAY;
      town.day++;
      nightToll(this, snowed);
      town.weather = rollWeather(this.seed, town);
      const s = seasonOf(town.day);
      if (s !== seasonOf(town.day - 1)) {
        this.emit('season', { season: s, day: town.day });
        this.setFrozen(s === 'winter');
      }
      // Flies with no larder to keep them go off overnight.
      let kept = 0;
      for (const b of town.buildings) if (b.built && b.kind === 'larder') kept += holds(b, 'flies');
      const spoiled = Math.ceil(Math.max(0, town.flies - kept) * 0.25);
      town.flies -= spoiled;
      this.emit('dawn', { day: town.day, spoiled });
      raidDawn(this);
      settleNearWork(this);
      if (!marshNewcomer(this)) maybeNewcomer(this);
    }
    const sky = weatherNow(town);
    if (sky !== this.sky) {
      this.emit('sky', { kind: sky, was: this.sky });
      this.sky = sky;
    }
  }

  // Winter freezes the ponds over: swimmers and frogs on lily pads find themselves
  // standing on the ice. In spring it melts under them.
  setFrozen(frozen) {
    const world = this.world;
    if (world.frozen === frozen) return;
    if (frozen) {
      for (const f of this.here) {
        if (f.dead) continue;
        if (f.state === 'pad') this.leavePad(f);
        else if (f.state !== 'swim') continue;
        f.pond = null; f.swimTarget = null; f.leaving = false; f.padGoal = -1; f.bedPad = -1; f.dunk = 0;
        f.z = 0;
        this.idle(f, this.rng.range(0.5, 1.5));
      }
      world.frozen = true;
      this.emit('freeze', {});
    } else {
      world.frozen = false;
      for (const f of this.here) {
        const p = pondAt(world, f.x, f.y);
        if (!p) continue;
        if (f.dead) { if (f.state === 'dead') ashore(this, f); continue; }
        if (f.state === 'idle' || f.state === 'act' || f.state === 'dizzy' || f.state === 'hop') {
          this.emit('splash', { id: f.id, x: f.x, y: f.y, strength: 0.5, small: true });
          this.enterSwim(f, p, 0.3);
        }
      }
      this.emit('thaw', {});
    }
  }

  updateFrog(f, dt) {
    const rng = this.rng;
    if (f.dead) { updateBody(this, f, dt); return; }
    f.age += dt;
    updateNeeds(this, f, dt);
    if (f.errand && (f.errandT += dt) > 40) f.errand = null; // it cannot get there: think again
    f.blink -= dt;
    if (f.blink < -0.13) f.blink = rng.range(1.4, 5);
    if (f.croakT > 0) f.croakT -= dt;
    if (f.joy > 0) f.joy -= dt;
    if (f.tag > 0) f.tag -= dt;
    if (f.wave > 0) f.wave -= dt;
    if (f.hitCool > 0) f.hitCool -= dt;
    if (f.wallCool > 0) f.wallCool -= dt;
    if (f.knockT > 0) f.knockT -= dt;
    if (f.socialT > 0) f.socialT -= dt;
    if (f.scared > 0) f.scared -= dt;
    if (f.fright > 0) f.fright -= dt;
    if (f.errand && f.errand.type === 'fight') chaseTick(this, f);
    if (f.state !== 'idle') f.sit = false;
    if (f.limp > 0) f.limp = Math.max(0, f.limp - dt * 2.2);

    // Jelly wobble: `sq` above zero is squashed flat, below zero is stretched tall.
    f.sqV += (-300 * f.sq - 15 * f.sqV) * dt;
    f.sq = clamp(f.sq + f.sqV * dt, -0.32, 0.45);

    // Turn smoothly to face where it wants to look.
    f.dir += wrapAngle(f.dirGoal - f.dir) * Math.min(1, dt * 9);

    switch (f.state) {
      case 'idle': {
        const p = pondAt(this.world, f.x, f.y);
        if (p) { this.enterSwim(f, p, 0); break; }
        f.t -= dt;
        if (f.t <= 0) this.decide(f);
        break;
      }
      case 'hop': this.updateHop(f, dt); break;
      case 'swim': this.updateSwim(f, dt); break;
      case 'pad': this.updatePad(f, dt); break;
      case 'held': this.updateHeld(f, dt); return;
      case 'air': this.updateAir(f, dt); return;
      case 'drop': this.updateDrop(f, dt); break;
      case 'dizzy':
        f.t -= dt;
        if (f.t <= 0) { f.state = 'idle'; f.t = rng.range(0.6, 1.6); }
        break;
      case 'act': updateAct(this, f, dt); break;
      case 'inside': updateInside(this, f, dt); return;
    }
    if (f.state === 'held' || f.state === 'air') return;
    // Out of sight, and with nothing flying about that could hit it, a frog's body need not
    // wobble: it is put back in its pose when it is next wanted.
    if (this.view && !this.flying && this.offView(f)) { f.stiff = true; return; }
    this.supple(f);
    ragPose(f, dt);
  }

  // `view` is the part of the meadow on screen (set by the renderer; the rules never need it).
  offView(f) {
    const v = this.view;
    return f.x < v.x0 || f.x > v.x1 || f.y < v.y0 || f.y > v.y1;
  }

  supple(f) {
    if (!f.stiff) return;
    f.stiff = false;
    ragSnap(f);
  }

  decide(f) {
    const rng = this.rng;
    f.sit = false;
    // Someone is on the way over: wait for them.
    if (stillWaiting(this, f)) return;
    // Things that need doing come first; otherwise the frog pleases itself,
    // and that may mean going to see another frog.
    if (plan(this, f)) return;
    if (maybeSocialise(this, f)) return;
    // In a fairy ring, frogs dance: hop to another spot in the ring, with a croak now and then.
    const ring = f.near?.ring !== undefined && buildingById(this.town, f.near.ring);
    if (ring && rng.chance(0.6)) {
      const c = rect(ring);
      f.target = { x: c.mx + rng.range(-30, 30), y: c.my + rng.range(-26, 26) };
      f.path = null;
      this.nextHop(f);
      if (rng.chance(0.35)) this.croak(f);
      return;
    }
    // By a bench, frogs would rather sit than wander.
    const bench = (f.near?.bench ?? f.near?.hammock) !== undefined;
    const r = rng();
    if (r < (bench ? 0.25 : 0.6)) {
      this.startWander(f);
    } else if (r < (bench ? 0.4 : 0.82)) {
      this.croak(f);
      f.t = rng.range(1.4, 2.8);
    } else {
      // Sit down for a rest, facing the camera.
      f.dirGoal = rng.range(-0.5, 0.5);
      f.sit = true;
      f.sqV += 1.4;
      f.t = bench ? rng.range(5, 10) : rng.range(2.5, 6);
    }
  }

  // The nearest built building of these kinds within reach, if any.
  nearestOf(f, kinds, reach) {
    let best = null, bestD = reach;
    for (const b of this.town.buildings) {
      if (!b.built || !kinds.includes(b.kind)) continue;
      const c = rect(b);
      const d = Math.hypot(c.mx - f.x, c.my - f.y);
      if (d < bestD) { best = b; bestD = d; }
    }
    return best;
  }

  croak(f) {
    f.croakT = 0.75;
    this.emit('croak', { id: f.id, x: f.x, y: f.y, pitch: f.pitch });
  }

  // Which pond a frog out for a stroll makes for: mostly the big one, or in a bigger town
  // one that is not too far away.
  pondToVisit(f) {
    const { ponds, open } = this.world;
    if (open.length === 1) return this.rng.chance(0.8) ? ponds[0] : ponds[1];
    const far = (p) => Math.hypot(p.cx - f.x, p.cy - f.y) - p.rx;
    const near = ponds.filter((p) => far(p) < 520);
    return near.length ? this.rng.pick(near) : ponds.reduce((a, b) => (far(b) < far(a) ? b : a));
  }

  startWander(f) {
    const rng = this.rng;
    let target = null;
    // Now and then a frog heads for a bench or a fairy ring it can see.
    // (Chance is only drawn when there is one, so towns without them play out as before.)
    const deco = this.nearestOf(f, ['bench', 'ring', 'hammock'], 320);
    if (deco && rng.chance(0.25)) {
      const c = rect(deco);
      target = deco.kind === 'ring' ? { x: c.mx + rng.range(-25, 25), y: c.my + rng.range(-20, 20) } : { x: c.mx + rng.range(-14, 14), y: c.my + 16 };
    } else if (rng.chance(0.22)) {
      // Frogs like water: sometimes head for a pond.
      const p = this.pondToVisit(f);
      target = pondEdge(p, rng.range(0, TAU), rng.range(0.2, 0.8));
      // Murky water puts most of them off, and a frog with pond rot stays out: they stop on the bank.
      if (!this.world.frozen && (f.ill?.kind === 'rot' || (isMurky(this.town, p.id) && rng.chance(0.7)))) {
        const e = pondEdge(p, this.shoreAngle(f, p, pondAngle(p, f.x, f.y), 0), 1.25);
        target = this.clearSpot(e.x, e.y);
      }
    } else {
      // As the day winds down, frogs drift back towards the stump.
      const stump = dayFrac(this.town) >= WORK_TO ? gatherAt(this, f) : null;
      const from = stump && rng.chance(0.7) ? { x: rect(stump).mx, y: rect(stump).y1 + 70 } : f;
      const reach = from === f ? 300 : 150;
      for (let i = 0; i < 8 && !target; i++) {
        const a = rng.range(0, TAU), d = rng.range(from === f ? 80 : 20, reach);
        const x = from.x + Math.cos(a) * d, y = from.y + Math.sin(a) * d * 0.8;
        if (this.onMeadow(x, y) && !wallAt(this.town, x, y, 22)) target = { x, y };
      }
      if (!target) target = { x: lerp(f.x, Math.floor(f.x / 1000) * 1000 + 500, 0.3), y: lerp(f.y, 900, 0.3) };
    }
    f.target = this.clampToMeadow(target);
    f.path = null;
    this.nextHop(f);
  }

  nextHop(f, delay) {
    const rng = this.rng;
    if (f.errand && !this.onMeadow(f.errand.x, f.errand.y)) this.clampToMeadow(f.errand);
    if (f.errand) {
      // On an errand the frog keeps heading for its spot, whatever knocked it off course.
      const left = Math.hypot(f.errand.x - f.x, f.errand.y - f.y);
      // Close enough, or as close as it can get with another frog in the way.
      if (left < 12 || (left < 34 && this.crowded(f, f.errand.x, f.errand.y))) { f.hop = null; f.path = null; arrive(this, f); return; }
      if (!f.target || f.target.x !== f.errand.x || f.target.y !== f.errand.y) { f.target = { x: f.errand.x, y: f.errand.y }; f.path = null; }
    }
    // Nowhere past the edge of the meadow can be reached: aim for the edge instead.
    if (f.target && !this.onMeadow(f.target.x, f.target.y)) { f.target = this.clampToMeadow({ x: f.target.x, y: f.target.y }); f.path = null; }
    const togo = Math.hypot(f.target.x - f.x, f.target.y - f.y);
    if (togo < 10 || (togo < 34 && this.crowded(f, f.target.x, f.target.y))) {
      // Arrived: turn back to face the camera.
      f.state = 'idle';
      f.t = rng.range(0.8, 3);
      f.dirGoal = rng.range(-0.5, 0.5);
      f.hop = null; f.path = null;
      return;
    }
    // Work out the way there, round any buildings, and head for the next corner of it.
    if (!f.path) f.path = findPath(this.town, this.world, f, f.target);
    while (f.path.length > 1 && Math.hypot(f.path[0].x - f.x, f.path[0].y - f.y) < 16) f.path.shift();
    const next = f.path[0] || f.target;
    const dx = next.x - f.x, dy = next.y - f.y;
    const d = Math.hypot(dx, dy) || 1;
    // Froglets take little hops; elders take their time.
    let len = Math.min(d, rng.range(46, 66) * (f.stage === 'froglet' ? 0.75 : 1));
    const ux = dx / d, uy = dy / d;
    if (wallAt(this.town, f.x + ux * len, f.y + uy * len)) {
      // Something has been built in the way since the route was worked out.
      f.path = null;
      len *= 0.5;
      if ((f.dodge = (f.dodge || 0) + 1) > 3 || wallAt(this.town, f.x + ux * len, f.y + uy * len)) {
        // No way through: give up and think again. A frog that could not climb out of a
        // pond tries further along the bank next time.
        if (pondAt(this.world, f.x, f.y)) f.landFail = (f.landFail || 0) + 1;
        f.errand = null; f.dodge = 0; f.hop = null;
        f.state = 'idle';
        f.t = rng.range(0.5, 1.5);
        return;
      }
    }
    // A starving frog drags its feet.
    // A frightened frog (or a guard charging a rabbit) hardly stops between hops.
    const hurry = f.scared > 0 || (f.errand && f.errand.type === 'fight') ? 0.35 : 1;
    // Stepping stones make for quick, long hops; mud for slow, short ones (marsh frogs are used to it).
    const quick = stonesAt(this.town, f.x, f.y), slow = !quick && !f.marsh && inMud(this.world, f.x, f.y);
    if (quick) len = Math.min(d, len * 1.25); else if (slow) len *= 0.75;
    const wait = (quick ? 0.45 : slow ? 2 : 1) * (delay ?? rng.range(0.14, 0.34)) * hurry * (isStarving(f) ? 2.2 : 1) * (f.stage === 'elder' ? 1.5 : 1);
    f.hop = {
      sx: f.x, sy: f.y, tx: f.x + ux * len, ty: f.y + uy * len,
      t: -wait, dur: f.stage === 'elder' ? 0.44 : 0.34, h: rng.range(20, 30) * (f.stage === 'elder' ? 0.7 : 1), crouched: false,
    };
    f.dirGoal = Math.atan2(ux, uy);
    f.state = 'hop';
  }

  updateHop(f, dt) {
    const h = f.hop;
    h.t += dt;
    if (h.t < 0) {
      // Crouch just before take-off.
      if (!h.crouched && h.t > -0.11) { h.crouched = true; f.sqV += 2.4; }
      return;
    }
    const u = Math.min(1, h.t / h.dur);
    f.x = lerp(h.sx, h.tx, u);
    f.y = lerp(h.sy, h.ty, u);
    f.z = (h.z0 || 0) * (1 - u) + 4 * h.h * u * (1 - u);
    if (u >= 1) {
      f.z = 0;
      f.sqV += 2.4;
      const p = pondAt(this.world, f.x, f.y);
      if (p) {
        // Off the diving board: a proper splash, and a very pleased frog.
        if (h.dive) { f.fun = Math.min(1, f.fun + h.dive); f.wet = 1; f.joy = 2; this.emit('splash', { id: f.id, x: f.x, y: f.y, strength: 1, small: false }); } else this.emit('splash', { x: f.x, y: f.y, strength: 0.3, small: true });
        this.enterSwim(f, p, h.dive ? 0.5 : 0);
      } else {
        f.landFail = 0;
        this.nextHop(f);
      }
    }
  }

  // Where along a pond's bank to climb out, as near the angle `th` as can be: somewhere with
  // room to land, not up against a building. A frog that has already failed to get out
  // looks further round, turning first one way and then the other.
  shoreAngle(f, p, th, fails = f.landFail || 0) {
    if (fails) th += Math.ceil(fails / 2) * 0.6 * (fails % 2 ? 1 : -1);
    for (let k = 0; k <= 24; k++) {
      const a = th + Math.ceil(k / 2) * 0.13 * (k % 2 ? 1 : -1);
      const edge = pondEdge(p, a, 1.02), out = pondEdge(p, a, 1.3);
      if (this.onMeadow(out.x, out.y) && !wallAt(this.town, out.x, out.y, 18)
        && !wallAt(this.town, (edge.x + out.x) / 2, (edge.y + out.y) / 2, 14)) return a;
    }
    return th;
  }

  enterSwim(f, pond, dunk) {
    const rng = this.rng;
    f.state = 'swim';
    f.pond = pond;
    f.z = 0;
    f.t = rng.range(6, 14);
    f.swimTarget = null;
    f.swimPause = rng.range(0.3, 1.2);
    f.padGoal = -1;
    f.leaving = false;
    f.dunk = dunk;
    f.ripT = 0.4;
    f.hop = null;
    f.act = null;
    f.dirGoal = rng.range(-0.5, 0.5);
    afterDip(this, f, pond);
    // In the water on the way to bed on a lily pad: straight out to it.
    if (f.bedPad >= 0) {
      const pad = this.world.pads[f.bedPad];
      if (pond.id === pad.pond && pad.occupant === null) {
        f.padGoal = f.bedPad; f.swimTarget = { x: pad.x, y: pad.y }; f.swimPause = 0; f.t = 999;
      } else {
        f.bedPad = -1;
      }
    }
  }

  // A free lily pad that no other frog means to sleep on (nearer ones more likely), or -1.
  freePad(f) {
    if (this.world.frozen) return -1;
    let best = -1, bestD = Infinity;
    this.world.pads.forEach((pad, i) => {
      if (pad.occupant !== null || this.here.some((o) => o !== f && (o.bedPad === i || (o.state === 'swim' && o.padGoal === i)))) return;
      const d = Math.hypot(pad.x - f.x, pad.y - f.y) + this.rng.range(0, 150);
      if (d < bestD) { best = i; bestD = d; }
    });
    return bestD > 900 && this.world.open.length > 1 ? -1 : best;
  }

  // Off to bed on a lily pad: hop to the pond, swim out, climb on and curl up.
  sleepOnPad(f, i) {
    const pad = this.world.pads[i];
    f.bedPad = i;
    f.errand = null;
    f.target = { x: pad.x, y: pad.y };
    f.path = null;
    this.nextHop(f, 0.2);
  }

  updateSwim(f, dt) {
    const rng = this.rng;
    const p = f.pond;
    if (f.dunk > 0) f.dunk -= dt;
    // Nudged out from under any lily pad it has drifted beneath (unless ducking under).
    if (f.ghostT > 0) f.ghostT -= dt;
    else if (f.padGoal < 0) this.pushOffPads(f, dt);
    f.t -= dt;
    f.ripT -= dt;
    if (f.ripT <= 0) {
      this.emit('ripple', { x: f.x, y: f.y, size: 0.55 });
      f.ripT = rng.range(0.8, 1.4);
    }

    // Hiding from rabbits: it stays in the water until they have gone.
    const hiding = (alarm(this) || raidOn(this)) && !f.errand;
    if (hiding && !f.leaving) f.t = Math.max(f.t, 1.5);
    // Bedtime, and a bed waiting at home: out of the water now, on the side nearest home.
    if (!f.leaving && !hiding && f.bedPad < 0 && isBedtime(this.town) && !f.dead) {
      const home = buildingById(this.town, f.home ?? f.nest) || (f.stage !== 'froglet' ? this.freeBed() : null);
      if (home && home.built) {
        const r = rect(home);
        f.leaving = true;
        f.padGoal = -1;
        f.swimTarget = pondEdge(p, this.shoreAngle(f, p, pondAngle(p, r.mx, r.my)), 1.08);
      }
    }
    if (f.errand && !f.leaving) {
      // Somewhere to be: swim straight across to the shore nearest it.
      f.leaving = true;
      f.padGoal = -1;
      f.swimTarget = pondEdge(p, this.shoreAngle(f, p, pondAngle(p, f.errand.x, f.errand.y)), 1.08);
    } else if (f.t <= 0 && !f.leaving) {
      // Time to get out: paddle to the nearest bit of shore.
      f.leaving = true;
      f.padGoal = -1;
      let th = pondAngle(p, f.x, f.y);
      if (Math.hypot(f.x - p.cx, f.y - p.cy) < 8) th = rng.range(0, TAU);
      // Aim a little past the water's edge, so it is sure to reach the bank.
      f.swimTarget = pondEdge(p, this.shoreAngle(f, p, th), 1.08);
    }

    if (f.leaving && pondDepth(p, f.x, f.y) < 0.05) {
      const out = this.clampToMeadow(pondEdge(p, this.shoreAngle(f, p, pondAngle(p, f.x, f.y), 0), 1.3));
      f.leaving = false;
      f.pond = null;
      f.swimTarget = null;
      f.target = out;
      f.path = null;
      this.emit('shake', { x: f.x, y: f.y });
      this.nextHop(f, 0.12);
      return;
    }

    if (!f.swimTarget) {
      f.swimPause -= dt;
      if (f.swimPause > 0) return;
      const free = this.world.pads.map((pad, i) => (pad.occupant === null && pad.pond === p.id && !this.here.some((o) => o.bedPad === i) ? i : -1)).filter((i) => i >= 0);
      if (free.length && rng.chance(0.35)) {
        f.padGoal = rng.pick(free);
        const pad = this.world.pads[f.padGoal];
        f.swimTarget = { x: pad.x, y: pad.y };
      } else {
        f.padGoal = -1;
        // Somewhere out in the open water, not under a lily pad.
        for (let tries = 0; tries < 8; tries++) {
          f.swimTarget = pondEdge(p, rng.range(0, TAU), rng.range(0.15, 0.75));
          if (!this.padNear(f, f.swimTarget.x, f.swimTarget.y, 6)) break;
        }
      }
    }

    // Getting no closer (wedged between lily pads that leave no way through): go round.
    const left = Math.hypot(f.swimTarget.x - f.x, f.swimTarget.y - f.y);
    if (f.swimFor !== f.swimTarget) { f.swimFor = f.swimTarget; f.swimBest = left; f.stuckT = 0; f.stuckN = 0; f.detour = null; }
    if (left < f.swimBest - 2) { f.swimBest = left; f.stuckT = 0; }
    else if (!f.detour && left > 5 && (f.stuckT += dt) > 1.2) this.goRound(f);

    const goal = f.detour || f.swimTarget;
    const dx = goal.x - f.x, dy = goal.y - f.y;
    const d = Math.hypot(dx, dy);
    const speed = f.leaving || f.bedPad >= 0 ? 48 : 27;
    if (f.detour && (d < 8 || (f.detourT -= dt) <= 0)) {
      f.detour = null;
      f.stuckT = 0;
      f.swimBest = left;
    } else if (d > 5 || f.detour) {
      const way = f.ghostT > 0 ? { x: dx / d, y: dy / d } : this.steerRoundPads(f, dx / d, dy / d, d);
      const nx = f.x + way.x * speed * dt, ny = f.y + way.y * speed * dt;
      if (!f.leaving && pondDepth(p, nx, ny) < 0.03) {
        // The shore curves in across its way: follow the water's edge rather than crossing the sand.
        const cx = p.cx - f.x, cy = p.cy - f.y, c = Math.hypot(cx, cy) || 1;
        f.x += (cx / c) * speed * dt * 0.6;
        f.y += (cy / c) * speed * dt * 0.6;
      } else {
        f.x = nx;
        f.y = ny;
      }
      if (!(f.ghostT > 0)) this.keepOffPads(f);
      f.dirGoal = Math.atan2(way.x, way.y);
    } else if (f.padGoal >= 0) {
      const pad = this.world.pads[f.padGoal];
      if (pad.occupant === null) this.mountPad(f, f.padGoal, 1.2);
      else {
        f.padGoal = -1; f.swimTarget = null;
        // Its bed was taken: back to shore, to sleep on the grass instead.
        if (f.bedPad >= 0) { f.bedPad = -1; f.t = 0; }
      }
    } else if (!f.leaving) {
      f.swimTarget = null;
      f.swimPause = rng.range(0.6, 2.4);
      f.dirGoal = rng.range(-0.5, 0.5);
    }
  }

  // A swimmer that is stuck heads off to one side for a moment, to open water clear of
  // the pads, before trying again. Turning the other way each time, it soon finds a way
  // round. If there is none, it ducks under the pads for a moment.
  goRound(f) {
    const p = f.pond, t = f.swimTarget;
    const base = Math.atan2(t.y - f.y, t.x - f.x);
    const s = f.stuckN++ % 2 ? -1 : 1;
    f.stuckT = 0;
    if (f.stuckN <= 4) {
      for (const turn of [1.57, 2.2, 1.0, 2.8]) {
        for (const side of [s, -s]) {
          for (const r of [75, 50]) {
            const a = base + turn * side;
            const x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r;
            if (pondDepth(p, x, y) < 0.15) continue;
            let clear = true;
            for (const k of [0.4, 0.7, 1]) if (this.padNear(f, f.x + (x - f.x) * k, f.y + (y - f.y) * k, 2)) clear = false;
            if (!clear) continue;
            f.detour = { x, y };
            f.detourT = 3;
            return;
          }
        }
      }
    }
    f.ghostT = 2;
  }

  // How close a swimmer may come to the middle of a lily pad.
  padRoom(f, pad) {
    return pad.r + 10 * f.size;
  }

  // A lily pad (other than the one it is heading for) that this spot is under.
  padNear(f, x, y, extra = 0) {
    return this.world.pads.find((pad, i) => i !== f.padGoal && Math.hypot(pad.x - x, pad.y - y) < this.padRoom(f, pad) + extra) || null;
  }

  // Bends a swimmer's heading so it goes round any lily pad in its way.
  steerRoundPads(f, ux, uy, dist) {
    let wx = ux, wy = uy;
    this.world.pads.forEach((pad, i) => {
      if (i === f.padGoal) return;
      const room = this.padRoom(f, pad) + 4;
      const rx = pad.x - f.x, ry = pad.y - f.y;
      const ahead = rx * ux + ry * uy;
      if (ahead < -room * 0.5 || ahead > Math.min(dist, 70) + room) return;
      // How far the pad's middle is from the frog's straight line.
      let px = rx - ux * ahead, py = ry - uy * ahead;
      let off = Math.hypot(px, py);
      if (off >= room) return;
      if (off < 0.5) { px = -uy * (f.id % 2 ? 1 : -1); py = ux * (f.id % 2 ? 1 : -1); off = 1; }
      // Turn away from the pad, harder the closer it is.
      const k = 2.2 * (1 - off / room);
      wx -= (px / off) * k; wy -= (py / off) * k;
    });
    const l = Math.hypot(wx, wy) || 1;
    return { x: wx / l, y: wy / l };
  }

  // Paddles gently out from under a lily pad (after the pad it was heading for was taken).
  pushOffPads(f, dt) {
    for (const pad of this.world.pads) {
      const room = this.padRoom(f, pad);
      const dx = f.x - pad.x, dy = f.y - pad.y, d = Math.hypot(dx, dy);
      if (d >= room) continue;
      const ux = d > 0.5 ? dx / d : 1, uy = d > 0.5 ? dy / d : 0;
      const step = Math.min(room - d, 40 * dt);
      f.x += ux * step; f.y += uy * step;
    }
  }

  // Never actually under a pad: slides the swimmer out to its edge.
  keepOffPads(f) {
    this.world.pads.forEach((pad, i) => {
      if (i === f.padGoal) return;
      const room = this.padRoom(f, pad);
      const dx = f.x - pad.x, dy = f.y - pad.y, d = Math.hypot(dx, dy);
      if (d >= room || d < 0.01) return;
      f.x = pad.x + (dx / d) * room;
      f.y = pad.y + (dy / d) * room;
    });
  }

  mountPad(f, i, kick) {
    const pad = this.world.pads[i];
    pad.occupant = f.id;
    pad.bobV += kick;
    f.state = 'pad';
    f.pad = i;
    f.padZ = PAD_Z;
    f.pond = null;
    f.swimTarget = null;
    f.padGoal = -1;
    f.x = pad.x; f.y = pad.y; f.z = 0;
    f.t = this.rng.range(6, 13);
    f.dirGoal = this.rng.range(-0.5, 0.5);
    f.sqV += 1.8;
    this.emit('ripple', { x: pad.x, y: pad.y, size: 1 });
    if (f.bedPad === i) { f.bedPad = -1; f.padNap = true; }
  }

  leavePad(f) {
    f.padNap = false;
    f.bedPad = -1;
    if (f.pad >= 0) {
      const pad = this.world.pads[f.pad];
      pad.occupant = null;
      pad.bobV -= 0.8;
      f.pad = -1;
    }
  }

  updatePad(f, dt) {
    const rng = this.rng;
    const pad = this.world.pads[f.pad];
    f.x = pad.x; f.y = pad.y;
    f.padZ = PAD_Z + pad.bob * 2.5;
    if (f.padNap) {
      // Asleep on the pad: up at dawn like a frog on the grass, having slept rough.
      f.rest = Math.min(1, f.rest + dt / ROUGH_SLEEP);
      if (!isBedtime(this.town) && (f.rest > 0.9 || dayFrac(this.town) > 0.04)) {
        f.padNap = false;
        f.rough = true;
        f.t = rng.range(0.8, 2.5);
        f.sqV += 1.5;
      }
      return;
    }
    // Already on a pad at bedtime with no bed to go to: it nods off where it sits.
    if (isBedtime(this.town) && f.home === null && f.rest < 0.9
      && !this.town.buildings.some((b) => b.built && KINDS[b.kind].beds && b.residents.length < bedsOf(b))) {
      f.padNap = true;
      return;
    }
    f.t -= dt;
    // Bedtime with a bed to go to: off the pad straight away.
    if (isBedtime(this.town) && f.bedPad < 0 && (f.home !== null || f.nest !== null || (f.stage !== 'froglet' && this.freeBed()))) f.t = Math.min(f.t, 0);
    if (rng.chance(dt * 0.14) && f.croakT <= 0) this.croak(f);
    if (f.t <= 0) {
      const side = rng.chance(0.5) ? 1 : -1;
      this.leavePad(f);
      f.x += side * (pad.r + 12 * f.size);
      this.emit('splash', { x: f.x, y: f.y, strength: 0.3, small: true });
      this.enterSwim(f, this.world.ponds[0], 0.25);
    }
  }

  // A built house with a bed nobody has taken, or null.
  freeBed() {
    return this.town.buildings.find((b) => b.built && KINDS[b.kind].beds && b.residents.length < bedsOf(b)) || null;
  }

  // Keeps the frog's standing spot under the middle of its ragdoll body.
  syncRoot(f) {
    const t = torsoFrame(f.rag.pos);
    const b = this.world.bounds;
    f.x = clamp(t.cx, b.minX, b.maxX);
    f.y = clamp(t.cy, b.minY, b.maxY);
    f.z = Math.max(0, t.cz - TORSO_Z * UNIT * f.size);
    return t;
  }

  // After flopping about, face whichever way the body ended up pointing.
  faceFromBody(f) {
    const t = torsoFrame(f.rag.pos);
    if (Math.hypot(t.fx, t.fy) > 0.45) f.dir = Math.atan2(t.fx, t.fy);
  }

  updateHeld(f, dt) {
    ragFace(f.rag, f.grip, dt);
    // For the first moment the body is heavily damped, so being plucked off the
    // grass does not fling it up and over the finger.
    f.airT += dt;
    ragStep(f.rag, dt, {
      pin: { i: f.grip, x: f.hx, y: f.hy, z: f.hz }, ground: this.ground, bounds: this.world.bounds, boxes: this.boxes, drag: f.airT < 0.35 ? 0.86 : 0.985,
    });
    this.syncRoot(f);
    f.tag = 0.6;
  }

  updateAir(f, dt) {
    const fall = -bodyVelocity(f.rag).z; // how fast the body as a whole is coming down
    const res = ragStep(f.rag, dt, { ground: this.ground, bounds: this.world.bounds, boxes: this.boxes });
    const t = this.syncRoot(f);
    f.airT += dt;
    const v = bodyVelocity(f.rag);
    const speed = Math.hypot(v.x, v.y);

    // Hitting the water.
    const pond = pondAt(this.world, t.cx, t.cy);
    if (pond && t.cz < 10 && v.z < 0) {
      const impact = -v.z;
      if (f.dead) {
        this.emit('splash', { id: f.id, x: t.cx, y: t.cy, strength: clamp(impact / 620, 0.5, 1.3), small: false });
        f.x = t.cx; f.y = t.cy;
        ashore(this, f);
        this.laidOut(f);
        return;
      }
      const pi = pond.id !== 1 ? padAt(this.world, t.cx, t.cy, 0.95) : -1;
      if (pi >= 0 && this.world.pads[pi].occupant === null && speed < 260) {
        this.mountPad(f, pi, clamp(impact * 0.004, 0.6, 3));
        f.limp = 0.6;
        f.sqV += impact * 0.004;
        f.joy = 2;
        f.fun = 0.2;
        this.emit('padland', { id: f.id, x: f.x, y: f.y });
        return;
      }
      if (speed > 330 && f.skips < 3) {
        // Fast and flat: skip across the water like a stone.
        f.skips++;
        ragBounceUp(f.rag, impact * 0.32 + 130, 0.72);
        this.emit('skip', { x: t.cx, y: t.cy, strength: clamp(impact / 700, 0.3, 0.8) });
        return;
      }
      this.emit('splash', { id: f.id, x: t.cx, y: t.cy, strength: clamp(impact / 620, 0.5, 1.3), small: false });
      f.joy = 2;
      f.fun = 0.2; // a splash in the pond cheers a frog up for a while
      this.emit('joy', { id: f.id });
      this.faceFromBody(f);
      this.enterSwim(f, pond, 0.5);
      f.limp = 0.5;
      return;
    }

    // Thrown at a rabbit: it knocks the rabbit silly, and bounces back off it.
    if (f.thrown && !f.dead && thrownAt(this, f, t.cx, t.cy, t.cz, speed)) {
      for (let i = 0; i < N; i++) { f.rag.vel[i * 3] *= -0.35; f.rag.vel[i * 3 + 1] *= -0.35; }
      f.hard = true;
    }

    if (res.wall && f.wallCool <= 0) {
      f.wallCool = 0.3;
      this.emit('bonk', { x: f.x, y: f.y, z: t.cz });
    }

    if (res.box >= 0) {
      const b = buildingById(this.town, this.boxes[res.box].id);
      if (b) {
        // Thrown at a building: it is given to that building, and bounces off the wall.
        if (f.thrown && f.hitBox !== b.id) { f.hitBox = b.id; this.useBuilding(f, b); }
        if (f.wallCool <= 0) { f.wallCool = 0.3; this.emit('thud', { x: f.x, y: f.y, strength: 0.5 }); }
        // Nothing rests on a roof: it slides off towards the nearest edge.
        if (res.roof) {
          const r = rect(b);
          let dx = f.x - r.mx, dy = f.y - r.my + 12;
          const d = Math.hypot(dx, dy);
          if (d > 0.5) { dx /= d; dy /= d; } else { dx = 0; dy = 1; }
          for (let i = 0; i < N; i++) { f.rag.vel[i * 3] += dx * 520 * dt; f.rag.vel[i * 3 + 1] += dy * 520 * dt; }
        }
      }
    }

    if (res.impact > 200 && f.hitCool <= 0) {
      f.hitCool = 0.14;
      f.bounces++;
      f.sqV += clamp(res.impact * 0.005, 0.8, 4); // splat
      // The soft limbs soak up most of a landing, so the body is given its bounce here.
      if (fall > 150) {
        f.rebV = Math.min(fall * REBOUND, REBOUND_MAX);
        f.rebT = 0.05;
        ragLift(f.rag, 0, REBOUND_KEEP);
      }
      this.emit('bounce', { id: f.id, x: f.x, y: f.y, n: f.bounces, strength: clamp(res.impact / 800, 0.2, 1) });
    }

    // For a moment after it lands the body is held to its rebound speed, so the
    // parts that reach the ground a step later do not swallow the bounce.
    if (f.rebT > 0) {
      f.rebT -= dt;
      const up = f.rebV - bodyVelocity(f.rag).z;
      if (up > 0) ragLift(f.rag, up);
    }

    // Lying across another frog, it slowly slides off rather than staying balanced there.
    if (f.propped) {
      const o = f.propped;
      let dx = f.x - o.x, dy = f.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.5) { dx /= d; dy /= d; } else { dx = f.id < o.id ? 1 : -1; dy = 0; }
      for (let i = 0; i < N; i++) { f.rag.vel[i * 3] += dx * 260 * dt; f.rag.vel[i * 3 + 1] += dy * 260 * dt; }
    }

    // Once it has stopped flopping about, it picks itself up.
    const still = res.grounded && !f.propped && Math.hypot(v.x, v.y, v.z) < 45;
    f.restT = still ? f.restT + dt : 0;
    if (f.restT > 0.22 || f.airT > 6) this.settle(f);
  }

  settle(f) {
    const rng = this.rng;
    this.syncRoot(f);
    f.z = 0;
    const b = buildingAt(this.town, f.x, f.y);
    if (b && b.built && KINDS[b.kind].solid) {
      const out = this.clearSpot(f.x, f.y);
      f.x = out.x; f.y = out.y;
    } else if (b && f.thrown && f.hitBox !== b.id) {
      // Thrown into an open plot or a building site: it is given to that.
      this.useBuilding(f, b);
    }
    const tossed = f.thrown;
    f.thrown = false;
    if (f.dead) { if (f.state !== 'gone') this.laidOut(f); return; }
    this.faceFromBody(f);
    f.dirGoal = rng.range(-0.5, 0.5);
    f.limp = 1;
    // A toss is too much for the old and the sick: now and then it kills, and it always hurts.
    if (tossed && isFrail(f)) {
      if (this.luck.chance((f.hard ? 0.25 : 0.1) * levelOf(this).frail)) {
        die(this, f, 'toss');
        this.horrify(f);
        return;
      }
      hurt(f, 0.15, 'toss');
      f.mood = Math.max(0, f.mood - 0.12);
      f.hard = true;
      this.emit('ouch', { id: f.id, x: f.x, y: f.y });
    }
    // A clumsy frog is left dizzy by any tumble.
    if (f.hard || has(f, 'clumsy')) {
      f.state = 'dizzy';
      f.t = 1.9;
      this.emit('dizzy', { id: f.id, x: f.x, y: f.y });
    } else {
      f.state = 'idle';
      f.t = rng.range(1, 1.8);
      f.joy = 1.3;
    }
  }

  // A body comes to rest, lying on its back.
  laidOut(f) {
    f.state = 'dead';
    f.dir = f.dirGoal = f.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    f.z = 0; f.vz = 0;
    f.act = null; f.errand = null; f.hop = null;
    f.limp = 0.7;
    f.thrown = false;
  }

  // Throwing a body about upsets every frog that sees it.
  horrify(body) {
    const seen = [];
    for (const o of this.here) {
      if (o.dead || o.state === 'inside' || Math.hypot(o.x - body.x, o.y - body.y) > 300) continue;
      o.mood = Math.max(0, o.mood - 0.08);
      seen.push(o.id);
    }
    if (seen.length) this.emit('horror', { ids: seen, x: body.x, y: body.y });
  }

  // A gentle drop: falls straight down and lands on its feet.
  updateDrop(f, dt) {
    f.vz -= GRAVITY * dt;
    f.z += f.vz * dt;
    if (f.z > 0) return;
    f.z = 0;
    const pond = pondAt(this.world, f.x, f.y);
    if (f.dead) {
      if (pond) { this.emit('splash', { id: f.id, x: f.x, y: f.y, strength: 0.4, small: true }); ashore(this, f); }
      else this.emit('thud', { x: f.x, y: f.y, strength: 0.3 });
      this.laidOut(f);
      return;
    }
    if (pond) {
      const pi = pond.id !== 1 ? padAt(this.world, f.x, f.y, 0.95) : -1;
      if (pi >= 0 && this.world.pads[pi].occupant === null) {
        this.mountPad(f, pi, 1.5);
        return;
      }
      this.emit('splash', { id: f.id, x: f.x, y: f.y, strength: 0.4, small: true });
      this.enterSwim(f, pond, 0.2);
      return;
    }
    f.sqV += 3.2;
    f.state = 'idle';
    f.t = this.rng.range(0.8, 1.5);
    this.emit('thud', { x: f.x, y: f.y, strength: 0.3 });
    this.introduce(f);
  }

  // Set down beside another frog, the two of them get together straight away.
  introduce(f) {
    let best = null, bestD = 62;
    for (const o of this.here) {
      if (o === f || o.dead || asleep(o) || o.invite || o.bedPad >= 0) continue;
      const standing = o.state === 'idle' || (o.state === 'hop' && !o.errand && f.z < 1);
      if (!standing) continue;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      if (d < bestD) { best = o; bestD = d; }
    }
    if (!best) return false;
    if (best.state === 'hop') { best.hop = null; best.z = 0; best.state = 'idle'; }
    best.t = 1;
    best.errand = null;
    // A moment to look round before hopping over to say hello. Two single grown-ups
    // set down together go on a blind date.
    return invite(this, f, best, canPair(this, f, best) ? 'date' : null, 0.9);
  }

  // Inside the meadow's edges.
  onMeadow(x, y) {
    const b = this.world.bounds;
    return x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY;
  }

  clampToMeadow(p) {
    return clampToBounds(p, this.world.bounds);
  }

  // ---- the town ----

  buildingAt(x, y, pad = 0) {
    return buildingAt(this.town, x, y, pad);
  }

  // The walls ragdolls bounce off: finished solid buildings, a little inside their plots.
  refreshBoxes() {
    this.boxes = this.town.buildings.filter((b) => b.built && KINDS[b.kind].solid).map((b) => {
      const r = rect(b);
      return { id: b.id, x0: r.x0 + 12, y0: r.y0 + 12, x1: r.x1 - 12, y1: r.y1 - 10, h: KINDS[b.kind].tall * 0.82 };
    });
  }

  // The nearest place to (x, y) that is inside the meadow and not inside a building.
  clearSpot(x, y) {
    const pt = this.clampToMeadow({ x, y });
    const b = wallAt(this.town, pt.x, pt.y, 14);
    if (!b) return pt;
    const r = rect(b);
    // Out through the front if there is room, otherwise the nearest side.
    const front = { x: clamp(pt.x, r.x0, r.x1), y: r.y1 + 18 };
    if (front.y < this.world.bounds.maxY && !wallAt(this.town, front.x, front.y, 14)) return front;
    return this.clampToMeadow({ x: pt.x < r.mx ? r.x0 - 18 : r.x1 + 18, y: pt.y });
  }

  // Marks out a new building. It costs its reeds at once and then has to be built.
  place(kind, cx, cy) {
    const check = canPlace(this.town, this.world, kind, cx, cy);
    if (!check.ok) return null;
    const town = this.town, k = KINDS[kind];
    if (k.paving) return this.pave(cx, cy, !!check.lift);
    pay(town, costOf(kind));
    // Any stepping stones underneath are gathered up.
    for (let i = 0; i < k.w; i++) for (let j = 0; j < k.h; j++) if (town.stones[stoneKey(cx + i, cy + j)]) this.pave(cx + i, cy + j, true);
    const b = addBuilding(this.town, kind, cx, cy, KINDS[kind].work === 0);
    const r = rect(b);
    this.emit('placed', { b: b.id, kind, x: r.mx, y: r.my });
    if (b.built) this.finish(b);
    return b;
  }

  // Lays stepping stones on a square, or takes them up. No work: whoever is passing drops them in.
  pave(cx, cy, lift) {
    const town = this.town, key = stoneKey(cx, cy), cost = KINDS.stones.stone;
    if (lift) { delete town.stones[key]; town.pebbles = Math.min(capacity(town, 'pebbles'), town.pebbles + cost); } else { town.stones[key] = 1; town.pebbles -= cost; }
    town.stoneRev = (town.stoneRev || 0) + 1;
    for (const f of this.here) f.path = null;
    this.emit('paved', { cx, cy, lift, x: (cx + 0.5) * 50, y: (cy + 0.5) * 50 });
    return { paved: true, cx, cy };
  }

  // Everyone down tools for pies.
  feast() {
    return feast(this);
  }

  // Pays for the next stage of a great work.
  payStage(id) {
    return nextStage(this, id);
  }

  // Pays for the way into a new area, and sets the frogs to clearing it.
  openArea(area) {
    return startOpening(this, area);
  }

  // The last of the work is done.
  finish(b) {
    const repaired = !!b.ruin;
    b.built = true;
    b.progress = 1;
    b.ruin = false;
    b.wear = 0;
    if (KINDS[b.kind].trap) { b.armed = true; b.holding = null; }
    this.refreshBoxes();
    for (const f of this.here) {
      if (f.site === b.id) f.site = null;
      // Anyone standing where the walls have just gone up steps outside.
      if (KINDS[b.kind].solid && f.state !== 'held' && f.state !== 'air' && f.state !== 'inside' && wallAt(this.town, f.x, f.y, 6) === b) {
        const out = this.clearSpot(f.x, f.y);
        if (f.state === 'act') this.idle(f, 0.2);
        f.hop = null; f.errand = null;
        if (f.state === 'hop') { f.state = 'idle'; f.t = 0.2; f.z = 0; }
        f.x = out.x; f.y = out.y;
      }
    }
    const r = rect(b);
    this.emit('built', { b: b.id, kind: b.kind, x: r.mx, y: r.my, repaired });
  }

  // Takes a building away. Half its reeds come back, or all of them if it was never finished.
  remove(id) {
    const town = this.town;
    const b = buildingById(town, id);
    if (!b || b.kind === 'stump') return false;
    const r = rect(b);
    for (const f of this.here) {
      if (f.job === id) f.job = null;
      if (f.site === id) f.site = null;
      if (f.nest === id) f.nest = null;
      if (f.home === id) {
        f.home = null;
        if (f.state === 'inside') this.comeOut(f, b);
      }
      if (f.errand && f.errand.b === id) f.errand = null;
      if (f.ward === id) discharge(this, f, true);
      if (f.shelter === id || f.post === id) { f.shelter = null; f.post = null; if (f.state === 'inside') this.comeOut(f, b); }
      if (f.state === 'inside' && f.nest === null && f.home === null && f.ward === null && f.shelter === null && f.post === null) this.comeOut(f, b);
    }
    town.buildings.splice(town.buildings.indexOf(b), 1);
    for (const [g, n] of Object.entries(refundOf(b))) town[g] = (town[g] || 0) + n;
    town.reeds = Math.min(capacity(town, 'reeds'), town.reeds);
    town.flies = Math.min(capacity(town, 'flies'), town.flies);
    town.herbs = Math.min(capacity(town, 'herbs'), town.herbs);
    town.pebbles = Math.min(capacity(town, 'pebbles'), town.pebbles);
    for (const g of MADE) town[g] = Math.min(capacity(town, g), town[g] || 0);
    this.refreshBoxes();
    this.emit('removed', { b: id, kind: b.kind, x: r.mx, y: r.my });
    return true;
  }

  // Gives a frog to a building: a job at a farm, a bed in a house, a hand on a building site.
  // Returns what happened: 'job', 'home', 'build', 'same' (it was already there), 'full' or 'none'.
  useBuilding(f, b, quiet = false) {
    const r = rect(b);
    const what = this.wouldAccept(f, b);
    if (what === 'bury') return bury(this, f, b) ? 'bury' : 'none';
    if (what === 'treat') {
      admit(this, f, b);
      if (!quiet) this.emit('assign', { id: f.id, b: b.id, kind: b.kind, role: what, x: r.mx, y: r.my });
      return what;
    }
    if (what === 'young') {
      if (!quiet) this.emit('young', { id: f.id, b: b.id, x: r.mx, y: r.my });
      return what;
    }
    if (what === 'build') {
      f.site = b.id;
    } else if (what === 'job') {
      this.quitJob(f);
      b.workers.push(f.id);
      f.job = b.id;
      f.site = null;
    } else if (what === 'home') {
      this.leaveHome(f);
      b.residents.push(f.id);
      f.home = b.id;
    }
    if (!quiet && what !== 'none') {
      this.emit(what === 'full' ? 'full' : 'assign', { id: f.id, b: b.id, kind: b.kind, role: what, x: r.mx, y: r.my });
    }
    return what;
  }

  // What dropping this frog on this building would do, without doing it.
  wouldAccept(f, b) {
    const k = KINDS[b.kind];
    if (f.dead) return b.built && k.plots ? (freePlot(b, this) >= 0 ? 'bury' : 'full') : 'none';
    // The clinic takes in the sick and the weak of any age; a well frog dropped there is its nurse.
    if (b.built && k.ward && needsCare(f)) return f.ward === b.id ? 'same' : wardFree(b) ? 'treat' : 'full';
    if (!grown(f) && (!b.built || k.jobs || k.beds)) return 'young';
    if (!b.built) return isWaiting(b) ? 'none' : 'build';
    if (k.jobs) return f.job === b.id ? 'same' : b.workers.length >= jobsOf(b) ? 'full' : 'job';
    if (k.beds) return f.home === b.id ? 'same' : b.residents.length >= bedsOf(b) ? 'full' : 'home';
    return 'none';
  }

  quitJob(f) {
    const b = f.job !== null ? buildingById(this.town, f.job) : null;
    if (b) b.workers = b.workers.filter((id) => id !== f.id);
    f.job = null;
  }

  leaveHome(f) {
    const b = f.home !== null ? buildingById(this.town, f.home) : null;
    if (b) b.residents = b.residents.filter((id) => id !== f.id);
    f.home = null;
  }

  // The frog stops where it is and gets on with something: eating, working, sleeping.
  startAct(f, act, face = null) {
    f.state = 'act';
    f.act = act;
    f.hop = null; f.target = null; f.errand = null;
    f.z = 0;
    f.sit = false;
    f.dirGoal = face ? Math.atan2(face.x - f.x, face.y - f.y) : this.rng.range(-0.5, 0.5);
    if (act.type === 'sleep') f.sqV += 1.2;
  }

  // Back to standing about, with a moment before it decides what to do next.
  idle(f, wait) {
    f.state = 'idle';
    f.act = null;
    f.t = wait;
  }

  goInside(f, b) {
    f.state = 'inside';
    f.act = null; f.hop = null; f.target = null;
    f.z = 0;
    this.emit('bed', { id: f.id, b: b.id });
  }

  comeOut(f, b) {
    f.shelter = null;
    f.post = null;
    if (b) { const d = spot(b, 'door', f.id % 3); f.x = d.x; f.y = d.y; }
    f.z = 0;
    f.dirGoal = 0;
    f.sqV += 2;
    this.idle(f, this.rng.range(0.3, 1.2));
    this.emit('wake', { id: f.id, x: f.x, y: f.y });
  }

  // Changes how hard a town has it, but only before it has started.
  setLevel(level, name = this.name) {
    if (this.time > 0 || !isLevel(level) || this.progress.foundings > 1) return false;
    this.level = level;
    this.name = cleanName(name);
    const found = this.chronicle.find((c) => c.kind === 'found');
    if (found) found.text = found.text.replace(/ founded the camp.*$/, ` founded the camp${this.name ? ` of ${this.name}` : ''}.`);
    this.town.flies = levelOf(this).flies;
    this.town.reeds = levelOf(this).reeds;
    return true;
  }

  // ---- saving ----

  // Everything needed to carry on later. A frog caught in mid-air or in the hand is
  // written down as standing where it was.
  save() {
    const t = this.town;
    return {
      v: 1, seed: this.seed, level: this.level, name: this.name, rng: this.rng.getState(), luck: this.luck.getState(), time: this.time,
      town: {
        day: t.day, clock: t.clock, flies: t.flies, reeds: t.reeds, herbs: t.herbs, nextId: t.nextId, size: t.size,
        weather: { ...t.weather }, dry: t.dry, murk: this.world.ponds.map((p) => murkOf(t, p.id)), warned: [...(t.warned || [])], gaveUp: t.gaveUp, thrift: !!t.thrift,
        pebbles: t.pebbles || undefined, rope: t.rope || undefined, pies: t.pies || undefined, bricks: t.bricks || undefined, tonic: t.tonic || undefined, feast: t.feast || undefined, stones: Object.keys(t.stones).length ? Object.keys(t.stones) : undefined,
        buildings: t.buildings.map(copyBuilding),
      },
      frogs: this.frogs.map((f) => (f.state === 'gone' ? remember(f) : {
        id: f.id, name: f.name, hue: f.hue, sat: f.sat, light: f.light, pattern: f.pattern, mark: f.mark, belly: f.belly, size: f.size, pitch: f.pitch,
        x: f.x, y: f.y, dir: f.dir, inside: f.state === 'inside',
        food: f.food, rest: f.rest, mood: f.mood, fun: f.fun, job: f.job, home: f.home, site: f.site, rough: f.rough,
        skill: { ...f.skill }, born: f.born, traits: [...f.traits],
        lifespan: f.lifespan, parents: [...f.parents], partner: f.partner, widowed: f.widowed, kids: [...f.kids], gen: f.gen,
        grownSize: f.grownSize, rare: f.rare, dead: f.dead && { ...f.dead }, grave: f.grave && { ...f.grave },
        gone: f.state === 'gone', grief: f.grief, mourning: f.mourning, visitDay: f.visitDay, starve: f.starve, layT: f.layT, school: f.school || undefined, taught: f.taught || undefined,
        nest: f.nest, carrying: null, carrier: null,
        wet: f.wet, health: f.health, ill: f.ill && { ...f.ill }, ward: f.ward, immune: [...f.immune], snifT: f.snifT, glumT: f.glumT, away: f.away, hurtBy: f.hurtBy, harm: f.harm && { ...f.harm },
        marsh: f.marsh || undefined, fav: f.fav || undefined, trips: f.trips || undefined,
      })),
      bonds: this.liveBonds(),
      chronicle: this.chronicle.map((c) => ({ ...c, ids: [...c.ids] })),
      nextEgg: this.nextEgg,
      rabbits: saveRaids(this),
      progress: saveProgress(this),
      valley: saveValley(this),
    };
  }

  // How the frogs still about feel about each other: what they thought of the gone goes with them.
  liveBonds() {
    const out = {};
    const about = (id) => { const f = this.frogs[id]; return f && f.state !== 'gone'; };
    for (const k of Object.keys(this.bonds)) if (k.split(/\D+/).every((id) => about(+id))) out[k] = this.bonds[k];
    return out;
  }

  restore(data) {
    const t = this.town;
    this.level = isLevel(data.level) ? data.level : 'normal';
    this.name = cleanName(data.name);
    Object.assign(t, {
      day: data.town.day, clock: data.town.clock, flies: data.town.flies, reeds: data.town.reeds, nextId: data.town.nextId,
      herbs: data.town.herbs || 0, weather: data.town.weather ? { ...data.town.weather } : { kind: 'clear', from: 0, to: 0 },
      dry: data.town.dry || 0, murk: [...(data.town.murk || [])], warned: [...(data.town.warned || [])], gaveUp: data.town.gaveUp, thrift: !!data.town.thrift, pebbles: data.town.pebbles || 0, rope: data.town.rope || 0, pies: data.town.pies || 0, bricks: data.town.bricks || 0, tonic: data.town.tonic || 0, feast: data.town.feast || 0, stones: Object.fromEntries((data.town.stones || []).map((k) => [k, 1])), size: data.town.size,
      buildings: data.town.buildings.map(copyBuilding),
    });
    restoreValley(this, data.valley);
    this.chronicle = (data.chronicle || []).map((c) => ({ ...c, ids: [...c.ids] }));
    this.nextEgg = data.nextEgg || 1;
    this.time = data.time || 0;
    this.bonds = { ...(data.bonds || {}) };
    this.rng.setState(data.rng);
    if (data.luck !== undefined) this.luck.setState(data.luck);
    restoreRaids(this, data.rabbits);
    for (const o of data.frogs) {
      const { inside, gone, ...own } = o;
      const f = this.addFrog({
        ...newLife(this.rng, t.day), ...own, skill: { ...own.skill }, blink: this.rng.range(1, 4), age: this.rng.range(0, 10),
        // Towns saved before frogs had personalities are given some now.
        traits: own.traits ? [...own.traits] : pickTraits(this.traitRng),
      });
      if (f.ward !== null && !patientsOf(buildingById(t, f.ward) || {}).includes(f.id)) f.ward = null;
      if (inside && buildingById(t, f.ward ?? f.home ?? f.nest)) f.state = 'inside';
      if (f.dead) { f.state = gone ? 'gone' : 'dead'; f.stage = 'dead'; }
      else if (this.valley.trips.some((t) => t.f === f.id)) f.state = 'trip';
    }
    this.forget();
    restoreProgress(this, data.progress);
    this.rng.setState(data.rng);
  }

  // ---- frogs bumping into each other ----

  // Which frogs have bodies out in the meadow or the water that others can hit.
  touchable(f) {
    return f.state !== 'inside' && f.state !== 'dead' && f.state !== 'gone' && f.state !== 'trip';
  }

  // A frog that is a loose ragdoll, flying, flopping or dangling from the finger.
  loose(f) {
    return f.state === 'air' || f.state === 'held';
  }

  // Turns a frog that was standing about (or dropping) into a tumbling ragdoll.
  loosen(f) {
    this.supple(f);
    this.leavePad(f);
    f.state = 'air';
    f.hop = null; f.target = null;
    f.pond = null; f.swimTarget = null; f.leaving = false; f.dunk = 0; f.padGoal = -1;
    f.airT = 0; f.restT = 0; f.hitCool = 0.12; f.wallCool = 0;
    f.skips = 0; f.bounces = 0; f.hard = false; f.rebT = 0;
    f.limp = 0; f.sit = false; f.wave = 0;
    f.act = null; f.errand = null; f.path = null; f.thrown = false; f.hitBox = null;
  }

  collide() {
    const fs = this.here;
    this.flying = false;
    for (const f of fs) { f.propped = null; if (f.state === 'air' || f.state === 'held' || f.state === 'drop') this.flying = true; }
    if (!this.flying) return; // nobody to bump into anybody
    for (const f of fs) this.supple(f);
    for (let i = 0; i < fs.length; i++) {
      for (let j = i + 1; j < fs.length; j++) {
        const a = fs[i], b = fs[j];
        if (!this.touchable(a) || !this.touchable(b)) continue;
        // A frog let go on top of another is still falling on its feet; it tumbles when it touches.
        const aDrop = a.state === 'drop', bDrop = b.state === 'drop';
        if (!this.loose(a) && !this.loose(b) && !aDrop && !bDrop) continue;
        const reach = 60 * (a.size + b.size);
        if (Math.abs(a.x - b.x) > reach || Math.abs(a.y - b.y) > reach) continue;
        const c = this.contact(a, b);
        if (!c) continue;
        const fell = aDrop || bDrop;
        if (fell) {
          for (const f of [a, b]) {
            if (f.state !== 'drop') continue;
            this.loosen(f);
            for (let k = 0; k < N; k++) f.rag.vel[k * 3 + 2] = Math.min(f.rag.vel[k * 3 + 2], f.vz);
          }
        }
        const aLoose = this.loose(a), bLoose = this.loose(b);
        if (aLoose !== bLoose) {
          // A ragdoll running into a frog that is standing about.
          const mover = aLoose ? a : b, still = aLoose ? b : a;
          const s = aLoose ? 1 : -1; // turns the a->b normal into mover->still
          const nx = c.nx * s, ny = c.ny * s, nz = c.nz * s;
          const onTop = -nz > ON_TOP;
          // A frog on the finger has to be swung into the other one bodily: its feet
          // brushing a head as it is carried past do nothing.
          const held = mover.state === 'held';
          const speed = held ? (aLoose ? c.bodyA : c.bodyB) : c.speed;
          const need = held ? KNOCK_SPEED_HELD : onTop ? KNOCK_SPEED_TOP : KNOCK_SPEED;
          // A frog let go above another always takes it down with it.
          if ((fell || speed > need) && still.knockT <= 0) this.knock(still, mover, nx, ny, nz, speed, fell || (onTop && !held));
          else if (!onTop) {
            // Just leaning on it: the standing frog shuffles out of the way.
            const push = Math.min(c.depth * 0.5, 2.5), h = Math.hypot(nx, ny) || 1;
            still.x += (nx / h) * push;
            still.y += (ny / h) * push;
            this.clampToMeadow(still);
          }
        }
        this.resolve(a, b);
      }
    }
  }

  // Looks for touching body points between two frogs, without moving anything.
  // Returns the average push direction from a to b, the deepest overlap, and the
  // fastest the two were closing on each other: with any part (`speed`), and with
  // the head or trunk of a (`bodyA`) or of b (`bodyB`), not just a hand or foot.
  contact(a, b) {
    const pa = a.rag.pos, pb = b.rag.pos, va = a.rag.vel, vb = b.rag.vel;
    const ra = a.rag.radius, rb = b.rag.radius;
    let nx = 0, ny = 0, nz = 0, depth = 0, speed = 0, bodyA = 0, bodyB = 0, hits = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const dx = pb[j * 3] - pa[i * 3], dy = pb[j * 3 + 1] - pa[i * 3 + 1], dz = pb[j * 3 + 2] - pa[i * 3 + 2];
        const r = ra[i] + rb[j];
        if (dx * dx + dy * dy + dz * dz >= r * r) continue;
        const d = Math.hypot(dx, dy, dz) || 1;
        const ux = dx / d, uy = dy / d, uz = dz / d;
        const w = r - d;
        nx += ux * w; ny += uy * w; nz += uz * w;
        depth = Math.max(depth, w);
        const closing = (va[i * 3] - vb[j * 3]) * ux + (va[i * 3 + 1] - vb[j * 3 + 1]) * uy + (va[i * 3 + 2] - vb[j * 3 + 2]) * uz;
        speed = Math.max(speed, closing);
        if (i <= HIPR) bodyA = Math.max(bodyA, closing);
        if (j <= HIPR) bodyB = Math.max(bodyB, closing);
        hits++;
      }
    }
    if (!hits) return null;
    const n = Math.hypot(nx, ny, nz) || 1;
    return { nx: nx / n, ny: ny / n, nz: nz / n, depth, speed, bodyA, bodyB };
  }

  // Bowls a standing frog over: it goes flying, and the frog that hit it loses some of its speed.
  knock(still, mover, nx, ny, nz, speed, onTop) {
    const rng = this.rng;
    const hv = bodyVelocity(mover.rag);
    this.loosen(still);
    still.knockT = 0.4;
    still.hard = speed > 480;
    still.sqV += 2.2;
    let vx, vy, vz;
    if (onTop) {
      // Squashed from above: it crumples out sideways from under the frog that landed on it.
      let dx = still.x - mover.x, dy = still.y - mover.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) { dx /= d; dy /= d; } else { const a = rng.range(0, TAU); dx = Math.cos(a); dy = Math.sin(a); }
      vx = dx * 120 + hv.x * 0.3; vy = dy * 120 + hv.y * 0.3; vz = 90;
      // and the one on top is bounced off the other way.
      if (mover.state === 'air') {
        ragThrow(mover.rag, -dx * 90 + hv.x * 0.5, -dy * 90 + hv.y * 0.5, 230, 4 * (dx >= 0 ? -1 : 1), 0.4);
        mover.sqV += 2;
      }
    } else {
      // Hit from the side: it takes a good share of the other frog's speed.
      const h = Math.hypot(nx, ny) || 1;
      vx = hv.x * 0.52 + (nx / h) * 50; vy = hv.y * 0.52 + (ny / h) * 50;
      vz = clamp(110 + speed * 0.25, 130, 300);
      if (mover.state === 'air') {
        for (let i = 0; i < N; i++) { mover.rag.vel[i * 3] *= 0.55; mover.rag.vel[i * 3 + 1] *= 0.55; }
      }
    }
    const sp = Math.hypot(vx, vy);
    ragThrow(still.rag, vx, vy, vz, clamp(sp * 0.02, 3, 9), 0.2);
    this.emit('knock', {
      id: still.id, by: mover.id, x: (still.x + mover.x) / 2, y: (still.y + mover.y) / 2,
      strength: clamp(speed / 500, 0.3, 1), pitch: still.pitch, onTop,
    });
  }

  // Pushes overlapping body points apart and swaps their speeds along the push, like two
  // squishy balls. Frogs standing about and the frog on the finger are not moved by this.
  resolve(a, b) {
    const aFree = a.state === 'air', bFree = b.state === 'air';
    if (!aFree && !bFree) return;
    const pa = a.rag.pos, pb = b.rag.pos, va = a.rag.vel, vb = b.rag.vel;
    const ra = a.rag.radius, rb = b.rag.radius;
    let bumped = 0;
    for (let i = 0; i < N; i++) {
      const wa = aFree ? INV_MASS[i] / a.size : 0;
      for (let j = 0; j < N; j++) {
        const ia = i * 3, jb = j * 3;
        const dx = pb[jb] - pa[ia], dy = pb[jb + 1] - pa[ia + 1], dz = pb[jb + 2] - pa[ia + 2];
        const r = ra[i] + rb[j];
        if (dx * dx + dy * dy + dz * dz >= r * r) continue;
        const wb = bFree ? INV_MASS[j] / b.size : 0;
        const ws = wa + wb;
        if (ws === 0) continue;
        let d = Math.hypot(dx, dy, dz), ux, uy, uz;
        if (d > 0.01) { ux = dx / d; uy = dy / d; uz = dz / d; } else { ux = 0; uy = 0; uz = 1; d = 0; }
        const corr = (r - d) * 0.8;
        pa[ia] -= ux * corr * wa / ws; pa[ia + 1] -= uy * corr * wa / ws; pa[ia + 2] -= uz * corr * wa / ws;
        pb[jb] += ux * corr * wb / ws; pb[jb + 1] += uy * corr * wb / ws; pb[jb + 2] += uz * corr * wb / ws;
        const vn = (vb[jb] - va[ia]) * ux + (vb[jb + 1] - va[ia + 1]) * uy + (vb[jb + 2] - va[ia + 2]) * uz;
        if (vn < 0) {
          const imp = (-(1 + SQUISH) * vn) / ws;
          va[ia] -= ux * imp * wa; va[ia + 1] -= uy * imp * wa; va[ia + 2] -= uz * imp * wa;
          vb[jb] += ux * imp * wb; vb[jb + 1] += uy * imp * wb; vb[jb + 2] += uz * imp * wb;
          bumped = Math.max(bumped, -vn);
        }
        // Resting on top of the other frog's body.
        if (i <= HIPR && j <= HIPR) { // head, shoulders and hips
          if (uz < -0.5 && aFree) a.propped = b;
          else if (uz > 0.5 && bFree) b.propped = a;
        }
      }
    }
    // Floppy bodies clonking together make a little squeak.
    if (bumped > 220 && a.hitCool <= 0 && b.hitCool <= 0) {
      a.hitCool = b.hitCool = 0.2;
      this.emit('bump', { id: b.id, x: b.x, y: b.y, pitch: (a.pitch + b.pitch) * 0.6 });
    }
  }

  // How much room a frog's body takes up, as a circle on the ground or the water.
  bodyRadius(f) {
    return SPACE * f.size;
  }

  // Frogs going about their day keep out of each other's way: two bodies never pass
  // through each other, on the grass or in the water. A frog that is working gives way
  // less, and one sitting on a lily pad not at all.
  separate() {
    const fs = this.here;
    const give = (f) => (f.state === 'pad' ? 0 : f.state === 'act' ? 0.25 : 1);
    // Every pair is looked at many times a second, so the figures needed are laid out side by
    // side first. (`xs` and `ys` are kept up to date as frogs are moved.)
    const n = fs.length;
    if (!this.near || this.near.length < n * 3) this.near = new Float64Array(n * 3 + 96);
    const q = this.near;
    for (let i = 0; i < n; i++) { const f = fs[i]; q[i * 3] = f.x; q[i * 3 + 1] = f.y; q[i * 3 + 2] = WALKING.has(f.state) ? this.bodyRadius(f) : -1e9; }
    for (let i = 0; i < n; i++) {
      const a = fs[i], ar = q[i * 3 + 2];
      if (ar < 0) continue;
      for (let j = i + 1; j < n; j++) {
        const room = ar + q[j * 3 + 2];
        if (Math.abs(q[j * 3] - q[i * 3]) > room || Math.abs(q[j * 3 + 1] - q[i * 3 + 1]) > room) continue;
        const b = fs[j];
        // Two frogs doing something together (a hug, leapfrog) may come close.
        if (a.state === 'act' && a.act && a.act.type === 'social' && a.act.with === b.id) continue;
        const r = this.bodyRadius(a) + this.bodyRadius(b);
        const dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dx) > r || Math.abs(dy) > r) continue;
        const d = Math.hypot(dx, dy);
        if (d >= r) continue;
        const ga = give(a), gb = give(b);
        if (ga + gb === 0) continue;
        let nx, ny;
        if (d > 0.5) { nx = dx / d; ny = dy / d; } else { const t = (a.id - b.id) * 2.4; nx = Math.cos(t); ny = Math.sin(t); }
        const push = (r - d) * 0.8 / (ga + gb);
        this.shove(a, -nx * push * ga, -ny * push * ga);
        this.shove(b, nx * push * gb, ny * push * gb);
        // A frog on the move steps round the other one rather than pushing it along.
        for (const [m, o, k] of [[a, b, -1], [b, a, 1]]) {
          // k says which way the a-to-b line points from this frog: -1 towards the other, 1 away.
          if (m.state !== 'hop' && m.state !== 'swim') continue;
          const goal = m.state === 'hop' ? m.hop && { x: m.hop.tx - m.hop.sx, y: m.hop.ty - m.hop.sy } : m.swimTarget && { x: m.swimTarget.x - m.x, y: m.swimTarget.y - m.y };
          if (!goal) continue;
          // Heading into the other frog: slide off to whichever side is nearer.
          if ((goal.x * nx + goal.y * ny) * -k <= 0) continue;
          const side = goal.x * ny - goal.y * nx >= 0 ? 1 : -1;
          const slide = (r - d) * 0.35 * (o.state === 'pad' ? 1.5 : 1);
          this.shove(m, ny * side * slide, -nx * side * slide);
        }
        q[i * 3] = a.x; q[i * 3 + 1] = a.y; q[j * 3] = b.x; q[j * 3 + 1] = b.y;
      }
    }
  }

  // Moves a frog that is standing, walking or swimming, without putting it in a wall,
  // off the meadow or (for a swimmer) out of its pond.
  shove(f, dx, dy) {
    if (!dx && !dy) return;
    const { x, y } = this.clampToMeadow({ x: f.x + dx, y: f.y + dy });
    if (f.state === 'swim') {
      if (f.pond && !f.leaving && pondDepth(f.pond, x, y) < 0.04) return;
    } else if (wallAt(this.town, x, y, 8) && !wallAt(this.town, f.x, f.y, 8)) {
      return;
    }
    const mx = x - f.x, my = y - f.y;
    f.x = x; f.y = y;
    if (f.state === 'hop' && f.hop) {
      // Shift the whole hop, or the frog would snap back onto its old line.
      f.hop.sx += mx; f.hop.sy += my; f.hop.tx += mx; f.hop.ty += my;
    }
  }

  // Is a spot already taken by another frog's body?
  crowded(f, x, y) {
    return this.here.some((o) => o !== f && WALKING.has(o.state) && o.state !== 'hop'
      && Math.hypot(o.x - x, o.y - y) < this.bodyRadius(o) + this.bodyRadius(f) * 0.8);
  }
}

// All that is kept of a frog laid to rest or gone for good: who it was, how it looked,
// its family, and how it went. The rest of its record is dropped, so old towns stay small.
function remember(f) {
  const r = (n) => Math.round(n * 100) / 100;
  return {
    id: f.id, name: f.name, hue: r(f.hue), sat: r(f.sat), light: r(f.light), pattern: f.pattern, mark: f.mark && f.mark.map(r), belly: f.belly && f.belly.map(r),
    size: r(f.size), grownSize: r(f.grownSize), x: r(f.x), y: r(f.y), born: r(f.born), traits: [...f.traits],
    parents: [...f.parents], partner: f.partner, kids: [...f.kids], gen: f.gen, rare: f.rare, marsh: f.marsh || undefined, fav: f.fav || undefined, trips: f.trips || undefined,
    dead: { ...f.dead }, grave: f.grave && { ...f.grave }, gone: true,
  };
}

// A building's own record, with its lists copied.
function copyBuilding(b) {
  const c = { ...b, workers: [...b.workers], residents: [...b.residents] };
  if (b.brood) c.brood = b.brood.map((e) => ({ ...e, parents: [...e.parents], kid: { ...e.kid, traits: [...e.kid.traits], mark: [...e.kid.mark], belly: [...e.kid.belly] } }));
  if (b.graves) c.graves = [...b.graves];
  if (b.patients) c.patients = [...b.patients];
  return c;
}

// The states in which a frog is on its feet or swimming, and takes up room.
const WALKING = new Set(['idle', 'hop', 'act', 'dizzy', 'swim', 'pad']);
const SPACE = 14.5; // the radius of a frog's body, before its size

function wrapAngle(a) {
  a %= TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}
