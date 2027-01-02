/** Power, fuel and everything that runs on them, in a real home, done the way the buttons do it. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Danger } from '../src/danger';
import { Handling, type Deed, type Offer } from '../src/handling';
import { storeyOf } from '../src/house/plan';
import { TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { drawerOf, type Item } from '../src/items/store';
import { Journey } from '../src/journey';
import { spendNight } from '../src/life/night';
import { FILM_SIZE, FILMS, showFilm } from '../src/games/films';
import { makeRng } from '../src/rng';
import { barOf, barsIn, beatsABar, playedBar, SONG_KEYS } from '../src/music';
import { Powered } from '../src/powered';
import { readHome, type Shelf, Keeper } from '../src/save';
import type { Sound } from '../src/sound';
import { Tinker, type Work } from '../src/tinker';
import { COOKING, FUEL, POWER } from '../src/tuning';
import { wordsFor } from '../src/ui';
import { Cables } from '../src/world/cables';
import { lower } from '../src/world/furnish';
import { setOutMachines } from '../src/world/test-power';

beforeAll(async () => {
  await RAPIER.init();
});

/** Anything asked of it does nothing. */
const silent = () => new Proxy({}, { get: () => () => undefined });

function atHome(full = true) {
  const journey = Journey.begin(7);
  const world = journey.arrive(RAPIER);
  if (full) setOutMachines(journey, world);
  const { store, works, life } = journey;
  const handling = new Handling(journey);
  const said: string[] = [];
  let work: Work | null = null;
  const played: string[] = [];
  const powered = { journey, world, handling, look: () => {}, spotOf: () => ({ x: 0, y: 0, z: 0 }) } as unknown as Powered;
  const tinker = new Tinker(powered, silent() as Sound, silent() as Danger, {
    begin: (next) => (work = next),
    tell: (words) => said.push(words),
    sync: () => {},
    useUp: (id) => world.vanish(id),
    read: () => undefined, pastime: () => undefined, play: (id) => played.push(id),
    saveNow: () => {},
    drawn: () => {},
    cool: () => {},
  });
  const first = (type: TypeKey, n = 0) => store.all().filter((item) => item.type === type)[n]!.id;
  const add = (type: TypeKey, variation = 0) => store.add(type, variation, { place: 'hands', rest: 0 }).id;
  /** Presses a button, and stands there for as long as it takes, or for this long. */
  const press = (offer: Offer | null | undefined, seconds = Infinity) => {
    expect(offer).toBeTruthy();
    tinker.do(offer!.deed, { x: 0, y: 0, z: 0 });
    const doing = work;
    work = null;
    if (!doing) return;
    let done = 0;
    for (const step = 1 / 30; done < Math.min(doing.seconds, seconds); done += step) if (doing.during?.(step) === false) break;
    if (done >= Math.min(doing.seconds, 1e6) || seconds === Infinity) doing.finish();
    doing.after?.();
  };
  const use = (id: string, does: Deed['does']) => handling.uses(id).find(({ deed }) => deed.does === does);
  return { journey, world, store, works, life, handling, said, played, first, add, press, use };
}

describe('what the buttons offer', () => {
  it('starts a generator, and then a lamp, and says what’s in the way of it', () => {
    const { said, first, press, use, works } = atHome();
    const lamp = first('floorLamp');
    press(use(lamp, 'on'));
    expect(said.at(-1)).toBe('The generator’s off');
    expect(works.working(lamp)).toBe(false);
    press(use(first('generator'), 'on'));
    expect(works.working(lamp)).toBe(true);
    expect(use(lamp, 'on')).toBeUndefined();
    press(use(lamp, 'off'));
    expect(works.working(lamp)).toBe(false);
  });

  it('can’t run everything at once, and says what’s used', () => {
    const { said, first, press, use, works, handling } = atHome();
    press(use(first('generator'), 'on'));
    const all = (['arcade', 'fridge', 'floorLamp', 'tableLamp', 'recordPlayer', 'television', 'console'] as const).map((type) => first(type));
    for (const id of all) {
      const offer = use(id, 'on');
      if (offer) press(offer);
    }
    expect(all.filter((id) => works.working(id)).length).toBeLessThan(all.length);
    expect(works.load(first('generator'))).toBeLessThanOrEqual(6);
    expect(said.some((words) => words.startsWith('Too much for the generator: '))).toBe(true);
    expect(handling.about(first('generator'))).toBe(`4 litres, ${works.load(first('generator'))} of 6 used`);
  });

  it('plays a console on its television, switching both on', () => {
    const { first, press, use, works, handling, played } = atHome();
    press(use(first('generator'), 'on'));
    press(use(first('console'), 'on'));
    expect(works.working(first('television'))).toBe(true);
    expect(handling.playedOn(first('television'))).toBe(first('console'));
    press(use(first('television'), 'play'));
    expect(played).toEqual([first('console')]);
  });

  it('says what a handheld needs, takes it, and then plays', () => {
    const { first, add, press, use, handling, store, said, played } = atHome();
    const game = first('handheld');
    press(use(game, 'play'));
    expect(said.at(-1)).toBe('Needs batteries');
    const cells = add('batteries');
    const offer = handling.with(game, store.get(cells))!;
    expect(offer.main!.says).toBe('Put in batteries');
    press(offer.main);
    expect(store.inHands()).toBeFalsy();
    press(use(game, 'play'));
    expect(played).toEqual([game]);
    expect(handling.about(game)).toBeNull();
    store.mark(cells, { level: { charge: 0 } });
    expect(handling.about(game)).toBe('Flat batteries');
    press(use(game, 'out'));
    expect(store.inHands()!.id).toBe(cells);
  });

  it('only offers something in your hands to what it goes with', () => {
    const { world, store, handling, add } = atHome();
    for (const type of TYPE_KEYS.filter((each) => !typeOf(each).fixed)) {
      const held = store.get(add(type));
      for (const { id } of world.items()) {
        const offer = handling.with(id, held);
        if (!offer) continue;
        const { slots = [], holds = {}, works } = typeOf(store.get(id).type);
        const goes = slots.some(({ takes }) => takes === type) || (typeOf(type).fills && holds[typeOf(type).fills!.stuff]) || (holds.fuel && typeOf(type).holds?.fuel) || works?.does === 'cook' || (holds.water && typeOf(type).holds?.water) || (store.get(id).type === 'plant' && type === 'seeds');
        expect(goes, `${type} with ${store.get(id).type}`).toBeTruthy();
      }
      store.discard(held.id);
    }
  });

  it('unplugs what the cable won’t reach when a lead’s taken off', () => {
    const { first, press, use, works, said, store } = atHome();
    const generator = first('generator');
    press(use(generator, 'on'));
    const far = works.generators() && (['floorLamp', 'television'] as const).map((type) => first(type)).filter((id) => works.where.cable(generator, id)! > works.reach(generator) - POWER.lead);
    expect(far.length).toBeGreaterThan(0);
    for (const id of far) press(use(id, 'on'));
    press(use(generator, 'out'));
    expect(far.some((id) => works.working(id))).toBe(false);
    expect(said.at(-1)).toMatch(/^Unplugged: /);
    expect(store.inHands()!.type).toBe('extensionLead');
  });
});

describe('fuel', () => {
  it('goes from a can into the van or the generator, and back out, and none is lost', () => {
    const { journey, store, handling, first, press, works } = atHome();
    const can = first('jerrycan');
    const generator = first('generator');
    store.move({ [can]: { place: 'hands', rest: 0 } });
    const all = () => journey.fuel + store.levelOf(can, 'fuel') + store.levelOf(generator, 'fuel');
    const before = all();
    const van = journey.fuel;
    // Stopping partway leaves what's gone in where it is.
    press(handling.tank('van', store.get(can)).main, 2);
    expect(journey.fuel).toBeCloseTo(van + 2 * FUEL.pours, 1);
    press(handling.with(generator, store.get(can))!.main);
    expect(works.space(generator, 'fuel')).toBeCloseTo(0, 1);
    press(handling.tank('van', store.get(can)).tip);
    expect(works.space(can, 'fuel')).toBeCloseTo(0, 1);
    expect(all()).toBeCloseTo(before, 3);
  });

  it('comes out of parked cars, once, and only into something', () => {
    const journey = Journey.begin(7);
    journey.leave(journey.arrive(RAPIER));
    const world = journey.arrive(RAPIER);
    const cars = world.plan.lumps.flatMap(({ kind }, i) => (kind === 'car' && journey.tankOf(i) > 0 ? [i] : []));
    expect(cars.length).toBeGreaterThan(0);
    const can = journey.store.add('jerrycan', 0, { place: 'hands', rest: 0 }).id;
    journey.store.mark(can, { level: { fuel: 0 } });
    const had = journey.tankOf(cars[0]!);
    expect(journey.siphon(cars[0]!, can, 99)).toBeCloseTo(had);
    expect(journey.siphon(cars[0]!, can, 99)).toBe(0);
    expect(wordsFor(journey.store.get(can))).toMatch(/^Jerrycan \(.*litre/);
  });

  it('never leaves you stuck: you’re only kept when there’s enough about to get home on', () => {
    const journey = Journey.begin(7);
    journey.leave(journey.arrive(RAPIER));
    journey.arrive(RAPIER);
    const can = journey.store.add('jerrycan', 0, { place: 'hands', rest: 0 }).id;
    const drain = () => {
      journey.store.mark(can, { level: { fuel: 0 } });
      while (journey.fuel > 1e-3) {
        journey.fill(can, -99);
        journey.store.mark(can, { level: { fuel: 0 } });
      }
    };
    expect(journey.short).toBe(0);
    drain();
    // Nothing in the van, but a can with plenty in it.
    journey.store.mark(can, { level: { fuel: 6 } });
    expect(journey.short).toBeCloseTo(FUEL.drive.suburbs);
    journey.fill(can, 1);
    expect(journey.short).toBeCloseTo(FUEL.drive.suburbs - 1);
    journey.fill(can, 99);
    expect(journey.short).toBe(0);
    // And with none anywhere, it gets there on fumes.
    drain();
    for (const { id, type } of journey.store.all()) if (typeOf(type).holds?.fuel) journey.store.discard(id);
    expect(journey.short).toBe(0);
  });

  it('lasts a few trips, so that using it at home is a real choice', () => {
    expect(FUEL.start / (FUEL.drive.suburbs * 2)).toBeGreaterThanOrEqual(3);
    // An evening of everything the generator can run costs most of a trip, and a night of the fridge a small part of one.
    const arcade = typeOf('arcade').works!.burns! + POWER.idle;
    expect(arcade * 5).toBeGreaterThan(FUEL.drive.suburbs * 0.8);
    expect(arcade * 5).toBeLessThan(FUEL.drive.suburbs * 2);
  });
});

describe('how things look', () => {
  it('draws a console again when its game comes out, even one that was found with it in', () => {
    const { journey, world } = atHome();
    const { store } = journey;
    const console = store.inWorld('home').find(({ type }) => type === 'console')!.id;
    for (const part of store.partsOf(console)) if (part?.type === 'controller') store.discard(part.id);
    const game = store.partsOf(console).find((part) => part?.type === 'cartridge')!.id;
    let drawn = 0;
    const powered = new Powered(journey, world, { ...silent(), moved: () => drawn++ } as never, silent() as never, silent() as Danger, silent() as Sound, () => {});
    store.move({ [game]: { place: 'hands', rest: 0 } });
    powered.look(console);
    expect(drawn).toBe(1);
    powered.look(console);
    expect(drawn).toBe(1);
    expect(journey.works.fit(console, game)).toBe(true);
    powered.look(console);
    expect(drawn).toBe(2);
    world.free();
  });
});

describe('cables', () => {
  it('lie on the floor and go round by the door to another room', () => {
    const { world, works, first } = atHome();
    const cables = works.where as Cables;
    const generator = first('generator');
    const next = cables.run(generator, first('arcade'))!;
    for (const { y } of next.points.slice(2, -2)) expect(y).toBeLessThan(0.05);
    const other = lower(world, 'floorLamp', 0, { x: -1.4, z: 0.2 });
    const through = cables.run(generator, other.id)!;
    const [a, b] = [generator, other.id].map((id) => world.boxOf(id).low);
    expect(through.length).toBeGreaterThan(a!.distanceTo(b!));
    // Through the doorway, and not the wall.
    const crossing = through.points.findIndex((p, i) => i > 0 && p.x < 2.27 && through.points[i - 1]!.x >= 2.27);
    expect(crossing).toBeGreaterThan(0);
    expect(Math.abs(through.points[crossing]!.z - 1.3)).toBeLessThan(0.45);
    expect(through.points.every(({ y }) => storeyOf(y) === 0)).toBe(true);
  });

  it('go along a table and over its edge, never through the air', () => {
    const { world, works, first } = atHome();
    const cables = works.where as Cables;
    for (const type of ['espresso', 'tableLamp', 'recordPlayer'] as const) {
      const id = first(type);
      const points = [...cables.run(first('generator'), id)!.points].reverse();
      const top = world.boxOf(id).low.y;
      const over = points.findIndex(({ y }) => y < top - 0.3);
      // All the way along, there's something just underneath, until it goes over.
      for (const point of points.slice(1, over - 1)) {
        const hit = world.solids.ray(point.clone().add(new Vector3(0, 0.02, 0)), new Vector3(0, -1, 0), 0.5, (tag) => tag.id === id);
        expect(hit?.away ?? 9, type).toBeLessThan(0.06);
      }
    }
  });
});

describe('cooking', () => {
  it('makes a coffee, out of water and beans and with a mug handy, that keeps you going', () => {
    const { first, add, press, use, handling, store, said, life, works, world } = atHome();
    const machine = first('espresso');
    press(use(first('generator'), 'on'));
    press(use(machine, 'brew'));
    expect(said.at(-1)).toBe('Needs water');
    for (const type of ['bottle', 'beans'] as const) {
      const id = add(type);
      press(handling.with(machine, store.get(id))!.main);
      // The beans are gone, and the bottle's empty.
      expect(store.has(id) ? wordsFor(store.get(id)) : null).toBe(type === 'bottle' ? 'Bottle (Empty)' : null);
      if (store.has(id)) store.discard(id);
    }
    expect(life.lively).toBe(1);
    const water = store.levelOf(machine, 'water');
    press(use(machine, 'brew'));
    expect(life.lively).toBe(COOKING.coffee.breath);
    expect(store.levelOf(machine, 'water')).toBeCloseTo(water - 1);
    expect(works.working(machine)).toBe(false);
    for (const { id, type } of world.items()) if (type === 'mug') world.vanish(id);
    press(use(machine, 'brew'));
    expect(said.at(-1)).toBe('Needs a mug');
    life.hours += COOKING.coffee.hours + 1;
    expect(life.lively).toBe(1);
  });

  it('heats food that’s better hot, and uses gas and a match to', () => {
    const { first, add, press, handling, said, store, life } = atHome();
    const stove = first('campingStove');
    life.food = 0.3;
    const tin = add('tin', 1);
    const cold = typeOf('tin').use!.food!;
    const matches = first('matches');
    press(handling.with(stove, store.get(tin))!.main);
    expect(store.levelOf(matches, 'goes')).toBe(39);
    expect(life.food).toBeCloseTo(0.3 + cold * COOKING.hot, 2);
    expect(store.has(tin)).toBe(false);
    expect(handling.about(stove)).toBe('Gas for 7');
    const peaches = add('tin', 0);
    expect(handling.with(stove, store.get(peaches))).toBeNull();
    store.discard(peaches);
    store.discard(matches);
    life.food = 0.3;
    press(handling.with(stove, store.get(add('tin', 1)))!.main);
    expect(said.at(-1)).toBe('Needs a match or a lighter');
    expect(life.food).toBe(0.3);
  });
});

describe('the night', () => {
  const overnight = (journey: Journey, stove?: string) => {
    const left = stove ? journey.store.levelOf(journey.works.holder(stove, 'gas')!, 'gas') : 0;
    return spendNight(journey.store, journey.life, 'mattress', { ...journey.overnight(), ...(stove && { stove: { id: stove, left } }) });
  };
  const inside = (journey: Journey, type: TypeKey, variation: number, fridge: string): Item => journey.store.add(type, variation, { place: 'container', container: drawerOf(fridge, 0) });

  it('doesn’t age what’s in a fridge that’s been on all along, and says so', () => {
    const { journey, first, press, use, store } = atHome();
    const fridge = first('fridge');
    const fresh = TYPE_KEYS.flatMap((type) => typeOf(type).variations.flatMap(({ goes }, i) => (goes ? [[type, i] as const] : [])))[0]!;
    const [cold, warm] = [inside(journey, ...fresh, fridge), store.add(...fresh, { place: 'container', container: drawerOf(first('kitchenDrawers'), 0) })];
    press(use(first('generator'), 'on'));
    press(use(fridge, 'on'));
    journey.life.food = journey.life.water = 1;
    const night = overnight(journey);
    const aged = new Set([...night.aged.map(({ id }) => id), ...night.turned.map(({ id }) => id)]);
    expect(night.used.includes(cold.id) || !aged.has(cold.id)).toBe(true);
    expect(night.used.includes(warm.id) || aged.has(warm.id)).toBe(true);
    if (!night.used.includes(cold.id)) expect(night.lines.some(({ text }) => text.startsWith('The fridge kept the '))).toBe(true);
  });

  it('says when the generator ran dry, and the food’s on its own', () => {
    const { journey, first, press, use, store, works } = atHome();
    const fridge = first('fridge');
    works.use(first('generator'), 'fuel', 3.9);
    press(use(first('generator'), 'on'));
    press(use(fridge, 'on'));
    const night = overnight(journey);
    expect(night.lines).toContainEqual({ text: 'The generator ran out of fuel.', bad: true });
    expect(store.levelOf(first('generator'), 'fuel')).toBe(0);
  });

  it('has supper hot when it can, and says when the gas is gone', () => {
    const { journey, first, store, works, life } = atHome();
    const stove = first('campingStove');
    for (const { id, type } of store.all()) if (typeOf(type).use?.verb === 'Eat') store.discard(id);
    store.add('tin', 1, { place: 'container', container: drawerOf(first('kitchenDrawers'), 0) });
    works.use(stove, 'gas', 7);
    life.food = 0.5;
    const night = overnight(journey, stove);
    expect(night.stove).toBe(stove);
    expect(night.lines[0]!.text === 'Ate a tin of tomatoes, hot off the stove.' || night.lines[1]!.text === 'Ate a tin of tomatoes, hot off the stove.').toBe(true);
    expect(night.lines).toContainEqual({ text: 'That was the last of the gas.', bad: true });
  });
});

describe('saving', () => {
  it('comes back with everything still on, fitted and filled', () => {
    const { journey, world, first, press, use, store } = atHome();
    press(use(first('generator'), 'on'));
    press(use(first('arcade'), 'on'));
    store.mark(first('arcade'), { best: 1234 });
    journey.life.coffee();
    const things = new Map<string, string>();
    const shelf = {
      get length() {
        return things.size;
      },
      key: (i: number) => [...things.keys()][i] ?? null,
      getItem: (key: string) => things.get(key) ?? null,
      setItem: (key: string, value: string) => void things.set(key, value),
      removeItem: (key: string) => void things.delete(key),
    } satisfies Shelf;
    const person = { x: 3, z: 0, yaw: 0, pitch: 0 };
    new Keeper(shelf, { main: () => journey.save(world, person), lately: () => journey.lately(person, []), shapes: journey.shapes, heaps: journey.heaps }).write();
    const again = Journey.from(readHome(shelf)!);
    again.arrive(RAPIER);
    expect(again.works.working(first('arcade'))).toBe(true);
    expect(again.store.get(first('arcade')).best).toBe(1234);
    expect(again.fuel).toBeCloseTo(journey.fuel);
    expect(again.life.lively).toBe(COOKING.coffee.breath);
  });
});

describe('the films', () => {
  it('has something on every one of them, for as long as it’s left on', () => {
    expect(Object.keys(FILMS).sort()).toEqual([...typeOf('film').variations, ...typeOf('boxSet').variations].map(({ look }) => look).sort());
    for (const look of Object.keys(FILMS)) {
      const marks: string[] = [];
      const pen = new Proxy({}, { get: (_, name) => (...of: unknown[]) => void marks.push(`${String(name)} ${of.map((each) => (typeof each === 'number' ? Math.round(each) : each)).join()}`) });
      const shots = new Set<string>();
      for (let time = 0; time < 300; time += 2.5) {
        marks.length = 0;
        showFilm(look, pen as Parameters<typeof showFilm>[1], time);
        expect(marks.length, `${look} at ${time}`).toBeGreaterThan(2);
        expect(marks.join()).not.toMatch(/NaN|undefined/);
        shots.add(marks.join());
      }
      expect(shots.size, look).toBeGreaterThan(15);
    }
    expect(FILM_SIZE.wide / FILM_SIZE.tall).toBeCloseTo(4 / 3);
  });
});

describe('what you play yourself', () => {
  it('sounds like something at every level, and better at each', () => {
    for (const instrument of TYPE_KEYS.filter((type) => typeOf(type).instrument)) {
      const sour = [0, 1, 2, 3].map((level) => {
        const rng = makeRng(level + 5);
        let [off, many] = [0, 0];
        for (let which = 0; which < 6; which++) for (let bar = 0; bar < 16; bar++) {
          const { notes, seconds } = playedBar(instrument, level, which, bar, rng);
          expect(seconds).toBeGreaterThan(0.5);
          for (const { at, long, pitch, loud } of notes) {
            expect([at, long, pitch, loud].every(Number.isFinite)).toBe(true);
            expect(pitch).toBeGreaterThan(35);
            expect(pitch).toBeLessThan(100);
          }
          off += notes.reduce((sum, note) => sum + Math.abs(note.off ?? 0), 0);
          many += notes.length;
        }
        expect(many).toBeGreaterThan(90);
        return off / many;
      });
      expect([...sour].sort((a, b) => b - a), instrument).toEqual(sour);
      expect(sour[3]).toBe(0);
    }
  });
});

describe('the music', () => {
  it('is a tune for every kind of record, and nothing out of range or out of time', () => {
    const looks = new Set(typeOf('record').variations.map(({ look }) => look));
    for (const look of looks) expect(SONG_KEYS).toContain(look);
    for (const key of SONG_KEYS) {
      let notes = 0;
      for (let bar = 0; bar < barsIn(key); bar++) {
        const played = barOf(key, bar);
        expect(played).toEqual(barOf(key, bar + barsIn(key)));
        notes += played.length;
        for (const { at, long, pitch, loud } of played) {
          expect(at).toBeGreaterThanOrEqual(0);
          expect(at).toBeLessThan(beatsABar(key));
          expect(long).toBeGreaterThan(0);
          expect(Number.isFinite(pitch) && pitch > 20 && pitch < 110).toBe(true);
          expect(loud).toBeGreaterThan(0);
          expect(loud).toBeLessThanOrEqual(1);
        }
      }
      expect(notes).toBeGreaterThan(barsIn(key) * 3);
    }
  });
});
