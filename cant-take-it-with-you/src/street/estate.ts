/** An industrial estate: big plain buildings set back from the road, with concrete in front for lorries, and a service road along the back. */
import { type DoorPlan, type Fence, type Lump, type Works } from '../house/plan';
import { makeRng, type Rng } from '../rng';
import { ESTATE } from '../tuning';
import { about, build, type Sketch } from './layouts';
import { endsOf, GATE, inTheRoad, Row, WALL, type StreetPlan } from './street';

const CONCRETE = ['ribbed', 'concrete'] as const;

/** What there is to go in, drawn the same way as houses are. */
export const PREMISES: Readonly<Record<Works, Sketch>> = {
  // One enormous room to keep things in, with offices up one side of it on two floors.
  warehouse: {
    rooms: [
      { kind: 'depot', at: [0, 11.6, 0, 12.4] },
      { kind: 'hall', at: [11.74, 15.6, 0, 5.4] },
      { kind: 'bathroom', at: [11.74, 13.5, 5.54, 8.3] },
      { kind: 'store', at: [13.64, 15.6, 5.54, 8.3] },
      { kind: 'kitchen', at: [11.74, 15.6, 8.44, 12.4] },
      { kind: 'landing', at: [11.74, 15.6, 0, 5.4], up: true },
      { kind: 'office', at: [11.74, 15.6, 5.54, 9.6], up: true },
      { kind: 'stock', at: [11.74, 15.6, 9.74, 12.4], up: true },
    ],
    stairs: { x0: 14.7, x1: 15.6, from: 1.25, to: 4.25, open: -1 },
    doors: [
      ['hall', 'depot', 4.7],
      ['hall', 'store', 14.25],
      ['depot', 'bathroom', 7.6],
      ['depot', 'kitchen', 9.3],
      ['landing', 'office', 12.5],
      ['office', 'stock', 12.5],
    ],
    gaps: [],
    backs: [['depot', 1.2]],
    front: 12.5,
    windows: [
      ['hall', 'front', 13.72, 'small'],
      ['kitchen', 'right', 10, 'kitchen'],
      ['landing', 'front', 12.9, 'wide'],
      ['office', 'right', 7.3, 'wide'],
      ['stock', 'back', 14.3, 'kitchen'],
    ],
    extras: [],
    chimney: null,
    worktop: { from: 12.845, sink: 1 },
    shutters: [
      ['depot', 'front', 3.1, 3.3, 3.2],
      ['depot', 'front', 8.3, 3.3, 3.2],
    ],
    high: { depot: 5.5 },
    eaves: 5.6,
    rooflights: [
      ['depot', 2.3, 3.3, 1.4, 5.4],
      ['depot', 2.3, 3.3, 7, 11],
      ['depot', 8.3, 9.3, 1.4, 5.4],
      ['depot', 8.3, 9.3, 7, 11],
    ],
    finish: { depot: ['sheeting', 'concrete'], hall: ['painted', 'lino', '#e4e6e2'], landing: ['painted', 'carpet', '#e4e6e2'], office: ['painted', 'carpet', '#e8e6dc'], stock: ['painted', 'carpet', '#e4e2da'], store: ['painted', 'lino', '#dcdcd4'], kitchen: ['painted', 'lino', '#e2e6dc'] },
    washroom: true,
  },
  // Somebody's idea of eleven living rooms, all in one, behind plate glass.
  showroom: {
    rooms: [
      { kind: 'showroom', at: [0, 12, 0, 12] },
      { kind: 'depot', at: [12.14, 16.6, 0, 6.4] },
      { kind: 'office', at: [12.14, 16.6, 6.54, 9] },
      { kind: 'bathroom', at: [12.14, 13.7, 9.14, 12] },
      { kind: 'kitchen', at: [13.84, 16.6, 9.14, 12] },
    ],
    doors: [
      ['showroom', 'depot', 5.3],
      ['showroom', 'office', 7.75],
      ['showroom', 'bathroom', 11.2],
      ['office', 'kitchen', 14.5],
      ['depot', 'office', 15.9],
    ],
    gaps: [],
    backs: [['showroom', 1.3]],
    front: 6,
    streets: [['showroom', 6, 'shop']],
    windows: [
      ['showroom', 'front', 2.8, 'glazed'],
      ['showroom', 'front', 9.2, 'glazed'],
      ['office', 'right', 7.8, 'kitchen'],
      ['kitchen', 'right', 10.3, 'small'],
    ],
    extras: [],
    chimney: null,
    worktop: { from: 13.845, sink: 1 },
    shutters: [['depot', 'front', 14.3, 3, 3]],
    high: { showroom: 3.4, depot: 3.9 },
    eaves: 4.1,
    rooflights: [['depot', 13.9, 14.9, 1.2, 5.2]],
    finish: { showroom: ['painted', 'boards', '#eeeae0'], depot: ['sheeting', 'concrete'], office: ['painted', 'carpet', '#e4e6e2'], kitchen: ['painted', 'lino', '#e2e6dc'] },
    washroom: true,
  },
  // Ten locked doors, and no telling.
  storage: {
    rooms: [
      { kind: 'hall', at: [0, 5.2, 0, 3.9] },
      { kind: 'passage', at: [3.74, 5.6, 4.04, 14.7] },
      { kind: 'unit1', at: [0, 3.6, 4.04, 6.4] },
      { kind: 'unit2', at: [0, 3.6, 6.54, 9.1] },
      { kind: 'unit3', at: [0, 3.6, 9.24, 11.5] },
      { kind: 'unit4', at: [0, 3.6, 11.64, 14.7] },
      { kind: 'unit5', at: [5.74, 9.8, 4.04, 6.4] },
      { kind: 'unit6', at: [5.74, 9.8, 6.54, 9.1] },
      { kind: 'unit7', at: [5.74, 9.8, 9.24, 11.5] },
      { kind: 'unit8', at: [5.74, 9.8, 11.64, 14.7] },
      { kind: 'unit9', at: [5.34, 7.5, 0, 3.9] },
      { kind: 'unit10', at: [7.64, 9.8, 0, 3.9] },
    ],
    doors: [['hall', 'passage', 4.46]],
    gaps: [],
    backs: [['passage', 4.67]],
    front: 4.3,
    windows: [['hall', 'front', 1.9, 'wide']],
    extras: [],
    chimney: null,
    worktop: null,
    shutters: [
      ['unit9', 'front', 6.42, 1.7, 2.2],
      ['unit10', 'front', 8.72, 1.7, 2.2],
      ['passage', 'unit1', 5.22, 1.5, 2.15],
      ['passage', 'unit2', 7.82, 1.5, 2.15],
      ['passage', 'unit3', 10.37, 1.5, 2.15],
      ['passage', 'unit4', 13.17, 1.7, 2.15],
      ['passage', 'unit5', 5.22, 1.5, 2.15],
      ['passage', 'unit6', 7.82, 1.5, 2.15],
      ['passage', 'unit7', 10.37, 1.5, 2.15],
      ['passage', 'unit8', 13.17, 1.7, 2.15],
    ],
    high: Object.fromEntries(['passage', ...Array.from({ length: 10 }, (_, i) => `unit${i + 1}`)].map((kind) => [kind, 2.9])),
    eaves: 3.3,
    rooflights: [
      ['passage', 4.2, 5.14, 5.4, 7.6],
      ['passage', 4.2, 5.14, 10.8, 13],
    ],
    finish: { hall: ['painted', 'lino', '#e6e8e4'], passage: CONCRETE, locker: CONCRETE },
  },
  // Where things got mended.
  workshop: {
    rooms: [
      { kind: 'depot', at: [0, 9.6, 0, 10.8] },
      { kind: 'hall', at: [9.74, 13, 0, 4] },
      { kind: 'office', at: [9.74, 13, 4.14, 7.8] },
      { kind: 'bathroom', at: [9.74, 11.3, 7.94, 10.8] },
      { kind: 'store', at: [11.44, 13, 7.94, 10.8] },
    ],
    doors: [
      ['hall', 'depot', 3.2],
      ['hall', 'office', 12.3],
      ['depot', 'bathroom', 10],
      ['office', 'store', 12.2],
    ],
    gaps: [],
    backs: [['depot', 8.7]],
    front: 10.5,
    windows: [
      ['hall', 'front', 12, 'kitchen'],
      ['office', 'right', 6.4, 'kitchen'],
      ['store', 'back', 12.2, 'small'],
    ],
    extras: [],
    chimney: null,
    worktop: null,
    shutters: [
      ['depot', 'front', 2.5, 3.2, 3.1],
      ['depot', 'front', 7.1, 3.2, 3.1],
    ],
    high: { depot: 4.5 },
    eaves: 4.6,
    rooflights: [
      ['depot', 1.9, 2.9, 1.2, 4.8],
      ['depot', 1.9, 2.9, 6.2, 9.6],
      ['depot', 6.7, 7.7, 1.2, 4.8],
      ['depot', 6.7, 7.7, 6.2, 9.6],
    ],
    finish: { depot: ['sheeting', 'concrete', '#e9e7df'], hall: ['painted', 'lino', '#dfe2dc'], office: ['painted', 'carpet', '#e6e0d0'], store: ['painted', 'lino', '#dcdcd4'] },
    washroom: true,
  },
};

const OFTEN: readonly (readonly [Works, number])[] = [['warehouse', 3], ['storage', 3.4], ['showroom', 2.4], ['workshop', 2.4]];

/** Never two of the same. */
function works(rng: Rng, many: number): Works[] {
  const left = [...OFTEN];
  return Array.from({ length: many }, () => {
    let at = rng() * left.reduce((sum, [, often]) => sum + often, 0);
    return left.splice(Math.max(left.findIndex(([, often]) => (at -= often) < 0), 0), 1)[0]![0];
  });
}

export function estate(seed: number): StreetPlan {
  const rng = makeRng(seed ^ 0x5be0cd19);
  const row = new Row();
  const { houses, doors } = row;
  const fences: Fence[] = [];
  const lumps: Lump[] = [];
  const gates: DoorPlan[] = [];
  const any = () => Math.floor(rng() * 1000);
  const chosen = works(rng, ESTATE.units);
  // There's a way round both ends of everything.
  const gaps = Array.from({ length: chosen.length + 1 }, () => about(rng, ...ESTATE.passage));
  const built: { readonly house: ReturnType<typeof build>; readonly x0: number; readonly x1: number }[] = [];
  let x = 0;
  chosen.forEach((kind, i) => {
    const house = build(rng, x + (i ? gaps[i]! / 2 : gaps[0]!), WALL + about(rng, ...ESTATE.forecourt), [PREMISES[kind]]);
    const end = house.outer.x1 + (i === chosen.length - 1 ? gaps[i + 1]! : gaps[i + 1]! / 2);
    built.push({ house, x0: x, x1: end });
    x = end;
  });
  const end = Math.max(...built.map(({ house }) => house.outer.z1)) + about(rng, ...ESTATE.behind);
  built.forEach(({ house, x0, x1 }, i) => {
    const { outer } = house;
    // Wide enough to get a van in by, in front of the doors it backs up to.
    const shutters = house.doors.filter(({ kind, z }) => kind === 'shutter' && Math.abs(z - outer.z0) < 0.3).map(({ x: at }) => at);
    const way = (Math.min(...shutters) + Math.max(...shutters)) / 2;
    const half = Math.max((Math.max(...shutters) - Math.min(...shutters)) / 2 + 1.8, ESTATE.wayIn / 2);
    const drive = [Math.max(way - half, x0 + 0.5), Math.min(way + half, x1 - 0.5)] as const;
    row.add(house, { x0, x1, z1: end }, { unit: { works: chosen[i]!, look: any() }, yard: { x0: outer.x0, x1: outer.x1, z0: outer.z1, z1: end }, drive });
  });

  // Steel fence round the back of it all, and across each of the gaps, most of them with a gate that isn't shut.
  const fronts = built.map(({ house }) => house.outer.z0);
  for (let i = 0; i <= built.length; i++) {
    const [a, b] = [i ? built[i - 1]!.house.outer.x1 : 0, i < built.length ? built[i]!.house.outer.x0 : x];
    const line = Math.max(i ? fronts[i - 1]! : -Infinity, i < built.length ? fronts[i]! : -Infinity) + 0.5;
    if (rng() < ESTATE.fenced) {
      const middle = (a + b) / 2;
      const width = Math.min(b - a - 0.3, 1.1);
      gates.push({ x: middle, z: line, along: 'x', width, height: 2, hinge: rng() < 0.5 ? 1 : -1, into: 1, kind: 'gate', deep: GATE.deep });
      fences.push({ kind: 'palisade', along: 'x', at: line, from: a, to: middle - width / 2 - 0.05 }, { kind: 'palisade', along: 'x', at: line, from: middle + width / 2 + 0.05, to: b });
    }
  }
  fences.push({ kind: 'palisade', along: 'x', at: end, from: 0, to: x });
  fences.push({ kind: 'palisade', along: 'z', at: 0, from: fronts[0]! + 0.5, to: end }, { kind: 'palisade', along: 'z', at: x, from: fronts.at(-1)! + 0.5, to: end });

  // Indoors: something half way through being moved, and somebody's car that was going to be ready on Thursday.
  built.forEach(({ house }, i) => {
    const { outer } = house;
    const shutters = house.doors.filter(({ kind, z }) => kind === 'shutter' && Math.abs(z - outer.z0) < 0.3).map(({ x: at }) => at);
    const inside = (kind: Lump['kind'], at: number, z: number, turn: 0 | 1 = 0) => lumps.push({ kind, x: at, z: outer.z0 + z, turn, seed: any(), y: 0 });
    if (chosen[i] === 'warehouse') {
      const middle = (shutters[0]! + shutters[1]!) / 2;
      inside('forklift', middle, 3.5);
      if (rng() < 0.8) inside('pallets', middle, 1.25);
    } else if (chosen[i] === 'workshop') {
      if (rng() < ESTATE.mending) inside('car', shutters[Math.floor(rng() * 2)]!, 3.9, 1);
      // In the back corner that's furthest from the way out.
      const { x0, x1, z1 } = house.rooms.find(({ name }) => name === 'depot')!;
      const back = house.doors.find(({ kind }) => kind === 'back')!.x;
      const [corner, along] = back - x0 > x1 - back ? [x0, 1] : [x1, -1];
      if (rng() < 0.7) inside('tyres', corner + along * 0.5, z1 - outer.z0 - 0.5);
      if (rng() < 0.6) inside('drums', corner + along * 1.65, z1 - outer.z0 - 0.45);
    }
  });

  houses.forEach((house) => {
    const { outer, drive, plot, gate } = house;
    // What's been left round the back, up against the fence and clear of the doors.
    const backs = doors.filter(({ kind, x: at }) => kind === 'back' && at > outer.x0 && at < outer.x1).map(({ x: at }) => at);
    const line: (readonly [Lump['kind'], number, number])[] = [['pallets', 0.8, 1.3], ['drums', 0.6, 1.4], ['tyres', 0.5, 0.8], ['crates', 0.5, 1.1], ['bins', 0.7, 1.5], ['skip', 0.35, 3.8], ['container', 0.3, 6.3]];
    let along = outer.x0 + 0.3;
    for (const [kind, chance, room] of line.sort(() => rng() - 0.5)) {
      if (rng() > chance) continue;
      along += rng() * 1.2;
      if (along + room > outer.x1) break;
      const deep = { skip: 1.75, container: 2.44 }[kind as string] ?? 1;
      const at = along + room / 2;
      along += room;
      // Room to come out, and to get by.
      if (deep > 1.2 && (end - outer.z1 < deep + 1.15 || backs.some((back) => Math.abs(back - at) < room / 2 + 0.8))) continue;
      lumps.push({ kind, x: at, z: end - 0.25 - deep / 2, turn: 0, seed: any(), ...(kind === 'skip' && { y: -0.12 }) });
    }
    // And out at the front, where nobody would have to drive round it.
    const sides = [[plot.x0 + 0.3, drive![0]], [drive![1], plot.x1 - 0.3]] as const;
    for (const [a, b] of sides) {
      if (b - a < 2.1) continue;
      const spot = (a + b) / 2;
      if (Math.abs(spot - gate) > 1.4 && rng() < ESTATE.parked) lumps.push({ kind: 'car', x: spot, z: WALL + 2.6, turn: 1, seed: any(), y: -0.12 });
      else if (rng() < 0.5) lumps.push({ kind: rng() < 0.5 ? 'pallets' : 'drums', x: gate < spot ? b - 0.7 : a + 0.7, z: outer.z0 - 0.75, turn: 0, seed: any() });
    }
    // By the way in, on whichever side of it there's the more room.
    const [before, after] = [drive![0] - plot.x0, plot.x1 - drive![1]];
    if (Math.max(before, after) > 1.7) lumps.push({ kind: 'board', x: after > before ? drive![1] + 0.95 : drive![0] - 0.95, z: WALL + 0.25, turn: 0, seed: any() });
  });

  doors.push(...gates);
  const { exit, left, right, start } = endsOf(rng, x);
  const road = inTheRoad(rng, houses, { left, right, exit });
  // One of the cars is a lorry, where there's room for it.
  const long = road.find(({ kind, turn, x: at }) => kind === 'car' && !turn && road.every((other) => other.kind === 'lamp' || other.x === at || Math.abs(other.x - at) > 7.5));
  lumps.push(...road.map((lump): Lump => (lump === long ? { ...lump, kind: 'lorry', z: lump.z < WALL - 6 ? lump.z + 0.3 : lump.z - 0.3 } : lump)));
  const { gate, outer } = houses[exit < 0 ? 0 : houses.length - 1]!;
  const { kinds, rooms, stairs, counters, radiators, fitted } = row;
  return { plan: { name: 'street', region: 'estate', houses, rooms, doors, stairs, counters, radiators, fitted, fences, lumps, wall: WALL, van: start.x, left, right, exit, start, safe: [gate, 0.4, outer.z0 + 2] }, kinds };
}
