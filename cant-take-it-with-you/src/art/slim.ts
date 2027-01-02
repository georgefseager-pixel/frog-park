/** Makes shapes take less room. Three.js keeps everything as full decimals, twice over: once here and once on the graphics chip. */
import { BufferAttribute, type BufferGeometry, Mesh, type MeshStandardMaterial, type Object3D } from 'three';

/** Which way each corner faces, to the nearest half a degree, or much finer for what's seen close to. */
function facing(from: BufferAttribute, fine: boolean): BufferAttribute {
  const most = fine ? 32767 : 127;
  const made = fine ? new Int16Array(from.count * 4) : new Int8Array(from.count * 4);
  for (let i = 0; i < from.count; i++) {
    made[i * 4] = Math.round(from.getX(i) * most);
    made[i * 4 + 1] = Math.round(from.getY(i) * most);
    made[i * 4 + 2] = Math.round(from.getZ(i) * most);
  }
  return new BufferAttribute(made, 4, true);
}

const drop = function (this: BufferAttribute) {
  (this as { array: unknown }).array = null;
};

/** Nothing can be joined to it or bent once this has been done, and only where its corners are is kept here. */
export function slim(geometry: BufferGeometry, fine = false): BufferGeometry {
  const normal = geometry.getAttribute('normal');
  if (normal instanceof BufferAttribute && normal.array instanceof Float32Array) geometry.setAttribute('normal', facing(normal, fine));
  for (const name of ['normal', 'uv'] as const) {
    const attribute = geometry.getAttribute(name);
    if (attribute instanceof BufferAttribute) attribute.onUpload(drop);
  }
  return geometry;
}

/** For a place that's been built and won't change: slims everything in it, and lets go of it here once the chip has it. */
export function sendOff(root: Object3D): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const geometry = object.geometry as BufferGeometry;
    if (geometry.userData.sent) return;
    geometry.userData.sent = true;
    // The second way of laying out a picture is only for the shading in the corners of rooms.
    if (!(object.material as MeshStandardMaterial).aoMap) geometry.deleteAttribute('uv1');
    slim(geometry);
    // Whether it's in view is worked out from this, and it can't be later.
    geometry.computeBoundingSphere();
    // What can still be dented has to be kept.
    const keeps = geometry.userData.bends ? ['position', 'normal'] : [];
    for (const name of keeps) (geometry.getAttribute(name) as BufferAttribute).onUpload(() => {});
    const goes = Object.entries(geometry.attributes).flatMap(([name, attribute]) => (keeps.includes(name) ? [] : [attribute]));
    for (const attribute of [...goes, geometry.index]) if (attribute instanceof BufferAttribute) attribute.onUpload(drop);
  });
}
