import type { ClipName } from '../config/stages';

/**
 * The pet's mind. Pure logic: no rendering, no browser APIs.
 * Positions are in metres on the floor, relative to the spawn point (0, 0).
 * Heading is in radians; heading 0 faces +Z, and forward is (sin h, cos h).
 */
export type BrainStateName = 'idle' | 'wander' | 'seek' | 'react' | 'sleep';

export interface BrainTuning {
  wanderRadius: number;
  walkSpeed: number;
  turnSpeed: number;
  idleMin: number;
  idleMax: number;
  arriveDistance: number;
  wanderTimeout: number;
  maxStep: number;
}

export class PetBrain {
  x = 0;
  z = 0;
  heading = 0;
  state: BrainStateName = 'idle';

  private timer = 0;
  private targetX = 0;
  private targetZ = 0;

  constructor(
    private readonly tuning: BrainTuning,
    private readonly random: () => number = Math.random,
  ) {
    this.reset(0);
  }

  /** Puts the pet back on its spawn point, facing the given way. */
  reset(heading: number): void {
    this.x = 0;
    this.z = 0;
    this.heading = heading;
    this.enterIdle();
  }

  /** The animation that matches what the pet is doing. */
  get clip(): ClipName {
    return this.state === 'wander' ? 'walk' : 'idle';
  }

  update(dtSeconds: number): void {
    let remaining = Math.max(0, dtSeconds);
    // Long gaps are processed in small steps so the pet cannot overshoot.
    while (remaining > 0) {
      const dt = Math.min(remaining, this.tuning.maxStep);
      remaining -= dt;
      this.step(dt);
    }
  }

  private step(dt: number): void {
    this.timer -= dt;
    if (this.state === 'wander') {
      this.walkTowardTarget(dt);
      if (this.timer <= 0) this.enterIdle();
    } else if (this.timer <= 0) {
      this.enterWander();
    }
  }

  private enterIdle(): void {
    const { idleMin, idleMax } = this.tuning;
    this.state = 'idle';
    this.timer = idleMin + this.random() * (idleMax - idleMin);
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

  private walkTowardTarget(dt: number): void {
    const dx = this.targetX - this.x;
    const dz = this.targetZ - this.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= this.tuning.arriveDistance) {
      this.enterIdle();
      return;
    }

    // Turn toward the target, by the shortest way round.
    const wanted = Math.atan2(dx, dz);
    let diff = wanted - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const maxTurn = this.tuning.turnSpeed * dt;
    this.heading += Math.max(-maxTurn, Math.min(maxTurn, diff));

    // Only walk once roughly facing the target, so it turns on the spot first.
    if (Math.abs(diff) < 0.6) {
      const stepLength = Math.min(this.tuning.walkSpeed * dt, distance);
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
  }
}
