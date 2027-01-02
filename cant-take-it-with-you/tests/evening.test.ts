import { beforeEach, describe, expect, it } from 'vitest';
import './canvas';
import { TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { drawerOf, ItemStore, type Location } from '../src/items/store';
import { contentsOf, cropOf, hasSoil, isReady, namedFor, sownIn } from '../src/items/vessels';
import { Workings } from '../src/items/workings';
import { Life } from '../src/life/body';
import { read } from '../src/life/chooser';
import { comfortOf, comfortsOf, Household } from '../src/life/comfort';
import { wants } from '../src/life/evening';
import { spendNight } from '../src/life/night';
import { ARTS, genreOf, genresOf, Self, type SavedSelf } from '../src/life/self';
import { gathered, SETS, setOf } from '../src/life/sets';
import { COMFORTS, DAILY, EVENING, GROWING, MOODS, RUNDOWN } from '../src/tuning';

const at = (x = 0, z = 0): Location => ({ place: 'world', at: [x, 0, z], turn: [0, 0, 0, 1], rest: 0, wall: false });
let store: ItemStore;
let works: Workings;
let life: Life;
let self: Self;
let spot = 0;
beforeEach(() => {
  store = new ItemStore();
  works = new Workings(store, { cable: () => 1, near: (_, type) => store.all().filter((item) => item.type === type).map(({ id }) => id) });
  life = new Life({ hours: 20 });
  self = new Self({ tastes: {} });
  spot = 0;
});
const put = (type: TypeKey, variation = 0) => store.add(type, variation, at((spot += 3)));
const home = () => new Household(store, works);
/** A night, carried out as the game would. */
const night = (bed = 'mattress', more: { cloudy?: boolean; wet?: boolean } = {}) => {
  const night = spendNight(store, life, bed, { cold: new Set(), stops: [], self, works, ...more });
  for (const { id, stuff, amount } of night.spent) works.use(id, stuff, amount, true);
  for (const id of [...night.used, ...night.gone]) store.discard(id);
  for (const { id, cups } of night.sips) store.mark(id, { level: { water: store.levelOf(id, 'water') - cups } });
  for (const { id, growing } of night.plants) store.mark(id, { growing });
  // Up, and about until the evening.
  life.pass(13);
  Object.assign(life, { food: 0.9, water: 0.9 });
  return night.lines.map(({ text }) => text);
};
const power = () => {
  const generator = put('generator');
  store.mark(generator.id, { on: true, level: { fuel: 20 } });
  return generator.id;
};

describe('an evening', () => {
  it('has nothing to do in an empty house, and it tells', () => {
    const lines = night();
    expect(lines).toContain('Nothing to do.');
    expect(lines).toContain('No toilet roll, toothbrush or toothpaste.');
    expect(lines).toContain('Slept badly on the mattress.');
    for (let i = 0; i < 6; i++) night();
    expect(self.boredom).toBe(1);
    expect(self.comfort).toBeLessThan(0.15);
  });

  it('reads a book, then reads it again, for less each time', () => {
    put('book', 5);
    const fell = [0, 0, 0].map(() => {
      self.boredom = 0.5;
      const lines = night();
      return [lines.find((text) => text.startsWith('Read')), 0.5 + EVENING.rises - self.boredom] as const;
    });
    expect(fell.map(([text]) => text)).toEqual(['Read *The Salt Road*.', 'Read *The Salt Road* again.', 'Read *The Salt Road* again.']);
    expect(fell[0]![1]).toBeGreaterThan(fell[1]![1] * 1.5);
    expect(fell[1]![1]).toBeGreaterThan(fell[2]![1]);
  });

  it('finds something to do with anything that looks as if there ought to be', () => {
    const does = (...types: (TypeKey | readonly [TypeKey, number])[]) => {
      store = new ItemStore();
      works = new Workings(store, { cable: () => 1, near: (_, type) => store.all().filter((item) => item.type === type).map(({ id }) => id) });
      self = new Self({ tastes: {} });
      for (const each of types) typeof each === 'string' ? put(each) : put(...each);
      self.boredom = 0.5;
      const lines = night();
      expect(self.boredom).toBeLessThan(0.5 + EVENING.rises);
      return lines.find((line) => !line.startsWith('Nothing to drink') && !line.startsWith('Nothing to eat'));
    };
    expect(does('cards')).toBe('Played solitaire.');
    expect(does('golfBag', 'mug')).toBe('Putted golf balls into a mug.');
    expect(does(['toyCar', 0], ['toyCar', 2])).toMatch(/^Raced the model cars\. The (red|blue) one won\.$/);
    expect(does('hero', 'dinosaur')).toMatch(/fought .+ won\.$/);
    for (const type of ['dollsHouse', 'plaything', 'globe', 'bear', 'toySword', 'toyGun', 'boxingGloves', 'surfboard', 'divingHelmet', 'officeChair', 'letter'] as const) expect(does(type), type).not.toBe('Nothing to do.');
    // A dartboard has to be up on a wall.
    store = new ItemStore();
    const board = put('dartboard');
    expect(night()).toContain('Nothing to do.');
    store.move({ [board.id]: { place: 'world', at: [0, 1.7, 0], turn: [0, 0, 0, 1], rest: 0, wall: true } });
    expect(night()).toContain('Played darts. Mostly hit the wall.');
    expect(night()).toContain('Played darts.');
  });

  it('picks what it loves first, then what’s new, then what it has had, and what it hates last of all', () => {
    self.tastes = { books: { loves: 'Crime', hates: 'Horror' } };
    const named = (look: string) => typeOf('book').variations.findIndex((each) => each.look === look);
    const [crime, horror, romance] = ['Crime', 'Horror', 'Romance'].map((genre) => typeOf('book').variations.findIndex((_, i) => genreOf('book', i) === genre));
    expect(named('nothing')).toBe(-1);
    for (const each of [horror!, romance!, crime!]) put('book', each);
    const [first, second, third] = [night(), night(), night()].map((lines) => lines.find((text) => text.startsWith('Read'))!);
    expect(first).toBe(`Read *${typeOf('book').variations[crime!]!.name}*. Loved it.`);
    expect(second).toBe(`Read *${typeOf('book').variations[romance!]!.name}*.`);
    expect(third).not.toContain('Hated');
    store = new ItemStore();
    works = new Workings(store, { cable: () => 1, near: () => [] });
    put('book', horror!);
    expect(night()).toContain(`Read *${typeOf('book').variations[horror!]!.name}*. Hated it.`);
  });

  it('eases boredom most with a favourite, and a little even with what it hates', () => {
    const eased = (tastes: SavedSelf['tastes']) => {
      const who = new Self({ tastes, boredom: 0.9 });
      const shelf = new ItemStore();
      shelf.add('book', 4, at());
      spendNight(shelf, new Life({ hours: 20 }), 'bed', { cold: new Set(), stops: [], self: who });
      return 0.9 + EVENING.rises - who.boredom;
    };
    const genre = genreOf('book', 4);
    const [loved, liked, hated] = [eased({ books: { loves: genre } }), eased({}), eased({ books: { hates: genre } })];
    expect(loved).toBeGreaterThan(liked * 1.4);
    expect(hated).toBeLessThan(liked * 0.6);
    expect(hated).toBeGreaterThan(0);
  });

  it('only ever uses what would work', () => {
    put('recordPlayer');
    put('record', 2);
    put('handheld');
    put('filmPlayer');
    put('film', 3);
    put('television');
    expect(night()).toContain('Nothing to do.');
    const generator = power();
    const before = store.levelOf(generator, 'fuel');
    const lines = night();
    expect(lines).toContain('Listened to *Evensong*.');
    expect(lines).toContain('Watched *Yours, Eventually*.');
    expect(lines.some((text) => text.includes('handheld'))).toBe(false);
    expect(store.levelOf(generator, 'fuel')).toBeLessThan(before);
  });

  it('remembers what you played yourself, and doesn’t charge for it twice', () => {
    put('cards');
    self.today.add('handheld-0');
    const handheld = put('handheld');
    const batteries = store.add('batteries', 0, { place: 'container', container: `${handheld.id}/0` });
    store.mark(batteries.id, { level: { charge: 1 } });
    expect(night()).toContain('Played on the handheld.');
    expect(store.levelOf(batteries.id, 'charge')).toBe(1);
    expect(self.today.size).toBe(0);
    night();
    expect(store.levelOf(batteries.id, 'charge')).toBeLessThan(1);
  });

  it('reads comics too, plays pinball, and puts the jukebox on', () => {
    self = new Self({ tastes: { books: { loves: 'Horror' } } });
    put('book', 0);
    put('comic', 3);
    expect(night()).toContain('Read *Bog Horror*. Loved it.');
    power();
    const [pinball, jukebox] = [put('pinball', 1), put('jukebox')];
    expect(night().join()).not.toMatch(/Night School|jukebox/);
    for (const { id } of [pinball, jukebox]) store.add('fuse', 0, { place: 'container', container: drawerOf(id, 0) });
    self.boredom = 1;
    const lines = night();
    expect(lines).toContain('Played *Night School*.');
    expect(lines).toContain('Put the jukebox on.');
  });

  it('can’t see the stars through cloud', () => {
    put('telescope');
    expect(night('mattress', { cloudy: true })).toContain('Nothing to do.');
    expect(night()).toContain('Looked at the stars through the telescope.');
  });

  it('says when something runs out, and never uses more than there is', () => {
    const roll = put('toiletRoll');
    const paste = put('toothpaste');
    put('toothbrush');
    store.mark(paste.id, { level: { goes: 2 } });
    const most = Math.ceil(typeOf('toiletRoll').holds!.goes!.most / DAILY.paper);
    const said = Array.from({ length: most + 1 }, () => night());
    expect(said[0]!.some((text) => text.startsWith('No '))).toBe(false);
    expect(said[1]).toContain('Used the last of the toothpaste.');
    expect(said[2]).toContain('No toothpaste.');
    expect(said[most - 1]).toContain('Used the last of the toilet roll.');
    expect(said[most]).toContain('No toilet roll or toothpaste.');
    expect(store.has(roll.id)).toBe(false);
    expect(store.has(paste.id)).toBe(false);
  });

  it('never says more than fits', () => {
    power();
    self.smoker = true;
    for (const type of ['toiletRoll', 'cigarettes', 'matches', 'soap', 'guitar', 'cards', 'railway', 'telescope', 'tin', 'bottle', 'recordPlayer', 'record', 'gnome', 'gnome', 'gnome', 'gnome', 'bear', 'bear', 'bear', 'bear', 'globe', 'globe', 'globe', 'globe'] as const) put(type);
    life.food = life.water = 0.2;
    expect(night().length).toBeLessThanOrEqual(RUNDOWN.most);
  });
});

describe('smoking', () => {
  it('means nothing to somebody who doesn’t', () => {
    const [packet] = [put('cigarettes'), put('matches')];
    expect(night().join()).not.toMatch(/smok|cigarette/i);
    expect(store.levelOf(packet!.id, 'goes')).toBe(20);
    expect(wants(home(), self).join()).not.toMatch(/cigarette|light/);
  });

  it('is a few a day, with something to light them, and missed otherwise', () => {
    self.smoker = true;
    expect(night()).toContain('Nothing to smoke.');
    expect(wants(home(), self)).toContain('cigarettes');
    const packet = put('cigarettes');
    expect(night()).toContain('Nothing to light a cigarette with.');
    const matches = put('matches');
    expect(night()).toContain('Smoked three on the back step.');
    expect([packet, matches].map(({ id }) => store.levelOf(id, 'goes'))).toEqual([17, 37]);
    store.mark(packet.id, { level: { goes: 2 } });
    expect(night()).toContain('Smoked two on the back step.');
    expect(store.has(packet.id)).toBe(false);
  });

  it('shares its matches with the stove, and never burns one that isn’t there', () => {
    self.smoker = true;
    put('cigarettes');
    const stove = put('campingStove');
    store.add('canister', 0, { place: 'container', container: `${stove.id}/0` });
    const add = (type: TypeKey, goes: number) => store.mark(put(type).id, { level: { goes } });
    expect(works.lacks(stove.id)).toBe('Needs a match or a lighter');
    add('matches', 3);
    const supper = () => {
      put('tin', 1);
      life.food = 0.2;
      const light = works.light(stove.id)!;
      return spendNight(store, life, 'mattress', { cold: new Set(), stops: [], self, works, stove: { id: stove.id, left: 8, light: light.id } });
    };
    // One for the supper, and two for after it.
    let { lines, spent, gone } = supper();
    expect(lines.map(({ text }) => text)).toContain('Smoked two on the back step.');
    expect(lines.map(({ text }) => text)).toContain('Used the last of the matches.');
    expect(spent.filter(({ id }) => store.get(id).type === 'matches').reduce((sum, { amount }) => sum + amount, 0)).toBe(3);
    expect(gone.map((id) => store.get(id).type)).toEqual(['matches']);
    store.discard(gone[0]!);
    add('lighter', 1);
    ({ lines, spent, gone } = supper());
    expect(lines.map(({ text }) => text)).toContain('Nothing to light a cigarette with.');
    expect(lines.map(({ text }) => text)).toContain('Used the last of the lighter fuel.');
    expect(gone.map((id) => store.get(id).type)).toEqual(['lighter']);
  });

  it('matters more than a toothbrush and less than toilet roll', () => {
    const { paper, teeth, smokes } = COMFORTS.extras;
    expect(paper[1]).toBeLessThan(smokes[1]);
    expect(smokes[1]).toBeLessThan(teeth[1]);
  });
});

describe('comfort', () => {
  const plain = { bed: 'mattress', hot: false, coffee: false, washed: { paper: false, teeth: false, soap: false }, smoked: null } as const;

  it('depends on at least thirty kinds of thing', () => {
    const bare = comfortOf(comfortsOf(home(), { ...plain, washed: { paper: true, teeth: true, soap: false } }));
    const counted = TYPE_KEYS.filter((type) => {
      store = new ItemStore();
      works = new Workings(store, { cable: () => 1, near: () => [] });
      const id = store.add(type, 0, at()).id;
      if (type === 'plant') store.mark(id, { growing: { seed: 0, nights: 5, dry: 0 } });
      if (typeOf(type).holds?.wind) store.mark(id, { level: { wind: 10 } });
      return comfortOf(comfortsOf(home(), { ...plain, washed: { paper: true, teeth: true, soap: false } })) > bare + 0.0005;
    });
    expect(counted.length).toBeGreaterThanOrEqual(30);
  });

  it('is clearly better in a home that’s full of things than in a bare one', () => {
    for (let i = 0; i < 6; i++) night();
    const bare = self.comfort;
    for (const type of ['bed', 'pillow', 'blanket', 'sofa', 'armchair', 'rug', 'picture', 'picture', 'mug', 'plate', 'cutlery', 'diningTable', 'chair', 'toothbrush', 'toothpaste', 'toiletRoll', 'toiletRoll', 'soap', 'towel', 'cushion', 'bookcase', 'vase', 'gnome', 'globe'] as const) put(type);
    for (let i = 0; i < 6; i++) night('bed');
    expect(bare).toBeLessThan(0.15);
    expect(self.comfort).toBeGreaterThan(0.7);
  });

  it('gets less from each of the same', () => {
    const sofas = [0, 1, 2, 3].map((n) => {
      store = new ItemStore();
      for (let i = 0; i < n; i++) put('sofa');
      return [...comfortsOf(home(), plain).values()].reduce((sum, each) => sum + each, 0);
    });
    expect(sofas[1]! - sofas[0]!).toBeGreaterThan((sofas[2]! - sofas[1]!) * 2);
    expect(sofas[2]! - sofas[1]!).toBeGreaterThan((sofas[3]! - sofas[2]!) * 2);
  });

  it('never takes anything away for want of a cup, a plate or a cushion', () => {
    const points = comfortsOf(home(), plain);
    expect([...points].filter(([, each]) => each < 0).map(([what]) => what).sort()).toEqual(['paper', 'teeth']);
  });

  it('helps you sleep, and never kills you', () => {
    const slept = (comfort: number, boredom: number) => {
      const who = new Self({ tastes: {}, comfort, boredom });
      const body = new Life({ hours: 20, food: 1, water: 1, health: 0.3 });
      body.sleep({ food: true, water: true }, who.rest);
      return body.health;
    };
    expect(slept(1, 0)).toBeGreaterThan(slept(0, 1) + 0.1);
    expect(slept(0, 1)).toBeGreaterThan(0.3);
    expect(MOODS.dulls).toBeLessThan(1);
  });
});

describe('a collection', () => {
  it('is enough of one thing, and grows one at a time for less each time', () => {
    for (let i = 0; i < 3; i++) put('gnome', i);
    expect(night().join()).not.toContain('collection');
    put('gnome');
    self.boredom = 0.9;
    expect(night()).toContain('Four garden gnomes. That’s a collection.');
    const first = self.boredom;
    expect(night().join()).not.toContain('collection');
    self.boredom = 0.9;
    put('gnome', 1);
    expect(night()).toContain('Another garden gnome for the collection.');
    expect(self.boredom).toBeGreaterThan(first);
  });

  it('calls things what you’d call them', () => {
    for (let i = 0; i < 4; i++) for (const type of ['fenling', 'shipInBottle', 'comic'] as const) put(type, i % 3);
    for (const type of ['bear', 'pudge', 'folk', 'fieldToy', 'rabbit'] as const) put(type);
    const text = night().join(' ');
    // Another the same doesn't count towards a set.
    expect(text).not.toContain('Fenlings');
    expect(text).toContain('Four ships in bottles. That’s a collection.');
    expect(text).toContain('Four comics. That’s a collection.');
    expect(text).toContain('Five soft toys. That’s a collection.');
    put('fenling', 7);
    expect(night()).toContain('Four Fenlings. That’s a collection.');
  });

  it('is finished when it’s a set that has an end', () => {
    for (let i = 0; i < 11; i++) put('figure', i);
    self.boredom = 1;
    expect(night()).toContain('Eleven Fathom Patrol figures. That’s a collection.');
    const before = (self.boredom = 1);
    put('figure', 0);
    expect(night().join()).not.toContain('Fathom Patrol');
    expect(gathered(store, 'patrol').size).toBe(11);
    put('figure', 11);
    self.boredom = before;
    expect(night()).toContain('All twelve Fathom Patrol figures. That’s the whole set!');
    expect(self.boredom).toBeLessThan(0.65);
    expect(gathered(store, 'patrol').size).toBe(12);
    // A booklet for each, with a page for everybody in it.
    expect([0, 1].map(setOf)).toEqual(['patrol', 'fenlings']);
    for (const { type } of Object.values(SETS)) expect(new Set(typeOf(type).variations.map(({ detail }) => detail)).size).toBe(12);
  });

  it('is never of anything practical', () => {
    for (const type of ['tin', 'batteries', 'plate', 'chair', 'sock', 'book', 'mug'] as const) for (let i = 0; i < 6; i++) put(type);
    expect(night().join()).not.toContain('collection');
  });
});

describe('learning to play', () => {
  const lesson = (look: string) => put('lessonBook', typeOf('lessonBook').variations.findIndex((each) => each.look === look));

  it('gets nowhere without a book, and gives up', () => {
    put('guitar');
    const nights = Array.from({ length: 6 }, () => night());
    expect(nights[0]).toContain('Tried to play the guitar. You don’t know how.');
    expect(nights[5]).toContain('Nothing to do.');
    expect(self.plays('guitar')).toBe(0);
  });

  it('works through each book in turn, and then never tires of it', () => {
    put('guitar');
    lesson('guitar-advanced');
    expect(night()).toContain('Couldn’t follow *Advanced Guitar*.');
    lesson('guitar-beginner');
    const first = Array.from({ length: EVENING.book[0] }, () => night());
    expect(first[0]).toContain('Practised the guitar with *Beginner’s Guitar*.');
    expect(first.at(-1)).toContain('Finished *Beginner’s Guitar*. Can play a few tunes now.');
    expect(self.plays('guitar')).toBe(1);
    expect(night()).toContain('Played the guitar, badly.');
    lesson('guitar-intermediate');
    for (let i = 0; i < EVENING.book[1] + EVENING.book[2]; i++) night();
    expect(self.plays('guitar')).toBe(3);
    for (let i = 0; i < 40; i++) night();
    self.boredom = 0.5;
    expect(night()).toContain('Played the guitar.');
    expect(self.boredom).toBeLessThan(0.5);
  });

  it('is a skill of its own for each instrument', () => {
    put('guitar');
    put('violin');
    lesson('violin-beginner');
    for (let i = 0; i < EVENING.book[0]; i++) night();
    expect([self.plays('violin'), self.plays('guitar')]).toEqual([1, 0]);
  });
});

describe('something growing', () => {
  const pot = () => {
    const { id } = put('plant');
    store.mark(id, { growing: { seed: 4, nights: 0, dry: 0 } });
    return id;
  };
  const douse = (id: string) => store.mark(id, { growing: { ...store.get(id).growing!, watered: true } });

  it('grows with water, a night at a time, until there’s a houseplant', () => {
    const id = pot();
    const said = Array.from({ length: GROWING.stages.at(-1)! }, () => {
      douse(id);
      return night();
    });
    expect(said[0]).toContain('The sunflowers have come up.');
    expect(said.at(-1)).toContain('The sunflowers are fully grown.');
    expect(store.get(id).growing).toEqual({ seed: 4, nights: GROWING.stages.at(-1), dry: 0 });
  });

  it('dies without, after a warning, and leaves the pot', () => {
    const id = pot();
    const said = Array.from({ length: GROWING.dies }, () => night());
    expect(said.at(-2)).toContain('The sunflowers won’t last without water.');
    expect(said.at(-1)).toContain('The sunflowers have died.');
    expect(store.get(id).growing).toBeUndefined();
    expect(store.has(id)).toBe(true);
  });
});

describe('a planter', () => {
  /** With compost in it, and carrots. */
  const bed = () => {
    const { id } = put('planter');
    store.mark(id, { level: { soil: 1 }, growing: { seed: 0, nights: 0, dry: 0 } });
    return id;
  };
  const douse = (id: string) => store.mark(id, { growing: { ...store.get(id).growing!, watered: true } });

  it('grows something to eat, and says when it’s ready', () => {
    const id = bed();
    const crop = cropOf('planter', store.get(id).growing!);
    expect(isReady(store.get(id))).toBe(false);
    const said = Array.from({ length: GROWING.stages.at(-1)! }, () => {
      douse(id);
      return night();
    });
    expect(isReady(store.get(id))).toBe(true);
    expect(said.at(-1)!.some((line) => /ready to pick/.test(line)), crop).toBe(true);
    expect(namedFor(store.get(id))).toEqual({ name: crop, detail: 'Ready to pick' });
    // And shows what's been had from it already.
    store.mark(id, { growing: { ...store.get(id).growing!, picked: 2 } });
    expect(contentsOf(store.get(id)).at(-1)).toBe(2);
    douse(id);
    night();
    expect(store.get(id).growing!.picked).toBe(2);
  });

  it('only takes vegetable seeds, and only with compost in it', () => {
    const { id } = put('planter');
    expect(hasSoil(store.get(id))).toBe(false);
    expect([sownIn('planter'), sownIn('plant'), sownIn('bucket')]).toEqual(['vegSeeds', 'seeds', null]);
    store.mark(id, { level: { soil: 1 } });
    expect(hasSoil(store.get(id))).toBe(true);
  });

  it('dies without water, like anything else, and leaves the compost', () => {
    const id = bed();
    for (let i = 0; i < GROWING.dies; i++) night();
    expect(store.get(id).growing).toBeUndefined();
    expect(hasSoil(store.get(id))).toBe(true);
  });
});

describe('exercise', () => {
  it('is something to do of an evening, with a ball to go with the racket', () => {
    put('bicycle');
    expect(night()).toContain('Rode round and round the yard.');
    put('racket');
    for (let i = 0; i < 3; i++) expect(night().join()).not.toContain('Hit a ball');
    put('ball');
    expect(Array.from({ length: 4 }, () => night().join()).join()).toContain('Hit a ball against the fence.');
  });
});

describe('who you are', () => {
  it('is only asked about what there is to find', () => {
    for (const art of ARTS) {
      expect(genresOf(art).length, art).toBeGreaterThan(2);
      expect(genresOf(art).every((genre) => genre.length > 2), art).toBe(true);
    }
    expect(genresOf('books')).not.toContain('Lessons');
  });

  it('is kept from one day to the next, and only as much of it as there is', () => {
    const { tastes, smoker } = read(['Crime', 'Horror', null, 'Jazz', null, null, 'Puzzle', null, 'Yes']);
    expect(tastes).toEqual({ books: { loves: 'Crime', hates: 'Horror' }, music: { hates: 'Jazz' }, films: {}, games: { loves: 'Puzzle' } });
    self = new Self({ tastes, ...(smoker && { smoker }) });
    put('book', 4);
    put('guitar');
    night();
    const again = new Self(JSON.parse(JSON.stringify(self.save())) as SavedSelf);
    expect(again.save()).toEqual(self.save());
    expect(again.smoker).toBe(true);
    expect(new Self().tastes).toBeNull();
  });

  it('says the few things most wanted, and where to find none of them', () => {
    const all = wants(home(), self);
    expect(all.slice(0, 3)).toEqual(['toilet roll', 'a toothbrush', 'toothpaste']);
    for (const type of ['toiletRoll', 'toothbrush', 'toothpaste', 'bed', 'pillow', 'sofa', 'lantern', 'soap', 'guitar', 'cards', 'telescope'] as const) put(type);
    expect(wants(home(), self)).toEqual([]);
  });
});
