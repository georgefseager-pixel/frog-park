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
};

export const STAGES_URL = 'config/stages.json';
