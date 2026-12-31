/** Searching a drawer: dragging things about, into the backpack, and back again. */
import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  type PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Vector2,
  Vector3,
} from 'three';
import { describe, typeOf } from '../items/catalogue';
import { planDrop, planTurn, sides, type Plan, type Spot } from '../items/packing';
import type { ItemStore, Location } from '../items/store';
import { makeRng } from '../rng';
import { BACKPACK, buildBackpack } from '../scene/backpack';
import { SHUT_Z, TRAVEL, type Chest } from '../scene/chest';
import { DRAWER, GRIDS, TOUCH } from '../tuning';
import type { Body } from './body';
import type { Frame } from './frame';
import { Look } from './look';
import { Pile, scatter } from './pile';

const GRID = GRIDS.backpack;
const S = DRAWER.square;
const BAG_FLOOR = DRAWER.height - BACKPACK.depth;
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
  /** 0 over the drawer, 1 over the backpack, easing between. */
  over: number;
  turned: boolean;
  plan: Plan | null;
  /** Things that were lying on it, still being dragged along. */
  above: Body[];
  pulled: number;
};

export const drawerName = (index: number) => `chest/${index}`;

export class Rummage {
  /** Sits where the open drawer is. Everything here is measured from the middle of its bottom. */
  readonly stage = new Group();
  readonly #heap = new Group();
  readonly #bag = new Group();
  readonly #bagModel = buildBackpack();
  readonly #looks = new Map<string, Look>();
  readonly #piles: Pile[];
  readonly #squares: Mesh[] = [];
  readonly #squareMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  readonly #ray = new Raycaster();
  readonly #shaking = new Map<string, number>();
  #drawer = 0;
  #frame: Frame | null = null;
  #grip: Grip | null = null;
  #unsettled = true;

  constructor(
    readonly store: ItemStore,
    readonly chest: Chest,
    seed: number,
    readonly camera: PerspectiveCamera,
    /** Called with the thing under the thumb, or null when there's nothing. */
    readonly onTouch: (words: { name: string; description: string } | null) => void,
  ) {
    chest.group.add(this.stage);
    this.stage.add(this.#heap, this.#bag);
    this.#bag.add(this.#bagModel);
    this.stage.visible = false;

    const rng = makeRng(seed);
    this.#piles = chest.drawers.map((drawer, i) => {
      const pile = new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);
      const looks = store.inContainer(drawerName(i)).map((item) => {
        const look = new Look(item.id, item.type, item.variation, Math.floor(rng() * 1e9));
        this.#looks.set(item.id, look);
        return look;
      });
      scatter(pile, looks.map((look) => look.body), rng);
      for (const look of looks) look.sync((x, y, z) => pile.light(x, y, z));
      drawer.shade(pile);
      return pile;
    });

    for (let i = 0; i < GRID.cols * GRID.rows; i++) {
      const square = new Mesh(new PlaneGeometry(S * 0.94, S * 0.94), this.#squareMaterial);
      square.rotation.x = -Math.PI / 2;
      square.visible = false;
      this.#squares.push(square);
      this.stage.add(square);
    }
  }

  get #pile(): Pile {
    return this.#piles[this.#drawer]!;
  }

  /** Every drawing, so shaders can be got ready before they're needed. */
  drawings(): Group {
    const group = new Group();
    for (const look of this.#looks.values()) group.add(look.object.clone());
    return group;
  }

  open(drawer: number): void {
    this.#drawer = drawer;
    this.stage.position.set(0, this.chest.drawers[drawer]!.floor, SHUT_Z + TRAVEL);
    this.stage.visible = true;
    this.#heap.clear();
    for (const { id } of this.store.inContainer(drawerName(drawer))) this.#heap.add(this.#look(id).object);
    // Pulling it open jogs everything a little.
    for (const body of this.#pile.bodies) body.vz = 0.05 + 0.05 * Math.random();
    this.#pile.wake();
    this.#unsettled = true;
  }

  shut(): void {
    this.stage.visible = false;
  }

  /** How far the drawer is out, and how far the backpack has come into view. */
  slide(drawerOut: number, bagIn: number): void {
    this.chest.drawers[this.#drawer]!.group.position.z = SHUT_Z + drawerOut * TRAVEL;
    this.#heap.position.z = (drawerOut - 1) * TRAVEL;
    const away = (1 - bagIn) * 0.75;
    this.#bag.position.set(this.#frame?.beside ? away : 0, -away * 0.35, this.#frame?.beside ? 0 : away);
  }

  arrange(frame: Frame): void {
    const old = this.#frame;
    this.#frame = frame;
    this.#bagModel.position.set(frame.bagX, BAG_FLOOR, frame.bagZ);
    if (!old || (old.bagX === frame.bagX && old.bagZ === frame.bagZ)) return;
    this.letGo();
    for (const { id } of this.store.packedIn(SPACE)) {
      this.#look(id).body.shift(frame.bagX - old.bagX, frame.bagZ - old.bagZ);
    }
    this.#unsettled = true;
  }

  // Thumbs ------------------------------------------------------------------------------

  down(pointer: number, px: number, py: number): void {
    if (this.#grip) {
      // A second thumb turns whatever the first is holding.
      if (this.#grip.dragging) this.#grip.turned = !this.#grip.turned;
      return;
    }
    const hit = this.#touch(px, py);
    if (!hit) {
      this.onTouch(null);
      return;
    }
    const item = this.store.get(hit.look.body.id);
    this.onTouch(describe(item.type, item.variation));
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
    const { x, z } = this.#point(px, py, DRAWER.height);
    const dx = x - grip.x;
    const dz = z - grip.z;
    if (grip.above.length) {
      this.#pile.tug(grip.above, grip.x, grip.z, dx, dz);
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

    const pile = this.#pile;
    const pileMoving = pile.step(dt);
    const light = (x: number, y: number, z: number) => pile.light(x, y, z);
    for (const body of pile.bodies) if (body.moved) this.#look(body.id).sync(light);
    if (pileMoving) this.chest.drawers[this.#drawer]!.shade(pile);
    if (this.#pileWasMoving && !pileMoving) for (const body of pile.bodies) this.#look(body.id).sync(light);
    this.#pileWasMoving = pileMoving;

    for (const { id } of this.store.packedIn(SPACE)) {
      if (this.#grip?.dragging && this.#grip.id === id) continue;
      const look = this.#look(id);
      this.#settlePacked(look, id, dt);
      if (look.body.ease(dt, 17)) moving = true;
      if (look.body.moved) look.sync(null);
    }
    return moving || pileMoving;
  }
  #pileWasMoving = false;

  /** Aims a packed item at its squares. */
  #settlePacked(look: Look, id: string, dt: number): void {
    const item = this.store.get(id);
    if (item.location.place !== 'grid') return;
    const { body } = look;
    const { x, z } = this.#middleOf(typeOf(item.type).footprint, item.location);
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
    target.angle = nearestAngle(body.pose.angle, item.location.turned);
    target.slopeX = target.slopeZ = 0;
    if (body.cloth) {
      aimCloth(body, 1, 0, 0, 0);
      body.follow!.fill(19);
    }
  }

  #carry(grip: Grip, dt: number): void {
    const { body } = grip.look;
    const overBag = this.#overBag(grip.x, grip.z);
    grip.over += ((overBag ? 1 : 0) - grip.over) * (1 - Math.exp(-15 * dt));
    const fade = Math.exp(-9 * dt);
    grip.vx *= fade;
    grip.vz *= fade;

    const { target } = body;
    target.x = grip.x + MathUtils.lerp(grip.offX, 0, grip.over);
    target.z = grip.z + MathUtils.lerp(grip.offZ, -DRAWER.aboveThumb, grip.over);
    const clear = overBag ? 0 : this.#pile.clearance(target.x, target.z, Math.min(body.profile.radius, 0.09));
    const rim = this.#pile.rimAt(target.x, target.z, body.cloth ? 0 : body.profile.radius);
    target.y = MathUtils.lerp(Math.max(clear, 0.05, rim) + 0.045, DRAWER.height + 0.012, grip.over);

    if (overBag) {
      const { footprint } = typeOf(this.store.get(grip.id).type);
      const held = { id: grip.id, footprint, turned: grip.turned };
      const [cx, cy] = this.#toSquares(target.x, target.z);
      grip.plan = planDrop(GRID, this.store.packedIn(SPACE), held, cx, cy, spotOf(grip.from));
      const turned = grip.plan.kind === 'refuse' ? grip.turned : grip.plan.spot.turned;
      target.angle = nearestAngle(target.angle, turned);
    } else {
      grip.plan = null;
    }
    // Things swing back a little as they're moved.
    target.slopeX = MathUtils.clamp(grip.vx * 0.16, -0.3, 0.3);
    target.slopeZ = MathUtils.clamp(grip.vz * 0.16, -0.3, 0.3);
    if (body.cloth) {
      aimCloth(body, MathUtils.smoothstep(grip.over, 0.05, 0.95), 1, grip.holdX, grip.holdZ, this.#pile);
    }
    body.ease(dt, 30);
    grip.look.sync(null);
  }

  // Picking up and putting down ---------------------------------------------------------

  #touch(px: number, py: number): { look: Look; x: number; z: number } | null {
    const at = this.#point(px, py, DRAWER.height);
    if (this.#overBag(at.x, at.z)) {
      const low = this.#point(px, py, BAG_FLOOR + 0.03);
      const [cx, cy] = this.#toSquares(low.x, low.z);
      let best: { id: string; away: number } | null = null;
      for (const p of this.store.packedIn(SPACE)) {
        const { cols, rows } = sides(p.footprint, p.turned);
        const away = Math.hypot(
          Math.max(p.col - cx, 0, cx - p.col - cols),
          Math.max(p.row - cy, 0, cy - p.row - rows),
        );
        if (away < 0.3 && (!best || away < best.away)) best = { id: p.id, away };
      }
      return best && { look: this.#look(best.id), ...at };
    }
    // The heap has height, so walk the line of sight down onto it.
    let point = at;
    for (let i = 0; i < 4; i++) point = this.#point(px, py, this.#pile.heightAt(point.x, point.z));
    const body = this.#pile.pick(point.x, point.z, TOUCH.aimAssistMetres);
    return body && { look: this.#look(body.id), ...at };
  }

  #lift(grip: Grip): void {
    grip.dragging = true;
    const { look } = grip;
    if (grip.from.place === 'container') grip.above = this.#pile.remove(look.body);
    look.body.vx = look.body.vz = look.body.spin = 0;
    this.stage.add(look.object);
  }

  #drop(grip: Grip): void {
    const { id, look } = grip;
    if (!this.#overBag(grip.x, grip.z)) {
      this.store.move({ [id]: { place: 'container', container: drawerName(this.#drawer) } });
      this.#layIn(look, grip.vx * 0.3, grip.vz * 0.3);
      return;
    }
    const { plan } = grip;
    if (!plan || plan.kind === 'refuse') {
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
      }
    }
    this.#bag.add(look.object);
  }

  #putBack(grip: Grip): void {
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
    this.#pile.add(body);
    this.#heap.add(look.object);
  }

  #turn(id: string): void {
    const spot = planTurn(GRID, this.store.packedIn(SPACE), id);
    if (spot) this.store.move({ [id]: { place: 'grid', space: SPACE, ...spot } });
    else this.#shaking.set(id, 0.3);
    this.#unsettled = true;
  }

  #release(): void {
    this.#grip = null;
    this.#unsettled = true;
  }

  // Measuring ---------------------------------------------------------------------------

  #look(id: string): Look {
    const look = this.#looks.get(id);
    if (!look) throw new Error(`Nothing drawn for ${id}`);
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

  /** The screen is split between them, so there's nowhere a drop doesn't count. */
  #overBag(x: number, z: number): boolean {
    const frame = this.#frame!;
    return frame.beside
      ? x > (DRAWER.width / 2 + frame.bagX - BACKPACK.width / 2) / 2
      : z > (DRAWER.depth / 2 + frame.bagZ - BACKPACK.length / 2) / 2;
  }

  #toSquares(x: number, z: number): [number, number] {
    const { bagX, bagZ } = this.#frame!;
    return [(x - bagX) / S + GRID.cols / 2, (z - bagZ) / S + GRID.rows / 2];
  }

  #middleOf(footprint: { cols: number; rows: number }, spot: Spot): { x: number; z: number } {
    const { cols, rows } = sides(footprint, spot.turned);
    const { bagX, bagZ } = this.#frame!;
    return {
      x: bagX + (spot.col + cols / 2 - GRID.cols / 2) * S,
      z: bagZ + (spot.row + rows / 2 - GRID.rows / 2) * S,
    };
  }

  /** Lights the squares a held thing would land on. */
  #showPlan(plan: Plan | null): void {
    let used = 0;
    if (plan && this.#grip && this.#frame) {
      const { footprint } = typeOf(this.store.get(this.#grip.id).type);
      const { cols, rows } = sides(footprint, plan.spot.turned);
      this.#squareMaterial.color.set({ fit: '#e9e2c2', swap: '#d9b36a', refuse: '#a8402f' }[plan.kind]);
      this.#squareMaterial.opacity = plan.kind === 'refuse' ? 0.5 : 0.34;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const square = this.#squares[used++];
          if (!square) continue;
          const { x, z } = this.#middleOf({ cols: 1, rows: 1 }, { col: plan.spot.col + c, row: plan.spot.row + r, turned: false });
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
