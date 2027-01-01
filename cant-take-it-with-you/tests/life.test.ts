import { describe, expect, it } from 'vitest';
import { Life, NEW_BODY } from '../src/life/body';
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
    starving.sleep();
    expect(starving.dead).toBe(false);
    expect(starving.health).toBeLessThanOrEqual(0.1);
    const fine = new Life({ health: 0.4, hours: 21 });
    fine.sleep();
    expect(fine.health).toBeGreaterThan(0.7);
    const hurt = new Life({ health: 0.4, wounds: 2, hours: 21 });
    hurt.sleep();
    expect(hurt.health).toBeLessThan(0.4);
  });

  it('wounds weaken you but never kill, and bandages close them one at a time', () => {
    const life = new Life({ wounds: 3, food: 1, water: 1 });
    live(life, 20);
    expect(life.dead).toBe(false);
    expect(life.health).toBeCloseTo(LIFE.bleedsDownTo, 1);
    life.use({ verb: 'Bandage' });
    expect(life.wounds).toBe(2);
    expect(new Life().wants({ verb: 'Bandage' })).toBe(false);
  });

  it('saves and loads exactly, and a damaged save still opens alive', () => {
    const life = new Life({ food: 0.41, water: 0.3, health: 0.2, wounds: 1, hours: 50.25 });
    expect(new Life(life.save()).save()).toEqual(life.save());
    expect(new Life({ health: 0 }).dead).toBe(false);
    expect(new Life({ food: NaN, hours: Infinity }).save()).toMatchObject({ food: 1, hours: LIFE.firstHour });
    expect(new Life().save()).toEqual(NEW_BODY);
  });
});

describe('being hit', () => {
  it('never kills in one blow, whatever shape you are in when it is not plain you are nearly dead', () => {
    for (let health = LIFE.lastLegs + 0.001; health <= 1; health += 0.01) {
      const life = new Life({ health });
      expect(life.hit(0)).toBe(true);
      expect(life.dead).toBe(false);
    }
  });

  it('takes several hits from full health, and they cannot land all at once', () => {
    const rng = makeRng(5);
    const life = new Life();
    let hits = 0;
    while (!life.dead) {
      // A crowd, all striking at once.
      for (let i = 0; i < 6; i++) if (life.hit(rng())) hits++;
      life.step(LIFE.hitGap + 0.01);
    }
    expect(hits).toBeGreaterThanOrEqual(5);
    const other = new Life();
    other.hit(1);
    expect(other.hit(1)).toBe(false);
  });
});
