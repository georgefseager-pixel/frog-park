// The sorts of building, in the order the map data numbers them (tools/common.py). Only ever add to the end.
export const KINDS = ['unknown', 'home', 'food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech',
  'learning', 'worship', 'office', 'industry', 'station', 'farm', 'shop', 'landmark', 'outbuilding', 'hotel', 'civic'];

export const COLOUR = {
  unknown: '#d2c19b', home: '#d9c8a2', food: '#5f8a3a', eats: '#a8ad4c', medicine: '#c2406a', tools: '#cc7a2c',
  fuel: '#7a4d97', arms: '#234670', gear: '#2f7f7c', tech: '#2f7f7c', learning: '#99683f', worship: '#7f8fae',
  office: '#b3ab98', industry: '#a8957c', station: '#626b70', farm: '#bba85f', shop: '#db9d5e', landmark: '#dcae3a',
  outbuilding: '#e0d3b2', hotel: '#b18fb5', civic: '#93a698'
};

// The six supplies
const I = 'stroke="#191f24" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
const THING = {
  food: `<path d="M7 8v17c0 2 4 3.500 9 3.500s9-1.500 9-3.500V8" fill="#c4281c" ${I}/><ellipse cx="16" cy="8" rx="9" ry="3.500" fill="#c3c9b8" ${I}/><path d="M7 14c2 2 16 2 18 0v7c-2 2-16 2-18 0z" fill="#f8f1de" ${I}/><circle cx="16" cy="19" r="2.600" fill="#66773f"/>`,
  water: `<path d="M13 3h6v5c0 2 4 3 4 7v12c0 1.500-1 2-2 2H11c-1 0-2-.5-2-2V15c0-4 4-5 4-7z" fill="#9cc4cf" ${I}/><path d="M9 18h14v7H9z" fill="#33608c" ${I}/><path d="M12.500 3h7v3h-7z" fill="#191f24"/>`,
  medicine: `<path d="M5 11h22v15H5z" fill="#f8f1de" ${I}/><path d="M11 11V7h10v4" fill="none" ${I}/><path d="M16 14v9M11.500 18.500h9" stroke="#c4281c" stroke-width="4" fill="none"/>`,
  materials: `<path d="M3 20l22-5 3 5-22 6z" fill="#a77a4b" ${I}/><path d="M4 12l21-6 3 5L7 18z" fill="#cfa06a" ${I}/><path d="M9 14l1 0M22 10l1 0M11 22l1 0" ${I}/>`,
  fuel: `<path d="M7 9l4-4h9l5 5v18H7z" fill="#66773f" ${I}/><path d="M12 14l8 9M20 14l-8 9" stroke="#191f24" stroke-width="2.200" fill="none"/><path d="M12 5V3h6v2" fill="none" ${I}/>`,
  ammo: `<path d="M7 14h6v14H7zM14 11h6v17h-6zM21 14h6v14h-6z" fill="#dfa23b" ${I}/><path d="M7 14c0-4 1.500-6 3-7 1.500 1 3 3 3 7zM14 11c0-4 1.500-6 3-7 1.500 1 3 3 3 7zM21 14c0-4 1.500-6 3-7 1.500 1 3 3 3 7z" fill="#b4522a" ${I}/>`
};
export const thing = k => `<svg class="thing" viewBox="0 0 32 32" aria-hidden="true">${THING[k]}</svg>`;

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
ICON.tech = ICON.gear; ICON.office = ICON.industry; ICON.civic = ICON.hotel = ICON.landmark;
ICON.unknown = ICON.farm = ICON.outbuilding = ICON.home;
export const svg = (k, colour) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${colour ? ` style="--c:${colour}"` : ''}><path d="${ICON[k] || ICON.home}"/></svg>`;
