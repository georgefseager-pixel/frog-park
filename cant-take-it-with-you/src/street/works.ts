/**
 * What's inside the buildings on an industrial estate: racking and crates, sofas nobody had bought yet, benches and tools, and ten locked
 * doors with somebody's whole life behind each of them. It all goes in by dice of its own.
 */
import type { Works } from '../house/plan';
import { numberOf } from '../house/plan';
import { typeOf, type TypeKey } from '../items/catalogue';
import { RACKS } from '../items/racks';
import { makeRng, type Rng } from '../rng';
import { heap, oneOf, whole, type ContentKind } from '../rummage/fill';
import { DOORS, PREMISES_LEFT as LEFT, STOCK } from '../tuning';
import { FACES } from './floor';
import type { House, Thing } from './furnish';
import type { RoomKind } from './layouts';
import { INTERESTS, TRAITS, type Odds, type Owner } from './owners';

/** Standing up with its spine out, where a thing can. */
const SPINE = 2;
const SPINES: readonly TypeKey[] = ['book', 'film', 'gameCase', 'record', 'lessonBook'];
/** Sat among other things, rather than fallen on the floor. */
const turned = (face: number) => [Math.sin((face * Math.PI) / 180), Math.cos((face * Math.PI) / 180)] as const;

export type Left = { readonly locked: number[]; readonly angles: number[] };

/** One room of a building, and what can be done with it. */
class Place {
  constructor(
    readonly house: House,
    readonly room: number,
    /** How much of it's still there. */
    readonly left: number,
  ) {}

  get size(): { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number; readonly x: number; readonly z: number } {
    const { x0, x1, z0, z1 } = this.house.plan.rooms[this.room]!;
    return { x0, x1, z0, z1, x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
  }

  /** So many of something against the walls, next to each other where they can be. */
  row(type: TypeKey, many: number, { variation, sides }: { readonly variation?: number; readonly sides?: readonly ('front' | 'back' | 'left' | 'right')[] } = {}): Thing[] {
    const made: Thing[] = [];
    const [wide] = typeOf(type).size;
    while (made.length < many) {
      const one = this.house.against(type, this.room, (_, along, x, z) => {
        const near = Math.min(...made.map(({ at }) => (at.how === 'stand' ? Math.hypot(at.x - x, at.z - z) : 9)), 9);
        return (near < wide + 0.12 ? 0.8 : 0) + along * 0.02;
      }, { ...(variation !== undefined && { variation }), ...(sides && { sides }) });
      if (!one) break;
      made.push(one);
    }
    return made;
  }

  /** One of something against a wall. */
  big(type: TypeKey, variation?: number): Thing | null {
    return this.house.against(type, this.room, undefined, variation === undefined ? {} : { variation });
  }

  /** Whatever there's floor for, in this order, with each one's chance. */
  bigs(of: readonly (readonly [TypeKey, number])[]): Thing[] {
    return of.flatMap(([type, chance]) => {
      const one = this.house.chance(chance) ? this.big(type) : null;
      return one ? [one] : [];
    });
  }

  /** Into one drawer or box. */
  into(unit: Thing | null, drawer: number, of: Odds, count: readonly [number, number]): void {
    if (!unit) return;
    const { house } = this;
    for (const { type, variation } of heap(house.rng, whole(house.rng, count), of, house.fresh)) house.add(type, this.room, { how: 'in', unit, drawer }, variation);
  }

  /** A cardboard box, on the floor or on top of another one. */
  box(kind: ContentKind | { readonly of: Odds; readonly count: readonly [number, number] }, under: Thing | null = null): Thing | null {
    const { house, room } = this;
    const turn = Math.round(house.between(-7, 7));
    const made = under ? house.add('cardboardBox', room, { how: 'on', under, across: house.between(-0.015, 0.015), out: 0, turn, rest: 0 }) : house.against('cardboardBox', room, undefined, { turn, out: 0.08 });
    if (!made) return null;
    if (typeof kind === 'string') house.put(made, 0, kind);
    else this.into(made, 0, kind.of, kind.count);
    return made;
  }

  /** Boxes one on another. Only the top one can be looked in where it is. */
  stack(kinds: readonly Parameters<Place['box']>[0][], high: number): void {
    let under: Thing | null = null;
    for (let i = 0; i < high; i++) {
      under = this.box(this.house.pick(kinds), under);
      if (!under) return;
    }
  }

  stacks(kinds: readonly Parameters<Place['box']>[0][], many: readonly [number, number], high: readonly [number, number]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) this.stack(kinds, whole(this.house.rng, high));
  }

  readonly #had = new Map<TypeKey, number>();
  /** Along one shelf, one sort of thing. What's gone has left gaps. */
  fill(unit: Thing, level: number, of: Odds, left = this.left): void {
    const { house } = this;
    for (let misses = 0; misses < 3; ) {
      const type = oneOf(house.rng, of);
      const spine = SPINES.includes(type) && house.chance(0.9);
      for (let n = spine ? whole(house.rng, [3, 7]) : 1; n > 0; n--) {
        const [wide] = typeOf(type).size;
        const had = this.#had.get(type) ?? 0;
        const most = LEFT.most[type] ?? STOCK.most[type] ?? 99;
        if (had >= most) misses++;
        if (!house.chance(left) || had >= most) {
          house.skip(unit, level, spine ? 0.03 : Math.max(wide * 0.8, 0.07));
          if (house.chance(0.25)) misses++;
          continue;
        }
        if (!house.line(unit, level, type, { rest: spine ? SPINE : 0, gap: spine ? (n === 1 ? 0.05 : 0.002) : house.between(0.02, 0.08) })) misses++;
        else this.#had.set(type, had + 1);
      }
    }
  }

  /** Each shelf of each unit has one sort of thing on it, working through the list. */
  stock(units: readonly Thing[], sorts: readonly Odds[], left = this.left): void {
    let n = Math.floor(this.house.rng() * sorts.length);
    for (const unit of units) for (const level of RACKS[unit.type]!.levels.keys()) if (!this.house.chance(STOCK.bare)) this.fill(unit, level, sorts[n++ % sorts.length]!, left);
  }

  /** So many of them, on whatever there is to put them on. */
  about(of: Odds, many: readonly [number, number]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) this.house.about(this.room, oneOf(this.house.rng, of));
  }

  /** And on the floor. */
  loose(of: Odds, many: readonly [number, number]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) {
      const type = oneOf(this.house.rng, of);
      // A big rucksack takes up as much floor as a chair does.
      if (typeOf(type).kind === 'furniture') this.big(type);
      else this.house.loose(type, this.room);
    }
  }

  hung(of: Odds, many: readonly [number, number]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) {
      const type = oneOf(this.house.rng, of);
      // Nobody needs telling the time twice.
      if (type !== 'wallClock' || !this.house.things.some((thing) => thing.type === type && thing.room === this.room)) this.house.hang(type, this.room);
    }
  }

  /** Never opened: everything that makes one of these, flat in its boxes. */
  flatPacked(of: TypeKey): void {
    const { house, room } = this;
    const { apart, variations } = typeOf(of);
    if (!apart) return;
    const look = Math.max(typeOf('flatBox').variations.findIndex((each) => each.look === of), 0);
    const variation = Math.floor(house.rng() * variations.length);
    let under: Thing | null = null;
    for (let n = 1; n <= apart.boxes; n++) {
      under = under ? house.add('flatBox', room, { how: 'on', under, across: 0, out: 0, turn: whole(house.rng, [-3, 3]), rest: 0 }, look) : house.against('flatBox', room, undefined, { variation: look });
      if (!under) return;
      under.part = { of, variation, n, count: apart.boxes };
    }
  }
}

// Offices, which are the same everywhere ---------------------------------------------------

const DESK: Odds = { letter: 4, mug: 3, glasses: 1.4, photo: 1.6, newspaper: 1, plant: 0.8, radio: 0.5, tableLamp: 1, alarmClock: 0.3, knickKnack: 0.8, duck: 0.4, lavaLamp: 0.12 };
const PAPERS: readonly (ContentKind | null)[] = ['papers', 'papers', 'odds', null];

/** A desk with somebody's chair at it, on the side where the drawers are. */
function deskIn(place: Place, more: Parameters<House['against']>[2] = undefined): void {
  const { house, room } = place;
  const desk = house.against('desk', room, more, { turn: 180, out: 0.72 }) ?? house.against('desk', room, more);
  if (!desk || desk.at.how !== 'stand') return;
  house.fill(desk, [house.pick(PAPERS), house.pick(['odds', 'papers', null] as const)]);
  const { x, z, face } = desk.at;
  const [fx, fz] = turned(face);
  // Pushed back from it, by whoever got up last.
  const seat = { x: x + fx * 1.15, z: z + fz * 1.15 };
  house.amid('officeChair', room, (px, pz, way) => (Math.hypot(px - seat.x, pz - seat.z) > 1.1 ? -9 : -Math.hypot(px - seat.x, pz - seat.z) * 2 - Math.abs(Math.sin(((way - face - 180) * Math.PI) / 360))), [0, 40, 90, 130, 180, 220, 270, 310], { reach: 0 });
}

function office(place: Place): void {
  const { house } = place;
  for (let i = house.pick([1, 2, 2]); i > 0; i--) deskIn(place);
  for (const cabinet of place.row('filingCabinet', house.pick([1, 2, 2, 3]))) house.fill(cabinet, [house.pick(PAPERS), house.pick(PAPERS), house.pick(PAPERS)]);
  if (house.chance(LEFT.cooler)) cooler(place);
  place.hung({ wallClock: 1.4, picture: 2, poster: 2, photo: 0.6 }, [1, 3]);
  place.about(DESK, [3, 6]);
}

/** Most of them have been drunk dry, and one that hasn't is days and days of water. */
function cooler(place: Place): void {
  const one = place.big('waterCooler');
  if (one) one.level = { water: place.house.chance(LEFT.coolerFull) ? whole(place.house.rng, LEFT.coolerHolds) : 0 };
}

function vending(place: Place): void {
  const { house } = place;
  const machine = place.big('vendingMachine');
  if (!machine) return;
  for (let shelf = 0; shelf < 4; shelf++) place.into(machine, shelf, { bottle: 2, packet: 1, carton: 0.4, matches: 0.2 }, house.chance(place.left * LEFT.vending) ? [1, 2] : [0, 0]);
}

/** Where they had their tea. */
function canteen(place: Place): void {
  const { house, room } = place;
  for (const { unit, drawer } of house.boxes.filter((each) => each.room === room)) house.put(unit, drawer, unit.type === 'sinkUnit' ? 'sink' : house.pick(['crockery', 'crockery', 'dry', 'table'] as const));
  const fridge = house.chance(0.7) ? place.big('fridge') : null;
  house.fill(fridge, ['bottles', 'fridge', null, null]);
  const table = house.against('diningTable', room);
  if (table && table.at.how === 'stand') {
    const { x, z, face } = table.at;
    const [fx, fz] = turned(face);
    const style = house.pick([0, 1]);
    for (const [across, out, turn] of [[-0.29, 0.54, 180], [0.29, 0.54, 180], [0.8, 0, 270], [-0.8, 0, 90]] as const) if (house.chance(0.7)) house.tucked(table, x + across * fz + out * fx, z - across * fx + out * fz, face + turn + Math.round(house.between(-9, 9)), style);
  }
  if (house.chance(0.9)) house.about(room, 'kettle');
  place.about({ mug: 6, plate: 1, newspaper: 2, cards: 1, glasses: 1, jar: 0.6, teaTowel: 1, ashtray: 0.5, cigarettes: 0.2 }, [4, 7]);
  place.hung({ wallClock: 1, poster: 2, dartboard: 0.7 }, [1, 2]);
}

/** Mops, bulbs, and whatever nobody knew where to put. */
function cupboard(place: Place, of: Odds = {}): void {
  const { house } = place;
  place.stock(place.row('shopShelves', 2, { variation: 0 }), [{ bucket: 1, washingUpBowl: 0.6, toiletRoll: 3, soap: 1 }, { extensionLead: 1, batteries: 1, screwdriver: 1, spanner: 1, jar: 1, lantern: 0.3, ...of }, { toiletRoll: 3, teaTowel: 1, mug: 1, kettle: 0.5 }], 0.6);
  if (house.chance(0.5)) place.loose({ bucket: 2, cone: 1, umbrella: 1, boltCutters: 0.6 }, [1, 1]);
}

function reception(place: Place, of: Odds = {}): void {
  const { house } = place;
  deskIn(place);
  for (const chair of place.row('chair', house.pick([1, 2, 3]), { variation: house.pick([0, 1]) })) if (house.chance(0.12)) house.add('newspaper', place.room, { how: 'on', under: chair, across: 0, out: 0, turn: 0, rest: 0 });
  if (house.chance(0.5)) cooler(place);
  if (house.chance(LEFT.vendor)) vending(place);
  place.hung({ picture: 1, poster: 1.5, wallClock: 1.4, ...of }, [2, 3]);
  place.about({ ...DESK, newspaper: 3 }, [2, 4]);
}

// Warehouses -------------------------------------------------------------------------------

/** What a wholesaler might deal in: along the shelves, and packed in the boxes. */
type Line = { readonly shelves: readonly Odds[]; readonly boxes: readonly Odds[]; readonly stood?: readonly TypeKey[] };
const LINES: Readonly<Record<string, Line>> = {
  toys: {
    shelves: [{ pudge: 3, folk: 2, fieldToy: 2 }, { hero: 2, dinosaur: 2, mecha: 1, saucer: 1, cityMonster: 1 }, { toyCar: 3, locomotive: 1, duck: 2 }, { plaything: 3, toyGun: 1, toySword: 1 }],
    boxes: [{ duck: 1 }, { fenling: 1 }, { toyCar: 1 }, { dinosaur: 1, hero: 1 }, { cards: 1 }, { pudge: 1 }],
    stood: ['giantToy'],
  },
  sport: {
    shelves: [{ ball: 1 }, { racket: 4, roundersBat: 1 }, { boxingGloves: 2, dumbbell: 2, rollerSkates: 2 }, { trophy: 1, ball: 1 }, { runningShoes: 1, shoes: 1, flippers: 1, cricketBat: 0.5 }],
    boxes: [{ racket: 1 }, { rollerSkates: 1 }, { boxingGloves: 1 }, { trophy: 1 }, { runningShoes: 1, sock: 4, tShirt: 2 }],
    stood: ['bicycle', 'exerciseBike', 'golfBag', 'tableFootball', 'bicycle'],
  },
  garden: {
    shelves: [{ gnome: 3, wateringCan: 1 }, { planter: 1 }, { compost: 1 }, { wateringCan: 2, bucket: 1, plant: 1 }, { gnome: 1 }],
    boxes: [{ gnome: 1 }, { seeds: 3, vegSeeds: 2 }, { compost: 1 }, { vegSeeds: 1 }],
    stood: ['planter', 'waterButt', 'planter'],
  },
  kitchen: {
    shelves: [{ kettle: 2, saucepan: 1 }, { mug: 3, teapot: 1, tankard: 0.5 }, { plate: 2, glass: 3 }, { washingUpBowl: 1, bucket: 1 }, { espresso: 0.3, kettle: 1, lantern: 0.5 }],
    boxes: [{ mug: 1 }, { plate: 1 }, { glass: 1 }, { teapot: 1 }, { cutlery: 1 }, { teaTowel: 1 }],
  },
  electrical: {
    shelves: [{ radio: 2, alarmClock: 1, tableLamp: 1 }, { television: 1 }, { recordPlayer: 0.5, filmPlayer: 1, radio: 1 }, { lavaLamp: 2, tableLamp: 1, lantern: 0.4 }, { extensionLead: 1, batteries: 0.6, fuse: 0.3 }],
    boxes: [{ charger: 1 }, { alarmClock: 1 }, { film: 1 }, { lavaLamp: 1 }, { batteries: 1, charger: 2 }, { controller: 1, cartridge: 0.4 }],
  },
  food: {
    shelves: [{ tin: 3, jar: 1 }, { bottle: 2, longLife: 1 }, { packet: 2, tin: 1 }, { toiletRoll: 1 }, { soap: 1, toothpaste: 1 }],
    boxes: [{ tin: 1 }, { bottle: 1 }, { toiletRoll: 1 }, { jar: 1 }, { soap: 1 }, { beans: 1 }, { matches: 1, lighter: 1 }],
  },
  tools: {
    shelves: [{ hammer: 2, screwdriver: 2, spanner: 2, crowbar: 0.3 }, { hardHat: 1 }, { extensionLead: 1, lantern: 0.5, jerrycan: 0.15 }, { bucket: 1, compost: 0.5 }, { boltCutters: 0.5, sledgehammer: 0.4, hammer: 1 }],
    boxes: [{ screwdriver: 1, spanner: 1 }, { hardHat: 1 }, { batteries: 1, fuse: 1 }, { hammer: 1 }],
    stood: ['toolChest', 'workbench', 'toolbox'],
  },
  records: {
    shelves: [{ record: 1 }, { film: 3, boxSet: 0.3 }, { book: 1 }, { gameCase: 2, cartridge: 0.3 }, { comic: 1, lessonBook: 0.4 }],
    boxes: [{ record: 1 }, { book: 1 }, { film: 1 }, { comic: 1 }, { poster: 1 }, { lessonBook: 1, book: 1 }],
  },
};

function warehouse(at: (kind: RoomKind) => Place): void {
  const depot = at('depot');
  const { house, room } = depot;
  const names = Object.keys(LINES);
  const lines = Array.from({ length: 2 }, () => LINES[names.splice(Math.floor(house.rng() * names.length), 1)[0]!]!);
  const shelves = lines.flatMap((line) => line.shelves);
  const cartons = lines.flatMap((line) => line.boxes).map((of) => ({ of, count: LEFT.carton }));
  // Two rows back to back down the middle with the ends open, and the rest round the walls.
  const { x, z1 } = depot.size;
  const [wide, , deep] = typeOf('palletRack').size;
  const racks: Thing[] = [];
  const runs = house.pick([2, 3]);
  for (let i = 0; i < runs; i++) for (const side of [-1, 1] as const) {
    const rack = house.stand('palletRack', room, x + side * (deep / 2 + 0.02), z1 - 1.35 - wide / 2 - i * (wide + 0.03), side > 0 ? 90 : 270);
    if (rack) racks.push(rack);
  }
  racks.push(...depot.row('palletRack', house.pick([3, 4, 5]), { sides: ['left', 'back', 'right'] }));
  depot.stock(racks, shelves, depot.left * LEFT.racks);
  for (const type of lines.flatMap(({ stood = [] }) => stood)) if (house.chance(0.6)) depot.big(type);
  depot.stacks(cartons, LEFT.stacks, [1, 3]);
  depot.loose({ cone: 1, hardHat: 1, newspaper: 1, umbrella: 0.4, mug: 0.6 }, [0, 2]);
  reception(at('hall'), { enamelSign: 0.5 });
  canteen(at('kitchen'));
  cupboard(at('store'), { hardHat: 1, hammer: 0.6 });
  if (house.chance(0.7)) deskIn(at('landing'));
  if (house.chance(0.5)) at('landing').hung({ picture: 1, poster: 1 }, [1, 1]);
  office(at('office'));
  // Every invoice since they opened.
  const files = at('stock');
  for (const cabinet of files.row('filingCabinet', 3)) house.fill(cabinet, ['papers', house.pick(PAPERS), house.pick(PAPERS)]);
  files.stacks(['papers', 'papers', 'odds', 'hide', 'songs'], [1, 3], [1, 2]);
}

// Showrooms --------------------------------------------------------------------------------

/** A corner of somebody's idea of a room, standing where nobody lives. It's all measured from the middle of it, looking the way it faces. */
type Set = (put: (type: TypeKey, across: number, out: number, turn: number, variation?: number) => Thing | null, place: Place) => void;
const onTop = (place: Place, under: Thing | null, type: TypeKey, variation?: number): void => {
  const top = under && place.house.tops.get(place.room)?.find((each) => each.under === under);
  if (top) place.house.onto(top, type, variation);
};
const SETS: readonly Set[] = [
  // Sitting rooms.
  (put, place) => {
    const { house, room } = place;
    put('rug', 0, 0.35, 90);
    const sofa = put('sofa', 0, -0.9, 0);
    if (sofa) for (const across of [-0.44, 0.44]) house.add('cushion', room, { how: 'on', under: sofa, across, out: 0.02, turn: 0, rest: 1, leans: true });
    put('armchair', 1.15, 0.55, 250);
    const table = put('coffeeTable', -0.05, 0.1, 0);
    onTop(place, table, house.pick(['vase', 'book', 'plant', 'lavaLamp']));
    put('floorLamp', -1.2, -0.9, 0);
  },
  (put, place) => {
    const { house } = place;
    put('rug', 0, 0.2, 0);
    for (const [across, turn] of [[-0.72, 8], [0.72, -8]] as const) put('recliner', across, -0.75, turn);
    const table = put('bedside', 0, -0.95, 0);
    onTop(place, table, house.pick(['tableLamp', 'lavaLamp']));
    onTop(place, put('coffeeTable', 0, 0.55, 0), house.pick(['newspaper', 'vase', 'knickKnack']));
  },
  // And bedrooms.
  (put, place) => {
    const { house, room } = place;
    const bed = put('bed', 0, -0.35, 0);
    if (bed) {
      for (const across of [-0.33, 0.33]) house.add('pillow', room, { how: 'on', under: bed, across, out: -0.68, turn: whole(house.rng, [-5, 5]), rest: 0 });
      if (house.chance(0.35)) house.add(house.pick(['bear', 'pudge', 'folk'] as const), room, { how: 'on', under: bed, across: 0, out: -0.4, turn: 0, rest: 0 });
    }
    for (const side of [-1, 1]) onTop(place, put('bedside', side * 0.98, -1.15, 0), 'tableLamp');
    put('rug', 0, 0.9, 90);
  },
  // Dinner for four.
  (put, place) => {
    const { house } = place;
    const table = put('diningTable', 0, 0, 0);
    if (!table) return;
    const style = house.pick([0, 1]);
    const at = table.at as Extract<Thing['at'], { how: 'stand' }>;
    const [fx, fz] = turned(at.face);
    for (const [across, out, turn] of [[-0.29, 0.54, 180], [0.29, 0.54, 180], [-0.29, -0.54, 0], [0.29, -0.54, 0]] as const) house.tucked(table, at.x + across * fz + out * fx, at.z - across * fx + out * fz, at.face + turn, style);
    for (const type of ['plate', 'glass', 'plate', 'vase', 'glass'] as const) onTop(place, table, type);
    put('floorLamp', 1.15, -0.8, 0);
  },
  // Something for the younger customer.
  (put, place) => {
    const { house } = place;
    put('rug', 0, 0.1, 90);
    for (const [across, out] of [[-0.75, -0.6], [0.55, -0.75], [0.1, 0.5]] as const) put('beanBag', across, out, whole(house.rng, [0, 7]) * 45);
    const unit = put('bookcase', -0.1, -1.35, 0);
    if (unit) for (const level of [1, 2, 3]) place.fill(unit, level, house.pick([{ lavaLamp: 1 }, { knickKnack: 2, duck: 1 }, { book: 1 }, { plant: 1, vase: 1 }]), 0.5);
    put('floorLamp', 1.15, 0.2, 0);
  },
  // Working from home.
  (put, place) => {
    const { house } = place;
    const desk = put('desk', 0, -0.6, 0);
    onTop(place, desk, house.pick(['tableLamp', 'lavaLamp']));
    onTop(place, desk, house.pick(['globe', 'plant', 'mug']));
    put('officeChair', 0, 0.1, 180);
    put('bookcase', -1.25, -0.95, 0);
    put('filingCabinet', 1.2, -0.85, 0);
  },
  // Somewhere to keep it all.
  (put, place) => {
    const { house } = place;
    put('wardrobe', -0.75, -1, 0);
    onTop(place, put('chest', 0.2, -1, 0, house.pick([0, 1])), house.pick(['tableLamp', 'vase', 'mantelClock']));
    put('blanketBox', 1.05, -0.9, 0);
    put('longcase', 1.5, -1.1, 0);
  },
];

function showroom(at: (kind: RoomKind) => Place): void {
  const shop = at('showroom');
  const { house, room } = shop;
  const { x0, x1, z0 } = shop.size;
  const left = [...SETS];
  // In both windows, looking out at the road, and down either side of the way through.
  const spots: readonly (readonly [number, number, number])[] = [[x0 + 2, z0 + 2, 180], [x1 - 2.1, z0 + 2, 180], [x0 + 1.75, z0 + 5.9, 90], [x1 - 2.9, z0 + 6.6, 270], [x0 + 3.9, z0 + 10.1, 180], [x1 - 3.9, z0 + 10.1, 180]];
  for (const [x, z, face] of spots) {
    const set = (left.length ? left : [...SETS]).splice(Math.floor(house.rng() * left.length), 1)[0]!;
    const [fx, fz] = turned(face);
    set((type, across, out, turn, variation) => {
      const [px, pz] = [x + across * fz + out * fx, z - across * fx + out * fz];
      if (typeOf(type).under) return house.add(type, room, { how: 'stand', x: px, z: pz, face: face + turn }, variation);
      return house.chance(0.5 + shop.left * 0.6) ? house.stand(type, room, px, pz, face + turn, variation, 0) : null;
    }, shop);
  }
  const till = house.amid('counter', room, (x, z) => -Math.hypot(x - (x0 + x1) / 2, z - z0 - 6), [90, 270], { reach: 0.5, variation: house.pick([0, 1]) });
  if (till) {
    house.top(till, room, 1.4, 0.5);
    onTop(shop, till, 'till', 0);
    onTop(shop, till, 'letter');
    onTop(shop, till, house.pick(['mug', 'glasses', 'knickKnack']));
  }
  shop.hung({ picture: 5, mirror: 2, wallClock: 1, poster: 0.5 }, [6, 9]);
  // Still in the cellophane, out at the back.
  const depot = at('depot');
  const flat = (['bed', 'wardrobe', 'desk', 'diningTable', 'bookcase', 'workbench', 'tableFootball'] as const).filter((type) => typeOf(type).apart);
  for (let i = whole(house.rng, LEFT.flatPacked); i > 0; i--) depot.flatPacked(house.pick(flat));
  for (const type of ['mattress', 'recliner', 'sofa'] as const) if (house.chance(0.5)) depot.big(type);
  depot.stock(depot.row('palletRack', house.pick([1, 2]), { sides: ['back', 'right', 'left'] }), [{ cushion: 1 }, { tableLamp: 2, lavaLamp: 1, lampshade: 2 }, { vase: 1, plant: 0.5 }, { lampshade: 1, bigLampshade: 1 }, { alarmClock: 1, globe: 1 }], depot.left * 0.7);
  depot.stacks([{ of: { lampshade: 1 }, count: [1, 2] }, { of: { vase: 1 }, count: [1, 2] }, { of: { pillow: 1, blanket: 1 }, count: [1, 3] }, 'papers', { of: { cushion: 1 }, count: [1, 2] }], [1, 3], [1, 2]);
  office(at('office'));
  canteen(at('kitchen'));
}

// Workshops --------------------------------------------------------------------------------

const WALLS: Odds = { numberPlate: 4, hubcap: 3, enamelSign: 3, neonSign: 1, roadSign: 1, poster: 1, wallClock: 0.7 };
function workshop(at: (kind: RoomKind) => Place): void {
  const floor = at('depot');
  const { house } = floor;
  const bench = [...floor.row('workbench', house.pick([1, 2, 2]))];
  for (const unit of bench) for (const type of ['spanner', 'screwdriver', 'hammer', 'jar', 'mug', 'radio', 'hubcap', 'batteries', 'newspaper'] as const) if (house.chance(0.34)) onTop(floor, unit, type);
  for (const chest of floor.row('toolChest', house.pick([1, 1, 2]))) for (let drawer = 0; drawer < 3; drawer++) floor.into(chest, drawer, { spanner: 4, screwdriver: 4, hammer: 1, fuse: 0.5, batteries: 1, glasses: 0.4, teaTowel: 1, tinOpener: 0.2 }, [1, 4]);
  if (house.chance(0.7)) floor.into(floor.big('toolbox'), 0, { spanner: 3, screwdriver: 3, hammer: 1, crowbar: 0.5, batteries: 1, boltCutters: 0.3 }, [3, 5]);
  const [rack] = floor.row('palletRack', 1);
  if (rack) floor.stock([rack], [{ hubcap: 1 }, { jerrycan: 0.4, bucket: 1, extensionLead: 1 }, { hardHat: 1, lantern: 0.4, toolBelt: 0.2, cone: 1 }, { hubcap: 1, numberPlate: 1 }], floor.left);
  if (house.chance(0.5)) floor.big('filingCabinet');
  if (house.chance(LEFT.trafficLight)) floor.big('trafficLight');
  if (house.chance(0.2)) floor.big('bicycle');
  floor.hung(WALLS, [6, 10]);
  floor.stacks([{ of: { numberPlate: 1 }, count: [2, 3] }, { of: { spanner: 1, fuse: 1, screwdriver: 1 }, count: [2, 5] }, 'verge', 'papers'], [1, 3], [1, 2]);
  floor.loose({ cone: 1, hubcap: 2, jerrycan: 0.3, crowbar: 0.5, sledgehammer: 0.3, newspaper: 1, bucket: 1 }, [2, 4]);
  reception(at('hall'), { numberPlate: 1, neonSign: 0.4 });
  office(at('office'));
  cupboard(at('store'), { hammer: 1, hubcap: 0.6, jerrycan: 0.3 });
}

// Self storage ------------------------------------------------------------------------------

/** What somebody rented one of these for. */
type Story = { readonly often: number; readonly fill: (unit: Place) => void; /** Somebody's been in since, so it's open. */ readonly open?: true };
const STORIES: readonly Story[] = [
  // Between one house and the next, and then there weren't any.
  {
    often: 3,
    fill: (unit) => {
      const { house } = unit;
      const big = unit.bigs([['sofa', 0.6], ['wardrobe', 0.5], ['chest', 0.7], ['longcase', 0.15], ['armchair', 0.6], ['mattress', 0.5], ['bookcase', 0.5], ['bedside', 0.5], ['floorLamp', 0.5], ['bicycle', 0.25], ['dollsHouse', 0.12], ['birdcage', 0.2]]);
      for (const { type } of big.slice(0, 1)) if (type === 'sofa' && house.chance(0.4)) unit.loose({ rug: 1 }, [1, 1]);
      for (const each of big) if (each.type === 'chest') house.fill(each, ['smalls', 'clothes', 'linen']);
      unit.stacks(['crockery', 'clothes', 'toys', 'linen', 'papers', 'playroom', 'pans', 'songs', 'packed', 'odds'], [3, 5], [1, 3]);
      unit.about({ tableLamp: 2, photo: 2, mantelClock: 1, globe: 1, vase: 1, radio: 1 }, [2, 4]);
      unit.hung({ picture: 2, mirror: 1 }, [0, 2]);
    },
  },
  // Every one they ever found.
  {
    often: 2.4,
    fill: (unit) => {
      const { house } = unit;
      const { shown, hung = {}, stood = [], box } = INTERESTS[house.pick(TRAITS)];
      unit.stock(unit.row('shopShelves', 3, { variation: house.pick([0, 1]) }), [shown], 0.8);
      for (const type of stood) if (typeOf(type).kind === 'furniture') unit.big(type);
      if (Object.keys(hung).length) unit.hung(hung, [3, 6]);
      unit.stacks([box, box, box, 'papers'], [2, 4], [1, 2]);
      if (house.chance(0.6)) unit.big('chair');
      if (house.chance(0.4)) unit.big('floorLamp');
    },
  },
  // They were going to be enormous.
  {
    often: 1.6,
    fill: (unit) => {
      const { house, room } = unit;
      unit.bigs([['sofa', 0.7], ['armchair', 0.4], ['barStool', 1], ['cabinet', 0.5], ['dummy', 0.15], ['neonSign', 0]]);
      for (let i = whole(house.rng, [2, 3]); i > 0; i--) house.hang('guitar', room) ?? house.loose('guitar', room);
      unit.loose({ keyboard: 2, violin: 1, extensionLead: 2, lessonBook: 1, tankard: 1, tShirt: 2 }, [3, 5]);
      unit.about({ recordPlayer: 1, radio: 1, ashtray: 1, lavaLamp: 1, cigarettes: 0.5 }, [1, 3]);
      unit.stacks(['songs', 'songs', { of: { tShirt: 1 }, count: [5, 8] }, { of: { poster: 1 }, count: [2, 3] }, { of: { lessonBook: 1, record: 1 }, count: [3, 5] }], [2, 4], [1, 2]);
      unit.hung({ poster: 3, neonSign: 0.5 }, [2, 4]);
    },
  },
  // Saturdays and bank holidays, by the car park. He'd bought rather a lot of them.
  {
    often: 1.8,
    fill: (unit) => {
      const { house, room } = unit;
      const one = house.pick(['gnome', 'duck', 'mug', 'lavaLamp', 'bear', 'teapot', 'alarmClock', 'hubcap', 'shipInBottle', 'ball', 'topHat', 'pudge', 'trophy'] as const);
      // All the same one.
      const which = Math.floor(house.rng() * typeOf(one).variations.length);
      const units = unit.row('shopShelves', 4, { variation: 0 });
      for (const shelf of units) for (const level of RACKS.shopShelves!.levels.keys()) {
        if (house.chance(0.16)) continue;
        while (house.line(shelf, level, one, { variation: which, gap: house.between(0.015, 0.04) })) if (house.chance(0.05)) break;
      }
      for (let i = whole(house.rng, [1, 3]); i > 0; i--) {
        const box = house.against('cardboardBox', room, undefined, { out: 0.06 });
        const [wide, high, deep] = typeOf(one).size;
        if (box && high < 0.16 && wide * deep < 0.06) for (let n = whole(house.rng, [2, 3]); n > 0; n--) house.add(one, room, { how: 'in', unit: box, drawer: 0 }, which);
      }
      if (house.chance(0.4)) unit.loose({ umbrella: 1, aBoard: 0 }, [1, 1]);
    },
  },
  // Ready for it, as far as anyone was. They never got here.
  {
    often: 1,
    fill: (unit) => {
      const { house } = unit;
      const shelves = unit.row('shopShelves', 2, { variation: 0 });
      unit.stock(shelves, [{ tin: 3, jar: 1 }, { bottle: 1 }, { batteries: 1, bandage: 1, matches: 1, tinOpener: 0.5, lantern: 0.3 }, { longLife: 1, packet: 1, toiletRoll: 2 }], LEFT.hoard);
      unit.big('mattress');
      unit.loose({ jerrycan: 2, campingStove: 1, crowbar: 1, extensionLead: 1, hikingRucksack: 0.5, boltCutters: 0.5 }, [2, 3]);
      unit.stacks(['stash', 'stash', { of: { compost: 1 }, count: [1, 1] }, { of: { vegSeeds: 2, seeds: 1 }, count: [3, 5] }], [1, 2], [1, 2]);
      if (house.chance(0.35)) unit.big('planter');
    },
  },
  // Waiting for prices to go up.
  {
    often: 1.8,
    fill: (unit) => {
      unit.bigs([['longcase', 0.8], ['longcase', 0.3], ['sideboard', 0.6], ['armchair', 0.7], ['diningTable', 0.6], ['telescope', 0.35], ['blanketBox', 0.6], ['tinBath', 0.3], ['chair', 0.6], ['chair', 0.5]]);
      unit.about({ mantelClock: 3, globe: 2, shipInBottle: 2, stuffedOwl: 1, stuffedFox: 1, vase: 2, teapot: 2, tankard: 2, birdcage: 1, divingHelmet: 0.3, topHat: 0.6, binoculars: 1 }, [6, 9]);
      unit.hung({ picture: 4, mirror: 2, enamelSign: 1.5, stagHead: 0.7, wallClock: 1 }, [3, 5]);
      unit.stacks(['clockwork', 'specimens', 'crockery', { of: { teapot: 1, tankard: 1 }, count: [2, 4] }], [1, 3], [1, 2]);
    },
  },
  // It's all from films nobody saw.
  {
    often: 1.4,
    fill: (unit) => {
      const { house } = unit;
      unit.bigs([['dummy', 1], ['dummy', 0.7], ['trafficLight', 0.6], ['giantToy', 0.3], ['trafficLight', 0.15], ['longcase', 0.2], ['jukebox', 0.1]]);
      const shelves = unit.row('shopShelves', 2, { variation: 1 });
      unit.stock(shelves, [{ divingHelmet: 1, topHat: 2 }, { toyGun: 2, toySword: 1, saucer: 1 }, { toyRobot: 1, globe: 1, stuffedOwl: 1 }, { cityMonster: 2, mecha: 1, dinosaur: 1 }, { hardHat: 1, boxingGloves: 1 }], 0.7);
      unit.hung({ roadSign: 2, neonSign: 2, pubSign: 2, stagHead: 1, poster: 1, enamelSign: 1 }, [3, 5]);
      unit.stacks(['tricks', { of: { tShirt: 1, leatherJacket: 0.4, topHat: 1, flatCap: 1 }, count: [3, 5] }, 'depths'], [1, 2], [1, 2]);
      if (house.chance(0.5)) unit.loose({ toySword: 1, divingHelmet: 1, cone: 1 }, [1, 2]);
    },
  },
  // Five in the morning, every morning.
  {
    often: 1.4,
    fill: (unit) => {
      unit.bigs([['exerciseBike', 0.9], ['punchbag', 0.9], ['exerciseBike', 0.3], ['cabinet', 0.5], ['barStool', 0.6]]);
      unit.loose({ dumbbell: 4, boxingGloves: 2, ball: 1, runningShoes: 1, towel: 1, bottle: 0.6 }, [5, 8]);
      unit.about({ radio: 1, bottle: 0.5, towel: 1, trophy: 2 }, [1, 2]);
      unit.hung({ mirror: 3, poster: 2 }, [2, 4]);
      unit.stacks([{ of: { trophy: 1 }, count: [1, 2] }, { of: { towel: 3, tShirt: 2, sock: 1 }, count: [4, 7] }], [1, 1], [1, 2]);
    },
  },
  // Everything they'd ever taken up.
  {
    often: 2,
    fill: (unit) => {
      const { house, room } = unit;
      unit.bigs([['bicycle', 0.8], ['golfBag', 0.7], ['bicycle', 0.4], ['tableFootball', 0.25], ['tinBath', 0.1]]);
      for (const type of ['surfboard', 'skateboard', 'racket', 'skateboard', 'racket'] as const) if (house.chance(0.5)) house.hang(type, room);
      if (house.chance(0.4)) house.loose('sledge', room);
      unit.stock(unit.row('shopShelves', 1, { variation: 0 }), [{ ball: 1 }, { rollerSkates: 1, boxingGloves: 1 }, { trophy: 1 }, { flippers: 1, racket: 1, roundersBat: 1 }], 0.75);
      unit.loose({ ball: 2, racket: 1, skateboard: 1, cricketBat: 0.6, roundersBat: 0.6 }, [1, 3]);
      unit.stacks([{ of: { racket: 1, ball: 1, runningShoes: 1 }, count: [1, 3] }, 'shoes'], [1, 2], [1, 2]);
    },
  },
  // Out of an arcade on a pier. None of them was working when it shut.
  {
    often: 0.7,
    fill: (unit) => {
      const { house, room } = unit;
      unit.bigs([['arcade', 0.9], ['pinball', 0.7], ['jukebox', 0.35], ['tableFootball', 0.6], ['arcade', 0.5]]);
      for (const thing of house.things) if (thing.room === room && ['arcade', 'pinball', 'jukebox'].includes(thing.type) && house.chance(0.3)) house.add('fuse', room, { how: 'in', unit: thing, drawer: 0 });
      unit.hung({ neonSign: 2, poster: 1 }, [1, 3]);
      unit.stacks([{ of: { fuse: 1, extensionLead: 1 }, count: [2, 3] }, 'papers'], [1, 1], [1, 2]);
    },
  },
  // Signs of a business that had shut.
  {
    often: 1.2,
    fill: (unit) => {
      const { house } = unit;
      unit.bigs([['till', 0], ['vendingMachine', 0.35], ['desk', 0.7], ['filingCabinet', 0.8], ['officeChair', 0.7], ['filingCabinet', 0.5], ['counter', 0.4], ['aBoard', 0.7], ['waterCooler', 0]]);
      if (house.chance(0.4)) cooler(unit);
      unit.hung({ neonSign: 2, enamelSign: 1, pubSign: 1, wallClock: 1 }, [2, 3]);
      for (const unitOf of house.things.filter(({ type, room }) => room === unit.room && type === 'filingCabinet')) house.fill(unitOf, ['papers', house.pick(PAPERS), house.pick(PAPERS)]);
      unit.stacks(['papers', 'papers', 'crockery', { of: { enamelSign: 0, mug: 1, glass: 1 }, count: [3, 5] }], [2, 4], [1, 3]);
      unit.about(DESK, [2, 4]);
    },
  },
  // An allotment, over the winter.
  {
    often: 1.3,
    fill: (unit) => {
      const { house } = unit;
      unit.bigs([['planter', 1], ['planter', 0.6], ['waterButt', 0.4], ['workbench', 0.35], ['chair', 0.3]]);
      unit.loose({ compost: 3, wateringCan: 2, bucket: 1, gnome: 2, boltCutters: 0.3 }, [3, 5]);
      unit.stock(unit.row('shopShelves', 1, { variation: 0 }), [{ gnome: 2, wateringCan: 1 }, { seeds: 1, vegSeeds: 2, jar: 1 }, { plant: 1 }, { bucket: 1, lantern: 0.4 }], 0.7);
      unit.stacks(['potting', { of: { vegSeeds: 1 }, count: [3, 6] }, { of: { compost: 1 }, count: [1, 1] }], [1, 2], [1, 1]);
      if (house.chance(0.3)) unit.hung({ wallClock: 1, enamelSign: 1 }, [1, 1]);
    },
  },
  // Paid up for years ahead, with one thing in it.
  {
    often: 1,
    fill: (unit) => {
      const { house, room } = unit;
      const { x, z } = unit.size;
      const type = house.pick(['chair', 'duck', 'dummy', 'bear', 'television', 'giantToy', 'longcase', 'gnome', 'trophy', 'birdcage', 'punchbag'] as const);
      const face = FACES[house.plan.rooms[room]!.openings.front ? 'back' : house.plan.rooms[room]!.openings.left ? 'right' : 'left'];
      if (typeOf(type).kind === 'furniture') house.stand(type, room, x, z, face);
      else house.add(type, room, { how: 'stand', x, z, face, rest: 0 });
    },
  },
  // Somebody's been living in it. They've been gone a while.
  {
    often: 1.4,
    open: true,
    fill: (unit) => {
      const { house, room } = unit;
      const bed = house.against('mattress', room);
      if (bed) {
        house.add('pillow', room, { how: 'on', under: bed, across: 0, out: -0.68, turn: 6, rest: 0 });
        house.add('blanket', room, { how: 'on', under: bed, across: 0.05, out: 0.3, turn: -8, rest: 0 });
      }
      unit.bigs([['bedside', 0.6], ['chair', 0.7], ['cabinet', 0.6]]);
      unit.about({ lantern: 1.4, book: 3, mug: 2, tin: 0.8, matches: 1, photo: 2, glasses: 1, alarmClock: 1, cards: 1 }, [3, 5]);
      unit.loose({ bucket: 2, book: 3, bottle: 0.5, shoes: 1, milkBottle: 1, newspaper: 1, campingStove: 0.5, hikingRucksack: 0.25, roundersBat: 0.4 }, [4, 6]);
      unit.stack(['stash'], 1);
      unit.hung({ poster: 1, photo: 1, wallClock: 1 }, [1, 3]);
    },
  },
];

function storage(house: House, left: Left, share: number): void {
  const { plan, kinds } = house;
  const stories = [...STORIES];
  const rooms = house.rooms.filter((room) => kinds[room]!.startsWith('unit'));
  // In any order, so that it's not always the big ones at the back that get the best of it.
  while (rooms.length) {
    const [room] = rooms.splice(Math.floor(house.rng() * rooms.length), 1) as [number];
    const number = Number(kinds[room]!.slice(4));
    const door = plan.doors.findIndex((each, i) => numberOf(plan, each) === number && house.owns(i));
    const empty = house.chance(LEFT.toLet);
    let story: Story | null = null;
    if (!empty && stories.length) {
      let at = house.rng() * stories.reduce((sum, { often }) => sum + often, 0);
      story = stories.splice(Math.max(stories.findIndex(({ often }) => (at -= often) < 0), 0), 1)[0]!;
    }
    story?.fill(new Place(house, room, share));
    if (!story) {
      if (house.chance(0.3)) new Place(house, room, share).loose({ newspaper: 1, sock: 1, cone: 0.3, duck: 0.2 }, [1, 1]);
    }
    if (door < 0) continue;
    // Nobody locks up an empty one. Of the rest, one or two have been left, or got into.
    if (!story || story.open || house.chance(LEFT.gotInto)) left.angles[door] = house.chance(0.5) ? DOORS.widest : 0;
    else left.locked.push(door);
  }
  const desk = new Place(house, house.of('hall'), share);
  reception(desk, { poster: 1 });
  desk.stacks([{ of: { extensionLead: 0, toiletRoll: 1, teaTowel: 1 }, count: [1, 3] }, 'papers'], [0, 2], [1, 2]);
  if (house.chance(LEFT.cutters)) house.about(desk.room, 'boltCutters') ?? house.loose('boltCutters', desk.room);
  const passage = new Place(house, house.of('passage'), share);
  passage.loose({ newspaper: 1, sock: 1, shoes: 1, umbrella: 0.5 }, [0, 1]);
}

/** Fits out every building on the estate, and sees to the padlocks. */
export function works(houses: readonly House[], owners: readonly Owner[], left: Left, seed: number): void {
  const rng: Rng = makeRng(seed ^ 0x1b873593);
  const fitted: Readonly<Record<Exclude<Works, 'storage'>, (at: (kind: RoomKind) => Place) => void>> = { warehouse, showroom, workshop };
  houses.forEach((house, i) => {
    const { works: kind } = house.plan.houses[house.index]!.unit!;
    house.rng = rng;
    const share = STOCK.left[owners[i]!.since];
    if (kind === 'storage') storage(house, left, share);
    else fitted[kind]((room) => new Place(house, house.of(room), share));
  });
}
