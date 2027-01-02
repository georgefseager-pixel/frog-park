/** What shops and pubs are fitted out with. All of it can be carried off, if you've the time. */
import type { ItemType } from './catalogue';

const SWITCH = ['Switch on', 'Switch off'] as const;
const FUSE = { takes: 'fuse', fit: 'Fit the fuse', out: 'Take out the fuse', needs: 'Needs a fuse' } as const;

export const FITTINGS = {
  shopShelves: {
    name: 'Shop shelves',
    kind: 'furniture',
    footprint: { cols: 4, rows: 6 },
    size: [1, 1.5, 0.36],
    weight: 26,
    apart: { tool: 'screwdriver', boxes: 1 },
    model: 'shopShelves',
    onBack: true,
    backed: true,
    variations: [
      { look: 'white', detail: 'White' },
      { look: 'pine', detail: 'Pine' },
    ],
  },
  counter: {
    name: 'Counter',
    kind: 'furniture',
    footprint: { cols: 6, rows: 3 },
    size: [1.5, 0.98, 0.59],
    weight: 46,
    apart: { tool: 'screwdriver', boxes: 2 },
    wide: true,
    model: 'counter',
    variations: [
      { look: 'pine', detail: 'Pine' },
      { look: 'painted', detail: 'Painted' },
      { look: 'bar', name: 'Bar', detail: 'Mahogany' },
    ],
  },
  barStool: {
    name: 'Bar stool',
    kind: 'furniture',
    footprint: { cols: 2, rows: 2 },
    size: [0.42, 0.77, 0.42],
    weight: 6,
    model: 'barStool',
    variations: [
      { look: 'red', detail: 'Red' },
      { look: 'green', detail: 'Green' },
      { look: 'chrome', detail: 'Chrome' },
    ],
  },
  pubTable: {
    name: 'Pub table',
    kind: 'furniture',
    footprint: { cols: 3, rows: 3 },
    size: [0.72, 0.72, 0.72],
    weight: 17,
    model: 'pubTable',
    variations: [{ look: 'mahogany', detail: 'Mahogany' }],
  },
  dummy: {
    name: 'Dressmaker’s dummy',
    kind: 'furniture',
    footprint: { cols: 2, rows: 6 },
    size: [0.42, 1.56, 0.37],
    weight: 7,
    model: 'dummy',
    onBack: true,
    variations: [
      { look: 'linen', detail: 'Linen' },
      { look: 'red', detail: 'Red' },
    ],
  },
  aBoard: {
    name: 'Chalkboard',
    kind: 'furniture',
    footprint: { cols: 3, rows: 4 },
    size: [0.56, 0.9, 0.44],
    weight: 6,
    model: 'aBoard',
    onBack: true,
    variations: [
      { look: 'pie', detail: 'Pie' },
      { look: 'quiz', detail: 'Quiz night' },
      { look: 'soup', detail: 'Soup' },
    ],
  },
  jukebox: {
    name: 'Jukebox',
    kind: 'furniture',
    footprint: { cols: 4, rows: 6 },
    size: [0.82, 1.46, 0.56],
    weight: 84,
    slots: [FUSE],
    works: { does: 'music', verbs: ['Play', 'Stop'], draws: 2, burns: 0.3, shines: { colour: '#ffb060', strength: 6, reach: 4, forward: true } },
    model: 'jukebox',
    onBack: true,
    backed: true,
    variations: [
      { look: 'ruby', detail: 'Ruby' },
      { look: 'lagoon', detail: 'Lagoon' },
    ],
  },
  pinball: {
    name: 'Pinball machine',
    kind: 'furniture',
    footprint: { cols: 3, rows: 6 },
    size: [0.74, 1.64, 1.42],
    weight: 82,
    slots: [FUSE],
    works: { does: 'play', verbs: SWITCH, draws: 2, burns: 0.3, games: ['gullrock', 'nightschool'], shines: { colour: '#ffd8a0', strength: 5, reach: 3.5, forward: true } },
    model: 'pinball',
    backed: true,
    variations: [
      { look: 'gullrock', detail: 'Gull Rock' },
      { look: 'nightschool', detail: 'Night School' },
    ],
  },
} as const satisfies Record<string, ItemType>;
