/**
 * The end of a day: what you had for supper out of what's at home, what has gone off, and how you are
 * in the morning. It's worked out first and carried out afterwards, so nothing it says can be untrue.
 */
import { nameOf, typeOf, useOf } from '../items/catalogue';
import type { Item, ItemStore } from '../items/store';
import type { Stop } from '../items/workings';
import { COOKING, LIFE } from '../tuning';
import type { Life, Use } from './body';

export type Levels = { readonly food: number; readonly water: number; readonly health: number };
export type Line = { readonly text: string; readonly bad?: true };
export type Night = {
  /** The day it is in the morning. */
  readonly day: number;
  readonly lines: readonly Line[];
  readonly before: Levels;
  readonly after: Levels;
  readonly wounds: number;
  /** Eaten and drunk. */
  readonly used: readonly string[];
  /** What supper was heated on, which takes a meal's worth of gas. */
  readonly stove?: string;
  /** What's a day older, and how old, and what has turned. */
  readonly aged: readonly { readonly id: string; readonly nights: number }[];
  readonly turned: readonly { readonly id: string; readonly variation: number }[];
};

/** What's been going on at home: which fridges stayed cold, what ran out, and whether there's anything to cook on and how many meals it has left. */
export type Overnight = { readonly cold: ReadonlySet<string>; readonly stops: readonly Stop[]; readonly stove?: { readonly id: string; readonly left: number } };

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number) => NUMBERS[n] ?? String(n);
const list = (words: readonly string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);

/** "a tin of peaches", "two tins of peaches". */
export function serving({ type, variation }: Pick<Item, 'type' | 'variation'>, n: number): string {
  const { name, detail } = nameOf(type, variation);
  const [one, more] = typeOf(type).use!.served!;
  return (n === 1 ? one : more).replace('#', count(n)).replace('{name}', name.toLowerCase()).replace('{detail}', detail.toLowerCase()).replace(/ +/g, ' ');
}

/** What they're called, one or more of each: "milk", "eggs", "milk bottles". */
function namesOf(items: readonly Item[]): string[] {
  const found = new Map<string, number>();
  for (const { type, variation } of items) {
    const { name } = nameOf(type, variation);
    found.set(name, (found.get(name) ?? 0) + 1);
  }
  return [...found].map(([name, n]) => name.toLowerCase() + (n > 1 && !name.endsWith('s') ? 's' : ''));
}

/** Whether it's any better for being cooked. */
const hots = ({ type, variation }: Item) => !!typeOf(type).variations[variation]!.cooks;

/** "two tins of tomatoes and an onion". */
function helpings(items: readonly Item[]): string {
  const kinds = new Map<string, { item: Item; n: number }>();
  for (const item of items) {
    const key = `${item.type}-${item.variation}`;
    const kind = kinds.get(key) ?? { item, n: 0 };
    kind.n++;
    kinds.set(key, kind);
  }
  return list([...kinds.values()].map(({ item, n }) => serving(item, n)));
}

/** Everything at home that could be eaten or drunk: what's about the house first, then the van, then what you carry. */
function larder(store: ItemStore): { item: Item; use: Use; far: number; keeps: number }[] {
  return store.all().flatMap((item) => {
    const use = useOf(item);
    if (!use || use.verb === 'Bandage') return [];
    const { location } = store.outermost(item.id);
    const far = location.place === 'world' ? 0 : location.place === 'grid' && location.space === 'backpack' ? 2 : 1;
    const { goes } = typeOf(item.type).variations[item.variation]!;
    return [{ item, use, far, keeps: goes ? goes.nights - (item.nights ?? 0) : Infinity }];
  });
}

/**
 * Supper. Takes what's going off soonest, then whatever fills the gap best, until there'd be enough left
 * in the morning. Nobody opens a whole tin for the last mouthful.
 */
function choose(from: ReturnType<typeof larder>, level: number, drop: number, what: 'food' | 'water'): typeof from {
  const plate: typeof from = [];
  const left = from.filter(({ use }) => (use.verb === 'Eat') === (what === 'food'));
  while (left.length && plate.length < LIFE.servings) {
    const need = LIFE.morning - (Math.min(level, 1) - drop);
    const good = ({ use }: (typeof from)[number]) => Math.abs((use[what] ?? 0) - need);
    left.sort((a, b) => a.far - b.far || Math.min(a.keeps, 99) - Math.min(b.keeps, 99) || good(a) - good(b) || a.item.id.localeCompare(b.item.id));
    const next = left.findIndex(({ use }) => need > (use[what] ?? 0) * LIFE.worthOpening);
    if (next < 0) break;
    const [each] = left.splice(next, 1);
    plate.push(each!);
    level += each!.use[what] ?? 0;
  }
  return plate;
}

/** Spends the night, in `life`. What happened to things in the house is for whoever asked to carry out. */
export function spendNight(store: ItemStore, life: Life, bed: string, { cold, stops, stove }: Overnight = { cold: new Set(), stops: [] }): Night {
  const { food, water, health } = life;
  const before = { food, water, health };
  const hours = life.untilMorning;
  // Anything that's better hot is had hot, if there's something to heat it on.
  const from = larder(store).map((each) => (stove && hots(each.item) ? { ...each, use: { ...each.use, food: (each.use.food ?? 0) * COOKING.hot } } : each));
  const drops = { food: (hours * LIFE.asleep) / LIFE.foodHours, water: (hours * LIFE.asleep) / LIFE.waterHours };
  const plates = { food: choose(from, food, drops.food, 'food'), water: choose(from, water, drops.water, 'water') };
  const used = [...plates.food, ...plates.water];
  const heated = stove ? plates.food.filter(({ item }) => hots(item)).map(({ item }) => item) : [];

  // Enough to go to bed on, whether from supper or from before.
  const enough = (what: 'food' | 'water') =>
    before[what] - drops[what] > LIFE.noSupper || used.reduce((sum, { use }) => sum + (use[what] ?? 0), 0) >= LIFE.supper;
  const full = { food: enough('food'), water: enough('water') };
  for (const { use } of used) life.use(use);
  life.sleep(full);

  const say = (what: 'food' | 'water'): Line[] => {
    const plate = plates[what];
    const [did, still, nothing] = what === 'food' ? ['Ate', 'Still hungry.', 'Nothing to eat.'] : ['Drank', 'Still thirsty.', 'Nothing to drink.'];
    // An empty cupboard is always worth saying, even if you could do without tonight.
    if (!plate.length) return full[what] && from.some(({ use }) => (use.verb === 'Eat') === (what === 'food')) ? [] : [{ text: nothing!, bad: true }];
    const text = `${did} ${helpings(plate.map(({ item }) => item))}${what === 'food' && heated.length === plate.length ? ', hot off the stove' : ''}.`;
    return full[what] ? [{ text }] : [{ text }, { text: still!, bad: true }];
  };
  const moved = (what: 'food' | 'water') => Math.abs(life[what] - before[what]);
  const lines: Line[] = (moved('food') >= moved('water') ? (['food', 'water'] as const) : (['water', 'food'] as const)).flatMap(say);
  if (!lines.length) lines.push({ text: 'Wasn’t hungry.' });
  if (heated.length && heated.length < plates.food.length) lines.push({ text: `Had ${helpings(heated)} hot, off the stove.` });
  if (heated.length && stove!.left <= 1) lines.push({ text: 'That was the last of the gas.', bad: true });

  // The last of something is worth knowing before you need it.
  const gone = (['food', 'water'] as const).filter((what) => plates[what].length && !from.some((each) => !used.includes(each) && (each.use.verb === 'Eat') === (what === 'food')));
  if (gone.length) lines.push({ text: `That was the last of the ${gone.map((what) => (what === 'food' ? 'food' : 'water')).join(' and ')}.`, bad: true });

  const aged: { id: string; nights: number }[] = [];
  const turned: { id: string; variation: number }[] = [];
  const bad: Item[] = [];
  const kept: Item[] = [];
  for (const item of store.all()) {
    const { goes } = typeOf(item.type).variations[item.variation]!;
    if (!goes || used.some((each) => each.item.id === item.id)) continue;
    if (store.within(item.id).some((each) => cold.has(each))) {
      kept.push(item);
      continue;
    }
    const nights = (item.nights ?? 0) + 1;
    if (nights < goes.nights) {
      aged.push({ id: item.id, nights });
      continue;
    }
    turned.push({ id: item.id, variation: goes.to });
    bad.push(item);
  }
  if (kept.length) lines.push({ text: `The fridge kept the ${list(namesOf(kept))} fresh.` });
  for (const { id, stuff } of stops) {
    const name = nameOf(store.get(id).type, store.get(id).variation).name.toLowerCase();
    lines.push({ text: stuff === 'fuel' ? 'The generator ran out of fuel.' : stuff === 'charge' ? `The ${name}’s batteries ran flat.` : `The ${name} stopped.`, bad: true });
  }
  if (bad.length) {
    const names = namesOf(bad);
    lines.push({ text: `The ${list(names)} ${names.length > 1 || names[0]!.endsWith('s') ? 'have' : 'has'} gone off.`, bad: true });
  }

  if (life.wounds) lines.push({ text: 'Still bleeding.', bad: true });
  const well = full.food && full.water && !life.wounds;
  if (!full.food && !full.water) lines.push({ text: 'Too hungry and thirsty to sleep.', bad: true });
  else if (!well) lines.push({ text: `Slept badly on the ${bed}.`, bad: true });
  else lines.push({ text: `Slept well enough on the ${bed}.` });

  return { day: life.day, lines, before, after: { food: life.food, water: life.water, health: life.health }, wounds: life.wounds, used: used.map(({ item }) => item.id), aged, turned, ...(heated.length && { stove: stove!.id }) };
}
