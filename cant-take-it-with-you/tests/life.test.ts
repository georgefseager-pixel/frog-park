import { describe, expect, it } from 'vitest';
import { TYPE_KEYS, typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { Life, NEW_BODY, type Body } from '../src/life/body';
import { serving, spendNight, type Night } from '../src/life/night';
import { makeRng } from '../src/rng';
import { LIFE } from '../src/tuning';

const live = (life: Life, hours: number) => {
  for (let h = 0; h < hours && !life.dead; h += 0.1) life.pass(0.1);
};

describe('food, water and sleep', () => {
  it('run down steadily, water faster than food', () => {
    const life = new Life({ food: 1, water: 1 });
    live(life, 20);
    expect(life.food).toBeCloseTo(1 - 20 / LIFE.foodHours, 2);
    expect(life.water).toBeCloseTo(1 - 20 / LIFE.waterHours, 2);
    expect(life.health).toBe(1);
  });

  it('leaves time for one more trip after running out', () => {
    for (const body of [{ food: 0 }, { water: 0 }, { food: 0, water: 0 }]) {
      const life = new Life({ food: 1, water: 1, ...body });
      // There, a good look round, and back.
      live(life, LIFE.driveHours * 2 + 5);
      expect(life.dead).toBe(false);
      live(life, 40);
      expect(life.dead).toBe(true);
    }
  });

  it('lasts a couple of days on what you start with', () => {
    const life = new Life();
    for (let night = 0; night < 1; night++) {
      live(life, 14);
      life.sleep();
    }
    expect(Math.min(life.food, life.water)).toBeGreaterThan(0);
    expect(life.health).toBeGreaterThan(0.9);
  });

  it('wakes in the morning of the next day', () => {
    for (const hours of [20, 23.5, 25, 10]) {
      const life = new Life({ hours });
      const slept = life.sleep();
      expect(life.hour).toBeCloseTo(LIFE.wakeHour);
      expect(slept).toBeGreaterThan(0);
      expect(slept).toBeLessThanOrEqual(24);
    }
    const life = new Life({ hours: 21 });
    life.sleep();
    expect(life.day).toBe(2);
  });

  it('never kills you in your sleep, and rest heals only if nothing is wrong', () => {
    const starving = new Life({ health: 0.1, food: 0, water: 0, hours: 21 });
    starving.sleep({ food: false, water: false });
    expect(starving.dead).toBe(false);
    expect(starving.health).toBeLessThanOrEqual(0.1);
    const fine = new Life({ health: 0.4, hours: 21 });
    fine.sleep();
    expect(fine.health).toBeGreaterThan(0.7);
    // Going to bed bleeding does you less good, but it's stopped by the morning.
    const hurt = new Life({ health: 0.4, wounds: 2, hours: 21 });
    hurt.sleep();
    expect(hurt.wounds).toBe(0);
    expect(hurt.health).toBeLessThan(fine.health - 0.2);
    expect(hurt.health).toBeGreaterThan(0.4);
  });

  it('wounds weaken you, but stop by themselves and never leave you where the next bite could kill you', () => {
    const life = new Life({ wounds: 3, food: 1, water: 1 });
    live(life, LIFE.clots * 3 - 0.2);
    expect(life.wounds).toBe(1);
    expect(life.health).toBeGreaterThan(LIFE.lastLegs);
    expect(life.health).toBeCloseTo(LIFE.bleedsDownTo, 1);
    live(life, 0.4);
    expect(life.wounds).toBe(0);
    // And from there you get better.
    const was = life.health;
    live(life, 2);
    expect(life.health).toBeGreaterThan(was);
    // One isn't much to worry about.
    const once = new Life({ wounds: 1 });
    live(once, LIFE.clots + 0.1);
    expect(once.wounds).toBe(0);
    expect(once.health).toBeGreaterThan(0.8);
    // If you were already worse than that, it takes nothing more.
    const bad = new Life({ wounds: 3, health: 0.12 });
    live(bad, 3);
    expect(bad.health).toBeGreaterThanOrEqual(0.12);
    // All at once or a bit at a time, it comes to the same.
    const [all, bits] = [new Life({ wounds: 2 }), new Life({ wounds: 2 })];
    all.pass(4);
    for (let i = 0; i < 40; i++) bits.pass(0.1);
    expect(bits.wounds).toBe(all.wounds);
    expect(bits.health).toBeCloseTo(all.health, 2);
  });

  it('bitten on the first day and never bandaged, you’re well again in a few days if you eat and drink', () => {
    const life = new Life({ wounds: 3, health: 0.5, hours: 14 });
    for (let day = 0; day < 3; day++) {
      live(life, 21 - life.hour);
      for (const verb of ['Eat', 'Drink'] as const) life.use({ verb, food: verb === 'Eat' ? 0.6 : 0, water: verb === 'Drink' ? 0.6 : 0 });
      life.sleep();
      expect(life.wounds).toBe(0);
    }
    expect(life.health).toBeGreaterThan(0.9);
  });

  it('gives you time for one more try, however bad the night was, and says what’s wrong', () => {
    const life = new Life({ health: 0.1, food: 0, water: 0, hours: 21 });
    life.sleep({ food: false, water: false });
    expect(life.dead).toBe(false);
    expect(life.failing).toEqual(['thirst', 'hunger']);
    const dry = new Life({ health: LIFE.wakesWith, water: 0, hours: 31 });
    expect(dry.failing).toEqual(['thirst']);
    const from = dry.hours;
    while (!dry.dead) dry.pass(0.05);
    expect(dry.hours - from).toBeGreaterThan(6.5);
    expect(new Life().failing).toEqual([]);
  });

  it('bandages close wounds one at a time, there and then', () => {
    const life = new Life({ wounds: 3 });
    life.use({ verb: 'Bandage' });
    expect(life.wounds).toBe(2);
    expect(new Life().wants({ verb: 'Bandage' })).toBe(false);
  });

  it('saves and loads exactly, and a damaged save still opens alive', () => {
    const life = new Life({ food: 0.41, water: 0.3, health: 0.2, wounds: 1, clots: 1.25, hours: 50.25 });
    expect(new Life(life.save()).save()).toEqual(life.save());
    expect(new Life({ health: 0 }).dead).toBe(false);
    expect(new Life({ food: NaN, hours: Infinity }).save()).toMatchObject({ food: 1, hours: LIFE.firstHour });
    expect(new Life().save()).toEqual(NEW_BODY);
  });
});

describe('being hurt', () => {
  it('never kills in one go, whatever shape you are in when it is not plain you are nearly dead', () => {
    for (const how of ['bite', 'claw', 'glass'] as const) {
      for (let health = LIFE.lastLegs + 0.001; health <= 1; health += 0.01) {
        const life = new Life({ health });
        life.hurt(how, 0);
        // And another on top of it, before you could do anything about it.
        life.hurt(how, 0);
        expect(life.dead).toBe(false);
      }
    }
  });

  it('takes a few bites from full health, and glass never finishes anyone', () => {
    const rng = makeRng(5);
    const life = new Life();
    let bites = 0;
    while (!life.dead) {
      life.hurt('bite', rng());
      bites++;
      life.pass(3 / LIFE.secondsPerHour);
    }
    expect(bites).toBeGreaterThanOrEqual(4);
    const cut = new Life({ health: 0.1 });
    for (let i = 0; i < 9; i++) cut.hurt('glass', rng());
    expect(cut.dead).toBe(false);
  });
});

describe('the end of a day', () => {
  /** A house with these in it, and you in it at nine in the evening. */
  function evening(things: readonly [TypeKey, number?][], body: Partial<Body> = {}) {
    const store = new ItemStore();
    things.forEach(([type, variation = 0], i) => store.add(type, variation, { place: 'world', at: [i, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false }));
    return { store, life: new Life({ food: 0.45, water: 0.45, hours: 21, ...body }) };
  }
  const words = (night: Night) => night.lines.map(({ text }) => text);

  it('has you eat and drink what there is, and says so', () => {
    const { store, life } = evening([['tin'], ['tin'], ['tin'], ['tin'], ['tin'], ['bottle'], ['bottle'], ['bottle']]);
    const night = spendNight(store, life, 'mattress');
    expect(night.used.length).toBeGreaterThan(1);
    expect(words(night).some((text) => /^Ate (a|two|three) tins? of /.test(text))).toBe(true);
    expect(words(night).some((text) => text.startsWith('Drank '))).toBe(true);
    expect(words(night)).toContain('Slept well enough on the mattress.');
    expect(night.lines.every(({ bad }) => !bad)).toBe(true);
    expect(life.food).toBeGreaterThan(0.45);
    expect(night.after.food).toBe(life.food);
    expect(night.day).toBe(2);
  });

  it('tells you when there was nothing, and it costs you', () => {
    const fed = evening([['tin'], ['tin'], ['bottle'], ['bottle']], { health: 0.6 });
    const bare = evening([['vase']], { health: 0.6 });
    spendNight(fed.store, fed.life, 'bed');
    const night = spendNight(bare.store, bare.life, 'bed');
    expect(words(night)).toEqual(expect.arrayContaining(['Nothing to eat.', 'Nothing to drink.', 'Too hungry and thirsty to sleep.']));
    expect(night.used).toEqual([]);
    expect(bare.life.health).toBeLessThan(fed.life.health - 0.25);
    expect(bare.life.food).toBeLessThan(0.25);
    expect(bare.life.water).toBeLessThan(0.25);
  });

  it('says the cupboard is bare even on a night you can do without', () => {
    const { store, life } = evening([['vase']], { food: 0.9, water: 0.9 });
    const night = spendNight(store, life, 'bed');
    expect(words(night).sort()).toEqual(['Nothing to drink.', 'Nothing to eat.', 'Slept well enough on the bed.']);
    const stocked = evening([['tin'], ['bottle']], { food: 1, water: 1 });
    expect(words(spendNight(stocked.store, stocked.life, 'bed'))).toEqual(['Wasn’t hungry.', 'Slept well enough on the bed.']);
  });

  it('never eats what has gone off, and eats what is about to first', () => {
    const rotten = evening([['fruit', 3], ['bread']]);
    expect(spendNight(rotten.store, rotten.life, 'bed').used).toEqual([]);
    const { store, life } = evening([['tin'], ['fruit', 0]], { food: 0.7 });
    const apple = store.all().find(({ type }) => type === 'fruit')!;
    store.keep(apple.id, 8);
    expect(spendNight(store, life, 'bed').used).toContain(apple.id);
  });

  it('has fresh food go off after so many nights, and says what did', () => {
    const { store } = evening([['fruit', 0]]);
    const [apple] = store.all();
    let nights = 0;
    let said: readonly string[] = [];
    while (useOf(store.get(apple!.id)) && nights < 30) {
      nights++;
      // Not hungry, so that it's left alone.
      const night = spendNight(store, new Life({ food: 1, water: 1, hours: 21 }), 'bed');
      expect(night.used).toEqual([]);
      for (const { id, nights: n } of night.aged) store.keep(id, n);
      for (const { id, variation } of night.turned) store.turn(id, variation);
      said = words(night);
    }
    expect(nights).toBe(typeOf('fruit').variations[0]!.goes!.nights);
    expect(said.some((text) => /gone off/.test(text))).toBe(true);
  });

  it('says it in words, whatever it is', () => {
    for (const type of TYPE_KEYS) {
      const { use, variations } = typeOf(type);
      if (!use || use.verb === 'Bandage') continue;
      variations.forEach(({ off }, variation) => {
        if (off) return;
        for (const n of [1, 2]) expect(serving({ type, variation }, n), `${type} ${variation}`).toMatch(/^[a-z][a-z’ -]+$/);
      });
    }
  });
});
