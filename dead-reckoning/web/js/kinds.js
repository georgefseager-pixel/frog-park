// The sorts of building, in the order the map data numbers them (tools/common.py). Only ever add to the end.
export const KINDS = ['unknown', 'home', 'food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech',
  'learning', 'worship', 'office', 'industry', 'station', 'farm', 'shop', 'landmark', 'outbuilding', 'hotel', 'civic'];

export const COLOUR = {
  unknown: '#b9b2a2', home: '#c4bba6', food: '#9cc25e', eats: '#c9cc63', medicine: '#ec6d91', tools: '#f0983f',
  fuel: '#b98ad6', arms: '#7fa6dd', gear: '#5cc0b8', tech: '#5cc0b8', learning: '#d49a63', worship: '#a9b8d6',
  office: '#c0b9a8', industry: '#c2ad8e', station: '#a7b3ba', farm: '#d5c377', shop: '#eeb274', landmark: '#f2c14e',
  outbuilding: '#b9b2a2', hotel: '#cfa9d3', civic: '#b0c2b2'
};

// The six supplies, as plain little marks. Lying about in a building they're photographs (`item`)
const THING = {
  food: 'M6.500 6.200v11.600c0 1.200 2.500 2.200 5.500 2.200s5.500-1 5.500-2.200V6.200M12 8.400c3 0 5.500-1 5.500-2.200S15 4 12 4 6.500 5 6.500 6.200s2.500 2.200 5.500 2.200zM6.500 10.500c1 1 3 1.500 5.500 1.500s4.500-.5 5.500-1.500',
  water: 'M12 3.500c4.200 5.200 6 7.900 6 10.800a6 6 0 0 1-12 0c0-2.900 1.800-5.600 6-10.800zM9.200 14.600a2.900 2.900 0 0 0 2.300 2.700',
  medicine: 'M4.500 8h15v11.500h-15zM9 8V5h6v3M12 10.800v6M9 13.800h6',
  materials: 'M3.500 14.500 18 9.800l2.500 3.400L6 18zM3.500 14.500V11L18 6.300l2.500 3.400v3.500',
  fuel: 'M5.500 8 9 4.500h6.500L18.500 8v11.500h-13zM9 11l6 5.500M15 11l-6 5.500M10.500 4.500V7',
  ammo: 'M5 20v-8c0-2.600.9-4.200 2.300-5 1.400.8 2.300 2.400 2.300 5v8zM14.400 20v-8c0-2.600.9-4.200 2.300-5 1.400.8 2.300 2.400 2.300 5v8zM5 16h4.600M14.400 16H19'
};
export const thing = k => `<svg class="thing" viewBox="0 0 24 24" aria-hidden="true"><path d="${THING[k]}"/></svg>`;
export const cut = k => `<img class="item cut" src="pics/things/cut/${k}.webp" alt="" decoding="sync" draggable="false">`;      // the same, cut out: its own shape
export const item = k => `<img class="item" src="pics/things/${k}.webp" alt="" decoding="sync" draggable="false">`;

// What the key shows. `kinds` are the building sorts that light up when you tap the row.
export const KEY = [
  { id: 'food', label: 'Food shops', gives: 'The big prize. Everyone else thinks so too.', kinds: ['food'] },
  { id: 'eats', label: 'Pubs, cafés, restaurants', gives: 'A little food each, but there are thousands.', kinds: ['eats'] },
  { id: 'medicine', label: 'Medicine', gives: 'Chemists, GPs, vets, hospitals.', kinds: ['medicine'] },
  { id: 'tools', label: 'Tools and materials', gives: 'DIY stores, merchants, garages, fire stations.', kinds: ['tools'] },
  { id: 'fuel', label: 'Fuel', gives: 'Petrol stations.', kinds: ['fuel'] },
  { id: 'arms', label: 'Weapons', gives: 'Police stations, barracks, prisons.', kinds: ['arms'] },
  { id: 'gear', label: 'Gear and electronics', gives: 'Outdoor, sports and phone shops.', kinds: ['gear', 'tech'] },
  { id: 'learning', label: 'Schools and libraries', gives: 'Somewhere to learn. Big halls, too.', kinds: ['learning'] },
  { id: 'shop', label: 'Other shops', gives: 'Clothes, furniture, haircuts.', kinds: ['shop'] },
  { id: 'industry', label: 'Industry and offices', gives: 'Large, plain and often empty.', kinds: ['industry', 'office'] },
  { id: 'station', label: 'Stations', gives: 'Crowded when it happened.', kinds: ['station'] },
  { id: 'worship', label: 'Places of worship', gives: 'Thick walls, few windows.', kinds: ['worship'] },
  { id: 'landmark', label: 'Landmarks and public buildings', gives: '', kinds: ['landmark', 'civic', 'hotel'] },
  { id: 'home', label: 'Homes', gives: 'A bit of anything.', kinds: ['home'] }
];

// Little drawings, on a 24 by 24 square. Used on the map, in the key and in search.
export const ICON = {
  food: 'M7 5h10M7 5v14h10V5M7 9h10M7 15h10',
  eats: 'M6 9h10v5a5 5 0 0 1-10 0zM16 10h2a2 2 0 0 1 0 5h-2M9 3v3M13 3v3',
  medicine: 'M12 5v14M5 12h14',
  tools: 'M5 19l8-8M11 7a4 4 0 0 1 6-2l-3 3 2 2 3-3a4 4 0 0 1-5 6z',
  fuel: 'M7 7h7l3 3v10H7zM9 7V4h4v3M10 12l4 4M14 12l-4 4',
  water: 'M12 4c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z',
  materials: 'M4 7h16v4H4zM4 14h16v4H4z',
  ammo: 'M9 20V10c0-3 1-5 3-6 2 1 3 3 3 6v10zM9 16h6',
  arms: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 2v6M12 16v6M2 12h6M16 12h6',
  gear: 'M7 9a5 5 0 0 1 10 0v10H7zM10 4h4M9 13h6v3H9z',
  learning: 'M12 7c-2-2-5-2-8-1v12c3-1 6-1 8 1 2-2 5-2 8-1V6c-3-1-6-1-8 1zM12 7v12',
  station: 'M8 4h8a2 2 0 0 1 2 2v9H6V6a2 2 0 0 1 2-2zM6 11h12M8 15l-2 5M16 15l2 5',
  worship: 'M12 3v5M9.500 5.500h5M7 20v-8l5-4 5 4v8z',
  landmark: 'M5 9l7-5 7 5zM7 9v9M12 9v9M17 9v9M5 19h14',
  shop: 'M5 9l1-4h12l1 4M6 9v10h12V9M5 9h14M10 19v-6h4v6',
  street: 'M8 4L6 20M16 4l2 16M12 5v3M12 11v3M12 17v3',
  area: 'M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12zM12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  home: 'M4 12l8-7 8 7M6 11v8h12v-8',
  industry: 'M4 20V10l5 3v-3l5 3v-3l6 4v6z'
};
// What your places are for
ICON.beds = 'M3 19V7M3 16h18v3M21 16v-2.500a3 3 0 0 0-3-3h-7V16M7 10.500a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400'; ICON.lookout = 'M2.500 12c3-4.700 6-6.500 9.500-6.500s6.500 1.800 9.500 6.500c-3 4.700-6 6.500-9.500 6.500S5.500 16.700 2.500 12zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400';
ICON.kitchen = ICON.food; ICON.infirmary = ICON.medicine; ICON.workshop = ICON.tools; ICON.armoury = ICON.arms;
ICON.tech = ICON.gear; ICON.office = ICON.industry; ICON.civic = ICON.hotel = ICON.landmark;
ICON.unknown = ICON.farm = ICON.outbuilding = ICON.home;
export const svg = (k, colour) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${colour ? ` style="--c:${colour}"` : ''}><path d="${ICON[k] || ICON.home}"/></svg>`;
