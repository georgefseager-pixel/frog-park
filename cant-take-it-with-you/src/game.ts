/** Phase 2: a home of your own. Walk about, search drawers, carry things and put them anywhere. */
import {
  type Group,
  MathUtils,
  Matrix4,
  type Object3D,
  type PerspectiveCamera,
  Plane,
  Quaternion,
  Raycaster,
  type Scene,
  Vector2,
  Vector3,
} from 'three';
import { HEIGHT, roomAt, ROOMS } from './house/plan';
import { packable, typeOf } from './items/catalogue';
import { drawerOf, type ItemStore } from './items/store';
import { Thumbs } from './player/thumbs';
import { floorAt, walkTo } from './player/walk';
import { frameFor, RUMMAGE_FOV, type Frame } from './rummage/frame';
import { Rummage, type Thrown } from './rummage/rummage';
import type { Heap, Person } from './save';
import { swing, UNITS, type Unit } from './scene/units';
import { BOUNCE, bounceAt, SKY, skyFrom, skyTo, type House } from './scene/house';
import { BODY, DRAWER, RENDER, TOUCH } from './tuning';
import { Buttons, wordsFor, type Press } from './ui';
import { Hands } from './world/hands';
import type { Hit } from './world/solids';
import { pick } from './world/pick';
import type { Aim } from './world/spot';
import { standIn, WorldView } from './world/view';
import { lyingRest, type World } from './world/world';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const ease = (t: number) => MathUtils.smootherstep(t, 0, 1);
const DOWN = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);

/** Over a drawer the light comes from higher up. The first of these with a clear view of it is used. */
const DRAWER_LIGHT = {
  strength: 12,
  spread: 0.52,
  near: 0.35,
  from: [new Vector3(0.7, 1.55, 0.22), new Vector3(-0.7, 1.55, 0.22), new Vector3(0.25, 1.75, 0.35)],
};
/** How high the backpack is held to look in it. */
const BAG_HEIGHT = 0.5;

type Mode = 'walk' | 'front' | 'drawer' | 'bag';
type Pose = { readonly at: Vector3; readonly turn: Quaternion; fov: number };

/** Furniture that has been swapped for a copy with moving parts. */
type Live = {
  readonly id: string;
  readonly unit: Unit;
  readonly ajar: number[];
  readonly searched: Set<number>;
  /** How far its doors or lid are open, and the furthest each can go here. */
  swung: number;
  readonly limits: readonly number[];
};

/** Told whenever there's something new to save. */
export type Saving = { readonly heapChanged: (container: string) => void; readonly changed: () => void };

export class Game {
  readonly rummage: Rummage;
  readonly view: WorldView;
  readonly hands: Hands;
  /** Drawn over everything else, so a wall or a table leg can't get in the way of a drawer. */
  readonly front: Group;
  readonly #buttons: Buttons;
  readonly #thumbs = new Thumbs((x, y) => this.#tap(x, y));
  readonly #units = new Map<string, Unit>();
  #frame!: Frame;

  readonly #at: { x: number; z: number };
  readonly #speed = { x: 0, z: 0 };
  #yaw: number;
  #pitch: number;
  #height = 0;
  #stride = 0;
  #bob = 0;

  #mode: Mode = 'walk';
  /** How far the camera has got from where it was to where it's going. */
  #blend = 1;
  #blendSeconds = 1;
  readonly #from: Pose = { at: new Vector3(), turn: new Quaternion(), fov: 60 };
  #live: Live | null = null;
  #pull = 0;
  #bagIn = 0;
  #pressed: number | null = null;
  #touched: string | null = null;
  #overOut: boolean | null = null;

  /** What the buttons are about: whatever you're looking at, or furniture you tapped. */
  #target: string | null = null;
  #chosen: { id: string; left: number } | null = null;
  #sinceLook = 0;
  #shadowsDue = 0;
  #nextShadow = 0;
  #room = 0;
  #lastMove = 0;

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly camera: PerspectiveCamera,
    readonly scene: Scene,
    front: Group,
    readonly house: House,
    readonly world: World,
    seed: number,
    heaps: ReadonlyMap<string, Heap>,
    person: Person,
    readonly saving: Saving,
  ) {
    this.front = front;
    this.#at = { x: person.x, z: person.z };
    this.#yaw = person.yaw;
    this.#pitch = person.pitch;
    this.#room = this.#roomNow();
    this.view = new WorldView(world);
    world.onMoved = (id) => this.view.moved(id);
    this.hands = new Hands(world);
    scene.add(this.view.root, this.hands.root);
    this.#buttons = new Buttons(
      (press) => this.press(press),
      (radians) => this.hands.turnBy(radians),
    );
    this.rummage = new Rummage(world.store, seed, heaps, camera, {
      touched: (id) => (this.#touched = id),
      dragging: (out) => (this.#overOut = out),
      inZone: (px, py) => this.#buttons.inZone(px, py),
      thrown: (thing) => this.#thrown(thing),
      room: (from, way, reach) => world.solids.ray(from, way, reach, ({ id, kind }) => kind === 'guard' || (id !== null && id === this.#live?.id))?.away ?? reach,
      takenOut: () => this.#go('walk'),
      heapChanged: (container) => saving.heapChanged(container),
    });
    world.store.onChange = () => saving.changed();
    house.bounce.position.copy(bounceAt(this.#room));
    this.resize();
    this.#listen();
    this.#aimCamera();
  }

  get store(): ItemStore {
    return this.world.store;
  }

  get person(): Person {
    return { x: this.#at.x, z: this.#at.z, yaw: this.#yaw, pitch: this.#pitch };
  }

  resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.#thumbs.clear();
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
    this.world.unguard();
    if (this.#mode === 'bag') this.rummage.stage.position.copy(this.#bagSpot());
  }

  /** Whether you're looking straight down into something, past the tops of the walls. */
  get lookingDown(): boolean {
    return this.#searching && this.#blend >= 0.6;
  }

  step(dt: number): void {
    if (this.#mode === 'walk') this.#walk(dt);
    this.#blend = Math.min(1, this.#blend + dt / this.#blendSeconds);
    this.#slide(dt);

    this.world.step(dt);
    this.#aimCamera();
    if (this.rummage.stage.visible) {
      if (this.rummage.step(dt) || this.#blend < 1) this.#skyNow().shadow.needsUpdate = true;
    }
    this.hands.root.visible = false;
    if (this.#mode === 'walk') {
      this.#syncHands();
      this.hands.step(dt, this.#aim());
      this.#look(dt);
    }
    this.view.update(this.camera, this.canvas.clientHeight);
    this.#lightRoom(dt);
    this.#say();
  }

  /** Lets go of everything, as when a call comes in. Nothing is ever dropped by it. */
  interrupt(): void {
    this.#thumbs.clear();
    this.#pressed = null;
    this.rummage.finish();
  }

  // Changing what you're doing ----------------------------------------------------------

  #go(mode: Mode): void {
    if (mode === this.#mode) return;
    this.rummage.letGo();
    this.#thumbs.clear();
    this.#speed.x = this.#speed.z = 0;
    const { camera } = this;
    this.#from.at.copy(camera.position);
    this.#from.turn.copy(camera.quaternion);
    this.#from.fov = camera.fov;
    this.#blend = 0;
    this.#blendSeconds =
      mode === 'drawer' ? DRAWER.openSeconds : this.#mode === 'drawer' ? DRAWER.closeSeconds : DRAWER.crouchSeconds;
    this.#mode = mode;
    this.#touched = this.#pressed = null;
    this.#target = null;
    this.#chosen = null;
    this.view.light(null);
  }

  press(press: Press): void {
    const { hands } = this;
    if (press === 'close') {
      this.#go(this.#mode === 'drawer' && this.#live!.unit.bays.length > 1 ? 'front' : 'walk');
      return;
    }
    if (this.#mode !== 'walk') return;
    if (press === 'bag') {
      // What you're holding is laid beside it, to put in yourself.
      if (!hands.item || packable(hands.item.type)) this.openBag();
      return;
    }
    if (hands.item) {
      if (press === 'main') hands.letGo(this.#aim());
      else if (press === 'tip') hands.tip();
      return;
    }
    const id = this.#target;
    if (!id) return;
    if (press === 'main' && this.#searchable(id)) this.openFront(id);
    else this.take(id);
  }

  take(id: string): void {
    if (this.hands.item || this.world.isMoving(id) || typeOf(this.store.get(id).type).fixed) return;
    // Furniture lands on its feet; things on it don't.
    this.hands.take(id);
    this.#target = null;
    this.#chosen = null;
    this.view.light(null);
  }

  openBag(): void {
    if (this.#mode !== 'walk') return;
    this.#go('bag');
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
    this.rummage.openBag(this.front, this.#bagSpot(), this.#yaw);
    this.#bagIn = 0;
  }

  /** In front of you, or as near as keeps the whole view of it inside the room. */
  #bagSpot(): Vector3 {
    const { x, z, distance } = this.#frame;
    const { x0, x1, z0, z1 } = ROOMS[this.#roomNow()]!;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    // What the camera sees of the floor from up there, turned the way you're facing.
    const long = Math.tan(MathUtils.degToRad(RUMMAGE_FOV / 2)) * (distance + DRAWER.height + BAG_HEIGHT);
    const wide = long * (width / Math.max(height, 1));
    const [sin, cos] = [Math.sin(this.#yaw), Math.cos(this.#yaw)];
    const reachX = Math.abs(cos) * wide + Math.abs(sin) * long;
    const reachZ = Math.abs(sin) * wide + Math.abs(cos) * long;
    const within = (v: number, low: number, high: number) => (low > high ? (low + high) / 2 : MathUtils.clamp(v, low, high));
    const [offX, offZ] = [x * cos + z * sin, z * cos - x * sin];
    return new Vector3(
      within(this.#at.x + offX, x0 + reachX, x1 - reachX) - offX,
      this.#height + BAG_HEIGHT,
      within(this.#at.z + offZ, z0 + reachZ, z1 - reachZ) - offZ,
    );
  }

  /** Crouches in front of something, to choose which drawer or shelf. If there's only one, that opens straight away. */
  openFront(id: string): void {
    if (this.#mode !== 'walk' || this.hands.item) return;
    this.#stopLive();
    const item = this.store.get(id);
    const { model, variations } = typeOf(item.type);
    const look = variations[item.variation]!.look;
    const key = `${model}/${look}`;
    let unit = this.#units.get(key);
    if (!unit) this.#units.set(key, (unit = UNITS[model]!(look)));
    this.front.add(unit.group);
    standIn(unit.group, this.world, id);
    this.#live = { id, unit, ajar: unit.bays.map(() => 0), searched: new Set(), swung: 0, limits: this.#limits(unit, id) };
    const blocker = this.#cramped(unit);
    if (blocker) {
      this.#blockedBy(blocker);
      this.#stopLive();
      return;
    }
    this.#slideDrawers();
    this.view.hide(id, true);
    if (unit.bays.length > 1) this.#go('front');
    else this.openDrawer(0);
  }

  /** Doors and lids open wide, unless there's a wall or some furniture beside them. */
  #limits({ group, leaves, height }: Unit, id: string): number[] {
    return leaves.map(({ pivot, axis, open }) => {
      const from = pivot.position.clone();
      const way = axis === 'y' ? new Vector3(Math.sign(open), 0, 0) : new Vector3(0, 0, Math.sign(open));
      from.y = axis === 'y' ? height / 2 : height + 0.12;
      const beside = this.world.solids.ray(group.localToWorld(from), way.applyQuaternion(group.quaternion), 0.4, (tag) => tag.id === id);
      return beside ? 1.53 : Infinity;
    });
  }

  openDrawer(index: number): void {
    const live = this.#live;
    if (!live || (this.#mode !== 'front' && live.unit.bays.length > 1)) return;
    const blocker = this.#inTheWay(live.unit, index);
    if (blocker) {
      this.#blockedBy(blocker);
      return;
    }
    if (this.rummage.stage.visible) this.rummage.shut();
    this.world.unguard();
    this.#go('drawer');
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
    this.rummage.openDrawer({ unit: live.unit, index, container: drawerOf(live.id, index) });
    this.#pull = live.ajar[index]! / Math.max(live.unit.bays[index]!.travel, 0.1);
    this.#bagIn = 0;
    this.#opened = index;
    live.searched.add(index);
  }
  #opened = 0;

  #blockedBy(blocker: string): void {
    this.#buttons.tell(blocker === 'wall' ? 'There isn’t room to open it' : `In the way: ${wordsFor(this.store.get(blocker))}`);
  }

  /** Whatever leaves no room to crouch in front of something, or stops all of it opening. */
  #cramped(unit: Unit): string | null {
    const lidded = unit.bays.every(({ travel }) => travel === 0);
    if (!lidded) {
      const hit = this.#before(unit);
      if (hit && hit.away < DRAWER.crouchRoom) return hit.id ?? 'wall';
    }
    const blockers = unit.bays.map((_, i) => this.#inTheWay(unit, i));
    return blockers.every((blocker) => blocker !== null) ? blockers[0]! : null;
  }

  /** The first thing straight out from the middle of something, at the height you'd look from. */
  #before({ group, height, depth }: Unit): Hit | null {
    const from = group.localToWorld(new Vector3(0, height * 0.5, depth + 0.03));
    return this.world.solids.ray(
      from.setY(Math.max(from.y, 0.5)),
      new Vector3(0, 0, 1).applyQuaternion(group.quaternion),
      DRAWER.crouchBack + 1.2,
      ({ id }) => id === this.#live?.id,
    );
  }

  /** Furniture or a wall that a drawer or door would run into, or anything standing on a lid. Small things just get pushed under. */
  #inTheWay(unit: Unit, index: number): string | null {
    const { group, width, height, depth, leaves } = unit;
    const { x: middle, floor, travel } = unit.bays[index]!;
    if (travel === 0) return this.#onTopOf(unit);
    const out = new Vector3(0, 0, 1).applyQuaternion(group.quaternion);
    const skip = ({ id }: { id: string | null }) =>
      id !== null && (id === this.#live?.id || typeOf(this.store.get(id).type).kind !== 'furniture');
    const look = (x: number, y: number, reach: number) => this.world.solids.ray(group.localToWorld(new Vector3(x, y, depth + 0.02)), out, reach, skip);
    for (const x of [-0.28, 0, 0.28]) {
      const hit = look(middle + x, floor + 0.06, DRAWER.depth * 0.8);
      if (hit) return hit.id ?? 'wall';
    }
    for (const { axis, open, reach } of leaves) {
      if (axis !== 'y') continue;
      const hit = look(Math.sign(open) * (width / 2 - 0.05), height * 0.5, reach);
      if (hit) return hit.id ?? 'wall';
    }
    return null;
  }

  /** Whatever's lying on a lid. */
  #onTopOf({ group, width, depth, height }: Unit): string | null {
    const up = new Vector3(0, 1, 0);
    for (const x of [-0.38, 0, 0.38]) {
      for (const z of [0.12, 0.5, 0.88]) {
        const hit = this.world.solids.ray(group.localToWorld(new Vector3(x * width, height - 0.01, z * depth)), up, 0.12, ({ id }) => id === this.#live?.id);
        if (hit?.id) return hit.id;
      }
    }
    const middle = group.localToWorld(new Vector3(0, height, depth / 2));
    for (const [id, { low, high }] of this.world.loose) {
      const over = low.x < middle.x + 0.2 && high.x > middle.x - 0.2 && low.z < middle.z + 0.2 && high.z > middle.z - 0.2;
      if (over && high.y > middle.y && low.y < middle.y + 0.15) return id;
    }
    return null;
  }

  #stopLive(): void {
    if (!this.#live) return;
    if (this.rummage.stage.visible) this.rummage.shut();
    this.world.unguard();
    this.#live.unit.group.removeFromParent();
    this.view.hide(this.#live.id, false);
    this.#live = null;
  }

  /** Moves drawers and the backpack along, and tidies up once they're away. */
  #slide(dt: number): void {
    const { rummage, world } = this;
    const towards = (now: number, goal: number, seconds: number) =>
      goal > now ? Math.min(goal, now + dt / seconds) : Math.max(goal, now - dt / seconds);
    if (rummage.stage.visible) {
      const inside = this.#mode === 'drawer';
      const seconds = inside ? DRAWER.openSeconds : DRAWER.closeSeconds;
      this.#pull = towards(this.#pull, inside ? 1 : 0, seconds * 0.85);
      this.#bagIn = towards(this.#bagIn, inside || this.#mode === 'bag' ? 1 : 0, seconds * (inside ? 1 : 0.7));
      const bag = MathUtils.clamp((this.#bagIn - (inside ? 0.3 : 0)) / (inside ? 0.7 : 1), 0, 1);
      rummage.slide(Math.max(ease(this.#pull), 0.02), ease(bag));
      if (this.#bagIn === 0 && this.#pull === 0 && !inside) {
        rummage.shut();
        world.unguard();
        this.#sky(0);
        this.view.shadowsStale = true;
      }
    }
    const live = this.#live;
    if (!live) return;
    const share = 1 - Math.exp(-14 * dt);
    live.ajar.forEach((was, i) => {
      const goal = this.#mode === 'walk' ? 0 : this.#pressed === i ? DRAWER.ajar + 0.02 : live.searched.has(i) ? DRAWER.ajar : 0;
      live.ajar[i] = was + (goal - was) * share;
    });
    const wide = this.#mode === 'front' || this.#mode === 'drawer' ? 1 : 0;
    const was = live.swung;
    live.swung = towards(was, wide, wide ? DRAWER.swingSeconds : DRAWER.closeSeconds);
    if (live.swung !== was && live.unit.leaves.length) this.view.shadowsStale = true;
    this.#slideDrawers();
    if (this.#mode === 'walk' && this.#blend === 1 && !rummage.stage.visible && live.swung === 0) this.#stopLive();
  }

  #slideDrawers(): void {
    const live = this.#live;
    if (!live) return;
    swing(live.unit, ease(live.swung), live.limits);
    live.unit.bays.forEach(({ group, shut, travel }, i) => {
      const inUse = this.rummage.stage.visible && this.rummage.opened === i;
      if (!inUse) group.position.z = shut + (travel ? live.ajar[i]! : 0);
    });
  }

  /** Something has been tossed over the edge of the drawer: it goes on the floor, wherever it lands. */
  #thrown({ id, at, turn, velocity, points }: Thrown): void {
    const { world, rummage } = this;
    const { type } = this.store.get(id);
    if (!world.solids.guarded) {
      world.guard(rummage.blocks, rummage.stage.getWorldPosition(new Vector3()), rummage.stage.getWorldQuaternion(new Quaternion()));
    }
    // Nothing is ever let go of perfectly straight, so a drawerful doesn't land in one neat stack.
    const stray = (most: number) => (Math.random() * 2 - 1) * most;
    velocity.add(new Vector3(stray(0.25), 0, stray(0.25)));
    world.toss(id, at, turn, lyingRest(type), velocity, new Vector3(stray(2.5), stray(2.5), stray(2.5)), points ?? undefined);
  }

  /** Brings what's in your hands into line with the records, after the backpack has been open. */
  #syncHands(): void {
    const held = this.store.inHands();
    if (held?.id === this.hands.item?.id) return;
    this.hands.empty();
    if (held) this.hands.receive(held.id);
  }

  // Input -------------------------------------------------------------------------------

  get #searching(): boolean {
    return this.#mode === 'drawer' || this.#mode === 'bag';
  }

  /** Whether the camera has arrived and things can be touched. */
  get ready(): boolean {
    return this.#blend === 1;
  }

  #listen(): void {
    const { canvas } = this;
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      const { pointerId, clientX, clientY } = event;
      if (this.#mode === 'walk') this.#thumbs.down(pointerId, clientX, clientY, canvas.clientWidth);
      else if (this.#mode === 'front') this.#pressed = this.#drawerAt(clientX, clientY);
      else if (this.ready) this.rummage.down(pointerId, clientX, clientY);
    });
    canvas.addEventListener('pointermove', (event) => {
      const { pointerId, clientX, clientY } = event;
      if (this.#mode === 'walk') this.#thumbs.move(pointerId, clientX, clientY);
      else if (this.#mode === 'front') {
        if (this.#pressed !== null) this.#pressed = this.#drawerAt(clientX, clientY);
      } else {
        const dt = Math.min((event.timeStamp - this.#lastMove) / 1000, 0.1);
        this.#lastMove = event.timeStamp;
        this.rummage.move(pointerId, clientX, clientY, dt);
      }
    });
    canvas.addEventListener('pointerup', (event) => {
      if (this.#mode === 'walk') this.#thumbs.up(event.pointerId);
      else if (this.#mode === 'front') {
        const drawer = this.#pressed;
        this.#pressed = null;
        if (drawer !== null) this.openDrawer(drawer);
      } else this.rummage.up(event.pointerId);
    });
    canvas.addEventListener('pointercancel', () => this.interrupt());
    // Safari would otherwise treat a thumb near the edge as going back a page.
    canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    document.addEventListener('visibilitychange', () => this.interrupt());
    window.addEventListener('blur', () => this.interrupt());
  }

  /** Which drawer a thumb is on. Anywhere level with one will do. */
  #drawerAt(px: number, py: number): number | null {
    const live = this.#live;
    if (!live) return null;
    const { group, bays, width, height, depth } = live.unit;
    const out = new Vector3(0, 0, 1).applyQuaternion(group.quaternion);
    const plane = new Plane().setFromNormalAndCoplanarPoint(out, group.localToWorld(new Vector3(0, 0, depth)));
    const at = this.#rayAt(px, py).intersectPlane(plane, new Vector3());
    if (!at) return null;
    group.worldToLocal(at);
    if (Math.abs(at.x) > width / 2 + 0.16 || at.y < -0.06 || at.y > height + 0.14) return null;
    // Up and down matters more: anywhere level with a shelf means that shelf.
    const off = bays.map(({ face }) => Math.hypot(Math.max(Math.abs(at.x - face.x) - face.wide / 2, 0) * 0.5, Math.max(Math.abs(at.y - face.y) - face.tall / 2, 0)));
    return off.indexOf(Math.min(...off));
  }

  #rayAt(px: number, py: number) {
    const { clientWidth, clientHeight } = this.canvas;
    const caster = new Raycaster();
    caster.setFromCamera(new Vector2((px / clientWidth) * 2 - 1, 1 - (py / clientHeight) * 2), this.camera);
    return caster.ray;
  }

  #tap(px: number, py: number): void {
    if (this.hands.item || !this.ready) return;
    const { clientWidth, clientHeight } = this.canvas;
    const hit = pick(this.world, this.camera, px, py, clientWidth, clientHeight);
    if (!hit || this.world.isMoving(hit.id)) return;
    if (this.#searchable(hit.id)) this.openFront(hit.id);
    // Furniture might have things on it, so it's never picked up by a stray tap.
    else if (typeOf(this.store.get(hit.id).type).kind === 'furniture') {
      this.#chosen = { id: hit.id, left: 4 };
      this.#aimAt(hit.id);
    } else this.take(hit.id);
  }

  #searchable(id: string): boolean {
    const { type, location } = this.store.get(id);
    if (!typeOf(type).drawers || location.place !== 'world') return false;
    // Lying on its back or its side, its drawers can't be opened.
    return new Vector3(0, 1, 0).applyQuaternion(new Quaternion(...location.turn)).y > 0.97;
  }

  // Moving ------------------------------------------------------------------------------

  #walk(dt: number): void {
    const turn = this.#thumbs.takeTurn();
    this.#yaw -= turn.x * TOUCH.lookRadiansPerPixel;
    this.#pitch = MathUtils.clamp(this.#pitch - turn.y * TOUCH.lookRadiansPerPixel, -1.35, 1.2);

    const { stick } = this.#thumbs;
    const { item } = this.hands;
    const laden = !!item && !packable(item.type);
    const running = this.#thumbs.running && !laden;
    const pace = laden ? BODY.carrySpeed : running ? BODY.runSpeed : BODY.walkSpeed;
    const sin = Math.sin(this.#yaw);
    const cos = Math.cos(this.#yaw);
    const wantX = (stick.x * cos - stick.y * sin) * pace;
    const wantZ = (-stick.x * sin - stick.y * cos) * pace;
    const share = 1 - Math.exp(-11 * dt);
    this.#speed.x += (wantX - this.#speed.x) * share;
    this.#speed.z += (wantZ - this.#speed.z) * share;

    const { ground } = this.world;
    const { x, z } = this.#at;
    Object.assign(this.#at, walkTo(ground, x, z, x + this.#speed.x * dt, z + this.#speed.z * dt, BODY.radius));
    const gone = Math.hypot(this.#at.x - x, this.#at.z - z);
    if (gone > 0.0005 || turn.x || turn.y) this.saving.changed();
    const speed = dt > 0 ? gone / dt : 0;
    this.#stride += gone * (running ? 3.6 : 4.4);
    const bounce = Math.min(speed / BODY.walkSpeed, 1.7) * BODY.bobHeight;
    this.#bob += (bounce - this.#bob) * (1 - Math.exp(-8 * dt));
    const floor = floorAt(ground, this.#at.x, this.#at.z);
    this.#height += (floor - this.#height) * (1 - Math.exp(-9 * dt));
    this.world.solids.stand(this.#at.x, this.#height, this.#at.z);
  }

  #aim(): Aim {
    return {
      eye: this.camera.position.clone(),
      way: this.camera.getWorldDirection(new Vector3()),
      yaw: this.#yaw,
      reach: BODY.placeReach,
    };
  }

  /** Works out what you're looking at, for the buttons. */
  #look(dt: number): void {
    if (this.hands.item) {
      this.#target = null;
      this.view.light(null);
      return;
    }
    if (this.#chosen) {
      this.#chosen.left -= dt;
      const { id, left } = this.#chosen;
      if (left < 0 || !this.world.store.has(id) || this.#tooFar(id)) this.#chosen = null;
      else {
        this.#aimAt(id);
        return;
      }
    }
    this.#sinceLook += dt;
    if (this.#sinceLook < 0.07) return;
    this.#sinceLook = 0;
    const { clientWidth, clientHeight } = this.canvas;
    const hit = pick(this.world, this.camera, clientWidth / 2, clientHeight / 2, clientWidth, clientHeight);
    this.#aimAt(hit && !this.world.isMoving(hit.id) ? hit.id : null);
  }

  #tooFar(id: string): boolean {
    const { low, high } = this.world.boxOf(id);
    return this.camera.position.clone().clamp(low, high).distanceTo(this.camera.position) > BODY.reach + 0.3;
  }

  #aimAt(id: string | null): void {
    this.#target = id;
    this.view.light(id);
  }

  // Words and buttons -------------------------------------------------------------------

  #say(): void {
    const { hands } = this;
    const zone = this.#overOut === null ? null : this.#mode === 'drawer' ? 'Floor' : null;
    this.#buttons.zone(zone, this.#overOut === true);
    if (this.#searching) {
      const named = (this.#touched && this.store.has(this.#touched) && this.store.get(this.#touched)) || this.store.inHands();
      const words = named ? wordsFor(named) : null;
      this.#buttons.show({ close: zone ? null : 'Close', words });
      return;
    }
    if (this.#mode === 'front') {
      this.#buttons.show({ close: 'Step back', words: this.#live!.unit.words });
      return;
    }
    if (hands.item) {
      const small = packable(hands.item.type);
      this.#buttons.show({
        label: wordsFor(hands.item),
        main: hands.action,
        big: true,
        turn: true,
        tip: hands.tipLabel,
        bag: small ? 'Pack' : null,
      });
      return;
    }
    const target = this.#target && this.store.has(this.#target) ? this.store.get(this.#target) : null;
    const furniture = !!target && !packable(target.type);
    const opens = !!target && this.#searchable(target.id);
    const fixed = !!target && !!typeOf(target.type).fixed;
    this.#buttons.show({
      label: target && wordsFor(target),
      main: target && (opens ? 'Open' : fixed ? null : furniture ? 'Carry' : 'Take'),
      other: opens && !fixed ? 'Carry' : null,
      bag: 'Backpack',
    });
  }

  // Looking -----------------------------------------------------------------------------

  #measure(): Frame {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const safe = getComputedStyle(find('#safe'));
    const side = (name: 'Top' | 'Right' | 'Bottom' | 'Left') => parseFloat(safe[`padding${name}`]) || 0;
    const wide = width > height;
    const kind = this.#mode === 'bag' ? 'bag' : 'drawer';
    return frameFor(kind, width, height, {
      top: side('Top') + (wide ? 52 : 58),
      bottom: side('Bottom') + (wide ? 8 : 76),
      left: side('Left') + (wide && kind === 'drawer' ? 78 : 6),
      right: side('Right') + 6,
    });
  }

  /** Where the camera should be for what you're doing. */
  #goal(): Pose {
    const { camera } = this;
    if (this.#searching) {
      const { stage } = this.rummage;
      const { x, z, distance } = this.#frame;
      stage.updateWorldMatrix(true, false);
      return {
        at: stage.localToWorld(new Vector3(x, DRAWER.height + distance, z)),
        turn: stage.getWorldQuaternion(new Quaternion()).multiply(DOWN),
        fov: RUMMAGE_FOV,
      };
    }
    if (this.#mode === 'front') return this.#frontPose(this.#live!.unit);
    // Tall screens need a taller view, or the room turns into a slot.
    const tall = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    return {
      at: new Vector3(this.#at.x, this.#height + BODY.eyeHeight + Math.sin(this.#stride * 2) * this.#bob, this.#at.z),
      turn: new Quaternion().setFromEuler(camera.rotation.clone().set(this.#pitch, this.#yaw, Math.sin(this.#stride) * this.#bob * 0.12, 'YXZ')),
      fov: MathUtils.lerp(RENDER.fovLandscape, RENDER.fovPortrait, tall),
    };
  }

  /** Low down in front of something, close enough that each drawer is an easy thing to hit. */
  #frontPose(unit: Unit): Pose {
    const { group, width, height, depth } = unit;
    const face = group.localToWorld(new Vector3(0, height * 0.5, depth));
    const out = new Vector3(0, 0, 1).applyQuaternion(group.quaternion);
    const wanted = Math.max(DRAWER.crouchBack, height * 0.95);
    const back = MathUtils.clamp((this.#before(unit)?.away ?? Infinity) - 0.15, DRAWER.crouchRoom - 0.15, wanted);
    const at = face.clone().addScaledVector(out, back);
    at.y += 0.2 + 0.1 * back;
    const { aspect } = this.camera;
    // Leaves room for the words above and the buttons below.
    const spare = aspect > 1 ? [0.66, 0.1] : [0.95, 0.3];
    const half = Math.max(Math.min(height * spare[0]!, height * 0.5 + spare[1]!), (width * 0.56) / aspect);
    const turn = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(at, face, new Vector3(0, 1, 0)));
    return { at, turn, fov: MathUtils.clamp(MathUtils.radToDeg(Math.atan(half / at.distanceTo(face))) * 2, 30, 100) };
  }

  #aimCamera(): void {
    const { camera } = this;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    camera.aspect = width / Math.max(height, 1);
    const goal = this.#goal();
    const t = ease(this.#blend);
    camera.position.lerpVectors(this.#from.at, goal.at, t);
    camera.quaternion.slerpQuaternions(this.#from.turn, goal.turn, t);
    camera.fov = MathUtils.lerp(this.#from.fov, goal.fov, t);
    // Looking down into something, whatever is higher up in the room is cut away.
    camera.near = this.#searching ? MathUtils.lerp(0.05, Math.max(this.#frame.distance - 0.3, 0.05), Math.max(t * 2 - 1, 0)) : 0.05;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    for (const ceiling of this.house.ceilings) ceiling.visible = camera.position.y < HEIGHT - 0.06;
    this.#sky(this.rummage.stage.visible ? Math.max(ease(this.#pull), this.#open ? 0 : ease(this.#bagIn)) : 0);
  }

  get #open(): boolean {
    return this.rummage.opened !== null;
  }

  /**
   * Whether to draw the drawer and backpack again on top of the room, so that nothing
   * standing nearby can cover them.
   */
  drawOnTop(draw: () => void): void {
    if (!this.lookingDown) return;
    this.camera.near = 0.05;
    this.camera.updateProjectionMatrix();
    // Open doors and lids stand up past the camera, so they're cut away with the walls.
    const leaves = this.#live?.unit.leaves ?? [];
    for (const { pivot } of leaves) pivot.visible = false;
    draw();
    for (const { pivot } of leaves) pivot.visible = true;
  }

  // Light -------------------------------------------------------------------------------

  #roomNow(): number {
    return roomAt(this.#at.x, this.#at.z);
  }

  #skyNow() {
    return this.house.skies[this.#room]!;
  }

  /** Borrows the room's daylight to light a drawer: 0 leaves it at the window, 1 is over the drawer. */
  #sky(t: number): void {
    const sky = this.#skyNow();
    const [home, below] = [skyFrom(this.#room), skyTo(this.#room)];
    if (t === 0) {
      if (sky.position.equals(home)) return;
      sky.position.copy(home);
      sky.target.position.copy(below);
    } else {
      const { stage } = this.rummage;
      const { bagX, bagZ } = this.#frame;
      const middle = stage.localToWorld(new Vector3(bagX / 2, 0.05, bagZ / 2));
      if (this.#lightFrom === null) this.#lightFrom = this.#clearLight(stage, middle);
      const from = stage.localToWorld(DRAWER_LIGHT.from[this.#lightFrom]!.clone().add(new Vector3(bagX / 2, 0, bagZ / 2)));
      from.y = Math.min(from.y, HEIGHT - 0.1);
      sky.position.lerpVectors(home, from, t);
      sky.target.position.lerpVectors(below, middle, t);
    }
    if (t === 0) this.#lightFrom = null;
    sky.target.updateMatrixWorld();
    sky.intensity = MathUtils.lerp(SKY.strength, DRAWER_LIGHT.strength, t);
    sky.angle = MathUtils.lerp(SKY.spread, DRAWER_LIGHT.spread, t);
    sky.shadow.camera.near = MathUtils.lerp(SKY.near, DRAWER_LIGHT.near, t);
    sky.shadow.camera.updateProjectionMatrix();
    sky.shadow.needsUpdate = true;
  }
  #lightFrom: number | null = null;

  #clearLight(stage: Object3D, middle: Vector3): number {
    const clear = DRAWER_LIGHT.from.findIndex((offset) => {
      const from = stage.localToWorld(offset.clone().add(new Vector3(this.#frame.bagX / 2, 0, this.#frame.bagZ / 2)));
      const way = middle.clone().sub(from);
      const far = way.length();
      return !this.world.solids.ray(from, way.divideScalar(far), far - 0.35);
    });
    return clear < 0 ? DRAWER_LIGHT.from.length - 1 : clear;
  }

  #lightRoom(dt: number): void {
    if (this.#mode === 'walk' && !this.rummage.stage.visible) this.#room = this.#roomNow();
    const { bounce } = this.house;
    const home = bounceAt(this.#room);
    const away = bounce.position.distanceTo(home) > 0.01;
    // It fades out in one room and up in the next, rather than sliding through the wall.
    bounce.intensity = MathUtils.damp(bounce.intensity, away ? 0 : BOUNCE, 7, dt);
    if (away && bounce.intensity < 0.04) bounce.position.copy(home);

    // Each light's shadows mean drawing the whole house again, so do one light a frame, in turn.
    const lights = [this.house.beam, ...this.house.skies];
    if (this.view.shadowsStale) this.#shadowsDue = lights.length;
    this.view.shadowsStale = false;
    if (!this.#shadowsDue) return;
    this.#shadowsDue--;
    this.#nextShadow = (this.#nextShadow + 1) % lights.length;
    lights[this.#nextShadow]!.shadow.needsUpdate = true;
  }

  /** For automated play. */
  get debug() {
    return {
      mode: this.#mode,
      ready: this.ready,
      target: this.#target,
      at: this.#at,
      opened: this.#opened,
      yaw: this.#yaw,
      pitch: this.#pitch,
      frame: this.#frame,
      stand: (x: number, z: number, yaw: number, pitch: number) => {
        Object.assign(this.#at, { x, z });
        this.#yaw = yaw;
        this.#pitch = pitch;
      },
      /** Where a point in the room is on screen, in pixels. */
      see: (x: number, y: number, z: number) => {
        const p = new Vector3(x, y, z).project(this.camera);
        return { x: ((p.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - p.y) / 2) * this.canvas.clientHeight, behind: p.z > 1 };
      },
      drawer: (i: number) => {
        const { group, bays, depth } = this.#live!.unit;
        const { face } = bays[i]!;
        const at = group.localToWorld(new Vector3(face.x, face.y, depth));
        return this.debug.see(at.x, at.y, at.z);
      },
    };
  }
}
