import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf, onVan, plotAt, VAN_OUT } from '../src/house/plan';
import { typeOf } from '../src/items/catalogue';
import { pacesWith, walkTo } from '../src/player/walk';
import { makeRng } from '../src/rng';
import { BODY, FIGHT, LIFE, NOISE_METRES, SIEGE, ZOMBIES } from '../src/tuning';
import type { World } from '../src/world/world';
import { Crowd } from '../src/zombies/crowd';
import { Horde, type Seen, type Told } from '../src/zombies/horde';
import { awayFrom, Zombie, type Cry, type Mood } from '../src/zombies/mind';
import { houseIn, NOWHERE, pavement, Someone, STEP, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

type Log = { grabs: number; bites: number; cries: Cry[]; thumps: number };
/** Nobody there but them, and whatever they do is written down. */
function horde(world: World, seed = 3, told: Partial<Told> = {}): { horde: Horde; log: Log } {
  const log: Log = { grabs: 0, bites: 0, cries: [], thumps: 0 };
  const all: Told = { grab: () => ++log.grabs > 0, bite: () => log.bites++, cry: (_, cry) => log.cries.push(cry), thump: () => log.thumps++, ...told };
  return { log, horde: new Horde(world, makeRng(seed), all) };
}

function put(h: Horde, x: number, z: number, yaw = 0, nature = 0.5): Zombie {
  const zombie = new Zombie({ x, z, yaw }, 0, makeRng(11), nature);
  h.zombies.push(zombie);
  return zombie;
}

const is = ({ mood }: Zombie, ...moods: Mood[]) => moods.includes(mood);
const you = (x: number, z: number, more: Partial<Seen> = {}): Seen => ({ x, z, dark: false, busy: false, held: false, ...more });
const nobody = you(NOWHERE.x, NOWHERE.z);
const run = (h: Horde, at: Seen, seconds: number, each?: (t: number) => void) => {
  for (let t = 0; t < seconds; t += STEP) {
    h.step(STEP, at);
    h.world.doors.step(STEP, NOWHERE, { x: 0, z: 0 });
    each?.(t);
  }
};
/** A clear stretch of pavement in the street that's used here, and the open door of a house. */
const X = 18;

describe('hearing', () => {
  it('reaches exactly as far as the noise carries', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    for (const metres of Object.values(NOISE_METRES).flatMap((v): number[] => (typeof v === 'number' ? [v] : 'least' in v ? [v.least, v.most] : [v.idle, v.crawl, v.flatOut]))) {
      const { horde: h } = horde(world);
      const near = put(h, X + metres - 0.1, z);
      const far = put(h, X + metres + 0.1, z);
      // Not past the end of the street, where the barriers are.
      if (X + metres > linesOf(world.plan).right - 1) continue;
      h.noise({ x: X, z }, metres);
      expect(near.mood).toBe('startled');
      expect(far.mood).toBe('idle');
    }
    world.free();
  });

  it('does not carry so well through walls and shut doors', () => {
    const { world } = street(RAPIER);
    const { front, doorstep } = houseIn(world);
    const heard = (metres: number, loud: number) => {
      const { horde: h } = horde(world);
      const zombie = put(h, doorstep.x, doorstep.z);
      h.noise({ x: doorstep.x, z: doorstep.z + metres }, loud);
      return zombie.mood === 'startled';
    };
    // Through the shut front door, from the hall.
    expect(world.doors.isOpen(front)).toBe(false);
    expect(heard(3, 4)).toBe(false);
    expect(heard(3, 7)).toBe(true);
    world.doors.open(front, doorstep);
    for (let i = 0; i < 90; i++) world.doors.step(1 / 60, { x: doorstep.x, z: doorstep.z + 0.5 }, { x: 0, z: 1.4 });
    expect(world.doors.isOpen(front)).toBe(true);
    expect(heard(3, 4)).toBe(true);
    world.free();
  });

  it('brings one to the noise, which then loses interest', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    const { horde: h } = horde(world);
    const zombie = put(h, X - 6, z, Math.PI);
    h.noise({ x: X + 1, z }, 12);
    let closest = Infinity;
    run(h, nobody, 14, () => (closest = Math.min(closest, awayFrom(zombie, { x: X + 1, z }))));
    expect(closest).toBeLessThan(1.5);
    run(h, nobody, 14);
    expect(zombie.roused).toBe(false);
    world.free();
  });
});

describe('seeing', () => {
  it('takes a moment, needs you in front of it, and nothing in between', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    const seen = (from: [number, number, number], at: Seen, seconds = 3) => {
      const { horde: h } = horde(world);
      const zombie = put(h, ...from);
      zombie.time = 99;
      run(h, at, seconds);
      return zombie.hunting;
    };
    // Facing along x, towards you.
    expect(seen([X - 4, z, Math.PI / 2], you(X, z))).toBe(true);
    expect(seen([X - 4, z, Math.PI / 2], you(X, z), 0.2)).toBe(false);
    expect(seen([X - 4, z, -Math.PI / 2], you(X, z))).toBe(false);
    expect(seen([X - 5, z, Math.PI / 2], you(X, z, { dark: true }))).toBe(false);
    // Not with a lantern in your hand.
    expect(seen([X - 5, z, Math.PI / 2], you(X, z, { dark: true, lit: true }))).toBe(true);
    // In the hall, with the front door shut.
    const { doorstep, hall } = houseIn(world);
    expect(seen([doorstep.x, doorstep.z - 1, 0], you(hall.x, hall.z))).toBe(false);
    world.free();
  });

  it('works through a window, and not through curtains', () => {
    const { world } = street(RAPIER);
    const { windows } = houseIn(world);
    const index = windows.find((i) => world.windows.plans[i]!.cover === 'curtains' && world.windows.plans[i]!.out < 0 && world.windows.plans[i]!.along === 'x')!;
    const { x, z } = world.windows.plans[index]!;
    const seen = () => {
      const { horde: h } = horde(world);
      const zombie = put(h, x, z - 1.6);
      zombie.time = 99;
      run(h, you(x, z + 1.5), 3);
      return zombie.hunting;
    };
    for (const drawn of [false, true]) {
      world.windows.draw(index, drawn);
      for (let i = 0; i < 60; i++) world.windows.step(STEP);
      expect(seen()).toBe(!drawn);
    }
    world.free();
  });
});

describe('chasing', () => {
  /** You, going one way along the pavement at some speed, with one close behind. */
  function chase(pace: number, seconds: number, nature = 0.5) {
    const { world, journey } = street(RAPIER);
    const z = pavement(world);
    const me = new Someone(world, journey, { x: 6, z });
    const zombie = me.meet(3.8, z, true, Math.PI / 2, nature);
    let gap = Infinity;
    for (let t = 0; t < seconds && !me.count.grabs; t += STEP) {
      me.step({ x: pace, z: 0 });
      gap = awayFrom(me.at, zombie);
    }
    world.free();
    return { gap, grabs: me.count.grabs };
  }

  it('can be left well behind at a run, and never catches anyone who keeps walking', () => {
    for (const nature of [0, 0.5, 1]) {
      expect(chase(BODY.runSpeed, 4, nature).gap, `${nature}`).toBeGreaterThan(7);
      const walked = chase(BODY.walkSpeed, 18, nature);
      expect(walked, `${nature}`).toMatchObject({ grabs: 0 });
      expect(walked.gap, `${nature}`).toBeGreaterThan(2.4);
    }
    // Even worn out, if you don't stop.
    expect(chase(BODY.walkSpeed * FIGHT.stagger, 12, 1)).toMatchObject({ grabs: 0 });
  });

  it('catches anyone who dawdles, and anyone with something heavy in their arms', () => {
    expect(chase(BODY.walkSpeed * 0.6, 12).grabs).toBe(1);
    for (const type of ['chest', 'television'] as const) {
      const { walk, run } = pacesWith(typeOf(type).weight + 8);
      expect(run, type).toBeLessThan(walk);
      expect(walk, type).toBeLessThan(ZOMBIES.chase);
    }
    expect(chase(pacesWith(typeOf('chest').weight + 8).walk, 14).grabs).toBe(1);
  });

  it('can be got away from with a full suitcase, a box or a chair', () => {
    const packed = { suitcase: 6, cardboardBox: 7, chair: 0 };
    for (const [type, inside] of Object.entries(packed) as [keyof typeof packed, number][]) {
      const { weight, handle } = { handle: false, ...typeOf(type) };
      const { walk, run } = pacesWith(weight + inside, handle);
      expect(walk, type).toBeCloseTo(BODY.walkSpeed, 1);
      expect(run, type).toBeGreaterThan(BODY.walkSpeed * 1.35);
      expect(run, type).toBeLessThan(BODY.runSpeed);
      expect(chase(walk, 12, 1).grabs, type).toBe(0);
    }
  });

  it('is no reason to make furniture heavy at home, where there aren’t any', () => {
    for (const type of ['chest', 'television', 'sofa'] as const) {
      const kilograms = typeOf(type).weight + 8;
      const [out, home] = [pacesWith(kilograms), pacesWith(kilograms, false, true)];
      expect(home.walk, type).toBeGreaterThan(BODY.walkSpeed * 0.85);
      expect(home.run, type).toBeGreaterThan(home.walk);
      expect(home.feels, type).toBeLessThan(out.feels / 3);
    }
  });

  it('can’t be run from for ever', () => {
    expect(1 / FIGHT.run).toBeLessThan(24);
    expect(1 / FIGHT.run).toBeGreaterThan(17);
  });

  it('cannot be outrun carrying a sofa', () => {
    const { walk: pace, run } = pacesWith(typeOf('sofa').weight);
    expect(run).toBeLessThan(pace);
    expect(pace).toBeLessThan(ZOMBIES.chase);
    expect(chase(pace, 9).grabs).toBeGreaterThan(0);
  });
});

describe('attacking', () => {
  it('always shows first, and misses if you get out of the way', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    const { horde: h, log } = horde(world);
    const zombie = Object.assign(put(h, X - 2, z, Math.PI / 2), { alarm: 1, mood: 'chase' as const, goal: { x: X, z } });
    let shown = 0;
    while (!log.grabs) {
      h.step(STEP, you(X, z));
      if (is(zombie, 'coil')) shown += STEP;
    }
    expect(shown).toBeGreaterThan(ZOMBIES.coil * 0.7);

    // The same again, getting out of the way at a run whenever one draws itself back.
    const other = horde(world, 4);
    const second = Object.assign(put(other.horde, X - 4, z, Math.PI / 2), { alarm: 1, mood: 'chase' as const, goal: { x: X - 2, z } });
    let x = X - 2;
    let lunges = 0;
    let was = second.mood as string;
    for (let t = 0; t < 12; t += STEP) {
      if (is(second, 'coil', 'lunge')) x += BODY.runSpeed * STEP;
      if (second.mood !== was && is(second, 'lunge')) lunges++;
      was = second.mood;
      other.horde.step(STEP, you(x, z));
    }
    expect(lunges).toBeGreaterThan(1);
    expect(other.log.grabs).toBe(0);
    world.free();
  });

  it('gives a longer warning to anyone with their head in a drawer', () => {
    const { world, journey } = street(RAPIER);
    const z = pavement(world);
    const me = new Someone(world, journey, { x: X, z });
    const zombie = me.meet(X - 1.5, z, true, Math.PI / 2);
    let shown = 0;
    while (!me.count.grabs) {
      me.step(undefined, true);
      if (zombie.mood === 'coil') shown += STEP;
    }
    expect(me.count.caught).toBe(1);
    expect(shown).toBeGreaterThan(ZOMBIES.coilSearching - 0.1);
    world.free();
  });

  it('gets hold of you, and bites if you let it', () => {
    const { world, journey } = street(RAPIER);
    const z = pavement(world);
    for (const fights of [true, false]) {
      const me = new Someone(world, journey, { x: X, z });
      const zombie = me.meet(X - 1.5, z, true, Math.PI / 2);
      while (!me.danger.grip) me.step();
      const held = { ...me.at };
      const from = me.seconds;
      while (me.danger.grip && !me.count.bites && me.seconds < from + 4) {
        me.step({ x: BODY.runSpeed, z: 0 });
        if (fights) me.struggle();
      }
      // There's no walking out of it.
      expect(awayFrom(me.at, held)).toBeLessThan(0.05);
      expect(me.count.bites).toBe(fights ? 0 : 1);
      if (!fights) continue;
      expect(me.seconds - from).toBeGreaterThan(0.8);
      expect(['stagger', 'floored']).toContain(zombie.mood);
    }
    world.free();
  });

  it('a whole fight never goes from fine to dead in one go', () => {
    const { world, journey } = street(RAPIER);
    const z = pavement(world);
    for (let seed = 1; seed <= 12; seed++) {
      const me = new Someone(world, journey, { x: X, z }, seed, { health: 0.4 + makeRng(seed)() * 0.6 });
      for (let i = 0; i < 6; i++) me.meet(X + (i % 2 ? 1 : -1) * (2 + i * 0.3), z + (i % 3) * 0.5, true);
      let was = me.life.health;
      while (!me.life.dead && me.seconds < 60) {
        me.step();
        if (me.life.dead) expect(was).toBeLessThanOrEqual(LIFE.lastLegs);
        expect(was - me.life.health).toBeLessThanOrEqual(LIFE.bite + 1e-3);
        was = me.life.health;
      }
      // Standing still among six of them, and there's still time to think better of it.
      expect(me.seconds).toBeGreaterThan(2);
    }
    world.free();
  });
});

describe('fighting back', () => {
  it('a shove buys a second or two', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    const { horde: h, log } = horde(world, 5);
    const zombie = Object.assign(put(h, X - 1.1, z, Math.PI / 2), { alarm: 1 });
    h.step(STEP, you(X, z));
    // Facing it: looking along -x.
    expect(h.shove({ x: X, z }, Math.PI / 2)).toEqual([zombie]);
    let free = 0;
    while (!log.grabs && free < 20) {
      h.step(STEP, you(X, z));
      free += STEP;
    }
    expect(free).toBeGreaterThan(1.8);
    // Not if it's behind you.
    Object.assign(zombie, { x: X - 1, mood: 'chase' });
    expect(h.shove({ x: X, z }, -Math.PI / 2)).toEqual([]);
    world.free();
  });

  /** How a fight against so many goes, over and over. */
  function fights(how: 'stand' | 'duel', weapon: 'crowbar' | 'cricketBat' | null, many: number, times = 10) {
    const { world, journey } = street(RAPIER);
    const z = pavement(world);
    const ends = Array.from({ length: times }, (_, seed) => {
      const me = new Someone(world, journey, { x: X, z }, seed + 1);
      me.weapon = weapon;
      for (let i = 0; i < many; i++) me.meet(X + (i % 2 ? 1 : -1) * (2.6 + i * 0.5), z + ((i * 0.37) % 1) - 0.4, true, 0, me.rng());
      me[how](60);
      return { dead: me.life.dead, health: me.life.health, seconds: me.seconds };
    });
    world.free();
    return { lived: ends.filter(({ dead }) => !dead).length, unscathed: ends.filter(({ health }) => health === 1).length, unhurt: ends.filter(({ health }) => health > 0.8).length, last: Math.max(...ends.map(({ seconds }) => seconds)) };
  }

  it('deals with one, if you know what you’re doing', () => {
    for (const weapon of ['crowbar', 'cricketBat'] as const) expect(fights('duel', weapon, 1).unhurt, weapon).toBeGreaterThanOrEqual(9);
    // Hitting out as fast as you can will do it too, mostly, and it costs you.
    const { lived } = fights('stand', 'crowbar', 1);
    expect(lived).toBeGreaterThanOrEqual(6);
  }, 30000);

  it('two at a push, and never by standing there swinging', () => {
    // Out of 40. Over 120 of them it comes to about 35, and 8, and never quite a sure thing.
    const [bar, bat] = [fights('duel', 'crowbar', 2, 20), fights('duel', 'cricketBat', 2, 20)];
    expect(bar.lived + bat.lived).toBeGreaterThanOrEqual(14);
    expect(bar.lived + bat.lived).toBeLessThan(40);
    // And you come out of it knowing you've been in a fight.
    expect(bar.unscathed + bat.unscathed).toBeLessThanOrEqual(16);
    expect(fights('stand', 'crowbar', 2).lived).toBeLessThanOrEqual(3);
  }, 30000);

  it('not a crowd, whatever you’ve got and however good you are', () => {
    for (const weapon of ['crowbar', 'cricketBat', null] as const) {
      const stood = fights('stand', weapon, 5, 6);
      expect(stood.lived, `stand ${weapon}`).toBe(0);
      expect(stood.last, `${weapon}`).toBeLessThan(25);
      // Somebody who never puts a foot wrong gets away with it about one time in fifteen.
      expect(fights('duel', weapon, 5, 6).lived, `duel ${weapon}`).toBeLessThanOrEqual(1);
    }
  }, 60000);

  it('with nothing but your hands and a boot, one if you’re careful, and never two', () => {
    expect(fights('duel', null, 1).lived).toBeGreaterThanOrEqual(8);
    expect(fights('stand', null, 1).unhurt).toBeLessThanOrEqual(6);
    expect(fights('stand', null, 2).lived).toBeLessThanOrEqual(1);
  }, 30000);

  it('can be stomped on once it’s down, and not before', () => {
    const { world, journey } = street(RAPIER);
    const me = new Someone(world, journey, { x: X, z: pavement(world) });
    const zombie = me.meet(X + 0.9, me.at.z, true);
    me.face(zombie);
    me.step();
    expect(me.danger.move).toBe('Shove');
    expect(me.horde.underfoot(me.at, me.yaw)).toEqual([]);
    zombie.floor(me.at, 1);
    me.step();
    expect(me.danger.move).toBe('Stomp');
    // It takes a few, and the wind out of you. Halfway up is too late.
    let stomps = 0;
    for (let t = 0; t < 60 && zombie.alive; t += STEP) {
      const was = zombie.hurt;
      if (zombie.mood === 'rising') {
        expect(me.horde.underfoot(me.at, me.yaw)).toEqual([]);
        zombie.floor(me.at, 0.5);
      }
      if (me.danger.move === 'Stomp') me.danger.fight();
      me.step();
      if (zombie.hurt > was) stomps++;
    }
    expect(zombie.alive).toBe(false);
    expect(stomps).toBeGreaterThanOrEqual(3);
    expect(stomps).toBeLessThanOrEqual(7);
    expect(me.danger.breath.level).toBeLessThan(0.5);
    me.step();
    expect(me.danger.move).toBeNull();

    // Somebody else on their feet comes first, and the boot's still there if you want it.
    const [down, up] = [me.meet(X + 0.8, me.at.z + 0.1), me.meet(X + 1.3, me.at.z - 0.1, true)];
    down.floor(me.at, 0.5);
    me.face(up);
    me.step();
    expect(me.danger.move).toBe('Shove');
    expect(me.danger.other).toBe('Stomp');
    me.weapon = 'crowbar';
    me.step();
    expect(me.danger.move).toBe('Swing');
    expect(me.danger.other).toBe('Shove');
    world.free();
  });

  it('takes it out of you, and hits nothing it should not', () => {
    const { world, journey } = street(RAPIER);
    const me = new Someone(world, journey, { x: X, z: pavement(world) });
    me.weapon = 'crowbar';
    for (let t = 0; t < 12; t += STEP) {
      me.danger.fight();
      me.step();
    }
    expect(me.danger.breath.spent).toBe(true);
    me.wait(8);
    expect(me.danger.breath.level).toBe(1);
    world.free();
  });
});

describe('doors', () => {
  it('a shut one holds for about a minute, a locked one longer, and then it comes down', () => {
    for (const locked of [false, true]) {
      const { world } = street(RAPIER);
      const { front, doorstep, hall } = houseIn(world);
      if (locked) world.doors.lock(front);
      const { horde: h, log } = horde(world);
      const zombie = put(h, doorstep.x, doorstep.z - 1, 0);
      const inside = { x: hall.x, z: hall.z + 0.6 };
      zombie.hear(inside);
      let down = Infinity;
      run(h, nobody, locked ? 105 : 80, (t) => {
        if (down < Infinity) return;
        // Somebody in there won't keep quiet.
        zombie.quiet = 0;
        zombie.goal = inside;
        if (world.doors.isBroken(front)) down = t;
      });
      expect(log.thumps).toBeGreaterThanOrEqual(SIEGE.doors.front);
      expect(down).toBeGreaterThan(locked ? 75 : 55);
      expect(down).toBeLessThan(locked ? 105 : 80);
      world.free();
    }
  }, 30000);

  it('hold up to a crowd for a good while too, as there’s only room for so many at once', () => {
    const { world } = street(RAPIER);
    const inside = world.plan.doors.findIndex(({ kind }, i) => kind === 'inside' && world.doors.isShut(i));
    const at = { x: world.plan.doors[inside]!.x + 1, z: world.plan.doors[inside]!.z + 1 };
    const lasts = (many: number) => {
      const was = world.doors.hurtOf(inside);
      let rounds = 0;
      for (; world.doors.hurtOf(inside) < was + 0.45; rounds++) for (let i = 0; i < many; i++) world.doors.strike(inside, at, many);
      return 2 * rounds * ZOMBIES.thumpEvery;
    };
    const [one, four] = [lasts(1), lasts(4)];
    expect(one).toBeGreaterThan(25);
    expect(four).toBeGreaterThan(13);
    expect(four).toBeLessThan(one);
    world.free();
  });

  it('can be shut on one that’s in the way, by leaning on it and not by pulling', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const { world } = street(RAPIER);
      const index = world.plan.doors.findIndex(({ kind, along }, i) => kind === 'inside' && along === 'x' && world.doors.isShut(i));
      const { x, z } = world.plan.doors[index]!;
      // Opened by somebody, and then left alone.
      world.doors.open(index, { x, z: z - 0.6 });
      for (let t = 0; t < 1; t += STEP) world.doors.step(STEP, { x, z: z - 0.6, y: 0 }, { x: 0, z: 0 });
      expect(world.doors.isOpen(index)).toBe(true);
      const leaf = world.doors.leafSide(index);
      const { horde: h } = horde(world, seed);
      const zombie = put(h, x, z, leaf > 0 ? 0 : Math.PI);
      const pulling = { x, z: z - leaf * 1.1 };
      const pushing = { x, z: z + leaf * 1.1 };
      expect(h.slam(index, pulling, 1)).toBeNull();
      expect(world.doors.canShut(index)).toBe(true);
      expect(h.slam(index, pushing, 1)).toEqual([zombie]);
      world.doors.shut(index);
      run(h, nobody, 1);
      expect(world.doors.isShut(index)).toBe(true);
      expect((zombie.z - z) * leaf).toBeLessThan(-0.25);
      // Three of them are more than anyone can lean on.
      world.doors.open(index, { x, z: z - 0.6 });
      for (let t = 0; t < 1; t += STEP) world.doors.step(STEP, { x, z: z - 0.6, y: 0 }, { x: 0, z: 0 });
      h.zombies.length = 0;
      for (const aside of [-0.2, 0, 0.2]) put(h, x + aside, z, 0);
      expect(h.slam(index, { x, z: z + world.doors.leafSide(index) * 1.1 }, 1)).toBeNull();
      world.free();
    }
  }, 30000);

  it('keeping quiet behind one often sends them away, and never if you go on making a noise', () => {
    const through = [true, false].map((quiet) => {
      let down = 0;
      for (let seed = 1; seed <= 8; seed++) {
        const { world } = street(RAPIER);
        const { front, doorstep, hall } = houseIn(world);
        const { horde: h } = horde(world, seed);
        const zombie = new Zombie({ ...doorstep, yaw: 0 }, 0, makeRng(seed * 31));
        h.zombies.push(zombie);
        zombie.hear(hall);
        run(h, nobody, 80, () => {
          if (quiet || world.doors.isBroken(front)) return;
          zombie.quiet = 0;
          zombie.goal = hall;
        });
        down += Number(world.doors.isBroken(front));
        world.free();
      }
      return down;
    });
    expect(through[0]).toBeLessThanOrEqual(3);
    expect(through[1]).toBe(8);
  }, 60000);

  it('something heavy against the door keeps them out', () => {
    const { world } = street(RAPIER);
    const { front, doorstep, hall } = houseIn(world);
    const { x, z } = world.plan.doors[front]!;
    const robe = world.items().find(({ type, location }) => type === 'wardrobe' && Math.hypot(location.at[0] - x, location.at[2] - z) > 2.4)!;
    const aim = { eye: new Vector3(x, 1.6, z + 2.4), way: new Vector3(0, -0.45, -1).normalize(), yaw: 0, reach: 3, within: null };
    // Whatever's in the hall already is out of the way.
    for (const { id, type, location } of world.items()) {
      if (id !== robe.id && typeOf(type).kind === 'furniture' && Math.hypot(location.at[0] - x, location.at[2] - z) < 2.2) world.remove(id, { place: 'hands', rest: 0 }), world.store.discard(id);
    }
    world.remove(robe.id, { place: 'hands', rest: 0 });
    const spot = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((spin) => world.spotFor(robe, 0, spin, aim)).find((found) => found && found.at.z < z + 0.75)!;
    world.place(robe.id, spot, 0);
    world.settleNow();
    expect(world.doors.shutOnes.find(({ index }) => index === front)!.blocked).toBe(true);
    const { horde: h, log } = horde(world);
    const zombie = put(h, doorstep.x, doorstep.z, 0);
    const inside = { x: hall.x, z: hall.z + 1 };
    // Going nowhere else, whatever that costs it.
    for (let t = 0; t < 70; t += STEP) {
      if (Math.round(t / STEP) % 32 === 0) log.thumps += Number(world.doors.strike(front, doorstep) === 'falls') * 1000;
      zombie.goal = inside;
    }
    expect(log.thumps).toBe(0);
    expect(world.doors.isBroken(front)).toBe(false);
    world.free();
  });

  it('a pair of shoes against the door doesn’t', () => {
    const { world } = street(RAPIER);
    const { front, doorstep } = houseIn(world);
    const { x, z } = world.plan.doors[front]!;
    for (const { id, location } of world.items()) {
      if (Math.hypot(location.at[0] - x, location.at[2] - z) < 2.2) world.remove(id, { place: 'hands', rest: 0 }), world.store.discard(id);
    }
    const shoes = world.store.add('shoes', 0, { place: 'hands', rest: 0 });
    world.toss(shoes.id, new Vector3(x, 0.05, z + 0.3), new Quaternion(), 0, new Vector3());
    world.settleNow();
    expect(world.doors.shutOnes.find(({ index }) => index === front)!.blocked).toBe(false);
    let blows = 0;
    while (world.doors.strike(front, doorstep) !== 'falls' && blows < 99) blows++;
    expect(blows).toBeLessThan(SIEGE.doors.front + 1);
    world.free();
  });

  it('they find the way to every room from the street, for no more than a couple of locked doors and something in the way', () => {
    const { world } = street(RAPIER);
    const { horde: h } = horde(world);
    world.plan.rooms.forEach(({ x0, x1, z0, z1, name }, i) => {
      const house = world.plan.houses.find(({ rooms }) => i >= rooms[0] && i < rooms[1])!;
      expect(h.walkingDistance({ x: house.gate, z: pavement(world) }, { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }), `${name} ${i}`).toBeLessThan(115);
    });
    world.free();
  });
});

describe('the street', () => {
  it('shows whoever’s behind the van in its mirror, and only there', () => {
    const { world } = street(RAPIER);
    const on = { x: 0, z: pavement(world) };
    const { horde: h } = horde(world);
    h.zombies.length = 0;
    const looking = (yaw: number) => {
      const camera = new PerspectiveCamera(50, 1, 0.1, 60);
      camera.position.set(on.x, 1.6, on.z);
      camera.rotation.y = yaw;
      camera.updateMatrixWorld();
      return camera;
    };
    const [ahead, behind] = [put(h, on.x, on.z - 6), put(h, on.x, on.z + 6)];
    const crowd = new Crowd();
    const drawn = () => crowd.root.children.map(({ visible }) => visible);
    const step = (mirror: PerspectiveCamera | null, shown = true) => crowd.step(1 / 60, looking(0), mirror, h, () => shown, () => {}, () => {});
    const reflected = () => {
      let there: boolean[] = [];
      crowd.reflected(() => (there = drawn()));
      return there;
    };
    expect(h.zombies).toEqual([ahead, behind]);
    step(looking(Math.PI));
    expect(drawn()).toEqual([true, false]);
    expect(reflected()).toEqual([true, true]);
    expect(drawn()).toEqual([true, false]);
    // Nobody you couldn't see anyway, such as one in a house, and nobody once you've got out.
    step(looking(Math.PI), false);
    expect(reflected()).toEqual([false, false]);
    step(null);
    expect(reflected()).toEqual([true, false]);
    world.free();
  });

  it('drops anyone the van hits down in front of it, and never has them come up through the floor', () => {
    const { world } = street(RAPIER);
    const { horde: h } = horde(world);
    h.zombies.length = 0;
    const { van } = world;
    const at = onVan(van, 0.3, VAN_OUT.front - 0.3);
    const zombie = put(h, at.x, at.z);
    const camera = new PerspectiveCamera(75, 1, 0.1, 60);
    const eye = onVan(van, 0.35, -2.9);
    camera.position.set(eye.x, 1.6, eye.z);
    camera.rotation.y = van.yaw;
    camera.updateMatrixWorld();
    const crowd = new Crowd();
    const step = (mirror: PerspectiveCamera | null) => crowd.step(1 / 60, camera, mirror, h, () => true, () => {}, () => {});
    step(camera);
    const [figure] = crowd.root.children;
    const high = figure!.position.y;
    // The van's come on over where it was.
    world.rollVan({ ...van, ...onVan(van, 0, -0.9) });
    zombie.floor({ ...eye, y: 0 }, 3);
    let last = high;
    let frames = 0;
    for (; frames < 60 && figure!.visible; frames++) {
      step(camera);
      if (!figure!.visible) break;
      // Down all the way, and in front of it, not inside.
      expect(figure!.position.y).toBeLessThanOrEqual(last + 0.02);
      last = figure!.position.y;
    }
    expect(frames).toBeGreaterThan(10);
    expect(frames).toBeLessThan(30);
    expect(last).toBeLessThan(high - 1);
    // It's lying where it fell, for anyone who gets out to look, and behind the van once that's gone over it.
    step(null);
    expect(figure!.visible).toBe(true);
    expect(figure!.position.y).toBeGreaterThan(high - 0.1);
    world.free();
  });

  it.each(['suburbs', 'highStreet', 'estate'] as const)('starts with more about on each trip in the %s, none of them near you or seeing you, and leaves a new player alone for half a minute', (region) => {
    let noticed = 0;
    const counts = [1, 9].map((trip) => {
      let total = 0;
      for (let seed = 1; seed <= 8; seed++) {
        const { world, journey } = street(RAPIER, seed, 1, region);
        const at = { x: world.plan.van, z: pavement(world) };
        const me = new Someone(world, journey, at, seed);
        me.horde.settle(trip, at);
        const { zombies } = me.horde;
        // Some in the houses, and some you can see outside.
        expect(zombies.length).toBeGreaterThanOrEqual(trip === 1 ? 5 : 8);
        expect(zombies.some(({ x, z }) => world.plan.houses.every(({ outer }) => x < outer.x0 || x > outer.x1 || z < outer.z0))).toBe(true);
        // The ones indoors can be a bit closer, with a wall in between.
        const indoors = ({ x, z }: Zombie) => world.plan.houses.some(({ outer }) => x > outer.x0 && x < outer.x1 && z > outer.z0);
        for (const zombie of zombies) expect(awayFrom(zombie, at)).toBeGreaterThan(indoors(zombie) ? 4 : ZOMBIES.startsAway[trip === 1 ? 0 : 1]! - 0.2);
        total += zombies.length;
        if (trip === 1) {
          const { outer } = world.plan.houses[plotAt(world.plan, at.x)]!;
          expect(zombies.some(({ x, z }) => x > outer.x0 && x < outer.x1 && z > outer.z0 && z < outer.z1)).toBe(false);
          me.wait(30);
          noticed += Number(zombies.some(({ hunting }) => hunting));
          expect(me.count.grabs).toBe(0);
        }
        world.free();
      }
      return total;
    });
    expect(counts[1]).toBeGreaterThan(counts[0]! * 1.5);
    expect(noticed).toBe(0);
  }, 60000);

  it.each(['suburbs', 'highStreet', 'estate'] as const)('has fewer of them in the %s when it’s been left alone, and a lot more when you keep going back', (region) => {
    const counts = [0, 0, 0, 0];
    for (let seed = 1; seed <= 3; seed++) {
      const { world } = street(RAPIER, seed, 1, region);
      for (const mood of [-1, 0, 1, 2] as const) {
        for (let again = 0; again < 3; again++) {
          const { horde: h } = horde(world, seed * 10 + again);
          h.mood = mood;
          h.settle(5, { x: world.plan.van, z: pavement(world) });
          expect(h.zombies.length).toBeLessThanOrEqual(28);
          counts[mood + 1]! += h.zombies.length;
        }
      }
      world.free();
    }
    expect(counts[0]).toBeLessThan(counts[1]! * 0.75);
    expect(counts[2]).toBeGreaterThan(counts[1]! * 1.2);
    expect(counts[3]).toBeGreaterThan(counts[2]! * 1.15);
  }, 60000);

  it('nobody walks through walls or furniture, or gets stuck in them', () => {
    const { world } = street(RAPIER);
    const { horde: h } = horde(world, 8);
    const { left, right } = linesOf(world.plan);
    h.settle(8, { x: world.plan.van, z: pavement(world) });
    const rng = makeRng(2);
    for (let i = 0; i < 20; i++) {
      h.noise({ x: left + 2 + rng() * (right - left - 4), z: -6 + rng() * 18 }, 25);
      run(h, nobody, 3);
      for (const zombie of h.upright) {
        if (zombie.x < left + 1 || zombie.x > right - 1 || zombie.mood === 'clamber') continue;
        const { x, z } = walkTo(world.groundAt(zombie.y), zombie.x, zombie.z, zombie.x, zombie.z, 0.1);
        expect(Math.hypot(x - zombie.x, z - zombie.z)).toBeLessThan(0.06);
      }
    }
    world.free();
  }, 30000);

  it('is the same after saving and opening it again', () => {
    const { world } = street(RAPIER);
    const z = pavement(world);
    const { horde: h } = horde(world);
    h.settle(4, { x: world.plan.van, z });
    h.noise({ x: world.plan.van, z }, 25);
    run(h, nobody, 2);
    h.zombies[0]!.die({ x: 0, z: 0 }, 1);
    h.zombies[1]!.floor({ x: 0, z: 0 }, 1);
    const saved = JSON.parse(JSON.stringify(h.save()));
    const again = new Horde(world, makeRng(1), { grab: () => false, bite: () => {}, cry: () => {}, thump: () => {} }, saved);
    expect(again.save()).toEqual(saved);
    expect(again.upright.length).toBe(h.upright.length);
    world.free();
  });
});

