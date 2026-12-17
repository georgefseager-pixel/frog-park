import type { ClipName } from '../config/stages';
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

export class PetBrain {
  x = 0;
  z = 0;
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
    this.z = 0;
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
        return 'walk';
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
    const distance = t.foodDropMin + this.random() * (t.foodDropMax - t.foodDropMin);
    const angle = this.random() * Math.PI * 2;
    this.dropItem('food', this.x + Math.sin(angle) * distance, this.z + Math.cos(angle) * distance);
    return true;
  }

  /** Drops a toy at a point on the floor; the pet chases it. */
  play(x: number, z: number): boolean {
    if (this.state === 'react') return false;
    this.dropItem('toy', x, z);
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
        if (this.walkToward(this.targetX, this.targetZ, speed, t.arriveDistance, dt) || this.timer <= 0) {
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
        if (this.walkToward(item.x, item.z, speed, t.itemReach, dt)) this.startOnItem(item);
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

  private dropItem(kind: ItemKind, x: number, z: number): void {
    // Keep it inside the wander circle, where the pet can reach it.
    const limit = this.tuning.wanderRadius - this.tuning.itemReach;
    const d = Math.hypot(x, z);
    const k = d > limit ? limit / d : 1;
    this.item = { kind, x: x * k, z: z * k, left: 1 };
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

  /** Turns and walks toward a point. Returns true once within `reach` of it. */
  private walkToward(tx: number, tz: number, speed: number, reach: number, dt: number): boolean {
    const dx = tx - this.x;
    const dz = tz - this.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= reach) return true;

    // Turn toward the target, by the shortest way round.
    const wanted = Math.atan2(dx, dz);
    let diff = wanted - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const maxTurn = this.tuning.turnSpeed * dt;
    this.heading += Math.max(-maxTurn, Math.min(maxTurn, diff));

    // Only walk once roughly facing the target, so it turns on the spot first.
    if (Math.abs(diff) < 0.6) {
      const stepLength = Math.min(speed * dt, distance);
      this.x += Math.sin(this.heading) * stepLength;
      this.z += Math.cos(this.heading) * stepLength;
    }

    // Never leave the wander circle.
    const fromSpawn = Math.hypot(this.x, this.z);
    if (fromSpawn > this.tuning.wanderRadius) {
      const k = this.tuning.wanderRadius / fromSpawn;
      this.x *= k;
      this.z *= k;
    }
    return false;
  }
}
