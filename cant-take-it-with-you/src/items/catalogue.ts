/**
 * Every kind of item, as data. Adding one means adding an entry here and a model
 * in src/art; no game code should need to know about it.
 */

export type Kind = 'supply' | 'tool' | 'fun' | 'common';
export type Footprint = { readonly cols: number; readonly rows: number };

/** A variation can rename or redescribe the item; otherwise it only changes how it looks. */
export type Variation = { readonly look: string; readonly name?: string; readonly description?: string };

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
  readonly description: string;
  readonly kind: Kind;
  readonly footprint: Footprint;
  /** Width, height and length in metres as it lies in a drawer. */
  readonly size: readonly [width: number, height: number, length: number];
  readonly model: string;
  readonly cloth?: Cloth;
  readonly variations: readonly Variation[];
};

const sheet = (width: number, length: number): readonly Strip[] => [
  {
    line: [
      [0, -length / 2],
      [0, length / 2],
    ],
    half: [width / 2, width / 2],
  },
];

export const CATALOGUE = {
  sock: {
    name: 'Sock',
    description: 'One of a pair. The other may be in here somewhere.',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.17, 0.006, 0.25],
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
    variations: [{ look: 'grey' }, { look: 'navy' }, { look: 'stripe' }, { look: 'oatmeal' }],
  },
  teaTowel: {
    name: 'Tea towel',
    description: 'Washed thin. It still dries a plate.',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.27, 0.003, 0.36],
    model: 'teaTowel',
    cloth: { strips: sheet(0.27, 0.36), thickness: 0.003, drape: 1.1, crumple: 0.018 },
    variations: [
      { look: 'check' },
      { look: 'stripe' },
      { look: 'lighthouse', description: 'A present from the coast, never used.' },
    ],
  },
  letter: {
    name: 'Letter',
    description: 'Addressed by hand. Opened once and put back.',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.15, 0.002, 0.108],
    model: 'letter',
    cloth: { strips: sheet(0.15, 0.108), thickness: 0.002, drape: 0.35, crumple: 0.0015 },
    variations: [
      { look: 'letter' },
      { look: 'bill', name: 'Bill', description: 'Gas and electricity. Due on the first of the month.' },
      { look: 'postcard', name: 'Postcard', description: 'The weather was good and the food was fine.' },
    ],
  },
  jumper: {
    name: 'Jumper',
    description: 'Hand-knitted, and a little long in the arms.',
    kind: 'common',
    footprint: { cols: 2, rows: 2 },
    size: [0.46, 0.009, 0.36],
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
    variations: [{ look: 'fairisle' }, { look: 'navy' }, { look: 'mustard' }],
  },
  newspaper: {
    name: 'Newspaper',
    description: 'The last one delivered. The crossword is half done.',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.25, 0.004, 0.33],
    model: 'newspaper',
    cloth: { strips: sheet(0.25, 0.33), thickness: 0.004, drape: 0.45, crumple: 0.004 },
    variations: [{ look: 'front' }],
  },
  cutlery: {
    name: 'Fork',
    description: 'Stainless steel, from a set of six.',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.024, 0.012, 0.17],
    model: 'cutlery',
    variations: [
      { look: 'fork' },
      { look: 'spoon', name: 'Spoon', description: 'A dessert spoon, worn smooth on one side.' },
      { look: 'knife', name: 'Table knife', description: 'Good for butter and not much else.' },
    ],
  },
  charger: {
    name: 'Phone charger',
    description: 'Fits most phones. There is nothing to plug it into.',
    kind: 'common',
    footprint: { cols: 1, rows: 1 },
    size: [0.082, 0.03, 0.082],
    model: 'charger',
    variations: [{ look: 'white' }, { look: 'black' }],
  },
  glasses: {
    name: 'Reading glasses',
    description: 'One arm has been mended with tape.',
    kind: 'common',
    footprint: { cols: 1, rows: 2 },
    size: [0.052, 0.022, 0.135],
    model: 'glasses',
    variations: [{ look: 'tortoiseshell' }, { look: 'black' }],
  },
  tin: {
    name: 'Tin of peaches',
    description: 'Halves in light syrup. Enough for two.',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.074, 0.074, 0.082],
    model: 'tin',
    variations: [
      { look: 'peaches' },
      { look: 'tomatoes', name: 'Tin of tomatoes', description: 'Plum tomatoes. Better hot, but fine cold.' },
      { look: 'rice', name: 'Tin of rice pudding', description: 'A small tin. Someone was saving it.' },
    ],
  },
  batteries: {
    name: 'Batteries',
    description: 'Four AA, still in the wrapper.',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.062, 0.017, 0.074],
    model: 'batteries',
    variations: [{ look: 'aa' }],
  },
  bandage: {
    name: 'Bandage',
    description: 'Clean, and long enough for a leg.',
    kind: 'supply',
    footprint: { cols: 1, rows: 1 },
    size: [0.048, 0.048, 0.076],
    model: 'bandage',
    variations: [{ look: 'crepe' }],
  },
  tinOpener: {
    name: 'Tin opener',
    description: 'Stiff, but it turns.',
    kind: 'tool',
    footprint: { cols: 1, rows: 2 },
    size: [0.056, 0.036, 0.168],
    model: 'tinOpener',
    variations: [{ look: 'green' }, { look: 'red' }],
  },
  crowbar: {
    name: 'Crowbar',
    description: 'Opens most doors with less noise than a shoulder.',
    kind: 'tool',
    footprint: { cols: 1, rows: 4 },
    size: [0.07, 0.02, 0.345],
    model: 'crowbar',
    variations: [{ look: 'blue' }],
  },
  figure: {
    name: 'Toy diver',
    description: 'A deep-sea explorer, eight centimetres tall. There is a 4 stamped on one boot.',
    kind: 'fun',
    footprint: { cols: 1, rows: 1 },
    size: [0.056, 0.026, 0.084],
    model: 'figure',
    variations: [
      { look: 'orange' },
      { look: 'yellow', description: 'A deep-sea explorer with a lamp. There is a 9 stamped on one boot.' },
    ],
  },
  photo: {
    name: 'Wedding photo',
    description: 'A couple outside a church, squinting into the sun.',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.138, 0.016, 0.172],
    model: 'photo',
    variations: [{ look: 'church' }],
  },
  bear: {
    name: 'Teddy bear',
    description: 'One ear has been sewn back on.',
    kind: 'fun',
    footprint: { cols: 2, rows: 2 },
    size: [0.166, 0.075, 0.172],
    model: 'bear',
    variations: [{ look: 'honey' }, { look: 'brown' }],
  },
} as const satisfies Record<string, ItemType>;

export type TypeKey = keyof typeof CATALOGUE;
export const TYPE_KEYS = Object.keys(CATALOGUE) as TypeKey[];

export const typeOf = (key: TypeKey): ItemType => CATALOGUE[key];

/** What to call one particular item. */
export function describe(key: TypeKey, variation: number): { name: string; description: string } {
  const type = typeOf(key);
  const own = type.variations[variation];
  return { name: own?.name ?? type.name, description: own?.description ?? type.description };
}
