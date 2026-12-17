// Districts: which species live there, how tough the night is, and what the streets are like.
// unlockNights: how many nights you must have come home from (not caught) before you can go there.
// patrols: one entry per police patrol, naming a kind from tuning.police.kinds.
// generator: anything here replaces the same setting in data/generator.js for this district.
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.districts = [
  {
    "id": "district1",
    "name": "Old Town",
    "blurb": "Parks, a plaza and sleepy patrols.",
    "unlockNights": 0,
    "species": ["rabbit", "duck", "sheep", "fox", "pig", "frog"],
    "civilians": 14,
    "patrols": ["normal", "normal"],
    "extraPatrolKinds": ["normal", "fast"],
    "generator": {}
  },
  {
    "id": "district2",
    "name": "Harbour Side",
    "blurb": "Alleys, yards and warehouses. New flavours, but a torch patrol that sees a long way and a runner who is quick.",
    "unlockNights": 4,
    "species": ["goat", "raccoon", "deer", "goat", "raccoon", "deer", "fox", "pig"],
    "civilians": 16,
    "patrols": ["torch", "fast", "normal"],
    "extraPatrolKinds": ["fast", "torch"],
    "generator": {
      "required": ["shop", "alleys", "yard"],
      "lotTypes": { "alleys": { "weight": 5, "max": 4 }, "yard": { "weight": 4, "max": 3 }, "carpark": { "weight": 3, "max": 2 }, "market": { "weight": 3, "max": 2 },
                    "park": { "weight": 0.5, "max": 1 }, "garden": { "weight": 0.3, "max": 1 }, "plaza": { "weight": 0.5, "max": 1 }, "tower": { "weight": 3, "max": 3 } }
    }
  }
];
