// Everywhere a job can happen that isn't a street. Each one is made the same way as a street (data/blocks.js): three pieces,
// 20 tiles wide and 8 deep, stacked north to south, with the van outside the front at the bottom. The rules only know what's
// here. What it looks like is in view/places.js.
// ground: as on a street, and: m polished floor  i shop floor  c concrete  t tiles  f flagstones  k railway track  d decking  s gravel path  b soft play. w is anything you can't walk on: water, or a drop
// on: "in" or "at" or "on" it.  names: what it's called in each district it can turn up in.  weather: `in` is indoors.
// rim: how high whatever runs round the edge of the map is, for hiding behind. Nothing here means walls.
// from: the ground they can come in over at the edge of the map. Indoors they come in through holes instead: [x, z] at the edge.
// one: the pieces can't be turned round one at a time (the tracks have to meet up).  last: only ever the piece nearest the van
// nest, hold: where a clutch or the generator can go in that piece. Without one, it never does
const E = (x, zs, kind, look) => zs.map(z => ({ x, z, side: 'e', kind, ...(look && { look }) })), S = (z, xs, kind, look) => xs.map(x => ({ x, z, side: 's', kind, ...(look && { look }) }));
const all = (r, n = 8) => Array(n).fill(r), to = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k), but = (a, b, ...no) => to(a, b).filter(x => !no.includes(x));
const FRONT = (...open) => S(-1, but(0, 19, ...open), 'window', 'front');

// ---- a shopping arcade ----
const HALL = 'iiiiimmmmmmmmmmiiiii', PARTY = [...S(-1, [0, 2, 3, 4, 15, 16, 17, 19], 'wall'), ...S(7, [0, 2, 3, 4, 15, 16, 17, 19], 'wall')];
// ---- a railway station: two platforms, a train on one track or the other ----
const TRACKS = 'ffffffkkkkffffkkkkff', coach = x => [...E(x - 1, [0, 1, 3, 4, 5, 7], 'window', 'coach'), ...E(x + 3, [0, 1, 3, 4, 5, 7], 'window', 'coach'), ...S(-1, [x, x + 3], 'wall', 'coach'), ...S(7, [x, x + 3], 'wall', 'coach')];
const aboard = (x, r = TRACKS) => r.slice(0, x) + 'bbbb' + r.slice(x + 4);

export const PLACES = {
  arcade: {
    on: 'in', in: { bellwether: 3, lanes: 2 }, names: { bellwether: ['Bellwether Arcade', 'The Mercer Arcade'], lanes: ['Threadgold Arcade'] }, weather: ['in'],
    foot: { walls: FRONT(6, 7, 8, 9, 12, 13) },
    pieces: {
      shops: {
        ground: all(HALL), walls: [...E(4, [0, 7], 'wall'), ...E(4, [1, 2, 5, 6], 'window'), ...E(14, [0, 7], 'wall'), ...E(14, [1, 2, 5, 6], 'window'), ...PARTY],
        props: [['rail', 1, 1, 2, 1], ['rail', 1, 5, 2, 1], ['mannequin', 3, 2, 1, 1], ['mannequin', 3, 6, 1, 1], ['shelf', 16, 1, 1, 2], ['shelf', 18, 1, 1, 2], ['shelf', 17, 5, 1, 2], ['planter', 9, 1, 2, 1], ['sofa', 7, 5, 2, 1], ['sofa', 11, 5, 2, 1]],
        maybe: [['counter', 0, 3, 1, 2], ['kiosk', 9, 7, 1, 1], ['bins', 5, 0, 1, 1], ['display', 12, 2, 2, 1], ['counter', 19, 4, 1, 2], ['bins', 14, 7, 1, 1]],
        lamps: [[10, 2], [10, 6], [2.5, 4], [17.5, 4]], civ: [[0, 0], [19, 7], [15, 4]], box: [[0, 7], [19, 0]], nest: [9, 2], hold: [9, 5], hole: [[0, 6], [19, 3]],
      },
      court: {
        ground: all('m'.repeat(20)), props: [['fountain', 9, 3, 2, 2], ['planter', 6, 1, 2, 1], ['planter', 12, 1, 2, 1], ['planter', 6, 6, 2, 1], ['planter', 12, 6, 2, 1], ['palm', 4, 3, 1, 1], ['palm', 15, 4, 1, 1], ['pillar', 3, 0, 1, 1], ['pillar', 16, 0, 1, 1], ['pillar', 3, 7, 1, 1], ['pillar', 16, 7, 1, 1], ['sofa', 1, 3, 1, 1], ['sofa', 18, 4, 1, 1]],
        maybe: [['photobooth', 0, 1, 1, 1], ['display', 1, 6, 2, 1], ['display', 17, 1, 2, 1], ['bins', 7, 4, 1, 1], ['kiosk', 13, 3, 1, 1]],
        lamps: [[10, 4], [3, 4], [17, 4]], civ: [[0, 0], [19, 7], [1, 5]], box: [[0, 2], [19, 6]], hole: [[0, 4], [19, 2]],
      },
      escalators: {
        ground: all(HALL), walls: [...E(4, [0, 1, 7], 'wall'), ...E(4, [3, 4, 5], 'window'), ...E(14, [0, 6, 7], 'wall'), ...E(14, [2, 3, 4], 'window'), ...PARTY],
        props: [['escalator', 8, 1, 1, 4], ['escalator', 11, 1, 1, 4], ['pillar', 6, 6, 1, 1], ['pillar', 13, 6, 1, 1], ['display', 1, 2, 2, 1], ['display', 1, 5, 2, 1], ['mannequin', 3, 4, 1, 1], ['shelf', 16, 2, 1, 2], ['counter', 19, 4, 1, 2]],
        maybe: [['planter', 9, 6, 2, 1], ['sofa', 6, 2, 1, 1], ['sofa', 13, 3, 1, 1], ['rail', 17, 6, 2, 1], ['bins', 5, 7, 1, 1]],
        lamps: [[10, 1], [10, 6.4], [2.5, 4], [17.5, 4]], civ: [[0, 0], [18, 0], [0, 7]], box: [[0, 3], [19, 1]], hole: [[0, 1], [19, 7]],
      },
      food: {
        ground: all(HALL), walls: [...PARTY, ...E(14, [0, 7], 'wall'), ...E(14, [1, 2, 6], 'window')],
        props: [['counter', 2, 1, 1, 2], ['counter', 2, 5, 1, 2], ['diner', 6, 1, 1, 1], ['diner', 8, 3, 1, 1], ['diner', 11, 2, 1, 1], ['diner', 13, 4, 1, 1], ['diner', 7, 6, 1, 1], ['diner', 12, 6, 1, 1], ['counter', 17, 2, 1, 2], ['freezer', 19, 5, 1, 1], ['shelf', 0, 3, 1, 2]],
        maybe: [['diner', 10, 5, 1, 1], ['kiosk', 5, 4, 1, 1], ['diner', 4, 4, 1, 1], ['bins', 14, 0, 1, 1], ['planter', 9, 0, 2, 1]],
        lamps: [[10, 1.6], [10, 5.6], [2, 4], [17.5, 4]], civ: [[0, 0], [1, 7], [18, 6]], box: [[0, 7], [19, 0]], nest: [9, 2], hold: [9, 5], hole: [[0, 1], [19, 6]],
      },
      store: {
        ground: all('iiiiiiimmmmmmiiiiiii'), walls: [...S(-1, [0, 2, 3, 16, 17, 19], 'wall'), ...S(7, [0, 2, 3, 16, 17, 19], 'wall')],
        props: [['pillar', 6, 1, 1, 1], ['pillar', 13, 1, 1, 1], ['pillar', 6, 6, 1, 1], ['pillar', 13, 6, 1, 1], ['display', 2, 2, 2, 1], ['display', 2, 5, 2, 1], ['display', 16, 2, 2, 1], ['display', 16, 5, 2, 1], ['mannequin', 5, 3, 1, 1], ['mannequin', 14, 4, 1, 1], ['rail', 0, 4, 1, 1], ['shelf', 19, 2, 1, 2]],
        maybe: [['mannequin', 5, 5, 1, 1], ['mannequin', 14, 2, 1, 1], ['sofa', 9, 4, 2, 1], ['rail', 17, 7, 1, 1], ['bins', 7, 0, 1, 1]],
        lamps: [[10, 4], [3, 3.6], [17, 3.6]], civ: [[0, 0], [19, 7], [1, 6]], box: [[0, 6], [19, 1]], nest: [9, 2], hold: [9, 4], hole: [[0, 2], [19, 5]],
      },
    },
  },

  station: {
    on: 'at', in: { bellwether: 2, cinder: 2, linden: 1 }, names: { bellwether: ['Bellwether Terminus'], cinder: ['Cinder Row Station'], linden: ['Linden Park Station'] }, weather: ['in'], one: true, from: 'k',
    foot: { walls: FRONT(4, 5, 8, 9, 10, 12, 13) },
    pieces: {
      express: {
        ground: all(aboard(6)), walls: coach(6),
        props: [['seats', 6, 0, 1, 2], ['seats', 9, 0, 1, 2], ['seats', 6, 3, 1, 2], ['seats', 9, 4, 1, 2], ['bench', 2, 2, 1, 1], ['column', 4, 1, 1, 1], ['column', 4, 6, 1, 1], ['column', 12, 1, 1, 1], ['column', 12, 6, 1, 1], ['luggage', 11, 4, 1, 1], ['vending', 0, 4, 1, 1]],
        maybe: [['luggage', 2, 5, 1, 1], ['bench', 12, 3, 1, 1], ['crates', 15, 2, 1, 1], ['bins', 0, 1, 1, 1], ['luggage', 19, 5, 1, 1]],
        lamps: [[2.5, 2], [2.5, 6], [12, 4], [8, 2], [8, 6]], civ: [[7, 7], [1, 6], [13, 7]], box: [[0, 6], [19, 2]], hole: [[0, 3], [19, 4]],
      },
      local: {
        ground: all(aboard(14)), walls: coach(14),
        props: [['seats', 14, 0, 1, 2], ['seats', 17, 0, 1, 2], ['seats', 14, 4, 1, 2], ['seats', 17, 3, 1, 2], ['column', 4, 2, 1, 1], ['column', 4, 7, 1, 1], ['column', 11, 2, 1, 1], ['column', 11, 7, 1, 1], ['bench', 1, 3, 1, 1], ['trolley', 7, 3, 2, 1], ['bench', 12, 5, 1, 1], ['luggage', 2, 6, 1, 1]],
        maybe: [['luggage', 5, 4, 1, 1], ['pipes', 7, 6, 2, 1], ['vending', 0, 1, 1, 1], ['bins', 13, 1, 1, 1]],
        lamps: [[2.5, 3], [8, 5], [12, 4], [16, 2], [16, 6]], civ: [[15, 3], [0, 0], [11, 0]], box: [[0, 5], [19, 6]], hold: [8, 4], hole: [[0, 6], [19, 1]],
      },
      bridge: {   // a footbridge across, with its steps coming down
        ground: all(TRACKS), props: [['steps', 1, 2, 2, 3], ['steps', 11, 2, 2, 3], ['column', 4, 0, 1, 1], ['column', 4, 7, 1, 1], ['trolley', 7, 5, 2, 1], ['luggage', 5, 3, 1, 1], ['crates', 15, 1, 1, 1], ['bench', 1, 6, 1, 1], ['trolley', 15, 4, 2, 1], ['luggage', 10, 6, 1, 1]],
        maybe: [['pipes', 7, 1, 2, 1], ['heap', 16, 6, 1, 1], ['bins', 0, 0, 1, 1], ['vending', 19, 2, 1, 1], ['luggage', 13, 7, 1, 1]],
        lamps: [[2.5, 1], [2.5, 6], [8, 3], [12, 6.4], [16, 3]], civ: [[0, 1], [13, 0], [0, 7]], box: [[0, 4], [19, 5]], nest: [8, 2], hold: [8, 4], hole: [[0, 2], [19, 3]],
      },
      waiting: {
        ground: ['ffffffkkkkffffkkkkff', ...Array(6).fill('iiiiffkkkkffffkkkkff'), 'ffffffkkkkffffkkkkff'], walls: [...S(0, [0, 1, 2, 3], 'wall', 'room'), ...S(6, [0, 1, 2, 3], 'wall', 'room'), ...E(3, [1, 6], 'wall', 'room'), ...E(3, [2, 4, 5], 'window', 'room')],
        props: [['bench', 0, 2, 1, 1], ['bench', 1, 5, 1, 1], ['counter', 0, 4, 1, 2], ['column', 5, 1, 1, 1], ['column', 5, 6, 1, 1], ['trolley', 7, 2, 2, 1], ['column', 12, 1, 1, 1], ['column', 12, 6, 1, 1], ['bench', 11, 4, 1, 1], ['crates', 16, 3, 1, 1], ['heap', 14, 5, 2, 1]],
        maybe: [['trolley', 7, 6, 2, 1], ['luggage', 2, 0, 1, 1], ['luggage', 13, 3, 1, 1], ['pipes', 15, 1, 2, 1], ['bins', 2, 7, 1, 1]],
        lamps: [[2, 4], [8, 1], [12, 3], [8, 6], [16, 5]], civ: [[2, 2], [0, 6], [19, 0]], box: [[0, 0], [19, 7]], nest: [8, 3], hold: [8, 4], hole: [[0, 7], [19, 2]],
      },
      concourse: {
        last: true, ground: [TRACKS, TRACKS, ...all('f'.repeat(20), 6)],
        props: [['buffer', 7, 1, 2, 1], ['buffer', 15, 1, 2, 1], ['gate', 1, 3, 1, 1], ['gate', 3, 3, 1, 1], ['gate', 5, 3, 1, 1], ['gate', 11, 3, 1, 1], ['gate', 13, 3, 1, 1], ['gate', 15, 3, 1, 1], ['kiosk', 18, 5, 1, 1], ['bench', 2, 6, 1, 1], ['bench', 15, 6, 1, 1], ['vending', 0, 5, 1, 1], ['luggage', 6, 5, 1, 1], ['luggage', 12, 6, 1, 1]],
        maybe: [['kiosk', 8, 5, 1, 1], ['trolley', 9, 3, 1, 1], ['bins', 18, 7, 1, 1], ['column', 4, 0, 1, 1], ['column', 12, 0, 1, 1], ['luggage', 10, 7, 1, 1]],
        lamps: [[4, 1.6], [16, 1.6], [4, 5.6], [10, 5], [16, 5.6]], civ: [[0, 1], [19, 3], [1, 7]], box: [[0, 7], [19, 4]], hole: [[0, 2], [19, 6]],
      },
      parcels: {
        last: true, ground: [TRACKS, TRACKS, ...all('ffffffffffffffccccff', 5), 'f'.repeat(20)],
        props: [['buffer', 7, 1, 2, 1], ['buffer', 15, 1, 2, 1], ['trolley', 14, 3, 2, 1], ['stack', 17, 3, 1, 1], ['crates', 15, 5, 1, 1], ['trolley', 16, 6, 2, 1], ['gate', 2, 3, 1, 1], ['gate', 4, 3, 1, 1], ['gate', 6, 3, 1, 1], ['gate', 8, 3, 1, 1], ['bench', 3, 6, 1, 1], ['kiosk', 6, 5, 1, 1], ['column', 12, 4, 1, 1]],
        maybe: [['luggage', 9, 5, 1, 1], ['vending', 0, 4, 1, 1], ['stack', 13, 6, 1, 1], ['luggage', 1, 1, 1, 1], ['bins', 11, 7, 1, 1]],
        lamps: [[4, 1.6], [16, 1.6], [4, 5.6], [10, 5], [16, 5]], civ: [[0, 0], [19, 5], [0, 7]], box: [[0, 6], [19, 2]], hole: [[0, 3], [19, 4]],
      },
    },
  },

  warehouse: {
    on: 'in', in: { docks: 3, cinder: 2 }, names: { docks: ['Tarpaulin Stores', 'Warehouse Nine'], cinder: ['Kiln Road Depot'] }, weather: ['in'],
    foot: { ground: all('yyyyyyyyyyyyyyyyyyyy', 4), walls: S(-1, [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19], 'wall', 'front') },
    pieces: {
      aisles: {
        ground: all('c'.repeat(20)), props: [['racking', 2, 0, 1, 3], ['racking', 2, 4, 1, 3], ['racking', 6, 0, 1, 3], ['racking', 6, 5, 1, 3], ['racking', 13, 0, 1, 3], ['racking', 13, 5, 1, 3], ['racking', 17, 1, 1, 3], ['racking', 17, 5, 1, 3], ['pallet', 4, 3, 1, 1], ['pallet', 15, 4, 1, 1]],
        maybe: [['forklift', 9, 5, 1, 2], ['pallet', 8, 2, 1, 1], ['drums', 11, 3, 1, 1], ['pallet', 0, 3, 1, 1], ['crates', 19, 6, 1, 1]],
        lamps: [[4.5, 4], [10, 4], [15.5, 4]], civ: [[0, 1], [19, 5], [4, 0]], box: [[0, 5], [19, 2]], nest: [9, 2], hold: [9, 4], hole: [[0, 0], [19, 4]],
      },
      cross: {
        ground: all('c'.repeat(20)), props: [['racking', 1, 1, 3, 1], ['racking', 5, 1, 3, 1], ['racking', 12, 1, 3, 1], ['racking', 16, 1, 3, 1], ['racking', 2, 4, 3, 1], ['racking', 15, 4, 3, 1], ['racking', 4, 7, 3, 1], ['racking', 13, 7, 3, 1], ['forklift', 9, 4, 2, 1], ['pallet', 7, 5, 1, 1], ['pallet', 13, 3, 1, 1]],
        maybe: [['drums', 10, 2, 1, 1], ['pallet', 0, 6, 1, 1], ['crates', 18, 6, 1, 1], ['pallet', 10, 7, 1, 1]],
        lamps: [[4.5, 2.6], [10, 5], [15.5, 2.6], [3, 6], [17, 6]], civ: [[0, 0], [19, 7], [1, 3]], box: [[0, 3], [19, 5]], hole: [[0, 5], [19, 2]],
      },
      belts: {
        ground: all('c'.repeat(20)), props: [['belt', 2, 2, 3, 1], ['belt', 5, 2, 3, 1], ['belt', 12, 2, 3, 1], ['belt', 15, 2, 3, 1], ['belt', 2, 5, 3, 1], ['belt', 5, 5, 3, 1], ['belt', 12, 5, 3, 1], ['belt', 15, 5, 3, 1], ['stack', 9, 3, 1, 1], ['pallet', 10, 5, 1, 1], ['stack', 0, 4, 1, 1], ['pallet', 19, 3, 1, 1]],
        maybe: [['drums', 8, 0, 1, 1], ['pallet', 11, 7, 1, 1], ['crates', 4, 7, 1, 1], ['crates', 16, 0, 1, 1], ['pallet', 6, 0, 1, 1]],
        lamps: [[4.5, 3.6], [10, 3.6], [15.5, 3.6]], civ: [[0, 0], [19, 7], [0, 6]], box: [[0, 2], [19, 5]], nest: [9, 2], hold: [9, 5], hole: [[0, 7], [19, 1]],
      },
      cold: {   // a cold store: the one white room in the building
        ground: ['c'.repeat(20), ...all('iiiiiiiccccccccccccc', 6), 'c'.repeat(20)], walls: [...S(0, to(0, 6), 'wall', 'cold'), ...S(6, to(0, 6), 'wall', 'cold'), ...E(6, [1, 2, 5, 6], 'wall', 'cold')],
        props: [['racking', 1, 2, 3, 1], ['racking', 1, 5, 3, 1], ['freezer', 5, 1, 1, 1], ['freezer', 5, 6, 1, 1], ['racking', 11, 1, 1, 3], ['racking', 15, 1, 1, 3], ['forklift', 12, 5, 2, 1], ['pallet', 9, 4, 1, 1], ['pallet', 17, 6, 1, 1], ['stack', 18, 3, 1, 1]],
        maybe: [['drums', 9, 1, 1, 1], ['pallet', 13, 0, 1, 1], ['pallet', 8, 6, 1, 1], ['drums', 19, 0, 1, 1]],
        lamps: [[3.4, 4], [10, 4], [16, 4]], civ: [[0, 4], [19, 7], [0, 1]], box: [[0, 6], [19, 5]], hold: [9, 5], hole: [[0, 0], [19, 2]],
      },
      loading: {
        ground: all('c'.repeat(20)), props: [['container', 2, 1, 3, 1], ['container', 6, 3, 1, 3], ['container', 13, 1, 1, 3], ['container', 15, 5, 3, 1], ['pallet', 9, 1, 1, 1], ['forklift', 9, 5, 2, 1], ['drums', 3, 5, 1, 1], ['crates', 17, 2, 1, 1], ['pallet', 12, 6, 1, 1]],
        maybe: [['container', 1, 7, 3, 1], ['stack', 16, 1, 1, 1], ['pallet', 11, 3, 1, 1], ['pallet', 0, 3, 1, 1]],
        lamps: [[4, 3.4], [10, 4], [16, 3.4]], civ: [[0, 0], [19, 7], [1, 4]], box: [[0, 5], [19, 3]], nest: [9, 2], hold: [9, 4], hole: [[0, 2], [19, 1]],
      },
    },
  },

  baths: {
    on: 'in', in: { lanes: 3, linden: 2 }, names: { lanes: ['Needle Lane Baths', 'Button Alley Baths'], linden: ['Boathouse Baths'] }, weather: ['in'],
    foot: { walls: FRONT(7, 8, 9, 12, 13) },
    pieces: {
      main: {
        ground: ['t'.repeat(20), ...all('tttttwwwwwwwwwwttttt', 6), 't'.repeat(20)],
        props: [['block', 6, 0, 1, 1], ['block', 9, 0, 1, 1], ['block', 12, 0, 1, 1], ['chair', 3, 3, 1, 1], ['chair', 16, 5, 1, 1], ['bench', 1, 1, 1, 1], ['bench', 18, 6, 1, 1], ['floats', 2, 6, 1, 1], ['floats', 17, 2, 1, 1], ['pillar', 0, 4, 1, 1], ['pillar', 19, 4, 1, 1]],
        maybe: [['towels', 0, 2, 1, 1], ['floats', 9, 7, 2, 1], ['towels', 19, 1, 1, 1], ['bench', 1, 5, 1, 1], ['floats', 13, 7, 1, 1]],
        lamps: [[2, 2], [2, 6], [18, 2], [18, 6]], civ: [[0, 0], [19, 7], [0, 7]], box: [[0, 5], [19, 3]], hole: [[0, 3], [19, 5]],
      },
      dive: {
        ground: ['t'.repeat(20), 't'.repeat(20), ...all('tttttttwwwwwwttttttt', 5), 't'.repeat(20)],
        props: [['board', 9, 0, 2, 2], ['tiers', 0, 1, 2, 3], ['tiers', 0, 4, 2, 3], ['tiers', 18, 1, 2, 3], ['tiers', 18, 4, 2, 3], ['floats', 5, 3, 1, 1], ['chair', 14, 4, 1, 1], ['bench', 4, 6, 1, 1], ['pillar', 4, 1, 1, 1], ['pillar', 15, 1, 1, 1]],
        maybe: [['towels', 15, 6, 1, 1], ['floats', 9, 7, 2, 1], ['bench', 5, 5, 1, 1], ['floats', 14, 2, 1, 1]],
        lamps: [[4, 3], [16, 3], [10, 0.6], [4, 6.6], [16, 6.6]], civ: [[3, 0], [19, 7], [16, 7]], box: [[0, 0], [19, 0]], hole: [[0, 7], [19, 7]],
      },
      changing: {
        ground: all('t'.repeat(20)), props: [['cubicle', 1, 0, 1, 1], ['cubicle', 2, 0, 1, 1], ['cubicle', 3, 0, 1, 1], ['cubicle', 16, 7, 1, 1], ['cubicle', 17, 7, 1, 1], ['cubicle', 18, 7, 1, 1], ['lockers', 4, 3, 2, 1], ['lockers', 1, 5, 2, 1], ['lockers', 7, 5, 2, 1], ['lockers', 12, 2, 2, 1], ['lockers', 14, 5, 2, 1], ['lockers', 17, 2, 2, 1], ['bench', 5, 1, 1, 1], ['bench', 12, 6, 1, 1], ['bench', 2, 3, 1, 1]],
        maybe: [['lockers', 8, 3, 2, 1], ['towels', 10, 6, 1, 1], ['bench', 16, 4, 1, 1], ['towels', 7, 0, 1, 1], ['towels', 4, 7, 1, 1]],
        lamps: [[4, 2], [10, 4], [16, 5.6], [4, 6], [16, 1]], civ: [[0, 1], [19, 6], [0, 7]], box: [[0, 3], [19, 4]], nest: [9, 2], hold: [10, 4], hole: [[0, 4], [19, 0]],
      },
      plunge: {
        ground: ['t'.repeat(20), 't'.repeat(20), ...all('tttwwwwttttttwwwwttt', 4), 't'.repeat(20), 't'.repeat(20)],
        props: [['pillar', 8, 1, 1, 1], ['pillar', 11, 1, 1, 1], ['pillar', 8, 6, 1, 1], ['pillar', 11, 6, 1, 1], ['bench', 1, 3, 1, 1], ['bench', 18, 4, 1, 1], ['towels', 7, 3, 1, 1], ['floats', 12, 4, 1, 1], ['cubicle', 0, 0, 1, 1], ['cubicle', 19, 7, 1, 1]],
        maybe: [['floats', 4, 1, 2, 1], ['floats', 14, 6, 2, 1], ['towels', 3, 6, 1, 1], ['bench', 16, 1, 1, 1], ['bench', 9, 4, 1, 1]],
        lamps: [[1.4, 4], [10, 3], [18.6, 4], [10, 7]], civ: [[0, 2], [19, 5], [0, 7]], box: [[0, 5], [19, 2]], nest: [9, 3], hold: [9, 4], hole: [[0, 6], [19, 1]],
      },
      cafe: {
        ground: all('t'.repeat(20)), walls: [...E(5, [0, 1, 6, 7], 'parapet', 'tiled'), ...E(13, [0, 1, 6, 7], 'parapet', 'tiled')],
        props: [['counter', 1, 1, 1, 2], ['counter', 1, 3, 1, 2], ['diner', 3, 1, 1, 1], ['diner', 4, 5, 1, 1], ['diner', 7, 2, 1, 1], ['diner', 8, 5, 1, 1], ['diner', 11, 4, 1, 1], ['diner', 12, 1, 1, 1], ['tiers', 17, 1, 2, 3], ['tiers', 17, 4, 2, 3], ['vending', 0, 6, 1, 1], ['pillar', 15, 0, 1, 1], ['pillar', 15, 7, 1, 1]],
        maybe: [['diner', 10, 6, 1, 1], ['diner', 2, 6, 1, 1], ['towels', 14, 3, 1, 1], ['floats', 9, 0, 2, 1]],
        lamps: [[3, 3.4], [10, 3.6], [16, 3.6]], civ: [[0, 0], [15, 5], [0, 7]], box: [[0, 5], [16, 0]], nest: [9, 2], hold: [9, 4], hole: [[0, 0], [19, 7]],
      },
    },
  },

  park: {
    on: 'in', in: { linden: 4, gallows: 1 }, names: { linden: ['Linden Park', 'Parade Gardens'], gallows: ["Sexton's Green"] }, weather: ['clear', 'clear', 'mist'], rim: 0, from: 'gs',
    foot: { walls: S(-1, but(0, 19, 7, 8, 9, 10, 11, 12), 'rail') },
    pieces: {
      lake: {
        ground: ['ggggggggssssgggggggg', 'gggggssssgggwwwwgggg', 'gggssssgggwwwwwwwggg', 'gggssgggwwwwwwwwwwgg', 'gggssgggwwwwwwwwwwgg', 'gggssssggwwwwwwwwggg', 'gggggssssggwwwwwgggg', 'ggggggggssssgggggggg'],
        props: [['boat', 6, 3, 1, 2], ['tree', 1, 1, 1, 1], ['tree', 1, 6, 1, 1], ['tree', 18, 1, 1, 1], ['tree', 17, 6, 1, 1], ['bench', 2, 3, 1, 1], ['hedge', 6, 0, 2, 1], ['log', 12, 7, 2, 1], ['picnic', 7, 5, 1, 1]],
        maybe: [['bench', 8, 6, 1, 1], ['bins', 3, 1, 1, 1], ['hedge', 14, 0, 2, 1], ['log', 0, 4, 1, 1], ['bench', 19, 5, 1, 1]],
        lamps: [[4.5, 1.6], [2.4, 5], [13, 0.4], [16.6, 7.2]], civ: [[0, 0], [19, 7], [0, 7]], box: [[2, 4], [19, 2]],
      },
      bandstand: {
        ground: ['ggggggggssssgggggggg', 'ggggggssssssssgggggg', 'gggggssssssssssggggg', 'ssssssssssssssssssss', 'ssssssssssssssssssss', 'gggggssssssssssggggg', 'ggggggssssssssgggggg', 'ggggggggssssgggggggg'],
        walls: [...S(1, [8, 11], 'stage'), ...S(5, [8, 11], 'stage'), ...E(7, [2, 5], 'stage'), ...E(11, [2, 5], 'stage')],
        props: [['bandstand', 8, 2, 4, 4], ['bench', 6, 1, 1, 1], ['bench', 13, 1, 1, 1], ['bench', 5, 5, 1, 1], ['bench', 14, 6, 1, 1], ['tree', 2, 1, 1, 1], ['tree', 17, 1, 1, 1], ['tree', 2, 6, 1, 1], ['tree', 17, 6, 1, 1], ['hedge', 0, 2, 2, 1], ['hedge', 18, 5, 2, 1]],
        maybe: [['bins', 15, 2, 1, 1], ['picnic', 3, 5, 1, 1], ['hedge', 4, 0, 2, 1], ['hedge', 14, 7, 2, 1], ['picnic', 16, 2, 1, 1]],
        lamps: [[5, 2.4], [15, 2.4], [5, 5.6], [15, 5.6]], civ: [[0, 0], [19, 7], [18, 3]], box: [[0, 5], [19, 2]],
      },
      play: {
        ground: ['ggggggggssssgggggggg', 'ggbbbbbbbsssbbbbbbgg', 'ggbbbbbbbsssbbbbbbgg', 'ggbbbbbbssssbbbbbbgg', 'ggbbbbbbssssbbbbbbgg', 'ggbbbbbbsssbbbbbbbgg', 'ggbbbbbbsssbbbbbbbgg', 'ggggggggssssgggggggg'],
        props: [['slide', 3, 2, 3, 1], ['roundabout', 4, 4, 2, 2], ['frame', 13, 1, 2, 2], ['seesaw', 13, 5, 3, 1], ['spring', 7, 1, 1, 1], ['spring', 16, 3, 1, 1], ['tree', 0, 0, 1, 1], ['tree', 19, 4, 1, 1], ['hedge', 0, 6, 2, 1], ['picnic', 12, 3, 1, 1]],
        maybe: [['bench', 1, 3, 1, 1], ['bench', 18, 2, 1, 1], ['hedge', 14, 7, 2, 1], ['picnic', 7, 6, 1, 1], ['tree', 6, 0, 1, 1]],
        lamps: [[8.5, 1.4], [11.5, 6.4], [2, 5], [18, 1]], civ: [[2, 6], [19, 0], [17, 6]], box: [[0, 4], [19, 7]], nest: [10, 2], hold: [9, 4],
      },
      roses: {
        ground: ['ggggggggssssgggggggg', 'ggssssssssssssssssgg', 'ggsggggggssggggggsgg', 'ggsggggssssssggggsgg', 'ggsggggssssssggggsgg', 'ggsggggggssggggggsgg', 'ggssssssssssssssssgg', 'ggggggggssssgggggggg'],
        props: [['roses', 4, 2, 2, 1], ['roses', 14, 2, 2, 1], ['roses', 4, 5, 2, 1], ['roses', 14, 5, 2, 1], ['yew', 3, 3, 1, 2], ['yew', 16, 3, 1, 2], ['yew', 6, 0, 2, 1], ['yew', 12, 0, 2, 1], ['yew', 6, 7, 2, 1], ['yew', 12, 7, 2, 1], ['fountain', 9, 3, 2, 2]],
        maybe: [['bench', 7, 2, 1, 1], ['bench', 12, 5, 1, 1], ['roses', 0, 4, 2, 1], ['roses', 18, 3, 2, 1], ['tree', 0, 0, 1, 1], ['tree', 19, 7, 1, 1]],
        lamps: [[6.6, 1.5], [13.4, 6.5], [2.5, 5], [17.5, 2]], civ: [[0, 1], [19, 6], [5, 4]], box: [[0, 6], [19, 1]],
      },
      avenue: {
        ground: all('ggggggggssssgggggggg'),
        props: [['tree', 6, 1, 1, 1], ['tree', 13, 1, 1, 1], ['tree', 6, 5, 1, 1], ['tree', 13, 5, 1, 1], ['bench', 7, 3, 1, 1], ['bench', 12, 3, 1, 1], ['hut', 2, 2, 3, 2], ['picnic', 3, 5, 1, 1], ['picnic', 16, 2, 1, 1], ['log', 15, 5, 2, 1], ['tree', 18, 6, 1, 1]],
        maybe: [['picnic', 1, 6, 1, 1], ['hedge', 16, 0, 2, 1], ['bins', 5, 3, 1, 1], ['log', 0, 0, 2, 1], ['hedge', 16, 7, 2, 1], ['picnic', 18, 4, 1, 1]],
        lamps: [[7.5, 0.6], [12.5, 4.5], [3.6, 4.6], [17, 3]], civ: [[0, 3], [19, 0], [19, 7]], box: [[1, 1], [19, 5]], nest: [9, 2], hold: [9, 4],
      },
    },
  },

  pier: {
    on: 'on', in: { docks: 4 }, names: { docks: ['Ropewalk Pier', 'The Old Pier'] }, weather: ['clear', 'drizzle', 'mist'], rim: 0, from: 'd',
    foot: { walls: S(-1, but(2, 17, 7, 8, 9, 10, 11, 12), 'rail') },
    pieces: {
      carousel: {
        ground: all('wwddddddddddddddddww'), walls: [...E(1, to(0, 7), 'rail'), ...E(17, to(0, 7), 'rail')],
        props: [['carousel', 8, 2, 4, 4], ['booth', 3, 1, 2, 2], ['booth', 15, 5, 2, 2], ['bench', 4, 6, 1, 1], ['bench', 15, 1, 1, 1], ['popcorn', 6, 4, 1, 1], ['barrier', 12, 0, 2, 1]],
        maybe: [['bins', 13, 3, 1, 1], ['deckchairs', 3, 4, 1, 1], ['popcorn', 13, 6, 1, 1], ['deckchairs', 16, 3, 1, 1], ['barrier', 6, 7, 2, 1]],
        lamps: [[4, 4], [16, 3.6], [10, 0.8], [10, 7]], civ: [[2, 0], [17, 0], [2, 7]], box: [[2, 5], [17, 2]],
      },
      booths: {
        ground: all('wwddddddddddddddddww'), walls: [...E(1, to(0, 7), 'rail'), ...E(17, to(0, 7), 'rail')],
        props: [['booth', 3, 1, 2, 2], ['booth', 3, 5, 2, 2], ['booth', 15, 1, 2, 2], ['booth', 15, 5, 2, 2], ['striker', 9, 3, 1, 1], ['stall', 7, 5, 2, 1], ['stall', 11, 2, 2, 1], ['popcorn', 13, 4, 1, 1], ['deckchairs', 6, 2, 1, 1]],
        maybe: [['bins', 6, 7, 1, 1], ['bench', 13, 7, 1, 1], ['stall', 9, 0, 2, 1], ['deckchairs', 12, 6, 1, 1]],
        lamps: [[6.4, 1], [13.6, 1], [6.4, 6], [13.6, 6]], civ: [[2, 0], [17, 4], [2, 4]], box: [[2, 3], [17, 7]], nest: [9, 2], hold: [10, 5],
      },
      hall: {   // the amusements
        ground: ['wwddddddddddddddddww', ...all('wwdddiiiiiiiiiidddww', 6), 'wwddddddddddddddddww'],
        walls: [...E(1, to(0, 7), 'rail'), ...E(17, to(0, 7), 'rail'), ...S(0, [5, 6, 7, 12, 13, 14], 'window', 'hall'), ...S(6, [5, 6, 7, 12, 13, 14], 'window', 'hall'), ...E(4, [1, 6], 'wall', 'hall'), ...E(4, [2, 5], 'window', 'hall'), ...E(14, [1, 6], 'wall', 'hall'), ...E(14, [2, 5], 'window', 'hall')],
        props: [['slots', 6, 2, 1, 2], ['slots', 13, 4, 1, 2], ['slots', 8, 4, 1, 2], ['slots', 11, 2, 1, 2], ['pooltable', 6, 5, 2, 1], ['counter', 14, 1, 1, 2], ['bench', 3, 2, 1, 1], ['bench', 16, 5, 1, 1]],
        maybe: [['popcorn', 9, 1, 1, 1], ['deckchairs', 3, 5, 1, 1], ['deckchairs', 16, 2, 1, 1], ['bins', 9, 6, 1, 1]],
        lamps: [[10, 2.4], [7, 5], [13, 5.4], [3.4, 4], [16.6, 4]], civ: [[5, 1], [17, 7], [14, 6]], box: [[2, 1], [17, 6]], hold: [10, 5],
      },
      narrows: {
        ground: ['wwddddddddddddddddww', ...all('wwwwwddddddddddwwwww', 6), 'wwddddddddddddddddww'], walls: [...E(4, to(1, 6), 'rail'), ...E(14, to(1, 6), 'rail'), ...E(1, [0, 7], 'rail'), ...E(17, [0, 7], 'rail')],
        props: [['lifeboat', 6, 2, 1, 3], ['windbreak', 9, 2, 2, 1], ['windbreak', 9, 5, 2, 1], ['bench', 13, 2, 1, 1], ['bench', 13, 5, 1, 1], ['deckchairs', 7, 6, 1, 1], ['crates', 11, 3, 1, 1], ['telescope', 5, 6, 1, 1]],
        maybe: [['telescope', 14, 4, 1, 1], ['popcorn', 8, 0, 1, 1], ['deckchairs', 12, 0, 1, 1], ['barrier', 8, 7, 2, 1]],
        lamps: [[5.4, 1.2], [14.6, 6.6], [10, 3.8]], civ: [[2, 0], [17, 0], [2, 7]], box: [[3, 7], [16, 0]], hold: [10, 4],
      },
      rides: {
        ground: all('wwddddddddddddddddww'), walls: [...E(1, to(0, 7), 'rail'), ...E(17, to(0, 7), 'rail'), ...E(8, [1, 2, 4, 5, 6], 'parapet', 'ride'), ...S(0, but(9, 16, 12, 13), 'parapet', 'ride'), ...S(6, but(9, 16, 10, 14), 'parapet', 'ride'), ...E(16, [1, 2, 3, 5, 6], 'parapet', 'ride')],
        props: [['helter', 3, 2, 3, 3], ['dodgem', 10, 2, 1, 1], ['dodgem', 12, 4, 1, 1], ['dodgem', 14, 2, 1, 1], ['dodgem', 15, 5, 1, 1], ['dodgem', 10, 5, 1, 1], ['popcorn', 6, 6, 1, 1], ['bench', 3, 6, 1, 1]],
        maybe: [['barrier', 6, 0, 2, 1], ['bins', 7, 3, 1, 1], ['dodgem', 13, 6, 1, 1], ['deckchairs', 2, 0, 1, 1]],
        lamps: [[7.4, 1], [12.6, 3.8], [4.4, 7]], civ: [[2, 1], [17, 7], [16, 3]], box: [[2, 5], [17, 2]],
      },
    },
  },

  carpark: {
    on: 'on top of', in: { cinder: 2, gallows: 1, bellwether: 1 }, names: { cinder: ['Cinder Row Car Park'], gallows: ['Gallows Hill Car Park'], bellwether: ['Bellwether Car Park'] }, weather: ['clear', 'storm', 'rain'], rim: 0.7, from: 'c',
    foot: { ground: all('c'.repeat(20), 4), props: [['van', 11, 1, 2, 3], ['cab', 1, 1, 3, 1]], maybe: [['car', 16, 1, 3, 1], ['barrier', 5, 0, 1, 1]] },
    pieces: {
      bays: {
        ground: all('c'.repeat(20)), props: [[['car', 'cab'], 0, 1, 3, 1], ['car', 0, 5, 3, 1], [['car', 'cab'], 17, 2, 3, 1], ['car', 17, 6, 3, 1], ['car', 7, 3, 1, 3], [['car', 'police'], 9, 3, 1, 3], ['car', 12, 3, 1, 3], ['bollards', 5, 1, 1, 1], ['trolleys', 14, 6, 2, 1]],
        maybe: [['car', 0, 3, 3, 1], ['car', 17, 4, 3, 1], ['bins', 4, 7, 1, 1], ['crates', 15, 1, 1, 1], ['barrier', 8, 0, 2, 1]],
        lamps: [[5.5, 4], [15.4, 4]], civ: [[0, 0], [19, 0], [0, 7]], box: [[4, 3], [19, 5]],
      },
      ramp: {
        ground: [...all('c'.repeat(20), 2), ...all('ccccccccwwwwcccccccc', 5), 'c'.repeat(20)], walls: [...E(7, [2, 3, 4, 5, 6], 'parapet'), ...E(11, [2, 3, 4, 5, 6], 'parapet'), ...S(6, [8, 9, 10, 11], 'parapet')],
        props: [['barrier', 8, 1, 2, 1], ['barrier', 10, 1, 2, 1], ['machine', 6, 1, 1, 1], [['car', 'cab'], 1, 2, 3, 1], ['car', 16, 5, 3, 1], ['car', 1, 6, 3, 1], ['bollards', 14, 2, 1, 1], ['trolleys', 5, 4, 1, 1]],
        maybe: [['car', 16, 1, 3, 1], ['bins', 13, 7, 1, 1], ['crates', 5, 7, 1, 1], ['barrier', 13, 4, 1, 1]],
        lamps: [[5.6, 3], [13.6, 5.4]], civ: [[0, 0], [19, 7], [0, 4]], box: [[4, 0], [19, 3]],
      },
      stairs: {   // the top of the lift shaft
        ground: ['c'.repeat(20), 'c'.repeat(20), ...all('####cccccccccccccccc', 4), 'c'.repeat(20), 'c'.repeat(20)],
        props: [['machine', 5, 3, 1, 1], [['car', 'cab'], 8, 1, 3, 1], ['car', 12, 4, 1, 3], ['car', 15, 4, 1, 3], ['trolleys', 6, 6, 2, 1], ['bollards', 5, 5, 1, 1], ['bins', 4, 1, 1, 1], ['car', 17, 1, 3, 1]],
        maybe: [['barrier', 9, 5, 2, 1], ['crates', 0, 7, 1, 1], ['car', 8, 6, 3, 1], ['crates', 18, 6, 1, 1]],
        lamps: [[4.6, 4], [14, 2.4]], civ: [[0, 0], [19, 7], [1, 6]], box: [[3, 1], [19, 4]], hold: [10, 4], nest: [10, 3],
      },
      plant: {
        ground: all('c'.repeat(20)), props: [['chiller', 2, 1, 2, 2], ['chiller', 15, 5, 2, 2], ['tank', 15, 1, 2, 2], ['duct', 4, 1, 3, 1], ['duct', 12, 6, 3, 1], ['skylight', 7, 3, 2, 2], ['skylight', 11, 3, 2, 2], ['duct', 3, 5, 2, 1], ['vent', 6, 6, 1, 1], ['vent', 18, 3, 1, 1]],
        maybe: [['vent', 10, 1, 1, 1], ['crates', 9, 6, 1, 1], ['vent', 0, 3, 1, 1], ['drums', 13, 1, 1, 1]],
        lamps: [[5.4, 4], [14, 3.6]], civ: [[0, 0], [19, 7], [0, 6]], box: [[0, 4], [19, 1]],
      },
      barricade: {   // somebody tried to hold it
        ground: all('c'.repeat(20)), props: [['police', 7, 2, 3, 1], [['car', 'cab'], 12, 3, 3, 1], ['skip', 4, 4, 1, 2], ['barrier', 10, 5, 2, 1], ['barrier', 5, 1, 2, 1], ['crates', 16, 6, 1, 1], ['drums', 2, 2, 1, 1], ['trolleys', 13, 6, 2, 1], ['heap', 17, 2, 1, 1], ['car', 0, 6, 3, 1]],
        maybe: [['stack', 11, 1, 1, 1], ['barrier', 7, 6, 2, 1], ['drums', 18, 4, 1, 1], ['crates', 1, 4, 1, 1]],
        lamps: [[3.4, 3], [15.6, 4.6]], civ: [[0, 0], [19, 7], [0, 5]], box: [[0, 3], [19, 0]], nest: [9, 2], hold: [9, 4], fire: [[17.5, 2.5]],
      },
    },
  },

  cemetery: {
    on: 'in', in: { gallows: 4 }, names: { gallows: ['Gallows Hill Cemetery', 'The Old Cemetery'] }, weather: ['mist', 'mist', 'drizzle'], rim: 0, from: 'gs',
    foot: { walls: S(-1, but(0, 19, 7, 8, 9, 10, 11, 12), 'brick', 'old') },
    pieces: {
      rows: {
        ground: all('gggggggggssggggggggg'),
        props: [['grave', 2, 1, 1, 1], ['grave', 4, 1, 1, 1], ['grave', 6, 1, 1, 1], ['grave', 13, 1, 1, 1], ['cross', 15, 1, 1, 1], ['grave', 17, 1, 1, 1], ['cross', 2, 4, 1, 1], ['grave', 4, 4, 1, 1], ['tomb', 6, 4, 2, 1], ['grave', 13, 4, 1, 1], ['grave', 15, 4, 1, 1], ['cross', 17, 4, 1, 1], ['yewtree', 0, 6, 1, 1], ['yewtree', 19, 2, 1, 1], ['grave', 5, 7, 1, 1], ['tomb', 12, 6, 2, 1]],
        maybe: [['grave', 7, 6, 1, 1], ['grave', 17, 7, 1, 1], ['heap', 11, 2, 1, 1], ['cross', 3, 7, 1, 1], ['bench', 8, 2, 1, 1]],
        lamps: [[8.6, 1], [11.4, 6]], civ: [[0, 0], [19, 7], [1, 5]], box: [[0, 3], [19, 5]], nest: [9, 2], hold: [10, 4],
      },
      crypts: {
        ground: ['gggggggggssggggggggg', 'gggggggggssggggggggg', 'gggggggggssggggggggg', 'gggsssssssssssssgggg', 'gggsssssssssssssgggg', 'gggggggggssggggggggg', 'gggggggggssggggggggg', 'gggggggggssggggggggg'],
        props: [['crypt', 3, 1, 3, 2], ['crypt', 14, 1, 3, 2], ['crypt', 3, 5, 3, 2], ['crypt', 14, 5, 3, 2], ['cross', 7, 1, 1, 1], ['cross', 12, 6, 1, 1], ['urn', 7, 5, 1, 1], ['urn', 12, 2, 1, 1], ['yewtree', 0, 1, 1, 1], ['yewtree', 19, 6, 1, 1], ['grave', 1, 4, 1, 1], ['grave', 18, 3, 1, 1]],
        maybe: [['tomb', 9, 6, 2, 1], ['grave', 1, 6, 1, 1], ['bench', 8, 0, 1, 1], ['grave', 18, 1, 1, 1], ['urn', 11, 0, 1, 1]],
        lamps: [[8.4, 2.6], [11.6, 5.2], [2.4, 3.6]], civ: [[0, 3], [19, 0], [1, 7]], box: [[0, 6], [19, 2]], hold: [9, 4], nest: [9, 3],
      },
      chapel: {   // what's left of one
        ground: ['gggggggggssggggggggg', ...all('gggggffffffffffggggg', 6), 'gggggggggssggggggggg'],
        walls: [...S(0, [5, 6, 7, 12, 13, 14], 'brick', 'old'), ...S(6, [5, 6, 12, 13, 14], 'brick', 'old'), ...E(4, [1, 2, 5, 6], 'brick', 'old'), ...E(14, [1, 4, 5, 6], 'brick', 'old')],
        props: [['pew', 6, 3, 2, 1], ['pew', 6, 5, 2, 1], ['pew', 12, 3, 2, 1], ['pew', 12, 5, 2, 1], ['altar', 9, 1, 2, 1], ['broken', 8, 4, 1, 1], ['broken', 11, 2, 1, 1], ['grave', 1, 2, 1, 1], ['grave', 3, 4, 1, 1], ['cross', 17, 3, 1, 1], ['grave', 18, 5, 1, 1], ['yewtree', 1, 6, 1, 1], ['yewtree', 18, 0, 1, 1]],
        maybe: [['heap', 13, 1, 1, 1], ['grave', 16, 6, 1, 1], ['cross', 2, 0, 1, 1], ['heap', 6, 1, 1, 1]],
        lamps: [[8, 2.4], [12, 6.4], [2.6, 3]], civ: [[5, 6], [19, 7], [14, 1]], box: [[5, 2], [16, 1]], hold: [9, 4],
      },
      digging: {
        ground: ['gggggggggssggggggggg', 'gggggggggssggggggggg', 'ggwggggggssggggwgggg', 'ggwggggggssggggwgggg', 'ggggggggsssgggggggww', 'ggggwgggssgggggggggg', 'ggggwgggssgggwgggggg', 'gggggggggssggwgggggg'],
        props: [['heap', 3, 2, 1, 1], ['heap', 16, 3, 1, 1], ['heap', 5, 6, 1, 1], ['heap', 12, 6, 1, 1], ['grave', 2, 1, 1, 1], ['grave', 15, 1, 1, 1], ['grave', 4, 4, 1, 1], ['cross', 13, 5, 1, 1], ['yewtree', 7, 1, 1, 1], ['tomb', 11, 3, 2, 1], ['barrier', 6, 3, 2, 1], ['yewtree', 0, 7, 1, 1]],
        maybe: [['crates', 17, 6, 1, 1], ['grave', 18, 1, 1, 1], ['cross', 0, 4, 1, 1], ['pipes', 6, 7, 2, 1], ['urn', 12, 1, 1, 1]],
        lamps: [[8.4, 5], [12.4, 1.6], [3.4, 0.6]], civ: [[0, 0], [19, 7], [0, 6]], box: [[0, 2], [19, 3]],
      },
      angel: {
        ground: ['gggggggggssggggggggg', 'gggggggssssssggggggg', 'ggggggssssssssgggggg', 'ssssssssssssssssssss', 'ssssssssssssssssssss', 'ggggggssssssssgggggg', 'gggggggssssssggggggg', 'gggggggggssggggggggg'],
        props: [['angel', 9, 3, 2, 2], ['urn', 6, 1, 1, 1], ['urn', 13, 1, 1, 1], ['urn', 6, 6, 1, 1], ['urn', 13, 6, 1, 1], ['yew', 2, 1, 3, 1], ['yew', 15, 6, 3, 1], ['tomb', 3, 6, 2, 1], ['tomb', 15, 1, 2, 1], ['bench', 5, 3, 1, 1], ['bench', 14, 4, 1, 1], ['yewtree', 0, 0, 1, 1], ['yewtree', 19, 7, 1, 1]],
        maybe: [['grave', 1, 2, 1, 1], ['grave', 18, 5, 1, 1], ['cross', 1, 7, 1, 1], ['cross', 18, 0, 1, 1]],
        lamps: [[6.6, 3], [13.4, 5]], civ: [[0, 5], [19, 2], [0, 7]], box: [[0, 1], [19, 6]],
      },
    },
  },
};

// a street's name dropped into a sentence that was written with "on {street}" in it: in the Mercer Arcade, at Linden Park Station, on the Old Pier
export const whereabouts = (text, name) => { const P = Object.values(PLACES).find(p => Object.values(p.names).flat().includes(name)), mid = name.replace(/^The /, 'the '), on = P?.on || 'on'; return text.replace(/\b([Oo])n \{street\}/g, (_, o) => `${o === 'O' ? on[0].toUpperCase() + on.slice(1) : on} ${mid}`).replace(/^\{street\}/, name).replaceAll('{street}', mid); };
