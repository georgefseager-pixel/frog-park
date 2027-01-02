/**
 * Fits the drawer and your bag on screen: the bag below in portrait, beside in landscape. Any pockets go with it.
 * Away from a drawer there's a space the size of `TRAY` instead, for whatever's in your hands.
 */
import { DRAWER, type GridSize } from '../tuning';
import { HEM, layOut, reachOf, type Laid, type Way } from './pockets';

export type Insets = { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };

export type Frame = {
  readonly kind: 'drawer' | 'bag';
  /** Backpack beside the drawer, rather than below it. */
  readonly beside: boolean;
  /** Middle of the backpack, measured from the middle of the drawer. */
  readonly bagX: number;
  readonly bagZ: number;
  /** Camera position over the drawer's rim, looking straight down. */
  readonly x: number;
  readonly z: number;
  readonly distance: number;
  readonly pixelsPerMetre: number;
  /** Where the squares of it and of everything else you're wearing are, from the middle of the bag. */
  readonly laid: readonly Laid[];
  /** Outer edges of the drawer and backpack together. */
  readonly edges: { readonly left: number; readonly right: number; readonly near: number };
};

export const RUMMAGE_FOV = 38;
export const DRAWER_EDGE = 0.014;
export const DRAWER_FRONT = 0.036;
/** What you've got on to put things in: its squares, and how far the bag itself goes past them. */
export type Carried = { readonly grid: GridSize; readonly edges: { readonly top: number; readonly bottom: number; readonly side: number } };
/** On its own there's room for its straps. */
const STRAPS = 0.07;
const GAP = 0.008;
/** Side by side they need more, to keep the backpack clear of the chest's top. */
const GAP_BESIDE = 0.046;
export const TRAY = { width: 0.44, depth: 0.32 };

/** Pockets go wherever leaves everything biggest. */
export function frameFor(kind: Frame['kind'], width: number, height: number, insets: Insets, carried: Carried): Frame {
  const ways: readonly Way[] = width > height ? ['right'] : ['below', 'sides'];
  return ways.map((way) => framed(way, kind, width, height, insets, carried)).reduce((best, next) => (next.pixelsPerMetre > best.pixelsPerMetre * 1.02 ? next : best));
}

function framed(way: Way, kind: Frame['kind'], width: number, height: number, insets: Insets, { grid, edges }: Carried): Frame {
  const [first, edge, front] = kind === 'drawer' ? [DRAWER, DRAWER_EDGE, DRAWER_FRONT] : [TRAY, 0, 0];
  const beside = width > height;
  const laid = layOut(grid, way);
  const reach = reachOf(laid);
  const half = (grid.cols * DRAWER.square) / 2;
  const bagLength = grid.rows * DRAWER.square;
  // Whichever goes furthest: the bag, or a pocket.
  const past = (pocket: number, own: number) => Math.max(pocket + (pocket > own ? HEM : 0), own + (kind === 'bag' ? STRAPS : edges.side));
  const [onLeft, onRight] = [past(-reach.left, half), past(reach.right, half)];
  const bagX = beside ? first.width / 2 + edge + GAP_BESIDE + onLeft - (kind === 'bag' ? STRAPS - edges.side : 0) : (onLeft - onRight) / 2;
  // Sideways by a drawer, it's clear of the furniture the drawer comes out of.
  const bagZ = !beside ? first.depth / 2 + front + GAP + edges.top + bagLength / 2 : kind === 'drawer' ? bagLength / 2 + edges.top - first.depth / 2 : 0;
  // Its edges can go a little way behind the buttons and off the screen: there's nothing there to touch.
  const above = beside ? 0.03 : edges.top;

  const left = Math.min(-first.width / 2 - edge, bagX - onLeft);
  const right = Math.max(first.width / 2 + edge, bagX + onRight);
  const far = Math.min(-first.depth / 2 - edge, bagZ - bagLength / 2 - above);
  const near = Math.max(first.depth / 2 + front, bagZ + reach.near + (laid.length > 1 && reach.near > bagLength / 2 ? HEM : 0.009));

  const roomWide = Math.max(width - insets.left - insets.right, 1);
  const roomTall = Math.max(height - insets.top - insets.bottom, 1);
  const pixelsPerMetre = Math.min(roomWide / (right - left), roomTall / (near - far));
  const middleX = insets.left + roomWide / 2 - width / 2;
  const middleY = insets.top + roomTall / 2 - height / 2;
  return {
    kind,
    beside,
    bagX,
    bagZ,
    x: (left + right) / 2 - middleX / pixelsPerMetre,
    z: (far + near) / 2 - middleY / pixelsPerMetre,
    distance: height / 2 / pixelsPerMetre / Math.tan((RUMMAGE_FOV * Math.PI) / 360),
    pixelsPerMetre,
    laid,
    edges: { left, right, near },
  };
}
