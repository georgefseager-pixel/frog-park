/** Driving the van: that it goes where it's pointed, stays out of everything, and can always get out again. */
import { describe, expect, it } from 'vitest';
import { houseBlocks, HOME, parkedAt, STREET, vanBlock, type Plan, type VanPose } from '../src/house/plan';
import type { Block } from '../src/player/walk';
import { makeRng } from '../src/rng';
import { opened, streetFrom } from '../src/street/street';
import { apart, Drive, fits } from '../src/van/drive';
import { Lot } from './lot';

const STEP = 1 / 60;
const deepest = (pose: VanPose, blocks: readonly Block[]) => Math.max(0, ...blocks.map((block) => apart(vanBlock(pose), block)?.deep ?? 0));
const solidIn = (plan: Plan) => houseBlocks(plan, false);

describe('the van', () => {
  it('creeps on a little push, goes on a big one, and stops when you let go', () => {
    const van = new Drive({ x: 0, z: 0, yaw: 0 });
    const run = (go: number, seconds: number, turn = 0) => {
      for (let t = 0; t < seconds; t += STEP) van.step(STEP, { go, turn }, []);
    };
    run(0.3, 3);
    expect(van.speed).toBeGreaterThan(0.8);
    expect(van.speed).toBeLessThan(1.8);
    run(1, 4);
    expect(van.speed).toBeGreaterThan(8);
    run(0, 3);
    expect(van.speed).toBe(0);
    expect(Math.abs(van.x)).toBeLessThan(1e-9);
    expect(van.z).toBeLessThan(-20);
    // Braking to a stop isn't the same as asking to go back.
    run(1, 2);
    const at = van.z;
    run(-1, 0.55);
    expect(van.z).toBeLessThan(at);
    run(-1, 3);
    expect(van.speed).toBeCloseTo(-2.6, 1);
  });

  it('turns the way you ask, both ways, forwards and back', () => {
    for (const [go, turn, side] of [[0.4, 1, 1], [0.4, -1, -1], [-0.6, 1, 1], [-0.6, -1, -1]] as const) {
      const van = new Drive({ x: 0, z: 0, yaw: 0 });
      for (let t = 0; t < 2.5; t += STEP) van.step(STEP, { go, turn }, []);
      // Pointing away from you to start with, so right is further along x.
      expect(Math.sign(van.x), `${go} ${turn}`).toBe(side);
    }
    // And it can be turned round in a wide street, but not in one go.
    const van = new Drive({ x: 0, z: 0, yaw: 0 });
    let [low, high] = [0, 0];
    for (let t = 0; t < 20 && van.yaw > -Math.PI; t += STEP) {
      van.step(STEP, { go: 0.4, turn: 1 }, []);
      for (const [x] of vanBlock(van.pose)) [low, high] = [Math.min(low, x), Math.max(high, x)];
    }
    expect(high - low).toBeGreaterThan(8);
    expect(high - low).toBeLessThan(13.5);
  });

  it('never goes through anything, however it’s driven', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const { plan } = streetFrom(seed);
      const blocks = solidIn(plan);
      const van = new Drive(parkedAt(plan));
      expect(fits(van.pose, blocks), `${seed} at the start`).toBe(true);
      const rng = makeRng(seed);
      let pedals = { go: 1, turn: 0 };
      for (let i = 0; i < 3600; i++) {
        if (i % 40 === 0) pedals = { go: rng() < 0.7 ? rng() : -rng(), turn: rng() * 2 - 1 };
        van.step(STEP, pedals, blocks);
        if (i % 10 === 0) expect(deepest(van.pose, blocks), `${seed} at ${i}`).toBeLessThan(0.005);
      }
    }
  });
});

/** Every sort of place there is to be driven in. */
const streets: [string, Plan][] = [['the old street', opened(STREET)], ...Array.from({ length: 12 }, (_, i): [string, Plan] => [`street ${i * 7 + 1}`, streetFrom(i * 7 + 1).plan])];

describe('a street', () => {
  it('can be driven right up to every house, and out again', () => {
    for (const [name, plan] of streets) {
      const lot = new Lot(plan);
      const from = parkedAt(plan);
      for (const { gate } of plan.houses) expect(lot.reaches(from, ({ x }) => Math.abs(x - gate) - 4), `${name} to the house at ${gate.toFixed(1)}`).toBe(true);
      expect(lot.out(from), `${name} has a way out`).toBe(true);
      // Backed up to a house, or nose in.
      for (const { drive } of plan.houses) if (drive) {
        const middle = (drive[0] + drive[1]) / 2;
        expect(lot.reaches(from, ({ x, z }) => Math.abs(x - middle) + Math.max(plan.wall + 1.4 - z, 0) - 0.5), `${name} into the drive at ${drive[0].toFixed(1)}`).toBe(true);
      }
    }
  }, 60000);

  it('never has the van stuck for good, wherever it ends up', () => {
    for (const [name, plan] of streets) {
      const blocks = solidIn(plan);
      const rng = makeRng(name.length * 31 + plan.houses[0]!.gate * 100);
      const lot = new Lot(plan);
      const van = new Drive(parkedAt(plan));
      let pedals = { go: 1, turn: 0 };
      for (let i = 0; i < 3000; i++) {
        if (i % 50 === 0) pedals = { go: rng() < 0.65 ? 0.3 + rng() * 0.7 : -rng(), turn: Math.sign(rng() - 0.5) * rng() };
        van.step(STEP, pedals, blocks);
        if (i % 600 === 599) expect(lot.out(van.pose), `${name}, left at ${JSON.stringify(van.pose)}`).toBe(true);
      }
    }
  }, 60000);
});

it('gets out of the gate at home', () => {
  const van = new Drive(parkedAt(HOME));
  const blocks = solidIn(HOME);
  for (let t = 0; t < 12; t += STEP) van.step(STEP, { go: 0.5, turn: 0 }, blocks);
  expect(van.z).toBeLessThan(HOME.fence!.z0);
});
