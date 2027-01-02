/**
 * Every kind of item, as data. Adding one means adding an entry here and a model
 * in src/art; no game code should need to know about it.
 */

import { CAR_PAINTS, CAR_STYLES } from '../house/plan';
import type { Use } from '../life/body';
import { CURIOS } from './curios';
import { FITTINGS } from './fittings';
import { INDUSTRY } from './industry';
import { STANDING } from './rests';
import { SPORT } from './sport';
import { TOYS } from './toys';
import { BAGS, DRAWER, LIFE, VAN_SQUARE, WEAR, type GridSize, type Pocket } from '../tuning';

export type Kind = 'supply' | 'tool' | 'fun' | 'common' | 'furniture';
/** What it takes to undo things. */
export type ToolKey = 'screwdriver' | 'spanner';
/** `weapon` is for something that would go through a loop on a belt. */
export type Footprint = { readonly cols: number; readonly rows: number; readonly weapon?: true };

/** Where on you something goes. You can only wear one thing in each place. */
export type WornOn = 'head' | 'top' | 'legs' | 'feet' | 'waist' | 'bag';
/** What wearing something does. Most of it does nothing but look nice. */
export type Wear = {
  readonly on: WornOn;
  /** What you're told before you put it on. */
  readonly says?: string;
  /** How much of what's done to you gets through it. */
  readonly harm?: number;
  /** How far off your footsteps are heard, and how much running takes out of you. */
  readonly steps?: number;
  readonly running?: number;
  /** How likely one of them is to tear it. */
  readonly tears?: number;
  /** What it holds, if it's a bag, and any pockets there are for things you'd otherwise have to put in one. */
  readonly holds?: GridSize;
  readonly pockets?: readonly Pocket[];
};

/** What gets used up. Litres of fuel, hours of charge, hours of spring, meals of gas, cups of water and beans, bags of compost, and how many more times there are in anything else. */
export type Stuff = 'fuel' | 'charge' | 'wind' | 'gas' | 'water' | 'beans' | 'soil' | 'goes';
/** What can be fitted into something else. */
export type PartKey = 'batteries' | 'fuse' | 'clockKey' | 'controller' | 'cartridge' | 'record' | 'extensionLead' | 'canister' | 'film' | 'boxSet' | 'lampshade' | 'bigLampshade';
/** Somewhere a part goes, and what the buttons call it. */
export type Slot = {
  readonly takes: PartKey;
  /** Something else that goes in it just as well. */
  readonly or?: PartKey;
  readonly fit: string;
  readonly out: string;
  /** Said when it's missing and nothing will happen without it. */
  readonly needs?: string;
  /** Where the part can be seen once it's in, as a spot in the model. */
  readonly at?: string;
};
/** Whether a part would go in there. */
export const goesIn = (slot: Slot | undefined, type: string | undefined): boolean => !!slot && !!type && (slot.takes === type || slot.or === type);
/** `new` is how much is in one that nobody has used. Each unit adds its weight in kilograms. */
export type Tank = { readonly most: number; readonly new: number; readonly weighs?: number };

/** What something does once it has everything it needs. */
export type Works = {
  /** `power` runs other things, `cool` keeps food, `cook` and `brew` make something, `screen` and `play` are for games. */
  readonly does: 'power' | 'light' | 'screen' | 'play' | 'show' | 'music' | 'wireless' | 'cool' | 'brew' | 'cook' | 'tell' | 'tune';
  /** How the buttons start and stop it. Without them, it isn't a thing you leave on. */
  readonly verbs?: readonly [on: string, off: string];
  /** Anything with a plug: how much of what a generator can run it takes up, and how many litres an hour it costs. */
  readonly draws?: number;
  readonly burns?: number;
  /** What it uses up an hour, out of itself or what's fitted in it. */
  readonly uses?: { readonly stuff: Stuff; readonly each: number };
  /** It goes on all night, and while you're out. Nobody leaves a lamp on when they go to bed. */
  readonly always?: true;
  /** A generator: how much it can run at once, and how far its cable goes, in metres. */
  readonly gives?: { readonly power: number; readonly reach: number };
  /** Something else that has to be near it, and what to say if it isn't. */
  readonly beside?: { readonly type: 'television' | 'mug'; readonly near: number; readonly needs: string };
  /** It has to be lit, with a match or a lighter out of what you've got, and this is what to say without one. */
  readonly strikes?: string;
  /** The game that's in it, by its name in `src/games`. One that takes cartridges plays whatever's in the slot. */
  readonly games?: readonly string[];
  /** What it gives off: its colour, how strong, how far, and whether it shines all round or only forwards, from a spot in the model. */
  readonly shines?: { readonly colour: string; readonly strength: number; readonly reach: number; readonly forward?: true };
};

/** `detail` goes in brackets after the name, to tell one from another: Jumper (Blue). */
export type Variation = {
  readonly look: string;
  readonly name?: string;
  readonly detail?: string;
  /** How many times likelier it is to turn up than one that doesn't say. */
  readonly often?: number;
  /** Gone off. It can be taken, but nobody would eat it. */
  readonly off?: true;
  /** Better for being cooked. */
  readonly cooks?: true;
  /** Good for now: each night it has one chance in this many of turning into another variation. */
  readonly goes?: { readonly nights: number; readonly to: number };
  /** The colour it lights up, if they aren't all the same. */
  readonly glow?: string;
};

/** Degrees about x, then y, then z, from how the model is made. */
export type Turn = readonly [x: number, y: number, z: number];

/** One way of putting something down. `model` is for things that change shape, like a bear sitting up. */
export type Rest = { readonly turn: Turn; readonly model?: string; readonly label?: string };

/**
 * A strip of cloth or paper: a centre line, and half its width at each point.
 * Metres, lying flat. A jumper is a body and two sleeves.
 */
export type Strip = {
  readonly line: readonly (readonly [x: number, z: number])[];
  readonly half: readonly number[];
  /** Part of the texture it uses, from left to right. All of it unless given. */
  readonly patch?: readonly [from: number, to: number];
  /**
   * Sews its near end to the side of the first strip, between two points along that
   * strip (0 to 1), so the two can never come apart.
   */
  readonly sewn?: { readonly side: 'left' | 'right'; readonly from: number; readonly to: number };
  /** Runs down the right of the first strip, joined to it for this much of the way, like one leg and the other. */
  readonly beside?: number;
};

export type Cloth = {
  readonly strips: readonly Strip[];
  readonly thickness: number;
  /** Steepest slope it will lie at: high clings like wool, low bridges gaps like paper. */
  readonly drape: number;
  /** How far its creases rise, and how much its outline wanders. */
  readonly crumple: number;
};

export type ItemType = {
  readonly name: string;
  readonly kind: Kind;
  readonly footprint: Footprint;
  /** Too big for the backpack, so it's only ever carried. */
  readonly byHand?: true;
  /** Width, height and length in metres: lying in a drawer, or standing for furniture. */
  readonly size: readonly [width: number, height: number, length: number];
  readonly model: string;
  readonly cloth?: Cloth;
  readonly variations: readonly Variation[];
  /** Ways it can be put down, the usual one first. As it's modelled, unless given. */
  readonly rests?: readonly Rest[];
  /** Goes on a wall, turned like this so its back is to the wall and its front faces +z. */
  readonly hangs?: Turn;
  /** And looks like this once it's up, if that's not how it's carried: a poster, unrolled. */
  readonly hung?: string;
  /** How many drawers, shelves or insides it has, each a container of its own. */
  readonly drawers?: number;
  /** Fitted to the house. It can be opened but never carried off. */
  readonly fixed?: true;
  /** Travels lying on its back, so its footprint is its front. */
  readonly onBack?: true;
  /** Lies flat on the floor under everything else. */
  readonly under?: boolean;
  /** Low and firm enough to walk on. */
  readonly walkOn?: boolean;
  /** Has a back that belongs against a wall. */
  readonly backed?: boolean;
  /** In kilograms, empty. Small things only slow you down by the boxful. */
  readonly weight: number;
  /** Comes apart into this many flat boxes with the right tool, and goes back together with it. */
  readonly apart?: { readonly tool: ToolKey; readonly boxes: number };
  /** Too big for a doorway in one piece. It can be shifted about its room, and has to come apart to go further. */
  readonly wide?: true;
  /** It has a handle, and was made to be carried. */
  readonly handle?: true;
  /** What using it up does for you. */
  readonly use?: Use;
  /**
   * How much it hurts, out of 1, and how far it knocks anyone back. Anything with this is held ready to swing. `lasts` is how many
   * blows there are in it, and `worn` what it says once most of them have gone. Anything `heavy` takes that much more out of you
   * with every swing. `grip` is how high the middle of its handle is, and how far along you hold it: less than nothing for one made with its handle away from you.
   */
  readonly weapon?: { readonly hurts: number; readonly pushes: number; readonly reach: number; readonly lasts: number; readonly worn: string; readonly heavy?: number; readonly grip?: readonly [up: number, along: number] };
  /** You can spend the night on it. */
  readonly sleep?: true;
  /** Connected to the house, until it's undone with this tool. */
  readonly wired?: ToolKey;
  /** What it can hold, and uses up. */
  readonly holds?: Readonly<Partial<Record<Stuff, Tank>>>;
  /** Water gets in from above, and out again: it fills in the rain, and spills in a bag. This is how much rain it catches, in square metres. */
  readonly open?: number;
  /** What you're left with once it's been drunk, or tipped away. It has to be the same size. */
  readonly leaves?: 'carton' | 'milkBottle';
  /** What it's called once it's empty. */
  readonly dry?: string;
  /** You can play it, and learn to from books. */
  readonly instrument?: true;
  /** Something to pass the time with yourself, at home. Darts have to be thrown at a board that's on a wall. */
  readonly pastime?: 'solitaire' | 'darts';
  /** Goes into something else all at once, and is gone: a bag of coffee. */
  readonly fills?: { readonly stuff: Stuff; readonly amount: number; readonly fit: string };
  /** What can be fitted to it. Each is a container of its own, numbered after its drawers. */
  readonly slots?: readonly Slot[];
  readonly works?: Works;
  readonly wear?: Wear;
};

/** Fittings that more than one thing has. */
const BATTERIES: Slot = { takes: 'batteries', fit: 'Put in batteries', out: 'Take out batteries', needs: 'Needs batteries' };
const KEY: Slot = { takes: 'clockKey', fit: 'Put in its key', out: 'Take out the key', needs: 'Needs its key' };
const LEAD: Slot = { takes: 'extensionLead', fit: 'Add the lead', out: 'Take off a lead', at: 'socket' };
const SWITCH = ['Switch on', 'Switch off'] as const;
/** What a cup of water weighs, with six to the litre. */
const CUP = 1 / 6;

const sheet = (width: number, length: number): readonly Strip[] => [
  {
    line: [
      [0, -length / 2],
      [0, length / 2],
    ],
    half: [width / 2, width / 2],
  },
];

/** Small things, the kind that end up in drawers. */
const DRAWER_THINGS = {
  sock: {
    name: 'Sock',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.17, 0.006, 0.25],
    weight: 0.06,
    model: 'sock',
    cloth: {
      strips: [
        {
          line: [
            [-0.045, -0.125],
            [-0.045, -0.06],
            [-0.045, 0],
            [-0.038, 0.044],
            [-0.011, 0.075],
            [0.032, 0.087],
            [0.075, 0.087],
            [0.108, 0.085],
          ],
          half: [0.039, 0.038, 0.037, 0.039, 0.041, 0.038, 0.034, 0.019],
        },
      ],
      thickness: 0.006,
      drape: 1.2,
      crumple: 0.009,
    },
    variations: [
      { look: 'grey', detail: 'Grey' },
      { look: 'navy', detail: 'Navy and red' },
      { look: 'stripe', detail: 'Green stripes' },
      { look: 'oatmeal', detail: 'Oatmeal stripes' },
    ],
  },
  teaTowel: {
    name: 'Tea towel',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.27, 0.003, 0.36],
    weight: 0.08,
    model: 'teaTowel',
    cloth: { strips: sheet(0.27, 0.36), thickness: 0.003, drape: 1.1, crumple: 0.018 },
    variations: [
      { look: 'check', detail: 'Red check' },
      { look: 'stripe', detail: 'Blue stripes' },
      { look: 'lighthouse', detail: 'Lighthouse' },
      { look: 'birds', detail: 'Garden birds' },
      { look: 'knots', detail: 'Useful knots' },
      { look: 'cake', detail: 'Nan’s fruit cake' },
      { look: 'cats', detail: 'Cats of the Coast' },
      { look: 'biscuits', detail: 'Know Your Biscuits' },
    ],
  },
  letter: {
    name: 'Letter',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.15, 0.002, 0.108],
    weight: 0.02,
    model: 'letter',
    cloth: { strips: sheet(0.15, 0.108), thickness: 0.002, drape: 0.35, crumple: 0.0015 },
    variations: [
      { look: 'letter', detail: 'Handwritten' },
      { look: 'bill', name: 'Bill', detail: 'Gas and electricity' },
      { look: 'postcard', name: 'Postcard', detail: 'Seaside' },
    ],
  },
  jumper: {
    name: 'Jumper',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.46, 0.009, 0.36],
    weight: 0.5,
    model: 'jumper',
    cloth: {
      strips: [
        {
          line: [
            [0, -0.185],
            [0, -0.165],
            [0, -0.12],
            [0, -0.05],
            [0, 0.18],
          ],
          half: [0.056, 0.066, 0.13, 0.136, 0.134],
          patch: [0, 0.7],
        },
        {
          line: [
            [-0.136, -0.062],
            [-0.168, -0.06],
            [-0.199, -0.041],
            [-0.213, 0.004],
            [-0.215, 0.066],
            [-0.213, 0.136],
          ],
          half: [0.058, 0.051, 0.045, 0.042, 0.038, 0.032],
          patch: [0.72, 1],
          sewn: { side: 'left', from: 0.17, to: 0.5 },
        },
        {
          line: [
            [0.136, -0.062],
            [0.168, -0.06],
            [0.199, -0.041],
            [0.213, 0.004],
            [0.218, 0.066],
            [0.221, 0.126],
          ],
          half: [0.058, 0.051, 0.045, 0.042, 0.038, 0.032],
          patch: [0.72, 1],
          sewn: { side: 'right', from: 0.17, to: 0.5 },
        },
      ],
      thickness: 0.009,
      drape: 0.95,
      crumple: 0.017,
    },
    hangs: [0, 0, 0],
    variations: [
      { look: 'fairisle', detail: 'Fair Isle' },
      { look: 'navy', detail: 'Blue' },
      { look: 'mustard', detail: 'Mustard' },
      { look: 'green', detail: 'Green' },
      { look: 'puffins', detail: 'Puffins' },
      { look: 'argyle', detail: 'Diamonds' },
      { look: 'cable', detail: 'Cable knit' },
      { look: 'stripes', detail: 'Stripes' },
    ],
    wear: { on: 'top', tears: WEAR.tears.thin },
  },
  newspaper: {
    name: 'Newspaper',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.25, 0.004, 0.33],
    weight: 0.2,
    model: 'newspaper',
    cloth: { strips: sheet(0.25, 0.33), thickness: 0.004, drape: 0.45, crumple: 0.004 },
    variations: [{ look: 'front', detail: 'The Morning Ledger' }],
  },
  cutlery: {
    name: 'Fork',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.024, 0.012, 0.17],
    weight: 0.05,
    model: 'cutlery',
    variations: [
      { look: 'fork' },
      { look: 'spoon', name: 'Spoon' },
      { look: 'knife', name: 'Table knife' },
    ],
  },
  charger: {
    name: 'Phone charger',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.082, 0.03, 0.082],
    weight: 0.1,
    model: 'charger',
    variations: [{ look: 'white', detail: 'White' }, { look: 'black', detail: 'Black' }],
  },
  glasses: {
    name: 'Reading glasses',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.052, 0.022, 0.135],
    weight: 0.04,
    model: 'glasses',
    variations: [{ look: 'tortoiseshell', detail: 'Tortoiseshell' }, { look: 'black', detail: 'Black' }],
  },
  tin: {
    name: 'Tin',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.074, 0.074, 0.082],
    weight: 0.5,
    use: { verb: 'Eat', food: 0.28, water: 0.05, served: ['a tin of {detail}', '# tins of {detail}'] },
    model: 'tin',
    rests: [{ turn: [90, 0, 0] }, { turn: [0, 0, 0] }],
    variations: [
      { look: 'peaches', detail: 'Peaches' },
      { look: 'tomatoes', detail: 'Tomatoes', cooks: true },
      { look: 'rice', detail: 'Rice pudding', cooks: true },
    ],
  },
  batteries: {
    name: 'Batteries',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.062, 0.017, 0.074],
    weight: 0.1,
    holds: { charge: { most: 12, new: 12 } },
    model: 'batteries',
    variations: [{ look: 'aa', detail: 'Four AA' }],
  },
  bandage: {
    name: 'Bandage',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.048, 0.048, 0.076],
    weight: 0.05,
    use: { verb: 'Bandage' },
    model: 'bandage',
    rests: [{ turn: [90, 0, 0] }, { turn: [0, 0, 0] }],
    variations: [{ look: 'crepe' }],
  },
  tinOpener: {
    name: 'Tin opener',
    kind: 'tool',
    footprint: { cols: 1, rows: 2 },
    size: [0.056, 0.036, 0.168],
    weight: 0.15,
    model: 'tinOpener',
    variations: [{ look: 'green', detail: 'Green' }, { look: 'red', detail: 'Red' }],
  },
  crowbar: {
    name: 'Crowbar',
    kind: 'tool',
    footprint: { cols: 1, rows: 4 },
    size: [0.07, 0.02, 0.345],
    weight: 1.2,
    weapon: { hurts: 0.21, pushes: 1, reach: 0, lasts: 90, worn: 'Bent' },
    model: 'crowbar',
    variations: [{ look: 'blue', detail: 'Blue' }],
  },
  screwdriver: {
    name: 'Screwdriver',
    kind: 'tool',
    footprint: { cols: 1, rows: 3 },
    size: [0.032, 0.032, 0.215],
    weight: 0.15,
    model: 'screwdriver',
    variations: [{ look: 'red', detail: 'Red' }, { look: 'yellow', detail: 'Yellow' }],
  },
  spanner: {
    name: 'Spanner',
    kind: 'tool',
    footprint: { cols: 1, rows: 3 },
    size: [0.056, 0.014, 0.225],
    weight: 0.3,
    model: 'spanner',
    variations: [{ look: 'steel' }],
  },
  figure: {
    name: 'Fathom Patrol figure',
    kind: 'fun',
    footprint: { cols: 1, rows: 1 },
    size: [0.056, 0.026, 0.084],
    weight: 0.15,
    model: 'figure',
    rests: [{ turn: [90, 0, 0] }, { turn: [0, 0, 0] }],
    variations: [
      { look: 'orange', name: 'Fathom Patrol', detail: 'Captain Brack' },
      { look: 'yellow', name: 'Fathom Patrol', detail: 'Sparks' },
      { look: 'lumen', name: 'Fathom Patrol', detail: 'Doctor Lumen' },
      { look: 'ruby', name: 'Fathom Patrol', detail: 'Ruby Fathom' },
      { look: 'weed', name: 'Fathom Patrol', detail: 'Old Weed' },
      { look: 'inkwell', name: 'Fathom Patrol', detail: 'Inkwell' },
      { look: 'bess', name: 'Fathom Patrol', detail: 'Iron Bess' },
      { look: 'periwinkle', name: 'Fathom Patrol', detail: 'Periwinkle' },
      { look: 'abyss', name: 'Fathom Patrol', detail: 'Professor Abyss' },
      { look: 'nipper', name: 'Fathom Patrol', detail: 'Nipper' },
      { look: 'eight', name: 'Fathom Patrol', detail: 'Mister Eight' },
      { look: 'king', name: 'Fathom Patrol', detail: 'The Drowned King' },
    ],
  },
  photo: {
    name: 'Wedding photo',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.138, 0.016, 0.172],
    weight: 0.35,
    model: 'photo',
    rests: [{ turn: [78, 0, 0], model: 'photoStanding' }, { turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [{ look: 'church' }],
  },
  bear: {
    name: 'Teddy bear',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.166, 0.075, 0.172],
    weight: 0.3,
    model: 'bear',
    rests: [{ turn: [0, 0, 0], model: 'bearSitting', label: 'Sit up' }, { turn: [0, 0, 0] }],
    variations: [{ look: 'honey', detail: 'Honey' }, { look: 'brown', detail: 'Brown' }],
  },
} as const satisfies Record<string, ItemType>;


/** What every house has: clothes, crockery, things for the bathroom. */
const HOUSEHOLD = {
  shirt: {
    name: 'Shirt',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.46, 0.005, 0.36],
    weight: 0.2,
    model: 'shirt',
    cloth: { ...DRAWER_THINGS.jumper.cloth, thickness: 0.005, drape: 1.05, crumple: 0.015 },
    hangs: [0, 0, 0],
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'blue', detail: 'Blue stripe' },
      { look: 'check', detail: 'Red check' },
      { look: 'parrots', detail: 'Parrots' },
      { look: 'denim', detail: 'Denim' },
      { look: 'cowboy', detail: 'Cowboy' },
    ],
    wear: { on: 'top', tears: WEAR.tears.thin },
  },
  towel: {
    name: 'Towel',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.34, 0.008, 0.5],
    weight: 0.5,
    model: 'towel',
    cloth: { strips: sheet(0.34, 0.5), thickness: 0.008, drape: 1, crumple: 0.015 },
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'pink', detail: 'Pink' },
      { look: 'white', detail: 'White' },
    ],
  },
  plate: {
    name: 'Plate',
    kind: 'common',
    footprint: { cols: 3, rows: 3 },
    size: [0.25, 0.022, 0.25],
    weight: 0.6,
    model: 'plate',
    rests: [{ turn: [0, 0, 0] }, { turn: [80, 0, 0] }],
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'blue', detail: 'Blue rim' },
    ],
  },
  saucepan: {
    name: 'Saucepan',
    kind: 'common',
    footprint: { cols: 2, rows: 4 },
    size: [0.172, 0.108, 0.343],
    weight: 1.1,
    holds: { water: { most: 9, new: 0, weighs: CUP } },
    open: 0.02,
    model: 'saucepan',
    variations: [
      { look: 'steel', detail: 'Steel' },
      { look: 'enamel', detail: 'Red enamel' },
    ],
  },
  packet: {
    name: 'Corn flakes',
    kind: 'supply',
    footprint: { cols: 2, rows: 3 },
    size: [0.17, 0.057, 0.252],
    weight: 0.6,
    use: { verb: 'Eat', food: 0.42, served: ['a packet of {name}', '# packets of {name}'] },
    model: 'packet',
    rests: STANDING,
    variations: [
      { look: 'flakes', detail: 'Unopened' },
      { look: 'oats', name: 'Porridge oats', cooks: true },
      { look: 'pasta', name: 'Pasta', detail: 'Penne', cooks: true },
    ],
  },
  toiletRoll: {
    name: 'Toilet roll',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.085, 0.085, 0.088],
    weight: 0.1,
    holds: { goes: { most: 5, new: 5 } },
    model: 'toiletRoll',
    rests: STANDING,
    variations: [{ look: 'white' }],
  },
  shoes: {
    name: 'Shoes',
    kind: 'common',
    footprint: { cols: 3, rows: 4 },
    size: [0.19, 0.09, 0.28],
    weight: 0.9,
    model: 'shoes',
    variations: [
      { look: 'brown', detail: 'Brown' },
      { look: 'black', detail: 'Black' },
    ],
    wear: { on: 'feet' },
  },
  umbrella: {
    name: 'Umbrella',
    kind: 'common',
    footprint: { cols: 1, rows: 5 },
    size: [0.065, 0.05, 0.43],
    weight: 0.5,
    model: 'umbrella',
    variations: [
      { look: 'black', detail: 'Black' },
      { look: 'red', detail: 'Red' },
    ],
  },
} as const satisfies Record<string, ItemType>;

/** Things too big for a drawer, or that belong out where you can see them. */
const ORNAMENTS = {
  mug: {
    name: 'Mug',
    kind: 'fun',
    // The handle needs the second square.
    footprint: { cols: 2, rows: 1 },
    size: [0.112, 0.092, 0.084],
    weight: 0.35,
    holds: { water: { most: 2, new: 0, weighs: CUP } },
    open: 0.0055,
    model: 'mug',
    variations: [
      { look: 'blue', detail: 'Blue' },
      { look: 'white', detail: 'White' },
      { look: 'stripe', detail: 'Striped' },
      { look: 'dad', detail: 'World’s Second Best Dad' },
      { look: 'soup', detail: 'This Is Soup' },
      { look: 'pier', detail: 'Saltholme Pier' },
      { look: 'patrol', detail: 'Fathom Patrol' },
      { look: 'moth', detail: 'Not a Butterfly' },
      { look: 'spots', detail: 'Spotty' },
      { look: 'cat', detail: 'Cat' },
      { look: 'frog', detail: 'Frog in the bottom' },
    ],
  },
  book: {
    name: 'Book',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.142, 0.034, 0.212],
    weight: 0.6,
    model: 'book',
    // Flat, or standing with its spine out.
    rests: [{ turn: [0, 0, 0] }, { turn: [90, 0, 0] }, { turn: [90, 90, 0], label: 'Spine out' }],
    variations: [
      { look: 'red', name: 'The Long Field', detail: 'Drama' },
      { look: 'green', name: 'British Moths', detail: 'Nature' },
      { look: 'navy', name: 'Tide Tables', detail: 'Reference' },
      { look: 'cream', name: 'Plain Cooking', detail: 'Cookery' },
      { look: 'black', name: 'Murder at Low Water', detail: 'Crime' },
      { look: 'rust', name: 'The Salt Road', detail: 'Adventure' },
      { look: 'violet', name: 'The Cold Nursery', detail: 'Horror' },
      { look: 'teal', name: 'Nine Moons Out', detail: 'Science fiction' },
      { look: 'rose', name: 'A Summer in Whitby', detail: 'Romance' },
      { look: 'olive', name: 'The Siege of Harfleur', detail: 'History' },
      { look: 'vicar', name: 'The Vicar’s Alibi', detail: 'Crime' },
      { look: 'well', name: 'What the Well Kept', detail: 'Horror' },
      { look: 'machine', name: 'The Quiet Machine', detail: 'Science fiction' },
      { look: 'train', name: 'Two for the Night Train', detail: 'Romance' },
      { look: 'riots', name: 'The Salt Tax Riots', detail: 'History' },
      { look: 'map', name: 'North of the Last Map', detail: 'Adventure' },
      { look: 'lodger', name: 'The Lodger’s Daughter', detail: 'Drama' },
      { look: 'hedgerow', name: 'The Hedgerow Year', detail: 'Nature' },
      { look: 'turnips', name: 'Forty Ways with Turnips', detail: 'Cookery' },
      { look: 'knots', name: 'Knots and Their Uses', detail: 'Reference' },
    ],
  },
  cricketBat: {
    name: 'Cricket bat',
    kind: 'tool',
    footprint: { cols: 1, rows: 5 },
    size: [0.077, 0.042, 0.433],
    weight: 0.9,
    weapon: { hurts: 0.19, pushes: 1.25, reach: 0.16, lasts: 45, worn: 'Cracked', grip: [0.0155, -0.135] },
    model: 'cricketBat',
    rests: [{ turn: [0, 0, 0] }, { turn: [-90, 0, 0] }],
    variations: [{ look: 'willow', detail: 'Child’s' }],
  },
  gnome: {
    name: 'Garden gnome',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.135, 0.12, 0.26],
    weight: 1.4,
    model: 'gnome',
    rests: STANDING,
    variations: [
      { look: 'red', detail: 'Red hat' },
      { look: 'blue', detail: 'Blue hat' },
      { look: 'green', detail: 'Green hat' },
      { look: 'fishing', detail: 'Fishing' },
      { look: 'gold', detail: 'Gold' },
      { look: 'astronaut', detail: 'Astronaut' },
      { look: 'pirate', detail: 'Pirate' },
      { look: 'zombie', detail: 'Zombie' },
      { look: 'deckchair', detail: 'On holiday' },
    ],
  },
  bottle: {
    name: 'Water',
    kind: 'supply',
    footprint: { cols: 1, rows: 3 },
    size: [0.078, 0.078, 0.26],
    weight: 0.05,
    holds: { water: { most: 6, new: 6, weighs: CUP } },
    dry: 'Bottle',
    model: 'bottle',
    rests: STANDING,
    variations: [{ look: 'still', detail: '1 litre' }],
  },
  vase: {
    name: 'Vase',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.14, 0.14, 0.25],
    weight: 0.8,
    holds: { water: { most: 5, new: 0, weighs: CUP } },
    open: 0.005,
    model: 'vase',
    rests: STANDING,
    variations: [
      { look: 'blue', detail: 'Blue' },
      { look: 'white', detail: 'White' },
    ],
  },
  plant: {
    name: 'Pot plant',
    kind: 'fun',
    footprint: { cols: 3, rows: 5 },
    size: [0.26, 0.26, 0.44],
    weight: 2,
    model: 'plant',
    rests: STANDING,
    // The pot, which is what you'd keep. What's in it is written on the item.
    variations: [
      { look: 'dead', detail: 'Dead' },
      { look: 'blue', detail: 'Dead, blue pot' },
      { look: 'ribbed', detail: 'Dead, ribbed pot' },
      { look: 'tin', detail: 'Dead, in a tin' },
      { look: 'face', detail: 'Dead, pot with a face' },
    ],
  },
  tableLamp: {
    name: 'Table lamp',
    kind: 'fun',
    footprint: { cols: 3, rows: 5 },
    size: [0.26, 0.26, 0.43],
    weight: 1.4,
    slots: [{ takes: 'lampshade', fit: 'Put the shade on', out: 'Take off the shade', at: 'shade' }],
    works: { does: 'light', verbs: SWITCH, draws: 1, burns: 0.04, shines: { colour: '#ffb765', strength: 15, reach: 7 } },
    model: 'tableLamp',
    rests: STANDING,
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'brass', detail: 'Brass' },
      { look: 'duck', detail: 'Duck' },
      { look: 'twist', detail: 'Twisted' },
    ],
  },
  globe: {
    name: 'Globe',
    kind: 'fun',
    footprint: { cols: 3, rows: 4 },
    size: [0.27, 0.25, 0.36],
    weight: 1.5,
    model: 'globe',
    rests: STANDING,
    variations: [{ look: 'old' }],
  },
  radio: {
    name: 'Radio',
    kind: 'fun',
    footprint: { cols: 3, rows: 2 },
    size: [0.25, 0.085, 0.17],
    weight: 1.6,
    slots: [BATTERIES],
    works: { does: 'wireless', verbs: SWITCH, uses: { stuff: 'charge', each: 0.5 } },
    model: 'radio',
    rests: STANDING,
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  record: {
    name: 'Record',
    kind: 'fun',
    footprint: { cols: 4, rows: 4 },
    size: [0.315, 0.007, 0.315],
    weight: 0.3,
    model: 'record',
    rests: [{ turn: [0, 0, 0] }, { turn: [82, 0, 0] }],
    variations: [
      { look: 'brass', name: 'Brass at the Baths', detail: 'Brass band' },
      { look: 'piano', name: 'Nocturnes', detail: 'Classical' },
      { look: 'choir', name: 'Evensong', detail: 'Choral' },
      { look: 'folk', name: 'Songs from the Fold', detail: 'Folk' },
      { look: 'jazz', name: 'Late at the Mitre', detail: 'Jazz' },
      { look: 'rock', name: 'Loud Weather', detail: 'Rock' },
      { look: 'brass2', name: 'The Pit Head Marches', detail: 'Brass band' },
      { look: 'piano2', name: 'Études for a Wet Sunday', detail: 'Classical' },
      { look: 'choir2', name: 'Carols in the Crypt', detail: 'Choral' },
      { look: 'folk2', name: 'The Drover’s Reel', detail: 'Folk' },
      { look: 'jazz2', name: 'Nobody’s Sober but the Bass', detail: 'Jazz' },
      { look: 'rock2', name: 'Kettle of Wasps', detail: 'Rock' },
      { look: 'blues', name: 'Bad Luck and Other Friends', detail: 'Blues' },
      { look: 'soul', name: 'Two Sugars, Honey', detail: 'Soul' },
      { look: 'country', name: 'Sixty Miles to Breakfast', detail: 'Country' },
    ],
  },
  recordPlayer: {
    name: 'Record player',
    kind: 'fun',
    footprint: { cols: 5, rows: 4 },
    size: [0.43, 0.15, 0.35],
    weight: 6,
    slots: [{ takes: 'record', fit: 'Put on a record', out: 'Take off the record', needs: 'Needs a record', at: 'platter' }],
    works: { does: 'music', verbs: ['Play', 'Stop'], draws: 1, burns: 0.05 },
    model: 'recordPlayer',
    variations: [{ look: 'teak', detail: 'Teak' }],
  },
  kettle: {
    name: 'Kettle',
    kind: 'fun',
    footprint: { cols: 3, rows: 2 },
    size: [0.225, 0.215, 0.165],
    weight: 1,
    // It has a lid, so it can go anywhere, and nothing gets in by itself.
    holds: { water: { most: 9, new: 0, weighs: CUP } },
    model: 'kettle',
    variations: [{ look: 'steel', detail: 'Steel' }],
  },
  cushion: {
    name: 'Cushion',
    kind: 'fun',
    footprint: { cols: 4, rows: 4 },
    size: [0.36, 0.14, 0.36],
    weight: 0.5,
    model: 'cushion',
    rests: [{ turn: [70, 0, 0] }, { turn: [0, 0, 0] }],
    variations: [
      { look: 'mustard', detail: 'Mustard' },
      { look: 'check', detail: 'Red check' },
      { look: 'green', detail: 'Green' },
    ],
  },
  cone: {
    name: 'Traffic cone',
    kind: 'fun',
    footprint: { cols: 4, rows: 5 },
    size: [0.29, 0.29, 0.45],
    weight: 2,
    model: 'cone',
    rests: STANDING,
    variations: [{ look: 'orange', detail: 'Orange' }],
  },
  picture: {
    name: 'Picture',
    kind: 'fun',
    footprint: { cols: 5, rows: 4 },
    size: [0.44, 0.022, 0.35],
    weight: 1.5,
    model: 'picture',
    rests: [{ turn: [80, 0, 0] }, { turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [
      { look: 'ship', detail: 'Ship' },
      { look: 'hills', detail: 'Hills' },
      { look: 'flowers', detail: 'Flowers' },
      { look: 'cow', detail: 'Prize cow' },
      { look: 'dog', detail: 'Dog in a ruff' },
      { look: 'squares', detail: 'Squares' },
      { look: 'pier', detail: 'Saltholme Pier' },
      { look: 'chips', detail: 'Still life with chips' },
    ],
  },
  mirror: {
    name: 'Mirror',
    kind: 'fun',
    footprint: { cols: 5, rows: 5 },
    size: [0.44, 0.03, 0.44],
    weight: 4,
    byHand: true,
    model: 'mirror',
    rests: [{ turn: [80, 0, 0] }, { turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [{ look: 'round', detail: 'Round' }],
  },
  wallClock: {
    name: 'Wall clock',
    kind: 'fun',
    footprint: { cols: 3, rows: 3 },
    size: [0.26, 0.04, 0.26],
    weight: 1,
    model: 'wallClock',
    rests: [{ turn: [80, 0, 0] }, { turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'red', detail: 'Red' },
    ],
  },
  roadSign: {
    name: 'Road sign',
    kind: 'fun',
    footprint: { cols: 6, rows: 5 },
    size: [0.5, 0.012, 0.44],
    weight: 4,
    byHand: true,
    model: 'roadSign',
    rests: [{ turn: [80, 0, 0] }, { turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [
      { look: 'giveWay', detail: 'Give way' },
      { look: 'deer', detail: 'Wild animals' },
    ],
  },
  stagHead: {
    name: 'Stag’s head',
    kind: 'fun',
    footprint: { cols: 6, rows: 5 },
    size: [0.5, 0.36, 0.62],
    // Antlers and all, it's wider than the backpack.
    byHand: true,
    weight: 9,
    model: 'stagHead',
    rests: [{ turn: [0, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [{ look: 'red' }],
  },
} as const satisfies Record<string, ItemType>;

/** Carried by hand and never packed. Footprints are for vehicles, in the same squares. */
const FURNITURE = {
  sofa: {
    name: 'Sofa',
    kind: 'furniture',
    footprint: { cols: 7, rows: 3 },
    size: [1.72, 0.82, 0.84],
    weight: 45,
    model: 'sofa',
    backed: true,
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'brown', detail: 'Brown' },
    ],
  },
  armchair: {
    name: 'Armchair',
    kind: 'furniture',
    footprint: { cols: 4, rows: 3 },
    size: [0.84, 0.92, 0.82],
    weight: 26,
    model: 'armchair',
    variations: [
      { look: 'rust', detail: 'Rust' },
      { look: 'green', detail: 'Green' },
    ],
  },
  bookcase: {
    name: 'Bookcase',
    kind: 'furniture',
    footprint: { cols: 3, rows: 6 },
    size: [0.82, 1.72, 0.29],
    weight: 28,
    apart: { tool: 'screwdriver', boxes: 1 },
    model: 'bookcase',
    onBack: true,
    backed: true,
    variations: [
      { look: 'pine', detail: 'Pine' },
      { look: 'white', detail: 'White' },
    ],
  },
  chest: {
    name: 'Chest of drawers',
    kind: 'furniture',
    footprint: { cols: 4, rows: 3 },
    size: [0.71, 0.74, 0.51],
    weight: 32,
    model: 'chest',
    drawers: 3,
    onBack: true,
    backed: true,
    variations: [
      { look: 'oak', detail: 'Oak' },
      { look: 'painted', detail: 'Painted' },
    ],
  },
  cabinet: {
    name: 'Low chest',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.71, 0.35, 0.51],
    weight: 16,
    model: 'cabinet',
    drawers: 1,
    onBack: true,
    backed: true,
    variations: [{ look: 'oak', detail: 'One drawer' }],
  },
  wardrobe: {
    name: 'Wardrobe',
    kind: 'furniture',
    footprint: { cols: 4, rows: 6 },
    size: [0.98, 1.88, 0.56],
    weight: 62,
    apart: { tool: 'screwdriver', boxes: 2 },
    model: 'wardrobe',
    drawers: 5,
    onBack: true,
    backed: true,
    variations: [{ look: 'walnut', detail: 'Walnut' }],
  },
  diningTable: {
    name: 'Table',
    kind: 'furniture',
    footprint: { cols: 5, rows: 3 },
    size: [1.25, 0.75, 0.76],
    weight: 30,
    apart: { tool: 'spanner', boxes: 1 },
    model: 'diningTable',
    variations: [{ look: 'pine', detail: 'Pine' }],
  },
  chair: {
    name: 'Chair',
    kind: 'furniture',
    footprint: { cols: 2, rows: 2 },
    size: [0.43, 0.9, 0.47],
    weight: 5,
    model: 'chair',
    variations: [
      { look: 'pine', detail: 'Pine' },
      { look: 'painted', detail: 'Painted' },
    ],
  },
  coffeeTable: {
    name: 'Coffee table',
    kind: 'furniture',
    footprint: { cols: 4, rows: 2 },
    size: [0.98, 0.41, 0.5],
    weight: 13,
    model: 'coffeeTable',
    variations: [{ look: 'teak', detail: 'Teak' }],
  },
  floorLamp: {
    name: 'Standard lamp',
    kind: 'furniture',
    footprint: { cols: 2, rows: 5 },
    size: [0.42, 1.56, 0.42],
    weight: 4.6,
    slots: [{ takes: 'bigLampshade', fit: 'Put the shade on', out: 'Take off the shade', at: 'shade' }],
    works: { does: 'light', verbs: SWITCH, draws: 1, burns: 0.04, shines: { colour: '#ffb968', strength: 22, reach: 8 } },
    model: 'floorLamp',
    onBack: true,
    variations: [
      { look: 'cream', detail: 'Brass' },
      { look: 'turned', detail: 'Turned oak' },
    ],
  },
  longcase: {
    name: 'Grandfather clock',
    kind: 'furniture',
    footprint: { cols: 2, rows: 7 },
    size: [0.5, 1.98, 0.29],
    weight: 48,
    holds: { wind: { most: 192, new: 0 } },
    slots: [KEY],
    works: { does: 'tell', uses: { stuff: 'wind', each: 1 }, always: true },
    model: 'longcase',
    onBack: true,
    backed: true,
    variations: [{ look: 'mahogany', detail: 'Mahogany' }],
  },
  television: {
    name: 'Television',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.56, 0.46, 0.43],
    weight: 20,
    works: { does: 'screen', verbs: SWITCH, draws: 2, burns: 0.1, shines: { colour: '#9fb8d8', strength: 7, reach: 4.5, forward: true } },
    model: 'television',
    onBack: true,
    variations: [{ look: 'old', detail: 'Old' }],
  },
  mattress: {
    name: 'Mattress',
    kind: 'furniture',
    footprint: { cols: 4, rows: 7 },
    size: [1, 0.34, 1.92],
    weight: 18,
    model: 'mattress',
    walkOn: true,
    sleep: true,
    variations: [{ look: 'striped', detail: 'Single' }],
  },
  rug: {
    name: 'Rug',
    kind: 'furniture',
    footprint: { cols: 2, rows: 6 },
    size: [1.35, 0.012, 2.1],
    weight: 13,
    model: 'rug',
    under: true,
    walkOn: true,
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'blue', detail: 'Blue' },
    ],
  },
  bed: {
    name: 'Bed',
    kind: 'furniture',
    footprint: { cols: 6, rows: 8 },
    size: [1.46, 0.97, 2.04],
    weight: 66,
    apart: { tool: 'spanner', boxes: 3 },
    wide: true,
    sleep: true,
    model: 'bed',
    backed: true,
    variations: [
      { look: 'pine', detail: 'Double, pine' },
      { look: 'dark', detail: 'Double, dark' },
    ],
  },
  bedside: {
    name: 'Bedside table',
    kind: 'furniture',
    footprint: { cols: 2, rows: 2 },
    size: [0.42, 0.52, 0.36],
    weight: 9,
    model: 'bedside',
    variations: [{ look: 'pine', detail: 'Pine' }],
  },
  sideboard: {
    name: 'Sideboard',
    kind: 'furniture',
    footprint: { cols: 6, rows: 3 },
    size: [1.41, 0.8, 0.52],
    weight: 46,
    model: 'sideboard',
    drawers: 4,
    onBack: true,
    backed: true,
    variations: [{ look: 'teak', detail: 'Teak' }],
  },
  fridge: {
    name: 'Fridge',
    kind: 'furniture',
    footprint: { cols: 3, rows: 6 },
    size: [0.7, 1.5, 0.65],
    weight: 52,
    works: { does: 'cool', verbs: SWITCH, draws: 2, burns: 0.03, always: true },
    model: 'fridge',
    drawers: 4,
    onBack: true,
    backed: true,
    variations: [{ look: 'white', detail: 'White' }],
  },
  cooker: {
    name: 'Cooker',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.6, 1.07, 0.66],
    weight: 44,
    wired: 'screwdriver',
    model: 'cooker',
    backed: true,
    variations: [{ look: 'white', detail: 'Electric' }],
  },
  suitcase: {
    name: 'Suitcase',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.7, 0.23, 0.57],
    weight: 4,
    handle: true,
    model: 'suitcase',
    drawers: 1,
    variations: [
      { look: 'brown', detail: 'Brown' },
      { look: 'red', detail: 'Red' },
    ],
  },
  cardboardBox: {
    name: 'Cardboard box',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.66, 0.37, 0.49],
    weight: 1,
    model: 'cardboardBox',
    drawers: 1,
    variations: [{ look: 'plain' }],
  },
  /** A piece of something that's been taken apart. What it's a piece of is written on the item. */
  flatBox: {
    name: 'Flat box',
    kind: 'furniture',
    footprint: { cols: 2, rows: 4 },
    size: [0.48, 0.2, 0.96],
    weight: 2,
    model: 'flatBox',
    variations: [{ look: 'bed' }, { look: 'wardrobe' }, { look: 'bookcase' }, { look: 'diningTable' }],
  },
  blanketBox: {
    name: 'Blanket box',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.73, 0.46, 0.54],
    weight: 18,
    model: 'blanketBox',
    drawers: 1,
    backed: true,
    variations: [{ look: 'pine', detail: 'Pine' }],
  },
  larder: {
    name: 'Larder',
    kind: 'furniture',
    footprint: { cols: 3, rows: 8 },
    size: [0.68, 2.02, 0.6],
    weight: 60,
    model: 'larder',
    drawers: 5,
    fixed: true,
    variations: [
      { look: 'sage', detail: 'Green' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  kitchenDrawers: {
    name: 'Kitchen drawers',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.68, 0.864, 0.6],
    weight: 35,
    model: 'kitchenDrawers',
    drawers: 3,
    fixed: true,
    variations: [
      { look: 'sage', detail: 'Green' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  kitchenCupboard: {
    name: 'Kitchen cupboard',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.68, 0.864, 0.6],
    weight: 30,
    model: 'kitchenCupboard',
    drawers: 2,
    fixed: true,
    variations: [
      { look: 'sage', detail: 'Green' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  sinkUnit: {
    name: 'Cupboard under the sink',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.68, 0.864, 0.6],
    weight: 35,
    model: 'sinkUnit',
    drawers: 1,
    fixed: true,
    variations: [
      { look: 'sage', detail: 'Green' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  /** The back of a car, and not the car. */
  carBoot: {
    name: 'Boot',
    kind: 'furniture',
    footprint: { cols: 6, rows: 4 },
    size: [1.74, 1.2, 0.75],
    weight: 60,
    model: 'carBoot',
    drawers: 1,
    fixed: true,
    variations: CAR_STYLES.flatMap((style) => CAR_PAINTS.map((paint) => ({ look: `${style}-${paint}` }))),
  },
} as const satisfies Record<string, ItemType>;

/**
 * Fresh food, as it is a few weeks later. `off` is past eating and looks it. What's still good won't be
 * for ever: after that many more nights, it goes the way of the rest.
 */
const FRESH = {
  bread: {
    name: 'Bread',
    kind: 'common',
    footprint: { cols: 2, rows: 3 },
    size: [0.115, 0.109, 0.252],
    weight: 0.7,
    model: 'bread',
    variations: [{ look: 'mouldy', detail: 'Mouldy', off: true }],
  },
  milk: {
    name: 'Milk',
    kind: 'common',
    footprint: { cols: 1, rows: 3 },
    size: [0.073, 0.073, 0.216],
    weight: 0.9,
    leaves: 'milkBottle',
    model: 'milk',
    rests: STANDING,
    variations: [{ look: 'off', detail: 'Off', off: true }],
  },
  longLife: {
    name: 'Long-life milk',
    kind: 'supply',
    footprint: { cols: 1, rows: 3 },
    size: [0.07, 0.07, 0.188],
    weight: 1.05,
    use: { verb: 'Drink', water: 0.36, food: 0.08, served: ['a carton of milk', '# cartons of milk'] },
    leaves: 'carton',
    model: 'longLife',
    rests: STANDING,
    variations: [{ look: 'carton', detail: 'Unopened' }],
  },
  fruit: {
    name: 'Apple',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.077, 0.073, 0.075],
    weight: 0.17,
    use: { verb: 'Eat', food: 0.09, water: 0.05, served: ['an {name}', '# {name}s'] },
    model: 'fruit',
    variations: [
      { look: 'red', detail: 'Red', goes: { nights: 9, to: 3 } },
      { look: 'green', detail: 'Green', goes: { nights: 11, to: 3 } },
      { look: 'orange', name: 'Orange', goes: { nights: 6, to: 4 } },
      { look: 'rotten', detail: 'Rotten', off: true },
      { look: 'mouldy', name: 'Orange', detail: 'Mouldy', off: true },
    ],
  },
  potatoes: {
    name: 'Potatoes',
    kind: 'supply',
    footprint: { cols: 2, rows: 2 },
    size: [0.176, 0.177, 0.18],
    weight: 2,
    use: { verb: 'Eat', food: 0.42, served: ['a bag of potatoes', '# bags of potatoes'] },
    model: 'potatoes',
    rests: STANDING,
    variations: [
      { look: 'good', detail: 'Bag', cooks: true, goes: { nights: 14, to: 1 } },
      { look: 'rotten', detail: 'Rotten', off: true },
    ],
  },
  onions: {
    name: 'Onions',
    kind: 'supply',
    footprint: { cols: 2, rows: 3 },
    size: [0.147, 0.144, 0.202],
    weight: 1,
    use: { verb: 'Eat', food: 0.2, water: 0.05, served: ['a net of onions', '# nets of onions'] },
    model: 'onions',
    rests: STANDING,
    variations: [
      { look: 'good', detail: 'Net', cooks: true, goes: { nights: 12, to: 1 } },
      { look: 'rotten', detail: 'Rotten', off: true },
    ],
  },
  cheese: {
    name: 'Cheese',
    kind: 'supply',
    footprint: { cols: 2, rows: 2 },
    size: [0.106, 0.053, 0.106],
    weight: 0.45,
    use: { verb: 'Eat', food: 0.3, served: ['a round of cheese', '# rounds of cheese'] },
    model: 'cheese',
    variations: [
      { look: 'waxed', detail: 'Waxed' },
      { look: 'mouldy', detail: 'Mouldy', off: true },
    ],
  },
  meat: {
    name: 'Mince',
    kind: 'common',
    footprint: { cols: 2, rows: 3 },
    size: [0.174, 0.044, 0.23],
    weight: 0.5,
    model: 'meat',
    variations: [
      { look: 'mince', detail: 'Rotten', off: true },
      { look: 'sausages', name: 'Sausages', detail: 'Rotten', off: true },
      { look: 'chops', name: 'Pork chops', detail: 'Rotten', off: true },
    ],
  },
  leftovers: {
    name: 'Leftovers',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.165, 0.065, 0.165],
    weight: 0.5,
    model: 'leftovers',
    variations: [{ look: 'furry', detail: 'Mouldy', off: true }],
  },
  eggs: {
    name: 'Eggs',
    kind: 'supply',
    footprint: { cols: 2, rows: 2 },
    size: [0.1, 0.059, 0.152],
    weight: 0.4,
    use: { verb: 'Eat', food: 0.34, served: ['a box of eggs', '# boxes of eggs'] },
    model: 'eggs',
    variations: [
      { look: 'good', detail: 'In date', cooks: true, goes: { nights: 8, to: 1 } },
      { look: 'old', detail: 'Out of date', off: true },
    ],
  },
  jar: {
    name: 'Jam',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.063, 0.063, 0.09],
    weight: 0.6,
    use: { verb: 'Eat', food: 0.14, served: ['a jar of {detail} {name}', '# jars of {detail} {name}'] },
    model: 'jar',
    rests: STANDING,
    variations: [
      { look: 'strawberry', detail: 'Strawberry' },
      { look: 'marmalade', name: 'Marmalade' },
      { look: 'pickled', name: 'Pickled onions' },
      { look: 'honey', name: 'Honey' },
    ],
  },
} as const satisfies Record<string, ItemType>;

/** What somebody kept because they loved it, or meant to do something with. */
const FINDS = {
  mantelClock: {
    name: 'Mantel clock',
    kind: 'fun',
    footprint: { cols: 3, rows: 3 },
    size: [0.26, 0.118, 0.188],
    weight: 2.6,
    holds: { wind: { most: 192, new: 0 } },
    slots: [KEY],
    works: { does: 'tell', uses: { stuff: 'wind', each: 1 }, always: true },
    model: 'mantelClock',
    rests: STANDING,
    variations: [
      { look: 'mahogany', detail: 'Mahogany' },
      { look: 'slate', detail: 'Slate' },
    ],
  },
  alarmClock: {
    name: 'Alarm clock',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.099, 0.045, 0.145],
    weight: 0.4,
    model: 'alarmClock',
    rests: STANDING,
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'green', detail: 'Green' },
      { look: 'chrome', detail: 'Chrome' },
    ],
  },
  stuffedFox: {
    name: 'Stuffed fox',
    kind: 'fun',
    footprint: { cols: 3, rows: 5 },
    size: [0.237, 0.3, 0.381],
    weight: 3,
    model: 'stuffedFox',
    rests: STANDING,
    variations: [{ look: 'mabel', detail: 'Mabel' }],
  },
  stuffedOwl: {
    name: 'Stuffed owl',
    kind: 'fun',
    footprint: { cols: 2, rows: 4 },
    size: [0.166, 0.166, 0.332],
    weight: 1.4,
    model: 'stuffedOwl',
    rests: STANDING,
    variations: [{ look: 'tawny', detail: 'Tawny' }],
  },
  rabbit: {
    name: 'Toy rabbit',
    kind: 'fun',
    footprint: { cols: 3, rows: 4 },
    size: [0.192, 0.151, 0.343],
    weight: 0.3,
    model: 'rabbit',
    rests: STANDING,
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'grey', detail: 'Grey' },
      { look: 'brown', detail: 'Brown' },
    ],
  },
  birdcage: {
    name: 'Birdcage',
    kind: 'fun',
    footprint: { cols: 4, rows: 5 },
    size: [0.28, 0.324, 0.438],
    weight: 2.2,
    model: 'birdcage',
    rests: STANDING,
    variations: [{ look: 'brass', detail: 'Brass' }],
  },
  jerrycan: {
    name: 'Jerrycan',
    kind: 'supply',
    footprint: { cols: 4, rows: 5 },
    size: [0.3, 0.158, 0.377],
    weight: 2,
    holds: { fuel: { most: 10, new: 10, weighs: 0.85 } },
    model: 'jerrycan',
    rests: STANDING,
    variations: [{ look: 'green' }],
  },
  wateringCan: {
    name: 'Watering can',
    kind: 'fun',
    footprint: { cols: 5, rows: 3 },
    size: [0.402, 0.18, 0.246],
    weight: 1.1,
    holds: { water: { most: 18, new: 0, weighs: CUP } },
    open: 0.022,
    model: 'wateringCan',
    rests: STANDING,
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'steel', detail: 'Galvanised' },
    ],
  },
  seeds: {
    name: 'Seeds',
    kind: 'fun',
    footprint: { cols: 1, rows: 2 },
    size: [0.086, 0.006, 0.122],
    weight: 0.03,
    model: 'seeds',
    variations: [
      { look: 'marrow', detail: 'Marrow' },
      { look: 'peas', detail: 'Sweet peas' },
      { look: 'beans', detail: 'Runner beans' },
      { look: 'poppies', detail: 'Poppies' },
      { look: 'sunflowers', detail: 'Sunflowers' },
      { look: 'nasturtiums', detail: 'Nasturtiums' },
      { look: 'basil', detail: 'Basil' },
      { look: 'spider', detail: 'Spider plant' },
    ],
  },
  guitar: {
    name: 'Guitar',
    kind: 'fun',
    footprint: { cols: 5, rows: 11 },
    size: [0.364, 0.107, 0.96],
    byHand: true,
    weight: 2,
    instrument: true,
    model: 'guitar',
    rests: [{ turn: [0, 0, 0] }, { turn: [78, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [
      { look: 'pale', detail: 'Spruce' },
      { look: 'dark', detail: 'Mahogany' },
    ],
  },
  divingHelmet: {
    name: 'Diving helmet',
    kind: 'fun',
    footprint: { cols: 4, rows: 4 },
    size: [0.352, 0.364, 0.352],
    weight: 16,
    model: 'divingHelmet',
    rests: STANDING,
    variations: [{ look: 'copper', detail: 'Copper' }],
    wear: { on: 'head', says: 'Much tougher. Much louder', harm: WEAR.helmet, steps: WEAR.clanking },
  },
  flippers: {
    name: 'Flippers',
    kind: 'fun',
    footprint: { cols: 3, rows: 5 },
    size: [0.236, 0.078, 0.44],
    weight: 1.4,
    model: 'flippers',
    variations: [
      { look: 'black', detail: 'Black' },
      { look: 'blue', detail: 'Blue' },
    ],
    wear: { on: 'feet', says: 'Louder', steps: WEAR.flapping },
  },
  binoculars: {
    name: 'Binoculars',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.174, 0.056, 0.177],
    weight: 0.8,
    model: 'binoculars',
    variations: [{ look: 'black', detail: '8 × 40' }],
  },
  topHat: {
    name: 'Top hat',
    kind: 'fun',
    footprint: { cols: 4, rows: 4 },
    size: [0.284, 0.155, 0.284],
    weight: 0.3,
    model: 'topHat',
    hangs: [90, 0, 0],
    rests: [{ turn: [0, 0, 0] }, { turn: [180, 0, 0] }],
    variations: [{ look: 'silk', detail: 'Silk' }],
    wear: { on: 'head' },
  },
  cards: {
    name: 'Playing cards',
    kind: 'fun',
    footprint: { cols: 1, rows: 1 },
    size: [0.064, 0.017, 0.089],
    weight: 0.1,
    model: 'cards',
    pastime: 'solitaire',
    variations: [
      { look: 'red', detail: 'Red backs', often: 7 },
      { look: 'blue', detail: 'Blue backs', often: 7 },
      { look: 'deep', detail: 'Deep Sea' },
      { look: 'seaside', detail: 'Cockle Bay' },
      { look: 'orbit', detail: 'Outer Space' },
      { look: 'midnight', detail: 'Midnight' },
      { look: 'veg', detail: 'Prize Vegetables' },
      { look: 'cats', detail: 'Fancy Cats' },
      { look: 'heavens', detail: 'Sun and Moon' },
      { look: 'brewery', detail: 'Hop Pole Brewery' },
    ],
  },
  toyRobot: {
    name: 'Tin robot',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.151, 0.071, 0.215],
    weight: 0.35,
    model: 'toyRobot',
    rests: STANDING,
    variations: [
      { look: 'silver', detail: 'Silver' },
      { look: 'red', detail: 'Red' },
    ],
  },
  toyCar: {
    name: 'Model car',
    kind: 'fun',
    footprint: { cols: 1, rows: 2 },
    size: [0.067, 0.054, 0.158],
    weight: 0.25,
    model: 'toyCar',
    variations: [
      { look: 'red', detail: 'Red saloon' },
      { look: 'green', detail: 'Green saloon' },
      { look: 'blue', detail: 'Blue saloon' },
      { look: 'yellow', detail: 'Yellow saloon' },
    ],
  },
  locomotive: {
    name: 'Model locomotive',
    kind: 'fun',
    footprint: { cols: 1, rows: 3 },
    size: [0.054, 0.085, 0.226],
    weight: 0.35,
    model: 'locomotive',
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'maroon', detail: 'Maroon' },
    ],
  },
  track: {
    name: 'Model track',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.116, 0.013, 0.246],
    weight: 0.1,
    model: 'track',
    variations: [
      { look: 'straight', detail: 'Straight' },
      { look: 'curved', detail: 'Curved' },
    ],
  },
  telescope: {
    name: 'Telescope',
    kind: 'furniture',
    footprint: { cols: 3, rows: 6 },
    size: [0.564, 1.348, 0.758],
    weight: 7,
    model: 'telescope',
    onBack: true,
    variations: [{ look: 'brass', detail: 'Brass' }],
  },
  railway: {
    name: 'Model railway',
    kind: 'furniture',
    footprint: { cols: 5, rows: 3 },
    size: [1.18, 0.187, 0.74],
    weight: 11,
    model: 'railway',
    variations: [{ look: 'oval', detail: 'Oval' }],
  },
} as const satisfies Record<string, ItemType>;

/** What runs other things, what runs off them, and the bits that go missing. */
const MACHINES = {
  generator: {
    name: 'Generator',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.6, 0.47, 0.44],
    weight: 26,
    holds: { fuel: { most: 5, new: 0, weighs: 0.85 } },
    slots: [LEAD, LEAD],
    works: { does: 'power', verbs: ['Start', 'Stop'], gives: { power: 6, reach: 5 } },
    model: 'generator',
    variations: [{ look: 'red' }],
  },

  extensionLead: {
    name: 'Extension lead',
    kind: 'tool',
    footprint: { cols: 3, rows: 3 },
    size: [0.24, 0.13, 0.26],
    weight: 2.2,
    model: 'extensionLead',
    variations: [{ look: 'orange', detail: '5 metres' }],
  },

  fuse: {
    name: 'Fuse',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.019, 0.019, 0.07],
    weight: 0.02,
    model: 'fuse',
    variations: [{ look: 'glass', detail: '13 amp' }],
  },

  clockKey: {
    name: 'Clock key',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.044, 0.011, 0.072],
    weight: 0.03,
    model: 'clockKey',
    variations: [{ look: 'brass', detail: 'Brass' }],
  },

  arcade: {
    name: 'Arcade machine',
    kind: 'furniture',
    footprint: { cols: 3, rows: 7 },
    size: [0.68, 1.74, 0.78],
    weight: 88,
    slots: [{ takes: 'fuse', fit: 'Fit the fuse', out: 'Take out the fuse', needs: 'Needs a fuse' }],
    works: { does: 'play', verbs: SWITCH, draws: 3, burns: 0.3, games: ['lamplighter', 'moonpost'], shines: { colour: '#c9a2d8', strength: 7, reach: 4, forward: true } },
    model: 'arcade',
    onBack: true,
    backed: true,
    variations: [
      { look: 'lamplighter', detail: 'Lamplighter' },
      { look: 'moonpost', detail: 'Moon Post' },
    ],
  },

  console: {
    name: 'Games console',
    kind: 'fun',
    footprint: { cols: 4, rows: 3 },
    size: [0.31, 0.075, 0.23],
    weight: 1.5,
    slots: [
      { takes: 'controller', fit: 'Plug in the controller', out: 'Unplug the controller', needs: 'Needs a controller', at: 'pad' },
      { takes: 'cartridge', fit: 'Put in the game', out: 'Take out the game', needs: 'Needs a game', at: 'slot' },
    ],
    works: { does: 'play', verbs: SWITCH, draws: 1, burns: 0.05, beside: { type: 'television', near: 2.5, needs: 'Needs a television' } },
    model: 'console',
    variations: [
      { look: 'grey', detail: 'Grey' },
      { look: 'walnut', detail: 'Walnut' },
    ],
  },

  controller: {
    name: 'Controller',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.155, 0.045, 0.1],
    weight: 0.2,
    model: 'controller',
    variations: [
      { look: 'grey', detail: 'Grey' },
      { look: 'black', detail: 'Black' },
    ],
  },

  cartridge: {
    name: 'Game',
    kind: 'fun',
    footprint: { cols: 1, rows: 1 },
    size: [0.086, 0.019, 0.078],
    weight: 0.08,
    works: { does: 'play', games: ['steeple', 'bramble', 'longway', 'tideline', 'attic'] },
    model: 'cartridge',
    variations: [
      { look: 'steeple', name: 'Steeple', detail: 'Puzzle' },
      { look: 'bramble', name: 'Bramble', detail: 'Action' },
      { look: 'longway', name: 'Long Way Home', detail: 'Driving' },
      { look: 'tideline', name: 'Tideline', detail: 'Action' },
      { look: 'attic', name: 'Attic', detail: 'Puzzle' },
    ],
  },

  handheld: {
    name: 'Handheld console',
    kind: 'fun',
    footprint: { cols: 1, rows: 2 },
    size: [0.088, 0.031, 0.146],
    weight: 0.25,
    slots: [BATTERIES],
    works: { does: 'play', uses: { stuff: 'charge', each: 1 }, games: ['eel', 'eel'] },
    model: 'handheld',
    variations: [
      { look: 'grey', detail: 'Grey' },
      { look: 'plum', detail: 'Plum' },
    ],
  },

  espresso: {
    name: 'Espresso machine',
    kind: 'fun',
    footprint: { cols: 3, rows: 2 },
    size: [0.262, 0.31, 0.178],
    weight: 7,
    holds: { water: { most: 12, new: 0 }, beans: { most: 20, new: 0 } },
    works: { does: 'brew', draws: 3, beside: { type: 'mug', near: 2.5, needs: 'Needs a mug' } },
    model: 'espresso',
    variations: [
      { look: 'chrome', detail: 'Chrome' },
      { look: 'cream', detail: 'Cream' },
    ],
  },

  beans: {
    name: 'Coffee beans',
    kind: 'supply',
    footprint: { cols: 1, rows: 2 },
    size: [0.086, 0.06, 0.17],
    weight: 0.25,
    fills: { stuff: 'beans', amount: 10, fit: 'Add beans' },
    model: 'beans',
    rests: STANDING,
    variations: [{ look: 'dark', detail: 'Dark roast' }],
  },

  campingStove: {
    name: 'Camping stove',
    kind: 'fun',
    footprint: { cols: 3, rows: 2 },
    size: [0.262, 0.1, 0.176],
    weight: 1.5,
    slots: [{ takes: 'canister', fit: 'Fit the gas', out: 'Take out the gas', needs: 'Needs a gas canister', at: 'gas' }],
    works: { does: 'cook', strikes: 'Needs a match or a lighter' },
    model: 'campingStove',
    variations: [{ look: 'green', detail: 'One ring' }],
  },

  canister: {
    name: 'Gas canister',
    kind: 'supply',
    footprint: { cols: 1, rows: 2 },
    size: [0.068, 0.068, 0.172],
    weight: 0.35,
    holds: { gas: { most: 8, new: 8 } },
    model: 'canister',
    rests: STANDING,
    variations: [{ look: 'blue' }],
  },

  lantern: {
    name: 'Lantern',
    kind: 'fun',
    footprint: { cols: 2, rows: 3 },
    size: [0.145, 0.145, 0.25],
    weight: 0.9,
    slots: [BATTERIES],
    works: { does: 'light', verbs: SWITCH, uses: { stuff: 'charge', each: 0.5 }, shines: { colour: '#ffe2ae', strength: 10, reach: 7 } },
    model: 'lantern',
    rests: STANDING,
    variations: [
      { look: 'green', detail: 'Green' },
      { look: 'red', detail: 'Red' },
    ],
  },
} as const satisfies Record<string, ItemType>;

/** What makes a house somewhere to live, rather than somewhere to keep things. */
const EVERYDAY = {
  toothbrush: {
    name: 'Toothbrush',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.0124, 0.0145, 0.178],
    weight: 0.02,
    model: 'toothbrush',
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'blue', detail: 'Blue' },
      { look: 'green', detail: 'Green' },
      { look: 'yellow', detail: 'Yellow' },
    ],
  },
  toothpaste: {
    name: 'Toothpaste',
    kind: 'supply',
    footprint: { cols: 1, rows: 2 },
    size: [0.049, 0.034, 0.162],
    weight: 0.1,
    holds: { goes: { most: 12, new: 12 } },
    model: 'toothpaste',
    variations: [
      { look: 'mint', detail: 'Mint' },
      { look: 'clove', detail: 'Clove' },
    ],
  },
  soap: {
    name: 'Soap',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.058, 0.0245, 0.086],
    weight: 0.1,
    holds: { goes: { most: 10, new: 10 } },
    model: 'soap',
    variations: [
      { look: 'lavender', detail: 'Lavender' },
      { look: 'tar', detail: 'Coal tar' },
      { look: 'plain', detail: 'Plain' },
    ],
  },
  pillow: {
    name: 'Pillow',
    kind: 'common',
    footprint: { cols: 6, rows: 4 },
    size: [0.5, 0.124, 0.33],
    weight: 0.7,
    model: 'pillow',
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'stripe', detail: 'Striped' },
      { look: 'rose', detail: 'Roses' },
    ],
  },
  blanket: {
    name: 'Blanket',
    kind: 'common',
    footprint: { cols: 4, rows: 3 },
    size: [0.84, 0.014, 1.04],
    weight: 1.3,
    model: 'blanket',
    cloth: { strips: sheet(0.84, 1.04), thickness: 0.014, drape: 1, crumple: 0.02 },
    variations: [
      { look: 'tartan', detail: 'Tartan' },
      { look: 'heather', detail: 'Heather' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  doormat: {
    name: 'Doormat',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.62, 0.022, 0.38],
    weight: 1.6,
    model: 'doormat',
    under: true,
    walkOn: true,
    variations: [
      { look: 'boots', detail: 'Wipe your boots' },
      { look: 'stripe', detail: 'Green stripes' },
    ],
  },
  bathMat: {
    name: 'Bath mat',
    kind: 'furniture',
    footprint: { cols: 3, rows: 2 },
    size: [0.72, 0.02, 0.46],
    weight: 0.8,
    model: 'bathMat',
    under: true,
    walkOn: true,
    variations: [
      { look: 'blue', detail: 'Blue' },
      { look: 'pink', detail: 'Pink' },
    ],
  },
  cigarettes: {
    name: 'Cigarettes',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.0566, 0.0235, 0.088],
    weight: 0.03,
    holds: { goes: { most: 20, new: 20 } },
    model: 'cigarettes',
    variations: [
      { look: 'kestrel', detail: 'Kestrel' },
      { look: 'harbour', detail: 'Old Harbour' },
      { look: 'vesper', detail: 'Vesper' },
    ],
  },
  matches: {
    name: 'Matches',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.0605, 0.0158, 0.039],
    weight: 0.02,
    holds: { goes: { most: 40, new: 40 } },
    model: 'matches',
    variations: [{ look: 'beacon', detail: 'Beacon' }],
  },
  lighter: {
    name: 'Lighter',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.0245, 0.0118, 0.0785],
    weight: 0.03,
    holds: { goes: { most: 90, new: 90 } },
    model: 'lighter',
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'blue', detail: 'Blue' },
      { look: 'brass', detail: 'Brass' },
    ],
  },
  ashtray: {
    name: 'Ashtray',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.134, 0.036, 0.134],
    weight: 0.4,
    model: 'ashtray',
    variations: [
      { look: 'glass', detail: 'Glass' },
      { look: 'amber', detail: 'Amber' },
      { look: 'pub', detail: 'The Plough' },
    ],
  },
  film: {
    name: 'Film',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.127, 0.014, 0.178],
    weight: 0.1,
    model: 'film',
    rests: [{ turn: [0, 0, 0] }, { turn: [90, 0, 0] }, { turn: [90, 90, 0], label: 'Spine out' }],
    variations: [
      { look: 'ferry', name: 'The Last Ferry', detail: 'Thriller' },
      { look: 'teeth', name: 'Something in the Thatch', detail: 'Horror' },
      { look: 'aunt', name: 'Auntie’s Been Arrested', detail: 'Comedy' },
      { look: 'letters', name: 'Yours, Eventually', detail: 'Romance' },
      { look: 'orbit', name: 'Saturn by Sunday', detail: 'Science fiction' },
      { look: 'gold', name: 'Dead Man’s Creek', detail: 'Western' },
      { look: 'bridge', name: 'Hold the Bridge', detail: 'War' },
      { look: 'otters', name: 'A Year with Otters', detail: 'Nature' },
    ],
  },
  filmPlayer: {
    name: 'DVD player',
    kind: 'fun',
    footprint: { cols: 4, rows: 3 },
    size: [0.345, 0.05, 0.27],
    weight: 2,
    slots: [{ takes: 'film', or: 'boxSet', fit: 'Put in the film', out: 'Take out the film', needs: 'Needs a film', at: 'tray' }],
    works: { does: 'show', verbs: ['Play', 'Stop'], draws: 1, burns: 0.04, beside: { type: 'television', near: 2.5, needs: 'Needs a television' } },
    model: 'filmPlayer',
    variations: [{ look: 'silver', detail: 'Silver' }],
  },
  lessonBook: {
    name: 'Lessons',
    kind: 'fun',
    footprint: { cols: 3, rows: 3 },
    size: [0.188, 0.01, 0.25],
    weight: 0.3,
    model: 'lessonBook',
    rests: [{ turn: [0, 0, 0] }, { turn: [82, 0, 0] }],
    variations: [
      { look: 'guitar-beginner', name: 'Beginner’s Guitar', detail: 'Lessons' },
      { look: 'guitar-intermediate', name: 'Intermediate Guitar', detail: 'Lessons' },
      { look: 'guitar-advanced', name: 'Advanced Guitar', detail: 'Lessons' },
      { look: 'keyboard-beginner', name: 'Beginner’s Keyboard', detail: 'Lessons' },
      { look: 'keyboard-intermediate', name: 'Intermediate Keyboard', detail: 'Lessons' },
      { look: 'keyboard-advanced', name: 'Advanced Keyboard', detail: 'Lessons' },
      { look: 'violin-beginner', name: 'Beginner’s Violin', detail: 'Lessons' },
      { look: 'violin-intermediate', name: 'Intermediate Violin', detail: 'Lessons' },
      { look: 'violin-advanced', name: 'Advanced Violin', detail: 'Lessons' },
    ],
  },
  keyboard: {
    name: 'Keyboard',
    kind: 'fun',
    footprint: { cols: 9, rows: 3 },
    size: [0.78, 0.055, 0.245],
    byHand: true,
    weight: 4,
    slots: [BATTERIES],
    works: { does: 'tune', uses: { stuff: 'charge', each: 0.25 } },
    instrument: true,
    model: 'keyboard',
    variations: [{ look: 'black', detail: 'Black' }],
  },
  violin: {
    name: 'Violin',
    kind: 'fun',
    footprint: { cols: 3, rows: 7 },
    size: [0.235, 0.065, 0.6],
    byHand: true,
    weight: 0.6,
    instrument: true,
    model: 'violin',
    rests: [{ turn: [0, 0, 0] }, { turn: [78, 0, 0] }],
    hangs: [90, 0, 0],
    variations: [
      { look: 'amber', detail: 'Amber' },
      { look: 'dark', detail: 'Dark' },
    ],
  },
  bucket: {
    name: 'Bucket',
    kind: 'common',
    footprint: { cols: 3, rows: 3 },
    size: [0.27, 0.25, 0.27],
    weight: 0.8,
    holds: { water: { most: 24, new: 0, weighs: CUP } },
    open: 0.05,
    handle: true,
    model: 'bucket',
    variations: [
      { look: 'steel', detail: 'Galvanised' },
      { look: 'blue', detail: 'Blue' },
      { look: 'black', detail: 'Black' },
    ],
  },
  washingUpBowl: {
    name: 'Washing-up bowl',
    kind: 'common',
    footprint: { cols: 4, rows: 3 },
    size: [0.313, 0.117, 0.27],
    weight: 0.4,
    holds: { water: { most: 18, new: 0, weighs: CUP } },
    open: 0.07,
    model: 'washingUpBowl',
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'cream', detail: 'Cream' },
    ],
  },
  glass: {
    name: 'Glass',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.07, 0.1, 0.07],
    weight: 0.25,
    holds: { water: { most: 2, new: 0, weighs: CUP } },
    open: 0.0035,
    model: 'glass',
    variations: [{ look: 'tumbler' }, { look: 'pint', detail: 'Pint' }],
  },
  milkBottle: {
    name: 'Milk bottle',
    kind: 'common',
    footprint: { cols: 1, rows: 3 },
    size: [0.073, 0.073, 0.216],
    weight: 0.35,
    holds: { water: { most: 4, new: 0, weighs: CUP } },
    model: 'milkBottle',
    rests: STANDING,
    variations: [{ look: 'pint' }],
  },
  carton: {
    name: 'Carton',
    kind: 'common',
    footprint: { cols: 1, rows: 3 },
    size: [0.07, 0.07, 0.188],
    weight: 0.05,
    holds: { water: { most: 6, new: 0, weighs: CUP } },
    model: 'longLife',
    rests: STANDING,
    variations: [{ look: 'carton' }],
  },
  waterButt: {
    name: 'Water butt',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.582, 0.875, 0.628],
    weight: 9,
    holds: { water: { most: 150, new: 0, weighs: CUP } },
    open: 0.24,
    model: 'waterButt',
    variations: [{ look: 'green', detail: 'Green' }],
  },
  tinBath: {
    name: 'Tin bath',
    kind: 'furniture',
    footprint: { cols: 5, rows: 3 },
    size: [1.14, 0.29, 0.56],
    weight: 7,
    holds: { water: { most: 90, new: 0, weighs: CUP } },
    open: 0.45,
    handle: true,
    model: 'tinBath',
    variations: [{ look: 'zinc' }],
  },
} as const satisfies Record<string, ItemType>;

/** Something with sleeves: this long from its collar to its hem, and wider or narrower than a jumper. `arm` is how much of each sleeve there is. */
function garment(long: number, wide = 1, arm = 6): readonly Strip[] {
  const [body, ...sleeves] = DRAWER_THINGS.jumper.cloth.strips as readonly Strip[];
  const [top, was] = [-0.185, 0.365];
  const line = body!.line.map(([x, z], i) => [x, i < 4 ? z : top + long] as const);
  return [
    { ...body!, line, half: body!.half.map((half, i) => (i < 2 ? half : half * wide)) },
    ...sleeves.map((sleeve) => ({
      ...sleeve,
      line: sleeve.line.slice(0, arm).map(([x, z]) => [x + Math.sign(x) * 0.134 * (wide - 1), z] as const),
      half: sleeve.half.slice(0, arm).map((half) => half * (arm < 6 ? 1.06 : wide)),
      sewn: { ...sleeve.sewn!, from: (sleeve.sewn!.from * was) / long, to: (sleeve.sewn!.to * was) / long },
    })),
  ];
}

/** What a pair of pockets or something round your waist adds to what you can carry. */
const COAT_POCKETS = [{ key: 'coatLeft', cols: 1, rows: 2 }, { key: 'coatRight', cols: 1, rows: 2 }] as const;

const LEG = {
  line: [[-0.05, -0.25], [-0.058, -0.2], [-0.067, -0.12], [-0.069, -0.05], [-0.08, 0.1], [-0.09, 0.25]],
  half: [0.05, 0.058, 0.067, 0.069, 0.058, 0.05],
  patch: [0, 0.5],
} as const satisfies Strip;

/** Things to wear. Most of them only look nice. */
const CLOTHES = {
  tShirt: {
    name: 'T-shirt',
    kind: 'common',
    footprint: { cols: 2, rows: 1 },
    size: [0.4, 0.004, 0.35],
    weight: 0.15,
    model: 'tShirt',
    cloth: { strips: garment(0.35, 1, 3), thickness: 0.004, drape: 1.1, crumple: 0.014 },
    hangs: [0, 0, 0],
    variations: [
      { look: 'wasps', detail: 'Kettle of Wasps' },
      { look: 'pier', detail: 'Saltholme Pier' },
      { look: 'moth', detail: 'Moth' },
      { look: 'patrol', detail: 'Fathom Patrol' },
      { look: 'breton', detail: 'Blue stripes' },
      { look: 'sunrise', detail: 'Sunrise' },
      { look: 'snail', detail: 'Snail racing' },
      { look: 'white', detail: 'White' },
      { look: 'magnets', detail: 'Wet Magnets' },
      { look: 'gravel', detail: 'I Love Gravel' },
      { look: 'dye', detail: 'Tie-dye' },
      { look: 'crab', detail: 'Crab' },
      { look: 'quiz', detail: 'Pub quiz' },
      { look: 'bones', detail: 'Skeleton' },
    ],
    wear: { on: 'top', tears: WEAR.tears.thin },
  },
  leatherJacket: {
    name: 'Leather jacket',
    kind: 'tool',
    footprint: { cols: 3, rows: 2 },
    size: [0.49, 0.013, 0.36],
    weight: 2,
    model: 'leatherJacket',
    cloth: { strips: garment(0.36, 1.08), thickness: 0.013, drape: 0.7, crumple: 0.014 },
    hangs: [0, 0, 0],
    variations: [{ look: 'black', detail: 'Black' }, { look: 'brown', detail: 'Brown' }, { look: 'red', detail: 'Red' }],
    wear: { on: 'top', says: 'Tougher', harm: WEAR.leather, tears: WEAR.tears.leather },
  },
  coat: {
    name: 'Coat',
    kind: 'tool',
    footprint: { cols: 3, rows: 2 },
    size: [0.5, 0.013, 0.47],
    weight: 1.6,
    model: 'coat',
    cloth: { strips: garment(0.47, 1.1), thickness: 0.013, drape: 0.8, crumple: 0.014 },
    hangs: [0, 0, 0],
    variations: [{ look: 'wax', detail: 'Waxed' }, { look: 'duffel', detail: 'Duffel' }, { look: 'mac', detail: 'Yellow' }],
    wear: { on: 'top', says: 'Holds 4 small things', tears: WEAR.tears.thick, pockets: COAT_POCKETS },
  },
  trousers: {
    name: 'Trousers',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.27, 0.008, 0.5],
    weight: 0.6,
    model: 'trousers',
    cloth: {
      strips: [LEG, { ...LEG, line: LEG.line.map(([x, z]) => [-x, z] as const), patch: [0.5, 1], beside: 0.4 }],
      thickness: 0.008,
      drape: 0.95,
      crumple: 0.013,
    },
    hangs: [0, 0, 0],
    variations: [
      { look: 'charcoal', detail: 'Grey' },
      { look: 'jeans', name: 'Jeans' },
      { look: 'cords', detail: 'Rust corduroy' },
      { look: 'pyjamas', detail: 'Tartan pyjamas' },
      { look: 'pinstripe', detail: 'Pinstripe' },
      { look: 'dungarees', detail: 'Green, patched' },
    ],
    wear: { on: 'legs' },
  },
  slippers: {
    name: 'Slippers',
    kind: 'tool',
    footprint: { cols: 2, rows: 3 },
    size: [0.178, 0.075, 0.262],
    weight: 0.3,
    model: 'slippers',
    variations: [{ look: 'tartan', detail: 'Tartan' }, { look: 'pink', detail: 'Pink' }, { look: 'bear', detail: 'Bear feet' }],
    wear: { on: 'feet', says: 'Quieter', steps: WEAR.slippers },
  },
  runningShoes: {
    name: 'Running shoes',
    kind: 'tool',
    footprint: { cols: 3, rows: 4 },
    size: [0.19, 0.1, 0.285],
    weight: 0.6,
    model: 'runningShoes',
    variations: [{ look: 'red', detail: 'Red' }, { look: 'blue', detail: 'Blue' }, { look: 'yellow', detail: 'Yellow' }],
    wear: { on: 'feet', says: 'Runs further', running: WEAR.runners },
  },
  woollyHat: {
    name: 'Woolly hat',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.178, 0.2, 0.178],
    weight: 0.12,
    model: 'woollyHat',
    variations: [{ look: 'red', detail: 'Red and white' }, { look: 'mustard', detail: 'Mustard' }, { look: 'green', detail: 'Green stripes' }],
    wear: { on: 'head' },
  },
  flatCap: {
    name: 'Flat cap',
    kind: 'common',
    footprint: { cols: 3, rows: 3 },
    size: [0.21, 0.085, 0.27],
    weight: 0.15,
    model: 'flatCap',
    hangs: [90, 0, 0],
    variations: [{ look: 'tweed', detail: 'Tweed' }, { look: 'navy', detail: 'Blue' }],
    wear: { on: 'head' },
  },
  toolBelt: {
    name: 'Tool belt',
    kind: 'tool',
    footprint: { cols: 3, rows: 2 },
    size: [0.27, 0.075, 0.17],
    weight: 0.8,
    model: 'toolBelt',
    variations: [{ look: 'tan', detail: 'Tan' }, { look: 'black', detail: 'Black' }],
    wear: { on: 'waist', says: 'Holds a weapon', pockets: [{ key: 'waist', cols: 5, rows: 1, only: 'weapon' }] },
  },
  bumBag: {
    name: 'Bum bag',
    kind: 'tool',
    footprint: { cols: 3, rows: 2 },
    size: [0.27, 0.09, 0.17],
    weight: 0.25,
    model: 'bumBag',
    variations: [{ look: 'purple', detail: 'Purple and teal' }, { look: 'orange', detail: 'Orange' }, { look: 'flowers', detail: 'Flowers' }],
    wear: { on: 'waist', says: 'Holds 6 small things', pockets: [{ key: 'waist', cols: 3, rows: 2 }] },
  },
} as const satisfies Record<string, ItemType>;

/** Bags. You wear one at a time, and the rest are somewhere to keep things. */
const LUGGAGE = {
  rucksack: {
    name: 'Small rucksack',
    kind: 'furniture',
    footprint: { cols: 2, rows: 1 },
    size: [0.36, 0.44, 0.24],
    weight: 0.7,
    handle: true,
    model: 'rucksack',
    drawers: 1,
    hangs: [0, 0, 0],
    variations: [{ look: 'olive', detail: 'Green' }, { look: 'blue', detail: 'Blue' }, { look: 'red', detail: 'Red' }],
    wear: { on: 'bag', holds: BAGS.rucksack },
  },
  schoolBag: {
    name: 'School bag',
    kind: 'furniture',
    footprint: { cols: 2, rows: 1 },
    size: [0.37, 0.44, 0.24],
    weight: 0.8,
    handle: true,
    model: 'schoolBag',
    drawers: 1,
    hangs: [0, 0, 0],
    variations: [{ look: 'rocket', detail: 'Rockets' }, { look: 'navy', detail: 'Blue' }, { look: 'frogs', detail: 'Frogs' }],
    wear: { on: 'bag', holds: BAGS.schoolBag },
  },
  holdall: {
    name: 'Holdall',
    kind: 'furniture',
    footprint: { cols: 3, rows: 1 },
    size: [0.66, 0.3, 0.3],
    weight: 1,
    handle: true,
    model: 'holdall',
    drawers: 1,
    variations: [{ look: 'teal', detail: 'Teal' }, { look: 'maroon', detail: 'Maroon' }, { look: 'black', detail: 'Black' }],
    wear: { on: 'bag', holds: BAGS.holdall },
  },
  hikingRucksack: {
    name: 'Hiking rucksack',
    kind: 'furniture',
    footprint: { cols: 2, rows: 1 },
    size: [0.44, 0.66, 0.32],
    weight: 1.8,
    handle: true,
    model: 'hikingRucksack',
    drawers: 1,
    hangs: [0, 0, 0],
    variations: [{ look: 'orange', detail: 'Orange' }, { look: 'forest', detail: 'Green' }, { look: 'purple', detail: 'Purple' }],
    wear: { on: 'bag', holds: BAGS.hikingRucksack },
  },
  bigRucksack: {
    name: 'Travelling rucksack',
    kind: 'furniture',
    footprint: { cols: 2, rows: 2 },
    size: [0.5, 0.78, 0.38],
    weight: 2.4,
    handle: true,
    model: 'bigRucksack',
    drawers: 1,
    variations: [{ look: 'red', detail: 'Red' }, { look: 'blue', detail: 'Blue' }],
    wear: { on: 'bag', holds: BAGS.bigRucksack },
  },
} as const satisfies Record<string, ItemType>;

export const CATALOGUE = { ...DRAWER_THINGS, ...HOUSEHOLD, ...ORNAMENTS, ...FURNITURE, ...FRESH, ...FINDS, ...MACHINES, ...EVERYDAY, ...CLOTHES, ...LUGGAGE, ...TOYS, ...CURIOS, ...FITTINGS, ...SPORT, ...INDUSTRY };
export type TypeKey = keyof typeof CATALOGUE;
export const TYPE_KEYS = Object.keys(CATALOGUE) as TypeKey[];
export const DRAWER_KEYS = Object.keys(DRAWER_THINGS) as (keyof typeof DRAWER_THINGS)[];

export const typeOf = (key: TypeKey): ItemType => CATALOGUE[key];

/** What using this one up would do for you. Nothing, if it's gone off. */
export function useOf({ type, variation, level }: { readonly type: TypeKey; readonly variation: number; readonly level?: Readonly<Partial<Record<Stuff, number>>> | undefined }): Use | null {
  const { variations, use, holds, works } = typeOf(type);
  if (variations[variation]?.off) return null;
  if (!holds?.water || works) return use ?? null;
  // However much is in it. Nobody has to drink all of that.
  const cups = level?.water ?? holds.water.new;
  return cups > 0.05 ? { verb: 'Drink', water: cups * LIFE.cup } : null;
}

/** Furniture is never packed, even if the squares would fit. */
export const packable = (key: TypeKey): boolean => typeOf(key).kind !== 'furniture' && !typeOf(key).byHand;

const AS_MADE: readonly Rest[] = [{ turn: [0, 0, 0] }];
export const restsOf = (key: TypeKey): readonly Rest[] => typeOf(key).rests ?? AS_MADE;

/** Things can squash up by this share of a square. */
const SQUEEZE = 0.12;
const inVehicle = new Map<TypeKey, Footprint>();
const ARMS = new Map<TypeKey, Footprint>();

/**
 * The squares something takes up. Backpack squares are 9 cm and a vehicle's are 25, so small things
 * take as many of those as their real size needs. Furniture's squares are always a vehicle's.
 */
export function footprintOf(key: TypeKey, worn: boolean): Footprint {
  const { footprint, kind, size, weapon } = typeOf(key);
  if (worn && weapon) return ARMS.get(key) ?? (ARMS.set(key, { ...footprint, weapon: true }), ARMS.get(key)!);
  if (worn || kind === 'furniture') return footprint;
  let small = inVehicle.get(key);
  if (!small) {
    const need = (metres: number, most: number) => Math.min(Math.max(Math.ceil(metres / VAN_SQUARE - SQUEEZE), 1), most);
    // Cloth goes folded.
    const [wide, , long] = typeOf(key).cloth ? [footprint.cols * DRAWER.square, 0, footprint.rows * DRAWER.square] : size;
    small = { cols: need(wide, footprint.cols), rows: need(long, footprint.rows) };
    inVehicle.set(key, small);
  }
  return small;
}

/** Which piece of what a flat box is: `of` is the furniture, and boxes of the same kind are all alike. */
export type Part = { readonly of: TypeKey; readonly variation: number; readonly n: number; readonly count: number };

/** What to call one particular item. */
export function nameOf(key: TypeKey, variation: number, part?: Part): { name: string; detail: string } {
  if (part) {
    const { name, detail } = nameOf(part.of, part.variation);
    return { name: `Boxed ${name.toLowerCase()}`, detail: [detail, part.count > 1 && `${part.n} of ${part.count}`].filter(Boolean).join(', ') };
  }
  const type = typeOf(key);
  const own = type.variations[variation];
  return { name: own?.name ?? type.name, detail: own?.detail ?? '' };
}
