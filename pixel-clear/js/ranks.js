// The player's profile: who she is, what a win is worth, the ranks that
// experience buys, and which rank opens which chapters.
//
// The ladder is meant to grow. When chapters are added, add ranks at the end:
// nothing here says "finished". The profile always shows one more rank above
// the last, still a mystery, and BEYOND is how far away it looks.

export const PLAYER = 'Rosie';

// Experience for the first win of a level, by the stars of its chapter (6 is
// the skull). Winning the same level again gives nothing.
export const XP_FOR = [0, 10, 20, 30, 40, 50, 80];

// Lowest first. `opens`: chapters with this many stars open at this rank.
// The pictures are art/rank/<id>.webp.
export const RANKS = [
  { id: 'tadpole', name: 'Tadpole', xp: 0, opens: 1 },
  { id: 'polliwog', name: 'Polliwog', xp: 200, opens: 2 },
  { id: 'froglet', name: 'Froglet', xp: 700, opens: 3 },
  { id: 'hopper', name: 'Hopper', xp: 1800 },
  { id: 'lilyleaper', name: 'Lily Leaper', xp: 3200, opens: 4 },
  { id: 'flycatcher', name: 'Fly Catcher', xp: 5000 },
  { id: 'treefrog', name: 'Tree Frog', xp: 7000, opens: 5 },
  { id: 'bullfrog', name: 'Bullfrog', xp: 9500 },
  { id: 'guardian', name: 'Pond Guardian', xp: 12000, opens: 6 },
  { id: 'frogprincess', name: 'Frog Princess', xp: 15000 },
];
export const BEYOND = 25000;

// The rank (its place in RANKS) that this much experience has reached.
export const rankAt = (xp) => RANKS.reduce((at, r, i) => (xp >= r.xp ? i : at), 0);
// The rank that opens chapters with this many stars.
export const gateFor = (stars) => Math.max(0, RANKS.findIndex((r) => r.opens === stars));
