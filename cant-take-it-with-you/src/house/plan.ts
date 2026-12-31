/**
 * The house you start with, as numbers: what's solid, where the holes in the walls are,
 * and where you can't walk. Metres; x runs right, y up, and the street is at -z.
 */
import type { Block } from '../player/walk';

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
  /** The window that daylight comes in by. */
  readonly light: number;
};

export const HEIGHT = 2.5;
const OUTER = 0.28;
const INNER = 0.07;
const FRONT_WINDOW = { kind: 'window', width: 2, bottom: 0.82, height: 1.36 } as const;
const DOORWAY = { kind: 'doorway', at: 1.3, width: 0.86, bottom: 0, height: 2.02 } as const;

export const ROOMS: readonly RoomPlan[] = [
  {
    name: 'bedroom',
    x0: -2.2,
    x1: 2.2,
    z0: -2.5,
    z1: 2.5,
    thick: { front: OUTER, back: OUTER, left: OUTER, right: INNER },
    openings: { front: [{ ...FRONT_WINDOW, at: 0.1 }], right: [DOORWAY] },
    light: 0.1,
  },
  {
    name: 'living',
    x0: 2.34,
    x1: 7.34,
    z0: -2.5,
    z1: 4.1,
    thick: { front: OUTER, back: OUTER, left: INNER, right: OUTER },
    openings: {
      front: [{ ...FRONT_WINDOW, at: 4.7 }],
      left: [DOORWAY],
      right: [{ kind: 'window', at: 2.75, width: 1.2, bottom: 1.08, height: 1.05 }],
    },
    light: 4.7,
  },
];

export type Solid = {
  readonly size: readonly [number, number, number];
  readonly at: readonly [number, number, number];
  /** Walls are what pictures hang on. Skirting is in the way, but nothing can stand on it. */
  readonly kind: 'floor' | 'wall' | 'fixture' | 'skirting';
  /** Skirting only: which way is out into the room, as x and z. Its top falls away to that side. */
  readonly out?: readonly [number, number];
};

/** A stretch of wall, as a box, with which room and side it faces. */
export type Panel = Solid & { readonly room: RoomPlan; readonly side: Side };

const along = (side: Side) => side === 'left' || side === 'right';

/** Pieces run a little way into each other, or daylight shows through the joins. */
const LAP = 0.06;

export function panels(room: RoomPlan): Panel[] {
  const out: Panel[] = [];
  for (const side of ['front', 'back', 'left', 'right'] as const) {
    const thick = room.thick[side];
    const upright = along(side);
    // Side walls stop at the corners; front and back walls run past them.
    const from = upright ? room.z0 - LAP : room.x0 - room.thick.left;
    const to = upright ? room.z1 + LAP : room.x1 + room.thick.right;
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
        size: upright ? [thick, high - low, b - a] : [b - a, high - low, thick],
        at: upright ? [off, y, middle] : [middle, y, off],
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
export function skirtings(room: RoomPlan): Run[] {
  const runs: Run[] = [];
  for (const side of ['front', 'back', 'left', 'right'] as const) {
    const upright = along(side);
    let from = upright ? room.z0 : room.x0;
    const end = upright ? room.z1 : room.x1;
    const gaps = (room.openings[side] ?? []).filter((o) => o.kind === 'doorway').map((o) => [o.at - o.width / 2 - 0.075, o.at + o.width / 2 + 0.075] as const);
    if (room.name === 'living' && side === 'left') gaps.push([CHIMNEY.z - CHIMNEY.width / 2, CHIMNEY.z + CHIMNEY.width / 2]);
    if (room.name === 'living' && side === 'right') gaps.push([COUNTER.z0, COUNTER.z1]);
    if (room.name === 'living' && side === 'front') gaps.push([FRONT_DOOR.x - FRONT_DOOR.width / 2 - 0.075, FRONT_DOOR.x + FRONT_DOOR.width / 2 + 0.075]);
    if (room.name === 'living' && side === 'back') gaps.push([COUNTER.x0, room.x1]);
    for (const [a, b] of gaps.sort((p, q) => p[0] - q[0])) {
      if (a - from > 0.01) runs.push({ side, from, to: a, room });
      from = b;
    }
    if (end - from > 0.01) runs.push({ side, from, to: end, room });
  }
  return runs;
}

const living = ROOMS[1]!;
export const FRONT_DOOR = { x: 6.6, width: 0.84, height: 2.0 };
export const CHIMNEY = { z: -0.75, width: 1.36, depth: 0.34, mantel: 1.14, fire: { width: 0.56, height: 0.66 } };
/** Kitchen units down the right-hand wall, under the window. */
export const COUNTER = { x0: living.x1 - 0.6, x1: living.x1, z0: 1.35, z1: living.z1, height: 0.9, sink: 2.75 };
export const RADIATORS = [
  { x: 0.1, width: 1.4 },
  { x: 4.7, width: 1.4 },
];

/** Everything in the empty house that things can rest on, lean on or bump into. */
export function solids(): Solid[] {
  const out: Solid[] = [];
  const box = (kind: Solid['kind'], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    out.push({ kind, size: [x1 - x0, y1 - y0, z1 - z0], at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  box('floor', -3.5, 8.5, -1, 0, -3.5, 5.5);
  box('fixture', -3.5, 8.5, HEIGHT, HEIGHT + 0.5, -3.5, 5.5);
  for (const room of ROOMS) {
    out.push(...panels(room));
    for (const { side, from, to } of skirtings(room)) {
      const [deep, tall] = [0.026, 0.155];
      const line = { front: room.z0 + deep / 2, back: room.z1 - deep / 2, left: room.x0 + deep / 2, right: room.x1 - deep / 2 }[side];
      const middle = (from + to) / 2;
      out.push(
        along(side)
          ? { kind: 'skirting', size: [deep, tall, to - from], at: [line, tall / 2, middle], out: [side === 'left' ? 1 : -1, 0] }
          : { kind: 'skirting', size: [to - from, tall, deep], at: [middle, tall / 2, line], out: [0, side === 'front' ? 1 : -1] },
      );
    }
    // Window boards, and glass so nothing is thrown out into the street.
    for (const { at, width, bottom, height } of room.openings.front ?? []) {
      box('fixture', at - width / 2 - 0.06, at + width / 2 + 0.06, bottom - 0.03, bottom + 0.0055, room.z0 - 0.23, room.z0 + 0.07);
      box('fixture', at - width / 2, at + width / 2, bottom, bottom + height, room.z0 - 0.26, room.z0 - 0.1);
    }
    for (const { kind, at, width, bottom, height } of room.openings.right ?? []) {
      if (kind !== 'window') continue;
      box('fixture', room.x1 - 0.07, room.x1 + 0.23, bottom - 0.03, bottom + 0.0055, at - width / 2 - 0.06, at + width / 2 + 0.06);
      box('fixture', room.x1 + 0.1, room.x1 + 0.26, bottom, bottom + height, at - width / 2, at + width / 2);
    }
  }
  for (const { x, width } of RADIATORS) box('fixture', x - width / 2, x + width / 2, 0.2, 0.71, -2.5, -2.38);
  box('fixture', FRONT_DOOR.x - 0.5, FRONT_DOOR.x + 0.5, 0, FRONT_DOOR.height + 0.07, living.z0, living.z0 + 0.034);
  {
    const { z, width, depth, mantel, fire } = CHIMNEY;
    const x = living.x0;
    // The breast is wall you can hang things on; the hearth is open.
    const breast = (y0: number, y1: number, z0: number, z1: number) =>
      out.push({ kind: 'wall', size: [depth, y1 - y0, z1 - z0], at: [x + depth / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
    breast(fire.height, HEIGHT, z - width / 2, z + width / 2);
    breast(0, fire.height, z - width / 2, z - fire.width / 2);
    breast(0, fire.height, z + fire.width / 2, z + width / 2);
    box('fixture', x + depth, x + depth + 0.19, mantel - 0.045, mantel, z - width / 2 - 0.05, z + width / 2 + 0.05);
    box('fixture', x + depth, x + depth + 0.36, 0, 0.03, z - 0.52, z + 0.52);
  }
  {
    // The worktop, with a hole for the sink, and cupboards under it.
    const { x0, x1, z0, z1, height, sink } = COUNTER;
    box('fixture', x0 + 0.02, x1, 0, height - 0.19, z0 + 0.01, z1);
    box('fixture', x0 - 0.015, x1, height - 0.19, height, z0, sink - 0.27);
    box('fixture', x0 - 0.015, x1, height - 0.19, height, sink + 0.27, z1);
    box('fixture', x0 - 0.015, x0 + 0.1, height - 0.19, height, sink - 0.27, sink + 0.27);
    box('fixture', x1 - 0.12, x1, height - 0.19, height, sink - 0.27, sink + 0.27);
  }
  return out;
}

/** What stops you walking, in the empty house. */
export function houseBlocks(): Block[] {
  return solids()
    .filter(({ kind, size, at }) => kind !== 'floor' && at[1] - size[1] / 2 < 1.5 && at[1] + size[1] / 2 > 0.2)
    .map(({ size, at }) => {
      const [x0, x1, z0, z1] = [at[0] - size[0] / 2, at[0] + size[0] / 2, at[2] - size[2] / 2, at[2] + size[2] / 2];
      return [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
    });
}

/** The room a point is in, or nearest to. */
export function roomAt(x: number, z: number): number {
  const away = ({ x0, x1, z0, z1 }: RoomPlan) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  return ROOMS.reduce((best, room, i) => (away(room) < away(ROOMS[best]!) ? i : best), 0);
}
