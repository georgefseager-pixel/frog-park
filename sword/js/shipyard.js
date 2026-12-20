// What Rae can build on The Carrot between runs, and what the buildings sell.
//
// Building: each building has a plot on deck. Its blueprint turns up on the Notice Board once Rae has
// done something (saved a rabbit, beaten a boss...). Then she stands on the plot and rabbits she has
// saved hop in, one by one; with the last one in, the building pops up. Those rabbits work there from then
// on (they're staff, not spent), so the rabbits she has free are the ones saved minus the ones at work.
//
// Shops: the Juice Bar sells a drink for the next run, the Trinket Shop sells trinkets (one worn at a
// time, kept for good), the Toy Workshop makes new items that then turn up in runs, and the Carrot Patch
// grows carrots while she's away.
import { save, store } from './save.js';
import { ITEMS } from './items.js';

export const PLACES = {
  board: { name: 'Notice Board', icon: 'noticeboard', cost: 0, sub: 'Blueprints and goals' },
  bar: { name: 'Juice Bar', icon: 'juice', cost: 2, sub: 'A drink for your next run',
    goal: { text: 'Save a rabbit', have: () => save.rescued.length, need: 1 } },
  patch: { name: 'Carrot Patch', icon: 'sprout', cost: 2, sub: 'Grows carrots while you\'re away',
    goal: { text: 'Collect 30 carrots', have: () => save.stats.carrots, need: 30 } },
  trinket: { name: 'Trinket Shop', icon: 'compass', cost: 3, sub: 'Wear one trinket on every run',
    goal: { text: 'Beat a boss', have: () => save.unlocked.length, need: 1 } },
  workshop: { name: 'Toy Workshop', icon: 'windup', cost: 4, sub: 'New toys for the item pool',
    goal: { text: 'Reach floor 4', have: () => save.stats.maxFloor, need: 4 } },
};
export const ORDER = ['board', 'bar', 'patch', 'trinket', 'workshop'];

export const DRINKS = [
  { id: 'juice', name: 'Carrot Juice', price: 4, desc: 'One more heart for the whole run.' },
  { id: 'smoothie', name: 'Berry Smoothie', price: 5, desc: 'Faster and stronger all run: more speed and damage.' },
  { id: 'lemonade', name: 'Lucky Lemonade', price: 5, desc: 'Lucky all run: more hearts, crits, keys and chests.' },
  { id: 'cocoa', name: 'Hot Cocoa', price: 3, desc: 'Toasty paws: ice never cracks under you this run.' },
  { id: 'fizzy', name: 'Fizzy Pop', price: 8, desc: 'Start the run with a surprise item.' },
];
export const TRINKETS = [
  { id: 'dice', name: 'Reroll Die', price: 15, desc: 'Once a run, a die sits by an item. Step on it to swap the item for another.' },
  { id: 'keys', name: 'Spare Keys', price: 12, desc: 'Start every run with two keys.' },
  { id: 'compass', name: 'Compass', price: 14, desc: 'Treasure, shop, rabbit and boss rooms show on the map from the start.' },
  { id: 'magnet', name: 'Magnet', price: 16, desc: 'Carrots, coins, hearts and keys drift over to you.' },
  { id: 'goldcarrot', name: 'Golden Carrot', price: 20, desc: 'Frogs drop carrots twice as often.' },
  { id: 'horseshoe', name: 'Lucky Horseshoe', price: 18, desc: 'The first chest on every floor opens without a key.' },
  { id: 'purse', name: 'Coin Purse', price: 15, desc: 'Start every run with 5 coins for Pip\'s shop.' },
];
export const TOYS = ITEMS.filter(i => i.shop);   // the Toy Workshop's: made once, then they turn up in runs

export const isBuilt = id => id === 'board' || !!save.built[id];
export const hasBlueprint = id => id === 'board' || isBuilt(id) || PLACES[id].goal.have() >= PLACES[id].goal.need;
export const staffed = () => new Set([...Object.values(save.built), ...Object.values(save.progress)].flat());   // (at work, or in a half-built plot)
// the rabbits not working anywhere, newest first (their place in save.rescued)
export const freeRabbits = () => { const s = staffed(); return save.rescued.map((_, i) => i).filter(i => !s.has(i)).reverse(); };
export function build(id, who) { save.built[id] = who; delete save.progress[id]; if (id === 'patch') save.patch = { n: 3, at: save.stats.runs }; store(); }
// one more rabbit into a plot (kept, so a plot can be filled a bit at a time); true when that finishes it
export const inPlot = id => (save.progress[id] || []).length;
export function addToPlot(id, idx) {
  const who = save.progress[id] = [...(save.progress[id] || []), idx];
  if (who.length >= PLACES[id].cost) { build(id, who); return true; }
  store(); return false;
}

// blueprints that are new since Rae last looked at the board (so the ship can say so)
export function newBlueprints() { return ORDER.filter(id => id !== 'board' && !isBuilt(id) && hasBlueprint(id) && !save.seen.includes(id)); }
export function markSeen() { for (const id of newBlueprints()) save.seen.push(id); store(); }

export function spend(n) { if (save.carrots < n) return false; save.carrots -= n; store(); return true; }
export function buyDrink(id) { const d = DRINKS.find(x => x.id === id); if (save.drink || !spend(d.price)) return false; save.drink = id; store(); return true; }
export function buyTrinket(id) { const t = TRINKETS.find(x => x.id === id); if (save.trinkets.includes(id) || !spend(t.price)) return false; save.trinkets.push(id); save.equipped = id; store(); return true; }
export function equip(id) { save.equipped = save.equipped === id ? null : id; store(); }
export function buyToy(id) { const t = TOYS.find(x => x.id === id); if (save.bought.includes(id) || !spend(t.shop)) return false; save.bought.push(id); store(); return true; }

// the Carrot Patch: three carrots grow for every run since it was last picked, up to nine
export function growPatch() {
  if (!isBuilt('patch')) return 0;
  const P = save.patch; P.n = Math.min(9, P.n + 3 * Math.max(0, save.stats.runs - P.at)); P.at = save.stats.runs; store();
  return P.n;
}
