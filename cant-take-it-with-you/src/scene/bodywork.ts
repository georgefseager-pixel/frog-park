/**
 * The shape of the van's bodywork, as one skin: where any point on it is, and the tools for laying
 * glass, rubber and trim along it. `along` is metres forward from its back edge, so z is minus that.
 */
import { type BufferGeometry, Vector3 } from 'three';
import { VAN } from '../house/plan';
import { type Flat, grid, lineOf, merged, mix, rounded, shaded, shellOf, smooth } from './coachwork';
export { along, type Flat, laid, rounded, type Skin, swept } from './coachwork';

const NOSE = VAN.long;

/** Wheels and the arches cut round them. */
export const WHEEL = { radius: 0.33, arch: 0.405, at: [0.78, 3.63] as const, up: 0.33 } as const;
/** How low the sides come. */
const SILL = 0.31;
/** Where it's widest, and where the colour changes, which is close to it. */
const WAIST = 0.98;
export const SPLIT = 0.985;

/** The outline from the side: along, up, and how round the corner is there. */
const OUTLINE = [
  [0, 2.165, 0],
  [NOSE + 0.36, 2.17, 0.24],
  [NOSE + 1, 1.335, 0.05],
  [NOSE + 1.37, 1.212, 0.5],
  [NOSE + 1.525, 1.05, 0.15],
  [NOSE + 1.55, 0.6, 0.5],
  [NOSE + 1.52, 0.33, 0],
] as const;

const LINE = lineOf(OUTLINE);
const { marks: MARKS } = LINE;
/** How far round the outline things come: the back, the top of the screen, its foot, the lip of the bonnet, the front edge of it, and the bottom. */
export const ROUND = { back: 0, header: MARKS[1]!, foot: MARKS[2]!, lip: MARKS[3]!, edge: MARKS[4]!, chin: MARKS[5]!, end: MARKS[6]! } as const;

/** Half its width at the side, which bellies out at the waist and leans in above it, more so round the cab. */
function halfAt(f: number, y: number): number {
  const wide = 1.068 - 0.1 * smooth(NOSE + 0.8, NOSE + 1.75, f);
  const lean = mix(0.018, 0.075, smooth(NOSE - 0.15, NOSE + 0.6, f));
  return y > WAIST ? wide - lean * ((y - WAIST) / 1.05) ** 2 : wide - 0.03 * ((WAIST - y) / 0.65) ** 2;
}

/** How round the edge is between the side and the top, and how far the middle bows out. */
const roundAt = (s: number) => mix(mix(0.135, 0.055, smooth(ROUND.header - 0.35, ROUND.header + 0.1, s)), 0.11, smooth(ROUND.foot, ROUND.lip, s));
const bowAt = (s: number) => mix(mix(0.03, 0.045, smooth(ROUND.header - 0.3, ROUND.header + 0.2, s)), 0.06, smooth(ROUND.foot, ROUND.edge, s));

const { edgeAt, cutAt, ...shell } = shellOf({ line: LINE, half: halfAt, round: roundAt, bow: bowAt, inside: ({ z }) => new Vector3(0, 1.1, Math.min(Math.max(z, -NOSE - 0.9), -0.8)) });
/** See `coachwork.ts` for what each of these is. */
export const { reachAt, over, beside, edgeOf } = shell;
const { at: onLine } = LINE;

/** How high the bottom edge is, over the wheels and between them. */
function bottomAt(f: number): number {
  for (const at of WHEEL.at) {
    const off = Math.abs(f - at);
    if (off < WHEEL.arch - 0.0005) return Math.max(SILL, WHEEL.up + Math.sqrt(WHEEL.arch ** 2 - off ** 2));
  }
  return SILL;
}

/**
 * Where each part of the skin is on the one big picture of its paint: over the top across the top of it, a side in
 * the middle, and the back doors at the bottom. In pixels, `SHEET` of them each way.
 */
export const SHEET = 2048;
export const PAINT = {
  top: { x: 0, y: 300, wide: 370, tall: 250 },
  side: { x: 0, y: 620 + 2.08 * 384, each: 384 },
  door: { x: 8, y: 1356 + 2.2 * 384, each: 384, apart: 432 },
  over: (s: number, across: number): Flat => [(s * PAINT.top.wide) / SHEET, 1 - (PAINT.top.y + across * PAINT.top.tall) / SHEET],
  beside: (f: number, y: number): Flat => [(f * PAINT.side.each) / SHEET, 1 - (PAINT.side.y - y * PAINT.side.each) / SHEET],
  /** `across` is from its hinges. */
  doors: (leaf: 0 | 1, across: number, y: number): Flat => [(PAINT.door.x + leaf * PAINT.door.apart + across * PAINT.door.each) / SHEET, 1 - (PAINT.door.y - y * PAINT.door.each) / SHEET],
} as const;

export type Body = { readonly lid: BufferGeometry; readonly cab: BufferGeometry; readonly sides: BufferGeometry; /** What you see of it from the seat: the roof and pillars over you, and the bonnet. */ readonly over: BufferGeometry; readonly bonnet: BufferGeometry };

/** The whole skin, in the pieces it's drawn in: the roof of the load space, the rest of the top, and both sides. */
export function buildBody(): Body {
  // How far round each cut goes. The sides are cut at the same places, and at either edge of each arch.
  const turned = ROUND.edge + 0.085;
  const cuts: number[] = [];
  const spread = (from: number, to: number, most: number) => {
    const count = Math.ceil((to - from) / most);
    for (let i = 0; i <= count; i++) cuts.push(mix(from, to, i / count));
  };
  const roof = onLineAt(NOSE);
  spread(0, roof, 0.34);
  spread(roof, ROUND.header - 0.2, 0.12);
  spread(ROUND.header - 0.18, ROUND.header + 0.12, 0.032);
  spread(ROUND.header + 0.15, ROUND.foot - 0.06, 0.1);
  spread(ROUND.foot - 0.045, ROUND.foot + 0.045, 0.012);
  spread(ROUND.foot + 0.07, ROUND.edge - 0.1, 0.055);
  spread(ROUND.edge - 0.085, turned, 0.021);
  const arches = WHEEL.at.flatMap((at) => Array.from({ length: 21 }, (_, i) => at - WHEEL.arch * Math.cos((i / 20) * Math.PI)).flatMap((f, i) => (i === 0 ? [f - 0.0006, f + 0.0006] : i === 20 ? [f - 0.0006, f + 0.0006] : [f])));
  const exact = arches.map((f) => cutAt(f, turned));
  const keep = [...new Set(cuts.map((s) => +s.toFixed(5)))].filter((s) => s === +roof.toFixed(5) || exact.every((e) => Math.abs(e - s) > 0.009));
  const top = [...keep, ...exact].sort((a, b) => a - b);
  const down: number[] = [];
  for (let i = 1; i <= 15; i++) down.push(mix(turned, ROUND.end, i / 15));
  // One cut exactly where the colour changes, so the line goes round the corner without a step in it.
  let [above, below] = [ROUND.lip as number, ROUND.end as number];
  for (let i = 0; i < 40; i++) {
    const m = (above + below) / 2;
    if (edgeAt(m).y > SPLIT) above = m;
    else below = m;
  }
  const into = above > turned ? down : top;
  const near = into.reduce((best, s, i) => (Math.abs(s - above) < Math.abs(into[best]! - above) ? i : best), 0);
  if (into === top && near === top.length - 1) top.splice(near, 0, above);
  else into[near] = above;
  const all = [...top, ...down];

  const overRow = (fine: boolean) => (s: number): [Vector3[], Flat[]] => {
    const { flat, round } = edgeAt(s);
    const offs = [-1, 1].flatMap((side) => {
      // Close enough together over the bonnet to take a dent.
      const one = (fine ? [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.7, 0.8, 0.9, 1] : [0, 0.3, 0.55, 0.75, 0.9, 1]).map((t) => t * flat);
      for (let i = 1; i <= 6; i++) one.push(flat + (round * Math.PI * i) / 12);
      return side < 0 ? one.slice(1).reverse().map((v) => -v) : one;
    });
    return [offs.map((a) => over(s, a)), offs.map((a) => PAINT.over(s, a))];
  };
  const strip = (from: number, to: number, fine = false) => {
    const rows = all.filter((s) => s >= from - 1e-4 && s <= to + 1e-4).map(overRow(fine));
    return grid(rows.map(([p]) => p), rows.map(([, uv]) => uv), false);
  };

  const last = edgeAt(turned);
  const end = edgeAt(ROUND.end);
  const downs = [0, ...down.map((s) => (last.y - edgeAt(s).y) / (last.y - end.y))];
  const sides = ([-1, 1] as const).map((side) => {
    const skin = beside(side);
    const columns = top.map((s, k) => {
      const edge = edgeAt(s);
      if (k === top.length - 1) return [turned, ...down].map((each) => [edgeAt(each).f, edgeAt(each).y] as const);
      const low = bottomAt(edge.f);
      return downs.map((t) => [edge.f, mix(edge.y, low, t)] as const);
    });
    return grid(columns.map((column) => column.map(([f, y]) => skin(f, y))), columns.map((column) => column.map(([f, y]) => PAINT.beside(f, y))), side < 0);
  });
  const [lid, cab, left, right] = shaded([strip(0, roof), strip(roof, ROUND.end, true), ...sides]);
  const both = merged([left!, right!]);
  const join = all.find((s) => s > ROUND.foot + 0.005)!;
  const [canopy, bonnet] = shaded([strip(roof, join), strip(join, ROUND.end, true)]);
  return { lid: lid!, cab: cab!, sides: both, over: canopy!, bonnet: bonnet! };
}

/** How far round the outline you are when you're this far along the roof. */
function onLineAt(f: number): number {
  let [a, b] = [0, ROUND.edge];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (onLine(m).f < f) a = m;
    else b = m;
  }
  return +a.toFixed(5);
}

/** How far round the outline you are this high up the front. */
export function frontAt(y: number): number {
  let [a, b] = [ROUND.edge as number, ROUND.end as number];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (onLine(m).y > y) a = m;
    else b = m;
  }
  return a;
}

/** Windows and doors on it, all measured along the skin. */
const lean = (y: number) => NOSE + 0.36 + ((2.17 - y) / 0.835) * 0.64;
export const [SCREEN_FROM, SCREEN_TO] = [ROUND.header + 0.085, ROUND.foot - 0.04];
export const SCREEN: readonly Flat[] = rounded([[SCREEN_FROM, -0.87], [SCREEN_TO, -0.935], [SCREEN_TO, 0.935], [SCREEN_FROM, 0.87]], 0.09);
/** Either half of it, left to right, for a crack to be in, and where that is on the picture. */
export const halfOfScreen = (side: -1 | 1): readonly Flat[] => (side < 0 ? [[SCREEN_FROM + 0.02, -0.85], [SCREEN_TO - 0.02, -0.91], [SCREEN_TO - 0.02, 0], [SCREEN_FROM + 0.02, 0]] : [[SCREEN_FROM + 0.02, 0], [SCREEN_TO - 0.02, 0], [SCREEN_TO - 0.02, 0.91], [SCREEN_FROM + 0.02, 0.85]]);
export const onScreen = (s: number, a: number): Flat => [(a + 0.94) / 1.88, 1 - (s - SCREEN_FROM) / (SCREEN_TO - SCREEN_FROM)];
export const SIDE_WINDOW: readonly Flat[] = rounded([[NOSE + 0.13, 1.405], [lean(1.405) - 0.13, 1.405], [lean(1.93) - 0.13, 1.93], [NOSE + 0.13, 1.93]], [0.05, 0.05, 0.07, 0.07]);
/** The front doors, round the top of the window and the back of the wheel. */
export const FRONT_DOOR: readonly Flat[] = (() => {
  const [, at] = WHEEL.at;
  const [back, front, r] = [NOSE + 0.035, NOSE + 0.985, WHEEL.arch + 0.04];
  const turn = Math.PI - Math.acos((front - at) / r);
  const arch: Flat[] = Array.from({ length: 12 }, (_, i) => [at + Math.cos(Math.PI - (i / 11) * turn) * r, WHEEL.up + Math.sin(Math.PI - (i / 11) * turn) * r]);
  return rounded(
    [[back, 1.985], [back, 0.37], [at - r, 0.37], ...arch, [front, 1.24], [lean(1.37) - 0.088, 1.37], [lean(1.985) - 0.088, 1.985]],
    [0.1, 0.04, 0.02, ...arch.map(() => 0), 0.1, 0.05, 0.1],
  );
})();

/** The dark band inside an arch, from the edge of the skin to `deep` from the middle. */
export function wellOver(side: -1 | 1, at: number, deep: number): BufferGeometry {
  const skin = beside(side);
  const r = WHEEL.arch - 0.001;
  const rows = Array.from({ length: 25 }, (_, i) => {
    const way = Math.PI * (1 - i / 24);
    const edge = skin(at + Math.cos(way) * r, WHEEL.up + Math.sin(way) * r);
    return [edge.clone().setX(edge.x - side * 0.002), edge.clone().setX(side * deep)];
  });
  return shaded([grid(rows, rows.map((row) => row.map((): Flat => [0, 0])), side > 0)])[0]!;
}
