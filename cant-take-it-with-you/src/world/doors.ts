/**
 * Doors. They open away from the wall, and stop at whatever's behind them. At home they open as you walk up to
 * them. Anywhere else they wait to be opened, because there's no knowing who's on the other side.
 * Shut ones can be beaten down by anyone who wants to badly enough.
 */
import { Quaternion, Vector3 } from 'three';
import { pose, type Posed } from '../art/shapes';
import { isOuthouse, isShutter, SHUTTER, storeyOf, type DoorPlan } from '../house/plan';
import type { Block } from '../player/walk';
import { DOORS, SIEGE } from '../tuning';
import type { Solids } from './solids';

/** Somewhere to stand, and how high the floor is there. */
type Place = { readonly x: number; readonly z: number; readonly y?: number };
/** A list for each floor: down, then up. */
export type ByStorey<T> = readonly [T, T];

type State = {
  readonly plan: DoorPlan;
  readonly name: string;
  /** Radians from shut. Below zero is opened the wrong way, when the right way was blocked. */
  angle: number;
  goal: number;
  locked: boolean;
  /** How much of a beating it's had: 1 and it's down. */
  hurt: number;
  /** Which way it fell, as the side it lies on, or 0 while it's hanging. And how far over it has gone. */
  fell: 1 | -1 | 0;
  over: number;
  /** Still shaking from the last blow. */
  shake: number;
  /** Which way the last blow pushed it. */
  way: number;
  /** How nearly it's up to speed, from 0 to 1. */
  pace: number;
};

/** How every door was left, for saving. */
export type SavedDoors = {
  readonly angles?: readonly number[];
  readonly locked?: readonly number[];
  /** How badly hurt each one is. Past 1 it's down, and below zero it fell the other way. */
  readonly hurt?: readonly number[];
};

/** A door that isn't open, for anything trying to get through it. */
export type Shut = { readonly index: number; readonly plan: DoorPlan; readonly locked: boolean; readonly blocked: boolean };

/** Where a door's hinge is, how far round it's turned, and how far it has fallen over, for drawing it. And for a shutter, how much of it has gone up. */
export type Hung = { readonly at: Vector3; readonly turn: number; readonly tilt: number; readonly rise: number };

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
  /** Whether something is enough to hold a door against being broken in. Nobody was ever saved by a pair of shoes. */
  heavy: (id: string) => boolean = () => true;
  #outlines: ByStorey<Block[]> | null = null;

  constructor(
    readonly solids: Solids,
    plans: readonly DoorPlan[],
    { angles = [], locked = [], hurt = [] }: SavedDoors = {},
    /** Whether they open for anyone who walks at them. */
    readonly obliging = false,
  ) {
    this.#states = plans.map((plan, i) => {
      const pain = hurt[i] ?? 0;
      const fell = Math.abs(pain) >= 1 ? (pain < 0 ? -1 : 1) : 0;
      const angle = fell ? 0 : (angles[i] ?? 0);
      return { plan, name: `door-${i}`, angle, goal: angle, locked: !fell && locked.includes(i) && !angle, hurt: Math.min(Math.abs(pain), 1), fell, over: fell ? 1 : 0, shake: 0, way: 1, pace: 0 };
    });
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

  get hurts(): number[] {
    return this.#states.map(({ hurt, fell }) => (fell ? fell : Math.round(hurt * 100) / 100));
  }

  /** How badly hurt one is, from 0 to 1. */
  hurtOf(index: number): number {
    return this.#states[index]!.hurt;
  }

  isBroken(index: number): boolean {
    return this.#states[index]!.fell !== 0;
  }

  /** Whether it's shut, and so worth hitting. */
  isShut(index: number): boolean {
    const { angle, goal, fell } = this.#states[index]!;
    return angle === 0 && goal === 0 && !fell;
  }

  /**
   * One blow from someone standing at `at`. It holds as long as there's something heavy
   * against the other side, however long they keep it up. `many` is how many are at it: they
   * get in each other's way, so four of them are only twice as quick as one.
   */
  strike(index: number, at: { x: number; z: number }, many = 1): 'holds' | 'hurts' | 'falls' {
    const state = this.#states[index]!;
    const { plan, name } = state;
    if (!this.isShut(index)) return 'holds';
    state.shake = 1;
    const off = (plan.along === 'x' ? at.z - plan.z : at.x - plan.x) * plan.into;
    const way = (state.way = off > 0 ? -1 : 1);
    const most = SIEGE.doors[plan.kind] * (state.locked ? SIEGE.locked : 1);
    state.hurt = Math.min(1, state.hurt + 1 / (most * Math.sqrt(many)));
    if (state.hurt < 1) return 'hurts';
    this.solids.prop(name, null);
    if (this.#limit(plan, way, true).angle < 0.4) {
      state.hurt = 0.97;
      this.#put(state);
      return 'holds';
    }
    state.fell = way;
    state.locked = false;
    this.#retry(plan);
    this.#outlines = null;
    this.onMoved();
    return 'falls';
  }

  isLocked(index: number): boolean {
    return this.#states[index]!.locked;
  }

  lock(index: number): void {
    const state = this.#states[index]!;
    if (state.angle === 0 && state.goal === 0) state.locked = true;
  }

  unlock(index: number): void {
    this.#states[index]!.locked = false;
  }

  /** Whatever was holding it shut has given way. It swings open by itself, away from `at`. */
  force(index: number, at: { x: number; z: number }): boolean {
    const state = this.#states[index]!;
    state.locked = false;
    // It won't stand up to much after that.
    state.hurt = Math.max(state.hurt, SIEGE.forced);
    const [to] = this.#opening(state, at);
    if (to !== 0) this.#swing(state, to, true);
    return to !== 0;
  }

  /** Whether an open one could be shut: nothing standing in the way of it. */
  canShut(index: number): boolean {
    const { plan, angle, goal, fell } = this.#states[index]!;
    if (fell || angle === 0 || angle !== goal) return false;
    const leaf = leafFor(plan);
    const name = this.#states[index]!.name;
    this.solids.prop(name, null);
    let clear = true;
    // One that comes down has only what's under it to worry about.
    for (let next = isShutter(plan) ? 0.16 : angle; Math.abs(next) > 0.15; next -= Math.sign(angle) * 0.12) {
      const { at, turn } = hang(plan, next);
      const facing = new Quaternion().setFromAxisAngle(UP, turn);
      const hit = this.solids.overlap(leaf, new Vector3(plan.width / 2 + 0.03, 0.014, 0).applyQuaternion(facing).add(at), facing, true);
      if (hit && hit.deep > 0.012) clear = false;
    }
    this.#put(this.#states[index]!);
    return clear;
  }

  /** The open doorway you're looking through, and how far off it is. */
  framed(from: Vector3, way: Vector3, reach: number): { readonly index: number; readonly away: number } | null {
    let best: { index: number; away: number } | null = null;
    this.#states.forEach(({ plan: { x, z, y = 0, along, width, height }, angle, goal, fell }, index) => {
      if (fell || angle === 0 || angle !== goal) return;
      const away = along === 'x' ? (z - from.z) / way.z : (x - from.x) / way.x;
      if (!(away > 0.05 && away < (best?.away ?? reach))) return;
      const aside = along === 'x' ? from.x + way.x * away - x : from.z + way.z * away - z;
      const up = from.y + way.y * away - y;
      if (Math.abs(aside) < width / 2 && up > 0 && up < height) best = { index, away };
    });
    return best;
  }

  /** Which side of the wall an open one is standing on, as a direction along the axis you go through it by. */
  leafSide(index: number): 1 | -1 | 0 {
    const { plan, angle } = this.#states[index]!;
    if (isShutter(plan)) return 0;
    return (plan.into * (Math.sign(angle) || 1)) as 1 | -1;
  }

  /** Pulls an open door to. */
  shut(index: number): boolean {
    if (!this.canShut(index)) return false;
    this.#swing(this.#states[index]!, 0, true);
    return true;
  }

  /** Every door that's shut, and whether there's something heavy against it on either side. */
  get shutOnes(): Shut[] {
    return this.shutAmong(null);
  }

  /** The same, without trying again any door that was tried `among` the same things, and has had nothing moved near it. */
  shutAmong(things: unknown): Shut[] {
    return this.#states.flatMap((state, index) => {
      const { plan, angle, goal, locked, fell } = state;
      if (angle !== 0 || goal !== 0 || fell) return [];
      let known = this.#tried.get(state);
      if (!known || things === null || known.among !== things) {
        this.solids.prop(state.name, null);
        const blocked = [1, -1].some((way) => this.#limit(plan, way, true, DOORS.least).angle < DOORS.least);
        this.#put(state);
        this.#tried.set(state, (known = { among: things, blocked }));
      }
      return [{ index, plan, locked, blocked: known.blocked }];
    });
  }
  readonly #tried = new Map<State, { readonly among: unknown; readonly blocked: boolean }>();

  /** One door might now be in the way of another. */
  #retry({ x, z }: DoorPlan): void {
    for (const state of this.#tried.keys()) if (Math.hypot(state.plan.x - x, state.plan.z - z) < 2.5) this.#tried.delete(state);
  }

  /** Which door a solid belongs to, by its name. */
  indexOf(name: string | null): number {
    return this.#states.findIndex((state) => state.name === name);
  }

  /** Whether you can see and walk through it: standing open, or gone. */
  isOpen(index: number): boolean {
    const { angle, fell } = this.#states[index]!;
    return Math.abs(angle) > 0.02 || fell !== 0;
  }

  get moving(): boolean {
    return this.#states.some(({ angle, goal, fell, over }) => angle !== goal || (fell !== 0 && over < 1));
  }

  /**
   * Swings doors along, and opens any you're walking up to, where they do that. Returns what stopped one opening, if anything did.
   * One that's only `shaken` from a blow is still where it was, and so is its shadow.
   */
  step(dt: number, at: Place, going: { x: number; z: number }): { readonly moved: boolean; readonly shaken: boolean; readonly blocker: string | null } {
    let moved = false;
    let shaken = false;
    let blocker: string | null = null;
    for (const state of this.#states) {
      const { angle, goal } = state;
      if (state.shake) {
        state.shake = state.shake < 0.03 ? 0 : state.shake * Math.exp(-8 * dt);
        shaken = true;
      }
      if (state.fell) {
        if (state.over === 1) continue;
        // Slowly at first, and then all at once.
        state.over = Math.min(1, state.over + dt * (0.5 + state.over * 7));
        moved = true;
        continue;
      }
      if (angle !== goal) {
        state.pace = Math.min(state.pace + dt / DOORS.gathers, 1);
        const step = (isShutter(state.plan) ? DOORS.rolls : DOORS.speed) * state.pace ** 2 * dt;
        state.angle = Math.abs(goal - angle) <= step ? goal : angle + Math.sign(goal - angle) * step;
        moved = true;
        if (state.angle === goal) {
          state.pace = 0;
          this.#stand(state);
        }
        continue;
      }
      if (!this.obliging || angle !== 0 || !this.#wanted(state.plan, at, going)) continue;
      const what = this.#open(state, at);
      if (what === null) moved = true;
      else blocker = what;
    }
    return { moved, shaken, blocker };
  }

  /** Opens a shut one, for someone standing at `at`. Returns what stopped it, or null if nothing did. */
  open(index: number, at: { x: number; z: number }): string | null {
    return this.isShut(index) ? this.#open(this.#states[index]!, at) : null;
  }

  #open(state: State, at: { x: number; z: number }): string | null {
    if (state.locked) return LOCKED;
    const [to, what] = this.#opening(state, at);
    if (to === 0) return what ?? 'wall';
    this.#swing(state, to, true);
    return null;
  }

  /** The shut door somebody's walking at, or -1. */
  walkedAt(at: Place, going: { x: number; z: number }): number {
    return this.#states.findIndex(({ plan }, index) => this.isShut(index) && this.#wanted(plan, at, going));
  }

  #swing(state: State, to: number, yours: boolean): void {
    state.goal = to;
    this.onSwing(this.#states.indexOf(state), yours);
    this.solids.prop(state.name, null);
    this.#retry(state.plan);
    this.#outlines = null;
    this.onMoved();
  }

  /** Whether you're close to a door and walking at it. */
  #wanted({ x, z, y, along, width, into }: DoorPlan, at: Place, going: { x: number; z: number }): boolean {
    if (storeyOf(y ?? 0) !== storeyOf(at.y ?? 0)) return false;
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
    this.solids.prop(state.name, null);
    // Not in your face, unless the other way would leave it standing across a passage that nobody could then get down.
    // There's no room for a shed door to do anything but open outwards.
    const ways = isOuthouse(plan.kind) || isShutter(plan) ? [1] : off > 0 && off < plan.width + 0.05 && this.#clearBeyond(plan) ? [-1, 1] : [1, -1];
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

  /** Whether there'd be room to get round the end of it if it opened the wrong way. */
  #clearBeyond(plan: DoorPlan): boolean {
    const { at } = hang(plan, -DOORS.widest);
    const way = plan.along === 'x' ? new Vector3(0, 0, -plan.into) : new Vector3(-plan.into, 0, 0);
    const end = at.addScaledVector(way, plan.width);
    // Close enough together that the end of a wall or a banister can't be missed.
    return [0.35, 1.1].every((y) => Array.from({ length: 19 }, (_, i) => (i - 9) * 0.15).every((aside) => !this.solids.ray(end.clone().setY(y + (plan.y ?? 0)), way.clone().applyAxisAngle(UP, aside), DOORS.passes)));
  }

  /** Which way to step back, in metres a second, for anyone a door is being pulled towards. Null if they're clear of it. */
  stepBack(at: Place): { x: number; z: number } | null {
    for (const { plan, angle, goal } of this.#states) {
      if (goal <= 0 || angle >= goal || isShutter(plan) || storeyOf(plan.y ?? 0) !== storeyOf(at.y ?? 0)) continue;
      const { x, z, along, width, into } = plan;
      const [aside, off] = along === 'x' ? [at.x - x, (at.z - z) * into] : [at.z - z, (at.x - x) * into];
      if (off <= 0 || off > width + 0.12 || Math.abs(aside) > width / 2 + 0.2) continue;
      return along === 'x' ? { x: 0, z: into * DOORS.stepBack } : { x: into * DOORS.stepBack, z: 0 };
    }
    return null;
  }

  /** How far one could open. Nothing's tried further than `most`. */
  #limit(plan: DoorPlan, way: number, hard = false, most: number = DOORS.widest): { angle: number; blocker: string | null } {
    // Nothing can be in the way of going up.
    if (isShutter(plan)) return { angle: DOORS.widest, blocker: null };
    const leaf = leafFor(plan);
    const step = 0.12;
    let angle = 0;
    for (let next = step; angle < most && next <= DOORS.widest + 0.001; next += step) {
      const { at, turn } = hang(plan, way * next);
      const facing = new Quaternion().setFromAxisAngle(UP, turn);
      const middle = new Vector3(plan.width / 2 + 0.03, 0.014, 0).applyQuaternion(facing).add(at);
      const hit = this.solids.overlap(leaf, middle, facing, false, (tag) => hard && tag.id !== null && !this.heavy(tag.id));
      if (hit && hit.deep > 0.012) return { angle, blocker: [...this.solids.touching(leaf, middle, facing)][0] ?? null };
      angle = next;
    }
    return { angle, blocker: null };
  }

  /** Makes a door solid where it is. */
  #stand(state: State): void {
    this.#put(state);
    this.#retry(state.plan);
    this.#outlines = null;
    this.onMoved();
  }

  #put({ plan, angle, name, fell }: State): void {
    if (fell || (angle && isShutter(plan))) return;
    const { at, turn } = hang(plan, angle);
    this.solids.prop(
      name,
      // A shutter runs in a rail up each side, so there's no seeing or reaching round the edge of one.
      isShutter(plan)
        ? { low: new Vector3(-0.06, 0.01, -SHUTTER.off + 0.005), high: new Vector3(plan.width + 0.06, plan.height + 0.06, SHUTTER.off - 0.005) }
        : { low: new Vector3(0.01, 0.01, -THICK / 2), high: new Vector3(plan.width - 0.01, plan.height - 0.01, THICK / 2) },
      at,
      new Quaternion().setFromAxisAngle(UP, turn),
      plan.kind === 'greenhouse' ? 'glass' : 'fixture',
    );
  }

  /** Which way the last blow pushed one, along the ground. */
  pushed(index: number): { x: number; z: number } {
    const { plan, way } = this.#states[index]!;
    return plan.along === 'x' ? { x: 0, z: way * plan.into } : { x: way * plan.into, z: 0 };
  }

  hung(index: number): Hung {
    const { plan, angle, fell, over, shake, hurt, way } = this.#states[index]!;
    // It gives a bit more with every blow, rattles back, and once it's really going it doesn't sit straight any more.
    const gives = (0.03 + hurt * 0.085) * shake ** 0.7 * Math.max(Math.cos((1 - shake) * 9), -0.25);
    const rise = isShutter(plan) ? angle / DOORS.widest : 0;
    const hung = hang(plan, angle === 0 && !fell ? way * (gives + Math.max(hurt - 0.45, 0) * 0.06) * (isShutter(plan) ? 0.35 : 1) : isShutter(plan) ? 0 : angle);
    if (!fell) return { ...hung, tilt: 0, rise };
    // Flat on its face on the side it fell to, and not quite straight.
    const away = fell * plan.into;
    const [dx, dz] = plan.along === 'x' ? [0, away] : [away, 0];
    hung.at.add(new Vector3(dx * 0.16 * over, 0.024 * over, dz * 0.16 * over));
    // Which way its own front faces decides which way is over.
    const faces = Math.sign(Math.sin(hung.turn) * dx + Math.cos(hung.turn) * dz);
    return { at: hung.at, turn: hung.turn + 0.06 * over * fell, tilt: faces * over * (Math.PI / 2), rise };
  }

  /** What doors stop you walking through. One that's moving stops nobody. */
  get blocks(): ByStorey<Block[]> {
    return (this.#outlines ??= this.#blocksOf(({ angle, goal, fell }) => angle === goal && !fell));
  }

  /** The flat of a shut door somebody is right up against: a place on it, and which way it faces. */
  flatNear({ x, z, y = 0 }: { readonly x: number; readonly z: number; readonly y?: number }, reach: number): { readonly x: number; readonly z: number; readonly nx: number; readonly nz: number } | null {
    for (const { plan, angle, goal, fell } of this.#states) {
      if (angle !== 0 || goal !== 0 || fell || Math.abs((plan.y ?? 0) - y) > 1) continue;
      const { at } = hang(plan, 0);
      const across = plan.along === 'x';
      const [off, aside] = across ? [z - at.z, x - plan.x] : [x - at.x, z - plan.z];
      if (Math.abs(off) > reach || Math.abs(aside) > plan.width / 2 + 0.2) continue;
      const way = Math.sign(off) || 1;
      const out = (THICK / 2 + 0.012) * way;
      return across ? { x: plan.x, z: at.z + out, nx: 0, nz: way } : { x: at.x + out, z: plan.z, nx: way, nz: 0 };
    }
    return null;
  }

  /** The same, for doors that are standing open. */
  get openBlocks(): ByStorey<Block[]> {
    return this.#blocksOf(({ angle, goal }) => angle === goal && angle !== 0);
  }

  #blocksOf(which: (state: State) => boolean): ByStorey<Block[]> {
    const found: ByStorey<Block[]> = [[], []];
    for (const state of this.#states) {
      if (!which(state)) continue;
      const { plan, angle } = state;
      if (angle && isShutter(plan)) continue;
      const { at, turn } = hang(plan, angle);
      const corners = [
        [0.01, -THICK / 2],
        [plan.width - 0.01, -THICK / 2],
        [plan.width - 0.01, THICK / 2],
        [0.01, THICK / 2],
      ].map(([along, across]) => {
        const p = new Vector3(along, 0, across).applyAxisAngle(UP, turn).add(at);
        return [p.x, p.z] as const;
      });
      found[storeyOf(plan.y ?? 0)].push(corners);
    }
    return found;
  }
}

/** The hinge's place, and the turn that points a door built along x from its hinge the right way. */
export function hang(plan: DoorPlan, angle: number): Pick<Hung, 'at' | 'turn'> {
  const { x, z, y = 0, along, width, hinge, into, deep } = plan;
  // Out from the wall, on the side it opens to. It crosses over when it has to go the other way.
  const side = angle < 0 && !isShutter(plan) ? Math.max(-1, 1 + angle * 5) : 1;
  // A shutter comes down behind the opening, not in it.
  const off = into * side * (isShutter(plan) ? deep / 2 + SHUTTER.off : deep / 2 - THICK / 2);
  const at = along === 'x' ? new Vector3(x + (hinge * width) / 2, y, z + off) : new Vector3(x + off, y, z + (hinge * width) / 2);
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
