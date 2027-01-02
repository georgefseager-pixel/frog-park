/**
 * Driving the van, as rules only: where the pedals and the wheel take it, and what it can't go through.
 * It turns about its back wheels, like the real thing, so the nose swings out and you need room to turn.
 */
import { onVan, VAN_OUT, vanBlock, type VanPose } from '../house/plan';
import type { Block } from '../player/walk';
import { DRIVING } from '../tuning';

/** What you're asking of it: forwards is up to 1, back is down to -1. Right is 1, left is -1. */
export type Pedals = { readonly go: number; readonly turn: number };
export const IDLE: Pedals = { go: 0, turn: 0 };

/** What came of a moment's driving. */
export type Came = {
  /** How fast it was going when it hit something, if it did. */
  readonly bump: number;
  /** How far it went. */
  readonly gone: number;
};

const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

export class Drive {
  x: number;
  z: number;
  yaw: number;
  /** Metres a second, and less than nothing backwards. */
  speed = 0;
  /** What's left of how fast it can go, and how hard it pulls, from when it was new. */
  strength = { top: 1, pulls: 1 };
  /** How far over the front wheels are, in radians. Right is more than nothing. */
  wheels = 0;
  /** How long it has been standing still, so that braking hard doesn't send you backwards. */
  #stood = 1;

  constructor({ x, z, yaw }: VanPose) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
  }

  get pose(): VanPose {
    return { x: this.x, z: this.z, yaw: this.yaw };
  }

  /** Stops dead, where it is. */
  halt(): void {
    this.speed = 0;
  }

  /** One moment of it. `blocks` is whatever it can't go through. */
  step(dt: number, { go, turn }: Pedals, blocks: readonly Block[]): Came {
    const { back, crawl } = DRIVING;
    const top = DRIVING.top * this.strength.top;
    // A little push creeps. It takes a good one to go fast.
    const want = Math.abs(go) < 0.06 ? 0 : go > 0 ? crawl * Math.min(go / 0.45, 1) + (top - crawl) * Math.max((go - 0.45) / 0.55, 0) ** 1.5 : back * go;
    this.#stood = Math.abs(this.speed) < 0.02 ? this.#stood + dt : 0;
    const against = want * this.speed < 0;
    const goal = against || (want !== 0 && this.speed === 0 && Math.sign(want) !== this.#way && this.#stood < DRIVING.changeSeconds) ? 0 : want;
    if (want !== 0 && this.speed === 0 && goal !== 0) this.#way = Math.sign(want);
    const rate = against ? DRIVING.brakes : Math.abs(goal) > Math.abs(this.speed) ? DRIVING.pulls * this.strength.pulls : goal === 0 ? DRIVING.slows : DRIVING.eases;
    this.speed += clamp(goal - this.speed, -rate * dt, rate * dt);
    if (goal === 0 && Math.abs(this.speed) < 0.03) this.speed = 0;
    // The faster you go, the less the wheel does.
    const lock = DRIVING.lock / (1 + (this.speed / DRIVING.stiffens) ** 2);
    this.wheels += clamp(turn * lock - this.wheels, -DRIVING.steers * dt, DRIVING.steers * dt);
    if (this.speed === 0) return { bump: 0, gone: 0 };
    return this.#roll(this.speed * dt, blocks);
  }
  #way = 1;

  /** Rolls along by so far, in steps too short to jump over anything. */
  #roll(far: number, blocks: readonly Block[]): Came {
    const reach = Math.abs(far) + 0.4;
    const near = nearTo(this.pose, blocks, reach);
    const steps = Math.max(1, Math.ceil(Math.abs(far) / 0.04));
    const was = { x: this.x, z: this.z };
    let bump = 0;
    for (let i = 0; i < steps; i++) {
      const go = far / steps;
      const from = this.pose;
      // The middle of the back axle goes the way it's pointing, and the nose follows the wheels round.
      const axle = onVan(from, 0, -DRIVING.axle);
      const yaw = this.yaw - (go * Math.tan(this.wheels)) / DRIVING.wheelbase;
      const way = (this.yaw + yaw) / 2;
      const at = { x: axle.x - Math.sin(way) * go, z: axle.z - Math.cos(way) * go };
      const to = onVan({ ...at, yaw }, 0, DRIVING.axle);
      const clear = slide({ ...to, yaw }, near);
      if (!clear) {
        bump = Math.abs(this.speed);
        this.speed = 0;
        break;
      }
      Object.assign(this, clear);
      const pushed = Math.hypot(clear.x - to.x, clear.z - to.z);
      if (pushed < 1e-5) continue;
      // Scraping along something costs you, and going straight into it stops you.
      const [dx, dz] = [clear.x - from.x, clear.z - from.z];
      const kept = clamp((-dx * Math.sin(way) - dz * Math.cos(way)) / go, 0, 1);
      if (kept < 0.55) {
        bump = Math.abs(this.speed);
        this.speed = 0;
        break;
      }
      this.speed *= 1 - (1 - kept) * 0.7 - 0.012;
    }
    return { bump, gone: Math.hypot(this.x - was.x, this.z - was.z) };
  }
}

/** Only what it could touch. */
function nearTo({ x, z, yaw }: VanPose, blocks: readonly Block[], more: number): Block[] {
  const middle = onVan({ x, z, yaw }, 0, (VAN_OUT.back + VAN_OUT.front) / 2);
  const reach = Math.hypot(VAN_OUT.half, (VAN_OUT.back - VAN_OUT.front) / 2) + more;
  return blocks.filter((block) => {
    const [x0, x1, z0, z1] = edgesOf(block);
    return x0 < middle.x + reach && x1 > middle.x - reach && z0 < middle.z + reach && z1 > middle.z - reach;
  });
}

const EDGES = new WeakMap<Block, readonly [number, number, number, number]>();
function edgesOf(block: Block): readonly [number, number, number, number] {
  let edges = EDGES.get(block);
  if (!edges) EDGES.set(block, (edges = [...spread(block, 1, 0), ...spread(block, 0, 1)]));
  return edges;
}

/** The nearest place to here that it fits, if it's only just touching something. Null if it's right in it. */
function slide(pose: VanPose, blocks: readonly Block[]): VanPose | null {
  let { x, z } = pose;
  for (let pass = 0; pass < 5; pass++) {
    const outline = vanBlock({ x, z, yaw: pose.yaw });
    let clear = true;
    for (const block of blocks) {
      const out = apart(outline, block);
      if (!out) continue;
      clear = false;
      if (out.deep > 0.16) return null;
      x += out.x * (out.deep + 1e-4);
      z += out.z * (out.deep + 1e-4);
      break;
    }
    if (clear) return { x, z, yaw: pose.yaw };
  }
  return blocks.some((block) => apart(vanBlock({ x, z, yaw: pose.yaw }), block)) ? null : { x, z, yaw: pose.yaw };
}

/** The shortest way to move one shape clear of another, or null if they don't overlap. Both bulge outwards all round. */
export function apart(one: Block, other: Block): { readonly x: number; readonly z: number; readonly deep: number } | null {
  let best: { x: number; z: number; deep: number } | null = null;
  for (const shape of [one, other]) {
    for (let i = 0; i < shape.length; i++) {
      const [ax, az] = shape[i]!;
      const [bx, bz] = shape[(i + 1) % shape.length]!;
      const long = Math.hypot(bx - ax, bz - az);
      if (long < 1e-6) continue;
      const [nx, nz] = [(bz - az) / long, -(bx - ax) / long];
      const [a0, a1] = spread(one, nx, nz);
      const [b0, b1] = spread(other, nx, nz);
      const [forward, backward] = [b1 - a0, a1 - b0];
      if (forward <= 0 || backward <= 0) return null;
      const deep = Math.min(forward, backward);
      const sign = forward < backward ? 1 : -1;
      if (!best || deep < best.deep) best = { x: nx * sign, z: nz * sign, deep };
    }
  }
  return best;
}

function spread(shape: Block, nx: number, nz: number): [number, number] {
  let [low, high] = [Infinity, -Infinity];
  for (const [x, z] of shape) {
    const at = x * nx + z * nz;
    low = Math.min(low, at);
    high = Math.max(high, at);
  }
  return [low, high];
}

/** Whether it fits somewhere without touching anything. */
export const fits = (pose: VanPose, blocks: readonly Block[], more = 0): boolean => {
  const outline = vanBlock(pose, more);
  return nearTo(pose, blocks, more + 0.1).every((block) => !apart(outline, block));
};
