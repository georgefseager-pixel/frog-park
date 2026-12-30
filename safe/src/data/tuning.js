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
  antAim: -2,           // added to every Ant's aim, apart from the Moth's
  load: 1,              // tiles slower with somebody in your arms
  bleedTurns: 4,
  hearing: 12,          // moths within this many tiles of a shot drift towards it
  drift: 3,
  minHit: 5, maxHit: 100,
  nestEvery: 3,         // turns between grubs crawling out of the clutch
  nestLimit: 3,         // it stops while this many of its grubs are alive
  thumpRadius: 2.3,
  fragRadius: 1.9,
  arcJump: 3.6,
  flareRadius: 4.2, inLight: 10,   // aim gained on something standing in the light
  boxLight: 6.5,        // how far a fuse box lights the street round it
  darkSight: 7,         // how far anybody sees on a street with no lights
  markAim: 20, markDmg: 1, bloodHeal: 2,
  mineReach: 1.5,
  curlMost: 1, curlBeside: 2,   // the most a hit does to somebody curled up, and what it takes off a hit on anybody beside them
  ward: 4.2,            // how close to a Luna its protection reaches
  dugIn: 1,             // taken off every hit on somebody who's cut off, until one of you gets to them
  callWave: 1.9,        // how much of the budget goes after them at a time, at the most
  zone: 24,             // the van's end of the street: everything from this row south
  gennyHp: 14,
  // ---- what the later Ants do ----
  burst: 1.6, burstDmg: [3, 4],     // a Blister going off: how wide, and how hard
  acid: 1.7, acidDmg: [2, 4], lob: 13,   // where a Bombardier's acid lands: how wide, how hard, and how far it can throw
  venomTurns: 3,        // turns a Hornet's sting goes on hurting, 1 each. It never takes the last one
  shellArc: 0.15,       // how far round a Stag's shell goes: 0 is exactly half way, 1 all the way
  lurk: 3.2,            // how close a Mantis has to be before anybody sees it
  scream: 5.6,          // how far a Cicada's scream reaches
  // ---- the Moth ----
  mothHp: 78, mothDark: 4,   // its health, and how much more for every district that has gone dark
  mothSight: 24,        // how far it can see
  mothHunts: 2,         // times it goes for somebody before it takes to the air again
  mothPack: 4,          // no more are called in while this many of the others are alive
  dropRadius: 2.3, dropDmg: [5, 7], openDmg: 1,   // coming down: how wide, how hard, and how much more every hit does while it's stuck
  // ---- what people choose on the way up: data/skills.js ----
  rush: 2, keen: 2, calm: 20,   // Running start, First impressions and Blood in the water, No pressure
  hide: 2, hungry: 3,           // Thick skin, Big appetite
  lure: 30,                     // how much more an Ant wants Gregor than anybody else, with Over here
  near: 5.01, wardOf: 3.2, pair: 6, dazzle: 3.2, through: 6,   // how far these reach: Not today, The whole ward, And that one, Too bright, Straight through
  // ---- the run ----
  roster: 4,            // people at the start
  carry: 2,             // things one person can carry
  elsewhere: 0.7,       // how many jobs are somewhere that isn't a street: data/places.js
  flareOdds: 0.3,       // how likely one of the others is to call for help on a night
  flareGap: 3,          // nights after one call before there can be another, unless there are less than four of you
  budget: [12.2, 3],  // moths on a street: first number, plus the second for each night
  threat: [0.82, 0.95, 1.12],
  nestBudget: 1.28, mothBudget: 0.62,   // the two bosses: times what an ordinary street would have that night
  darkBudget: 1,        // more Ants in every fight, for every district that has gone dark. What else each one costs is in data/districts.js
  relight: 0.75,        // how likely there is to be a call to turn one back on, on a night when somewhere's dark
  worn: 2,              // how many districts are a light down when a run starts
  woundNights: 3,       // how long an injury takes to go without the Medbay. A night off counts double
};
