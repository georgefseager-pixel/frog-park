import type { ClipName } from '../config/stages';
import type { Terrain } from './terrain';
import { changeNeed, decayWhileAway, decayWhileOpen, type Mood, moodOf, type Needs, type NeedsTuning } from './needs';

/**
 * The pet's mind. Pure logic: no rendering, no browser APIs, no clock.
 * Positions are in metres on the floor, relative to the spawn point (0, 0).
 * Heading is in radians; heading 0 faces +Z, and forward is (sin h, cos h).
 */
export type BrainStateName = 'idle' | 'wander' | 'seek' | 'react' | 'sleep';
export type ItemKind = 'food' | 'toy';

export interface BrainTuning extends NeedsTuning {
  wanderRadius: number;
  walkSpeed: number;
  turnSpeed: number;
  idleMin: number;
  idleMax: number;
  arriveDistance: number;
  wanderTimeout: number;
  maxStep: number;
  stepHeight: number;
  maxClimb: number;
  maxDrop: number;
  hopLength: number;
  edgePause: number;
  startingNeeds: Needs;
  sulkySpeedFactor: number;
  sulkyRestFactor: number;
  happyHopChance: number;
  feedGain: number;
  playGain: number;
  playEnergyCost: number;
  petGain: number;
  eatSeconds: number;
  playSeconds: number;
  petSeconds: number;
  foodDropMin: number;
  foodDropMax: number;
  chaseSpeedFactor: number;
  itemReach: number;
  seekTimeout: number;
  carePoints: { feed: number; play: number; pet: number };
  carePassiveAbove: number;
  carePassivePerHour: number;
  sleepBelow: number;
  wakeAbove: number;
}

/** Food or a toy lying on the floor. `left` runs from 1 (untouched) to 0 (finished). */
export interface Item {
  kind: ItemKind;
  x: number;
  /** Height of the surface it lies on. */
  y: number;
  z: number;
  left: number;
}

interface Reaction {
  clip: ClipName;
  total: number;
  remaining: number;
  /** Runs when the reaction finishes. */
  done?: () => void;
}

/** A hop between two surfaces of different heights, after a short pause at the edge. */
interface Hop {
  fromX: number;
  fromY: number;
  fromZ: number;
  toX: number;
  toY: number;
  toZ: number;
  wait: number;
  progress: number;
  duration: number;
}

type Walk = 'moving' | 'arrived' | 'blocked';

export class PetBrain {
  x = 0;
  /** Height of the pet's feet above the spawn point's surface. Only changes when surfaces are known. */
  y = 0;
  z = 0;
  /** Extra height from the arc of a hop, for the view to place the shadow. */
  lift = 0;
  /** Known surfaces around the pet, or null to treat the world as one flat floor. */
  terrain: Terrain | null = null;
  heading = 0;
  state: BrainStateName = 'idle';
  needs: Needs;
  carePoints = 0;
  item: Item | null = null;
  /**
   * What the current growth stage has unlocked (from stages.json). Known names:
   * "chase" runs to toys instead of walking; "happyHop" hops for joy when in a good mood.
   * Names the brain does not know are ignored.
   */
  behaviours: ReadonlySet<string> = new Set();

  private timer = 0;
  private targetX = 0;
  private targetZ = 0;
  private reaction: Reaction | null = null;
  private hop: Hop | null = null;

  constructor(
    private readonly tuning: BrainTuning,
    private readonly random: () => number = Math.random,
  ) {
    this.needs = { ...tuning.startingNeeds };
    this.reset(0);
  }

  /** Puts the pet back on its spawn point, facing the given way. Needs are kept. */
  reset(heading: number): void {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.lift = 0;
    this.hop = null;
    this.heading = heading;
    this.item = null;
    this.reaction = null;
    this.enterIdle();
  }

  get mood(): Mood {
    return moodOf(this.needs, this.tuning);
  }

  /** The animation that matches what the pet is doing. */
  get clip(): ClipName {
    switch (this.state) {
      case 'wander':
      case 'seek':
        return this.hop ? 'idle' : 'walk'; // a hop has its own movement
      case 'react':
        return this.reaction?.clip ?? 'idle';
      case 'sleep':
        return 'sleep';
      default:
        return this.mood === 'sulky' ? 'sad' : 'idle';
    }
  }

  // ---- Care actions. Each returns false if the pet is too busy to notice. ----

  /** Drops food near the pet; it walks over and eats. */
  feed(): boolean {
    if (this.state === 'react') return false;
    const t = this.tuning;
    // Try a few spots, so the food lands on a surface the pet can get to.
    for (let attempt = 0; attempt < 8; attempt++) {
      const distance = t.foodDropMin + this.random() * (t.foodDropMax - t.foodDropMin);
      const angle = this.random() * Math.PI * 2;
      const fx = this.x + Math.sin(angle) * distance;
      const fz = this.z + Math.cos(angle) * distance;
      const surface = this.terrain?.heightAt(fx, fz, this.y + t.stepHeight);
      if (!this.terrain || this.standingOn() === null || (surface != null && this.y - surface <= t.stepHeight)) {
        this.dropItem('food', fx, fz, this.y);
        return true;
      }
    }
    this.dropItem('food', this.x, this.z, this.y); // nowhere better: right at its feet
    return true;
  }

  /** Drops a toy at a point on the floor (y is the height of the surface there); the pet chases it. */
  play(x: number, z: number, y = this.y): boolean {
    if (this.state === 'react') return false;
    this.dropItem('toy', x, z, y);
    return true;
  }

  /** A stroke or a cuddle. */
  pet(): boolean {
    if (this.state === 'react') return false;
    this.item = null;
    changeNeed(this.needs, 'affection', this.tuning.petGain);
    this.carePoints += this.tuning.carePoints.pet;
    this.react('happy', this.tuning.petSeconds);
    return true;
  }

  /** A little celebration, for example after growing. */
  celebrate(seconds: number): void {
    this.item = null;
    this.react('happy', seconds);
  }

  /** Back to a newborn's needs and no care points. */
  resetAll(): void {
    this.needs = { ...this.tuning.startingNeeds };
    this.carePoints = 0;
    this.reset(this.heading);
  }

  /** The game was closed for this long. Needs fall gently and the pet naps. */
  applyAway(seconds: number): void {
    decayWhileAway(this.needs, seconds, this.tuning);
  }

  update(dtSeconds: number): void {
    let remaining = Math.max(0, dtSeconds);
    // Long gaps are processed in small steps so the pet cannot overshoot.
    while (remaining > 0) {
      const dt = Math.min(remaining, this.tuning.maxStep);
      remaining -= dt;
      decayWhileOpen(this.needs, dt, this.state === 'sleep', this.tuning);
      // Keeping every need satisfied slowly earns care points too.
      if (Math.min(...Object.values(this.needs)) >= this.tuning.carePassiveAbove) {
        this.carePoints += (this.tuning.carePassivePerHour * dt) / 3600;
      }
      this.step(dt);
    }
  }

  private step(dt: number): void {
    const t = this.tuning;
    this.timer -= dt;
    if (this.hop) {
      this.advanceHop(this.hop, dt);
      return;
    }
    switch (this.state) {
      case 'idle':
        if (this.timer > 0) break;
        if (this.needs.energy < t.sleepBelow) this.state = 'sleep';
        else if (this.behaviours.has('happyHop') && this.mood === 'happy' && this.random() < t.happyHopChance) {
          this.react('happy', 1.2);
        }
        else this.enterWander();
        break;

      case 'wander': {
        const speed = t.walkSpeed * (this.mood === 'sulky' ? t.sulkySpeedFactor : 1);
        // Arrived, reached an edge it cannot cross, or took too long: rest.
        if (this.walkToward(this.targetX, this.targetZ, speed, t.arriveDistance, dt) !== 'moving' || this.timer <= 0) {
          this.enterIdle();
        }
        break;
      }

      case 'seek': {
        const item = this.item;
        if (!item || this.timer <= 0) {
          this.item = null;
          this.enterIdle();
          break;
        }
        const chases = item.kind === 'toy' && this.behaviours.has('chase');
        const speed = t.walkSpeed * (chases ? t.chaseSpeedFactor : 1);
        const walk = this.walkToward(item.x, item.z, speed, t.itemReach, dt);
        if (walk === 'arrived') this.startOnItem(item);
        else if (walk === 'blocked') {
          // It cannot get there (too high, too far down, or unknown ground): give up.
          this.item = null;
          this.enterIdle();
        }
        break;
      }

      case 'react': {
        const r = this.reaction;
        if (!r) {
          this.enterIdle();
          break;
        }
        r.remaining -= dt;
        if (this.item) this.item.left = Math.max(0, r.remaining / r.total);
        if (r.remaining <= 0) {
          this.reaction = null;
          r.done?.();
          this.enterIdle();
        }
        break;
      }

      case 'sleep':
        if (this.needs.energy >= t.wakeAbove) this.enterIdle();
        break;
    }
  }

  private dropItem(kind: ItemKind, x: number, z: number, y: number): void {
    // Keep it inside the wander circle, where the pet can reach it.
    const limit = this.tuning.wanderRadius - this.tuning.itemReach;
    const d = Math.hypot(x, z);
    const k = d > limit ? limit / d : 1;
    this.item = { kind, x: x * k, y, z: z * k, left: 1 };
    this.state = 'seek'; // this also wakes a sleeping pet
    this.timer = this.tuning.seekTimeout;
  }

  private startOnItem(item: Item): void {
    const t = this.tuning;
    if (item.kind === 'food') {
      this.react('eat', t.eatSeconds, () => {
        changeNeed(this.needs, 'hunger', t.feedGain);
        this.carePoints += t.carePoints.feed;
        this.item = null;
      });
    } else {
      this.react('play', t.playSeconds, () => {
        changeNeed(this.needs, 'fun', t.playGain);
        changeNeed(this.needs, 'energy', -t.playEnergyCost);
        this.carePoints += t.carePoints.play;
        this.item = null;
      });
    }
  }

  private react(clip: ClipName, seconds: number, done?: () => void): void {
    this.reaction = { clip, total: seconds, remaining: seconds, done };
    this.state = 'react';
  }

  private enterIdle(): void {
    const { idleMin, idleMax, sulkyRestFactor } = this.tuning;
    this.state = 'idle';
    this.timer = (idleMin + this.random() * (idleMax - idleMin)) * (this.mood === 'sulky' ? sulkyRestFactor : 1);
  }

  private enterWander(): void {
    // A uniformly random point inside the wander circle.
    const r = Math.sqrt(this.random()) * this.tuning.wanderRadius;
    const a = this.random() * Math.PI * 2;
    this.targetX = Math.sin(a) * r;
    this.targetZ = Math.cos(a) * r;
    this.state = 'wander';
    this.timer = this.tuning.wanderTimeout;
  }

  /** The height of the known surface the pet is standing on, or null if none is known here. */
  private standingOn(): number | null {
    return this.terrain?.heightAt(this.x, this.z, this.y + this.tuning.stepHeight) ?? null;
  }

  /** Turns and walks toward a point, hopping between surfaces where it must. */
  private walkToward(tx: number, tz: number, speed: number, reach: number, dt: number): Walk {
    const dx = tx - this.x;
    const dz = tz - this.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= reach) return 'arrived';

    // Turn toward the target, by the shortest way round.
    const wanted = Math.atan2(dx, dz);
    let diff = wanted - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const maxTurn = this.tuning.turnSpeed * dt;
    this.heading += Math.max(-maxTurn, Math.min(maxTurn, diff));

    // Only walk once roughly facing the target, so it turns on the spot first.
    if (Math.abs(diff) >= 0.6) return 'moving';
    const stepLength = Math.min(speed * dt, distance);
    let nx = this.x + Math.sin(this.heading) * stepLength;
    let nz = this.z + Math.cos(this.heading) * stepLength;

    // Never leave the wander circle.
    const radius = this.tuning.wanderRadius;
    const fromSpawn = Math.hypot(nx, nz);
    if (fromSpawn > radius) {
      nx *= radius / fromSpawn;
      nz *= radius / fromSpawn;
    }
    return this.moveTo(nx, nz);
  }

  /** Takes one step, respecting the surfaces the phone has found. */
  private moveTo(nx: number, nz: number): Walk {
    const t = this.tuning;
    const terrain = this.terrain;
    // With no known surface underfoot, the world is one flat floor (as on phones without plane detection).
    if (!terrain || this.standingOn() === null) {
      this.x = nx;
      this.z = nz;
      return 'moving';
    }

    const ahead = terrain.heightAt(nx, nz, this.y + t.maxClimb);
    if (ahead !== null && Math.abs(ahead - this.y) <= t.stepHeight) {
      this.x = nx;
      this.y = ahead;
      this.z = nz;
      return 'moving';
    }

    // An edge or a step. Look a hop's length ahead for somewhere to land.
    const lx = this.x + Math.sin(this.heading) * t.hopLength;
    const lz = this.z + Math.cos(this.heading) * t.hopLength;
    const landing = terrain.heightAt(lx, lz, this.y + t.maxClimb);
    if (landing === null || this.y - landing > t.maxDrop || Math.hypot(lx, lz) > t.wanderRadius) {
      return 'blocked'; // nothing known out there, or too far down
    }
    const height = Math.abs(landing - this.y);
    this.hop = {
      fromX: this.x,
      fromY: this.y,
      fromZ: this.z,
      toX: lx,
      toY: landing,
      toZ: lz,
      wait: t.edgePause,
      progress: 0,
      duration: 0.3 + 0.3 * Math.sqrt(height),
    };
    return 'moving';
  }

  private advanceHop(hop: Hop, dt: number): void {
    if (hop.wait > 0) {
      hop.wait -= dt; // a moment at the edge before it goes
      return;
    }
    hop.progress = Math.min(1, hop.progress + dt / hop.duration);
    const k = hop.progress;
    const arc = 0.05 + 0.25 * Math.abs(hop.toY - hop.fromY);
    this.x = hop.fromX + (hop.toX - hop.fromX) * k;
    this.z = hop.fromZ + (hop.toZ - hop.fromZ) * k;
    this.y = hop.fromY + (hop.toY - hop.fromY) * k;
    this.lift = arc * 4 * k * (1 - k);
    if (k >= 1) {
      this.y = hop.toY;
      this.lift = 0;
      this.hop = null;
    }
  }
}
