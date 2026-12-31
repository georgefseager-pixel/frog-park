/** Fits the drawer and the backpack on screen: backpack below in portrait, beside in landscape. */
import { DRAWER, GRIDS } from '../tuning';

export type Insets = { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };

export type Frame = {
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
};

export const RUMMAGE_FOV = 38;
const DRAWER_EDGE = 0.014;
const DRAWER_FRONT = 0.036;
const BAG_EDGE = 0.036;
const GAP = 0.008;
/** Side by side they need more, to keep the backpack clear of the chest's top. */
const GAP_BESIDE = 0.046;

export function frameFor(width: number, height: number, insets: Insets): Frame {
  const beside = width > height;
  const bagWidth = GRIDS.backpack.cols * DRAWER.square;
  const bagLength = GRIDS.backpack.rows * DRAWER.square;
  const bagX = beside ? DRAWER.width / 2 + DRAWER_EDGE + GAP_BESIDE + BAG_EDGE + bagWidth / 2 : 0;
  const bagZ = beside ? 0 : DRAWER.depth / 2 + DRAWER_FRONT + GAP + BAG_EDGE + bagLength / 2;

  const left = Math.min(-DRAWER.width / 2 - DRAWER_EDGE, bagX - bagWidth / 2 - BAG_EDGE);
  const right = Math.max(DRAWER.width / 2 + DRAWER_EDGE, bagX + bagWidth / 2 + BAG_EDGE);
  const far = Math.min(-DRAWER.depth / 2 - DRAWER_EDGE, bagZ - bagLength / 2 - BAG_EDGE);
  const near = Math.max(DRAWER.depth / 2 + DRAWER_FRONT, bagZ + bagLength / 2 + BAG_EDGE);

  const roomWide = Math.max(width - insets.left - insets.right, 1);
  const roomTall = Math.max(height - insets.top - insets.bottom, 1);
  const pixelsPerMetre = Math.min(roomWide / (right - left), roomTall / (near - far));
  const middleX = insets.left + roomWide / 2 - width / 2;
  const middleY = insets.top + roomTall / 2 - height / 2;
  return {
    beside,
    bagX,
    bagZ,
    x: (left + right) / 2 - middleX / pixelsPerMetre,
    z: (far + near) / 2 - middleY / pixelsPerMetre,
    distance: height / 2 / pixelsPerMetre / Math.tan((RUMMAGE_FOV * Math.PI) / 360),
    pixelsPerMetre,
  };
}
