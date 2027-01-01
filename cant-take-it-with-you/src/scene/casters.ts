/**
 * What casts the shadows. Drawing them means drawing a whole house again from where the light is, and what shape a wall is
 * has nothing to do with its wallpaper, so everything that stays put is one plain shape for that, or two.
 */
import { BackSide, BufferAttribute, BufferGeometry, DoubleSide, FrontSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, type MeshStandardMaterial, type Object3D, type Side, Vector3 } from 'three';

const plain = new Map<Side, MeshBasicMaterial>();
/** Never seen. `side` is which of its faces stop the light. */
function shade(side: Side): MeshBasicMaterial {
  const made = plain.get(side) ?? new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: side });
  plain.set(side, made);
  return made;
}
/** The far side of something solid, unless it says otherwise. */
const sideOf = ({ side, shadowSide }: MeshStandardMaterial): Side => shadowSide ?? (side === DoubleSide ? DoubleSide : side === BackSide ? FrontSide : BackSide);

/** One shape for all of these, which stop casting shadows themselves. Whatever's in `moving` still does, and so does anything with holes in its paint. */
export function castersOf(roots: readonly Object3D[], moving: readonly Object3D[] = []): Group {
  const found = new Map<Side, Mesh[]>();
  const look = (object: Object3D) => {
    if (moving.includes(object)) return;
    for (const child of [...object.children]) look(child);
    if (!(object instanceof Mesh) || object instanceof InstancedMesh || !object.castShadow) return;
    const material = object.material as MeshStandardMaterial;
    if (material.alphaTest > 0) return;
    const side = sideOf(material);
    found.set(side, [...(found.get(side) ?? []), object]);
  };
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    look(root);
  }
  const group = new Group();
  const at = new Vector3();
  for (const [side, meshes] of found) {
    const count = (each: (geometry: BufferGeometry) => number) => meshes.reduce((sum, { geometry }) => sum + each(geometry), 0);
    const points = new Float32Array(count((geometry) => geometry.getAttribute('position').count) * 3);
    const corners = new Uint32Array(count((geometry) => (geometry.index ?? geometry.getAttribute('position')).count));
    let [point, corner] = [0, 0];
    for (const mesh of meshes) {
      const { geometry, matrixWorld } = mesh;
      const position = geometry.getAttribute('position');
      const first = point / 3;
      for (let i = 0; i < position.count; i++, point += 3) at.fromBufferAttribute(position, i).applyMatrix4(matrixWorld).toArray(points, point);
      const { index } = geometry;
      for (let i = 0; i < (index ?? position).count; i++) corners[corner++] = first + (index ? index.getX(i) : i);
      mesh.castShadow = false;
      // Some of it was only ever there for its shadow.
      if (!(mesh.material as MeshStandardMaterial).colorWrite) {
        mesh.removeFromParent();
        geometry.dispose();
      }
    }
    const made = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(points, 3)).setIndex(new BufferAttribute(corners, 1)), shade(side));
    made.castShadow = true;
    made.matrixAutoUpdate = false;
    group.add(made);
  }
  return group;
}
