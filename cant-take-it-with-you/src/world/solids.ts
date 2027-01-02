/**
 * The physics library, kept in one place. Settled things are fixed, so nothing drifts and
 * nothing costs anything; only what's falling moves. Loose cloth isn't in here at all.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import { Box3, Quaternion, Vector3 } from 'three';
import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js';
import type { Posed } from '../art/shapes';
import type { Solid } from '../house/plan';

export type Rapier = typeof RAPIER;
export type Hit = {
  readonly away: number;
  readonly at: Vector3;
  readonly normal: Vector3;
  /** The thing, or null for the house itself. */
  readonly id: string | null;
  readonly kind: Solid['kind'] | 'thing' | 'guard';
  /** Which moving part of the house, such as a door. */
  readonly prop?: string;
};

/** One convex piece of the room as flat faces: a direction out and how far along it, four numbers each. */
export type Part = { readonly low: Vector3; readonly high: Vector3; readonly faces: Float32Array };

type Tag = { readonly id: string | null; readonly kind: Solid['kind'] | 'thing' | 'guard'; readonly prop?: string };
export type Box = { readonly low: Vector3; readonly high: Vector3 };
type Entry = {
  readonly body: RAPIER.RigidBody;
  readonly posed: Posed;
  moving: boolean;
  /** Seconds it has been all but still. */
  still: number;
  /** Seconds since it was let go. */
  time: number;
};

const GRAVITY = 9.81;
const NONE = { x: 0, y: 0, z: 0 };
/** Things hit the house and each other. The player is only ever asked about. */
const THINGS = (0x0001 << 16) | 0x0001;
const PLAYER = (0x0002 << 16) | 0x0000;
/** The van, and the furniture it's shoving along. Nothing else feels it. */
const PLOUGH = (0x0004 << 16) | 0x0004;
const PLOUGHED = (0x0005 << 16) | 0x0005;

type Stood = { readonly at: Vector3; readonly turn: Quaternion };

export class Solids {
  readonly #world: RAPIER.World;
  readonly #tags = new Map<number, Tag>();
  readonly #entries = new Map<string, Entry>();
  readonly #shapes = new Map<string, readonly RAPIER.Shape[]>();
  readonly #person: RAPIER.Collider;
  readonly #house: readonly Part[];
  readonly #skirting: readonly (Box & { readonly out: Vector3 })[];
  /** An open drawer and the backpack, while they're there. */
  #guards: { readonly collider: RAPIER.Collider; readonly part: Part }[] = [];
  /** Parts of the house that move, such as doors. */
  readonly #props = new Map<string, { readonly collider: RAPIER.Collider; readonly part: Part }>();
  #plough: { readonly body: RAPIER.RigidBody; was: Stood; to: Stood } | null = null;
  #stale = true;

  constructor(
    readonly rapier: Rapier,
    house: readonly Solid[],
  ) {
    const world = (this.#world = new rapier.World({ x: 0, y: -GRAVITY, z: 0 }));
    // Tells the solver that a fork is a sensible size for a thing to be.
    world.lengthUnit = 0.25;
    for (const { size, at, kind, out } of house) {
      const shape = out
        ? rapier.ColliderDesc.convexHull(bevelled(size, out))!.setFriction(0.05)
        : rapier.ColliderDesc.cuboid(size[0] / 2, size[1] / 2, size[2] / 2).setFriction(0.8);
      const collider = world.createCollider(shape.setTranslation(...at).setCollisionGroups(THINGS));
      this.#tags.set(collider.handle, { id: null, kind });
    }
    this.#house = house.map(({ size, at }) => {
      const half = new Vector3(...size).multiplyScalar(0.5);
      const low = new Vector3(...at).sub(half);
      const high = new Vector3(...at).add(half);
      return { low, high, faces: boxFaces(low, high) };
    });
    this.#skirting = house.flatMap(({ size, at, out }) => {
      if (!out) return [];
      const half = new Vector3(...size).multiplyScalar(0.5);
      return [{ low: new Vector3(...at).sub(half), high: new Vector3(...at).add(half), out: new Vector3(out[0], 0, out[1]) }];
    });
    this.#person = world.createCollider(
      rapier.ColliderDesc.cylinder(0.8, 0.26).setTranslation(0, -50, 0).setCollisionGroups(PLAYER),
    );
  }

  /** Makes some boxes solid for the time being, all moved and turned together. */
  guard(boxes: readonly Box[], at: Vector3, turn: Quaternion): void {
    this.unguard();
    this.#guards = boxes.map((box) => this.#turnedBox(box, at, turn, 'guard'));
    this.#stale = true;
  }

  #turnedBox({ low, high }: Box, at: Vector3, turn: Quaternion, kind: Tag['kind'], prop?: string): { readonly collider: RAPIER.Collider; readonly part: Part } {
    const n = new Vector3();
    const half = high.clone().sub(low).multiplyScalar(0.5);
    const middle = low.clone().add(half).applyQuaternion(turn).add(at);
    const collider = this.#world.createCollider(
      this.rapier.ColliderDesc.cuboid(half.x, half.y, half.z)
        .setTranslation(middle.x, middle.y, middle.z)
        .setRotation(turn)
        .setFriction(0.2)
        .setCollisionGroups(THINGS),
    );
    this.#tags.set(collider.handle, { id: null, kind, prop });
    const faces = boxFaces(low, high);
    const part = { low: new Vector3(Infinity, Infinity, Infinity), high: new Vector3(-Infinity, -Infinity, -Infinity), faces };
    for (let i = 0; i < 8; i++) {
      n.set(i & 1 ? high.x : low.x, i & 2 ? high.y : low.y, i & 4 ? high.z : low.z).applyQuaternion(turn).add(at);
      part.low.min(n);
      part.high.max(n);
    }
    for (let k = 0; k < faces.length; k += 4) {
      n.fromArray(faces, k).applyQuaternion(turn).toArray(faces, k);
      faces[k + 3]! += n.dot(at);
    }
    return { collider, part };
  }

  /** Puts a moving part of the house somewhere, or takes it away while it's on the move. */
  prop(name: string, box: Box | null, at = new Vector3(), turn = new Quaternion(), kind: Tag['kind'] = 'fixture'): void {
    const was = this.#props.get(name);
    if (was) {
      this.#tags.delete(was.collider.handle);
      this.#world.removeCollider(was.collider, false);
      this.#props.delete(name);
    }
    if (box) this.#props.set(name, this.#turnedBox(box, at, turn, kind, name));
    this.#stale = true;
  }

  /** Something on the move that shoves furniture along with it, and where it has got to. Null once it has stopped. */
  plough(box: Box | null, at = new Vector3(), turn = new Quaternion()): void {
    if (!box) {
      if (this.#plough) this.#world.removeRigidBody(this.#plough.body);
      this.#plough = null;
      return;
    }
    const to: Stood = { at: at.clone(), turn: turn.clone() };
    if (this.#plough) {
      this.#plough.to = to;
      return;
    }
    const { rapier } = this;
    const half = box.high.clone().sub(box.low).multiplyScalar(0.5);
    const middle = box.low.clone().add(half);
    const body = this.#world.createRigidBody(rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(at.x, at.y, at.z).setRotation(turn));
    this.#world.createCollider(rapier.ColliderDesc.cuboid(half.x, half.y, half.z).setTranslation(middle.x, middle.y, middle.z).setFriction(0.1).setCollisionGroups(PLOUGH), body);
    this.#plough = { body, was: to, to };
  }

  /** Sends something that's loose on its way in front of the plough, faster than it was going if need be. */
  shove(id: string, velocity: Vector3, spin: Vector3): void {
    const entry = this.#entries.get(id);
    if (!entry?.moving) return;
    for (let i = 0; i < entry.body.numColliders(); i++) entry.body.collider(i).setCollisionGroups(PLOUGHED);
    entry.time = entry.still = 0;
    entry.body.setLinvel(velocity, true);
    entry.body.setAngvel(spin, true);
  }

  /** Lets go of all the physics, when leaving a place. */
  free(): void {
    this.#world.free();
  }

  /** Takes them away again. Returns where they were. */
  unguard(): Box | null {
    const box = this.guarded;
    for (const { collider } of this.#guards) {
      this.#tags.delete(collider.handle);
      this.#world.removeCollider(collider, false);
    }
    this.#guards = [];
    if (box) this.#stale = true;
    return box;
  }

  get guarded(): Box | null {
    if (!this.#guards.length) return null;
    const [low, high] = [this.#guards[0]!.part.low.clone(), this.#guards[0]!.part.high.clone()];
    for (const { part } of this.#guards) {
      low.min(part.low);
      high.max(part.high);
    }
    return { low, high };
  }

  has(id: string): boolean {
    return this.#entries.has(id);
  }

  ids(): IterableIterator<string> {
    return this.#entries.keys();
  }

  posedOf(id: string): Posed {
    return this.#entries.get(id)!.posed;
  }

  /** Where you're standing, so furniture isn't put down on top of you. */
  stand(x: number, y: number, z: number): void {
    const was = this.#person.translation();
    if (Math.hypot(was.x - x, was.y - y - 0.85, was.z - z) < 0.004) return;
    this.#person.setTranslation({ x, y: y + 0.85, z });
    this.#stale = true;
  }

  add(id: string, posed: Posed, at: Vector3, turn: Quaternion, moving: { velocity: Vector3; spin: Vector3 } | null): void {
    this.remove(id);
    const { rapier } = this;
    const body = this.#world.createRigidBody(
      (moving ? rapier.RigidBodyDesc.dynamic() : rapier.RigidBodyDesc.fixed())
        .setTranslation(at.x, at.y, at.z)
        .setRotation(turn)
        .setLinvel(moving?.velocity.x ?? 0, moving?.velocity.y ?? 0, moving?.velocity.z ?? 0)
        .setAngvel(moving?.spin ?? NONE)
        .setLinearDamping(0.12)
        .setAngularDamping(0.9)
        .setCcdEnabled(true),
    );
    for (const points of posed.hulls) {
      const desc = rapier.ColliderDesc.convexHull(points as Float32Array) ?? this.#boxFor(posed);
      const collider = this.#world.createCollider(
        desc.setDensity(260).setFriction(0.75).setRestitution(0.08).setCollisionGroups(THINGS),
        body,
      );
      this.#tags.set(collider.handle, { id, kind: 'thing' });
    }
    this.#entries.set(id, { body, posed, moving: !!moving, still: 0, time: 0 });
    this.#stale = true;
  }

  remove(id: string): void {
    const entry = this.#entries.get(id);
    if (!entry) return;
    for (let i = 0; i < entry.body.numColliders(); i++) this.#tags.delete(entry.body.collider(i).handle);
    this.#world.removeRigidBody(entry.body);
    this.#boxes.delete(id);
    this.#entries.delete(id);
    this.#stale = true;
  }

  isMoving(id: string): boolean {
    return this.#entries.get(id)?.moving ?? false;
  }

  /** Lets go of something that was settled. */
  release(id: string): void {
    const entry = this.#entries.get(id);
    if (!entry || entry.moving) return;
    entry.moving = true;
    this.#boxes.delete(id);
    entry.still = entry.time = 0;
    entry.body.setBodyType(this.rapier.RigidBodyType.Dynamic, true);
    this.#stale = true;
  }

  where(id: string, at: Vector3, turn: Quaternion): void {
    const { body } = this.#entries.get(id)!;
    const p = body.translation();
    const q = body.rotation();
    at.set(p.x, p.y, p.z);
    turn.set(q.x, q.y, q.z, q.w);
  }

  /** Moves whatever's falling. Returns those that have come to rest, which stay where they are. */
  step(dt: number): string[] {
    this.#world.timestep = Math.min(Math.max(dt, 1 / 240), 1 / 45);
    if (this.#plough) {
      const { body, was, to } = this.#plough;
      body.setTranslation(was.at, false);
      body.setRotation(was.turn, false);
      body.setNextKinematicTranslation(to.at);
      body.setNextKinematicRotation(to.turn);
      this.#plough.was = to;
    }
    this.#world.step();
    this.#stale = false;
    const settled: string[] = [];
    for (const [id, entry] of this.#entries) {
      if (!entry.moving) continue;
      entry.time += dt;
      const v = entry.body.linvel();
      const w = entry.body.angvel();
      const reach = Math.max(entry.posed.high.y - entry.posed.low.y, entry.posed.high.x);
      const speed = Math.hypot(v.x, v.y, v.z) + Math.hypot(w.x, w.y, w.z) * reach * 0.5;
      entry.still = speed < 0.03 ? entry.still + dt : 0;
      const lost = entry.body.translation().y < -1.6;
      if (entry.still < 0.3 && entry.time < 9 && !entry.body.isSleeping() && !lost) continue;
      entry.moving = false;
      entry.body.setBodyType(this.rapier.RigidBodyType.Fixed, false);
      this.#stale = true;
      settled.push(id);
    }
    return settled;
  }

  get anyMoving(): boolean {
    for (const entry of this.#entries.values()) if (entry.moving) return true;
    return false;
  }

  // Asking ------------------------------------------------------------------------------

  /** The library only notices changes when it steps, so take a step too short to matter. */
  #fresh(): void {
    if (!this.#stale) return;
    this.#stale = false;
    const moving = [...this.#entries.values()].filter((entry) => entry.moving);
    const speeds = moving.map(({ body }) => [body.linvel(), body.angvel()] as const);
    this.#world.timestep = 1e-5;
    this.#world.step();
    moving.forEach(({ body }, i) => {
      body.setLinvel(speeds[i]![0], true);
      body.setAngvel(speeds[i]![1], true);
    });
  }

  ray(from: Vector3, way: Vector3, reach: number, skip?: (tag: Tag) => boolean): Hit | null {
    this.#fresh();
    const hit = this.#world.castRayAndGetNormal(
      new this.rapier.Ray(from, way),
      reach,
      true,
      undefined,
      undefined,
      undefined,
      undefined,
      (collider) => {
        const tag = this.#tags.get(collider.handle);
        return !!tag && !skip?.(tag);
      },
    );
    if (!hit) return null;
    const tag = this.#tags.get(hit.collider.handle)!;
    return {
      away: hit.timeOfImpact,
      at: from.clone().addScaledVector(way, hit.timeOfImpact),
      normal: new Vector3(hit.normal.x, hit.normal.y, hit.normal.z),
      ...tag,
    };
  }

  /** The deepest a shape would sink into anything here, and the way out. Null if it's clear. */
  overlap(posed: Posed, at: Vector3, turn: Quaternion, person: boolean, skip?: (tag: Tag) => boolean): { deep: number; out: Vector3 } | null {
    this.#fresh();
    let deep = 0;
    const out = new Vector3();
    for (const shape of this.#shapesOf(posed)) {
      const near: RAPIER.Collider[] = [];
      this.#world.intersectionsWithShape(at, turn, shape, (collider) => {
        near.push(collider);
        return true;
      });
      for (const collider of near) {
        const tag = this.#tags.get(collider.handle);
        if (tag ? skip?.(tag) : !person) continue;
        const contact = collider.contactShape(shape, at, turn, 0);
        if (!contact || -contact.distance <= deep) continue;
        deep = -contact.distance;
        out.set(contact.normal1.x, contact.normal1.y, contact.normal1.z);
      }
    }
    return deep > 0 ? { deep, out } : null;
  }

  /** Moves something out into the room until it's clear of the skirting boards behind it. */
  clearSkirting(posed: Posed, at: Vector3, turn: Quaternion): void {
    for (const { low, high, out } of this.#skirting) {
      const feet = pointsOf(posed, at, turn).filter((p) => p.y < high.y);
      const box = new Box3().setFromPoints(feet);
      if (box.isEmpty() || !box.intersectsBox(new Box3(low, high))) continue;
      const face = Math.max(low.dot(out), high.dot(out));
      const back = Math.min(...feet.map((p) => p.dot(out)));
      if (back < face) at.addScaledVector(out, face - back + 0.0004);
    }
  }

  /** Every thing a shape would sink into at all. */
  touching(posed: Posed, at: Vector3, turn: Quaternion): Set<string> {
    this.#fresh();
    const found = new Set<string>();
    for (const shape of this.#shapesOf(posed)) {
      this.#world.intersectionsWithShape(at, turn, shape, (collider) => {
        const id = this.#tags.get(collider.handle)?.id;
        if (id) found.add(id);
        return true;
      });
    }
    return found;
  }

  /** How far a shape can go before it meets something. */
  sweep(posed: Posed, at: Vector3, turn: Quaternion, way: Vector3, reach: number, skip?: (tag: Tag) => boolean): number {
    this.#fresh();
    let away = reach;
    for (const shape of this.#shapesOf(posed)) {
      const hit = this.#world.castShape(at, turn, way, shape, 0, away, false, undefined, undefined, undefined, undefined, (collider) => {
        const tag = this.#tags.get(collider.handle);
        return !!tag && !skip?.(tag);
      });
      if (hit) away = Math.min(away, hit.time_of_impact);
    }
    return away;
  }

  /** Whether two things' boxes come within `margin` of each other. */
  close(one: string, other: string, margin: number): boolean {
    const a = this.box(one);
    const b = this.box(other);
    return (
      b.low.x < a.high.x + margin &&
      b.high.x > a.low.x - margin &&
      b.low.y < a.high.y + margin &&
      b.high.y > a.low.y - margin &&
      b.low.z < a.high.z + margin &&
      b.high.z > a.low.z - margin
    );
  }

  /** Every convex piece, of the house or of things, that comes within a box. */
  near(low: Vector3, high: Vector3): Part[] {
    const meets = (a: { low: Vector3; high: Vector3 }) =>
      a.low.x < high.x && a.high.x > low.x && a.low.y < high.y && a.high.y > low.y && a.low.z < high.z && a.high.z > low.z;
    const found = [...this.#house, ...this.#guards.map(({ part }) => part), ...[...this.#props.values()].map(({ part }) => part)].filter(meets);
    const at = new Vector3();
    const turn = new Quaternion();
    const n = new Vector3();
    for (const id of this.#entries.keys()) {
      if (!meets(this.box(id))) continue;
      const { posed } = this.#entries.get(id)!;
      this.where(id, at, turn);
      facesOf(posed).forEach((local, i) => {
        const part = { low: new Vector3(Infinity, Infinity, Infinity), high: new Vector3(-Infinity, -Infinity, -Infinity), faces: new Float32Array(local.length) };
        const points = posed.hulls[i]!;
        for (let k = 0; k < points.length; k += 3) {
          n.fromArray(points, k).applyQuaternion(turn).add(at);
          part.low.min(n);
          part.high.max(n);
        }
        if (!meets(part)) return;
        for (let k = 0; k < local.length; k += 4) {
          n.fromArray(local, k).applyQuaternion(turn).toArray(part.faces, k);
          part.faces[k + 3] = local[k + 3]! + n.dot(at);
        }
        found.push(part);
      });
    }
    return found;
  }

  /** Its corners and curves, where it stands in the room. */
  points(id: string): Vector3[] {
    const { posed } = this.#entries.get(id)!;
    const at = new Vector3();
    const turn = new Quaternion();
    this.where(id, at, turn);
    return pointsOf(posed, at, turn);
  }

  readonly #boxes = new Map<string, { low: Vector3; high: Vector3 }>();
  box(id: string): { low: Vector3; high: Vector3 } {
    const known = this.#boxes.get(id);
    if (known) return known;
    const low = new Vector3(Infinity, Infinity, Infinity);
    const high = low.clone().negate();
    for (const point of this.points(id)) {
      low.min(point);
      high.max(point);
    }
    const box = { low, high };
    if (!this.isMoving(id)) this.#boxes.set(id, box);
    return box;
  }

  #shapesOf(posed: Posed): readonly RAPIER.Shape[] {
    let shapes = this.#shapes.get(posed.key);
    if (!shapes) {
      shapes = posed.hulls.map((points) => new this.rapier.ConvexPolyhedron(points as Float32Array, null));
      this.#shapes.set(posed.key, shapes);
    }
    return shapes;
  }

  #boxFor({ low, high }: Posed): RAPIER.ColliderDesc {
    return this.rapier.ColliderDesc.cuboid(
      Math.max((high.x - low.x) / 2, 0.001),
      Math.max((high.y - low.y) / 2, 0.001),
      Math.max((high.z - low.z) / 2, 0.001),
    ).setTranslation((low.x + high.x) / 2, (low.y + high.y) / 2, (low.z + high.z) / 2);
  }
}

/** How far down the front of a skirting board its top slopes. Too steep for anything to stay on. */
const BEVEL = 0.05;
function bevelled([w, h, d]: readonly [number, number, number], [ox, oz]: readonly [number, number]): Float32Array {
  const points: number[] = [];
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const front = x * ox + z * oz > 0;
      points.push((x * w) / 2, -h / 2, (z * d) / 2, (x * w) / 2, h / 2 - (front ? BEVEL : 0), (z * d) / 2);
    }
  }
  return Float32Array.from(points);
}

function boxFaces(low: Vector3, high: Vector3): Float32Array {
  return new Float32Array([1, 0, 0, high.x, -1, 0, 0, -low.x, 0, 1, 0, high.y, 0, -1, 0, -low.y, 0, 0, 1, high.z, 0, 0, -1, -low.z]);
}

const faceCache = new WeakMap<Posed, Float32Array[]>();
/** The flat faces of each piece of a shape. */
function facesOf(posed: Posed): Float32Array[] {
  let all = faceCache.get(posed);
  if (all) return all;
  all = posed.hulls.map((flat) => {
    const points: Vector3[] = [];
    for (let i = 0; i < flat.length; i += 3) points.push(new Vector3().fromArray(flat, i));
    const faces: number[] = [];
    for (const { normal, constant } of new ConvexHull().setFromPoints(points).faces) {
      let known = false;
      for (let i = 0; i < faces.length && !known; i += 4) {
        known = faces[i]! * normal.x + faces[i + 1]! * normal.y + faces[i + 2]! * normal.z > 0.9995 && Math.abs(faces[i + 3]! - constant) < 5e-4;
      }
      if (!known) faces.push(normal.x, normal.y, normal.z, constant);
    }
    if (faces.length >= 16) return Float32Array.from(faces);
    const low = new Vector3(Infinity, Infinity, Infinity);
    const high = low.clone().negate();
    for (const p of points) {
      low.min(p);
      high.max(p);
    }
    return boxFaces(low, high);
  });
  faceCache.set(posed, all);
  return all;
}

export function pointsOf(posed: Posed, at: Vector3, turn: Quaternion): Vector3[] {
  return posed.hulls.flatMap((points) => {
    const out: Vector3[] = [];
    for (let i = 0; i < points.length; i += 3) out.push(new Vector3().fromArray(points, i).applyQuaternion(turn).add(at));
    return out;
  });
}
