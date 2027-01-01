/** Things that grow: hedges, shrubs, long grass and trees. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Euler, Group, type Material, MathUtils, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { YARD, type Extent } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { matt } from './kit';
import { ivyLeaves, spray } from './outdoors';

/**
 * Overgrown, with a ragged top. It's all one piece however long it is, and its bumps and leaves go by where they are in the
 * world, so there's never a join to see, in the middle or where two of them meet. `step` is how finely it's made: coarser for
 * one you'll never get near. With `loop`, it starts again every so many metres, for a picture that goes round and round.
 */
export function hedge(x0: number, x1: number, z0: number, z1: number, height: number, material: Material, { step = 0.13, loop = 0 } = {}): Group {
  const [w, d] = [x1 - x0, z1 - z0];
  const geometry = new BoxGeometry(w, height, d, Math.max(2, Math.round(w / step)), Math.max(2, Math.round(height / step)), Math.max(2, Math.round(d / step)));
  geometry.translate((x0 + x1) / 2, height / 2, (z0 + z1) / 2);
  const p = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  const n = geometry.getAttribute('normal');
  /** As many bumps to the metre as asked for, or as near as comes out even. */
  const k = (often: number) => (loop ? (Math.round((often * loop) / (Math.PI * 2)) * Math.PI * 2) / loop : often);
  const [k0, k1, k2, k3] = [k(3.1), k(11.3), k(0.47), k(1.27)];
  const lump = (x: number, y: number, z: number) => Math.sin(x * k0 + 1) * Math.sin(z * 2.7 + y * 2 + 2) * 0.05 + Math.sin(x * k1 + y * 9) * Math.sin(z * 10.7 + y * 7) * 0.032;
  // Nobody has cut it level for a while, either.
  const rise = (x: number, z: number) => Math.sin(x * k2 + z * 0.47) * 0.055 + Math.sin(x * k3 + z * 1.27 + 2) * 0.04;
  const sums = new Map<string, Vector3>();
  const names: string[] = [];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    names.push(`${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`);
    const up = y / height;
    const swell = lump(x, y, z);
    const out = (at: number, low: number, high: number) => (at < low + 0.01 ? -1 : at > high - 0.01 ? 1 : 0) * (swell - up * up * 0.09);
    p.setXYZ(i, x + out(x, x0, x1), y + up * up * rise(x, z) + (up > 0.99 ? swell * 1.9 : 0), z + out(z, z0, z1));
    const [nx, ny] = [Math.abs(n.getX(i)), Math.abs(n.getY(i))];
    uv.setXY(i, nx > 0.5 ? z : x, ny > 0.5 ? z : y);
  }
  geometry.computeVertexNormals();
  // The sides and the top run into each other, without a hard edge where they meet.
  const own = new Vector3();
  names.forEach((name, i) => (sums.get(name) ?? sums.set(name, new Vector3()).get(name)!).add(own.fromBufferAttribute(n, i)));
  names.forEach((name, i) => n.setXYZ(i, ...own.copy(sums.get(name)!).normalize().toArray()));
  const mesh = new Mesh(geometry, material);
  mesh.position.y = YARD.ground;
  mesh.castShadow = mesh.receiveShadow = true;
  const group = new Group();
  group.add(mesh);
  return group;
}

const climbing = (() => {
  let made: MeshStandardMaterial | null = null;
  return () => (made ??= new MeshStandardMaterial({ map: ivyLeaves(), vertexColors: true, alphaTest: 0.42, roughness: 0.72 }));
})();

/**
 * Ivy, growing up a wall that faces +z, from the ground at `x`. It goes up in stems that wander and fork, with leaves all along
 * them: thickest at the bottom, where it's oldest, and thinning out to single runners. `tall` is the wall, which it may get over.
 */
export function ivy(x: number, z: number, wide: number, high: number, tall: number, rng: Rng): Group {
  const { ground } = YARD;
  const [STEP, edge] = [0.055, 0.1];
  const stems: number[] = [];
  type Shoot = { x: number; y: number; way: number; long: number; thick: number };
  const roots = 3 + Math.round(wide * 2.4);
  const shoots: Shoot[] = Array.from({ length: roots }, (_, i) => {
    const across = ((i + 0.5) / roots - 0.5) * 2;
    return { x: x + across * wide * 0.3 + between(rng, -0.08, 0.08), y: 0, way: across * between(rng, 0.25, 0.75), long: high * between(rng, 0.62, 1.16) * (1 - Math.abs(across) * 0.3), thick: 0.0085 };
  });
  const sprigs: { x: number; y: number; z: number; size: number; age: number; over: boolean }[] = [];
  while (shoots.length) {
    const shoot = shoots.pop()!;
    let { x: at, y, way } = shoot;
    for (let gone = 0; gone < shoot.long; gone += STEP) {
      const done = gone / shoot.long;
      // Up, more or less, and back towards the rest of it if it strays too far.
      way += between(rng, -0.34, 0.34) - way * 0.07 - Math.max(Math.abs(at - x) / (wide * 0.55) - 0.8, 0) * Math.sign(at - x) * 0.5;
      const over = y > tall - 0.02;
      const [nx, ny] = [at + Math.sin(way) * STEP, Math.min(y + Math.cos(way) * STEP, tall + 0.1)];
      const thick = shoot.thick * (1 - done * 0.75);
      if (!over) stems.push(at - thick, y, at + thick, y, nx + thick, ny, nx - thick, ny);
      [at, y] = [nx, ny];
      if (rng() < 0.93 - done * 0.3) {
        const loose = 0.09 * (1 - done * 0.75);
        sprigs.push({ x: at + between(rng, -loose, loose), y: y + between(rng, -loose, loose), z: between(rng, 0.014, 0.03) + (1 - done) * between(rng, 0, 0.055), size: between(rng, 0.1, 0.155) * (1 - done * 0.42), age: 1 - done, over });
      }
      if (rng() < 0.1 * (1 - done) && shoots.length < 60) shoots.push({ x: at, y, way: way + (rng() < 0.5 ? -1 : 1) * between(rng, 0.5, 1.25), long: (shoot.long - gone) * between(rng, 0.3, 0.72), thick: thick * 0.7 });
      // Over the top, and hanging down a bit.
      if (over && rng() < 0.3) break;
    }
  }

  const geometry = new BufferGeometry();
  const [position, normal, uvs, colour, index]: [number[], number[], number[], number[], number[]] = [[], [], [], [], []];
  const [turn, way, corner] = [new Quaternion(), new Euler(), new Vector3()];
  // The oldest first, right against the wall, and the rest over it.
  sprigs.sort((a, b) => a.z - b.z);
  for (const { x: sx, y, z: out, size, age, over } of sprigs) {
    const first = position.length / 3;
    // They hang, tips down and out from the wall, facing the light.
    way.set(between(rng, -0.62, -0.1) - (over ? 0.5 : 0), between(rng, -0.5, 0.5), between(rng, -0.55, 0.55));
    turn.setFromEuler(way);
    const tone = between(rng, 0.66, 1.16) * (1.1 - age * 0.24);
    const fresh = (1 - age) ** 2 * between(rng, 0, 0.5);
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      // Hung from near the top, so that no corner goes into the wall.
      corner.set((u - 0.5) * 2 * size, (v - 0.82) * 2 * size, 0).applyQuaternion(turn);
      position.push(sx + corner.x, ground + Math.max(y + size * 0.5 + corner.y, 0.004), z + out + (over ? edge : 0) + Math.max(corner.z, -0.008));
      const [nx, ny] = [corner.x * 2.4, 0.42 + corner.y * 1.6];
      const long = Math.hypot(nx, ny, 1);
      normal.push(nx / long, ny / long, 1 / long);
      uvs.push(u, v);
      colour.push(tone * (0.94 + fresh * 0.7), tone * (1 + fresh * 0.42), tone * (0.9 + fresh * 0.1));
    }
    for (const k of [0, 1, 2, 0, 2, 3]) index.push(first + k);
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
  geometry.setIndex(index);
  const leaves = new Mesh(geometry, climbing());
  leaves.receiveShadow = true;

  const twigs = new BufferGeometry();
  const flat = Array.from({ length: stems.length / 2 }, (_, i) => [stems[i * 2]!, ground + stems[i * 2 + 1]!, z + 0.006]).flat();
  twigs.setAttribute('position', new BufferAttribute(new Float32Array(flat), 3));
  twigs.setAttribute('normal', new BufferAttribute(new Float32Array(flat.map((_, i) => Number(i % 3 === 2))), 3));
  twigs.setIndex(Array.from({ length: stems.length / 8 }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)).flat());
  const wood = new Mesh(twigs, matt('#574838'));
  wood.receiveShadow = true;
  const group = new Group();
  group.add(leaves, wood);
  return group;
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
export function tufts(rng: Rng, areas: readonly (readonly [x0: number, x1: number, z0: number, z1: number, count: number])[], bare: readonly Extent[] = []): Mesh {
  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  for (const [x0, x1, z0, z1, count] of areas) {
    for (let i = 0; i < count; i++) {
      const [x, z] = [between(rng, x0, x1), between(rng, z0, z1)];
      const tall = between(rng, 0.05, 0.17) * (rng() < 0.1 ? 1.7 : 1);
      const [turn, lean] = [rng() * Math.PI, between(rng, -0.05, 0.05)];
      const [cx, cz] = [Math.cos(turn) * 0.007, Math.sin(turn) * 0.007];
      // Not up through somebody's floor.
      if (bare.some((hole) => x > hole.x0 && x < hole.x1 && z > hole.z0 && z < hole.z1)) continue;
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
