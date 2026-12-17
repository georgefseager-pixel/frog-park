// Generator: how blockgen.js makes up a new city block each night. All sizes are metres.
// A block is a grid of lots with streets between; every lot gets one of the lot types below.
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.generator = {
  "comment": "seed: null = a new city every night; a number = always that city. In the browser, add ?seed=123 to the address to try one, or ?block=fixed for the old hand-made test block.",
  "seed": null,
  "columns": [3, 4],
  "rows": [2, 3],
  "lotSize": [13, 17],
  "streetWidth": 6,
  "pavement": 1,
  "noSpawnRadius": 13,
  "linkDistance": 15,
  "walkerPad": 0.45,
  "groundColour": "#232B4D",
  "pavementColour": "#2B3458",

  "comment2": "required lot types appear at least once. The rest are drawn by weight, never more than max of each.",
  "required": ["shop", "park", "plaza"],
  "lotTypes": {
    "tower":   { "weight": 4,   "max": 4 },
    "alleys":  { "weight": 3,   "max": 3 },
    "park":    { "weight": 2,   "max": 2 },
    "plaza":   { "weight": 1.5, "max": 1 },
    "market":  { "weight": 2,   "max": 1 },
    "garden":  { "weight": 2,   "max": 1 },
    "carpark": { "weight": 1.5, "max": 1 },
    "shop":    { "weight": 3,   "max": 2 },
    "yard":    { "weight": 2,   "max": 1 }
  },

  "streets": { "lampChance": 0.7, "parkedCars": [2, 5], "props": [8, 14], "treeShare": 0.55, "binShare": 0.25 },
  "buildingColours": ["#3A4470", "#434D7C", "#4B4A78", "#38496E", "#51507F", "#3F3F6B"],
  "buildingHeight": [5, 10],
  "carColours": ["peach", "sky", "pink", "butter", "lavender", "cream"],

  "tower":   { "nook": [3.6, 5.2], "doorwayChance": 0.6, "binChance": 0.5 },
  "alleys":  { "alleyWidth": [3, 3.8], "binChance": 0.7, "doorwayChance": 0.6 },
  "park":    { "grass": "#2F5A4E", "path": "#4A5A63", "pathWidth": 1.6, "trees": [4, 7], "bushes": [2, 3], "benches": [2, 3], "pondChance": 0.6, "pond": "#5FA8C9", "lampChance": 0.5 },
  "plaza":   { "paving": "#3A4368", "fountainRadius": 1.7, "water": "#7CC4E0", "benches": 4, "lamps": [2, 4], "loiterers": 3 },
  "market":  { "paving": "#3D3F63", "stallWidth": 2.4, "stallSpacing": 3.3, "awnings": ["peach", "mint", "pink", "butter", "sky"], "emptyStallChance": 0.25, "bins": [1, 2] },
  "garden":  { "grass": "#27503F", "hedge": "#2F6B57", "hedgeHeight": 2.1, "openings": [2, 3], "openingWidth": 2.4, "bushes": [1, 3] },
  "carpark": { "asphalt": "#1C2340", "line": "#55608F", "bayWidth": 2.7, "carChance": 0.55, "vanChance": 0.25 },
  "shop":    { "height": 3.2, "doorWidth": 2.2, "walls": ["#5A5F96", "#6A5C94", "#4F6A93"], "floors": { "store": "#8E8478", "cafe": "#9A7F6C", "warehouse": "#4E5270" }, "shelf": "#8A5A44", "kinds": ["store", "cafe", "warehouse"], "crateChance": 0.6 },
  "yard":    { "ground": "#33324F", "fence": "#6E4B3A", "fenceHeight": 2.2, "gateWidth": 2.8, "crateChance": 0.6, "lampChance": 0.4 }
};
