/** What you're carrying. It rides where it would go if you let go, so you place it by looking. */
import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { clothMaterial } from '../art/fabrics';
import { hanger } from '../art/hanger';
import { seedOf, solidOf, type Posed } from '../art/shapes';
import { restsOf, typeOf } from '../items/catalogue';
import type { Item } from '../items/store';
import { hungOf } from '../rummage/cloth';
import { clothMesh, relightCloth } from '../rummage/look';
import { contactShadow } from '../scene/textures';
import { BODY, PLACING } from '../tuning';
import type { Aim, Spot } from './spot';
import { FOLDED, isSpread, restCount, spreadAt, type World } from './world';

const FLAT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);

export class Hands {
  readonly root = new Group();
  readonly #drawing = new Group();
  readonly #inner = new Group();
  readonly #shade: Mesh;
  readonly #at = new Vector3();
  readonly #turn = new Quaternion();
  /** `up` is how far it's got from lying to hanging. */
  #cloth: { mesh: Mesh; fold: number; up: number; hanger: Mesh | null } | null = null;
  #item: Item | null = null;
  #rest = 0;
  /** Turned by hand, on top of facing you. */
  #spin = 0;
  #spot: Spot | null = null;
  #lastAim = '';
  #search: Generator<undefined, Spot | null> | null = null;
  #posed: Posed | null = null;

  constructor(readonly world: World) {
    this.#drawing.add(this.#inner);
    this.#shade = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ map: contactShadow(), transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.#shade.quaternion.copy(FLAT);
    this.root.add(this.#drawing, this.#shade);
    this.root.visible = false;
    const held = world.store.inHands();
    if (held?.location.place === 'hands') this.#hold(held, held.location.rest);
  }

  /** As it is now, which changes as it's used or filled. */
  get item(): Item | null {
    if (this.#item && this.world.store.has(this.#item.id)) this.#item = this.world.store.get(this.#item.id);
    return this.#item;
  }

  get spot(): Spot | null {
    return this.#spot;
  }

  /** What the big button would do. */
  get action(): string {
    if (!this.#spot) return 'Drop';
    if (this.#spot.wall) return 'Hang up';
    return this.#spot.stable ? 'Put down' : 'Drop';
  }

  /** What tipping it over would do, or null if there's only one way up. */
  get tipLabel(): string | null {
    if (!this.#item || this.#spot?.wall) return null;
    const { type } = this.#item;
    const count = restCount(type);
    if (count < 2) return null;
    const next = (this.#rest + 1) % count;
    if (typeOf(type).cloth) return next === FOLDED ? 'Fold' : 'Spread out';
    const rest = restsOf(type)[next]!;
    return rest.label ?? (rest.turn.every((angle) => angle === 0) ? 'Lay flat' : 'Stand up');
  }

  /** Picks something up off the floor, a shelf or a wall. */
  take(id: string): void {
    const { location } = this.world.store.get(id);
    if (location.place !== 'world') return;
    const from = this.world.boxOf(id);
    // Put down carefully, it comes up the same way round. Anything that fell is righted.
    const level = location.turn[0] === 0 && location.turn[2] === 0;
    const rest = level || location.wall || isSpread(this.world.store.get(id).type, location.rest) ? location.rest : 0;
    this.world.remove(id, { place: 'hands', rest });
    this.#hold(this.world.store.get(id), rest);
    this.#at.copy(from.low).add(from.high).multiplyScalar(0.5);
    this.#at.y = from.low.y;
  }

  /** Something has just been moved here from the backpack. */
  receive(id: string): void {
    const item = this.world.store.get(id);
    if (item.location.place === 'hands') this.#hold(item, item.location.rest);
  }

  /** It's been switched on, or something's been fitted to it. */
  redraw(): void {
    if (this.#item) this.#draw();
  }

  /** It has gone somewhere else. */
  empty(): void {
    this.#item = null;
    this.#search = null;
    this.#spot = null;
    this.#posed = null;
    this.#cloth = null;
    this.#inner.clear();
    this.root.visible = false;
  }

  turnBy(radians: number): void {
    this.#spin += radians;
    this.#lastAim = '';
    this.#search = null;
  }

  tip(): void {
    if (!this.#item || !this.tipLabel) return;
    this.#rest = (this.#rest + 1) % restCount(this.#item.type);
    this.world.store.move({ [this.#item.id]: { place: 'hands', rest: this.#rest } });
    this.#item = this.world.store.get(this.#item.id);
    this.#lastAim = '';
    this.#search = null;
    this.#draw();
  }

  /** Lets go. Returns what was put down. */
  letGo(aim: Aim): string | null {
    const item = this.#item;
    if (!item) return null;
    const spot = this.#spot;
    const rest = this.#rest;
    // Anything with nowhere to go falls at your feet.
    if (!spot) return this.spill(aim.eye.clone().setY(aim.eye.y - BODY.eyeHeight), aim.yaw);
    this.empty();
    if (isSpread(item.type, rest) && !spot.wall) {
      // Cloth is let go just above, and drapes itself.
      const at = spot.at.clone();
      at.y += 0.045;
      this.world.toss(item.id, at, spot.turn, rest, new Vector3());
    } else this.world.place(item.id, spot, rest);
    return item.id;
  }

  /** Lets go of it wherever you happen to be standing, as when it's knocked out of your hands. */
  spill({ x, y, z }: { readonly x: number; readonly y: number; readonly z: number }, yaw: number): string | null {
    const item = this.#item;
    if (!item) return null;
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw + this.#spin);
    const rest = this.#rest;
    this.empty();
    this.world.spill(item.id, rest, new Vector3(x, y, z), yaw, turn);
    return item.id;
  }

  /** Follows where you're looking. `ready` is when there's something in front of you that it could go into, and you're holding it up to that. */
  step(dt: number, aim: Aim, ready = false): void {
    const item = this.#item;
    if (!item) return;
    const key = [...aim.eye.toArray(), ...aim.way.toArray(), this.#spin, this.#rest].map((v) => v.toFixed(4)).join();
    if (!this.#search && (key !== this.#lastAim || this.world.anyMoving)) {
      this.#lastAim = key;
      const { eye, way } = aim;
      this.#search = this.world.seekSpot(item, this.#rest, this.#spin, { ...aim, eye: eye.clone(), way: way.clone() });
    }
    // It stays where it was until the search is over, so what you see is always where it will go.
    for (const began = performance.now(); this.#search; ) {
      const { done, value } = this.#search.next();
      if (done) {
        this.#search = null;
        const turned = !!value?.wall !== !!this.#spot?.wall;
        if (turned) this.#lastAim = '';
        this.#spot = value;
        if (turned && typeOf(item.type).hung) this.#draw();
      } else if (performance.now() - began > PLACING.searchMilliseconds) break;
    }
    const spot = this.#spot;
    const at = new Vector3();
    const turn = new Quaternion();
    if (spot) {
      at.copy(spot.at);
      turn.copy(spot.turn);
      if (spot.wall) at.addScaledVector(new Vector3(0, 0, 1).applyQuaternion(turn), PLACING.hover);
      else at.y += PLACING.hover;
    } else {
      at.copy(aim.eye).addScaledVector(aim.way, 0.9);
      at.y -= 0.35;
      turn.setFromAxisAngle(new Vector3(0, 1, 0), aim.yaw + this.#spin);
    }
    const posed = spot?.posed ?? this.world.posedFor(item, this.#rest);
    if (ready) {
      const size = posed.high.clone().sub(posed.low);
      const side = new Vector3(-aim.way.z, 0, aim.way.x).normalize();
      at.copy(aim.eye).addScaledVector(aim.way, 0.42 + size.length() * 0.7).addScaledVector(side, 0.11 + size.x * 0.34);
      at.y -= 0.13 + size.y * 0.8;
      turn.setFromAxisAngle(new Vector3(0, 1, 0), aim.yaw + this.#spin);
    }
    if (posed !== this.#posed) {
      this.#posed = posed;
      this.#inner.position.copy(posed.offset);
      this.#inner.quaternion.copy(posed.turn);
    }
    const share = 1 - Math.exp(-20 * dt);
    this.#at.lerp(at, share);
    this.#turn.slerp(turn, share);
    if (this.#cloth) {
      const goal = this.#rest === FOLDED ? 1 : 0;
      this.#cloth.fold = MathUtils.damp(this.#cloth.fold, goal, 12, dt);
      this.#cloth.up = MathUtils.damp(this.#cloth.up, spot?.wall && !ready ? 1 : 0, 14, dt);
      this.#hangCloth(item.id);
    } else {
      this.#drawing.position.copy(this.#at);
      this.#drawing.quaternion.copy(this.#turn);
    }
    const [wide, deep] = [posed.high.x - posed.low.x, posed.high.z - posed.low.z];
    this.#shade.visible = !ready && !!spot && !spot.wall && !this.#cloth;
    this.#shade.position.set(this.#at.x, (spot?.at.y ?? 0) + 0.004, this.#at.z);
    this.#shade.quaternion.copy(this.#turn).multiply(FLAT);
    this.#shade.scale.set(wide * 1.5 + 0.03, deep * 1.5 + 0.03, 1);
    this.root.visible = true;
  }

  #hold(item: Item, rest: number): void {
    this.#item = item;
    this.#rest = rest;
    this.#spin = 0;
    this.#spot = null;
    this.#lastAim = '';
    this.#search = null;
    this.#draw();
  }

  #draw(): void {
    const item = this.#item!;
    const { cloth, model, variations } = typeOf(item.type);
    this.#posed = null;
    if (cloth) {
      if (this.#cloth) return;
      this.#inner.clear();
      const mesh = clothMesh(this.world.clothFor(item.id), clothMaterial(model, variations[item.variation]!.look, item.torn));
      const wire = typeOf(item.type).hangs ? hanger(item.type) : null;
      if (wire) this.#inner.add(wire);
      this.#cloth = { mesh, fold: this.#rest === FOLDED ? 1 : 0, up: 0, hanger: wire };
      this.#drawing.position.set(0, 0, 0);
      this.#drawing.quaternion.identity();
      this.#inner.position.set(0, 0, 0);
      this.#inner.quaternion.identity();
      this.#inner.add(mesh);
      return;
    }
    this.#inner.clear();
    const other = (this.#spot?.wall && typeOf(item.type).hung) || restsOf(item.type)[this.#rest % restsOf(item.type).length]!.model;
    for (const { geometry, material } of solidOf(item.type, item.variation, other, this.world.looks(item.id)).meshes) {
      const mesh = new Mesh(geometry, material);
      mesh.receiveShadow = true;
      this.#inner.add(mesh);
    }
  }

  /** Held cloth is somewhere between laid out flat and folded up. */
  #hangCloth(id: string): void {
    const cloth = this.world.clothFor(id);
    const { mesh, fold, up, hanger: wire } = this.#cloth!;
    const flat = spreadAt(cloth, this.#at, this.#turn);
    const { offset } = this.world.posedFor(this.#item!, FOLDED);
    const wall = up > 0.002 && wire ? { points: hungOf(cloth, seedOf(id)), offset: this.world.posedFor(this.#item!, FOLDED, true).offset } : null;
    if (wire) {
      wire.visible = !!wall && up > 0.9;
      if (wall) wire.position.copy(wall.offset).applyQuaternion(this.#turn).add(this.#at);
      wire.quaternion.copy(this.#turn);
    }
    const position = mesh.geometry.getAttribute('position');
    const p = new Vector3();
    const q = new Vector3();
    for (let i = 0; i < cloth.count; i++) {
      p.fromArray(cloth.folded, i * 3).add(offset).applyQuaternion(this.#turn).add(this.#at);
      q.fromArray(flat, i * 3);
      q.y += 0.02;
      q.lerp(p, fold);
      if (wall) q.lerp(p.fromArray(wall.points, i * 3).add(wall.offset).applyQuaternion(this.#turn).add(this.#at), up);
      position.setXYZ(i, q.x, q.y, q.z);
    }
    position.needsUpdate = true;
    relightCloth(mesh.geometry, cloth);
  }

  /** Whether it can go on a wall at all. */
  get hangs(): boolean {
    return !!this.#item && !!typeOf(this.#item.type).hangs;
  }
}
