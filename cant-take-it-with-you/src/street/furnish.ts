/**
 * What's in a street: every stick of furniture, everything on it and in it, and how the houses were
 * left. Only lists come out of here. `world/furnish.ts` makes them real.
 */
import { COUNTER, houseOf, inGarden, isOuthouse, numberOf, plotAt, upright, wellOf, windowsOf, type Plan, type Side, type WindowPlan } from '../house/plan';
import { type Part, restsOf, typeOf, type Stuff, type TypeKey } from '../items/catalogue';
import { RACKS } from '../items/racks';
import { makeRng, type Rng } from '../rng';
import { fillContainer, freshOn, oneLike, oneOf, whole, type ContentKind } from '../rummage/fill';
import { DOORS, LEFT, PREMISES_LEFT, SHEDS } from '../tuning';
import { standing } from './basins';
import { boots } from './boots';
import { clothes } from './clothes';
import { Floor, GAP, FACES, outlineOf, type Rect, type Stood } from './floor';
import { sortOf, type RoomKind, type Sort } from './layouts';
import { INTERESTS, someone, type Odds, type Owner } from './owners';
import { stock } from './outhouses';
import { hide } from './prizes';
import { everyday, sipped } from './everyday';
import { lately } from './lately';
import { trade } from './trades';
import { works } from './works';

/** Where something goes. Lengths are metres, angles degrees. */
export type Spot =
  /** Built in, by its place in the plan. */
  | { readonly how: 'fitted'; readonly index: number }
  /** On the floor, by the middle of the space it takes. */
  | { readonly how: 'stand'; readonly x: number; readonly z: number; readonly face: number; readonly rest?: number }
  /** On top of something else, across and out from its middle. `leans` is let fall, and lies how it lands. */
  | { readonly how: 'on'; readonly under: Thing; readonly across: number; readonly out: number; readonly turn: number; readonly rest: number; readonly leans?: true }
  /** Set down from a height, onto a worktop, a mantelpiece or a windowsill. */
  | { readonly how: 'set'; readonly x: number; readonly z: number; readonly from: number; readonly face: number; readonly rest: number }
  | { readonly how: 'hang'; readonly room: number; readonly side: Side; readonly along: number; readonly y: number }
  /** Next along on a shelf of something in `RACKS`. */
  | { readonly how: 'shelf'; readonly unit: Thing; readonly level: number; readonly rest: number; readonly gap: number }
  | { readonly how: 'in'; readonly unit: Thing; readonly drawer: number }
  /** The back of a parked car, by its place in the plan. */
  | { readonly how: 'boot'; readonly index: number };

export type Thing = {
  readonly type: TypeKey;
  readonly variation: number;
  readonly at: Spot;
  /** Which room it's in. */
  readonly room: number;
  /** How far out its drawers were left, by whoever went through them: see `Item`. */
  ajar?: readonly number[];
  /** How full it is, if it isn't new. */
  level?: Readonly<Partial<Record<Stuff, number>>>;
  readonly locked?: true;
  /** One of the boxes something came in. */
  part?: Part;
};

export type Furnishing = {
  /** In an order they can be put down in: nothing comes before what it stands on. */
  readonly things: readonly Thing[];
  /** How each door and window was left, for `Doors` and `Windows`. */
  readonly angles: readonly number[];
  readonly locked: readonly number[];
  readonly hurt: readonly number[];
  readonly windows: readonly number[];
  readonly owners: readonly Owner[];
  /** Litres in each parked car, by its place in the plan. */
  readonly cars: Readonly<Record<number, number>>;
  /** Cups of water in each sink, bath and lavatory that has any. */
  readonly basins: Readonly<Record<number, number>>;
};

/** Lying folded, with its spine out, and sitting up. */
const FOLDED = 1;
const SPINE = 2;
/** What can be left standing open, and which of its drawers and shelves come open together. Lids fall shut by themselves. */
export const OPENS: Partial<Record<TypeKey, readonly (readonly number[])[]>> = {
  chest: [[0], [1], [2]],
  cabinet: [[0]],
  wardrobe: [[0, 1, 2, 3], [4]],
  sideboard: [[0], [1], [2, 3]],
  fridge: [[0, 1, 2, 3]],
  larder: [[0, 1, 2, 3, 4]],
  kitchenDrawers: [[0], [1], [2]],
  kitchenCupboard: [[0, 1]],
  sinkUnit: [[0]],
};

/** How much room things need in front of them to be got at. */
const REACH: Partial<Record<TypeKey, number>> = {
  chest: 0.64, cabinet: 0.64, sideboard: 0.64, wardrobe: 0.64, fridge: 0.66, larder: 0.64, blanketBox: 0.64, cooker: 0.6, bookcase: 0.5, longcase: 0.4,
  shopShelves: 0.5, jukebox: 0.6, pinball: 0.62, dollsHouse: 0.4,
  sofa: 0.42, armchair: 0.36, bed: 0.4, mattress: 0, suitcase: 0.6, cardboardBox: 0.6, railway: 0.3, telescope: 0, arcade: 0.62, generator: 0.4,
  desk: 0.6, workbench: 0.6, toolChest: 0.64, filingCabinet: 0.64, toolbox: 0.6, vendingMachine: 0.66, palletRack: 0.66, recliner: 0.4, beanBag: 0.3, officeChair: 0.3, exerciseBike: 0.3, punchbag: 0.3, tableFootball: 0.4, waterCooler: 0.4, planter: 0.3, trafficLight: 0, flatBox: 0,
};
/** What's worth walking back to the van with. */
const WORTH: Partial<Record<TypeKey, number>> = {
  tin: 0.5, bottle: 0.6, bandage: 0.8, batteries: 0.3, longLife: 0.5, crowbar: 1, screwdriver: 0.6, spanner: 0.6, cricketBat: 1, jerrycan: 1,
  bear: 1, rabbit: 1, gnome: 0.8, globe: 1, radio: 0.8, record: 0.3, recordPlayer: 1, stagHead: 1, roadSign: 1, cone: 0.5, vase: 0.4, mug: 0.12, book: 0.1,
  tableLamp: 0.6, wallClock: 0.6, mirror: 0.5, picture: 0.4, longcase: 1, floorLamp: 0.4, rug: 0.4, kettle: 0.4, toyRobot: 1, toyCar: 0.6, locomotive: 1, railway: 1, track: 0.2,
  mantelClock: 1, alarmClock: 0.7, stuffedFox: 1, stuffedOwl: 1, birdcage: 1, binoculars: 1, telescope: 1, topHat: 1, cards: 0.3, divingHelmet: 1, flippers: 0.7, guitar: 1, wateringCan: 0.5, seeds: 0.2, figure: 0.4,
  generator: 1, arcade: 1, boxSet: 0.8, console: 1, controller: 0.6, cartridge: 0.5, handheld: 1, espresso: 1, beans: 0.5, campingStove: 1, canister: 0.6, lantern: 0.8, hammer: 0.8, sledgehammer: 1, boltCutters: 1, roundersBat: 1, toolbox: 0.8, neonSign: 1, trafficLight: 1, lavaLamp: 0.8, waterCooler: 1, compost: 0.5, vegSeeds: 0.3, planter: 1, skateboard: 0.7, surfboard: 0.8, bicycle: 1, trophy: 0.4, extensionLead: 0.6, fuse: 0.2, clockKey: 0.3,
  leatherJacket: 1, coat: 0.3, tShirt: 0.1, slippers: 0.4, runningShoes: 1, woollyHat: 0.4, flatCap: 0.4, toolBelt: 1, bumBag: 1, schoolBag: 1, holdall: 1, hikingRucksack: 1, bigRucksack: 1,
};
export const worthOf = ({ type, variation }: Pick<Thing, 'type' | 'variation'>): number => (typeOf(type).variations[variation]?.off ? 0 : (WORTH[type] ?? 0));

/** What sits about on tops, room by room, when nobody's anything in particular. */
/** Rooms people lived in, and the ones at the back of shops. Anywhere else has its own ways. */
type Lived = Exclude<Sort, 'depot' | 'showroom' | 'office' | 'locker'>;
const ABOUT: Readonly<Record<Lived, Odds>> = {
  hall: { letter: 5, photo: 1.5, tableLamp: 2, vase: 1.5, glasses: 1.5, umbrella: 0.6, newspaper: 1 },
  passage: { vase: 1, photo: 1 },
  living: { photo: 4, vase: 3, book: 2, mug: 3, tableLamp: 2.4, glasses: 1.5, newspaper: 2, radio: 1, mantelClock: 0.6, plant: 2, cards: 0.7, globe: 0.35, recordPlayer: 0.5, record: 1, bear: 0.3, alarmClock: 0.2 },
  kitchen: { mug: 5, plate: 2, packet: 0.15, letter: 2, newspaper: 1.5, fruit: 2.4, bread: 1.4, milk: 0.9, jar: 0.6, radio: 0.8, teaTowel: 1.6, kettle: 0.6, glasses: 0.6, plant: 1, tin: 0.2 },
  bedroom: { photo: 3, book: 2.4, alarmClock: 2, glasses: 2, vase: 1.2, tableLamp: 2.4, mug: 2, bear: 0.7, rabbit: 0.4, towel: 0.8, radio: 0.5, bandage: 0.15 },
  spare: { book: 1.8, photo: 1.5, radio: 0.7, bear: 1, rabbit: 0.8, toyCar: 0.9, toyRobot: 0.4, figure: 1.5, globe: 0.6, gnome: 0.5, vase: 1, tableLamp: 1.2, alarmClock: 0.6, cricketBat: 0.35, mantelClock: 0.3, cards: 0.5 },
  bathroom: { toiletRoll: 5, towel: 2, vase: 0.8, bandage: 0.3, plant: 0.4 },
  dining: { vase: 2.4, plate: 2, mug: 2, letter: 1.5, newspaper: 1.5, photo: 2, tableLamp: 1, mantelClock: 0.4, plant: 1.4, cards: 0.7, glasses: 1 },
  store: { jar: 1.2, teaTowel: 1, wateringCan: 0.5, seeds: 0.3, mug: 1, jerrycan: 0.1 },
  landing: { photo: 2.5, vase: 2, tableLamp: 1.4, plant: 1.4, towel: 1, book: 1, glasses: 0.6 },
  box: { book: 1.8, photo: 1.5, radio: 0.5, bear: 0.7, toyCar: 0.6, figure: 1.2, globe: 0.5, vase: 1, tableLamp: 1, alarmClock: 0.6, cards: 0.5 },
  shop: { letter: 2, newspaper: 2, mug: 2, glasses: 1 },
  stock: { mug: 2, newspaper: 1, jar: 1 },
};
/** Small and shallow enough for a windowsill. */
const SILLS: Odds = { photo: 2, figure: 1, jar: 0.6, toyCar: 1, alarmClock: 0.8, mug: 2, toiletRoll: 0.4, toyRobot: 0.3, seeds: 0.4 };
const WALLS: Readonly<Record<Lived, Odds>> = {
  hall: { picture: 4, mirror: 2.5, wallClock: 1.5 },
  passage: { picture: 4 },
  living: { picture: 6, mirror: 1, wallClock: 1, stagHead: 0.15 },
  kitchen: { wallClock: 3, picture: 1.4 },
  bedroom: { picture: 4, mirror: 2.5 },
  spare: { picture: 3, wallClock: 0.7, roadSign: 0.2, guitar: 0.12 },
  bathroom: { mirror: 3 },
  dining: { picture: 5, mirror: 2, wallClock: 1.4, stagHead: 0.1 },
  store: { wallClock: 1 },
  landing: { picture: 5, mirror: 1, wallClock: 0.5 },
  box: { picture: 2, wallClock: 0.4, roadSign: 0.15 },
  shop: { wallClock: 1, picture: 1 },
  stock: { wallClock: 1 },
};
const HUNG_AT: Partial<Record<TypeKey, number>> = { wallClock: 1.8, dartboard: 1.73, mirror: 1.5, picture: 1.58, stagHead: 1.8, roadSign: 1.52, guitar: 1.35, coat: 1.4, flatCap: 1.62, trousers: 1.35, schoolBag: 1.2, hikingRucksack: 1.2 };

const SHELVES = 5;

/** The size of something put down: across, out and up, the way round it's been put. */
export function sizeOn(type: TypeKey, rest: number): readonly [wide: number, deep: number, high: number] {
  const { size, cloth, footprint } = typeOf(type);
  const [w, h, l] = size;
  // Folded up small.
  if (cloth) return [Math.min(footprint.cols * 0.09, w), Math.min(footprint.rows * 0.09, l), 0.05];
  const turn = restsOf(type)[rest]?.turn ?? [0, 0, 0];
  if (Math.abs(turn[0]) < 45 || Math.abs(turn[0]) > 135) return turn[1] === 90 ? [l, w, h] : [w, l, h];
  return Math.abs(turn[1]) === 90 ? [h, w, l] : [w, Math.max(h, l * Math.cos((turn[0] * Math.PI) / 180) + h * 0.9), l];
}

/** Somewhere flat to put things. */
type Top = { readonly under: Thing | null; readonly wide: number; readonly deep: number; readonly place: (across: number, out: number, turn: number, rest: number) => Spot; readonly used: Rect[]; readonly room: number };

export class House {
  readonly things: Thing[] = [];
  readonly tops = new Map<number, Top[]>();
  readonly boxes: { readonly unit: Thing; readonly drawer: number; readonly room: number }[] = [];
  readonly floors = new Map<number, Floor>();
  /** What's hung or stands tall against each wall. */
  readonly #walls = new Map<number, { side: Side; from: number; to: number; low: number }[]>();

  constructor(
    readonly plan: Plan,
    readonly kinds: readonly RoomKind[],
    readonly index: number,
    public rng: Rng,
    /** How much of the fresh food that might have kept still has, from 0 to 1. */
    readonly fresh: number,
  ) {
    // Nobody hangs a picture where there's only air under it.
    for (const stair of plan.stairs ?? []) {
      const { z0, z1 } = wellOf(stair);
      for (const room of [stair.hall, stair.landing]) this.#wall(room).push({ side: stair.open > 0 ? 'left' : 'right', from: z0 - 0.3, to: z1 + 0.3, low: 0 });
    }
  }

  get rooms(): number[] {
    const [from, to] = this.plan.houses[this.index]!.rooms;
    return Array.from({ length: to - from }, (_, i) => from + i);
  }

  /** Whether a door's one of this house's. */
  owns(door: number): boolean {
    return houseOfDoor(this.plan, door) === this.index;
  }

  of(kind: RoomKind): number {
    return this.rooms.find((i) => this.kinds[i] === kind) ?? -1;
  }

  floor(room: number): Floor {
    let floor = this.floors.get(room);
    if (!floor) this.floors.set(room, (floor = new Floor(this.plan, room)));
    return floor;
  }

  chance(share: number): boolean {
    return this.rng() < share;
  }

  between(low: number, high: number): number {
    return low + this.rng() * (high - low);
  }

  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rng() * list.length)]!;
  }

  add(type: TypeKey, room: number, at: Spot, variation = oneLike(this.rng, type, this.fresh)): Thing {
    const thing = { type, variation, at, room };
    this.things.push(thing);
    return thing;
  }

  // Floors -------------------------------------------------------------------------------

  /** Stands something on the floor if it'll go there. */
  stand(type: TypeKey, room: number, x: number, z: number, face: number, variation?: number, reach = REACH[type] ?? 0): Thing | null {
    const { size, backed } = typeOf(type);
    const stood: Stood = { x, z, face, wide: size[0], deep: size[2], high: size[1] };
    if (!this.floor(room).put(stood, reach)) return null;
    if (size[1] > 1.1 && backed) this.#tall(room, stood);
    const thing = this.add(type, room, { how: 'stand', x, z, face }, variation);
    this.#notice(thing, room, stood);
    return thing;
  }

  /** Stands something with its back to a wall. `likes` scores each place it could go, the more the better. */
  against(type: TypeKey, room: number, likes: (side: Side, along: number, x: number, z: number) => number = () => 0, more: { readonly variation?: number; readonly turn?: number; readonly out?: number; readonly sides?: readonly Side[] } = {}): Thing | null {
    if (room < 0) return null;
    const floor = this.floor(room);
    const { x0, x1, z0, z1 } = floor.room;
    const [wide, high, deep] = typeOf(type).size;
    const choices: { score: number; x: number; z: number; face: number }[] = [];
    for (const side of more.sides ?? (['front', 'back', 'left', 'right'] as const)) {
      const along = upright(side);
      const [from, to] = along ? [z0, z1] : [x0, x1];
      const off = (more.out ?? GAP) + deep / 2;
      const line = { front: z0 + off, back: z1 - off, left: x0 + off, right: x1 - off }[side];
      const face = FACES[side] + (more.turn ?? 0);
      for (let at = from + wide / 2 + GAP; at <= to - wide / 2 - GAP + 1e-6; at += 0.1) {
        const [x, z] = along ? [line, at] : [at, line];
        if (!floor.free(outlineOf({ x, z, face, wide, deep, high }), high)) continue;
        // Into the corners rather than stranded halfway along.
        const corner = Math.min(at - from, to - at) - wide / 2 < 0.2 ? 0.25 : 0;
        choices.push({ score: likes(side, at, x, z) + corner + this.rng() * 0.5, x, z, face });
      }
    }
    choices.sort((a, b) => b.score - a.score);
    for (const { x, z, face } of choices.slice(0, 16)) {
      const thing = this.stand(type, room, x, z, face, more.variation);
      if (thing) return thing;
    }
    return null;
  }

  /** Stands something somewhere out in the room. */
  amid(type: TypeKey, room: number, likes: (x: number, z: number, face: number) => number, faces: readonly number[], more: { readonly variation?: number; readonly reach?: number } = {}): Thing | null {
    const floor = this.floor(room);
    const { x0, x1, z0, z1 } = floor.room;
    const [wide, high, deep] = typeOf(type).size;
    const choices: { score: number; x: number; z: number; face: number }[] = [];
    for (let x = x0 + 0.3; x < x1 - 0.3; x += 0.14) {
      for (let z = z0 + 0.3; z < z1 - 0.3; z += 0.14) {
        for (const face of faces) {
          const score = likes(x, z, face);
          if (score > -5 && floor.free(outlineOf({ x, z, face, wide, deep, high }), high)) choices.push({ score: score + this.rng() * 0.4, x, z, face });
        }
      }
    }
    choices.sort((a, b) => b.score - a.score);
    for (const { x, z, face } of choices.slice(0, 16)) {
      const thing = this.stand(type, room, x, z, face, more.variation, more.reach);
      if (thing) return thing;
    }
    return null;
  }

  /** A chair pushed in under a table, where nobody needs to walk. */
  tucked(table: Thing, x: number, z: number, face: number, variation: number): boolean {
    const size = typeOf(table.type).size;
    const over = outlineOf({ ...placeOf(table), wide: size[0], deep: size[2], high: size[1] });
    const [wide, high, deep] = typeOf('chair').size;
    if (!this.floor(table.room).put({ x, z, face, wide, deep, high }, 0, over)) return false;
    this.add('chair', table.room, { how: 'stand', x, z, face }, variation);
    return true;
  }

  /** Leaves something small lying on the floor, out of the way of the doors. */
  loose(type: TypeKey, room: number, variation?: number): Thing | null {
    const floor = this.floor(room);
    const { x0, x1, z0, z1 } = floor.room;
    const { cloth } = typeOf(type);
    const rest = 0;
    const [wide, deep] = cloth ? [typeOf(type).size[0] * 0.8, typeOf(type).size[2] * 0.8] : sizeOn(type, rest);
    for (let tries = 0; tries < 40; tries++) {
      const face = Math.round(this.between(0, 360));
      const [x, z] = [this.between(x0 + 0.2, x1 - 0.2), this.between(z0 + 0.2, z1 - 0.2)];
      const rect = outlineOf({ x, z, face, wide: wide + 0.04, deep: deep + 0.04, high: 0 });
      if (!floor.bare(rect) || !floor.open(rect)) continue;
      floor.litter(rect);
      return this.add(type, room, { how: 'stand', x, z, face, rest }, variation);
    }
    return null;
  }

  /** Puts something out in the garden, by the middle of the space it takes and how high up it is. */
  setOut(type: TypeKey, { x, z, from, face, rest }: { readonly x: number; readonly z: number; readonly from: number; readonly face: number; readonly rest: number }, variation?: number): Thing {
    const room = this.of('hall');
    const thing = this.add(type, room, { how: 'set', x, z, from, face, rest }, variation);
    const { drawers = 0 } = typeOf(type);
    for (let drawer = 0; drawer < drawers; drawer++) this.boxes.push({ unit: thing, drawer, room });
    return thing;
  }

  /** Takes out everything in one drawer. */
  empty(unit: Thing, drawer: number): void {
    this.drop(({ at }) => at.how === 'in' && at.unit === unit && at.drawer === drawer);
  }

  /** Takes things away, with nothing left standing on what isn't there. */
  drop(which: (thing: Thing) => boolean): void {
    const gone = new Set(this.things.filter((thing) => which(thing) && !this.things.some(({ at }) => at.how === 'on' && at.under === thing)));
    const kept = this.things.filter((thing) => !gone.has(thing));
    this.things.length = 0;
    this.things.push(...kept);
  }

  /** Remembers what can be put on or in something. */
  #notice(unit: Thing, room: number, { wide, deep }: Stood): void {
    const { drawers = 0 } = typeOf(unit.type);
    for (let drawer = 0; drawer < drawers; drawer++) this.boxes.push({ unit, drawer, room });
    if (unit.type === 'pubTable') this.top(unit, room, wide - 0.2, deep - 0.2);
    if (['counter', 'chest', 'cabinet', 'sideboard', 'coffeeTable', 'diningTable', 'bedside', 'blanketBox', 'desk', 'workbench', 'toolChest', 'filingCabinet'].includes(unit.type)) this.top(unit, room, wide - 0.05, deep - 0.06);
  }

  top(under: Thing, room: number, wide: number, deep: number): void {
    const place = (across: number, out: number, turn: number, rest: number): Spot => ({ how: 'on', under, across, out, turn, rest });
    this.#addTop({ under, wide, deep, place, used: [], room });
  }

  #addTop(top: Top): void {
    this.tops.set(top.room, [...(this.tops.get(top.room) ?? []), top]);
  }

  /** The worktop, the mantelpiece and the windowsills, which are all part of the house. */
  builtIn(): void {
    const { plan } = this;
    plan.fitted.forEach(({ type, variation, x, z, y = 0 }, index) => {
      const room = this.#roomNear(x, z, y);
      if (houseOf(plan, room) !== this.index) return;
      const unit = this.add(type as TypeKey, room, { how: 'fitted', index }, variation);
      for (let drawer = 0; drawer < (typeOf(unit.type).drawers ?? 0); drawer++) this.boxes.push({ unit, drawer, room });
    });
    for (const { room, side, from, to, sink } of plan.counters) {
      if (!this.rooms.includes(room)) continue;
      const { z1 } = plan.rooms[room]!;
      if (side !== 'back') continue;
      for (const [a, b] of [[from, sink - 0.29], [sink + 0.29, to]] as const) {
        const middle = (a + b) / 2;
        if (b - a < 0.2) continue;
        this.#addTop({ under: null, room, wide: b - a - 0.04, deep: COUNTER.depth - 0.1, used: [], place: (across, out, turn, rest) => ({ how: 'set', x: middle - across, z: z1 - COUNTER.depth / 2 - out, from: 1.25, face: 180 + turn, rest }) });
      }
    }
    const { chimney } = plan.houses[this.index]!;
    if (chimney) {
      const { x0, x1 } = plan.rooms[chimney.room]!;
      const left = chimney.side === 'left';
      const x = left ? x0 + chimney.depth + 0.095 : x1 - chimney.depth - 0.095;
      const way = left ? -1 : 1;
      this.#addTop({ under: null, room: chimney.room, wide: chimney.width + 0.04, deep: 0.18, used: [], place: (across, out, turn, rest) => ({ how: 'set', x: x + (left ? out : -out), z: chimney.z + across * way, from: chimney.mantel + 0.4, face: (left ? 90 : 270) + turn, rest }) });
    }
  }

  #roomNear(x: number, z: number, height: number): number {
    return this.plan.rooms.findIndex(({ x0, x1, z0, z1, y = 0 }) => Math.abs(y - height) < 1 && x > x0 - 0.05 && x < x1 + 0.05 && z > z0 - 0.05 && z < z1 + 0.05);
  }

  // Tops --------------------------------------------------------------------------------

  /** Puts something down on a top, where there's room. Tall things go to the back. */
  onto(top: Top, type: TypeKey, variation?: number): Thing | null {
    const { cloth } = typeOf(type);
    const rest = cloth ? FOLDED : 0;
    const [wide, deep, high] = sizeOn(type, rest);
    const turns = type === 'book' || cloth ? 40 : 14;
    for (let tries = 0; tries < 14; tries++) {
      const turn = Math.round(this.between(-turns, turns));
      const box = outlineOf({ x: 0, z: 0, face: turn, wide, deep, high: 0 });
      const [w, d] = [(box.x1 - box.x0) / 2 + 0.008, (box.z1 - box.z0) / 2 + 0.004];
      if (w > top.wide / 2 || d > top.deep / 2 + 0.01) return null;
      const across = this.between(-top.wide / 2 + w, top.wide / 2 - w);
      const room = Math.max(top.deep / 2 - d, 0);
      const out = high > 0.2 ? -room * this.between(0.5, 1) : this.between(-room, room);
      const rect = { x0: across - w, x1: across + w, z0: out - d, z1: out + d };
      if (top.used.some((other) => rect.x0 < other.x1 && rect.x1 > other.x0 && rect.z0 < other.z1 && rect.z1 > other.z0)) continue;
      top.used.push(rect);
      return this.add(type, top.room, top.place(Math.round(across * 1000) / 1000, Math.round(out * 1000) / 1000, turn, rest), variation);
    }
    return null;
  }

  /** Somewhere in a room with space left, trying a few. */
  about(room: number, type: TypeKey, variation?: number): Thing | null {
    const tops = [...(this.tops.get(room) ?? [])];
    while (tops.length) {
      const [top] = tops.splice(Math.floor(this.rng() * tops.length), 1);
      const thing = this.onto(top!, type, variation);
      if (thing) return thing;
    }
    return null;
  }

  // Walls -------------------------------------------------------------------------------

  #tall(room: number, { x, z, face, wide, deep, high }: Stood): void {
    const { x0, x1, z0, z1 } = this.plan.rooms[room]!;
    const box = outlineOf({ x, z, face, wide, deep, high });
    const list = this.#wall(room);
    if (box.z0 < z0 + 0.3) list.push({ side: 'front', from: box.x0, to: box.x1, low: 0 });
    if (box.z1 > z1 - 0.3) list.push({ side: 'back', from: box.x0, to: box.x1, low: 0 });
    if (box.x0 < x0 + 0.3) list.push({ side: 'left', from: box.z0, to: box.z1, low: 0 });
    if (box.x1 > x1 - 0.3) list.push({ side: 'right', from: box.z0, to: box.z1, low: 0 });
  }

  #wall(room: number) {
    let list = this.#walls.get(room);
    if (!list) this.#walls.set(room, (list = []));
    return list;
  }

  /** Hangs something where there's bare wall. */
  hang(type: TypeKey, room: number, likes: (side: Side, along: number) => number = () => 0): Thing | null {
    if (room < 0) return null;
    const { plan } = this;
    const plans = plan.rooms[room]!;
    const { chimney } = plan.houses[this.index]!;
    const half = (type === 'guitar' ? 0.38 : typeOf(type).size[0]) / 2 + 0.05;
    const out = type === 'stagHead' ? 0.45 : typeOf(type).drawers ? typeOf(type).size[2] + 0.05 : 0.14;
    const used = this.#wall(room);
    const choices: { score: number; side: Side; along: number }[] = [];
    for (const side of ['front', 'back', 'left', 'right'] as const) {
      const along = upright(side);
      const [from, to] = along ? [plans.z0, plans.z1] : [plans.x0, plans.x1];
      for (let at = from + half + 0.12; at < to - half - 0.12; at += 0.15) {
        const [a, b] = [at - half, at + half];
        if ((plans.openings[side] ?? []).some((o) => a < o.at + o.width / 2 + (o.kind === 'window' ? 0.45 : 0.1) && b > o.at - o.width / 2 - (o.kind === 'window' ? 0.45 : 0.1))) continue;
        if (used.some((other) => other.side === side && a < other.to + 0.08 && b > other.from - 0.08)) continue;
        const onBreast = chimney?.room === room && chimney.side === side;
        // Flat on the chimney breast or well clear of it, and not half behind it.
        const inside = onBreast && a > chimney.z - chimney.width / 2 && b < chimney.z + chimney.width / 2;
        if (onBreast && !inside && a < chimney.z + chimney.width / 2 + 0.1 && b > chimney.z - chimney.width / 2 - 0.1) continue;
        const deep = { front: [plans.z0, plans.z0 + out], back: [plans.z1 - out, plans.z1], left: [plans.x0, plans.x0 + out], right: [plans.x1 - out, plans.x1] }[side] as [number, number];
        if (this.floor(room).swung(along ? { x0: deep[0], x1: deep[1], z0: a, z1: b } : { x0: a, x1: b, z0: deep[0], z1: deep[1] })) continue;
        choices.push({ score: likes(side, at) + (inside && Math.abs(at - chimney!.z) < 0.1 ? 1 : 0) + this.rng(), side, along: at });
      }
    }
    const best = choices.sort((a, b) => b.score - a.score)[0];
    if (!best) return null;
    used.push({ side: best.side, from: best.along - half, to: best.along + half, low: 1 });
    return this.add(type, room, { how: 'hang', room, side: best.side, along: Math.round(best.along * 100) / 100, y: HUNG_AT[type] ?? 1.55 });
  }

  // Containers and shelves --------------------------------------------------------------

  /** Fills a piece of furniture's drawers, one kind of thing to each. */
  fill(unit: Thing | null, kinds: readonly (ContentKind | null)[]): void {
    if (!unit) return;
    const drawers = typeOf(unit.type).drawers ?? 0;
    for (let drawer = 0; drawer < drawers; drawer++) {
      const kind = kinds[drawer] ?? null;
      if (kind) this.put(unit, drawer, kind);
    }
  }

  put(unit: Thing, drawer: number, kind: ContentKind): void {
    for (const { type, variation } of fillContainer(this.rng, kind, this.fresh)) this.add(type, unit.room, { how: 'in', unit, drawer }, variation);
  }

  readonly #full = new Map<string, number>();
  /** Next along on a shelf, if there's room there for it. */
  line(unit: Thing, level: number, type: TypeKey, { variation, rest = 0, gap = this.between(0.015, 0.05) }: { readonly variation?: number | undefined; readonly rest?: number; readonly gap?: number } = {}): Thing | null {
    const { from, to, levels, deep } = RACKS[unit.type]!;
    const key = `${this.things.indexOf(unit)}/${level}`;
    const [wide, out, high] = sizeOn(type, rest);
    const along = this.#full.get(key) ?? 0;
    const above = (levels[level + 1] ?? levels[level]! + 0.5) - levels[level]! - 0.04;
    if (typeOf(type).cloth || out > deep || high > above || along + wide > to - from - 0.01) return null;
    this.#full.set(key, along + wide + gap);
    return this.add(type, unit.room, { how: 'shelf', unit, level, rest, gap }, variation);
  }

  /** Leaves a bit of a shelf empty. */
  skip(unit: Thing, level: number, by: number): void {
    const key = `${this.things.indexOf(unit)}/${level}`;
    this.#full.set(key, (this.#full.get(key) ?? 0) + by);
  }

  /** Books, mostly, with whatever else there was. `extras` go on the shelves too. */
  shelve(unit: Thing | null, extras: Odds, share: number): void {
    if (!unit) return;
    for (let level = 0; level < SHELVES; level++) {
      if (this.chance(0.3)) continue;
      let across = 0;
      while (across < 0.68) {
        if (this.chance(share)) {
          const type = oneOf(this.rng, extras);
          const [wide, deep, high] = sizeOn(type, 0);
          if (typeOf(type).cloth || deep > 0.25 || high > 0.3 || across + wide > 0.72) {
            across += 0.2;
            continue;
          }
          const gap = this.between(0.04, 0.1);
          this.add(type, unit.room, { how: 'shelf', unit, level, rest: 0, gap });
          across += wide + gap;
          continue;
        }
        const many = whole(this.rng, [1, 4]);
        for (let n = 0; n < many && across < 0.7; n++) {
          this.add('book', unit.room, { how: 'shelf', unit, level, rest: SPINE, gap: n === many - 1 ? 0.06 : 0.0015 });
          across += 0.036;
        }
        across += 0.06;
        if (this.chance(0.55)) break;
      }
    }
  }
}

// Rooms -----------------------------------------------------------------------------------

const facing = (face: number) => [Math.sin((face * Math.PI) / 180), Math.cos((face * Math.PI) / 180)] as const;
/** How squarely something at (x, z) looks at a place, from -1 to 1. */
const looksAt = (x: number, z: number, face: number, at: { x: number; z: number }) => {
  const [dx, dz] = [at.x - x, at.z - z];
  const far = Math.hypot(dx, dz) || 1;
  const [fx, fz] = facing(face);
  return (dx * fx + dz * fz) / far;
};

/** Where something standing is, and which way it looks. */
function placeOf(thing: Thing): { x: number; z: number; face: number } {
  const { at } = thing;
  return at.how === 'stand' ? at : { x: 0, z: 0, face: 0 };
}

function living(house: House, room: number): void {
  const { plan, rng } = house;
  const { chimney } = plan.houses[house.index]!;
  const own = plan.rooms[room]!;
  const long = own.z1 - own.z0 > 6;
  const hearth = chimney?.room === room ? { x: chimney.side === 'left' ? own.x0 + chimney.depth : own.x1 - chimney.depth, z: chimney.z } : null;
  // With no fire, everything looks at the television.
  let focus = hearth;
  const television = (likes?: Parameters<House['against']>[2]) => {
    if (!house.chance(0.84)) return;
    const stand = house.against('cabinet', room, likes);
    if (!stand) return;
    house.tops.set(room, (house.tops.get(room) ?? []).filter(({ under }) => under !== stand));
    house.add('television', room, { how: 'on', under: stand, across: 0, out: 0, turn: 0, rest: 0 });
    house.put(stand, 0, house.pick(['odds', 'papers', 'toys']));
    const { x, z } = placeOf(stand);
    focus ??= { x, z };
  };
  if (!focus) television();
  const at = focus ?? { x: (own.x0 + own.x1) / 2, z: own.z0 };
  const good = (x: number, z: number, face: number) => {
    const far = Math.hypot(at.x - x, at.z - z);
    return looksAt(x, z, face, at) * 3 - Math.abs(far - 2.5) * 0.9;
  };
  let sofa = house.chance(0.6) ? house.against('sofa', room, (side, _, x, z) => good(x, z, FACES[side])) : null;
  if (!sofa && !house.chance(0.06)) {
    sofa = house.amid('sofa', room, (x, z, face) => {
      const score = good(x, z, face);
      return score < 1 ? -9 : score;
    }, [0, 90, 180, 270]) ?? house.against('sofa', room, (side, _, x, z) => good(x, z, FACES[side]));
  }
  if (hearth) television((side, _, x, z) => (sofa ? looksAt(placeOf(sofa).x, placeOf(sofa).z, placeOf(sofa).face, { x, z }) * 2 + looksAt(x, z, FACES[side], placeOf(sofa)) : 0));
  if (sofa) {
    const { x, z, face } = placeOf(sofa);
    for (const across of [-0.44, 0.44]) if (house.chance(0.62)) house.add('cushion', room, { how: 'on', under: sofa, across, out: 0.02, turn: 0, rest: 1, leans: true });
    if (house.chance(0.8)) {
      const [fx, fz] = facing(face);
      const off = 0.42 + 0.3 + 0.25;
      const table = house.stand('coffeeTable', room, x + fx * off, z + fz * off, face) ?? house.stand('coffeeTable', room, x + fx * (off + 0.16), z + fz * (off + 0.16), face);
      if (table) for (let i = whole(rng, [1, 3]); i > 0; i--) house.about(room, oneOf(rng, { mug: 4, newspaper: 3, glasses: 2, book: 1.8, cards: 1, plate: 1, photo: 0.3 }));
    }
  }
  for (let i = house.pick([0, 1, 1, 2]); i > 0; i--) {
    house.amid('armchair', room, (x, z, face) => {
      const far = Math.hypot(at.x - x, at.z - z);
      return looksAt(x, z, face, at) > 0.5 ? looksAt(x, z, face, at) - Math.abs(far - 1.75) : -9;
    }, [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]);
  }
  if (house.chance(0.66)) {
    const side = house.against('sideboard', room);
    house.fill(side, [house.pick(['table', 'linen']), house.pick(['papers', 'odds']), 'crockery', house.pick(['crockery', 'papers', 'toys'])]);
  }
  for (let i = house.pick(long ? [1, 1, 2] : [0, 1, 1]); i > 0; i--) house.shelve(house.against('bookcase', room), ABOUT.living, 0.22);
  if (house.chance(0.6)) house.against('floorLamp', room, (_, along) => (Math.min(along - own.z0, own.z1 - along) < 0.6 ? 0.5 : 0));
  if (long && house.chance(0.7)) dining(house, room);
  if (house.chance(0.06)) house.against('longcase', room);
  if (house.chance(0.55)) rug(house, room, at);
}

/** A rug, somewhere it won't catch a door. They go down before anything else. */
function rug(house: House, room: number, near: { x: number; z: number }): void {
  const floor = house.floor(room);
  const [wide, , deep] = typeOf('rug').size;
  const { x0, x1, z0, z1 } = floor.room;
  let best: { score: number; x: number; z: number; face: number } | null = null;
  for (const face of [0, 90]) {
    for (let x = x0 + 0.5; x < x1 - 0.5; x += 0.15) {
      for (let z = z0 + 0.5; z < z1 - 0.5; z += 0.15) {
        const rect = outlineOf({ x, z, face, wide, deep, high: 0 });
        if (!floor.bare(rect)) continue;
        const score = -Math.abs(Math.hypot(near.x - x, near.z - z) - 1.6) - Math.hypot((x0 + x1) / 2 - x, (z0 + z1) / 2 - z) * 0.4 + house.rng() * 0.3;
        if (!best || score > best.score) best = { score, x, z, face };
      }
    }
  }
  if (best) house.add('rug', room, { how: 'stand', x: best.x, z: best.z, face: best.face });
}

/** A room only for eating in, and for the best plates. */
function diningRoom(house: House, room: number): void {
  dining(house, room, 0.5);
  const side = house.against('sideboard', room);
  house.fill(side, ['table', 'linen', 'crockery', house.pick(['crockery', 'papers'] as const)]);
  if (house.chance(0.35)) house.fill(house.against('cabinet', room), [house.pick(['crockery', 'papers', 'bottles'] as const)]);
  if (house.chance(0.1)) house.against('longcase', room);
  for (let i = whole(house.rng, [1, 3]); i > 0; i--) house.about(room, oneOf(house.rng, ABOUT.dining));
}

function dining(house: House, room: number, along?: number): void {
  const { x0, x1, z0, z1 } = house.plan.rooms[room]!;
  const kitchen = house.kinds[room] === 'kitchen';
  const middle = { x: (x0 + x1) / 2, z: z0 + (z1 - z0) * (along ?? (kitchen ? 0.36 : 0.72)) };
  // Out in the room if there's space to go round it, or else pushed up against a wall.
  const table = house.amid('diningTable', room, (x, z) => 1 - Math.hypot(x - middle.x, z - middle.z), [0, 90]) ?? house.against('diningTable', room);
  if (!table) return;
  const { x, z, face } = placeOf(table);
  const [wide, , deep] = typeOf('diningTable').size;
  const style = house.chance(0.5) ? 0 : 1;
  const places = [[-0.29, deep / 2 + 0.16, 180], [0.29, -deep / 2 - 0.16, 0], [0.29, deep / 2 + 0.18, 180], [-0.29, -deep / 2 - 0.18, 0], [wide / 2 + 0.17, 0, 270], [-wide / 2 - 0.17, 0, 90]] as const;
  let chairs = house.pick([1, 2, 2, 3, 4]);
  const [fx, fz] = facing(face);
  for (const [across, out, turn] of places) {
    if (!chairs) break;
    // Local x and z, turned the way the table is.
    const [cx, cz] = [x + across * fz + out * fx, z - across * fx + out * fz];
    if (house.tucked(table, cx, cz, face + turn + Math.round(house.between(-7, 7)), style)) chairs--;
  }
  for (let i = whole(house.rng, [2, 4]); i > 0; i--) {
    const top = house.tops.get(room)?.find(({ under }) => under === table);
    if (top) house.onto(top, oneOf(house.rng, ABOUT[kitchen ? 'kitchen' : 'living']));
  }
}

function kitchen(house: House, room: number): void {
  const { plan, rng } = house;
  const units = house.boxes.filter((box) => box.room === room);
  const line = plan.counters.find((counter) => counter.room === room)!;
  const { z1 } = plan.rooms[room]!;
  const near = (_: Side, __: number, x: number, z: number) => -Math.max(line.from - x, 0, x - line.to) * 0.5 - (z1 - z) * 0.45;
  const fridge = house.chance(0.94) ? house.against('fridge', room, near) : null;
  if (house.chance(0.93)) house.against('cooker', room, near);
  // It goes in the store, if there is one.
  const store = house.of('store');
  const larder = house.chance(store >= 0 ? 0.6 : 0.42) ? house.against('larder', store >= 0 ? store : room, (side) => (side === 'back' ? 0.3 : 0), { variation: plan.fitted.find(({ type, z }) => type === 'kitchenCupboard' && Math.abs(z - z1) < 0.1)?.variation ?? 0 }) : null;
  house.fill(fridge, ['bottles', 'fridge', 'fridge', house.chance(0.4) ? 'veg' : null]);
  house.fill(larder, ['tins', 'dry', 'tins', house.pick(['dry', 'crockery', 'veg'] as const), 'bottles']);
  // Without a larder, the food's in with the plates.
  const spare: ContentKind[] = larder ? ['pans', 'crockery', 'crockery', 'pans'] : ['pans', 'tins', 'crockery', 'dry'];
  const pulls: ContentKind[] = ['cutlery', 'linen', house.chance(0.5) ? 'odds' : 'table'];
  for (const { unit, drawer } of units) {
    const kind = unit.type === 'sinkUnit' ? 'sink' : unit.type === 'kitchenDrawers' ? pulls.shift() : spare.shift();
    if (kind) house.put(unit, drawer, kind);
  }
  if (house.chance(0.82)) dining(house, room);
  if (house.chance(0.8)) house.about(room, 'kettle');
  for (let i = whole(rng, [3, 6]); i > 0; i--) house.about(room, oneOf(rng, ABOUT.kitchen));
}

function bedroom(house: House, room: number): void {
  const { rng } = house;
  const own = house.plan.rooms[room]!;
  const windowed = (side: Side) => (own.openings[side] ?? []).some(({ kind }) => kind === 'window');
  const bed = house.against('bed', room, (side, along) => {
    const middle = upright(side) ? (own.z0 + own.z1) / 2 : (own.x0 + own.x1) / 2;
    return (windowed(side) ? -1.5 : 0) - Math.abs(along - middle) * 0.7;
  });
  if (bed) {
    const { x, z, face } = placeOf(bed);
    const [fx, fz] = facing(face);
    const [bw, , bl] = typeOf('bed').size;
    const [tw, , tl] = typeOf('bedside').size;
    for (const side of [-1, 1]) {
      if (house.chance(0.18)) continue;
      const [across, out] = [side * (bw / 2 + tw / 2 + 0.03), -(bl - tl) / 2];
      const table = house.stand('bedside', room, x + across * fz + out * fx, z - across * fx + out * fz, face);
      const top = table && house.tops.get(room)?.find(({ under }) => under === table);
      if (!top) continue;
      if (house.chance(0.6)) house.onto(top, 'tableLamp');
      for (let i = whole(rng, [0, 2]); i > 0; i--) house.onto(top, oneOf(rng, { book: 2.6, alarmClock: 2, glasses: 2, mug: 2, photo: 1, cards: 0.3 }));
    }
    if (house.chance(0.12)) house.add(house.pick(['bear', 'rabbit']), room, { how: 'on', under: bed, across: house.between(-0.3, 0.3), out: -0.35, turn: 0, rest: 0 });
  }
  if (house.chance(0.9)) house.fill(house.against('wardrobe', room), ['clothes', house.pick(['clothes', 'linen'] as const), house.pick(['linen', 'packed'] as const), 'shoes', house.pick(['odds', 'toys', 'papers', 'shoes'] as const)]);
  if (house.chance(0.84)) house.fill(house.against('chest', room), ['smalls', 'clothes', house.pick(['clothes', 'linen'] as const)]);
  if (house.chance(0.3)) house.fill(house.against('blanketBox', room), ['linen']);
  if (house.chance(0.45)) rug(house, room, bed ? placeOf(bed) : { x: own.x0, z: own.z0 });
  // Somebody got as far as packing.
  if (house.chance(0.3)) house.fill(house.amid('suitcase', room, () => 0, [0, 90, 180, 270]), ['packed']);
  if (house.chance(0.35)) house.loose('shoes', room);
  for (let i = whole(rng, [1, 3]); i > 0; i--) house.about(room, oneOf(rng, ABOUT.bedroom));
}

/** The room there wasn't a name for: a second bedroom, a study, or where everything else went. */
function spare(house: House, room: number, as?: 'box'): void {
  const { rng } = house;
  const use = as ?? oneOfKind(rng, { guest: 3, box: 4, study: 2, child: 2.4, nothing: 0.7 });
  const boxes = (count: number) => {
    for (let i = 0; i < count; i++) {
      const box = house.against('cardboardBox', room, () => 0, { turn: Math.round(house.between(-9, 9)), out: 0.1 });
      house.fill(box, [house.pick(['odds', 'toys', 'linen', 'papers', 'crockery', 'clothes'] as const)]);
      if (box && house.chance(0.35)) {
        const lid = house.add('cardboardBox', room, { how: 'on', under: box, across: 0.01, out: 0, turn: Math.round(house.between(-6, 6)), rest: 0 });
        house.fill(lid, [house.pick(['odds', 'toys', 'papers'] as const)]);
      }
    }
  };
  if (use === 'guest') {
    if (house.chance(0.5)) house.against('bed', room);
    else house.against('mattress', room);
    house.fill(house.chance(0.6) ? house.against('chest', room, () => 0, { variation: 1 }) : null, ['linen', 'clothes', 'odds']);
    house.against('bedside', room);
    if (house.chance(0.3)) boxes(1);
  } else if (use === 'child') {
    house.against('mattress', room);
    house.fill(house.against('chest', room, () => 0, { variation: 1 }), ['smalls', 'toys', 'toys']);
    house.shelve(house.against('bookcase', room, () => 0, { variation: 1 }), { bear: 2, rabbit: 2, figure: 5, toyCar: 4, toyRobot: 1, globe: 0.4 }, 0.5);
    house.fill(house.against('blanketBox', room), ['toys']);
    if (house.chance(0.6)) rug(house, room, { x: house.plan.rooms[room]!.x0, z: house.plan.rooms[room]!.z0 });
  } else if (use === 'study') {
    const desk = house.against('diningTable', room);
    if (desk) for (let i = whole(rng, [2, 4]); i > 0; i--) house.about(room, oneOf(rng, { book: 2.6, letter: 3, glasses: 1.4, mug: 2, tableLamp: 2, radio: 1, globe: 1, photo: 1 }));
    house.amid('chair', room, (x, z) => (desk ? -Math.hypot(x - placeOf(desk).x, z - placeOf(desk).z) : 0), [0, 90, 180, 270]);
    for (let i = house.pick([1, 2, 2]); i > 0; i--) house.shelve(house.against('bookcase', room, () => 0, { variation: 1 }), ABOUT.spare, 0.16);
    house.fill(house.chance(0.6) ? house.against('cabinet', room) : null, ['papers']);
  } else if (use === 'box') {
    boxes(whole(rng, [2, 4]));
    house.fill(house.against('chest', room, () => 0, { variation: 1 }), ['odds', house.pick(['toys', 'linen'] as const), 'papers']);
    house.fill(house.chance(0.6) ? house.against('blanketBox', room) : null, ['linen']);
    if (house.chance(0.4)) house.against('mattress', room);
    if (house.chance(0.4)) house.shelve(house.against('bookcase', room, () => 0, { variation: 1 }), ABOUT.spare, 0.45);
    if (house.chance(0.25)) house.loose('cone', room);
  } else {
    // One chair, in the middle, and nobody to ask.
    const { x0, x1, z0, z1 } = house.plan.rooms[room]!;
    house.amid('chair', room, (x, z) => -Math.hypot(x - (x0 + x1) / 2, z - (z0 + z1) / 2) * 3, [0, 90, 180, 270]);
  }
  if (house.chance(0.16)) house.loose('cricketBat', room);
  for (let i = whole(rng, [1, 3]); i > 0; i--) house.about(room, oneOf(rng, ABOUT.spare));
}

const oneOfKind = <T extends string>(rng: Rng, weights: Readonly<Record<T, number>>): T => {
  const entries = Object.entries(weights) as [T, number][];
  let at = rng() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [name, weight] of entries) if ((at -= weight) < 0) return name;
  return entries[0]![0];
};

function hall(house: House, room: number): void {
  const { rng } = house;
  if (house.chance(0.75)) {
    const stand = house.against('cabinet', room);
    if (stand) {
      house.fill(stand, [house.pick(['papers', 'papers', 'odds', 'shoes'] as const)]);
      for (let i = whole(rng, [1, 3]); i > 0; i--) house.about(room, oneOf(rng, ABOUT.hall));
    }
  }
  if (house.chance(0.42)) house.fill(house.against('suitcase', room, () => 0, { turn: Math.round(house.between(-6, 6)), out: 0.05 }), ['packed']);
  for (let i = whole(rng, [0, 2]); i > 0; i--) house.loose('shoes', room);
}

/** What's kept behind the stairs. The larder's in there as well, if they had one. */
function store(house: House, room: number): void {
  const { rng } = house;
  // Behind a shop it's for the tea and the mop, and behind a house it's for jam.
  const shelved: Odds = house.plan.houses[house.index]!.shop
    ? { jar: 0.3, mug: 2, glass: 1, teaTowel: 1.5, bucket: 1, kettle: 0.8, toiletRoll: 0.5, soap: 0.5, batteries: 0.4, newspaper: 1.5, vase: 0.6, screwdriver: 0.25, spanner: 0.25 }
    : { jar: 3, wateringCan: 1, seeds: 1, batteries: 0.4, teaTowel: 1, kettle: 0.5, screwdriver: 0.25, spanner: 0.25 };
  house.shelve(house.chance(0.7) ? house.against('bookcase', room, () => 0, { variation: 1 }) : null, shelved, 0.9);
  for (let i = whole(rng, [0, 2]); i > 0; i--) house.fill(house.against('cardboardBox', room, () => 0, { turn: Math.round(house.between(-8, 8)), out: 0.08 }), [house.pick(['odds', 'papers', 'linen', 'shoes'] as const)]);
  if (house.chance(0.3)) house.loose(house.pick(['shoes', 'wateringCan', 'cone'] as const), room);
}

/** At the top of the stairs: only ever room for one thing. */
function landing(house: House, room: number): void {
  const type = house.pick(['cabinet', 'chest', 'blanketBox', null] as const);
  if (type) house.fill(house.against(type, room), ['linen', house.pick(['linen', 'clothes'] as const), 'odds']);
  for (let i = whole(house.rng, [0, 2]); i > 0; i--) house.about(room, oneOf(house.rng, ABOUT.landing));
}

function bathroom(house: House, room: number): void {
  for (const { unit, drawer } of house.boxes.filter((box) => box.room === room)) house.put(unit, drawer, 'bathroom');
  const { x0, x1, z1 } = house.plan.rooms[room]!;
  // On the cistern.
  if (house.chance(0.8)) house.add('toiletRoll', room, { how: 'set', x: x1 - 0.1, z: z1 - 0.96 + house.between(-0.09, 0.09), from: 1.1, face: 0, rest: 0 });
  // Over the edge of the bath.
  if (house.chance(0.7)) house.add('towel', room, { how: 'set', x: house.between(x0 + 0.35, x1 - 0.5), z: z1 - 0.69, from: 0.78, face: 0, rest: 0 });
  if (house.chance(0.4)) house.add(house.pick(['vase', 'mug', 'alarmClock'] as const), room, { how: 'set', x: x0 + 0.1, z: z1 - 1.72 < house.plan.rooms[room]!.z0 ? z1 - 1.5 : house.plan.rooms[room]!.z0 + 0.72, from: 1.25, face: 90, rest: 0 });
}

// Who lived there -------------------------------------------------------------------------

function interests(house: House, owner: Owner): void {
  const { rng } = house;
  const rooms = { spare: house.of('spare'), living: house.of('living'), bedroom: house.of('bedroom'), hall: house.of('hall') };
  for (const { trait, keenness } of owner.traits) {
    const { shown, hung, stood = [], box } = INTERESTS[trait];
    const put = (room: number, type: TypeKey): boolean => (hung && type in hung && typeOf(type).hangs && house.chance(0.7) ? !!house.hang(type, room) : !!house.about(room, type));
    const boxed = (room: number): void => {
      // In with something else, as often as not.
      const others = house.boxes.filter((each) => each.room === room && ['wardrobe', 'chest', 'blanketBox', 'cardboardBox'].includes(each.unit.type));
      if (others.length && house.chance(0.5)) {
        const { unit, drawer } = house.pick(others);
        house.empty(unit, drawer);
        house.put(unit, drawer, box);
        return;
      }
      const carton = house.against('cardboardBox', room, () => 0, { turn: Math.round(house.between(-8, 8)), out: 0.1 });
      if (carton) house.put(carton, 0, box);
      else if (others.length) house.put(house.pick(others).unit, 0, box);
    };
    if (keenness === 'box') {
      boxed(house.pick([rooms.spare, rooms.bedroom, rooms.spare].filter((room) => room >= 0)));
      continue;
    }
    if (keenness === 'about') {
      const places = [rooms.living, rooms.living, rooms.bedroom, rooms.hall, rooms.spare].filter((room) => room >= 0);
      for (let i = whole(rng, [3, 5]); i > 0; i--) put(house.pick(places), oneOf(rng, { ...shown, ...hung }));
      if (house.chance(0.45)) boxed(house.pick([rooms.bedroom, rooms.spare].filter((room) => room >= 0)));
      if (stood[0] && house.chance(0.3)) big(house, house.pick([rooms.living, rooms.bedroom]), stood[0]);
      continue;
    }
    // A whole room of it. Somewhere to put it all comes first.
    const room = rooms.spare >= 0 ? rooms.spare : rooms.bedroom;
    if (stood[0]) big(house, room, stood[0]);
    const extra = { ...shown, ...hung };
    house.shelve(house.against('bookcase', room, () => 0, { variation: 1 }), shown, 0.75);
    if (!house.tops.get(room)?.length || house.chance(0.4)) house.against('diningTable', room);
    for (let i = whole(rng, [6, 10]); i > 0; i--) put(room, oneOf(rng, extra));
    for (const type of Object.keys(hung ?? {}) as TypeKey[]) for (let i = whole(rng, [2, 4]); i > 0; i--) house.hang(type, room);
    boxed(room);
    if (stood[1] && house.chance(0.6)) house.loose(stood[1], room);
    if (house.chance(0.4)) put(rooms.living, oneOf(rng, shown));
  }
}

/** The one you'd notice from the doorway. */
function big(house: House, room: number, type: TypeKey): void {
  if (type === 'longcase') {
    for (let i = house.pick([1, 1, 2, 3]); i > 0; i--) house.against('longcase', room);
  } else if (type === 'guitar') {
    if (!house.hang('guitar', room)) house.loose('guitar', room);
  } else if (type === 'telescope') {
    const { light, x0, x1, z0, z1 } = house.plan.rooms[room]!;
    const window = upright(light.side) ? { x: light.side === 'left' ? x0 : x1, z: light.at } : { x: light.at, z: light.side === 'front' ? z0 : z1 };
    house.amid('telescope', room, (x, z, face) => looksAt(x, z, face, window) * 2 - Math.hypot(x - window.x, z - window.z), [0, 45, 90, 135, 180, 225, 270, 315]);
  } else if (typeOf(type).kind === 'furniture') {
    const { x0, x1, z0, z1 } = house.plan.rooms[room]!;
    house.amid(type, room, (x, z) => -Math.hypot(x - (x0 + x1) / 2, z - (z0 + z1) / 2), [0, 90]);
  } else if (!house.about(room, type)) house.loose(type, room);
}

// The whole street ------------------------------------------------------------------------

/** Somebody lived there, and here's how. */
function settle(house: House, owner: Owner): void {
  const { kinds, rng } = house;
  const given = owner.traits.find(({ keenness }) => keenness === 'room');
  for (const room of house.rooms) {
    const kind = kinds[room]!;
    if (kind === 'living') living(house, room);
    else if (kind === 'kitchen') kitchen(house, room);
    else if (kind === 'bedroom') bedroom(house, room);
    else if (kind === 'bathroom') bathroom(house, room);
    else if (kind === 'hall') hall(house, room);
    // A room given over to something has nothing else in it.
    else if (kind === 'spare' && !given) spare(house, room);
    else if (kind === 'dining') diningRoom(house, room);
    else if (kind === 'store') store(house, room);
    else if (kind === 'landing') landing(house, room);
    else if (kind === 'box') spare(house, room, 'box');
  }
  interests(house, owner);
  for (const room of house.rooms) {
    const kind = sortOf(kinds[room]!) as Lived;
    for (let i = { hall: whole(rng, [1, 2]), passage: whole(rng, [0, 2]), living: whole(rng, [1, 3]), kitchen: whole(rng, [0, 1]), bedroom: whole(rng, [0, 2]), spare: whole(rng, [0, 1]), bathroom: whole(rng, [0, 1]), dining: whole(rng, [1, 2]), store: 0, landing: whole(rng, [1, 2]), box: whole(rng, [0, 1]), shop: 0, stock: 0 }[kind]; i > 0; i--) house.hang(oneOf(rng, WALLS[kind]), room);
    for (let i = kind === 'living' ? whole(rng, [3, 6]) : 0; i > 0; i--) house.about(room, oneOf(rng, ABOUT[kind]));
  }
  sills(house);
  porch(house);
  if (owner.since === 'looted' || owner.since === 'rummaged') loot(house, owner.since);
  if (owner.since === 'hideout') hole(house);
  // Nobody's house is a waste of time.
  for (let tries = 0; tries < 30 && house.things.reduce((sum, thing) => sum + worthOf(thing), 0) < LEFT.worthwhile; tries++) {
    const room = house.pick([house.of('living'), house.of('bedroom')]);
    house.about(room, oneOf(rng, { radio: 2, bear: 2, tableLamp: 2, globe: 1, mantelClock: 1, binoculars: 0.6, toyRobot: 0.6, vase: 1 }));
  }
}

/** Everything in a street, from one number. On the first trip the nearest house is always open, and the later it is, the less has kept. */
export function furnish(plan: Plan, kinds: readonly RoomKind[], seed: number, trip = 2, owned: ReadonlySet<TypeKey> = new Set(), learning: readonly number[] = []): Furnishing {
  const rng = makeRng(seed ^ 0x5bd1e995);
  const windows = windowsOf(plan);
  const glass = windows.map(() => 0);
  const angles = plan.doors.map(() => 0);
  const hurt = plan.doors.map(() => 0);
  const locked: number[] = [];
  const owners: Owner[] = [];
  const houses: House[] = [];
  // On a first trip the nearest house is just as its owner left it.
  const nearest = plan.houses.reduce((best, { gate }, i) => (Math.abs(gate - plan.van) < Math.abs(plan.houses[best]!.gate - plan.van) ? i : best), 0);

  plan.houses.forEach(({ unit }, index) => {
    const house = new House(plan, kinds, index, rng, freshOn(trip));
    houses.push(house);
    const open = trip === 1 && index === nearest;
    const known = someone(rng);
    const owner: Owner = open ? { ...known, since: 'nothing' } : known;
    owners.push(owner);
    house.builtIn();
    if (!unit) settle(house, owner);

    // How it was left.
    const doorsOf = (kind: 'front' | 'back' | 'inside' | 'shutter') => plan.doors.flatMap((door, i) => (door.kind === kind && houseOfDoor(plan, i) === index ? [i] : []));
    const [front, ...others] = doorsOf('front');
    const backs = doorsOf('back');
    const inner = doorsOf('inside');
    const mess = owner.since === 'looted' || owner.since === 'rummaged';
    const forced = !open && house.chance(LEFT.brokenInto[owner.since]) ? wayIn(house, windows, mess) : null;
    if (forced === 'door') hurt[front!] = 1;
    else if (forced === 'forced') [hurt[front!], angles[front!]] = [house.between(0.5, 0.8), 1.5];
    // Somebody had a go at it, and it held.
    else if (forced === 'tried') {
      hurt[front!] = house.between(0.35, 0.75);
      if (house.chance(0.6)) locked.push(front!);
    } else if (!(mess && forced === null) && !open && house.chance(owner.since === 'hideout' ? 0.9 : LEFT.front)) locked.push(front!);
    for (const back of backs) if (house.chance(LEFT.back)) locked.push(back);
    // The one that goes up to the flat.
    for (const other of others) if (house.chance(LEFT.front)) locked.push(other);
    if (house.chance(LEFT.inside)) locked.push(house.pick(inner));
    // Bolted from indoors, apart from any that somebody left up. The ones on people's storage units are seen to with what's in them.
    for (const shutter of doorsOf('shutter')) if (numberOf(plan, plan.doors[shutter]!) === null) house.chance(PREMISES_LEFT.up) ? (angles[shutter] = DOORS.widest) : locked.push(shutter);
    for (const door of inner) if (!locked.includes(door) && house.chance(mess ? LEFT.ajar * 2 : LEFT.ajar)) angles[door] = 1.5;
    windows.forEach(({ room, cover, climbs, opens, y }, i) => {
      if (!house.rooms.includes(room)) return;
      const kind = kinds[room]!;
      const sleeps = kind === 'bedroom' || kind === 'spare' || kind === 'box';
      if (cover === 'curtains' && house.chance(owner.since === 'hideout' ? 0.95 : sleeps ? LEFT.drawnToSleep : LEFT.drawnToSit)) glass[i] = 1;
      if (i === forced) {
        glass[i]! += 4;
        return;
      }
      const shutOut = [front!, ...others, ...backs].every((door) => locked.includes(door));
      if (climbs && opens && !y && owner.since !== 'hideout' && house.chance(LEFT.window * (shutOut ? 2.5 : 1))) glass[i]! += 2;
    });
  });
  const sheds = stock(plan, houses, seed);
  // Nobody lived on an industrial estate, so it's fitted out first, and then whatever else turns up has somewhere to be.
  const estate = !!plan.houses[0]!.unit;
  if (estate) works(houses, owners, { locked, angles }, seed);
  const { cars } = hide(houses, sheds, plan, seed, trip, owned);
  if (!estate) {
    everyday(houses, owners, sheds, seed, owned, learning);
    clothes(houses, owners, sheds, seed);
    trade(houses, owners, seed);
    lately(houses, owners, seed);
  }
  // Padlocked, or left open by whoever had been through the house.
  const own = makeRng(seed ^ 0x7f4a7c15);
  plan.doors.forEach(({ kind, x }, i) => {
    if (!isOuthouse(kind)) return;
    const house = plotAt(plan, x);
    const { since } = owners[house]!;
    const roll = own();
    if ((since === 'looted' || since === 'rummaged') && roll < SHEDS.open) angles[i] = 1.44;
    else if (kind === 'shed' && roll > 1 - SHEDS.locked) locked.push(i);
  });
  sipped(houses, seed);
  const things = [...houses.flatMap((house) => house.things), ...boots(plan, seed, freshOn(trip))];

  // Rugs under everything, and then things in the order they were thought of.
  const ordered = [...things.filter(({ type }) => typeOf(type).under), ...things.filter(({ type }) => !typeOf(type).under)];
  return { things: ordered, angles, locked, hurt, windows: glass, owners, cars, basins: standing(plan, seed) };
}

/** The house a door belongs to, or -1 for anything out in the garden. */
function houseOfDoor({ houses, doors }: Plan, index: number): number {
  const { x, z, kind } = doors[index]!;
  return inGarden(kind) ? -1 : houses.findIndex(({ outer }) => x > outer.x0 - 0.01 && x < outer.x1 + 0.01 && z > outer.z0 - 0.01 && z < outer.z1 + 0.01);
}

/** A thing or two in the windows, on the part that doesn't open. */
function sills(house: House): void {
  for (const { room, side, opening, sash, out } of windowsOf(house.plan)) {
    if (!house.rooms.includes(room) || !house.chance(0.4)) continue;
    const { at, width, bottom } = opening;
    const from = at - width / 2;
    if (sash[0] - from < 0.3) continue;
    const { x0, x1, z0, z1 } = house.plan.rooms[room]!;
    const line = { front: z0, back: z1, left: x0, right: x1 }[side];
    const type = oneOf(house.rng, SILLS);
    const [wide, deep] = sizeOn(type, 0);
    if (deep > 0.125 && type !== 'photo') continue;
    const along = house.between(from + wide / 2 + 0.06, sash[0] - wide / 2 - 0.04);
    const off = line - out * 0.005;
    const [x, z] = upright(side) ? [off, along] : [along, off];
    house.add(type, room, { how: 'set', x, z, from: bottom + 0.35, face: FACES[side] + Math.round(house.between(-12, 12)), rest: 0 });
  }
}

/** By the front door. */
function porch(house: House): void {
  const { gate, outer, shop } = house.plan.houses[house.index]!;
  if (shop) return;
  const front = outer.z0;
  const room = house.of('hall');
  const side = house.chance(0.5) ? 1 : -1;
  const beside = (type: TypeKey, off: number, out: number) => house.add(type, room, { how: 'set', x: gate + side * off, z: front - out, from: 0.5, face: 180 + Math.round(house.between(-25, 25)), rest: 0 });
  if (house.chance(0.3)) beside('plant', 0.86, 0.72);
  if (house.chance(0.16)) beside('gnome', 1.25, 0.95);
  if (house.chance(0.2)) beside('milk', 0.52, 0.16);
}

/** How somebody got into a house, or tried to: the front door one way or another, or the number of a window downstairs. */
function wayIn(house: House, windows: readonly WindowPlan[], gotIn: boolean): 'door' | 'forced' | 'tried' | number {
  const roll = house.rng();
  // Where nothing's been touched, the door held.
  if (roll < LEFT.door + LEFT.forced) return !gotIn ? 'tried' : roll < LEFT.door ? 'door' : 'forced';
  const low = windows.flatMap(({ room, climbs, y }, i) => (climbs && !y && house.rooms.includes(room) ? [i] : []));
  return low.length ? house.pick(low) : 'tried';
}

/** Goes through a few drawers and cupboards, and leaves them open with nothing in them. Returns what was in them. */
function turnOut(house: House, many: number): Thing[] {
  const found: Thing[] = [];
  const places = house.things.flatMap((unit) => (OPENS[unit.type] ?? []).map((bays) => ({ unit, bays })));
  const full = () => new Set(house.things.flatMap(({ at }) => (at.how === 'in' ? [at.unit] : []))).size;
  for (let done = 0; done < many && places.length; ) {
    const [{ unit, bays }] = places.splice(Math.floor(house.rng() * places.length), 1) as [(typeof places)[number]];
    const inside = house.things.filter(({ at }) => at.how === 'in' && at.unit === unit && bays.includes(at.drawer));
    // They missed the best of it, and some of the places to look.
    if (!inside.length || inside.some((thing) => worthOf(thing) > 0) || full() < 8) continue;
    for (const bay of bays) house.empty(unit, bay);
    unit.ajar = Array.from({ length: typeOf(unit.type).drawers! }, (_, i) => (bays.includes(i) ? AJAR[i % AJAR.length]! : (unit.ajar?.[i] ?? 0)));
    found.push(...inside);
    done++;
  }
  return found;
}
/** How far out, in metres. */
const AJAR = [0.13, 0.08, 0.17];

/** Somebody's been through it, a bit or thoroughly, and didn't put anything back. */
function loot(house: House, how: 'looted' | 'rummaged'): void {
  const useful: readonly TypeKey[] = ['tin', 'bottle', 'bandage', 'longLife', 'packet', 'batteries', 'jar', 'crowbar', 'cricketBat', 'jerrycan', 'potatoes'];
  house.drop(({ type }) => useful.includes(type) && !house.chance(how === 'looted' ? LEFT.lootersLeft : LEFT.rummagersLeft));
  // What they turned out and didn't want, in the room they found it.
  const out = turnOut(house, whole(house.rng, LEFT.emptied[how])).filter(({ type }) => !useful.includes(type));
  for (let left = whole(house.rng, LEFT.strewn[how]); left > 0 && out.length; left--) {
    const [{ type, variation, room }] = out.splice(Math.floor(house.rng() * out.length), 1) as [Thing];
    house.loose(type, room, variation);
  }
}

/** Somebody else has been living there since, and had their own ideas. */
function hole(house: House): void {
  const room = house.chance(0.6) ? house.of('living') : house.of('bedroom');
  house.against('mattress', room);
  const box = house.against('cardboardBox', room, () => 0, { turn: 6, out: 0.1 });
  if (box) house.put(box, 0, 'stash');
  for (const type of ['bottle', 'tin', 'bandage', 'batteries'] as const) if (house.chance(0.5)) house.about(room, type);
  if (house.chance(0.5)) house.loose(house.pick(['crowbar', 'cricketBat'] as const), room);
}
