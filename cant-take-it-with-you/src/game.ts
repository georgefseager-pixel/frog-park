/** One place, and you in it: walking about, searching, carrying, and packing the van. */
import {
  Euler,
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
import { Danger, type You } from './danger';
import { litres, type Offer, type Tank } from './handling';
import { carAt, HEIGHT, highOf, isUpstairs, linesOf, numberOf, onVan, OUTHOUSES, outhouseAt, roomAt, roomUnder, STOREY, storeyOf, waysOf, YARD, type VanPose, type Way } from './house/plan';
import { ask } from './ask';
import { badgeOf, isGarment } from './art/garments';
import { nameOf, packable, typeOf, useOf, type ToolKey, type TypeKey, type WornOn } from './items/catalogue';
import { drawerOf, siteOf, type Item, type ItemStore } from './items/store';
import { cropOf, cupsIn, drinksOf, hasWater, isVessel, wouldSpill } from './items/vessels';
import type { Harm, Life } from './life/body';
import { Household } from './life/comfort';
import { Dressing, type Wardrobe } from './life/dressing';
import { count } from './life/evening';
import { spendNight, type Night, type Overnight } from './life/night';
import { beltOf, called, putOn, saysOf, takeOff } from './items/wearing';
import { keyOf } from './life/self';
import { Gauges } from './life/gauges';
import { Thumbs } from './player/thumbs';
import { floorAt, pacesWith, walkTo } from './player/walk';
import { frameFor, RUMMAGE_FOV, type Frame } from './rummage/frame';
import { Rummage, type Thrown } from './rummage/rummage';
import type { Journey } from './journey';
import { Powered } from './powered';
import type { Person } from './save';
import { BAG_EDGES, isBag } from './scene/bags';
import { Basins } from './scene/basins';
import { Chips } from './scene/chips';
import { Rain } from './scene/rain';
import { Steam } from './scene/steam';
import { setWet } from './scene/stuffs';
import { Darts } from './scene/darts';
import { Daylight } from './scene/daylight';
import { ajarOf, behind, hasLid, swing, UNITS, type Unit } from './scene/units';
import { Swings } from './scene/swings';
import type { House } from './scene/house';
import type { Sound } from './sound';
import { Tinker, type Work } from './tinker';
import { BATTERED, BODY, CAB, DARTS, DOORS, DRAWER, FIGHT, FUEL, GROWING, HAZE, LAST, LEAVING, LIFE, LOAD, NOISE_METRES, RENDER, SCALE, SCREENS_ON, SIEGE, STOW, TOUCH, VAULT, WATERING, WEAR, WEATHER, WINDOWS, WORK } from './tuning';
import { Buttons, PlayPads, wordsFor, type Press } from './ui';
import { partOf } from './van/driver';
import { SCREENS } from './art/machines';
import { Ride } from './van/ride';
import { Stow, STOW_FOV, type StowFrame } from './van/stow';
import { LOCKED } from './world/doors';
import { Hands } from './world/hands';
import { dropNoise, Impacts, stepNoise } from './world/noise';
import type { Hit } from './world/solids';
import { pick } from './world/pick';
import type { Aim } from './world/spot';
import { ALL, pieceOf, seenFrom, type Seen } from './scene/seen';
import { modelAt, standIn, WorldView, type Drawn } from './world/view';
import { lyingRest, type World } from './world/world';
import { dressYou } from './zombies/clothes';
import type { SavedZombie, Zombie } from './zombies/mind';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const ease = (t: number) => MathUtils.smootherstep(t, 0, 1);
/** What to ease to get this. */
const uneased = (share: number) => {
  let [low, high] = [0, 1];
  while (high - low > 0.001) if (ease((low + high) / 2) < share) low = (low + high) / 2;
  else high = (low + high) / 2;
  return share && high;
};
/** What's under the paint, and a bit of the paint. */
const CHIPPED = ['#b58f60', '#c9a877', '#9d7a4d', '#c0a070', '#ddd6c6'] as const;
const SPLIT_WILLOW = ['#cdb183', '#dcc598', '#b8996a'] as const;
const DOWN = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);

const IDLE_PADS = { left: false, right: false, fire: false };
/** How big the screen of a handheld is. */
const HELD_SCREEN = { wide: SCREENS.handheld!.size[0], tall: SCREENS.handheld!.size[1] };
/** It's drawn this many times bigger and further away, so that it's never too near the camera to be seen. */
const HELD_BIGGER = 2.2;

/** Over a drawer the light comes from higher up. The first of these with a clear view of it is used. */
const DRAWER_LIGHT = {
  strength: 12,
  spread: 0.52,
  near: 0.35,
  from: [new Vector3(0.7, 1.55, 0.22), new Vector3(-0.7, 1.55, 0.22), new Vector3(0.25, 1.75, 0.35)],
};
/** Into a cupboard it comes in through the front, under the worktop. */
const CUPBOARD_LIGHT = { ...DRAWER_LIGHT, strength: 9, spread: 0.6, from: [new Vector3(0.28, 1.3, 0.92), new Vector3(-0.28, 1.3, 0.92)] };
/** Why something won't go where you've put it, when you can't see why. */
const REFUSED = { full: 'No room left in here', weapons: 'Only holds a weapon' } as const;
/** How high the backpack is held to look in it. */
const BAG_HEIGHT = 0.5;

/** Over the van it comes down past the roof, or what's left of it. */
const VAN_LIGHT = { strength: 38, spread: 0.62, near: 0.4, from: new Vector3(0.9, 3.6, 0.7), to: new Vector3(0.15, 0, 0) };

/** `last` is the look round home when it's all over, which nothing interrupts. */
type Mode = 'walk' | 'front' | 'drawer' | 'bag' | 'worn' | 'van' | 'play' | 'darts' | 'drive' | 'leave' | 'last';
type Pose = { readonly at: Vector3; readonly turn: Quaternion; fov: number };

/** Furniture that has been swapped for a copy with moving parts. */
type Live = {
  readonly id: string;
  readonly unit: Unit;
  readonly ajar: number[];
  /** How far out each was when you got there. */
  readonly left: readonly number[];
  readonly searched: Set<number>;
  /** How far its doors or lid are open, and the furthest each can go here. */
  swung: number;
  /** Seconds before its lid starts to lift, while whatever was on it gets out of the way. */
  wait: number;
  check: number;
  readonly limits: readonly number[];
};


/** Getting yourself through a window, or over a garden wall if it isn't one. */
type Climb = {
  readonly window: number | null;
  readonly seconds: number;
  readonly from: { readonly x: number; readonly z: number; readonly floor: number; readonly yaw: number; readonly pitch: number };
  readonly to: { readonly x: number; readonly z: number; readonly floor: number; readonly yaw: number };
  time: number;
  cut: boolean;
  /** A fence as tall as you are, rather than a low wall: whether you come off it again, and what it's made of. */
  readonly tall?: { readonly slips: boolean; readonly kind: 'panels' | 'wall' };
};

/** Something in a wall that you could do something about. */
type Gap = { readonly kind: 'door' | 'window' | 'wall' | 'fence'; readonly index: number };

/** Somewhere to stand for the last look, and which way to face. */
type View = { readonly x: number; readonly z: number; readonly yaw: number };

/** What the rest of the game needs telling. */
export type Outside = {
  /** There's something new to save. */
  readonly changed: () => void;
  /** You've only walked about, or time has passed. */
  readonly walked: () => void;
  /** Something has happened that closing the game mustn't undo. */
  readonly saveNow: () => void;
  /** Off to the other place. */
  readonly drive: () => void;
  /** Going to bed. */
  readonly sleep: () => void;
  /** Opening something up to look at, with everything stopped till it's shut. */
  readonly read: (id: string) => void;
  /** A game of solitaire with that pack. */
  readonly cards: (id: string) => void;
  /** Pictures of things, for a page with them on. */
  readonly pictures: Wardrobe['pictures'];
  /** Gets the map out, and carries on once there's somewhere to go. */
  readonly choose: (then: () => void) => void;
  /** You're dead. There's no going back from here. */
  readonly died: () => void;
  /** And the lights have gone out. */
  readonly gone: () => void;
  /** With nobody else about, for trying things out. */
  readonly calm?: boolean;
  /** How much to leave out of the drawing, for a phone that can't take it all. */
  readonly lean?: number;
};

export class Game {
  readonly rummage: Rummage;
  readonly stow: Stow;
  readonly light: Daylight;
  readonly view: WorldView;
  readonly hands: Hands;
  /** Drawn over everything else, so a wall or a table leg can't get in the way of a drawer. */
  readonly front: Group;
  readonly #buttons: Buttons;
  readonly danger: Danger;
  readonly ride: Ride;
  /** Whatever's switched on, and what can be done with it. */
  readonly powered: Powered;
  readonly #tinker: Tinker;
  readonly #pads: PlayPads;
  readonly #gauges = new Gauges();
  readonly #impacts = new Impacts();
  readonly #chips = new Chips();
  readonly #steam = new Steam();
  readonly #thumbs = new Thumbs((x, y) => this.#tap(x, y));
  readonly #units = new Map<string, Unit>();
  #frame!: Frame;
  #vanFrame!: StowFrame;
  readonly #ways: readonly Way[];
  /** Takes away every listener at once, when leaving. */
  readonly #gone = new AbortController();

  /** Where your feet are, and how high the floor is there. */
  readonly #at: { x: number; y: number; z: number };
  readonly #speed = { x: 0, z: 0 };
  #yaw: number;
  #pitch: number;
  #height = 0;
  #stride = 0;
  #bob = 0;

  /** How fast you're really going. */
  #pace = 0;

  /** Knocked about by a hit: how far your head has gone over. */
  #jolt = 0;
  #joltSide = 1;
  /** Felt through your arms: how hard, and which way. */
  #kick = 0;
  /** How far you've looked down to see where you're putting your foot. */
  #treads = 0;
  #kickSide = 0;
  /** How far into being held by one of them you are, for the camera. */
  #held = 0;
  #climb: Climb | null = null;
  /** How many times running you've come off a fence. */
  #slipped = 0;
  /** Seconds since you died, or null. */
  #dying: number | null = null;
  /** How hungry and thirsty you've been told you are. */
  #told = { food: 0, water: 0, dark: false, going: false };
  #dt = 0;
  /** The rooms you can see into from here, with -1 for outside. */
  #seen: Seen = new Map();
  /** A door or a window you're looking at, close enough to touch. */
  #gap: Gap | null = null;
  #view: View | null = null;
  #viewed = 0;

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
  /** Which part of the van you're looking at, if it's near enough to use. */
  #atVan: 'back' | 'cab' | null = null;
  /** The van's tank, or a parked car's, if you're beside it. */
  #tank: Tank | null = null;
  /** A sink, a bath or a lavatory with some water in it. */
  #basin: number | null = null;
  readonly #basins: Basins;
  readonly #rain: Rain;
  /** Hours since the rain was last let into things, and whether you've been told about it. */
  #soaked = 0;
  /** How hard it's raining, from 0 to 1. */
  raining = 0;
  /** Seconds spent looking back at what you're leaving. */
  #parting = 0;
  /** How far into the van's own view you are. */
  #vanIn = 0;
  #grumbled = 0;
  #work: (Work & { done: number; beats: number }) | null = null;
  /** The room something too big to leave it was picked up in. */
  #heldRoom = -1;
  #shadowsDue = 0;
  readonly #swings = new Swings();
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
    readonly journey: Journey,
    readonly outside: Outside,
    readonly sound: Sound,
  ) {
    this.front = front;
    this.ride = new Ride(world, house, sound);
    this.ride.driver.battered = journey.battered;
    let { person } = journey;
    if (person && this.ride.home && !this.ride.inPlace) {
      // It always goes back to its own place, and nobody's left standing in it.
      this.ride.putAway();
      const beside = person.seated ? null : this.ride.rise();
      if (beside) person = { ...person, ...beside };
    }
    if (!person) this.ride.arrive();
    else if (person.seated) this.ride.resume(!!person.running);
    else if (person.running) this.ride.driver.run();
    if (this.ride.seated) this.#mode = 'drive';
    const { x, z, y = 0, yaw, pitch }: Person = this.ride.seated ? { ...this.ride.seat, yaw: this.ride.pose.yaw, pitch: 0 } : person!;
    this.#at = { x, z, y: floorAt(world.groundAt(y), x, z) };
    this.#yaw = yaw;
    this.#pitch = pitch;
    this.#height = this.#at.y;
    this.#room = this.#roomNow();
    this.#ways = waysOf(world.plan);
    this.light = new Daylight(world.plan, this.#room, this.#at, journey.life.hour, outside.lean);
    this.#rain = new Rain(world.plan);
    house.root.add(this.#rain.root);
    this.#weather(0);
    this.view = new WorldView(world);
    this.#basins = new Basins(house, (basin) => journey.inBasin(basin));
    world.onMoved = (id) => {
      this.view.moved(id);
      this.#listenTo(id);
    };
    world.onSettled = (id) => this.#impacts.settled(id);
    world.doors.onSwing = (index, yours) => {
      const at = world.plan.doors[index]!;
      const near = this.#seen.size === 0 || yours || this.#seen.has(this.#roomNow());
      const shutter = at.kind === 'shutter';
      if (shutter) sound.shutter(at, near);
      else sound.door(at, near);
      if (yours) this.danger?.noise(at, shutter ? NOISE_METRES.shutter : NOISE_METRES.openDrawer);
    };
    this.hands = new Hands(world);
    this.danger = new Danger(world, journey, sound, this.#you, {
      grabbed: (from) => this.#grabbed(from),
      hurt: (from, how) => this.#struck(from, how),
      caught: (from) => this.#lookUp(from),
      jarred: (hard, side) => {
        this.#kick = Math.max(this.#kick, hard);
        this.#kickSide = side;
      },
      struck: () => this.#wear(this.hands.item!.id, 1),
      broken: () => outside.changed(),
      splintered: (door, through) => this.#splinter(door, through),
      beaten: (by) => this.#beaten(by),
    }, outside.calm);
    if (!outside.calm) this.ride.driver.horde = this.danger.horde;
    this.powered = new Powered(journey, world, this.view, this.hands, this.danger, sound, (words) => this.#buttons.tell(words, 4));
    this.#tinker = new Tinker(this.powered, sound, this.danger, {
      begin: (work) => this.#start(work),
      tell: (words) => this.#buttons.tell(words, 4),
      sync: () => this.#syncHands(),
      useUp: (id) => this.#useUp(id),
      play: (id) => this.#sitDown(id),
      read: (id) => outside.read(id),
      pastime: (id) => this.#pass(id),
      saveNow: () => outside.saveNow(),
      drawn: (basin) => this.#basins.fill(basin, journey.inBasin(basin)),
      cool: (id) => this.#cool(id),
    });
    this.#pads = new PlayPads(this.#gone.signal);
    scene.add(this.powered.live.root, house.root, this.light.group, this.view.root, this.hands.root, this.danger.crowd.root, this.danger.arms.root, this.danger.leg.root, this.#chips.root, this.#steam.root);
    const { food, water, dark } = this.life;
    this.#told = { food: this.#lack(food), water: this.#lack(water), dark, going: false };
    this.#buttons = new Buttons(
      (press) => this.press(press),
      (radians) => this.hands.turnBy(radians),
      this.#gone.signal,
    );
    this.rummage = new Rummage(world.store, journey.seed, journey.heaps, camera, {
      touched: (id) => (this.#touched = id),
      dragging: (out) => (this.#overOut = out),
      inZone: (px, py) => this.#buttons.inZone(px, py),
      thrown: (thing) => this.#thrown(thing),
      room: (from, way, reach) => world.solids.ray(from, way, reach, ({ id, kind }) => kind === 'guard' || (id !== null && id === this.#live?.id))?.away ?? reach,
      takenOut: () => this.#go('walk'),
      heapChanged: () => outside.changed(),
      refused: (why) => this.#buttons.tell(REFUSED[why]),
    });
    this.stow = new Stow(world.store, camera, house.van, {
      touched: (id) => (this.#touched = id),
      dragging: (out) => (this.#overOut = out),
      inZone: (px, py) => this.#buttons.inZone(px, py),
      takenOut: () => this.#go('walk'),
      moved: () => (this.view.shadowsStale = true),
      across: () => {
        // At home they go too quickly for each to be heard.
        const now = performance.now();
        if (now - this.#rustled < 220) return;
        this.#rustled = now;
        this.sound.cloth();
      },
      acrossed: (to, moved, noRoom, spills) => {
        const where = to === 'van' ? 'van' : 'bag';
        if (noRoom) this.#buttons.tell(moved ? `No room in the ${where} for the rest` : `No room in the ${where}`);
        else if (spills) this.#buttons.tell('Left what would spill');
      },
      refused: (why) => this.#buttons.tell(REFUSED[why]),
    });
    world.store.onChange = () => outside.changed();
    world.store.onSpill = (id) => this.#spilt(id);
    this.#hangDoors();
    this.resize();
    this.#listen();
    this.#aimCamera();
    this.#dress();
  }

  get store(): ItemStore {
    return this.world.store;
  }

  get life(): Life {
    return this.journey.life;
  }

  /** Who else is about, for saving. */
  get zombies(): SavedZombie[] {
    return this.danger.save();
  }

  /** How things stand, as far as anyone else is concerned. */
  get #you(): You {
    const weapon = this.#weapon;
    return {
      ...this.#at,
      yaw: this.#yaw,
      busy: !this.ride.seated && (this.#mode !== 'walk' || (this.#climb?.window ?? null) !== null),
      weapon,
      // Both hands on the wheel.
      laden: this.ride.seated || (!!this.hands.item && !weapon),
      lit: !!this.hands.item && !!typeOf(this.hands.item.type).works?.shines && this.journey.works.working(this.hands.item.id),
      stride: this.#stride,
      pace: this.#pace,
      seen: this.ready && this.#aboveIt ? null : this.#seen,
      driving: this.ride.seated ? this.ride.speed : null,
    };
  }

  /** What's in your hands, if it's something to hit people with. */
  get #weapon(): TypeKey | null {
    const { item } = this.hands;
    return item && typeOf(item.type).weapon ? item.type : null;
  }

  /** Looking down from overhead, where nobody else is drawn. */
  get #aboveIt(): boolean {
    return this.#searching || this.#mode === 'van';
  }

  /** Takes this place down, before another is put up. Nothing here can be used again. */
  free(): void {
    this.#gone.abort();
    this.danger.free();
    this.store.onChange = () => {};
    this.store.onSpill = () => {};
    this.#basins.free();
    this.#rain.free();
    this.#stopLive();
    this.rummage.free();
    this.stow.free();
    this.hands.empty();
    this.view.free();
    this.world.free();
    this.light.free();
    this.powered.free();
    this.scene.remove(this.powered.live.root, this.house.root, this.light.group, this.view.root, this.hands.root);
    this.#chips.dispose();
    this.#steam.dispose();
  }

  get person(): Person {
    const { x, y, z } = this.#at;
    const { seated, pose, driver, home } = this.ride;
    return {
      x,
      z,
      ...(storeyOf(y) ? { y } : {}),
      yaw: this.#yaw,
      pitch: this.#pitch,
      ...(seated ? { seated } : {}),
      ...(seated || !home ? { van: pose } : {}),
      ...(driver.running ? { running: true as const } : {}),
    };
  }

  resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    // A browser's bars coming and going shouldn't take your thumb off the wheel. Turning the phone round does.
    const wide = width > height;
    if (wide !== this.#wide) this.#thumbs.clear();
    this.#wide = wide;
    this.#frame = this.#measure();
    this.#vanFrame = this.stow.frame(width, height, this.#insets('van'));
    this.rummage.arrange(this.#frame);
    this.world.unguard();
    if (this.#mode === 'bag') this.rummage.stage.position.copy(this.#bagSpot());
  }

  /** Whether you're looking straight down into something, past the tops of the walls. */
  get lookingDown(): boolean {
    return this.#searching && this.#blend >= 0.6;
  }

  /**
   * Whether the room round an open drawer needs drawing again, or a picture of it will do. It does while the camera or the
   * drawer's moving, if anything has fallen or been knocked, and every other frame with a zombie about. Otherwise
   * only now and then, for the time of day, and not while you've something in your fingers.
   */
  get roomChanged(): boolean {
    return this.#roomChanged;
  }
  #roomChanged = true;
  #sincePicture = 0;
  readonly #pictured = new Matrix4();

  #watchRoom(dt: number): void {
    if (!this.lookingDown) {
      this.#roomChanged = true;
      return;
    }
    const { camera, rummage, world } = this;
    camera.updateMatrixWorld();
    const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const settled = this.#blend >= 1 && this.#bagIn >= 1 && (this.#pull >= 1 || !this.#open) && view.equals(this.#pictured);
    this.#pictured.copy(view);
    this.#sincePicture += dt;
    const still = settled && !world.anyMoving && !this.light.due;
    const old = this.#sincePicture > (rummage.busy ? 12 : 3) || (this.danger.inSight && this.#sincePicture > 0.03);
    this.#roomChanged = !still || old;
    if (this.#roomChanged) this.#sincePicture = 0;
  }

  step(dt: number): void {
    this.#dt = dt;
    if (this.#mode === 'last') {
      this.#stepLast(dt);
      return;
    }
    this.#passTime(dt);
    if (this.#mode === 'walk' && this.#dying === null) this.#walk(dt);
    this.#drive(dt);
    this.#stepWork(dt);
    this.#stepDoors(dt);
    this.#blend = Math.min(1, this.#blend + dt / this.#blendSeconds);
    this.#slide(dt);
    this.rummage.fillNext();

    this.world.step(dt);
    this.danger.step(dt, this.#you, this.life.dark);
    this.#aimCamera();
    this.#chips.step(dt);
    this.danger.draw(dt, this.camera, this.#inside ? this.house.van.cab.back : null);
    this.#shadeDoors();
    if (this.rummage.stage.visible) {
      if (this.rummage.step(dt) || this.#blend < 1) this.light.stir();
    }
    if (this.stow.step(dt, ease(this.#vanIn))) this.light.stir();
    this.hands.root.visible = false;
    if (this.#mode === 'walk') {
      this.#syncHands();
      this.hands.step(dt, this.#aim(), !!this.#offered?.main);
      this.#look(dt);
      // It's going in the van, not down behind it. And a weapon is in your fist, where your arms are drawn.
      const armed = !!this.#weapon;
      if (this.#atVan === 'back' || this.#dying !== null || armed) this.hands.root.visible = false;
      this.stow.carry(this.#atVan === 'back' && this.hands.item && !armed ? this.camera.position : null);
    }
    this.#run(dt);
    this.#throwing(dt);
    this.#breathe(dt);
    this.#lightRoom(dt);
    this.#showRooms();
    this.view.update(this.camera, this.canvas.clientHeight, this.#drawn);
    this.#watchRoom(dt);
    this.#say();
    this.sound.listen(dt, this.#at, this.ride.seated ? this.ride.pose.yaw : this.#yaw, this.#roomNow() >= 0 || outhouseAt(this.world.plan, this.#at.x, this.#at.z, this.#at.y) === 'shed', this.life.health, this.#birds, this.raining);
    this.#gauges.show(dt, this.life, this.#mode === 'walk' || this.#mode === 'drive' || this.#mode === 'leave' ? 'walking' : 'searching', this.danger.sensed, this.danger.breath, this.world.site === 'home' ? this.journey.self : null);
  }

  // Machines ----------------------------------------------------------------------------

  /** Whatever's on goes on being on, and you go on with your game. */
  #run(dt: number): void {
    const { powered, camera } = this;
    const { session } = powered.live;
    const playing = this.#mode === 'play' && this.ready;
    const { glows } = powered.step(this.#dying === null ? dt : 0, this.#at, camera.position, this.#yaw, this.life.hour, playing ? this.#pads : IDLE_PADS);
    this.light.glow(glows);
    if (!session) return;
    // Something's run out, or been unplugged.
    const { works } = this.journey;
    if (this.#mode === 'play' && !(works.working(session.id) && works.working(session.on))) this.#go('walk');
    if (this.#mode !== 'play' && this.ready) this.#standUp();
  }

  #sitDown(id: string): void {
    if (this.danger.known) {
      this.#buttons.tell('Not with one of them about');
      return;
    }
    const { live } = this.powered;
    const session = live.sit(id);
    if (!session) return;
    if (session.on === id && !typeOf(this.store.get(id).type).works!.verbs) {
      // It only runs while you've got it in front of you.
      this.store.mark(id, { on: true });
      live.hold(id);
      if (this.store.get(id).location.place === 'world') this.view.hide(id, true);
    }
    this.#pads.set(session.machine.game);
    this.journey.self.today.add(keyOf(this.store.get(session.keeps)));
    this.#go('play');
    // Just far enough away to see all of it, however the phone's held.
    this.view.light(null);
  }

  /** A game of something, played by you. */
  #pass(id: string): void {
    const { type } = this.store.get(id);
    if (typeOf(type).pastime === 'solitaire') return this.outside.cards(id);
    const { location } = this.store.get(id);
    if (location.place !== 'world' || !location.wall) {
      this.#buttons.tell('Needs to be up on a wall');
      return;
    }
    const at = modelAt(this.world, id);
    const out = new Vector3().setFromMatrixColumn(at, 1).normalize();
    const from = new Vector3().setFromMatrixPosition(at).addScaledVector(out, 0.1);
    const room = (this.world.solids.ray(from, out, DARTS.stands + 0.3, (tag) => tag.id === id)?.away ?? DARTS.stands + 0.3) - 0.2;
    if (room < DARTS.nearest) {
      this.#buttons.tell('Not enough room in front of it');
      return;
    }
    const darts = new Darts(at, room, this.store.get(id).best ?? 0, (what, where) => this.sound.dart(what, where), () => this.light.stir());
    this.#darts = { id, game: darts };
    this.view.hide(id, true);
    this.scene.add(darts.root);
    this.light.stir();
    this.#go('darts');
    if (!this.#toldDarts) this.#buttons.tell('Flick one up at the board', 4);
    this.#toldDarts = true;
  }
  #darts: { readonly id: string; readonly game: Darts } | null = null;
  #toldDarts = false;

  #throwing(dt: number): void {
    if (!this.#darts) return;
    const { id, game } = this.#darts;
    if (this.#mode !== 'darts') {
      game.free();
      this.#darts = null;
      if (this.store.has(id)) this.view.hide(id, false);
      this.light.stir();
      return;
    }
    game.show(this.ready);
    const before = game.best;
    const took = game.step(dt, this.camera);
    if (game.leg.thrown) this.journey.self.today.add('dartboard');
    if (took === null) return;
    if (game.best !== before) this.store.mark(id, { best: game.best });
    if (before && game.best !== before) this.#buttons.tell('Your best yet');
    this.outside.saveNow();
  }

  #standUp(): void {
    const { live } = this.powered;
    const { session } = live;
    if (!session) return;
    live.session = null;
    live.hold(null);
    const { id } = session;
    if (!this.store.has(id) || typeOf(this.store.get(id).type).works!.verbs) return;
    this.store.mark(id, { on: null });
    this.view.hide(id, false);
    this.powered.look(id);
  }

  /** Straight in front of a screen, with room for your thumbs. */
  #playingPose(): Pose {
    const { live } = this.powered;
    const { on, id } = live.session!;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const aspect = width / Math.max(height, 1);
    const wide = aspect > 1;
    const held = on === id && !typeOf(this.store.get(id).type).works!.verbs;
    const fov = (held ? undefined : SCREENS[typeOf(this.store.get(on).type).model]?.fov) ?? SCREENS_ON.fov;
    const spread = 2 * Math.tan(MathUtils.degToRad(fov / 2));
    const size = held ? HELD_SCREEN : live.faceOf(on);
    // A handheld needs its edges seen, or it's only a small grey picture.
    const across = held ? SCREENS_ON.held : SCREENS_ON.across;
    const tall = Math.max(size.tall / SCREENS_ON.down[wide ? 1 : 0], size.wide / across / aspect);
    const away = tall / spread;
    const down = tall * (wide ? SCREENS_ON.sinks[1] : SCREENS_ON.sinks[0]);
    if (!held) {
      const { at, out, up } = live.faceOf(on);
      const turn = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(at.clone().add(out), at, up));
      return { at: at.clone().addScaledVector(out, away).addScaledVector(up, -down), turn, fov };
    }
    const turn = new Quaternion().setFromEuler(new Euler(-0.42, this.#yaw, 0, 'YXZ'));
    const at = new Vector3(this.#at.x, this.#height + BODY.eyeHeight, this.#at.z);
    // Bigger, and further off, so that it's nowhere near your nose.
    live.held.scale.setScalar(HELD_BIGGER);
    live.held.quaternion.copy(turn);
    live.held.position.copy(new Vector3(0, down, -away).sub(live.heldAt).multiplyScalar(HELD_BIGGER).applyQuaternion(turn).add(at));
    return { at, turn, fov };
  }

  /** What could be done with what's in your hands to whatever's in front of you. */
  #offered: { readonly main: Offer | null; readonly tip: Offer | null } | null = null;

  /** What could be done with whatever's in front of you, with nothing in your hands, and which button each goes on. */
  #offersFor(id: string): { readonly main?: Offer | undefined; readonly other?: Offer | undefined; readonly tip?: Offer | undefined } {
    const { handling } = this.powered;
    if (this.#weapon || this.#wiredIn(id) || this.#bed(id)) return {};
    const uses = handling.uses(id);
    if (!uses.length) return {};
    // Taking things apart is never what the big button's for.
    if (this.world.site === 'home') return this.#searchable(id) || uses[0]!.deed.does === 'out' ? { tip: uses[0] } : { main: uses[0], tip: uses[1] };
    // Out here it's there to be taken, and only what would work straight away is worth a button.
    const out = uses.find(({ deed }) => deed.does === 'out');
    const other = handling.worthIt(id) ? uses.find(({ deed }) => deed.does !== 'out') : undefined;
    return this.#searchable(id) ? { tip: other ?? out } : { other, tip: out };
  }

  /** Whatever you're holding could be switched on, or played, as it is. Anything with a plug has to be put down first. */
  #heldUse({ id, type }: Item): Offer | null {
    const { works, instrument, pastime } = typeOf(type);
    if (instrument || pastime === 'solitaire' || type === 'setGuide') return this.powered.handling.uses(id).find(({ deed }) => deed.does === 'perform' || deed.does === 'pastime' || deed.does === 'read') ?? null;
    if (!works || works.draws || works.gives) return null;
    return this.powered.handling.uses(id).find(({ deed }) => deed.does === 'on' || deed.does === 'off' || deed.does === 'play') ?? null;
  }

  #do(offer: Offer): void {
    this.#tinker.do(offer.deed, this.#at);
  }

  /** A sink, a bath or a lavatory within reach, if there's anything in it. */
  #basinAhead(): number | null {
    if (this.world.site === 'home') return null;
    const from = this.camera.position;
    const way = this.camera.getWorldDirection(new Vector3());
    const hit = this.world.solids.ray(from, way, BODY.reach);
    return hit && !hit.id && hit.kind === 'fixture' ? this.#basins.at(hit.at) : null;
  }

  /** What whatever's in your hands would go into, or come out of. */
  get #ontoWords(): string {
    if (this.#target) return this.#labelFor(this.#target);
    return this.#tank !== null ? this.#tankWords(this.#tank) : this.#basin !== null ? this.powered.handling.basinWords(this.#basin) : this.#vanWords;
  }

  /** Something full of water has been put in a bag, or has gone over. */
  #spilt(id: string): void {
    this.sound.spill(this.#at, 0.5);
    this.#buttons.tell('The water’s gone everywhere', 4);
    this.#redraw(id);
  }

  /** It looks different now, wherever it is. */
  #redraw(id: string): void {
    this.rummage.redraw(id);
    this.stow.redraw(id);
    const { place } = this.store.get(id).location;
    if (place === 'world') this.view.moved(id);
    else if (place === 'hands') this.hands.redraw();
  }

  /** Something in your hands that could be emptied out where you stand. */
  #poursOut(item: Item): boolean {
    return wouldSpill(item) || (!!typeOf(item.type).leaves && !!typeOf(item.type).variations[item.variation]?.off);
  }

  #pourOut({ id, type }: Item): void {
    this.sound.spill(this.#at, 0.4);
    if (typeOf(type).leaves) this.store.empty(id);
    else this.store.mark(id, { level: { water: 0 } });
    this.#redraw(id);
    this.outside.saveNow();
  }

  /** Water in the front of the van, until it stops steaming. What's bent stays bent. */
  #cool(id: string): void {
    const { driver } = this.ride;
    const each = (1 - BATTERED.tells) / BATTERED.cools;
    const cups = Math.min((driver.battered - BATTERED.tells) / each, this.store.levelOf(id, 'water'));
    if (cups <= 0) return;
    const rate = Math.min(WATERING.pours, cups / 1.2);
    this.#start({
      words: 'Topping it up',
      seconds: cups / rate,
      ids: [],
      every: 0.34,
      beat: (share) => this.sound.pour(this.#at, share),
      during: (dt) => {
        const some = Math.min(rate * dt, this.store.levelOf(id, 'water'), Math.max((driver.battered - BATTERED.tells) / each, 0));
        this.store.mark(id, { level: { water: Math.max(this.store.levelOf(id, 'water') - some, 0) } }, true);
        driver.battered -= some * each;
        this.powered.look(id);
        return some > 1e-5;
      },
      finish: () => {
        if (driver.worn > 0.02) this.#buttons.tell('It could do with some more', 4);
        else {
          driver.battered = Math.min(driver.battered, BATTERED.tells);
          this.#buttons.tell('That’s stopped it steaming', 4);
        }
      },
      after: () => this.outside.saveNow(),
    });
  }

  /** What it's called, and how it's getting on. */
  #labelFor(id: string): string {
    const words = wordsFor(this.store.get(id));
    const about = this.powered.handling.about(id);
    const does = saysOf(this.store, this.store.get(id));
    return about ? `${words.replace(/ \(.*\)$/, '')} (${about})` : this.store.get(id).locked ? `${words} (Locked)` : does ? `${words}. ${does}` : words;
  }

  #tankWords(tank: Tank): string {
    return tank === 'van' ? `Van (${litres(this.journey.fuel).toLowerCase()})` : 'Car';
  }

  /** The side of the van, or a car, close enough to get at the tank. */
  #tankAhead(): Tank | null {
    const from = this.camera.position;
    const way = this.camera.getWorldDirection(new Vector3());
    const hit = this.world.solids.ray(from, way, BODY.reach);
    if (!hit || hit.id) return null;
    if (hit.kind === 'van') return this.#atVan === 'back' ? null : 'van';
    return this.world.site === 'street' ? carAt(this.world.plan, from.x + way.x * hit.away, from.z + way.z * hit.away) : null;
  }

  /** They sing at home, by day, and nowhere else. */
  get #birds(): number {
    return this.world.site === 'home' && !this.life.dark && !this.raining ? 1 : 0;
  }

  // The van -----------------------------------------------------------------------------

  /** The van goes on being the van whether you're in it or not. */
  #drive(dt: number): void {
    const { ride, sound, light } = this;
    const driving = this.#mode === 'drive' && this.#dying === null;
    const coming = ride.going === 'in';
    const { bump, met, over, knocked, shoved, out } = ride.step(dt, driving ? this.#thumbs : null);
    if (ride.seated) {
      Object.assign(this.#at, ride.seat, { y: 0 });
      this.#height = 0;
      this.#yaw = ride.pose.yaw;
      this.#pitch = -0.04;
      this.#pace = 0;
      this.world.solids.stand(this.#at.x, 0, this.#at.z);
    }
    // Parked.
    if (coming && !ride.going) this.outside.saveNow();
    this.#batter(ride.driver.battered);
    const steams = ride.driver.worn && (ride.driver.running ? 0.35 + ride.driver.worn * 0.65 : ride.driver.worn * 0.35);
    this.#steam.step(dt, steams, ride.vent, this.canvas.height, this.life.dark ? 0.35 : 1);
    ride.draw(dt, this.camera.aspect, this.journey.fuel / FUEL.tank, this.raining, this.light.sky.skyShare);
    ride.hum(dt);
    if (ride.swinging || ride.gateMoving) this.view.shadowsStale = true;
    if (bump > 0.5) {
      sound.crash(MathUtils.clamp((bump - 0.5) / 7, 0, 1));
      this.#kick = Math.max(this.#kick, Math.min(bump / 5, 1));
    }
    for (const { speed } of met) {
      sound.ranInto(MathUtils.clamp(speed / 7, 0, 1));
      this.#kick = Math.max(this.#kick, 0.5);
    }
    if (over) {
      sound.rolledOver();
      this.#kick = Math.max(this.#kick, 0.45);
    }
    if (shoved) {
      sound.crash(shoved * 0.5);
      this.#kick = Math.max(this.#kick, shoved * 0.6);
    }
    if (knocked || shoved) this.view.shadowsStale = true;
    if (ride.seated && !ride.home && !ride.off && this.journey.trips <= 1 && this.ready && !this.#toldHow) {
      this.#toldHow = true;
      this.#buttons.tell('Left thumb drives. Right thumb looks round', 5);
    }
    if (!out) return;
    if (ride.home) {
      this.#setOff();
      return;
    }
    ride.driver.park();
    ride.stay();
    // Nobody's ever stuck: with no fuel to be had here at all, it gets home on fumes.
    if (this.#tellShort()) return;
    ride.opened = true;
    this.#parting = 0;
    light.vanAt(ride.pose);
    this.#go('leave');
    this.#buttons.hush();
  }
  #toldHow = false;

  /** Says so if there isn't enough fuel to get home. */
  #tellShort(): boolean {
    const { short } = this.journey;
    if (short <= 0) return false;
    this.#buttons.tell(`Not enough fuel to get home. Find ${litres(Math.ceil(short)).toLowerCase()} more`, 6);
    return true;
  }

  /** That's it for here. The van goes on up the road, and everything else is somebody else's business. */
  #setOff(): void {
    this.#leftFrom = this.ride.pose;
    this.interrupt();
    this.ride.setOff();
    this.outside.drive();
  }
  /** Where you set off from, and seconds since. */
  #leftFrom: VanPose | null = null;
  #leftFor = 0;
  #wide: boolean | null = null;

  #getIn(): void {
    if (this.hands.item && !this.#weapon) return;
    this.#syncHands();
    this.ride.sit();
    this.sound.cabDoor();
    this.danger.noise(this.#at, NOISE_METRES.cabDoor);
    this.#go('drive');
    if (this.ride.home) {
      if (!this.journey.rested) this.#buttons.tell('Too late to go out again today');
    } else this.#tellShort();
    this.#atVan = null;
    this.#gap = null;
    // It may not be here long, so nothing's shaded by it from now on.
    this.light.vanAt(null);
    this.view.shadowsStale = true;
    this.outside.changed();
  }

  #getOut(): void {
    const spot = this.ride.rise();
    if (!spot) {
      this.#buttons.tell('There’s no room to get out');
      return;
    }
    this.#go('walk');
    this.#stand(spot);
    this.sound.cabDoor();
    this.danger.noise(this.#at, NOISE_METRES.cabDoor);
    this.light.vanAt(this.ride.pose);
    this.view.shadowsStale = true;
    this.outside.saveNow();
  }

  #stand({ x, z, yaw }: { readonly x: number; readonly z: number; readonly yaw: number }): void {
    Object.assign(this.#at, { x, z, y: floorAt(this.world.groundAt(), x, z) });
    this.#height = this.#at.y;
    this.#yaw = yaw;
    this.#pitch = -0.04;
  }

  /** Straight to where you'd be: the van's in its place, the gate's shut, and you're standing beside it. */
  #putVanAway(): void {
    this.interrupt();
    this.ride.putAway();
    const spot = this.ride.rise();
    this.#mode = 'walk';
    this.#blend = 1;
    if (spot) this.#stand(spot);
    this.light.vanAt(this.ride.pose);
    this.view.shadowsStale = true;
    this.#aimCamera();
  }

  /** What running them over has done to it since. */
  #batter(now: number): void {
    const was = this.journey.battered;
    this.journey.battered = now;
    const gone = (mark: number) => was < mark && now >= mark;
    if (BATTERED.cracks.some(gone)) {
      this.sound.glass(this.#at, true);
      this.#kick = 1;
    }
    if (gone(BATTERED.tells)) this.#buttons.tell('There’s steam coming out of the van', 5);
    else if (gone(1)) this.#buttons.tell('The van won’t go much faster than this', 5);
  }

  /** What the van's called, with what's wrong with it. */
  get #vanWords(): string {
    const { battered } = this.journey;
    return battered >= 0.9 ? 'Van (Wrecked)' : battered >= BATTERED.tells ? 'Van (Battered)' : battered >= 0.1 ? 'Van (Dented)' : 'Van';
  }

  /** Puts right what you can of it. However long you keep at it, that much stays done. */
  #mend(): void {
    if (!this.#hasTool('spanner')) return;
    const { driver } = this.ride;
    this.#start({
      words: 'Mending the van',
      seconds: driver.battered / BATTERED.mends,
      ids: [],
      beat: this.#tooling(NOISE_METRES.dismantle),
      every: WORK.turn,
      during: (dt) => (driver.battered -= BATTERED.mends * dt) > 0,
      finish: () => (driver.battered = 0),
      after: () => this.outside.saveNow(),
    });
  }

  /** One of them is beating on the van, with you in it. */
  #beaten(by: Zombie): void {
    if (!this.ride.seated || this.ride.off || this.#dying !== null) return;
    const { sound, ride } = this;
    sound.cabThump();
    this.#kick = Math.max(this.#kick, 0.3);
    const blow = ride.struck(by);
    if (blow === 'cracked') sound.rattle(by, true);
    else if (blow === 'smashed') {
      sound.glass(by, true);
      this.danger.noise(this.#at, NOISE_METRES.smash);
      this.#kick = 1;
    } else if (blow === 'through') this.#hurt('claw', by);
  }

  /** What's behind you, for the mirror. Drawn before everything else. */
  reflect(draw: (cab: House['van']['cab']) => void): void {
    if (this.#inside && this.ride.mirrorDue) this.danger.crowd.reflected(() => draw(this.house.van.cab));
  }

  /** Whether it's the inside of the van you can see, rather than the outside. */
  get #inside(): boolean {
    return this.#mode === 'drive' && this.#blend > 0.5;
  }

  // Being alive -------------------------------------------------------------------------

  /** How short you are of something: 0 is fine, 2 is none at all. */
  #lack(level: number): number {
    return level === 0 ? 2 : level < LIFE.low ? 1 : 0;
  }

  /** Time passes, whatever you're doing. */
  #passTime(dt: number): void {
    const { life } = this;
    if (this.#dying !== null) {
      const was = this.#dying;
      this.#dying += dt;
      if (was < LAST.fall && this.#dying >= LAST.fall) this.outside.gone();
      return;
    }
    if (this.ride.off) return;
    const { wounds } = life;
    life.step(dt);
    this.#weather(dt);
    this.outside.walked();
    this.#jolt *= Math.exp(-5.5 * dt);
    this.#kick *= Math.exp(-9 * dt);
    this.#held = MathUtils.damp(this.#held, this.danger.grip ? 1 : 0, 9, dt);
    const [food, water] = [this.#lack(life.food), this.#lack(life.water)];
    if (water > this.#told.water) this.#buttons.tell(water === 2 ? 'You need something to drink now' : 'You’re thirsty');
    else if (food > this.#told.food) this.#buttons.tell(food === 2 ? 'You’re starving' : 'You’re hungry');
    else if (life.wounds < wounds) this.#buttons.tell(life.wounds ? 'One of them’s stopped bleeding' : 'It’s stopped bleeding');
    else if (life.dark && !this.#told.dark) this.#buttons.tell('It’s getting dark');
    // You can always see it coming, and what it was.
    const { failing } = life;
    const going = failing.length > 0 && life.health < LIFE.lastLegs;
    if (going && !this.#told.going) this.#buttons.tell(failing.length > 1 ? 'You won’t last long without food and water' : failing[0] === 'thirst' ? 'You won’t last long without water' : 'You won’t last long without food', 6);
    this.#told = { food, water, dark: life.dark, going };
    if (!life.dead) return;
    this.#die();
    if (failing.length) this.#buttons.tell(failing[0] === 'thirst' ? 'You’ve died of thirst' : 'You’ve starved to death', LAST.fall);
  }

  #bolt: { since: number; readonly after: number; clapped: boolean } | null = null;
  #nextBolt = 8;
  /** How much longer there's thunder over everything, in seconds. */
  #over = 0;
  #toldThunder = false;
  #toldFog = false;
  #rustled = 0;
  #indoors = 0;
  /** How far you can see, and how thick the fog is. */
  murk: { readonly near: number; readonly far: number; readonly thick: number } = { ...HAZE, thick: 0 };

  /** A flash, and then a clap a moment later, which nothing can be heard over. */
  #storm(dt: number, on: boolean): void {
    this.#over = Math.max(0, this.#over - dt);
    const bolt = this.#bolt;
    if (bolt) {
      bolt.since += dt;
      if (!bolt.clapped && bolt.since >= bolt.after) {
        bolt.clapped = true;
        this.sound.thunder(1 - bolt.after / 4);
        this.#over = WEATHER.drowns;
        if (!this.#toldThunder && this.world.site === 'street') this.#buttons.tell('Nothing can hear you over that');
        this.#toldThunder = true;
      }
      if (bolt.clapped && bolt.since > 1) this.#bolt = null;
      return;
    }
    if (!on || (this.#nextBolt -= dt) > 0) return;
    const [least, most] = WEATHER.claps;
    const [soon, late] = WEATHER.after;
    this.#nextBolt = least + Math.random() * (most - least);
    this.#bolt = { since: 0, after: soon + Math.random() * (late - soon), clapped: false };
  }

  /** Lightning goes off twice, close together. */
  #flash(): number {
    const since = this.#bolt?.since ?? 9;
    return since < 0.07 ? 1 : since < 0.13 ? 0.15 : since < 0.2 ? 0.8 : since < 0.9 ? 0.8 * Math.exp(-(since - 0.2) * 7) : 0;
  }

  /** What it's doing outside, which fills up whatever you've left out in it. */
  #weather(dt: number): void {
    const { journey, life } = this;
    const { weather } = journey;
    const much = weather.raining(life.hours);
    const fog = weather.foggy(life.hours);
    this.#storm(dt, weather.stormy(life.hours));
    this.light.at(life.hour, weather.cloud(life.hours), fog, this.#flash());
    if (dt) Object.assign(this.danger.horde.weather, { rain: much, fog, thunder: this.#over > 0 });
    // You can't see so far in the rain, and hardly at all in fog. It doesn't come in with you.
    this.#indoors = MathUtils.damp(this.#indoors, this.#roomNow() >= 0 ? 1 : 0, 3, dt || 9);
    const thick = fog ** 0.7;
    const far = MathUtils.lerp(HAZE.far * (1 - 0.45 * much), WEATHER.sees.far, thick);
    this.murk = { near: Math.min(MathUtils.lerp(HAZE.near * (1 - 0.8 * much), WEATHER.sees.near + this.#indoors * 5, thick), far - 4), far: far + this.#indoors * thick * 3, thick };
    setWet(weather.wet(life.hours));
    this.#rain.step(dt, much, this.camera.position, this.light.sky.skyShare);
    const out = this.world.site === 'street';
    if (much > 0.1 && this.raining <= 0.1 && dt) this.#buttons.tell(out ? 'It’s raining. That’ll cover some noise' : 'It’s raining', out ? 4 : 3);
    else if (out && fog > 0.25 && !this.#toldFog && dt) this.#buttons.tell('Foggy. Nobody can see far in this', 4);
    if (dt) this.#toldFog = fog > 0.1;
    this.raining = much;
    this.#soaked += dt / LIFE.secondsPerHour;
    if (!much || this.#soaked < 0.05) return;
    this.#soaked = 0;
    for (const id of journey.soak()) this.powered.look(id);
  }

  /** One of them has hold of you. Whatever you were doing, you aren't any more. */
  #grabbed(from: Zombie): void {
    if (this.#dying !== null) return;
    this.#stopWork();
    this.#gap = null;
    this.#jolt = 0.6;
    if (this.#climb) {
      // Pulled back down on whichever side you're mostly on.
      const { time, from: back, to } = this.#climb;
      const { x, z, floor } = time < 0.5 || this.#climb.tall?.slips ? back : to;
      this.#climb = null;
      this.danger.arms.grasp.firm = 0;
      Object.assign(this.#at, { x, z, y: floor });
      this.#height = floor;
    }
    this.#lookUp(from);
    // You need both hands for this. What was in them lands at your feet.
    this.#syncHands();
    if (this.hands.item && !this.#weapon) this.hands.spill(this.#at, this.#yaw);
    this.#buttons.hush();
  }

  /** And has hurt you. */
  #struck(from: Zombie, how: 'bite' | 'claw'): void {
    const top = this.store.wearing('top');
    const rips = !!top && !top.torn && Math.random() < (typeOf(top.type).wear!.tears ?? 0);
    this.#hurt(how, from, rips ? top : null);
  }

  /** `rips` is what it tears open on its way to you. That's no help this time, or afterwards. */
  #hurt(how: Harm, from: { readonly x: number; readonly z: number }, rips: Item | null = null): void {
    const { life } = this;
    const { wounds } = life;
    if (this.#dying !== null || life.dead) return;
    const through = how === 'fall' ? 1 : this.store.wears('harm') * (this.store.wearing('top')?.torn ? WEAR.torn : 1);
    life.hurt(how, Math.random(), through);
    if (rips) {
      this.store.mark(rips.id, { torn: true });
      this.sound.rip();
      this.#dress();
    }
    this.#stopWork();
    this.#gauges.hit();
    this.sound.hurt();
    this.#jolt = 1;
    // Away from wherever it came from.
    const side = (from.x - this.#at.x) * Math.cos(this.#yaw) - (from.z - this.#at.z) * Math.sin(this.#yaw);
    this.#joltSide = side > 0 ? 1 : -1;
    if (this.#mode !== 'walk' && !this.ride.seated) this.#lookUp(from);
    if (life.dead) this.#die();
    else {
      const bleeding = life.wounds > wounds;
      if (how === 'fall') this.#buttons.tell('You landed badly');
      else if (rips) this.#buttons.tell(`It’s ripped your ${called(rips)}${bleeding ? ', and you’re bleeding' : ''}`, 5);
      else if (bleeding) this.#buttons.tell(how === 'glass' ? 'You’ve cut yourself. A bandage would stop the bleeding' : 'You’re bleeding. A bandage would stop it');
      this.outside.saveNow();
    }
  }

  /** Whatever you were looking into is shut, and you're back in the room, facing it. */
  #lookUp({ x, z }: { readonly x: number; readonly z: number }): void {
    if (this.#mode === 'walk' || this.ride.seated || this.#dying !== null) return;
    this.rummage.finish();
    this.stow.letGo();
    this.#go('walk');
    this.#blendSeconds = 0.34;
    this.#yaw = Math.atan2(-(x - this.#at.x), -(z - this.#at.z));
    this.#pitch = -0.04;
  }

  #die(): void {
    if (this.#dying !== null) return;
    this.#dying = 0;
    this.#stopWork();
    this.#climb = null;
    this.danger.arms.grasp.firm = 0;
    this.interrupt();
    this.#go(this.ride.seated ? 'drive' : 'walk');
    this.#buttons.hush();
    this.outside.died();
  }

  /** Eats it, drinks it or puts it on. Gone for good, wherever it was. */
  #use(id: string): void {
    const use = useOf(this.store.get(id));
    if (!use || !this.life.wants(use)) return;
    const item = this.store.get(id);
    if (isVessel(item.type)) {
      // No more than you need, and the rest stays where it is.
      const cups = Math.min(cupsIn(item), Math.max(Math.round((1 - this.life.water) / LIFE.cup), 1));
      this.store.mark(id, { level: { water: cupsIn(item) - cups } });
      this.life.use({ verb: 'Drink', water: cups * LIFE.cup });
      this.#redraw(id);
    } else {
      this.#useUp(id);
      this.life.use(use);
    }
    this.sound.use(use.verb);
    this.#touched = this.#target = null;
    this.view.light(null);
    this.outside.saveNow();
  }

  /** A weapon's had another blow or so. It shows before it goes. */
  #wear(id: string, by: number): void {
    const { type } = this.store.get(id);
    const { name, weapon } = typeOf(type);
    const called = `Your ${name.toLowerCase()}`;
    const now = this.store.wear(id, by);
    if (now === 'shows') this.#buttons.tell(`${called} has ${weapon!.worn.toLowerCase()}`, 4);
    if (now !== 'broken') return;
    const wooden = type !== 'crowbar';
    const way = { x: -Math.sin(this.#yaw), z: -Math.cos(this.#yaw) };
    const { x, z, y = 0 } = this.#at;
    this.sound.snap(wooden);
    this.#chips.burst(new Vector3(x + way.x * 0.7, y + 1.2, z + way.z * 0.7), { x: -way.z, z: way.x }, 0.2, way, wooden ? 16 : 3, 0.7, y, wooden ? SPLIT_WILLOW : ['#3c5570', '#8b8f92']);
    this.#useUp(id);
    this.#buttons.tell(`${called} broke`, 4);
    this.outside.saveNow();
  }

  /** The crowbar in your hand, or else in the backpack, has just opened something the hard way. */
  #levered(): void {
    const bar = this.hands.item?.type === 'crowbar' ? this.hands.item : this.store.all().find(({ type, location }) => type === 'crowbar' && location.place === 'grid' && location.space === 'backpack');
    if (bar) this.#wear(bar.id, FIGHT.levering);
  }

  /** It's been eaten, or otherwise isn't any more. */
  #useUp(id: string): void {
    const { location, type } = this.store.get(id);
    if (typeOf(type).leaves) {
      this.store.empty(id);
      this.#redraw(id);
      return;
    }
    if (location.place === 'world') this.world.useUp(id);
    else {
      this.rummage.lose(id);
      if (this.hands.item?.id === id) this.hands.empty();
      this.world.discard(id);
    }
  }

  /** What you'd do with something if you used it up now, or null. */
  #useOf(item: Item | null): string | null {
    const use = item && useOf(item);
    return use && this.life.wants(use) ? use.verb : null;
  }

  /** Something you could lie down on, and nobody else's. */
  #bed(id: string): boolean {
    const { type, location } = this.store.get(id);
    return this.world.site === 'home' && !!typeOf(type).sleep && location.place === 'world' && new Vector3(0, 1, 0).applyQuaternion(new Quaternion(...location.turn)).y > 0.97;
  }

  #sleepOn(id: string): void {
    if (this.danger.known) {
      this.#buttons.tell('Not with one of them about');
      return;
    }
    const blocker = this.world.onLid(id).find((other) => typeOf(this.store.get(other).type).kind === 'furniture');
    if (blocker) {
      this.#blockedBy(blocker);
      return;
    }
    this.#sleepingOn = id;
    this.interrupt();
    void this.#waterFirst().then(() => this.outside.sleep());
  }

  /** Anything growing wants some of the water you'd drink, so that's for you to say. */
  async #waterFirst(): Promise<void> {
    const { store, journey } = this;
    const dry = store.all().filter(({ growing, location }) => growing && !growing.watered && (location.place !== 'world' || siteOf(location) === 'home'));
    const home = new Household(store);
    const from = home.all.filter(hasWater);
    const has = from.reduce((sum, item) => sum + cupsIn(item), 0);
    if (!dry.length || has < GROWING.drinks) return;
    const cups = Math.ceil(dry.reduce((sum, { type }) => sum + drinksOf(type), 0));
    const names = [...new Set(dry.map(({ type, growing }) => cropOf(type, growing!).toLowerCase()))];
    const which = names.length > 2 ? 'the plants' : `the ${names.join(' and the ')}`;
    if (!(await ask(`Water ${which}? It takes ${cups === 1 ? 'a cup' : `${count(cups)} cups`}, and you have ${Math.floor(has) < 2 ? 'hardly more' : count(Math.floor(has))}.`, dry.length > 1 ? 'Water them' : 'Water it', 'Not tonight'))) return;
    // What's standing open goes first, as it does for supper.
    from.sort((a, b) => Number(wouldSpill(b)) - Number(wouldSpill(a)) || cupsIn(a) - cupsIn(b));
    for (const { id } of dry) {
      const source = from.find((item) => cupsIn(store.get(item.id)) > 0.05);
      if (!source) return;
      journey.works.douse(id, source.id, true);
      this.#redraw(id);
      this.#redraw(source.id);
    }
  }
  #sleepingOn: string | null = null;

  /** Has supper, sleeps, and gets up the next morning. Returns what to say about it. */
  night(): Night {
    this.interrupt();
    this.#stopLive();
    const bed = this.#sleepingOn && this.store.has(this.#sleepingOn) ? typeOf(this.store.get(this.#sleepingOn).type).name.toLowerCase() : 'floor';
    const night = spendNight(this.store, this.life, bed, this.#atNight());
    for (const id of night.used) this.#useUp(id);
    for (const { id, cups } of night.sips) {
      this.store.mark(id, { level: { water: Math.max(this.store.levelOf(id, 'water') - cups, 0) } }, true);
      this.#redraw(id);
    }
    if (night.stove) this.journey.works.use(night.stove, 'gas', 1);
    for (const { id, nights } of night.aged) this.store.keep(id, nights);
    for (const { id, stuff, amount } of night.spent) if (this.store.has(id)) this.journey.works.use(id, stuff, amount, true);
    for (const id of night.gone) this.#useUp(id);
    for (const { id, variation } of night.turned) {
      this.store.turn(id, variation);
      this.#redraw(id);
    }
    for (const id of this.journey.soak()) this.#redraw(id);
    // After the rain, which has been counted already.
    for (const { id, growing } of night.plants) {
      this.store.mark(id, { growing }, true);
      this.#redraw(id);
    }
    this.danger.horde.clear();
    this.#weather(0);
    this.view.shadowsStale = true;
    return night;
  }

  /** What's set up at home that makes a difference to the night. */
  #atNight(): Overnight {
    const { store, journey } = this;
    const stove = store.all().find(({ id, type, location }) => typeOf(type).works?.does === 'cook' && location.place === 'world' && siteOf(location) === 'home' && !journey.works.lacks(id));
    const { weather, self, works, life } = journey;
    // What it's like out by the time it's dark.
    const dusk = Math.max(life.hours, (life.day - 1) * 24 + 20.5);
    return { ...journey.overnight(), self, works, cloudy: weather.cloud(dusk) > 0.3, wet: weather.raining(dusk) > 0.1, ...(stove && { stove: { id: stove.id, left: store.levelOf(journey.works.holder(stove.id, 'gas')!, 'gas'), light: journey.works.light(stove.id)!.id } }) };
  }

  // Noise -------------------------------------------------------------------------------

  /** Something's falling. If it has just hit something, everyone can hear it. */
  #listenTo(id: string): void {
    // Cloth hardly makes a sound.
    if (!this.world.solids.has(id) || !this.world.isMoving(id)) return;
    const { low, high } = this.world.solids.box(id);
    const speed = this.#impacts.moved(id, (low.y + high.y) / 2, this.#dt);
    if (speed !== null) this.#thud(id, { x: (low.x + high.x) / 2, z: (low.z + high.z) / 2, y: low.y }, speed);
  }

  #thud(id: string, { x, y, z }: { x: number; y: number; z: number }, speed: number): void {
    const at = { x, z, y: storeyOf(y) * STOREY };
    const weight = this.store.weightOf(id);
    this.sound.thud(at, weight * MathUtils.clamp(speed / 2.4, 0.15, 1));
    this.danger.noise(at, dropNoise(weight, speed));
  }

  // The last look -----------------------------------------------------------------------

  /** It's over. Nobody's here now, not even you. Returns how many places there are to look from. */
  lookBack(): number {
    this.interrupt();
    this.#stopLive();
    this.#putVanAway();
    this.#mode = 'last';
    this.#blend = 1;
    this.danger.horde.clear();
    this.danger.draw(0, this.camera);
    this.danger.leg.root.visible = this.danger.arms.root.visible = this.danger.crowd.root.visible = this.hands.root.visible = false;
    this.#buttons.show({});
    this.#buttons.progress(null);
    this.#buttons.hush();
    this.view.light(null);
    this.light.at(LAST.hour);
    this.murk = { ...HAZE, thick: 0 };
    this.#rain.step(0, 0, this.camera.position, 1);
    this.#views = lastViews(this.world);
    return this.#views.length;
  }
  #views: View[] = [];

  /** Starts the slow turn from one of them. */
  lookFrom(index: number): void {
    this.#view = this.#views[index] ?? null;
    this.#viewed = 0;
    if (this.#view) Object.assign(this.#at, { x: this.#view.x, y: 0, z: this.#view.z });
    this.#height = 0;
    this.#stepLast(0);
  }

  #stepLast(dt: number): void {
    const { camera } = this;
    this.#viewed += dt;
    const view = this.#view;
    if (view) {
      const t = this.#viewed / (LAST.look + LAST.dark * 2) - 0.5;
      const yaw = view.yaw - t * LAST.turn;
      camera.aspect = this.canvas.clientWidth / Math.max(this.canvas.clientHeight, 1);
      camera.near = 0.05;
      camera.fov = MathUtils.lerp(RENDER.fovLandscape, RENDER.fovPortrait, 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5));
      // Drifts forward a little as it goes.
      camera.position.set(view.x - Math.sin(view.yaw) * t * 0.3, 1.5, view.z - Math.cos(view.yaw) * t * 0.3);
      camera.rotation.set(-0.2, yaw, 0, 'YXZ');
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      for (const ceiling of this.house.ceilings) ceiling.visible = true;
    }
    this.#room = this.#roomNow();
    this.#lightRoom(dt || 1);
    this.#showRooms();
    this.view.update(camera, this.canvas.clientHeight, this.#drawn);
    this.#gauges.show(dt, this.life, 'nowhere', []);
  }

  /** Lets go of everything, as when a call comes in. Nothing is ever dropped by it. */
  interrupt(): void {
    this.#thumbs.clear();
    this.#pads.clear();
    this.#darts?.game.letGo();
    this.#pressed = null;
    this.rummage.finish();
    this.stow.letGo();
  }

  // Changing what you're doing ----------------------------------------------------------

  #go(mode: Mode): void {
    if (mode === this.#mode) return;
    this.#stopWork();
    this.rummage.letGo();
    this.#pads.clear();
    if (this.#mode === 'van') this.stow.close();
    this.#dressing?.close();
    this.#dressing = null;
    this.#thumbs.clear();
    this.#speed.x = this.#speed.z = 0;
    const { camera } = this;
    this.#from.at.copy(camera.position);
    this.#from.turn.copy(camera.quaternion);
    this.#from.fov = camera.fov;
    this.#blend = 0;
    const seconds = { play: SCREENS_ON.sits, drawer: DRAWER.openSeconds, van: STOW.openSeconds, drive: CAB.inSeconds, leave: LEAVING.seconds } as Partial<Record<Mode, number>>;
    const back = { drawer: DRAWER.closeSeconds, van: STOW.closeSeconds, drive: CAB.outSeconds } as Partial<Record<Mode, number>>;
    this.#blendSeconds = seconds[mode] ?? back[this.#mode] ?? DRAWER.crouchSeconds;
    this.#mode = mode;
    this.#touched = this.#pressed = null;
    this.#target = null;
    this.#offered = null;
    this.#chosen = null;
    this.view.light(null);
  }

  press(press: Press): void {
    const { hands } = this;
    if (press === 'close') {
      this.#go(this.#mode === 'drawer' && this.#live!.unit.bays.length > 1 ? 'front' : 'walk');
      return;
    }
    if (this.#mode === 'leave') {
      if (press === 'main') this.#setOff();
      else this.#stay();
      return;
    }
    if (this.#dying !== null) return;
    if (this.#mode === 'drive') {
      this.#atWheel(press);
      return;
    }
    if (this.#mode === 'darts') {
      if (press === 'main') this.#darts!.game.again();
      return;
    }
    if (press === 'use') {
      const held = this.store.inHands();
      const id = this.#touched && this.store.has(this.#touched) ? this.#touched : held?.id;
      if (!this.#searching || !id) return;
      if (this.#wearable(this.store.get(id))) this.#putOn(id);
      else this.#use(id);
      return;
    }
    if (press === 'load' || press === 'fill') {
      if (this.#mode !== 'van') return;
      if (this.stow.going) this.stow.letGo();
      else this.stow.send(press === 'load' ? 'van' : 'backpack', this.world.site === 'street');
      return;
    }
    if (this.#mode !== 'walk' || this.#climb) return;
    const weapon = this.#weapon;
    if (press === 'first' || press === 'second') {
      if (!this.#facing) return;
      this.#stopWork();
      this.danger.fight(press === 'second');
      return;
    }
    if (this.danger.grip) return;
    if (this.#work) {
      if (press === 'main') this.#stopWork();
      return;
    }
    if (press === 'worn') {
      this.openWorn();
      return;
    }
    if (press === 'belt') {
      this.#draw();
      return;
    }
    const offered = press === 'main' || press === 'tip' ? this.#offered?.[press] : null;
    if (offered && hands.item && !weapon) {
      this.#do(offered);
      return;
    }
    if (this.#atVan && press === 'main' && (this.#atVan === 'back' || !hands.item || weapon)) {
      if (this.#atVan === 'back') this.openVan();
      else this.#getIn();
      return;
    }
    if (this.#atVan === 'cab' && press === 'other' && (!hands.item || weapon)) {
      this.#mend();
      return;
    }
    if (press === 'bag') {
      // What you're holding is laid beside it, to put in yourself.
      if (!hands.item || packable(hands.item.type)) this.openBag();
      return;
    }
    if (press === 'door') {
      const word = this.#doorWord;
      if (word) this.#workDoor(this.#gap!.index, word);
      return;
    }
    if (hands.item && !weapon) {
      if (press === 'main') this.#letGo();
      else if (press === 'tip' && this.#poursOut(hands.item)) this.#pourOut(hands.item);
      else if (press === 'tip') hands.tip();
      else if (press === 'other' && this.#offered?.main && this.#offered.main.deed.does !== 'heat') this.#letGo();
      else if (press === 'other' && this.#useOf(hands.item)) this.#use(hands.item.id);
      else if (press === 'other' && this.#wearable(hands.item)) this.#putOn(hands.item.id);
      else if (press === 'other' && this.#offered?.main) this.#letGo();
      else if (press === 'other') {
        const use = this.#heldUse(hands.item);
        if (use) this.#do(use);
      }
      return;
    }
    const id = this.#target;
    if (!id) {
      if (this.#basin !== null && press === (weapon ? 'other' : 'main')) {
        const main = this.powered.handling.basin(this.#basin, null)?.main;
        if (main) this.#do(main);
      } else if (this.#basin !== null && !weapon) return;
      else if (this.#gap) this.#workGap(this.#gap, press);
      else if (this.#tank !== null && !weapon) {
        const { main } = this.powered.handling.tank(this.#tank, null);
        if (main && press === 'main') this.#do(main);
      }
      else if (weapon && press === 'main') this.#letGo();
      return;
    }
    // With a crowbar in your hand you can still open things, but not pick them up.
    if (weapon && press === 'main' && !this.#searchable(id) && !this.#wiredIn(id) && !this.#bed(id)) {
      this.#letGo();
      return;
    }
    if (press === 'other' && this.#wearable(this.store.get(id))) {
      this.#putOn(id);
      return;
    }
    if (press === 'tip' && this.#wearable(this.store.get(id)) && this.#searchable(id)) {
      this.take(id);
      return;
    }
    const offers = this.#offersFor(id);
    const offer = press === 'main' ? offers.main : press === 'tip' ? offers.tip : press === 'other' && !this.#useOf(this.store.get(id)) ? offers.other : undefined;
    if (offer) this.#do(offer);
    else if (press === 'tip') this.#undo(id);
    else if (press === 'main' && this.#bed(id)) this.#sleepOn(id);
    else if (press === 'other' && this.#useOf(this.store.get(id))) this.#use(id);
    else if (press === 'main' && this.#wiredIn(id)) this.#disconnect(id);
    else if (press === 'main' && this.#searchable(id)) this.openFront(id);
    else this.take(id);
  }

  /** Puts it down where it's shown, or drops it at your feet. Setting a thing down still makes a noise. */
  #letGo(): void {
    const { hands } = this;
    const { item, spot } = hands;
    if (!item) return;
    hands.letGo(this.#aim());
    if (spot && !this.world.isMoving(item.id)) this.#thud(item.id, spot.at, 0.3);
  }

  // Tools -------------------------------------------------------------------------------

  /** What could be done about a door or a window from this side, best first, as what each button would say. */
  #gapWords({ kind, index }: Gap): { readonly label: string; readonly main: string | null; readonly other?: string | null; readonly tip?: string | null } {
    const { doors, windows, plan } = this.world;
    const inside = this.#roomNow() >= 0;
    if (kind === 'wall') return { label: 'Wall', main: 'Climb over' };
    if (kind === 'fence') return { label: index ? 'Wall' : 'Fence', main: 'Climb over' };
    if (kind === 'door') {
      const { kind: what, shop } = plan.doors[index]!;
      const unit = numberOf(plan, plan.doors[index]!);
      const label = unit !== null ? `Unit ${unit}` : shop ? 'Shop door' : { front: 'Front door', back: 'Back door', inside: 'Door', gate: 'Gate', shed: 'Shed', greenhouse: 'Greenhouse', shutter: 'Shutter' }[what];
      if (doors.isOpen(index)) return { label, main: 'Shut' };
      const outer = what === 'front' || what === 'back' || (what === 'shutter' && unit === null);
      if (!doors.isLocked(index)) {
        const lock = this.#locks(index) ? 'Lock' : null;
        return doors.obliging ? { label, main: lock } : { label, main: 'Open', other: lock };
      }
      if (unit !== null && this.#carries('boltCutters')) return { label: `${label} (Padlocked)`, main: 'Cut the lock' };
      return { label: `${label} (${unit !== null ? 'Padlocked' : 'Locked'})`, main: outer && inside ? 'Unlock' : this.#carries('crowbar') ? 'Lever open' : 'Force open' };
    }
    const { cover, climbs, opens } = windows.plans[index]!;
    const broken = windows.isBroken(index);
    const name = opens ? 'Window' : 'Shop window';
    const label = broken ? `${name} (Broken)` : name;
    if (!opens && !broken) return { label, main: inside && this.danger.chased ? 'Break through' : 'Break glass' };
    if (!inside) {
      if (windows.passable(index)) return { label, main: 'Climb in' };
      if (!climbs) return { label, main: null };
      return this.#carries('crowbar') ? { label, main: 'Lever open', other: 'Break glass' } : { label: 'Window (Shut)', main: 'Break glass' };
    }
    const curtains = cover === 'curtains' ? (windows.isDrawn(index) ? 'Open curtains' : 'Draw curtains') : null;
    const up = windows.plans[index]!.y > 0;
    if (windows.passable(index)) return { label, main: up ? 'Drop out' : 'Climb out', other: curtains, tip: broken ? null : 'Shut' };
    const open = climbs ? 'Open window' : null;
    // No time for the catch, or the curtains.
    if (climbs && this.danger.chased) return { label, main: 'Break through', other: open };
    return curtains ? { label, main: curtains, other: open } : { label, main: open };
  }

  /** One that's been forced won't lock again, and there's no key for the outside. */
  #locks(index: number): boolean {
    const { kind } = this.world.plan.doors[index]!;
    return (kind === 'front' || kind === 'back' || (kind === 'shutter' && numberOf(this.world.plan, this.world.plan.doors[index]!) === null)) && this.#roomNow() >= 0 && this.world.doors.hurtOf(index) < SIEGE.forced;
  }

  /** What can be done about the door in front of you with your hands full, which doesn't run to breaking in, unless that's what they're full of. */
  get #doorWord(): string | null {
    if (this.#gap?.kind !== 'door') return null;
    const { index } = this.#gap;
    const { main } = this.#gapWords(this.#gap);
    if (main === 'Cut the lock' && this.hands.item?.type === 'boltCutters') return main;
    return main === 'Lock' ? null : this.world.doors.isLocked(index) && main !== 'Unlock' ? 'Open' : main;
  }

  #workGap(gap: Gap, press: Press): void {
    if (press !== 'main' && press !== 'other' && press !== 'tip') return;
    const says = this.#gapWords(gap)[press];
    const { index } = gap;
    if (gap.kind === 'wall') {
      this.#vault(this.#ahead, VAULT.reach, VAULT.seconds);
      return;
    }
    if (gap.kind === 'fence') {
      this.#scale();
      return;
    }
    if (gap.kind === 'door') {
      if (says) this.#workDoor(index, says);
      return;
    }
    const { windows } = this.world;
    const at = windows.plans[index]!;
    if (says === 'Draw curtains' || says === 'Open curtains') {
      windows.draw(index, says === 'Draw curtains');
      this.sound.curtains(at, true);
      this.danger.noise(at, NOISE_METRES.curtains);
    } else if (says === 'Open window' || says === 'Shut') {
      windows.set(index, says === 'Open window');
      this.sound.sash(at);
      this.danger.noise(at, NOISE_METRES.window);
    } else if (says === 'Break glass') {
      windows.smash(index);
      this.sound.glass(at, true);
      this.#kick = 0.8;
      this.danger.noise(at, NOISE_METRES.smash);
    } else if (says === 'Lever open') {
      const heave = () => {
        this.sound.force(true);
        this.danger.noise(at, NOISE_METRES.forceDoorWithCrowbar, 0.35);
      };
      this.#begin('Levering it open', WINDOWS.lever, [], () => {
        windows.set(index, true);
        this.sound.sash(at);
        this.outside.changed();
        this.#levered();
      }, heave, WORK.heave);
      return;
    } else if (says === 'Climb in' || says === 'Climb out' || says === 'Drop out') {
      this.#startClimb(index);
      return;
    } else if (says === 'Break through') {
      if (!this.#startClimb(index, true)) return;
      windows.smash(index);
      this.sound.glass(at, true);
      this.#kick = 1;
      this.danger.noise(at, NOISE_METRES.smash);
    } else return;
    this.outside.changed();
  }

  /** `through` is without opening it first. Returns whether you've gone. */
  #startClimb(window: number, through = false): boolean {
    const { world } = this;
    const out = this.#roomNow() >= 0;
    const to = world.landing(window, out, this.#at);
    if (!to) {
      this.#buttons.tell('There’s no room on the other side');
      return false;
    }
    const { along, out: way } = world.windows.plans[window]!;
    const going = out ? way : -way;
    const yaw = along === 'x' ? Math.atan2(0, -going) : Math.atan2(-going, 0);
    // The short way round.
    const turn = Math.atan2(Math.sin(yaw - this.#yaw), Math.cos(yaw - this.#yaw));
    this.#stopWork();
    this.#gap = null;
    this.#buttons.hush();
    this.view.light(null);
    this.#speed.x = this.#speed.z = 0;
    this.#climb = {
      window,
      seconds: world.windows.plans[window]!.y > 0 && out ? WINDOWS.dropSeconds : through ? WINDOWS.throughSeconds : WINDOWS.climbSeconds,
      from: { ...this.#at, floor: this.#height, yaw: this.#yaw, pitch: this.#pitch },
      to: { ...to, floor: floorAt(world.groundAt(), to.x, to.z), yaw: this.#yaw + turn },
      time: 0,
      cut: through || world.windows.isBroken(window),
    };
    if (!through) this.sound.sash(world.windows.plans[window]!);
    return true;
  }

  /** Which way you're facing, along the ground. */
  get #ahead(): { x: number; z: number } {
    return { x: -Math.sin(this.#yaw), z: -Math.cos(this.#yaw) };
  }

  /** Over the garden wall that's in front of you, if there is one. */
  #vault(way: { x: number; z: number }, reach: number, seconds: number): boolean {
    const to = this.world.overWall(this.#at, way, reach);
    if (!to) return false;
    this.#stopWork();
    this.#gap = null;
    this.#climb = { window: null, seconds, from: { ...this.#at, floor: this.#height, yaw: this.#yaw, pitch: this.#pitch }, to: { ...to, floor: floorAt(this.world.groundAt(), to.x, to.z), yaw: this.#yaw }, time: 0, cut: false };
    this.danger.breath.spend(VAULT.breath);
    this.danger.arms.go('vault', seconds * 1.15);
    return true;
  }

  /** Hauling yourself up a fence as tall as you are, and over if you're lucky. */
  #scale(): void {
    const { breath, arms } = this.danger;
    const to = this.world.overFence(this.#at, this.#ahead);
    if (!to) return;
    if (breath.spent || breath.level < SCALE.least) {
      this.#buttons.tell('You’re too worn out to climb');
      return;
    }
    const slips = Math.random() > MathUtils.lerp(...SCALE.makes, breath.level) + this.#slipped * SCALE.again;
    this.#slipped = slips ? this.#slipped + 1 : 0;
    this.#stopWork();
    this.#gap = null;
    this.#speed.x = this.#speed.z = 0;
    const seconds = slips ? SCALE.slipSeconds : SCALE.seconds;
    this.#climb = { window: null, seconds, from: { ...this.#at, floor: this.#height, yaw: this.#yaw, pitch: this.#pitch }, to: { x: to.x, z: to.z, floor: floorAt(this.world.groundAt(), to.x, to.z), yaw: this.#yaw }, time: 0, cut: false, tall: { slips, kind: to.fence.kind as 'panels' | 'wall' } };
    // A hand either side of you, on top of it, and kept there while the rest of you goes up.
    const way = this.#ahead;
    const { along, at: line } = to.fence;
    for (const [i, side] of [-1, 1].entries()) {
      const beside = side * 0.13 * (along === 'x' ? -Math.sign(way.z) : Math.sign(way.x));
      const [x, z] = along === 'x' ? [this.#at.x + beside, line] : [line, this.#at.z + beside];
      arms.grasp.at[i]!.set(x, YARD.ground + YARD.fence.high + 0.045, z);
    }
    this.danger.noise(this.#at, NOISE_METRES.scrabble);
  }

  /** Up in two or three heaves, a leg over, and down. Or up, and back down where you started. */
  #stepScale(dt: number, climb: Climb, { slips, kind }: NonNullable<Climb['tall']>): void {
    const { from, to, seconds } = climb;
    const was = climb.time;
    const time = (climb.time = Math.min(1, was + dt / seconds));
    // It's the pulling up that does it, and there's no getting any back until you're down.
    this.danger.breath.spend(Math.max(Math.min(time, 0.6) - was, 0) * (SCALE.breath / 0.6));
    for (const when of slips ? [0.14, 0.36, 0.5, 0.64] : [0.12, 0.28, 0.42, 0.56]) if (was < when && time >= when) this.sound.scrabble(kind === 'panels', when > 0.13 && when < 0.15);
    const { smoothstep } = MathUtils;
    const top = slips ? SCALE.slipsAt : 1;
    // Hands up, a heave to your elbows, and another.
    const up = (smoothstep(time, 0.14, 0.34) * 0.42 + smoothstep(time, 0.36, 0.58) * 0.58) * top;
    const down = Math.max((time - (slips ? 0.64 : 0.74)) / (slips ? 0.2 : 0.26), 0);
    const high = Math.max(up - Math.min(down, 1) ** 2 * top, 0);
    const over = slips ? 0 : smoothstep(time, 0.5, 0.84);
    // Right up against it, to start with.
    const near = Math.hypot(to.x - from.x, to.z - from.z) || 1;
    const close = smoothstep(time, 0, 0.2) * (slips ? 1 - smoothstep(time, 0.64, 0.9) : 1) * Math.min(0.1 / near, 0.2);
    for (const axis of ['x', 'z'] as const) this.#at[axis] = MathUtils.lerp(from[axis], to[axis], Math.max(over, close));
    this.#at.y = MathUtils.lerp(from.floor, to.floor, over);
    this.#height = this.#at.y + high * SCALE.rise;
    this.danger.arms.grasp.firm = time < 1 ? smoothstep(time, 0.02, 0.13) * (1 - (slips ? smoothstep(time, 0.63, 0.68) : smoothstep(time, 0.68, 0.82))) : 0;
    this.world.solids.stand(this.#at.x, this.#height, this.#at.z);
    if (time < 1 && !(slips && was < 0.84 && time >= 0.84)) return;
    if (time < 1) {
      this.#kick = 1;
      this.sound.thud(this.#at, 30);
      this.danger.noise(this.#at, NOISE_METRES.slip);
      this.#buttons.tell('You couldn’t get over');
      return;
    }
    this.#climb = null;
    if (slips) return;
    this.#kick = Math.max(this.#kick, 0.8);
    this.sound.step(true, 30);
    this.danger.noise(this.#at, NOISE_METRES.dropOver);
  }

  /** A hand on top, up, and over, looking wherever you like. */
  #stepVault(dt: number, climb: Climb): void {
    const { from, to, seconds } = climb;
    const was = climb.time;
    const time = (climb.time = Math.min(1, was + dt / seconds));
    if (was < 0.2 && time >= 0.2) this.sound.thud(this.#at, 9);
    for (const axis of ['x', 'z'] as const) this.#at[axis] = MathUtils.lerp(from[axis], to[axis], time);
    this.#at.y = MathUtils.lerp(from.floor, to.floor, time);
    // Quickly up, and then down with a bump.
    this.#height = this.#at.y + Math.sin(Math.min(time * 1.12, 1) ** 0.8 * Math.PI) * VAULT.rise;
    this.world.solids.stand(this.#at.x, this.#height, this.#at.z);
    if (time < 1) return;
    this.#climb = null;
    // You come down still moving.
    const away = Math.hypot(to.x - from.x, to.z - from.z) || 1;
    const pace = Math.min((away / seconds) * 1.1, BODY.walkSpeed);
    this.#speed.x = ((to.x - from.x) / away) * pace;
    this.#speed.z = ((to.z - from.z) / away) * pace;
    this.#kick = Math.max(this.#kick, 0.45);
    this.sound.step(true, 14);
    this.danger.noise(this.#at, NOISE_METRES.vault);
  }

  #stepClimb(dt: number, climb: Climb): void {
    const { from, to, window } = climb;
    if (window === null) {
      if (climb.tall) this.#stepScale(dt, climb, climb.tall);
      else this.#stepVault(dt, climb);
      return;
    }
    const { along, x, z } = this.world.windows.plans[window]!;
    const drop = from.floor - to.floor > 1;
    const time = (climb.time = Math.min(1, climb.time + dt / climb.seconds));
    const [half, second] = [MathUtils.smoothstep(time, 0, 0.5), MathUtils.smoothstep(time, 0.5, 1)];
    const over = along === 'x' ? { x: MathUtils.lerp(from.x, to.x, 0.8), z } : { x, z: MathUtils.lerp(from.z, to.z, 0.8) };
    for (const axis of ['x', 'z'] as const) this.#at[axis] = MathUtils.lerp(MathUtils.lerp(from[axis], over[axis], half), to[axis], second);
    // Upstairs, you let yourself down as far as your arms go, and then let go.
    const down = MathUtils.smoothstep(time, 0.45, 0.8) * 0.34 + Math.max((time - 0.84) / 0.16, 0) ** 2 * 0.66;
    this.#height = this.#at.y = MathUtils.lerp(from.floor, to.floor, drop ? down : time);
    this.#yaw = MathUtils.lerp(from.yaw, to.yaw, MathUtils.smoothstep(time, 0, 0.7));
    this.#pitch = MathUtils.lerp(from.pitch, -0.12, half) - Math.sin(time * Math.PI) * 0.2;
    if (climb.cut && time > 0.5) {
      climb.cut = false;
      this.#hurt('glass', this.#at);
    }
    this.world.solids.stand(this.#at.x, this.#height, this.#at.z);
    if (time < 1) return;
    this.#climb = null;
    if (drop) {
      this.#kick = 1;
      this.#hurt('fall', this.#at);
    }
    this.sound.step(true, drop ? 60 : 12);
    this.danger.noise(this.#at, drop ? NOISE_METRES.dropOut : NOISE_METRES.climb);
    this.#heldRoom = this.#roomNow();
  }

  /** Shuts a door, locks it or unlocks it, or gets through a locked one. */
  #workDoor(index: number, what: string): void {
    const { doors, plan } = this.world;
    const at = plan.doors[index]!;
    if (what === 'Shut') {
      if (!doors.canShut(index)) this.#buttons.tell('Something’s in the way');
      else if (!this.danger.slam(index)) this.#buttons.tell('One of them’s in the way');
      else doors.shut(index);
      return;
    }
    if (what === 'Open') {
      const blocker = doors.open(index, this.#at);
      if (blocker !== null) this.#blockedBy(blocker);
      return;
    }
    if (what === 'Lock' || what === 'Unlock') {
      if (what === 'Lock') doors.lock(index);
      else doors.unlock(index);
      this.sound.latch(at);
      this.danger.noise(at, NOISE_METRES.openDrawer);
      this.outside.changed();
      return;
    }
    if (what === 'Cut the lock') {
      this.#begin('Cutting it', WORK.cutPadlock, [], () => {
        this.sound.padlock(at);
        this.danger.noise(at, NOISE_METRES.cutPadlock);
        doors.unlock(index);
        this.#hangDoors();
        this.outside.changed();
      }, () => this.sound.tool(false));
      return;
    }
    const bar = this.#carries('crowbar');
    const heave = () => {
      this.sound.force(bar);
      this.danger.noise(at, bar ? NOISE_METRES.forceDoorWithCrowbar : NOISE_METRES.forceDoorByHand, 0.35);
      if (!bar) this.#jolt = 0.3;
    };
    this.#begin(bar ? 'Levering it open' : 'Forcing it open', bar ? WORK.forceWithCrowbar : WORK.forceByHand, [], () => {
      this.sound.burstOpen();
      this.danger.noise(at, bar ? NOISE_METRES.forceDoorWithCrowbar : NOISE_METRES.forceDoorByHand, 0.5);
      if (!doors.force(index, this.#at)) this.#buttons.tell('The lock’s gone, but something’s against it');
      this.#hangDoors();
      this.outside.changed();
      if (bar) this.#levered();
    }, heave, WORK.heave);
  }

  /** Getting into the boot of a car with nobody's keys. Nothing but a crowbar will do it. */
  #prise(id: string): void {
    const { low, high } = this.world.boxOf(id);
    const at = { x: (low.x + high.x) / 2, z: (low.z + high.z) / 2 };
    if (!this.#hasTool('crowbar')) {
      this.sound.latch(at);
      this.danger.noise(at, NOISE_METRES.openDrawer);
      return;
    }
    const heave = () => {
      this.sound.force(true);
      this.danger.noise(at, NOISE_METRES.leverBoot, 0.35);
    };
    this.#begin('Levering it open', WORK.leverBoot, [id], () => {
      this.sound.burstOpen();
      this.danger.noise(at, NOISE_METRES.leverBoot, 0.5);
      this.store.mark(id, { locked: null });
      this.#levered();
      this.openFront(id);
    }, heave, WORK.heave);
  }

  /** Whether there's one in the backpack, or in your hands. */
  #carries(type: string): boolean {
    return this.store.all().some(({ type: each, location }) => each === type && (location.place === 'hands' || (location.place === 'grid' && location.space === 'backpack')));
  }

  /** Whether you could fight one off: there's one on you, or near enough, and your hands aren't full of something else. */
  get #facing(): boolean {
    const { danger, hands } = this;
    return !!danger.grip || (!!danger.move && (!hands.item || !!this.#weapon));
  }

  /** Whether you have a tool with you. Says so if you haven't. */
  #hasTool(tool: ToolKey | 'crowbar'): boolean {
    const all = this.store.all().filter(({ type }) => type === tool);
    const where = (space: string) => all.some(({ location }) => location.place === 'grid' && location.space === space);
    if (where('backpack') || this.store.inHands()?.type === tool) return true;
    const name = typeOf(tool).name.toLowerCase();
    this.#buttons.tell(`Needs a ${name}${where('van') ? '. There’s one in the van' : ' in your backpack'}`);
    return false;
  }

  /** Still connected to somebody else's house. */
  #wiredIn(id: string): boolean {
    const { type, freed, location } = this.store.get(id);
    return !!typeOf(type).wired && !freed && location.place === 'world' && location.site === 'street';
  }

  #disconnect(id: string): void {
    if (!this.#hasTool(typeOf(this.store.get(id).type).wired!)) return;
    this.#begin('Disconnecting', WORK.disconnect, [id], () => this.store.free(id), this.#tooling(NOISE_METRES.disconnect));
  }

  /** What could be done to something with a tool, and is worth a button. */
  #undoing(id: string): string | null {
    const { type, part } = this.store.get(id);
    if (part) return 'Put together';
    const { apart, wide } = typeOf(type);
    const handy = apart && this.store.all().some((item) => item.type === apart.tool && item.location.place === 'grid' && item.location.space === 'backpack');
    return apart && (wide || handy) ? 'Take apart' : null;
  }

  #undo(id: string): void {
    const item = this.store.get(id);
    const { world } = this;
    const { part } = item;
    const { apart } = typeOf(part ? part.of : item.type);
    if (!apart || world.isMoving(id)) return;
    if (part) {
      const { ids, missing } = world.setOf(id);
      if (missing.length) {
        this.#buttons.tell(`Not here: box ${missing.join(' and ')} of ${part.count}`);
        return;
      }
      if (!this.#hasTool(apart.tool)) return;
      this.#begin('Putting it together', WORK.together * part.count + 1, ids, () => {
        this.#heldRoom = this.#roomOf(id);
        const made = world.putTogether(ids);
        this.hands.receive(made);
      }, this.#tooling(NOISE_METRES.dismantle));
      return;
    }
    if (world.drawersOf(id).some((drawer) => this.store.inContainer(drawer).length)) {
      this.#buttons.tell('Empty it first');
      return;
    }
    if (!this.#hasTool(apart.tool)) return;
    this.#begin('Taking it apart', WORK.apart * apart.boxes + 1, [id], () => {
      if (!world.takeApart(id).length) this.#buttons.tell('No room here for the boxes');
    }, this.#tooling(NOISE_METRES.dismantle));
  }

  /** The noise of working at something with a tool. */
  #tooling(metres: number): () => void {
    let turns = 0;
    return () => {
      this.sound.tool(++turns % 3 === 0);
      this.danger.noise(this.#at, metres, 0.08);
    };
  }

  #begin(words: string, seconds: number, ids: readonly string[], finish: () => void, beat: () => void, every: number = WORK.turn): void {
    this.#start({ words, seconds, ids, finish, beat, every });
  }

  #start(work: Work): void {
    this.#stopWork();
    this.#work = { ...work, done: 0, beats: 0 };
    this.#buttons.hush();
    this.view.light(null);
  }

  /** Leaves it there, however far you'd got. */
  #stopWork(): void {
    const work = this.#work;
    this.#work = null;
    work?.after?.();
  }

  #stepWork(dt: number): void {
    const work = this.#work;
    if (!work) return;
    const { stick } = this.#thumbs;
    const still = work.ids.every((id) => this.store.has(id) && !this.world.isMoving(id));
    if (!still || Math.hypot(stick.x, stick.y) > 0.25) {
      this.#stopWork();
      return;
    }
    work.done += dt;
    if (work.done > work.beats * work.every + 0.15 && work.done < work.seconds - 0.1) {
      work.beats++;
      work.beat(work.done / work.seconds);
    }
    const more = work.during?.(dt) ?? true;
    if (work.done < work.seconds && more) return;
    this.#work = null;
    this.#target = null;
    this.#offered = null;
    this.#chosen = null;
    work.finish();
    work.after?.();
  }

  /** How fast you go with furniture in your arms. */
  #load({ id, type }: Item): { readonly walk: number; readonly run: number; readonly feels: number } {
    const { wide, handle } = typeOf(type);
    const home = this.world.site === 'home';
    const load = pacesWith(this.store.weightOf(id), handle, home);
    return wide ? { ...load, walk: home ? BODY.shiftSpeedAtHome : BODY.shiftSpeed, run: 0 } : load;
  }

  take(id: string): void {
    if (this.#weapon) this.#buttons.tell('Your hands are full');
    if (this.hands.item || this.world.isMoving(id) || typeOf(this.store.get(id).type).fixed || this.#wiredIn(id)) return;
    this.#heldRoom = this.#roomOf(id);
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

  /** What you've got on, and everything you could change into. */
  openWorn(): void {
    if (this.#mode !== 'walk' || !this.ready) return;
    this.#go('worn');
    this.#dressing = new Dressing({
      store: this.store,
      atHome: this.world.site === 'home',
      within: () => this.#wardrobe(),
      putOn: (id) => this.#putOn(id),
      takeOff: (id) => this.#takeOff(id),
      close: () => this.press('close'),
      pictures: this.outside.pictures,
    });
    this.sound.cloth();
  }
  #dressing: Dressing | null = null;

  /** Whatever there is to wear: anything at all at home, and out on a trip what's in your bag, your hands or the same room, near enough to reach. */
  #wardrobe(): Item[] {
    const { store, world } = this;
    const home = world.site === 'home';
    const room = this.#roomNow();
    return store.all().filter((item) => {
      if (!typeOf(item.type).wear || item.location.place === 'worn') return false;
      const { id, location } = store.outermost(item.id);
      if (location.place === 'hands') return true;
      if (location.place === 'grid') return location.space === 'backpack';
      if (location.place !== 'world' || siteOf(location) !== world.site || world.isMoving(id)) return false;
      if (home) return true;
      const { low, high } = world.boxOf(id);
      return item.id === id && this.#roomOf(id) === room && Math.hypot((low.x + high.x) / 2 - this.#at.x, (low.z + high.z) / 2 - this.#at.z) < 2.4;
    });
  }

  /** What putting something on is called, and only if you can. */
  #wearable(item: Item | null | undefined): string | null {
    return item && typeOf(item.type).wear && item.location.place !== 'worn' ? 'Put on' : null;
  }

  /** Changes into something, wherever it is. What you had on goes where it was. */
  #putOn(id: string): void {
    const { store, world, rummage } = this;
    const { type, location } = store.get(id);
    const old = store.wearing(typeOf(type).wear!.on);
    const out = location.place === 'world';
    if (out && world.isMoving(id)) return;
    const change = putOn(store, id, out && old ? world.inPlaceOf(id, old) : undefined);
    if ('no' in change) {
      this.#buttons.tell(change.no, 4);
      return;
    }
    if (out) {
      if (this.#live?.id === id) this.#stopLive();
      world.change(id, change.moves, change.off, new Vector3(this.#at.x, this.#at.y, this.#at.z), this.#yaw);
      this.#target = null;
      this.#chosen = null;
      this.view.light(null);
    } else {
      if (this.#searching) rummage.lose(id);
      store.move(change.moves);
      if (this.#searching && change.off) rummage.gain(change.off);
      this.#touched = null;
    }
    this.sound.cloth();
    this.#dress();
    this.outside.saveNow();
  }

  /** Takes a hat or a belt off. */
  #takeOff(id: string): void {
    const change = takeOff(this.store, id);
    if ('no' in change) {
      this.#buttons.tell(change.no, 4);
      return;
    }
    this.store.move(change.moves);
    this.#touched = null;
    this.sound.cloth();
    this.#dress();
    this.outside.saveNow();
  }

  /** Whatever shows what you're wearing is brought up to date: you, the button, and whatever you're looking at. */
  #dress(): void {
    const { store } = this;
    const look = (on: WornOn) => {
      const item = store.wearing(on);
      if (!item) return null;
      const { model, variations } = typeOf(item.type);
      return { key: model, look: variations[item.variation]!.look, torn: !!item.torn };
    };
    const garment = (on: WornOn) => {
      const worn = look(on);
      return worn && isGarment(worn.key) ? { ...worn, key: worn.key } : null;
    };
    const [top, legs, feet] = [garment('top'), garment('legs'), look('feet')];
    const now = JSON.stringify([top, legs, feet]);
    if (now !== this.#dressed) {
      this.#dressed = now;
      dressYou({ top, legs, feet: feet ? `${feet.key}/${feet.look}` : 'shoes/brown' });
      this.danger.arms.dress(top?.key === 'tShirt');
      if (top) this.#buttons.wear((canvas) => badgeOf(top.key, top.look, top.torn, canvas));
    }
    this.#dressing?.refresh();
    if (!this.#searching) return;
    const { bagX, bagZ, distance } = this.#frame;
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
    this.world.unguard();
    // The camera moves over to where it should be now, and doesn't jump.
    if (this.#frame.bagX !== bagX || this.#frame.bagZ !== bagZ || this.#frame.distance !== distance) this.#glide = { from: this.#pose(), left: 1 };
    if (this.#mode !== 'drawer') this.rummage.stage.position.copy(this.#bagSpot());
    this.#pictured.identity();
  }
  #dressed = '';
  #glide: { readonly from: Pose; left: number } | null = null;

  #pose(): Pose {
    const { position, quaternion, fov } = this.camera;
    return { at: position.clone(), turn: quaternion.clone(), fov };
  }

  get #inHelmet(): boolean {
    return this.store.wearing('head')?.type === 'divingHelmet';
  }

  /** All you can hear in there is yourself. */
  #breathe(dt: number): void {
    if (!this.#inHelmet || this.#dying !== null) return;
    this.#nextBreath -= dt;
    if (this.#nextBreath > 0) return;
    const hard = 1 - this.danger.breath.level;
    this.#exhales = !this.#exhales;
    this.sound.fromHelmet(this.#exhales, hard);
    this.#nextBreath = (this.#exhales ? 2.1 : 1.35) * (1 - hard * 0.55);
  }
  #nextBreath = 0.6;
  #exhales = true;

  /** Gets hold of what's on your belt, whatever's in your hands, or puts it back there. */
  #draw(): void {
    const { store, hands } = this;
    const belt = beltOf(store);
    if (!belt) return;
    const { item } = hands;
    if (belt.has) {
      if (item) hands.spill(this.#at, this.#yaw);
      store.move({ [belt.has]: { place: 'hands', rest: 0 } });
    } else {
      const spot = item && typeOf(item.type).weapon ? belt.spotFor(item) : null;
      if (!spot) return;
      store.move({ [item!.id]: spot });
    }
    this.#syncHands();
    this.sound.cloth();
  }

  openVan(): void {
    if (this.#mode !== 'walk') return;
    this.#syncHands();
    this.#go('van');
    this.stow.open();
    const { clientWidth, clientHeight } = this.canvas;
    this.#vanFrame = this.stow.frame(clientWidth, clientHeight, this.#insets('van'));
  }

  /** What the two buttons do while you're sitting in it. */
  #wheelWords(): { readonly main: string | null; readonly other?: string | null } {
    const { ride } = this;
    const { running, starting } = ride.driver;
    if (this.ready && ride.going) return { main: null, other: ride.going === 'out' && ride.within ? 'Go back' : null };
    if (!this.ready || starting || !ride.still) return { main: null };
    if (ride.home) return this.journey.rested ? { main: 'Set off', other: 'Get out' } : { main: 'Get out' };
    if (!running) return { main: 'Start', other: 'Get out' };
    return { main: 'Switch off', other: 'Get out' };
  }

  #atWheel(press: Press): void {
    const { main, other } = this.#wheelWords();
    const says = press === 'main' ? main : press === 'other' ? other : null;
    const { driver } = this.ride;
    if (says === 'Get out') this.#getOut();
    else if (says === 'Go back') {
      this.ride.goBack();
      if (!driver.running) this.sound.keyOut();
    }
    else if (says === 'Set off') this.outside.choose(() => this.#setOut());
    else if (says === 'Switch off') {
      driver.stop();
      this.outside.changed();
    } else if (says === 'Start') {
      driver.start();
      this.sound.ignition(this.ride.driver.catches);
    }
  }

  /** From home. The van knows the way from here. */
  #setOut(): void {
    const inWay = this.ride.leave();
    if (inWay) {
      const name = typeOf(this.store.get(inWay).type).name;
      this.#buttons.tell(`${name} in the way of the van`);
      return;
    }
    if (this.ride.driver.starting) this.sound.ignition(this.ride.driver.catches);
  }

  /** Not yet. */
  #stay(): void {
    this.ride.opened = false;
    this.ride.stay();
    this.#go('drive');
  }

  /** What's out at the front that wasn't when you came, and would be left behind. */
  get #left() {
    return this.world.items().filter((item) => roomAt(this.world.plan, item.location.at[0], item.location.at[2], item.location.at[1]) < 0 && !this.journey.asFound(item));
  }

  get leftOutside(): string[] {
    return this.#left.map((item) => wordsFor(item));
  }

  /** In front of you, or as near as keeps the whole view of it inside the room. */
  #bagSpot(): Vector3 {
    const { x, z, distance } = this.#frame;
    const room = this.world.plan.rooms[this.#roomNow()];
    const { x0, x1, z0, z1 } = room ?? { x0: -99, x1: 99, z0: -99, z1: 99 };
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
    if (this.#mode !== 'walk' || this.#climb || (this.hands.item && !this.#weapon)) return;
    if (this.store.get(id).locked) {
      this.#prise(id);
      return;
    }
    this.#stopLive();
    const item = this.store.get(id);
    const { model, variations } = typeOf(item.type);
    const look = variations[item.variation]!.look;
    const key = `${model}/${look}`;
    let unit = this.#units.get(key);
    if (!unit) this.#units.set(key, (unit = UNITS[model]!(look)));
    unit.lights?.(this.journey.works.working(id));
    this.front.add(unit.group);
    standIn(unit.group, this.world, id);
    // Somebody might have left it open.
    const left = unit.bays.map((bay, i) => (behind(bay) ? 0 : (item.ajar?.[i] ?? 0)));
    this.#live = { id, unit, left, ajar: [...left], searched: new Set(), swung: uneased(ajarOf(unit, item.ajar ?? [])), wait: 0, check: 0.3, limits: this.#limits(unit, id) };
    this.rummage.fill(unit, (index) => drawerOf(id, index));
    const blocker = this.#cramped(unit);
    if (blocker) {
      this.#blockedBy(blocker);
      this.#stopLive();
      return;
    }
    this.#slideDrawers();
    this.view.hide(id, true);
    if (item.ajar) this.store.leave(id, null);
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
      // Flat against whatever it is, so a shelf can still come out past it.
      return beside ? Math.PI / 2 : Infinity;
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
    this.sound.drawer();
    this.danger.noise(this.#at, NOISE_METRES.openDrawer);
    if (hasLid(live.unit)) this.#clearLid(live);
  }
  #opened = 0;

  #blockedBy(blocker: string): void {
    if (blocker === LOCKED) {
      this.#buttons.tell('It’s locked');
      return;
    }
    this.#buttons.tell(blocker === 'wall' ? 'There isn’t room to open it' : `In the way: ${wordsFor(this.store.get(blocker))}`);
  }

  /** Whatever leaves no room to crouch in front of something, or stops all of it opening. */
  #cramped(unit: Unit): string | null {
    if (!hasLid(unit)) {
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

  /** Furniture or a wall that a drawer or door would run into, or furniture standing on a lid. Small things get pushed aside. */
  #inTheWay(unit: Unit, index: number): string | null {
    const { group, width, height, depth, leaves } = unit;
    const { x: middle, floor, travel } = unit.bays[index]!;
    if (hasLid(unit)) return this.world.onLid(this.#live!.id).find((id) => typeOf(this.store.get(id).type).kind === 'furniture') ?? null;
    const out = new Vector3(0, 0, 1).applyQuaternion(group.quaternion);
    const skip = ({ id }: { id: string | null }) =>
      id !== null && (id === this.#live?.id || typeOf(this.store.get(id).type).kind !== 'furniture');
    const look = (x: number, y: number, reach: number) => this.world.solids.ray(group.localToWorld(new Vector3(x, y, depth + 0.02)), out, reach, skip);
    for (const x of travel ? [-0.28, 0, 0.28] : []) {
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

  /** Opening a lid knocks whatever's on it onto the floor, off the nearest side with room, and clear of the backpack. */
  #clearLid(live: Live): void {
    const { world } = this;
    const on = world.onLid(live.id).filter((id) => !world.isMoving(id));
    if (!on.length) return;
    const { group, width, depth, height } = live.unit;
    const beside = this.#frame.beside;
    const sides = [
      { way: new Vector3(-1, 0, 0), edge: width / 2, cost: 0 },
      { way: new Vector3(1, 0, 0), edge: width / 2, cost: beside ? 0.5 : 0 },
      { way: new Vector3(0, 0, 1), edge: depth, cost: beside ? 0.1 : 0.5 },
    ].map((side) => {
      const from = group.localToWorld(new Vector3(0, height + 0.12, depth / 2));
      const out = side.way.clone().applyQuaternion(group.quaternion);
      const room = world.solids.ray(from, out, side.edge + 0.45, ({ id }) => id !== null && (id === live.id || on.includes(id)));
      return { ...side, out, cost: side.cost + (room ? 5 : 0) };
    });
    this.#guard();
    for (const id of on) {
      const { low, high } = world.boxOf(id);
      const at = group.worldToLocal(low.clone().add(high).multiplyScalar(0.5));
      const radius = Math.hypot(high.x - low.x, high.z - low.z) / 2;
      const far = ({ way, edge }: { way: Vector3; edge: number }) => edge - at.x * way.x - at.z * way.z;
      const side = sides.reduce((best, next) => (far(next) + next.cost < far(best) + best.cost ? next : best));
      const stray = () => Math.random() * 2 - 1;
      // Up off the lid, and over the edge before it comes down again.
      const speed = MathUtils.clamp((far(side) + radius + 0.04) / DRAWER.knockSeconds, 0.9, 3.2);
      // The air slows cloth down a lot more.
      const push = world.loose.has(id) ? 1.9 : 1;
      const velocity = side.out.clone().multiplyScalar(speed * push).setY((DRAWER.knockSeconds * 9.81 * Math.sqrt(push)) / 2 + Math.random() * 0.2);
      const spin = new Vector3(0, 1, 0).cross(side.out).multiplyScalar(5).add(new Vector3(stray(), stray() * 2, stray()));
      world.knock(id, velocity, spin);
    }
    if (!live.swung) live.wait = DRAWER.knockSeconds * 0.45;
  }

  #stopLive(): void {
    if (!this.#live) return;
    if (this.rummage.stage.visible) this.rummage.shut();
    this.rummage.clear();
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
      this.#bagIn = towards(this.#bagIn, this.#searching ? 1 : 0, seconds * (inside ? 1 : 0.7));
      const bag = MathUtils.clamp((this.#bagIn - (inside ? 0.3 : 0)) / (inside ? 0.7 : 1), 0, 1);
      rummage.slide(Math.max(ease(this.#pull), 0.02), ease(bag));
      if (this.#bagIn === 0 && this.#pull === 0 && !inside) {
        rummage.shut();
        world.unguard();
        this.light.borrow(null);
        this.view.shadowsStale = true;
      }
    }
    this.#vanIn = towards(this.#vanIn, this.#mode === 'van' ? 1 : 0, this.#mode === 'van' ? STOW.openSeconds : STOW.closeSeconds);
    const live = this.#live;
    if (!live) return;
    const share = 1 - Math.exp(-14 * dt);
    live.ajar.forEach((was, i) => {
      const goal = this.#mode === 'walk' ? 0 : this.#pressed === i ? DRAWER.ajar + 0.02 : live.searched.has(i) ? DRAWER.ajar : live.left[i]!;
      live.ajar[i] = was + (goal - was) * share;
    });
    const wide = this.#mode === 'front' || this.#mode === 'drawer' ? 1 : 0;
    const was = live.swung;
    live.wait = Math.max(0, live.wait - dt);
    // Cloth can catch on the edge, so see that it really has gone.
    if (this.#mode === 'drawer' && hasLid(live.unit) && (live.check -= dt) < 0) {
      live.check = 0.3;
      this.#clearLid(live);
    }
    if (!live.wait) live.swung = towards(was, wide, wide ? DRAWER.swingSeconds : DRAWER.closeSeconds);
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

  /** Makes the open drawer and the backpack solid, so things fall past them. */
  #guard(): void {
    const { stage, blocks } = this.rummage;
    if (!this.world.solids.guarded) this.world.guard(blocks, stage.getWorldPosition(new Vector3()), stage.getWorldQuaternion(new Quaternion()));
  }

  /** Something has been tossed over the edge of the drawer: it goes on the floor, wherever it lands. */
  #thrown({ id, at, turn, velocity, points }: Thrown): void {
    const { world } = this;
    const { type } = this.store.get(id);
    this.#guard();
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
    this.#heldRoom = this.#roomNow();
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

  /** Whether you're getting about, one way or another. */
  get #byThumbs(): boolean {
    return this.#mode === 'walk' || this.#mode === 'drive';
  }

  #listen(): void {
    const { canvas } = this;
    const { signal } = this.#gone;
    const on = <K extends keyof HTMLElementEventMap>(name: K, heard: (event: HTMLElementEventMap[K]) => void) => canvas.addEventListener(name, heard, { signal, passive: false });
    on('pointerdown', (event) => {
      if (this.#dying !== null || this.#mode === 'last') return;
      canvas.setPointerCapture(event.pointerId);
      const { pointerId, clientX, clientY } = event;
      if (this.#byThumbs) this.#thumbs.down(pointerId, clientX, clientY, canvas.clientWidth);
      else if (this.#mode === 'front') this.#pressed = this.#drawerAt(clientX, clientY);
      else if (!this.ready) return;
      else if (this.#mode === 'van') this.stow.down(pointerId, clientX, clientY);
      else if (this.#mode === 'darts') this.#darts!.game.down(pointerId, clientX, clientY, event.timeStamp);
      else if (this.#searching) this.rummage.down(pointerId, clientX, clientY);
    });
    on('pointermove', (event) => {
      const { pointerId, clientX, clientY } = event;
      if (this.#byThumbs) this.#thumbs.move(pointerId, clientX, clientY);
      else if (this.#mode === 'van') this.stow.move(pointerId, clientX, clientY);
      else if (this.#mode === 'darts') this.#darts!.game.move(pointerId, clientX, clientY, event.timeStamp);
      else if (this.#mode === 'front') {
        if (this.#pressed !== null) this.#pressed = this.#drawerAt(clientX, clientY);
      } else {
        const dt = Math.min((event.timeStamp - this.#lastMove) / 1000, 0.1);
        this.#lastMove = event.timeStamp;
        this.rummage.move(pointerId, clientX, clientY, dt);
      }
    });
    on('pointerup', (event) => {
      if (this.#byThumbs) this.#thumbs.up(event.pointerId);
      else if (this.#mode === 'van') this.stow.up(event.pointerId);
      else if (this.#mode === 'darts') this.#darts!.game.up(event.pointerId, canvas.clientWidth, canvas.clientHeight, this.camera, event.timeStamp);
      else if (this.#mode === 'front') {
        const drawer = this.#pressed;
        this.#pressed = null;
        if (drawer !== null) this.openDrawer(drawer);
      } else this.rummage.up(event.pointerId);
    });
    on('pointercancel', () => this.interrupt());
    // Safari would otherwise treat a thumb near the edge as going back a page.
    on('touchstart', (event) => event.preventDefault());
    on('contextmenu', (event) => event.preventDefault());
    document.addEventListener('visibilitychange', () => this.interrupt(), { signal });
    window.addEventListener('blur', () => this.interrupt(), { signal });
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
    // With one of them in your face, a tap is a thumb being moved.
    if (this.#mode !== 'walk' || !this.ready || this.#dying !== null || this.#climb || this.danger.close) return;
    const { clientWidth, clientHeight } = this.canvas;
    const hit = this.hands.item && !this.#weapon ? null : pick(this.world, this.camera, px, py, clientWidth, clientHeight);
    const van = hit ? null : this.#vanOn(this.#rayAt(px, py).direction);
    if (van) {
      if (van === 'back') this.openVan();
      else this.#getIn();
      return;
    }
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
    if (!typeOf(type).drawers || location.place !== 'world' || location.wall) return false;
    // Lying on its back or its side, its drawers can't be opened.
    return new Vector3(0, 1, 0).applyQuaternion(new Quaternion(...location.turn)).y > 0.97;
  }

  // Moving ------------------------------------------------------------------------------

  /** Held by one of them: you aren't going anywhere, and you can't look away. */
  #struggle(dt: number, from: Zombie): void {
    this.#thumbs.takeTurn();
    this.#speed.x = this.#speed.z = this.#pace = 0;
    const yaw = Math.atan2(-(from.x - this.#at.x), -(from.z - this.#at.z));
    this.#yaw += Math.atan2(Math.sin(yaw - this.#yaw), Math.cos(yaw - this.#yaw)) * (1 - Math.exp(-11 * dt));
    this.#pitch = MathUtils.damp(this.#pitch, -0.22, 9, dt);
    this.#bob = MathUtils.damp(this.#bob, 0, 8, dt);
  }

  /** Bringing your foot down on one: you step up to it, looking at what you're doing. */
  #tread(dt: number, on: { readonly x: number; readonly z: number }): void {
    const { x, y, z } = this.#at;
    const away = Math.hypot(on.x - x, on.z - z);
    const turn = Math.atan2(x - on.x, z - on.z) - this.#yaw;
    if (away > 0.15) this.#yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-12 * dt));
    const go = Math.min(Math.max(away - FIGHT.stompFrom, 0), FIGHT.stompSteps * dt) / Math.max(away, 0.01);
    this.#speed.x = this.#speed.z = 0;
    const ground = this.world.groundAt(y);
    const wanted = this.danger.horde.pushOut({ x: x + (on.x - x) * go, z: z + (on.z - z) * go, y }, BODY.radius);
    Object.assign(this.#at, walkTo(ground, x, z, wanted.x, wanted.z, BODY.radius));
    this.#at.y = floorAt(ground, this.#at.x, this.#at.z);
    this.#pace = 0;
  }

  #turnBy(turn: { readonly x: number; readonly y: number }): void {
    this.#yaw -= turn.x * TOUCH.lookRadiansPerPixel;
    this.#pitch = MathUtils.clamp(this.#pitch - turn.y * TOUCH.lookRadiansPerPixel, -1.35, 1.2);
  }

  #walk(dt: number): void {
    const { breath, grip, treading } = this.danger;
    this.#treads = MathUtils.damp(this.#treads, treading ? 1 : 0, treading ? 13 : 5, dt);
    if (grip) {
      this.#struggle(dt, grip.zombie);
      return;
    }
    const turn = this.#thumbs.takeTurn();
    if (this.#climb) {
      this.#pace = 0;
      if (this.#climb.window === null) this.#turnBy(turn);
      this.#stepClimb(dt, this.#climb);
      return;
    }
    if (treading) {
      this.#tread(dt, treading);
      return;
    }
    this.#turnBy(turn);

    const { stick } = this.#thumbs;
    const { item } = this.hands;
    const load = item && !packable(item.type) ? this.#load(item) : null;
    const { walk, run, feels } = load ?? { walk: BODY.walkSpeed, run: BODY.runSpeed, feels: 0 };
    const running = this.#thumbs.running && !breath.spent && run > walk;
    const pace = (running ? run : walk) * (breath.spent ? FIGHT.stagger : 1);
    const sin = Math.sin(this.#yaw);
    const cos = Math.cos(this.#yaw);
    const wantX = (stick.x * cos - stick.y * sin) * pace;
    const wantZ = (-stick.x * sin - stick.y * cos) * pace;
    // Run straight at a garden wall and you go over it.
    if (running && !load && stick.y > 0.5 && this.#vault({ x: wantX, z: wantZ }, VAULT.from, VAULT.running)) return;
    // Heavy things take some getting going, and some stopping.
    const share = 1 - Math.exp((-11 * dt) / (1 + feels / 50));
    this.#speed.x += (wantX - this.#speed.x) * share;
    this.#speed.z += (wantZ - this.#speed.z) * share;

    // Opening a door towards you means stepping back from it.
    Object.assign(this.#speed, this.world.doors.stepBack(this.#at));

    const { x, y, z } = this.#at;
    const ground = this.world.groundAt(y);
    const wanted = this.danger.horde.pushOut({ x: x + this.#speed.x * dt, z: z + this.#speed.z * dt, y }, BODY.radius);
    Object.assign(this.#at, walkTo(ground, x, z, wanted.x, wanted.z, BODY.radius));
    if (item && typeOf(item.type).wide && this.#roomNow() !== this.#heldRoom && roomUnder(this.world.plan, { x, y, z }) === this.#heldRoom) {
      Object.assign(this.#at, { x, z });
      if (this.#grumbled <= 0) {
        this.#grumbled = 3.5;
        this.#buttons.tell('It won’t go through there in one piece');
      }
    }
    const { left, right, far, pavement } = linesOf(this.world.plan);
    const past = Math.min(this.#at.x - left, right - this.#at.x);
    // The road goes on, but not for anyone on foot.
    if (this.world.site === 'street' && past < 0.25 + BODY.radius + 0.02 && this.#at.z > far && this.#at.z < pavement && Math.abs(wantX) > 0.5 && wantX > 0 === this.#at.x > (left + right) / 2 && this.#grumbled <= 0) {
      this.#grumbled = 3.5;
      this.#buttons.tell('Too far to go on foot');
    }
    const gone = Math.hypot(this.#at.x - x, this.#at.z - z);
    const speed = (this.#pace = dt > 0 ? gone / dt : 0);
    // There's nothing to run from at home.
    if (running && speed > BODY.walkSpeed && this.world.site === 'street') breath.spend(FIGHT.run * (1 + feels / LOAD.tires) * this.store.wears('running') * dt);
    const steps = Math.floor(this.#stride / Math.PI);
    this.#stride += gone * (running ? 3.6 : 4.4);
    if (Math.floor(this.#stride / Math.PI) !== steps) {
      const weight = item && load ? this.store.weightOf(item.id) : null;
      const shod = this.store.wears('steps');
      this.sound.step(running, this.world.site === 'home' ? feels : (weight ?? 0), shod, this.store.wearing('head')?.type === 'divingHelmet' ? 'helmet' : this.store.wearing('feet')?.type === 'flippers' ? 'flippers' : null);
      this.danger.noise(this.#at, stepNoise(speed, running, weight, shod), 0.07);
    }
    const bounce = Math.min(speed / BODY.walkSpeed, 1.7) * BODY.bobHeight;
    this.#bob += (bounce - this.#bob) * (1 - Math.exp(-8 * dt));
    this.#at.y = floorAt(ground, this.#at.x, this.#at.z);
    this.#height += (this.#at.y - this.#height) * (1 - Math.exp(-(storeyOf(y) || this.#at.y > 0.2 ? 16 : 9) * dt));
    this.world.solids.stand(this.#at.x, this.#height, this.#at.z);
  }

  #aim(): Aim {
    // From where you are. The camera might still be on its way back to you, from up above the van.
    const { at, turn } = this.#goal();
    return {
      eye: at,
      way: new Vector3(0, 0, -1).applyQuaternion(turn),
      yaw: this.#yaw,
      reach: BODY.placeReach,
      within: this.hands.item && typeOf(this.hands.item.type).wide ? (this.world.plan.rooms[this.#heldRoom] ?? null) : null,
    };
  }

  /** Which part of the van is the first thing that way, if it's near enough to use. */
  #vanOn(way: Vector3): 'back' | 'cab' | null {
    const from = this.camera.position;
    const hit = this.world.solids.ray(from, way, STOW.reach);
    if (hit?.kind !== 'van') return null;
    const part = partOf(this.ride.pose, from.x + way.x * hit.away, from.z + way.z * hit.away);
    return part === 'side' ? null : part;
  }

  /** Works out what you're looking at, for the buttons. */
  #look(dt: number): void {
    if (this.#work || this.#climb || this.#dying !== null) return;
    this.#atVan = this.#chosen ? null : this.#vanOn(this.camera.getWorldDirection(new Vector3()));
    this.#offered = null;
    if (this.#atVan === 'back' && !this.ride.opened) {
      this.ride.opened = true;
      this.sound.cabDoor(true);
      this.danger.noise(this.#at, NOISE_METRES.vanDoors);
    }
    const held = this.hands.item;
    if (held && !this.#weapon) {
      this.#chosen = null;
      const { handling } = this.powered;
      this.#sinceLook += dt;
      if (this.#sinceLook >= 0.07) {
        this.#sinceLook = 0;
        const { clientWidth, clientHeight } = this.canvas;
        const hit = this.#atVan === 'back' ? null : pick(this.world, this.camera, clientWidth / 2, clientHeight / 2, clientWidth, clientHeight);
        this.#aimAt(hit && !this.world.isMoving(hit.id) && handling.with(hit.id, held) ? hit.id : null);
        this.#tank = this.#target || !typeOf(held.type).holds?.fuel ? null : this.#tankAhead();
        this.#basin = this.#target || !isVessel(held.type) ? null : this.#basinAhead();
        this.#gap = this.#atVan || this.world.doors.obliging ? null : this.#doorAhead();
      }
      if (this.#target && this.store.has(this.#target)) this.#offered = handling.with(this.#target, held);
      else if (this.#tank !== null) this.#offered = handling.tank(this.#tank, held);
      else if (this.#basin !== null) this.#offered = handling.basin(this.#basin, held);
      else if (this.#atVan === 'cab') {
        const main = handling.cooling(held, this.ride.driver.worn);
        if (main) this.#offered = { main, tip: null };
      }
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
    const found = hit && !this.world.isMoving(hit.id) ? hit.id : null;
    // Looking into a sink isn't looking at the cupboard it's in.
    this.#basin = this.danger.chased || (found && !typeOf(this.store.get(found).type).fixed) ? null : this.#basinAhead();
    this.#aimAt(this.#basin === null ? found : null);
    // With one on its way, the door matters more than what's in front of it, or what you can see past it.
    if (this.#target && this.danger.chased && this.#doorAhead()) this.#aimAt(null);
    this.#gap = this.#target || this.#basin !== null ? null : this.#gapAhead();
    this.#tank = this.#target || this.#gap || this.#weapon ? null : this.#tankAhead();
  }

  /** A door, a garden wall or a window, if there's anything to be done about it. */
  #gapAhead(): Gap | null {
    const { windows, solids } = this.world;
    const way = this.camera.getWorldDirection(new Vector3());
    const hit = solids.ray(this.camera.position, way, BODY.reach);
    const door = this.#doorAhead();
    if (door) return this.#gapWords(door).main ? door : null;
    if (this.world.overWall(this.#at, this.#ahead, VAULT.reach)) return { kind: 'wall', index: 0 };
    const tall = this.world.overFence(this.#at, this.#ahead);
    if (tall) return { kind: 'fence', index: Number(tall.fence.kind === 'wall') };
    const window = windows.at(this.camera.position, way, BODY.reach);
    // Whatever's in front of it is what you're looking at.
    if (!window || (hit && hit.away < window.away - 0.3)) return null;
    const here = this.#roomNow();
    const { room, out, along, x, z } = windows.plans[window.index]!;
    const outdoors = ((along === 'x' ? this.#at.z - z : this.#at.x - x) * out) > 0;
    if (here >= 0 ? here !== room : !outdoors) return null;
    const gap: Gap = { kind: 'window', index: window.index };
    return this.#gapWords(gap).main ? gap : null;
  }

  /**
   * The door you're facing, open or shut, with nothing between you and it. You can look anywhere up or down it, as
   * nobody running for a door looks at the handle. An open one can be shut without finding where it's swung to.
   */
  #doorAhead(): Gap | null {
    const { doors, solids } = this.world;
    const eye = this.camera.position;
    const { x, z } = this.#ahead;
    const ways: readonly (readonly [Vector3, Vector3])[] = [
      [eye, this.camera.getWorldDirection(new Vector3())],
      [new Vector3(this.#at.x, this.#height + DOORS.handle, this.#at.z), new Vector3(x, 0, z)],
    ];
    for (const [from, way] of ways) {
      const hit = solids.ray(from, way, BODY.reach);
      const index = hit?.prop ? doors.indexOf(hit.prop) : -1;
      if (index >= 0) return doors.isBroken(index) ? null : { kind: 'door', index };
      const ahead = doors.framed(from, way, BODY.reach);
      if (ahead && !(hit && hit.away < ahead.away - 0.1)) return { kind: 'door', index: ahead.index };
    }
    return null;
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

  /** What's on your belt, and the way to what you're wearing. Neither gets in the way of anything else. */
  #sayBelt(): void {
    const about = this.#mode === 'walk' && this.ready && this.#dying === null && !this.#climb && !this.danger.grip && !this.#work;
    document.body.classList.toggle('helmet', this.#inHelmet && this.#byThumbs);
    const belt = about ? beltOf(this.store) : null;
    const { item } = this.hands;
    const name = belt?.has ? nameOf(this.store.get(belt.has).type, this.store.get(belt.has).variation).name : null;
    this.#buttons.about(about, name ?? (item && belt?.spotFor(item) && typeOf(item.type).weapon ? 'Put away' : null));
  }

  #say(): void {
    const { hands } = this;
    this.#sayBelt();
    if (this.#dying !== null || this.ride.off) {
      this.#buttons.progress(null);
      this.#buttons.zone(null, false);
      this.#buttons.show({});
      return;
    }
    const work = this.#work;
    this.#buttons.progress(work ? work.done / work.seconds : null);
    const free = this.#mode === 'van' && !this.store.inHands();
    const zone = this.#overOut === null ? null : this.#mode === 'drawer' ? 'Floor' : free ? 'Carry' : null;
    this.#buttons.zone(zone, this.#overOut === true);
    if (this.#searching) {
      const named = (this.#touched && this.store.has(this.#touched) && this.store.get(this.#touched)) || (this.#mode === 'bag' ? this.store.inHands() : null);
      // Said before you've done it, rather than after.
      const words = named ? [wordsFor(named), saysOf(this.store, named), wouldSpill(named) ? 'It’ll spill in here' : ''].filter(Boolean).join('. ') : null;
      this.#buttons.show({ close: zone ? null : 'Close', words, use: zone ? null : (this.#useOf(named) ?? this.#wearable(named)) });
      return;
    }
    // That has a page to itself.
    if (this.#mode === 'worn') {
      this.#buttons.show({});
      return;
    }
    if (this.#mode === 'van') {
      const named = this.#touched && this.store.has(this.#touched) ? this.store.get(this.#touched) : this.store.inHands();
      const { going, offers } = this.stow;
      const [load, fill] = zone ? [] : going ? [going === 'van' && 'Stop', going === 'backpack' && 'Stop'] : [offers.van && 'Load van', offers.backpack && 'Fill bag'];
      this.#buttons.show({ close: zone ? null : 'Close', words: named ? wordsFor(named) : 'Van', load: load || null, fill: fill || null });
      return;
    }
    this.#pads.show(this.#mode === 'play' && this.ready);
    if (this.#mode === 'play') {
      this.#buttons.show({ close: 'Stop' });
      return;
    }
    if (this.#mode === 'darts') {
      this.#buttons.show({ close: 'Stop', main: this.#darts!.game.out ? 'Play again' : undefined });
      return;
    }
    if (this.#mode === 'leave') {
      this.#buttons.show({ words: this.#farewell, main: 'Drive home', big: true, other: 'Stay' });
      return;
    }
    // Nothing else matters just now.
    const weapon = this.#weapon;
    if (this.#climb) {
      if (this.#climb.window !== null || this.#climb.tall) this.#buttons.show({});
      return;
    }
    const { grip } = this.danger;
    this.#buttons.struggle(this.#mode === 'walk' && grip ? grip.struggle : null);
    if (this.#mode === 'walk' && grip) {
      this.#buttons.progress(null);
      this.#buttons.show({ first: this.danger.move });
      return;
    }
    // Whatever's near, everything you could do before you can still do.
    const fight = this.#mode === 'walk' && this.#facing ? { first: this.danger.move, second: this.danger.other } : {};
    if (work) {
      this.#buttons.show({ label: typeof work.words === 'string' ? work.words : work.words(), main: 'Stop', ...fight });
      return;
    }
    if (this.#mode === 'drive') {
      const words = this.#wheelWords();
      this.#buttons.show({ ...words, big: true, label: words.main && this.#tankWords('van') });
      return;
    }
    if (this.#mode === 'front') {
      this.#buttons.show({ close: 'Step back', words: this.#live!.unit.words });
      return;
    }
    if (hands.item && !weapon) {
      const small = packable(hands.item.type);
      const urgent = this.#mode === 'walk' && this.danger.chased;
      if (this.#atVan === 'back') {
        this.#buttons.show({ label: wordsFor(hands.item), main: 'Load', big: true, urgent, bag: small ? 'Pack' : null });
        return;
      }
      const offered = this.#offered;
      if (offered?.main || offered?.tip) {
        // What you're holding, and what it would go into.
        const onto = this.#ontoWords;
        const { fuel, water } = typeOf(hands.item.type).holds ?? {};
        this.#buttons.show({
          label: fuel || water ? `${wordsFor(hands.item)}, ${onto}` : onto,
          main: offered.main?.says ?? hands.action,
          big: true,
          urgent,
          tip: offered.tip?.says ?? null,
          door: this.#doorWord,
          other: (offered.main && offered.main.deed.does !== 'heat' ? null : this.#useOf(hands.item)) ?? (offered.main ? hands.action : null),
          bag: small ? 'Pack' : null,
        });
        return;
      }
      this.#buttons.show({
        label: this.#tank === null ? this.#labelFor(hands.item.id) : `${wordsFor(hands.item)}, ${this.#tankWords(this.#tank)}`,
        main: hands.action,
        big: true,
        urgent,
        door: this.#doorWord,
        turn: true,
        tip: this.#poursOut(hands.item) ? 'Pour out' : hands.tipLabel,
        other: this.#useOf(hands.item) ?? this.#wearable(hands.item) ?? this.#heldUse(hands.item)?.says ?? null,
        bag: small ? 'Pack' : null,
      });
      return;
    }
    const bag = weapon ? 'Pack' : 'Backpack';
    if (this.#atVan && !this.#target) {
      const mends = this.#atVan === 'cab' && this.journey.battered >= 0.1 && !this.danger.chased;
      this.#buttons.show({ label: this.#vanWords, main: this.#atVan === 'back' ? 'Open' : 'Get in', other: mends ? 'Mend' : null, bag, ...fight });
      return;
    }
    const target = this.#target && this.store.has(this.#target) ? this.store.get(this.#target) : null;
    const furniture = !!target && !packable(target.type);
    const opens = !!target && this.#searchable(target.id);
    const fixed = !!target && !!typeOf(target.type).fixed;
    const lift = target && typeOf(target.type).wide ? 'Shift' : 'Carry';
    const wired = !!target && this.#wiredIn(target.id);
    const bed = !!target && this.#bed(target.id);
    if (!target && this.#basin !== null) {
      const { handling } = this.powered;
      const drink = handling.basin(this.#basin, null)?.main?.says ?? null;
      this.#buttons.show({ label: handling.basinWords(this.#basin), ...(weapon ? { main: 'Put down', other: drink } : { main: drink }), bag, ...fight });
      return;
    }
    if (!target && this.#gap) {
      this.#buttons.show({ ...this.#gapWords(this.#gap), bag, ...fight });
      return;
    }
    if (weapon && !(target && (opens || wired || bed))) {
      this.#buttons.show({ label: wordsFor(hands.item!), main: 'Put down', other: this.#useOf(target), bag, ...fight });
      return;
    }
    if (!target && this.#tank !== null) {
      this.#buttons.show({ label: this.#tankWords(this.#tank), main: this.powered.handling.tank(this.#tank, null).main?.says ?? null, bag, ...fight });
      return;
    }
    const offers = target ? this.#offersFor(target.id) : {};
    const take = target && (bed ? 'Sleep' : opens ? (target.locked && this.#carries('crowbar') ? 'Lever open' : 'Open') : fixed ? null : wired ? 'Disconnect' : furniture ? lift : 'Take');
    this.#buttons.show({
      label: target && this.#labelFor(target.id),
      main: offers.main?.says ?? take,
      other: this.#wearable(target) ?? (offers.main ? take : !weapon && (bed || (opens && !fixed)) ? lift : (this.#useOf(target) ?? offers.other?.says ?? null)),
      tip: this.#wearable(target) && opens ? (weapon ? null : lift) : (offers.tip?.says ?? (target && this.#undoing(target.id))),
      bag,
      ...fight,
    });
  }

  // Looking -----------------------------------------------------------------------------

  /** What's left of the screen once the words, buttons, notch and home bar have had their share. */
  #insets(kind: 'bag' | 'drawer' | 'van') {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const safe = getComputedStyle(find('#safe'));
    const side = (name: 'Top' | 'Right' | 'Bottom' | 'Left') => parseFloat(safe[`padding${name}`]) || 0;
    const wide = width > height;
    return {
      top: side('Top') + (wide ? 52 : 58),
      bottom: side('Bottom') + (wide ? 8 : 76),
      left: side('Left') + (wide && kind !== 'bag' ? 78 : 6),
      right: side('Right') + 6,
    };
  }

  #measure(): Frame {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const kind = this.#mode === 'bag' ? 'bag' : 'drawer';
    const bag = this.store.wearing('bag')?.type;
    return frameFor(kind, width, height, this.#insets(kind), { grid: this.store.gridOf('backpack'), edges: BAG_EDGES[bag && isBag(bag) ? bag : 'rucksack'] });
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
    if (this.#mode === 'van') return { ...this.stow.pose(this.#vanFrame), fov: STOW_FOV };
    if (this.#mode === 'leave') return this.#leavingPose();
    if (this.#mode === 'drive') return this.#drivingPose();
    if (this.#mode === 'play') return this.#playingPose();
    if (this.#mode === 'darts') return this.#darts!.game.pose(camera.aspect);
    // Tall screens need a taller view, or the room turns into a slot.
    const tall = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    // Down on the floor, and over on your side.
    const over = this.#dying === null ? 0 : MathUtils.smoothstep(this.#dying, 0, 0.95) ** 1.7;
    const jolt = this.#jolt * this.#joltSide;
    // A blow comes back up your arms, and being held throws you about.
    const kick = this.#kick;
    const held = this.#held;
    const clock = performance.now() / 1000;
    const [rock, sway] = [Math.sin(clock * 13) * 0.6 + Math.sin(clock * 21.7) * 0.4, Math.sin(clock * 9.1)];
    // Ducking through a window, and leaning into it.
    const climb = this.#climb ? Math.sin(this.#climb.time * Math.PI) : 0;
    const through = this.#climb?.window === null ? 0 : climb;
    const vaults = climb - through;
    // Going over a fence, you look where your hands are, and then where you're going to come down.
    const looks = this.#climb?.tall ? MathUtils.smoothstep(this.#climb.time, 0.1, 0.5) * (1 - MathUtils.smoothstep(this.#climb.time, 0.72, 1)) * 0.5 : 0;
    const pitch = MathUtils.lerp(MathUtils.lerp(this.#pitch, 0.1, over), Math.min(this.#pitch, -1), this.#treads * (1 - over)) - Math.abs(jolt) * 0.09 - kick * 0.045 + held * rock * 0.02 - vaults * 0.16 - looks;
    const roll = Math.sin(this.#stride) * this.#bob * 0.12 + jolt * 0.16 + over * 1.25 * this.#joltSide - kick * this.#kickSide * 0.03 + held * sway * 0.045 + through * 0.16 - vaults * 0.07;
    return {
      at: new Vector3(
        this.#at.x + held * sway * 0.018 * Math.cos(this.#yaw),
        this.#height + MathUtils.lerp(BODY.eyeHeight, 0.16, over) + Math.sin(this.#stride * 2) * this.#bob - Math.abs(jolt) * 0.05 - this.#treads * 0.05 - held * (0.04 - rock * 0.012) - through * 0.08,
        this.#at.z - held * sway * 0.018 * Math.sin(this.#yaw),
      ),
      turn: new Quaternion().setFromEuler(camera.rotation.clone().set(pitch, this.#yaw + jolt * 0.07 + kick * this.#kickSide * 0.035, roll, 'YXZ')),
      fov: MathUtils.lerp(RENDER.fovLandscape, RENDER.fovPortrait, tall) * (1 - held * 0.07),
    };
  }

  /** At the wheel, and thrown about with it. */
  #drivingPose(): Pose {
    const over = this.#dying === null ? 0 : MathUtils.smoothstep(this.#dying, 0, 0.95) ** 1.7;
    const { at, turn, fov } = this.ride.eyes(this.camera.aspect, over);
    const jolt = this.#jolt * this.#joltSide;
    turn.multiply(new Quaternion().setFromEuler(new Euler(-Math.abs(jolt) * 0.07 - this.#kick * 0.05, jolt * 0.05, jolt * 0.12, 'YXZ')));
    return { at, turn, fov };
  }

  /** The back of the van with everything in it, and then whatever's still lying about, from above. Back and forth, until you've decided. */
  #leavingPose(): Pose {
    this.#parting += this.#dt;
    if (this.#leftFrom) this.#leftFor += this.#dt;
    // You're left standing there as it goes.
    const pose = this.#leftFrom ?? this.ride.pose;
    const tall = this.camera.aspect < 1;
    const look = (at: Vector3, to: Vector3, fov: number): Pose => ({ at, turn: new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(at, to, new Vector3(0, 1, 0))), fov });
    const point = (across: number, along: number, y: number) => {
      const { x, z } = onVan(pose, across, along);
      return new Vector3(x, YARD.road + y, z);
    };
    const packed = tall ? look(point(0.5, 4.3, 2.9), point(0, -0.6, 1), 66) : look(point(1.1, 3.6, 2.3), point(0, -0.7, 1.05), 46);
    const heap = this.#heap;
    if (!heap) return packed;
    // Seen from the side away from the house, so that it isn't in the way.
    const house = this.world.plan.houses.reduce((best, next) => (Math.abs((next.outer.x0 + next.outer.x1) / 2 - heap.x) < Math.abs((best.outer.x0 + best.outer.x1) / 2 - heap.x) ? next : best));
    const side = heap.z > (house.outer.z0 + house.outer.z1) / 2 ? 1 : -1;
    const left = look(new Vector3(heap.x, heap.y + 5.6, heap.z + side * 3.4), heap, tall ? 62 : 48);
    const { stays, glides } = LEAVING;
    const round = this.#parting % ((stays + glides) * 2);
    const t = (MathUtils.smootherstep(round, stays, stays + glides) - MathUtils.smootherstep(round, stays * 2 + glides, (stays + glides) * 2)) * (1 - MathUtils.smootherstep(this.#leftFor, 0, 0.6));
    return { at: packed.at.lerp(left.at, t), turn: packed.turn.slerp(left.turn, t), fov: MathUtils.lerp(packed.fov, left.fov, t) };
  }

  /** The middle of the biggest lot of things you're leaving outside, or null if there's nothing. */
  get #heap(): Vector3 | null {
    const all = this.#left.map(({ id }) => {
      const { low, high } = this.world.boxOf(id);
      return low.clone().add(high).multiplyScalar(0.5);
    });
    let best: Vector3[] = [];
    for (const one of all) {
      const near = all.filter((other) => other.distanceTo(one) < 3);
      if (near.length > best.length) best = near;
    }
    return best.length ? best.reduce((sum, at) => sum.add(at), new Vector3()).divideScalar(best.length) : null;
  }

  /** What's about to be lost, in a few words. */
  get #farewell(): string {
    const left = this.leftOutside;
    if (!left.length) return 'Nothing left outside';
    const shown = left.slice(0, left.length > 5 ? 4 : 5).join(', ');
    return `Leaving behind: ${shown}${left.length > 5 ? `, and ${left.length - 4} more` : ''}`;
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
    const glide = this.#glide;
    if (glide) {
      glide.left -= this.#dt / 0.3;
      if (glide.left <= 0 || !this.#searching) this.#glide = null;
      else {
        const left = ease(glide.left);
        goal.at.lerp(glide.from.at, left);
        goal.turn.slerp(glide.from.turn, left);
      }
    }
    const t = ease(this.#blend);
    camera.position.lerpVectors(this.#from.at, goal.at, t);
    camera.quaternion.slerpQuaternions(this.#from.turn, goal.turn, t);
    camera.fov = MathUtils.lerp(this.#from.fov, goal.fov, t);
    // Looking down into something, whatever is higher up in the room is cut away.
    const cut = this.#searching ? this.#frame.distance - 0.3 : this.#mode === 'van' ? this.#vanFrame.distance - STOW.cut : 0.05;
    camera.near = MathUtils.lerp(0.05, Math.max(cut, 0.05), Math.max(t * 2 - 1, 0));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.house.ceilings.forEach((ceiling, i) => (ceiling.visible = camera.position.y < (this.world.plan.rooms[i]!.y ?? 0) + highOf(this.world.plan.rooms[i]!) - 0.06));
    this.house.dome.position.set(camera.position.x, 0, camera.position.z);
    this.#lamp();
  }

  get #open(): boolean {
    return this.rummage.opened !== null;
  }

  /** How high the floor you're on is. */
  get #level(): number {
    return storeyOf(this.#at.y) * STOREY;
  }

  /**
   * Whether to draw the drawer and backpack again on top of the room, so that nothing
   * standing nearby can cover them.
   */
  drawOnTop(draw: () => void): void {
    if (!this.lookingDown) return;
    // A cupboard's own sides go up past the camera too.
    this.camera.near = this.#inCupboard ? Math.max(this.#frame.distance - 0.14, 0.05) : 0.05;
    this.camera.updateProjectionMatrix();
    // Open doors and lids stand up past the camera, so they're cut away with the walls.
    const leaves = this.#live?.unit.leaves ?? [];
    for (const { pivot } of leaves) pivot.visible = false;
    draw();
    for (const { pivot } of leaves) pivot.visible = true;
  }

  // Light -------------------------------------------------------------------------------

  #roomOf(id: string): number {
    const { low, high } = this.world.boxOf(id);
    return roomAt(this.world.plan, (low.x + high.x) / 2, (low.z + high.z) / 2, (low.y + high.y) / 2);
  }

  #roomNow(): number {
    return roomUnder(this.world.plan, this.#at);
  }

  /** Borrows the room's daylight to light a drawer, or the van. */
  #lamp(): void {
    if (this.#vanIn > 0) {
      const { bay } = this.house.van;
      const { from, to, ...rest } = VAN_LIGHT;
      this.light.borrow({ from: bay.localToWorld(from.clone()), to: bay.localToWorld(to.clone()), ...rest }, ease(this.#vanIn));
      return;
    }
    const { stage } = this.rummage;
    const t = stage.visible ? Math.max(ease(this.#pull), this.#open ? 0 : ease(this.#bagIn)) : 0;
    if (t === 0) {
      this.light.borrow(null);
      this.#lightFrom = null;
      return;
    }
    const { bagX, bagZ } = this.#frame;
    const to = stage.localToWorld(new Vector3(bagX / 2, 0.05, bagZ / 2));
    if (this.#lightFrom === null) this.#lightFrom = this.#clearLight(stage, to);
    const from = stage.localToWorld(this.#drawerLight.from[this.#lightFrom]!.clone().add(new Vector3(bagX / 2, 0, bagZ / 2)));
    const shed = outhouseAt(this.world.plan, this.#at.x, this.#at.z, this.#at.y);
    if (this.#roomNow() >= 0) from.y = Math.min(from.y, this.#level + HEIGHT - 0.1);
    else if (shed) from.y = Math.min(from.y, YARD.ground + OUTHOUSES[shed].eaves - 0.06);
    const { strength, spread, near } = this.#drawerLight;
    this.light.borrow({ from, to, strength, spread, near }, t);
  }
  #lightFrom: number | null = null;

  /** Whether you're looking at the floor of a cupboard, with the worktop cut away above it. */
  get #inCupboard(): boolean {
    const { opened } = this.rummage;
    const unit = this.#live?.unit;
    return opened !== null && !!unit && !hasLid(unit) && unit.bays[opened]!.travel === 0;
  }

  get #drawerLight(): typeof DRAWER_LIGHT {
    return this.#inCupboard ? CUPBOARD_LIGHT : DRAWER_LIGHT;
  }

  #clearLight(stage: Object3D, middle: Vector3): number {
    const { from: places } = this.#drawerLight;
    const clear = places.findIndex((offset) => {
      const from = stage.localToWorld(offset.clone().add(new Vector3(this.#frame.bagX / 2, 0, this.#frame.bagZ / 2)));
      const way = middle.clone().sub(from);
      const far = way.length();
      return !this.world.solids.ray(from, way.divideScalar(far), far - 0.35);
    });
    return clear < 0 ? places.length - 1 : clear;
  }

  #lightRoom(dt: number): void {
    if ((this.#mode === 'walk' || this.ride.seated) && !this.rummage.stage.visible) this.#room = this.#roomNow();
    const { doors, windows } = this.world;
    this.light.step(dt, this.#room, this.world.plan.doors.map((_, i) => doors.isOpen(i)), windows.plans.map((_, i) => windows.drawn(i)), this.#at);

    // Each light's shadows mean drawing the whole house again, so do one light a frame, in turn.
    const { lights } = this.light;
    const { doors: hung, gates = null, van } = this.house;
    this.#swings.step([...hung, ...(gates ?? []), ...van.leaves, ...(this.#live?.unit.leaves.map(({ pivot }) => pivot) ?? [])], lights.length);
    if (this.view.shadowsStale) this.#shadowsDue = lights.length;
    this.view.shadowsStale = false;
    if (!this.#shadowsDue) return;
    this.#shadowsDue--;
    this.#nextShadow = (this.#nextShadow + 1) % lights.length;
    lights[this.#nextShadow]!.shadow.needsUpdate = true;
  }

  /** Draws only the rooms you could see into from here, through whatever's open. */
  #showRooms(): void {
    const { camera, house } = this;
    const { plan, doors, windows } = this.world;
    const { x, y, z } = camera.position;
    const sight = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const level = this.#level;
    const here = roomUnder(plan, { x, z, y: level });
    const { region } = this.light;
    const [first, last] = plan.houses[region]!.rooms;
    const seen = seenFrom({ plan, ways: this.#ways, windows: windows.plans, isOpen: (door) => doors.isOpen(door), drawn: (window) => windows.drawn(window) }, here, region, { x, z }, sight);
    this.#seen = seen;
    // Looking down from above the walls, every room in view has to be there.
    const over = y > level + (here < 0 ? HEIGHT : highOf(plan.rooms[here]!)) - 0.06;
    // Nothing upstairs, though, or its floor would be in the way.
    const beneath = (room: number) => over && here >= 0 && !level && isUpstairs(plan, room);
    const inRoom = (i: number) => {
      const { x0, x1, z0, z1, y: base = 0 } = plan.rooms[i]!;
      return pieceOf([x0 - 0.3, x1 + 0.3, base, base + highOf(plan.rooms[i]!), z0 - 0.3, z1 + 0.3], sight) !== null;
    };
    if (over) for (let i = first; i < last; i++) if (!beneath(i) && inRoom(i)) seen.set(i, ALL);
    const out = over || seen.has(-1);
    const shown = (room: number) => !beneath(room) && seen.has(room);
    house.rooms.forEach((room, i) => (room.visible = shown(i)));
    house.shells.forEach((shell, i) => {
      const [from, to] = plan.houses[i]!.rooms;
      shell.visible = out || [...seen.keys()].some((room) => room >= from && room < to);
    });
    house.outside.visible = out;
    house.van.seated(this.#inside);
    house.van.roof.visible = this.#vanIn < 0.35 && !this.#inside;
    // From out of doors there's no seeing the ones round the other side of a house.
    const faces = ({ along, x: ax, z: az }: { along: 'x' | 'z'; x: number; z: number }, towards: number) => over || (along === 'x' ? z - az : x - ax) * towards > -0.1;
    plan.doors.forEach((door, i) => {
      const way = this.#ways.find((each) => each.door === i);
      house.doors[i]!.visible = way ? shown(way.a) || shown(way.b) || (door.kind !== 'inside' && out && faces(door, -door.into)) : out;
    });
    house.windows.forEach((glass, i) => {
      const plan = windows.plans[i]!;
      const indoors = shown(plan.room);
      glass.show({ drawn: windows.drawn(i), open: windows.openness(i), broken: windows.isBroken(i), hurt: windows.hurtOf(i), shake: windows.shakeOf(i), seen: indoors, near: indoors || (out && (this.#inside || faces(plan, plan.out))) });
    });
    // Things are drawn where you can see them, and cast shadows in the house you're at.
    const rooms = over && here >= 0 ? new Map([-1, ...plan.rooms.keys()].filter((room) => room < 0 || (room >= first && room < last && !beneath(room) && seen.has(room))).map((room) => [room, ALL])) : null;
    // And behind you, where the mirror shows it.
    this.#drawn = { seen: rooms ?? (over ? null : seen), region, round: this.#inside };
  }
  #drawn: Drawn = { seen: null, region: 0 };

  /** Draws shadows, with the whole of the house there to cast them. */
  cast(draw: () => void): void {
    const { region } = this.light;
    this.house.cast(region, () => this.view.cast(region, () => this.#swings.cast(this.light.lights, draw)));
  }

  /** Bits fly off a door on the side away from whoever's hitting it, and more the nearer it is to going. */
  #splinter(index: number, through: boolean): void {
    const { doors, plan } = this.world;
    const { x, z, y = 0, along, width, kind } = plan.doors[index]!;
    if (kind === 'greenhouse') return;
    const hurt = doors.hurtOf(index);
    this.#chips.burst(new Vector3(x, y + 1, z), along === 'x' ? { x: 1, z: 0 } : { x: 0, z: 1 }, width * 0.42, doors.pushed(index), through ? 34 : Math.round(3 + hurt * 9), through ? 1 : hurt, y, CHIPPED);
  }

  #hangDoors(): void {
    this.house.doors.forEach((door, i) => {
      const { at, turn, tilt, rise } = this.world.doors.hung(i);
      (door.userData.roll as ((share: number) => void) | undefined)?.(rise);
      const padlock = door.userData.lock as Group | undefined;
      if (padlock) padlock.visible = this.world.doors.isLocked(i);
      door.position.copy(at);
      door.rotation.set(tilt, turn, 0);
      this.house.battered[i]!.hurt(this.world.doors.hurtOf(i));
    });
  }

  /** Whoever's on the other side of a shut door shows on its glass. */
  #shadeDoors(): void {
    const { doors, plan } = this.world;
    plan.doors.forEach(({ kind }, i) => {
      if (kind !== 'front' && kind !== 'back') return;
      const door = this.house.doors[i]!;
      if (!door.visible) return;
      const [cos, sin] = [Math.cos(door.rotation.y), Math.sin(door.rotation.y)];
      const along = ({ x, z }: { x: number; z: number }) => ({ x: (x - door.position.x) * cos - (z - door.position.z) * sin, z: (x - door.position.x) * sin + (z - door.position.z) * cos });
      const side = Math.sign(along(this.camera.position).z) || 1;
      let who: { x: number; away: number } | null = null;
      if (doors.isShut(i)) {
        for (const zombie of this.danger.horde.zombies) {
          if (!zombie.up || storeyOf(zombie.y) !== storeyOf(plan.doors[i]!.y ?? 0)) continue;
          const { x, z } = along(zombie);
          if (z * side < 0 && x > -0.4 && x < plan.doors[i]!.width + 0.4 && (!who || -z * side < who.away)) who = { x, away: -z * side };
        }
      }
      this.house.battered[i]!.behind(who, side);
    });
  }

  #stepDoors(dt: number): void {
    const { doors, windows } = this.world;
    const going = this.#mode === 'walk' && !this.#climb ? this.#speed : { x: 0, z: 0 };
    const { moved, shaken, blocker } = doors.step(dt, this.#at, going);
    if (windows.step(dt)) this.view.shadowsStale = true;
    this.#grumbled -= dt;
    if (blocker && this.#grumbled <= 0) {
      this.#grumbled = 3.5;
      this.#blockedBy(blocker);
    }
    if (!moved && !shaken) return;
    this.#hangDoors();
    if (moved) this.view.shadowsStale = true;
    this.outside.changed();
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
      gap: this.#gap,
      climbing: !!this.#climb,
      seen: [...this.#seen.keys()],
      held: !!this.danger.grip,
      breath: this.danger.breath.level,
      dying: this.#dying,
      frame: this.#frame,
      stand: (x: number, z: number, yaw: number, pitch: number, y = 0) => {
        if (this.ride.seated) {
          this.ride.driver.stop();
          this.ride.seated = false;
          this.#mode = 'walk';
          this.#blend = 1;
          this.light.vanAt(this.ride.pose);
          this.view.shadowsStale = true;
        }
        Object.assign(this.#at, { x, z, y: floorAt(this.world.groundAt(y), x, z) });
        this.#height = this.#at.y;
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

/** For each room, the clearest place to see it from: in a corner or by a wall, with the most in view. */
function lastViews(world: World): View[] {
  const { plan, solids } = world;
  const things = world
    .items()
    .filter(({ type }) => !typeOf(type).fixed)
    .map(({ id }) => {
      const { low, high } = world.boxOf(id);
      return low.clone().add(high).multiplyScalar(0.5);
    });
  return plan.rooms.map(({ x0, x1, z0, z1 }) => {
    const inside = things.filter(({ x, z }) => x > x0 && x < x1 && z > z0 && z < z1);
    // Towards your things, and the middle of the room if there's only a few.
    const middle = { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    for (const axis of ['x', 'z'] as const) middle[axis] = (middle[axis] * 2 + inside.reduce((sum, at) => sum + at[axis], 0)) / (2 + inside.length);
    let best: (View & { readonly score: number }) | null = null;
    for (const s of [0, 0.5, 1]) {
      for (const t of [0, 0.5, 1]) {
        if (s === 0.5 && t === 0.5) continue;
        const [x, z] = [MathUtils.lerp(x0 + 0.45, x1 - 0.45, s), MathUtils.lerp(z0 + 0.45, z1 - 0.45, t)];
        const eye = new Vector3(x, 1.5, z);
        // Not inside a wardrobe, or behind a door.
        const near = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => solids.ray(eye, new Vector3(Math.sin((i * Math.PI) / 4), 0, Math.cos((i * Math.PI) / 4)), 0.42)).length;
        if (near > 0 || solids.ray(new Vector3(x, 2.3, z), new Vector3(0, -1, 0), 1)) continue;
        const yaw = Math.atan2(-(middle.x - x), -(middle.z - z));
        let score = 1 + Math.hypot(middle.x - x, middle.z - z) * 0.5;
        for (const at of inside) {
          const way = at.clone().sub(eye);
          const far = way.length();
          way.divideScalar(far);
          if (-way.x * Math.sin(yaw) - way.z * Math.cos(yaw) < 0.55) continue;
          if (!solids.ray(eye, way, far - 0.5)) score++;
        }
        if (!best || score > best.score) best = { x, z, yaw, score };
      }
    }
    return best ?? { ...middle, yaw: 0 };
  });
}
