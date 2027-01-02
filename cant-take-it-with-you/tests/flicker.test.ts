import './canvas';
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { solidOf } from '../src/art/shapes';
import { HOME, LUMPS } from '../src/house/plan';
import { restsOf, TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { drawLump } from '../src/scene/lumps';
import { swing, UNITS } from '../src/scene/units';
import { buildVan } from '../src/scene/van';
import { buildHouse } from '../src/scene/house';
import { streetFrom } from '../src/street/street';
import { clashes } from './flicker';

const OPENS = TYPE_KEYS.filter((type) => typeOf(type).drawers);

/** One of each thing to go in, and a sign by the gate. */
const ESTATE = streetFrom(7, 'estate').plan;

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

  it('there are none on the van, shut or open, or in its cab', () => {
    const van = buildVan();
    // One or the other is drawn, and never both.
    van.cab.root.removeFromParent();
    van.swing(0);
    expect(clashes(van.root)).toEqual([]);
    van.swing(1);
    expect(clashes(van.root)).toEqual([]);
    expect(clashes(van.cab.root)).toEqual([]);
  });

  it.each(Object.keys(LUMPS) as (keyof typeof LUMPS)[])('there are none on the %s', (kind) => {
    expect(clashes(drawLump({ kind, x: 0, z: 0, turn: 0, seed: 3 }, new MeshStandardMaterial(), ESTATE))).toEqual([]);
  });

  const PLACES = [[0, 'suburbs'], [7, 'suburbs'], [11, 'suburbs'], [23, 'suburbs'], [42, 'suburbs'], [3, 'highStreet'], [7, 'highStreet'], [12, 'highStreet'], [28, 'highStreet'], [1, 'estate'], [2, 'estate'], [3, 'estate'], [6, 'estate']] as const;
  it.each(PLACES)('there are none in the buildings or out of doors, at home or in street %i of the %s', (seed, region) => {
    const { root, van, dome, doors } = buildHouse(seed ? streetFrom(seed, region).plan : HOME);
    for (const each of [van.root, dome]) each.removeFromParent();
    doors.forEach((door, i) => door.position.set(i * 5, 40, 0));
    // Leaves go through each other all over the place, and it doesn't show.
    const leaves: Mesh[] = [];
    root.traverse((each) => each instanceof Mesh && (each.material as MeshStandardMaterial).alphaTest > 0 && leaves.push(each));
    for (const each of leaves) each.removeFromParent();
    // You can see these from the far end of the street, so they need more between them. Nobody sees what's facing into the ground.
    const found = clashes(root, { same: 0.0012, open: 0.45, pictures: true }).filter(({ at, facing }) => !(facing[1]! < -0.9 && at[1]! < 0));
    expect(found).toEqual([]);
  });
});
