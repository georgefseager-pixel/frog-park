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
};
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
  readonly floor: 'boards' | 'carpet' | 'lino';
  /** Curtain colour, or null for none. */
  readonly curtains: string | null;
};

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
  readonly front: boolean;
  /** Wall it's set in, face to face. */
  readonly deep: number;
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

export type Placement = { readonly type: string; readonly variation: number; readonly x: number; readonly z: number; readonly face: number };

export type Plan = {
  readonly name: 'home' | 'street';
  readonly rooms: readonly RoomPlan[];
  readonly doors: readonly DoorPlan[];
  readonly counters: readonly CounterPlan[];
  readonly radiators: readonly { readonly room: number; readonly side: Side; readonly at: number; readonly width: number }[];
  readonly chimney: ChimneyPlan;
  /** Bath and lavatory, if there's a bathroom. */
  readonly bathroom: number | null;
  /** Kitchen units and the like, fixed to the house. */
  readonly fitted: readonly Placement[];
  /** Outside faces of the house. */
  readonly outer: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  /** Middle of the gate and the path, and so of the van. */
  readonly gate: number;
  readonly brick: string;
  /** Somewhere safe on the floor, for anything that would otherwise be lost. */
  readonly safe: readonly [number, number, number];
};

export type ChimneyPlan = {
  readonly room: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly mantel: number;
  readonly fire: { readonly width: number; readonly height: number };
};

export type Solid = {
  readonly size: readonly [number, number, number];
  readonly at: readonly [number, number, number];
  /** Walls are what pictures hang on. Skirting is in the way, but nothing can stand on it. */
  /** A limit is only as far as you can go. There's nothing there to see, and nobody else minds it. */
  readonly kind: 'floor' | 'wall' | 'fixture' | 'skirting' | 'van' | 'limit';
  /** Skirting only: which way is out into the room, as x and z. Its top falls away to that side. */
  readonly out?: readonly [number, number];
};

export const HEIGHT = 2.5;
export const COUNTER = { depth: 0.6, height: 0.9, unit: 0.6875 };
const OUTER = 0.28;
const INNER = 0.07;
const FRONT_WINDOW = { kind: 'window', width: 2, bottom: 0.82, height: 1.36 } as const;
const HOME_DOORWAY = { kind: 'doorway', at: 1.3, width: 0.86, bottom: 0, height: 2.02 } as const;
const doorway = (at: number, width = 0.82, height = 2.02) => ({ kind: 'doorway', at, width, bottom: 0, height }) as const;
const walls = (front: number, back: number, left: number, right: number) => ({ front, back, left, right });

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
        right: [{ kind: 'window', at: 2.4, width: 1.2, bottom: 1.08, height: 1.05 }],
      },
      light: { side: 'front', at: 4.7 },
      paper: 'trellis',
      floor: 'boards',
      curtains: '#7a5a48',
    },
  ],
  doors: [{ x: 6.6, z: -2.64, along: 'x', width: 0.88, height: 2.04, hinge: 1, into: 1, front: true, deep: OUTER }],
  counters: [{ room: 1, side: 'right', from: 1.35, to: 4.1, sink: 2.381, kind: 'kitchen' }],
  radiators: [
    { room: 0, side: 'front', at: 0.1, width: 1.4 },
    { room: 1, side: 'front', at: 4.7, width: 1.4 },
  ],
  chimney: { room: 1, z: -0.75, width: 1.36, depth: 0.34, mantel: 1.14, fire: { width: 0.56, height: 0.66 } },
  bathroom: null,
  fitted: [
    { type: 'kitchenDrawers', variation: 0, x: 7.34, z: 1.694, face: 270 },
    { type: 'sinkUnit', variation: 0, x: 7.34, z: 2.381, face: 270 },
    { type: 'kitchenCupboard', variation: 0, x: 7.34, z: 3.069, face: 270 },
    { type: 'kitchenCupboard', variation: 0, x: 7.34, z: 3.756, face: 270 },
  ],
  outer: { x0: -2.48, x1: 7.62, z0: -2.78, z1: 4.38 },
  gate: 6.6,
  brick: 'red',
  safe: [0.4, 0.4, 1.6],
};

/** Somebody else's bungalow, just as they left it. */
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
    { x: 0.75, z: -0.14, along: 'x', width: 0.9, height: 2.06, hinge: 1, into: 1, front: true, deep: OUTER },
    { x: -0.07, z: 3.4, along: 'z', width: 0.82, height: 2.02, hinge: 1, into: -1, front: false, deep: INNER * 2 },
    { x: -0.07, z: 4.93, along: 'z', width: 0.82, height: 2.02, hinge: -1, into: -1, front: false, deep: INNER * 2 },
    { x: 1.57, z: 3.2, along: 'z', width: 0.82, height: 2.02, hinge: 1, into: 1, front: false, deep: INNER * 2 },
    { x: 1.57, z: 4.75, along: 'z', width: 0.82, height: 2.02, hinge: -1, into: 1, front: false, deep: INNER * 2 },
    { x: 0.75, z: 5.47, along: 'x', width: 0.82, height: 2.02, hinge: 1, into: 1, front: false, deep: INNER * 2 },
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
  chimney: { room: 1, z: 2.15, width: 1.36, depth: 0.34, mantel: 1.14, fire: { width: 0.56, height: 0.66 } },
  bathroom: 5,
  fitted: [
    { type: 'kitchenDrawers', variation: 1, x: -3.476, z: 8, face: 180 },
    { type: 'sinkUnit', variation: 1, x: -2.789, z: 8, face: 180 },
    { type: 'kitchenCupboard', variation: 1, x: -2.101, z: 8, face: 180 },
    { type: 'kitchenCupboard', variation: 1, x: -1.414, z: 8, face: 180 },
    { type: 'larder', variation: 1, x: -4.572, z: 5.3, face: 90 },
    { type: 'sinkUnit', variation: 1, x: 0, z: 6.524, face: 90 },
  ],
  outer: { x0: -4.88, x1: 5.88, z0: -0.28, z1: 8.28 },
  gate: 0.75,
  brick: 'brown',
  safe: [0.75, 0.4, 2],
};

export const PLANS = { home: HOME, street: STREET } as const;

// Outside --------------------------------------------------------------------------------

/** Heights and depths out at the front, the same for both houses. Distances run from the front wall. */
export const YARD = {
  ground: -0.12,
  road: -0.22,
  garden: 4.4,
  wall: { thick: 0.22, height: 0.62 },
  gateWide: 1.5,
  pavement: 2.6,
  kerb: 0.14,
  roadWide: 6.2,
  /** How far you can go along the street either way from the gate. */
  along: 9,
} as const;

/** Load space of the van: 11 squares front to back, 8 across. Its back doors face the house. */
export const VAN = { square: VAN_SQUARE, long: 2.75, wide: 2, floor: 0.55, high: 1.55, skin: 0.06, cab: 1.55, gap: 1.8 } as const;

/** Lines across the street, as z, going away from the house. */
export function linesOf({ outer, gate }: Plan) {
  const front = outer.z0;
  const wall = front - YARD.garden;
  const pavement = wall - YARD.wall.thick;
  const kerb = pavement - YARD.pavement;
  const road = kerb - YARD.kerb;
  const far = road - YARD.roadWide;
  /** The van's back edge, and where its load space is centred. */
  const back = pavement - VAN.gap;
  return { front, wall, pavement, kerb, road, far, back, van: { x: gate, z: back - VAN.long / 2 }, left: gate - YARD.along, right: gate + YARD.along };
}

/** Where you find yourself after a drive: on the pavement, beside the open back of the van. */
export function arriveAt(plan: Plan): { x: number; z: number; yaw: number; pitch: number } {
  const { pavement } = linesOf(plan);
  return { x: plan.gate + 0.1, z: pavement - 0.62, yaw: Math.PI, pitch: -0.02 };
}

/** Whether a point is out at the front, rather than in the house. */
export const outsideAt = ({ outer }: Plan, z: number): boolean => z < outer.z0 + 0.14;

/** A way from one room to another, or out to the street (-1). `door` is its place in the plan's doors, if it has one. */
export type Way = {
  readonly a: number;
  readonly b: number;
  readonly x: number;
  readonly z: number;
  readonly along: 'x' | 'z';
  readonly width: number;
  readonly height: number;
  readonly door: number | null;
};

export function waysOf({ rooms, doors }: Plan): Way[] {
  const roomOf = (x: number, z: number) => rooms.findIndex(({ x0, x1, z0, z1 }) => x > x0 - 0.02 && x < x1 + 0.02 && z > z0 - 0.02 && z < z1 + 0.02);
  const ways: Way[] = doors.map(({ along, x, z, width, height }, door) => {
    const [dx, dz] = along === 'x' ? [0, 0.4] : [0.4, 0];
    return { a: roomOf(x + dx, z + dz), b: roomOf(x - dx, z - dz), x, z, along, width, height, door };
  });
  rooms.forEach((room, a) => {
    for (const { kind, at, width, height } of room.openings.right ?? []) {
      if (kind !== 'doorway' || doors.some(({ along, z }) => along === 'z' && Math.abs(z - at) < 0.1)) continue;
      ways.push({ a, b: roomOf(room.x1 + 0.4, at), x: room.x1 + room.thick.right, z: at, along: 'z', width, height, door: null });
    }
  });
  return ways;
}

// Walls ----------------------------------------------------------------------------------

/** A stretch of wall, as a box, with which room and side it faces. */
export type Panel = Solid & { readonly room: RoomPlan; readonly side: Side };

export const upright = (side: Side) => side === 'left' || side === 'right';
export const SIDES = ['front', 'back', 'left', 'right'] as const;

/** Pieces run a little way into each other, or daylight shows through the joins. */
const LAP = 0.06;

export function panels(room: RoomPlan): Panel[] {
  const out: Panel[] = [];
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
      const y = (low + high) / 2;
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
      add(done, at - width / 2, 0, HEIGHT);
      add(at - width / 2 - LAP, at + width / 2 + LAP, 0, bottom, 0.001);
      add(at - width / 2 - LAP, at + width / 2 + LAP, bottom + height, HEIGHT, 0.001);
      done = at + width / 2;
    }
    add(done, to, 0, HEIGHT);
  }
  return out;
}

/** Runs of skirting board: everywhere but doorways and where something's built against the wall. */
export type Run = { readonly side: Side; readonly from: number; readonly to: number; readonly room: RoomPlan };
export function skirtings(plan: Plan, index: number): Run[] {
  const room = plan.rooms[index]!;
  if (index === plan.bathroom) return [];
  const runs: Run[] = [];
  for (const side of SIDES) {
    const along = upright(side);
    let from = along ? room.z0 : room.x0;
    const end = along ? room.z1 : room.x1;
    const gaps = (room.openings[side] ?? []).filter((o) => o.kind === 'doorway').map((o) => [o.at - o.width / 2 - 0.075, o.at + o.width / 2 + 0.075] as const);
    const { chimney } = plan;
    if (chimney.room === index && side === 'left') gaps.push([chimney.z - chimney.width / 2, chimney.z + chimney.width / 2]);
    for (const counter of plan.counters) {
      if (counter.room !== index) continue;
      if (counter.side === side) gaps.push([counter.from, counter.to]);
      // Round the corner, where the end of the worktop meets the next wall.
      const reach = COUNTER.depth;
      if (counter.side === 'right' && side === 'back' && counter.to >= room.z1) gaps.push([room.x1 - reach, room.x1]);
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
  const [size, y] = [y1 - y0, (y0 + y1) / 2];
  const middle = (a0 + a1) / 2;
  const deep = Math.abs(out1 - out0);
  const off = (out0 + out1) / 2;
  const line = { front: room.z0 + off, back: room.z1 - off, left: room.x0 + off, right: room.x1 - off }[side];
  return upright(side)
    ? ({ size: [deep, size, a1 - a0], at: [line, y, middle] } as const)
    : ({ size: [a1 - a0, size, deep], at: [middle, y, line] } as const);
}

/** Everything in an empty house that things can rest on, lean on or bump into. */
export function solids(plan: Plan): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [x1 - x0, y1 - y0, z1 - z0], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const { outer } = plan;
  box('floor', outer.x0, outer.x1, -1, 0, outer.z0, outer.z1);
  box('fixture', outer.x0, outer.x1, HEIGHT, HEIGHT + 0.5, outer.z0, outer.z1);
  plan.rooms.forEach((room, index) => {
    const wall = (kind: Solid['kind'], side: Side, ...where: [number, number, number, number, number, number]) => out.push({ kind, ...offWall(room, side, ...where) });
    out.push(...panels(room));
    for (const { side, from, to } of skirtings(plan, index)) {
      const inwards = side === 'front' || side === 'left' ? 1 : -1;
      out.push({ kind: 'skirting', ...offWall(room, side, from, to, 0, 0.155, 0, 0.026), out: upright(side) ? [inwards, 0] : [0, inwards] });
    }
    for (const side of SIDES) {
      for (const { kind, at, width, bottom, height } of room.openings[side] ?? []) {
        if (kind !== 'window') continue;
        // Window boards, and glass so nothing is thrown out into the street.
        wall('fixture', side, at - width / 2 - 0.06, at + width / 2 + 0.06, bottom - 0.03, bottom + 0.0055, -0.23, 0.07);
        wall('fixture', side, at - width / 2, at + width / 2, bottom, bottom + height, -0.26, -0.1);
      }
    }
  });
  for (const { room, side, at, width } of plan.radiators) {
    out.push({ kind: 'fixture', ...offWall(plan.rooms[room]!, side, at - width / 2, at + width / 2, 0.2, 0.71, 0, 0.12) });
  }
  {
    const { room, z, width, depth, mantel, fire } = plan.chimney;
    const x = plan.rooms[room]!.x0;
    // The breast is wall you can hang things on; the hearth is open.
    const breast = (y0: number, y1: number, z0: number, z1: number) =>
      out.push({ kind: 'wall', size: [depth, y1 - y0, z1 - z0], at: [x + depth / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
    breast(fire.height, HEIGHT, z - width / 2, z + width / 2);
    breast(0, fire.height, z - width / 2, z - fire.width / 2);
    breast(0, fire.height, z + fire.width / 2, z + width / 2);
    box('fixture', x + depth, x + depth + 0.19, mantel - 0.045, mantel, z - width / 2 - 0.05, z + width / 2 + 0.05);
    box('fixture', x + depth, x + depth + 0.36, 0, 0.03, z - 0.52, z + 0.52);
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
  if (plan.bathroom !== null) {
    const { x0, x1, z1 } = plan.rooms[plan.bathroom]!;
    // The bath, open on top, and the lavatory with its cistern.
    const [front, rim] = [z1 - BATH.wide, BATH.high];
    box('fixture', x0, x1, 0, 0.2, front, z1);
    box('fixture', x0, x1, 0.2, rim, front, front + 0.07);
    box('fixture', x0, x1, 0.2, rim, z1 - 0.07, z1);
    box('fixture', x0, x0 + 0.1, 0.2, rim, front, z1);
    box('fixture', x1 - 0.1, x1, 0.2, rim, front, z1);
    const z = LAVATORY.z(z1);
    box('fixture', x1 - 0.2, x1, 0.4, 0.8, z - 0.2, z + 0.2);
    box('fixture', x1 - LAVATORY.out - 0.22, x1 - 0.18, 0, 0.42, z - 0.18, z + 0.18);
  }
  out.push(...yardSolids(plan));
  return out;
}

export const BATH = { wide: 0.72, high: 0.55 };
/** `out` is how far the middle of the bowl is from the wall. */
export const LAVATORY = { z: (back: number) => back - 0.96, out: 0.34 };

/** The boxes that make up the front garden, the street and the van. */
export function yardSolids(plan: Plan): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const { outer, gate } = plan;
  const { front, wall, pavement, kerb, road, far, left, right, back, van } = linesOf(plan);
  const [ground, low] = [YARD.ground, YARD.road];
  const [x0, x1] = [Math.min(outer.x0, left) - 4, Math.max(outer.x1, right) + 4];
  box('floor', x0, x1, -1.2, ground, kerb, front);
  box('floor', x0, x1, -1.2, ground, road, kerb);
  box('floor', x0, x1, -1.2, low, far, road);
  box('floor', x0, x1, -1.2, ground, far - 3, far);
  // The doorstep.
  box('floor', gate - 0.62, gate + 0.62, -1, -0.03, front - 0.42, front);
  // Low front wall, with a gap to come and go by.
  const post = YARD.gateWide / 2;
  const top = ground + YARD.wall.height;
  box('fixture', gardenOf(plan).x0, gate - post, ground, top, pavement, wall);
  box('fixture', gate + post, gardenOf(plan).x1, ground, top, pavement, wall);
  for (const side of [-1, 1]) box('fixture', gate + side * (post + 0.13) - 0.16, gate + side * (post + 0.13) + 0.16, ground, top + 0.16, pavement - 0.03, wall + 0.03);
  // Hedges down both sides, and no way round to the back.
  const garden = gardenOf(plan);
  box('fixture', garden.x0 - 0.7, garden.x0, ground, 1.4, wall - 0.4, front + 1);
  box('fixture', garden.x1, garden.x1 + 0.7, ground, 1.4, wall - 0.4, front + 1);
  if (outer.x0 - garden.x0 > 0.05) box('fixture', garden.x0, outer.x0, ground, 1.75, front, front + 0.08);
  if (garden.x1 - outer.x1 > 0.05) box('fixture', outer.x1, garden.x1, ground, 1.75, front, front + 0.08);
  // Neighbours' walls along the pavement, barriers across the road at each end, and the far side.
  box('fixture', x0, garden.x0, ground, 0.9, pavement, wall);
  box('fixture', garden.x1, x1, ground, 0.9, pavement, wall);
  for (const x of [left, right]) {
    box('fixture', x - 0.25, x + 0.25, low, 0.95, far, kerb);
    // The pavement goes on into the fog.
    box('limit', x - 0.25, x + 0.25, low, 2.2, kerb, pavement);
  }
  box('fixture', x0, x1, low, 2.4, far - 1.9, far - 1.7);
  // The van is one solid lump: things only go in it by being packed.
  const { skin, floor, high, wide, long, cab } = VAN;
  const aside = wide / 2 + skin + 0.05;
  box('van', van.x - aside, van.x + aside, low + 0.2, low + floor + high + skin, back - long - cab, back);
  return out;
}

/** Every floor, and how high it is. */
export const floorsOf = (plan: Plan): Step[] =>
  solids(plan)
    .filter(({ kind }) => kind === 'floor')
    .map(({ size, at }) => ({ outline: rectangle(at[0] - size[0] / 2, at[0] + size[0] / 2, at[2] - size[2] / 2, at[2] + size[2] / 2), height: at[1] + size[1] / 2 }));

/** The front garden, between the hedges. */
export function gardenOf({ outer }: Plan): { x0: number; x1: number } {
  return { x0: outer.x0 - 0.9, x1: outer.x1 + 0.9 };
}

/** What stops you walking, with nothing in the house. */
export function houseBlocks(plan: Plan, limits = true): Block[] {
  return solids(plan)
    .filter(({ kind, size, at }) => kind !== 'floor' && (limits || kind !== 'limit') && at[1] - size[1] / 2 < 1.5 && at[1] + size[1] / 2 > 0.2)
    .map(({ size, at }) => rectangle(at[0] - size[0] / 2, at[0] + size[0] / 2, at[2] - size[2] / 2, at[2] + size[2] / 2));
}

export const rectangle = (x0: number, x1: number, z0: number, z1: number): Block => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** The room a point is in or nearest to, or -1 out at the front. */
export function roomAt(plan: Plan, x: number, z: number): number {
  if (outsideAt(plan, z)) return -1;
  const away = ({ x0, x1, z0, z1 }: RoomPlan) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  return plan.rooms.reduce((best, room, i) => (away(room) < away(plan.rooms[best]!) ? i : best), 0);
}
