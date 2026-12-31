/** Where one thing is, and where it's heading. Everything eases towards its target, so nothing snaps. */
import type { Cloth } from './cloth';
import type { Profile } from './profile';

/** A quarter turn is counted the way three.js turns things about y. */
export type Pose = { x: number; y: number; z: number; angle: number; slopeX: number; slopeZ: number };

const still = (): Pose => ({ x: 0, y: 0, z: 0, angle: 0, slopeX: 0, slopeZ: 0 });

export class Body {
  /** Now, and the pose it's easing towards. */
  readonly pose = still();
  readonly target = still();
  vx = 0;
  vz = 0;
  spin = 0;
  /** Cloth only: every point, now and wanted, as x, y, z. */
  readonly points: Float32Array | null;
  readonly wanted: Float32Array | null;
  /** Cloth only: how quickly each point follows, per second. Far corners trail behind. */
  readonly follow: Float32Array | null;
  /** Set when it last moved, so only what moved is redrawn. */
  moved = true;

  constructor(
    readonly id: string,
    readonly profile: Profile,
    readonly cloth: Cloth | null,
  ) {
    this.points = cloth && new Float32Array(cloth.count * 3);
    this.wanted = cloth && new Float32Array(cloth.count * 3);
    this.follow = cloth && new Float32Array(cloth.count).fill(16);
  }

  /** Moves towards the target. Returns whether it's still on the way. */
  ease(dt: number, rate: number): boolean {
    let change = 0;
    const share = 1 - Math.exp(-rate * dt);
    for (const key of ['x', 'y', 'z', 'angle', 'slopeX', 'slopeZ'] as const) {
      const step = (this.target[key] - this.pose[key]) * share;
      this.pose[key] += step;
      change = Math.max(change, Math.abs(step));
    }
    if (this.points && this.wanted && this.follow) {
      for (let i = 0; i < this.follow.length; i++) {
        const own = 1 - Math.exp(-this.follow[i]! * dt);
        for (let k = i * 3; k < i * 3 + 3; k++) {
          const step = (this.wanted[k]! - this.points[k]!) * own;
          this.points[k]! += step;
          change = Math.max(change, Math.abs(step));
        }
      }
    }
    const moving = change > 0.00004;
    if (moving) this.moved = true;
    return moving;
  }

  arrive(): void {
    Object.assign(this.pose, this.target);
    if (this.points && this.wanted) this.points.set(this.wanted);
    this.moved = true;
  }

  /** Shifts everything at once, for when the ground it's measured from moves. */
  shift(dx: number, dz: number, dy = 0): void {
    for (const pose of [this.pose, this.target]) {
      pose.x += dx;
      pose.y += dy;
      pose.z += dz;
    }
    for (const points of [this.points, this.wanted]) {
      if (!points) continue;
      for (let k = 0; k < points.length; k += 3) {
        points[k]! += dx;
        points[k + 1]! += dy;
        points[k + 2]! += dz;
      }
    }
    this.moved = true;
  }
}
