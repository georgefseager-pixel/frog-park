import './canvas';
import { Group, Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { solidOf } from '../src/art/shapes';
import { HOME } from '../src/house/plan';
import { restsOf, TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { buildHouse } from '../src/scene/house';
import { swing, UNITS } from '../src/scene/units';
import { streetFrom } from '../src/street/street';
import { clashes } from './flicker';

const OPENS = TYPE_KEYS.filter((type) => typeOf(type).drawers);

describe('surfaces in the same place, which flicker', () => {
  it.each(OPENS)('there are none in a %s, shut, open or pulled out', (type) => {
    const { model, variations } = typeOf(type);
    const unit = UNITS[model]!(variations[0]!.look);
    expect(clashes(unit.group)).toEqual([]);
    swing(unit, 1, unit.leaves.map(() => Infinity));
    expect(clashes(unit.group)).toEqual([]);
    for (const { group, shut } of unit.bays) group.position.z = shut + 0.014;
    expect(clashes(unit.group)).toEqual([]);
    for (const { group, shut, travel } of unit.bays) group.position.z = shut + travel;
    expect(clashes(unit.group)).toEqual([]);
  });

  it('there are none on anything else', () => {
    const wrong = TYPE_KEYS.filter((type) => !typeOf(type).cloth && !OPENS.includes(type)).filter((type) =>
      restsOf(type).some(({ model }) => {
        const group = new Group();
        for (const { geometry, material } of solidOf(type, 0, model).meshes) group.add(new Mesh(geometry, material));
        return clashes(group).length > 0;
      }),
    );
    expect(wrong).toEqual([]);
  });

  it.each([0, 7, 11, 23])('there are none out of the back windows, at home or in street %i', (seed) => {
    expect(clashes(buildHouse(seed ? streetFrom(seed).plan : HOME).backdrops, { pictures: true })).toEqual([]);
  });
});
