/**
 * What you can see into from where you are. Every doorway and window only shows as much of the next room as fits in it, so
 * through a front door at the other end of the street there's a bit of somebody's hall, and nothing upstairs.
 */
import { type Matrix4, type Sphere, Vector4 } from 'three';
import type { Plan, Way, WindowPlan } from '../house/plan';
import { RENDER } from '../tuning';

/** A piece of the picture: left, bottom, right and top, from -1 to 1. */
export type Piece = readonly [x0: number, y0: number, x1: number, y1: number];
/** How much of the picture each place shows in, with -1 for outside. Places that aren't here can't be seen. */
export type Seen = ReadonlyMap<number, Piece>;
export type Box = readonly [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];

export const ALL: Piece = [-1, -1, 1, 1];
/** Nearer than this, in metres, something's all round you. */
const CLOSE = 0.06;
const corner = new Vector4();

/** As much of a piece of the picture as a box takes up, or null if it's out of it. `sight` is the camera's. */
export function pieceOf([x0, x1, y0, y1, z0, z1]: Box, sight: Matrix4, within: Piece = ALL): Piece | null {
  let [left, low, right, high] = [Infinity, Infinity, -Infinity, -Infinity];
  let [ahead, behind] = [0, 0];
  const past = [0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const { x, y, w } = corner.set(i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0, 1).applyMatrix4(sight);
    if (x < -w) past[0]!++;
    if (x > w) past[1]!++;
    if (y < -w) past[2]!++;
    if (y > w) past[3]!++;
    if (w < CLOSE) {
      behind++;
      continue;
    }
    ahead++;
    left = Math.min(left, x / w);
    right = Math.max(right, x / w);
    low = Math.min(low, y / w);
    high = Math.max(high, y / w);
  }
  if (!ahead || past.includes(8)) return null;
  // Partly behind you, so there's no saying where its edges are.
  if (behind) return within;
  const [a, b, c, d] = [Math.max(left, within[0]), Math.max(low, within[1]), Math.min(right, within[2]), Math.min(high, within[3])];
  return a < c && b < d ? [a, b, c, d] : null;
}

/** Whether a ball could show in a piece of the picture. `across` and `up` are how much one metre takes up, a metre away. */
export function showsIn(ball: Sphere, view: Matrix4, across: number, up: number, [x0, y0, x1, y1]: Piece): boolean {
  const { x, y, z } = corner.set(ball.center.x, ball.center.y, ball.center.z, 1).applyMatrix4(view);
  const [far, r] = [-z, ball.radius];
  if (far < -r) return false;
  const near = far - r;
  if (near < CLOSE) return true;
  const [a, b] = [(x * across) / far, (y * up) / far];
  const [w, h] = [((r + (Math.abs(x) * r) / far) * across) / near, ((r + (Math.abs(y) * r) / far) * up) / near];
  return a + w > x0 && a - w < x1 && b + h > y0 && b - h < y1;
}

type Place = {
  readonly plan: Plan;
  readonly ways: readonly Way[];
  readonly windows: readonly WindowPlan[];
  /** Whether a door is open, and how far across the curtains are at a window. */
  readonly isOpen: (door: number) => boolean;
  readonly drawn: (window: number) => number;
};

/** Everywhere that shows, through whatever's open. `here` is the room you're in, `region` the house whose rooms can be peered into from its garden. */
export function seenFrom({ plan, ways, windows, isOpen, drawn }: Place, here: number, region: number, eye: { readonly x: number; readonly z: number }, sight: Matrix4): Map<number, Piece> {
  const seen = new Map<number, Piece>([[here, ALL]]);
  const [first, last] = plan.houses[region]!.rooms;
  const look = [here];
  const into = (next: number, from: number, box: Box) => {
    const piece = pieceOf(box, sight, seen.get(from)!);
    if (!piece) return;
    const was = seen.get(next);
    const now: Piece = was ? [Math.min(was[0], piece[0]), Math.min(was[1], piece[1]), Math.max(was[2], piece[2]), Math.max(was[3], piece[3])] : piece;
    // Round in a circle, it shows no more than it did.
    if (was && now.every((edge, i) => Math.abs(edge - was[i]!) < 0.004)) return;
    seen.set(next, now);
    if (!look.includes(next)) look.push(next);
  };
  for (let from = look.shift(); from !== undefined; from = look.shift()) {
    windows.forEach(({ room, x, z, y, along, out, opening: { width, bottom, height }, cover }, i) => {
      if ((from !== room && from !== -1) || cover === 'frosted' || drawn(i) > 0.98) return;
      const next = from === room ? -1 : room;
      // From out of doors you can only make out a room through its window if you go up and look.
      if (next === room && (here !== -1 || y > 0 || room < first || room >= last || Math.hypot(eye.x - x, eye.z - z) > RENDER.peer || (along === 'x' ? eye.z - z : eye.x - x) * out < 0)) return;
      const [w, d] = along === 'x' ? [width / 2, 0.2] : [0.2, width / 2];
      into(next, from!, [x - w, x + w, y + bottom, y + bottom + height, z - d, z + d]);
    });
    for (const { a, b, door, well, along, width, height, x, y, z } of ways) {
      if ((a !== from && b !== from) || (door !== null && !isOpen(door))) continue;
      const [w, d] = along === 'x' ? [width / 2, 0.2] : [0.2, width / 2];
      const [x0, x1, z0, z1] = well ? [well.x0, well.x1, well.z0, well.z1] : [x - w, x + w, z - d, z + d];
      into(a === from ? b : a, from, [x0, x1, y, y + height, z0, z1]);
    }
  }
  return seen;
}
