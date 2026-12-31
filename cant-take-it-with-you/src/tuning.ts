/**
 * Every number worth tuning in play lives here, and nowhere else.
 * Values come from design.md. Add a phase's numbers when that phase is built.
 */

export type GridSize = { readonly cols: number; readonly rows: number };

/** Packing grids, in squares. */
export const GRIDS = {
  backpack: { cols: 6, rows: 5 },
  hikingRucksack: { cols: 7, rows: 6 },
  hatchback: { cols: 8, rows: 6 },
  van: { cols: 11, rows: 8 },
  horsebox: { cols: 10, rows: 6 },
} as const satisfies Record<string, GridSize>;

/** How far away, in metres, each action is heard. */
export const NOISE_METRES = {
  walk: 4,
  forceDoorWithCrowbar: 8,
  run: 10,
  carryFurniture: 10,
  dropHeavy: 15,
  runGenerator: 20,
  forceDoorByHand: 25,
  startVan: 30,
} as const;

/** Share of generated homes of each kind. Must add up to 1. */
export const HOME_SHARES = {
  ordinary: 0.5,
  oneTrait: 0.35,
  twoClashingTraits: 0.15,
} as const;

/** Share of containers holding something from the wrong room. */
export const ODD_CONTAINER_SHARE = 0.1;

/** Drawing. */
export const RENDER = {
  /** Phones report up to 4; past 2 costs a lot and shows very little. */
  maxPixelRatio: 2,
  shadowMapSize: 2048,
  /** Vertical field of view in degrees, eased between the two by screen shape. */
  fovLandscape: 56,
  fovPortrait: 76,
  exposure: 1,
} as const;

/** The player's body, in metres. */
export const BODY = {
  eyeHeight: 1.6,
} as const;
