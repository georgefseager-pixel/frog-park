// The squad. Rae, Freddie and Beatrix are cast. The numbered ones are stand-ins with their visors down until George casts them.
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
    callsign: 'Three', name: 'Three', full: 'Not cast yet', role: 'Guardian', color: '#a88bff', cast: false,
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
  wasp: {
    callsign: 'Wasp', name: 'Beatrix', full: 'Beatrix Kindley', role: 'Scout', color: '#ffe433', cast: true,
    hp: 6, move: 7, aim: 72, weapon: 'pistols', powers: ['slip', 'mark'],
    passive: { id: 'light', name: 'Light feet', text: 'Reaction shots at her are half as likely to hit.' },
    bio: 'Learns how everybody takes their tea. Nobody has ever heard her raise her voice, or heard her coming.',
  },
  six: {
    callsign: 'Six', name: 'Six', full: 'Not cast yet', role: 'Vanguard', color: '#dfe6f5', cast: false,
    hp: 8, move: 6, aim: 68, weapon: 'carbine', powers: ['lunge', 'guard'],
    passive: { id: 'rooted', name: 'Unshaken', text: 'Takes 1 less damage from bites.' },
    bio: 'File sealed.',
  },
  seven: {
    callsign: 'Seven', name: 'Seven', full: 'Not cast yet', role: 'Signals', color: '#2fd6c3', cast: false,
    hp: 7, move: 5, aim: 72, weapon: 'smg', powers: ['swap', 'flare'],
    passive: { id: 'spotter', name: 'Spotter', text: 'Sees 3 tiles further than anybody else.' },
    bio: 'File sealed.',
  },
  eight: {
    callsign: 'Eight', name: 'Eight', full: 'Not cast yet', role: 'Engineer', color: '#ff8436', cast: false,
    hp: 8, move: 5, aim: 70, weapon: 'carbine', powers: ['salvo', 'mine'],
    passive: { id: 'hands', name: 'Quick hands', text: 'Reloading costs no action.' },
    bio: 'File sealed.',
  },
};

// The moths: stand-in monsters until George decides what is really out there.
// cost: how much of a street's budget one uses up. from: the first night it can turn up.
export const MOTHS = {
  grub:   { name: 'Grub', cost: 1, from: 1, hp: 3, move: 6, aim: 75, melee: [2, 3], cover: false, climbs: true, tip: 'Fast. Bites. Cover does nothing against it.' },
  duster: { name: 'Duster', cost: 1.9, from: 1, hp: 4, move: 5, aim: 60, weapon: 'dust', cover: true, climbs: true, flies: true, tip: 'Shoots from cover. Get round the side of it.' },
  hawk:   { name: 'Hawk', cost: 1.7, from: 2, hp: 4, move: 9, aim: 80, melee: [2, 3], cover: false, climbs: true, flies: true, dives: true, tip: 'Dives, bites and is gone again. Overwatch catches it on the way in.' },
  weaver: { name: 'Weaver', cost: 1.7, from: 3, hp: 5, move: 4, aim: 65, weapon: 'silk', cover: true, climbs: true, tip: 'Spits silk. Anybody it hits loses an action next turn.' },
  luna:   { name: 'Luna', cost: 2.4, from: 4, hp: 6, move: 5, aim: 0, cover: true, climbs: true, flies: true, wards: true, tip: 'Every moth within 4 tiles of it takes 1 less damage. Kill it first.' },
  atlas:  { name: 'Atlas', cost: 3.2, from: 3, hp: 10, move: 4, aim: 75, melee: [3, 5], armour: 1, cover: false, smashes: true, tip: 'Armoured. Goes through low cover to reach you.' },
  clutch: { name: 'Clutch', hp: 12, move: 0, aim: 0, cover: false, still: true, tip: 'A grub crawls out of it every few turns. Destroy it.' },
};
