/** A street nobody has seen before, from one number. Where everything stands and who lived there; nothing here draws. */
import { doorFor, LUMPS, YARD, type DoorPlan, type Fence, type HousePlan, type Lump, type Plan, type Region, type RoomPlan, type StairPlan } from '../house/plan';
import { makeRng, type Rng } from '../rng';
import { STREETS } from '../tuning';
import { estate } from './estate';
import { highStreet } from './highstreet';
import { about, build, type Built, type RoomKind } from './layouts';

export type StreetPlan = { readonly plan: Plan; /** What each room is for. */ readonly kinds: readonly RoomKind[] };

/** Where the front walls of the gardens run. It's the same in every street. */
export const WALL = -4.68;
/** A way round the side of a house this wide can be walked down. */
const PASSAGE = [1.3, 1.75] as const;
const SLOT = [0.35, 0.6] as const;
/** With no way round on either side of the fence, one of them has to be wide enough to drop into from a window. */
const SQUEEZE = 0.68;
/** The near edge of the road, the far one, and the white line. */
export const ROAD = WALL - YARD.wall.thick - YARD.pavement - YARD.kerb;
export const FAR = ROAD - YARD.roadWide;
export const MIDDLE = (ROAD + FAR) / 2;
export const GATE = { width: 0.86, height: 1.66, deep: 0.06 };

/** Buildings, as they're added to a street one after another, with everything numbered to go together. */
export class Row {
  readonly houses: HousePlan[] = [];
  readonly rooms: RoomPlan[] = [];
  readonly kinds: RoomKind[] = [];
  readonly doors: DoorPlan[] = [];
  readonly stairs: StairPlan[] = [];
  readonly counters: Plan['counters'][number][] = [];
  readonly radiators: Plan['radiators'][number][] = [];
  readonly fitted: Plan['fitted'][number][] = [];

  add(house: Built, plot: HousePlan['plot'], more: Partial<HousePlan> = {}): void {
    const { outer } = house;
    const first = this.rooms.length;
    const shifted = <T extends { readonly room: number }>(each: T): T => ({ ...each, room: each.room + first });
    this.rooms.push(...house.rooms);
    this.kinds.push(...house.kinds);
    this.doors.push(...house.doors);
    this.stairs.push(...house.stairs.map((stair) => ({ ...stair, hall: stair.hall + first, landing: stair.landing + first })));
    this.counters.push(...house.counters.map(shifted));
    this.radiators.push(...house.radiators.map(shifted));
    this.fitted.push(...house.fitted);
    this.houses.push({ rooms: [first, this.rooms.length], outer, gate: house.gate, brick: house.brick, chimney: house.chimney && shifted(house.chimney), bathroom: house.bathroom === null ? null : house.bathroom + first, plot, storeys: house.storeys, ...(house.washroom && { washroom: true as const }), ...(house.eaves && { eaves: house.eaves }), ...more });
  }
}

const STREETS_IN: Readonly<Record<Region, (seed: number) => StreetPlan>> = { suburbs: (seed) => suburbs(seed), highStreet: (seed) => highStreet(seed), estate: (seed) => estate(seed) };
export const streetFrom = (seed: number, region: Region = 'suburbs'): StreetPlan => STREETS_IN[region](seed);

function suburbs(seed: number): StreetPlan {
  const rng = makeRng(seed);
  const row = new Row();
  const { houses, rooms, kinds, doors, stairs, counters, radiators, fitted } = row;
  const fences: Fence[] = [];
  const lumps: Lump[] = [];
  const gates: DoorPlan[] = [];
  const sheds: DoorPlan[] = [];

  let x = 0;
  let tight = true;
  for (let i = 0; i < STREETS.houses; i++) {
    // Every house has a way round at least one side of it, and some have two.
    const both = rng() < 0.3;
    const open = { left: both || rng() < 0.5, right: both };
    if (!open.left) open.right = true;
    const gap = (wide: boolean) => {
      const [least, most] = wide ? PASSAGE : SLOT;
      return about(rng, least, most);
    };
    const [near, after] = [gap(open.left), gap(open.right)];
    const before = tight && !open.left ? Math.max(near, SQUEEZE) : near;
    tight = !open.right;
    const front = WALL + YARD.garden + about(rng, 0, 0.9);
    const house: Built = build(rng, x + before, front);
    const { outer } = house;
    const plot = { x0: x, x1: outer.x1 + after, z1: outer.z1 + about(rng, 5.5, 8) };
    row.add(house, plot);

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
    const drive = driveFor(rng, plot, house.gate);
    if (drive) Object.assign(houses.at(-1)!, { drive });

    // What's in the garden. Well clear of the doors, and of the way round.
    if (rng() < 0.6) {
      const left = rng() < 0.5;
      lumps.push({ kind: rng() < 0.25 ? 'greenhouse' : 'shed', x: left ? plot.x0 + 1.15 : plot.x1 - 1.15, z: plot.z1 - 0.95, turn: 0, seed: Math.floor(rng() * 1000) });
      sheds.push(...doorFor(lumps.at(-1)!));
    }
    if (rng() < 0.75) {
      const gateSide = house.gate - plot.x0 > plot.x1 - house.gate ? -1 : 1;
      const at = house.gate + gateSide * about(rng, 2.3, 3.2);
      // Never where the car goes.
      if (!drive || at < drive[0] - 0.8 || at > drive[1] + 0.8) lumps.push({ kind: 'bins', x: at, z: WALL + 0.45, turn: 0, seed: Math.floor(rng() * 1000) });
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

  doors.push(...gates, ...sheds);
  const { exit, left, right, start } = endsOf(rng, x);
  lumps.push(...inTheRoad(rng, houses, { left, right, exit }));
  const { gate, outer } = houses[exit < 0 ? 0 : houses.length - 1]!;
  return { plan: { name: 'street', houses, rooms, doors, stairs, counters, radiators, fitted, fences, lumps, wall: WALL, van: start.x, left, right, exit, start, safe: [gate, 0.4, outer.z0 + 2] }, kinds };
}

/** Which end of a row this long is open, and where that puts you when you drive in. */
export function endsOf(rng: Rng, long: number): Required<Pick<Plan, 'exit' | 'left' | 'right' | 'start'>> {
  const exit = rng() < 0.5 ? -1 : 1;
  const [left, right] = exit < 0 ? [-STREETS.approach, long + STREETS.past] : [-STREETS.past, long + STREETS.approach];
  // You come in on the left, as you would, with the way out behind you.
  const end = exit < 0 ? left : right;
  return { exit, left, right, start: { x: end - exit * 1.5, z: MIDDLE + exit * 1.45, yaw: exit < 0 ? -Math.PI / 2 : Math.PI / 2 } };
}

/** Room at the front for a car, if there's enough of it to one side of the path, and somebody thought to have it paved. */
function driveFor(rng: Rng, plot: HousePlan['plot'], gate: number): readonly [number, number] | null {
  const path = YARD.gateWide / 2 + 0.34;
  const sides = ([[plot.x0 + 0.45, gate - path], [gate + path, plot.x1 - 0.45]] as const).filter(([a, b]) => b - a >= STREETS.driveWide);
  if (!sides.length || rng() > STREETS.drives) return null;
  const [a, b] = sides[Math.floor(rng() * sides.length)]!;
  const from = about(rng, a, b - STREETS.driveWide);
  return [from, from + STREETS.driveWide];
}

/**
 * What's in the way: parked cars, and things nobody has come back for. Whatever's there, there's always room
 * to get by with the van, either on the road or with two wheels on the pavement, and enough between one
 * thing and the next to get from one side to the other.
 */
export function inTheRoad(rng: Rng, houses: readonly HousePlan[], { left, right, exit }: { readonly left: number; readonly right: number; readonly exit: -1 | 1 }): Lump[] {
  const out: Lump[] = [];
  const seed = () => Math.floor(rng() * 1000);
  const near = (x: number, list: readonly number[], room: number) => list.some((each) => Math.abs(each - x) < room);
  const gates = houses.map(({ gate }) => gate);
  const drives = houses.flatMap(({ drive }) => (drive ? [(drive[0] + drive[1]) / 2] : []));
  const sides: { x: number; side: -1 | 1; across: boolean }[] = [];
  const end = exit < 0 ? left : right;
  // Far enough from where you come in to see it first.
  for (let tries = 0; tries < 60 && sides.length < STREETS.inRoad; tries++) {
    const x = about(rng, left + 3.5, right - 3.5);
    if (Math.abs(x - end) < 13) continue;
    const across = rng() < 0.22;
    const side = across || rng() < 0.55 ? -1 : 1;
    // Cars belong at the kerb, but not across somebody's drive.
    if (side > 0 && (near(x, drives, 6.2) || near(x, gates, 2.4))) continue;
    if (across && (near(x, drives, 6.5) || sides.some((other) => Math.abs(other.x - x) < 11))) continue;
    if (sides.some((other) => Math.abs(other.x - x) < (other.side === side && !other.across ? 5.4 : other.across ? 11 : 9.5))) continue;
    sides.push({ x, side, across });
    const roll = rng();
    const kind = across || roll < 0.62 ? 'car' : roll < 0.76 ? 'skip' : roll < 0.88 ? 'works' : 'branch';
    const deep = across ? LUMPS.car[0] : LUMPS[kind][2];
    const off = kind === 'branch' ? 0.05 : about(rng, 0.14, 0.3);
    out.push({ kind, x, z: side < 0 ? FAR + off + deep / 2 : ROAD - off - deep / 2, turn: across ? 1 : 0, seed: seed() });
  }
  // Lamp posts, out of the way of gates and drives, and of anywhere you'd have to go up on the pavement.
  const across = sides.filter((each) => each.across).map(({ x }) => x);
  for (let x = left + 6, near0 = true; x < right; x += 15.5, near0 = !near0) {
    const at = [0, 1.6, -1.6, 3.2, -3.2].map((off) => x + off).find((each) => !near0 || !(near(each, gates, 1.2) || near(each, drives, 3.6) || near(each, across, 6)));
    if (at !== undefined) out.push({ kind: 'lamp', x: at, z: near0 ? ROAD + YARD.kerb + 0.32 : FAR - 0.42, turn: 0, seed: seed() });
  }
  if (rng() < 0.7) out.push({ kind: 'bins', x: about(rng, left + 8, right - 8), z: FAR - 1.15, turn: 0, seed: seed() });
  return out;
}

/** A street saved before the van could be driven, with one end of it opened up to get out by. */
export function opened(plan: Plan): Plan {
  if (plan.name !== 'street' || plan.exit) return plan;
  return { ...plan, exit: plan.van - plan.left < plan.right - plan.van ? -1 : 1 };
}

/** A street from its plan alone, as when it's read back from a save. */
export const kindsOf = (plan: Plan): readonly RoomKind[] => plan.rooms.map(({ name }) => name as RoomKind);

export type { Rng };
