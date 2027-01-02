import RAPIER from '@dimforge/rapier3d-compat';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import './canvas';
import { HOME } from '../src/house/plan';
import { TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { cupsIn } from '../src/items/vessels';
import { Journey } from '../src/journey';
import { Life } from '../src/life/body';
import { spendNight } from '../src/life/night';
import { dayOf, spellOn, Weather } from '../src/life/weather';
import { RAIN, WEATHER, ZOMBIES } from '../src/tuning';
import { lower } from '../src/world/furnish';
import { linesOf } from '../src/house/plan';
import { Someone, STEP, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

describe('rain', () => {
  it('is rare, comes of an evening, and has gone by the middle of the next morning', () => {
    let nights = 0;
    for (let seed = 1; seed <= 200; seed++) {
      for (let day = 1; day <= 40; day++) {
        const spell = spellOn(seed, day);
        expect(spellOn(seed, day)).toEqual(spell);
        if (!spell) continue;
        nights++;
        expect(day).toBeGreaterThanOrEqual(RAIN.notBefore);
        expect(spell.from % 24).toBeGreaterThan(17);
        expect(spell.to % 24).toBeLessThan(10);
        expect(spell.to - spell.from).toBeLessThan(17);
      }
    }
    expect(nights / (200 * 38)).toBeGreaterThan(RAIN.chance * 0.85);
    expect(nights / (200 * 38)).toBeLessThan(RAIN.chance * 1.15);
  });

  it('comes on and goes off, with cloud before it and wet ground after', () => {
    const weather = new Weather(1, { rain: { from: 42, to: 56, heavy: 0.8 } });
    expect([41.9, 50, 56.1].map((hour) => weather.raining(hour) > 0)).toEqual([false, true, false]);
    expect(weather.raining(50)).toBeCloseTo(0.8);
    expect(weather.cloud(41.5)).toBeGreaterThan(0.3);
    expect(weather.cloud(40)).toBe(0);
    expect(weather.wet(57)).toBeGreaterThan(0.5);
    expect(weather.wet(41.9)).toBe(0);
    expect(weather.fallen(40, 60)).toBeCloseTo(14 * 0.8 * RAIN.falls);
    expect(weather.fallen(40, 50) + weather.fallen(50, 60)).toBeCloseTo(weather.fallen(40, 60));
  });

  it('can’t get into more of a thing than the size of it', () => {
    for (const type of TYPE_KEYS) {
      const { open, size, holds } = typeOf(type);
      if (!open) continue;
      expect(holds?.water, type).toBeTruthy();
      expect(open, type).toBeLessThan(size[0] * size[2]);
    }
  });

  const wetNight = () => {
    const journey = Journey.begin(5);
    const world = journey.arrive(RAPIER);
    const { hours } = journey.life;
    journey.brings({ rain: { from: hours + 12, to: hours + 24, heavy: 1 } });
    const { x0, z0 } = HOME.houses[0]!.outer;
    const out = lower(world, 'bucket', 0, { x: x0 + 1, z: z0 - 1, face: 0, from: 0.02 }).id;
    const inside = lower(world, 'bucket', 1, { x: 4.4, z: 1.5, face: 0, from: 0.02 }).id;
    const kettle = lower(world, 'kettle', 0, { x: x0 + 2, z: z0 - 1, face: 0, from: 0.02 }).id;
    world.settleNow();
    return { journey, world, hours, out, inside, kettle };
  };

  it('fills what’s open and out in it, and nothing else, however the time goes by', () => {
    const { journey, hours, out, inside, kettle } = wetNight();
    const { store, life } = journey;
    life.hours = hours + 13;
    expect(journey.soak()).toEqual([out]);
    const some = cupsIn(store.get(out));
    expect(some).toBeCloseTo(0.05 * RAIN.falls, 1);
    expect(journey.soak()).toEqual([]);
    life.hours = hours + 40;
    journey.soak();
    expect(cupsIn(store.get(out))).toBeCloseTo(Math.min(24, 0.05 * RAIN.falls * 12), 1);
    expect(cupsIn(store.get(inside))).toBe(0);
    expect(cupsIn(store.get(kettle))).toBe(0);
  });

  it('goes on while the game’s closed, and never twice', () => {
    const { journey, world, hours, out } = wetNight();
    journey.life.hours = hours + 14;
    journey.soak();
    const was = cupsIn(journey.store.get(out));
    const home = JSON.parse(JSON.stringify(journey.save(world, { x: 0, z: 0, yaw: 0, pitch: 0 }))) as object;
    const again = Journey.from({ ...home, shapes: [], heaps: [] } as unknown as Parameters<typeof Journey.from>[0]);
    again.brings({ rain: { from: hours + 12, to: hours + 24, heavy: 1 } });
    again.soak();
    expect(cupsIn(again.store.get(out))).toBeCloseTo(was);
  });

  it('is in the rundown, with what it filled', () => {
    const { journey, hours, out } = wetNight();
    journey.life.hours = hours + 11;
    const night = spendNight(journey.store, journey.life, 'bed', journey.overnight());
    const said = night.lines.map(({ text }) => text).find((text) => text.startsWith('It rained'));
    journey.soak();
    const full = cupsIn(journey.store.get(out)) > 24 * 0.94;
    expect(said).toBe(`It rained in the night. The bucket ${full ? 'filled up' : 'caught some'}.`);
    const dry = Journey.begin(5);
    dry.arrive(RAPIER);
    dry.brings({ rain: { from: dry.life.hours + 1, to: dry.life.hours + 20, heavy: 1 } });
    expect(spendNight(dry.store, dry.life, 'bed', dry.overnight()).lines.map(({ text }) => text)).toContain('It rained in the night. There was nothing out to catch it.');
    const clear = Journey.begin(5);
    clear.arrive(RAPIER);
    expect(spendNight(clear.store, new Life(), 'bed', clear.overnight()).lines.some(({ text }) => text.includes('rained'))).toBe(false);
  });
});

describe('the day you’re out in', () => {
  it('is mostly neither wet nor foggy, and sometimes one of them', () => {
    const count = { rain: 0, fog: 0, storm: 0, clear: 0 };
    for (let seed = 1; seed <= 200; seed++) {
      for (let day = 1; day <= 40; day++) {
        const { rain, fog } = dayOf(seed, day);
        expect(dayOf(seed, day)).toEqual({ ...(rain && { rain }), ...(fog && { fog }) });
        expect(rain && fog).toBeFalsy();
        if (day < RAIN.notBefore) expect(rain ?? fog).toBeUndefined();
        if (rain) expect([rain.from % 24 > 8, rain.to - rain.from < 7]).toEqual([true, true]);
        count[rain ? 'rain' : fog ? 'fog' : 'clear']++;
        if (rain && rain.heavy >= WEATHER.stormy) count.storm++;
      }
    }
    const days = 200 * 38;
    expect(count.rain / days).toBeCloseTo(WEATHER.shower.chance, 1);
    expect(count.fog / days).toBeCloseTo(WEATHER.fog.chance, 1);
    expect(count.clear / 8000).toBeGreaterThan(0.65);
    expect(count.storm).toBeGreaterThan(days * 0.02);
  });

  it('is what the map says it is', () => {
    const fog = new Weather(1, { fog: { from: 27, to: 38, thick: 0.9 } });
    expect([26, 31, 33, 37.4, 39].map((hour) => fog.foggy(hour) > 0.3)).toEqual([false, true, true, false, false]);
    expect([fog.ahead(32), fog.ahead(40)]).toEqual(['fog', null]);
    const rain = new Weather(1, { rain: { from: 34, to: 39, heavy: 0.7 } });
    expect([rain.ahead(28), rain.ahead(32), rain.ahead(35)]).toEqual([null, 'later', 'rain']);
    expect(new Weather(1, { rain: { from: 34, to: 39, heavy: 1 } }).ahead(35)).toBe('storm');
    // Whatever it says, that's what there is once you've got there.
    for (let seed = 1; seed <= 60; seed++) {
      const weather = new Weather(seed);
      for (let day = 0; day < 30; day++) {
        const hour = day * 24 + 8;
        const says = weather.ahead(hour);
        const wet = [0, 1, 2, 3, 4, 5].some((on) => weather.raining(hour + on) > 0.1);
        expect(wet, `${seed} ${day} ${says}`).toBe(says === 'fog' ? wet : says !== null);
        if (says === 'fog') expect(weather.foggy(hour + 1)).toBeGreaterThan(0.25);
      }
    }
  });
});

describe('what it does to them', () => {
  /** Somebody standing on the pavement with their back to you, so far along. */
  let place: ReturnType<typeof street>;
  beforeAll(() => void (place = street(RAPIER, 7)), 30000);
  afterAll(() => place.world.free());
  const near = (away: number, facing = false) => {
    const { world, journey } = place;
    const { pavement } = linesOf(world.plan);
    const x = world.plan.houses[1]!.gate;
    const me = new Someone(world, journey, { x, z: pavement - 0.8 }, 3);
    const zombie = me.meet(x + away, pavement - 0.8, false, facing ? -Math.PI / 2 : Math.PI / 2);
    me.horde.step(STEP, { ...me.at, dark: false, busy: false, held: false });
    Object.assign(me.horde, { stray: () => {} });
    return { me, zombie };
  };

  it('hides some of any noise in the rain, and nearly all of it under thunder', () => {
    for (const [weather, heard] of [[{}, [true, true]], [{ rain: 1 }, [false, true]], [{ rain: 1, thunder: true }, [false, false]], [{ fog: 1 }, [true, true]]] as const) {
      expect([8, 4].map((away) => {
        const { me, zombie } = near(away);
        Object.assign(me.horde.weather, weather);
        me.horde.noise(me.at, 10);
        return zombie.goal !== null;
      }), JSON.stringify(weather)).toEqual(heard);
    }
  });

  it('stops them seeing you from so far off in fog', () => {
    const sees = (away: number, fog: number, rain = 0) => {
      const { me, zombie } = near(away, true);
      Object.assign(me.horde.weather, { fog, rain });
      for (let t = 0; t < 4 && !zombie.hunting; t += STEP) {
        Object.assign(zombie, { x: me.at.x + away, yaw: -Math.PI / 2 });
        me.horde.step(STEP, { ...me.at, dark: false, busy: false, held: false });
      }
      return zombie.hunting;
    };
    const between = ZOMBIES.sight * 0.7;
    expect([sees(between, 0), sees(between, 1), sees(between, 0, 1)]).toEqual([true, false, true]);
    expect([sees(3, 0), sees(3, 1)]).toEqual([true, true]);
  });
});
