/** Outside: the front garden, the pavement, the road, and the other houses. */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  type Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { wood } from '../art/surfaces';
import { gardenOf, HEIGHT, linesOf, YARD, type Plan, type Side } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { SUN } from './daylight';
import { box, brass, gloss, joined, matt, paintwork, panel, type Spot } from './kit';
import { brick, facade, grass, leaves, pane, roofTiles, sky, slabs, tarmac } from './outdoors';
import { garden, MEADOW, meadow } from './textures';

const textured = (map: MeshStandardMaterial['map'], roughness = 0.95) => new MeshStandardMaterial({ map, roughness });

/** Hipped roof on a house of this size, with its gutters. `y` is the top of the walls. */
export function roof(x0: number, x1: number, z0: number, z1: number, y: number, material: Material): Group {
  const group = new Group();
  const over = 0.36;
  const [a, b, c, d] = [x0 - over, x1 + over, z0 - over, z1 + over];
  const run = (d - c) / 2;
  const rise = run * 0.6;
  const middle = (c + d) / 2;
  const [r0, r1] = [Math.min(a + run, (a + b) / 2), Math.max(b - run, (a + b) / 2)];
  const top = y + 0.12 + rise;
  const eaves = y + 0.12;
  const slope = Math.hypot(run, rise);
  const face = (corners: Spot[], uvs: [number, number][]) => {
    const geometry = new BufferGeometry();
    const order = corners.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(order.flatMap((i) => [...corners[i]!])), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(order.flatMap((i) => uvs[i]!)), 2));
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  face([[b, eaves, c], [a, eaves, c], [r0, top, middle], [r1, top, middle]], [[b, 0], [a, 0], [r0, slope], [r1, slope]]);
  face([[a, eaves, d], [b, eaves, d], [r1, top, middle], [r0, top, middle]], [[a, 0], [b, 0], [r1, slope], [r0, slope]]);
  face([[a, eaves, c], [a, eaves, d], [r0, top, middle]], [[c, 0], [d, 0], [middle, slope]]);
  face([[b, eaves, d], [b, eaves, c], [r1, top, middle]], [[d, 0], [c, 0], [middle, slope]]);
  // Fascia, soffit and gutter along the front and back; the sides are barely seen.
  for (const [z, way] of [[c, 1], [d, -1]] as const) {
    group.add(box([b - a, 0.17, 0.03], [(a + b) / 2, y + 0.04, z + way * 0.02], paintwork));
    group.add(box([b - a, 0.02, over], [(a + b) / 2, y - 0.035, z + (way * over) / 2], paintwork));
    group.add(box([b - a + 0.04, 0.07, 0.1], [(a + b) / 2, y + 0.07, z - way * 0.045], gloss('#4a4742')));
  }
  for (const [x, way] of [[a, 1], [b, -1]] as const) group.add(box([0.03, 0.17, d - c], [x + way * 0.02, y + 0.04, middle], paintwork));
  return group;
}

function chimney(x: number, y: number, z: number, material: Material): Group {
  const group = new Group();
  group.add(box([0.72, 1.5, 0.5], [x, y, z], material), box([0.8, 0.09, 0.58], [x, y + 0.78, z], matt('#8d8674')));
  for (const side of [-1, 1]) {
    const pot = new Mesh(new CylinderGeometry(0.1, 0.12, 0.34, 12), matt('#94634a'));
    pot.position.set(x + side * 0.18, y + 0.98, z);
    group.add(pot);
  }
  return group;
}

/** Somebody else's bungalow, for looking at. `towards` is which way its front faces. */
function neighbour(x: number, front: number, towards: 1 | -1, kind: string, seed: number, tiles: Material): Group {
  const group = new Group();
  const [wide, deep, tall] = [10.6, 8, 2.72];
  const y = YARD.ground;
  const z = front - (towards * deep) / 2;
  const wall = textured(brick(kind));
  const face = new Mesh(new PlaneGeometry(wide, tall), textured(facade(kind, seed)));
  if (towards < 0) face.rotation.y = Math.PI;
  face.position.set(x, y + tall / 2, front);
  face.receiveShadow = true;
  group.add(
    face,
    panel(deep, tall, [x - wide / 2, y + tall / 2, z], 'left', wall),
    panel(deep, tall, [x + wide / 2, y + tall / 2, z], 'right', wall),
    roof(x - wide / 2, x + wide / 2, Math.min(front, front - towards * deep), Math.max(front, front - towards * deep), y + tall, tiles),
    chimney(x + (seed % 2 ? 2.6 : -2.6), y + tall + 2.5, z, wall),
  );
  return group;
}

/** Overgrown, with a ragged top. */
function hedge(x0: number, x1: number, z0: number, z1: number, height: number, seed: number, material: Material): Mesh {
  const [w, d] = [x1 - x0, z1 - z0];
  const step = 0.13;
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
function shrub(x: number, z: number, wide: number, tall: number, seed: number, material: Material): Mesh {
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
function tufts(rng: Rng, areas: readonly (readonly [x0: number, x1: number, z0: number, z1: number, count: number])[]): Mesh {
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
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 1 }));
  mesh.receiveShadow = true;
  return mesh;
}

function wheelieBin(x: number, z: number, turn: number, colour: string, open: boolean): Group {
  const group = new Group();
  const plastic = gloss(colour);
  const body = new BoxGeometry(0.5, 0.88, 0.56);
  const p = body.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setXYZ(i, p.getX(i) * 0.82, p.getY(i), p.getZ(i) * 0.78 + 0.03);
  body.computeVertexNormals();
  const tub = new Mesh(body, plastic);
  tub.position.y = 0.52;
  tub.castShadow = tub.receiveShadow = true;
  group.add(tub, box([0.54, 0.04, 0.6], [0, 0.95, 0], plastic));
  const lid = new Group();
  lid.add(box([0.54, 0.035, 0.62], [0, 0.02, -0.31], plastic));
  lid.position.set(0, 0.97, 0.31);
  if (open) lid.rotation.x = 1.9;
  group.add(lid);
  const rail = new Mesh(new CylinderGeometry(0.014, 0.014, 0.42, 8), plastic);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 0.92, 0.36);
  group.add(rail);
  for (const side of [-1, 1]) {
    const wheel = new Mesh(new CylinderGeometry(0.1, 0.1, 0.05, 16), matt('#26241f'));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 0.22, 0.1, 0.25);
    group.add(wheel);
  }
  group.position.set(x, YARD.ground, z);
  group.rotation.y = turn;
  return group;
}

function lampPost(x: number, z: number, out: number): Group {
  const group = new Group();
  const paint = gloss('#6d7168');
  const pole = new Mesh(new CylinderGeometry(0.05, 0.085, 5.2, 14), paint);
  pole.position.y = 2.6;
  pole.castShadow = true;
  const arm = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 5.1, 0), new Vector3(0, 5.5, out * 0.2), new Vector3(0, 5.62, out * 0.9)]), 14, 0.035, 8), paint);
  group.add(pole, arm, box([0.2, 0.1, 0.56], [0, 5.6, out * 1.05], matt('#8f8f84')), box([0.17, 0.55, 0.13], [0, 0.72, -out * 0.03], paint));
  group.position.set(x, YARD.ground, z);
  return group;
}

/** Plastic roadworks barriers, all the way across. Nobody's coming to move them. */
function barrier(x: number, z0: number, z1: number, kerb: number, facing: number): Group {
  const group = new Group();
  const orange = gloss('#b4532f');
  const pale = gloss('#d8d2c2');
  const foot = matt('#33302b');
  const count = Math.round((z1 - z0) / 1.55);
  const long = (z1 - z0) / count;
  for (let i = 0; i < count; i++) {
    const z = z0 + (i + 0.5) * long;
    const lean = Math.sin(i * 2.3) * 0.05;
    const one = new Group();
    one.add(
      box([0.05, 0.2, long - 0.1], [0, 0.93, 0], orange),
      box([0.04, 0.13, long - 0.12], [0, 0.7, 0], pale),
      box([0.05, 0.16, long - 0.1], [0, 0.28, 0], orange),
      box([0.42, 0.07, 0.16], [0, 0.035, -long / 2 + 0.2], foot),
      box([0.42, 0.07, 0.16], [0, 0.035, long / 2 - 0.2], foot),
    );
    for (let k = 0; k < 6; k++) one.add(box([0.035, 0.36, 0.035], [0, 0.48, -long / 2 + 0.1 + (k * (long - 0.2)) / 5], orange));
    for (const end of [-1, 1]) one.add(box([0.045, 0.95, 0.05], [0, 0.52, end * (long / 2 - 0.06)], orange));
    if (i % 2) one.add(box([0.012, 0.13, 0.36], [facing * 0.034, 0.93, 0], gloss('#e4dfd0')));
    one.position.set(x + lean, z > kerb ? YARD.ground : YARD.road, z);
    one.rotation.y = lean;
    group.add(one);
  }
  return group;
}

/** Painted with its own light, so it has to be told when the day gets darker. `paintedLight` finds these. */
function lit(material: MeshBasicMaterial): MeshBasicMaterial {
  material.userData.day = material.color.clone();
  return material;
}

/** Everything in a place that's painted with daylight on it. */
export function paintedLight(root: Object3D): (tint: Color) => void {
  const found = new Set<MeshBasicMaterial>();
  root.traverse((object) => {
    const material = (object as Mesh).material as MeshBasicMaterial | undefined;
    if (material?.userData.day) found.add(material);
  });
  return (tint) => {
    for (const material of found) material.color.copy(material.userData.day as Color).multiply(tint);
  };
}

/** The street, hung round a gap where the house is. */
export function buildYard(plan: Plan): { root: Group; backdrops: Group; dome: Mesh } {
  const rng = makeRng(plan.name === 'home' ? 301 : 307);
  const root = new Group();
  const { outer, gate } = plan;
  const { front, wall, pavement, kerb, road, far, left, right } = linesOf(plan);
  const { ground } = YARD;
  const low = YARD.road;
  const { x0, x1 } = gardenOf(plan);
  const [w0, w1] = [gate - 46, gate + 46];
  const middle = (w0 + w1) / 2;
  const bricks = textured(brick(plan.brick));
  const paving = textured(slabs());
  const lawn = textured(grass(), 1);
  const green = textured(leaves(), 0.9);
  const tiles = textured(roofTiles(), 0.9);
  const stone = matt('#9b9482');
  const ply = wood('pine');
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));

  // Garden, path, doorstep.
  const path = 0.6;
  flat(x0 - 1, gate - path, wall, front, ground, lawn);
  flat(gate + path, x1 + 1, wall, front, ground, lawn);
  flat(gate - path, gate + path, pavement, front, ground, paving);
  for (const side of [-1, 1]) root.add(box([0.05, 0.07, front - wall], [gate + side * (path + 0.025), ground, (front + wall) / 2], stone));
  root.add(box([1.24, 0.1, 0.42], [gate, -0.08, front - 0.21], stone), box([0.62, 0.012, 0.32], [gate, -0.024, front - 0.21], matt('#4d3f30')));

  // Road, kerbs and pavements, both ways into the fog.
  flat(w0, w1, kerb, pavement, ground, paving);
  root.add(box([w1 - w0, 0.2, YARD.kerb], [middle, ground - 0.1 + 0.004, (kerb + road) / 2], stone));
  flat(w0, w1, far, road, low, textured(tarmac(), 0.92));
  root.add(box([w1 - w0, 0.2, YARD.kerb], [middle, ground - 0.1 + 0.004, far - YARD.kerb / 2], stone));
  flat(w0, w1, far - 2, far, ground, paving);
  flat(w0, w1, far - 30, far - 2, ground, lawn);
  const line = matt('#aca692');
  for (let x = w0; x < w1; x += 3) root.add(panel(1.7, 0.1, [x, low + 0.004, (road + far) / 2], 'up', line));

  // Low front walls, ours with a gap for the gate.
  const { thick, height } = YARD.wall;
  const post = YARD.gateWide / 2;
  const run = (a: number, b: number, z: number, material: Material, tall: number = height) => {
    root.add(box([b - a, tall, thick], [(a + b) / 2, ground + tall / 2, z], material), box([b - a, 0.06, thick + 0.06], [(a + b) / 2, ground + tall + 0.03, z], stone));
  };
  const wallZ = wall - thick / 2;
  run(x0, gate - post - 0.2, wallZ, bricks);
  run(gate + post + 0.2, x1, wallZ, bricks);
  for (const side of [-1, 1]) {
    const x = gate + side * (post + 0.13);
    root.add(box([0.32, height + 0.2, 0.32], [x, ground + height / 2 + 0.1, wallZ], bricks), box([0.4, 0.07, 0.4], [x, ground + height + 0.23, wallZ], stone));
  }
  // The gate itself, wide open against the wall.
  const gateX = gate + post + 0.04;
  for (let i = 0; i < 8; i++) root.add(box([0.075, 0.74 + Math.sin((i / 7) * Math.PI) * 0.1, 0.018], [gateX + 0.12 + i * 0.12, ground + 0.45, wall + 0.075], ply));
  for (const y of [0.22, 0.66]) root.add(box([1, 0.07, 0.03], [gateX + 0.52, ground + y, wall + 0.05], ply));

  // Hedges either side, and panels that shut off the back.
  root.add(hedge(x0 - 0.7, x0, wall - 0.05, front + 0.6, 1.5, 1, green), hedge(x1, x1 + 0.7, wall - 0.05, front + 0.6, 1.58, 4, green));
  const fence = (a: number, b: number) => {
    for (let x = a; x < b - 0.01; x += 0.11) root.add(box([0.105, 1.72 + rng() * 0.02, 0.02], [Math.min(x + 0.055, b - 0.03), ground + 0.86, front + 0.04 + (Math.round(x * 9) % 2) * 0.012], ply));
  };
  fence(x0, outer.x0);
  fence(outer.x1, x1);
  // A bed under the front windows, gone to seed.
  const soil = matt('#4c3d2f');
  for (const [a, b] of [[outer.x0 + 0.3, gate - 1.1], [gate + 1.1, outer.x1 - 0.3]] as const) {
    if (b - a < 0.8) continue;
    root.add(box([b - a, 0.05, 0.42], [(a + b) / 2, ground + 0.01, front - 0.25], soil));
    for (let x = a + 0.25; x < b - 0.2; x += between(rng, 0.42, 0.8)) root.add(shrub(x, front - 0.27, between(rng, 0.13, 0.22), between(rng, 0.2, 0.5), rng() * 9, green));
  }
  const drain = gloss('#4a4742');
  root.add(box([0.07, HEIGHT + 0.1, 0.07], [outer.x1 - 0.12, HEIGHT / 2 - 0.05, front - 0.045], drain));

  root.add(
    tufts(rng, [
      [x0, gate - path - 0.05, wall, front - 0.5, 900],
      [gate + path + 0.05, x1, wall, front - 0.5, Math.round(900 * Math.min(1, (x1 - gate) / 5))],
      [gate - path - 0.04, gate - path + 0.03, wall, front - 0.4, 130],
      [gate + path - 0.03, gate + path + 0.04, wall, front - 0.4, 130],
      [x0, gate - post - 0.3, pavement - 0.05, pavement + 0.02, 120],
      [gate - 8, gate + 8, kerb - 0.02, kerb + 0.05, 90],
    ]),
  );

  // Next door, over the road, and on down.
  const kinds = ['buff', 'red', 'grey', 'brown'];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const edge = side < 0 ? outer.x0 : outer.x1;
      const x = edge + side * (7.4 + i * 13);
      root.add(neighbour(x, front + 0.1, -1, kinds[(i + (side > 0 ? 1 : 0)) % 4]!, 2 + i * 2 + (side > 0 ? 1 : 0), tiles));
    }
    const [a, b] = side < 0 ? [w0, x0 - 0.4] : [x1 + 0.4, w1];
    flat(a, b, wall, front + 0.1, ground, lawn);
    run(a, b, wallZ, textured(brick(side < 0 ? 'buff' : 'red')));
  }
  for (let i = -3; i <= 3; i++) root.add(neighbour(gate + 3 + i * 13, far - 8, 1, kinds[(i + 5) % 4]!, 20 + i, tiles));
  run(w0, w1, far - 2.1, textured(brick('grey')), 0.7);
  for (let i = -3; i <= 3; i++) root.add(hedge(gate + i * 13 - 3.4, gate + i * 13 - 2.9 + (i % 2 ? 2 : 4), far - 2.9, far - 2.3, 1.3 + (i % 2) * 0.2, i, green));

  // Bins that nobody came for, a lamp post, and the end of the road.
  root.add(
    wheelieBin(gate - 2.6, pavement - 0.45, 0.12, '#3f4f42', false),
    wheelieBin(gate - 3.22, pavement - 0.4, -0.2, '#4a4f56', true),
    wheelieBin(gate + 6.4, pavement - 0.4, 0.3, '#3f4f42', false),
    wheelieBin(gate + 4, far - 0.5, 3.0, '#3f4f42', false),
    wheelieBin(gate - 5, far - 0.5, 3.3, '#5b4a3c', true),
    lampPost(gate + 3.4, kerb + 0.35, -1),
    lampPost(gate - 17, kerb + 0.35, -1),
    lampPost(gate - 6, far - 0.4, 1),
    barrier(left, far, kerb, kerb, 1),
    barrier(right, far, kerb, kerb, -1),
  );
  const poles = matt('#6b5a48');
  for (const x of [gate - 14, gate + 12]) root.add(box([0.2, 7, 0.2], [x, 3.4, far - 1.6], poles), box([1.3, 0.1, 0.1], [x, 6.5, far - 1.6], poles));
  const wire = lit(new MeshBasicMaterial({ color: '#8b867a' }));
  for (const off of [-0.55, 0.55]) {
    const sag = new CatmullRomCurve3([new Vector3(gate - 14, 6.55, far - 1.6 + off * 0.1), new Vector3(gate - 1, 5.7, far - 1.6 + off * 0.1), new Vector3(gate + 12, 6.55, far - 1.6 + off * 0.1)]);
    root.add(new Mesh(new TubeGeometry(sag, 24, 0.012, 4), wire));
  }

  // What the side and back windows look out on. Only there from indoors.
  const backdrops = new Group();
  const view = lit(new MeshBasicMaterial({ map: garden(), toneMapped: false, fog: false }));
  const turf = lit(new MeshBasicMaterial({ map: meadow(), toneMapped: false, fog: false }));
  const beyond = (ax: number, bx: number, az: number, bz: number) => {
    const mesh = new Mesh(new PlaneGeometry(bx - ax, bz - az), turf);
    const uv = mesh.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (bx - ax)) / MEADOW, (uv.getY(i) * (bz - az)) / MEADOW);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((ax + bx) / 2, ground, (az + bz) / 2);
    backdrops.add(mesh);
  };
  // One picture for each side of the house, however many windows look out on it.
  const looksOut = (side: Side) => plan.rooms.some(({ openings }) => openings[side]?.some(({ kind }) => kind === 'window'));
  const far19 = { x: outer.x1 + 19, z: outer.z1 + 19 };
  if (looksOut('back')) {
    const picture = new Mesh(new PlaneGeometry(56, 20), view);
    picture.rotation.y = Math.PI;
    picture.position.set((outer.x0 + outer.x1) / 2, 4.2, far19.z);
    backdrops.add(picture);
    beyond((outer.x0 + outer.x1) / 2 - 28, (outer.x0 + outer.x1) / 2 + 28, outer.z1, far19.z);
  }
  if (looksOut('right')) {
    const picture = new Mesh(new PlaneGeometry(56, 20), view);
    picture.rotation.y = -Math.PI / 2;
    picture.position.set(far19.x, 4.2, (outer.z0 + outer.z1) / 2 + 3);
    backdrops.add(picture);
    beyond(outer.x1, far19.x, outer.z0 - 24, outer.z1);
  }

  const still = joined(root);
  root.clear();
  root.add(still);
  const dome = new Mesh(new SphereGeometry(58, 40, 20), lit(new MeshBasicMaterial({ map: sky(), toneMapped: false, fog: false, depthWrite: false })));
  dome.geometry.scale(-1, 1, 1);
  dome.renderOrder = -1;
  // The middle of the picture is where the sun is: over the road, where its light comes from.
  dome.rotation.y = Math.atan2(SUN.x, SUN.z) - Math.PI / 2;
  return { root, backdrops, dome };
}

/** The outside of our own house: brick, sills, glass you can't see in through, and a roof. */
export function buildSkin(plan: Plan): Group {
  const root = new Group();
  const { outer } = plan;
  const bricks = textured(brick(plan.brick));
  const off = 0.004;
  const z = outer.z0 - off;
  const [low, high] = [YARD.ground - 0.03, HEIGHT + 0.02];
  const openings = plan.rooms
    .filter((room) => room.thick.front > 0.2)
    .flatMap(({ openings: { front }, curtains }) => (front ?? []).map((opening) => ({ ...opening, curtains })))
   .sort((a, b) => a.at - b.at);
  const piece = (a: number, b: number, y0: number, y1: number) => {
    if (b - a > 0.001 && y1 - y0 > 0.001) root.add(panel(b - a, y1 - y0, [(a + b) / 2, (y0 + y1) / 2, z], 'front', bricks));
  };
  let from = outer.x0;
  const lintel = matt('#a79f8b');
  for (const { kind, at, width, bottom, height, curtains } of openings) {
    const [a, b, top] = [at - width / 2, at + width / 2, bottom + height];
    piece(from, a, low, high);
    piece(a, b, low, bottom);
    piece(a, b, top, high);
    from = b;
    // The way in through the wall, on the outside of the frame.
    const deep = 0.12;
    root.add(
      panel(deep, height, [a + 0.002, bottom + height / 2, z + deep / 2], 'right', bricks),
      panel(deep, height, [b - 0.002, bottom + height / 2, z + deep / 2], 'left', bricks),
      panel(width, deep, [at, top - 0.002, z + deep / 2], 'down', bricks),
      box([width + 0.3, 0.16, 0.02], [at, top + 0.08, z - 0.008], lintel),
    );
    if (kind === 'window') {
      root.add(box([width + 0.16, 0.06, 0.17], [at, bottom - 0.03, z + 0.03], lintel));
      const glass = new Mesh(new PlaneGeometry(width, height), lit(new MeshBasicMaterial({ map: pane(curtains ?? '#8b7a5e') })));
      glass.rotation.y = Math.PI;
      glass.position.set(at, bottom + height / 2, outer.z0 + 0.14);
      // The outer half of the frame. The rest is only there with the room behind it.
      const bar = 0.055;
      const f = outer.z0 + 0.112;
      const thirds = [0, 1, 2, 3].map((i) => a + (i * width) / 3 + (i === 0 ? bar / 2 : i === 3 ? -bar / 2 : 0));
      root.add(
        glass,
        ...[bottom + bar / 2, top - 0.36, top - bar / 2].map((y) => box([width, bar, 0.05], [at, y, f], paintwork)),
        ...thirds.map((x) => box([bar, height, 0.045], [x, bottom + height / 2, f], paintwork)),
      );
    }
  }
  piece(from, outer.x1, low, high);
  const deep = outer.z1 - outer.z0;
  root.add(
    panel(deep, high - low, [outer.x0 - off, (low + high) / 2, (outer.z0 + outer.z1) / 2], 'left', bricks),
    panel(deep, high - low, [outer.x1 + off, (low + high) / 2, (outer.z0 + outer.z1) / 2], 'right', bricks),
    roof(outer.x0, outer.x1, outer.z0, outer.z1, HEIGHT + 0.06, textured(roofTiles(), 0.9)),
    chimney(plan.chimney.room === 1 && plan.name === 'home' ? 2.5 : outer.x0 + 0.5, HEIGHT + 2.1, plan.chimney.z, bricks),
  );
  // House number.
  const door = openings.find(({ kind }) => kind === 'doorway')!;
  root.add(box([0.16, 0.1, 0.012], [door.at + door.width / 2 + 0.28, 1.62, z - 0.006], brass));
  root.traverse((object) => (object.castShadow = false));
  return joined(root);
}
