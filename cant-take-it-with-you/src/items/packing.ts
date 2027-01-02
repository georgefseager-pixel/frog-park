/** Fitting things into a grid. No drawing and no items here, only rectangles. */
import { POCKETS, type GridSize } from '../tuning';
import type { Footprint } from './catalogue';

/** Top-left square, and whether the item is on its side. */
export type Spot = { readonly col: number; readonly row: number; readonly turned: boolean };
export type Packed = Spot & { readonly id: string; readonly footprint: Footprint };

export type Held = { readonly id: string; readonly footprint: Footprint; readonly turned: boolean };

export type Plan =
  | { readonly kind: 'fit'; readonly spot: Spot }
  /** `other` makes way. Its new spot is null when it should go back where the held item came from. */
  | { readonly kind: 'swap'; readonly spot: Spot; readonly other: string; readonly otherSpot: Spot | null }
  | { readonly kind: 'refuse'; readonly spot: Spot };

export const sides = (footprint: Footprint, turned: boolean): Footprint =>
  turned ? { cols: footprint.rows, rows: footprint.cols } : footprint;

/** One of the places there are in a grid: the whole of it, or a pocket. `from` is its first column. */
export type Part = Pick<GridSize, 'cols' | 'rows' | 'shape'> & { readonly from: number; readonly only?: 'weapon' };
export const partsOf = (grid: GridSize): Part[] => [{ ...grid, from: 0 }, ...(grid.more ?? []).map((pocket) => ({ ...pocket, from: POCKETS[pocket.key] }))];
/** Which of them a column is in, or close enough to be meant for. */
export const partAt = (grid: GridSize, col: number): Part | undefined => (grid.more ? partsOf(grid).find(({ from, cols }) => col > from - 2 && col < from + cols + 2) : { ...grid, from: 0 });

/** Which columns there are in a row: the first, and the one after the last. */
export const rowOf = ({ cols, shape }: Pick<GridSize, 'cols' | 'shape'>, row: number): readonly [from: number, to: number] => shape?.[row] ?? [0, cols];
/** How many squares there are, pockets and all. */
export const squaresIn = (grid: GridSize): number =>
  partsOf(grid).reduce((sum, part) => sum + Array.from({ length: part.rows }, (_, row) => rowOf(part, row)).reduce((all, [from, to]) => all + to - from, 0), 0);

export function inside(grid: GridSize, footprint: Footprint, spot: Spot): boolean {
  const part = partAt(grid, spot.col);
  if (!part || (part.only === 'weapon' && !footprint.weapon)) return false;
  const { cols, rows } = sides(footprint, spot.turned);
  const first = spot.col - part.from;
  if (spot.row < 0 || spot.row + rows > part.rows) return false;
  for (let row = spot.row; row < spot.row + rows; row++) {
    const [from, to] = rowOf(part, row);
    if (first < from || first + cols > to) return false;
  }
  return true;
}

export function overlapping(packed: readonly Packed[], footprint: Footprint, spot: Spot): Packed[] {
  const a = sides(footprint, spot.turned);
  return packed.filter((other) => {
    const b = sides(other.footprint, other.turned);
    return (
      spot.col < other.col + b.cols &&
      other.col < spot.col + a.cols &&
      spot.row < other.row + b.rows &&
      other.row < spot.row + a.rows
    );
  });
}

export const isFree = (grid: GridSize, packed: readonly Packed[], footprint: Footprint, spot: Spot): boolean =>
  inside(grid, footprint, spot) && overlapping(packed, footprint, spot).length === 0;

/** How far the thumb may be from a spot, in squares, and still mean it. */
const FORGIVENESS = 0.8;

/** Spots near a centre point (in squares), closest first. The first is where it's really aimed. Only from further off are they in another pocket. */
function spotsNear(grid: GridSize, footprint: Footprint, turned: boolean, x: number, y: number, within: number): Spot[] {
  const { cols, rows } = sides(footprint, turned);
  const aimed = partAt(grid, x);
  const spots: { spot: Spot; away: number }[] = [];
  for (const part of within === Infinity ? partsOf(grid) : aimed ? [aimed] : []) {
    if (cols > part.cols || rows > part.rows) continue;
    const left = Math.min(Math.max(x - cols / 2, part.from), part.from + part.cols - cols);
    const top = Math.min(Math.max(y - rows / 2, 0), part.rows - rows);
    // Somewhere else altogether is further than anywhere in the one it was in.
    const off = Math.abs(x - cols / 2 - left) > 2 ? Math.abs(x - cols / 2 - left) : 0;
    for (let col = part.from; col <= part.from + part.cols - cols; col++) {
      for (let row = 0; row <= part.rows - rows; row++) {
        const spot = { col, row, turned };
        if (inside(grid, footprint, spot)) spots.push({ spot, away: off + Math.hypot(col - left, row - top) });
      }
    }
  }
  spots.sort((a, b) => a.away - b.away);
  // Over a corner that's been cut off, it's the nearest there is.
  const most = Math.max(within, (spots[0]?.away ?? 0) + 1e-6);
  return spots.filter(({ away }) => away <= most).map(({ spot }) => spot);
}

/**
 * Works out what letting go here would do. `x` and `y` are the middle of the held
 * item, in squares. `from` is its old spot if it came from this grid.
 */
export function planDrop(
  grid: GridSize,
  packed: readonly Packed[],
  held: Held,
  x: number,
  y: number,
  from: Spot | null,
): Plan {
  const others = packed.filter((p) => p.id !== held.id);
  const ways = [held.turned, !held.turned];

  for (const turned of ways) {
    const spot = spotsNear(grid, held.footprint, turned, x, y, FORGIVENESS).find((s) =>
      isFree(grid, others, held.footprint, s),
    );
    if (spot) return { kind: 'fit', spot };
  }

  for (const turned of ways) {
    const [spot] = spotsNear(grid, held.footprint, turned, x, y, FORGIVENESS);
    if (!spot) continue;
    const inTheWay = overlapping(others, held.footprint, spot);
    const other = inTheWay[0];
    if (inTheWay.length !== 1 || !other) continue;
    if (!from) return { kind: 'swap', spot, other: other.id, otherSpot: null };
    const rest = [...others.filter((p) => p.id !== other.id), { ...spot, id: held.id, footprint: held.footprint }];
    const otherSpot = nearestFree(grid, rest, other, from);
    if (otherSpot) return { kind: 'swap', spot, other: other.id, otherSpot };
  }

  const [aimed] = spotsNear(grid, held.footprint, held.turned, x, y, FORGIVENESS);
  return { kind: 'refuse', spot: aimed ?? { col: partAt(grid, x)?.from ?? 0, row: 0, turned: held.turned } };
}

/** The free spot closest to `near`, keeping the item's own direction if it can. */
export function nearestFree(grid: GridSize, packed: readonly Packed[], item: Pick<Packed, 'footprint' | 'turned'>, near: Spot): Spot | null {
  for (const turned of [item.turned, !item.turned]) {
    const { cols, rows } = sides(item.footprint, turned);
    const spot = spotsNear(grid, item.footprint, turned, near.col + cols / 2, near.row + rows / 2, Infinity).find((s) =>
      isFree(grid, packed, item.footprint, s),
    );
    if (spot) return spot;
  }
  return null;
}

/**
 * For when a grid isn't the shape it was: finds somewhere for whatever isn't in it any more, moving as little
 * as it can. Returns where everything goes, and null for what there's no room for.
 */
export function refit(grid: GridSize, packed: readonly Packed[]): Map<string, Spot | null> {
  const fits = (item: Packed) => inside(grid, item.footprint, item);
  const lay = (start: readonly Packed[], waiting: readonly Packed[]) => {
    const placed = [...start];
    const spots = new Map<string, Spot | null>();
    for (const item of waiting) {
      const spot = nearestFree(grid, placed, item, item);
      spots.set(item.id, spot);
      if (spot) placed.push({ ...item, ...spot });
    }
    return spots;
  };
  const big = ({ footprint: { cols, rows } }: Packed) => cols * rows * 10 + Math.max(cols, rows);
  const loose = packed.filter((item) => !fits(item)).sort((a, b) => big(b) - big(a));
  const few = lay(packed.filter(fits), loose);
  if ([...few.values()].every(Boolean)) return few;
  // Not without moving the rest as well.
  const all = lay([], [...packed].sort((a, b) => big(b) - big(a)));
  const without = (spots: Map<string, Spot | null>) => [...spots.values()].filter((spot) => !spot).length;
  return without(all) < without(few) ? all : few;
}

/** How far an item may shuffle along, in squares, to make room to turn. */
const TURN_SHUFFLE = 2.6;

/** Turns an item a quarter where it lies, shuffling it along if it must. Null if there's no room. */
export function planTurn(grid: GridSize, packed: readonly Packed[], id: string): Spot | null {
  const item = packed.find((p) => p.id === id);
  if (!item) return null;
  const others = packed.filter((p) => p.id !== id);
  const { cols, rows } = sides(item.footprint, item.turned);
  const spots = spotsNear(
    grid,
    item.footprint,
    !item.turned,
    item.col + cols / 2,
    item.row + rows / 2,
    TURN_SHUFFLE,
  );
  return spots.find((s) => isFree(grid, others, item.footprint, s)) ?? null;
}
