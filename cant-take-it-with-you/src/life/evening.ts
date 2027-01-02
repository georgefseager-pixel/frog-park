/**
 * What your character gets up to of an evening with what's in the house, and how it leaves them. Everything's picked from
 * things that would really work tonight, and it's all worked out first, so that nothing the rundown says can be untrue.
 */
import { nameOf, typeOf, type Stuff, type TypeKey } from '../items/catalogue';
import type { Item } from '../items/store';
import { DAILY, EVENING, MOODS, POWER } from '../tuning';
import { comfortOf, comfortsOf, type Comforts, type Household } from './comfort';
import { artOf, keyOf, type Self } from './self';
import { isSet } from './sets';

/** One kind of thing, for a picture of it. */
export type Thing = { readonly type: TypeKey; readonly variation: number };
/** `of` is what it's about, if that's something to look at. */
export type Line = { readonly text: string; readonly bad?: true; readonly of?: readonly Thing[] };
export const thing = ({ type, variation }: Thing): Thing => ({ type, variation });
export type Spent = { readonly id: string; readonly stuff: Stuff; readonly amount: number };
export type Evening = {
  /** What they did, and then what they went without. */
  readonly did: readonly Line[];
  readonly lacked: readonly Line[];
  readonly spent: readonly Spent[];
  /** Used up altogether. */
  readonly gone: readonly string[];
};

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const count = (n: number): string => NUMBERS[n] ?? String(n);
export const list = (words: readonly string[], and = 'and'): string => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${and} ${words.at(-1)}`);
export const sentence = (text: string): string => `${text[0]!.toUpperCase()}${text.slice(1)}.`;
/** What one's called, and several. */
export const plural = (name: string, n: number): string => (n === 1 ? name : name.endsWith('fe') ? `${name.slice(0, -2)}ves` : name.endsWith('x') || name.endsWith('sh') ? `${name}es` : name.endsWith('s') ? name : `${name}s`);

/** Something they could do tonight. */
type Pastime = {
  /** What it is, for remembering that they've had it. */
  readonly key: string;
  /** No two of the same sort in one evening. */
  readonly sort: string;
  readonly worth: number;
  readonly feels: 'loves' | 'hates' | null;
  readonly text: string;
  readonly of?: readonly Thing[];
  readonly spent?: readonly Spent[];
  /** An evening with a lesson book, which gets you somewhere. */
  readonly learns?: TypeKey;
  /** Never gets old, however lately. */
  readonly lasting?: boolean;
};

const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
/** What's in a book of lessons: what it teaches, and from what level. */
export function lessonIn(variation: number): { readonly instrument: TypeKey; readonly level: number } {
  const [instrument, level] = typeOf('lessonBook').variations[variation]!.look.split('-') as [TypeKey, (typeof LEVELS)[number]];
  return { instrument, level: LEVELS.indexOf(level) };
}

/** What's left of something after being had so many times. */
const faded = ({ lasts, least }: { readonly lasts: number; readonly least: number }, n: number) => Math.max(lasts ** n, least);

/** Why it won't be anything to do with a record or a film not being in yet, since they'd put one in. */
function wouldGo({ works, out }: Household, item: Item, part: TypeKey): boolean {
  if (!works || !out.includes(item)) return false;
  return works.missing(item.id, part) === null;
}

/** What an evening with something plugged in, or with batteries in it, comes to. */
function running({ works, store }: Household, id: string): Spent[] {
  const { draws, burns = 0, uses } = typeOf(store.get(id).type).works ?? {};
  if (!works) return [];
  if (uses) return [{ id: works.holder(id, uses.stuff)!, stuff: uses.stuff, amount: uses.each * EVENING.hours }];
  const outlet = draws ? works.outlet(id) : null;
  return outlet && 'generator' in outlet ? [{ id: outlet.generator, stuff: 'fuel', amount: (POWER.idle + burns) * EVENING.hours }] : [];
}

/** Different things, but all much the same of an evening. */
const SORTS: Readonly<Partial<Record<TypeKey, string>>> = { arcade: 'game', pinball: 'game', cartridge: 'game', handheld: 'game', comic: 'book', boxSet: 'film', bicycle: 'wheels', skateboard: 'wheels', rollerSkates: 'wheels', racket: 'ball', punchbag: 'exercise', exerciseBike: 'exercise', dumbbell: 'exercise', boxingGloves: 'exercise', toyCar: 'toys', dollsHouse: 'toys', toyGun: 'toys', toySword: 'toys', plaything: 'toys', photo: 'looking', letter: 'looking', globe: 'looking', lavaLamp: 'looking', trafficLight: 'looking', topHat: 'silly', divingHelmet: 'silly', officeChair: 'silly', till: 'silly', surfboard: 'silly', sledge: 'silly' };

/** Anything that could take on anything else, and what it goes by. */
const FIGHTS: readonly TypeKey[] = ['hero', 'cityMonster', 'mecha', 'dinosaur', 'figure', 'toyRobot', 'fenling'];
const fighter = ({ type, variation }: Item) => {
  const { detail } = nameOf(type, variation);
  return type === 'toyRobot' ? 'the tin robot' : type === 'dinosaur' ? `the ${detail.toLowerCase()}` : detail;
};
const OLD_TOYS: Readonly<Record<string, string>> = { jack: 'Shut Jack in his box. He got out again.', top: 'Spun the spinning top until it fell over.', blocks: 'Built a tower out of blocks, and knocked it down.', rings: 'Stacked the rings, biggest at the bottom.' };
const SOFT: readonly TypeKey[] = ['bear', 'giantToy', 'pudge', 'rabbit', 'folk', 'fieldToy'];

/** What there's one sort of, as far as an evening goes. */
type Plain = Exclude<keyof typeof EVENING.things, 'book' | 'comic' | 'film' | 'boxSet' | 'record' | 'cartridge' | 'arcade' | 'pinball' | 'handheld'>;

/** Everything there is to do, and what each would be worth tonight. */
function pastimes(home: Household, self: Self, day: number, cloudy: boolean): Pastime[] {
  const all: Pastime[] = [];
  const { handy, out, works } = home;
  const named = ({ type, variation }: Item) => nameOf(type, variation).name;
  /** One kind of thing that there are lots of. */
  const each = (type: 'book' | 'comic' | 'film' | 'boxSet' | 'record' | 'cartridge' | 'arcade' | 'pinball' | 'handheld', verb: string, by: (item: Item) => string | null) => {
    const met = new Set<string>();
    for (const item of handy) {
      const key = keyOf(item);
      if (item.type !== type || met.has(key)) continue;
      const on = by(item);
      if (on === null) continue;
      met.add(key);
      const { eases } = EVENING.things[type];
      const n = self.had.get(key)?.n ?? 0;
      const feels = self.feels(type, item.variation);
      const title = type === 'handheld' ? 'on the handheld' : `*${type === 'arcade' || type === 'pinball' ? nameOf(type, item.variation).detail : named(item)}*`;
      const after = feels === 'hates' ? ' Hated it.' : n ? '' : feels === 'loves' ? ' Loved it.' : '';
      all.push({
        key,
        sort: SORTS[type] ?? type,
        worth: eases * faded(EVENING.things[type], n) * (feels ? EVENING[feels] : 1),
        feels,
        text: `${verb} ${title}${n && type !== 'handheld' && !after ? ' again' : ''}.${after}`,
        spent: on ? running(home, on) : [],
        of: [thing(item)],
      });
    }
  };
  const player = (type: TypeKey, part: TypeKey) => out.find((item) => item.type === type && wouldGo(home, item, part))?.id ?? null;
  const screen = home.working('television');
  const [records, films, console] = [player('recordPlayer', 'record'), screen ? player('filmPlayer', 'film') : null, screen ? player('console', 'cartridge') : null];
  each('book', 'Read', () => '');
  each('comic', 'Read', () => '');
  each('record', 'Listened to', () => records);
  each('film', 'Watched', () => films);
  each('boxSet', 'Watched some of', () => films);
  each('cartridge', 'Played', () => console);
  each('arcade', 'Played', (item) => (wouldGo(home, item, 'arcade') ? item.id : null));
  each('pinball', 'Played', (item) => (wouldGo(home, item, 'pinball') ? item.id : null));
  each('handheld', 'Played', (item) => (works && works.missing(item.id) === null ? item.id : null));

  const met = (key: string) => self.had.get(key)?.n ?? 0;
  const add = (key: Plain, text: string, of: readonly (Thing | undefined)[] = [], spent: Spent[] = []) => {
    const rule = EVENING.things[key];
    all.push({ key, sort: (SORTS as Record<string, string>)[key] ?? key, feels: null, text, worth: rule.eases * faded(rule, met(key)), of: of.filter((each) => each !== undefined).map(thing), spent });
  };
  /** And those it's all the same which one you have. */
  const one = (type: Plain & TypeKey, text: string, can: (item: Item) => boolean = () => true) => {
    const item = handy.find((each) => each.type === type && can(each));
    if (item) add(type, text, [item], typeOf(type).works ? running(home, item.id) : []);
  };
  one('radio', 'Listened to the radio.', (item) => !!works && works.missing(item.id) === null);
  one('jukebox', 'Put the jukebox on.', (item) => out.includes(item) && !!works && works.missing(item.id) === null);
  one('cards', 'Played solitaire.');
  one('dartboard', met('dartboard') ? 'Played darts.' : 'Played darts. Mostly hit the wall.', ({ location }) => location.place === 'world' && location.wall);
  one('railway', 'Ran the model railway.', (item) => out.includes(item));
  one('newspaper', self.had.has('newspaper') ? 'Read the old newspaper again.' : 'Read an old newspaper.');
  if (!cloudy) one('telescope', 'Looked at the stars through the telescope.', (item) => out.includes(item));
  one('binoculars', 'Watched the birds through the binoculars.');
  one('tableFootball', 'Played table football, left hand against right.', (item) => out.includes(item));
  one('bicycle', 'Rode round and round the yard.', (item) => out.includes(item));
  one('punchbag', 'Hit the punchbag until it stopped coming back.', (item) => out.includes(item));
  one('skateboard', self.had.has('skateboard') ? 'Stayed on the skateboard a bit longer.' : 'Fell off the skateboard.');
  one('rollerSkates', 'Went round the yard on roller skates.');
  // There's nobody to play with, but there's a fence.
  if (handy.some(({ type }) => type === 'ball')) {
    one('racket', 'Hit a ball against the fence.');
    if (handy.some(({ type }) => type === 'cricketBat' || type === 'roundersBat')) add('bat', 'Hit a ball round the yard. Had to fetch it every time.', [handy.find(({ type }) => type === 'cricketBat' || type === 'roundersBat')]);
  }
  one('ball', 'Threw a ball about.');
  one('exerciseBike', 'Rode the exercise bike. Got nowhere.', (item) => out.includes(item));
  one('dumbbell', 'Lifted a dumbbell, and put it down again.');
  one('boxingGloves', 'Shadow-boxed. Won on points.');
  one('golfBag', handy.some(({ type }) => type === 'mug') ? 'Putted golf balls into a mug.' : 'Hit golf balls over the fence.');
  one('surfboard', 'Practised standing up on the surfboard.');
  one('sledge', 'Sat on the sledge and waited for snow.');

  // Two of them, and not the same two every time.
  const fighters = new Map(handy.filter(({ type }) => FIGHTS.includes(type)).map((item) => [fighter(item), item]));
  const sides = [...fighters.keys()].sort();
  if (sides.length > 1) {
    const [a, b] = [day % sides.length, (day + 1 + (Math.floor(day / sides.length) % (sides.length - 1))) % sides.length].map((n) => sides[n]!) as [string, string];
    add('toys', `${a[0]!.toUpperCase()}${a.slice(1)} fought ${b}. ${day % 2 ? b[0]!.toUpperCase() + b.slice(1) : a[0]!.toUpperCase() + a.slice(1)} won.`, [fighters.get(a), fighters.get(b)]);
  }
  const cars = [...new Set(handy.filter(({ type }) => type === 'toyCar').map(({ variation }) => nameOf('toyCar', variation).detail.split(' ')[0]!.toLowerCase()))];
  if (cars.length) add('toyCar', cars.length > 1 ? `Raced the model cars. The ${cars[day % cars.length]} one won.` : 'Drove a model car round the furniture.', [handy.find(({ type, variation }) => type === 'toyCar' && nameOf('toyCar', variation).detail.toLowerCase().startsWith(cars[day % cars.length]!))]);
  one('dollsHouse', 'Moved everything round in the doll’s house.');
  one('toyGun', 'Practised quick draws with a toy gun.');
  one('toySword', 'Had a sword fight with the door frame.');
  const old = [...new Set(handy.filter(({ type }) => type === 'plaything').map(({ variation }) => typeOf('plaything').variations[variation]!.look))].sort();
  if (old.length) add('plaything', OLD_TOYS[old[day % old.length]!]!, [handy.find(({ type, variation }) => type === 'plaything' && typeOf(type).variations[variation]!.look === old[day % old.length])]);
  const friend = handy.find(({ type }) => SOFT.includes(type));
  if (friend) add('softToy', `Told the ${typeOf(friend.type).name.toLowerCase()} all about it.`, [friend]);

  one('lavaLamp', 'Watched the lava lamp.', (item) => out.includes(item) && !!works && works.missing(item.id) === null);
  one('trafficLight', 'Watched the traffic light. It didn’t change.', (item) => out.includes(item) && !!works && works.missing(item.id) === null);
  one('globe', 'Spun the globe to see where it would stop.');
  one('till', 'Played at shops with the till.');
  one('divingHelmet', 'Sat about in the diving helmet.');
  if (home.count('out', 'mirror')) one('topHat', 'Tried the top hat on in the mirror.');
  one('officeChair', 'Went round and round on the office chair.', (item) => out.includes(item));
  one('photo', 'Wondered who the people in the photos were.');
  one('letter', met('letter') ? 'Read somebody else’s post again.' : 'Read somebody else’s post.');

  for (const item of handy) {
    const { id, type } = item;
    if (!typeOf(type).instrument || all.some(({ key }) => key === type) || (typeOf(type).works && works?.missing(id) !== null)) continue;
    const level = self.plays(type);
    const name = typeOf(type).name.toLowerCase();
    const books = handy.filter((item) => item.type === 'lessonBook' && lessonIn(item.variation).instrument === type);
    const next = books.find(({ variation }) => lessonIn(variation).level === level);
    const beyond = books.find(({ variation }) => lessonIn(variation).level > level && !self.had.has(`beyond-${type}-${lessonIn(variation).level}-${level}`));
    const shared = { sort: type, feels: null, of: [thing(item)] } as const;
    if (next) {
      const done = (self.skills.get(type)?.evenings ?? 0) + 1 >= EVENING.book[level]!;
      const title = `*${named(next)}*`;
      const can = ['Can play a few tunes now.', 'Getting good.', 'Can really play now.'][level];
      all.push({ ...shared, sort: 'lesson', key: type, worth: EVENING.lesson, text: done ? `Finished ${title}. ${can}` : `Practised the ${name} with ${title}.`, learns: type, of: [thing(item), thing(next)] });
    } else if (level) {
      // Somebody who can really play never gets tired of it.
      const n = self.had.get(type)?.n ?? 0;
      const lasting = level === EVENING.book.length;
      const worth = EVENING.plays[level]! * (lasting ? 1 : faded({ lasts: 0.94, least: 0.5 }, Math.max(n - 6, 0)));
      all.push({ ...shared, key: type, worth, lasting, text: level === 1 ? `Played the ${name}, badly.` : `Played the ${name}.` });
    } else if (beyond) {
      all.push({ ...shared, key: `beyond-${type}-${lessonIn(beyond.variation).level}-${level}`, worth: EVENING.tries.eases, text: `Couldn’t follow *${named(beyond)}*.` });
    } else if ((self.had.get(type)?.n ?? 0) < EVENING.tries.gives) {
      all.push({ ...shared, key: type, worth: EVENING.tries.eases, text: `Tried to play the ${name}. You don’t know how.` });
    }
    if (level && beyond && !next && !all.some(({ key }) => key.startsWith(`beyond-${type}`))) all.push({ ...shared, sort: `${type} lessons`, key: `beyond-${type}-${lessonIn(beyond.variation).level}-${level}`, worth: 0.02, text: `Couldn’t follow *${named(beyond)}*.` });
  }
  return all.map((pastime) => (self.today.has(pastime.key) ? { ...pastime, worth: pastime.worth * EVENING.byHand, spent: [] } : !pastime.lasting && !pastime.learns && recently(self, pastime.key, day) ? { ...pastime, worth: pastime.worth * 0.75 } : pastime));
}
const recently = (self: Self, key: string, day: number) => day - (self.had.get(key)?.day ?? -99) < EVENING.lately;

/** What they'd reach for first: whatever you've played already, something they love, something new, something they've had before, and only then something they don't like. */
function order(self: Self, day: number, { key, feels, learns }: Pastime): number {
  if (self.today.has(key)) return 0;
  const had = self.had.get(key);
  if (feels === 'hates') return 5;
  if (learns) return 1;
  if (feels === 'loves' && !recently(self, key, day)) return had ? 1.5 : 1;
  return !had ? 2 : recently(self, key, day) ? 4 : 3;
}

/** Two or three things to do, or none. Changes what they've had and learnt, and how bored they are. */
function pass(home: Household, self: Self, day: number, cloudy: boolean): { lines: Line[]; spent: Spent[]; eased: number } {
  const all = pastimes(home, self, day, cloudy).sort((a, b) => order(self, day, a) - order(self, day, b) || b.worth - a.worth || (self.had.get(a.key)?.day ?? 0) - (self.had.get(b.key)?.day ?? 0) || a.key.localeCompare(b.key));
  const done: Pastime[] = [];
  for (const each of all) {
    if (done.length >= EVENING.after.length) break;
    // With something better to do, nobody sits down to what they hate.
    if (done.some(({ sort }) => sort === each.sort) || (each.feels === 'hates' && done.length) || each.worth < 0.004) continue;
    done.push(each);
  }
  for (const { key, learns } of done) {
    self.enjoy(key, day);
    if (!learns) continue;
    const { level, evenings } = self.skills.get(learns) ?? { level: 0, evenings: 0 };
    self.skills.set(learns, evenings + 1 >= EVENING.book[level]! ? { level: level + 1, evenings: 0 } : { level, evenings: evenings + 1 });
  }
  const eased = [...done].sort((a, b) => b.worth - a.worth).reduce((sum, { worth }, i) => sum + worth * EVENING.after[i]!, 0);
  return { lines: done.map(({ text, of }) => ({ text, ...(of?.length && { of }) })), spent: done.flatMap(({ spent = [] }) => spent), eased };
}

/** Machines, parts and things that get used up aren't for collecting, and nor is anything you can only have by its title, or that's only any use with something else. */
const NOT_COLLECTED: readonly TypeKey[] = ['controller', 'seeds', 'vegSeeds', 'plant', 'planter', 'lessonBook', 'gameCase', 'setGuide', 'lampshade', 'bigLampshade', 'till'];
const COLLECTED = (type: TypeKey): boolean => {
  const { kind, works, holds, fills, instrument } = typeOf(type);
  return kind === 'fun' && (!artOf(type) || type === 'record' || type === 'comic') && !works && !holds && !fills && !instrument && !NOT_COLLECTED.includes(type);
};
/** Soft toys are soft toys, whoever made them. */
const TOGETHER: Readonly<Partial<Record<TypeKey, TypeKey>>> = { bear: 'pudge', rabbit: 'pudge', folk: 'pudge', fieldToy: 'pudge' };
/** One, and more than one, for those you couldn't work out. */
const CALLED: Readonly<Partial<Record<TypeKey, readonly [string, string]>>> = {
  pudge: ['soft toy', 'soft toys'],
  figure: ['Fathom Patrol figure', 'Fathom Patrol figures'],
  fenling: ['Fenling', 'Fenlings'],
  cards: ['pack of cards', 'packs of cards'],
  shipInBottle: ['ship in a bottle', 'ships in bottles'],
};

/** Enough of one kind of thing is a collection, and every one you add is worth something. */
function collections(home: Household, self: Self): { lines: Line[]; eased: number } {
  const lines: Line[] = [];
  let eased = 0;
  const counts = new Map<TypeKey, number>();
  const met = new Set<string>();
  for (const item of home.handy) {
    // Another of one you've got doesn't get you any nearer to a set.
    if (!COLLECTED(item.type) || (isSet(item.type) && met.has(keyOf(item)))) continue;
    met.add(keyOf(item));
    const type = TOGETHER[item.type] ?? item.type;
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  const { from, eases, lasts, whole } = EVENING.collection;
  for (const [type, n] of counts) {
    const was = self.kept.get(type) ?? 0;
    if (n < from || n <= was) continue;
    for (let i = Math.max(was, from - 1); i < n; i++) eased += eases * lasts ** (i - from + 1);
    const name = typeOf(type).name.toLowerCase();
    const [one, several] = CALLED[type] ?? [name, plural(name, 2)];
    self.kept.set(type, n);
    if (isSet(type) && n === typeOf(type).variations.length) {
      eased += whole;
      lines.push({ text: `All ${count(n)} ${several}. That’s the whole set!` });
    } else lines.push({ text: was ? `${n - was === 1 ? 'Another' : sentence(count(n - was)).slice(0, -1) + ' more'} ${n - was === 1 ? one : several} for the collection.` : `${sentence(`${count(n)} ${several}`)} That’s a collection.` });
  }
  return { lines, eased };
}

/** Spends the evening. Changes `self`, and says what it came to. */
export function spendEvening(home: Household, self: Self, { day, cloudy, wet, bed, hot }: { readonly day: number; readonly cloudy: boolean; readonly wet: boolean; readonly bed: Comforts['bed']; readonly hot: boolean }): Evening {
  const spent: Spent[] = [];
  const gone: string[] = [];
  const last: string[] = [];
  const lightOf = (id: string) => (home.store.get(id).type === 'matches' ? 'matches' : 'lighter fuel');
  if (home.struck) {
    spent.push({ id: home.struck, stuff: 'goes', amount: 1 });
    if (home.level(home.struck) <= 0.01) {
      gone.push(home.struck);
      if (!home.left('matches', 'lighter')) last.push(lightOf(home.struck));
    }
  }
  /** Uses some of something, or says there isn't any. */
  const use = (amount: number, ...types: TypeKey[]): number => {
    let used = 0;
    const had = new Set<string>();
    while (used < amount) {
      const from = home.all.length ? [home.supply(...types)].concat(home.all.filter((item) => types.includes(item.type))).find((item) => item && !had.has(item.id) && home.level(item.id) > 0.01) : null;
      if (!from) break;
      had.add(from.id);
      const left = home.level(from.id);
      const some = Math.min(left, amount - used);
      used += some;
      spent.push({ id: from.id, stuff: 'goes', amount: some });
      if (left - some <= 0.01) gone.push(from.id);
    }
    if (used && home.left(...types) - used <= 0.01) last.push(types.includes('matches') ? lightOf(gone.at(-1)!) : typeOf(types[0]!).name.toLowerCase());
    return used;
  };

  const paper = use(DAILY.paper, 'toiletRoll') > 0;
  const brush = home.all.some(({ type }) => type === 'toothbrush');
  const teeth = brush && use(DAILY.paste, 'toothpaste') > 0;
  const soap = use(DAILY.soap, 'soap') > 0;
  const smoke: Line[] = [];
  let smoked: boolean | null = null;
  const lights = home.left('matches', 'lighter');
  if (self.smoker) {
    const can = Math.min(DAILY.smokes, home.left('cigarettes'), lights);
    smoked = can > 0;
    if (smoked) {
      use(can, 'cigarettes');
      use(can, 'matches', 'lighter');
      smoke.push({ text: `Smoked ${count(can)} ${wet ? 'out of the window, in the rain' : 'on the back step'}.`, of: home.all.filter(({ type }) => type === 'cigarettes').slice(0, 1).map(thing) });
    }
  }

  const { lines, spent: power, eased } = pass(home, self, day, cloudy);
  const hoard = collections(home, self);
  const growing = Math.min(home.out.filter(({ growing }) => growing).length, EVENING.plant.most) * EVENING.plant.eases;
  self.boredom = Math.min(Math.max(self.boredom + (self.today.has('out') ? EVENING.out : EVENING.rises) - eased - hoard.eased - growing, 0), 1);

  const target = comfortOf(comfortsOf(home, { bed, hot, coffee: self.today.has('coffee'), washed: { paper, teeth, soap }, smoked }));
  self.comfort += (target - self.comfort) * MOODS.settles;
  self.today.clear();

  const pasteLeft = home.left('toothpaste') > 0;
  const none = [!paper && 'toilet roll', !brush && 'toothbrush', !pasteLeft && 'toothpaste'].filter((each) => each !== false);
  const lacked: Line[] = [];
  if (none.length) lacked.push({ text: `No ${list(none, 'or')}.`, bad: true });
  if (smoked === false) lacked.push({ text: home.left('cigarettes') ? 'Nothing to light a cigarette with.' : 'Nothing to smoke.', bad: true });
  if (last.length) lacked.push({ text: `Used the last of the ${list(last)}.`, bad: true });
  return { did: [...(lines.length ? lines : [{ text: 'Nothing to do.', bad: true } as const]), ...hoard.lines, ...smoke], lacked, spent: [...spent, ...power], gone };
}

/** What they're going without, most wanted first: enough to go out for, and never where to look. */
export function wants(home: Household, self: Self): string[] {
  const any = (...types: TypeKey[]) => home.all.some(({ type }) => types.includes(type));
  const fun = new Set(home.all.filter(({ type }) => (EVENING.things as Record<string, { eases: number }>)[type]?.eases! >= 0.05 || typeOf(type).instrument).map((item) => keyOf(item)));
  const all: (string | false)[] = [
    !home.left('toiletRoll') && 'toilet roll',
    self.smoker && !home.left('cigarettes') && 'cigarettes',
    self.smoker && !home.left('matches', 'lighter') && 'a light',
    !any('toothbrush') && 'a toothbrush',
    !home.left('toothpaste') && 'toothpaste',
    fun.size < 3 && 'something to do',
    !any('bed') && 'a proper bed',
    !any('pillow', 'blanket') && 'a pillow or blanket',
    !any('sofa', 'armchair', 'chair', 'recliner', 'beanBag', 'officeChair') && 'somewhere to sit',
    !any('tableLamp', 'floorLamp', 'lantern') && 'a lamp',
    !home.left('soap') && 'soap',
  ];
  return all.filter((each) => each !== false);
}
