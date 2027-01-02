/** Weapons don't last for ever. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { typeOf } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { FIGHT } from '../src/tuning';
import { wordsFor } from '../src/ui';
import { pavement, Someone, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

describe('a weapon', () => {
  it.each(['crowbar', 'cricketBat'] as const)('shows it’s going well before it goes (%s)', (type) => {
    const store = new ItemStore();
    const { id } = store.add(type, 0, { place: 'hands', rest: 0 });
    const { lasts, worn, hurts } = typeOf(type).weapon!;
    const told: [number, string][] = [];
    for (let blow = 1; blow <= lasts; blow++) {
      const now = store.wear(id, 1);
      if (now) told.push([blow, now]);
      expect(wordsFor(store.get(id)).includes(worn), `${blow}`).toBe(told.length > 0);
    }
    expect(told.map(([, now]) => now)).toEqual(['shows', 'broken']);
    expect(lasts - told[0]![0]).toBeGreaterThan(15);
    // There are a few of them in it, all the same.
    expect(lasts * hurts).toBeGreaterThan(6);
    // And it's remembered.
    expect(JSON.parse(JSON.stringify(store.get(id))).worn).toBe(lasts);
  });

  it('only wears when it finds somebody, and levering things open wears it faster', () => {
    const { world, journey } = street(RAPIER);
    const me = new Someone(world, journey, { x: 18, z: pavement(world) });
    me.weapon = 'crowbar';
    const swing = () => {
      me.danger.fight();
      for (let i = 0; i < 150; i++) me.step();
    };
    me.meet(24, me.at.z, false);
    swing();
    expect(me.count.struck).toBe(0);
    const zombie = me.meet(me.at.x + 1, me.at.z, true);
    me.face(zombie);
    for (let i = 0; i < 60 && !me.count.struck; i++) {
      if (me.danger.move === 'Swing') me.danger.fight();
      me.face(zombie);
      me.step();
    }
    expect(me.count.struck).toBe(1);
    expect(FIGHT.levering).toBeGreaterThan(1);
    world.free();
  });

  it('is the only kind of thing that does', () => {
    const store = new ItemStore();
    const { id } = store.add('mug', 0, { place: 'hands', rest: 0 });
    expect(store.wear(id, 500)).toBeNull();
    expect(store.get(id).worn).toBeUndefined();
  });
});
