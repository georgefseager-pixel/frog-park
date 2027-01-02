/** Shared by everything the house, the street and the van are built from. */
import { BoxGeometry, BufferAttribute, BufferGeometry, type Color, Group, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { highOf, upright, type RoomPlan, type Side } from '../house/plan';

export type Box = readonly [width: number, height: number, depth: number];
export type Spot = readonly [x: number, y: number, z: number];
type Extent = Pick<RoomPlan, 'x0' | 'x1' | 'z0' | 'z1' | 'y' | 'high'>;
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
    const up = (y - (room.y ?? 0)) / highOf(room);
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

/** Casts a shadow and can't be seen. Boards a hair apart would otherwise throw broken lines of shade on each other. */
export const shadeOnly = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export type Hole = { readonly from: number; readonly to: number; readonly low: number; readonly high: number };

/**
 * A wall with holes in it, all in one piece. Made of separate ones, hairline gaps show where a corner of one comes halfway
 * along another. `side` is which side of the room it's on, `line` is the face of it, and it goes back `thick` from there. With
 * no thickness it's only a face, the outside of a wall, looking the other way.
 */
export function wall(side: Side, line: number, thick: number, { from, to, low, high }: Hole, holes: readonly Hole[], material: Material, room?: Extent): Mesh {
  const along = upright(side);
  const inwards = (side === 'front' || side === 'left' ? 1 : -1) * (thick ? 1 : -1);
  const breaks = (ends: number[], lowest: number, highest: number) => [...new Set(ends.filter((n) => n > lowest && n < highest).concat(lowest, highest))].sort((a, b) => a - b);
  const us = breaks(holes.flatMap((hole) => [hole.from, hole.to]), from, to);
  const vs = breaks(holes.flatMap((hole) => [hole.low, hole.high]), low, high);
  const open = (i: number, j: number) => {
    if (i < 0 || j < 0 || i > us.length - 2 || j > vs.length - 2) return true;
    const [u, v] = [(us[i]! + us[i + 1]!) / 2, (vs[j]! + vs[j + 1]!) / 2];
    return holes.some((hole) => u > hole.from && u < hole.to && v > hole.low && v < hole.high);
  };
  const [position, normal, index]: [number[], number[], number[]] = [[], [], []];
  const back = line - inwards * thick;
  /** Four corners, each so far along, up and through, and which of those it faces along. */
  const face = (corners: readonly (readonly [u: number, v: number, w: number])[], [nu, nv, nw]: readonly [number, number, number]) => {
    const first = position.length / 3;
    const placed = corners.map(([u, v, w]) => (along ? [w, v, u] : [u, v, w]));
    const looks = along ? [nw, nv, nu] : [nu, nv, nw];
    const [a, b, c] = placed as [number[], number[], number[]];
    const [p, q] = [b.map((n, k) => n - a[k]!), c.map((n, k) => n - a[k]!)] as [number[], number[]];
    const turned = (p[1]! * q[2]! - p[2]! * q[1]!) * looks[0]! + (p[2]! * q[0]! - p[0]! * q[2]!) * looks[1]! + (p[0]! * q[1]! - p[1]! * q[0]!) * looks[2]!;
    for (const each of placed) {
      position.push(...each);
      normal.push(...looks);
    }
    for (const k of turned > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) index.push(first + k);
  };
  for (let i = 0; i < us.length - 1; i++) {
    for (let j = 0; j < vs.length - 1; j++) {
      if (open(i, j)) continue;
      const [[u0, u1], [v0, v1]] = [[us[i]!, us[i + 1]!], [vs[j]!, vs[j + 1]!]];
      const flat = (w: number) => [[u0, v0, w], [u1, v0, w], [u1, v1, w], [u0, v1, w]] as const;
      face(flat(line), [0, 0, inwards]);
      if (!thick) continue;
      face(flat(back), [0, 0, -inwards]);
      if (open(i - 1, j)) face([[u0, v0, line], [u0, v1, line], [u0, v1, back], [u0, v0, back]], [-1, 0, 0]);
      if (open(i + 1, j)) face([[u1, v0, line], [u1, v1, line], [u1, v1, back], [u1, v0, back]], [1, 0, 0]);
      if (open(i, j - 1)) face([[u0, v0, line], [u1, v0, line], [u1, v0, back], [u0, v0, back]], [0, -1, 0]);
      if (open(i, j + 1)) face([[u0, v1, line], [u1, v1, line], [u1, v1, back], [u0, v1, back]], [0, 1, 0]);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  mapInMetres(geometry, [0, 0, 0], room);
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** One of each paint, so that everything in the same paint can be drawn together. */
const paints = new Map<string, MeshStandardMaterial>();
const nameOf = (color: string, roughness: number) => `${color.toLowerCase()}/${roughness}`;
function painted(color: string, roughness: number): MeshStandardMaterial {
  const key = nameOf(color, roughness);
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

/** Every colour of the same kind of paint can be drawn together too, with the colour on the shape itself. */
const mixed = new Map<number, MeshStandardMaterial>();
function mixedPaint(roughness: number): MeshStandardMaterial {
  const known = mixed.get(roughness) ?? new MeshStandardMaterial({ roughness, vertexColors: true });
  mixed.set(roughness, known);
  return known;
}
/** Puts a colour on a shape, for a paint that takes it from there. */
export function coloured(geometry: BufferGeometry, { r, g, b }: Color): void {
  const { count } = geometry.getAttribute('position');
  const made = new Uint16Array(count * 4);
  for (let i = 0; i < count; i++) made.set([r * 65535, g * 65535, b * 65535, 65535], i * 4);
  geometry.setAttribute('color', new BufferAttribute(made, 4, true));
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
    const plain = material instanceof MeshStandardMaterial && paints.get(nameOf(`#${material.color.getHexString()}`, material.roughness)) === material ? material : null;
    if (plain) coloured(geometry, plain.color);
    const paint = plain ? mixedPaint(plain.roughness) : material;
    const key = `${paint.uuid}/${object.castShadow}/${object.receiveShadow}`;
    const batch = batches.get(key) ?? { material: paint, casts: object.castShadow, takes: object.receiveShadow, parts: [] };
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
