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

/** The player's body, in metres and metres a second. */
export const BODY = {
  eyeHeight: 1.6,
  radius: 0.27,
  walkSpeed: 1.45,
  runSpeed: 3.1,
  /** How far from the front of something you can stand and still reach it. */
  reach: 1.2,
  bobHeight: 0.013,
} as const;

/** Thumbs. Distances are in CSS pixels. */
export const TOUCH = {
  stickRadius: 54,
  stickDeadZone: 0.14,
  /** Push the stick this far along its radius to run. */
  runAt: 0.97,
  lookRadiansPerPixel: 0.0046,
  /** Less movement than this, for less time than this, is a tap. */
  tapPixels: 10,
  tapMilliseconds: 320,
  /** A small thing this close to the thumb wins over the big thing under it. */
  aimAssistMetres: 0.022,
} as const;

/** Searching a drawer. Metres unless it says otherwise. */
export const DRAWER = {
  width: 0.6,
  depth: 0.44,
  height: 0.15,
  /** One backpack square. */
  square: 0.09,
  openSeconds: 0.62,
  closeSeconds: 0.42,
  /** Pulling something out drags what's lying on it by this share. */
  tug: 0.34,
  /** Held things ride this far above the thumb over the backpack, so you can see them. */
  aboveThumb: 0.055,
} as const;

/** What the Phase 1 chest holds. Streets take over in Phase 5. */
export const CHEST_FILL = {
  drawers: 3,
  /** Common things under the finds, then over them, for each drawer. */
  under: [1, 3],
  over: [10, 13],
  /** Chance of each common thing being the next one in. */
  commonWeights: { sock: 9, teaTowel: 4, letter: 5, jumper: 3, newspaper: 2, cutlery: 3, charger: 1.5, glasses: 1 },
} as const;
