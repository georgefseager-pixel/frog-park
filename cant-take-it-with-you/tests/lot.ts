/** Where the van could be got to, by trying one way of driving it after another. */
import { houseBlocks, onVan, VAN_OUT, vanBlock, type Plan, type VanPose } from '../src/house/plan';
import type { Block } from '../src/player/walk';
import { DRIVING } from '../src/tuning';
import { apart } from '../src/van/drive';

const SQUARE = 0.45;
const TURNS = 36;
const ROUND = Math.PI * 2;
/** One go at it: so far, on one lock or straight ahead. */
const GO = 0.7;
const PATCH = 2;

export class Lot {
  /** What's in each patch of ground, so that only the things close by are tried. */
  readonly #patches = new Map<number, Block[]>();
  /** How many places the last search looked at. */
  looked = 0;

  constructor(readonly plan: Plan) {
    for (const block of houseBlocks(plan, false)) {
      const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
      for (let i = Math.floor(Math.min(...xs) / PATCH); i <= Math.floor(Math.max(...xs) / PATCH); i++) {
        for (let j = Math.floor(Math.min(...zs) / PATCH); j <= Math.floor(Math.max(...zs) / PATCH); j++) {
          const key = i * 1000 + j;
          const there = this.#patches.get(key);
          if (there) there.push(block);
          else this.#patches.set(key, [block]);
        }
      }
    }
  }

  fits(pose: VanPose): boolean {
    const outline = vanBlock(pose);
    const [xs, zs] = [outline.map(([x]) => x), outline.map(([, z]) => z)];
    const tried = new Set<Block>();
    for (let i = Math.floor(Math.min(...xs) / PATCH); i <= Math.floor(Math.max(...xs) / PATCH); i++) {
      for (let j = Math.floor(Math.min(...zs) / PATCH); j <= Math.floor(Math.max(...zs) / PATCH); j++) {
        for (const block of this.#patches.get(i * 1000 + j) ?? []) {
          if (tried.has(block)) continue;
          tried.add(block);
          if (apart(outline, block)) return false;
        }
      }
    }
    return true;
  }

  /** Whether the middle of the van can be got somewhere. `left` is how far there is to go from a place, and 0 is there. */
  reaches(start: VanPose, left: (middle: { x: number; z: number }) => number): boolean {
    const seen = new Set<number>();
    const key = ({ x, z, yaw }: VanPose) => (Math.round(x / SQUARE) + 400) * 100000 + (Math.round(z / SQUARE) + 200) * 100 + (((Math.round((yaw / ROUND) * TURNS) % TURNS) + TURNS) % TURNS);
    // The most hopeful first.
    const shelves: VanPose[][] = [];
    let low = 0;
    const put = (pose: VanPose): boolean => {
      const to = left(onVan(pose, 0, (VAN_OUT.back + VAN_OUT.front) / 2));
      if (to <= 0) return true;
      const shelf = Math.floor(to * 2);
      (shelves[shelf] ??= []).push(pose);
      low = Math.min(low, shelf);
      return false;
    };
    seen.add(key(start));
    if (put(start)) return true;
    this.looked = 0;
    for (;;) {
      while (low < shelves.length && !shelves[low]?.length) low++;
      const at = shelves[low]?.pop();
      if (!at) return false;
      this.looked++;
      for (const go of [GO, -GO]) {
        for (const wheels of [0, DRIVING.lock, -DRIVING.lock]) {
          const to = rolled(at, wheels, go);
          const place = key(to);
          if (seen.has(place)) continue;
          if (!this.fits(rolled(at, wheels, go / 2)) || !this.fits(to)) continue;
          seen.add(place);
          if (put(to)) return true;
        }
      }
    }
  }

  /** Whether it can get away down the road. */
  out(start: VanPose): boolean {
    const { exit = 1, left, right } = this.plan;
    return this.reaches(start, ({ x }) => (exit < 0 ? x - left + 0.6 : right - x + 0.6));
  }
}

/** Where it gets to on one lock. */
function rolled(from: VanPose, wheels: number, go: number): VanPose {
  const axle = onVan(from, 0, -DRIVING.axle);
  const yaw = from.yaw - (go * Math.tan(wheels)) / DRIVING.wheelbase;
  const way = (from.yaw + yaw) / 2;
  const chord = go;
  return { ...onVan({ x: axle.x - Math.sin(way) * chord, z: axle.z - Math.cos(way) * chord, yaw }, 0, DRIVING.axle), yaw };
}
