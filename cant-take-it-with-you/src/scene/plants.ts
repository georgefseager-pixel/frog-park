/** Things that grow: hedges, shrubs, long grass and trees. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, type Material, MathUtils, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { YARD } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { matt } from './kit';
import { spray } from './outdoors';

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

const foliage = (() => {
  let made: MeshStandardMaterial | null = null;
  return () => (made ??= new MeshStandardMaterial({ map: spray(), vertexColors: true, alphaTest: 0.42, roughness: 1 }));
})();

/**
 * A trunk, a few boughs, and a crown made of a few dozen flat sprays of leaves, each facing out its own
 * way, so it's ragged from wherever you look. They're all lit as if they were one round thing.
 */
export function tree(x: number, z: number, tall: number, seed: number, casts = true): Group {
  const group = new Group();
  const rng = makeRng(seed);
  const { ground } = YARD;
  const bark = matt('#5a4a3a');
  const middle = new Vector3(x, ground + tall * 0.64, z);
  const [wide, high] = [tall * between(rng, 0.23, 0.3), tall * 0.32];
  const limb = (from: Vector3, to: Vector3, thick: number, thin: number, sides: number) => {
    const long = from.distanceTo(to);
    const mesh = new Mesh(new CylinderGeometry(thin, thick, long, sides, 1, true), bark);
    mesh.position.copy(from).lerp(to, 0.5);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).divideScalar(long));
    mesh.castShadow = casts;
    group.add(mesh);
  };
  const lean = new Vector3(between(rng, -0.04, 0.04) * tall, tall * 0.5, between(rng, -0.04, 0.04) * tall);
  const foot = new Vector3(x, ground - 0.05, z);
  const fork = foot.clone().add(lean);
  limb(foot, fork, tall * 0.027, tall * 0.016, 8);
  for (let i = 0; i < 4; i++) {
    const way = i * 1.6 + rng();
    limb(fork.clone().lerp(foot, between(rng, 0, 0.3)), middle.clone().add(new Vector3(Math.cos(way) * wide * 0.7, between(rng, -0.1, 0.5) * high, Math.sin(way) * wide * 0.7)), tall * 0.011, tall * 0.004, 5);
  }

  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const colour: number[] = [];
  const index: number[] = [];
  const sprays = 54;
  for (let i = 0; i < sprays; i++) {
    // Evenly all over, from the bottom up.
    const up = 1 - (2 * (i + 0.5)) / sprays;
    const around = i * 2.39996 + rng() * 0.5;
    const flat = Math.sqrt(1 - up * up);
    const way = new Vector3(Math.cos(around) * flat, up, Math.sin(around) * flat);
    const out = between(rng, 0.5, 0.94) * (up < -0.5 ? 0.8 : 1);
    const at = middle.clone().add(new Vector3(way.x * wide * out, way.y * high * out, way.z * wide * out));
    const size = wide * between(rng, 0.34, 0.52);
    const facing = way.clone().add(new Vector3(between(rng, -0.9, 0.9), between(rng, -0.5, 0.6), between(rng, -0.9, 0.9))).normalize();
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), facing).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), rng() * Math.PI * 2));
    const first = position.length / 3;
    const tone = between(rng, 0.78, 1.12);
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      const corner = new Vector3((u - 0.5) * 2 * size, (v - 0.5) * 2 * size, 0).applyQuaternion(turn).add(at);
      position.push(...corner.toArray());
      normal.push(...corner.clone().sub(middle).divide(new Vector3(wide, high, wide)).normalize().toArray());
      uv.push(u, v);
      // Less light gets in lower down.
      const light = tone * MathUtils.lerp(0.62, 1.08, MathUtils.clamp((corner.y - middle.y) / high / 2 + 0.5, 0, 1));
      colour.push(light, light, light * 0.97);
    }
    // Both ways round, and lit the same from either.
    for (const k of [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]) index.push(first + k);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
  geometry.setIndex(index);
  const crown = new Mesh(geometry, foliage());
  crown.castShadow = casts;
  crown.receiveShadow = true;
  group.add(crown);
  return group;
}

/** Trees nobody will ever get near, close enough together that there's no seeing between them for long. */
export function treeline(x0: number, x1: number, z0: number, z1: number, [low, high]: readonly [number, number], rng: Rng): Group {
  const group = new Group();
  // The sun only draws the shadows of what's round the houses.
  for (let x = x0 + rng(); x < x1; x += between(rng, 2.4, 4.2)) group.add(tree(x, between(rng, z0, z1), between(rng, low, high), Math.floor(rng() * 1e6), false));
  return group;
}
