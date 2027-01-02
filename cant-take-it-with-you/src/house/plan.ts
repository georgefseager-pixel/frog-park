/**
 * Places as numbers: rooms, doors, what's solid, and where you can't walk.
 * Metres; x runs right, y up, and the street is at -z.
 */
import type { Block, Step } from '../player/walk';
import { VAN_SQUARE } from '../tuning';

export type Side = 'front' | 'back' | 'left' | 'right';
export type Opening = {
  readonly kind: 'window' | 'doorway';
  /** Middle, measured along the wall in house coordinates. */
  readonly at: number;
  readonly width: number;
  readonly bottom: number;
  readonly height: number;
  /** A window with nothing to draw across it. */
  readonly bare?: true;
  /** The front of a shop: one big pane, and no part of it opens. */
  readonly plate?: true;
};
export type Extent = { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
export type RoomPlan = {
  readonly name: string;
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  readonly thick: Readonly<Record<Side, number>>;
  readonly openings: Readonly<Partial<Record<Side, readonly Opening[]>>>;
  /** The window or door that daylight comes in by. */
  readonly light: { readonly side: Side; readonly at: number };
  readonly paper: string;
  readonly floor: 'boards' | 'carpet' | 'lino' | 'concrete';
  /** Curtain colour, or null for none. */
  readonly curtains: string | null;
  /** What the paper and the floor are coloured with, over their own pattern. */
  readonly tint?: string;
  readonly floorTint?: string;
  /** How high its floor is, for rooms upstairs. Everything else about a room is measured from there. */
  readonly y?: number;
  /** How high it is to the ceiling, where that isn't the usual. */
  readonly high?: number;
  /** Clear sheets in the roof, over somewhere with no windows to speak of. */
  readonly rooflights?: readonly Extent[];
};

/** A straight flight against a wall, closed in underneath. It goes up along z, one way or the other. */
export type StairPlan = {
  /** The rooms at the bottom and the top of it. */
  readonly hall: number;
  readonly landing: number;
  readonly x0: number;
  readonly x1: number;
  /** Where the first step starts and the last one ends. */
  readonly from: number;
  readonly to: number;
  /** Which side the banister's on. The other side's a wall. */
  readonly open: 1 | -1;
};

/** Front and back doors, doors between rooms, and gates, sheds and greenhouses in the garden. Shutters go up, and the rest swing. */
export type DoorKind = 'front' | 'back' | 'inside' | 'gate' | 'shed' | 'greenhouse' | 'shutter';
/** Whether a door has the open air on both sides of it, as far as rooms go. */
export const inGarden = (kind: DoorKind): boolean => kind === 'gate' || kind === 'shed' || kind === 'greenhouse';

/** Ribbed steel that goes up into a box over the top. `into` is the side of the wall it runs down, this far out from it. */
export const SHUTTER = { off: 0.055, guide: 0.07, box: 0.3 } as const;
export const isShutter = ({ kind }: Pick<DoorPlan, 'kind'>): boolean => kind === 'shutter';

/** What's painted over the shutter of somebody's storage unit, or null for any other door. Those are the ones with a padlock on. */
export function numberOf({ rooms }: Pick<Plan, 'rooms'>, { kind, x, z, along, into }: DoorPlan): number | null {
  if (kind !== 'shutter') return null;
  const [px, pz] = along === 'x' ? [x, z + into * 0.5] : [x + into * 0.5, z];
  const name = rooms.find((room) => px > room.x0 && px < room.x1 && pz > room.z0 && pz < room.z1)?.name;
  return name?.startsWith('unit') ? Number(name.slice(4)) : null;
}

/** A door that swings. It's hung in the middle of its wall, and shut to begin with. */
export type DoorPlan = {
  readonly x: number;
  readonly z: number;
  /** The way it runs when it's shut. */
  readonly along: 'x' | 'z';
  readonly width: number;
  readonly height: number;
  /** Which end the hinges are, and which side it opens to, as directions along the axes. */
  readonly hinge: 1 | -1;
  readonly into: 1 | -1;
  readonly kind: DoorKind;
  /** Wall it's set in, face to face. */
  readonly deep: number;
  /** How high the floor is there. */
  readonly y?: number;
  /** The front door of a shop, which is mostly glass. */
  readonly shop?: true;
};

/** Worktop along a wall, with a basin or sink in it. */
export type CounterPlan = {
  readonly room: number;
  readonly side: Side;
  /** Ends, along the wall in house coordinates. */
  readonly from: number;
  readonly to: number;
  readonly sink: number;
  readonly kind: 'kitchen' | 'basin';
};

/** Where a street is. Ones from before you could choose don't say, and they're all in the suburbs. */
export type Region = 'suburbs' | 'highStreet' | 'estate';
/** What a shop was. */
export type Trade = 'charity' | 'pub' | 'toys' | 'books' | 'music' | 'corner' | 'cafe';
/** `look` picks out one of the names it could have over the door, and what goes with it. */
export type ShopPlan = { readonly trade: Trade; readonly look: number };

/** What somewhere on an industrial estate was for. */
export type Works = 'warehouse' | 'showroom' | 'storage' | 'workshop';
export type WorksPlan = { readonly works: Works; readonly look: number };

export type Placement = { readonly type: string; readonly variation: number; readonly x: number; readonly z: number; readonly face: number; readonly y?: number };

/** One house of however many there are, and the ground it stands in. */
export type HousePlan = {
  /** Its rooms, as the first of them and the one after the last. */
  readonly rooms: readonly [from: number, to: number];
  /** Outside faces. */
  readonly outer: Extent;
  /** Middle of the gate, the path and the front door. */
  readonly gate: number;
  readonly brick: string;
  readonly chimney: ChimneyPlan | null;
  /** Bath and lavatory, if there's a bathroom. */
  readonly bathroom: number | null;
  /** Its ground: from side to side, and how far back it goes. */
  readonly plot: { readonly x0: number; readonly x1: number; readonly z1: number };
  /** How many floors it has, if it's more than one. */
  readonly storeys?: number;
  /** Somewhere to put a car in front of it, from side to side, with a gap in the wall to get there. */
  readonly drive?: readonly [from: number, to: number];
  /** With a shop downstairs. It's right on the pavement, and has a walled yard behind it. */
  readonly shop?: ShopPlan;
  /** The yard, if that isn't all the ground there is at the back. */
  readonly yard?: Extent;
  /** On an industrial estate. There's nothing in front of it but concrete, and the van can go right up to it. */
  readonly unit?: WorksPlan;
  /** How high the walls go up, if it's one tall room and not a floor at a time. */
  readonly eaves?: number;
  /** A lavatory and nowhere to have a bath. */
  readonly washroom?: true;
};

/** Something that runs along the ground and can't be got past. `at` is the line it follows. */
export type Fence = {
  readonly kind: 'panels' | 'hedge' | 'wall' | 'palisade';
  readonly along: 'x' | 'z';
  readonly at: number;
  readonly from: number;
  readonly to: number;
};

/** Something standing about outside. */
export type LumpKind = 'shed' | 'bins' | 'car' | 'greenhouse' | 'lamp' | 'skip' | 'works' | 'branch' | 'pallets' | 'drums' | 'poles' | 'butt' | 'tyres' | 'crates' | 'bench' | 'postbox' | 'forklift' | 'lorry' | 'container' | 'board';
export type Lump = { readonly kind: LumpKind; readonly x: number; readonly z: number; readonly turn: 0 | 1; readonly seed: number; /** How high the ground is, if it isn't where they usually are. */ readonly y?: number };

/** Where the van is: the middle of its back edge, on the ground. At 0 it points away from the houses, the way you do. */
export type VanPose = { readonly x: number; readonly z: number; readonly yaw: number };

export type Plan = {
  readonly name: 'home' | 'street';
  readonly region?: Region;
  readonly houses: readonly HousePlan[];
  readonly rooms: readonly RoomPlan[];
  readonly doors: readonly DoorPlan[];
  readonly stairs?: readonly StairPlan[];
  readonly counters: readonly CounterPlan[];
  readonly radiators: readonly { readonly room: number; readonly side: Side; readonly at: number; readonly width: number }[];
  /** Kitchen units and the like, fixed to the house. */
  readonly fitted: readonly Placement[];
  readonly fences: readonly Fence[];
  readonly lumps: readonly Lump[];
  /** The inside face of the front garden walls. Everything across the street is measured from here. */
  readonly wall: number;
  /** Where the van is when you come, along the road, and how far you can go either way. */
  readonly van: number;
  readonly left: number;
  readonly right: number;
  /** Which end of the road is open: -1 is the left. Streets saved before the van could be driven don't say. */
  readonly exit?: -1 | 1;
  /** Just where the van is when you come, and which way it points. */
  readonly start?: VanPose;
  /** Home only: the fence all the way round, and the middle of the gate in the front of it. */
  readonly fence?: Extent & { readonly gate: number };
  /** Somewhere safe on the floor, for anything that would otherwise be lost. */
  readonly safe: readonly [number, number, number];
};

export type ChimneyPlan = {
  readonly room: number;
  /** Which wall it's built against. */
  readonly side: 'left' | 'right';
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly mantel: number;
  readonly fire: { readonly width: number; readonly height: number };
};

export type Solid = {
  readonly size: readonly [number, number, number];
  readonly at: readonly [number, number, number];
  /**
   * Walls are what pictures hang on. Skirting is in the way, but nothing can stand on it.
   * A limit is only as far as you can go: there's nothing there to see, and nobody else minds it.
   * Stairs are got up by way of their slope. A rail is in the way, but you can see past it.
   */
  readonly kind: 'floor' | 'wall' | 'fixture' | 'skirting' | 'van' | 'limit' | 'glass' | 'stair' | 'rail';
  /** Skirting only: which way is out into the room, as x and z. Its top falls away to that side. */
  readonly out?: readonly [number, number];
  /** Stands on something wider, which is already in the way of anybody walking. */
  readonly above?: true;
};

/** Heights and depths out at the front, the same everywhere. */
export const YARD = {
  ground: -0.12,
  road: -0.22,
  garden: 4.4,
  wall: { thick: 0.22, height: 0.62 },
  gateWide: 1.5,
  pavement: 2.6,
  kerb: 0.14,
  roadWide: 6.2,
  /** How far you can go along the street at home, either way from the gate. */
  along: 9,
  fence: { high: 1.74, thick: 0.05 },
  palisade: 2.1,
  hedge: { high: 1.5, thick: 0.7 },
} as const;

export const HEIGHT = 2.5;
/** From the floor of a room to its ceiling. */
export const highOf = ({ high = HEIGHT }: Pick<RoomPlan, 'high'>): number => high;
/** From one floor to the next: a room, and the boards and joists over it. */
export const STOREY = 2.75;
/** Anyone whose feet are higher than this is upstairs, which happens half way up. */
export const HALFWAY = STOREY / 2;
/** Anything higher than this is, whatever it's standing on. Nothing downstairs reaches it. */
const OVERHEAD = HEIGHT + 0.12;
export const storeyOf = (y: number): 0 | 1 => (y > HALFWAY ? 1 : 0);
const storeyOfRoom = ({ y = 0 }: RoomPlan): 0 | 1 => (y > OVERHEAD ? 1 : 0);
/** Steps to a flight, counting the last one up on to the landing. */
export const STEPS = 13;
export const RAIL = { high: 0.9, thick: 0.05 } as const;
/** How far before the first step you start to go up. */
const TOE = 0.15;
/** How high you are on a flight of stairs. */
export function climbAt({ from, to }: Pick<StairPlan, 'from' | 'to'>, z: number): number {
  const start = from - Math.sign(to - from) * TOE;
  return Math.min(Math.max((z - start) / (to - start), 0), 1) * STOREY;
}
/** The floor a flight takes up, or the hole in the one above. */
export const wellOf = ({ x0, x1, from, to }: StairPlan): Extent => ({ x0, x1, z0: Math.min(from, to), z1: Math.max(from, to) });
/**
 * The cars people left behind: how long each kind is, and how far along its wheels are. Its boot goes in this far from the back, and that's
 * where anyone stands to look in it.
 */
export const CARS = {
  hatch: { long: 3.88, wheels: [0.68, 3.12], solid: [[0, 3.88, 0.75], [0, 3.35, 0.83], [0, 2.9, 0.9], [0.62, 2.4, 1.4]] },
  saloon: { long: 4.085, wheels: [0.8, 3.3], solid: [[0, 4.085, 0.75], [0, 3.55, 0.83], [0, 3.1, 0.9], [1, 2.7, 1.38]] },
  estate: { long: 4.085, wheels: [0.8, 3.3], solid: [[0, 4.085, 0.75], [0, 3.55, 0.83], [0, 3.1, 0.9], [0.3, 2.7, 1.4]] },
} as const;
/** How far in from the back edge of a car its boot is hung, as an item of its own. */
export const BOOT = { deep: 0.6 } as const;
export type CarStyle = keyof typeof CARS;
export const CAR_STYLES = Object.keys(CARS) as CarStyle[];

/** What colours they come in. */
export const CAR_PAINTS = ['red', 'blue', 'white', 'green', 'sand', 'brown', 'grey'] as const;
export type CarPaint = (typeof CAR_PAINTS)[number];

/** Which kind one is, what colour, and which way round. `x` and `z` are the middle of its back edge, and it goes along minus z from there when it isn't turned. */
export function carOf({ x, z, turn, seed }: Pick<Lump, 'x' | 'z' | 'turn' | 'seed'>): { readonly style: CarStyle; readonly paint: CarPaint; readonly x: number; readonly z: number; readonly yaw: number } {
  const style = CAR_STYLES[Math.floor(seed / 7) % CAR_STYLES.length]!;
  // One that's slewed across the road has its nose in the far hedge, so that you can get at the back of it.
  const yaw = turn ? 0 : seed % 2 ? Math.PI / 2 : -Math.PI / 2;
  const half = CARS[style].long / 2;
  return { style, paint: CAR_PAINTS[seed % CAR_PAINTS.length]!, x: x + Math.sin(yaw) * half, z: z + Math.cos(yaw) * half, yaw };
}

/** How big each thing standing about outside is: width, height and depth. */
export const LUMPS: Readonly<Record<Lump['kind'], readonly [number, number, number]>> = {
  shed: [2.2, 2.3, 1.75],
  greenhouse: [2.2, 2.36, 1.75],
  bins: [1.3, 1.05, 0.65],
  car: [4.1, 1.42, 1.72],
  lamp: [0.2, 5.2, 0.2],
  skip: [3.5, 1.3, 1.75],
  works: [2.7, 1, 2.3],
  branch: [3.4, 0.95, 1.3],
  pallets: [1.2, 0.95, 1],
  drums: [1.25, 0.9, 0.65],
  poles: [3.2, 0.5, 0.5],
  butt: [0.6, 1.1, 0.6],
  tyres: [0.7, 0.8, 0.7],
  crates: [0.95, 1.1, 0.42],
  bench: [1.6, 0.86, 0.5],
  postbox: [0.5, 1.5, 0.5],
  forklift: [1.15, 2.15, 2.9],
  lorry: [7.3, 3.1, 2.3],
  container: [6.06, 2.59, 2.44],
  board: [1.3, 1.75, 0.14],
};

/**
 * The ones you can go in. They face the street, and everything's measured from the ground and the middle of them: how thick the walls are
 * and how far in from the edge of the roof, how high they go, the door, and what there is along the back to put things on.
 */
export const OUTHOUSES = {
  shed: { thick: 0.05, inset: 0.05, eaves: 1.9, door: { at: -0.5, width: 0.82, height: 1.8 }, shelves: [{ top: 0.86, deep: 0.44, thick: 0.035 }, { top: 1.4, deep: 0.25, thick: 0.03 }] },
  greenhouse: { thick: 0.03, inset: 0.04, eaves: 1.62, door: { at: 0, width: 0.82, height: 1.8 }, shelves: [{ top: 0.76, deep: 0.44, thick: 0.03 }] },
} as const;
export type Outhouse = keyof typeof OUTHOUSES;
export const isOuthouse = (kind: string): kind is Outhouse => kind in OUTHOUSES;

/** The outside of its walls. */
export function outhouseWalls({ kind, x, z }: Lump & { readonly kind: Outhouse }): Extent {
  const [wide, , deep] = LUMPS[kind];
  const { inset } = OUTHOUSES[kind];
  return { x0: x - wide / 2 + inset, x1: x + wide / 2 - inset, z0: z - deep / 2 + inset, z1: z + deep / 2 - inset };
}

/** The door for one, which opens out into the garden. */
export function doorFor(lump: Lump): DoorPlan[] {
  const { kind } = lump;
  if (!isOuthouse(kind)) return [];
  const { thick, door } = OUTHOUSES[kind];
  const { z0 } = outhouseWalls({ ...lump, kind });
  return [{ x: lump.x + door.at, z: z0 + thick / 2, along: 'x', width: door.width, height: door.height, hinge: -1, into: -1, kind, deep: thick, y: YARD.ground }];
}

/** Which door is the door to this, or -1. In streets from before you could go in them there isn't one, and they're nailed up. */
export const doorOf = ({ doors }: Pick<Plan, 'doors'>, lump: Lump): number => doors.findIndex(({ kind, x, z }) => kind === lump.kind && Math.abs(x - lump.x) < 1.2 && Math.abs(z - lump.z) < 1.2);

/** Every shed and greenhouse you can go in. */
export const outhousesOf = (plan: Pick<Plan, 'doors' | 'lumps'>): (Lump & { readonly kind: Outhouse })[] =>
  plan.lumps.filter((lump): lump is Lump & { readonly kind: Outhouse } => isOuthouse(lump.kind) && doorOf(plan, lump) >= 0);

/** The one you're standing in, if you are. */
export const outhouseAt = (plan: Pick<Plan, 'doors' | 'lumps'>, x: number, z: number, y = 0): Outhouse | null =>
  (y < HALFWAY &&
    outhousesOf(plan).find((lump) => {
      const { x0, x1, z0, z1 } = outhouseWalls(lump);
      return x > x0 && x < x1 && z > z0 && z < z1;
    })?.kind) ||
  null;

/** Which parked car, if any, a place out of doors is up against, as its number among the lumps. */
export function carAt({ lumps }: Pick<Plan, 'lumps'>, x: number, z: number, near = 0.15): number | null {
  const [long, , wide] = LUMPS.car;
  const found = lumps.findIndex((lump) => {
    const [dx, dz] = [Math.abs(x - lump.x), Math.abs(z - lump.z)];
    return lump.kind === 'car' && dx < (lump.turn ? wide : long) / 2 + near && dz < (lump.turn ? long : wide) / 2 + near;
  });
  return found < 0 ? null : found;
}

export const COUNTER = { depth: 0.6, height: 0.9, unit: 0.6875 };
export const OUTER = 0.28;
export const INNER = 0.07;
const FRONT_WINDOW = { kind: 'window', width: 2, bottom: 0.82, height: 1.36 } as const;
const HOME_DOORWAY = { kind: 'doorway', at: 1.3, width: 0.86, bottom: 0, height: 2.02 } as const;
const doorway = (at: number, width = 0.82, height = 2.02) => ({ kind: 'doorway', at, width, bottom: 0, height }) as const;
const walls = (front: number, back: number, left: number, right: number) => ({ front, back, left, right });

/** What every fireplace measures. */
export const HEARTH = { width: 1.36, depth: 0.34, mantel: 1.14, fire: { width: 0.56, height: 0.66 } } as const;

/** One house between two hedges, with no way round to the back. */
function alone(house: Omit<HousePlan, 'plot'>): Pick<Plan, 'houses' | 'fences' | 'lumps' | 'wall' | 'van' | 'left' | 'right'> {
  const { outer, gate } = house;
  const plot = { x0: outer.x0 - 0.9, x1: outer.x1 + 0.9, z1: outer.z1 };
  const wall = outer.z0 - YARD.garden;
  return {
    houses: [{ ...house, plot }],
    fences: [
      { kind: 'hedge', along: 'z', at: plot.x0 - 0.35, from: wall - 0.05, to: outer.z0 + 0.6 },
      { kind: 'hedge', along: 'z', at: plot.x1 + 0.35, from: wall - 0.05, to: outer.z0 + 0.6 },
      { kind: 'panels', along: 'x', at: outer.z0 + 0.04, from: plot.x0, to: outer.x0 },
      { kind: 'panels', along: 'x', at: outer.z0 + 0.04, from: outer.x1, to: plot.x1 },
    ],
    lumps: [],
    wall,
    van: gate,
    left: gate - YARD.along,
    right: gate + YARD.along,
  };
}

/** At the bottom of the garden, with nothing in it until you put something there. */
const HOME_SHED: Lump = { kind: 'shed', x: -6.9, z: 10.1, turn: 0, seed: 7 };

/** Your own place: two rooms, and the first thing in it is a mattress. */
export const HOME: Plan = {
  name: 'home',
  rooms: [
    {
      name: 'bedroom',
      x0: -2.2,
      x1: 2.2,
      z0: -2.5,
      z1: 2.5,
      thick: walls(OUTER, OUTER, OUTER, INNER),
      openings: { front: [{ ...FRONT_WINDOW, at: 0.1 }], right: [HOME_DOORWAY] },
      light: { side: 'front', at: 0.1 },
      paper: 'sprig',
      floor: 'boards',
      curtains: '#8b7a5e',
    },
    {
      name: 'living',
      x0: 2.34,
      x1: 7.34,
      z0: -2.5,
      z1: 4.1,
      thick: walls(OUTER, OUTER, INNER, OUTER),
      openings: {
        front: [{ ...FRONT_WINDOW, at: 4.7 }, doorway(6.6, 0.88, 2.04)],
        left: [HOME_DOORWAY],
        right: [{ kind: 'window', at: 2.4, width: 1.2, bottom: 1.08, height: 1.05, bare: true }],
      },
      light: { side: 'front', at: 4.7 },
      paper: 'trellis',
      floor: 'boards',
      curtains: '#7a5a48',
    },
  ],
  doors: [{ x: 6.6, z: -2.64, along: 'x', width: 0.88, height: 2.04, hinge: 1, into: 1, kind: 'front', deep: OUTER }, ...doorFor(HOME_SHED)],
  counters: [{ room: 1, side: 'right', from: 1.35, to: 4.1, sink: 2.381, kind: 'kitchen' }],
  radiators: [
    { room: 0, side: 'front', at: 0.1, width: 1.4 },
    { room: 1, side: 'front', at: 4.7, width: 1.4 },
  ],
  fitted: [
    { type: 'kitchenDrawers', variation: 0, x: 7.34, z: 1.694, face: 270 },
    { type: 'sinkUnit', variation: 0, x: 7.34, z: 2.381, face: 270 },
    { type: 'kitchenCupboard', variation: 0, x: 7.34, z: 3.069, face: 270 },
    { type: 'kitchenCupboard', variation: 0, x: 7.34, z: 3.756, face: 270 },
  ],
  ...alone({
    rooms: [0, 2],
    outer: { x0: -2.48, x1: 7.62, z0: -2.78, z1: 4.38 },
    gate: 6.6,
    brick: 'red',
    chimney: { room: 1, side: 'left', z: -0.75, ...HEARTH },
    bathroom: null,
  }),
  fences: [],
  // What was left over, along the fence and out of the way.
  lumps: [
    { kind: 'pallets', x: -7.6, z: -18.2, turn: 0, seed: 1 },
    { kind: 'pallets', x: -7.6, z: -16.9, turn: 1, seed: 2 },
    { kind: 'poles', x: -7.9, z: -11.5, turn: 1, seed: 3 },
    { kind: 'drums', x: 14.4, z: -18.8, turn: 0, seed: 4 },
    { kind: 'tyres', x: 12.9, z: -18.7, turn: 0, seed: 5 },
    { kind: 'butt', x: 8.1, z: -2.3, turn: 0, seed: 6 },
    HOME_SHED,
    { kind: 'pallets', x: 13.9, z: 10.2, turn: 0, seed: 8 },
  ],
  fence: { x0: -8.5, x1: 15.5, z0: -19.5, z1: 11.5, gate: 6.6 },
  safe: [0.4, 0.4, 1.6],
};

/** The one house there was to go to before there were streets. Trips that were under way then carry on in it. */
export const STREET: Plan = {
  name: 'street',
  rooms: [
    {
      name: 'hall',
      x0: 0,
      x1: 1.5,
      z0: 0,
      z1: 5.4,
      thick: walls(OUTER, INNER, INNER, INNER),
      openings: { front: [doorway(0.75, 0.9, 2.06)], back: [doorway(0.75)], left: [doorway(3.4), doorway(4.93)], right: [doorway(3.2), doorway(4.75)] },
      light: { side: 'front', at: 0.75 },
      paper: 'stripe',
      floor: 'carpet',
      curtains: null,
    },
    {
      name: 'living',
      x0: -4.6,
      x1: -0.14,
      z0: 0,
      z1: 4.3,
      thick: walls(OUTER, INNER, OUTER, INNER),
      openings: { front: [{ ...FRONT_WINDOW, at: -2.4 }], right: [doorway(3.4)] },
      light: { side: 'front', at: -2.4 },
      paper: 'trellis',
      floor: 'carpet',
      curtains: '#6c4a3c',
    },
    {
      name: 'kitchen',
      x0: -4.6,
      x1: -0.14,
      z0: 4.44,
      z1: 8,
      thick: walls(INNER, OUTER, OUTER, INNER),
      openings: { back: [{ kind: 'window', at: -2.445, width: 1.3, bottom: 1.08, height: 1.05 }], right: [doorway(4.93)] },
      light: { side: 'back', at: -2.445 },
      paper: 'plain',
      floor: 'lino',
      curtains: null,
    },
    {
      name: 'bedroom',
      x0: 1.64,
      x1: 5.6,
      z0: 0,
      z1: 3.9,
      thick: walls(OUTER, INNER, INNER, OUTER),
      openings: { front: [{ ...FRONT_WINDOW, at: 3.62, width: 1.8 }], left: [doorway(3.2)] },
      light: { side: 'front', at: 3.62 },
      paper: 'sprig',
      floor: 'carpet',
      curtains: '#75808a',
    },
    {
      name: 'spare',
      x0: 1.64,
      x1: 5.6,
      z0: 4.04,
      z1: 8,
      thick: walls(INNER, OUTER, INNER, OUTER),
      openings: { back: [{ kind: 'window', at: 3.62, width: 1.6, bottom: 0.92, height: 1.24 }], left: [doorway(4.75)] },
      light: { side: 'back', at: 3.62 },
      paper: 'plain',
      floor: 'boards',
      curtains: '#8a7f52',
    },
    {
      name: 'bathroom',
      x0: 0,
      x1: 1.5,
      z0: 5.54,
      z1: 8,
      thick: walls(INNER, OUTER, INNER, INNER),
      openings: { front: [doorway(0.75)], back: [{ kind: 'window', at: 0.75, width: 0.7, bottom: 1.3, height: 0.8 }] },
      light: { side: 'back', at: 0.75 },
      paper: 'tiled',
      floor: 'lino',
      curtains: null,
    },
  ],
  doors: [
    { x: 0.75, z: -0.14, along: 'x', width: 0.9, height: 2.06, hinge: 1, into: 1, kind: 'front', deep: OUTER },
    { x: -0.07, z: 3.4, along: 'z', width: 0.82, height: 2.02, hinge: 1, into: -1, kind: 'inside', deep: INNER * 2 },
    { x: -0.07, z: 4.93, along: 'z', width: 0.82, height: 2.02, hinge: -1, into: -1, kind: 'inside', deep: INNER * 2 },
    { x: 1.57, z: 3.2, along: 'z', width: 0.82, height: 2.02, hinge: 1, into: 1, kind: 'inside', deep: INNER * 2 },
    { x: 1.57, z: 4.75, along: 'z', width: 0.82, height: 2.02, hinge: -1, into: 1, kind: 'inside', deep: INNER * 2 },
    { x: 0.75, z: 5.47, along: 'x', width: 0.82, height: 2.02, hinge: 1, into: 1, kind: 'inside', deep: INNER * 2 },
  ],
  counters: [
    { room: 2, side: 'back', from: -3.82, to: -1.07, sink: -2.789, kind: 'kitchen' },
    { room: 5, side: 'left', from: 6.18, to: 6.8675, sink: 6.524, kind: 'basin' },
  ],
  radiators: [
    { room: 1, side: 'front', at: -2.4, width: 1.4 },
    { room: 3, side: 'front', at: 3.62, width: 1.2 },
    { room: 4, side: 'back', at: 3.62, width: 1.2 },
  ],
  fitted: [
    { type: 'kitchenDrawers', variation: 1, x: -3.476, z: 8, face: 180 },
    { type: 'sinkUnit', variation: 1, x: -2.789, z: 8, face: 180 },
    { type: 'kitchenCupboard', variation: 1, x: -2.101, z: 8, face: 180 },
    { type: 'kitchenCupboard', variation: 1, x: -1.414, z: 8, face: 180 },
    { type: 'larder', variation: 1, x: -4.572, z: 5.3, face: 90 },
    { type: 'sinkUnit', variation: 1, x: 0, z: 6.524, face: 90 },
  ],
  ...alone({
    rooms: [0, 6],
    outer: { x0: -4.88, x1: 5.88, z0: -0.28, z1: 8.28 },
    gate: 0.75,
    brick: 'brown',
    chimney: { room: 1, side: 'left', z: 2.15, ...HEARTH },
    bathroom: 5,
  }),
  safe: [0.75, 0.4, 2],
};

// Outside --------------------------------------------------------------------------------

/** Load space of the van: 11 squares front to back, 8 across. Its back doors face the house. */
export const VAN = { square: VAN_SQUARE, long: 2.75, wide: 2, floor: 0.55, high: 1.55, skin: 0.06, cab: 1.55, gap: 1.8 } as const;

/** Lines across the street, as z, going away from the houses, and how far you can go along it. */
export function linesOf({ wall, van, left, right }: Plan) {
  const pavement = wall - YARD.wall.thick;
  const kerb = pavement - YARD.pavement;
  const road = kerb - YARD.kerb;
  const far = road - YARD.roadWide;
  /** The van's back edge, and where its load space is centred. */
  const back = pavement - VAN.gap;
  return { wall, pavement, kerb, road, far, back, van: { x: van, z: back - VAN.long / 2 }, left, right };
}

/** Half its width, and how far it goes from its back edge: to just past its back doors, and to its front bumper. */
export const VAN_OUT = { half: 1.1, back: 0.06, front: -4.4 } as const;

/** A point on the van, from across it and along it, as seen from above. */
export function onVan({ x, z, yaw }: VanPose, across: number, along: number): { x: number; z: number } {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return { x: x + across * cos + along * sin, z: z - across * sin + along * cos };
}

/** And the other way about: where a point is from the van's side of things. */
export function fromVan({ x, z, yaw }: VanPose, at: { readonly x: number; readonly z: number }): { across: number; along: number } {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return { across: (at.x - x) * cos - (at.z - z) * sin, along: (at.x - x) * sin + (at.z - z) * cos };
}

/** The ground it covers, and a bit more if you ask. */
export function vanBlock(pose: VanPose, more = 0): Block {
  const { half, back, front } = VAN_OUT;
  return ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([side, end]) => {
    const { x, z } = onVan(pose, side * (half + more), end > 0 ? back + more : front - more);
    return [x, z] as const;
  });
}

/** Where the van starts in a place. */
export function parkedAt(plan: Plan): VanPose {
  return plan.start ?? { x: plan.van, z: linesOf(plan).back, yaw: 0 };
}

/** Somewhere to stand on the pavement, level with where the van comes in. */
export function arriveAt(plan: Plan): { x: number; z: number; yaw: number; pitch: number } {
  const { pavement } = linesOf(plan);
  return { x: plan.van + 0.1, z: pavement - 0.62, yaw: Math.PI, pitch: -0.02 };
}

/** How far into an outside wall still counts as out of doors. */
const DOORSTEP = 0.14;
/** Which house a point is in, or -1 out of doors. */
export function houseAt({ houses }: Plan, x: number, z: number): number {
  return houses.findIndex(({ outer }) => x > outer.x0 + DOORSTEP && x < outer.x1 - DOORSTEP && z > outer.z0 + DOORSTEP && z < outer.z1 - DOORSTEP);
}

/** The house a room belongs to. */
export const houseOf = ({ houses }: Plan, room: number): number => houses.findIndex(({ rooms: [from, to] }) => room >= from && room < to);

/** The house whose ground a point is on, or closest to. */
export function plotAt({ houses }: Plan, x: number): number {
  const away = ({ plot }: HousePlan) => Math.max(plot.x0 - x, 0, x - plot.x1);
  return houses.reduce((best, house, i) => (away(house) < away(houses[best]!) ? i : best), 0);
}

/** A way from one room to another, or out to the street (-1). `door` is its place in the plan's doors, if it has one. */
export type Way = {
  readonly a: number;
  readonly b: number;
  readonly x: number;
  readonly z: number;
  /** The bottom of it. */
  readonly y: number;
  readonly along: 'x' | 'z';
  readonly width: number;
  readonly height: number;
  readonly door: number | null;
  /** The hole it goes up through, if it's stairs. */
  readonly well?: Extent;
};

export function waysOf({ rooms, doors: all, stairs = [] }: Plan): Way[] {
  // A gate isn't a way from one room to another, and nor is a shed.
  const doors = all.map((door, index) => ({ ...door, index })).filter(({ kind }) => !inGarden(kind));
  const roomOf = (x: number, z: number, y = 0) => rooms.findIndex((room) => level(room, y) && x > room.x0 - 0.02 && x < room.x1 + 0.02 && z > room.z0 - 0.02 && z < room.z1 + 0.02);
  const ways: Way[] = doors.map(({ along, x, z, width, height, index: door, y = 0 }) => {
    const [dx, dz] = along === 'x' ? [0, 0.4] : [0.4, 0];
    return { a: roomOf(x + dx, z + dz, y), b: roomOf(x - dx, z - dz, y), x, z, y, along, width, height, door };
  });
  rooms.forEach((room, a) => {
    const { y = 0 } = room;
    for (const { kind, at, width, height } of room.openings.right ?? []) {
      if (kind !== 'doorway' || hungIn(all, room, at)) continue;
      ways.push({ a, b: roomOf(room.x1 + 0.4, at, y), x: room.x1 + room.thick.right, z: at, y, along: 'z', width, height, door: null });
    }
    for (const { kind, at, width, height } of room.openings.back ?? []) {
      if (kind !== 'doorway' || all.some((door) => level(door, y) && door.along === 'x' && Math.abs(door.x - at) < 0.1 && Math.abs(door.z - room.z1 - room.thick.back) < 0.3)) continue;
      ways.push({ a, b: roomOf(at, room.z1 + 0.4, y), x: at, z: room.z1 + room.thick.back, y, along: 'x', width, height, door: null });
    }
  });
  // Up the stairs, through the hole in the ceiling.
  for (const stair of stairs) {
    const { x0, x1, z0, z1 } = wellOf(stair);
    ways.push({ a: stair.hall, b: stair.landing, x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: HEIGHT, along: 'z', width: z1 - z0, height: STOREY - HEIGHT, door: null, well: { x0, x1, z0, z1 } });
  }
  return ways;
}

/** Whether two things are on the same floor. */
const level = (a: { readonly y?: number }, y: number): boolean => Math.abs((a.y ?? 0) - y) < 1;

/** Whether there's a door in a way through somebody's right-hand wall. */
export const hungIn = (doors: readonly DoorPlan[], room: RoomPlan, at: number): boolean =>
  doors.some((door) => level(door, room.y ?? 0) && door.along === 'z' && Math.abs(door.z - at) < 0.1 && Math.abs(door.x - room.x1 - room.thick.right) < 0.3);

// Windows --------------------------------------------------------------------------------

/** Window glass, back from the inside face of the wall. */
export const GLASS = 0.14;

export type WindowPlan = {
  readonly room: number;
  readonly side: Side;
  readonly opening: Opening;
  /** Its middle, in the thickness of the wall. */
  readonly x: number;
  readonly z: number;
  /** The floor it's measured up from. */
  readonly y: number;
  readonly along: 'x' | 'z';
  /** Which way is out of doors, along the axis it looks down. */
  readonly out: 1 | -1;
  /** What keeps anyone from seeing in. */
  readonly cover: 'curtains' | 'frosted' | 'none';
  /** The part that opens, from one end to the other, along the wall. */
  readonly sash: readonly [number, number];
  /** Whether a person could get through it. Upstairs, only outwards, and it's a drop. */
  readonly climbs: boolean;
  /** Whether any of it opens. The front of a shop has to be broken. */
  readonly opens: boolean;
};

/** How far the shelf inside a shop window sticks out into the room, in metres. */
export const LEDGE = 0.2;

/** Every window there is. The order never changes, so they can be known by number. */
export function windowsOf({ rooms }: Plan): WindowPlan[] {
  return rooms.flatMap((room, index) =>
    SIDES.flatMap((side) =>
      (room.openings[side] ?? [])
        .filter(({ kind }) => kind === 'window')
        .map((opening): WindowPlan => {
          const { at, width, bottom, height } = opening;
          const out = side === 'front' || side === 'left' ? -1 : 1;
          const line = { front: room.z0, back: room.z1, left: room.x0, right: room.x1 }[side] + out * 0.14;
          const lights = lightsOf(opening);
          const pane = width / lights;
          const frosted = room.paper === 'tiled';
          return {
            room: index,
            side,
            opening,
            x: upright(side) ? line : at,
            z: upright(side) ? at : line,
            y: room.y ?? 0,
            along: upright(side) ? 'z' : 'x',
            out,
            cover: frosted ? 'frosted' : room.curtains && !opening.bare ? 'curtains' : 'none',
            sash: lights === 1 ? [at - width / 2, at + width / 2] : [at + width / 2 - pane, at + width / 2],
            climbs: pane > 0.55 && height > 0.9 && bottom < 1.15,
            opens: !opening.plate,
          };
        }),
    ),
  );
}

/** The big window at the front of a shop, if it has one. */
export const frontOfShop = ({ rooms }: Pick<Plan, 'rooms'>, room: number): Opening | null => rooms[room]!.openings.front?.find(({ plate }) => plate) ?? null;

/** How many panes wide a window is. */
export const lightsOf = ({ width, plate }: Pick<Opening, 'width' | 'plate'>): number => (plate ? 1 : width > 1.5 ? 3 : width < 0.9 ? 1 : 2);

// Walls ----------------------------------------------------------------------------------

/** A stretch of wall, as a box, with which room and side it faces. */
export type Panel = Solid & { readonly room: RoomPlan; readonly side: Side };

export const upright = (side: Side) => side === 'left' || side === 'right';
export const SIDES = ['front', 'back', 'left', 'right'] as const;

/** Pieces run a little way into each other, or daylight shows through the joins. */
const LAP = 0.06;

export function panels(room: RoomPlan): Panel[] {
  const out: Panel[] = [];
  const { y: base = 0 } = room;
  for (const side of SIDES) {
    const thick = room.thick[side];
    const along = upright(side);
    // Side walls stop at the corners; front and back walls run past them.
    const from = along ? room.z0 - LAP : room.x0 - room.thick.left;
    const to = along ? room.z1 + LAP : room.x1 + room.thick.right;
    const line = { front: room.z0 - thick / 2, back: room.z1 + thick / 2, left: room.x0 - thick / 2, right: room.x1 + thick / 2 }[side];
    const add = (a: number, b: number, low: number, high: number, nudge = 0) => {
      if (b - a < 0.001 || high - low < 0.001) return;
      const middle = (a + b) / 2;
      const y = base + (low + high) / 2;
      const off = line + (side === 'front' || side === 'left' ? nudge : -nudge);
      out.push({
        room,
        side,
        kind: 'wall',
        size: along ? [thick, high - low, b - a] : [b - a, high - low, thick],
        at: along ? [off, y, middle] : [middle, y, off],
      });
    };
    let done = from;
    for (const { at, width, bottom, height } of room.openings[side] ?? []) {
      add(done, at - width / 2, 0, highOf(room));
      add(at - width / 2 - LAP, at + width / 2 + LAP, 0, bottom, 0.001);
      add(at - width / 2 - LAP, at + width / 2 + LAP, bottom + height, highOf(room), 0.001);
      done = at + width / 2;
    }
    add(done, to, 0, highOf(room));
  }
  return out;
}

/** Runs of skirting board: everywhere but doorways and where something's built against the wall. */
export type Run = { readonly side: Side; readonly from: number; readonly to: number; readonly room: RoomPlan };
export function skirtings(plan: Plan, index: number): Run[] {
  const room = plan.rooms[index]!;
  const { chimney, bathroom } = plan.houses[houseOf(plan, index)]!;
  if (index === bathroom || room.floor === 'concrete') return [];
  const runs: Run[] = [];
  for (const side of SIDES) {
    const along = upright(side);
    let from = along ? room.z0 : room.x0;
    const end = along ? room.z1 : room.x1;
    const gaps = (room.openings[side] ?? []).filter((o) => o.kind === 'doorway').map((o) => [o.at - o.width / 2 - 0.075, o.at + o.width / 2 + 0.075] as const);
    // Up the stairs, and across the hole at the top of them.
    for (const { hall, landing, x0, x1, from: a, to: b, open } of plan.stairs ?? []) {
      if (index !== hall && index !== landing) continue;
      if (side === (open > 0 ? 'left' : 'right')) gaps.push([Math.min(a, b), Math.max(a, b)]);
      // A banister that runs right up to a wall, or nearly.
      if (index === landing && !along && Math.abs((side === 'front' ? room.z0 : room.z1) - a) < 0.14) gaps.push([x0, x1]);
    }
    if (chimney?.room === index && side === chimney.side) gaps.push([chimney.z - chimney.width / 2, chimney.z + chimney.width / 2]);
    for (const counter of plan.counters) {
      if (counter.room !== index) continue;
      if (counter.side === side) gaps.push([counter.from, counter.to]);
      // Round the corner, where the end of the worktop meets the next wall.
      const reach = COUNTER.depth;
      if (counter.side === 'right' && side === 'back' && counter.to >= room.z1) gaps.push([room.x1 - reach, room.x1]);
      if (counter.side !== 'back') continue;
      if (side === 'left' && counter.from <= room.x0 + 0.01) gaps.push([room.z1 - reach, room.z1]);
      if (side === 'right' && counter.to >= room.x1 - 0.01) gaps.push([room.z1 - reach, room.z1]);
    }
    for (const [a, b] of gaps.sort((p, q) => p[0] - q[0])) {
      if (a - from > 0.01) runs.push({ side, from, to: a, room });
      from = Math.max(from, b);
    }
    if (end - from > 0.01) runs.push({ side, from, to: end, room });
  }
  return runs;
}

/** Turns a box measured from a wall into house coordinates: along the wall, up it, and out from it. */
export function offWall(room: RoomPlan, side: Side, a0: number, a1: number, y0: number, y1: number, out0: number, out1: number) {
  const [size, y] = [y1 - y0, (room.y ?? 0) + (y0 + y1) / 2];
  const middle = (a0 + a1) / 2;
  const deep = Math.abs(out1 - out0);
  const off = (out0 + out1) / 2;
  const line = { front: room.z0 + off, back: room.z1 - off, left: room.x0 + off, right: room.x1 - off }[side];
  return upright(side)
    ? ({ size: [deep, size, a1 - a0], at: [line, y, middle] } as const)
    : ({ size: [a1 - a0, size, deep], at: [middle, y, line] } as const);
}

/** What's left of a rectangle once some holes are cut in it. */
export function around(whole: Extent, holes: readonly Extent[]): Extent[] {
  return holes.reduce<Extent[]>(
    (pieces, hole) =>
      pieces.flatMap((piece) => {
        const { x0, x1, z0, z1 } = piece;
        const [a, b, c, d] = [Math.max(x0, hole.x0), Math.min(x1, hole.x1), Math.max(z0, hole.z0), Math.min(z1, hole.z1)];
        if (a >= b || c >= d) return [piece];
        return [{ x0, x1, z0, z1: c }, { x0, x1, z0: d, z1 }, { x0, x1: a, z0: c, z1: d }, { x0: b, x1, z0: c, z1: d }].filter((left) => left.x1 - left.x0 > 0.001 && left.z1 - left.z0 > 0.001);
      }),
    [whole],
  );
}

/** The flights of stairs in one house. */
export const stairsIn = ({ stairs = [] }: Plan, { rooms: [from, to] }: Pick<HousePlan, 'rooms'>): StairPlan[] => stairs.filter(({ hall }) => hall >= from && hall < to);

/** The rooms in one house that go up past where the next floor would be. */
export const tallIn = ({ rooms }: Plan, { rooms: [from, to] }: Pick<HousePlan, 'rooms'>): Extent[] => rooms.slice(from, to).filter((room) => highOf(room) > HEIGHT + 0.01).map(({ x0, x1, z0, z1, thick }) => ({ x0: x0 - thick.left, x1: x1 + thick.right, z0: z0 - thick.front, z1: z1 + thick.back }));

/** Each tread of a flight, from the bottom up: where it is and how high its top is. */
export function treadsOf({ from, to }: StairPlan): { readonly a: number; readonly b: number; readonly height: number }[] {
  const deep = (to - from) / (STEPS - 1);
  return Array.from({ length: STEPS - 1 }, (_, i) => {
    const [start, end] = [from + deep * i, from + deep * (i + 1)];
    return { a: Math.min(start, end), b: Math.max(start, end), height: ((i + 1) * STOREY) / STEPS };
  });
}

/** Everything in an empty house that things can rest on, lean on or bump into. */
export function solids(plan: Plan): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [x1 - x0, y1 - y0, z1 - z0], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  for (const house of plan.houses) {
    const { outer, storeys = 1 } = house;
    box('floor', outer.x0, outer.x1, -1, 0, outer.z0, outer.z1);
    box('fixture', outer.x0, outer.x1, topOf(house), topOf(house) + 0.5, outer.z0, outer.z1);
    if (storeys > 1) for (const { x0, x1, z0, z1 } of around(outer, [...stairsIn(plan, house).map(wellOf), ...tallIn(plan, house)])) box('floor', x0, x1, HEIGHT, STOREY, z0, z1);
    // Nobody's going up there, and nothing that falls off the top of a rack should either.
    for (const room of plan.rooms.slice(...house.rooms)) {
      const top = (room.y ?? 0) + highOf(room);
      if (topOf(house) - top > 0.3 && !(storeys > 1 && !room.y)) box('fixture', room.x0, room.x1, top, topOf(house), room.z0, room.z1);
    }
  }
  for (const stair of plan.stairs ?? []) {
    const { x0, x1, from, to, open } = stair;
    const [edge, side] = [open > 0 ? x1 : x0, (open > 0 ? x1 : x0) + open * RAIL.thick];
    const [near, far] = [Math.min(edge, side), Math.max(edge, side)];
    treadsOf(stair).forEach(({ a, b, height }) => {
      box('stair', x0, x1, 0, height, a, b);
      box('stair', near, far, 0, height, a, b);
      box('rail', near, far, height, Math.min(height + RAIL.high, HEIGHT), a, b);
    });
    // Round the hole at the top, but for where you come up.
    const back = from - Math.sign(to - from) * RAIL.thick;
    box('rail', near, far, STOREY, STOREY + RAIL.high, Math.min(back, to), Math.max(back, to));
    box('rail', x0, x1, STOREY, STOREY + RAIL.high, Math.min(from, back), Math.max(from, back));
  }
  plan.rooms.forEach((room, index) => {
    const wall = (kind: Solid['kind'], side: Side, ...where: [number, number, number, number, number, number]) => out.push({ kind, ...offWall(room, side, ...where) });
    out.push(...panels(room));
    for (const { side, from, to } of skirtings(plan, index)) {
      const inwards = side === 'front' || side === 'left' ? 1 : -1;
      out.push({ kind: 'skirting', ...offWall(room, side, from, to, 0, 0.155, 0, 0.026), out: upright(side) ? [inwards, 0] : [0, inwards] });
    }
    for (const side of SIDES) {
      for (const { kind, at, width, bottom, plate } of room.openings[side] ?? []) {
        if (kind !== 'window') continue;
        // Window boards. The glass can be opened or broken, so it's in `Windows`.
        wall('fixture', side, at - width / 2 - 0.06, at + width / 2 + 0.06, bottom - 0.03, bottom + 0.0055, -0.23, plate ? LEDGE : 0.07);
      }
    }
  });
  for (const { room, side, at, width } of plan.radiators) {
    out.push({ kind: 'fixture', ...offWall(plan.rooms[room]!, side, at - width / 2, at + width / 2, 0.2, 0.71, 0, 0.12) });
  }
  for (const { chimney } of plan.houses) {
    if (!chimney) continue;
    const { room, side, z, width, depth, mantel, fire } = chimney;
    const from = (kind: Solid['kind'], ...where: [number, number, number, number, number, number]) => out.push({ kind, ...offWall(plan.rooms[room]!, side, ...where) });
    // The breast is wall you can hang things on; the hearth is open.
    from('wall', z - width / 2, z + width / 2, fire.height, HEIGHT, 0, depth);
    from('wall', z - width / 2, z - fire.width / 2, 0, fire.height, 0, depth);
    from('wall', z + fire.width / 2, z + width / 2, 0, fire.height, 0, depth);
    from('fixture', z - width / 2 - 0.05, z + width / 2 + 0.05, mantel - 0.045, mantel, depth, depth + 0.19);
    from('fixture', z - 0.52, z + 0.52, 0, 0.03, depth, depth + 0.36);
  }
  for (const { room, side, from, to, sink } of plan.counters) {
    // The worktop, with a hole for the sink. What's under it is furniture in its own right.
    const { depth, height } = COUNTER;
    const slab = (...where: [number, number, number, number, number, number]) => out.push({ kind: 'fixture', ...offWall(plan.rooms[room]!, side, ...where) });
    slab(from, sink - 0.27, height - 0.036, height, 0, depth + 0.015);
    slab(sink + 0.27, to, height - 0.036, height, 0, depth + 0.015);
    slab(sink - 0.27, sink + 0.27, height - 0.036, height, depth - 0.1, depth + 0.015);
    slab(sink - 0.27, sink + 0.27, height - 0.036, height, 0, 0.12);
    slab(sink - 0.27, sink + 0.27, height - 0.25, height - 0.18, 0.1, depth - 0.08);
  }
  for (const { bathroom, washroom } of plan.houses) {
    if (bathroom === null) continue;
    const { x0, x1, z1 } = plan.rooms[bathroom]!;
    // The bath, open on top, and the lavatory with its cistern.
    const { y = 0 } = plan.rooms[bathroom]!;
    const [front, rim, low] = [z1 - BATH.wide, y + BATH.high, y + 0.2];
    if (!washroom) {
      box('fixture', x0, x1, y, low, front, z1);
      box('fixture', x0, x1, low, rim, front, front + 0.07);
      box('fixture', x0, x1, low, rim, z1 - 0.07, z1);
      box('fixture', x0, x0 + 0.1, low, rim, front, z1);
      box('fixture', x1 - 0.1, x1, low, rim, front, z1);
    }
    const z = LAVATORY.z(plan.rooms[bathroom]!, washroom);
    box('fixture', x1 - 0.2, x1, y + 0.4, y + 0.8, z - 0.2, z + 0.2);
    // The bowl's open too, and its lid is up.
    const [from, to, seat] = [x1 - LAVATORY.out - 0.22, x1 - 0.18, y + 0.41];
    box('fixture', from, to, y, y + 0.22, z - 0.18, z + 0.18);
    for (const way of [-1, 1]) box('fixture', from, to, y + 0.22, seat, z + way * 0.15 - 0.03, z + way * 0.15 + 0.03);
    box('fixture', from, from + 0.06, y + 0.22, seat, z - 0.12, z + 0.12);
    box('fixture', to - 0.06, to, y + 0.22, seat, z - 0.12, z + 0.12);
  }
  out.push(...yardSolids(plan));
  return out;
}

export const BATH = { wide: 0.72, high: 0.55 };
/** `out` is how far the middle of the bowl is from the wall, and it's this many times as `long` as it's wide. */
export const LAVATORY = { /** In front of the bath, or up at the far end from the door where there isn't one. */ z: ({ z0, z1 }: Pick<RoomPlan, 'z0' | 'z1'>, washroom = false) => (washroom ? z0 + 0.42 : z1 - 0.96), out: 0.34, long: 1.22 };

/** Somewhere in a house that water could be standing. The surface is as big as `at` says when there's `share` of it in there. */
export type Basin = {
  readonly kind: 'sink' | 'basin' | 'bath' | 'toilet';
  readonly room: number;
  /** All of it, rim and all. */
  readonly low: readonly [x: number, y: number, z: number];
  readonly high: readonly [x: number, y: number, z: number];
  readonly at: (share: number) => { readonly x: number; readonly y: number; readonly z: number; readonly wide: number; readonly deep: number };
};
/** Every sink, bath and lavatory, always in the same order. */
export function basinsOf(plan: Plan): Basin[] {
  const basins: Basin[] = plan.counters.map(({ room, side, sink, kind }) => {
    const { depth, height } = COUNTER;
    const { size, at } = offWall(plan.rooms[room]!, side, sink - 0.265, sink + 0.265, height - 0.183, height, 0.125, depth - 0.105);
    const low = at.map((v, i) => v - size[i]! / 2) as [number, number, number];
    const high = at.map((v, i) => v + size[i]! / 2) as [number, number, number];
    return { kind: kind === 'basin' ? 'basin' : 'sink', room, low, high, at: (share) => ({ x: at[0], y: low[1] + 0.02 + share * 0.125, z: at[2], wide: size[0], deep: size[2] }) };
  });
  for (const { bathroom: room, washroom } of plan.houses) {
    if (room === null) continue;
    const { x0, x1, z1, y = 0 } = plan.rooms[room]!;
    const front = z1 - BATH.wide;
    if (!washroom) basins.push({
      kind: 'bath', room,
      low: [x0, y + 0.18, front],
      high: [x1, y + BATH.high, z1],
      at: (share) => {
        // Its sides lean out.
        const up = 0.06 + share * 0.72;
        const [a, b, lean] = [x0 + 0.3 - up * 0.2, x1 - 0.17 + up * 0.07, up * 0.065];
        return { x: (a + b) / 2, y: y + 0.2 + up * (BATH.high - 0.23), z: (front + z1) / 2, wide: b - a, deep: BATH.wide - 0.28 + lean * 2 };
      },
    });
    const [x, z] = [x1 - LAVATORY.out, LAVATORY.z(plan.rooms[room]!, washroom)];
    basins.push({
      kind: 'toilet', room,
      low: [x - 0.23, y + 0.1, z - 0.21],
      // The cistern and the lid too, as they're all one thing to look at.
      high: [x1, y + 0.83, z + 0.21],
      at: (share) => {
        const r = lavatoryBowl(0.24 + share * 0.07);
        return { x, y: y + 0.24 + share * 0.07, z, wide: r * 2 * LAVATORY.long, deep: r * 2 };
      },
    });
  }
  return basins;
}
/** How far the inside of the bowl is from its middle, at some height off the floor. */
export const lavatoryBowl = (y: number): number => 0.05 + Math.sqrt(Math.min(Math.max((y - 0.2) / 0.185, 0), 1)) * 0.088;

/** How far past the last garden the ground and the street are really there. */
const MARGIN = 4;
/** The boxes that make up the gardens, the street and the van. */
export function yardSolids(plan: Plan): Solid[] {
  if (plan.fence) return compoundSolids(plan, plan.fence);
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const { houses } = plan;
  const { wall, pavement, road, far, left, right } = linesOf(plan);
  const [ground, low] = [YARD.ground, YARD.road];
  const [x0, x1] = [Math.min(houses[0]!.plot.x0, left) - MARGIN, Math.max(houses.at(-1)!.plot.x1, right) + MARGIN];
  const end = Math.max(...houses.map(({ plot }) => plot.z1));
  // In strips, going round the houses and not under them: two floors in one place would be a muddle.
  box('floor', x0, x1, -1.2, ground, road, Math.min(...houses.map(({ outer }) => outer.z0)));
  box('floor', x0, x1, -1.2, low, far, road);
  box('floor', x0, x1, -1.2, ground, far - 3, far);
  const first = Math.min(...houses.map(({ outer }) => outer.z0));
  let from = x0;
  for (const { outer } of houses) {
    box('floor', from, outer.x0, -1.2, ground, first, end);
    if (outer.z0 > first) box('floor', outer.x0, outer.x1, -1.2, ground, first, outer.z0);
    if (end > outer.z1) box('floor', outer.x0, outer.x1, -1.2, ground, outer.z1, end);
    from = outer.x1;
  }
  box('floor', from, x1, -1.2, ground, first, end);
  // Doorsteps.
  for (const { kind, along, x, z, into } of plan.doors) {
    if (kind !== 'front' && kind !== 'back') continue;
    const [a, b] = [OUTER / 2, OUTER / 2 + 0.42].map((off) => (along === 'x' ? z : x) - into * off) as [number, number];
    if (along === 'x') box('floor', x - 0.62, x + 0.62, -1, -0.03, Math.min(a, b), Math.max(a, b));
    else box('floor', Math.min(a, b), Math.max(a, b), -1, -0.03, z - 0.62, z + 0.62);
  }
  // Low front walls, with a gap to come and go by.
  const post = YARD.gateWide / 2;
  const top = ground + YARD.wall.height;
  for (const house of houses) {
    const { gate } = house;
    if (house.shop || house.unit) continue;
    for (const [a, b] of wallsOf(house)) box('fixture', a, b, ground, top, pavement, wall);
    for (const side of [-1, 1]) box('fixture', gate + side * (post + 0.13) - 0.16, gate + side * (post + 0.13) + 0.16, ground, top + 0.16, pavement - 0.03, wall + 0.03);
  }
  for (const { kind, along, at, from, to } of plan.fences) {
    const [high, thick] = kind === 'hedge' ? [YARD.hedge.high - 0.1, YARD.hedge.thick] : kind === 'palisade' ? [YARD.palisade, 0.1] : [YARD.fence.high, YARD.fence.thick + 0.03];
    if (along === 'x') box('fixture', from, to, ground, ground + high, at - thick / 2, at + thick / 2);
    else box('fixture', at - thick / 2, at + thick / 2, ground, ground + high, from, to);
  }
  out.push(...lumpSolids(plan));
  // Neighbours' walls along the pavement, barriers across the road at each end, and the far side.
  const beside = (side: -1 | 1) => ground + (plan.exit === side || plan.region ? 1.95 : 1.02);
  const behind = plan.region ? Math.max(...houses.map(({ outer }) => outer.z0)) : wall;
  if (houses[0]!.plot.x0 > x0) box('fixture', x0, houses[0]!.plot.x0, ground, beside(-1), pavement, behind);
  if (houses.at(-1)!.plot.x1 < x1) box('fixture', houses.at(-1)!.plot.x1, x1, ground, beside(1), pavement, behind);
  for (const [x, open] of [[left, plan.exit === -1], [right, plan.exit === 1]] as const) {
    // At the open end it all goes on into the fog, and only the van does.
    if (open) box('limit', x - 0.25, x + 0.25, low, 2.2, far - 1.7, pavement);
    else box('fixture', x - 0.25, x + 0.25, low, 0.95, far, pavement);
  }
  box('fixture', x0, x1, low, 2.4, far - 1.9, far - 1.7);
  return out;
}

/** The front garden wall, in pieces: either side of the gate, and of the drive if there is one. */
export function wallsOf({ plot, gate, drive, shop, unit }: HousePlan): (readonly [number, number])[] {
  if (shop || unit) return [];
  const post = YARD.gateWide / 2;
  const gaps = [[gate - post, gate + post] as const, ...(drive ? [drive] : [])].sort((a, b) => a[0] - b[0]);
  const edges = [plot.x0, ...gaps.flat(), plot.x1];
  return Array.from({ length: gaps.length + 1 }, (_, i) => [edges[i * 2]!, edges[i * 2 + 1]!] as const).filter(([a, b]) => b - a > 0.02);
}

/** Every stretch of low wall that can be got over, clear of the posts at its ends. None at home, where there's a fence. */
export const lowWalls = (plan: Plan): (readonly [number, number])[] => (plan.fence ? [] : plan.houses.flatMap(wallsOf).map(([a, b]) => [a + 0.5, b - 0.5] as const).filter(([a, b]) => b > a));

/** The room one of these stands in, for a fork-lift in a warehouse or a car that was being mended, or -1 for anything out of doors. */
export const roomOf = ({ rooms }: Pick<Plan, 'rooms'>, { x, z, y }: Lump): number => (y === 0 ? rooms.findIndex((room) => !room.y && x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1) : -1);

/** Whether one of these stands in the road, or up on the pavement or the grass. */
export const footOf = ({ kind, y }: Lump): number => y ?? (['car', 'skip', 'works', 'branch', 'lorry'].includes(kind) ? YARD.road : YARD.ground);

/** What stands about outside. Most of it's as solid as it looks, and some of it's only walls. */
function lumpSolids(plan: Plan): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [x1 - x0, y1 - y0, z1 - z0], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  for (const lump of plan.lumps) {
    const { kind, x, z, turn } = lump;
    const [wide, high, deep] = LUMPS[kind];
    const [w, d] = turn ? [deep, wide] : [wide, deep];
    const base = footOf(lump);
    const door = plan.doors[doorOf(plan, lump)];
    if (kind === 'car') {
      // Low at the front and high in the middle, so that what's put down on the bonnet is on the bonnet.
      const car = carOf(lump);
      const [along, across] = [-Math.sin(car.yaw), -Math.cos(car.yaw)].map(Math.round) as [number, number];
      const { long, solid } = CARS[car.style];
      for (const [from, to, top] of solid) {
        const [a, b] = [from || -(wide - long) / 2, to === long ? to + (wide - long) / 2 : to];
        const ends = (at: number, way: number, middle: number, half: number) => (way ? [at + way * a, at + way * b].sort((p, q) => p - q) : [middle - half, middle + half]) as [number, number];
        box('fixture', ...ends(car.x, along, x, deep / 2), base, base + top, ...ends(car.z, across, z, deep / 2));
        if (to !== long) out.push({ ...out.pop()!, above: true });
      }
      continue;
    }
    if (!isOuthouse(kind) || !door) {
      box('fixture', x - w / 2, x + w / 2, base, base + high, z - d / 2, z + d / 2);
      continue;
    }
    const { thick, eaves, shelves } = OUTHOUSES[kind];
    const { x0, x1, z0, z1 } = outhouseWalls({ ...lump, kind });
    const made = kind === 'greenhouse' ? 'glass' : 'wall';
    const top = base + eaves;
    const [a, b] = [door.x - door.width / 2, door.x + door.width / 2];
    box(made, x0, x1, base, top, z1 - thick, z1);
    box(made, x0, x0 + thick, base, top, z0, z1 - thick);
    box(made, x1 - thick, x1, base, top, z0, z1 - thick);
    box(made, x0 + thick, a, base, top, z0, z0 + thick);
    box(made, b, x1 - thick, base, top, z0, z0 + thick);
    box(made, a, b, base + door.height, top, z0, z0 + thick);
    if (kind === 'shed') box('fixture', x - w / 2, x + w / 2, top, base + high, z - d / 2, z + d / 2);
    for (const { top: shelf, deep: out_, thick: board } of shelves) box('fixture', x0 + thick, x1 - thick, base + shelf - board, base + shelf, z1 - thick - out_, z1 - thick);
  }
  return out;
}

/** Home: level ground all round the house, and the fence. */
function compoundSolids(plan: Plan, { x0, x1, z0, z1, gate }: NonNullable<Plan['fence']>): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], ax: number, bx: number, y0: number, y1: number, az: number, bz: number) =>
    out.push({ kind, size: [bx - ax, y1 - y0, bz - az], at: [(ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2] });
  const { ground } = YARD;
  const { outer } = plan.houses[0]!;
  const over = 40;
  // Out to the road and a bit beyond, for the van, and round the house and not under it.
  box('floor', x0 - over, x1 + over, -1.2, ground, z0 - over, outer.z0);
  box('floor', x0 - 1, outer.x0, -1.2, ground, outer.z0, outer.z1);
  box('floor', outer.x1, x1 + 1, -1.2, ground, outer.z0, outer.z1);
  box('floor', x0 - 1, x1 + 1, -1.2, ground, outer.z1, z1 + 1);
  for (const { kind, x, z, into } of plan.doors) if (kind === 'front') {
    const [a, b] = [OUTER / 2, OUTER / 2 + 0.42].map((off) => z - into * off) as [number, number];
    box('floor', x - 0.62, x + 0.62, -1, -0.03, Math.min(a, b), Math.max(a, b));
  }
  const { high, thick, gateWide } = COMPOUND;
  const half = thick / 2;
  const top = ground + high;
  box('rail', x0 - half, x0 + half, ground, top, z0, z1);
  box('rail', x1 - half, x1 + half, ground, top, z0, z1);
  box('rail', x0, x1, ground, top, z1 - half, z1 + half);
  box('rail', x0, gate - gateWide / 2, ground, top, z0 - half, z0 + half);
  box('rail', gate + gateWide / 2, x1, ground, top, z0 - half, z0 + half);
  out.push(...lumpSolids(plan));
  return out;
}

/** The fence round home. */
export const COMPOUND = { high: 2.35, thick: 0.08, gateWide: 4.1 } as const;

const seenFromAbove = ({ size, at }: Pick<Solid, 'size' | 'at'>): Block => rectangle(at[0] - size[0] / 2, at[0] + size[0] / 2, at[2] - size[2] / 2, at[2] + size[2] / 2);

/** Every floor there is downstairs, or upstairs, and how high it is. Stairs are part of both. */
export const floorsOf = (plan: Plan, storey: 0 | 1 = 0): Step[] => [
  ...solids(plan)
    .filter(({ kind, size, at }) => kind === 'floor' && storeyOf(at[1] + size[1] / 2) === storey)
    .map((solid) => ({ outline: seenFromAbove(solid), height: solid.at[1] + solid.size[1] / 2 })),
  ...(plan.stairs ?? []).map(({ x0, x1, from, to }) => {
    const start = from - Math.sign(to - from) * TOE;
    return { outline: rectangle(x0, x1, Math.min(start, to), Math.max(start, to)), height: STOREY, slope: { from: start, to } };
  }),
];

/** What stops you walking downstairs, or upstairs, with nothing in the house. */
export function houseBlocks(plan: Plan, limits = true, storey: 0 | 1 = 0): Block[] {
  const base = storey * STOREY;
  // The treads themselves are for walking on.
  const treads = (at: readonly number[]) => (plan.stairs ?? []).some((stair) => at[0]! > stair.x0 && at[0]! < stair.x1);
  const blocks = solids(plan)
    .filter(({ kind, size, at, above }) => !above && kind !== 'floor' && !(kind === 'stair' && treads(at)) && (limits || kind !== 'limit') && at[1] - size[1] / 2 < base + 1.5 && at[1] + size[1] / 2 > base + 0.2)
    .map(seenFromAbove);
  // You only get on to a flight at the end you're at.
  if (!storey) for (const stair of plan.stairs ?? []) blocks.push(backOf(stair));
  return blocks;
}

/** The back of a flight, which nobody can walk in under. */
function backOf({ x0, x1, from, to }: StairPlan): Block {
  const back = to + Math.sign(to - from) * 0.02;
  return rectangle(x0, x1, Math.min(to, back), Math.max(to, back));
}

export const rectangle = (x0: number, x1: number, z0: number, z1: number): Block => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** The room a point is in or nearest to, or -1 out of doors. `y` is how high up it is. */
export function roomAt(plan: Plan, x: number, z: number, y = 0): number {
  const house = houseAt(plan, x, z);
  if (house < 0) return -1;
  const { rooms, storeys = 1 } = plan.houses[house]!;
  const high = storeys > 1 && y > OVERHEAD;
  // Up near the roof of somewhere tall is still in it.
  const up = high && !plan.rooms.slice(...rooms).some((room) => highOf(room) > OVERHEAD && x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1) ? 1 : 0;
  const away = ({ x0, x1, z0, z1 }: RoomPlan) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  let best = rooms[0];
  let least = Infinity;
  for (let i = rooms[0]; i < rooms[1]; i++) {
    const room = plan.rooms[i]!;
    if (storeyOfRoom(room) !== up || away(room) >= least) continue;
    [best, least] = [i, away(room)];
  }
  return best;
}

/** The room somebody's in, going by where their feet are. */
export const roomUnder = (plan: Plan, { x, z, y = 0 }: { readonly x: number; readonly z: number; readonly y?: number }): number => roomAt(plan, x, z, storeyOf(y) * STOREY);

/** Whether a room's upstairs. */
export const isUpstairs = (plan: Plan, room: number): boolean => room >= 0 && storeyOfRoom(plan.rooms[room]!) === 1;
/** The underside of the roof. */
export const topOf = ({ storeys = 1, eaves }: Pick<HousePlan, 'storeys' | 'eaves'>): number => eaves ?? (storeys - 1) * STOREY + HEIGHT;
