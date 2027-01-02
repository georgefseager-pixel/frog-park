import { describe, expect, it } from 'vitest';
import { typeOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { namedFor } from '../src/items/vessels';
import { nowhere, Workings, type Where } from '../src/items/workings';
import { FUEL, POWER } from '../src/tuning';

const out = { place: 'world', at: [0, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false } as const;
/** Everything's three metres from everything else, unless it says otherwise. */
function kit(far: Record<string, number> = {}) {
  const store = new ItemStore();
  const where: Where = {
    cable: (_, to) => far[store.get(to).type] ?? 3,
    near: (_, type) => store.all().filter((item) => item.type === type && item.location.place !== 'container').map(({ id }) => id),
  };
  const works = new Workings(store, where);
  const add = (type: TypeKey, variation = 0) => store.add(type, variation, out).id;
  return { store, works, add };
}
/** One that's fuelled and running. */
function powered(far: Record<string, number> = {}) {
  const all = kit(far);
  const generator = all.add('generator');
  all.works.pour(all.add('jerrycan'), generator, 'fuel');
  expect(all.works.turnOn(generator)).toEqual({ on: true, say: null });
  return { ...all, generator };
}

describe('parts', () => {
  it('says what a handheld is short of, and works once it has it', () => {
    const { store, works, add } = kit();
    const game = add('handheld');
    expect(works.missing(game)).toBe('Needs batteries');
    const cells = add('batteries');
    expect(works.fit(game, cells)).toBe(true);
    expect(store.get(cells).location).toEqual({ place: 'container', container: `${game}/0` });
    expect(works.missing(game)).toBeNull();
    expect(store.fittedTo(cells)).toBe(game);
    store.mark(cells, { level: { charge: 0 } });
    expect(works.missing(game)).toBe('The batteries are flat');
  });

  it('swaps an old part for the new one in your hands', () => {
    const { store, works, add } = kit();
    const player = add('recordPlayer');
    const [first, second] = [add('record', 1), add('record', 2)];
    works.fit(player, first);
    store.move({ [second]: { place: 'hands', rest: 0 } });
    works.fit(player, second);
    expect(store.fittedTo(second)).toBe(player);
    expect(store.inHands()!.id).toBe(first);
  });

  it('stays plugged in when it’s nudged along, and not when it’s carried off', () => {
    const { store, works, add, generator } = powered();
    const lamp = add('floorLamp');
    works.turnOn(lamp);
    store.move({ [lamp]: { ...out, at: [0.2, 0, 0.1] }, [generator]: { ...out, at: [0.1, 0, 0] } });
    expect(works.working(lamp)).toBe(true);
    store.move({ [generator]: { ...out, at: [2, 0, 0] } });
    expect(store.get(lamp).plug).toBeUndefined();
    expect(works.runs(generator)).toBe(false);
  });

  it('only takes what fits, and one of each', () => {
    const { store, works, add } = kit();
    const arcade = add('arcade');
    const fuse = add('fuse');
    expect(works.fit(arcade, add('record'))).toBe(false);
    expect(() => store.move({ [add('record')]: { place: 'container', container: `${arcade}/0` } })).toThrow();
    expect(works.fit(arcade, fuse)).toBe(true);
    expect(() => store.move({ [add('fuse')]: { place: 'container', container: `${arcade}/0` } })).toThrow();
    // After its drawers, if it has any: a fridge's shelves still take anything.
    store.move({ [add('tin')]: { place: 'container', container: `${add('fridge')}/3` } });
  });

  it('weighs what it holds', () => {
    const { store, works, add } = kit();
    const can = add('jerrycan');
    const full = store.weightOf(can);
    const generator = add('generator');
    const dry = store.weightOf(generator);
    works.pour(can, generator, 'fuel');
    expect(store.weightOf(can)).toBeCloseTo(full - 5 * 0.85);
    expect(store.weightOf(generator)).toBeCloseTo(dry + 5 * 0.85);
    const lead = add('extensionLead');
    works.fit(generator, lead);
    expect(store.weightOf(generator)).toBeCloseTo(dry + 5 * 0.85 + store.weightOf(lead));
  });
});

describe('power', () => {
  it('needs a generator, near enough, with fuel in it, and going', () => {
    const { works, add } = kit();
    const lamp = add('tableLamp');
    expect(works.missing(lamp)).toBe('Needs power from a generator');
    const generator = add('generator');
    expect(works.turnOn(generator)).toEqual({ on: false, say: 'Needs fuel' });
    // It can be plugged in all the same, and comes on when there's power.
    expect(works.turnOn(lamp)).toEqual({ on: true, say: 'The generator’s out of fuel' });
    expect(works.working(lamp)).toBe(false);
    works.pour(add('jerrycan'), generator, 'fuel');
    expect(works.missing(lamp)).toBe('The generator’s off');
    works.turnOn(generator);
    expect(works.working(lamp)).toBe(true);
    expect(works.missing(lamp)).toBeNull();
  });

  it('can’t run everything at once', () => {
    const { works, add, generator } = powered();
    const [fridge, lamp, television, arcade] = [add('fridge'), add('tableLamp'), add('television'), add('arcade')];
    works.fit(arcade, add('fuse'));
    for (const id of [fridge, lamp, television]) expect(works.turnOn(id).on).toBe(true);
    expect(works.load(generator)).toBe(5);
    expect(works.turnOn(arcade)).toEqual({ on: false, say: 'Too much for the generator: 5 of 6 used, and this needs 3' });
    works.turnOff(television);
    expect(works.turnOn(arcade)).toEqual({ on: true, say: null });
    expect(works.load(generator)).toBe(6);
    // Something already on isn't counted twice.
    expect(works.turnOn(arcade).on).toBe(true);
  });

  it('no two generators’ worth of everything can run off one', () => {
    const { works, add } = powered();
    const all = (['fridge', 'arcade', 'television', 'tableLamp', 'floorLamp', 'recordPlayer'] as const).map((type) => add(type));
    works.fit(all[1]!, add('fuse'));
    works.fit(all[5]!, add('record'));
    expect(all.map((id) => works.turnOn(id).on).filter(Boolean).length).toBeLessThan(all.length);
  });

  it('reaches further with a lead', () => {
    const { works, add, generator } = powered({ tableLamp: 9 });
    const lamp = add('tableLamp');
    expect(works.missing(lamp)).toBe('Too far from the generator');
    works.fit(generator, add('extensionLead'));
    expect(works.turnOn(lamp)).toEqual({ on: true, say: null });
  });

  it('unplugs whatever’s picked up, and everything if the generator is', () => {
    const { store, works, add, generator } = powered();
    const [lamp, player] = [add('tableLamp'), add('floorLamp')];
    works.turnOn(lamp);
    works.turnOn(player);
    store.move({ [lamp]: { place: 'hands', rest: 0 } });
    expect(store.get(lamp).on).toBeUndefined();
    store.move({ [lamp]: out });
    expect(works.working(lamp)).toBe(false);
    expect(works.working(player)).toBe(true);
    store.move({ [generator]: { place: 'hands', rest: 0 } });
    expect(works.working(player)).toBe(false);
    expect(store.get(player).plug).toBeUndefined();
    expect([...store.going]).toEqual([]);
  });

  it('a console needs its controller, a game, a television and room for both', () => {
    const { works, add } = powered();
    const game = add('console');
    expect(works.missing(game)).toBe('Needs a controller');
    works.fit(game, add('controller'));
    expect(works.missing(game)).toBe('Needs a game');
    works.fit(game, add('cartridge'));
    expect(works.missing(game)).toBe('Needs a television');
    add('television');
    expect(works.missing(game)).toBeNull();
  });
});

describe('running out', () => {
  it('burns more the more there is on, and stops everything when it’s dry', () => {
    const { store, works, add, generator } = powered();
    const arcade = add('arcade');
    works.fit(arcade, add('fuse'));
    const start = store.levelOf(generator, 'fuel');
    works.pass(1);
    const idle = start - store.levelOf(generator, 'fuel');
    works.turnOn(arcade);
    works.pass(1);
    expect(start - idle - store.levelOf(generator, 'fuel')).toBeGreaterThan(idle * 5);
    const { stops } = works.pass(40);
    expect(stops).toEqual([{ id: generator, stuff: 'fuel' }]);
    expect(works.working(arcade)).toBe(false);
    // And once it's filled and started again, so is everything else.
    works.pour(add('jerrycan'), generator, 'fuel');
    works.turnOn(generator);
    expect(works.working(arcade)).toBe(true);
  });

  it('an evening of arcade games costs about half a trip', () => {
    const { store, works, add, generator } = powered();
    const arcade = add('arcade');
    works.fit(arcade, add('fuse'));
    works.turnOn(arcade);
    works.turnOn(add('tableLamp'));
    const before = store.levelOf(generator, 'fuel');
    works.pass(5);
    const used = before - store.levelOf(generator, 'fuel');
    expect(used).toBeGreaterThan(FUEL.drive.suburbs * 0.8);
    expect(used).toBeLessThan(FUEL.drive.suburbs * 1.8);
  });

  it('with nobody about, only what has to stay on costs anything', () => {
    const { store, works, add, generator } = powered();
    const lamp = add('tableLamp');
    works.turnOn(lamp);
    const before = store.levelOf(generator, 'fuel');
    works.pass(12, nowhere);
    expect(store.levelOf(generator, 'fuel')).toBe(before);
    const fridge = add('fridge');
    works.turnOn(fridge);
    const { ran } = works.pass(24, nowhere);
    expect(ran.get(fridge)).toBeCloseTo(24);
    const day = before - store.levelOf(generator, 'fuel');
    expect(day).toBeGreaterThan(1.2);
    expect(day).toBeLessThan(2.5);
    expect(works.working(lamp)).toBe(true);
  });

  it('a fridge knows how long it was cold for', () => {
    const { store, works, add, generator } = powered();
    const fridge = add('fridge');
    works.turnOn(fridge);
    store.mark(generator, { level: { fuel: 5 * (POWER.idle + typeOf('fridge').works!.burns!) } });
    const { stops, ran } = works.pass(14, nowhere);
    expect(stops).toHaveLength(1);
    expect(ran.get(fridge)).toBeCloseTo(5);
  });

  it('batteries go flat, in whatever they’re in', () => {
    const { store, works, add } = kit();
    const lantern = add('lantern');
    const cells = add('batteries');
    works.fit(lantern, cells);
    works.turnOn(lantern);
    works.pass(4);
    expect(store.levelOf(cells, 'charge')).toBeCloseTo(10);
    expect(works.pass(100).stops).toEqual([{ id: lantern, stuff: 'charge' }]);
    expect(store.levelOf(cells, 'charge')).toBe(0);
    expect(works.working(lantern)).toBe(false);
  });

  it('says how batteries are before you carry them home', () => {
    const { store, add } = kit();
    const cells = add('batteries');
    const called = (charge: number | null) => {
      if (charge !== null) store.mark(cells, { level: { charge } });
      return namedFor(store.get(cells))!.detail;
    };
    expect(called(null)).toBe('Four AA');
    expect([11, 6, 1.5, 0].map(called)).toEqual(['Four AA', 'Half used', 'Nearly flat', 'Flat']);
  });

  it('a clock runs for eight days on one winding, and never without its key', () => {
    const { store, works, add } = kit();
    const clock = add('mantelClock');
    expect(works.missing(clock)).toBe('Needs its key');
    works.fit(clock, add('clockKey'));
    store.mark(clock, { level: { wind: 192 } });
    expect(works.working(clock)).toBe(true);
    for (let day = 0; day < 7; day++) works.pass(24, nowhere);
    expect(works.working(clock)).toBe(true);
    expect(works.pass(30, nowhere).stops).toEqual([{ id: clock, stuff: 'wind' }]);
    expect(works.working(clock)).toBe(false);
  });

  it('comes to the same however finely time is cut', () => {
    const run = (steps: number) => {
      const { store, works, add, generator } = powered();
      works.turnOn(add('fridge'));
      works.turnOn(add('tableLamp'));
      for (let i = 0; i < steps; i++) works.pass(20 / steps, undefined, true);
      return store.levelOf(generator, 'fuel');
    };
    expect(run(2000)).toBeCloseTo(run(1), 5);
  });
});

describe('saving', () => {
  it('keeps what’s on, what’s in it and what it’s plugged into', () => {
    const { store, works, add, generator } = powered();
    const fridge = add('fridge');
    works.turnOn(fridge);
    works.pass(3);
    const again = ItemStore.load(JSON.parse(JSON.stringify(store.save())));
    expect(again.get(fridge)).toEqual(store.get(fridge));
    expect([...again.going].sort()).toEqual([...store.going].sort());
    expect(new Workings(again, works.where).working(fridge)).toBe(true);
    expect(again.levelOf(generator, 'fuel')).toBe(store.levelOf(generator, 'fuel'));
  });
});
