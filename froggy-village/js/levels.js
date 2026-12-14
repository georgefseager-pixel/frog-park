// How hard the town has it, chosen when a new town is founded.
// raid: how many rabbits come, against the usual.  gap: how long between raids.
// hunger: how fast frogs get hungry.  ill: the odds of catching things.
// frail: the odds a toss kills an old or sick frog.  flies / reeds: what the camp starts with (the stump holds 15 and 40).
export const LEVELS = {
  cosy: {
    name: 'Cosy', blurb: 'Fewer, smaller raids. Frogs eat less and rarely fall ill. Full stores to start.',
    raid: 0.6, fewest: 1, most: 5, gap: 1.5, hunger: 0.8, ill: 0.6, frail: 0.4, flies: 15, reeds: 40,
  },
  normal: {
    name: 'Normal', blurb: 'The town as it was meant to be: some hard winters, some sad goodbyes.',
    raid: 1, fewest: 2, most: 7, gap: 1, hunger: 1, ill: 1, frail: 1, flies: 12, reeds: 40,
  },
  wild: {
    name: 'Wild', blurb: 'Bigger raids, more often. Hungry frogs, catching colds, and bare stores.',
    raid: 1.35, fewest: 2, most: 9, gap: 0.75, hunger: 1.05, ill: 1.4, frail: 1.6, flies: 8, reeds: 28,
  },
  grim: {
    name: 'Grim', blurb: 'For old hands. Raids from the first winter that keep coming, fevers, short rations and almost nothing to start with.',
    raid: 1.75, fewest: 3, most: 11, gap: 0.6, hunger: 1.15, ill: 1.8, frail: 2.2, flies: 4, reeds: 22,
  },
};
// Names a new town might take, offered when it is founded.
const START = ['Puddle', 'Moss', 'Lily', 'Reed', 'Fern', 'Dew', 'Mud', 'Pebble', 'Willow', 'Bramble', 'Clover', 'Newt', 'Toad', 'Bog', 'Mallow', 'Sedge'];
const END = ['bottom', 'by', 'wick', ' Hollow', ' Marsh', 'mere', 'ford', ' Green', 'pool', ' End', 'dale', 'combe', 'worth', 'well'];
export function townName(rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  return pick(START) + pick(END);
}
// A name as typed: trimmed, on one line, and not too long.
export const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24);
export const LEVEL_IDS = Object.keys(LEVELS);
// Whether this is one of the levels (and not something else an object happens to have).
export const isLevel = (id) => typeof id === 'string' && Object.hasOwn(LEVELS, id);
export const levelOf = (sim) => (isLevel(sim.level) ? LEVELS[sim.level] : LEVELS.normal);
