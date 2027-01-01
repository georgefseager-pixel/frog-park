/** Doors. They open as you walk up to them, away from the wall, and stop at whatever's behind them. */
import { Quaternion, Vector3 } from 'three';
import { pose, type Posed } from '../art/shapes';
import type { DoorPlan } from '../house/plan';
import type { Block } from '../player/walk';
import { DOORS } from '../tuning';
import type { Solids } from './solids';

type State = {
  readonly plan: DoorPlan;
  readonly name: string;
  /** Radians from shut. Below zero is opened the wrong way, when the right way was blocked. */
  angle: number;
  goal: number;
  locked: boolean;
};

/** A door that isn't open, for anything trying to get through it. */
export type Shut = { readonly index: number; readonly plan: DoorPlan; readonly locked: boolean; readonly blocked: boolean };

/** Where a door's hinge is and how far round it's turned, for drawing it. */
export type Hung = { readonly at: Vector3; readonly turn: number };

const UP = new Vector3(0, 1, 0);
/** What's stopping a door, when it's the lock. */
export const LOCKED = 'locked';
const THICK = 0.04;

export class Doors {
  readonly #states: State[];
  /** Told when a door has finished moving, or started. */
  onMoved: () => void = () => {};
  /** Told when one starts to swing, and whether that was your doing. */
  onSwing: (index: number, yours: boolean) => void = () => {};
  #outlines: Block[] | null = null;

  constructor(
    readonly solids: Solids,
    plans: readonly DoorPlan[],
    /** How they were left. */
    angles: readonly number[] = [],
    locked: readonly number[] = [],
  ) {
    this.#states = plans.map((plan, i) => ({ plan, name: `door-${i}`, angle: angles[i] ?? 0, goal: angles[i] ?? 0, locked: locked.includes(i) && !angles[i] }));
    for (const state of this.#states) this.#stand(state);
  }

  /** For saving. */
  get angles(): number[] {
    return this.#states.map(({ goal }) => Math.round(goal * 1000) / 1000);
  }

  /** Which are locked, for saving. */
  get locked(): number[] {
    return this.#states.flatMap(({ locked }, i) => (locked ? [i] : []));
  }

  isLocked(index: number): boolean {
    return this.#states[index]!.locked;
  }

  lock(index: number): void {
    const state = this.#states[index]!;
    if (state.angle === 0 && state.goal === 0) state.locked = true;
  }

  /** Whatever was holding it shut has given way. It swings open by itself, away from `at`. */
  force(index: number, at: { x: number; z: number }): boolean {
    const state = this.#states[index]!;
    state.locked = false;
    const [to] = this.#opening(state, at);
    if (to !== 0) this.#swing(state, to, true);
    return to !== 0;
  }

  /** Leans on a shut door from one side. It only goes away from whoever's pushing. Returns whether it did. */
  push(index: number, at: { x: number; z: number }): boolean {
    const state = this.#states[index]!;
    const { plan, locked, angle, goal } = state;
    if (locked || angle !== 0 || goal !== 0) return false;
    const way = (plan.along === 'x' ? at.z - plan.z : at.x - plan.x) * plan.into > 0 ? -1 : 1;
    this.solids.prop(state.name, null);
    const { angle: far } = this.#limit(plan, way);
    this.#put(state);
    if (far < DOORS.least) return false;
    this.#swing(state, way * far, false);
    return true;
  }

  /** Whether an open one could be shut: nothing standing in the way of it. */
  canShut(index: number): boolean {
    const { plan, angle, goal } = this.#states[index]!;
    if (angle === 0 || angle !== goal) return false;
    const leaf = leafFor(plan);
    const name = this.#states[index]!.name;
    this.solids.prop(name, null);
    let clear = true;
    for (let next = angle; Math.abs(next) > 0.15; next -= Math.sign(angle) * 0.12) {
      const { at, turn } = hang(plan, next);
      const facing = new Quaternion().setFromAxisAngle(UP, turn);
      const hit = this.solids.overlap(leaf, new Vector3(plan.width / 2 + 0.03, 0.014, 0).applyQuaternion(facing).add(at), facing, true);
      if (hit && hit.deep > 0.012) clear = false;
    }
    this.#put(this.#states[index]!);
    return clear;
  }

  /** Pulls an open door to. */
  shut(index: number): boolean {
    if (!this.canShut(index)) return false;
    this.#swing(this.#states[index]!, 0, true);
    return true;
  }

  /** Every door that's shut, and whether there's something against it on either side. */
  get shutOnes(): Shut[] {
    return this.#states.flatMap((state, index) => {
      const { plan, angle, goal, locked } = state;
      if (angle !== 0 || goal !== 0) return [];
      const ways = [1, -1].map((way) => {
        this.solids.prop(state.name, null);
        return this.#limit(plan, way).angle >= DOORS.least;
      });
      this.#put(state);
      return [{ index, plan, locked, blocked: ways.includes(false) }];
    });
  }

  /** Which door a solid belongs to, by its name. */
  indexOf(name: string | null): number {
    return this.#states.findIndex((state) => state.name === name);
  }

  isOpen(index: number): boolean {
    return Math.abs(this.#states[index]!.angle) > 0.02;
  }

  get moving(): boolean {
    return this.#states.some(({ angle, goal }) => angle !== goal);
  }

  /** Swings doors along, and opens any you're walking up to. Returns what stopped one opening, if anything did. */
  step(dt: number, at: { x: number; z: number }, going: { x: number; z: number }): { readonly moved: boolean; readonly blocker: string | null } {
    let moved = false;
    let blocker: string | null = null;
    for (const state of this.#states) {
      const { angle, goal } = state;
      if (angle !== goal) {
        const step = DOORS.speed * dt;
        state.angle = Math.abs(goal - angle) <= step ? goal : angle + Math.sign(goal - angle) * step;
        moved = true;
        if (state.angle === goal) this.#stand(state);
        continue;
      }
      if (angle !== 0 || !this.#wanted(state.plan, at, going)) continue;
      if (state.locked) {
        blocker = LOCKED;
        continue;
      }
      const [to, what] = this.#opening(state, at);
      if (to === 0) {
        blocker = what;
        continue;
      }
      this.#swing(state, to, true);
      moved = true;
    }
    return { moved, blocker };
  }

  #swing(state: State, to: number, yours: boolean): void {
    state.goal = to;
    this.onSwing(this.#states.indexOf(state), yours);
    this.solids.prop(state.name, null);
    this.#outlines = null;
    this.onMoved();
  }

  /** Whether you're close to a door and walking at it. */
  #wanted({ x, z, along, width, into }: DoorPlan, at: { x: number; z: number }, going: { x: number; z: number }): boolean {
    const [aside, off] = along === 'x' ? [at.x - x, at.z - z] : [at.z - z, at.x - x];
    const speed = -(along === 'x' ? going.z : going.x) * Math.sign(off);
    if (speed < 0.2 || Math.abs(aside) > width / 2 + 0.2) return false;
    // Far enough off, on the side it swings to, not to be hit by it.
    const reach = Math.sign(off) === into ? width + 0.55 : 0.85;
    return Math.abs(off) < reach + speed * 0.25;
  }

  /** How far it can go: the usual way if there's room, or the other. */
  #opening(state: State, at: { x: number; z: number }): [number, string | null] {
    const { plan } = state;
    const off = (plan.along === 'x' ? at.z - plan.z : at.x - plan.x) * plan.into;
    // Not in your face.
    const ways = off > 0 && off < plan.width + 0.05 ? [-1, 1] : [1, -1];
    this.solids.prop(state.name, null);
    let what: string | null = null;
    let found = 0;
    for (const way of ways) {
      const { angle, blocker } = this.#limit(plan, way);
      if (angle >= DOORS.least) {
        found = way * angle;
        break;
      }
      what ??= blocker;
    }
    if (found === 0) this.#put(state);
    return [found, what];
  }

  #limit(plan: DoorPlan, way: number): { angle: number; blocker: string | null } {
    const leaf = leafFor(plan);
    const step = 0.12;
    let angle = 0;
    for (let next = step; next <= DOORS.widest + 0.001; next += step) {
      const { at, turn } = hang(plan, way * next);
      const facing = new Quaternion().setFromAxisAngle(UP, turn);
      const middle = new Vector3(plan.width / 2 + 0.03, 0.014, 0).applyQuaternion(facing).add(at);
      const hit = this.solids.overlap(leaf, middle, facing, false);
      if (hit && hit.deep > 0.012) return { angle, blocker: [...this.solids.touching(leaf, middle, facing)][0] ?? null };
      angle = next;
    }
    return { angle, blocker: null };
  }

  /** Makes a door solid where it is. */
  #stand(state: State): void {
    this.#put(state);
    this.#outlines = null;
    this.onMoved();
  }

  #put({ plan, angle, name }: State): void {
    const { at, turn } = hang(plan, angle);
    this.solids.prop(
      name,
      { low: new Vector3(0.01, 0.01, -THICK / 2), high: new Vector3(plan.width - 0.01, plan.height - 0.01, THICK / 2) },
      at,
      new Quaternion().setFromAxisAngle(UP, turn),
    );
  }

  hung(index: number): Hung {
    const { plan, angle } = this.#states[index]!;
    return hang(plan, angle);
  }

  /** What doors stop you walking through. One that's moving stops nobody. */
  get blocks(): Block[] {
    return (this.#outlines ??= this.#blocksOf(({ angle, goal }) => angle === goal));
  }

  /** The same, for doors that are standing open. */
  get openBlocks(): Block[] {
    return this.#blocksOf(({ angle, goal }) => angle === goal && angle !== 0);
  }

  #blocksOf(which: (state: State) => boolean): Block[] {
    return this.#states
      .filter(which)
      .map(({ plan, angle }) => {
        const { at, turn } = hang(plan, angle);
        return [
          [0.01, -THICK / 2],
          [plan.width - 0.01, -THICK / 2],
          [plan.width - 0.01, THICK / 2],
          [0.01, THICK / 2],
        ].map(([along, across]) => {
          const p = new Vector3(along, 0, across).applyAxisAngle(UP, turn).add(at);
          return [p.x, p.z] as const;
        });
      });
  }
}

/** The hinge's place, and the turn that points a door built along x from its hinge the right way. */
export function hang(plan: DoorPlan, angle: number): Hung {
  const { x, z, along, width, hinge, into, deep } = plan;
  // Out from the wall, on the side it opens to. It crosses over when it has to go the other way.
  const side = angle < 0 ? Math.max(-1, 1 + angle * 5) : 1;
  const off = into * side * (deep / 2 - THICK / 2);
  const at = along === 'x' ? new Vector3(x + (hinge * width) / 2, 0, z + off) : new Vector3(x + off, 0, z + (hinge * width) / 2);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [vx, vz] = along === 'x' ? [-hinge * cos, into * sin] : [into * sin, -hinge * cos];
  return { at, turn: Math.atan2(-vz, vx) };
}

/** Thinner than the door and short of its hinge, so that the wall it's hung on doesn't count. */
function leafFor({ width, height }: DoorPlan): Posed {
  const corners = new Float32Array(24);
  for (let i = 0; i < 8; i++) {
    corners.set([((i & 1) - 0.5) * (width - 0.1), ((i >> 1) & 1) * (height - 0.05), (((i >> 2) & 1) - 0.5) * 0.02], i * 3);
  }
  return pose(`door-${width}-${height}`, [corners], [0, 0, 0], false);
}
