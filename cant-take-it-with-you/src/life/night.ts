/**
 * The end of a day: what you had for supper out of what's at home, what has gone off, and how you are
 * in the morning. It's worked out first and carried out afterwards, so nothing it says can be untrue.
 */
import { nameOf, typeOf, useOf } from '../items/catalogue';
import type { Item, ItemStore } from '../items/store';
import { LIFE } from '../tuning';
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
  /** What's a day older, and how old, and what has turned. */
  readonly aged: readonly { readonly id: string; readonly nights: number }[];
  readonly turned: readonly { readonly id: string; readonly variation: number }[];
};

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number) => NUMBERS[n] ?? String(n);
const list = (words: readonly string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);

/** "a tin of peaches", "two tins of peaches". */
export function serving({ type, variation }: Pick<Item, 'type' | 'variation'>, n: number): string {
  const { name, detail } = nameOf(type, variation);
  const [one, more] = typeOf(type).use!.served!;
  return (n === 1 ? one : more).replace('#', count(n)).replace('{name}', name.toLowerCase()).replace('{detail}', detail.toLowerCase()).replace(/ +/g, ' ');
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
export function spendNight(store: ItemStore, life: Life, bed: string): Night {
  const { food, water, health } = life;
  const before = { food, water, health };
  const hours = life.untilMorning;
  const from = larder(store);
  const drops = { food: (hours * LIFE.asleep) / LIFE.foodHours, water: (hours * LIFE.asleep) / LIFE.waterHours };
  const plates = { food: choose(from, food, drops.food, 'food'), water: choose(from, water, drops.water, 'water') };
  const used = [...plates.food, ...plates.water];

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
    const kinds = new Map<string, { item: Item; n: number }>();
    for (const { item } of plate) {
      const key = `${item.type}-${item.variation}`;
      const kind = kinds.get(key) ?? { item, n: 0 };
      kind.n++;
      kinds.set(key, kind);
    }
    const text = `${did} ${list([...kinds.values()].map(({ item, n }) => serving(item, n)))}.`;
    return full[what] ? [{ text }] : [{ text }, { text: still!, bad: true }];
  };
  const moved = (what: 'food' | 'water') => Math.abs(life[what] - before[what]);
  const lines: Line[] = (moved('food') >= moved('water') ? (['food', 'water'] as const) : (['water', 'food'] as const)).flatMap(say);
  if (!lines.length) lines.push({ text: 'Wasn’t hungry.' });

  // The last of something is worth knowing before you need it.
  const gone = (['food', 'water'] as const).filter((what) => plates[what].length && !from.some((each) => !used.includes(each) && (each.use.verb === 'Eat') === (what === 'food')));
  if (gone.length) lines.push({ text: `That was the last of the ${gone.map((what) => (what === 'food' ? 'food' : 'water')).join(' and ')}.`, bad: true });

  const aged: { id: string; nights: number }[] = [];
  const turned: { id: string; variation: number }[] = [];
  const bad = new Map<string, number>();
  for (const item of store.all()) {
    const { goes } = typeOf(item.type).variations[item.variation]!;
    if (!goes || used.some((each) => each.item.id === item.id)) continue;
    const nights = (item.nights ?? 0) + 1;
    if (nights < goes.nights) {
      aged.push({ id: item.id, nights });
      continue;
    }
    turned.push({ id: item.id, variation: goes.to });
    const { name } = nameOf(item.type, item.variation);
    bad.set(name, (bad.get(name) ?? 0) + 1);
  }
  if (bad.size) {
    const names = [...bad].map(([name, n]) => name.toLowerCase() + (n > 1 && !name.endsWith('s') ? 's' : ''));
    lines.push({ text: `The ${list(names)} ${names.length > 1 || names[0]!.endsWith('s') ? 'have' : 'has'} gone off.`, bad: true });
  }

  if (life.wounds) lines.push({ text: 'Still bleeding.', bad: true });
  const well = full.food && full.water && !life.wounds;
  if (!full.food && !full.water) lines.push({ text: 'Too hungry and thirsty to sleep.', bad: true });
  else if (!well) lines.push({ text: `Slept badly on the ${bed}.`, bad: true });
  else lines.push({ text: `Slept well enough on the ${bed}.` });

  return { day: life.day, lines, before, after: { food: life.food, water: life.water, health: life.health }, wounds: life.wounds, used: used.map(({ item }) => item.id), aged, turned };
}
