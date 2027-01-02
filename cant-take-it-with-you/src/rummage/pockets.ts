/** Where your bag, its pockets and everything else you're wearing that holds things go when you look down at them, and which of their squares is where. */
import { partsOf, sides, type Part, type Spot } from '../items/packing';
import { DRAWER, type GridSize, type Pocket } from '../tuning';

const S = DRAWER.square;
/** From one to the next, with room for the edges of both. */
const APART = 0.052;
/** From the bag's own squares to a pocket sewn to its side, and to anything that isn't. */
const SEWN = 0.05;
const CLEAR = { side: 0.058, below: 0.05 };
/** How much further than its squares each one goes. */
export const HEM = 0.02;

/** One of them: its middle, in metres from the middle of the bag's own squares, and whether it's been turned a quarter to fit. */
export type Laid = { readonly part: Part; readonly pocket: Pocket | null; readonly x: number; readonly z: number; readonly round: boolean };
/** Pockets that aren't the bag's go below it, all to the right of it, or some on each side. */
export type Way = 'below' | 'right' | 'sides';

const sewnOn = ({ key }: Pocket) => key === 'left' || key === 'right';
const wideOf = ({ part: { cols, rows }, round }: Pick<Laid, 'part' | 'round'>) => (round ? rows : cols) * S;
const longOf = ({ part: { cols, rows }, round }: Pick<Laid, 'part' | 'round'>) => (round ? cols : rows) * S;

export function layOut(grid: GridSize, way: Way): Laid[] {
  const [bag, ...rest] = partsOf(grid);
  const main: Laid = { part: bag!, pocket: null, x: 0, z: 0, round: false };
  const pockets = rest.map((part, i) => ({ part, pocket: grid.more![i]! }));
  const laid = [main];
  const [half, low] = [(grid.cols * S) / 2, (grid.rows * S) / 2];
  let out = half;
  for (const { part, pocket } of pockets.filter(({ pocket }) => sewnOn(pocket))) {
    const away = half + SEWN + (part.cols * S) / 2;
    out = away + (part.cols * S) / 2;
    laid.push({ part, pocket, x: pocket.key === 'left' ? -away : away, z: low - (part.rows * S) / 2, round: false });
  }

  const loose = pockets.filter(({ pocket }) => !sewnOn(pocket));
  const waist = loose.filter(({ pocket }) => pocket.key === 'waist');
  const coat = loose.filter(({ pocket }) => pocket.key !== 'waist');
  if (way === 'below') {
    // In a row, as they'd be on you: a pocket either side of what's round your waist.
    const row = [...coat.slice(0, 1), ...waist, ...coat.slice(1)];
    const all = row.reduce((sum, { part }) => sum + part.cols * S, 0) + APART * (row.length - 1);
    let x = -all / 2;
    for (const { part, pocket } of row) {
      laid.push({ part, pocket, x: x + (part.cols * S) / 2, z: low + CLEAR.below + (part.rows * S) / 2, round: false });
      x += part.cols * S + APART;
    }
    return laid;
  }
  // Upright, so they don't take up so much of the way across.
  const column = (ones: typeof loose, from: number, side: 1 | -1): number => {
    const turned = ones.map(({ part, pocket }) => ({ part, pocket, round: part.cols > part.rows }));
    const wide = Math.max(...turned.map(wideOf));
    let z = low - turned.reduce((sum, each) => sum + longOf(each), 0) - APART * (ones.length - 1);
    for (const each of turned) {
      laid.push({ ...each, x: side * (from + wide / 2), z: z + longOf(each) / 2 });
      z += longOf(each) + APART;
    }
    return from + wide + APART;
  };
  let right = out + CLEAR.side;
  if (waist.length) right = column(waist, right, 1);
  if (coat.length) column(coat, way === 'right' ? right : out + CLEAR.side, way === 'right' ? 1 : -1);
  return laid;
}

/** How far all of it goes, from the middle of the bag's squares, not counting anybody's edges. */
export function reachOf(laid: readonly Laid[]): { readonly left: number; readonly right: number; readonly far: number; readonly near: number } {
  let [left, right, far, near] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const each of laid) {
    left = Math.min(left, each.x - wideOf(each) / 2);
    right = Math.max(right, each.x + wideOf(each) / 2);
    far = Math.min(far, each.z - longOf(each) / 2);
    near = Math.max(near, each.z + longOf(each) / 2);
  }
  return { left, right, far, near };
}

/** How far a point is from one of them: nothing, if it's over it. */
export function awayFrom(each: Laid, x: number, z: number): number {
  return Math.hypot(Math.max(Math.abs(x - each.x) - wideOf(each) / 2, 0), Math.max(Math.abs(z - each.z) - longOf(each) / 2, 0));
}

/** Whichever's nearest. */
export const nearestTo = (laid: readonly Laid[], x: number, z: number): Laid => laid.reduce((best, each) => (awayFrom(each, x, z) < awayFrom(best, x, z) ? each : best));

/** Which square a point is over, counted across all of them. */
export function toSquares({ part, x: atX, z: atZ, round }: Laid, x: number, z: number): [col: number, row: number] {
  const [dx, dz] = [(x - atX) / S, (z - atZ) / S];
  const [across, along] = round ? [-dz, dx] : [dx, dz];
  return [part.from + part.cols / 2 + across, part.rows / 2 + along];
}

/** The one a spot is in. */
export const laidAt = (laid: readonly Laid[], col: number): Laid => laid.find(({ part: { from, cols } }) => col >= from && col < from + cols) ?? laid[0]!;

/** The middle of something in a spot, and whether it's been turned along with what it's in. */
export function middleOf(laid: readonly Laid[], footprint: { readonly cols: number; readonly rows: number }, spot: Spot): { readonly x: number; readonly z: number; readonly round: boolean } {
  const { part, x, z, round } = laidAt(laid, spot.col);
  const { cols, rows } = sides(footprint, spot.turned);
  const across = (spot.col - part.from + cols / 2 - part.cols / 2) * S;
  const along = (spot.row + rows / 2 - part.rows / 2) * S;
  // Turned a quarter to the left: what was its right-hand end is at the top.
  return round ? { x: x + along, z: z - across, round } : { x: x + across, z: z + along, round };
}
