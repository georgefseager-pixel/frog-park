/**
 * The end of a day: what you had for supper out of what's at home, what has gone off, and how you are
 * in the morning. It's worked out first and carried out afterwards, so nothing it says can be untrue.
 */
import { nameOf, typeOf, useOf } from '../items/catalogue';
import type { Item, ItemStore } from '../items/store';
import { cupsIn, isVessel, wouldSpill } from '../items/vessels';
import type { Stop } from '../items/workings';
import { COOKING, LIFE } from '../tuning';
import type { Rained } from '../journey';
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
  /** And cups of water, out of whatever it was in. */
  readonly sips: readonly { readonly id: string; readonly cups: number }[];
  /** What supper was heated on, which takes a meal's worth of gas. */
  readonly stove?: string;
  /** What's a day older, and how old, and what has turned. */
  readonly aged: readonly { readonly id: string; readonly nights: number }[];
  readonly turned: readonly { readonly id: string; readonly variation: number }[];
};

/** What's been going on at home: which fridges stayed cold, what ran out, and whether there's anything to cook on and how many meals it has left. */
export type Overnight = { readonly cold: ReadonlySet<string>; readonly stops: readonly Stop[]; readonly stove?: { readonly id: string; readonly left: number }; readonly rain?: Rained | null };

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

/** "six cups of water and a carton of milk". */
function drinks(had: Larder): string {
  const cups = Math.max(Math.round(had.reduce((sum, { item, use }) => sum + (isVessel(item.type) ? use.water! / LIFE.cup : 0), 0)), 1);
  const rest = had.flatMap(({ item }) => (isVessel(item.type) ? [] : [item]));
  return list([...(rest.length < had.length ? [`${cups === 1 ? 'a cup' : `${count(cups)} cups`} of water`] : []), ...(rest.length ? [helpings(rest)] : [])]);
}

/** Everything at home that could be eaten or drunk: what's about the house first, then the van, then what you carry. */
type Larder = { readonly item: Item; readonly use: Use; readonly far: number; readonly keeps: number }[];
function larder(store: ItemStore): Larder {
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
function eat(from: Larder, level: number, drop: number): Larder {
  const plate: Larder = [];
  const left = from.filter(({ use }) => use.verb === 'Eat');
  while (left.length && plate.length < LIFE.servings) {
    const need = LIFE.morning - (Math.min(level, 1) - drop);
    const good = ({ use }: Larder[number]) => Math.abs((use.food ?? 0) - need);
    left.sort((a, b) => a.far - b.far || Math.min(a.keeps, 99) - Math.min(b.keeps, 99) || good(a) - good(b) || a.item.id.localeCompare(b.item.id));
    const next = left.findIndex(({ use }) => need > (use.food ?? 0) * LIFE.worthOpening);
    if (next < 0) break;
    const [each] = left.splice(next, 1);
    plate.push(each!);
    level += each!.use.food ?? 0;
  }
  return plate;
}

/** And something to drink. Water's had a cup at a time, out of whatever's standing open and then whatever's already been started, so the rest keeps. */
function drink(from: Larder, level: number, drop: number): Larder {
  const had: Larder = [];
  const left = from.filter(({ use }) => use.verb === 'Drink');
  const started = ({ item }: Larder[number]) => (!isVessel(item.type) ? 3 : wouldSpill(item) ? 0 : cupsIn(item) < typeOf(item.type).holds!.water!.most - 0.05 ? 1 : 2);
  left.sort((a, b) => a.far - b.far || Math.min(a.keeps, 99) - Math.min(b.keeps, 99) || started(a) - started(b) || cupsIn(a.item) - cupsIn(b.item) || a.item.id.localeCompare(b.item.id));
  for (const each of left) {
    const need = LIFE.morning - (Math.min(level, 1) - drop);
    const cups = isVessel(each.item.type) ? Math.min(cupsIn(each.item), Math.ceil(need / LIFE.cup - LIFE.worthOpening)) : 0;
    if (isVessel(each.item.type) ? cups <= 0 : need <= (each.use.water ?? 0) * LIFE.worthOpening) continue;
    const use = cups ? { ...each.use, water: cups * LIFE.cup } : each.use;
    had.push({ ...each, use });
    level += use.water ?? 0;
  }
  return had;
}

/** "the bucket and two saucepans". */
function vesselsOf(items: readonly Item[]): string {
  const found = new Map<string, number>();
  for (const { type } of items) found.set(typeOf(type).name.toLowerCase(), (found.get(typeOf(type).name.toLowerCase()) ?? 0) + 1);
  return list([...found].map(([name, n]) => (n === 1 ? `the ${name}` : `${count(n)} ${name}${/(s|x)$/.test(name) ? 'es' : 's'}`)));
}
const sentence = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}.`;

/** What the rain got into. Nobody should have to go out and look. */
function rainfall(store: ItemStore, { caught }: Rained): string {
  const all = caught.map(({ id, cups }) => ({ item: store.get(id), full: cupsIn(store.get(id)) + cups > typeOf(store.get(id).type).holds!.water!.most * 0.94 }));
  const [full, some] = [all.filter((each) => each.full), all.filter((each) => !each.full)].map((each) => vesselsOf(each.map(({ item }) => item)));
  if (!all.length) return 'It rained in the night. There was nothing out to catch it.';
  return `It rained in the night. ${sentence([full && `${full} filled up`, some && `${some} caught some`].filter(Boolean).join(', and '))}`;
}

/** Spends the night, in `life`. What happened to things in the house is for whoever asked to carry out. */
export function spendNight(store: ItemStore, life: Life, bed: string, { cold, stops, stove, rain }: Overnight = { cold: new Set(), stops: [] }): Night {
  const { food, water, health } = life;
  const before = { food, water, health };
  const hours = life.untilMorning;
  // Anything that's better hot is had hot, if there's something to heat it on.
  const from = larder(store).map((each) => (stove && hots(each.item) ? { ...each, use: { ...each.use, food: (each.use.food ?? 0) * COOKING.hot } } : each));
  const drops = { food: (hours * LIFE.asleep) / LIFE.foodHours, water: (hours * LIFE.asleep) / LIFE.waterHours };
  const plates = { food: eat(from, food, drops.food), water: drink(from, water, drops.water) };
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
    const text = `${did} ${what === 'food' ? helpings(plate.map(({ item }) => item)) : drinks(plate)}${what === 'food' && heated.length === plate.length ? ', hot off the stove' : ''}.`;
    return full[what] ? [{ text }] : [{ text }, { text: still!, bad: true }];
  };
  const moved = (what: 'food' | 'water') => Math.abs(life[what] - before[what]);
  const lines: Line[] = (moved('food') >= moved('water') ? (['food', 'water'] as const) : (['water', 'food'] as const)).flatMap(say);
  if (!lines.length) lines.push({ text: 'Wasn’t hungry.' });
  if (heated.length && heated.length < plates.food.length) lines.push({ text: `Had ${helpings(heated)} hot, off the stove.` });
  if (heated.length && stove!.left <= 1) lines.push({ text: 'That was the last of the gas.', bad: true });

  // The last of something is worth knowing before you need it.
  const finished = new Set(used.flatMap(({ item, use }) => (!isVessel(item.type) || use.water! / LIFE.cup > cupsIn(item) - 0.05 ? [item.id] : [])));
  const gone = (['food', 'water'] as const).filter((what) => plates[what].length && !from.some((each) => !finished.has(each.item.id) && (each.use.verb === 'Eat') === (what === 'food')));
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

  if (rain) lines.push({ text: rainfall(store, rain) });

  if (life.wounds) lines.push({ text: 'Still bleeding.', bad: true });
  const well = full.food && full.water && !life.wounds;
  if (!full.food && !full.water) lines.push({ text: 'Too hungry and thirsty to sleep.', bad: true });
  else if (!well) lines.push({ text: `Slept badly on the ${bed}.`, bad: true });
  else lines.push({ text: `Slept well enough on the ${bed}.` });

  return { day: life.day, lines, before, after: { food: life.food, water: life.water, health: life.health }, wounds: life.wounds, used: used.flatMap(({ item }) => (isVessel(item.type) ? [] : [item.id])), sips: plates.water.flatMap(({ item, use }) => (isVessel(item.type) ? [{ id: item.id, cups: use.water! / LIFE.cup }] : [])), aged, turned, ...(heated.length && { stove: stove!.id }) };
}
