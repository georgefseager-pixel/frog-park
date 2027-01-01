import './canvas';
import { describe as group, expect, it } from 'vitest';
import { makeRng } from '../src/rng';
import { Pile, scatter } from '../src/rummage/pile';
import { DRAWER } from '../src/tuning';
import { clashes, heapOf, highest, KINDS, realBody } from './heaps';

const empty = () => new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);

group('hard things in a drawer', () => {
  it.each(KINDS)('never go into each other, or out of the top: %s', (kind) => {
    for (let seed = 1; seed <= 14; seed++) {
      const pile = heapOf(kind, seed);
      expect(pile.overfull, `${kind} ${seed}`).toBe(false);
      expect(highest(pile), `${kind} ${seed}`).toBeLessThan(DRAWER.height);
      expect(clashes(pile), `${kind} ${seed}`).toEqual([]);
    }
  });

  it('move apart when they were saved lying in one another', () => {
    const pile = empty();
    for (const type of ['saucepan', 'saucepan', 'plate', 'plate', 'mug'] as const) pile.add(realBody(type, 0, `${type}-${pile.bodies.length}`, 1));
    pile.settleNow();
    expect(pile.overfull).toBe(false);
    expect(clashes(pile)).toEqual([]);
    // And then they stay where they are.
    const at = pile.bodies.map(({ target }) => ({ ...target }));
    pile.settleNow();
    expect(pile.bodies.map(({ target }) => ({ ...target }))).toEqual(at);
  });

  it('are turned away once there is nowhere left for them', () => {
    const pile = empty();
    const rng = makeRng(3);
    let went = 0;
    for (let i = 0; i < 12; i++) {
      const pan = realBody('saucepan', 0, `saucepan-${i}`, 1);
      Object.assign(pan.target, { x: (rng() - 0.5) * 0.4, z: (rng() - 0.5) * 0.3, angle: rng() * 6 });
      if (!pile.hasRoomFor(pan)) break;
      pile.add(pan);
      pile.settleNow();
      went++;
      expect(pile.overfull).toBe(false);
      expect(clashes(pile)).toEqual([]);
    }
    expect(went).toBeGreaterThan(0);
    expect(went).toBeLessThan(6);
    expect(pile.hasRoomFor(realBody('shirt', 0, 'shirt-1', 1))).toBe(true);
  });

  it('and so are clothes, once no more can be stuffed in', () => {
    const pile = empty();
    const rng = makeRng(5);
    let went = 0;
    for (let i = 0; i < 60; i++) {
      const jumper = realBody('jumper', 0, `jumper-${i}`, i + 1);
      Object.assign(jumper.target, { x: (rng() - 0.5) * 0.4, z: (rng() - 0.5) * 0.3, angle: rng() * 6 });
      if (!pile.hasRoomFor(jumper)) break;
      pile.add(jumper);
      pile.settleNow();
      went++;
    }
    expect(went).toBeGreaterThan(5);
    expect(went).toBeLessThan(25);
  });

  it('stay out of each other while one is pulled out from under the rest', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const pile = empty();
      scatter(pile, (['plate', 'plate', 'plate', 'mug', 'saucepan', 'plate'] as const).map((type, i) => realBody(type, 0, `${type}-${i}`, seed)), makeRng(seed));
      const above = pile.remove(pile.bodies[0]!);
      for (let i = 0; i < 12; i++) {
        pile.tug(above, 0, 0, 0.03, 0.01);
        pile.settle();
        expect(clashes(pile)).toEqual([]);
      }
    }
  });
});

it('leaves no shade behind when the last thing is taken out', () => {
  const pile = empty();
  const bear = realBody('rabbit', 0, 'rabbit-1', 1);
  Object.assign(bear.target, { x: 0, z: 0, angle: 0 });
  pile.add(bear);
  for (let i = 0; i < 30; i++) pile.step(1 / 60);
  expect(pile.light(0, 0, 0)).toBeLessThan(0.7);
  pile.remove(bear);
  let told = 0;
  for (let i = 0; i < 30; i++) if (pile.step(1 / 60)) told = pile.light(0, 0, 0);
  expect(told).toBeGreaterThan(0.95);
});
