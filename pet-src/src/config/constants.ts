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
