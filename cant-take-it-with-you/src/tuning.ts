/**
 * Every number worth tuning in play lives here, and nowhere else.
 * Values come from design.md. Add a phase's numbers when that phase is built.
 */

/**
 * `shape` is for one that isn't square: the first column each row has, and the one after its last. `more` is whatever
 * else you've got on that holds things. Each of those is a grid of its own, and nothing lies across two of them.
 */
export type GridSize = {
  readonly cols: number;
  readonly rows: number;
  readonly shape?: readonly (readonly [from: number, to: number])[];
  readonly more?: readonly Pocket[];
};
/** `only` is for a loop on a belt, which a tin of beans would fall out of. */
export type Pocket = { readonly key: PocketKey; readonly cols: number; readonly rows: number; readonly only?: 'weapon' };
export type PocketKey = keyof typeof POCKETS;
/** The column each pocket is counted from, a long way past the bag's own, so that everywhere you can put something has a number. */
export const POCKETS = { left: 10, right: 20, waist: 30, coatLeft: 40, coatRight: 50 } as const;

/** What bags hold, in squares. Each is the shape of the bag. */
export const BAGS = {
  /** Narrower at the top, with its bottom corners cut off. */
  rucksack: { cols: 6, rows: 6, shape: [[1, 5], [0, 6], [0, 6], [0, 6], [0, 6], [1, 5]] },
  schoolBag: { cols: 6, rows: 6 },
  /** Long and low. */
  holdall: { cols: 8, rows: 5 },
  /** Tall, with a pocket down each side long enough for a cricket bat. */
  hikingRucksack: { cols: 5, rows: 6, more: [{ key: 'left', cols: 1, rows: 5 }, { key: 'right', cols: 1, rows: 5 }] },
  bigRucksack: { cols: 8, rows: 7, shape: [[1, 7], [0, 8], [0, 8], [0, 8], [0, 8], [0, 8], [1, 7]] },
} as const satisfies Record<string, GridSize>;

/** Packing grids, in squares. `backpack` is the bag you start with: see `ItemStore.gridOf` for the one you've got on. */
export const GRIDS = {
  backpack: BAGS.rucksack,
  hatchback: { cols: 8, rows: 6 },
  van: { cols: 11, rows: 8 },
  horsebox: { cols: 10, rows: 6 },
} as const satisfies Record<string, GridSize>;

/** What your clothes do. Each is a share of what it would be without them. */
export const WEAR = {
  /** Easier to hurt in a torn one. */
  torn: 1.25,
  /** Tougher, and much tougher. */
  leather: 0.75,
  helmet: 0.45,
  hardHat: 0.86,
  /** How far off your footsteps are heard. */
  slippers: 0.55,
  clanking: 2.1,
  flapping: 1.5,
  /** What running takes out of you. */
  runners: 0.7,
  /** How likely it is to tear, each time one of them gets you. */
  tears: { thin: 0.5, thick: 0.3, leather: 0.12 },
} as const;

/** How big one square of a vehicle's floor is, in metres. Backpack squares are `DRAWER.square`. */
export const VAN_SQUARE = 0.25;

/** How far away, in metres, each action is heard. Any noise is dangerous, and heavier is always louder. */
export const NOISE_METRES = {
  walk: 3,
  openDrawer: 2.2,
  shove: 3.5,
  swing: 4,
  /** A weapon finding something, and the two of you struggling. */
  blow: 7,
  stomp: 6,
  struggle: 6,
  curtains: 1.5,
  window: 4,
  climb: 5,
  vault: 4,
  /** Hauling yourself up a fence, slipping off it, and dropping down the other side. */
  scrabble: 6,
  slip: 9,
  dropOver: 7,
  /** Landing, from upstairs. */
  dropOut: 15,
  /** A window going, whoever did it, and one of them beating on a door or the glass. */
  smash: 22,
  thump: 12,
  doorFalls: 17,
  forceDoorWithCrowbar: 7,
  /** Steel slats going up, or coming down. And bolt cutters, which is why you'd bring them. */
  shutter: 10,
  cutPadlock: 2.5,
  /** Out in the street, with nothing round it to keep the sound in. */
  leverBoot: 12,
  disconnect: 8,
  run: 8,
  /** Taking furniture apart and putting it back together. */
  dismantle: 10,
  runGenerator: 20,
  /** A radio or a record, for as long as it's on. */
  radio: 11,
  pour: 4,
  /** Fitting something into something, or flicking a switch. */
  fit: 2,
  cook: 4,
  brew: 7,
  forceDoorByHand: 25,
  startVan: 30,
  /** The engine, ticking over, creeping along and flat out. It's let out every so often, and a second of it is worth this much of anything else for bringing more of them. */
  drive: { idle: 9, crawl: 11, flatOut: 38, every: 0.5, share: 0.05 },
  /** Getting in or out, and opening the back. */
  cabDoor: 5.5,
  vanDoors: 5,
  /** Running into one of them, and into anything that doesn't move. */
  hitWithVan: 24,
  scrape: 8,
  crash: 30,
  /** Furniture, by weight: so much to start with, more for every kilogram, and never more or less than this. */
  carry: { from: 3, perKilogram: 0.15, least: 4, most: 12 },
  drop: { from: 2.4, perKilogram: 0.26, least: 1.6, most: 16 },
} as const;

/** Your body and the passing of time. Food, water and health run from 0 to 1. */
export const LIFE = {
  /** Real seconds to an hour. A day out of doors, from light to dark, is about 20 minutes. */
  secondsPerHour: 100,
  firstHour: 8,
  wakeHour: 7,
  /** How long the drive takes, each way. */
  driveHours: 1,
  /** You're never home before this. One trip is a day's work, however quick you were. */
  homeBy: 16.7,
  /** Hours from full to empty, how much slower that is asleep, and how much quicker on an empty stomach. */
  foodHours: 40,
  waterHours: 34,
  /** What a cup of water does, and how many you'd have of an evening at the very most. There are six to a bottle. */
  cup: 0.15,
  cups: 4,
  asleep: 0.55,
  without: 1.15,
  /** Supper: how full you'd like to be in the morning, how much of something has to be wanted to be worth opening it, and how many things you'd have. */
  morning: 0.86,
  worthOpening: 0.35,
  servings: 3,
  /** What counts as having eaten, or else how much would be left by morning to do without. */
  supper: 0.2,
  noSupper: 0.5,
  /** What a night with neither food nor water takes, and the least you ever wake up with because of it. */
  badNight: 0.12,
  wakesWith: 0.15,
  /** With either at nothing, health goes from full to none in this many hours, and slower near the end: long enough for one more trip. */
  starveHours: 24,
  /** Health comes back, an hour at a time, if you're fed, watered and not bleeding. */
  healPerHour: 0.03,
  healsAbove: 0.25,
  sleepHeals: 0.35,
  /** How much of that good you get from a night you went into bleeding. */
  sleepsHurt: 0.4,
  /** Each open wound, an hour. It weakens you, but never so far that the next bite could kill you. */
  bleedPerHour: 0.06,
  bleedsDownTo: 0.3,
  /** They stop by themselves, one after another, in this many hours each. A bandage stops one there and then. */
  clots: 2.5,
  bandageHeals: 0.1,
  /** What a bite takes, and being clawed by another while one has hold of you. Above `lastLegs` nothing can kill you outright. */
  bite: 0.26,
  claw: 0.13,
  lastLegs: 0.25,
  leftWith: 0.06,
  /** And for this many seconds after you get there, nothing can finish you off. */
  mercy: 1,
  /** Broken glass, if you climb through it. */
  glass: 0.07,
  /** Dropping from a window upstairs. */
  fall: 0.16,
  /** How likely each is to leave an open wound. */
  wound: 0.75,
  clawWound: 0.35,
  mostWounds: 3,
  /** Shown as running low, and as nearly gone. */
  low: 0.35,
  empty: 0.12,
} as const;

/** Zombies. Slow until they know where you are. Distances are metres, speeds metres a second. */
export const ZOMBIES = {
  radius: 0.22,
  eyes: 1.52,
  /** Ambling about, going to see what that noise was, and coming for you. You walk at 1.45 and run at 3.1, so even the quickest is slower than a brisk walk. */
  amble: 0.42,
  seek: 0.82,
  chase: 1.16,
  /** Some are quicker than others, by up to this much either way. */
  varies: 0.13,
  turnSpeed: 2.9,
  /** How far they can see you by day and in the dark, and how wide, in radians either side. */
  sight: 9.5,
  sightInDark: 4,
  sightIntoVan: 2.4,
  sightSide: 1.05,
  /** How long they have to look at you before they're sure, at the edge of their sight and right in front of them. */
  noticeFar: 1.9,
  noticeNear: 0.25,
  /** How long it takes one to react to a noise. */
  startle: [0.4, 1],
  /** How long one keeps looking about where you were, and how many more places it tries if it saw you. */
  lookAbout: 3.4,
  searches: 4,
  /** What the others hear when one of them sees you. */
  calls: 5.5,
  /** It draws back this close, throws itself at you, and has you if it gets this near. It can reach over things this far. */
  lungeFrom: 1.5,
  coil: 0.38,
  coilSearching: 1.35,
  coilSpeed: 0.8,
  lungeSpeed: 3.3,
  lungeSeconds: 0.42,
  catches: 0.64,
  over: 0.98,
  /** How many metres round they'd sooner go than fall over a garden wall. Going round is quicker, but they don't know that. */
  wall: 4,
  /** Getting over having missed. */
  recover: [0.95, 1.5],
  /** How close it holds you, how long before it bites, and how long until the next one. */
  holdsAt: 0.55,
  bites: [1.5, 2.8],
  bitesAgain: 1.9,
  /** How far you reach, pushing and swinging, and how wide in radians either side. */
  shoveReach: 1.45,
  swingReach: 1.75,
  side: 0.8,
  /** The button to do it shows with one that's on to you this close, or any at all this close in front. */
  menace: 3.4,
  fightable: 2.1,
  /** With one coming this close, the button for your hands says Drop. */
  closing: 6,
  /** How long it's off balance, and how fast it goes backwards to start with. */
  shoved: 1.5,
  struck: 1,
  pushed: 2.7,
  /** A shove catches up to this many at once, and this often one goes over. More often if it was coming at you. */
  shoves: 2,
  topples: 0.14,
  topplesLunging: 0.6,
  /** Hit this hard in a short time, one goes down. How long for, and how long it takes to get up. */
  floors: 0.36,
  floored: [3, 5.2],
  rises: 2,
  /** How quickly it shakes off being hit. */
  steadies: 0.07,
  /** A blow counts for this much more with it on the floor. */
  onFloor: 1.55,
  /** What a boot does, to one on the floor, and how far off and how wide round you can go and stomp on one. You have to get this near before it lands. */
  stomped: 0.27,
  stompReach: 2.1,
  stompNear: 1,
  stompSide: 1.15,
  /** Seconds between one thump on a door and the next. */
  thumpEvery: 1.05,
  /** Keep quiet for this long behind a door, and each thump after that might be its last, this often. Not if it saw you go in. */
  hush: 5,
  wanders: 0.2,
  /** One that can't get through gives up after this long with nothing to hear, and after this long if it saw you. */
  givesUp: 22,
  givesUpSure: 50,
  /** And then takes no notice of what the others are making a fuss about for this long. */
  bored: 30,
  /** How much of a noise gets through a wall or a shut door. */
  muffled: 0.45,
  /** How far off the ones outside are when you get there, the first time and after that. */
  startsAway: [12, 11],
  /** When you've just got there they're slow to see you for this long, and keep away from where you parked. The first time, and after that. */
  grace: [40, 20],
  /** How fast that runs out while you're still at the wheel. */
  graceDriving: 0.25,
  /**
   * There’s always one house you can get to without being chased: the first you come to. Nobody outside starts nearer than this
   * to the way there, or wanders any nearer, and nobody new turns up, until you’ve been indoors or for this many seconds.
   */
  keepsClear: 12.5,
  wayInSeconds: 90,
  /** How many are about when you get there: in the houses, in the back gardens, and out on the street. More with every trip, up to the most. */
  about: {
    suburbs: { inside: [2, 4], behind: [1, 3], outside: [3, 7] },
    highStreet: { inside: [3, 5], behind: [1, 2], outside: [5, 9] },
    estate: { inside: [4, 6], behind: [1, 3], outside: [4, 8] },
  },
  /** The most there can be at once, by day and after dark. */
  most: [14, 18],
  /** How often more wander in from the fog, by day and after dark, in seconds on average, and how many at once. */
  strayEvery: { suburbs: [80, 34], highStreet: [64, 30], estate: [68, 30] },
  together: [1, 3],
  /** A noise that carries further than this might bring more. */
  loud: 9,
  /** How far along the street the fog hides them, from wherever you are. */
  fog: 21,
} as const;

/**
 * How many of them are in each place, next to the usual. Every trip there stirs it up by `visit`, and every day settles it by `settles`
 * until it’s back to the usual, and then by `drifts`. So the third day running is `busier`, and the fourth is `crawling`. Two
 * places taken in turn take a couple of weeks to get that way, and three never do.
 */
export const UNREST = {
  visit: 1.7,
  settles: 0.7,
  drifts: 0.2,
  most: 3.6,
  least: -1.5,
  busier: 1.5,
  crawling: 2.5,
  quieter: -1,
  /** How many there are, and how often more come, when it’s quieter, as usual, busier and crawling. */
  times: [0.6, 1, 1.4, 1.8],
  /** And how many more there’s room for, over `ZOMBIES.most`. */
  room: [-3, 0, 2, 4],
} as const;

/** What you can do about them. Breath goes from 1 to nothing. */
export const FIGHT = {
  /** Drawing back, and how long before you can do anything else, if it lands and if it doesn't. */
  drawBack: 0.3,
  swingRests: 0.62,
  missRests: 0.85,
  shoveLands: 0.13,
  shoveRests: 0.7,
  /** Lifting your foot and bringing it down, and getting your balance back. And how close you get to do it, and how fast. */
  stompLands: 0.34,
  stompRests: 0.42,
  stompFrom: 0.5,
  stompSteps: 2.7,
  /** How early you can press for the next one. */
  eager: 0.28,
  /** What each costs you. Running is by the second. */
  swing: 0.165,
  shove: 0.122,
  stomp: 0.17,
  struggle: 0.028,
  run: 0.05,
  /** What comes back every second, standing still and walking, and how long you have to stop first. */
  back: 0.185,
  backWalking: 0.1,
  pause: 0.8,
  /** Out of breath below this, until it's back to this. */
  spent: 0.04,
  recovered: 0.32,
  /** What you're worth out of breath: how hard you hit, how long you take over it, and how fast you go. */
  weak: 0.4,
  slow: 1.6,
  /** How far through its life a weapon is before you can see it, and how many blows levering something open is worth. */
  shows: 0.6,
  levering: 3,
  stagger: 0.93,
  /** How much each push does towards getting one off you, and how much you lose every second. */
  push: 0.2,
  slips: 0.26,
  /** After one of them has hurt you, nothing else can for this long. */
  sore: 0.12,
  /** And once you've got one of them off you, none of them can get hold of you again for this long. */
  clear: 1.3,
} as const;

/** Keeping them out. How many blows it takes one of them to get through each kind of thing. They land one about every second. */
export const SIEGE = {
  doors: { front: 62, back: 52, inside: 32, gate: 26, shed: 26, greenhouse: 18, shutter: 95 },
  /** How many times longer a locked one lasts, and how hurt one is once you've forced it yourself. */
  locked: 1.4,
  /** What something against a door has to weigh to hold it, in kilograms, with whatever's in it. */
  holds: 15,
  forced: 0.45,
  /** Window glass, how long it takes one to haul itself over the sill, and how long it lies where it drops before it starts to get up. */
  glass: 7,
  clamber: 2.7,
  sprawled: [1.5, 2.6],
  /** And how long it takes one to fall over a garden wall. */
  topple: 1.5,
} as const;

/** Windows, in seconds. */
export const WINDOWS = {
  drawSeconds: 0.7,
  openSeconds: 0.55,
  /** Getting yourself over the sill. */
  climbSeconds: 1.5,
  /** Straight through the glass, with something after you. It cuts you, and everyone hears. */
  throughSeconds: 0.95,
  /** Out of one upstairs: over the sill, hanging on, and down. */
  dropSeconds: 2.1,
  /** With a crowbar, from outside. */
  lever: 3.2,
  /** How much daylight still gets through curtains. */
  seeps: 0.16,
} as const;

/** Getting over a low garden wall. */
export const VAULT = {
  /** With a hand on top, and at a run. */
  seconds: 0.85,
  running: 0.56,
  /** How near it you have to be for the button, and how near to go straight over it at a run. */
  reach: 0.8,
  from: 0.2,
  /** How far you come up. */
  rise: 0.34,
  breath: 0.05,
} as const;

/** Hauling yourself over a fence as tall as you are. Nobody with any sense does it with one of them behind them. */
export const SCALE = {
  seconds: 2,
  /** How long it takes to slip back down, when you do, and how far up you'd got. */
  slipSeconds: 1.7,
  slipsAt: 0.62,
  reach: 0.5,
  /** How squarely you have to be facing it. */
  facing: 0.86,
  /** How far you come up, to see over the top on the way. */
  rise: 1.06,
  /** What it takes out of you, whether you make it or not, and the least you have to have to try. */
  breath: 0.6,
  least: 0.16,
  /** How often you make it with none left and with all of it, and how much likelier it is each time you've just slipped. */
  makes: [0.3, 0.86],
  again: 0.2,
} as const;

/** How each house was left. Shares, from 0 to 1. */
export const LEFT = {
  /** Locked at the front, at the back, and one of the doors inside. */
  front: 0.45,
  back: 0.72,
  inside: 0.35,
  /** Doors inside left standing open, windows left open, and curtains drawn in rooms people slept in and sat in. */
  ajar: 0.35,
  window: 0.1,
  drawnToSleep: 0.4,
  drawnToSit: 0.16,
  /** How many places have been properly looted, just gone through a bit, or lived in by somebody else since. The rest were left alone. */
  looted: 0.12,
  rummaged: 0.18,
  hideout: 0.08,
  /** How often you can see where somebody got in, or tried to: where it was looted, gone through, and left alone. */
  brokenInto: { looted: 1, rummaged: 0.65, hideout: 0.25, nothing: 0.09 },
  /** How they got in: the front door off its hinges, forced and left hanging open, or a window. */
  door: 0.25,
  forced: 0.25,
  /** The most useful things, which went first: what's left of them after each. */
  lootersLeft: 0.25,
  rummagersLeft: 0.6,
  /** How many drawers and cupboards they left standing open and empty, and how much of what was in them they left on the floor. */
  emptied: { looted: [5, 9], rummaged: [2, 4] },
  strewn: { looted: [7, 12], rummaged: [3, 5] },
  /** How many things worth stopping for there must be in every house. */
  worthwhile: 3,
} as const;

/** Sheds and greenhouses. */
export const SHEDS = {
  /** With next to nothing in them, padlocked, and left open by somebody who'd been through the house. */
  bare: 0.28,
  locked: 0.3,
  open: 0.5,
  /** How many things are lying on the bench and the shelf, and stood on the floor. */
  lying: { shed: [2, 6], greenhouse: [2, 5] },
  stood: { shed: [1, 3], greenhouse: [0, 2] },
  /** How often what everybody's after was kept in the shed, if there is one: generators and cans, and camping things. */
  generator: 0.5,
  can: 0.6,
  camping: 0.35,
} as const;

/** The boots of parked cars. Hardly anybody leaves one open, and those that were have been gone through. Of the rest, plenty have nothing in them. */
export const BOOTS = {
  locked: 0.8,
  bare: 0.25,
  /** How often it's the shopping, and nobody ever got as far as unpacking it. */
  unpacked: 0.06,
  shopping: { count: [3, 5], of: { tin: 2, packet: 1, jar: 1, bottle: 2, longLife: 1, toiletRoll: 2, bread: 2, beans: 0.3 } },
  shut: {
    count: [3, 6],
    of: {
      spanner: 1.6, screwdriver: 1.2, umbrella: 1.8, shoes: 1.8, towel: 1.3, newspaper: 1, bandage: 1.5, batteries: 1, bottle: 1.4, toiletRoll: 0.6, glasses: 0.5, jerrycan: 1.1,
      canister: 0.7, lantern: 0.45, campingStove: 0.4, extensionLead: 0.4, binoculars: 0.3, flippers: 0.3, toyCar: 0.4, bear: 0.3, cards: 0.3, radio: 0.3, crowbar: 0.25, jumper: 0.8, handheld: 0.06,
    },
  },
  open: { count: [0, 3], of: { newspaper: 2, umbrella: 1.5, shoes: 1.5, towel: 1, glasses: 0.6, sock: 0.6, toyCar: 0.4, bottle: 0.3, spanner: 0.4, letter: 0.5 } },
} as const;

/** When the light changes, in hours. */
export const SKY_HOURS = { dawn: 5.2, day: 7.2, evening: 17, dusk: 19.6, night: 21 } as const;

/** What a street is made of. */
export const STREETS = {
  houses: 3,
  /** How far you can go past the last garden, in metres: where the road's shut, and where you drive in. */
  past: 3.5,
  approach: 30,
  /** How many houses have somewhere to put a car at the front, where there's room for it. */
  drives: 0.7,
  driveWide: 3.1,
  /** How often there's a panel missing from the fence between two back gardens. */
  fenceDown: 0.6,
  /** Parked cars, and other things in the road. */
  inRoad: 7,
} as const;

/** A row of shops, in metres. */
export const HIGH_STREET = {
  shops: 3,
  /** From the pavement to the shopfronts. It's all paved. */
  forecourt: 0.45,
  /** How wide the ways through to the back are, how often there's one between two shops, and the gap between them where there isn't. */
  passage: [1.45, 1.75],
  between: 0.3,
  party: 0.03,
  /** How far back the yards go behind the deepest of them, and the alley behind that. */
  yard: [3, 4],
  alley: 1.75,
  /** How often there's a bench over the road, and a postbox. */
  bench: 0.6,
  postbox: 0.45,
} as const;

/** An industrial estate, in metres. */
export const ESTATE = {
  units: 3,
  /** Between one building and the next, where you can walk round to the back. */
  passage: [1.7, 2.3],
  /** From the pavement to the front of them, which is long enough to back the van up to a shutter and get round it. */
  forecourt: [7.2, 8.2],
  behind: [3.8, 4.6],
  /** The narrowest way in off the road. */
  wayIn: 5,
  /** How often there's a fence with a gate in it across one of the gaps, and somebody's car left at the front. */
  fenced: 0.6,
  parked: 0.7,
  /** And one on the floor of the workshop. */
  mending: 0.75,
} as const;

/** What's left behind the shutters. */
export const PREMISES_LEFT = {
  /** How often a big shutter's been left up, and somebody's storage unit isn't locked any more, or never was let. */
  up: 0.24,
  gotInto: 0.12,
  toLet: 0.12,
  /** A water cooler in an office, and whether there's anything in it. And a vending machine, and how much of that. */
  cooler: 0.5,
  coolerFull: 0.25,
  /** In cups. */
  coolerHolds: [6, 42],
  vendor: 0.45,
  vending: 0.4,
  /** How full the racking is, how many piles of boxes there are, and how many things come in each. */
  racks: 0.62,
  stacks: [4, 7],
  carton: [2, 4],
  /** How many pieces of furniture are still flat in their boxes. */
  flatPacked: [3, 5],
  trafficLight: 0.35,
  /** What somebody put by, and how much of it is still there. */
  hoard: 0.5,
  /** Whether whoever looked after the storage units kept something for when people lost their keys. */
  cutters: 0.55,
  /** The most there ever is of some things on the racking in one building. */
  most: { tin: 5, bottle: 5, jar: 3, packet: 3, longLife: 3, batteries: 3, television: 2, recordPlayer: 1, filmPlayer: 2, espresso: 1, lantern: 2, jerrycan: 1, crowbar: 1, sledgehammer: 1, boltCutters: 2, compost: 4, planter: 2, radio: 3, boxSet: 2, cartridge: 2, giantToy: 1, bandage: 3, divingHelmet: 1, toolBelt: 1 } as Readonly<Record<string, number>>,
} as const;

/** Toys and ornaments in people's houses, as chances for each house unless it says. */
export const LATELY = {
  /** How many toys there are in a child's room, and in the house of somebody who never stopped. */
  toys: { child: [4, 8], keen: [7, 13] },
  dollsHouse: 0.16,
  giantToy: 0.06,
  /** One out of each of the sets, put away somewhere. */
  stray: 0.4,
  /** How many of the Fathom Patrol are left where somebody once had one, and where somebody cared. */
  figures: { left: 0.07, keen: 0.4 },
  guide: 0.06,
  /** For a whole street. */
  pinball: 0.06,
  jukebox: 0.05,
  inCase: 0.75,
  shaded: 0.9,
} as const;

/** What's left in shops. */
export const STOCK = {
  /** How much is still on the shelves, by what's happened there since. */
  left: { nothing: 0.72, rummaged: 0.5, looted: 0.3, hideout: 0.45 },
  /** And how much of that is left of anything to eat. */
  food: 0.24,
  /** How often a shelf has nothing on it at all. */
  bare: 0.14,
  /** The most there ever is of some things on one shop's shelves. */
  most: { figure: 4, fenling: 5, tin: 3, jar: 2, packet: 2, longLife: 1, bottle: 3, bread: 2, batteries: 2, film: 34, boxSet: 2, gameCase: 12, cartridge: 2, record: 28, radio: 2, console: 1, handheld: 1, setGuide: 1, hero: 9, lessonBook: 4, book: 190 } as Readonly<Record<string, number>>,
  /** A shop keeps the games themselves behind the counter, and somebody's had those. */
  inCase: 0.12,
  giantToy: 0.3,
  /** A toy shop with one of the booklets still in it. */
  guide: 0.55,
  jukebox: 0.35,
  pinball: 0.4,
  arcade: 0.2,
} as const;

/** The van, in metres, seconds and radians. */
export const DRIVING = {
  /** Flat out, creeping along, and backwards. */
  top: 8.5,
  crawl: 1.7,
  back: 2.6,
  pulls: 2.9,
  brakes: 8,
  /** With your foot off everything, and easing off. */
  slows: 4.2,
  eases: 3,
  /** From going one way to going the other. */
  changeSeconds: 0.28,
  /** How far the front wheels go over, how fast, and the speed at which they only go half as far. */
  lock: 0.66,
  steers: 2.4,
  stiffens: 5,
  /** From its back edge to its back wheels, and from those to the front ones. */
  axle: 0.78,
  wheelbase: 2.85,
  /** Turning the key. */
  startSeconds: 1.5,
} as const;

/** In and out of the compound, where it knows the way. Metres a second out and back in, and how gently it sets off and stops. */
export const RAILS = { out: 4.6, back: 2.7, pulls: 1.9, brakes: 1.25, /** Where it starts from coming home, out in the lane. */ from: 4.5 } as const;

/**
 * The van against them. Getting to it is a way out, so nobody ever stops it dead, but it isn't a safe place to be.
 * Above this speed they go straight down, and it keeps this much of its own. Then it goes over them, and they stay down.
 */
export const RAMMING = {
  floors: 2.3,
  keeps: 0.78,
  /** And this much for each axle that goes over one. */
  rolls: 0.94,
  /** Any slower and it leans on one until it goes over, in about this many seconds. How fast it goes meanwhile, and how much each one more in front of it slows that. */
  gives: [0.35, 0.7],
  pushes: 1.25,
  each: 0.22,
  /** They'll keep up with it and beat on it if it's going no faster than this: pushing through them, but not creeping along. How many blows a window takes, and how long until the next time one gets a hand in. */
  beats: 1.35,
  /** From the side of the van to the middle of one of them, with its hands on the glass. */
  arm: 0.56,
  window: 9,
  grabs: 2.1,
} as const;

/**
 * What running them over does to the van, which goes from 0, as good as it ever was, to 1. It's never so bad that it won't get you
 * home, and it'll always push through a crowd. Each one it knocks down costs it `hit`, and `faster` for each metre a second it was
 * doing. Each one pushed over costs `leant`, and each axle over one `rolled`.
 */
export const BATTERED = {
  hit: 0.02,
  faster: 0.0034,
  leant: 0.005,
  rolled: 0.003,
  /** When each half of the screen cracks, and when a lamp goes. */
  cracks: [0.24, 0.66],
  lamp: 0.34,
  /** From here on it steams, and it's slower, louder and harder to start. This is how much so when it's as bad as it gets. */
  tells: 0.5,
  top: 0.5,
  pulls: 0.6,
  louder: 1.45,
  starts: 2.4,
  /** How much of it you can put right in a second, with a spanner. */
  mends: 0.05,
  /** A bottle of water, poured in once it's steaming, gets it running properly again, dents and all. This is how many cups it takes from the worst. */
  cools: 6,
} as const;

/** The van against furniture left in its way. What one this `heavy`, in kilograms, or any heavier, `costs` it in speed, and the seconds until the same one can be shoved again. */
export const PLOUGHING = { heavy: 90, costs: 0.5, again: 0.3 } as const;

/** Sitting in it. The driver is on the right. */
export const CAB = {
  seat: 0.42,
  eye: 1.76,
  /** How far in front of the back of the cab your eyes are. */
  forward: 0.1,
  /** How far the steering wheel goes round for how far the front wheels do. */
  turns: 4.2,
  /** How far you can look round to either side, and up and down, and how soon you look back at the road. */
  looksAside: 1.9,
  looksUp: 0.5,
  looksDown: 0.75,
  looksBack: 0.9,
  /** The view is wider at the wheel than on foot. */
  fovLandscape: 66,
  fovPortrait: 92,
  /** How fast it's still going as you get to a street, in metres a second. It rolls to a stop by itself. */
  rollsIn: 3,
  inSeconds: 0.75,
  outSeconds: 0.5,
} as const;

/** Looking back before you go: how long at the van, and at what's still lying about, and how long getting from one to the other. */
export const LEAVING = { seconds: 1.1, stays: 3.2, glides: 1.9 } as const;

/** Share of generated homes of each kind. Must add up to 1. */
export const HOME_SHARES = {
  ordinary: 0.5,
  oneTrait: 0.35,
  twoClashingTraits: 0.15,
} as const;

/** Share of containers holding something from the wrong room. */
export const ODD_CONTAINER_SHARE = 0.1;

/** How zombies find their way, which is the slowest thing the game does. Distances in metres. */
export const WAYS = {
  /** How much of the map can be worked out between one picture and the next, in squares. About a millisecond's worth. */
  squares: 9000,
  /** The way to somewhere this close to where one's going will do instead, as a share of how far it has to go, and the least and most that can be. */
  near: 0.16,
  nearest: 0.36,
  furthest: 2.5,
  /** And this close, for the few frames it takes to work out a better one. */
  meanwhile: 5,
  /** How many are kept, in case they're wanted again. */
  kept: 20,
} as const;

/** Drawing. */
export const RENDER = {
  /** Phones report up to 4; past 2 costs a lot and shows very little. The others are for a phone that has run out of room, see `lean.ts`. */
  maxPixelRatio: [2, 1.6, 1.3],
  shadowMapSize: [2048, 1536, 1024],
  /** Vertical field of view in degrees, eased between the two by screen shape. */
  fovLandscape: 56,
  fovPortrait: 76,
  exposure: 1,
  /** How close to a window you have to be, in metres, to see into the room behind it. */
  peer: 7,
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
  /** Shifting something about a room that's too big to carry out of it. */
  shiftSpeed: 0.7,
  shiftSpeedAtHome: 1.25,
  /** How far your hand reaches, from your eyes. */
  reach: 2.3,
  /** How far away you can put something down. */
  placeReach: 2.7,
  bobHeight: 0.013,
} as const;

/** Carrying furniture, in kilograms and metres a second. Zombies come after you at `ZOMBIES.chase`, so anything really heavy gets you caught. */
export const LOAD = {
  /** This much makes no difference to walking, and as much again as `halves` cuts it to half. */
  free: 9,
  halves: 62,
  /** What's made to be carried feels this share of what it weighs. */
  handled: 0.5,
  /** And at home everything does. There's nothing to get away from, so no reason to make moving it hard work. */
  atHome: 0.22,
  /** How fast you can run with something that weighs next to nothing, and what each kilogram takes off that. Past about 17 you can only walk. */
  run: 2.75,
  runLess: 0.078,
  /** Running with this much wears you out twice as quickly. */
  tires: 16,
} as const;

/** Thumbs. Distances are in CSS pixels. */
export const TOUCH = {
  stickRadius: 54,
  stickDeadZone: 0.14,
  /** How far along its radius the stick is at a full walk, where you start to run, and how far back it has to come before you stop. */
  walkAt: 0.68,
  runAt: 0.9,
  runUntil: 0.72,
  /** The stick comes along behind a thumb that goes further than this, so turning round is always quick. */
  trailsAt: 1.25,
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
  /** How much of its floor can have things standing on it that nothing would lie on. */
  sideBySide: 0.76,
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
  /** Getting through a locked door, with your shoulder or with a crowbar. */
  forceByHand: 7,
  forceWithCrowbar: 3.2,
  leverBoot: 4.5,
  cutPadlock: 1.9,
  /** How often each can be heard while you're at it. */
  heave: 1.35,
  turn: 0.9,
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

/** Angles in radians. */
export const DOORS = {
  speed: 3.6,
  /** How long one takes to get going, in seconds. */
  gathers: 0.13,
  /** And a shutter going up or down, on the same scale. */
  rolls: 1.5,
  widest: 1.68,
  /** With less room than this it won't open that way. */
  least: 0.95,
  /** How much room there has to be past the end of one for somebody to get by, and how fast you step back from one you're opening. */
  passes: 0.66,
  stepBack: 2.3,
  /** How high up you reach for one, in metres. Less than the top of a garden gate. */
  handle: 0.8,
} as const;

/** Daylight. */
export const LIGHT = {
  /** Lights that stand in for the sky through a window. Each costs a shadow and slows every frame. */
  skies: 3,
  fadeSeconds: 0.35,
  ambient: 1.3,
  ambientOutside: 2.3,
  ambientShed: 1.7,
  /** The least light there is to search a drawer by, as a share of daylight. */
  closeInDark: 0.55,
  /** With less daylight in a room than this, its lamps are what lights it. */
  lamplight: 0.35,
  /** How much of what a lamp gives goes all round the room, and how much your eyes make of it. */
  lampGlow: 0.16,
  /** The same, for one you've got in your hand, which has nothing else to light the room with. */
  lampCarried: 0.5,
  lampAmbient: 0.012,
} as const;

/**
 * What's kept where, out of what would go in a drawer at all. `of` is how likely each thing is to be the next one in, and `sure` is always
 * there. One container in ten also has something in it that belongs in another.
 */
export const CONTENTS = {
  papers: { count: [4, 7], of: { letter: 9, photo: 1.5, newspaper: 2, glasses: 1, charger: 1, cards: 0.3 } },
  odds: { count: [4, 8], of: { charger: 3, batteries: 1.2, letter: 3, tinOpener: 0.6, bandage: 0.3, tin: 0.2, glasses: 1, figure: 1, seeds: 0.5, cards: 0.5, toyCar: 0.4, mug: 1, newspaper: 1, photo: 1, crowbar: 0.3, screwdriver: 0.6, spanner: 0.5 } },
  packed: { count: [6, 9], of: { shirt: 5, jumper: 3, sock: 6, towel: 1, photo: 1.4, book: 1, charger: 1, toiletRoll: 0.6, alarmClock: 0.3, rabbit: 0.3 } },
  clothes: { count: [4, 7], of: { shirt: 6, jumper: 6, sock: 1 } },
  smalls: { count: [9, 13], of: { sock: 10, shirt: 1, letter: 0.5, photo: 0.4 } },
  linen: { count: [4, 7], of: { towel: 6, teaTowel: 4 } },
  shoes: { count: [2, 3], of: { shoes: 6, umbrella: 1, sock: 1 } },
  cutlery: { count: [9, 13], of: { cutlery: 10, tinOpener: 0.5, teaTowel: 0.7 } },
  crockery: { count: [3, 6], of: { plate: 5, mug: 4 } },
  pans: { count: [2, 3], of: { saucepan: 6, plate: 1 } },
  table: { count: [4, 7], of: { teaTowel: 5, cutlery: 3, plate: 1 } },
  sink: { count: [2, 4], of: { teaTowel: 4, bottle: 0.5, toiletRoll: 2, jar: 0.15 } },
  /** What's left of somebody's shopping. */
  tins: { count: [0, 2], of: { tin: 1.8, jar: 1.2, packet: 0.7, mug: 2.3, plate: 1.1 } },
  dry: { count: [0, 2], of: { bread: 3, packet: 1.1, jar: 0.7, tin: 0.3, teaTowel: 1 } },
  veg: { count: [2, 4], of: { potatoes: 1.5, onions: 2, fruit: 5 } },
  bottles: { count: [0, 2], of: { bottle: 1.9, milk: 2, longLife: 1.1 } },
  fridge: { count: [2, 4], of: { meat: 3, leftovers: 3, milk: 1.6, cheese: 1.3, eggs: 1.2, fruit: 1.5, jar: 0.3, bottle: 0.3 } },
  toys: { count: [4, 7], of: { figure: 5, bear: 2, rabbit: 1.5, toyCar: 2, book: 1.2, batteries: 0.6, cards: 0.6 } },
  bathroom: { count: [3, 6], of: { toiletRoll: 6, bandage: 0.6, towel: 2 } },
  /** Boxes of what somebody was interested in. */
  clockwork: { count: [3, 5], of: { alarmClock: 5, mantelClock: 1.6, screwdriver: 1.2, letter: 1.4 } },
  specimens: { count: [2, 3], of: { book: 3, newspaper: 2, photo: 2, glasses: 1 } },
  stash: { count: [4, 6], of: { tin: 5, bottle: 3, batteries: 2, bandage: 1.5, tinOpener: 0.6, jar: 1 } },
  playroom: { count: [4, 7], of: { toyRobot: 2, toyCar: 4, figure: 4, rabbit: 1.5, bear: 1.5 } },
  potting: { count: [4, 7], of: { seeds: 7, gnome: 1, teaTowel: 1 } },
  songs: { count: [4, 7], of: { record: 7, letter: 1, photo: 1 } },
  depths: { count: [2, 4], of: { flippers: 1.4, towel: 3, photo: 2, book: 1 } },
  hide: { count: [3, 5], of: { binoculars: 2, photo: 2, book: 2, seeds: 1.5, letter: 1 } },
  night: { count: [3, 5], of: { book: 3, binoculars: 1, photo: 3, letter: 2, batteries: 1 } },
  tricks: { count: [3, 6], of: { cards: 5, topHat: 1, rabbit: 1.5, teaTowel: 2, glasses: 1 } },
  sidings: { count: [4, 7], of: { track: 6, locomotive: 2.5, toyCar: 1, screwdriver: 0.5 } },
  verge: { count: [2, 3], of: { letter: 2, spanner: 2, photo: 2, screwdriver: 1 } },
} as const satisfies Record<string, { readonly count: readonly [number, number]; readonly of: Readonly<Record<string, number>> }>;

/** How often each kind of fresh food is still good. Everything that isn't here has one version, and it's whatever it looks like. */
export const STILL_GOOD = { fruit: 0.24, potatoes: 0.28, onions: 0.3, cheese: 0.34, eggs: 0.16 } as const;
/** What's left of those shares with each trip, and the least there ever is. Somewhere, something has always kept. */
export const SPOILING = { each: 0.84, least: 0.08 } as const;

/** Generators and what runs off them. What each thing takes is in the catalogue. */
export const POWER = {
  /** Litres an hour just to keep it turning over. */
  idle: 0.04,
  /** How much further each extension lead lets it reach, in metres. */
  lead: 5,
  /** Cable outdoors, or anywhere else, never runs further than this. */
  longest: 24,
  /** What keeps in a fridge: it has to have been running for this share of the night. */
  coldNight: 0.75,
  /** How often what's being used up is written down, in hours. */
  noted: 0.25,
  /** How loud a generator is out on a trip, every so many seconds, and what share of a real noise each of those is worth. */
  drone: { every: 0.5, share: 0.1 },
} as const;

/** Where the best things turn up, for streets. `first` is for a kind you haven't got yet. */
export const FINDS = {
  chance: {
    generator: { first: 0.65, again: 0.12 },
    handheld: { first: 0.4, again: 0.08 },
    campingStove: { first: 0.45, again: 0.08 },
    lantern: { first: 0.4, again: 0.12 },
    recordPlayer: { first: 0.3, again: 0 },
  },
  /** Parts and supplies at the bottom of drawers, in each house. */
  bits: [0, 2],
  /** Batteries that had been left in something until they went flat, cars with nothing in them, and another can. */
  flat: 0.3,
  /** And what's in a loose pack instead, out of 12. */
  loose: 5,
  dryCar: 0.35,
  secondCan: 0.25,
} as const;

/** The one fuel, for the van and the generator alike. In litres. */
export const FUEL = {
  tank: 40,
  /** What's in the van on the first day, and in vans from before they used any. */
  start: 15,
  before: 12,
  /** And in the can in the back of it. */
  spare: 5,
  /** Each way. */
  drive: { suburbs: 1.5, highStreet: 2, estate: 3 },
  /** Pouring and siphoning, a second. */
  pours: 1.5,
  /** What's in a can somebody left, in the tank of a parked car, and in a generator. */
  can: [4, 8],
  car: [0, 3.5],
  generator: [0, 2],
} as const;

/** What's going on a screen. */
export const SCREENS_ON = {
  /** How near you have to be for it to be worth drawing, in metres, and how many pictures a second nobody's watching. */
  near: 7,
  rate: 10,
  most: 2,
  /**
   * How much of your screen a game fills, across, and down when the phone's upright and when it's on its side. `sinks` is
   * how far above the middle the picture goes, to leave room for your thumbs. A handheld leaves more of itself to be seen.
   */
  across: 0.94,
  held: 0.6,
  down: [0.6, 0.84],
  sinks: [0.13, 0],
  fov: 42,
  /** How long it takes to sit down to one, in seconds. */
  sits: 0.55,
} as const;

/** Throwing darts. Speeds are of your finger, in pixels a second. */
export const DARTS = {
  from: 301,
  darts: 2,
  /** About right, for the middle of the board, and the least that's a throw at all. */
  usual: 1500,
  least: 260,
  /** How much higher it goes for every e times as fast, in metres, and as far as it can go. */
  rises: 0.17,
  highest: 0.45,
  lowest: -0.6,
  /** How much of the difference a hand makes up after missing altogether. */
  settles: 0.5,
  /** How much of the end of a flick counts, in seconds. */
  counts: 0.085,
  /** As far back as you'd stand, if there's room, and the least that'll do. */
  stands: 2.37,
  nearest: 1,
  /** How much of the screen the board fills, upright and on its side, and how far above the middle it sits. */
  fills: [0.68, 0.74],
  lifts: [0.045, 0.06],
  seconds: 0.34,
  /** How long you look at where they went before you go and get them. */
  looks: 1.15,
} as const;

/** Making things to eat and drink. */
/**
 * Rain at home. `chance` is for any one night, `starts` and `stops` are hours of the day it comes and of the next one it goes, and it `falls` at so many cups
 * an hour on a square metre when it's as heavy as it gets. A whole night of it is enough to fill a bucket.
 */
export const RAIN = {
  notBefore: 3,
  chance: 0.075,
  starts: [17.3, 22.5],
  stops: [7.4, 9.6],
  heavy: [0.55, 1],
  falls: 34,
  comesOn: 0.25,
  clouds: 1.1,
  dries: 5,
} as const;

/** What the day can bring while you're out in it, and what it does to you and to them. */
export const WEATHER = {
  /** A shower, for a few hours in the middle of the day. */
  shower: { chance: 0.13, starts: [8.6, 13], lasts: [2.5, 6], heavy: [0.6, 1] },
  /** Fog, from before anyone's up. It thins as the day goes on. */
  fog: { chance: 0.16, starts: 3.5, stops: [11.5, 17], thick: [0.7, 1], thins: 2.2 },
  /** How much of the sound of a thing the hardest rain hides, and how much less they see in it. */
  rainHides: 0.45,
  rainBlurs: 0.15,
  /** How much less far they see in the thickest fog, and how far you do. */
  fogBlurs: 0.5,
  sees: { near: 0.5, far: 18 },
  /** Rain hard enough for thunder, seconds between claps, how long after the flash each comes, and how long nobody can hear over it. */
  stormy: 0.85,
  claps: [16, 48],
  after: [0.7, 2.4],
  drowns: 2.6,
  /** What's left of a noise made under one. */
  under: 0.12,
} as const;

/** Comfort and boredom. Neither can ever be what kills you. */
export const MOODS = {
  starts: { comfort: 0.3, boredom: 0.5 },
  /** How far comfort goes each night towards what the house deserves. */
  settles: 0.5,
  /** What's added to the sum of everything in `COMFORTS`, and how much of it there has to be before it's hard to add any more. */
  bare: 1.4,
  plenty: 7,
  /** How much good sleep does you in the least comfort and in the most. */
  rest: [0.55, 1.15],
  /** How much slower you get better when you're as bored as can be. */
  dulls: 0.4,
} as const;

/**
 * What makes a home comfortable. Each of `things` is a few kinds of thing that do the same for you, and what the first one gives. Every
 * one after the best of them gives `again` times as much as the one before. They have to be standing about, unless they're `stored`.
 */
export const COMFORTS: {
  readonly beds: Readonly<Record<string, number>>;
  readonly stored: readonly string[];
  readonly things: readonly { readonly what: string; readonly gives: Readonly<Record<string, number>>; readonly again?: number }[];
  readonly extras: {
    readonly light: number; readonly fridge: number; readonly hot: number; readonly coffee: number; readonly soap: number; readonly towel: number; readonly ashtray: number;
    readonly cup: number; readonly plate: number; readonly fork: number; readonly table: number;
    /** With, and without. */
    readonly paper: readonly [number, number]; readonly teeth: readonly [number, number]; readonly smokes: readonly [number, number];
    /** What each kind gives, and how many kinds count. */
    readonly ornaments: readonly [number, number];
  };
} = {
  beds: { floor: 0, sofa: 0.8, mattress: 1.2, bed: 3.2 },
  stored: ['teaTowel', 'saucepan'],
  things: [
    { what: 'pillows', gives: { pillow: 0.7 }, again: 0.35 },
    { what: 'blankets', gives: { blanket: 0.9 }, again: 0.35 },
    { what: 'seats', gives: { recliner: 1.3, sofa: 1, armchair: 0.9, beanBag: 0.6, officeChair: 0.35, chair: 0.25 }, again: 0.45 },
    { what: 'cushions', gives: { cushion: 0.25 }, again: 0.6 },
    { what: 'rugs', gives: { rug: 0.45 }, again: 0.5 },
    { what: 'mats', gives: { doormat: 0.15, bathMat: 0.15 }, again: 0.9 },
    { what: 'pictures', gives: { picture: 0.3, mirror: 0.2, photo: 0.2 }, again: 0.75 },
    { what: 'clocks', gives: { longcase: 0.4, mantelClock: 0.25, wallClock: 0.15, alarmClock: 0.1 }, again: 0.5 },
    { what: 'plants', gives: { plant: 0.5, planter: 0.35 }, again: 0.65 },
    { what: 'vases', gives: { vase: 0.15 }, again: 0.5 },
    { what: 'tables', gives: { diningTable: 0.2, coffeeTable: 0.2, desk: 0.15, bedside: 0.15 }, again: 0.7 },
    { what: 'cupboards', gives: { bookcase: 0.25, sideboard: 0.25, wardrobe: 0.2, chest: 0.2, larder: 0.2, cabinet: 0.1 }, again: 0.6 },
    { what: 'kitchen things', gives: { teaTowel: 0.1, saucepan: 0.1, kettle: 0.1 }, again: 0.8 },
  ],
  extras: {
    light: 0.8, fridge: 0.2, hot: 0.8, coffee: 0.5, soap: 0.35, towel: 0.15, ashtray: 0.1,
    cup: 0.15, plate: 0.1, fork: 0.1, table: 0.2,
    paper: [0.5, -1.4], teeth: [0.4, -0.6], smokes: [0.5, -1],
    ornaments: [0.09, 14],
  },
};

/** The most the screen in the morning says, however much there is. */
export const RUNDOWN = { most: 10 } as const;

/** Where everyday things turn up on a street. Shares are for each house, unless they say otherwise. */
export const EVERYDAY = {
  /** How many of the toilet rolls there'd have been are still there: out, and put away. */
  rolls: { out: 0.2, stored: 0.06 },
  /** What share of the rest somebody who'd been living there since would have left. */
  looted: 0.45,
  chance: {
    toothbrush: 0.55, toothpaste: 0.3, soap: 0.4, bathMat: 0.45, doormat: 0.5, pillow: 0.4, blanket: 0.45, glass: 0.55, washingUpBowl: 0.3, bucket: 0.22, matches: 0.3, byStove: 0.6,
    smoker: 0.32, films: 0.25,
    /** In a house with a television: if you haven't got one, and if you have. */
    filmPlayer: [0.28, 0.06],
    /** In a house without anything to play one on, and in a house with. */
    boxSet: [0.03, 0.3],
  },
  /** For each street and each instrument, in the same way. */
  instruments: [0.13, 0.03],
  /** A book in the same house as the instrument, one you could use next, and any at all. The last two are for the street. */
  lessons: { beside: 0.6, next: 0.55, any: 0.25 },
  outdoors: { waterButt: 0.16, standing: 0.25, tinBath: 0.07, bucket: 0.35 },
  /** How much is left in them, as a share of a new one. */
  left: { toiletRoll: [0.2, 1], toothpaste: [0.2, 0.9], soap: [0.3, 1], cigarettes: [0.1, 1], matches: [0.1, 1], lighter: [0.05, 0.7] },
  /** And bottles of water: how many of them have been started, and how much of those is left. */
  started: { chance: 0.6, left: [0.17, 0.67] },
} as const;

/** Where clothes and bags turn up. Chances are for each house, unless they say otherwise. */
export const CLOTHING = {
  /** How many of the shirts and jumpers in people's drawers are something else, and how many of the shoes. */
  other: 0.46,
  others: { trousers: 5, tShirt: 6, coat: 0.14, leatherJacket: 0.06, woollyHat: 0.5, flatCap: 0.2 },
  footwear: 0.16,
  shoes: { slippers: 4, runningShoes: 0.7 },
  looted: 0.5,
  chance: { coats: [0.3, 0.07], hat: 0.3, slippers: 0.3, hungUp: 0.22 },
  hats: { woollyHat: 3, flatCap: 2.4 },
  hung: { shirt: 3, tShirt: 3, jumper: 2, trousers: 1 },
  /** The better things, and where they'd be, likeliest first. These chances are for the whole street. */
  finds: {
    leatherJacket: { chance: 0.24, rooms: ['hall', 'bedroom', 'spare'], hung: 0.7 },
    runningShoes: { chance: 0.24, rooms: ['hall', 'bedroom', 'box'] },
    toolBelt: { chance: 0.26, rooms: ['store', 'kitchen', 'box', 'hall'], shed: 0.6 },
    bumBag: { chance: 0.26, rooms: ['bedroom', 'spare', 'hall', 'living'] },
  },
  /** For the street as well: any better bag, and the best there is. */
  bags: {
    any: 0.28,
    big: 0.04,
    of: { schoolBag: 4, holdall: 3.5, hikingRucksack: 2.6 },
    /** How often there's still something in it. */
    packed: 0.7,
    where: {
      schoolBag: { rooms: ['hall', 'spare', 'box', 'bedroom', 'living'], hung: 0.7 },
      holdall: { rooms: ['bedroom', 'spare', 'box', 'hall', 'living'] },
      hikingRucksack: { rooms: ['store', 'box', 'spare', 'hall', 'landing', 'bedroom', 'living'], shed: 0.35 },
      bigRucksack: { rooms: ['bedroom', 'spare', 'box', 'living', 'hall'] },
    },
  },
  packed: {
    schoolBag: { count: [1, 3], of: { book: 2.4, letter: 2, cards: 1.4, figure: 2, toyCar: 1, sock: 1, glasses: 0.5, batteries: 0.4, handheld: 0.08 } },
    holdall: { count: [1, 3], of: { towel: 3, tShirt: 2.4, sock: 2, bottle: 1, trousers: 0.8, flippers: 0.3, runningShoes: 0.5 } },
    hikingRucksack: { count: [2, 4], of: { bottle: 2, tin: 2, bandage: 1.3, sock: 2, jumper: 1, woollyHat: 1, matches: 0.8, batteries: 0.8, tinOpener: 0.5, binoculars: 0.4 } },
    bigRucksack: { count: [3, 5], of: { tShirt: 3, trousers: 2, photo: 3, book: 1, cards: 1, bandage: 0.8, sock: 2, glasses: 0.6, toothbrush: 1 } },
  },
} as const;

/** What gets used up by just living somewhere, each night. A whole toilet roll lasts a fortnight. */
export const DAILY = { paper: 0.35, paste: 1, soap: 1, smokes: 3 } as const;

/**
 * Evenings. Boredom `rises` every day, by less if you've been `out`, and what you find to do eases it. The first thing does most good.
 * For each, `eases` is what it's worth new, `lasts` is how much of that there is the next time, and `least` is the share that never goes.
 */
export const EVENING = {
  rises: 0.15,
  out: 0.08,
  after: [1, 0.7, 0.5],
  loves: 1.6,
  hates: 0.45,
  /** Something you did yourself that day, rather than being left to get on with it. */
  byHand: 1.25,
  /** Anything you've had this lately isn't what you'd pick, in days. */
  lately: 3,
  /** How long whatever's plugged in goes on for, in hours. */
  hours: 1.5,
  things: {
    book: { eases: 0.11, lasts: 0.6, least: 0.2 },
    film: { eases: 0.16, lasts: 0.6, least: 0.2 },
    /** There's always another one. */
    boxSet: { eases: 0.17, lasts: 0.9, least: 0.4 },
    record: { eases: 0.08, lasts: 0.85, least: 0.45 },
    cartridge: { eases: 0.13, lasts: 0.85, least: 0.45 },
    arcade: { eases: 0.14, lasts: 0.85, least: 0.45 },
    pinball: { eases: 0.14, lasts: 0.87, least: 0.45 },
    handheld: { eases: 0.08, lasts: 0.88, least: 0.4 },
    comic: { eases: 0.07, lasts: 0.55, least: 0.2 },
    jukebox: { eases: 0.07, lasts: 0.92, least: 0.5 },
    radio: { eases: 0.05, lasts: 0.9, least: 0.5 },
    cards: { eases: 0.05, lasts: 0.88, least: 0.4 },
    telescope: { eases: 0.08, lasts: 0.9, least: 0.5 },
    binoculars: { eases: 0.05, lasts: 0.88, least: 0.4 },
    railway: { eases: 0.12, lasts: 0.92, least: 0.5 },
    newspaper: { eases: 0.04, lasts: 0.3, least: 0 },
    tableFootball: { eases: 0.1, lasts: 0.88, least: 0.45 },
    bicycle: { eases: 0.08, lasts: 0.92, least: 0.5 },
    punchbag: { eases: 0.08, lasts: 0.92, least: 0.5 },
    skateboard: { eases: 0.07, lasts: 0.92, least: 0.45 },
    rollerSkates: { eases: 0.07, lasts: 0.9, least: 0.45 },
    racket: { eases: 0.06, lasts: 0.9, least: 0.45 },
    ball: { eases: 0.05, lasts: 0.88, least: 0.4 },
    exerciseBike: { eases: 0.05, lasts: 0.94, least: 0.5 },
    dumbbell: { eases: 0.04, lasts: 0.94, least: 0.5 },
    boxingGloves: { eases: 0.05, lasts: 0.9, least: 0.4 },
    dartboard: { eases: 0.09, lasts: 0.93, least: 0.55 },
    golfBag: { eases: 0.07, lasts: 0.9, least: 0.45 },
    /** A bat, and something to hit with it. */
    bat: { eases: 0.06, lasts: 0.9, least: 0.45 },
    surfboard: { eases: 0.05, lasts: 0.8, least: 0.3 },
    sledge: { eases: 0.03, lasts: 0.7, least: 0.2 },
    /** Toys: made to fight each other, raced, set out, and pointed at things. */
    toys: { eases: 0.07, lasts: 0.92, least: 0.45 },
    toyCar: { eases: 0.05, lasts: 0.9, least: 0.4 },
    dollsHouse: { eases: 0.07, lasts: 0.9, least: 0.45 },
    toyGun: { eases: 0.04, lasts: 0.85, least: 0.3 },
    toySword: { eases: 0.04, lasts: 0.85, least: 0.3 },
    plaything: { eases: 0.05, lasts: 0.85, least: 0.35 },
    softToy: { eases: 0.03, lasts: 0.9, least: 0.4 },
    /** And what's only good for an evening with nothing better to do. */
    lavaLamp: { eases: 0.05, lasts: 0.92, least: 0.5 },
    trafficLight: { eases: 0.04, lasts: 0.6, least: 0.2 },
    globe: { eases: 0.04, lasts: 0.85, least: 0.3 },
    till: { eases: 0.03, lasts: 0.7, least: 0.2 },
    topHat: { eases: 0.03, lasts: 0.7, least: 0.2 },
    divingHelmet: { eases: 0.04, lasts: 0.7, least: 0.2 },
    officeChair: { eases: 0.04, lasts: 0.85, least: 0.3 },
    photo: { eases: 0.03, lasts: 0.7, least: 0.1 },
    letter: { eases: 0.04, lasts: 0.6, least: 0 },
  },
  /** An instrument: trying to play it, for as many evenings as anyone would, then how good it is once you've learnt from each book. */
  tries: { eases: 0.03, gives: 4 },
  /** How long you sit and play it for yourself, in seconds. */
  sits: 24,
  plays: [0, 0.07, 0.11, 0.17],
  lesson: 0.12,
  /** How many evenings each book takes. */
  book: [3, 4, 5],
  /** Collections: how many make one, what one more is worth, and how much less the next is. */
  collection: { from: 4, eases: 0.09, lasts: 0.88, /** Every one of a set. */ whole: 0.5 },
  /** Something growing. */
  plant: { eases: 0.015, most: 3 },
} as const;

/** What's still in the plumbing of a street: how often there's any at all, and how many cups when there is. About one street in four has some. */
export const STANDING_WATER = {
  sink: { chance: 0.03, cups: [5, 12] },
  basin: { chance: 0.02, cups: [4, 8] },
  bath: { chance: 0.03, cups: [20, 50] },
  toilet: { chance: 0.04, cups: [3, 5] },
} as const;

/** Pouring water, in cups a second, and how long each thing done with it takes. */
export const WATERING = { pours: 4.5, douses: 1.4, plants: 2.2, picks: 1.1 } as const;

/** Growing things in pots. */
export const GROWING = {
  /** How many nights of being watered it takes to come up, to be half grown, and to be done. */
  stages: [1, 3, 5],
  /** How many nights without it takes to kill one, and how many cups each has a day. */
  dies: 4,
  drinks: 0.5,
  /** A planter takes more water. Once it's ready there's enough to pick this many times, and that uses this much of a bag of compost. */
  planter: { drinks: 1, picks: 3, soil: 1 / 3 },
} as const;

export const COOKING = {
  /** Food from a tin or a packet does this many times as much good hot, and takes this long in seconds. */
  hot: 1.35,
  heats: 4.5,
  brews: 6,
  /** What a coffee does: a little to drink, and your breath back this much quicker until the evening's out. */
  coffee: { water: 0.07, breath: 1.35, hours: 10 },
} as const;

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
  /** Seconds between one thing and the next when it's all moved across for you: a bit slower than by hand on a trip, and quick at home. */
  across: { away: 1.5, home: 0.09 },
  openSeconds: 0.75,
  closeSeconds: 0.5,
  /** How close you have to be to the van to use it. */
  reach: 2.6,
} as const;

/** When it's over: falling, and then one slow look round each room at home. Seconds. */
export const LAST = {
  fall: 2.1,
  look: 9.5,
  /** How far round it turns, in radians, and the hour it always is. */
  turn: 0.95,
  hour: 18.3,
  dark: 1.4,
} as const;

/** Cutting from one place to the other, in seconds each way. */
export const CUT_SECONDS = 0.7;
/** The drive there and back. */
export const TRAVEL = {
  /** How long you watch the van pull away from a street before it goes dark. */
  parting: 0.9,
  /** The least time on the road, however quickly the next place is ready. */
  least: 3.4,
  /** How fast the engine sounds, in metres a second. */
  speed: 8,
} as const;
