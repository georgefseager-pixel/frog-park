// Upgrades bought with restaurant money, in the shop after each day.
// Each level: cost in coins, text (what it gives), and effects on tuning values. An effect names a
// tuning value by its path in data/tuning.js and either sets it or multiplies the original value.
// Upgrades with no effects (tables, steamer, grill, patio...) are looked up by the code that needs them.
window.GAME_DATA = window.GAME_DATA || {};
GAME_DATA.upgrades = [
  { "id": "vanStorage", "name": "Bigger van", "group": "night", "levels": [
    { "cost": 60,  "text": "The van holds 8",  "effects": [{ "path": "van.capacity", "set": 8 }] },
    { "cost": 150, "text": "The van holds 10", "effects": [{ "path": "van.capacity", "set": 10 }] },
    { "cost": 300, "text": "The van holds 13", "effects": [{ "path": "van.capacity", "set": 13 }] } ] },
  { "id": "carryCapacity", "name": "Strong arms", "group": "night", "levels": [
    { "cost": 40,  "text": "Carrying slows you less",        "effects": [{ "path": "player.carrySpeedMultiplier", "set": 0.87 }] },
    { "cost": 110, "text": "Carrying doesn't slow you at all", "effects": [{ "path": "player.carrySpeedMultiplier", "set": 1 }] } ] },
  { "id": "dashStamina", "name": "Dash stamina", "group": "night", "levels": [
    { "cost": 40,  "text": "Dash for 3 seconds", "effects": [{ "path": "player.dashStaminaSeconds", "set": 3 }] },
    { "cost": 100, "text": "Dash for 4 seconds", "effects": [{ "path": "player.dashStaminaSeconds", "set": 4 }] },
    { "cost": 190, "text": "Dash for 5.5 seconds", "effects": [{ "path": "player.dashStaminaSeconds", "set": 5.5 }] } ] },
  { "id": "takeSpeed", "name": "Quick paws", "group": "night", "levels": [
    { "cost": 50,  "text": "Takes are 20% quicker", "effects": [{ "path": "take.durationSeconds", "mul": 0.8 }] },
    { "cost": 120, "text": "Takes are 40% quicker", "effects": [{ "path": "take.durationSeconds", "mul": 0.6 }] },
    { "cost": 230, "text": "Takes are 55% quicker", "effects": [{ "path": "take.durationSeconds", "mul": 0.45 }] } ] },
  { "id": "quietness", "name": "Soft slippers", "group": "night", "levels": [
    { "cost": 50,  "text": "Dashing and taking are heard from 30% less far", "effects": [{ "path": "perception.dashNoiseRadius", "mul": 0.7 }, { "path": "perception.takeNoiseRadius", "mul": 0.7 }] },
    { "cost": 130, "text": "Heard from 60% less far",                       "effects": [{ "path": "perception.dashNoiseRadius", "mul": 0.4 }, { "path": "perception.takeNoiseRadius", "mul": 0.4 }] } ] },
  { "id": "distractCount", "name": "Free samples", "group": "night", "levels": [
    { "cost": 40,  "text": "Call out again after 3.5 seconds, and a little further", "effects": [{ "path": "call.cooldownSeconds", "set": 3.5 }, { "path": "call.radius", "mul": 1.15 }] },
    { "cost": 100, "text": "Call out again after 2 seconds, further still",         "effects": [{ "path": "call.cooldownSeconds", "set": 2 }, { "path": "call.radius", "mul": 1.3 }] } ] },

  { "id": "tables", "name": "Another table", "group": "restaurant", "levels": [
    { "cost": 50,  "text": "A fourth table" },
    { "cost": 90,  "text": "A fifth table" },
    { "cost": 140, "text": "A sixth table" },
    { "cost": 200, "text": "A seventh table" } ] },
  { "id": "knives", "name": "Sharper knives", "group": "restaurant", "levels": [
    { "cost": 60,  "text": "Four chops a dish instead of five", "effects": [{ "path": "day.chop.chops", "set": 4 }] },
    { "cost": 140, "text": "Three chops a dish",                "effects": [{ "path": "day.chop.chops", "set": 3 }] } ] },
  { "id": "stove", "name": "Hotter stove", "group": "restaurant", "levels": [
    { "cost": 60,  "text": "Stirring takes 3 seconds instead of 4", "effects": [{ "path": "day.stir.goodSeconds", "set": 3 }, { "path": "day.stir.parSeconds", "set": 4.2 }] },
    { "cost": 140, "text": "Stirring takes 2 seconds",              "effects": [{ "path": "day.stir.goodSeconds", "set": 2 }, { "path": "day.stir.parSeconds", "set": 3.2 }] } ] },
  { "id": "steamer", "name": "Steamer", "group": "restaurant", "levels": [
    { "cost": 110, "text": "New kitchen kit: puts the two-flavour steamed dishes on the menu (they sell for far more)" } ] },
  { "id": "grill", "name": "Grill", "group": "restaurant", "levels": [
    { "cost": 170, "text": "New kitchen kit: puts the two-flavour grilled dishes on the menu" } ] },
  { "id": "decor", "name": "Decor", "group": "restaurant", "levels": [
    { "cost": 50,  "text": "Pot plants: customers wait 15% longer and tip more", "effects": [{ "path": "day.patienceSeconds", "mul": 1.15 }, { "path": "day.orderPatienceSeconds", "mul": 1.15 }, { "path": "day.tipRate", "mul": 1.3 }] },
    { "cost": 120, "text": "Rugs and lanterns: wait 30% longer, tip more still",  "effects": [{ "path": "day.patienceSeconds", "mul": 1.3 }, { "path": "day.orderPatienceSeconds", "mul": 1.3 }, { "path": "day.tipRate", "mul": 1.6 }] },
    { "cost": 220, "text": "Flowers on every table: wait 45% longer, tip twice as much", "effects": [{ "path": "day.patienceSeconds", "mul": 1.45 }, { "path": "day.orderPatienceSeconds", "mul": 1.45 }, { "path": "day.tipRate", "mul": 2 }] } ] },
  { "id": "staff", "name": "Staff", "group": "restaurant", "levels": [
    { "cost": 90,  "text": "A busser: finished tables are cleared and the coins collected for you", "effects": [{ "path": "day.autoClearSeconds", "set": 4 }] },
    { "cost": 220, "text": "A waiter too: orders are taken for you if you haven't got there in 10 seconds", "effects": [{ "path": "day.autoOrderSeconds", "set": 10 }] } ] },
  { "id": "patio", "name": "The patio", "group": "restaurant", "levels": [
    { "cost": 280, "text": "Opens the side door on to a patio with two more tables" } ] }
];
