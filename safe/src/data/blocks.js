// Pieces of street, each 20 tiles wide and 8 deep. A map is three of them stacked north to south, any of them
// possibly mirrored, with the van's end of the road at the bottom. The road (x 6 to 13) and its pavements always
// line up, so any piece fits against any other.
// ground: p pavement  r road  y yard  g grass  i indoors  w water  # building
export const KINDS = {   // h: height in metres. low: can be destroyed. top: can be stood on
  car: { h: 0.9 }, cab: { h: 0.95 }, police: { h: 0.95 }, bus: { h: 1.7, top: true }, van: { h: 1.6, top: true }, container: { h: 1.7, top: true }, digger: { h: 1.5 },
  planter: { h: 0.7, low: true }, bench: { h: 0.6, low: true }, bins: { h: 0.8, low: true }, barrier: { h: 0.7, low: true }, crates: { h: 0.8, low: true }, stack: { h: 1.4, as: 'crates' }, hedge: { h: 0.7, low: true }, grave: { h: 0.7, low: true }, stall: { h: 0.8, low: true }, heap: { h: 0.7, low: true }, pipes: { h: 0.7, low: true }, table: { h: 0.7, low: true }, counter: { h: 0.75, low: true }, freezer: { h: 0.7, low: true },
  statue: { h: 2.4 }, phonebox: { h: 2 }, pillarbox: { h: 1 }, shelter: { h: 1.9 }, skip: { h: 0.9 }, shelf: { h: 1.4 }, tree: { h: 2.4 }, tomb: { h: 0.85 }, fountain: { h: 0.8 }, pump: { h: 1.2 }, kiosk: { h: 2 }, fuse: { h: 1.2 },
  // what's in the other places (data/places.js)
  rail: { h: 1.1, low: true }, mannequin: { h: 1.6 }, display: { h: 0.75, low: true }, sofa: { h: 0.6, low: true }, diner: { h: 0.75, low: true }, palm: { h: 2.2 }, pillar: { h: 2.6 }, column: { h: 2.6 }, photobooth: { h: 2 }, escalator: { h: 2 },
  seats: { h: 0.8, low: true }, luggage: { h: 0.9, low: true }, vending: { h: 1.8 }, trolley: { h: 0.8, low: true }, steps: { h: 2 }, buffer: { h: 1.1 }, gate: { h: 0.95 },
  racking: { h: 2.2 }, pallet: { h: 0.9, low: true }, drums: { h: 0.9, low: true }, forklift: { h: 1.6 }, belt: { h: 0.75, low: true },
  block: { h: 0.6, low: true }, chair: { h: 1.8 }, floats: { h: 0.7, low: true }, towels: { h: 0.9, low: true }, board: { h: 2.4 }, tiers: { h: 1.05, top: true }, cubicle: { h: 2 }, lockers: { h: 1.8 },
  bandstand: { h: 0.5, top: true }, boat: { h: 0.7, low: true }, log: { h: 0.6, low: true }, picnic: { h: 0.7, low: true }, slide: { h: 1.6 }, roundabout: { h: 0.6 }, frame: { h: 1.7 }, seesaw: { h: 0.7, low: true }, spring: { h: 0.8, low: true }, roses: { h: 0.8, low: true }, yew: { h: 1.6 }, hut: { h: 2.2 },
  carousel: { h: 2.4 }, booth: { h: 2.2 }, striker: { h: 2.6 }, popcorn: { h: 1.5 }, deckchairs: { h: 0.7, low: true }, slots: { h: 1.6 }, pooltable: { h: 0.75 }, lifeboat: { h: 1.2 }, windbreak: { h: 1.8 }, telescope: { h: 1.3 }, helter: { h: 2.6 }, dodgem: { h: 0.75 },
  bollards: { h: 0.8, low: true }, trolleys: { h: 0.9, low: true }, machine: { h: 1.6 }, chiller: { h: 1.4 }, tank: { h: 2.4 }, duct: { h: 0.75 }, skylight: { h: 0.6 }, vent: { h: 1 },
  cross: { h: 0.9, low: true }, crypt: { h: 2.4 }, urn: { h: 1.3 }, yewtree: { h: 2.4 }, pew: { h: 0.75, low: true }, altar: { h: 0.95 }, broken: { h: 1.5 }, angel: { h: 2.4 },
};
const T = '####pprrrrrrrrpp####', all = r => Array(8).fill(r), edge = (x, zs, kind) => zs.map(z => ({ x, z, side: 'e', kind }));
// props: [kind, x, z, w, d]. maybe: the same, but only there some of the time. A list of kinds means one of them.
export const BLOCKS = {
  terrace: {
    in: { cinder: 3, lanes: 2, gallows: 2, bellwether: 1, linden: 1 }, ground: all(T),
    props: [[['car', 'cab'], 6, 1, 1, 3], ['car', 13, 4, 1, 3], ['barrier', 9, 3, 2, 1], ['bins', 4, 5, 1, 1], ['pillarbox', 15, 2, 1, 1]], maybe: [['crates', 11, 6, 1, 1], ['bins', 15, 0, 1, 1], ['barrier', 8, 6, 2, 1], ['bench', 4, 1, 1, 1]],
    lamps: [[5.75, 1.4], [14.25, 6.4]], civ: [[4, 7], [15, 5]], box: [[4, 3], [15, 7]],
  },
  yard: {
    in: { cinder: 3, docks: 2, lanes: 1, bellwether: 1 }, ground: all('####pprrrrrrrrppyyyy'), walls: edge(15, [0, 1, 2, 4, 5, 7], 'brick'),
    props: [['skip', 17, 1, 1, 2], ['crates', 18, 4, 1, 1], ['stack', 19, 1, 1, 1], ['bins', 16, 7, 1, 1], ['car', 8, 2, 3, 1], ['barrier', 10, 6, 2, 1]], maybe: [['crates', 17, 6, 1, 1], ['bins', 4, 4, 1, 1], ['crates', 12, 4, 1, 1], ['pipes', 18, 6, 2, 1]],
    lamps: [[5.75, 5.4], [14.25, 0.8]], civ: [[19, 3], [18, 7]], box: [[19, 5], [4, 1]],
  },
  shop: {
    in: { lanes: 3, bellwether: 2, cinder: 1, linden: 1 }, ground: all('iiiiiprrrrrrrrpp####'), shop: { x: 0, z: 0, w: 5, d: 8 },
    walls: [...[0, 1, 2, 3, 4].flatMap(x => [{ x, z: -1, side: 's', kind: 'wall' }, { x, z: 7, side: 's', kind: 'wall' }]), ...edge(4, [0, 7], 'wall'), ...edge(4, [1, 3, 4, 6], 'window')],
    props: [['shelf', 1, 1, 1, 2], ['shelf', 3, 4, 1, 2], ['counter', 0, 5, 1, 2], ['freezer', 3, 1, 1, 1], [['car', 'police'], 7, 4, 3, 1], ['barrier', 11, 1, 2, 1], ['bins', 15, 6, 1, 1]], maybe: [['crates', 12, 6, 1, 1], ['pillarbox', 15, 1, 1, 1], ['crates', 1, 4, 1, 1]],
    lamps: [[14.25, 3.4]], civ: [[0, 0], [1, 7], [0, 3]], box: [[4, 0], [15, 4]],
  },
  crossroads: {
    in: { bellwether: 3, cinder: 2, gallows: 2, docks: 1, lanes: 1 }, ground: [T, 'pppppprrrrrrrrpppppp', ...Array(4).fill('r'.repeat(20)), 'pppppprrrrrrrrpppppp', T], cross: [2, 6],
    props: [['cab', 2, 3, 3, 1], ['car', 15, 4, 3, 1], ['police', 9, 2, 1, 3], ['barrier', 6, 6, 2, 1], ['bins', 1, 1, 1, 1], ['planter', 16, 6, 2, 1]], maybe: [['barrier', 12, 1, 2, 1], ['crates', 13, 5, 1, 1], ['bench', 17, 1, 1, 1], ['barrier', 5, 4, 1, 1]],
    lamps: [[5.6, 1.2], [14.4, 6.8]], civ: [[0, 6], [19, 1], [18, 6]], box: [[3, 1], [19, 6]],
  },
  square: {
    in: { bellwether: 3, lanes: 2, linden: 2, gallows: 1 }, ground: all('##pppppppppppppppp##'),
    props: [['statue', 9, 3, 2, 1], ['planter', 5, 1, 2, 1], ['planter', 13, 1, 2, 1], ['planter', 5, 6, 2, 1], ['planter', 13, 6, 2, 1], ['phonebox', 3, 3, 1, 1], ['bench', 7, 4, 1, 1], ['bench', 12, 4, 1, 1]], maybe: [['stall', 15, 3, 2, 1], ['bins', 2, 6, 1, 1], ['barrier', 9, 6, 2, 1], ['barrier', 9, 0, 2, 1]],
    lamps: [[4.5, 4.6], [15.5, 4.6]], civ: [[2, 1], [17, 6]], box: [[2, 4], [17, 1]],
  },
  park: {
    in: { linden: 4, gallows: 2, bellwether: 1 }, ground: all('ggggpprrrrrrrrppgggg'), walls: [...edge(3, [0, 1, 3, 4, 6, 7], 'rail'), ...edge(15, [0, 1, 2, 4, 5, 7], 'rail')],
    props: [['tree', 1, 1, 1, 1], ['tree', 18, 2, 1, 1], ['tree', 2, 6, 1, 1], ['tree', 17, 6, 1, 1], ['hedge', 1, 3, 2, 1], ['hedge', 17, 4, 2, 1], [['car', 'cab'], 12, 1, 1, 3], ['barrier', 7, 5, 2, 1]], maybe: [['bench', 0, 5, 1, 1], ['bench', 16, 0, 1, 1], ['crates', 9, 2, 1, 1], ['bins', 5, 3, 1, 1], ['barrier', 10, 6, 2, 1]],
    lamps: [[5.75, 2.4], [14.25, 5.6]], civ: [[0, 7], [19, 0], [19, 7]], box: [[0, 1], [19, 5]],
  },
  roadworks: {
    in: { cinder: 3, docks: 2, bellwether: 1, lanes: 1 }, ground: [T, T, '####pprryyyyrrpp####', '####pprryyyyrrpp####', '####pprryyyyrrpp####', '####pprrrrrrrrpp####', T, T],
    props: [['digger', 8, 2, 2, 2], ['heap', 11, 3, 2, 1], ['barrier', 6, 6, 2, 1], ['barrier', 9, 6, 2, 1], ['barrier', 10, 0, 2, 1], ['pipes', 6, 1, 2, 1], ['bins', 15, 5, 1, 1]], maybe: [['heap', 7, 4, 1, 1], ['crates', 12, 5, 1, 1], ['barrier', 13, 1, 1, 1], ['skip', 13, 6, 1, 2]],
    lamps: [[5.75, 4.4], [14.25, 1.4]], civ: [[4, 0], [15, 7]], box: [[4, 5], [15, 2]],
  },
  market: {
    in: { lanes: 4, bellwether: 2, linden: 1, docks: 1 }, ground: all(T),
    props: [['stall', 6, 1, 2, 1], ['stall', 9, 1, 2, 1], ['stall', 12, 1, 2, 1], ['stall', 7, 4, 2, 1], ['stall', 11, 4, 2, 1], ['crates', 5, 3, 1, 1], ['crates', 14, 5, 1, 1], ['stack', 10, 6, 1, 1]], maybe: [['stall', 6, 6, 2, 1], ['stall', 12, 6, 2, 1], ['bins', 4, 6, 1, 1], ['table', 15, 3, 1, 1]],
    lamps: [[5.75, 5.6], [14.25, 2.6]], civ: [[4, 2], [15, 0], [15, 7]], box: [[4, 4], [15, 1]],
  },
  forecourt: {
    in: { cinder: 2, docks: 2, gallows: 1, bellwether: 1 }, ground: [T, '####pprrrrrrrrrrrrrr', '####pprrrrrrrrrrrr##', '####pprrrrrrrrrrrr##', '####pprrrrrrrrrrrr##', '####pprrrrrrrrrrrr##', '####pprrrrrrrrrrrrrr', T],
    props: [['pump', 15, 2, 1, 1], ['pump', 15, 5, 1, 1], [['car', 'cab'], 16, 3, 1, 3], ['car', 8, 3, 3, 1], ['barrier', 6, 6, 2, 1], ['stack', 19, 1, 1, 1]], maybe: [['crates', 18, 6, 1, 1], ['barrier', 11, 6, 2, 1], ['bins', 4, 2, 1, 1], ['pipes', 9, 1, 2, 1]],
    lamps: [[5.75, 1.6], [14.4, 3.9]], civ: [[18, 1], [19, 6]], box: [[17, 2], [4, 6]], glow: [[15.5, 3.9, '#dff4ff']],
  },
  canal: {
    in: { docks: 4, linden: 2, gallows: 1 }, ground: [T, T, 'pppppprrrrrrrrpppppp', 'wwwwpprrrrrrrrppwwww', 'wwwwpprrrrrrrrppwwww', 'pppppprrrrrrrrpppppp', T, T], walls: [...edge(3, [3, 4], 'parapet'), ...edge(15, [3, 4], 'parapet')],
    props: [[['car', 'police'], 11, 2, 1, 3], ['barrier', 7, 5, 2, 1], ['crates', 1, 2, 1, 1], ['crates', 18, 5, 1, 1], ['bench', 17, 2, 1, 1], ['bins', 4, 0, 1, 1]], maybe: [['barrier', 7, 1, 2, 1], ['barrier', 12, 6, 2, 1], ['crates', 9, 3, 1, 1], ['pipes', 1, 5, 2, 1]],
    lamps: [[5.75, 2.3], [14.25, 5.7]], civ: [[0, 5], [19, 2], [0, 2]], box: [[3, 5], [16, 5]],
  },
  crash: {
    in: { bellwether: 2, cinder: 1, lanes: 1, gallows: 2, linden: 1 }, ground: all(T),
    props: [['bus', 7, 2, 6, 3], ['shelter', 15, 1, 1, 1], ['bins', 14, 5, 1, 1], ['car', 8, 7, 3, 1], ['crates', 5, 6, 1, 1]], maybe: [['barrier', 10, 0, 2, 1], ['barrier', 12, 6, 2, 1], ['pillarbox', 4, 1, 1, 1], ['barrier', 6, 0, 2, 1]],
    lamps: [[5.75, 5.2], [14.25, 0.7]], civ: [[4, 4], [15, 6]], box: [[4, 2], [15, 7]], fire: [[10, 3]],
  },
  depot: {
    in: { docks: 4, cinder: 1 }, ground: ['####yyyyyyyyyyyy####', ...Array(6).fill('##yyyyyyyyyyyyyyyy##'), '####yyyyyyyyyyyy####'],
    props: [['container', 5, 1, 3, 1], ['container', 12, 2, 1, 3], ['container', 14, 6, 3, 1], ['crates', 9, 3, 1, 1], ['stack', 8, 5, 1, 1], ['pipes', 3, 4, 2, 1], ['crates', 16, 2, 1, 1]], maybe: [['container', 8, 0, 3, 1], ['barrier', 10, 6, 2, 1], ['heap', 6, 6, 1, 1], ['skip', 2, 1, 1, 2]],
    lamps: [[7.2, 3.4], [14.6, 0.9]], civ: [[2, 6], [17, 4]], box: [[2, 3], [17, 1]],
  },
  churchyard: {
    in: { gallows: 4, linden: 2 }, ground: all('ggggpprrrrrrrrpp####'), walls: edge(3, [0, 1, 2, 5, 6, 7], 'brick'),
    props: [['grave', 0, 1, 1, 1], ['grave', 2, 1, 1, 1], ['grave', 1, 3, 1, 1], ['tomb', 1, 5, 2, 1], ['tree', 0, 6, 1, 1], [['car', 'cab'], 13, 2, 1, 3], ['barrier', 8, 2, 2, 1], ['car', 7, 5, 3, 1]], maybe: [['grave', 3, 3, 1, 1], ['bins', 15, 6, 1, 1], ['barrier', 11, 6, 2, 1], ['bench', 5, 4, 1, 1]],
    lamps: [[5.75, 3.6], [14.25, 7.2]], civ: [[0, 3], [3, 7]], box: [[3, 0], [15, 1]],
  },
};
export const FOOT = { ground: Array(4).fill(T), props: [['van', 11, 1, 2, 3]], maybe: [['bins', 4, 2, 1, 1], ['barrier', 6, 0, 1, 1]], lamps: [[5.75, 1.4]], start: [[8, 1], [9, 2], [7, 2], [9, 0]], exit: [9, 3] };
