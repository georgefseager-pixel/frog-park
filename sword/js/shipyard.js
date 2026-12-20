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
//
// Upgrades: once every building is up, each can be upgraded twice (levels 2 and 3), with more rabbits.
// Pick Upgrade at its counter or on the Notice Board and free rabbits hop over and in (they work there
// too). A bigger Juice Bar mixes new drinks (and at level 3 you can have two a run), a bigger Trinket
// Shop sells new trinkets (and at level 3 you can wear two), a bigger Toy Workshop makes new toys, and a
// bigger Carrot Patch grows more carrots.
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
// rabbits for level 2, then level 3, and what each level adds
export const UPGRADES = {
  bar: { cost: [3, 5], adds: ['Two new drinks: Strawberry Milkshake and Iced Tea', 'Two more drinks, Rainbow Slushie and Golden Juice, and two drinks a run'] },
  patch: { cost: [3, 5], adds: ['A bigger patch: 5 carrots a run, up to 15', 'The biggest patch: 8 carrots a run, up to 24'] },
  trinket: { cost: [4, 6], adds: ['Three new trinkets: Teddy Bear, Bunny Whistle and Shop Bell', 'Three more, Lucky Cat, Sun Hat and Rabbit\'s Foot, and wear two at once'] },
  workshop: { cost: [5, 7], adds: ['Three new toys: Water Pistol, Toy Drum and Bubble Wand', 'Three more toys: Jack-in-the-Box, Spinning Top and Paper Plane'] },
};
export const MAX_LEVEL = 3;

export const DRINKS = [
  { id: 'juice', name: 'Carrot Juice', price: 4, desc: 'One more heart for the whole run.' },
  { id: 'smoothie', name: 'Berry Smoothie', price: 5, desc: 'Faster and stronger all run: more speed and damage.' },
  { id: 'lemonade', name: 'Lucky Lemonade', price: 5, desc: 'Lucky all run: more hearts, crits, keys and chests.' },
  { id: 'cocoa', name: 'Hot Cocoa', price: 3, desc: 'Toasty paws: ice never cracks under you this run.' },
  { id: 'fizzy', name: 'Fizzy Pop', price: 8, desc: 'Start the run with a surprise item.' },
  { id: 'milkshake', lv: 2, name: 'Strawberry Milkshake', price: 6, desc: 'Thick and creamy: a longer sword and a little more damage all run.' },
  { id: 'icedtea', lv: 2, name: 'Iced Tea', price: 5, desc: 'Cool and calm: your sword turns faster and you start with 2 keys.' },
  { id: 'slushie', lv: 3, name: 'Rainbow Slushie', price: 10, desc: 'Everything a bit better all run: one more heart, faster, stronger and luckier.' },
  { id: 'goldjuice', lv: 3, name: 'Golden Juice', price: 9, desc: 'Every frog drops carrots three times as often this run, and bosses drop more.' },
];
export const TRINKETS = [
  { id: 'dice', name: 'Reroll Die', price: 15, desc: 'Once a run, a die sits by an item. Step on it to swap the item for another.' },
  { id: 'keys', name: 'Spare Keys', price: 12, desc: 'Start every run with two keys.' },
  { id: 'compass', name: 'Compass', price: 14, desc: 'Treasure, shop, rabbit and boss rooms show on the map from the start.' },
  { id: 'magnet', name: 'Magnet', price: 16, desc: 'Carrots, coins, hearts and keys drift over to you.' },
  { id: 'goldcarrot', name: 'Golden Carrot', price: 20, desc: 'Frogs drop carrots twice as often.' },
  { id: 'horseshoe', name: 'Lucky Horseshoe', price: 18, desc: 'The first chest on every floor opens without a key.' },
  { id: 'purse', name: 'Coin Purse', price: 15, desc: 'Start every run with 5 coins for Pip\'s shop.' },
  { id: 'teddy', lv: 2, name: 'Teddy Bear', price: 18, desc: 'Something to hug: start every run with one more heart.' },
  { id: 'whistle', lv: 2, name: 'Bunny Whistle', price: 16, desc: 'Caged rabbits hear you coming: a rabbit room on every floor.' },
  { id: 'doorbell', lv: 2, name: 'Shop Bell', price: 16, desc: 'Ding! A shop on every floor: Pip\'s or Willow\'s.' },
  { id: 'luckycat', lv: 3, name: 'Lucky Cat', price: 20, desc: 'Coins turn up twice as often, and Pip and Willow knock a coin off.' },
  { id: 'sunhat', lv: 3, name: 'Sun Hat', price: 18, desc: 'Hearts you pick up heal twice as much.' },
  { id: 'rabbitfoot', lv: 3, name: 'Rabbit\'s Foot', price: 24, desc: 'Once a run, a hit that would knock out your last stuffing leaves you on one heart.' },
];
export const TOYS = ITEMS.filter(i => i.shop);   // (lv: the workshop level that makes it)   // the Toy Workshop's: made once, then they turn up in runs

export const isBuilt = id => id === 'board' || !!save.built[id];
export const level = id => isBuilt(id) ? 1 + Math.min(MAX_LEVEL - 1, save.levels[id] || 0) : 0;
export const allBuilt = () => ORDER.every(isBuilt);
// rabbits it takes to go up a level (0: not yet, or all the way up)
export const upCost = id => id !== 'board' && allBuilt() && level(id) < MAX_LEVEL ? UPGRADES[id].cost[level(id) - 1] : 0;
export const canUpgrade = id => upCost(id) > 0;
// what's on sale at a building's level
export const forSale = (list, id) => list.filter(x => (x.lv || 1) <= level(id));
export const hasBlueprint = id => id === 'board' || isBuilt(id) || PLACES[id].goal.have() >= PLACES[id].goal.need;
export const staffed = () => new Set([...Object.values(save.built), ...Object.values(save.progress)].flat());   // (at work, or in a half-built plot)
// the rabbits not working anywhere, newest first (their place in save.rescued)
export const freeRabbits = () => { const s = staffed(); return save.rescued.map((_, i) => i).filter(i => !s.has(i)).reverse(); };
export function build(id, who) { save.built[id] = who; delete save.progress[id]; if (id === 'patch') save.patch = { n: 3, at: save.stats.runs }; store(); }
// one more rabbit into a plot (kept, so a plot can be filled a bit at a time); true when that finishes it
export const inPlot = id => (save.progress[id] || []).length;
export function addToPlot(id, idx) {
  const who = save.progress[id] = [...(save.progress[id] || []), idx];
  if (isBuilt(id)) {   // an upgrade: with the last rabbit in, up a level (and they all work there)
    if (who.length < upCost(id)) { store(); return false; }
    save.built[id] = [...save.built[id], ...who]; delete save.progress[id]; save.levels[id] = (save.levels[id] || 0) + 1; store();
    return true;
  }
  if (who.length >= PLACES[id].cost) { build(id, who); return true; }
  store(); return false;
}

// Rabbits waiting in other half-finished places (a plot part built, or an upgrade part way) come out to
// help here instead, so saved rabbits never end up stuck across several places with none finished.
// The least-finished place gives them up first, the last one in first. ok(id): may that place give them up?
export function takeBack(id, n, ok = () => true) {
  const got = [];
  while (got.length < n) {
    const from = Object.keys(save.progress).filter(k => k !== id && save.progress[k].length && ok(k)).sort((a, b) => save.progress[a].length - save.progress[b].length)[0];
    if (!from) break;
    got.push({ from, idx: save.progress[from].pop() });
    if (!save.progress[from].length) delete save.progress[from];
  }
  if (got.length) store();
  return got;
}

// blueprints that are new since Rae last looked at the board (so the ship can say so)
export function newBlueprints() { return ORDER.filter(id => id !== 'board' && !isBuilt(id) && hasBlueprint(id) && !save.seen.includes(id)); }
export function markSeen() { for (const id of newBlueprints()) save.seen.push(id); store(); }

export function spend(n) { if (save.carrots < n) return false; save.carrots -= n; store(); return true; }
// drinks waiting for the next run: one, or two from a level 3 Juice Bar
export const drinks = () => [save.drink, save.drink2].filter(Boolean);
export const drinkSlots = () => level('bar') >= 3 ? 2 : 1;
export function buyDrink(id) {
  const d = DRINKS.find(x => x.id === id), have = drinks();
  if (have.length >= drinkSlots() || have.includes(id) || !spend(d.price)) return false;
  if (!save.drink) save.drink = id; else save.drink2 = id;
  store(); return true;
}
// trinkets worn: one, or two from a level 3 Trinket Shop
export const worn = () => [save.equipped, save.equipped2].filter(t => t && save.trinkets.includes(t)).slice(0, level('trinket') >= 3 ? 2 : 1);
export function buyTrinket(id) { const t = TRINKETS.find(x => x.id === id); if (save.trinkets.includes(id) || !spend(t.price)) return false; save.trinkets.push(id); equip(id); return true; }
export function equip(id) {
  const w = worn();
  if (w.includes(id)) { const left = w.filter(t => t !== id); save.equipped = left[0] || null; save.equipped2 = null; }
  else if (level('trinket') >= 3 && w.length === 1) save.equipped2 = id;
  else { save.equipped = id; save.equipped2 = level('trinket') >= 3 && w.length ? w[0] : null; }   // (two worn already: the older comes off)
  store();
}
export function buyToy(id) { const t = TOYS.find(x => x.id === id); if (save.bought.includes(id) || !spend(t.shop)) return false; save.bought.push(id); store(); return true; }

// the Carrot Patch: three carrots grow for every run since it was last picked, up to nine
// (bigger patches: five up to 15, eight up to 24)
export const PATCH = [null, { grow: 3, max: 9 }, { grow: 5, max: 15 }, { grow: 8, max: 24 }];
export function growPatch() {
  if (!isBuilt('patch')) return 0;
  const P = save.patch, L = PATCH[level('patch')]; P.n = Math.min(L.max, P.n + L.grow * Math.max(0, save.stats.runs - P.at)); P.at = save.stats.runs; store();
  return P.n;
}
