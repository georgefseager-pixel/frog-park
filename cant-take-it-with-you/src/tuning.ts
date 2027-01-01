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

/** How big one square of a vehicle's floor is, in metres. Backpack squares are `DRAWER.square`. */
export const VAN_SQUARE = 0.25;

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
  /** Things smaller on screen than this, in pixels from middle to edge, are drawn more simply. */
  nearPixels: 58,
  /** Below this many frames a second the picture is drawn a little coarser, down to the lowest scale. */
  steadyFps: 50,
  lowestScale: 0.62,
  /** How far you can see, in metres. The sky is 58 away. */
  sight: 80,
} as const;

/** Mist on the street: its colour, and where it starts and ends in metres. */
export const HAZE = { colour: '#d9cfb6', near: 14, far: 58 } as const;

/** The player's body, in metres and metres a second. */
export const BODY = {
  eyeHeight: 1.6,
  radius: 0.27,
  walkSpeed: 1.45,
  runSpeed: 3.1,
  /** Carrying this many kilograms halves your speed, and twice as much cuts it to a third. Nobody runs with furniture. */
  halvingKilograms: 42,
  /** Shifting something about a room that's too big to carry out of it. */
  shiftSpeed: 0.5,
  /** How far your hand reaches, from your eyes. */
  reach: 2.3,
  /** How far away you can put something down. */
  placeReach: 2.7,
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
  /** The same for things in a room, in pixels from the tap or the middle of the screen. */
  aimAssistPixels: 34,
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
  /** Doors and lids. */
  swingSeconds: 0.5,
  /** Crouching down to choose a drawer, and how far back you sit to do it. */
  crouchSeconds: 0.45,
  crouchBack: 1.25,
  /** With less room than this in front of it, a chest can't be opened. */
  crouchRoom: 0.6,
  /** Drawers you've looked in are left open this far. */
  ajar: 0.014,
  /** Pulling something out drags what's lying on it by this share. */
  tug: 0.34,
  /** A flick at least this fast, in metres a second, throws a thing out of the drawer. */
  flick: 0.75,
  /** How far it goes, in seconds at the speed it was let go. */
  flickCarry: 0.36,
  /** How fast something tossed out goes over the edge, at least, in metres a second. */
  leaveSpeed: 1.5,
  /** How long something knocked off a lid is in the air before it's level with the lid again. */
  knockSeconds: 0.34,
  /** How near the edge of the drawer or backpack still counts as in it. */
  forgive: 0.05,
  /** Held things ride this far above the thumb over the backpack, so you can see them. */
  aboveThumb: 0.055,
} as const;

/** Putting things down. Metres unless it says otherwise. */
export const PLACING = {
  /** Longest to spend each frame looking for somewhere a held thing fits. */
  searchMilliseconds: 1.5,
  /** How far things may sink into each other, so a shelf can be crammed. */
  squash: 0.008,
  /** The same, as a share of the thing's narrowest side. */
  squashShare: 0.09,
  /** Things with a back turn it to a wall this close. */
  wallPull: 0.34,
  /** One tap of Turn, in degrees, and how far a drag on it turns. */
  turnStep: 45,
  turnRadiansPerPixel: 0.012,
  /** How far it's held off the surface until you let go. */
  hover: 0.012,
} as const;

/** Things that take a while: seconds from start to finish. Walking off stops them. */
export const WORK = {
  /** Undoing something wired to the wall. */
  disconnect: 4,
  /** Taking furniture apart, and putting it back together, for each box it makes. */
  apart: 1.6,
  together: 2,
  /** How near each other its boxes have to be, in metres. */
  nearby: 2.5,
} as const;

/** What a full chest holds in the tests. */
export const CHEST_FILL = {
  drawers: 3,
  /** Common things under the finds, then over them, for each drawer. */
  under: [1, 3],
  over: [10, 13],
  /** Chance of each common thing being the next one in. */
  commonWeights: { sock: 9, teaTowel: 4, letter: 5, jumper: 3, newspaper: 2, cutlery: 3, charger: 1.5, glasses: 1 },
} as const;

/** Doors swing open as you walk up to them. Angles in radians. */
export const DOORS = {
  speed: 3.6,
  widest: 1.68,
  /** With less room than this it won't open that way. */
  least: 0.95,
} as const;

/** Daylight. */
export const LIGHT = {
  /** Lights that stand in for the sky through a window. Each costs a shadow and slows every frame. */
  skies: 3,
  fadeSeconds: 0.35,
  ambient: 1.3,
  ambientOutside: 2.3,
} as const;

/**
 * What's kept where. `of` is how likely each thing is to be the next one in, and `sure` is always
 * there. One container in ten also has something in it that belongs in another.
 */
export const CONTENTS = {
  papers: { count: [4, 7], of: { letter: 9, photo: 1.5, newspaper: 2, glasses: 1, charger: 1 } },
  odds: { count: [5, 9], of: { charger: 3, batteries: 4, letter: 3, tinOpener: 1, bandage: 1, tin: 1, glasses: 1, figure: 1, crowbar: 0.5, screwdriver: 0.4, spanner: 0.4 } },
  packed: { count: [6, 9], of: { shirt: 5, jumper: 3, sock: 6, towel: 1, photo: 1.4, book: 1, charger: 1, toiletRoll: 0.6 } },
  clothes: { count: [4, 7], of: { shirt: 6, jumper: 6, sock: 1 } },
  smalls: { count: [9, 13], of: { sock: 10, shirt: 1, letter: 0.5, photo: 0.4 } },
  linen: { count: [4, 7], of: { towel: 6, teaTowel: 4 } },
  shoes: { count: [2, 4], of: { shoes: 6, umbrella: 1, sock: 1 } },
  cutlery: { count: [9, 13], of: { cutlery: 10, tinOpener: 1, teaTowel: 0.7 } },
  crockery: { count: [3, 6], of: { plate: 5, mug: 4 } },
  pans: { count: [2, 3], of: { saucepan: 6, plate: 1 } },
  table: { count: [4, 7], of: { teaTowel: 5, cutlery: 3, plate: 1 } },
  sink: { count: [3, 5], of: { teaTowel: 3, bottle: 2, toiletRoll: 2 } },
  tins: { count: [5, 9], of: { tin: 10 } },
  dry: { count: [3, 5], of: { packet: 8, tin: 2 } },
  bottles: { count: [2, 4], of: { bottle: 8, tin: 1 } },
  fridge: { count: [0, 3], of: { tin: 2, bottle: 2 } },
  toys: { count: [4, 7], of: { figure: 5, bear: 3, book: 2, batteries: 1 } },
  bathroom: { count: [4, 7], of: { toiletRoll: 6, bandage: 4, towel: 2 } },
} as const satisfies Record<string, { readonly count: readonly [number, number]; readonly of: Readonly<Record<string, number>> }>;

/** Packing the van. Metres, unless it says otherwise. */
export const STOW = {
  /** Backpack squares are drawn this big beside the van, so both are easy to touch. */
  packSquare: 0.21,
  /** From the van's step to the backpack. */
  gap: 0.36,
  /** Everything higher than this above the load floor is cut away. */
  cut: 0.85,
  /** How high a thing is lifted while you drag it. */
  lift: 0.16,
  /** Small things are drawn up to this much bigger than they are while you pack, where their squares have room. */
  grow: 1.5,
  /** Small things ride this many squares above the thumb, so you can see them. */
  aboveThumb: 0.7,
  openSeconds: 0.75,
  closeSeconds: 0.5,
  /** How close you have to be to the van to use it. */
  reach: 2.6,
} as const;

/** Cutting from one place to the other, in seconds each way. */
export const CUT_SECONDS = 0.7;
