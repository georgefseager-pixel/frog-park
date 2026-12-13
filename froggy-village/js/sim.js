// The rules of the toy: how frogs wander, swim, get carried, fly and land.
// Nothing in here draws or touches the page, so it can run in a test.
import { makeRng, clamp, lerp } from './rng.js';
import {
  BOUNDS, makeWorld, pondAt, pondDepth, pondAngle, pondEdge, padAt, clampToBounds,
} from './world.js';

const GRAVITY = 1900;
const TOSS_SCALE = 0.8;
const TOSS_MAX = 1150;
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
        x: pond.cx - 150 + (i % 3) * 150 + rng.range(-30, 30),
        y: pond.cy - 425 + Math.floor(i / 3) * 105 + rng.range(-20, 20),
      });
      this.frogs.push({
        id: i, name,
        hue: coat.h + rng.range(-5, 5), sat: coat.s, light: coat.l,
        pattern: rng.pick(['plain', 'spots', 'plain', 'freckles']),
        size: rng.range(0.92, 1.1), pitch: rng.range(0.82, 1.25),
        x: spot.x, y: spot.y, z: 0, vx: 0, vy: 0, vz: 0,
        face: rng.chance(0.5) ? 1 : -1,
        state: 'idle', t: rng.range(0.3, 2.5),
        hop: null, target: null,
        pond: null, swimTarget: null, swimPause: 0, padGoal: -1, leaving: false, dunk: 0, ripT: 0,
        pad: -1,
        rot: 0, spin: 0, skips: 0, bounces: 0, gentle: false, hard: false,
        hx: 0, hy: 0, hvx: 0, hvy: 0, lift: 0, theta: 0, thetaV: 0, phi: 0, phiV: 0,
        sit: false, wave: 0,
        sq: 0, sqV: 0, blink: rng.range(1, 4), croakT: 0, joy: 0, tag: 0, age: rng.range(0, 10),
      });
    }
  }

  frogById(id) {
    return this.frogs[id];
  }

  // ---- what the player's finger does ----

  grab(id, x, y, lift) {
    const f = this.frogs[id];
    if (!f || this.held) return false;
    this.leavePad(f);
    f.state = 'held';
    f.hx = x; f.hy = y; f.lift = lift;
    f.hvx = f.hvy = 0;
    f.theta = f.thetaV = f.phi = f.phiV = 0;
    f.vx = f.vy = f.vz = 0;
    f.spin = 0;
    f.rot = wrapAngle(f.rot);
    f.hop = null; f.target = null;
    f.pond = null; f.swimTarget = null; f.leaving = false; f.dunk = 0; f.padGoal = -1;
    f.sqV -= 2.2; // stretch as it is plucked up
    this.held = f;
    this.emit('pickup', { id, x: f.x, y: f.y, pitch: f.pitch });
    return true;
  }

  moveHeld(x, y) {
    const f = this.held;
    if (!f) return;
    f.hx = clamp(x, BOUNDS.minX, BOUNDS.maxX);
    f.hy = clamp(y, BOUNDS.minY, BOUNDS.maxY);
  }

  // Let go. With `toss`, the frog flies off at the given ground speed.
  release(vx = 0, vy = 0, toss = false) {
    const f = this.held;
    if (!f) return;
    this.held = null;
    f.state = 'air';
    f.skips = 0;
    f.bounces = 0;
    if (toss) {
      // The frog leaves a little slower than the finger, so a flick stays on the meadow.
      vx *= TOSS_SCALE; vy *= TOSS_SCALE;
      let speed = Math.hypot(vx, vy);
      if (speed > TOSS_MAX) { vx *= TOSS_MAX / speed; vy *= TOSS_MAX / speed; speed = TOSS_MAX; }
      f.vx = vx; f.vy = vy;
      f.vz = clamp(240 + speed * 0.42 + Math.max(0, -vy) * 0.1, 300, 780);
      f.spin = (vx >= 0 ? 1 : -1) * clamp(speed * 0.012, 3, 14);
      f.gentle = false;
      f.hard = speed > 940;
      if (Math.abs(vx) > 20) f.face = vx > 0 ? 1 : -1;
      this.emit('toss', { id: f.id, x: f.x, y: f.y, speed, pitch: f.pitch });
    } else {
      f.vx = f.vy = f.vz = 0;
      f.spin = 0;
      f.gentle = true;
      f.hard = false;
      this.emit('drop', { id: f.id });
    }
  }

  // A quick tap: the frog croaks and shows its name.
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
    if (f.state !== 'idle') f.sit = false;

    // Jelly wobble: `sq` above zero is squashed flat, below zero is stretched tall.
    f.sqV += (-300 * f.sq - 15 * f.sqV) * dt;
    f.sq = clamp(f.sq + f.sqV * dt, -0.32, 0.45);

    if (f.state !== 'air') f.rot *= Math.exp(-dt * 11);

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
      case 'held': this.updateHeld(f, dt); break;
      case 'air': this.updateAir(f, dt); break;
      case 'dizzy':
        f.t -= dt;
        if (f.t <= 0) { f.state = 'idle'; f.t = rng.range(0.6, 1.6); }
        break;
    }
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
      // Sit down for a rest.
      f.face = rng.chance(0.5) ? 1 : -1;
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
      f.state = 'idle';
      f.t = rng.range(0.8, 3);
      f.hop = null;
      return;
    }
    const len = Math.min(d, rng.range(46, 66));
    f.hop = {
      sx: f.x, sy: f.y, tx: f.x + (dx / d) * len, ty: f.y + (dy / d) * len,
      t: -(delay ?? rng.range(0.14, 0.34)), dur: 0.34, h: rng.range(20, 30), crouched: false,
    };
    if (Math.abs(dx) > 4) f.face = dx > 0 ? 1 : -1;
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
    f.vx = f.vy = f.vz = 0;
    f.t = rng.range(6, 14);
    f.swimTarget = null;
    f.swimPause = rng.range(0.3, 1.2);
    f.padGoal = -1;
    f.leaving = false;
    f.dunk = dunk;
    f.ripT = 0.4;
    f.hop = null;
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
      if (Math.abs(dx) > 3) f.face = dx > 0 ? 1 : -1;
    } else if (f.padGoal >= 0) {
      const pad = this.world.pads[f.padGoal];
      if (pad.occupant === null) this.mountPad(f, f.padGoal, 1.2);
      else { f.padGoal = -1; f.swimTarget = null; }
    } else if (!f.leaving) {
      f.swimTarget = null;
      f.swimPause = rng.range(0.6, 2.4);
    }
  }

  mountPad(f, i, kick) {
    const pad = this.world.pads[i];
    pad.occupant = f.id;
    pad.bobV += kick;
    f.state = 'pad';
    f.pad = i;
    f.pond = null;
    f.swimTarget = null;
    f.padGoal = -1;
    f.x = pad.x; f.y = pad.y; f.z = 0;
    f.vx = f.vy = f.vz = 0;
    f.t = this.rng.range(6, 13);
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
    f.t -= dt;
    if (rng.chance(dt * 0.14) && f.croakT <= 0) this.croak(f);
    if (f.t <= 0) {
      const side = rng.chance(0.5) ? 1 : -1;
      this.leavePad(f);
      f.x += side * (pad.r + 8);
      f.face = side;
      this.emit('splash', { x: f.x, y: f.y, strength: 0.3, small: true });
      this.enterSwim(f, this.world.ponds[0], 0.25);
    }
  }

  updateHeld(f, dt) {
    // Follow the finger, and rise to the carrying height.
    const k = Math.min(1, dt * 26);
    const nx = f.x + (f.hx - f.x) * k, ny = f.y + (f.hy - f.y) * k;
    const vx = (nx - f.x) / dt, vy = (ny - f.y) / dt;
    f.x = nx; f.y = ny;
    f.z += (f.lift - f.z) * Math.min(1, dt * 16);

    // The body and legs swing like pendulums driven by how the hand accelerates.
    const ax = (vx - f.hvx) / dt;
    f.hvx += (vx - f.hvx) * 0.35;
    f.hvy += (vy - f.hvy) * 0.35;
    const drive = clamp(ax, -9000, 9000) * 0.35;
    f.thetaV += (-46 * Math.sin(f.theta) - (drive / 46) * Math.cos(f.theta) - 4.2 * f.thetaV) * dt;
    f.theta = clamp(f.theta + f.thetaV * dt, -1.1, 1.1);
    f.phiV += (-30 * Math.sin(f.phi) - (drive / 30) * Math.cos(f.phi) - 2.6 * f.phiV) * dt;
    f.phi = clamp(f.phi + f.phiV * dt, -1.3, 1.3);
    if (Math.abs(f.hvx) > 60) f.face = f.hvx > 0 ? 1 : -1;
    f.tag = 0.6;
  }

  updateAir(f, dt) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    f.vz -= GRAVITY * dt;
    f.rot += f.spin * dt;

    // The bushes round the meadow bounce frogs back in.
    let bonk = false;
    if (f.x < BOUNDS.minX) { f.x = BOUNDS.minX; f.vx = Math.abs(f.vx) * 0.55; bonk = true; }
    if (f.x > BOUNDS.maxX) { f.x = BOUNDS.maxX; f.vx = -Math.abs(f.vx) * 0.55; bonk = true; }
    if (f.y < BOUNDS.minY) { f.y = BOUNDS.minY; f.vy = Math.abs(f.vy) * 0.55; bonk = true; }
    if (f.y > BOUNDS.maxY) { f.y = BOUNDS.maxY; f.vy = -Math.abs(f.vy) * 0.55; bonk = true; }
    if (bonk) {
      f.spin = -f.spin * 0.7;
      this.emit('bonk', { x: f.x, y: f.y, z: f.z });
    }

    if (f.z <= 0 && f.vz < 0) this.land(f);
  }

  land(f) {
    const rng = this.rng;
    const impact = -f.vz;
    const speed = Math.hypot(f.vx, f.vy);
    f.z = 0;

    const pond = pondAt(this.world, f.x, f.y);
    if (pond) {
      const pi = pond.id === 0 ? padAt(this.world, f.x, f.y, 0.95) : -1;
      if (pi >= 0 && this.world.pads[pi].occupant === null && speed < 430) {
        // A lily pad landing.
        f.rot = wrapAngle(f.rot);
        f.spin = 0;
        this.mountPad(f, pi, clamp(impact * 0.004, 0.6, 3));
        f.sqV += impact * 0.005;
        if (!f.gentle) {
          f.joy = 2;
          this.emit('padland', { id: f.id, x: f.x, y: f.y });
        }
        return;
      }
      if (!f.gentle && speed > 600 && f.skips < 3) {
        // Fast and flat: skip across the water like a stone.
        f.skips++;
        f.vz = impact * 0.32 + 130;
        f.vx *= 0.72; f.vy *= 0.72;
        this.emit('skip', { x: f.x, y: f.y, strength: clamp(impact / 700, 0.3, 0.8) });
        return;
      }
      f.rot = wrapAngle(f.rot);
      f.spin = 0;
      this.emit('splash', {
        id: f.id, x: f.x, y: f.y, strength: f.gentle ? 0.4 : clamp(impact / 620, 0.5, 1.3), small: f.gentle,
      });
      if (!f.gentle) {
        f.joy = 2;
        this.emit('joy', { id: f.id });
      }
      this.enterSwim(f, pond, f.gentle ? 0.2 : 0.5);
      return;
    }

    // Landing on a frog on the grass pops it into the air.
    for (const o of this.frogs) {
      if (o === f || (o.state !== 'idle' && o.state !== 'hop' && o.state !== 'dizzy')) continue;
      const dx = o.x - f.x, dy = o.y - f.y;
      const d = Math.hypot(dx, dy);
      if (d > 38 || impact < 200) continue;
      const nx = d > 1 ? dx / d : rng.chance(0.5) ? 1 : -1, ny = d > 1 ? dy / d : 0;
      o.state = 'air';
      o.hop = null; o.target = null;
      o.vx = nx * 150 + f.vx * 0.3; o.vy = ny * 110 + f.vy * 0.3;
      o.vz = 340 + impact * 0.18;
      o.spin = (nx >= 0 ? 1 : -1) * 7;
      o.gentle = false; o.hard = false; o.skips = 0; o.bounces = 1;
      o.sqV += 3;
      this.emit('bump', { id: o.id, x: o.x, y: o.y, pitch: o.pitch });
    }

    const settles = impact < 175 || (f.gentle && f.bounces >= 1) || f.bounces >= 4;
    if (settles) {
      f.vx = f.vy = f.vz = 0;
      f.spin = 0;
      f.rot = wrapAngle(f.rot);
      f.sqV += clamp(impact * 0.012, 1.2, 4);
      if (f.hard) {
        f.state = 'dizzy';
        f.t = 1.9;
        this.emit('dizzy', { id: f.id, x: f.x, y: f.y });
      } else {
        f.state = 'idle';
        f.t = rng.range(0.8, 1.5);
        if (!f.gentle) f.joy = 1.1;
      }
      if (f.gentle) this.emit('thud', { x: f.x, y: f.y, strength: 0.25 });
      return;
    }
    f.bounces++;
    f.vz = impact * (f.gentle ? 0.22 : 0.46);
    f.vx *= 0.6; f.vy *= 0.6;
    f.spin *= 0.55;
    f.sqV += clamp(impact * 0.009, 1, 6);
    this.emit('bounce', {
      id: f.id, x: f.x, y: f.y, n: f.bounces,
      strength: clamp(impact / 800, 0.2, 1) * (f.gentle ? 0.4 : 1),
    });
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
        if (d > 30) continue;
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
