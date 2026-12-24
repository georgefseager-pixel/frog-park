// The flies in the larder, and whether they will last the winter. Nothing here draws.
import { dayFrac, mealsIn } from './town.js';
import { SEASON_DAYS, dayOfSeason, isWinter } from './seasons.js';

const A_DAY = 0.85;            // the flies a frog eats in a winter's day, near enough
export const RATION = 0.6;     // how fast frogs on short rations get hungry
const SHARE = 0.25;            // the most of a town's flies that one raid carries off
const AT_LEAST = 12;           // though a small store can be cleaned out

export const winterNeed = (n, days = SEASON_DAYS) => Math.ceil(n * A_DAY * days);
export const daysToSpring = (town) => (isWinter(town) ? SEASON_DAYS + 1 - dayOfSeason(town.day) - dayFrac(town) : 0);
const mouths = (sim) => sim.here.reduce((n, f) => n + (f.dead || f.away ? 0 : 1), 0);

// A town with a larder that sees its flies will not last till spring makes do with less.
export function rationTick(sim) {
  const town = sim.town;
  const thrift = isWinter(town) && mealsIn(town) > 0 && town.buildings.some((b) => b.kind === 'larder' && b.built)
    && mealsIn(town) < winterNeed(mouths(sim), daysToSpring(town)) * (town.thrift ? 1.15 : 1);
  if (thrift && !town.thrift) sim.emit('rationing', {});
  town.thrift = thrift;
}

// Rabbits only have so many paws: what a raid can take is set as it arrives.
export const raidLimit = (town, level) => Math.max(AT_LEAST, Math.ceil(town.flies * SHARE * level.raid));
// What is left for this raid to steal.
export const forTheTaking = (sim) => Math.min(sim.town.flies, sim.raid?.most === undefined ? Infinity : Math.max(0, sim.raid.most - sim.raid.stolen));
