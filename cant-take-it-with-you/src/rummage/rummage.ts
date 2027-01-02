/**
 * Searching a drawer: dragging things about, into the backpack, onto the floor, and back again.
 * The same screen without a drawer is for looking in the backpack anywhere.
 */
import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Vector2,
  Vector3,
} from 'three';
import { seedOf } from '../art/shapes';
import { footprintOf, type Footprint, typeOf } from '../items/catalogue';
import { inside, planDrop, planTurn, sides, type Packed, type Plan, type Spot } from '../items/packing';
import type { ItemStore, Location } from '../items/store';
import { contentsOf } from '../items/vessels';
import { makeRng } from '../rng';
import type { Heap } from '../save';
import { BAG_DEPTH } from '../scene/bags';
import type { Bay, Unit } from '../scene/units';
import { DRAWER, TOUCH } from '../tuning';
import type { Body } from './body';
import { DRAWER_EDGE, DRAWER_FRONT, type Frame } from './frame';
import { Kit } from './kit';
import { Look } from './look';
import { Pile, scatter } from './pile';
import { awayFrom, HEM, laidAt, middleOf, nearestTo, toSquares } from './pockets';

const S = DRAWER.square;
const BAG_FLOOR = DRAWER.height - BAG_DEPTH;
const SPACE = 'backpack';

type Grip = {
  readonly pointer: number;
  readonly id: string;
  readonly look: Look;
  readonly from: Location;
  /** Where the thumb went down, in pixels, and whether it has gone far enough to be a drag. */
  readonly startX: number;
  readonly startY: number;
  dragging: boolean;
  /** The thumb now, in metres on the drawer's rim. */
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** From the thumb to the middle of the item, when it was grabbed. */
  readonly offX: number;
  readonly offZ: number;
  /** Where on the item the thumb has hold of it, turning with the item. */
  readonly holdX: number;
  readonly holdZ: number;
  px: number;
  py: number;
  /** 0 over the drawer, 1 over the backpack, easing between. */
  over: number;
  turned: boolean;
  plan: Plan | null;
  /** Things that were lying on it, still being dragged along. */
  above: Body[];
  pulled: number;
};

/** An open drawer or shelf: what it's part of, which one it is, and what its contents are filed under. */
export type Opened = { readonly unit: Unit; readonly index: number; readonly container: string };

/** Something let go of outside the drawer, as it was at that moment. */
export type Thrown = {
  readonly id: string;
  readonly at: Vector3;
  readonly turn: Quaternion;
  readonly velocity: Vector3;
  /** Cloth only: every point, in the room. */
  readonly points: Float32Array | null;
};

export type Hooks = {
  /** The thing under the thumb, or null when there's nothing. */
  readonly touched: (id: string | null) => void;
  /** Something is being dragged, and whether letting go now would put it outside. */
  readonly dragging: (out: boolean | null) => void;
  /** Whether a point on screen is in the place marked for the floor. */
  readonly inZone: (px: number, py: number) => boolean;
  readonly thrown: (thing: Thrown) => void;
  /** How far it is to a wall or some furniture. */
  readonly room: (from: Vector3, way: Vector3, reach: number) => number;
  /** Something came out of the backpack and is now in your hands. */
  readonly takenOut: () => void;
  readonly heapChanged: () => void;
  /** Something solid was let go of over a drawer that's full, or over a belt that only takes a weapon. */
  readonly refused: (why: 'full' | 'weapons') => void;
};

/** The most squares anything takes up. */
const MOST = 40;

type Region = 'bag' | 'heap' | 'out';

type Tray = { readonly root: Group; readonly container: string; readonly shade: Bay['shade']; full: boolean };

/** On its way out over the edge of the drawer or backpack, until it's clear of both. */
type Leaving = {
  readonly id: string;
  readonly look: Look;
  readonly exit: Exit;
  /** Along the way out, and across it, in metres a second. */
  readonly speed: number;
  readonly across: number;
  time: number;
};
type Exit = { readonly along: 'x' | 'z'; readonly sign: 1 | -1; readonly edge: number };

export class Rummage {
  /** Sits where the open drawer is. Everything here is measured from the middle of its bottom. */
  readonly stage = new Group();
  /** What's in each part of the furniture you're at. They move with its drawers and shelves. */
  #trays: Tray[] = [];
  /** Where the contents of the open one are drawn. */
  #heap = new Group();
  readonly #bag = new Group();
  readonly #kit = new Kit();
  readonly #looks = new Map<string, Look>();
  readonly #piles = new Map<string, Pile>();
  readonly #squares: Mesh[] = [];
  readonly #squareMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  readonly #ray = new Raycaster();
  readonly #shaking = new Map<string, number>();
  #open: Opened | null = null;
  /** What's in your hands, lying beside the backpack. */
  #held: string | null = null;
  #frame: Frame | null = null;
  #grip: Grip | null = null;
  #leaving: Leaving[] = [];
  #unsettled = true;

  constructor(
    readonly store: ItemStore,
    readonly seed: number,
    /** How drawers were left. Kept up to date, and outlives this. */
    readonly heaps: Map<string, Heap>,
    readonly camera: PerspectiveCamera,
    readonly hooks: Hooks,
  ) {
    this.stage.add(this.#bag);
    this.#bag.add(this.#kit.root);
    this.stage.visible = false;
    for (let i = 0; i < MOST; i++) {
      const square = new Mesh(new PlaneGeometry(S * 0.94, S * 0.94), this.#squareMaterial);
      square.rotation.x = -Math.PI / 2;
      square.visible = false;
      this.#squares.push(square);
      this.stage.add(square);
    }
  }

  /** Which drawer is open, counting from the top, or null if it's only the backpack. */
  get opened(): number | null {
    return this.#open?.index ?? null;
  }

  /** The heap in the open drawer. */
  get #pile(): Pile | null {
    return this.#open && this.#pileIn(this.#open.container);
  }

  #pileIn(container: string): Pile {
    const known = this.#piles.get(container);
    if (known) return known;
    const pile = new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);
    this.#piles.set(container, pile);
    const waiting = new Set(this.store.inContainer(container).map(({ id }) => id));
    // As it was left, then anything that has no place yet on top.
    for (const [id, x, z, angle] of this.heaps.get(container) ?? []) {
      if (!waiting.delete(id)) continue;
      const { body } = this.#look(id);
      Object.assign(body.target, { x, z, angle });
      pile.add(body);
    }
    scatter(pile, [...waiting].map((id) => this.#look(id).body), makeRng(this.seed + seedOf(container)));
    const light = (x: number, y: number, z: number) => pile.light(x, y, z);
    for (const { id } of pile.bodies) this.#look(id).sync(light);
    return pile;
  }

  #noteHeap(container: string): void {
    const heap = this.#heapOf(container);
    if (heap) this.heaps.set(container, heap);
    this.hooks.heapChanged();
  }

  #heapOf(container: string): Heap | null {
    const round = (v: number) => Math.round(v * 10000) / 10000;
    const pile = this.#piles.get(container);
    return pile ? pile.bodies.map(({ id, target }) => [id, round(target.x), round(target.z), round(target.angle)] as const) : null;
  }

  /** Everything that might need a shader, so they can be got ready beforehand. */
  drawings(ids: readonly string[]): Group {
    const group = new Group();
    group.add(this.#kit.root.clone());
    for (const id of ids) group.add(this.#look(id).object.clone());
    return group;
  }

  /** Draws something with everything that can be picked up left out, so that it isn't in two places once it has been moved. */
  bare(draw: () => void): void {
    const shown = [...this.#looks.values(), ...(this.#outfit ? [{ object: this.#outfit }] : [])].filter(({ object }) => object.visible);
    for (const { object } of shown) object.visible = false;
    try {
      draw();
    } finally {
      for (const { object } of shown) object.visible = true;
    }
  }

  /** Puts everything where it is in a piece of furniture before it opens, so it's all there to be seen. */
  fill(unit: Unit, containerOf: (index: number) => string): void {
    this.clear();
    this.#trays = unit.bays.map(({ group, floor, shade }, index) => {
      const root = new Group();
      root.position.y = floor;
      group.add(root);
      return { root, container: containerOf(index), shade, full: false };
    });
    this.fillNext();
  }

  /** One part a frame: finding how a drawerful lies takes a moment, and the doors aren't open yet. */
  fillNext(): void {
    const tray = this.#trays.find(({ full }) => !full);
    if (tray) this.#fill(tray);
  }

  #fill(tray: Tray): void {
    if (tray.full) return;
    tray.full = true;
    const pile = this.#pileIn(tray.container);
    for (const { id } of this.store.inContainer(tray.container)) tray.root.add(this.#look(id).object);
    tray.shade(pile);
  }

  /** You've stepped away. */
  clear(): void {
    for (const { root } of this.#trays) {
      root.clear();
      root.removeFromParent();
    }
    this.#trays = [];
  }

  openDrawer(opened: Opened): void {
    this.#open = opened;
    this.#held = null;
    const { unit, index, container } = opened;
    const { x, floor, shut, travel, shade } = unit.bays[index]!;
    const pile = this.#pileIn(container);
    unit.group.add(this.stage);
    this.stage.position.set(x, floor, shut + travel);
    this.stage.quaternion.identity();
    this.#fill(this.#trays[index]!);
    this.#heap = this.#trays[index]!.root;
    // Pulling it open jogs everything a little.
    for (const body of pile.bodies) body.vz = 0.05 + 0.05 * Math.random();
    pile.wake();
    shade(pile);
    this.#showBag();
  }

  /** The backpack on its own, with whatever's in your hands beside it. */
  openBag(room: Object3D, at: Vector3, yaw: number): void {
    this.#open = null;
    this.#held = this.store.inHands()?.id ?? null;
    room.add(this.stage);
    this.stage.position.copy(at);
    this.stage.rotation.set(0, yaw, 0);
    if (this.#held) {
      this.stage.add(this.#look(this.#held).object);
      this.#restHeld(1);
    }
    this.#showBag();
  }

  /** What you're wearing, laid out with nothing else there. */
  openOutfit(room: Object3D, at: Vector3, yaw: number, outfit: Object3D): void {
    this.shut();
    room.add(this.stage);
    this.stage.position.copy(at);
    this.stage.rotation.set(0, yaw, 0);
    this.stage.visible = true;
    this.#bag.visible = false;
    this.#outfit = outfit;
    this.stage.add(outfit);
    this.#unsettled = true;
  }
  #outfit: Object3D | null = null;

  #showBag(): void {
    this.stage.visible = true;
    this.#bag.visible = true;
    this.#outfit?.removeFromParent();
    this.#outfit = null;
    const packed = this.store.packedIn(SPACE);
    // Things can leave the backpack without this open, at the back of the van.
    const here = new Set(packed.map(({ id }) => id));
    for (const [id, { object }] of [...this.#looks]) if (object.parent === this.#bag && !here.has(id)) this.#forget(id);
    for (const { id } of packed) {
      const look = this.#look(id);
      this.#bag.add(look.object);
      this.#settlePacked(look, id, 0);
      look.body.arrive();
    }
    this.#unsettled = true;
  }

  shut(): void {
    this.finish();
    if (this.#held) this.#forget(this.#held);
    this.#held = null;
    this.#open = null;
    this.#outfit?.removeFromParent();
    this.#outfit = null;
    this.stage.visible = false;
    this.stage.removeFromParent();
  }

  /** How far the drawer is out, and how far the backpack has come into view. */
  slide(drawerOut: number, bagIn: number): void {
    if (this.#open) {
      const { group, shut, travel } = this.#open.unit.bays[this.#open.index]!;
      group.position.z = shut + drawerOut * travel;
    }
    const away = (1 - bagIn) * 0.75;
    this.#bag.position.set(this.#frame?.beside ? away : 0, -away * 0.35, this.#frame?.beside ? 0 : away);
    this.#outfit?.position.set(0, 0, away * 1.4);
  }

  arrange(frame: Frame): void {
    const old = this.#frame;
    this.#frame = frame;
    this.#kit.wear(this.store.worn(), frame.laid);
    this.#kit.root.position.set(frame.bagX, BAG_FLOOR, frame.bagZ);
    const shape = JSON.stringify([frame.bagX, frame.bagZ, frame.laid]);
    const same = shape === this.#shape;
    this.#shape = shape;
    if (!old || same) return;
    this.finish();
    for (const { id, footprint, ...spot } of this.store.packedIn(SPACE)) {
      const [was, now] = [middleOf(old.laid, footprint, spot), middleOf(frame.laid, footprint, spot)];
      this.#looks.get(id)?.body.shift(frame.bagX + now.x - old.bagX - was.x, frame.bagZ + now.z - old.bagZ - was.z);
    }
    this.#unsettled = true;
  }

  #shape = '';

  // Thumbs ------------------------------------------------------------------------------

  down(pointer: number, px: number, py: number): void {
    if (this.#grip) {
      // A second thumb turns whatever the first is holding.
      if (this.#grip.dragging) this.#grip.turned = !this.#grip.turned;
      return;
    }
    const hit = this.#touch(px, py);
    if (!hit) {
      this.hooks.touched(null);
      return;
    }
    const item = this.store.get(hit.look.body.id);
    this.hooks.touched(item.id);
    const { target } = hit.look.body;
    const offX = target.x - hit.x;
    const offZ = target.z - hit.z;
    const cos = Math.cos(target.angle);
    const sin = Math.sin(target.angle);
    this.#grip = {
      pointer,
      id: item.id,
      look: hit.look,
      from: item.location,
      startX: px,
      startY: py,
      px,
      py,
      dragging: false,
      x: hit.x,
      z: hit.z,
      vx: 0,
      vz: 0,
      offX,
      offZ,
      holdX: -offX * cos + offZ * sin,
      holdZ: -offX * sin - offZ * cos,
      over: item.location.place === 'grid' ? 1 : 0,
      turned: item.location.place === 'grid' && item.location.turned,
      plan: null,
      above: [],
      pulled: 0,
    };
  }

  move(pointer: number, px: number, py: number, dt: number): void {
    const grip = this.#grip;
    if (!grip || grip.pointer !== pointer) return;
    if (!grip.dragging) {
      if (Math.hypot(px - grip.startX, py - grip.startY) < TOUCH.tapPixels) return;
      this.#lift(grip);
    }
    grip.px = px;
    grip.py = py;
    const { x, z } = this.#point(px, py, DRAWER.height);
    const dx = x - grip.x;
    const dz = z - grip.z;
    if (grip.above.length) {
      this.#pile?.tug(grip.above, grip.x, grip.z, dx, dz);
      grip.pulled += Math.hypot(dx, dz);
      if (grip.pulled > grip.look.body.profile.radius * 1.3) grip.above = [];
    }
    const share = Math.min(1, dt * 18);
    grip.vx += (dx / Math.max(dt, 0.004) - grip.vx) * share;
    grip.vz += (dz / Math.max(dt, 0.004) - grip.vz) * share;
    grip.x = x;
    grip.z = z;
  }

  up(pointer: number): void {
    const grip = this.#grip;
    if (!grip || grip.pointer !== pointer) return;
    if (grip.dragging) this.#drop(grip);
    else if (grip.from.place === 'grid') this.#turn(grip.id);
    this.#release();
  }

  /** Puts a held thing back where it came from, as when a call comes in. */
  letGo(): void {
    if (this.#grip?.dragging) this.#putBack(this.#grip);
    this.#release();
  }

  /** The same, and sees anything on its way to the floor out of the drawer at once. */
  finish(): void {
    this.letGo();
    for (const leaving of this.#leaving.splice(0)) this.#throw(leaving);
  }

  /** What's in the backpack, not counting anything just thrown out of it. */
  #packed(): Packed[] {
    return this.store.packedIn(SPACE).filter(({ id }) => !this.#leaving.some((leaving) => leaving.id === id));
  }

  get busy(): boolean {
    return this.#grip !== null;
  }

  // Each frame --------------------------------------------------------------------------

  /** Returns whether anything moved, and so whether the shadows are out of date. */
  step(dt: number): boolean {
    let moving = this.#unsettled;
    this.#unsettled = false;
    if (this.#grip?.dragging) {
      this.#carry(this.#grip, dt);
      moving = true;
    }
    this.#showPlan(this.#grip?.plan ?? null);

    if (this.#held && !(this.#grip?.dragging && this.#grip.id === this.#held)) {
      if (this.#restHeld(dt)) moving = true;
    }
    if (this.#stepLeaving(dt)) moving = true;
    if (this.#stepPile(dt)) moving = true;
    if (this.#stepBag(dt)) moving = true;
    return moving;
  }

  #stepPile(dt: number): boolean {
    const pile = this.#pile;
    if (!pile || !this.#open) return false;
    const pileMoving = pile.step(dt);
    const light = (x: number, y: number, z: number) => pile.light(x, y, z);
    for (const body of pile.bodies) if (body.moved) this.#look(body.id).sync(light);
    if (pileMoving) this.#open.unit.bays[this.#open.index]!.shade(pile);
    if (this.#pileWasMoving && !pileMoving) {
      for (const body of pile.bodies) this.#look(body.id).sync(light);
      this.#noteHeap(this.#open.container);
    }
    this.#pileWasMoving = pileMoving;
    return pileMoving;
  }
  #pileWasMoving = false;

  #stepBag(dt: number): boolean {
    let moving = false;

    for (const { id } of this.#packed()) {
      if (this.#grip?.dragging && this.#grip.id === id) continue;
      const look = this.#look(id);
      this.#settlePacked(look, id, dt);
      if (look.body.ease(dt, 17)) moving = true;
      if (look.body.moved) look.sync(null);
    }
    return moving;
  }

  /** What you're holding lies beside the backpack until it's packed. */
  #restHeld(dt: number): boolean {
    const look = this.#look(this.#held!);
    const { body } = look;
    Object.assign(body.target, { x: 0, y: 0.05, z: 0, angle: nearestAngle(body.pose.angle, false), slopeX: 0, slopeZ: 0 });
    if (body.cloth) {
      aimCloth(body, 1, 0, 0, 0);
      body.follow!.fill(19);
    }
    let moving = true;
    if (dt >= 1) body.arrive();
    else moving = body.ease(dt, 17);
    if (body.moved) look.sync(null);
    return moving;
  }

  /** Aims a packed item at its squares. */
  #settlePacked(look: Look, id: string, dt: number): void {
    const item = this.store.get(id);
    if (item.location.place !== 'grid') return;
    const { body } = look;
    const { x, z, round } = this.#middleOf(footprintOf(item.type, true), item.location);
    const plan = this.#grip?.plan;
    const makingWay = plan?.kind === 'swap' && plan.other === id;
    let shake = 0;
    const left = this.#shaking.get(id);
    if (left !== undefined) {
      if (left <= 0) this.#shaking.delete(id);
      else {
        this.#shaking.set(id, left - dt);
        shake = Math.sin(left * 62) * left * 0.045;
      }
    }
    const { target } = body;
    target.x = x + shake;
    target.y = BAG_FLOOR + 0.002 + (makingWay ? 0.03 : 0);
    target.z = z;
    target.angle = nearestAngle(body.pose.angle, item.location.turned !== round);
    target.slopeX = target.slopeZ = 0;
    if (body.cloth) {
      aimCloth(body, 1, 0, 0, 0);
      body.follow!.fill(19);
    }
  }

  #carry(grip: Grip, dt: number): void {
    const { body } = grip.look;
    const region = this.#regionOf(grip);
    const overBag = region === 'bag';
    this.hooks.dragging(region === 'out');
    grip.over += ((overBag ? 1 : 0) - grip.over) * (1 - Math.exp(-15 * dt));
    const fade = Math.exp(-9 * dt);
    grip.vx *= fade;
    grip.vz *= fade;

    const { target } = body;
    target.x = grip.x + MathUtils.lerp(grip.offX, 0, grip.over);
    target.z = grip.z + MathUtils.lerp(grip.offZ, -DRAWER.aboveThumb, grip.over);
    const pile = this.#pile;
    const clear = overBag || !pile ? 0 : pile.clearance(target.x, target.z, Math.min(body.profile.radius, 0.09));
    const rim = pile?.rimAt(target.x, target.z, body.cloth ? 0 : body.profile.radius) ?? 0;
    target.y = MathUtils.lerp(Math.max(clear, 0.05, rim) + 0.045, DRAWER.height + 0.012, grip.over);

    if (overBag) {
      const footprint = footprintOf(this.store.get(grip.id).type, true);
      const held = { id: grip.id, footprint, turned: grip.turned };
      const [cx, cy, round] = this.#toSquares(target.x, target.z);
      grip.plan = planDrop(this.store.gridOf(SPACE), this.#packed(), held, cx, cy, spotOf(grip.from));
      const turned = grip.plan.kind === 'refuse' ? grip.turned : grip.plan.spot.turned;
      target.angle = nearestAngle(target.angle, turned !== round);
    } else {
      grip.plan = null;
    }
    // Things swing back a little as they're moved.
    target.slopeX = MathUtils.clamp(grip.vx * 0.16, -0.3, 0.3);
    target.slopeZ = MathUtils.clamp(grip.vz * 0.16, -0.3, 0.3);
    if (body.cloth) {
      aimCloth(body, MathUtils.smoothstep(grip.over, 0.05, 0.95), 1, grip.holdX, grip.holdZ, pile);
    }
    body.ease(dt, 30);
    grip.look.sync(null);
  }

  // Picking up and putting down ---------------------------------------------------------

  #touch(px: number, py: number): { look: Look; x: number; z: number } | null {
    const at = this.#point(px, py, DRAWER.height);
    if (this.#region(at.x, at.z) === 'bag') {
      const low = this.#point(px, py, BAG_FLOOR + 0.03);
      const [cx, cy] = this.#toSquares(low.x, low.z);
      let best: { id: string; away: number } | null = null;
      for (const p of this.#packed()) {
        const { cols, rows } = sides(p.footprint, p.turned);
        const away = Math.hypot(
          Math.max(p.col - cx, 0, cx - p.col - cols),
          Math.max(p.row - cy, 0, cy - p.row - rows),
        );
        if (away < 0.3 && (!best || away < best.away)) best = { id: p.id, away };
      }
      return best && { look: this.#look(best.id), ...at };
    }
    const pile = this.#pile;
    if (!pile) {
      const near = this.#held && Math.hypot(at.x, at.z) < Math.max(this.#look(this.#held).body.profile.radius * 1.2, 0.09);
      return near ? { look: this.#look(this.#held!), ...at } : null;
    }
    // The heap has height, so walk the line of sight down onto it.
    let point = at;
    for (let i = 0; i < 4; i++) point = this.#point(px, py, pile.heightAt(point.x, point.z));
    const body = pile.pick(point.x, point.z, TOUCH.aimAssistMetres);
    return body && { look: this.#look(body.id), ...at };
  }

  #lift(grip: Grip): void {
    grip.dragging = true;
    const { look } = grip;
    if (grip.from.place === 'container') grip.above = this.#pile!.remove(look.body);
    look.body.vx = look.body.vz = look.body.spin = 0;
    this.stage.add(look.object);
  }

  #drop(grip: Grip): void {
    const { id, look } = grip;
    let region = this.#regionOf(grip);
    // A flick sends it on past where the thumb let go. Not from over the backpack: that's always packing.
    if (region === 'heap' && Math.hypot(grip.vx, grip.vz) > DRAWER.flick) {
      const lands = this.#region(grip.x + grip.vx * DRAWER.flickCarry, grip.z + grip.vz * DRAWER.flickCarry);
      if (lands === 'out') region = 'out';
    }
    if (region === 'out') {
      if (this.#open) this.#sendOff(grip);
      else this.#takeOut(grip);
      return;
    }
    if (region === 'heap') {
      // No room left for anything that can't be squashed.
      if (grip.from.place !== 'container' && !this.#pile!.hasRoomFor(look.body)) {
        this.#putBack(grip);
        this.#shaking.set(id, 0.3);
        this.hooks.refused('full');
        return;
      }
      this.store.move({ [id]: { place: 'container', container: this.#open!.container } });
      this.#layIn(look, grip.vx * 0.3, grip.vz * 0.3);
      return;
    }
    // Its squares might be the ones something is only just leaving.
    for (const leaving of this.#leaving.splice(0)) this.#throw(leaving);
    const { plan } = grip;
    // What it would swap with has to fit in the drawer instead.
    const stuck = plan?.kind === 'swap' && !plan.otherSpot && grip.from.place === 'container' && !this.#pile!.hasRoomFor(this.#look(plan.other).body);
    if (stuck) this.hooks.refused('full');
    else if (plan?.kind === 'refuse' && laidAt(this.#frame!.laid, plan.spot.col).part.only && !typeOf(this.store.get(id).type).weapon) this.hooks.refused('weapons');
    if (!plan || plan.kind === 'refuse' || stuck) {
      this.#putBack(grip);
      this.#shaking.set(id, 0.3);
      return;
    }
    const spot: Location = { place: 'grid', space: SPACE, ...plan.spot };
    if (plan.kind === 'fit') {
      this.store.move({ [id]: spot });
    } else {
      const other = this.#look(plan.other);
      const to: Location = plan.otherSpot ? { place: 'grid', space: SPACE, ...plan.otherSpot } : grip.from;
      this.store.move({ [id]: spot, [plan.other]: to });
      if (to.place === 'container') {
        // It lands where the thing that replaced it was lying.
        other.body.pose.x = other.body.target.x = MathUtils.clamp(grip.look.body.target.x, -0.2, 0.2);
        other.body.pose.z = other.body.target.z = 0.06;
        this.#layIn(other, 0, -0.15);
      } else if (to.place === 'hands') {
        this.stage.add(other.object);
        this.#held = plan.other;
      }
    }
    if (this.#held === id) this.#held = null;
    this.#bag.add(look.object);
  }

  /** Lets go of something outside the drawer. It carries on over the edge before it falls. */
  #sendOff(grip: Grip): void {
    const { id, look } = grip;
    const exit = this.#exitFor(look.body, grip.vx, grip.vz);
    const [out, across] = exit.along === 'x' ? [grip.vx * exit.sign, grip.vz] : [grip.vz, grip.vx];
    this.#leaving.push({
      id,
      look,
      exit,
      speed: MathUtils.clamp(out, DRAWER.leaveSpeed, DRAWER.leaveSpeed * 2),
      across: MathUtils.clamp(across, -0.6, 0.6),
      time: 0,
    });
  }

  /** The quickest way past the edge that has room for it on the far side. */
  #exitFor(body: Body, vx: number, vz: number): Exit {
    const { edges } = this.#frame!;
    const { side, front } = this.#rim;
    const left = Math.min(edges.left, -DRAWER.width / 2 - DRAWER_EDGE - side);
    const right = Math.max(edges.right, DRAWER.width / 2 + DRAWER_EDGE + side);
    const near = Math.max(edges.near, DRAWER.depth / 2 + DRAWER_FRONT + front);
    const { x0, x1, z0, z1 } = spread(body);
    this.stage.updateWorldMatrix(true, false);
    const facing = this.stage.getWorldQuaternion(new Quaternion());
    const exits: Exit[] = [
      { along: 'x', sign: -1, edge: left },
      { along: 'x', sign: 1, edge: right },
      { along: 'z', sign: 1, edge: near },
    ];
    const costs = exits.map(({ along, sign, edge }) => {
      const sideways = along === 'x';
      const travel = sideways ? (sign < 0 ? x1 - edge : edge - x0) : edge - z0;
      const need = (sideways ? x1 - x0 : z1 - z0) + 0.04;
      const [from, to] = sideways ? [Math.max(z0, -DRAWER.depth / 2 + 0.02), z1] : [x0, x1];
      const way = (sideways ? new Vector3(sign, 0, 0) : new Vector3(0, 0, 1)).applyQuaternion(facing);
      let room = need;
      for (const share of [0.1, 0.5, 0.9]) {
        const beside = MathUtils.lerp(from, to, share);
        const start = sideways ? new Vector3(edge, DRAWER.height, beside) : new Vector3(beside, DRAWER.height, edge);
        room = Math.min(room, this.hooks.room(this.stage.localToWorld(start), way, need));
      }
      return travel - 0.3 * (sideways ? vx * sign : vz) + (room < need ? 10 + need - room : 0);
    });
    return exits[costs.indexOf(Math.min(...costs))]!;
  }

  #stepLeaving(dt: number): boolean {
    if (!this.#leaving.length) return false;
    this.#leaving = this.#leaving.filter((leaving) => {
      const { look, exit, speed, across } = leaving;
      const { body } = look;
      leaving.time += dt;
      const { low, z0 } = spread(body);
      const lift = Math.min(Math.max(this.#rim.up + 0.015 - low, 0), dt * 1.6);
      const out = exit.sign * speed * dt;
      const aside = across * dt;
      // Never back over the top of the chest.
      const forward = Math.min(Math.max(-DRAWER.depth / 2 + 0.015 - z0, 0), dt * 1.6);
      if (exit.along === 'x') body.shift(out, forward || Math.max(aside, -DRAWER.depth / 2 + 0.015 - z0), lift);
      else body.shift(aside, out, lift);
      look.sync(null);
      const now = spread(body);
      const past = exit.along === 'x' ? (exit.sign > 0 ? now.x0 - exit.edge : exit.edge - now.x1) : now.z0 - exit.edge;
      if (past < 0.012 && leaving.time < 0.7) return true;
      this.#throw(leaving);
      return false;
    });
    return true;
  }

  /** It's clear of everything, so from here on it's the room's. */
  #throw({ id, look, exit, speed, across }: Leaving): void {
    const { body } = look;
    const { x, y, z, angle } = body.pose;
    this.stage.updateWorldMatrix(true, false);
    const at = this.stage.localToWorld(new Vector3(x, y, z));
    const facing = this.stage.getWorldQuaternion(new Quaternion());
    const turn = facing.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), angle));
    const out = exit.sign * speed * 0.42;
    const velocity = (exit.along === 'x' ? new Vector3(out, 0, across * 0.5) : new Vector3(across * 0.5, 0, out)).applyQuaternion(facing);
    let points: Float32Array | null = null;
    if (body.points) {
      points = new Float32Array(body.points.length);
      const p = new Vector3();
      for (let i = 0; i < points.length; i += 3) this.stage.localToWorld(p.fromArray(body.points, i)).toArray(points, i);
    }
    this.#forget(id);
    this.hooks.thrown({ id, at, turn, velocity, points });
  }

  get #rim(): Bay['rim'] {
    return this.#open ? this.#open.unit.bays[this.#open.index]!.rim : { side: 0, front: 0, up: DRAWER.height };
  }

  /** The space the open drawer and the backpack take up, for things to fall past and not through. */
  get blocks(): { readonly low: Vector3; readonly high: Vector3 }[] {
    const { bagX, bagZ, laid } = this.#frame!;
    return [
      {
        low: new Vector3(-DRAWER.width / 2 - DRAWER_EDGE, -0.012, -DRAWER.depth / 2),
        high: new Vector3(DRAWER.width / 2 + DRAWER_EDGE, DRAWER.height, DRAWER.depth / 2 + DRAWER_FRONT),
      },
      ...laid.map(({ part: { cols, rows }, pocket, x, z, round }) => {
        const edge = pocket ? HEM : 0.041;
        const [wide, long] = [((round ? rows : cols) * S) / 2 + edge, ((round ? cols : rows) * S) / 2 + edge];
        return {
          low: new Vector3(bagX + x - wide, BAG_FLOOR - 0.01, bagZ + z - long),
          high: new Vector3(bagX + x + wide, BAG_FLOOR + BAG_DEPTH, bagZ + z + long),
        };
      }),
    ];
  }

  /** Out of the backpack and into your hands, if they're free. */
  #takeOut(grip: Grip): void {
    const { id } = grip;
    if (this.#held === id) return;
    if (this.#held) {
      this.#putBack(grip);
      this.#shaking.set(id, 0.3);
      return;
    }
    this.store.move({ [id]: { place: 'hands', rest: 0 } });
    this.#held = id;
    this.hooks.takenOut();
  }

  /** Something in here is about to be used up. Takes it out of the heap or the backpack, and stops drawing it. */
  lose(id: string): void {
    this.finish();
    const look = this.#looks.get(id);
    if (!look) return;
    const { location } = this.store.get(id);
    if (location.place === 'container') {
      this.#pileIn(location.container).remove(look.body);
      this.#noteHeap(location.container);
    }
    if (this.#held === id) this.#held = null;
    this.#forget(id);
    this.#unsettled = true;
  }

  /** Something has just turned up in the open drawer or the backpack, where something else was. */
  gain(id: string): void {
    const { location } = this.store.get(id);
    const look = this.#look(id);
    if (location.place === 'grid') {
      this.#bag.add(look.object);
      this.#settlePacked(look, id, 0);
      look.body.arrive();
    } else if (location.place === 'container' && location.container === this.#open?.container) {
      look.body.pose.x = look.body.target.x = 0;
      look.body.pose.z = look.body.target.z = 0;
      this.#layIn(look, 0.05, 0.05);
    } else if (location.place === 'hands') {
      this.#held = id;
      this.stage.add(look.object);
      this.#restHeld(1);
    }
    this.#unsettled = true;
  }

  /** It doesn't look like it did, so it's drawn afresh next time. Only while nothing's open. */
  redraw(id: string): void {
    this.#forget(id);
  }

  /** Stops drawing something that isn't here any more. */
  #forget(id: string): void {
    const look = this.#looks.get(id);
    if (!look) return;
    look.object.removeFromParent();
    look.dispose();
    this.#looks.delete(id);
  }

  #putBack(grip: Grip): void {
    if (grip.from.place === 'hands') return;
    if (grip.from.place === 'grid') {
      this.#bag.add(grip.look.object);
      return;
    }
    const { target } = grip.look.body;
    target.x = MathUtils.clamp(target.x, -0.22, 0.22);
    target.z = MathUtils.clamp(target.z, -0.14, 0.14);
    this.#layIn(grip.look, 0, 0);
  }

  #layIn(look: Look, vx: number, vz: number): void {
    const { body } = look;
    const limit = 0.5;
    body.vx = MathUtils.clamp(vx, -limit, limit);
    body.vz = MathUtils.clamp(vz, -limit, limit);
    body.spin = MathUtils.clamp((vx - vz) * 2, -1.5, 1.5);
    this.#pile!.add(body);
    this.#heap.add(look.object);
    this.#noteHeap(this.#open!.container);
  }

  #turn(id: string): void {
    const spot = planTurn(this.store.gridOf(SPACE), this.#packed(), id);
    if (spot) this.store.move({ [id]: { place: 'grid', space: SPACE, ...spot } });
    else this.#shaking.set(id, 0.3);
    this.#unsettled = true;
  }

  #release(): void {
    if (this.#grip?.dragging) this.hooks.dragging(null);
    this.#grip = null;
    this.#unsettled = true;
  }

  /** Lets go of everything drawn here, when leaving for somewhere else. */
  free(): void {
    this.shut();
    this.clear();
    for (const id of [...this.#looks.keys()]) this.#forget(id);
  }

  // Measuring ---------------------------------------------------------------------------

  #look(id: string): Look {
    let look = this.#looks.get(id);
    if (!look) {
      const item = this.store.get(id);
      look = new Look(id, item.type, item.variation, contentsOf(item), item.torn);
      this.#looks.set(id, look);
    }
    return look;
  }

  /** Where a thumb is, on a level `y` above the drawer's bottom. */
  #point(px: number, py: number, y: number): { x: number; z: number } {
    const { clientWidth, clientHeight } = document.querySelector('#view')!;
    this.#ray.setFromCamera(new Vector2((px / clientWidth) * 2 - 1, 1 - (py / clientHeight) * 2), this.camera);
    const height = this.stage.getWorldPosition(new Vector3()).y + y;
    const hit = this.#ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -height), new Vector3()) ?? new Vector3();
    const { x, z } = this.stage.worldToLocal(hit);
    return { x, z };
  }

  /** What a point is over. Just off the edge of the drawer or backpack still counts as in it. */
  #region(x: number, z: number): Region {
    const { bagX, bagZ, laid } = this.#frame!;
    const outside = (wide: number, long: number, atX: number, atZ: number) =>
      Math.hypot(Math.max(Math.abs(x - atX) - wide / 2, 0), Math.max(Math.abs(z - atZ) - long / 2, 0));
    const bag = Math.min(...laid.map((each) => awayFrom(each, x - bagX, z - bagZ)));
    // Off the back of the drawer is still the drawer: there's only the chest there.
    const heap = this.#open ? outside(DRAWER.width, z < 0 ? Infinity : DRAWER.depth, 0, 0) : Infinity;
    if (Math.min(bag, heap) > DRAWER.forgive) return 'out';
    return bag < heap ? 'bag' : 'heap';
  }

  #regionOf(grip: Grip): Region {
    return this.hooks.inZone(grip.px, grip.py) ? 'out' : this.#region(grip.x, grip.z);
  }

  /** Which square a point's over, in whichever part of your things is nearest, and whether that's been turned a quarter. */
  #toSquares(x: number, z: number): [col: number, row: number, round: boolean] {
    const { bagX, bagZ, laid } = this.#frame!;
    const near = nearestTo(laid, x - bagX, z - bagZ);
    return [...toSquares(near, x - bagX, z - bagZ), near.round];
  }

  #middleOf(footprint: Footprint, spot: Spot): { x: number; z: number; round: boolean } {
    const { bagX, bagZ, laid } = this.#frame!;
    const { x, z, round } = middleOf(laid, footprint, spot);
    return { x: bagX + x, z: bagZ + z, round };
  }

  /** Lights the squares a held thing would land on. */
  #showPlan(plan: Plan | null): void {
    let used = 0;
    if (plan && this.#grip && this.#frame) {
      const { cols, rows } = sides(footprintOf(this.store.get(this.#grip.id).type, true), plan.spot.turned);
      const only = { ...this.store.gridOf(SPACE), shape: [] };
      this.#squareMaterial.color.set({ fit: '#e9e2c2', swap: '#d9b36a', refuse: '#a8402f' }[plan.kind]);
      this.#squareMaterial.opacity = plan.kind === 'refuse' ? 0.5 : 0.34;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const spot = { col: plan.spot.col + c, row: plan.spot.row + r, turned: false };
          // Something that's too long for a pocket goes off the end of it.
          const square = inside(only, { cols: 1, rows: 1, weapon: true }, spot) && this.#squares[used++];
          if (!square) continue;
          const { x, z } = this.#middleOf({ cols: 1, rows: 1 }, spot);
          // Above anything packed there, so a refusal can be seen.
          square.position.set(x, plan.kind === 'fit' ? BAG_FLOOR + 0.004 : DRAWER.height - 0.002, z);
          square.visible = true;
        }
      }
    }
    for (let i = used; i < this.#squares.length; i++) this.#squares[i]!.visible = false;
  }

  /** For automated play: where an item is on screen, in pixels. */
  whereIs(id: string): { x: number; y: number } {
    const { x, z, y } = this.#look(id).body.target;
    const at = this.stage.localToWorld(new Vector3(x, y, z)).project(this.camera);
    const { clientWidth, clientHeight } = document.querySelector('#view')!;
    return { x: ((at.x + 1) / 2) * clientWidth, y: ((1 - at.y) / 2) * clientHeight };
  }

  /** For automated play: everything drawn in the backpack. */
  get drawnInBag(): string[] {
    return [...this.#looks].filter(([, { object }]) => object.parent === this.#bag).map(([id]) => id);
  }

  /** For automated play: what a touch at a point would take hold of. */
  whatIsAt(px: number, py: number): string | null {
    return this.#touch(px, py)?.look.body.id ?? null;
  }

  /** For automated play: the middle of a square, in pixels. */
  square(col: number, row: number): { x: number; y: number } {
    const { x, z } = this.#middleOf({ cols: 1, rows: 1 }, { col, row, turned: false });
    const at = this.stage.localToWorld(new Vector3(x, DRAWER.height, z)).project(this.camera);
    const { clientWidth, clientHeight } = document.querySelector('#view')!;
    return { x: ((at.x + 1) / 2) * clientWidth, y: ((1 - at.y) / 2) * clientHeight };
  }
}

const spotOf = (location: Location): Spot | null => (location.place === 'grid' ? location : null);

/** Upright or on its side, whichever way round is the shortest turn from here. */
function nearestAngle(now: number, turned: boolean): number {
  const step = turned ? Math.PI : Math.PI * 2;
  const base = turned ? Math.PI / 2 : 0;
  return base + Math.round((now - base) / step) * step;
}

/**
 * Aims every point of a held or packed cloth. `fold` runs from hanging loose to
 * folded; `hang` is how much it droops from where it's held.
 */
function aimCloth(body: Body, fold: number, hang: number, holdX: number, holdZ: number, over: Pile | null = null): void {
  const cloth = body.cloth!;
  const wanted = body.wanted!;
  const follow = body.follow!;
  const { x, y, z, angle } = body.target;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < cloth.count; i++) {
    let lx = cloth.loose[i * 2]!;
    let lz = cloth.loose[i * 2 + 1]!;
    const away = Math.hypot(lx - holdX, lz - holdZ);
    // Held cloth gathers towards the hand and falls away from it.
    const gather = 1 - 0.2 * hang * Math.min(1, away * 5);
    lx = holdX + (lx - holdX) * gather;
    lz = holdZ + (lz - holdZ) * gather;
    const stiff = Math.min(1, 0.4 / cloth.spec.drape);
    const droop = hang * Math.min(0.075, away * away * 2.6) * (1 - stiff * 0.8);
    const lift = cloth.crease[i]! * 1.6 + 0.004 - droop;
    const fx = MathUtils.lerp(lx, cloth.folded[i * 3]!, fold);
    const fy = MathUtils.lerp(lift, cloth.folded[i * 3 + 1]!, fold);
    const fz = MathUtils.lerp(lz, cloth.folded[i * 3 + 2]!, fold);
    const wx = x + fx * cos + fz * sin;
    const wz = z - fx * sin + fz * cos;
    wanted[i * 3] = wx;
    // It trails over the heap and the drawer's edge, never through them.
    const sunk = over ? Math.max(0, over.trailAt(wx, wz) + 0.007 + cloth.crease[i]! - y - fy) : 0;
    wanted[i * 3 + 1] = y + fy + sunk * (1 - fold);
    wanted[i * 3 + 2] = wz;
    follow[i] = MathUtils.lerp(34 / (1 + away * 13), 24, fold);
  }
}

/** The space something takes up right now, measured from the drawer. */
function spread({ points, pose, profile }: Body): { x0: number; x1: number; z0: number; z1: number; low: number } {
  if (!points) {
    const { x, y, z } = pose;
    const r = profile.radius;
    return { x0: x - r, x1: x + r, z0: z - r, z1: z + r, low: y };
  }
  let [x0, x1, z0, z1, low] = [Infinity, -Infinity, Infinity, -Infinity, Infinity];
  for (let i = 0; i < points.length; i += 3) {
    x0 = Math.min(x0, points[i]!);
    x1 = Math.max(x1, points[i]!);
    low = Math.min(low, points[i + 1]!);
    z0 = Math.min(z0, points[i + 2]!);
    z1 = Math.max(z1, points[i + 2]!);
  }
  return { x0, x1, z0, z1, low };
}
