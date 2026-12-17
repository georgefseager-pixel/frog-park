// Dishes: this is a tofu restaurant. Tofu never runs out, so every dish can always be cooked plain.
// Each dish has one or two flavour slots (named by species id). Fill a slot from the pantry (one unit
// of stock) and the dish becomes a Chef's Special: that is what customers really pay and tip for.
// tofuPrice: what the plain tofu version sells for. price: with every slot filled. (Both before quality.)
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.dishes = [
  { "id": "sweetBun",     "name": "Tofu honey bun",        "needs": ["rabbit"],         "tofuPrice": 3, "price": 14 },
  { "id": "richPate",     "name": "Velvet tofu pâté",      "needs": ["duck"],           "tofuPrice": 3, "price": 14 },
  { "id": "mildStew",     "name": "Cosy tofu stew",        "needs": ["sheep"],          "tofuPrice": 3, "price": 14 },
  { "id": "gameySkewer",  "name": "Tofu forest skewer",    "needs": ["fox"],            "tofuPrice": 3, "price": 14 },
  { "id": "savouryPie",   "name": "Golden tofu pie",       "needs": ["pig"],            "tofuPrice": 3, "price": 14 },
  { "id": "zestySoup",    "name": "Lily-pad tofu soup",    "needs": ["frog"],           "tofuPrice": 3, "price": 14 },
  { "id": "sweetRich",    "name": "Sticky tofu roast",     "needs": ["rabbit", "duck"], "tofuPrice": 4, "price": 32 },
  { "id": "mildSavoury",  "name": "Sunday tofu hotpot",    "needs": ["sheep", "pig"],   "tofuPrice": 4, "price": 32 },
  { "id": "gameyZesty",   "name": "Citrus tofu grill",     "needs": ["fox", "frog"],    "tofuPrice": 4, "price": 32 },
  { "id": "sweetSavoury", "name": "Maple tofu crackling",  "needs": ["rabbit", "pig"],  "tofuPrice": 4, "price": 32 },
  { "id": "richZesty",    "name": "Tangy tofu confit",     "needs": ["duck", "frog"],   "tofuPrice": 4, "price": 32 },
  { "id": "mildGamey",    "name": "Hunter's tofu broth",   "needs": ["sheep", "fox"],   "tofuPrice": 4, "price": 32 }
];
