/**
 * Fits the drawer and the backpack on screen: backpack below in portrait, beside in landscape.
 * Away from a drawer there's a space the size of `TRAY` instead, for whatever's in your hands.
 */
import { BAG_TOP } from '../scene/backpack';
import { DRAWER, GRIDS } from '../tuning';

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
  /** Outer edges of the drawer and backpack together. */
  readonly edges: { readonly left: number; readonly right: number; readonly near: number };
};

export const RUMMAGE_FOV = 38;
export const DRAWER_EDGE = 0.014;
export const DRAWER_FRONT = 0.036;
export const BAG_EDGE = 0.041;
/** On its own there's room for its straps. */
const STRAPS = 0.07;
const GAP = 0.008;
/** Side by side they need more, to keep the backpack clear of the chest's top. */
const GAP_BESIDE = 0.046;
export const TRAY = { width: 0.44, depth: 0.32 };

export function frameFor(kind: Frame['kind'], width: number, height: number, insets: Insets): Frame {
  const [first, edge, front] = kind === 'drawer' ? [DRAWER, DRAWER_EDGE, DRAWER_FRONT] : [TRAY, 0, 0];
  const beside = width > height;
  const bagWidth = GRIDS.backpack.cols * DRAWER.square;
  const bagLength = GRIDS.backpack.rows * DRAWER.square;
  const bagX = beside ? first.width / 2 + edge + GAP_BESIDE + BAG_EDGE + bagWidth / 2 : 0;
  // Sideways by a drawer, it's clear of the furniture the drawer comes out of.
  const bagZ = !beside ? first.depth / 2 + front + GAP + BAG_TOP + bagLength / 2 : kind === 'drawer' ? bagLength / 2 + BAG_TOP - first.depth / 2 : 0;
  const wide = bagWidth / 2 + (kind === 'bag' ? STRAPS : BAG_EDGE);
  // Its edges can go a little way behind the buttons and off the screen: there's nothing there to touch.
  const [above, below] = beside ? [0.03, 0.009] : [BAG_TOP, 0.009];

  const left = Math.min(-first.width / 2 - edge, bagX - wide);
  const right = Math.max(first.width / 2 + edge, bagX + wide);
  const far = Math.min(-first.depth / 2 - edge, bagZ - bagLength / 2 - above);
  const near = Math.max(first.depth / 2 + front, bagZ + bagLength / 2 + below);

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
    edges: { left, right, near },
  };
}
