/** Things that grow: hedges, shrubs, long grass and trees. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, type Material, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { YARD } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { matt } from './kit';

/** Overgrown, with a ragged top. `step` is how finely it's made: coarser for one you'll never get near. */
export function hedge(x0: number, x1: number, z0: number, z1: number, height: number, seed: number, material: Material, step = 0.13): Mesh {
  const [w, d] = [x1 - x0, z1 - z0];
  const geometry = new BoxGeometry(w, height, d, Math.max(2, Math.round(w / step)), Math.round(height / step), Math.max(2, Math.round(d / step)));
  const p = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  const n = geometry.getAttribute('normal');
  const lump = (x: number, y: number, z: number) =>
    Math.sin(x * 3.1 + seed) * Math.sin(z * 2.7 + y * 2 + seed * 2) * 0.045 + Math.sin(x * 11.3 + y * 9 + seed) * Math.sin(z * 10.7 + y * 7) * 0.032;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const up = y / height + 0.5;
    const swell = lump(x, y, z);
    p.setXYZ(i, x + Math.sign(x) * (Math.abs(x) > w / 2 - 0.01 ? swell - up * 0.05 : 0), y + (up > 0.99 ? swell * 2.4 : 0), z + Math.sign(z) * (Math.abs(z) > d / 2 - 0.01 ? swell - up * 0.05 : 0));
    const [nx, ny] = [Math.abs(n.getX(i)), Math.abs(n.getY(i))];
    uv.setXY(i, nx > 0.5 ? z : x, ny > 0.5 ? z : y);
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.position.set((x0 + x1) / 2, YARD.ground + height / 2, (z0 + z1) / 2);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A bush in a flower bed, roundish. */
export function shrub(x: number, z: number, wide: number, tall: number, seed: number, material: Material): Mesh {
  const geometry = new SphereGeometry(1, 14, 10);
  const p = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
    const swell = 1 + Math.sin(a * 5 + seed) * Math.sin(b * 4.4 + seed * 2) * 0.14 + Math.sin(c * 9 + seed) * Math.sin(a * 11 + b * 8) * 0.1;
    p.setXYZ(i, a * wide * swell, Math.max(b * swell, -0.7) * tall * 0.55, c * wide * swell);
    uv.setXY(i, uv.getX(i) * wide * 6, uv.getY(i) * tall * 2);
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, YARD.ground + tall * 0.36, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Long grass, a few weeks past needing a cut. */
export function tufts(rng: Rng, areas: readonly (readonly [x0: number, x1: number, z0: number, z1: number, count: number])[]): Mesh {
  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  for (const [x0, x1, z0, z1, count] of areas) {
    for (let i = 0; i < count; i++) {
      const [x, z] = [between(rng, x0, x1), between(rng, z0, z1)];
      const tall = between(rng, 0.05, 0.17) * (rng() < 0.1 ? 1.7 : 1);
      const [turn, lean] = [rng() * Math.PI, between(rng, -0.05, 0.05)];
      const [cx, cz] = [Math.cos(turn) * 0.007, Math.sin(turn) * 0.007];
      const y = YARD.ground;
      position.push(x - cx, y, z - cz, x + cx, y, z + cz, x + lean, y + tall, z + lean * 0.6);
      const light = between(rng, 0.55, 1.1);
      for (let k = 0; k < 3; k++) {
        normal.push(0, 1, 0);
        const tip = k === 2 ? 1.25 : 0.62;
        colour.push(0.3 * light * tip, 0.3 * light * tip, 0.125 * light * tip);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
  // Both ways round, and lit like the ground from either, or half of them would be black.
  const count = position.length / 3;
  geometry.setIndex(Array.from({ length: count * 2 }, (_, i) => (i < count ? i : count - 1 - (i - count))));
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  mesh.receiveShadow = true;
  return mesh;
}

/** Over the top of a fence: a trunk, and a lot of leaves that want cutting back. */
export function tree(x: number, z: number, tall: number, seed: number, green: Material): Group {
  const group = new Group();
  const rng = makeRng(seed);
  const trunk = new Mesh(new CylinderGeometry(0.07, 0.15, tall * 0.7, 9), matt('#5a4a3a'));
  trunk.position.set(x, YARD.ground + tall * 0.35, z);
  trunk.castShadow = true;
  group.add(trunk);
  for (let i = 0; i < 6; i++) {
    const size = between(rng, 0.7, 1.2) * tall * 0.24;
    const blob = shrub(x + between(rng, -0.24, 0.24) * tall, z + between(rng, -0.24, 0.24) * tall, size, size * 1.7, rng() * 9, green);
    blob.position.y = YARD.ground + tall * between(rng, 0.58, 0.92);
    group.add(blob);
  }
  return group;
}
