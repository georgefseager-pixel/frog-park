/**
 * Draws everything out in the open. Things that look alike are drawn together, small far-off
 * ones more simply, and what's behind you not at all.
 */
import {
  type BufferAttribute,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  type PerspectiveCamera,
  Quaternion,
  Sphere,
  Vector3,
} from 'three';
import { clothMaterial } from '../art/fabrics';
import { hanger } from '../art/hanger';
import { seedOf, solidOf, type Posed, type Solid } from '../art/shapes';
import { restsOf, typeOf } from '../items/catalogue';
import { plotAt, roomAt } from '../house/plan';
import { hungOf } from '../rummage/cloth';
import { clothMesh, relightCloth } from '../rummage/look';
import { ALL, showsIn, type Seen } from '../scene/seen';
import { RENDER } from '../tuning';
import { isSpread, type World } from './world';

type Thing = { readonly kind: Kind; readonly matrix: Matrix4; readonly ball: Sphere; room: number; house: number };

/** Which rooms can be seen into, or null for all of them, and which house's shadows are being drawn. */
export type Drawn = { readonly seen: Seen | null; readonly region: number; /** Whether what's behind you out of doors can be seen as well, in a mirror. */ readonly round?: boolean };

/** Everything that shares one shape and one look. */
type Kind = {
  readonly solid: Solid;
  readonly things: Map<string, Thing>;
  near: InstancedMesh[];
  far: InstancedMesh[];
  /** Every one of them, wherever it is, and only for its shadow. */
  shade: InstancedMesh[];
  room: number;
  /** What was last sent to the graphics chip, to avoid sending it again. */
  order: string;
  changed: boolean;
  all: number;
};

/** Never seen. */
const SHADE = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const SHADE_BOTH = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });
const PLAIN = new Color(1, 1, 1);
const LIT = new Color(1.42, 1.34, 1.18);

export class WorldView {
  readonly root = new Group();
  /** What's only there for its shadow. Kept out of sight but for the moment when shadows are drawn. */
  readonly shades = new Group();
  readonly #kinds = new Map<string, Kind>();
  readonly #things = new Map<string, Thing>();
  readonly #cloths = new Map<string, Mesh>();
  readonly #hidden = new Set<string>();
  readonly #litCloth = new Map<string, MeshStandardMaterial>();
  #lit: string | null = null;
  /** Set when a shadow might have changed. */
  shadowsStale = true;

  constructor(readonly world: World) {
    this.root.add(this.shades);
    this.shades.visible = false;
    for (const { id } of world.items()) this.moved(id);
  }

  /** Brings the drawing of one thing up to date. */
  moved(id: string): void {
    this.shadowsStale = true;
    if (!this.world.store.has(id)) {
      this.#dropCloth(id);
      this.#dropThing(id);
      return;
    }
    const item = this.world.store.get(id);
    const { location, type, variation } = item;
    const gone = location.place !== 'world' || this.#hidden.has(id);
    if (gone || !isSpread(type, location.rest)) this.#dropCloth(id);
    if (gone || isSpread(type, location.rest)) this.#dropThing(id);
    if (gone) return;
    if (isSpread(type, location.rest)) {
      this.#drawCloth(id);
      return;
    }

    if (typeOf(type).cloth) {
      this.#drawFolded(id);
      return;
    }
    const { model } = restsOf(type)[location.wall ? 0 : location.rest % restsOf(type).length]!;
    const solid = solidOf(type, variation, location.wall ? typeOf(type).hung : model, this.world.looks(id));
    let thing = this.#things.get(id);
    if (thing && thing.kind.solid !== solid) {
      this.#dropThing(id);
      thing = undefined;
    }
    if (!thing) {
      const kind = this.#kindFor(solid);
      thing = { kind, matrix: new Matrix4(), ball: new Sphere(), room: -1, house: 0 };
      kind.things.set(id, thing);
      this.#things.set(id, thing);
    }
    const at = new Vector3();
    const turn = new Quaternion();
    this.world.solids.where(id, at, turn);
    // The record is exact; the physics keeps fewer decimal places.
    if (!this.world.isMoving(id)) {
      at.fromArray(location.at);
      turn.fromArray(location.turn);
    }
    const posed = this.world.posedFor(item, location.rest, location.wall);
    matrixFor(posed, at, turn, thing.matrix);
    const { low, high } = this.world.solids.box(id);
    thing.ball.center.copy(low).add(high).multiplyScalar(0.5);
    thing.ball.radius = low.distanceTo(high) / 2;
    const { x, y, z } = thing.ball.center;
    thing.room = roomAt(this.world.plan, x, z, y);
    thing.house = plotAt(this.world.plan, x);
    thing.kind.changed = true;
  }

  /** Lets go of everything drawn, when leaving for somewhere else. Shapes and paints are shared, and stay. */
  free(): void {
    for (const { near, far, shade } of this.#kinds.values()) for (const mesh of [...near, ...far, ...shade]) mesh.dispose();
    for (const mesh of this.#cloths.values()) mesh.geometry.dispose();
    this.root.clear();
  }

  hide(id: string, hidden: boolean): void {
    if (hidden === this.#hidden.has(id)) return;
    if (hidden) this.#hidden.add(id);
    else this.#hidden.delete(id);
    if (this.world.store.has(id)) this.moved(id);
  }

  showAll(): void {
    for (const id of [...this.#hidden]) this.hide(id, false);
  }

  /** Brightens one thing, to show what a button would act on. */
  light(id: string | null): void {
    if (id === this.#lit) return;
    for (const each of [this.#lit, id]) {
      if (!each) continue;
      const thing = this.#things.get(each);
      if (thing) thing.kind.changed = true;
    }
    this.#lightCloth(this.#lit, false);
    this.#lit = id;
    this.#lightCloth(id, true);
  }

  /** Decides what to draw, and how finely, for this frame. */
  update(camera: PerspectiveCamera, viewHeight: number, { seen, region, round = false }: Drawn): void {
    const { matrixWorldInverse: view, projectionMatrix: sight } = camera;
    const [across, up] = [sight.elements[0]!, sight.elements[5]!];
    const scale = viewHeight / 2 / Math.tan((camera.fov * Math.PI) / 360);
    this.#showCloths(seen);
    for (const kind of this.#kinds.values()) {
      const near: string[] = [];
      const far: string[] = [];
      const rest: string[] = [];
      for (const [id, { ball, room, house }] of kind.things) {
        const piece = seen ? seen.get(room) : house === region ? ALL : undefined;
        if (!piece || (!(round && room < 0) && !showsIn(ball, view, across, up, piece))) {
          // Out of sight, it's only there for its shadow.
          if (house === region) rest.push(id);
        } else {
          const away = Math.max(ball.center.distanceTo(camera.position) - ball.radius, 0.05);
          (((ball.radius * scale) / away > RENDER.nearPixels ? near : far) as string[]).push(id);
        }
      }
      const order = `${near.join()}|${far.join()}|${rest.length}|${region}`;
      if (!kind.changed && order === kind.order) continue;
      kind.order = order;
      kind.changed = false;
      this.#fill(kind.near, near, near.length);
      this.#fill(kind.far, far, far.length);
      // Where they are in the list doesn't matter, so it's only sent when something has moved.
      kind.all = near.length + far.length + rest.length;
      const all = [...near, ...far, ...rest];
      this.#fill(kind.shade, all, 0);
      // No light shines on more than a room or two, so most of them can be left out of it.
      const ball = new Sphere().makeEmpty();
      for (const id of all) ball.union(this.#things.get(id)!.ball);
      for (const mesh of kind.shade) mesh.boundingSphere = ball;
    }
  }

  /** Draws shadows, with everything in the house there to cast them, whether or not you can see it. */
  cast(region: number, draw: () => void): void {
    const hidden = [...this.#cloths.values()].filter(({ visible, geometry }) => !visible && plotAt(this.world.plan, geometry.boundingSphere?.center.x ?? 0) === region);
    for (const each of [this.shades, ...hidden]) each.visible = true;
    draw();
    for (const each of [this.shades, ...hidden]) each.visible = false;
  }

  #showCloths(seen: Drawn['seen']): void {
    for (const mesh of this.#cloths.values()) {
      const { center } = mesh.geometry.boundingSphere ?? { center: null };
      if (!center) continue;
      mesh.visible = !seen || seen.has(roomAt(this.world.plan, center.x, center.z, center.y));
    }
  }

  /** What's drawn now, for the counter in the corner. */
  get count(): number {
    return this.#things.size + this.#cloths.size;
  }

  #fill(meshes: readonly InstancedMesh[], ids: readonly string[], seen: number): void {
    for (const mesh of meshes) {
      ids.forEach((id, i) => {
        mesh.setMatrixAt(i, this.#things.get(id)!.matrix);
        if (mesh.instanceColor) mesh.setColorAt(i, id === this.#lit ? LIT : PLAIN);
      });
      mesh.count = seen;
      // Getting ready to draw none of something takes as long as drawing one.
      if (!mesh.castShadow) mesh.visible = seen > 0;
      if (!ids.length) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  #kindFor(solid: Solid): Kind {
    let kind = this.#kinds.get(solid.key);
    if (!kind) {
      kind = { solid, things: new Map(), near: [], far: [], shade: [], room: 0, order: '', changed: true, all: 0 };
      this.#kinds.set(solid.key, kind);
    }
    if (kind.things.size + 1 > kind.room) this.#makeRoom(kind, Math.max(4, kind.room * 2));
    return kind;
  }

  #makeRoom(kind: Kind, room: number): void {
    for (const mesh of [...kind.near, ...kind.far, ...kind.shade]) {
      mesh.removeFromParent();
      mesh.dispose();
    }
    const rough = kind.solid.rough();
    kind.room = room;
    kind.changed = true;
    kind.near = kind.solid.meshes.map(({ geometry, material }) => new InstancedMesh(geometry, material, room));
    kind.far = kind.solid.meshes.map(({ material }, i) => new InstancedMesh(rough[i]!, material, room));
    kind.shade = kind.solid.shade().map(({ geometry, both }) => {
      const mesh = new InstancedMesh(geometry, both ? SHADE_BOTH : SHADE, room);
      mesh.castShadow = true;
      // Every one casts a shadow, whether or not it's in view itself, and that's all this is for.
      mesh.onBeforeShadow = () => (mesh.count = kind.all);
      mesh.onAfterShadow = () => (mesh.count = 0);
      return mesh;
    });
    for (const mesh of [...kind.near, ...kind.far, ...kind.shade]) {
      mesh.frustumCulled = mesh.castShadow;
      mesh.matrixAutoUpdate = false;
      mesh.count = 0;
      (mesh.castShadow ? this.shades : this.root).add(mesh);
    }
    for (const mesh of [...kind.near, ...kind.far]) {
      mesh.visible = false;
      mesh.receiveShadow = true;
      mesh.setColorAt(0, PLAIN);
    }
  }

  #dropThing(id: string): void {
    const thing = this.#things.get(id);
    if (!thing) return;
    thing.kind.things.delete(id);
    thing.kind.changed = true;
    this.#things.delete(id);
  }

  // Cloth -------------------------------------------------------------------------------

  #clothFor(id: string): Mesh {
    let mesh = this.#cloths.get(id);
    if (!mesh) {
      const { type, variation, torn } = this.world.store.get(id);
      const { model, variations } = typeOf(type);
      mesh = clothMesh(this.world.clothFor(id), clothMaterial(model, variations[variation]!.look, torn));
      mesh.frustumCulled = true;
      mesh.matrixAutoUpdate = false;
      this.#cloths.set(id, mesh);
      this.root.add(mesh);
      if (id === this.#lit) this.#lightCloth(id, true);
    }
    return mesh;
  }

  #drawCloth(id: string): void {
    const loose = this.world.loose.get(id);
    if (!loose) return;
    this.#clothFor(id).clear();
    this.#setPoints(id, loose.points);
  }

  #drawFolded(id: string): void {
    const cloth = this.world.clothFor(id);
    const item = this.world.store.get(id);
    if (item.location.place !== 'world') return;
    const at = new Vector3();
    const turn = new Quaternion();
    this.world.solids.where(id, at, turn);
    const { wall, rest } = item.location;
    const { offset } = this.world.posedFor(item, rest, wall);
    const from = wall ? hungOf(cloth, seedOf(id)) : cloth.folded;
    const points = new Float32Array(from.length);
    const p = new Vector3();
    for (let i = 0; i < points.length; i += 3) {
      p.fromArray(from, i).add(offset).applyQuaternion(turn).add(at).toArray(points, i);
    }
    this.#setPoints(id, points);
    const mesh = this.#clothFor(id);
    mesh.clear();
    if (!wall) return;
    const wire = hanger(item.type);
    wire.matrixAutoUpdate = false;
    wire.matrix.compose(offset.clone().applyQuaternion(turn).add(at), turn, new Vector3(1, 1, 1));
    mesh.add(wire);
  }

  #setPoints(id: string, points: Float32Array): void {
    const { geometry } = this.#clothFor(id);
    const position = geometry.getAttribute('position') as BufferAttribute;
    (position.array as Float32Array).set(points);
    position.needsUpdate = true;
    relightCloth(geometry, this.world.clothFor(id));
    geometry.computeBoundingSphere();
  }

  #dropCloth(id: string): void {
    const mesh = this.#cloths.get(id);
    if (!mesh) return;
    this.root.remove(mesh);
    mesh.geometry.dispose();
    this.#cloths.delete(id);
  }

  #lightCloth(id: string | null, on: boolean): void {
    const mesh = id && this.#cloths.get(id);
    if (!mesh || !id) return;
    const { type, variation, torn } = this.world.store.get(id);
    const { model, variations } = typeOf(type);
    const plain = clothMaterial(model, variations[variation]!.look, torn);
    if (!on) {
      mesh.material = plain;
      return;
    }
    const key = `${model}-${variation}${torn ? '~torn' : ''}`;
    let lit = this.#litCloth.get(key);
    if (!lit) {
      lit = plain.clone();
      lit.color.copy(LIT);
      this.#litCloth.set(key, lit);
    }
    mesh.material = lit;
  }
}

/** Puts a moving copy of something out in the open, such as a chest with real drawers, exactly where the thing itself is. */
export function standIn(copy: Object3D, world: World, id: string): void {
  modelAt(world, id).decompose(copy.position, copy.quaternion, copy.scale);
  copy.updateMatrixWorld(true);
}

/** From how the model of something is made to where it is, for whatever has to go exactly on it. */
export function modelAt(world: World, id: string): Matrix4 {
  const item = world.store.get(id);
  const { location, type, variation } = item;
  if (location.place !== 'world') throw new Error(`${id} isn't out in the open`);
  // The one everybody sees was centred when it was made, and the copy wasn't.
  return matrixFor(world.posedFor(item, location.rest, location.wall), new Vector3(...location.at), new Quaternion(...location.turn), new Matrix4()).multiply(solidOf(type, variation, location.wall ? typeOf(type).hung : undefined).fit);
}

/** Where to draw a model so that its resting shape sits at a place, turned. */
export function matrixFor(posed: Posed, at: Vector3, turn: Quaternion, out: Matrix4): Matrix4 {
  const inner = new Matrix4().compose(posed.offset, posed.turn, new Vector3(1, 1, 1));
  return out.compose(at, turn, new Vector3(1, 1, 1)).multiply(inner);
}
