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
};

/** Where a door's hinge is and how far round it's turned, for drawing it. */
export type Hung = { readonly at: Vector3; readonly turn: number };

const UP = new Vector3(0, 1, 0);
const THICK = 0.04;

export class Doors {
  readonly #states: State[];
  /** Told when a door has finished moving, or started. */
  onMoved: () => void = () => {};
  #outlines: Block[] | null = null;

  constructor(
    readonly solids: Solids,
    plans: readonly DoorPlan[],
    /** How they were left. */
    angles: readonly number[] = [],
  ) {
    this.#states = plans.map((plan, i) => ({ plan, name: `door-${i}`, angle: angles[i] ?? 0, goal: angles[i] ?? 0 }));
    for (const state of this.#states) this.#stand(state);
  }

  /** For saving. */
  get angles(): number[] {
    return this.#states.map(({ goal }) => Math.round(goal * 1000) / 1000);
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
      const [to, what] = this.#opening(state, at);
      if (to === 0) {
        blocker = what;
        continue;
      }
      state.goal = to;
      this.solids.prop(state.name, null);
      this.#outlines = null;
      this.onMoved();
      moved = true;
    }
    return { moved, blocker };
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
    if (found === 0) this.#stand(state);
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
    const { plan, angle, name } = state;
    const { at, turn } = hang(plan, angle);
    this.solids.prop(
      name,
      { low: new Vector3(0.01, 0.01, -THICK / 2), high: new Vector3(plan.width - 0.01, plan.height - 0.01, THICK / 2) },
      at,
      new Quaternion().setFromAxisAngle(UP, turn),
    );
    this.#outlines = null;
    this.onMoved();
  }

  hung(index: number): Hung {
    const { plan, angle } = this.#states[index]!;
    return hang(plan, angle);
  }

  /** What doors stop you walking through. One that's moving stops nobody. */
  get blocks(): Block[] {
    return (this.#outlines ??= this.#states
      .filter(({ angle, goal }) => angle === goal)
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
      }));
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
