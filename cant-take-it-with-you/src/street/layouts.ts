/**
 * The floor plans bungalows come in, drawn by hand, and how one becomes a house: which walls are
 * outside ones, where the openings go, which way the doors swing. Metres, with the front at the lowest z.
 */
import { COUNTER, HEARTH, INNER, OUTER, type ChimneyPlan, type CounterPlan, type DoorPlan, type Extent, type Opening, type Placement, type Plan, type RoomPlan, type Side } from '../house/plan';
import { between, type Rng } from '../rng';

export type RoomKind = 'hall' | 'passage' | 'living' | 'kitchen' | 'bedroom' | 'spare' | 'bathroom';

type WindowSize = 'big' | 'wide' | 'kitchen' | 'small' | 'slit';
type Sketch = {
  readonly rooms: readonly { readonly kind: RoomKind; readonly at: readonly [x0: number, x1: number, z0: number, z1: number] }[];
  /** From one room to another, and where along the wall between them. It opens into the second. */
  readonly doors: readonly (readonly [from: RoomKind, into: RoomKind, at: number])[];
  /** Ways through with no door in them. */
  readonly gaps: readonly (readonly [RoomKind, RoomKind, number])[];
  /** Doors to the garden, in back walls. The front door is always into the hall. */
  readonly backs: readonly (readonly [RoomKind, number])[];
  readonly front: number;
  readonly windows: readonly (readonly [RoomKind, Side, number, WindowSize])[];
  /** Windows only some of them have. */
  readonly extras: readonly (readonly [RoomKind, Side, number, WindowSize])[];
  readonly chimney: { readonly room: RoomKind; readonly side: 'left' | 'right'; readonly z: number };
  /** The worktop along the back of the kitchen, and which of its four units is the sink. */
  readonly worktop: { readonly from: number; readonly sink: 1 | 2 };
};

const SIZES: Readonly<Record<WindowSize, Pick<Opening, 'width' | 'bottom' | 'height'>>> = {
  big: { width: 2, bottom: 0.82, height: 1.36 },
  wide: { width: 1.7, bottom: 0.9, height: 1.26 },
  kitchen: { width: 1.3, bottom: 1.08, height: 1.05 },
  small: { width: 0.7, bottom: 1.3, height: 0.8 },
  slit: { width: 1.2, bottom: 1.02, height: 1.1 },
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
];

/** The same plan the other way round. */
function mirrored(sketch: Sketch): Sketch {
  const other = (side: Side): Side => (side === 'left' ? 'right' : side === 'right' ? 'left' : side);
  const { rooms, doors, gaps, backs, windows, extras, chimney, worktop, front } = sketch;
  // A door between rooms side by side is measured front to back, and that doesn't change.
  const across = ([a, b, at]: readonly [RoomKind, RoomKind, number]) => [a, b, sideBySide(sketch, a, b) ? at : -at] as const;
  const window = ([room, side, at, size]: Sketch['windows'][number]) => [room, other(side), side === 'front' || side === 'back' ? -at : at, size] as const;
  return {
    rooms: rooms.map(({ kind, at: [x0, x1, z0, z1] }) => ({ kind, at: [-x1, -x0, z0, z1] })),
    doors: doors.map(across),
    gaps: gaps.map(across),
    backs: backs.map(([room, at]) => [room, -at]),
    front: -front,
    windows: windows.map(window),
    extras: extras.map(window),
    chimney: { ...chimney, side: chimney.side === 'left' ? 'right' : 'left' },
    worktop: { from: -worktop.from - COUNTER.unit * 4, sink: worktop.sink === 1 ? 2 : 1 },
  };
}

const find = (sketch: Sketch, kind: RoomKind) => sketch.rooms.find((room) => room.kind === kind)!.at;
const sideBySide = (sketch: Sketch, a: RoomKind, b: RoomKind): boolean => {
  const [p, q] = [find(sketch, a), find(sketch, b)];
  return Math.abs(p[1] + INNER * 2 - q[0]) < 0.01 || Math.abs(q[1] + INNER * 2 - p[0]) < 0.01;
};

/** What a house is papered, carpeted and curtained with. */
const PAPERS: Readonly<Record<RoomKind, readonly string[]>> = {
  hall: ['stripe', 'plain', 'trellis'],
  passage: ['stripe', 'plain'],
  living: ['trellis', 'sprig', 'stripe', 'plain'],
  kitchen: ['plain', 'plain', 'sprig'],
  bedroom: ['sprig', 'trellis', 'plain', 'stripe'],
  spare: ['plain', 'sprig', 'stripe'],
  bathroom: ['tiled'],
};
const TINTS = ['#ffffff', '#ffffff', '#e9e2cf', '#d8e0da', '#ecd9cf', '#d9dde6', '#e6e0c2', '#dfe6d2'];
const CARPETS = ['#ffffff', '#c9d2dc', '#d9c7a8', '#b9c7ae', '#dcb9ae', '#cfcac0'];
const CURTAINS = ['#6c4a3c', '#75808a', '#8a7f52', '#7c5560', '#5d6b58', '#8b7a5e', '#8c8378', '#54616f', '#96704a'];
const BRICKS = ['red', 'brown', 'buff', 'grey'];

/** A house on its own, to be added to a street. Its rooms and doors are numbered from nought. */
export type Built = {
  readonly kinds: readonly RoomKind[];
  readonly rooms: readonly RoomPlan[];
  readonly doors: readonly DoorPlan[];
  readonly counters: readonly CounterPlan[];
  readonly radiators: Plan['radiators'];
  readonly fitted: readonly Placement[];
  readonly chimney: ChimneyPlan | null;
  readonly bathroom: number;
  readonly outer: Extent;
  readonly gate: number;
  readonly brick: string;
};

/** Draws up a house with its left-hand outside wall at `x` and its front one at `z`. */
export function build(rng: Rng, x: number, z: number): Built {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const drawn = pick(LAYOUTS);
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
  const through = (a: RoomKind, b: RoomKind, at: number, hung: boolean) => {
    const [p, q] = [find(sketch, a), find(sketch, b)];
    const size = [0.82, 2.02] as const;
    const first = openings[indexOf(a)]!;
    const second = openings[indexOf(b)]!;
    if (sideBySide(sketch, a, b)) {
      const right = p[1] < q[0];
      first[right ? 'right' : 'left'].push(doorway(at + dz, ...size));
      second[right ? 'left' : 'right'].push(doorway(at + dz, ...size));
      if (hung) doors.push({ x: (right ? p[1] : p[0]) + (right ? INNER : -INNER) + dx, z: at + dz, along: 'z', width: size[0], height: size[1], hinge: hingeFor(b, 'z', at), into: right ? 1 : -1, kind: 'inside', deep: INNER * 2 });
      return;
    }
    const behind = p[3] < q[2];
    first[behind ? 'back' : 'front'].push(doorway(at + dx, ...size));
    second[behind ? 'front' : 'back'].push(doorway(at + dx, ...size));
    if (hung) doors.push({ x: at + dx, z: (behind ? p[3] + INNER : p[2] - INNER) + dz, along: 'x', width: size[0], height: size[1], hinge: hingeFor(b, 'x', at), into: behind ? 1 : -1, kind: 'inside', deep: INNER * 2 });
  };

  doors.push({ x: sketch.front + dx, z: z + OUTER / 2, along: 'x', width: 0.9, height: 2.06, hinge: rng() < 0.5 ? 1 : -1, into: 1, kind: 'front', deep: OUTER });
  openings[indexOf('hall')]!.front.push(doorway(sketch.front + dx, 0.9, 2.06));
  const back = ends.z1 + dz + OUTER / 2;
  for (const [room, at] of sketch.backs) {
    doors.push({ x: at + dx, z: back, along: 'x', width: 0.84, height: 2.04, hinge: hingeFor(room, 'x', at), into: -1, kind: 'back', deep: OUTER });
    openings[indexOf(room)]!.back.push(doorway(at + dx, 0.84, 2.04));
  }
  for (const [a, b, at] of sketch.doors) through(a, b, at, true);
  for (const [a, b, at] of sketch.gaps) through(a, b, at, false);
  const windows = [...sketch.windows, ...sketch.extras.filter(() => rng() < 0.4)];
  for (const [room, side, at, size] of windows) {
    openings[indexOf(room)]![side].push({ kind: 'window', at: at + (side === 'front' || side === 'back' ? dx : dz), ...SIZES[size] });
  }
  for (const each of openings) for (const list of Object.values(each)) list.sort((a, b) => a.at - b.at);

  const lone = (kind: RoomKind) => pick(PAPERS[kind]);
  const carpet = pick(CARPETS);
  const rooms = sketch.rooms.map(({ kind, at: [x0, x1, z0, z1] }, i): RoomPlan => {
    const own = windows.filter(([room]) => room === kind);
    const main = own[0];
    const wet = kind === 'bathroom' || kind === 'kitchen';
    const floor = wet ? 'lino' : kind === 'spare' && rng() < 0.5 ? 'boards' : kind !== 'spare' && rng() < 0.16 ? 'boards' : 'carpet';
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
      light: main ? { side: main[1], at: main[2] + (main[1] === 'front' || main[1] === 'back' ? dx : dz) } : { side: 'front', at: sketch.front + dx },
      paper: lone(kind),
      floor,
      curtains: kind === 'bathroom' || kind === 'passage' || kind === 'hall' ? null : pick(CURTAINS),
      tint: kind === 'bathroom' ? '#ffffff' : pick(TINTS),
      // One carpet all through, more often than not.
      floorTint: floor === 'carpet' ? (rng() < 0.7 ? carpet : pick(CARPETS)) : '#ffffff',
    };
  });

  const bathroom = indexOf('bathroom');
  const wash = rooms[bathroom]!;
  const kitchen = indexOf('kitchen');
  const line = rooms[kitchen]!.z1;
  const from = sketch.worktop.from + dx;
  const unit = (i: number) => from + COUNTER.unit * (i + 0.5);
  const look = rng() < 0.5 ? 1 : 0;
  const others = rng() < 0.5 ? ['kitchenDrawers', 'kitchenCupboard', 'kitchenCupboard'] : ['kitchenCupboard', 'kitchenCupboard', 'kitchenDrawers'];
  const units = [...others.slice(0, sketch.worktop.sink), 'sinkUnit', ...others.slice(sketch.worktop.sink)];
  const basin = wash.z0 + 0.984;
  const { side, room: hearth, z: fire } = sketch.chimney;
  const radiators = windows.flatMap(([room, where, at, size]) =>
    size === 'big' || size === 'wide' ? [{ room: indexOf(room), side: where, at: at + (where === 'front' || where === 'back' ? dx : dz), width: size === 'big' ? 1.4 : 1.2 }] : [],
  );
  return {
    kinds,
    rooms,
    doors,
    counters: [
      { room: kitchen, side: 'back', from, to: from + COUNTER.unit * 4, sink: unit(sketch.worktop.sink), kind: 'kitchen' },
      { room: bathroom, side: 'left', from: basin - COUNTER.unit / 2, to: basin + COUNTER.unit / 2, sink: basin, kind: 'basin' },
    ],
    radiators,
    fitted: [
      ...units.map((type, i) => ({ type, variation: look, x: unit(i), z: line, face: 180 })),
      { type: 'sinkUnit', variation: 1, x: wash.x0, z: basin, face: 90 },
    ],
    chimney: rng() < 0.72 ? { room: indexOf(hearth), side, z: fire + dz, ...HEARTH } : null,
    bathroom,
    outer: { x0: x, x1: ends.x1 + dx + OUTER, z0: z, z1: ends.z1 + dz + OUTER },
    gate: sketch.front + dx,
    brick: pick(BRICKS),
  };
}

/** How wide each plan is, outside wall to outside wall. */
export const widest = Math.max(...LAYOUTS.map(({ rooms }) => Math.max(...rooms.map(({ at }) => at[1])) - Math.min(...rooms.map(({ at }) => at[0])) + OUTER * 2));

/** A number between two others, to the centimetre. */
export const about = (rng: Rng, low: number, high: number): number => Math.round(between(rng, low, high) * 100) / 100;
