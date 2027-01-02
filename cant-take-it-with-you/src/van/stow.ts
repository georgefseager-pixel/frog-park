/**
 * Packing the van. You look down into it with the backpack beside it, or whatever's in your hands,
 * and drag things across. Everything here is measured from the middle of the load floor: x runs
 * from the cab to the back doors, z across.
 */
import { Group, MathUtils, Mesh, MeshBasicMaterial, type PerspectiveCamera, Plane, PlaneGeometry, Quaternion, Raycaster, SRGBColorSpace, type Texture, Vector2, Vector3 } from 'three';
import { once, paint, pictureOf } from '../art/paint';
import { footprintOf, packable, typeOf, type Footprint } from '../items/catalogue';
import { partAt, planDrop, planTurn, sides, type Packed, type Plan, type Spot } from '../items/packing';
import type { ItemStore, Location } from '../items/store';
import { VAN } from '../house/plan';
import { Kit } from '../rummage/kit';
import { awayFrom, layOut, middleOf, nearestTo, reachOf, toSquares, type Laid } from '../rummage/pockets';
import type { Van } from '../scene/van';
import { DRAWER, GRIDS, STOW, TOUCH } from '../tuning';
import { cargoFor, type Cargo } from './cargo';

export const STOW_FOV = 38;
const S = VAN.square;
const K = STOW.packSquare;
/** How much bigger your bag is drawn than it is beside a drawer. */
const GROWN = K / DRAWER.square;
type Side = 'van' | 'backpack';

type Thing = Cargo & {
  readonly at: Vector3;
  angle: number;
  /** How big it's drawn, in metres to a square. */
  size: number;
  shake: number;
};

type Grip = {
  readonly pointer: number;
  readonly thing: Thing;
  readonly from: Location;
  readonly startX: number;
  readonly startY: number;
  dragging: boolean;
  px: number;
  py: number;
  /** From the thumb to the middle of the thing when it was grabbed. */
  readonly offX: number;
  readonly offZ: number;
  turned: boolean;
  over: Side | null;
  plan: Plan | null;
};

export type StowHooks = {
  readonly touched: (id: string | null) => void;
  /** Something is being dragged, and whether letting go now would put it in your hands. Null when nothing is. */
  readonly dragging: (out: boolean | null) => void;
  readonly inZone: (px: number, py: number) => boolean;
  /** Something came out into your hands. */
  readonly takenOut: () => void;
  /** Something was moved, so the van looks different from outside. */
  readonly moved: () => void;
  /** It won't go there, and it isn't for want of room. */
  readonly refused: (why: 'weapons') => void;
};

export type StowFrame = { readonly beside: boolean; readonly at: Vector3; readonly distance: number };

export class Stow {
  readonly #things = new Map<string, Thing>();
  readonly #stage = new Group();
  /** Your bag, and anything else you've got on that holds things. */
  readonly #pack = new Kit();
  #laid: readonly Laid[] = [];
  readonly #squares: Mesh;
  readonly #marks: [Mesh, Mesh];
  readonly #ray = new Raycaster();
  #held: string | null = null;
  #grip: Grip | null = null;
  #open = false;
  /** 0 is how it looks from the street, 1 is how it looks while you pack it. */
  #near = 0;
  #packIn = 0;
  #beside = false;

  constructor(
    readonly store: ItemStore,
    readonly camera: PerspectiveCamera,
    readonly van: Van,
    readonly hooks: StowHooks,
  ) {
    van.bay.add(this.#stage);
    // Its lining is level with the load floor, so that one plane does for both.
    this.#pack.root.scale.setScalar(GROWN);
    this.#pack.root.visible = false;
    this.#squares = new Mesh(new PlaneGeometry(VAN.long, VAN.wide), new MeshBasicMaterial({ map: once('chalk', chalk), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    this.#squares.rotation.x = -Math.PI / 2;
    this.#squares.position.y = 0.006;
    const mark = () => {
      const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      return mesh;
    };
    this.#marks = [mark(), mark()];
    this.#stage.add(this.#pack.root, this.#squares, ...this.#marks);
    this.refresh();
  }

  /** With something in your arms at the back of the van, you see it there. Null when you aren't. */
  carry(eye: Vector3 | null): void {
    const id = eye ? (this.store.inHands()?.id ?? null) : null;
    if (id !== this.#armful && !this.#open) {
      if (id) this.#lieAcross(id);
      this.#armful = id;
      this.refresh();
    }
    if (!id || !eye) return;
    const thing = this.#things.get(id)!;
    const { x, y, z } = this.van.bay.worldToLocal(eye.clone());
    const half = thing.small ? 0.12 : (this.#lying(id).cols * S) / 2;
    thing.at.set(Math.max(x - 0.4 - half, VAN.long / 2 + 0.03 + half), Math.max(y - 0.45 - thing.high, 0.03), z);
    thing.angle = this.#angleFor('van', this.#heldTurned, 0);
    thing.size = this.#sizeIn('van', thing, 0);
    this.#ease(thing, thing.at.clone(), thing.angle, thing.size, 1, 1);
  }
  #armful: string | null = null;

  /** Long things are carried, and lie waiting, with their long side across the back of the van. */
  #lieAcross(id: string): void {
    const { cols, rows } = this.#squaresOf(id, 'van');
    this.#heldTurned = cols > rows;
  }

  /** Brings what's drawn in the van into line with what's in it. */
  refresh(): void {
    const wanted = new Set(this.store.packedIn('van').map(({ id }) => id));
    if (this.#open) {
      if (this.#held) wanted.add(this.#held);
      else for (const { id } of this.store.packedIn('backpack')) wanted.add(id);
    } else if (this.#armful) wanted.add(this.#armful);
    for (const [id, thing] of this.#things) if (!wanted.has(id)) this.#drop(thing);
    for (const id of wanted) {
      if (this.#things.has(id)) continue;
      const thing = this.#make(id);
      this.#settle(thing, 1);
    }
  }

  /** What's in it has changed, so it's made again. */
  redraw(id: string): void {
    const was = this.#things.get(id);
    if (!was) return;
    this.#drop(was);
    this.refresh();
  }

  #make(id: string): Thing {
    const thing: Thing = { ...cargoFor(this.store.get(id), S), at: new Vector3(), angle: 0, size: S, shake: 0 };
    this.#things.set(id, thing);
    this.#stage.add(thing.object);
    return thing;
  }

  #drop(thing: Thing): void {
    thing.object.removeFromParent();
    thing.free();
    this.#things.delete(thing.id);
  }

  /** Leaves the van as it's drawn from outside, with nothing of the player's in it. */
  free(): void {
    for (const thing of [...this.#things.values()]) this.#drop(thing);
    this.#stage.removeFromParent();
  }

  open(): void {
    this.#open = true;
    this.#held = this.store.inHands()?.id ?? null;
    if (this.#held && this.#held !== this.#armful) this.#lieAcross(this.#held);
    this.#armful = null;
    this.#packIn = 0;
    this.refresh();
  }

  close(): void {
    this.letGo();
    this.#open = false;
  }

  /** What's lying beside the van, waiting to go in. */
  get held(): string | null {
    return this.#held;
  }

  // Where things are on screen ----------------------------------------------------------

  /** Fits the van and the backpack on screen: backpack below in portrait, beside in landscape. */
  frame(width: number, height: number, insets: { top: number; bottom: number; left: number; right: number }): StowFrame {
    const beside = width > height;
    this.#beside = beside;
    // Pockets go wherever there's room to spare: below the bag, or either side of it.
    this.#laid = layOut(this.store.gridOf('backpack'), beside ? 'below' : 'sides');
    this.#pack.wear(this.store.worn(), this.#laid);
    const reach = reachOf(this.#laid);
    const [before, after] = beside ? [-reach.left, reach.right] : [-reach.far, reach.near];
    const along = [-VAN.long / 2 - 0.05, VAN.long / 2 + STOW.gap + (before + after) * GROWN + 0.11] as const;
    const aside = Math.max(...(beside ? [-reach.far, reach.near] : [-reach.left, reach.right])) * GROWN + 0.07;
    const across = Math.max(VAN.wide / 2 + VAN.skin + 0.13, aside);
    const [roomWide, roomTall] = [Math.max(width - insets.left - insets.right, 1), Math.max(height - insets.top - insets.bottom, 1)];
    const long = along[1] - along[0];
    const perMetre = beside ? Math.min(roomWide / long, roomTall / (across * 2)) : Math.min(roomTall / long, roomWide / (across * 2));
    const offX = (insets.left + roomWide / 2 - width / 2) / perMetre;
    const offY = (insets.top + roomTall / 2 - height / 2) / perMetre;
    const middle = (along[0] + along[1]) / 2;
    // On screen, x runs down in portrait and right in landscape.
    const at = beside ? new Vector3(middle - offX, 0, -offY) : new Vector3(middle - offY, 0, offX);
    const distance = height / 2 / perMetre / Math.tan((STOW_FOV * Math.PI) / 360);
    this.#pack.root.position.set(VAN.long / 2 + STOW.gap + before * GROWN, 0, 0);
    this.#pack.root.rotation.y = this.#packTurn;
    return { beside, at, distance };
  }

  get #packTurn(): number {
    return this.#beside ? 0 : Math.PI / 2;
  }

  /** The camera's place and turn in the room, for a frame. */
  pose({ at, distance }: StowFrame): { at: Vector3; turn: Quaternion } {
    const { bay } = this.van;
    bay.updateWorldMatrix(true, false);
    const down = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
    const round = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.#packTurn);
    return { at: bay.localToWorld(new Vector3(at.x, distance, at.z)), turn: bay.getWorldQuaternion(new Quaternion()).multiply(round).multiply(down) };
  }

  #point(px: number, py: number, y = 0.04): Vector3 {
    const { bay } = this.van;
    const { clientWidth, clientHeight } = this.#canvas;
    this.#ray.setFromCamera(new Vector2((px / clientWidth) * 2 - 1, 1 - (py / clientHeight) * 2), this.camera);
    const { y: floor } = bay.getWorldPosition(new Vector3());
    const at = this.#ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -(floor + y)), new Vector3()) ?? new Vector3(99, 0, 99);
    return bay.worldToLocal(at);
  }
  get #canvas(): HTMLElement {
    return document.querySelector<HTMLElement>('#view')!;
  }

  #region(x: number, z: number): Side | null {
    const slack = 0.12;
    if (Math.abs(x) < VAN.long / 2 + slack && Math.abs(z) < VAN.wide / 2 + 0.3) return 'van';
    if (this.#held) return null;
    const at = this.#inPack(x, z);
    return awayFrom(nearestTo(this.#laid, at.x, at.z), at.x, at.z) < DRAWER.square * 0.8 ? 'backpack' : null;
  }

  /** From the load floor to your bag's own measurements, counted from its middle. */
  #inPack(x: number, z: number): Vector3 {
    return new Vector3(x, 0, z).sub(this.#pack.root.position).applyAxisAngle(new Vector3(0, 1, 0), -this.#packTurn).divideScalar(GROWN);
  }

  #toSquares(side: Side, x: number, z: number): [number, number] {
    const { cols, rows } = GRIDS.van;
    if (side === 'van') return [x / S + cols / 2, z / S + rows / 2];
    const at = this.#inPack(x, z);
    return toSquares(nearestTo(this.#laid, at.x, at.z), at.x, at.z);
  }

  /** The middle of a spot, on the load floor or in the backpack. */
  #middleOf(side: Side, footprint: Packed['footprint'], spot: Spot): Vector3 {
    if (side === 'backpack') {
      const { x, z } = middleOf(this.#laid, footprint, spot);
      return new Vector3(x, 0, z).multiplyScalar(GROWN).applyAxisAngle(new Vector3(0, 1, 0), this.#packTurn).add(this.#pack.root.position);
    }
    const { cols, rows } = GRIDS.van;
    const { cols: w, rows: h } = sides(footprint, spot.turned);
    return new Vector3((spot.col + w / 2 - cols / 2) * S, 0, (spot.row + h / 2 - rows / 2) * S);
  }

  /** Whether whatever a spot is in has been turned a quarter to fit beside your bag. */
  #round(side: Side, spot: Spot): boolean {
    return side === 'backpack' && middleOf(this.#laid, { cols: 1, rows: 1 }, spot).round;
  }

  // Thumbs ------------------------------------------------------------------------------

  #touch(px: number, py: number): Thing | null {
    const { x, z } = this.#point(px, py);
    if (this.#held) {
      const thing = this.#things.get(this.#held);
      const { cols, rows } = this.#lying(this.#held);
      const at = this.#besidePlace(this.#held);
      if (thing && Math.abs(x - at.x) < Math.max((cols * S) / 2, 0.24) && Math.abs(z - at.z) < Math.max((rows * S) / 2, 0.24)) return thing;
    }
    const side = this.#region(x, z);
    if (!side) return null;
    const [cx, cy] = this.#toSquares(side, x, z);
    let best: { id: string; away: number } | null = null;
    for (const p of this.store.packedIn(side)) {
      const { cols, rows } = sides(p.footprint, p.turned);
      const away = Math.hypot(Math.max(p.col - cx, 0, cx - p.col - cols), Math.max(p.row - cy, 0, cy - p.row - rows));
      if (away < 0.35 && (!best || away < best.away)) best = { id: p.id, away };
    }
    return best && (this.#things.get(best.id) ?? null);
  }

  down(pointer: number, px: number, py: number): void {
    if (this.#grip) {
      // A second thumb turns whatever the first is holding.
      if (this.#grip.dragging) this.#grip.turned = !this.#grip.turned;
      return;
    }
    const thing = this.#touch(px, py);
    this.hooks.touched(thing?.id ?? null);
    if (!thing) return;
    const { location } = this.store.get(thing.id);
    const at = this.#point(px, py);
    this.#grip = {
      pointer,
      thing,
      from: location,
      startX: px,
      startY: py,
      px,
      py,
      dragging: false,
      offX: thing.at.x - at.x,
      offZ: thing.at.z - at.z,
      turned: location.place === 'grid' ? location.turned : this.#heldTurned,
      over: null,
      plan: null,
    };
  }

  move(pointer: number, px: number, py: number): void {
    const grip = this.#grip;
    if (!grip || grip.pointer !== pointer) return;
    grip.px = px;
    grip.py = py;
    if (!grip.dragging && Math.hypot(px - grip.startX, py - grip.startY) >= TOUCH.tapPixels) grip.dragging = true;
  }

  up(pointer: number): void {
    const grip = this.#grip;
    if (!grip || grip.pointer !== pointer) return;
    this.#grip = null;
    if (grip.dragging) {
      // Where it is now, not where it was at the last frame.
      this.#aim(grip);
      this.#let(grip);
    } else this.#turn(grip);
    this.hooks.dragging(null);
  }

  /** Puts a held thing back where it came from, as when a call comes in. */
  letGo(): void {
    this.#grip = null;
    this.hooks.dragging(null);
  }

  /** Works out what letting go would do, and returns where the thing is being held. */
  #aim(grip: Grip): Vector3 {
    const { thing, px, py } = grip;
    const at = this.#point(px, py);
    at.x += grip.offX;
    at.z += grip.offZ;
    if (thing.small) {
      const up = STOW.aboveThumb * S;
      if (this.#beside) at.z += up;
      else at.x -= up;
    }
    let over = this.hooks.inZone(px, py) ? null : this.#region(at.x, at.z);
    const footprint = this.#squaresOf(thing.id, over ?? 'van');
    // Under the thumb counts too, for something with a long way to its middle.
    if (!over && !this.hooks.inZone(px, py) && Math.max(footprint.cols, footprint.rows) > 3) over = this.#region(this.#point(px, py).x, this.#point(px, py).z);
    grip.over = over;
    grip.plan = null;
    const reach = sides(footprint, grip.turned);
    const [halfX, halfZ] = [(reach.cols * S) / 2, (reach.rows * S) / 2];
    if (over === 'van' && at.x - halfX < VAN.long / 2) {
      // The sides of the van are in the way.
      at.x = Math.max(at.x, -VAN.long / 2 + halfX);
      at.z = MathUtils.clamp(at.z, -VAN.wide / 2 + halfZ, VAN.wide / 2 - halfZ);
    }
    if (!over) return at;
    const [cx, cy] = this.#toSquares(over, at.x, at.z);
    if (over === 'backpack' && !packable(this.store.get(thing.id).type)) return at;
    const from = grip.from.place === 'grid' && grip.from.space === over ? grip.from : null;
    grip.plan = planDrop(this.store.gridOf(over), this.store.packedIn(over), { id: thing.id, footprint, turned: grip.turned }, cx, cy, from);
    return at;
  }

  #let(grip: Grip): void {
    const { thing, plan, over, from } = grip;
    const { id } = thing;
    if (!over) {
      if (from.place === 'hands') return;
      if (this.store.inHands()) {
        thing.shake = 0.3;
        return;
      }
      this.store.move({ [id]: { place: 'hands', rest: typeOf(this.store.get(id).type).cloth ? 1 : 0 } });
      this.hooks.moved();
      this.hooks.takenOut();
      return;
    }
    if (!plan || plan.kind === 'refuse') {
      thing.shake = 0.3;
      if (plan && over === 'backpack' && partAt(this.store.gridOf(over), plan.spot.col)?.only && !typeOf(this.store.get(id).type).weapon) this.hooks.refused('weapons');
      return;
    }
    const spot: Location = { place: 'grid', space: over, ...plan.spot };
    if (plan.kind === 'fit') this.store.move({ [id]: spot });
    else {
      const to: Location = plan.otherSpot ? { place: 'grid', space: over, ...plan.otherSpot } : from;
      try {
        this.store.move({ [id]: spot, [plan.other]: to });
      } catch {
        // The one it would swap with doesn't fit where this came from.
        thing.shake = 0.3;
        return;
      }
    }
    if (from.place === 'hands') {
      this.#held = this.store.inHands()?.id ?? null;
      this.#packIn = 0;
      this.refresh();
    }
    this.hooks.moved();
  }

  /** A tap turns something where it lies. */
  #turn({ thing, from }: Grip): void {
    if (from.place === 'hands') {
      this.#heldTurned = !this.#heldTurned;
      return;
    }
    if (from.place !== 'grid' || (from.space !== 'van' && from.space !== 'backpack')) return;
    const spot = planTurn(this.store.gridOf(from.space), this.store.packedIn(from.space), thing.id);
    if (!spot) {
      thing.shake = 0.3;
      return;
    }
    this.store.move({ [thing.id]: { place: 'grid', space: from.space, ...spot } });
    this.hooks.moved();
  }
  #heldTurned = false;

  // Each frame --------------------------------------------------------------------------

  /** The squares a held thing takes up as it lies beside the van. */
  #lying(id: string): { cols: number; rows: number } {
    return sides(this.#squaresOf(id, 'van'), this.#heldTurned);
  }

  #besidePlace(id: string): Vector3 {
    const { cols } = this.#lying(id);
    return new Vector3(VAN.long / 2 + STOW.gap - 0.1 + Math.max((cols * S) / 2, 0.45), 0, 0);
  }

  /** Eases everything towards where it belongs. Returns whether anything moved. */
  step(dt: number, near: number): boolean {
    const changed = near !== this.#near;
    this.#near = near;
    if (!this.#open && !changed && near === 0) return false;
    const showPack = this.#open && !this.#held;
    this.#packIn = MathUtils.clamp(this.#packIn + (showPack ? dt : -dt) / 0.35, 0, 1);
    if (near === 0 && !this.#open) this.refresh();
    this.#pack.root.visible = near > 0 && showPack;
    this.#squares.visible = near > 0;
    (this.#squares.material as MeshBasicMaterial).opacity = near * 0.62;
    let moving = changed;
    const grip = this.#grip;
    for (const thing of this.#things.values()) {
      if (grip?.dragging && grip.thing === thing) {
        const at = this.#aim(grip);
        this.hooks.dragging(!grip.over);
        const square = this.#sizeIn(grip.over === 'backpack' && thing.small ? 'backpack' : 'van', thing);
        const turned = grip.plan && grip.plan.kind !== 'refuse' ? grip.plan.spot.turned : grip.turned;
        const round = !!grip.plan && !!grip.over && this.#round(grip.over, grip.plan.spot);
        this.#ease(thing, at.setY(STOW.lift), this.#angleFor(grip.over ?? 'van', turned, thing.angle, round), square, dt, 32);
        moving = true;
      } else if (this.#settle(thing, dt)) moving = true;
    }
    this.#showPlan();
    return moving;
  }

  #squaresOf(id: string, side: Side): Footprint {
    return footprintOf(this.store.get(id).type, side === 'backpack');
  }

  /** How big something's drawn, in metres to one of its squares. A mug in the back of a van is the size of a mug, or near it. */
  #sizeIn(side: Side, { small, grow }: Cargo, near = this.#near): number {
    if (side === 'backpack') return K;
    return small ? DRAWER.square * MathUtils.lerp(1, grow, near) : S;
  }

  #angleFor(side: Side, turned: boolean, now: number, round = false): number {
    const base = (turned !== round ? Math.PI / 2 : 0) + (side === 'backpack' ? this.#packTurn : 0);
    // Half a turn looks the same to the squares, so take whichever way is nearer.
    return base + Math.round((now - base) / Math.PI) * Math.PI;
  }

  /** Moves something towards where the records say it is. */
  #settle(thing: Thing, dt: number): boolean {
    const { location } = this.store.get(thing.id);
    if (location.place === 'hands') {
      // On its way out it's back in your arms, and follows you instead.
      if (!this.#open) return false;
      const away = (1 - this.#near) * 0.8;
      return this.#ease(thing, this.#besidePlace(thing.id).add(new Vector3(away, 0, 0)), this.#angleFor('van', this.#heldTurned, thing.angle), this.#sizeIn('van', thing), dt, 17);
    }
    if (location.place !== 'grid' || (location.space !== 'van' && location.space !== 'backpack')) return false;
    const side = location.space;
    const goal = this.#middleOf(side, this.#squaresOf(thing.id, side), location);
    const plan = this.#grip?.plan;
    if (plan?.kind === 'swap' && plan.other === thing.id) goal.y += 0.09;
    if (side === 'backpack') goal.x += (1 - this.#packIn) * 0.8;
    if (thing.shake > 0) {
      thing.shake -= dt;
      goal.x += Math.sin(thing.shake * 62) * Math.max(thing.shake, 0) * 0.16;
    }
    return this.#ease(thing, goal, this.#angleFor(side, location.turned, thing.angle, this.#round(side, location)), this.#sizeIn(side, thing), dt, 17) || thing.shake > 0;
  }

  #ease(thing: Thing, goal: Vector3, angle: number, size: number, dt: number, speed: number): boolean {
    const share = dt >= 1 ? 1 : 1 - Math.exp(-speed * dt);
    const moved = thing.at.distanceTo(goal) > 0.0008 || Math.abs(thing.angle - angle) > 0.002 || Math.abs(thing.size - size) > 0.0004;
    thing.at.lerp(goal, moved ? share : 1);
    thing.angle += (angle - thing.angle) * (moved ? share : 1);
    thing.size += (size - thing.size) * (moved ? share : 1);
    thing.object.position.copy(thing.at);
    thing.object.rotation.y = thing.angle;
    thing.object.scale.setScalar(thing.size * thing.fit);
    return moved;
  }

  /** Marks the squares it would go in, and those of anything making way. */
  #showPlan(): void {
    const grip = this.#grip?.dragging ? this.#grip : null;
    const [mark, second] = this.#marks;
    mark.visible = second.visible = false;
    const plan = grip?.plan;
    if (!grip || !plan || !grip.over) return;
    const lay = (mesh: Mesh, footprint: Packed['footprint'], spot: Spot, colour: string, opacity: number) => {
      const side = grip.over!;
      const size = side === 'van' ? S : K;
      const { cols, rows } = sides(footprint, spot.turned);
      const swap = side === 'backpack' && !this.#beside !== this.#round(side, spot);
      mesh.position.copy(this.#middleOf(side, footprint, spot)).setY(0.012);
      mesh.scale.set((swap ? rows : cols) * size - 0.02, (swap ? cols : rows) * size - 0.02, 1);
      const material = mesh.material as MeshBasicMaterial;
      material.color.set(colour);
      material.opacity = opacity;
      mesh.visible = true;
    };
    const footprint = this.#squaresOf(grip.thing.id, grip.over);
    lay(mark, footprint, plan.spot, plan.kind === 'refuse' ? '#c4472f' : '#f0dcae', plan.kind === 'refuse' ? 0.5 : 0.55);
    if (plan.kind === 'swap' && plan.otherSpot) lay(second, this.#squaresOf(plan.other, grip.over), plan.otherSpot, '#d79a4a', 0.5);
  }

  /** For automated play: the middle of something, in the room. */
  whereIs(id: string): Vector3 {
    return this.van.bay.localToWorld(this.#things.get(id)!.at.clone());
  }
  whereSquare(side: Side, col: number, row: number): Vector3 {
    return this.van.bay.localToWorld(this.#middleOf(side, { cols: 1, rows: 1 }, { col, row, turned: false }));
  }
}

/** Chalk lines on the load floor, one square to 25 cm. */
function chalk(): Texture {
  const { cols, rows } = GRIDS.van;
  const px = 64;
  const texture = pictureOf(
    paint(cols * px, rows * px, (ctx) => {
      ctx.strokeStyle = 'rgba(244,236,214,0.9)';
      ctx.lineWidth = 2.5;
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo(MathUtils.clamp(c * px, 2, cols * px - 2), 0);
        ctx.lineTo(MathUtils.clamp(c * px, 2, cols * px - 2), rows * px);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, MathUtils.clamp(r * px, 2, rows * px - 2));
        ctx.lineTo(cols * px, MathUtils.clamp(r * px, 2, rows * px - 2));
        ctx.stroke();
      }
    }),
  );
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
