import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { Journey } from '../src/journey';
import { Life } from '../src/life/body';
import { walkTo } from '../src/player/walk';
import { makeRng } from '../src/rng';
import { typeOf } from '../src/items/catalogue';
import { BODY, LIFE, NOISE_METRES, ZOMBIES } from '../src/tuning';
import type { World } from '../src/world/world';
import { Horde, type Seen } from '../src/zombies/horde';
import { awayFrom, Zombie, type Cry } from '../src/zombies/mind';

beforeAll(async () => {
  await RAPIER.init();
});

/** The street house, as you'd find it. */
function street(seed = 7): { world: World; journey: Journey } {
  const journey = Journey.begin(seed);
  journey.leave(journey.arrive(RAPIER));
  return { journey, world: journey.arrive(RAPIER) };
}

const STEP = 1 / 30;
type Log = { strikes: number; cries: Cry[]; thumps: number };

function horde(world: World, seed = 3): { horde: Horde; log: Log } {
  const log: Log = { strikes: 0, cries: [], thumps: 0 };
  return { log, horde: new Horde(world, makeRng(seed), { strike: () => log.strikes++, cry: (_, cry) => log.cries.push(cry), thump: () => log.thumps++ }) };
}

function put(h: Horde, x: number, z: number, yaw = 0): Zombie {
  const zombie = new Zombie({ x, z, yaw }, 0, makeRng(11));
  h.zombies.push(zombie);
  return zombie;
}

/** One that has already seen you. */
function after(h: Horde, x: number, z: number, at: { x: number; z: number }, yaw = 0): Zombie {
  return Object.assign(put(h, x, z, yaw), { alarm: 1, mood: 'chase' as const, goal: at });
}

const you = (x: number, z: number, more: Partial<Seen> = {}): Seen => ({ x, z, dark: false, busy: false, ...more });
const run = (h: Horde, at: Seen, seconds: number, each?: (t: number) => void) => {
  for (let t = 0; t < seconds; t += STEP) {
    h.step(STEP, at);
    h.world.doors.step(STEP, { x: 99, z: 99 }, { x: 0, z: 0 });
    each?.(t);
  }
};
/** On the pavement, with nothing in the way. */
const OUT = { z: -5.6 };

describe('hearing', () => {
  it('reaches exactly as far as the noise carries', () => {
    const { world } = street();
    const { gate } = world.plan;
    for (const metres of Object.values(NOISE_METRES).flatMap((v): number[] => (typeof v === 'number' ? [v] : [v.least, v.most]))) {
      const { horde: h } = horde(world);
      const near = put(h, gate + metres - 0.1, OUT.z);
      const far = put(h, gate + metres + 0.1, OUT.z);
      h.noise({ x: gate, z: OUT.z }, metres);
      expect(near.mood).toBe('startled');
      expect(far.mood).toBe('idle');
    }
    world.free();
  });

  it('does not carry so well through walls and shut doors', () => {
    const { world } = street();
    const door = world.plan.doors.findIndex((each) => each.front);
    const { x, z } = world.plan.doors[door]!;
    const heard = (metres: number, loud: number) => {
      const { horde: h } = horde(world);
      const zombie = put(h, x, z - 1);
      h.noise({ x, z: z - 1 + metres }, loud);
      return zombie.mood === 'startled';
    };
    // Through the shut front door, from the hall.
    expect(world.doors.isOpen(door)).toBe(false);
    expect(heard(3, 4)).toBe(false);
    expect(heard(3, 6)).toBe(true);
    for (let i = 0; i < 90; i++) world.doors.step(1 / 60, { x, z: z - 0.5 }, { x: 0, z: 1.4 });
    expect(world.doors.isOpen(door)).toBe(true);
    expect(heard(3, 4)).toBe(true);
    world.free();
  });

  it('brings one to the noise, which then loses interest', () => {
    const { world } = street();
    const { horde: h } = horde(world);
    const zombie = put(h, world.plan.gate - 6, OUT.z, Math.PI);
    h.noise({ x: world.plan.gate + 1, z: OUT.z }, 12);
    let closest = Infinity;
    run(h, you(99, 99), 14, () => (closest = Math.min(closest, awayFrom(zombie, { x: world.plan.gate + 1, z: OUT.z }))));
    expect(closest).toBeLessThan(1.5);
    run(h, you(99, 99), 14);
    expect(zombie.roused).toBe(false);
    world.free();
  });
});

describe('seeing', () => {
  it('takes a moment, needs you in front of it, and nothing in between', () => {
    const { world } = street();
    const { gate } = world.plan;
    const seen = (from: [number, number, number], at: Seen, seconds = 3) => {
      const { horde: h } = horde(world);
      const zombie = put(h, ...from);
      zombie.time = 99;
      run(h, at, seconds);
      return zombie.hunting;
    };
    // Facing along x, towards you.
    expect(seen([gate - 4, OUT.z, Math.PI / 2], you(gate, OUT.z))).toBe(true);
    expect(seen([gate - 4, OUT.z, Math.PI / 2], you(gate, OUT.z), 0.3)).toBe(false);
    expect(seen([gate - 4, OUT.z, -Math.PI / 2], you(gate, OUT.z))).toBe(false);
    expect(seen([gate - 5, OUT.z, Math.PI / 2], you(gate, OUT.z, { dark: true }))).toBe(false);
    // The front room, from the hall, through a wall.
    expect(seen([-2.4, 2.9, Math.PI / 2], you(0.9, 2.9))).toBe(false);
    world.free();
  });
});

describe('chasing', () => {
  /** You, going one way along the pavement at some speed, with one close behind. */
  function chase(pace: number, seconds: number) {
    const { world } = street();
    const { horde: h, log } = horde(world);
    const zombie = after(h, world.plan.gate - 7, OUT.z, { x: world.plan.gate - 5, z: OUT.z }, Math.PI / 2);
    let x = world.plan.gate - 5.2;
    for (let t = 0; t < seconds; t += STEP) {
      x += pace * STEP;
      h.step(STEP, you(x, OUT.z));
    }
    world.free();
    return { gap: x - zombie.x, strikes: log.strikes };
  }

  it('can be outwalked and outrun with your hands free', () => {
    expect(chase(BODY.walkSpeed, 7).gap).toBeGreaterThan(3);
    expect(chase(BODY.walkSpeed, 7).strikes).toBe(0);
    expect(chase(BODY.runSpeed, 3).gap).toBeGreaterThan(5);
  });

  it('cannot be outrun carrying a sofa', () => {
    const pace = BODY.walkSpeed / (1 + typeOf('sofa').weight / BODY.halvingKilograms);
    expect(pace).toBeLessThan(ZOMBIES.chase);
    expect(chase(pace, 9).strikes).toBeGreaterThan(0);
  });
});

describe('attacking', () => {
  it('always shows first, and misses if you step back', () => {
    const { world } = street();
    const { horde: h, log } = horde(world);
    const { gate } = world.plan;
    const zombie = after(h, gate - 2, OUT.z, { x: gate, z: OUT.z }, Math.PI / 2);
    let shown = 0;
    let least = Infinity;
    for (let t = 0; t < 25; t += STEP) {
      const before = log.strikes;
      h.step(STEP, you(gate, OUT.z));
      if (zombie.mood === 'windup') shown += STEP;
      if (log.strikes > before) least = Math.min(least, shown);
      if (zombie.mood !== 'windup') shown = 0;
    }
    expect(log.strikes).toBeGreaterThan(3);
    expect(least).toBeGreaterThan(ZOMBIES.windUp - 0.1);

    // The same again, backing off at a walk whenever its arms go up.
    const other = horde(world, 4);
    const second = after(other.horde, gate - 6, OUT.z, { x: gate - 4, z: OUT.z }, Math.PI / 2);
    let x = gate - 4;
    for (let t = 0; t < 12; t += STEP) {
      if (second.mood === 'windup') x += BODY.walkSpeed * STEP;
      other.horde.step(STEP, you(x, OUT.z));
    }
    expect(other.log.strikes).toBe(0);
    world.free();
  });

  it('gives a longer warning to anyone with their head in a drawer', () => {
    const { world } = street();
    const { horde: h, log } = horde(world);
    const zombie = put(h, world.plan.gate - 1.5, OUT.z, Math.PI / 2);
    zombie.alarm = 1;
    let shown = 0;
    while (!log.strikes) {
      h.step(STEP, you(world.plan.gate, OUT.z, { busy: true }));
      if (zombie.mood === 'windup') shown += STEP;
    }
    expect(shown).toBeGreaterThan(ZOMBIES.windUpSearching - 0.1);
    world.free();
  });

  it('a whole fight never goes from fine to dead in one hit', () => {
    const { world } = street();
    for (let seed = 1; seed <= 12; seed++) {
      const rng = makeRng(seed);
      const life = new Life({ health: 0.4 + rng() * 0.6 });
      let worst = 0;
      const h = new Horde(world, rng, {
        strike: () => {
          const was = life.health;
          life.hit(rng());
          if (life.dead) expect(was).toBeLessThanOrEqual(LIFE.lastLegs);
          worst = Math.max(worst, was - life.health);
        },
        cry: () => {},
        thump: () => {},
      });
      for (let i = 0; i < 6; i++) after(h, world.plan.gate - 3 + i, OUT.z + (i % 2) * 0.8, { x: world.plan.gate, z: OUT.z });
      let seconds = 0;
      for (; seconds < 120 && !life.dead; seconds += STEP) {
        h.step(STEP, you(world.plan.gate, OUT.z));
        life.step(STEP);
      }
      expect(worst).toBeLessThanOrEqual(LIFE.hit + 1e-6);
      // Standing still among six of them, and there's still time to think better of it.
      expect(seconds).toBeGreaterThan(3);
    }
    world.free();
  });
});

describe('fighting back', () => {
  it('a shove buys a second or two', () => {
    const { world } = street();
    const { horde: h, log } = horde(world);
    const { gate } = world.plan;
    const zombie = put(h, gate - 1.1, OUT.z, Math.PI / 2);
    zombie.alarm = 1;
    h.step(STEP, you(gate, OUT.z));
    // Facing it: looking along -x.
    expect(h.shove({ x: gate, z: OUT.z }, Math.PI / 2)).toBe(1);
    let free = 0;
    while (!log.strikes && free < 9) {
      h.step(STEP, you(gate, OUT.z));
      free += STEP;
    }
    expect(free).toBeGreaterThan(2);
    expect(free).toBeLessThan(6);
    // Not if it's behind you.
    expect(h.shove({ x: gate, z: OUT.z }, -Math.PI / 2)).toBe(0);
    world.free();
  });

  /** Swings at whatever is nearest, as fast as anyone can, standing still. */
  function fight(world: World, count: number, seed: number): Life {
    const rng = makeRng(seed);
    const life = new Life({ health: 1 });
    const h = new Horde(world, rng, { strike: () => void life.hit(rng()), cry: () => {}, thump: () => {} });
    const at = { x: world.plan.gate, z: OUT.z };
    for (let i = 0; i < count; i++) after(h, at.x + Math.cos(i * 2.4) * (2 + i * 0.25), at.z - Math.abs(Math.sin(i * 2.4)) * 2 - 0.4, at);
    let wait = 0;
    for (let t = 0; t < 60 && !life.dead && h.upright.length; t += STEP) {
      h.step(STEP, you(at.x, at.z));
      life.step(STEP);
      if ((wait -= STEP) > 0) continue;
      const nearest = h.upright.sort((a, b) => awayFrom(a, at) - awayFrom(b, at))[0];
      if (!nearest || awayFrom(nearest, at) > ZOMBIES.swingReach - 0.1) continue;
      h.swing(at, Math.atan2(at.x - nearest.x, at.z - nearest.z), typeOf('cricketBat').blows!);
      wait = ZOMBIES.swingEvery;
    }
    return life;
  }

  it('a bat sees off one or two, and fails against a crowd', () => {
    const { world } = street();
    for (let seed = 1; seed <= 4; seed++) {
      expect(fight(world, 1, seed).health).toBeGreaterThan(0.7);
      expect(fight(world, 2, seed).health).toBeGreaterThan(0.4);
      expect(fight(world, 7, seed).dead).toBe(true);
    }
    world.free();
  }, 20000);
});

describe('doors', () => {
  it('an ordinary shut door holds one up for a few seconds, and a locked one for good', () => {
    for (const locked of [false, true]) {
      const { world } = street();
      const front = world.plan.doors.findIndex((door) => door.front);
      const { x, z } = world.plan.doors[front]!;
      if (locked) world.doors.lock(front);
      const { horde: h, log } = horde(world);
      const zombie = put(h, x, z - 2, 0);
      zombie.hear({ x, z: z + 2.2 });
      let opened = Infinity;
      run(h, you(99, 99), 24, (t) => {
        zombie.quiet = 0;
        if (opened === Infinity && world.doors.isOpen(front)) opened = t;
      });
      if (locked) {
        expect(opened).toBe(Infinity);
        // Nowhere to go, so it doesn't stand there knocking on it all day.
        expect(zombie.z).toBeLessThan(z);
      } else {
        expect(log.thumps).toBeGreaterThanOrEqual(ZOMBIES.thumps);
        expect(opened).toBeGreaterThan(4);
        expect(opened).toBeLessThan(13);
      }
      world.free();
    }
  });

  it('keeping quiet behind one often sends them away, and never if you go on making a noise', () => {
    const through = [true, false].map((quiet) => {
      let opened = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const { world } = street();
        const front = world.plan.doors.findIndex((door) => door.front);
        const { x, z } = world.plan.doors[front]!;
        const { horde: h } = horde(world, seed);
        const zombie = Object.assign(new Zombie({ x, z: z - 1.2, yaw: 0 }, 0, makeRng(seed * 31)), { alarm: 1, mood: 'chase' as const, goal: { x, z: z + 1.5 } });
        h.zombies.push(zombie);
        run(h, you(99, 99), 14, () => {
          if (!quiet) zombie.quiet = 0;
        });
        opened += Number(world.doors.isOpen(front));
        world.free();
      }
      return opened;
    });
    expect(through[0]).toBeLessThan(7);
    expect(through[1]).toBe(12);
  }, 30000);

  it('a wardrobe against the door keeps them out', () => {
    const { world } = street();
    const front = world.plan.doors.findIndex((door) => door.front);
    const { x, z } = world.plan.doors[front]!;
    const robe = world.items().find(({ type }) => type === 'wardrobe')!;
    const aim = { eye: new Vector3(x, 1.6, z + 2.4), way: new Vector3(0, -0.45, -1).normalize(), yaw: 0, reach: 3, within: null };
    world.remove(robe.id, { place: 'hands', rest: 0 });
    const spot = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((spin) => world.spotFor(robe, 0, spin, aim)).find((found) => found && found.at.z < z + 0.75)!;
    world.place(robe.id, spot, 0);
    world.settleNow();
    expect(world.doors.shutOnes.find(({ index }) => index === front)!.blocked).toBe(true);
    const { horde: h } = horde(world);
    const zombie = put(h, x, z - 2, 0);
    zombie.hear({ x, z: z + 3.2 });
    run(h, you(99, 99), 30, () => (zombie.quiet = 0));
    expect(world.doors.isOpen(front)).toBe(false);
    expect(zombie.z).toBeLessThan(z);
    world.free();
  });

  it('they find the way to every room from the street', () => {
    const { world } = street();
    for (const i of world.doors.locked) world.doors.force(i, { x: 0, ...OUT });
    for (let i = 0; i < 60; i++) world.doors.step(1 / 60, { x: 0, ...OUT }, { x: 0, z: 0 });
    const { horde: h } = horde(world);
    for (const { x0, x1, z0, z1, name } of world.plan.rooms) {
      expect(h.walkingDistance({ x: world.plan.gate, z: OUT.z }, { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }), name).toBeLessThan(25);
    }
    world.free();
  });
});

describe('the street', () => {
  it('starts with a few about, none of them near you or seeing you, and more with each trip', () => {
    const counts = [1, 9].map((trip) => {
      let total = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const { world, journey } = street(seed);
        const { horde: h, log } = horde(world, seed);
        const at = { x: world.plan.gate, z: -3.4 };
        void journey;
        h.settle(trip, at);
        // At least one in the house, and one you can see outside.
        expect(h.zombies.length).toBeGreaterThan(1);
        expect(h.zombies.some(({ z }) => z < world.plan.outer.z0)).toBe(true);
        for (const zombie of h.zombies) expect(awayFrom(zombie, at)).toBeGreaterThan(3);
        run(h, you(at.x, at.z), 1);
        expect(log.strikes).toBe(0);
        total += h.zombies.length;
        world.free();
      }
      return total;
    });
    expect(counts[1]).toBeGreaterThan(counts[0]!);
  }, 30000);

  it('nobody walks through walls or furniture, or gets stuck in them', () => {
    const { world } = street();
    const { horde: h } = horde(world, 8);
    h.settle(8, { x: world.plan.gate, z: -3.4 });
    const rng = makeRng(2);
    for (let i = 0; i < 20; i++) {
      h.noise({ x: -4 + rng() * 10, z: -4 + rng() * 11 }, 25);
      run(h, you(99, 99), 3);
      for (const zombie of h.upright) {
        if (Math.abs(zombie.x - world.plan.gate) > 15) continue;
        const { x, z } = walkTo(world.ground, zombie.x, zombie.z, zombie.x, zombie.z, 0.1);
        expect(Math.hypot(x - zombie.x, z - zombie.z)).toBeLessThan(0.06);
      }
    }
    world.free();
  }, 30000);

  it('is the same after saving and opening it again', () => {
    const { world } = street();
    const { horde: h } = horde(world);
    h.settle(4, { x: world.plan.gate, z: -3.4 });
    h.noise({ x: world.plan.gate, z: -5 }, 25);
    run(h, you(99, 99), 2);
    h.zombies[0]!.fall({ x: 0, z: 0 });
    const saved = JSON.parse(JSON.stringify(h.save()));
    const again = new Horde(world, makeRng(1), { strike: () => {}, cry: () => {}, thump: () => {} }, saved);
    expect(again.save()).toEqual(saved);
    expect(again.upright.length).toBe(h.upright.length);
    world.free();
  });
});
