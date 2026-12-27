// The squad. Rae and Frog are cast. Three and Four are stand-ins with their visors down until George casts them.
export const SQUAD = {
  rabbit: {
    callsign: 'Rabbit', name: 'Rae', full: 'Rae', role: 'Breacher', color: '#ff4d5e', cast: true,
    hp: 8, move: 6, aim: 70, weapon: 'shotgun', powers: ['bolt', 'thump'],
    passive: { id: 'red', name: 'Seeing red', text: 'The first kill she makes each turn gives her an action back.' },
    bio: 'First through every door. Has been written up eleven times and has kept all eleven.',
  },
  frog: {
    callsign: 'Frog', name: 'Freddie', full: 'Freddie Fraygill', role: 'Marksman', color: '#7ee04a', cast: true,
    hp: 6, move: 5, aim: 80, weapon: 'rifle', powers: ['leap', 'after'],
    passive: { id: 'vantage', name: 'Vantage', text: 'Hits harder from high ground: 1 more damage, 10 more aim.' },
    bio: "The General's son. Everybody was ready to hate him, and then they saw him shoot.",
  },
  three: {
    callsign: 'Three', name: 'Three', full: 'Not cast yet', role: 'Guardian', color: '#ffb02e', cast: false,
    hp: 9, move: 5, aim: 70, weapon: 'lmg', powers: ['barrier', 'frag'],
    passive: { id: 'steady', name: 'Steady', text: 'Reaction shots are as accurate as ordinary ones.' },
    bio: 'File sealed.',
  },
  four: {
    callsign: 'Four', name: 'Four', full: 'Not cast yet', role: 'Field tech', color: '#45b8ff', cast: false,
    hp: 7, move: 5, aim: 72, weapon: 'smg', powers: ['patch', 'arc'],
    passive: { id: 'medic', name: 'Medic', text: 'Stops a teammate bleeding out from 5 tiles away.' },
    bio: 'File sealed.',
  },
};

// The moths: stand-in monsters for Phase 1.
export const MOTHS = {
  grub:   { name: 'Grub', hp: 3, move: 6, aim: 75, melee: [2, 3], cover: false, climbs: true, tip: 'Fast. Bites. Cover does nothing against it.' },
  duster: { name: 'Duster', hp: 4, move: 5, aim: 60, weapon: 'dust', cover: true, climbs: true, tip: 'Shoots from cover. Get round the side of it.' },
  atlas:  { name: 'Atlas', hp: 10, move: 4, aim: 75, melee: [3, 5], armour: 1, cover: false, smashes: true, tip: 'Armoured. Goes through low cover to reach you.' },
  clutch: { name: 'Clutch', hp: 12, move: 0, aim: 0, cover: false, still: true, tip: 'A grub crawls out of it every few turns. Destroy it.' },
};
