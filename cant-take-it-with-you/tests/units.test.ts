import './canvas';
import { Box3, type Mesh, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { swing, UNITS } from '../src/scene/units';

const OPENS = TYPE_KEYS.filter((type) => typeOf(type).drawers);

/** Every piece of something, as boxes, pulled in by a hair so that touching doesn't count. */
function pieces(root: Object3D): Box3[] {
  root.updateWorldMatrix(true, true);
  const out: Box3[] = [];
  root.traverse((object) => {
    if ((object as Mesh).isMesh) out.push(new Box3().setFromObject(object, true).expandByScalar(-0.0005));
  });
  return out;
}

describe('things that open', () => {
  it.each(OPENS)('nothing in a %s comes out through its doors', (type) => {
    const { model, variations } = typeOf(type);
    const unit = UNITS[model]!(variations[0]!.look);
    // Stood in a corner, so the doors only go as far as a right angle.
    swing(unit, 1, unit.leaves.map(({ axis }) => (axis === 'y' ? Math.PI / 2 : Infinity)));
    const doors = unit.leaves.filter(({ axis }) => axis === 'y').flatMap(({ pivot }) => pieces(pivot));
    for (const { group, shut, travel } of unit.bays) {
      for (const share of [0.25, 0.5, 0.75, 1]) {
        group.position.z = shut + travel * share;
        if (travel) for (const piece of pieces(group)) expect(doors.some((door) => door.intersectsBox(piece))).toBe(false);
      }
      group.position.z = shut;
    }
  });
});
