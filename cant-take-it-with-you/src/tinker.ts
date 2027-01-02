/** Does what the buttons offer: fitting, filling, pouring, switching on, making coffee. What's offered is `handling.ts`. */
import type { Danger } from './danger';
import type { Deed, Tank } from './handling';
import { litres } from './handling';
import { cupsIn, fullness, isReady, isVessel } from './items/vessels';
import { typeOf, useOf, type Stuff } from './items/catalogue';
import { playedBar } from './music';
import type { Powered } from './powered';
import { makeRng } from './rng';
import type { Sound } from './sound';
import { COOKING, EVENING, FUEL, GROWING, LIFE, NOISE_METRES, WATERING } from './tuning';
import { wordsFor } from './ui';

/** Something that takes a while. Walking off stops it. */
export type Work = {
  readonly words: string | (() => string);
  readonly seconds: number;
  /** Everything it needs to still be there. */
  readonly ids: readonly string[];
  /** What can be heard while it goes on, and how often. */
  readonly beat: (share: number) => void;
  readonly every: number;
  /** Done a little at a time, and however much you've done stays done. Says when there's no more to do. */
  readonly during?: (dt: number) => boolean;
  readonly finish: () => void;
  /** However it ends. */
  readonly after?: () => void;
};

/** What it needs doing for it. */
export type Hands = {
  readonly begin: (work: Work) => void;
  readonly tell: (words: string) => void;
  /** What's in your hands has changed. */
  readonly sync: () => void;
  /** Something's been used up. */
  readonly useUp: (id: string) => void;
  /** There's less in one of the sinks than there was. */
  readonly drawn: (basin: number) => void;
  readonly play: (id: string) => void;
  readonly read: (id: string) => void;
  /** Cards, or darts. */
  readonly pastime: (id: string) => void;
  /** Pours some of it into the front of the van. */
  readonly cool: (id: string) => void;
  readonly saveNow: () => void;
};

const SECONDS = { start: 1.15, wind: 2.6, fill: 1.3 } as const;

export class Tinker {
  constructor(
    readonly powered: Powered,
    readonly sound: Sound,
    readonly danger: Danger,
    readonly hands: Hands,
  ) {}

  get #store() {
    return this.powered.journey.store;
  }
  get #works() {
    return this.powered.journey.works;
  }

  #at(id: string): { x: number; y: number; z: number } {
    if (this.#store.get(id).location.place !== 'world') return this.powered.spotOf(id);
    const { low, high } = this.powered.world.boxOf(id);
    return { x: (low.x + high.x) / 2, y: low.y, z: (low.z + high.z) / 2 };
  }

  /** Does it, with you standing here. */
  do(deed: Deed, here: { readonly x: number; readonly y: number; readonly z: number }): void {
    switch (deed.does) {
      case 'on':
        return this.#turnOn(deed.id);
      case 'off':
        return this.#turnOff(deed.id);
      case 'play':
        return this.#works.working(deed.id) || !typeOf(this.#store.get(deed.id).type).works!.verbs ? this.#play(deed.id) : this.hands.tell(this.#works.missing(deed.id) ?? 'Needs switching on');
      case 'brew':
        return this.#brew(deed.id);
      case 'perform':
        return this.#perform(deed.id);
      case 'pastime':
        return this.hands.pastime(deed.id);
      case 'read':
        return this.hands.read(deed.id);
      case 'wind':
        return this.#wind(deed.id);
      case 'out':
        return this.#takeOut(deed.id, deed.index);
      case 'fit':
        return this.#fit(deed.id, deed.with);
      case 'fill':
        return this.#fill(deed.id, deed.with);
      case 'heat':
        return this.#heat(deed.id, deed.with);
      case 'pour':
        return this.#pour(deed.from, deed.to, here);
      case 'water':
        return this.#share(deed.from, deed.to, here);
      case 'sip':
        return this.#sip(deed.basin);
      case 'douse':
        return this.#douse(deed.id, deed.with);
      case 'plant':
        return this.#plant(deed.id, deed.with);
      case 'pick':
        return this.#pick(deed.id);
      case 'cool':
        return this.hands.cool(deed.with);
    }
  }

  #play(id: string): void {
    const lacks = this.#works.lacks(id);
    if (lacks) return this.hands.tell(lacks);
    const screen = this.powered.handling.screenFor(id);
    if (screen && !this.#works.working(screen)) {
      this.#switchOn(screen);
      if (!this.#works.working(screen)) return;
    }
    this.hands.play(id);
  }

  // On and off --------------------------------------------------------------------------

  #turnOn(id: string): void {
    const at = this.#at(id);
    const { works } = typeOf(this.#store.get(id).type);
    if (works!.gives) {
      const lacks = this.#works.lacks(id);
      if (lacks) return this.hands.tell(lacks);
      this.sound.pullCord(at);
      const heave = () => this.danger.noise(at, NOISE_METRES.disconnect, 0.5);
      return this.hands.begin({ words: 'Starting it', seconds: SECONDS.start, ids: [id], beat: heave, every: 1, finish: () => this.#switchOn(id) });
    }
    this.sound.click(at);
    this.danger.noise(at, NOISE_METRES.fit);
    if (!this.#switchOn(id)) return;
    // Nobody switches on a console without the television.
    const screen = this.powered.handling.screenFor(id);
    if (screen && !this.#store.get(screen).on) this.#switchOn(screen);
  }

  /** Returns whether it's on, which isn't to say that it's doing anything. */
  #switchOn(id: string): boolean {
    const { on, say } = this.#works.turnOn(id);
    if (say) this.hands.tell(say);
    this.powered.look(id);
    this.hands.saveNow();
    return on;
  }

  #turnOff(id: string): void {
    const at = this.#at(id);
    const { gives } = typeOf(this.#store.get(id).type).works!;
    if (gives && this.#works.runs(id)) this.sound.keyOut();
    else this.sound.click(at);
    this.#works.turnOff(id);
    this.powered.look(id);
    this.hands.saveNow();
  }

  // Parts -------------------------------------------------------------------------------

  #fit(id: string, part: string): void {
    if (!this.#works.fit(id, part)) return;
    this.sound.fitted(this.#at(id));
    this.danger.noise(this.#at(id), NOISE_METRES.fit);
    this.hands.sync();
    this.powered.look(id);
    this.hands.saveNow();
  }

  #takeOut(id: string, index: number): void {
    const { store, works } = { store: this.#store, works: this.#works };
    const part = store.partsOf(id)[index];
    if (!part) return;
    const { works: does, slots } = typeOf(store.get(id).type);
    store.move({ [part.id]: { place: 'hands', rest: 0 } });
    if (slots![index]!.needs && does?.verbs && store.get(id).on) works.turnOff(id);
    if (does?.gives) {
      const lost = works.pullTight(id);
      if (lost.length) this.hands.tell(`Unplugged: ${lost.map((each) => wordsFor(store.get(each))).join(', ')}`);
    }
    this.sound.fitted(this.#at(id), true);
    this.hands.sync();
    this.powered.look(id);
    this.hands.saveNow();
  }

  #fill(id: string, from: string): void {
    const fills = this.#works.fills(id, this.#store.get(from).type);
    if (!fills) return;
    const at = this.#at(id);
    this.hands.begin({
      words: fills.stuff === 'water' ? 'Filling it' : fills.stuff === 'soil' ? 'Putting it in' : 'Filling the hopper', seconds: SECONDS.fill, ids: [id], every: 0.4,
      beat: (share) => (fills.stuff === 'water' ? this.sound.pour(at, share) : fills.stuff === 'soil' ? this.sound.rustle(at) : this.sound.fitted(at)),
      finish: () => {
        this.#works.give(id, fills.stuff, fills.amount);
        this.powered.look(id);
        this.hands.useUp(from);
        this.hands.saveNow();
      },
    });
  }

  #wind(id: string): void {
    const at = this.#at(id);
    const lacks = this.#works.lacks(id);
    if (lacks) return this.hands.tell(lacks);
    if (this.#works.space(id, 'wind') < 1) return this.hands.tell('It’s fully wound');
    this.hands.begin({
      words: 'Winding it', seconds: SECONDS.wind, ids: [id], beat: () => this.sound.wind(at), every: 0.5,
      finish: () => {
        this.#works.give(id, 'wind', Infinity);
        this.powered.look(id);
        this.hands.saveNow();
      },
    });
  }

  // Fuel --------------------------------------------------------------------------------

  /** Moves some fuel. Returns how much went. */
  #move(from: string | Tank, to: string | Tank, most: number): number {
    const { journey } = this.powered;
    if (to === 'van') return journey.fill(from as string, most);
    if (from === 'van') return -journey.fill(to as string, -most);
    if (typeof from === 'number') return journey.siphon(from, to as string, most);
    return this.#works.pour(from, to as string, 'fuel', most, true);
  }

  #pour(from: string | Tank, to: string | Tank, here: { readonly x: number; readonly y: number; readonly z: number }): void {
    const { journey } = this.powered;
    const store = this.#store;
    if (to === '') return this.hands.tell('Needs a jerrycan');
    const has = (tank: string | Tank) => (tank === 'van' ? journey.fuel : typeof tank === 'number' ? journey.tankOf(tank) : store.levelOf(tank, 'fuel'));
    const room = to === 'van' ? journey.room : this.#works.space(to as string, 'fuel');
    if (has(from) <= 0.01) return this.hands.tell('Nothing in the tank');
    if (room <= 0.05) return this.hands.tell(typeof from === 'number' ? 'The jerrycan’s full' : 'It’s full');
    const amount = Math.min(has(from), room);
    const pouring = typeof from === 'string' && from !== 'van' && !typeOf(store.get(from).type).works;
    this.hands.begin({
      words: () => `${pouring ? 'Pouring' : 'Siphoning'}: ${litres(has(to)).toLowerCase()}`,
      seconds: amount / FUEL.pours,
      ids: [from, to].filter((each): each is string => typeof each === 'string' && each !== 'van' && store.get(each).location.place === 'world'),
      every: 0.34,
      beat: () => {
        this.sound.pour(here, Math.min(has(to) / (has(to) + Math.max(room, 0.1)), 1));
        this.danger.noise(here, NOISE_METRES.pour, 0.35);
      },
      during: (dt) => this.#move(from, to, FUEL.pours * dt) > 1e-5,
      finish: () => {
        // A drop's always left in the bottom otherwise, for rounding.
        this.#move(from, to, 0.05);
      },
      after: () => {
        store.onChange();
        this.hands.saveNow();
      },
    });
  }

  // Water -------------------------------------------------------------------------------

  /** From one thing to another, until one's full or the other's empty. Stopping half way leaves it half way. */
  #share(from: string | number, to: string, here: { readonly x: number; readonly y: number; readonly z: number }): void {
    const { journey } = this.powered;
    const store = this.#store;
    const has = () => (typeof from === 'number' ? journey.inBasin(from) : store.levelOf(from, 'water'));
    const room = () => this.#works.space(to, 'water');
    const move = (most: number) => (typeof from === 'number' ? journey.dip(from, most, to) : this.#works.pour(from, to, 'water', most, true));
    const show = () => {
      this.powered.look(to);
      if (typeof from === 'string') this.powered.look(from);
      else this.hands.drawn(from);
    };
    const amount = Math.min(has(), room());
    if (amount <= 0) return;
    const into = store.get(to);
    const [start, most] = [cupsIn(into), cupsIn(into) + room()];
    this.hands.begin({
      words: () => `${typeof from === 'string' && store.get(from).location.place === 'hands' ? 'Pouring' : 'Filling'}${isVessel(into.type) ? `: ${(fullness(store.get(to)) ?? 'Empty').toLowerCase()}` : ' it'}`,
      // A cup's over as soon as it's started.
      seconds: Math.max(amount / WATERING.pours, 0.35),
      ids: [from, to].filter((each): each is string => typeof each === 'string' && store.get(each).location.place === 'world'),
      every: 0.34,
      beat: (share) => {
        this.sound.pour(here, (start + amount * share) / most);
        this.danger.noise(here, NOISE_METRES.pour, 0.35);
      },
      during: (dt) => {
        const went = move(WATERING.pours * dt) > 1e-5;
        show();
        return went;
      },
      finish: () => {
        move(0.05);
        show();
      },
      after: () => {
        store.onChange();
        this.hands.saveNow();
      },
    });
  }

  /** With your face in it. As much as you want. */
  #sip(basin: number): void {
    const { journey } = this.powered;
    const { life } = journey;
    const cups = journey.dip(basin, Math.max(Math.round((1 - life.water) / LIFE.cup), 1));
    if (!cups) return;
    life.use({ verb: 'Drink', water: cups * LIFE.cup });
    this.sound.use('Drink');
    this.hands.drawn(basin);
    this.hands.saveNow();
  }

  #douse(id: string, from: string): void {
    const at = this.#at(id);
    this.hands.begin({
      words: 'Watering it', seconds: WATERING.douses, ids: [id], every: 0.4,
      beat: () => this.sound.pour(at, 0.35),
      finish: () => {
        this.#works.douse(id, from);
        this.powered.look(id);
        this.powered.look(from);
        this.hands.saveNow();
      },
    });
  }

  #plant(id: string, seeds: string): void {
    const at = this.#at(id);
    this.hands.begin({
      words: 'Planting them', seconds: WATERING.plants, ids: [id], every: 0.5,
      beat: () => this.sound.rustle(at),
      finish: () => {
        this.#store.mark(id, { growing: { seed: this.#store.get(seeds).variation, nights: 0, dry: 0 } });
        this.hands.useUp(seeds);
        this.powered.look(id);
        this.hands.tell('Needs water every day');
        this.hands.saveNow();
      },
    });
  }

  /** An armful of whatever's ready. When that's all of it, it starts again from half grown, until the compost has nothing left to give. */
  #pick(id: string): void {
    const at = this.#at(id);
    this.hands.begin({
      words: 'Picking some', seconds: WATERING.picks, ids: [id], every: 0.35,
      beat: () => this.sound.rustle(at),
      finish: () => {
        const store = this.#store;
        const item = store.get(id);
        if (!isReady(item)) return;
        const { growing } = item;
        const { picks, soil } = GROWING.planter;
        const picked = (growing!.picked ?? 0) + 1;
        store.add('veg', growing!.seed, { place: 'hands', rest: 0 });
        if (picked < picks) store.mark(id, { growing: { ...growing!, picked } });
        else {
          const left = Math.max(store.levelOf(id, 'soil') - soil, 0);
          const done = left < 0.02;
          store.mark(id, { level: { soil: done ? 0 : left }, growing: done ? null : { seed: growing!.seed, nights: GROWING.stages[1], dry: 0, ...(growing!.watered && { watered: true }) } });
          if (done) this.hands.tell('That’s the last of it. It needs fresh compost');
        }
        this.hands.sync();
        this.powered.look(id);
        this.hands.saveNow();
      },
    });
  }

  // Cooking -----------------------------------------------------------------------------

  /** Leaves something on for as long as it takes, and off again whatever happens. */
  #running(id: string, work: Omit<Work, 'after' | 'ids'>): void {
    this.powered.look(id);
    this.hands.begin({
      ...work,
      ids: [id],
      after: () => {
        if (!this.#store.has(id)) return;
        this.#works.turnOff(id);
        this.powered.look(id);
      },
    });
  }

  #lastOf(id: string, stuff: Stuff, words: string): void {
    if (this.#store.levelOf(this.#works.holder(id, stuff)!, stuff) < 0.5) this.hands.tell(words);
  }

  #heat(id: string, food: string): void {
    const at = this.#at(id);
    const lacks = this.#works.lacks(id);
    if (lacks) return this.hands.tell(lacks);
    this.#store.mark(id, { on: true });
    this.#running(id, {
      words: 'Heating it up', seconds: COOKING.heats, every: 0.55,
      beat: () => {
        this.sound.sizzle(at);
        this.danger.noise(at, NOISE_METRES.cook, 0.35);
      },
      finish: () => {
        const use = useOf(this.#store.get(food));
        if (!use) return;
        this.#works.use(id, 'gas', 1);
        const light = this.#works.light(id);
        if (light) {
          this.#works.use(light.id, 'goes', 1);
          if (this.#store.levelOf(light.id, 'goes') < 0.01) this.hands.useUp(light.id);
        }
        this.powered.journey.life.use({ ...use, food: (use.food ?? 0) * COOKING.hot });
        this.sound.use('Eat');
        this.hands.useUp(food);
        this.#lastOf(id, 'gas', 'That was the last of the gas');
        this.hands.saveNow();
      },
    });
  }

  /** Has a go on something, as well as you can play it. */
  #perform(id: string): void {
    const { type } = this.#store.get(id);
    const lacks = this.#works.missing(id);
    if (lacks) return this.hands.tell(lacks);
    const { self } = this.powered.journey;
    const level = self.plays(type);
    const rng = makeRng(Math.floor(Math.random() * 1e9));
    const which = Math.floor(rng() * 12);
    let [bar, next] = [0, (this.sound.beat ?? 0) + 0.25];
    this.hands.begin({
      ids: [id], words: `${level ? 'Playing' : 'Trying to play'} the ${typeOf(type).name.toLowerCase()}`, seconds: EVENING.sits, every: 0.2,
      beat: () => {
        const now = this.sound.beat;
        if (now === null) return;
        if (next < now) next = now + 0.05;
        while (next < now + 0.5) {
          const { notes, seconds } = playedBar(type, level, which, bar++, rng);
          this.sound.perform(notes, next);
          next += seconds;
        }
      },
      finish: () => {
        self.today.add(type);
        if (typeOf(type).works?.uses) this.#works.use(id, 'charge', typeOf(type).works!.uses!.each * 0.1);
        this.hands.saveNow();
      },
      after: () => this.sound.fadeOut(0.7),
    });
  }

  #brew(id: string): void {
    const at = this.#at(id);
    const { on, say } = this.#works.turnOn(id);
    if (!on || say) {
      if (on) this.#works.turnOff(id);
      return this.hands.tell(say!);
    }
    this.#running(id, {
      words: 'Making coffee', seconds: COOKING.brews, every: 0.5,
      beat: (share) => {
        this.sound.brew(at, share);
        this.danger.noise(at, NOISE_METRES.brew, 0.35);
      },
      finish: () => {
        this.#works.use(id, 'water', 1);
        this.#works.use(id, 'beans', 1);
        this.powered.journey.life.coffee();
        if (this.powered.journey.site === 'home') this.powered.journey.self.today.add('coffee');
        this.sound.use('Drink');
        this.#lastOf(id, 'water', 'That was the last of the water in it');
        this.#lastOf(id, 'beans', 'That was the last of the beans');
        this.hands.saveNow();
      },
    });
  }
}
