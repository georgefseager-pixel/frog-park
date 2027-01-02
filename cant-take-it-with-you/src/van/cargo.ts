/** How things look packed: furniture on its back if it travels that way, cloth folded, all within its squares. */
import { CylinderGeometry, Group, Mesh, type MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { restingPose, solidOf } from '../art/shapes';
import { footprintOf, packable, restsOf, typeOf } from '../items/catalogue';
import type { Item } from '../items/store';
import { contentsOf } from '../items/vessels';
import { Look } from '../rummage/look';
import { DRAWER, STOW } from '../tuning';

/** Something ready to be packed. Its squares run along x and z from its middle, and its underside is at y = 0. */
export type Cargo = {
  readonly id: string;
  readonly object: Group;
  /** How big it's drawn when it fills its squares, for squares a metre across. */
  readonly fit: number;
  readonly small: boolean;
  /** Small things are drawn this much bigger than life while you pack, so they can be told apart. */
  readonly grow: number;
  /** How tall it stands as it's packed, in metres. */
  readonly high: number;
  free(): void;
};

/** Things lean in from the edges of their squares by this much, in metres. */
const MARGIN = 0.012;

export function cargoFor(item: Pick<Item, 'id' | 'type' | 'variation' | 'level' | 'growing' | 'torn'>, square: number): Cargo {
  const { id, type, variation } = item;
  const object = new Group();
  const { onBack, under } = typeOf(type);
  const footprint = footprintOf(type, false);
  if (packable(type)) {
    const look = new Look(id, type, variation, contentsOf(item), item.torn);
    if (look.body.cloth) look.body.points!.set(look.body.cloth.folded);
    look.sync(null);
    object.add(look.object);
    const { size, cloth, footprint: packed } = typeOf(type);
    const [w, l] = cloth ? [packed.cols * DRAWER.square, packed.rows * DRAWER.square] : [size[0], size[2]];
    const grow = Math.max(1, Math.min(STOW.grow, (footprint.cols * square - MARGIN * 2) / w, (footprint.rows * square - MARGIN * 2) / l));
    return { id, object, fit: 1 / DRAWER.square, small: true, grow, high: 0.1, free: () => look.dispose() };
  }
  const [wide, deep] = [footprint.cols * square - MARGIN * 2, footprint.rows * square - MARGIN * 2];
  if (under) {
    // A rug is rolled up, pattern inwards.
    const { meshes } = solidOf(type, variation, restsOf(type)[0]!.model);
    const { low, high } = restingPose(type, variation, 0);
    const long = Math.min(high.x - low.x, deep);
    const material = (meshes[0]!.material as MeshStandardMaterial).clone();
    const roll = new CylinderGeometry(0.11, 0.11, long, 28, 1);
    roll.rotateX(Math.PI / 2);
    roll.translate(0, 0.11, 0);
    const uv = roll.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.7, uv.getY(i) * long);
    const mesh = new Mesh(roll, material);
    mesh.castShadow = mesh.receiveShadow = true;
    object.add(mesh);
    return { id, object, fit: 1 / square, small: false, grow: 1, high: 0.22, free: () => (roll.dispose(), material.dispose()) };
  }
  const posed = restingPose(type, variation, 0);
  const turn = onBack ? new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2) : new Quaternion();
  const corners = Array.from({ length: 8 }, (_, i) =>
    new Vector3(i & 1 ? posed.high.x : posed.low.x, i & 2 ? posed.high.y : posed.low.y, i & 4 ? posed.high.z : posed.low.z).applyQuaternion(turn),
  );
  const low = corners.reduce((a, b) => a.min(b), new Vector3(Infinity, Infinity, Infinity)).clone();
  const high = corners.reduce((a, b) => a.max(b), new Vector3(-Infinity, -Infinity, -Infinity)).clone();
  const size = high.clone().sub(low);
  const scale = Math.min(1, wide / size.x, deep / size.z);
  const inner = new Group();
  for (const { geometry, material } of solidOf(type, variation, restsOf(type)[0]!.model, contentsOf(item)).meshes) {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    inner.add(mesh);
  }
  inner.quaternion.copy(turn).multiply(posed.turn);
  inner.position.copy(posed.offset).applyQuaternion(turn).sub(new Vector3((low.x + high.x) / 2, low.y, (low.z + high.z) / 2));
  const shrunk = new Group();
  shrunk.scale.setScalar(scale);
  shrunk.add(inner);
  object.add(shrunk);
  return { id, object, fit: 1 / square, small: false, grow: 1, high: size.y * scale, free: () => {} };
}
