/**
 * Windows: the part that opens, the glass, and the curtains. Glass keeps things in and lets
 * anyone see through it, curtains the other way round, and broken is for good.
 */
import { Vector3 } from 'three';
import type { WindowPlan } from '../house/plan';
import { SIEGE, WINDOWS } from '../tuning';
import type { Solids } from './solids';

type State = {
  readonly plan: WindowPlan;
  readonly name: string;
  /** How far across the curtains are, and how far open the sash is, from 0 to 1, with where each is going. */
  drawn: number;
  wanted: 0 | 1;
  open: number;
  opening: 0 | 1;
  broken: boolean;
  /** How much of a beating the glass has had. */
  hurt: number;
  shake: number;
};

const DRAWN = 1;
const OPEN = 2;
const BROKEN = 4;
/** Curtains this far across can't be seen past. */
const HIDES = 0.7;

export class Windows {
  readonly #states: State[];
  /** Told when something has changed that matters to anyone trying to get in or out. */
  onMoved: () => void = () => {};

  constructor(
    readonly solids: Solids,
    readonly plans: readonly WindowPlan[],
    /** How each was left: see the numbers above, added together. */
    saved: readonly number[] = [],
  ) {
    this.#states = plans.map((plan, i) => {
      const was = saved[i] ?? 0;
      const [drawn, open] = [was & DRAWN && plan.cover === 'curtains' ? 1 : 0, was & OPEN ? 1 : 0] as const;
      return { plan, name: `window-${i}`, drawn, wanted: drawn, open, opening: open, broken: !!(was & BROKEN), hurt: 0, shake: 0 };
    });
    for (const state of this.#states) this.#glaze(state);
  }

  save(): number[] {
    return this.#states.map(({ wanted, opening, broken }) => (wanted ? DRAWN : 0) + (opening ? OPEN : 0) + (broken ? BROKEN : 0));
  }

  get count(): number {
    return this.#states.length;
  }

  /** What's left of the glass is solid. */
  #glaze({ plan, name, opening, broken }: State): void {
    const { at, width, height } = plan.opening;
    const bottom = plan.y + plan.opening.bottom;
    const [from, to] = opening ? [at - width / 2, plan.sash[0]] : [at - width / 2, at + width / 2];
    if (broken || to - from < 0.02) {
      this.solids.prop(name, null);
      return;
    }
    const off = plan.along === 'x' ? plan.z : plan.x;
    const [low, high] = [off - 0.07, off + 0.07];
    this.solids.prop(
      name,
      plan.along === 'x'
        ? { low: new Vector3(from, bottom, low), high: new Vector3(to, bottom + height, high) }
        : { low: new Vector3(low, bottom, from), high: new Vector3(high, bottom + height, to) },
      undefined,
      undefined,
      'glass',
    );
  }

  indexOf(name: string | null | undefined): number {
    return this.#states.findIndex((state) => state.name === name);
  }

  // Curtains ----------------------------------------------------------------------------

  /** How far across they are, for drawing them and for how dark the room is. */
  drawn(index: number): number {
    return this.#states[index]!.drawn;
  }

  isDrawn(index: number): boolean {
    return this.#states[index]!.wanted === 1;
  }

  draw(index: number, across: boolean): void {
    const state = this.#states[index]!;
    if (state.plan.cover === 'curtains') state.wanted = across ? 1 : 0;
  }

  /** Whether anyone can see in and out of it. */
  clear(index: number): boolean {
    const { plan, drawn } = this.#states[index]!;
    return plan.cover !== 'frosted' && drawn < HIDES;
  }

  /** Whether a straight line from one place to another is stopped by a window that can't be seen through. */
  hides(a: { readonly x: number; readonly z: number; readonly y?: number }, b: { readonly x: number; readonly z: number; readonly y?: number }): boolean {
    for (const { plan, drawn } of this.#states) {
      if (plan.cover !== 'frosted' && drawn < HIDES) continue;
      const { at, width } = plan.opening;
      const [from, to, line, p, q] = plan.along === 'x' ? [a.z, b.z, plan.z, a.x, b.x] : [a.x, b.x, plan.x, a.z, b.z];
      if (from < line === to < line) continue;
      const share = (line - from) / (to - from);
      // Only on the floor the line goes through it at.
      if (Math.abs((a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * share - plan.y) > 1.4) continue;
      if (Math.abs(p + (q - p) * share - at) < width / 2 + 0.1) return true;
    }
    return false;
  }

  // Glass -------------------------------------------------------------------------------

  /** How far open the sash is, for drawing it. */
  openness(index: number): number {
    return this.#states[index]!.open;
  }

  isOpen(index: number): boolean {
    return this.#states[index]!.opening === 1;
  }

  isBroken(index: number): boolean {
    return this.#states[index]!.broken;
  }

  hurtOf(index: number): number {
    return this.#states[index]!.hurt;
  }

  shakeOf(index: number): number {
    return this.#states[index]!.shake;
  }

  /** Whether there's a way through it for anyone who can climb. */
  passable(index: number): boolean {
    const { plan, opening, broken } = this.#states[index]!;
    return plan.climbs && (broken || opening === 1);
  }

  /** Pushes the sash open, or pulls it to. */
  set(index: number, open: boolean): void {
    const state = this.#states[index]!;
    if (state.broken || (state.opening === 1) === open) return;
    state.opening = open ? 1 : 0;
    this.#glaze(state);
    this.onMoved();
  }

  /** Puts the glass out. */
  smash(index: number): boolean {
    const state = this.#states[index]!;
    if (state.broken) return false;
    state.broken = true;
    state.hurt = 1;
    this.#glaze(state);
    this.onMoved();
    return true;
  }

  /** One fist on the glass. Returns whether that broke it. */
  strike(index: number): boolean {
    const state = this.#states[index]!;
    state.shake = 1;
    state.hurt += 1 / SIEGE.glass;
    return state.hurt >= 1 && this.smash(index);
  }

  /** The window something's pointing at, and how far off it is. Curtains and an open window count as much as glass. */
  at(from: Vector3, way: Vector3, reach: number): { readonly index: number; readonly away: number } | null {
    let best: { index: number; away: number } | null = null;
    this.#states.forEach(({ plan }, index) => {
      const { at, width, height } = plan.opening;
      const bottom = plan.y + plan.opening.bottom;
      const [start, step, line] = plan.along === 'x' ? [from.z, way.z, plan.z] : [from.x, way.x, plan.x];
      const away = (line - start) / step;
      if (!(away > 0) || away > (best?.away ?? reach)) return;
      const across = plan.along === 'x' ? from.x + way.x * away : from.z + way.z * away;
      const up = from.y + way.y * away;
      if (Math.abs(across - at) > width / 2 + 0.16 || up < bottom - 0.12 || up > bottom + height + 0.16) return;
      best = { index, away };
    });
    return best;
  }

  /** Moves curtains and sashes along. Returns whether anything did. */
  step(dt: number): boolean {
    let moved = false;
    for (const state of this.#states) {
      if (state.shake) {
        state.shake = state.shake < 0.03 ? 0 : state.shake * Math.exp(-12 * dt);
        moved = true;
      }
      if (state.drawn === state.wanted && state.open === state.opening) continue;
      const go = (now: number, to: number, seconds: number) => (now < to ? Math.min(to, now + dt / seconds) : Math.max(to, now - dt / seconds));
      state.drawn = go(state.drawn, state.wanted, WINDOWS.drawSeconds);
      state.open = go(state.open, state.opening, WINDOWS.openSeconds);
      moved = true;
    }
    return moved;
  }
}
