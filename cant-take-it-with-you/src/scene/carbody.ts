/**
 * The shape of the cars people left behind, each as one skin: where any point on it is, its windows, and its boot lid, which is cut out of
 * the same skin so that it fits. `along` is metres forward from its back edge, so z is minus that, and it stands on a road at y = 0.
 */
import { type BufferGeometry, Vector3 } from 'three';
import { CARS, type CarStyle } from '../house/plan';
import { type Flat, grid, lineOf, merged, mix, outward, rounded, shaded, shellOf, type Skin, smooth } from './coachwork';

export const TYRE = { radius: 0.285, arch: 0.335, up: 0.285 } as const;
/** How low the sides come, and where the glass starts. */
export const SILL = 0.225;
/** Places either side of the crease along the waist that the skin is cut at. */
const WAIST = [0.016, 0.004, -0.012, -0.026] as const;
const BELT = 0.87;
/** The side windows, from and to. */
const [LOW, HIGH] = [0.912, 1.262] as const;

/** The outline from the side: along, up, and how round the corner is there. Which corner is which comes after it. */
type Drawn = {
  readonly outline: readonly (readonly [number, number, number])[];
  /** The bottom and top of the back window, the top and foot of the windscreen, and the lip of the bonnet. */
  readonly tail: number;
  readonly hind: number;
  readonly head: number;
  /** Where the lid starts, up the back of it, how wide it is at the bottom, at the corner and at its hinge, and whether the back window goes with it. */
  readonly lid: { readonly from: number; readonly half: readonly [number, number, number]; readonly glazed: boolean };
  /** The edges of the side windows along the bottom and the top, back to front, as how far along, or how far in from the glass at that end. */
  readonly pillars: readonly (readonly [number, number])[];
  readonly quarter: readonly [number, number];
};
const DRAWN: Readonly<Record<CarStyle, Drawn>> = {
  hatch: {
    outline: [[0.04, 0.25, 0], [0, 0.58, 0.5], [0.05, 0.868, 0.1], [0.62, 1.345, 0.13], [1.35, 1.418, 5], [2.02, 1.36, 0.11], [2.84, 0.9, 0.05], [3.76, 0.735, 0.11], [3.88, 0.5, 0.5], [3.85, 0.22, 0]],
    tail: 2,
    hind: 3,
    head: 5,
    lid: { from: 0.575, half: [0.555, 0.69, 0.575], glazed: true },
    pillars: [[1.6, 1.6]],
    quarter: [0.34, 0.15],
  },
  saloon: {
    outline: [[0.04, 0.25, 0], [0, 0.56, 0.5], [0.045, 0.856, 0.075], [0.63, 0.915, 0.05], [1.07, 1.333, 0.15], [1.75, 1.402, 5], [2.32, 1.35, 0.11], [3.05, 0.897, 0.05], [3.97, 0.735, 0.11], [4.085, 0.5, 0.5], [4.055, 0.22, 0]],
    tail: 3,
    hind: 4,
    head: 6,
    lid: { from: 0.79, half: [0.7, 0.7, 0.7], glazed: false },
    pillars: [[1.16, 1.24], [1.98, 1.98]],
    quarter: [NaN, NaN],
  },
  estate: {
    outline: [[0.04, 0.25, 0], [0, 0.56, 0.5], [0.035, 0.866, 0.1], [0.28, 1.335, 0.13], [1.4, 1.418, 6], [2.34, 1.355, 0.11], [3.06, 0.897, 0.05], [3.97, 0.735, 0.11], [4.085, 0.5, 0.5], [4.055, 0.22, 0]],
    tail: 2,
    hind: 3,
    head: 5,
    lid: { from: 0.575, half: [0.555, 0.69, 0.575], glazed: true },
    pillars: [[1.12, 1.12], [1.98, 1.98]],
    quarter: [0.17, 0.13],
  },
};

/** The same outline, with a place on it wherever it crosses the crease at the waist, so that it can follow it. */
function creased(outline: readonly Flat[]): Flat[] {
  return outline.flatMap((from, i) => {
    const to = outline[(i + 1) % outline.length]!;
    const [a, b] = [from[1], to[1]];
    const crossed = WAIST.map((off) => (BELT + off - a) / (b - a)).filter((t) => t > 0.001 && t < 0.999).sort((p, q) => p - q);
    return [from, ...crossed.map((t): Flat => [mix(from[0], to[0], t), mix(a, b, t)])];
  });
}

export type CarShape = ReturnType<typeof shapeOf>;
const shapes = new Map<CarStyle, CarShape>();
export function carShape(style: CarStyle): CarShape {
  const shape = shapes.get(style) ?? shapeOf(style);
  shapes.set(style, shape);
  return shape;
}

function shapeOf(style: CarStyle) {
  const { outline, tail, hind, head, lid, pillars, quarter } = DRAWN[style];
  const { long, wheels } = CARS[style];
  const line = lineOf(outline);
  const mark = (i: number) => line.marks[i]!;
  const round = { tail: mark(tail), hind: mark(hind), head: mark(head), foot: mark(head + 1), lip: mark(head + 2), end: mark(outline.length - 1), deck: mark(2) };

  /** Half its width at the side: straight down from the waist, in above it, and narrower at both ends. */
  const halfAt = (f: number, y: number): number => {
    const wide = 0.838 - 0.065 * smooth(long - 0.95, long + 0.12, f) - 0.03 * smooth(0.55, -0.1, f);
    if (y < 0.62) return wide - 0.032 * ((0.62 - y) / 0.4) ** 2;
    return wide - 0.012 * smooth(BELT - 0.025, BELT + 0.015, y) - 0.345 * Math.max(y - BELT, 0);
  };
  const roundAt = (s: number) => mix(mix(0.07, 0.06, smooth(round.deck, round.hind, s)), 0.075, smooth(round.foot, round.lip, s));
  const bowAt = (s: number) => mix(mix(0.035, 0.022, smooth(round.hind - 0.3, round.hind + 0.1, s)), mix(0.04, 0.085, smooth(round.lip - 0.3, round.lip + 0.15, s)), smooth(round.head - 0.1, round.foot, s));
  const shell = shellOf({ line, half: halfAt, round: roundAt, bow: bowAt, inside: ({ z }) => new Vector3(0, 0.55, Math.min(Math.max(z, -long + 0.45), -0.45)) });
  const { edgeAt } = shell;

  /** How far round the outline you are this high up, looking between two places on one slope of it. */
  const climb = (at: (s: number) => number, y: number, low: number, high: number): number => {
    let [a, b] = [low, high];
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2;
      if (at(m) < y) a = m;
      else b = m;
    }
    return (a + b) / 2;
  };
  const up = (s: number) => line.at(s).y;
  const edge = (s: number) => edgeAt(s).y;
  const backAt = (y: number) => climb(up, y, 0, round.deck);
  const frontAt = (y: number) => climb(up, y, round.end, round.lip);
  const hindEdge = (y: number) => edgeAt(climb(edge, y, round.tail, round.hind)).f;
  const screenEdge = (y: number) => edgeAt(climb(edge, y, round.foot, round.head)).f;

  // All the glass. The screens are measured round the outline and across, and the rest along and up.
  const [s0, s1] = [round.head + 0.075, round.foot - 0.035];
  const screen = rounded([[s0, -0.575], [s1, -0.69], [s1, 0.69], [s0, 0.575]], 0.06);
  const [r0, r1] = [round.tail + (lid.glazed ? 0.06 : 0.035), round.hind - 0.085];
  const wide = lid.glazed ? [0.63, 0.53] : [0.67, 0.56];
  const rear = rounded([[r0, -wide[0]!], [r1, -wide[1]!], [r1, wide[1]!], [r0, wide[0]!]], 0.06);
  const gap = 0.045;
  const edges: (readonly [number, number])[] = [
    ...(Number.isNaN(quarter[0]) ? [] : [[hindEdge(LOW) + quarter[0], hindEdge(HIGH) + quarter[1]] as const]),
    ...pillars,
    [screenEdge(LOW) - 0.115, screenEdge(HIGH) - 0.085],
  ];
  const sides = edges.slice(0, -1).map(([low, high], i): Flat[] => {
    const [lowTo, highTo] = edges[i + 1]!;
    const last = i === edges.length - 2;
    const first = i === 0;
    return rounded([[low + (first ? 0 : gap), LOW], [lowTo - (last ? 0 : gap), LOW], [highTo - (last ? 0 : gap), HIGH], [high + (first ? 0 : gap), HIGH]], [0.035, 0.05, 0.04, 0.035]);
  });

  /** Round each door, going over the wheel if it has to. */
  const [front, rearWheel] = [wheels[1], wheels[0]];
  const hinge = Math.min(front - TYRE.arch - 0.05, screenEdge(LOW) - 0.03);
  const lean = (y: number) => Math.min(screenEdge(y) - 0.045, hinge);
  const doors: Flat[][] = [];
  const middle = pillars.at(-1)![0];
  doors.push(rounded([[middle, 0.3], [hinge, 0.3], [hinge, LOW - 0.03], [lean(HIGH + 0.03), HIGH + 0.03], [middle, HIGH + 0.03]], [0.05, 0.05, 0.03, 0.04, 0.03]));
  if (style !== 'hatch') {
    const over = rearWheel + TYRE.arch + 0.045;
    const back = pillars[0]!;
    doors.push(rounded([[over, 0.3], [middle, 0.3], [middle, HIGH + 0.03], [back[1] + (style === 'saloon' ? -0.045 : 0), HIGH + 0.03], [back[0] - (style === 'saloon' ? 0.05 : 0), LOW], [back[0] - 0.02, 0.62], [over, 0.45]], [0.04, 0.05, 0.03, 0.05, 0.05, 0.08, 0.06]));
  }

  // The lid, between two places round the outline and so far out either side.
  const from = backAt(lid.from);
  const to = lid.glazed ? round.hind - 0.02 : round.tail - 0.035;
  const lidHalf = (s: number) => {
    const [bottom, corner, top] = lid.half;
    return s < round.deck ? mix(bottom, corner, smooth(round.deck - 0.1, round.deck - 0.01, s)) : mix(corner, top, Math.min((s - round.deck) / (to - round.deck), 1));
  };
  /** How high the floor of the boot is, and how far in it goes: as far as the back of the back seat. */
  const boot = { floor: lid.glazed ? 0.415 : 0.53, deep: style === 'hatch' ? 0.64 : 1.04 };
  return { style, long, wheels, line, round, screen, rear, sides, doors: doors.map(creased), boot, pillars: middle, backAt, frontAt, ...shell, lid: { from, to, half: lidHalf, glazed: lid.glazed, up: lid.from } };
}

export type CarSkin = {
  /** All of it but the lid, and that, both inside and out. */
  readonly body: BufferGeometry;
  readonly lid: BufferGeometry;
  readonly lining: BufferGeometry;
  /** The turned-in edge of the lid, and of the hole it shuts. */
  readonly rim: BufferGeometry;
  readonly lip: BufferGeometry;
  /** Right round the join between them. */
  readonly join: readonly Flat[];
};

/** Where each part of a skin is on the picture of its paint. */
export type Painting = { readonly over: (s: number, across: number) => Flat; readonly beside: (f: number, y: number) => Flat };

/** Rows down the side above the waist, and below it. */
const [ABOVE, BELOW] = [4, 7] as const;
const ARC = 5;

export function carSkin(shape: CarShape, paint: Painting): CarSkin {
  const { wheels, line, round, edgeAt, cutAt, over, beside, lid } = shape;
  const [turnedBack, turnedFront] = [round.deck - 0.07, round.lip + 0.075];

  // Cut across wherever it has turned far enough to show, and at exactly these places.
  const fixed = [lid.from, lid.to, round.deck - 0.1, round.deck - 0.07, round.deck - 0.035, turnedBack, turnedFront];
  const arches = wheels.flatMap((at) => Array.from({ length: 17 }, (_, i) => at - TYRE.arch * Math.cos((i / 16) * Math.PI)).flatMap((f, i) => (i === 0 || i === 16 ? [f - 0.0006, f + 0.0006] : [f])));
  const exact = [...fixed, ...arches.map((f) => cutAt(f, turnedFront, turnedBack))];
  const cuts: number[] = [0];
  let last = line.points[0]!;
  for (const point of line.points) {
    if (point.s - last.s < 0.1 && Math.acos(Math.min(point.nf * last.nf + point.ny * last.ny, 1)) < 0.1) continue;
    cuts.push(point.s);
    last = point;
  }
  cuts.push(round.end);
  // And never too far between, or a long flat piece and a short creased one would be stretched into each other.
  for (let i = cuts.length - 1; i > 0; i--) {
    const [a, b] = [cuts[i - 1]!, cuts[i]!];
    const count = Math.ceil((b - a) / 0.2);
    cuts.splice(i, 0, ...Array.from({ length: count - 1 }, (_, k) => mix(a, b, (k + 1) / count)));
  }
  const all = [...cuts.filter((s, i) => i === 0 || i === cuts.length - 1 || exact.every((e) => Math.abs(e - s) > 0.009)), ...exact].sort((a, b) => a - b).filter((s, i, list) => !i || s - list[i - 1]! > 1e-6);

  const offs = (s: number): number[] => {
    const { flat, round: r } = edgeAt(s);
    const half = Math.min(lid.half(s), flat - 0.02);
    const out = [0, half * 0.4, half * 0.75, half, (half + flat) / 2, flat, ...Array.from({ length: ARC }, (_, i) => flat + (r * Math.PI * (i + 1)) / (ARC * 2))];
    return [...out.slice(1).reverse().map((a) => -a), ...out];
  };
  const [first, centre] = [0, 5 + ARC];
  const strip = (from: number, to: number, a = first, b = centre * 2) => {
    const rows = all.filter((s) => s >= from - 1e-6 && s <= to + 1e-6).map((s) => offs(s).slice(a, b + 1).map((across) => [s, across] as const));
    return grid(rows.map((row) => row.map(([s, across]) => over(s, across))), rows.map((row) => row.map(([s, across]) => paint.over(s, Math.abs(across)))), false);
  };

  const bottomAt = (f: number): number => {
    for (const at of wheels) {
      const off = Math.abs(f - at);
      if (off < TYRE.arch - 0.0005) return Math.max(SILL, TYRE.up + Math.sqrt(TYRE.arch ** 2 - off ** 2));
    }
    return SILL;
  };
  /** Down one end of it, following the edge, in as many steps as the rest. */
  const end = (from: number, to: number): Flat[] => {
    const [high, low] = [edgeAt(from).y, edgeAt(to).y];
    return [...Array.from({ length: ABOVE + WAIST.length }, () => from), ...Array.from({ length: BELOW }, (_, i) => {
      const y = mix(high, low, (i + 1) / BELOW);
      let [a, b] = [from, to];
      for (let k = 0; k < 40; k++) {
        const m = (a + b) / 2;
        if (edgeAt(m).y > y) a = m;
        else b = m;
      }
      return (a + b) / 2;
    })].map((s) => [edgeAt(s).f, edgeAt(s).y] as const);
  };
  const columns = [
    end(turnedBack, 0),
    ...all.filter((s) => s > turnedBack + 1e-6 && s < turnedFront - 1e-6).map((s): Flat[] => {
      const { f, y } = edgeAt(s);
      const [first, ...rest] = WAIST.map((off) => Math.min(y, BELT + off)) as [number, ...number[]];
      const low = bottomAt(f);
      const last = rest.at(-1)!;
      return [...Array.from({ length: ABOVE }, (_, i) => mix(y, first, i / ABOVE)), first, ...rest, ...Array.from({ length: BELOW }, (_, i) => mix(last, low, (i + 1) / BELOW))].map((h) => [f, h] as const);
    }),
    end(turnedFront, round.end),
  ];
  const sides = ([-1, 1] as const).map((side) => {
    const skin = beside(side);
    return grid(columns.map((column) => column.map(([f, y]) => skin(f, y))), columns.map((column) => column.map(([f, y]) => paint.beside(f, y))), side < 0);
  });

  const [inner, outer] = [centre - 3, centre + 3];
  const [cover, ...rest] = shaded([strip(lid.from, lid.to, inner, outer), strip(0, lid.from), strip(lid.from, lid.to, 0, inner), strip(lid.from, lid.to, outer), strip(lid.to, round.end), ...sides]);
  const rows = all.filter((s) => s >= lid.from - 1e-6 && s <= lid.to + 1e-6);
  const reach = (s: number) => offs(s)[outer]!;
  const join: Flat[] = [...rows.map((s) => [s, reach(s)] as const), ...[0.4, -0.4].map((t) => [lid.to, reach(lid.to) * t] as const), ...rows.slice().reverse().map((s) => [s, -reach(s)] as const), ...[-0.4, 0.4].map((t) => [lid.from, reach(lid.from) * t] as const)];
  return { body: merged(rest), lid: cover!, lining: lined(cover!, 0.02), rim: turnedIn(over, join, 0.02, paint), lip: turnedIn(over, join, 0.034, paint), join };
}

/** The same again, so far in, and facing the other way. */
function lined(geometry: BufferGeometry, thick: number): BufferGeometry {
  const made = geometry.clone();
  const [p, n] = [made.getAttribute('position'), made.getAttribute('normal')];
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, p.getX(i) - n.getX(i) * thick, p.getY(i) - n.getY(i) * thick, p.getZ(i) - n.getZ(i) * thick);
    n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  }
  made.setIndex([...made.index!.array].flatMap((_, i, index) => (i % 3 ? [] : [index[i]!, index[i + 2]!, index[i + 1]!])));
  return made;
}

/** A band going straight in from a line on a skin. */
function turnedIn(skin: Skin, loop: readonly Flat[], deep: number, paint: Painting): BufferGeometry {
  const rows = [...loop, loop[0]!].map(([s, a]) => {
    const at = skin(s, a);
    return [at, at.clone().addScaledVector(outward(skin, s, a), -deep)];
  });
  return shaded([grid(rows, [...loop, loop[0]!].map(([s, a]) => [paint.over(s, Math.abs(a)), paint.over(s, Math.abs(a))]), false)])[0]!;
}
