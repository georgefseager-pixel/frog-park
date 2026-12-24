/** Every number that shapes how the game feels. The in-game panel edits this object directly. */
export const DEFAULTS = {
  walk: 3.0, run: 6.0, accel: 75, slide: 34,
  gravity: 22, leapMin: 4, leapMax: 13.2, woundLeap: 0.82,
  coyote: 0.1, wallSlide: 4.5, climb: 3.2, stairTime: 0.75,
  glassSpeed: 5, doorSpeed: 7.5, pounceSpeed: 4,
  chokeTime: 0.55, punchGap: 0.15, struggle: 4,
  slowmo: 0.03, hitstopPounce: 0.07, hitstopKill: 0.11, shake: 1,
  seeLit: 11, seeDim: 5, seeDark: 1.9, noticeNear: 0.35, noticeFar: 0.9,
  aimRaise: 0.25, aimSteady: 0.45, aimLock: 0.1, reload: 0.85,
  guardWalk: 1.3, guardRun: 3.3,
  thugRun: 4.4, thugSwing: 0.4, shotRange: 7, shotSteady: 0.65, shotReload: 1.9, lookSees: 9.5, radio: 1.5, flySpeed: 5.6, flyTime: 4, flyRefill: 2.5, reachFar: 14, shadowWait: 4, voiceWait: 6, voiceLoud: 8, teleReach: 12, teleWait: 3.5, voltWait: 14, voltDark: 15, voltReach: 2.4, smashSpeed: 6.5, throwMax: 15, rounds: 6, gunGap: 0.3, holdUp: 2.4, holdUpMax: 10, nerve: 1.8, tie: 0.8, threat: 4.5, deadlyFall: 3, untie: 0.7,
};
export type Tuning = typeof DEFAULTS;
export const T: Tuning = { ...DEFAULTS };
