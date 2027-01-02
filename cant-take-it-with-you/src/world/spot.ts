/** Works out where a held thing would go: on a surface, against a wall, or hung on one. */
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Posed } from '../art/shapes';
import { typeOf, type TypeKey } from '../items/catalogue';
import { outlineOf, outOf } from '../player/walk';
import { PLACING } from '../tuning';
import { pointsOf, type Hit, type Solids } from './solids';

export type Held = {
  readonly type: TypeKey;
  readonly variation: number;
  /** How it stands, already turned to its resting side. */
  readonly posed: Posed;
  /** How it hangs on a wall, if it does. */
  readonly hung: Posed | null;
  /** Tilted back, so it wants a wall behind it. */
  readonly leans: boolean;
  /** Turned by the player, in radians, on top of facing you. */
  readonly spin: number;
};

export type Aim = {
  readonly eye: Vector3;
  readonly way: Vector3;
  readonly yaw: number;
  readonly reach: number;
  /** Somewhere it has to stay inside, such as a room it's too big to leave. */
  readonly within?: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number } | null;
};

export type Spot = {
  readonly at: Vector3;
  readonly turn: Quaternion;
  readonly posed: Posed;
  readonly wall: boolean;
  /** Whether it'll stay there. Otherwise it falls. */
  readonly stable: boolean;
};

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);
const about = (yaw: number) => new Quaternion().setFromAxisAngle(UP, yaw);
const underfoot = (tag: { id: string | null }, isRug: (id: string) => boolean) => tag.id !== null && isRug(tag.id);

/** How deep it may sink into its neighbours and still count as fitting. */
const squashOf = ({ low, high }: Posed) =>
  Math.min(PLACING.squash, Math.min(high.x - low.x, high.y - low.y, high.z - low.z) * PLACING.squashShare);

export type Questions = {
  readonly solids: Solids;
  readonly isRug: (id: string) => boolean;
  readonly onWall: (id: string) => boolean;
};

export function findSpot(q: Questions, held: Held, aim: Aim): Spot | null {
  const search = seekSpot(q, held, aim);
  for (;;) {
    const { done, value } = search.next();
    if (done) return value;
  }
}

/** The same, stopping for breath after each place it tries: a big thing in a full room can take a while. */
export function* seekSpot(q: Questions, held: Held, aim: Aim): Generator<undefined, Spot | null> {
  const { solids } = q;
  const type = typeOf(held.type);
  const { eye, way, yaw } = aim;
  const deep = Math.max(held.posed.high.z - held.posed.low.z, held.posed.high.x - held.posed.low.x) / 2;
  const reach = aim.reach + Math.min(deep, 0.5);

  if (held.hung) {
    const hit = solids.ray(eye, way, reach, (tag) => tag.id !== null && q.onWall(tag.id));
    const spot = hit && hang(q, held, hit);
    if (spot) return spot;
  }
  if (type.under) return lay(q, held, aim);

  const hit = solids.ray(eye, way, reach);
  const target = hit ? hit.at.clone() : eye.clone().addScaledVector(way, reach);
  const seen = target.clone().addScaledVector(way, -0.02);
  const flatWay = new Vector3(way.x, 0, way.z);
  if (flatWay.lengthSq() < 1e-4) flatWay.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  flatWay.normalize();

  let turn = about(yaw + held.spin);
  if (hit && hit.normal.y < 0.6) {
    // Looking at the side of something: in front of it, then down to whatever's there.
    const side = new Vector3(hit.normal.x, 0, hit.normal.z);
    if (side.lengthSq() > 1e-4) target.addScaledVector(side.normalize(), reachAlong(held.posed, turn, side) + 0.012);
    if (hit.normal.y < -0.5) target.y -= held.posed.high.y + 0.02;
    // Something tall starts no higher than the ceiling allows.
    const ceiling = solids.ray(target, UP, 3, (tag) => tag.id !== null);
    if (ceiling) target.y = Math.min(target.y, Math.max(ceiling.at.y - held.posed.high.y - 0.03, 0.02));
  }
  if (type.backed || held.leans) {
    const wall = nearestWall(solids, target, held.posed);
    if (wall) {
      const facing = Math.atan2(wall.normal.x, wall.normal.z);
      turn = about(facing + held.spin);
      const gap = reachAlong(held.posed, turn, wall.normal.clone().negate()) + 0.004;
      target.addScaledVector(wall.normal, gap - wall.away);
    }
  }

  // Straight there if it fits, or the nearest place that does.
  const sideways = new Vector3(flatWay.z, 0, -flatWay.x);
  const step = MathUtils.clamp(deep * 0.35, 0.05, 0.16);
  for (const [back, across] of NEARBY) {
    const from = target.clone().addScaledVector(flatWay, -back * step).addScaledVector(sideways, across * step);
    const at = rest(q, held.posed, from, turn, flatWay);
    const { within } = aim;
    if (at && within && (at.x < within.x0 || at.x > within.x1 || at.z < within.z0 || at.z > within.z1)) continue;
    if (at && beyondWall(solids, seen, at, held.posed)) continue;
    if (at) return { at, turn, posed: held.posed, wall: false, stable: steady(q, held.posed, at, turn) };
    yield;
  }
  return null;
}

/** Whether there's a wall, a window or a door between where you're looking and where something's ended up, as when it's too deep for the gap and comes out the far side. */
function beyondWall(solids: Solids, seen: Vector3, at: Vector3, posed: Posed): boolean {
  const to = at.clone();
  to.y += Math.min((posed.low.y + posed.high.y) / 2, 1);
  const way = to.sub(seen);
  const far = way.length();
  return far > 0.05 && !!solids.ray(seen, way.divideScalar(far), far, (tag) => tag.kind !== 'wall' && tag.kind !== 'glass' && !tag.prop?.startsWith('door'));
}

/** Steps to try around a spot that's taken: back towards you, and to either side. Nearest first. */
const NEARBY = [-1, 0, 1, 2, 3, 4]
  .flatMap((back) => [0, -1, 1, -2, 2, -3, 3].map((across) => [back, across] as const))
  .filter(([back, across]) => Math.hypot(back, across) < 4.2)
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
  .slice(0, 26);

/** How far a shape reaches from its middle in one direction. */
export function reachAlong(posed: Posed, turn: Quaternion, way: Vector3): number {
  const local = way.clone().applyQuaternion(turn.clone().invert());
  let far = 0;
  for (const points of posed.hulls) {
    for (let i = 0; i < points.length; i += 3) {
      far = Math.max(far, points[i]! * local.x + points[i + 1]! * local.y + points[i + 2]! * local.z);
    }
  }
  return far;
}

function nearestWall(solids: Solids, target: Vector3, posed: Posed): Hit | null {
  const reach = (posed.high.z - posed.low.z) / 2 + PLACING.wallPull;
  const from = target.clone();
  from.y = Math.max(from.y, 0) + 0.32;
  let best: Hit | null = null;
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const) {
    const hit = solids.ray(from, new Vector3(x, 0, z), best?.away ?? reach, (tag) => tag.kind !== 'wall');
    if (hit && hit.away > 0.001) best = hit;
  }
  return best;
}

/** Eases it clear of its neighbours, then lowers it until it touches something. */
function rest(q: Questions, posed: Posed, from: Vector3, turn: Quaternion, away: Vector3): Vector3 | null {
  const { solids } = q;
  const rug = (tag: { id: string | null }) => underfoot(tag, q.isRug);
  const allowed = squashOf(posed);
  const person = posed.high.y > 0.3;
  const at = from.clone();
  // Rugs and creases underfoot shouldn't count as something in the way.
  at.y += 0.016;
  let clear = false;
  for (let i = 0; i < 9; i++) {
    const hit = solids.overlap(posed, at, turn, person, rug);
    if (!hit || hit.deep <= allowed) {
      clear = true;
      break;
    }
    const { out, deep } = hit;
    const level = Math.hypot(out.x, out.z);
    if (level > 0.35) {
      at.x += (out.x / level) * (deep - allowed * 0.6);
      at.z += (out.z / level) * (deep - allowed * 0.6);
    } else if (out.y > 0 && deep < 0.05) {
      at.y += deep + 0.001;
    } else {
      at.addScaledVector(away, -Math.max(deep, 0.02));
    }
    if (Math.hypot(at.x - from.x, at.z - from.z) > 0.7) return null;
  }
  if (!clear) return null;
  // A thing wedged between neighbours still has to come down, so ignore what it's already squashed against.
  const beside = solids.touching(posed, at, turn);
  // Skirting is never what something stands on: it goes past, to the floor in front.
  const drop = solids.sweep(posed, at, turn, DOWN, 4, (tag) => tag.kind === 'skirting' || (tag.id !== null && beside.has(tag.id)));
  if (drop >= 4) return null;
  at.y -= drop;
  solids.clearSkirting(posed, at, turn);
  // Nothing's left up on the van.
  if (solids.ray(new Vector3(at.x, at.y + 0.03, at.z), DOWN, 0.08)?.kind === 'van') return null;
  // It may have come down into something it was squashed against higher up.
  const end = solids.overlap(posed, at, turn, person, rug);
  return end && end.deep > allowed + 0.004 ? null : at;
}

/** Whether something would stay put: what's under it must reach round its middle. */
export function steady(q: Questions, posed: Posed, at: Vector3, turn: Quaternion, without?: ReadonlySet<string>): boolean {
  const points = pointsOf(posed, at, turn);
  const lowest = Math.min(...points.map((p) => p.y));
  // Rounded undersides count too: soft things and bottles on their sides stay where they're put.
  const near = Math.min(Math.max(0.014, (posed.high.y - posed.low.y) * 0.25), 0.03);
  const feet = points.filter((p) => p.y < lowest + near);
  const skip = without && ((tag: { id: string | null }) => tag.id !== null && without.has(tag.id));
  // Halfway points too, so a long shelf across two bricks counts.
  const middle = feet.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(feet.length);
  const tries = [...feet, ...feet.map((p) => p.clone().lerp(middle, 0.5)), middle];
  const held: [number, number][] = [];
  for (const p of tries) {
    const hit = q.solids.ray(new Vector3(p.x, p.y + 0.012, p.z), DOWN, p.y - lowest + 0.03, skip);
    if (hit && hit.kind !== 'skirting') held.push([p.x, p.z]);
  }
  if (held.length < 2) return false;
  let [x, z, weight] = [0, 0, 0];
  for (const hull of posed.hulls) {
    const box = boundsOf(hull);
    const size = box.size.x * box.size.y * box.size.z;
    const c = box.middle.applyQuaternion(turn);
    x += c.x * size;
    z += c.z * size;
    weight += size;
  }
  const [cx, cz] = [at.x + x / (weight || 1), at.z + z / (weight || 1)];
  let outline = outlineOf(held);
  if (outline.length < 3) {
    const [a, b] = [held[0]!, held.at(-1)!];
    outline = [a, b, [b[0] + 1e-4, b[1] + 1e-4]];
  }
  const { away, nx, nz } = outOf(outline, cx, cz);
  if (away < 0.008) return true;
  // It's leaning. That's fine if there's something behind its top edge to lean on.
  const highest = Math.max(...points.map((p) => p.y));
  const over = new Vector3(nx, 0, nz);
  return points.some((p) => {
    if (p.y < lowest + (highest - lowest) * 0.6) return false;
    return !!q.solids.ray(p.clone().addScaledVector(over, -0.012), over, 0.04, skip);
  });
}

function boundsOf(points: Float32Array): { middle: Vector3; size: Vector3 } {
  const low = new Vector3(Infinity, Infinity, Infinity);
  const high = low.clone().negate();
  const p = new Vector3();
  for (let i = 0; i < points.length; i += 3) {
    p.fromArray(points, i);
    low.min(p);
    high.max(p);
  }
  return { middle: low.clone().add(high).multiplyScalar(0.5), size: high.sub(low) };
}

/** Flat against the wall you're looking at, slid along it if something's in the way. */
function hang(q: Questions, held: Held, hit: Hit): Spot | null {
  if (hit.kind !== 'wall' || Math.abs(hit.normal.y) > 0.1) return null;
  const posed = held.hung!;
  const facing = about(Math.atan2(hit.normal.x, hit.normal.z));
  const turn = facing.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -held.spin));
  const at = hit.at.clone().addScaledVector(hit.normal, 0.002);
  const allowed = squashOf(posed);
  const touchingWall = (tag: { kind: string }) => tag.kind === 'wall';
  for (let i = 0; i < 10; i++) {
    const meets = q.solids.overlap(posed, at, turn, false, touchingWall);
    if (!meets || meets.deep <= allowed) {
      // Every corner needs wall behind it: no hanging over a window or off the edge of a chimney.
      const back = pointsOf(posed, at, turn).filter((p) => p.clone().sub(at).dot(hit.normal) < 0.012);
      const backed = back.every((p) => {
        const wall = q.solids.ray(p.clone().addScaledVector(hit.normal, 0.02), hit.normal.clone().negate(), 0.05, (tag) => tag.id !== null);
        return wall?.kind === 'wall';
      });
      return backed && at.y - hit.at.y < 0.5 ? { at, turn, posed, wall: true, stable: true } : null;
    }
    // Slide along the wall, never off it: whichever way is shortest past what's there.
    const across = new Vector3(0, 1, 0).cross(hit.normal);
    const mine = spanOf(pointsOf(posed, at, turn), across);
    let shift: Vector3 | null = null;
    for (const id of q.solids.touching(posed, at, turn)) {
      const theirs = spanOf(q.solids.points(id), across);
      const sideways = mine.from + mine.to < theirs.from + theirs.to ? theirs.from - mine.to : theirs.to - mine.from;
      const upwards = mine.low + mine.high < theirs.low + theirs.high ? theirs.low - mine.high : theirs.high - mine.low;
      shift = Math.abs(sideways) < Math.abs(upwards) ? across.clone().multiplyScalar(sideways) : new Vector3(0, upwards, 0);
      break;
    }
    if (!shift) {
      // Up against part of the house instead, like a mantelpiece or a window board.
      shift = meets.out.addScaledVector(hit.normal, -meets.out.dot(hit.normal));
      if (shift.lengthSq() < 0.05) return null;
      shift.setLength(meets.deep + 0.001);
    }
    at.add(shift);
    if (at.distanceTo(hit.at) > 0.6) return null;
  }
  return null;
}

/** How far some points stretch across a wall and up it. */
function spanOf(points: readonly Vector3[], across: Vector3): { from: number; to: number; low: number; high: number } {
  const along = points.map((p) => p.dot(across));
  const up = points.map((p) => p.y);
  return { from: Math.min(...along), to: Math.max(...along), low: Math.min(...up), high: Math.max(...up) };
}

/** Rugs go flat on the floor, under anything already standing there. */
function lay(q: Questions, held: Held, { eye, way, yaw, reach }: Aim): Spot | null {
  const thing = (tag: { id: string | null }) => tag.id !== null;
  const hit = q.solids.ray(eye, way, reach + 0.7, thing);
  const from = hit ? hit.at.clone().addScaledVector(hit.normal, 0.05) : eye.clone().addScaledVector(way, reach);
  const turn = about(yaw + held.spin);
  const { posed } = held;
  // Keep it off the walls, but let one side meet them.
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const) {
    const out = new Vector3(x, 0, z);
    const need = reachAlong(posed, turn, out) + 0.03;
    const wall = q.solids.ray(new Vector3(from.x, 0.3, from.z), out, need, (tag) => tag.id !== null);
    if (wall) from.addScaledVector(out, wall.away - need);
  }
  const floor = q.solids.ray(new Vector3(from.x, Math.max(from.y, 0.1), from.z), DOWN, 4, thing);
  if (!floor || floor.kind !== 'floor') return null;
  let y = floor.at.y;
  const at = new Vector3(from.x, y + 0.001, from.z);
  for (const id of q.solids.touching(posed, at, turn)) if (q.isRug(id)) y = Math.max(y, q.solids.box(id).high.y);
  at.y = y;
  return { at, turn, posed, wall: false, stable: true };
}
