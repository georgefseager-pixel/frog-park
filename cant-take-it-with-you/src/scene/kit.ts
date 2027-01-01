/** Shared by everything the house, the street and the van are built from. */
import { BoxGeometry, BufferAttribute, type BufferGeometry, Group, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HEIGHT, type RoomPlan } from '../house/plan';

export type Box = readonly [width: number, height: number, depth: number];
export type Spot = readonly [x: number, y: number, z: number];
type Extent = Pick<RoomPlan, 'x0' | 'x1' | 'z0' | 'z1' | 'y'>;
const ANYWHERE: Extent = { x0: 0, x1: 1, z0: 0, z1: 1 };

/**
 * Lays textures out in metres, so one pattern runs unbroken across every piece
 * of a wall. The second set of UVs covers the whole wall once, for corner shade.
 */
export function mapInMetres(geometry: BufferGeometry, at: Spot, room: Extent = ANYWHERE) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const metres = new Float32Array(position.count * 2);
  const whole = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + at[0];
    const y = position.getY(i) + at[1];
    const z = position.getZ(i) + at[2];
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    const nz = Math.abs(normal.getZ(i));
    const across = (x - room.x0) / (room.x1 - room.x0);
    const along = (z - room.z0) / (room.z1 - room.z0);
    const up = (y - (room.y ?? 0)) / HEIGHT;
    if (ny > nx && ny > nz) {
      metres.set([x, z], i * 2);
      whole.set([across, along], i * 2);
    } else if (nx > nz) {
      metres.set([z, y], i * 2);
      whole.set([along, up], i * 2);
    } else {
      metres.set([x, y], i * 2);
      whole.set([across, up], i * 2);
    }
  }
  geometry.setAttribute('uv', new BufferAttribute(metres, 2));
  geometry.setAttribute('uv1', new BufferAttribute(whole, 2));
}

export function box(size: Box, at: Spot, material: Material, room?: Extent): Mesh {
  const geometry = new BoxGeometry(...size);
  mapInMetres(geometry, at, room);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A flat panel seen from one side only. `facing` is the way it looks. */
export function panel(wide: number, tall: number, at: Spot, facing: 'front' | 'back' | 'left' | 'right' | 'up' | 'down', material: Material): Mesh {
  const geometry = new PlaneGeometry(wide, tall);
  if (facing === 'front') geometry.rotateY(Math.PI);
  else if (facing === 'left') geometry.rotateY(-Math.PI / 2);
  else if (facing === 'right') geometry.rotateY(Math.PI / 2);
  else if (facing === 'up') geometry.rotateX(-Math.PI / 2);
  else if (facing === 'down') geometry.rotateX(Math.PI / 2);
  mapInMetres(geometry, at);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.receiveShadow = true;
  return mesh;
}

/** One of each paint, so that everything in the same paint can be drawn together. */
const paints = new Map<string, MeshStandardMaterial>();
function painted(color: string, roughness: number): MeshStandardMaterial {
  const key = `${color}/${roughness}`;
  const known = paints.get(key) ?? new MeshStandardMaterial({ color, roughness });
  paints.set(key, known);
  return known;
}
export const gloss = (color: string) => painted(color, 0.42);
export const matt = (color: string) => painted(color, 0.95);
export const paintwork = gloss('#dcd7c8');
export const brass = new MeshStandardMaterial({ color: '#8f7a48', roughness: 0.38, metalness: 0.75 });

/** Painted with its own light, so it has to be told when the day gets darker. `paintedLight` finds these. */
export function lit(material: MeshBasicMaterial): MeshBasicMaterial {
  material.userData.day = material.color.clone();
  return material;
}

/** Everything in a group that never moves, as one mesh for each material, so it's quick to draw. */
export function joined(root: Group): Group {
  root.updateMatrixWorld(true);
  const batches = new Map<string, { material: Material; casts: boolean; takes: boolean; parts: BufferGeometry[] }>();
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const material = object.material as Material;
    const geometry = (object.geometry as BufferGeometry).clone().applyMatrix4(object.matrixWorld);
    if (!geometry.index) {
      const count = geometry.getAttribute('position').count;
      geometry.setIndex(Array.from({ length: count }, (_, i) => i));
    }
    const kept = ['position', 'normal', 'uv', 'uv1', ...(material.vertexColors ? ['color'] : [])];
    for (const name of Object.keys(geometry.attributes)) if (!kept.includes(name)) geometry.deleteAttribute(name);
    // Wires and the like have no texture to lay out.
    if (!geometry.getAttribute('uv')) geometry.setAttribute('uv', new BufferAttribute(new Float32Array(geometry.getAttribute('position').count * 2), 2));
    if (!geometry.getAttribute('uv1')) geometry.setAttribute('uv1', geometry.getAttribute('uv').clone());
    const key = `${material.uuid}/${object.castShadow}/${object.receiveShadow}`;
    const batch = batches.get(key) ?? { material, casts: object.castShadow, takes: object.receiveShadow, parts: [] };
    batch.parts.push(geometry);
    batches.set(key, batch);
  });
  const group = new Group();
  for (const { material, casts, takes, parts } of batches.values()) {
    const mesh = new Mesh(mergeGeometries(parts), material);
    mesh.castShadow = casts;
    mesh.receiveShadow = takes && !(material instanceof MeshBasicMaterial);
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    for (const part of parts) part.dispose();
  }
  return group;
}
