/** A row of shops with somewhere to live over them: straight on to the pavement at the front, with walled yards behind and an alley along the back. */
import { YARD, type DoorPlan, type Fence, type Lump, type Trade } from '../house/plan';
import { makeRng, type Rng } from '../rng';
import { HIGH_STREET } from '../tuning';
import { about, build, SHOPS, type Sketch } from './layouts';
import { endsOf, FAR, GATE, inTheRoad, ROAD, Row, WALL, type StreetPlan } from './street';

/** What each kind of building could have been. */
const TRADES: readonly { readonly trade: Trade; readonly often: number; readonly in: readonly (keyof typeof SHOPS)[] }[] = [
  { trade: 'charity', often: 4, in: ['single', 'narrow'] },
  { trade: 'pub', often: 3, in: ['pub'] },
  { trade: 'toys', often: 2.2, in: ['single', 'narrow'] },
  { trade: 'books', often: 2.6, in: ['single', 'narrow'] },
  { trade: 'music', often: 2, in: ['narrow', 'single'] },
  { trade: 'corner', often: 3, in: ['narrow', 'single'] },
  { trade: 'cafe', often: 2.6, in: ['narrow', 'single'] },
];

/** Different ones, so that there's never the same shop twice in a row of three. */
function trades(rng: Rng, many: number): { trade: Trade; sketch: Sketch }[] {
  const left = [...TRADES];
  return Array.from({ length: many }, () => {
    let at = rng() * left.reduce((sum, { often }) => sum + often, 0);
    const found = Math.max(left.findIndex(({ often }) => (at -= often) < 0), 0);
    const [{ trade, in: buildings }] = left.splice(found, 1) as [(typeof TRADES)[number]];
    return { trade, sketch: SHOPS[buildings[Math.floor(rng() * buildings.length)]!] };
  });
}

/** Somewhere to sit and wait, over the road, and a postbox at the kerb. Neither's in anybody's way. */
function alongside(rng: Rng, lumps: readonly Lump[], gates: readonly number[], left: number, right: number): Lump[] {
  const out: Lump[] = [];
  const clear = (x: number, side: -1 | 1, room: number) => lumps.every(({ kind, x: at, z, turn }) => Math.abs(at - x) > room + (kind === 'car' && turn ? 4 : kind === 'lamp' ? 0 : 1.6) || (side < 0 ? z > ROAD - YARD.roadWide / 2 : z < ROAD - YARD.roadWide / 2 || z > WALL));
  const find = (side: -1 | 1, room: number, off: readonly number[] = []) => {
    for (let tries = 0; tries < 20; tries++) {
      const x = about(rng, left, right);
      if (clear(x, side, room) && off.every((gate) => Math.abs(gate - x) > 1.5)) return x;
    }
    return null;
  };
  const seat = rng() < HIGH_STREET.bench ? find(-1, 1.4) : null;
  if (seat !== null) out.push({ kind: 'bench', x: seat, z: FAR - 1.15, turn: 0, seed: Math.floor(rng() * 1000) });
  const box = rng() < HIGH_STREET.postbox ? find(1, 0.9, gates) : null;
  if (box !== null) out.push({ kind: 'postbox', x: box, z: ROAD + YARD.kerb + 0.4, turn: 0, seed: Math.floor(rng() * 1000) });
  return out;
}

export function highStreet(seed: number): StreetPlan {
  const rng = makeRng(seed ^ 0x1f83d9ab);
  const row = new Row();
  const { houses, doors } = row;
  const fences: Fence[] = [];
  const lumps: Lump[] = [];
  const gates: DoorPlan[] = [];
  const { passage, party, yard, alley } = HIGH_STREET;
  const chosen = trades(rng, HIGH_STREET.shops);

  // There's always a way through to the back at one end or the other, and sometimes between two of them.
  const ends = rng() < 0.3 ? [true, true] : rng() < 0.5 ? [true, false] : [false, true];
  const gaps = [ends[0]!, ...chosen.slice(1).map(() => rng() < HIGH_STREET.between), ends[1]!].map((open) => (open ? about(rng, ...passage) : party));
  const built: { readonly house: ReturnType<typeof build>; readonly x0: number; readonly x1: number }[] = [];
  let x = 0;
  const front = WALL + HIGH_STREET.forecourt;
  chosen.forEach(({ sketch }, i) => {
    const house = build(rng, x + gaps[i]!, front, [sketch]);
    const end = house.outer.x1 + (i === chosen.length - 1 ? gaps[i + 1]! : 0);
    built.push({ house, x0: x, x1: end });
    x = end;
  });
  const behind = Math.max(...built.map(({ house }) => house.outer.z1));
  // The same back wall all the way along, and the same alley behind it.
  const line = behind + about(rng, ...yard);
  const end = line + alley;
  built.forEach(({ house, x0, x1 }, i) => {
    const { outer } = house;
    const ground = { x0: outer.x0, x1: outer.x1, z0: outer.z1, z1: line };
    row.add(house, { x0, x1, z1: end }, { shop: { trade: chosen[i]!.trade, look: Math.floor(rng() * 1000) }, yard: ground });
    // Two next door to each other share a wall. Otherwise there's a passage, with a wall down each side of it.
    const next = built[i + 1];
    const shared = next && next.house.outer.x0 - outer.x1 < 0.5;
    if (!i || gaps[i]! > 0.5) fences.push({ kind: 'wall', along: 'z', at: outer.x0 + 0.07, from: outer.z1, to: line });
    fences.push({ kind: 'wall', along: 'z', at: shared ? (outer.x1 + next.house.outer.x0) / 2 : outer.x1 - 0.07, from: shared ? Math.min(outer.z1, next.house.outer.z1) : outer.z1, to: line });
    // A gate out to the alley, on the far side from whatever's stacked against the wall.
    const side = rng() < 0.5 ? -1 : 1;
    const gate = side < 0 ? about(rng, outer.x0 + 0.9, outer.x0 + 2) : about(rng, outer.x1 - 2, outer.x1 - 0.9);
    gates.push({ x: gate, z: line, along: 'x', width: GATE.width, height: GATE.height, hinge: side < 0 ? -1 : 1, into: -1, kind: 'gate', deep: GATE.deep });
    fences.push({ kind: 'wall', along: 'x', at: line, from: outer.x0, to: gate - GATE.width / 2 - 0.05 }, { kind: 'wall', along: 'x', at: line, from: gate + GATE.width / 2 + 0.05, to: outer.x1 });
    for (const [kind, off, chance] of [['bins', 0.9, 0.85], ['crates', 2.3, 0.6]] as const) {
      if (rng() < chance) lumps.push({ kind, x: side < 0 ? outer.x1 - off : outer.x0 + off, z: line - 0.5, turn: 0, seed: Math.floor(rng() * 1000) });
    }
    if (rng() < 0.4) lumps.push({ kind: 'bins', x: side < 0 ? outer.x1 - 1.6 : outer.x0 + 1.6, z: end - 0.45, turn: 0, seed: Math.floor(rng() * 1000) });
  });
  // The far side of the alley, and both ends of it. Where there's no way round, the gap's bricked up level with the front.
  const [first, last] = [houses[0]!, houses.at(-1)!];
  fences.push({ kind: 'wall', along: 'x', at: end, from: 0, to: x });
  fences.push({ kind: 'wall', along: 'z', at: 0, from: ends[0] ? front + 0.3 : line, to: end }, { kind: 'wall', along: 'z', at: x, from: ends[1] ? front + 0.3 : line, to: end });

  doors.push(...gates);
  const { exit, left, right, start } = endsOf(rng, x);
  lumps.push(...inTheRoad(rng, houses, { left, right, exit }));
  lumps.push(...alongside(rng, lumps, houses.map(({ gate }) => gate), 3, x - 3));
  const { gate, outer } = exit < 0 ? first : last;
  const { kinds, rooms, stairs, counters, radiators, fitted } = row;
  return { plan: { name: 'street', region: 'highStreet', houses, rooms, doors, stairs, counters, radiators, fitted, fences, lumps, wall: WALL, van: start.x, left, right, exit, start, safe: [gate, 0.4, outer.z0 + 2] }, kinds };
}
