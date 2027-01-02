/**
 * Every plain colour there is, in two paints: one that shines and one that doesn't. What colour something is, and how rough and how
 * metal, goes on the shape itself, so all the plain parts of a thing can be drawn as one.
 */
import { BufferAttribute, BufferGeometry, FrontSide, MeshStandardMaterial, ShaderChunk } from 'three';
import { isReflecting, shines } from './build';

type Part = { readonly geometry: BufferGeometry; readonly material: MeshStandardMaterial };

const fresh = new MeshStandardMaterial();
const PICTURES = ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap'] as const;
/** Nothing but a colour. */
export function isPlain(material: MeshStandardMaterial): boolean {
  return (
    material.type === 'MeshStandardMaterial' &&
    PICTURES.every((each) => !material[each]) &&
    (!material.envMap || isReflecting(material)) &&
    (material.emissiveIntensity === 0 || material.emissive.getHex() === 0) &&
    !material.transparent &&
    material.opacity === 1 &&
    !material.alphaTest &&
    !material.vertexColors &&
    !material.flatShading &&
    !material.wireframe &&
    !material.polygonOffset &&
    material.depthWrite &&
    material.depthTest &&
    material.colorWrite &&
    material.visible &&
    material.side === FrontSide &&
    material.onBeforeCompile === fresh.onBeforeCompile
  );
}

/** The most anything shines, so that it can be kept in a byte. */
const MOST = 2;
function paint(shiny: boolean): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ vertexColors: true });
  if (shiny) shines(material, 1);
  material.onBeforeCompile = (shader) => {
    const swap = (from: string, to: string) => (shader.fragmentShader = shader.fragmentShader.replace(from, to));
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 finish;\nvarying vec3 vFinish;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish.xyz;');
    swap('#include <common>', '#include <common>\nvarying vec3 vFinish;');
    swap('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;');
    swap('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;');
    swap('#include <envmap_physical_pars_fragment>', ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapIntensity', `(envMapIntensity * vFinish.z * ${MOST.toFixed(1)})`));
  };
  material.customProgramCacheKey = () => 'finish';
  return material;
}
let paints: { readonly dull: MeshStandardMaterial; readonly shiny: MeshStandardMaterial } | null = null;

/** Several shapes as one, each keeping its own colour. */
function together(parts: readonly Part[]): BufferGeometry {
  const many = parts.reduce((sum, { geometry }) => sum + geometry.getAttribute('position').count, 0);
  const position = new Float32Array(many * 3);
  const normal = new Int16Array(many * 4);
  const color = new Uint16Array(many * 4);
  const finish = new Uint8Array(many * 4);
  const index: number[] | null = parts.some(({ geometry }) => geometry.index) ? [] : null;
  let at = 0;
  for (const { geometry, material } of parts) {
    const from = geometry.getAttribute('position');
    const facing = geometry.getAttribute('normal');
    const { count } = from;
    position.set(from.array as Float32Array, at * 3);
    const { r, g, b } = material.color;
    const paint = [r, g, b].map((v) => Math.round(Math.min(v, 1) * 65535));
    const how = [material.roughness, material.metalness, material.envMap ? (material.userData.shine as number) / MOST : 0].map((v) => Math.round(Math.min(v, 1) * 255));
    for (let i = 0; i < count; i++) {
      const to = (at + i) * 4;
      normal[to] = Math.round(facing.getX(i) * 32767);
      normal[to + 1] = Math.round(facing.getY(i) * 32767);
      normal[to + 2] = Math.round(facing.getZ(i) * 32767);
      color.set(paint, to);
      color[to + 3] = 65535;
      finish.set(how, to);
    }
    const corners = geometry.index;
    if (index) for (let i = 0; i < (corners ?? from).count; i++) index.push(at + (corners ? corners.getX(i) : i));
    at += count;
  }
  const made = new BufferGeometry();
  made.setAttribute('position', new BufferAttribute(position, 3));
  made.setAttribute('normal', new BufferAttribute(normal, 4, true));
  made.setAttribute('color', new BufferAttribute(color, 4, true));
  made.setAttribute('finish', new BufferAttribute(finish, 4, true));
  if (index) made.setIndex(index);
  for (const each of Object.values(made.attributes)) (each as BufferAttribute).onUpload(drop);
  made.computeBoundingSphere();
  return made;
}
const drop = function (this: BufferAttribute) {
  (this as { array: unknown }).array = null;
};

/** The same thing in as few pieces as it can be: the dull parts, the shiny parts, and whatever has a picture on it. `own` are shapes made only for this. */
export function inFewPieces(parts: readonly Part[]): { readonly pieces: readonly Part[]; readonly own: readonly BufferGeometry[] } {
  const plain = parts.filter(({ material }) => isPlain(material));
  if (plain.length < 2) return { pieces: parts, own: [] };
  paints ??= { dull: paint(false), shiny: paint(true) };
  const pieces = parts.filter((part) => !plain.includes(part));
  const own: BufferGeometry[] = [];
  for (const shiny of [false, true]) {
    const some = plain.filter(({ material }) => !!material.envMap === shiny);
    if (!some.length) continue;
    const geometry = together(some);
    own.push(geometry);
    pieces.push({ geometry, material: shiny ? paints.shiny : paints.dull });
  }
  return { pieces, own };
}
