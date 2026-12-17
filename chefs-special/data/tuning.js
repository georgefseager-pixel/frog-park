// Every tuning number for the game lives here. Change a value, refresh the page.
// (A .js file rather than .json so the game still opens by double-clicking index.html.)
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.tuning = {
  "night": {
    "lengthSeconds": 240,
    "civiliansPerBlock": 5,
    "policePatrols": 1
  },
  "player": {
    "walkSpeed": 3.5,
    "dashSpeed": 6.0,
    "dashStaminaSeconds": 2,
    "dashRefillSeconds": 4,
    "dashRefillDelaySeconds": 0.6,
    "dashMinToStartSeconds": 0.4,
    "carrySpeedMultiplier": 0.75,
    "acceleration": 30,
    "turnSpeedDegPerSec": 720,
    "radius": 0.4,
    "height": 1.4,
    "model": "player_otter",
    "modelHeight": 1.5,
    "modelTurnDeg": 0,
    "animations": {
      "comment": "Extra animation files (bones only). 'from' and 'to' pick the part of a clip, in seconds, that a held action plays through; 'swing' plays that part back and forth instead.",
      "idle": { "file": "player_otter_idle" },
      "run": { "file": "player_otter_run" },
      "carry": { "file": "player_otter_carry", "speed": 1.0 },
      "sneak": { "file": "player_otter_sneak", "speed": 1.0 },
      "grab": { "file": "player_otter_grab", "from": 1.0, "to": 2.1 },
      "pickup": { "file": "player_otter_pickup", "from": 0.2, "to": 1.5 },
      "scrub": { "file": "player_otter_scrub", "from": 1.5, "to": 3.3, "swing": 1.4 }
    },
    "sneakBelowSpeedFraction": 0.6,
    "runAnimationSpeed": 1.0,
    "idleBreathsPerSecond": 0.45,
    "idleBreatheAmount": 0.02,
    "walkAnimationSpeed": 1.0,
    "animationBlendSeconds": 0.15,
    "waddleStepsPerSecond": 3.2,
    "waddleBobHeight": 0.07,
    "waddleTiltDeg": 7
  },
  "tail": {
    "comment": "The otter's tail. The tip is the point furthest along +x that is below tipMaxY and behind tipMaxZ (model metres). Distances are measured along the surface from the tip.",
    "tipMaxY": 0.3, "tipMaxZ": -0.05,
    "fullyTailWithin": 0.16, "tailEndsAt": 0.34,
    "hipsUntil": 0.42, "bodyFrom": 0.66,
    "tipBoneWithin": 0.06, "rootBoneFrom": 0.24,
    "root": [0.2, 0.13, -0.22], "middle": [0.36, 0.16, -0.2],
    "minDeg": -12, "maxDeg": 32,
    "swingPerTurnRate": 0.06,
    "wagDeg": 7, "wagPerSecond": 1.6, "idleWagDeg": 4, "idleWagPerSecond": 0.3,
    "dashLiftDeg": 10, "spring": 40, "damping": 8
  },
  "take": {
    "durationSeconds": 1.0,
    "range": 1.2,
    "fromBehindMultiplier": 0.6,
    "behindAngleDeg": 120,
    "releasedStunSeconds": 0.6
  },
  "carry": {
    "capacity": 1,
    "pickUpSeconds": 0.5,
    "pickUpRange": 1.3,
    "carryHeight": 0.74,
    "carryForward": 0.54,
    "dropDistance": 0.9
  },
  "van": {
    "capacity": 6,
    "loadRange": 1.4,
    "driveHomeHoldSeconds": 1.2,
    "escapeHoldSeconds": 0.5
  },
  "clean": {
    "durationSeconds": 2.5,
    "range": 1.3
  },
  "distract": {
    "count": 3,
    "throwDistance": 7,
    "flightSeconds": 0.55,
    "arcHeight": 2.2,
    "noiseRadius": 7,
    "checkSeconds": 3
  },
  "arrows": {
    "calmRange": 12,
    "suspiciousRange": 20,
    "alertRange": 32,
    "edgeMarginPixels": 34,
    "bottomMarginPixels": 120
  },
  "perception": {
    "suspiciousAt": 0.1,
    "takeSeenSeconds": 1.0,
    "carryFillSeconds": 0.7,
    "bodyFillSeconds": 0.6,
    "dashFillSeconds": 2.0,
    "cleanFillSeconds": 1.2,
    "dashSuspicionRange": 6,
    "stainSightRange": 5,
    "stainAwareness": 0.5,
    "noiseAwareness": 0.3,
    "decayPerSecond": 0.25,
    "hiddenDecayMultiplier": 3,
    "takeNoiseRadius": 3,
    "dashNoiseRadius": 5,
    "dashNoiseEverySeconds": 0.4,
    "coneSegments": 22
  },
  "heat": {
    "extraPatrolAt": 2,
    "investigateSpeedUpPerAlarm": 0.2
  },
  "takeEffect": {
    "freezeSeconds": 0.12,
    "freezeTimeScale": 0.05,
    "droplets": 40,
    "dropletSpeedUp": [3, 7.5],
    "dropletSpeedOut": [0.5, 3],
    "gravity": 15,
    "stainRadius": 0.55,
    "extraSplats": 6,
    "splatSpread": 1.3,
    "shakeAmount": 0.3,
    "shakeSeconds": 0.35,
    "vignetteSeconds": 0.5,
    "hopHeight": 0.45,
    "hopSeconds": 0.45
  },
  "hide": {
    "range": 1.5
  },
  "civilian": {
    "walkSpeed": 1.4,
    "turnSpeedDegPerSec": 300,
    "pauseChance": 0.6,
    "pauseSeconds": [2, 5],
    "radius": 0.35,
    "height": 1.2,
    "clothingColours": ["mint", "cream", "sky", "lavender", "peach", "butter", "pink"],
    "visionRange": 8,
    "visionAngleDeg": 100,
    "hearingRadius": 8,
    "lookSeconds": 2.5,
    "investigateSpeed": 1.8,
    "fleeSpeed": 3.2,
    "tellPoliceDistance": 2,
    "tellRerouteSeconds": 0.5
  },
  "police": {
    "patrolSpeed": 2.5,
    "chaseSpeed": 4.5,
    "visionRange": 10,
    "visionAngleDeg": 90,
    "hearingRadius": 10,
    "investigateSpeedMultiplier": 1.3,
    "lookAroundSeconds": 3,
    "searchSeconds": 3.5,
    "chaseSightMultiplier": 1.3,
    "catchDistance": 0.95,
    "turnSpeedDegPerSec": 360,
    "radius": 0.4,
    "height": 1.45
  },
  "camera": {
    "distance": 5.2,
    "minDistance": 3,
    "maxDistance": 8,
    "pitchDeg": 20,
    "minPitchDeg": 6,
    "maxPitchDeg": 32,
    "lookHeight": 1.25,
    "shoulderOffset": 0.45,
    "fovDeg": 52,
    "portraitFovMultiplier": 1.3,
    "mouseSensitivity": 0.0026,
    "touchSensitivity": 0.0055,
    "padLookSpeed": 2.6,
    "autoFollowDelaySeconds": 1.2,
    "autoFollowRate": 1.0,
    "followSmoothing": 10,
    "feelSmoothing": 5,
    "collisionPadding": 0.35,
    "minCollisionDistance": 1.7,
    "collisionLift": 0.45,
    "dashFovAdd": 8,
    "dashPullBack": 0.6,
    "chaseFovAdd": 5,
    "takePushIn": 0.3,
    "tensionPushIn": 0.14,
    "hiddenDistanceMultiplier": 0.7,
    "hiddenPitchMultiplier": 0.55,
    "pinchPixelsForFullZoom": 250,
    "wheelNotchesForFullZoom": 8,
    "seeThroughOpacity": 0.2,
    "seeThroughFadeSpeed": 10
  },
  "tension": {
    "vignetteMax": 0.85,
    "heartbeatFrom": 0.08,
    "heartbeatSlowSeconds": 1.05,
    "heartbeatFastSeconds": 0.42,
    "smoothing": 4
  },
  "lighting": {
    "ambient": 0.34,
    "moon": 0.3,
    "lamp": 1.6,
    "lampReach": 11,
    "fogNear": 16,
    "fogFar": 58
  },
  "palette": {
    "cream": "#FFF4E0",
    "mint": "#BFE8D2",
    "peach": "#FFC9B5",
    "butter": "#FFE79A",
    "sky": "#A9D8F0",
    "pink": "#F4B6C8",
    "warmBrown": "#8A5A44",
    "orange": "#F2A15E",
    "nightNavy": "#2B3556",
    "lavender": "#CDB8F0",
    "alertRed": "#E8564A",
    "stainRed": "#D6283C"
  }
};
