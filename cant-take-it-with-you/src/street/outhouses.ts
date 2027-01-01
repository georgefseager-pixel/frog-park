/** What's in the sheds and greenhouses at the bottom of people's gardens: tools, if you're lucky, and whatever there was no room for indoors. */
import { OUTHOUSES, outhousesOf, outhouseWalls, plotAt, YARD, type Extent, type Outhouse, type Plan } from '../house/plan';
import { typeOf, type TypeKey } from '../items/catalogue';
import { makeRng, type Rng } from '../rng';
import { oneOf, whole, type ContentKind } from '../rummage/fill';
import { SHEDS } from '../tuning';
import { sizeOn, type House, type Thing } from './furnish';
import type { Odds } from './owners';

/** What's left lying on the bench and the shelf, and what's stood on the floor. */
const LYING: Readonly<Record<Outhouse, Odds>> = {
  shed: {
    wateringCan: 2, seeds: 1.4, plant: 1, mug: 1.3, jar: 1, newspaper: 1, radio: 0.5, gnome: 0.6, toyCar: 0.4, kettle: 0.4, screwdriver: 0.9, spanner: 0.9, batteries: 0.45, canister: 0.45,
    crowbar: 0.3, extensionLead: 0.4, tin: 0.3, fuse: 0.3, cricketBat: 0.3, umbrella: 0.4, flippers: 0.3, track: 0.3, locomotive: 0.12, birdcage: 0.2, binoculars: 0.1, divingHelmet: 0.03,
  },
  greenhouse: { plant: 4, wateringCan: 2, seeds: 2.6, mug: 1, gnome: 1, jar: 0.6, newspaper: 0.7, radio: 0.25, glasses: 0.3, spanner: 0.15, screwdriver: 0.2 },
};
const STOOD: Readonly<Record<Outhouse, Odds>> = {
  shed: { cardboardBox: 3.4, cone: 1, gnome: 1, suitcase: 0.6, chair: 0.7, floorLamp: 0.4, birdcage: 0.4, roadSign: 0.3, telescope: 0.1, wateringCan: 0.8, blanketBox: 0.3 },
  greenhouse: { gnome: 1.2, wateringCan: 1, cardboardBox: 0.5, chair: 0.6, cone: 0.3 },
};
/** What people put in boxes and then put in the shed. */
const BOXED: readonly ContentKind[] = ['odds', 'shoes', 'papers', 'linen', 'odds'];

/** One of them, and what room's left in it. */
class Shed {
  readonly walls: Extent;
  /** How far along each shelf has been filled, going from the left. */
  readonly #along: number[];
  /** Places on the floor nothing's standing in: under the bench, and out in the corner by the window. */
  readonly #floor: { readonly x: number; readonly z: number; readonly wide: number; readonly deep: number; readonly high: number; readonly face: number }[];

  constructor(
    readonly kind: Outhouse,
    lump: Parameters<typeof outhouseWalls>[0],
    readonly house: House,
    readonly rng: Rng,
  ) {
    const { thick, shelves, door } = OUTHOUSES[kind];
    const walls = outhouseWalls(lump);
    this.walls = { x0: walls.x0 + thick, x1: walls.x1 - thick, z0: walls.z0 + thick, z1: walls.z1 - thick };
    const { x0, x1, z0, z1 } = this.walls;
    this.#along = shelves.map(() => x0 + 0.06 + rng() * 0.1);
    const [bench] = shelves;
    const third = (x1 - x0 - 0.2) / 3;
    this.#floor = [0.5, 1.5, 2.5].map((i) => ({ x: x0 + 0.1 + third * i, z: z1 - 0.03, wide: third - 0.02, deep: 0.56, high: bench.top - bench.thick - 0.03, face: 180 }));
    // Clear of the door, and of the way from it to the bench.
    const from = lump.x + door.at + door.width / 2 + 0.12;
    if (kind === 'shed') this.#floor.push({ x: (from + x1 - 0.03) / 2, z: z0 + 0.66, wide: x1 - from - 0.03, deep: 0.64, high: 1.7, face: 0 });
  }

  /** On the bench, or the shelf over it. */
  lay(type: TypeKey, variation?: number): Thing | null {
    const { shelves } = OUTHOUSES[this.kind];
    const rest = 0;
    const [wide, deep, high] = sizeOn(type, rest);
    const levels = shelves.map((_, i) => i).filter((i) => {
      const room = (shelves[i + 1]?.top ?? OUTHOUSES[this.kind].eaves) - shelves[i]!.top - 0.06;
      return deep < shelves[i]!.deep - 0.02 && high < room && this.#along[i]! + wide < this.walls.x1 - 0.05;
    });
    const level = levels[Math.floor(this.rng() * levels.length)];
    if (level === undefined) return null;
    const { top, deep: out } = shelves[level]!;
    const x = this.#along[level]! + wide / 2;
    this.#along[level] = x + wide / 2 + 0.03 + this.rng() * 0.25;
    return this.house.setOut(type, { x, z: this.walls.z1 - 0.02 - Math.max(deep / 2, this.rng() * (out - 0.04 - deep) + deep / 2), from: YARD.ground + top + 0.02, face: 180 + Math.round((this.rng() - 0.5) * (wide > 0.25 ? 10 : 40)), rest }, variation);
  }

  /** On the floor, under the bench if it's low enough. */
  stow(type: TypeKey, variation?: number): Thing | null {
    const [wide, deep, high] = sizeOn(type, 0);
    const fitting = this.#floor.filter((place) => wide < place.wide && deep < place.deep && high < place.high);
    const place = fitting[Math.floor(this.rng() * fitting.length)];
    if (!place) return null;
    this.#floor.splice(this.#floor.indexOf(place), 1);
    // Up against the wall behind it.
    const z = place.face ? place.z - deep / 2 - 0.02 : place.z - 0.62 + deep / 2;
    return this.house.setOut(type, { x: place.x, z, from: YARD.ground + 0.03, face: place.face + Math.round((this.rng() - 0.5) * 8), rest: 0 }, variation);
  }
}

export type Sheds = readonly Shed[];

/** All of them, with what you'd expect in each. Some have next to nothing. */
export function stock(plan: Plan, houses: readonly House[], seed: number): Sheds {
  const rng = makeRng(seed ^ 0x1b873593);
  return outhousesOf(plan).map((lump) => {
    const house = houses[plotAt(plan, lump.x)]!;
    const shed = new Shed(lump.kind, lump, house, rng);
    const was = house.rng;
    house.rng = rng;
    const bare = rng() < SHEDS.bare;
    for (let i = bare ? 1 : whole(rng, SHEDS.lying[lump.kind]); i > 0; i--) shed.lay(oneOf(rng, LYING[lump.kind]));
    for (let i = bare ? 0 : whole(rng, SHEDS.stood[lump.kind]); i > 0; i--) {
      const thing = shed.stow(oneOf(rng, STOOD[lump.kind]));
      if (thing && typeOf(thing.type).drawers) house.fill(thing, [BOXED[Math.floor(rng() * BOXED.length)]!]);
    }
    house.rng = was;
    return shed;
  });
}

