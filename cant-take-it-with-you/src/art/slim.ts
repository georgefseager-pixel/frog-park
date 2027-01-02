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

/** Everything about a paint that can be a picture. */
export const PICTURES = ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap'] as const;

const drop = function (this: BufferAttribute) {
  (this as { array: unknown }).array = null;
};

/**
 * Keeps each corner once, and says which ones make each triangle. Shapes are joined up from parts with every triangle having
 * corners of its own, which is three or four times as many as there are. Nothing about how it looks changes.
 */
export function shared(geometry: BufferGeometry): BufferGeometry {
  const attributes = Object.entries(geometry.attributes) as [string, BufferAttribute][];
  const { count } = geometry.getAttribute('position');
  if (!count || attributes.some(([, each]) => !(each instanceof BufferAttribute) || !each.array || (each.itemSize * each.array.BYTES_PER_ELEMENT) % 4 || each.array.length !== each.itemSize * count)) return geometry;
  for (const [, { array }] of attributes) if (array instanceof Float32Array) for (let i = 0; i < array.length; i++) array[i]! += 0;
  const words = attributes.map(([, { array, itemSize }]) => ({ of: new Uint32Array(array.buffer, array.byteOffset, array.byteLength / 4), each: (itemSize * array.BYTES_PER_ELEMENT) / 4 }));
  let size = 1024;
  while (size < count * 1.6) size *= 2;
  // Which corner's in each place, counting from one.
  const places = new Int32Array(size);
  const firsts = new Uint32Array(count);
  const now = new Uint32Array(count);
  let kept = 0;
  for (let i = 0; i < count; i++) {
    let hash = 0x811c9dc5;
    for (const { of, each } of words) for (let k = i * each; k < (i + 1) * each; k++) hash = Math.imul(hash ^ of[k]!, 0x01000193) ^ (hash >>> 15);
    let at = (hash ^ (hash >>> 13)) & (size - 1);
    for (;;) {
      const held = places[at]!;
      if (!held) {
        firsts[kept] = i;
        places[at] = ++kept;
        now[i] = kept - 1;
        break;
      }
      const other = firsts[held - 1]!;
      if (words.every(({ of, each }) => same(of, i * each, other * each, each))) {
        now[i] = held - 1;
        break;
      }
      at = (at + 1) & (size - 1);
    }
  }
  const was = geometry.index;
  if (kept === count && was) return geometry;
  for (const [name, { array, itemSize, normalized, onUploadCallback }] of attributes) {
    const made = new (array.constructor as new (length: number) => typeof array)(kept * itemSize);
    for (let i = 0; i < kept; i++) for (let k = 0; k < itemSize; k++) made[i * itemSize + k] = array[firsts[i]! * itemSize + k]!;
    const fewer = new BufferAttribute(made, itemSize, normalized);
    fewer.onUploadCallback = onUploadCallback;
    geometry.setAttribute(name, fewer);
  }
  const corners = was ? was.count : count;
  const index = kept > 65535 ? new Uint32Array(corners) : new Uint16Array(corners);
  for (let i = 0; i < corners; i++) index[i] = now[was ? was.getX(i) : i]!;
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}
function same(words: Uint32Array, a: number, b: number, many: number): boolean {
  for (let k = 0; k < many; k++) if (words[a + k] !== words[b + k]) return false;
  return true;
}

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
    const paint = object.material as MeshStandardMaterial;
    if (!paint.aoMap) geometry.deleteAttribute('uv1');
    // Nor does plain paint need laying out at all.
    if (paint.type === 'MeshStandardMaterial' && paint.vertexColors && PICTURES.every((each) => !paint[each])) geometry.deleteAttribute('uv');
    slim(geometry);
    if (!geometry.userData.bends) shared(geometry);
    // Whether it's in view is worked out from this, and it can't be later.
    geometry.computeBoundingSphere();
    // What can still be dented has to be kept, and a picture that moves along as it goes.
    const keeps = geometry.userData.bends ? ['position', 'normal', ...(geometry.userData.slides ? ['uv'] : [])] : [];
    for (const name of keeps) (geometry.getAttribute(name) as BufferAttribute).onUpload(() => {});
    const goes = Object.entries(geometry.attributes).flatMap(([name, attribute]) => (keeps.includes(name) ? [] : [attribute]));
    for (const attribute of [...goes, geometry.index]) if (attribute instanceof BufferAttribute) attribute.onUpload(drop);
  });
}
