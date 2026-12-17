// The greybox block: one hand-made layout for Phases 1 to 4. (Phase 5 swaps this for a generator.)
// Everything is in metres. x runs left to right, z runs top to bottom of the screen.
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.block = {
  "bounds": { "x0": -23, "x1": 23, "z0": -19, "z1": 21 },
  "groundColour": "#232B4D",
  "playerStart": { "x": 0, "z": 17 },
  "van": { "x": -5, "z": 19.9, "length": 4.4, "width": 2.0, "height": 2.0 },
  "buildings": [
    { "x0": 3,    "x1": 10.5, "z0": -16, "z1": -3,    "h": 4.5, "colour": "peach" },
    { "x0": 12.5, "x1": 20,   "z0": -16, "z1": -3,    "h": 3.5, "colour": "butter" },
    { "x0": -20,  "x1": -3,   "z0": -16, "z1": -10.5, "h": 4,   "colour": "sky" },
    { "x0": -20,  "x1": -3,   "z0": -8.5, "z1": -3,   "h": 3.2, "colour": "pink" },
    { "x0": -20,  "x1": -12.5, "z0": 3,  "z1": 16,    "h": 3.5, "colour": "cream" },
    { "x0": -10.5, "x1": -3,  "z0": 3,   "z1": 16,    "h": 4.5, "colour": "lavender" }
  ],
  "park": { "x0": 3, "x1": 20, "z0": 3, "z1": 16, "colour": "#2F5A4E" },
  "trees": [ { "x": 12, "z": 7 }, { "x": 5, "z": 11 }, { "x": 17.5, "z": 5 } ],
  "benches": [ { "x": 9.3, "z": 11.8, "length": 2, "width": 0.7 } ],
  "lamps": [
    { "x": -3.6, "z": -3.6 }, { "x": 3.6, "z": 3.6 }, { "x": 21.8, "z": -17.8 },
    { "x": -21.8, "z": -17.8 }, { "x": 2.5, "z": 19.8 }
  ],
  "hidingSpots": [
    { "type": "bin",  "x": 11.0,  "z": -12 },
    { "type": "bin",  "x": -14,   "z": -9.0 },
    { "type": "bin",  "x": -11.0, "z": 12 },
    { "type": "bin",  "x": 22.5,  "z": 8 },
    { "type": "bush", "x": 6,     "z": 6 },
    { "type": "bush", "x": 16,    "z": 12 },
    { "type": "bush", "x": 9,     "z": 14 },
    { "type": "bush", "x": 0,     "z": -18 },
    { "type": "doorway", "x": 7,     "z": -2.55, "facingDeg": 0 },
    { "type": "doorway", "x": -12,   "z": -2.55, "facingDeg": 0 },
    { "type": "doorway", "x": -16.5, "z": 2.55,  "facingDeg": 180 },
    { "type": "doorway", "x": 20.45, "z": -9,    "facingDeg": 90 }
  ],
  "walkNodes": {
    "A": { "x": -21.5, "z": -17, "poi": true },  "B": { "x": 0, "z": -17 },   "J": { "x": 12, "z": -17 },
    "C": { "x": 21.5, "z": -17, "poi": true },   "L": { "x": -21.5, "z": -10 }, "M": { "x": 0, "z": -10 },
    "D": { "x": -21.5, "z": 0 },  "N": { "x": -12, "z": 0 },  "E": { "x": 0, "z": 0, "poi": true },
    "R": { "x": 8, "z": 1 },      "K": { "x": 12, "z": 0 },   "F": { "x": 21.5, "z": 0 },
    "Q": { "x": 8, "z": 5, "poi": true },  "P": { "x": 11, "z": 9, "poi": true },  "S": { "x": 14, "z": 14, "poi": true },
    "G": { "x": -21.5, "z": 18, "poi": true }, "O": { "x": -12, "z": 18 }, "H": { "x": 0, "z": 18 },
    "T": { "x": 14, "z": 18 },    "I": { "x": 21.5, "z": 18, "poi": true }
  },
  "walkEdges": [
    ["A", "B"], ["B", "J"], ["J", "C"], ["C", "F"], ["F", "I"], ["I", "T"], ["T", "H"], ["H", "O"], ["O", "G"],
    ["G", "D"], ["D", "L"], ["L", "A"], ["B", "M"], ["M", "E"], ["E", "H"], ["D", "N"], ["N", "E"], ["E", "R"],
    ["R", "K"], ["K", "F"], ["J", "K"], ["L", "M"], ["N", "O"], ["R", "Q"], ["Q", "P"], ["P", "S"], ["S", "T"]
  ],
  "noSpawnNodes": ["H", "O", "T", "E"],
  "exitNodes": ["A", "C", "G", "I"],
  "policeRoute": ["B", "E", "F", "I", "H", "E", "D", "A"]
};
