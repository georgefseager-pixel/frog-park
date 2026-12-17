// The restaurant: one building from the very start. A kitchen along the back, a dining room in front,
// a few starting tables and basic equipment, and empty slots where more can go later (Phase 7).
// Metres. The front wall is left low so you can see in. x across, z towards the street.
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.restaurant = {
  "bounds": { "x0": -16, "x1": 16, "z0": -11, "z1": 13 },
  "groundColour": "#7E9A8C",
  "building": { "x0": -9, "x1": 9, "z0": -7, "z1": 5, "wallHeight": 3.2, "wallThickness": 0.3, "frontWallHeight": 0.6, "wall": "#F4B6C8", "trim": "#FFF4E0" },
  "kitchenFloor": { "x0": -9, "x1": 9, "z0": -7, "z1": -3, "colour": "#CFE3EE" },
  "diningFloor": { "x0": -9, "x1": 9, "z0": -3, "z1": 5, "colour": "#F1D9B8" },
  "street": { "x0": -16, "x1": 16, "z0": 7.5, "z1": 13, "colour": "#8C8FA8" },
  "door": { "x": 0, "z": 5, "width": 2.4 },
  "customerStart": { "x": 8, "z": 9 },
  "passCounter": { "x0": -9, "x1": 6.6, "z0": -3.35, "z1": -2.65, "height": 1.0, "colour": "#8A5A44" },
  "van": { "x": -11, "z": 10, "length": 4.4, "width": 2, "height": 2 },
  "tables": [
    { "x": -4.6, "z": 0, "owned": true },
    { "x": 0,    "z": 0, "owned": true },
    { "x": 4.6,  "z": 0, "owned": true },
    { "x": -6.6, "z": 3, "owned": false },
    { "x": -2.4, "z": 3, "owned": false },
    { "x": 2.4,  "z": 3, "owned": false },
    { "x": 6.6,  "z": 3, "owned": false }
  ],
  "table": { "radius": 0.75, "height": 0.75, "colour": "#FFF4E0", "seatOffsetZ": -1.05, "seatHeight": 0.22, "stoolColour": "#BFE8D2", "collider": 0.55 },
  "stations": {
    "chop":  { "x": -5.5, "z": -6.2, "width": 2.2, "colour": "#C9B8A0", "label": "Chopping board", "standZ": -5.2 },
    "stir":  { "x": -1.5, "z": -6.2, "width": 2.2, "colour": "#55608F", "label": "Stove",          "standZ": -5.2 },
    "plate": { "x": 2.5,  "z": -3.0, "width": 2.2, "colour": "#8A5A44", "label": "Pass",           "standZ": -4.0 }
  },
  "pantry": { "x": 7.6, "z": -6.1, "colour": "#A9D8F0" },
  "equipmentSlots": [ { "x": 2.5, "z": -6.2 }, { "x": 5.2, "z": -6.2 } ],
  "slotColour": "#E3C9A4",
  "lamps": [ { "x": -4.5, "z": -5, "y": 2.9, "power": 0.12 }, { "x": 3.5, "z": -5, "y": 2.9, "power": 0.12 }, { "x": -4.5, "z": 1.5, "y": 2.9, "power": 0.12 }, { "x": 4.5, "z": 1.5, "y": 2.9, "power": 0.12 } ],
  "trees": [ { "x": -13, "z": -4 }, { "x": 12.5, "z": -6 }, { "x": 13, "z": 3 }, { "x": -12.5, "z": 4.5 } ],
  "playerStart": { "x": 3, "z": 2.4 },
  "passSlots": [ { "x": 1.0, "z": -3.0 }, { "x": 2.5, "z": -3.0 }, { "x": 4.0, "z": -3.0 } ],
  "camera": { "comment": "Looks down into the building from the street side and follows the otter. A narrow (portrait) screen pulls back, up to maxPullBack.",
    "height": 9.5, "back": 7.5, "lookY": 0.8, "fovDeg": 44, "fitAspect": 1.5, "maxPullBack": 1.75, "minX": -6.5, "maxX": 6.5, "minZ": -5, "maxZ": 3.5, "smoothing": 5 }
};
