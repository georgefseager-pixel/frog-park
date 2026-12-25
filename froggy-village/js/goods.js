// Goods made from goods: what the workshops take, what they leave alone, and what pies
// and feasts do. The prices and sizes are in town.js. Nothing here draws or touches the page.
import { KINDS, GOODS, capacity, rect, countOf, UPGRADES, tierOf, unlocked, levelUnlock, upgradeCost, canPay, shortOf, pay } from './town.js';
import { isWinter, SEASON_DAYS } from './seasons.js';
import { record } from './lives.js';

const REED_KEEP = 12;     // reeds a workshop always leaves for building
const FEAST_SHARE = 3;    // frogs to a pie at a feast
export const FEAST_GAP = SEASON_DAYS; // days between feasts

const mouths = (sim) => sim.here.reduce((n, f) => n + (f.dead || f.away ? 0 : 1), 0);

// What a workshop must leave in the store of each thing it uses, so that it never takes
// the last of the food, or every reed the builders need.
export function keeps(sim, what) {
  if (what === 'flies') return Math.ceil(mouths(sim) * (isWinter(sim.town) ? 0.5 : 1));
  if (what === 'reeds') return REED_KEEP;
  if (what === 'herbs') return 3;
  if (what === 'pebbles') return forGreatWorks(sim.town);
  return 0;
}

// The pebbles that the next great work, or its next stage, is waiting for: the kiln leaves them be.
function forGreatWorks(town) {
  let n = 0;
  for (const kind in KINDS) {
    const k = KINDS[kind];
    if (!k.stages || !unlocked(town, kind)) continue;
    const b = town.buildings.find((x) => x.kind === kind);
    if (!b) n = Math.max(n, k.stone || 0);
    else if (!b.built) n = Math.max(n, k.stages[b.stage || 1]?.cost.pebbles || 0);
  }
  return Math.min(n, Math.floor(capacity(town, 'pebbles') * 0.7));
}

// Why a workshop is standing still: '' if it is not, or what it is waiting for.
export function waitingFor(sim, b) {
  const uses = KINDS[b.kind].uses;
  if (!uses) return '';
  return Object.keys(uses).find((g) => (sim.town[g] || 0) < uses[g] + keeps(sim, g)) || '';
}

// A workshop starts a batch: it takes what it needs from the store. False if there is not enough.
export function startBatch(sim, b) {
  if (b.batch) return true;
  if (waitingFor(sim, b)) { b.idle = true; return false; }
  pay(sim.town, KINDS[b.kind].uses);
  b.batch = true;
  b.idle = false;
  return true;
}

// One batch done, into the store. Anything there is no room for is lost only if it is part of a batch.
export function finishBatch(sim, b) {
  const k = KINDS[b.kind], town = sim.town, room = capacity(town, k.makes) - (town[k.makes] || 0);
  if (room <= 0) return 0;
  const n = Math.min(room, k.yields || 1);
  town[k.makes] = (town[k.makes] || 0) + n;
  b.batch = false;
  b.made = (b.made || 0) + n;
  return n;
}

// ---- feasts ----

export const feastPies = (sim) => Math.max(3, Math.ceil(mouths(sim) / FEAST_SHARE));
export function feastBlock(sim) {
  const town = sim.town, n = feastPies(sim);
  if (sim.raid && sim.raid.stage === 'on') return 'Not with rabbits about';
  if (town.feast && town.day < town.feast + FEAST_GAP) { const d = town.feast + FEAST_GAP - town.day; return `The next feast can be in ${d} ${d === 1 ? 'day' : 'days'}`; }
  if ((town.pies || 0) < n) return `Needs ${countOf('pies', n)}`;
  return '';
}
// Everyone eats their fill and is the happier for it, for a good while.
export function feast(sim) {
  if (feastBlock(sim)) return false;
  const town = sim.town, n = feastPies(sim);
  town.pies -= n;
  town.feast = town.day;
  for (const f of sim.here) {
    if (f.dead || f.away) continue;
    f.food = Math.min(1, f.food + 0.4);
    f.fun = Math.min(1, f.fun + 0.6);
    f.mood = Math.min(1, f.mood + 0.12);
    f.joy = 3;
    f.sqV += 2;
  }
  record(sim, 'feast', [], `The town held a feast, and ate ${countOf('pies', n)}.`);
  const b = town.buildings.find((x) => x.kind === 'stump'), c = b ? rect(b) : { mx: 500, my: 400 };
  sim.emit('feast', { pies: n, x: c.mx, y: c.my });
  return true;
}

// ---- better buildings ----

export function enlargeBlock(sim, b) {
  if (!b || !UPGRADES[b.kind] || !b.built) return 'Only a finished building';
  const cost = upgradeCost(b);
  if (!cost) return 'As good as it gets';
  if (!unlocked(sim.town, levelUnlock(tierOf(b) + 1))) return tierOf(b) === 1 ? 'Better buildings come with a village' : 'The finest buildings come with a town';
  return canPay(sim.town, cost) ? '' : shortOf(sim.town, cost);
}
export function enlarge(sim, b) {
  if (enlargeBlock(sim, b)) return false;
  pay(sim.town, upgradeCost(b));
  b.level = tierOf(b) + 1;
  b.big = true;
  const c = rect(b);
  sim.emit('enlarged', { b: b.id, kind: b.kind, level: b.level, x: c.mx, y: c.my });
  return true;
}
export { GOODS };
