// The player's profile: who she is, what a win is worth, the ranks that
// experience buys, and which rank opens which chapters.
//
// The ladder is meant to grow. When chapters are added, add ranks at the end:
// nothing here says "finished". The profile always shows one more rank above
// the last, still a mystery, and BEYOND is how far away it looks.

export const PLAYER = 'Rosie';

// Experience for the first win of a level, by the stars of its chapter (6 is
// the skull, 7 two skulls, 8 three). Winning the same level again gives nothing.
export const XP_FOR = [0, 10, 20, 30, 40, 50, 80, 120, 180];

// Lowest first. `opens`: chapters with this many stars open at this rank.
// The pictures are art/rank/<id>.webp.
export const RANKS = [
  { id: 'tadpole', name: 'Tadpole', xp: 0, opens: 1 },
  { id: 'polliwog', name: 'Polliwog', xp: 250, opens: 2 },
  { id: 'froglet', name: 'Froglet', xp: 1050, opens: 3 },
  { id: 'hopper', name: 'Hopper', xp: 2900 },
  { id: 'lilyleaper', name: 'Lily Leaper', xp: 5250, opens: 4 },
  { id: 'flycatcher', name: 'Fly Catcher', xp: 8200 },
  { id: 'treefrog', name: 'Tree Frog', xp: 12500, opens: 5 },
  { id: 'bullfrog', name: 'Bullfrog', xp: 17000 },
  { id: 'guardian', name: 'Pond Guardian', xp: 21800, opens: 6 },
  { id: 'frogprincess', name: 'Frog Princess', xp: 26500 },
  { id: 'frogqueen', name: 'Frog Queen', xp: 31000, opens: 7 },
  { id: 'frogempress', name: 'Frog Empress', xp: 39500 },
  { id: 'fairyfrogmother', name: 'Fairy Frogmother', xp: 48000, opens: 8 },
  { id: 'froggoddess', name: 'Frog Goddess', xp: 57000 },
];
export const BEYOND = 84000;

// The ranks ask for more as chapters are added. A rank once reached is never
// taken back: the game remembers the highest (ui.js). WAS is what the first
// eleven ranks cost when the game first had ranks, and places a game that was
// saved before ranks were remembered.
export const WAS = [0, 250, 900, 2100, 3600, 5500, 7500, 10000, 12500, 15500, 20000];

// The rank (its place in RANKS) that this much experience has reached.
export const rankAt = (xp) => RANKS.reduce((at, r, i) => (xp >= r.xp ? i : at), 0);
// The rank that opens chapters with this many stars.
export const gateFor = (stars) => Math.max(0, RANKS.findIndex((r) => r.opens === stars));
