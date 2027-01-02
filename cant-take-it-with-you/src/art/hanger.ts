/** What clothes are hung up on: a wire hanger, over a nail. */
import { type BufferGeometry, Mesh, type MeshStandardMaterial } from 'three';
import { type TypeKey, typeOf } from '../items/catalogue';
import { Parts, shiny, tube, type XYZ } from './build';

const made = new Map<boolean, { geometry: BufferGeometry; material: MeshStandardMaterial }>();

/** Its hook comes up from (0, 0), which is the middle of a collar or a waistband, with the wall at z = 0. */
export function hanger(type: TypeKey): Mesh {
  const clips = typeOf(type).wear?.on === 'legs';
  let wire = made.get(clips);
  if (!wire) {
    const steel = shiny('#8d8f93', 0.35, 0.85, 0.8);
    const parts = new Parts();
    const neck = clips ? 0.022 : -0.012;
    const hook: XYZ[] = [[0, neck, 0.012], [0, neck + 0.022, 0.012], [0.001, neck + 0.034, 0.012], [0.012, neck + 0.043, 0.012], [0.017, neck + 0.056, 0.012], [0.008, neck + 0.068, 0.012], [-0.006, neck + 0.067, 0.012], [-0.0125, neck + 0.057, 0.012]];
    parts.add(tube(hook, 0.0013, 40, 6), steel);
    if (clips) {
      parts.add(tube([[-0.1, 0.004, 0.012], [-0.096, 0.02, 0.012], [0, 0.023, 0.012], [0.096, 0.02, 0.012], [0.1, 0.004, 0.012]], 0.0013, 40, 6), steel);
      for (const x of [-0.083, 0.083]) parts.box([0.016, 0.03, 0.012], steel, [x, 0.004, 0.022]);
    } else parts.add(tube([[-0.105, -0.036, 0.008], [-0.05, -0.02, 0.01], [0, -0.01, 0.012], [0.05, -0.02, 0.01], [0.105, -0.036, 0.008]], 0.0013, 40, 6), steel);
    // The nail.
    parts.rod(0.0022, 0.022, steel, [0.0015, neck + 0.0655, 0.011], [Math.PI / 2, 0, 0], 8);
    parts.rod(0.0045, 0.0016, steel, [0.0015, neck + 0.0655, 0.022], [Math.PI / 2, 0, 0], 12);
    const mesh = parts.build().children[0] as Mesh<BufferGeometry, MeshStandardMaterial>;
    made.set(clips, (wire = mesh));
  }
  const mesh = new Mesh(wire.geometry, wire.material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
