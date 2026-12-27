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
  nestLimit: 4,         // it stops while this many of its grubs are alive
  barrierTurns: 2,
  thumpRadius: 2.3,
  fragRadius: 1.9,
  arcJump: 3.6,
};
