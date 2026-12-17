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
    "idleAnimation": "player_otter_idle",
    "runAnimation": "player_otter_run",
    "runAnimationSpeed": 1.0,
    "idleBreathsPerSecond": 0.45,
    "idleBreatheAmount": 0.02,
    "walkAnimationSpeed": 1.0,
    "animationBlendSeconds": 0.15,
    "waddleStepsPerSecond": 3.2,
    "waddleBobHeight": 0.07,
    "waddleTiltDeg": 7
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
    "carryHeight": 1.5,
    "dropDistance": 0.9
  },
  "van": {
    "capacity": 6,
    "loadRange": 1.4,
    "driveHomeHoldSeconds": 1.2,
    "escapeHoldSeconds": 0.5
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
    "near": { "height": 4.5, "distanceBack": 8.5 },
    "far": { "height": 13, "distanceBack": 9 },
    "startZoom": 0.35,
    "pinchPixelsForFullZoom": 250,
    "wheelNotchesForFullZoom": 8,
    "zoomSmoothing": 10,
    "fovDeg": 40,
    "followSmoothing": 8,
    "seeThroughOpacity": 0.2,
    "seeThroughFadeSpeed": 10
  },
  "lighting": {
    "ambient": 0.34,
    "moon": 0.3,
    "lamp": 1.6,
    "lampReach": 11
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
