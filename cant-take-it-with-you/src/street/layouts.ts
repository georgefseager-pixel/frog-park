/**
 * The floor plans houses come in, drawn by hand, and how one becomes a house: which walls are
 * outside ones, where the openings go, which way the doors swing. Metres, with the front at the lowest z.
 */
import { COUNTER, HEARTH, INNER, OUTER, STOREY, type ChimneyPlan, type CounterPlan, type DoorPlan, type Extent, type Opening, type Placement, type Plan, type RoomPlan, type Side, type StairPlan } from '../house/plan';
import { between, type Rng } from '../rng';

/** One of the units at a storage place, each as shut as the next. */
export type Locker = `unit${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;
export type RoomKind = 'hall' | 'passage' | 'living' | 'kitchen' | 'bedroom' | 'spare' | 'bathroom' | 'dining' | 'store' | 'landing' | 'box' | 'shop' | 'stock' | 'depot' | 'showroom' | 'office' | Locker;
/** What a room's for, without saying which. */
export type Sort = Exclude<RoomKind, Locker> | 'locker';
export const isLocker = (kind: RoomKind): kind is Locker => kind.startsWith('unit');
export const sortOf = (kind: RoomKind): Sort => (isLocker(kind) ? 'locker' : kind);

type WindowSize = 'big' | 'wide' | 'kitchen' | 'small' | 'slit' | 'plate' | 'narrowPlate' | 'pub' | 'glazed';
export type Sketch = {
  readonly rooms: readonly { readonly kind: RoomKind; readonly at: readonly [x0: number, x1: number, z0: number, z1: number]; readonly up?: true }[];
  /** Against an outside wall, with room to get past them. They go up from the hall to the landing. */
  readonly stairs?: Omit<StairPlan, 'hall' | 'landing'>;
  /** From one room to another, and where along the wall between them. It opens into the second. */
  readonly doors: readonly (readonly [from: RoomKind, into: RoomKind, at: number])[];
  /** Ways through with no door in them. */
  readonly gaps: readonly (readonly [RoomKind, RoomKind, number])[];
  /** Doors to the garden, in back walls. The front door is always into the hall. */
  readonly backs: readonly (readonly [RoomKind, number])[];
  readonly front: number;
  /** With a shop downstairs, its door, and the other one that goes up to the flat if that has its own. `front` is the shop's. */
  readonly streets?: readonly (readonly [RoomKind, number, 'shop' | 'house'])[];
  readonly windows: readonly (readonly [RoomKind, Side, number, WindowSize])[];
  /** Windows only some of them have. */
  readonly extras: readonly (readonly [RoomKind, Side, number, WindowSize])[];
  readonly chimney: { readonly room: RoomKind; readonly side: 'left' | 'right'; readonly z: number } | null;
  /** The worktop along the back of the kitchen, and which of its four units is the sink. */
  readonly worktop: { readonly from: number; readonly sink: 1 | 2 } | null;
  /** Shutters: out through the front or back of a room, or from one into another. They come down inside the second, or indoors. */
  readonly shutters?: readonly (readonly [room: RoomKind, other: RoomKind | 'front' | 'back', at: number, width: number, height: number])[];
  /** Ceilings that aren't where you'd expect, and how high the walls go up. */
  readonly high?: Readonly<Partial<Record<RoomKind, number>>>;
  readonly eaves?: number;
  /** Clear sheets in the roof. */
  readonly rooflights?: readonly (readonly [RoomKind, x0: number, x1: number, z0: number, z1: number])[];
  /** What the walls and floor of a room are, when it isn't left to chance. */
  readonly finish?: Readonly<Partial<Record<Sort, readonly [paper: string, floor: RoomPlan['floor'], tint?: string]>>>;
  /** With a lavatory and no bath. */
  readonly washroom?: true;
};

const SIZES: Readonly<Record<WindowSize, Pick<Opening, 'width' | 'bottom' | 'height' | 'plate'>>> = {
  big: { width: 2, bottom: 0.82, height: 1.36 },
  wide: { width: 1.7, bottom: 0.9, height: 1.26 },
  kitchen: { width: 1.3, bottom: 1.08, height: 1.05 },
  // Nobody should run to a window and find it's too small to get out of.
  small: { width: 0.74, bottom: 1.1, height: 1 },
  slit: { width: 1.2, bottom: 1.02, height: 1.1 },
  plate: { width: 2.9, bottom: 0.5, height: 1.74, plate: true },
  narrowPlate: { width: 2.1, bottom: 0.5, height: 1.74, plate: true },
  pub: { width: 2.2, bottom: 0.96, height: 1.26 },
  glazed: { width: 3.6, bottom: 0.34, height: 2.3, plate: true },
};

export const LAYOUTS: readonly Sketch[] = [
  // Hall up the middle, with a room at each corner.
  {
    rooms: [
      { kind: 'hall', at: [0, 1.5, 0, 5.4] },
      { kind: 'living', at: [-4.6, -0.14, 0, 4.3] },
      { kind: 'kitchen', at: [-4.6, -0.14, 4.44, 8] },
      { kind: 'bedroom', at: [1.64, 5.6, 0, 3.9] },
      { kind: 'spare', at: [1.64, 5.6, 4.04, 8] },
      { kind: 'bathroom', at: [0, 1.5, 5.54, 8] },
    ],
    doors: [
      ['hall', 'living', 3.4],
      ['hall', 'kitchen', 4.93],
      ['hall', 'bedroom', 3.2],
      ['hall', 'spare', 4.75],
      ['hall', 'bathroom', 0.75],
    ],
    gaps: [],
    backs: [['kitchen', -0.76]],
    front: 0.75,
    windows: [
      ['living', 'front', -2.4, 'big'],
      ['kitchen', 'back', -3.569, 'kitchen'],
      ['bedroom', 'front', 3.62, 'wide'],
      ['spare', 'back', 3.62, 'wide'],
      ['bathroom', 'back', 0.75, 'small'],
    ],
    extras: [
      ['bedroom', 'right', 1.5, 'slit'],
      ['spare', 'right', 6, 'slit'],
    ],
    chimney: { room: 'living', side: 'left', z: 2.15 },
    worktop: { from: -4.6, sink: 1 },
  },
  // Bedrooms at the front, and everything else looking out on the garden.
  {
    rooms: [
      { kind: 'bedroom', at: [0, 3.8, 0, 4] },
      { kind: 'hall', at: [3.94, 5.4, 0, 5.4] },
      { kind: 'spare', at: [5.54, 9.4, 0, 4] },
      { kind: 'living', at: [0, 3.8, 4.14, 8.7] },
      { kind: 'bathroom', at: [3.94, 5.4, 5.54, 8.7] },
      { kind: 'kitchen', at: [5.54, 9.4, 4.14, 8.7] },
    ],
    doors: [
      ['hall', 'bedroom', 3.25],
      ['hall', 'spare', 3.25],
      ['hall', 'living', 4.77],
      ['hall', 'kitchen', 4.77],
      ['hall', 'bathroom', 4.67],
    ],
    gaps: [],
    backs: [
      ['kitchen', 6.07],
      ['living', 3.2],
    ],
    front: 4.67,
    windows: [
      ['bedroom', 'front', 1.9, 'wide'],
      ['spare', 'front', 7.5, 'wide'],
      ['living', 'back', 1.45, 'big'],
      ['kitchen', 'back', 7.681, 'kitchen'],
      ['bathroom', 'back', 4.67, 'small'],
    ],
    extras: [['spare', 'right', 1.9, 'slit']],
    chimney: { room: 'living', side: 'left', z: 6.5 },
    worktop: { from: 6.65, sink: 1 },
  },
  // A passage across the middle. You can go round in a ring through the front room and the kitchen.
  {
    rooms: [
      { kind: 'living', at: [0, 4.6, 0, 3.9] },
      { kind: 'hall', at: [4.74, 6.1, 0, 3.9] },
      { kind: 'bedroom', at: [6.24, 10, 0, 3.9] },
      { kind: 'kitchen', at: [0, 4.2, 4.04, 8.4] },
      { kind: 'passage', at: [4.34, 10, 4.04, 5.14] },
      { kind: 'bathroom', at: [4.34, 5.9, 5.28, 8.4] },
      { kind: 'spare', at: [6.04, 10, 5.28, 8.4] },
    ],
    doors: [
      ['hall', 'living', 2.3],
      ['passage', 'kitchen', 4.59],
      ['passage', 'bedroom', 8.7],
      ['passage', 'bathroom', 5.12],
      ['passage', 'spare', 7.1],
      ['kitchen', 'living', 3.5],
    ],
    gaps: [['hall', 'passage', 5.42]],
    backs: [['kitchen', 3.6]],
    front: 5.42,
    windows: [
      ['living', 'front', 2.3, 'big'],
      ['bedroom', 'front', 8.1, 'wide'],
      ['passage', 'right', 4.59, 'small'],
      ['kitchen', 'back', 1.031, 'kitchen'],
      ['spare', 'back', 8, 'wide'],
      ['bathroom', 'back', 5.12, 'small'],
    ],
    extras: [['kitchen', 'left', 5.6, 'slit']],
    chimney: { room: 'living', side: 'left', z: 1.95 },
    worktop: { from: 0, sink: 1 },
  },
  // One bedroom, and a long room from front to back.
  {
    rooms: [
      { kind: 'living', at: [0, 4.4, 0, 8.2] },
      { kind: 'hall', at: [4.54, 6, 0, 5.5] },
      { kind: 'bedroom', at: [6.14, 9.9, 0, 4] },
      { kind: 'kitchen', at: [6.14, 9.9, 4.14, 8.2] },
      { kind: 'bathroom', at: [4.54, 6, 5.64, 8.2] },
    ],
    doors: [
      ['hall', 'living', 4.4],
      ['hall', 'bedroom', 3.2],
      ['hall', 'kitchen', 4.82],
      ['hall', 'bathroom', 5.27],
    ],
    gaps: [],
    backs: [
      ['kitchen', 6.67],
      ['living', 3.7],
    ],
    front: 5.27,
    windows: [
      ['living', 'front', 2.2, 'big'],
      ['living', 'back', 1.7, 'wide'],
      ['bedroom', 'front', 8, 'wide'],
      ['kitchen', 'back', 8.181, 'kitchen'],
      ['bathroom', 'back', 5.27, 'small'],
    ],
    extras: [['bedroom', 'right', 1.7, 'slit']],
    chimney: { room: 'living', side: 'left', z: 2.4 },
    worktop: { from: 7.15, sink: 1 },
  },
  // Two up, two down, with the stairs straight ahead as you come in, and a store behind them.
  {
    rooms: [
      { kind: 'hall', at: [0, 2.1, 0, 5.4] },
      { kind: 'living', at: [2.24, 6.5, 0, 4.3] },
      { kind: 'kitchen', at: [2.24, 6.5, 4.44, 8.1] },
      { kind: 'store', at: [0, 2.1, 5.54, 8.1] },
      { kind: 'landing', at: [0, 2.1, 0, 5.4], up: true },
      { kind: 'bedroom', at: [2.24, 6.5, 0, 4.3], up: true },
      { kind: 'spare', at: [2.24, 6.5, 4.44, 8.1], up: true },
      { kind: 'bathroom', at: [0, 2.1, 5.54, 8.1], up: true },
    ],
    stairs: { x0: 0, x1: 0.9, from: 1.25, to: 4.25, open: 1 },
    doors: [
      ['hall', 'living', 3.3],
      ['hall', 'kitchen', 4.95],
      ['hall', 'store', 1.3],
      ['landing', 'bedroom', 3.3],
      ['landing', 'spare', 4.95],
      ['landing', 'bathroom', 1.3],
    ],
    gaps: [],
    backs: [['kitchen', 2.8]],
    front: 1.45,
    windows: [
      ['living', 'front', 4.45, 'big'],
      ['kitchen', 'back', 4.781, 'kitchen'],
      ['store', 'back', 1.05, 'small'],
      ['landing', 'front', 1.1, 'slit'],
      ['bedroom', 'front', 4.45, 'wide'],
      ['spare', 'back', 4.45, 'wide'],
      ['bathroom', 'back', 1.05, 'small'],
    ],
    extras: [
      ['bedroom', 'right', 1.6, 'slit'],
      ['kitchen', 'right', 5.6, 'slit'],
    ],
    chimney: { room: 'living', side: 'right', z: 2.15 },
    worktop: { from: 3.75, sink: 1 },
  },
  // A hall up the middle with the garden door at the end of it, a long room one side, and the stairs coming back towards the street.
  {
    rooms: [
      { kind: 'living', at: [-4.1, -0.14, 0, 8] },
      { kind: 'hall', at: [0, 2.05, 0, 8] },
      { kind: 'dining', at: [2.19, 5.7, 0, 3.8] },
      { kind: 'kitchen', at: [2.19, 5.7, 3.94, 8] },
      { kind: 'landing', at: [0, 2.05, 0, 5.35], up: true },
      { kind: 'bathroom', at: [0, 2.05, 5.49, 8], up: true },
      { kind: 'bedroom', at: [-4.1, -0.14, 0, 4.1], up: true },
      { kind: 'spare', at: [-4.1, -0.14, 4.24, 8], up: true },
      { kind: 'box', at: [2.19, 5.7, 0, 8], up: true },
    ],
    stairs: { x0: 1.15, x1: 2.05, from: 4.2, to: 1.2, open: -1 },
    doors: [
      ['hall', 'living', 1.75],
      ['hall', 'dining', 0.58],
      ['hall', 'kitchen', 4.9],
      ['kitchen', 'dining', 5.1],
      ['landing', 'bedroom', 1.2],
      ['landing', 'spare', 4.77],
      ['landing', 'box', 4.8],
      ['landing', 'bathroom', 0.75],
    ],
    gaps: [],
    backs: [
      ['hall', 1.02],
      ['living', -0.75],
    ],
    front: 0.62,
    windows: [
      ['living', 'front', -2.1, 'big'],
      ['living', 'back', -2.6, 'wide'],
      ['dining', 'front', 3.95, 'wide'],
      ['kitchen', 'back', 4.0, 'kitchen'],
      ['landing', 'front', 1.03, 'slit'],
      ['bedroom', 'front', -2.1, 'wide'],
      ['spare', 'back', -2.1, 'wide'],
      ['box', 'front', 3.95, 'wide'],
      ['box', 'back', 3.95, 'wide'],
      ['bathroom', 'back', 1.02, 'small'],
    ],
    extras: [['spare', 'left', 6, 'slit']],
    chimney: { room: 'living', side: 'left', z: 2.4 },
    worktop: { from: 2.625, sink: 2 },
  },
];

/** With a shop downstairs, right on the pavement, and somewhere to live over it. */
export const SHOPS: Readonly<Record<'single' | 'narrow' | 'pub', Sketch>> = {
  // A good big shop, and a door beside it to the flat.
  single: {
    rooms: [
      { kind: 'shop', at: [2.24, 7.9, 0, 6] },
      { kind: 'hall', at: [0, 2.1, 0, 5.4] },
      { kind: 'store', at: [0, 2.1, 5.54, 9] },
      { kind: 'stock', at: [2.24, 7.9, 6.14, 9] },
      { kind: 'landing', at: [0, 2.1, 0, 5.4], up: true },
      { kind: 'living', at: [2.24, 7.9, 0, 4.3], up: true },
      { kind: 'kitchen', at: [2.24, 5.2, 4.44, 9], up: true },
      { kind: 'bedroom', at: [5.34, 7.9, 4.44, 9], up: true },
      { kind: 'bathroom', at: [0, 2.1, 5.54, 9], up: true },
    ],
    stairs: { x0: 0, x1: 0.9, from: 1.25, to: 4.25, open: 1 },
    doors: [
      ['hall', 'store', 1.3],
      ['store', 'stock', 7.3],
      ['shop', 'stock', 7.2],
      ['landing', 'living', 3.3],
      ['landing', 'kitchen', 4.93],
      ['landing', 'bathroom', 1.3],
      ['living', 'bedroom', 7.3],
    ],
    gaps: [],
    backs: [['stock', 3.1]],
    front: 6.95,
    streets: [['shop', 6.95, 'shop'], ['hall', 1.45, 'house']],
    windows: [
      ['shop', 'front', 4.3, 'plate'],
      ['stock', 'back', 5.6, 'kitchen'],
      ['store', 'back', 1.05, 'small'],
      ['landing', 'front', 1.1, 'slit'],
      ['living', 'front', 3.7, 'wide'],
      ['living', 'front', 6.4, 'wide'],
      ['kitchen', 'back', 3.72, 'kitchen'],
      ['bedroom', 'back', 6.62, 'wide'],
      ['bathroom', 'back', 1.05, 'small'],
    ],
    extras: [],
    chimney: { room: 'living', side: 'right', z: 2.15 },
    worktop: { from: 2.3, sink: 1 },
  },
  // A small one, kept by whoever lived there, with their kitchen behind it.
  narrow: {
    rooms: [
      { kind: 'shop', at: [2.24, 6.9, 0, 5.6] },
      { kind: 'hall', at: [0, 2.1, 0, 5.4] },
      { kind: 'kitchen', at: [2.24, 6.9, 5.74, 9.2] },
      { kind: 'store', at: [0, 2.1, 5.54, 9.2] },
      { kind: 'landing', at: [0, 2.1, 0, 5.4], up: true },
      { kind: 'living', at: [2.24, 6.9, 0, 4.5], up: true },
      { kind: 'bedroom', at: [2.24, 6.9, 4.64, 9.2], up: true },
      { kind: 'bathroom', at: [0, 2.1, 5.54, 9.2], up: true },
    ],
    stairs: { x0: 0, x1: 0.9, from: 1.25, to: 4.25, open: 1 },
    doors: [
      ['hall', 'store', 1.3],
      ['hall', 'shop', 4.9],
      ['shop', 'kitchen', 6.3],
      ['store', 'kitchen', 6.6],
      ['landing', 'living', 3.3],
      ['landing', 'bedroom', 4.97],
      ['landing', 'bathroom', 1.3],
    ],
    gaps: [],
    backs: [['kitchen', 2.8]],
    front: 6.1,
    streets: [['shop', 6.1, 'shop'], ['hall', 1.45, 'house']],
    windows: [
      ['shop', 'front', 3.9, 'narrowPlate'],
      ['kitchen', 'back', 4.98, 'kitchen'],
      ['store', 'back', 1.05, 'small'],
      ['landing', 'front', 1.1, 'slit'],
      ['living', 'front', 4.57, 'big'],
      ['bedroom', 'back', 4.57, 'wide'],
      ['bathroom', 'back', 1.05, 'small'],
    ],
    extras: [],
    chimney: { room: 'living', side: 'right', z: 2.2 },
    worktop: { from: 3.95, sink: 1 },
  },
  // One wide room with a fire, the cellar and a kitchen behind it, and rooms upstairs for the landlord and anyone who couldn’t get home.
  pub: {
    rooms: [
      { kind: 'shop', at: [0, 10, 0, 6.2] },
      { kind: 'hall', at: [0, 2.1, 6.34, 10.8] },
      { kind: 'kitchen', at: [2.24, 6.3, 6.34, 10.8] },
      { kind: 'stock', at: [6.44, 10, 6.34, 10.8] },
      { kind: 'landing', at: [0, 2.1, 5.3, 10.8], up: true },
      { kind: 'passage', at: [2.24, 10, 5.3, 6.4], up: true },
      { kind: 'living', at: [0, 4.9, 0, 5.16], up: true },
      { kind: 'spare', at: [5.04, 10, 0, 5.16], up: true },
      { kind: 'bedroom', at: [2.24, 7.76, 6.54, 10.8], up: true },
      { kind: 'bathroom', at: [7.9, 10, 6.54, 10.8], up: true },
    ],
    stairs: { x0: 0, x1: 0.9, from: 9.5, to: 6.6, open: 1 },
    doors: [
      ['shop', 'hall', 1.5],
      ['shop', 'kitchen', 3],
      ['shop', 'stock', 9.2],
      ['landing', 'living', 1.3],
      ['passage', 'spare', 8.6],
      ['passage', 'bedroom', 4.6],
      ['passage', 'bathroom', 8.9],
    ],
    gaps: [['landing', 'passage', 5.85]],
    backs: [['hall', 1.52], ['stock', 7.2]],
    front: 5,
    streets: [['shop', 5, 'house']],
    windows: [
      ['shop', 'front', 2.3, 'pub'],
      ['shop', 'front', 7.7, 'pub'],
      ['kitchen', 'back', 4.5, 'kitchen'],
      ['stock', 'back', 8.9, 'small'],
      ['passage', 'right', 5.85, 'small'],
      ['living', 'front', 2.45, 'wide'],
      ['spare', 'front', 7.5, 'wide'],
      ['bedroom', 'back', 5, 'wide'],
      ['bathroom', 'back', 8.95, 'small'],
    ],
    extras: [],
    chimney: { room: 'shop', side: 'left', z: 3.1 },
    worktop: { from: 3.4, sink: 2 },
  },
};

/** How often each comes up: bungalows once each, and the ones with an upstairs so that nearly half of houses have one. */
const DECK: readonly Sketch[] = [...LAYOUTS, LAYOUTS[4]!];

/** The same plan the other way round. */
function mirrored(sketch: Sketch): Sketch {
  const other = (side: Side): Side => (side === 'left' ? 'right' : side === 'right' ? 'left' : side);
  const { rooms, stairs, doors, gaps, backs, windows, extras, chimney, worktop, front, streets, shutters, rooflights } = sketch;
  // A door between rooms side by side is measured front to back, and that doesn't change.
  const across = ([a, b, at]: readonly [RoomKind, RoomKind, number]) => [a, b, sideBySide(sketch, a, b) ? at : -at] as const;
  const window = ([room, side, at, size]: Sketch['windows'][number]) => [room, other(side), side === 'front' || side === 'back' ? -at : at, size] as const;
  return {
    ...sketch,
    rooms: rooms.map(({ at: [x0, x1, z0, z1], ...room }) => ({ ...room, at: [-x1, -x0, z0, z1] })),
    ...(stairs ? { stairs: { ...stairs, x0: -stairs.x1, x1: -stairs.x0, open: stairs.open > 0 ? -1 : 1 } } : {}),
    doors: doors.map(across),
    gaps: gaps.map(across),
    backs: backs.map(([room, at]) => [room, -at]),
    front: -front,
    ...(streets && { streets: streets.map(([room, at, what]) => [room, -at, what] as const) }),
    windows: windows.map(window),
    extras: extras.map(window),
    chimney: chimney && { ...chimney, side: chimney.side === 'left' ? 'right' : 'left' },
    worktop: worktop && { from: -worktop.from - COUNTER.unit * 4, sink: worktop.sink === 1 ? 2 : 1 },
    ...(shutters && { shutters: shutters.map(([room, where, at, ...size]) => [room, where, where !== 'front' && where !== 'back' && sideBySide(sketch, room, where) ? at : -at, ...size] as const) }),
    ...(rooflights && { rooflights: rooflights.map(([room, x0, x1, ...deep]) => [room, -x1, -x0, ...deep] as const) }),
  };
}

const find = (sketch: Sketch, kind: RoomKind) => sketch.rooms.find((room) => room.kind === kind)!.at;
const sideBySide = (sketch: Sketch, a: RoomKind, b: RoomKind): boolean => {
  const [p, q] = [find(sketch, a), find(sketch, b)];
  return Math.abs(p[1] + INNER * 2 - q[0]) < 0.01 || Math.abs(q[1] + INNER * 2 - p[0]) < 0.01;
};

/** What a house is papered, carpeted and curtained with. */
const PAPERS: Readonly<Record<Sort, readonly string[]>> = {
  hall: ['stripe', 'plain', 'trellis'],
  passage: ['stripe', 'plain'],
  living: ['trellis', 'sprig', 'stripe', 'plain'],
  kitchen: ['plain', 'plain', 'sprig'],
  bedroom: ['sprig', 'trellis', 'plain', 'stripe'],
  spare: ['plain', 'sprig', 'stripe'],
  bathroom: ['tiled'],
  dining: ['stripe', 'sprig', 'trellis', 'plain'],
  store: ['plain'],
  landing: ['stripe', 'plain', 'trellis'],
  box: ['plain', 'sprig', 'stripe'],
  shop: ['plain', 'stripe', 'plain'],
  stock: ['plain'],
  depot: ['sheeting'],
  showroom: ['plain'],
  office: ['plain'],
  locker: ['ribbed'],
};
const TINTS = ['#ffffff', '#ffffff', '#e9e2cf', '#d8e0da', '#ecd9cf', '#d9dde6', '#e6e0c2', '#dfe6d2'];
const CARPETS = ['#ffffff', '#c9d2dc', '#d9c7a8', '#b9c7ae', '#dcb9ae', '#cfcac0'];
const CURTAINS = ['#6c4a3c', '#75808a', '#8a7f52', '#7c5560', '#5d6b58', '#8b7a5e', '#8c8378', '#54616f', '#96704a'];
const BRICKS = ['red', 'brown', 'buff', 'grey'];
/** Shops are painted brighter than houses. */
const SHOP_TINTS = ['#f2e6c8', '#cfdcd6', '#e6cfc0', '#dcdfe6', '#e9dfc0', '#d2d8bf'];

/** A house on its own, to be added to a street. Its rooms and doors are numbered from nought. */
export type Built = {
  readonly kinds: readonly RoomKind[];
  readonly rooms: readonly RoomPlan[];
  readonly doors: readonly DoorPlan[];
  readonly stairs: readonly StairPlan[];
  readonly storeys: number;
  readonly counters: readonly CounterPlan[];
  readonly radiators: Plan['radiators'];
  readonly fitted: readonly Placement[];
  readonly chimney: ChimneyPlan | null;
  readonly bathroom: number | null;
  readonly outer: Extent;
  readonly gate: number;
  readonly brick: string;
  readonly washroom?: true;
  readonly eaves?: number;
};

/** Draws up a house with its left-hand outside wall at `x` and its front one at `z`. */
export function build(rng: Rng, x: number, z: number, deck: readonly Sketch[] = DECK): Built {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const drawn = pick(deck);
  const sketch = rng() < 0.5 ? mirrored(drawn) : drawn;
  const all = sketch.rooms.map(({ at }) => at);
  const ends = { x0: Math.min(...all.map((a) => a[0])), x1: Math.max(...all.map((a) => a[1])), z1: Math.max(...all.map((a) => a[3])) };
  const [dx, dz] = [x - ends.x0 + OUTER, z + OUTER];
  const kinds = sketch.rooms.map(({ kind }) => kind);
  const indexOf = (kind: RoomKind) => kinds.indexOf(kind);
  const openings = kinds.map(() => ({ front: [] as Opening[], back: [] as Opening[], left: [] as Opening[], right: [] as Opening[] }));
  const doors: DoorPlan[] = [];
  const doorway = (at: number, width: number, height: number): Opening => ({ kind: 'doorway', at, width, bottom: 0, height });

  /** The hinges go at the end nearest a wall, so that the door opens flat against it. */
  const hingeFor = (into: RoomKind, along: 'x' | 'z', at: number): 1 | -1 => {
    const [x0, x1, z0, z1] = find(sketch, into);
    const [low, high] = along === 'x' ? [x0, x1] : [z0, z1];
    return high - at < at - low ? 1 : -1;
  };
  const up = new Set(sketch.rooms.flatMap((room) => (room.up ? [room.kind] : [])));
  const through = (a: RoomKind, b: RoomKind, at: number, hung: boolean, size: readonly [width: number, height: number] = [0.82, 2.02], kind: 'inside' | 'shutter' = 'inside') => {
    const above = up.has(a) ? { y: STOREY } : {};
    const [p, q] = [find(sketch, a), find(sketch, b)];
    const first = openings[indexOf(a)]!;
    const second = openings[indexOf(b)]!;
    if (sideBySide(sketch, a, b)) {
      const right = p[1] < q[0];
      first[right ? 'right' : 'left'].push(doorway(at + dz, ...size));
      second[right ? 'left' : 'right'].push(doorway(at + dz, ...size));
      if (hung) doors.push({ x: (right ? p[1] : p[0]) + (right ? INNER : -INNER) + dx, z: at + dz, along: 'z', width: size[0], height: size[1], hinge: hingeFor(b, 'z', at), into: right ? 1 : -1, kind, deep: INNER * 2, ...above });
      return;
    }
    const behind = p[3] < q[2];
    first[behind ? 'back' : 'front'].push(doorway(at + dx, ...size));
    second[behind ? 'front' : 'back'].push(doorway(at + dx, ...size));
    if (hung) doors.push({ x: at + dx, z: (behind ? p[3] + INNER : p[2] - INNER) + dz, along: 'x', width: size[0], height: size[1], hinge: hingeFor(b, 'x', at), into: behind ? 1 : -1, kind, deep: INNER * 2, ...above });
  };

  // Flat against the wall across from the stairs, or it would shut off what's behind them.
  const chance = rng() < 0.5 ? 1 : -1;
  const past = (at: number) => (sketch.stairs ? (at < (sketch.stairs.x0 + sketch.stairs.x1) / 2 ? -1 : 1) : chance);
  for (const [room, at, what] of sketch.streets ?? [['hall', sketch.front, 'house'] as const]) {
    doors.push({ x: at + dx, z: z + OUTER / 2, along: 'x', width: 0.9, height: 2.06, hinge: what === 'shop' ? hingeFor(room, 'x', at) : past(at), into: 1, kind: 'front', deep: OUTER, ...(what === 'shop' && { shop: true }) });
    openings[indexOf(room)]!.front.push(doorway(at + dx, 0.9, 2.06));
  }
  const back = ends.z1 + dz + OUTER / 2;
  for (const [room, at] of sketch.backs) {
    doors.push({ x: at + dx, z: back, along: 'x', width: 0.84, height: 2.04, hinge: hingeFor(room, 'x', at), into: -1, kind: 'back', deep: OUTER });
    openings[indexOf(room)]!.back.push(doorway(at + dx, 0.84, 2.04));
  }
  for (const [a, b, at] of sketch.doors) through(a, b, at, true);
  for (const [a, b, at] of sketch.gaps) through(a, b, at, false);
  for (const [room, other, at, width, height] of sketch.shutters ?? []) {
    if (other !== 'front' && other !== 'back') {
      through(room, other, at, true, [width, height], 'shutter');
      continue;
    }
    doors.push({ x: at + dx, z: other === 'front' ? z + OUTER / 2 : back, along: 'x', width, height, hinge: -1, into: other === 'front' ? 1 : -1, kind: 'shutter', deep: OUTER });
    openings[indexOf(room)]![other].push(doorway(at + dx, width, height));
  }
  const windows = [...sketch.windows, ...sketch.extras.filter(() => rng() < 0.4)];
  for (const [room, side, at, size] of windows) {
    openings[indexOf(room)]![side].push({ kind: 'window', at: at + (side === 'front' || side === 'back' ? dx : dz), ...SIZES[size] });
  }
  for (const each of openings) for (const list of Object.values(each)) list.sort((a, b) => a.at - b.at);

  /** With no window, what light there is comes from the way out, if it has one of its own. */
  const doorlight = (kind: RoomKind): RoomPlan['light'] => {
    const own = sketch.streets?.find(([room]) => room === kind);
    const back = sketch.streets && !own && sketch.backs.find(([room]) => room === kind);
    return back ? { side: 'back', at: back[1] + dx } : { side: 'front', at: (own?.[1] ?? sketch.front) + dx };
  };
  const lone = (kind: RoomKind) => pick(PAPERS[sortOf(kind)]);
  const carpet = pick(CARPETS);
  const rooms = sketch.rooms.map(({ kind, at: [x0, x1, z0, z1] }, i): RoomPlan => {
    const own = windows.filter(([room]) => room === kind);
    const main = own[0];
    const wet = kind === 'bathroom' || kind === 'kitchen' || kind === 'store';
    const trading = kind === 'shop' || kind === 'stock';
    const given = sketch.finish?.[sortOf(kind)];
    const floor = given ? given[1] : trading ? (kind === 'stock' || rng() < 0.5 ? 'boards' : 'lino') : wet ? 'lino' : kind === 'spare' && rng() < 0.5 ? 'boards' : kind !== 'spare' && rng() < 0.16 ? 'boards' : 'carpet';
    return {
      name: kind,
      x0: x0 + dx,
      x1: x1 + dx,
      z0: z0 + dz,
      z1: z1 + dz,
      thick: {
        front: z0 < 0.01 ? OUTER : INNER,
        back: z1 > ends.z1 - 0.01 ? OUTER : INNER,
        left: x0 < ends.x0 + 0.01 ? OUTER : INNER,
        right: x1 > ends.x1 - 0.01 ? OUTER : INNER,
      },
      openings: openings[i]!,
      light: main ? { side: main[1], at: main[2] + (main[1] === 'front' || main[1] === 'back' ? dx : dz) } : doorlight(kind),
      paper: given ? given[0] : lone(kind),
      floor,
      curtains: given || kind === 'bathroom' || kind === 'passage' || kind === 'hall' || kind === 'store' || trading ? null : pick(CURTAINS),
      tint: given ? (given[2] ?? '#ffffff') : kind === 'bathroom' ? '#ffffff' : pick(trading ? SHOP_TINTS : TINTS),
      // One carpet all through, more often than not.
      floorTint: floor === 'carpet' ? (rng() < 0.7 ? carpet : pick(CARPETS)) : '#ffffff',
      ...(up.has(kind) ? { y: STOREY } : {}),
      ...(sketch.high?.[kind] && { high: sketch.high[kind] }),
      ...(sketch.rooflights?.some(([room]) => room === kind) && { rooflights: sketch.rooflights.filter(([room]) => room === kind).map(([, a, b, c, d]) => ({ x0: a + dx, x1: b + dx, z0: c + dz, z1: d + dz })) }),
    };
  });

  const bathroom = indexOf('bathroom');
  const wash = rooms[bathroom];
  const kitchen = indexOf('kitchen');
  const { worktop } = sketch;
  const look = rng() < 0.5 ? 1 : 0;
  const others = rng() < 0.5 ? ['kitchenDrawers', 'kitchenCupboard', 'kitchenCupboard'] : ['kitchenCupboard', 'kitchenCupboard', 'kitchenDrawers'];
  const counters: CounterPlan[] = [];
  const fitted: Placement[] = [];
  if (worktop) {
    const from = worktop.from + dx;
    const unit = (i: number) => from + COUNTER.unit * (i + 0.5);
    const line = rooms[kitchen]!.z1;
    const units = [...others.slice(0, worktop.sink), 'sinkUnit', ...others.slice(worktop.sink)];
    counters.push({ room: kitchen, side: 'back', from, to: from + COUNTER.unit * 4, sink: unit(worktop.sink), kind: 'kitchen' });
    fitted.push(...units.map((type, i) => ({ type, variation: look, x: unit(i), z: line, face: 180, ...(up.has('kitchen') ? { y: STOREY } : {}) })));
  }
  if (wash) {
    const basin = wash.z0 + 0.984;
    counters.push({ room: bathroom, side: 'left', from: basin - COUNTER.unit / 2, to: basin + COUNTER.unit / 2, sink: basin, kind: 'basin' });
    fitted.push({ type: 'sinkUnit', variation: 1, x: wash.x0, z: basin, face: 90, ...(wash.y ? { y: wash.y } : {}) });
  }
  const radiators = windows.flatMap(([room, where, at, size]) =>
    size === 'big' || size === 'wide' ? [{ room: indexOf(room), side: where, at: at + (where === 'front' || where === 'back' ? dx : dz), width: size === 'big' ? 1.4 : 1.2 }] : [],
  );
  return {
    kinds,
    rooms,
    doors,
    stairs: sketch.stairs ? [{ ...sketch.stairs, hall: indexOf('hall'), landing: indexOf('landing'), x0: sketch.stairs.x0 + dx, x1: sketch.stairs.x1 + dx, from: sketch.stairs.from + dz, to: sketch.stairs.to + dz }] : [],
    storeys: up.size ? 2 : 1,
    counters,
    radiators,
    fitted,
    chimney: rng() < 0.72 && sketch.chimney ? { room: indexOf(sketch.chimney.room), side: sketch.chimney.side, z: sketch.chimney.z + dz, ...HEARTH } : null,
    bathroom: wash ? bathroom : null,
    ...(sketch.washroom && { washroom: true as const }),
    ...(sketch.eaves && { eaves: sketch.eaves }),
    outer: { x0: x, x1: ends.x1 + dx + OUTER, z0: z, z1: ends.z1 + dz + OUTER },
    gate: sketch.front + dx,
    brick: pick(BRICKS),
  };
}

/** How wide each plan is, outside wall to outside wall. */
export const widest = Math.max(...LAYOUTS.map(({ rooms }) => Math.max(...rooms.map(({ at }) => at[1])) - Math.min(...rooms.map(({ at }) => at[0])) + OUTER * 2));

/** A number between two others, to the centimetre. */
export const about = (rng: Rng, low: number, high: number): number => Math.round(between(rng, low, high) * 100) / 100;
