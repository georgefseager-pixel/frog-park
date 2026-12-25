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
  thugRun: 4.4, thugSwing: 0.4, shotRange: 7, shotSteady: 0.65, shotReload: 1.9, snipeSees: 26, snipeSteady: 1.2, snipeReload: 2.2, snipeNear: 2.6, lookSees: 9.5, radio: 1.5, flySpeed: 9, flyTime: 5, flyRefill: 2, ramSpeed: 6, forceLeap: 1.35, punch: 15, liftTime: 3.5, laserWait: 1, speedTime: 4, speedWait: 1, speedRun: 1.6, speedSlow: 6, iceReach: 7, iceTime: 9, iceWait: 1, hideTime: 6, hideWait: 1, blastReach: 7.5, blastWait: 1, blastPush: 17, fieldTime: 4, fieldWait: 1, reachFar: 14, shadowWait: 2.5, voiceWait: 4, voiceLoud: 8, teleReach: 12, teleWait: 0.8, voltWait: 1, voltDark: 15, voltReach: 5, smashSpeed: 6.5, throwMax: 18, rounds: 6, gunGap: 0.3, holdUp: 2.4, holdUpMax: 10, nerve: 1.8, tie: 0.8, ambush: 3.5, tumble: 0.6, threat: 4.5, deadlyFall: 5, untie: 0.7,
  hookReach: 13, hookSpeed: 19, hookWait: 0.9, smokeTime: 7, smokeR: 2.4, bladeStun: 3, boomKill: 2, boomPush: 3.8, phaseTime: 2.5, phaseWait: 1, mindTime: 6, mindWait: 1, mindReach: 12, fuse: 50, defuse: 1,
  police: 35, backup: 20, cuff: 1.1, copRun: 4.1, rattle: 1.3, awe: 4, copWild: 0.3, crookWild: 0.12, eye: 5, again: 8, twins: 12, surgeon: 14, major: 5, rowReach: 9, rowTime: 2.6, rewindWait: 1, swapWait: 1, hushTime: 8, hushWait: 1, decoyTime: 8, glideSpeed: 14, glideTime: 1.3, glideWait: 5, upCalm: 0.1, upWary: 0.35, linkReach: 10, linkWait: 1, drainWait: 1, regrowWait: 1, bullTime: 0.75, bullSpeed: 11, bullWait: 1, talkReach: 8, meltReach: 3.6, meltWait: 1, blinkReach: 5.5, blinkWait: 5, recallWait: 5, bangReach: 4, armourTime: 14, magnetReach: 9, liftWait: 1, liftReach: 7, floatTime: 2.4, abductWait: 1, forgetWait: 1, forgetReach: 11, abductTime: 10, abductReach: 9, growTime: 7, growWait: 1, shrinkTime: 9, shrinkWait: 1, raiseTime: 15, raiseWait: 0.3, hexWait: 1, hexTime: 12, hexReach: 7, wolfWait: 1, pizzaTime: 16, huffReach: 16, breathReach: 9, holeReach: 6, holeTime: 1.5, herdSpeed: 13, dreadTime: 2, beesWait: 1, beesTime: 6, beesReach: 8, duelTime: 8, duelReach: 10, lookTime: 3.5, lookReach: 11, clawWait: 1.2, webWait: 1, webTime: 8, webReach: 7, crawlTime: 10, crawlWait: 8, crawlSpeed: 4, roarWait: 1, lungeWait: 1, lungeReach: 12, lungeBowl: 1.7, stopTime: 4, callFor: 0.8, callAgain: 4, callReach: 15, knot: 3, swim: 3.4, checkIn: 80, coinWait: 0.6, coinLoud: 7, panTime: 6, panWait: 1, drillTime: 14, drillWait: 1, clipTime: 9, clipWait: 1, clipNear: 4.5, tripTime: 14, tripWait: 1, droneTime: 14, droneWait: 1, shamTime: 9, shamReach: 14, shamWait: 1, stopWait: 1, counterTime: 4, guiseTime: 25, nerveReach: 2, rollTime: 0.45, rollSpeed: 11,
};
export type Tuning = typeof DEFAULTS;
export const T: Tuning = { ...DEFAULTS };
