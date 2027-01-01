/** A street nobody has seen before, from one number. Where everything stands and who lived there; nothing here draws. */
import { YARD, type DoorPlan, type Fence, type HousePlan, type Lump, type Plan, type RoomPlan, type StairPlan } from '../house/plan';
import { makeRng, type Rng } from '../rng';
import { STREETS } from '../tuning';
import { about, build, type Built, type RoomKind } from './layouts';

export type StreetPlan = { readonly plan: Plan; /** What each room is for. */ readonly kinds: readonly RoomKind[] };

/** Where the front walls of the gardens run. It's the same in every street. */
const WALL = -4.68;
/** A way round the side of a house this wide can be walked down. */
const PASSAGE = [1.3, 1.75] as const;
const SLOT = [0.35, 0.6] as const;
const GATE = { width: 0.86, height: 1.66, deep: 0.06 };

export function streetFrom(seed: number): StreetPlan {
  const rng = makeRng(seed);
  const houses: HousePlan[] = [];
  const rooms: RoomPlan[] = [];
  const kinds: RoomKind[] = [];
  const doors: DoorPlan[] = [];
  const stairs: StairPlan[] = [];
  const counters: Plan['counters'][number][] = [];
  const radiators: Plan['radiators'][number][] = [];
  const fitted: Plan['fitted'][number][] = [];
  const fences: Fence[] = [];
  const lumps: Lump[] = [];
  const gates: DoorPlan[] = [];

  let x = 0;
  for (let i = 0; i < STREETS.houses; i++) {
    // Every house has a way round at least one side of it, and some have two.
    const both = rng() < 0.3;
    const open = { left: both || rng() < 0.5, right: both };
    if (!open.left) open.right = true;
    const gap = (wide: boolean) => {
      const [least, most] = wide ? PASSAGE : SLOT;
      return about(rng, least, most);
    };
    const [before, after] = [gap(open.left), gap(open.right)];
    const front = WALL + YARD.garden + about(rng, 0, 0.9);
    const house: Built = build(rng, x + before, front);
    const { outer } = house;
    const plot = { x0: x, x1: outer.x1 + after, z1: outer.z1 + about(rng, 5.5, 8) };
    const first = rooms.length;
    const shifted = <T extends { readonly room: number }>(each: T): T => ({ ...each, room: each.room + first });
    rooms.push(...house.rooms);
    kinds.push(...house.kinds);
    doors.push(...house.doors);
    stairs.push(...house.stairs.map((stair) => ({ ...stair, hall: stair.hall + first, landing: stair.landing + first })));
    counters.push(...house.counters.map(shifted));
    radiators.push(...house.radiators.map(shifted));
    fitted.push(...house.fitted);
    houses.push({ rooms: [first, rooms.length], outer, gate: house.gate, brick: house.brick, chimney: house.chimney && shifted(house.chimney), bathroom: house.bathroom + first, plot, storeys: house.storeys });

    // Fence panels either side of the house, level with its front, and sometimes a gate in them.
    for (const side of ['left', 'right'] as const) {
      const [a, b] = side === 'left' ? [plot.x0, outer.x0] : [outer.x1, plot.x1];
      const line = outer.z0 + 0.34;
      if (!open[side]) {
        fences.push({ kind: 'panels', along: 'x', at: line, from: a, to: b });
        continue;
      }
      if (rng() < 0.45) continue;
      const middle = side === 'left' ? b - GATE.width / 2 - 0.08 : a + GATE.width / 2 + 0.08;
      const into = 1;
      gates.push({ x: middle, z: line, along: 'x', width: GATE.width, height: GATE.height, hinge: side === 'left' ? 1 : -1, into, kind: 'gate', deep: GATE.deep });
      if (side === 'left') fences.push({ kind: 'panels', along: 'x', at: line, from: a, to: middle - GATE.width / 2 - 0.04 });
      else fences.push({ kind: 'panels', along: 'x', at: line, from: middle + GATE.width / 2 + 0.04, to: b });
    }
    fences.push({ kind: 'panels', along: 'x', at: plot.z1, from: plot.x0, to: plot.x1 });

    // What's in the garden. Well clear of the doors, and of the way round.
    if (rng() < 0.6) {
      const left = rng() < 0.5;
      lumps.push({ kind: rng() < 0.25 ? 'greenhouse' : 'shed', x: left ? plot.x0 + 1.15 : plot.x1 - 1.15, z: plot.z1 - 0.95, turn: 0, seed: Math.floor(rng() * 1000) });
    }
    if (rng() < 0.75) {
      const gateSide = house.gate - plot.x0 > plot.x1 - house.gate ? -1 : 1;
      lumps.push({ kind: 'bins', x: house.gate + gateSide * about(rng, 2.3, 3.2), z: WALL + 0.45, turn: 0, seed: Math.floor(rng() * 1000) });
    }
    x = plot.x1;
  }

  // Between one garden and the next: a hedge or nothing much in front, and a fence behind, often with a panel down.
  houses.forEach(({ plot, outer }, i) => {
    const next = houses[i + 1];
    const ends = i === 0 ? [plot.x0] : [];
    if (!next) ends.push(plot.x1);
    for (const at of ends) {
      fences.push({ kind: 'hedge', along: 'z', at: at + (at === plot.x0 ? -0.35 : 0.35), from: WALL - 0.05, to: outer.z0 + 0.6 });
      fences.push({ kind: 'panels', along: 'z', at, from: outer.z0 + 0.3, to: plot.z1 });
    }
    if (!next) return;
    const front = Math.min(outer.z0, next.outer.z0);
    const at = plot.x1;
    const roll = rng();
    if (roll < 0.42) fences.push({ kind: 'hedge', along: 'z', at, from: WALL - 0.05, to: front - 0.15 });
    else if (roll < 0.75) fences.push({ kind: 'panels', along: 'z', at, from: WALL, to: front });
    const from = Math.min(front + 0.3, Math.max(outer.z0, next.outer.z0) + 0.3);
    const back = Math.max(plot.z1, next.plot.z1);
    const behind = Math.max(outer.z1, next.outer.z1);
    if (rng() < STREETS.fenceDown) {
      const hole = about(rng, behind + 1, Math.min(plot.z1, next.plot.z1) - 2.6);
      fences.push({ kind: 'panels', along: 'z', at, from, to: hole }, { kind: 'panels', along: 'z', at, from: hole + 1.1, to: back });
    } else fences.push({ kind: 'panels', along: 'z', at, from, to: back });
  });

  doors.push(...gates);
  const [left, right] = [-STREETS.past, x + STREETS.past];
  const parked = Math.floor(rng() * houses.length);
  const van = Math.min(Math.max(houses[parked]!.gate + about(rng, -2.5, 2.5), left + 3), right - 3);
  // Somebody else's car, over the road, and never where the van is.
  for (let tries = 0, cars = 0; tries < 6 && cars < STREETS.cars; tries++) {
    const at = about(rng, left + 3, right - 3);
    if (Math.abs(at - van) < 5.2 || lumps.some(({ kind, x: other }) => kind === 'car' && Math.abs(other - at) < 5)) continue;
    lumps.push({ kind: 'car', x: at, z: WALL - YARD.wall.thick - YARD.pavement - YARD.kerb - YARD.roadWide + 1.05, turn: 0, seed: Math.floor(rng() * 1000) });
    cars++;
  }
  const { gate, outer } = houses[parked]!;
  return { plan: { name: 'street', houses, rooms, doors, stairs, counters, radiators, fitted, fences, lumps, wall: WALL, van, left, right, safe: [gate, 0.4, outer.z0 + 2] }, kinds };
}

/** A street from its plan alone, as when it's read back from a save. */
export const kindsOf = (plan: Plan): readonly RoomKind[] => plan.rooms.map(({ name }) => name as RoomKind);

export type { Rng };
