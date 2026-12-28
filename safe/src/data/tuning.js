// Every number the fight runs on. Change them here, then run `npm test` and `node tools/balance.mjs`.
export const T = {
  sight: 10,            // tiles anybody can see
  eye: 1.2,             // eye height above whatever you stand on
  halfCover: 20,        // aim lost shooting at somebody behind low cover
  fullCover: 40,
  braceBonus: 20,       // more on top, if they are braced
  highGround: 15,       // aim gained shooting down
  highStep: 1,          // how much higher counts as high
  flankCrit: 40,        // crit chance gained by getting round somebody's cover
  mothFlankCrit: 15,
  dialledIn: 15,        // aim gained on somebody you have just missed
  reaction: 0.75,       // overwatch shots are this fraction as likely to hit
  bleedTurns: 3,
  hearing: 12,          // moths within this many tiles of a shot drift towards it
  drift: 3,
  minHit: 5, maxHit: 100,
  nestEvery: 3,         // turns between grubs crawling out of the clutch
  nestLimit: 3,         // it stops while this many of its grubs are alive
  barrierTurns: 2,
  thumpRadius: 2.3,
  fragRadius: 1.9,
  arcJump: 3.6,
  flareRadius: 4.2, flareTurns: 2, inLight: 10,   // aim gained on something standing in the light
  boxLight: 6.5,        // how far a fuse box lights the street round it
  darkSight: 7,         // how far anybody sees on a street with no lights
  markAim: 20, markDmg: 1, bloodHeal: 2, salvoAim: -15,
  mineReach: 1.5,
  curlMost: 1, curlBeside: 2,   // the most a hit does to somebody curled up, and what it takes off a hit on anybody beside them
  ward: 4.2,            // how close to a Luna its protection reaches
  zone: 24,             // the van's end of the street: everything from this row south
  gennyHp: 14,
  // ---- the run ----
  nights: 8,            // the last one is the nest
  roster: 4,            // people at the start
  carry: 2,             // things one person can carry
  budget: [12, 2.6],    // moths on a street: first number, plus the second for each night
  threat: [0.82, 0.95, 1.12],
  darkBudget: 1.2,      // more on the last night for every district that has gone dark
  heal: [1, 2],         // health got back overnight without the Medbay: after a fight, and after a night off
  woundNights: 3,       // a night off counts double
};
