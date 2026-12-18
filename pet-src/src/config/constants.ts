/** Every tunable number lives here. Distances in metres, times in seconds. */
export const TUNING = {
  /** The pet stays within this distance of where it was placed. */
  wanderRadius: 1.5,
  walkSpeed: 0.22,
  /** Radians per second. */
  turnSpeed: 3.0,
  /** How long the pet rests between walks (random between min and max). */
  idleMin: 1.5,
  idleMax: 4.5,
  /** Close enough to a target to count as arrived. */
  arriveDistance: 0.05,
  /** Give up on a walk that takes longer than this. */
  wanderTimeout: 20,
  /** Longest time step the brain accepts in one update (e.g. after a paused tab). */
  maxStep: 0.25,

  // ---- Surfaces (full AR only: uses the floor, table tops and steps the phone has found) ----
  /** Height differences up to this are just walked over. */
  stepHeight: 0.04,
  /** The pet can hop up onto things this much higher than where it stands. */
  maxClimb: 0.3,
  /** The pet will hop down at most this far (a table is about 0.75). */
  maxDrop: 1.2,
  /** How far forward a hop carries it. */
  hopLength: 0.18,
  /** It stops at an edge for this long before hopping. */
  edgePause: 0.5,
  /** Real things must be this much nearer than the pet (plus 4% of the distance) to hide it. */
  occlusionTolerance: 0.07,

  // ---- Needs (each runs from 0 to 100, where 100 is fully satisfied) ----
  /** A brand new pet starts with these. */
  startingNeeds: { hunger: 50, energy: 90, fun: 60, affection: 60 },
  /** Points lost per hour while the game is open and the pet is awake. */
  decayPerHour: { hunger: 12, energy: 10, fun: 15, affection: 8 },
  /** While the game is closed, needs fall at this fraction of the normal rate. */
  awayDecayFactor: 0.12,
  /** Needs never fall below this, however long she is away. The pet never dies. */
  needFloor: 15,
  /** Energy regained per hour while the game is closed (the pet naps). */
  awayEnergyGainPerHour: 20,
  /** Gaps shorter than this many seconds do not count as being away. */
  awayMinSeconds: 5,

  // ---- Mood ----
  /** Sulky when any need is below this. */
  sulkyBelow: 30,
  /** Happy when the average need is at least this (and it is not sulky). */
  happyAbove: 70,
  /** A sulky pet walks at this fraction of its normal speed and rests this much longer. */
  sulkySpeedFactor: 0.6,
  sulkyRestFactor: 2,
  /** Chance that a happy pet does a little hop when it finishes resting. */
  happyHopChance: 0.25,

  // ---- Care actions ----
  feedGain: 35,
  playGain: 30,
  /** Playing is tiring. */
  playEnergyCost: 5,
  petGain: 15,
  /** How long each reaction lasts. */
  eatSeconds: 3,
  playSeconds: 2.5,
  petSeconds: 1.5,
  /** Food lands this far from the pet (random between min and max). */
  foodDropMin: 0.3,
  foodDropMax: 0.6,
  /** The pet runs to a toy at this multiple of its walking speed. */
  chaseSpeedFactor: 1.8,
  /** How close the pet gets to food or a toy before it starts on it. */
  itemReach: 0.1,
  /** Give up on food or a toy it cannot reach after this long. */
  seekTimeout: 20,
  carePoints: { feed: 5, play: 5, pet: 2 },
  /** Care points also trickle in while the game is open and every need is at least this. */
  carePassiveAbove: 50,
  carePassivePerHour: 10,

  // ---- Sleep ----
  /** Falls asleep, when resting, once energy is below this. */
  sleepBelow: 20,
  /** Wakes by itself once energy reaches this. */
  wakeAbove: 95,
  energyGainPerHourAsleep: 300,
  /** While asleep, the other needs fall at this fraction of the normal rate. */
  asleepDecayFactor: 0.5,

  // ---- Saving ----
  saveEverySeconds: 10,

  // Camera + motion fallback mode (phones without WebXR). The phone's position is
  // not tracked there, so these stand in for what full AR would measure.
  /** Assumed height of the phone above the floor. Changes how big the pet looks. */
  fallbackCameraHeight: 1.3,
  /** Vertical field of view in degrees, roughly matching a phone's back camera. */
  fallbackFov: 60,
  /** The pet can be placed at most this far from where you stand. */
  fallbackMaxPlaceDistance: 3.5,
};

export const STAGES_URL = 'config/stages.json';
