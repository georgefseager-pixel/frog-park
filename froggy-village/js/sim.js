// The rules of the toy: how frogs wander, swim, get carried, fly and land.
// Nothing in here draws or touches the page, so it can run in a test.
import { makeRng, clamp, lerp } from './rng.js';
import {
  BOUNDS, PAD_Z, makeWorld, pondAt, pondDepth, pondAngle, pondEdge, padAt, clampToBounds, groundAt,
} from './world.js';
import {
  GRAVITY, UNIT, TORSO_Z, HEAD, HIPR, makeRag, ragPose, ragStep, ragThrow, ragBounceUp, ragLift, ragFace, torsoFrame, bodyVelocity, INV_MASS, N,
} from './ragdoll.js';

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

const NAMES = [
  'Pip', 'Mabel', 'Bogart', 'Clementine', 'Nub', 'Dottie', 'Gus', 'Wilbur', 'Figgy', 'Mossy',
  'Tater', 'Juniper', 'Bean', 'Pudding', 'Olive', 'Squish', 'Bramble', 'Toffee', 'Noodle',
  'Hazel', 'Pickle', 'Biscuit', 'Fern', 'Wobble', 'Plum', 'Sprout', 'Gilbert', 'Mavis',
];

// The first settlers are all greens and yellows.
const COATS = [
  { h: 104, s: 60, l: 47 }, { h: 128, s: 54, l: 44 }, { h: 86, s: 62, l: 48 },
  { h: 152, s: 52, l: 43 }, { h: 70, s: 68, l: 50 }, { h: 52, s: 86, l: 56 },
];

export class Sim {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.world = makeWorld(makeRng(seed ^ 0x9e3779b9));
    this.frogs = [];
    this.events = [];
    this.time = 0;
    this.held = null;
    this.ground = (x, y) => groundAt(this.world, x, y);
    this.spawnFrogs(6);
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }

  // Hands the queued events to the caller and clears the queue.
  drainEvents() {
    const e = this.events;
    this.events = [];
    return e;
  }

  spawnFrogs(n) {
    const rng = this.rng;
    const names = [...NAMES];
    const coats = [...COATS];
    const pond = this.world.ponds[0];
    for (let i = 0; i < n; i++) {
      const name = names.splice(Math.floor(rng() * names.length), 1)[0];
      const coat = coats.length ? coats.splice(Math.floor(rng() * coats.length), 1)[0] : rng.pick(COATS);
      // They start together on the grass just above the pond, in view when the game opens.
      const spot = clampToBounds({
        x: pond.cx - 115 + (i % 3) * 115 + rng.range(-22, 22),
        y: pond.cy - 425 + Math.floor(i / 3) * 105 + rng.range(-20, 20),
      });
      const dir = rng.range(-0.5, 0.5);
      const f = {
        id: i, name,
        hue: coat.h + rng.range(-5, 5), sat: coat.s, light: coat.l,
        pattern: rng.pick(['plain', 'spots', 'plain', 'freckles']),
        size: rng.range(0.92, 1.1), pitch: rng.range(0.82, 1.25),
        // Where the frog stands, how high its feet are, and which way it faces (0 = towards the camera).
        x: spot.x, y: spot.y, z: 0, dir, dirGoal: dir,
        state: 'idle', t: rng.range(0.3, 2.5),
        hop: null, target: null,
        pond: null, swimTarget: null, swimPause: 0, padGoal: -1, leaving: false, dunk: 0, ripT: 0,
        pad: -1, padZ: 0,
        grip: HEAD, hx: 0, hy: 0, hz: 0,
        vz: 0, limp: 0, airT: 0, restT: 0, hitCool: 0, wallCool: 0, skips: 0, bounces: 0, hard: false, rebV: 0, rebT: 0, knockT: 0, propped: null,
        sit: false, wave: 0,
        sq: 0, sqV: 0, blink: rng.range(1, 4), croakT: 0, joy: 0, tag: 0, age: rng.range(0, 10),
        rag: null,
      };
      f.rag = makeRag(f);
      this.frogs.push(f);
    }
  }

  frogById(id) {
    return this.frogs[id];
  }

  // ---- what the player's finger does ----

  // Take hold of a frog by one of its body points, and carry that point to (x, y, z).
  grab(id, x, y, z, grip = HEAD) {
    const f = this.frogs[id];
    if (!f || this.held) return false;
    this.leavePad(f);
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
    f.hx = clamp(x, BOUNDS.minX, BOUNDS.maxX);
    f.hy = clamp(y, BOUNDS.minY, BOUNDS.maxY);
    if (z !== undefined) f.hz = z;
  }

  // Let go. With `toss`, the frog flies off as a ragdoll at the given ground speed.
  // Without it, the frog drops straight down and lands on its feet.
  release(vx = 0, vy = 0, toss = false) {
    const f = this.held;
    if (!f) return;
    this.held = null;
    f.skips = 0;
    f.bounces = 0;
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
      this.emit('toss', { id: f.id, x: f.x, y: f.y, speed, pitch: f.pitch });
    } else {
      // It comes down under the finger, on the ring, however it was swinging.
      f.state = 'drop';
      f.x = f.hx; f.y = f.hy;
      f.vz = 0;
      f.limp = 0.75;
      f.hard = false;
      this.faceFromBody(f);
      f.dirGoal = this.rng.range(-0.5, 0.5);
      this.emit('drop', { id: f.id });
    }
  }

  // A quick tap: the frog croaks, waves and shows its name.
  poke(id) {
    const f = this.frogs[id];
    if (!f) return;
    f.tag = 2.4;
    f.wave = 1.8;
    f.sqV += 1.6;
    this.croak(f);
  }

  // ---- the simulation tick ----

  update(dt) {
    this.time += dt;
    for (const pad of this.world.pads) {
      pad.bobV += (-90 * pad.bob - 7 * pad.bobV) * dt;
      pad.bob += pad.bobV * dt;
    }
    for (const f of this.frogs) this.updateFrog(f, dt);
    this.collide();
    this.separate(dt);
  }

  updateFrog(f, dt) {
    const rng = this.rng;
    f.age += dt;
    f.blink -= dt;
    if (f.blink < -0.13) f.blink = rng.range(1.4, 5);
    if (f.croakT > 0) f.croakT -= dt;
    if (f.joy > 0) f.joy -= dt;
    if (f.tag > 0) f.tag -= dt;
    if (f.wave > 0) f.wave -= dt;
    if (f.hitCool > 0) f.hitCool -= dt;
    if (f.wallCool > 0) f.wallCool -= dt;
    if (f.knockT > 0) f.knockT -= dt;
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
    }
    if (f.state !== 'held' && f.state !== 'air') ragPose(f, dt);
  }

  decide(f) {
    const rng = this.rng;
    const r = rng();
    f.sit = false;
    if (r < 0.6) {
      this.startWander(f);
    } else if (r < 0.82) {
      this.croak(f);
      f.t = rng.range(1.4, 2.8);
    } else {
      // Sit down for a rest, facing the camera.
      f.dirGoal = rng.range(-0.5, 0.5);
      f.sit = true;
      f.sqV += 1.4;
      f.t = rng.range(2.5, 6);
    }
  }

  croak(f) {
    f.croakT = 0.75;
    this.emit('croak', { id: f.id, x: f.x, y: f.y, pitch: f.pitch });
  }

  startWander(f) {
    const rng = this.rng;
    let target = null;
    if (rng.chance(0.22)) {
      // Frogs like water: sometimes head for a pond.
      const p = rng.chance(0.8) ? this.world.ponds[0] : this.world.ponds[1];
      target = pondEdge(p, rng.range(0, TAU), rng.range(0.2, 0.8));
    } else {
      for (let i = 0; i < 8 && !target; i++) {
        const a = rng.range(0, TAU), d = rng.range(80, 300);
        const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d * 0.8;
        if (x > BOUNDS.minX && x < BOUNDS.maxX && y > BOUNDS.minY && y < BOUNDS.maxY) target = { x, y };
      }
      if (!target) target = { x: lerp(f.x, 500, 0.3), y: lerp(f.y, 900, 0.3) };
    }
    f.target = clampToBounds(target);
    this.nextHop(f);
  }

  nextHop(f, delay) {
    const rng = this.rng;
    const dx = f.target.x - f.x, dy = f.target.y - f.y;
    const d = Math.hypot(dx, dy);
    if (d < 10) {
      // Arrived: turn back to face the camera.
      f.state = 'idle';
      f.t = rng.range(0.8, 3);
      f.dirGoal = rng.range(-0.5, 0.5);
      f.hop = null;
      return;
    }
    const len = Math.min(d, rng.range(46, 66));
    f.hop = {
      sx: f.x, sy: f.y, tx: f.x + (dx / d) * len, ty: f.y + (dy / d) * len,
      t: -(delay ?? rng.range(0.14, 0.34)), dur: 0.34, h: rng.range(20, 30), crouched: false,
    };
    f.dirGoal = Math.atan2(dx, dy);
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
    f.z = 4 * h.h * u * (1 - u);
    if (u >= 1) {
      f.z = 0;
      f.sqV += 2.4;
      const p = pondAt(this.world, f.x, f.y);
      if (p) {
        this.emit('splash', { x: f.x, y: f.y, strength: 0.3, small: true });
        this.enterSwim(f, p, 0);
      } else {
        this.nextHop(f);
      }
    }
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
    f.dirGoal = rng.range(-0.5, 0.5);
  }

  updateSwim(f, dt) {
    const rng = this.rng;
    const p = f.pond;
    if (f.dunk > 0) f.dunk -= dt;
    f.t -= dt;
    f.ripT -= dt;
    if (f.ripT <= 0) {
      this.emit('ripple', { x: f.x, y: f.y, size: 0.55 });
      f.ripT = rng.range(0.8, 1.4);
    }

    if (f.t <= 0 && !f.leaving) {
      // Time to get out: paddle to the nearest bit of shore.
      f.leaving = true;
      f.padGoal = -1;
      let th = pondAngle(p, f.x, f.y);
      if (Math.hypot(f.x - p.cx, f.y - p.cy) < 8) th = rng.range(0, TAU);
      f.swimTarget = pondEdge(p, th, 1.0);
    }

    if (f.leaving && pondDepth(p, f.x, f.y) < 0.05) {
      const out = clampToBounds(pondEdge(p, pondAngle(p, f.x, f.y), 1.3));
      f.leaving = false;
      f.pond = null;
      f.swimTarget = null;
      f.target = out;
      this.emit('shake', { x: f.x, y: f.y });
      this.nextHop(f, 0.12);
      return;
    }

    if (!f.swimTarget) {
      f.swimPause -= dt;
      if (f.swimPause > 0) return;
      const free = this.world.pads.map((pad, i) => (pad.occupant === null ? i : -1)).filter((i) => i >= 0);
      if (p.id === 0 && free.length && rng.chance(0.35)) {
        f.padGoal = rng.pick(free);
        const pad = this.world.pads[f.padGoal];
        f.swimTarget = { x: pad.x, y: pad.y };
      } else {
        f.padGoal = -1;
        f.swimTarget = pondEdge(p, rng.range(0, TAU), rng.range(0.15, 0.75));
      }
    }

    const dx = f.swimTarget.x - f.x, dy = f.swimTarget.y - f.y;
    const d = Math.hypot(dx, dy);
    const speed = f.leaving ? 48 : 27;
    if (d > 5) {
      f.x += (dx / d) * speed * dt;
      f.y += (dy / d) * speed * dt;
      f.dirGoal = Math.atan2(dx, dy);
    } else if (f.padGoal >= 0) {
      const pad = this.world.pads[f.padGoal];
      if (pad.occupant === null) this.mountPad(f, f.padGoal, 1.2);
      else { f.padGoal = -1; f.swimTarget = null; }
    } else if (!f.leaving) {
      f.swimTarget = null;
      f.swimPause = rng.range(0.6, 2.4);
      f.dirGoal = rng.range(-0.5, 0.5);
    }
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
  }

  leavePad(f) {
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
    f.t -= dt;
    if (rng.chance(dt * 0.14) && f.croakT <= 0) this.croak(f);
    if (f.t <= 0) {
      const side = rng.chance(0.5) ? 1 : -1;
      this.leavePad(f);
      f.x += side * (pad.r + 8);
      this.emit('splash', { x: f.x, y: f.y, strength: 0.3, small: true });
      this.enterSwim(f, this.world.ponds[0], 0.25);
    }
  }

  // Keeps the frog's standing spot under the middle of its ragdoll body.
  syncRoot(f) {
    const t = torsoFrame(f.rag.pos);
    f.x = clamp(t.cx, BOUNDS.minX, BOUNDS.maxX);
    f.y = clamp(t.cy, BOUNDS.minY, BOUNDS.maxY);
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
      pin: { i: f.grip, x: f.hx, y: f.hy, z: f.hz }, ground: this.ground, bounds: BOUNDS, drag: f.airT < 0.35 ? 0.86 : 0.985,
    });
    this.syncRoot(f);
    f.tag = 0.6;
  }

  updateAir(f, dt) {
    const fall = -bodyVelocity(f.rag).z; // how fast the body as a whole is coming down
    const res = ragStep(f.rag, dt, { ground: this.ground, bounds: BOUNDS });
    const t = this.syncRoot(f);
    f.airT += dt;
    const v = bodyVelocity(f.rag);
    const speed = Math.hypot(v.x, v.y);

    // Hitting the water.
    const pond = pondAt(this.world, t.cx, t.cy);
    if (pond && t.cz < 10 && v.z < 0) {
      const impact = -v.z;
      const pi = pond.id === 0 ? padAt(this.world, t.cx, t.cy, 0.95) : -1;
      if (pi >= 0 && this.world.pads[pi].occupant === null && speed < 260) {
        this.mountPad(f, pi, clamp(impact * 0.004, 0.6, 3));
        f.limp = 0.6;
        f.sqV += impact * 0.004;
        f.joy = 2;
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
      this.emit('joy', { id: f.id });
      this.faceFromBody(f);
      this.enterSwim(f, pond, 0.5);
      f.limp = 0.5;
      return;
    }

    if (res.wall && f.wallCool <= 0) {
      f.wallCool = 0.3;
      this.emit('bonk', { x: f.x, y: f.y, z: t.cz });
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
    this.faceFromBody(f);
    f.dirGoal = rng.range(-0.5, 0.5);
    f.limp = 1;
    if (f.hard) {
      f.state = 'dizzy';
      f.t = 1.9;
      this.emit('dizzy', { id: f.id, x: f.x, y: f.y });
    } else {
      f.state = 'idle';
      f.t = rng.range(1, 1.8);
      f.joy = 1.3;
    }
  }

  // A gentle drop: falls straight down and lands on its feet.
  updateDrop(f, dt) {
    f.vz -= GRAVITY * dt;
    f.z += f.vz * dt;
    if (f.z > 0) return;
    f.z = 0;
    const pond = pondAt(this.world, f.x, f.y);
    if (pond) {
      const pi = pond.id === 0 ? padAt(this.world, f.x, f.y, 0.95) : -1;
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
  }

  // ---- frogs bumping into each other ----

  // Which frogs have bodies out on the meadow that others can hit.
  // Swimmers are low in the water and out of the way.
  touchable(f) {
    return f.state !== 'swim';
  }

  // A frog that is a loose ragdoll, flying, flopping or dangling from the finger.
  loose(f) {
    return f.state === 'air' || f.state === 'held';
  }

  // Turns a frog that was standing about (or dropping) into a tumbling ragdoll.
  loosen(f) {
    this.leavePad(f);
    f.state = 'air';
    f.hop = null; f.target = null;
    f.pond = null; f.swimTarget = null; f.leaving = false; f.dunk = 0; f.padGoal = -1;
    f.airT = 0; f.restT = 0; f.hitCool = 0.12; f.wallCool = 0;
    f.skips = 0; f.bounces = 0; f.hard = false; f.rebT = 0;
    f.limp = 0; f.sit = false; f.wave = 0;
  }

  collide() {
    const fs = this.frogs;
    for (const f of fs) f.propped = null;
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
            still.x = clamp(still.x + (nx / h) * push, BOUNDS.minX, BOUNDS.maxX);
            still.y = clamp(still.y + (ny / h) * push, BOUNDS.minY, BOUNDS.maxY);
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

  // Frogs standing on top of each other shuffle apart.
  separate(dt) {
    const fs = this.frogs;
    for (let i = 0; i < fs.length; i++) {
      const a = fs[i];
      if (a.state !== 'idle' && a.state !== 'dizzy') continue;
      for (let j = i + 1; j < fs.length; j++) {
        const b = fs[j];
        if (b.state !== 'idle' && b.state !== 'dizzy') continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 34) continue;
        const nx = d > 0.5 ? dx / d : 1, ny = d > 0.5 ? dy / d : 0;
        const push = 26 * dt;
        a.x = clamp(a.x - nx * push, BOUNDS.minX, BOUNDS.maxX);
        a.y = clamp(a.y - ny * push, BOUNDS.minY, BOUNDS.maxY);
        b.x = clamp(b.x + nx * push, BOUNDS.minX, BOUNDS.maxX);
        b.y = clamp(b.y + ny * push, BOUNDS.minY, BOUNDS.maxY);
      }
    }
  }
}

function wrapAngle(a) {
  a %= TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}
