/** Outside: the front garden, the pavement, the road, and the other houses. */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  type Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  type Texture,
  TubeGeometry,
  Vector3,
} from 'three';
import { shiny } from '../art/build';
import { wood } from '../art/surfaces';
import { linesOf, LUMPS, OUTER, SIDES, STOREY, topOf, upright, YARD, type Fence, type HousePlan, type Lump, type Plan, type Side } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { SUN } from './daylight';
import { box, brass, gloss, joined, lit, matt, paintwork, panel, type Spot } from './kit';
import { brick, facade, grass, leaves, roofTiles, sky, slabs, tarmac } from './outdoors';
import { garden, MEADOW, meadow } from './textures';

/** One for each texture, so that everything in the same stuff is drawn together. */
const coverings = new Map<string, MeshStandardMaterial>();
function textured(map: Texture, roughness = 0.95): MeshStandardMaterial {
  const key = `${map.uuid}/${roughness}`;
  const known = coverings.get(key) ?? new MeshStandardMaterial({ map, roughness });
  coverings.set(key, known);
  return known;
}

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

/** `y` is the middle of what shows above the roof, and `from` is down inside it. */
function chimney(x: number, y: number, z: number, from: number, material: Material): Group {
  const group = new Group();
  const tall = y + 0.75 - from;
  group.add(box([0.72, tall, 0.5], [x, from + tall / 2, z], material), box([0.8, 0.09, 0.58], [x, y + 0.78, z], matt('#8d8674')));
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
  const face = new Mesh(new PlaneGeometry(wide, tall), textured(facade(kind, seed % 3)));
  if (towards < 0) face.rotation.y = Math.PI;
  face.position.set(x, y + tall / 2, front);
  face.receiveShadow = true;
  group.add(
    face,
    panel(deep, tall, [x - wide / 2, y + tall / 2, z], 'left', wall),
    panel(deep, tall, [x + wide / 2, y + tall / 2, z], 'right', wall),
    roof(x - wide / 2, x + wide / 2, Math.min(front, front - towards * deep), Math.max(front, front - towards * deep), y + tall, tiles),
    chimney(x + (seed % 2 ? 2.6 : -2.6), y + tall + 2.5, z, y + tall + 0.1, wall),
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

/** Everything in a place that's painted with daylight on it. */
export function paintedLight(root: Object3D): (tint: Color) => void {
  const found = new Set<MeshBasicMaterial>();
  const through = new Set<MeshStandardMaterial>();
  root.traverse((object) => {
    const material = (object as Mesh).material as Material | undefined;
    if (material?.userData.day) found.add(material as MeshBasicMaterial);
    if (material?.userData.through) through.add(material as MeshStandardMaterial);
  });
  return (tint) => {
    for (const material of found) material.color.copy(material.userData.day as Color).multiply(tint);
    for (const material of through) material.emissive.copy(material.userData.through as Color).multiply(tint);
  };
}

/** One of each, so that everything in the same stuff is drawn together. */
function stuffs() {
  const walls = new Map<string, MeshStandardMaterial>();
  return {
    bricks: (kind: string) => walls.get(kind) ?? walls.set(kind, textured(brick(kind))).get(kind)!,
    paving: textured(slabs()),
    lawn: textured(grass(), 1),
    green: textured(leaves(), 0.9),
    tiles: textured(roofTiles(), 0.9),
    stone: matt('#9b9482'),
    ply: wood('pine'),
    soil: matt('#4c3d2f'),
  };
}
type Stuffs = ReturnType<typeof stuffs>;
const KINDS = ['buff', 'red', 'grey', 'brown'];

/** Fence panels: upright boards on rails, with a post every couple of metres, and none of it quite straight. */
function paling({ along, at, from, to }: Fence, rng: Rng, { ply, stone }: Stuffs): Group {
  const group = new Group();
  const { high } = YARD.fence;
  const y = YARD.ground;
  const flat = along === 'x';
  const put = (a: number, off: number, wide: number, tall: number, deep: number, up: number, material: Material) =>
    group.add(box(flat ? [wide, tall, deep] : [deep, tall, wide], flat ? [a, y + up, at + off] : [at + off, y + up, a], material));
  const long = to - from;
  if (long < 0.05) return group;
  const bays = Math.max(1, Math.round(long / 1.83));
  for (let i = 0; i <= bays; i++) put(Math.min(Math.max(from + (i * long) / bays, from + 0.05), to - 0.05), 0, 0.09, high + 0.05, 0.09, (high + 0.05) / 2, ply);
  const count = Math.max(1, Math.round(long / 0.15));
  for (let i = 0; i < count; i++) put(from + ((i + 0.5) * long) / count, (i % 2 ? 1 : -1) * 0.007, long / count + 0.012, high - 0.16 + rng() * 0.02, 0.014, high / 2 + 0.07, ply);
  put((from + to) / 2, 0, long, 0.16, 0.05, 0.08, stone);
  for (const up of [0.42, high - 0.3]) put((from + to) / 2, 0.028, long, 0.07, 0.03, up, ply);
  return group;
}

/** Boards, a felt roof, and a door nobody has shut properly. Nothing in it: the door has been nailed up. */
function shed({ x, z, seed }: Lump): Group {
  const group = new Group();
  const [wide, high, deep] = LUMPS.shed;
  const stain = gloss(['#5d4c39', '#4a5547', '#6a5340'][seed % 3]!);
  const dark = gloss('#3b3226');
  const wall = high - 0.34;
  for (let i = 0; i < 11; i++) {
    const y = ((i + 0.5) * wall) / 11;
    const out = i % 2 ? 0.006 : 0;
    group.add(box([wide - 0.1 + out, wall / 11 - 0.008, deep - 0.1 + out], [0, y, 0], stain));
  }
  // Two gables, and a shallow roof over them.
  const gable = new Shape();
  gable.moveTo(-(wide - 0.1) / 2, 0);
  gable.lineTo((wide - 0.1) / 2, 0);
  gable.lineTo(0, 0.3);
  const ends = new Mesh(new ExtrudeGeometry(gable, { depth: deep - 0.12, bevelEnabled: false }), stain);
  ends.position.set(0, wall - 0.005, -(deep - 0.12) / 2);
  ends.castShadow = ends.receiveShadow = true;
  group.add(ends);
  const felt = matt('#38362f');
  const slope = Math.hypot(wide / 2 + 0.06, 0.33);
  for (const side of [-1, 1]) {
    const half = box([slope, 0.03, deep + 0.1], [0, 0, 0], felt);
    half.position.set((side * (wide / 2 + 0.03)) / 2, wall + 0.165, 0);
    half.rotation.z = -side * Math.atan2(0.33, wide / 2 + 0.06);
    group.add(half);
  }
  const front = -(deep / 2 - 0.045);
  group.add(
    box([0.72, wall - 0.14, 0.03], [-0.34, (wall - 0.14) / 2 + 0.05, front], dark),
    box([0.66, wall - 0.2, 0.03], [-0.34, (wall - 0.14) / 2 + 0.05, front - 0.008], stain),
    box([0.9, 0.11, 0.025], [-0.32, 0.9, front - 0.03], dark),
    box([0.52, 0.44, 0.02], [0.44, 1.12, front], dark),
    box([0.44, 0.36, 0.02], [0.44, 1.12, front - 0.006], shiny('#6f766f', 0.3, 0, 0.5)),
  );
  group.position.set(x, YARD.ground, z);
  return group;
}

/** Somebody's tomatoes, two months on. */
function greenhouse({ x, z, seed }: Lump, green: Material): Group {
  const group = new Group();
  const rng = makeRng(seed + 11);
  const [wide, high, deep] = LUMPS.greenhouse;
  const [w, d, eaves] = [wide - 0.06, deep - 0.06, 1.35];
  const frame = gloss('#aeb1a8');
  const bar = 0.028;
  const post = (px: number, pz: number, tall: number) => group.add(box([bar, tall, bar], [px, tall / 2, pz], frame));
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 3; i++) post(-w / 2 + (i * w) / 3, (side * d) / 2, eaves);
    post((side * w) / 2, 0, high - 0.02);
    for (const y of [0.05, eaves]) {
      group.add(box([w, bar, bar], [0, y, (side * d) / 2], frame), box([bar, bar, d], [(side * w) / 2, y, 0], frame));
    }
    const rafter = Math.hypot(d / 2, high - eaves - 0.02);
    for (let i = 0; i <= 3; i++) {
      const one = box([bar, bar, rafter], [-w / 2 + (i * w) / 3, (eaves + high - 0.02) / 2, (side * d) / 4], frame);
      one.rotation.x = side * Math.atan2(high - eaves - 0.02, d / 2);
      group.add(one);
    }
  }
  group.add(box([w, bar, bar * 1.4], [0, high - 0.02, 0], frame));
  const glass = shiny('#a9b6ad', 0.12, 0, 0.8);
  Object.assign(glass, { transparent: true, opacity: 0.2, side: DoubleSide, depthWrite: false });
  const sheet = (gw: number, gh: number, at: Spot, turn: number) => {
    if (rng() < 0.2) return;
    const mesh = new Mesh(new PlaneGeometry(gw, gh), glass);
    mesh.position.set(...at);
    mesh.rotation.y = turn;
    group.add(mesh);
  };
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) sheet(w / 3 - bar, eaves - 0.1, [-w / 2 + ((i + 0.5) * w) / 3, eaves / 2 + 0.03, (side * d) / 2], 0);
    for (const half of [-1, 1]) sheet(d / 2 - bar, eaves - 0.1, [(side * w) / 2, eaves / 2 + 0.03, (half * d) / 4], Math.PI / 2);
  }
  const bench = wood('pine');
  group.add(box([w - 0.16, 0.03, 0.42], [0, 0.72, d / 2 - 0.26], bench));
  for (const px of [-w / 2 + 0.14, w / 2 - 0.14]) group.add(box([0.05, 0.7, 0.4], [px, 0.35, d / 2 - 0.26], bench));
  const clay = matt('#94634a');
  for (let i = 0; i < 5; i++) {
    const pot = new Mesh(new CylinderGeometry(0.065, 0.045, 0.11, 10), clay);
    pot.position.set(-w / 2 + 0.24 + i * 0.32, 0.79, d / 2 - 0.27 + between(rng, -0.06, 0.06));
    pot.castShadow = true;
    group.add(pot);
  }
  group.position.set(x, YARD.ground, z);
  for (let i = 0; i < 3; i++) {
    const plant = shrub(-w / 2 + 0.35 + i * 0.55, -0.1, between(rng, 0.14, 0.24), between(rng, 0.5, 1.1), rng() * 9, green);
    plant.position.y -= YARD.ground;
    group.add(plant);
  }
  return group;
}

/** A hatchback, parked, and never coming unparked. Two of its tyres have gone down. */
function car({ x, z, seed }: Lump): Group {
  const group = new Group();
  const [long, high, wide] = LUMPS.car;
  const paint = shiny(['#5d2b27', '#4d5d68', '#8b8a82', '#3c4a3f', '#a08a5c'][seed % 5]!, 0.42, 0.25, 0.5);
  const black = matt('#1f1e1c');
  const glass = shiny('#22282a', 0.12, 0.2, 0.9);
  const half = long / 2;
  const solid = (points: readonly (readonly [number, number])[], across: number, material: Material, round: number) => {
    const outline = new Shape();
    points.forEach(([px, py], i) => (i ? outline.lineTo(px, py) : outline.moveTo(px, py)));
    const geometry = new ExtrudeGeometry(outline, { depth: across - round * 2, bevelEnabled: true, bevelSize: round, bevelThickness: round, bevelSegments: 3 });
    geometry.translate(0, 0, -(across - round * 2) / 2);
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  const r = 0.05;
  const arch = (middle: number): [number, number][] => Array.from({ length: 9 }, (_, i) => [middle + 0.34 * Math.cos((i / 8) * Math.PI), 0.26 + 0.34 * Math.sin((i / 8) * Math.PI)]);
  solid([[half - r, 0.24], [half - r, 0.5], [half - 0.2, 0.7], [half - 1.05, 0.8], [-half + 0.2, 0.84], [-half + r, 0.62], [-half + r, 0.26], ...arch(-half + 0.78).reverse(), ...arch(half - 0.82).reverse()], wide, paint, r);
  // The top half: pillars and roof in paint, with the glass standing just proud between them.
  const top = high - 0.05;
  solid([[half - 1.1, 0.8], [half - 1.75, top - 0.04], [half - 1.95, top], [-half + 0.75, top - 0.02], [-half + 0.3, 0.85]], wide - 0.22, paint, r);
  solid([[half - 1.3, 0.86], [half - 1.84, top - 0.12], [-half + 0.95, top - 0.12], [-half + 0.55, 0.88]], wide - 0.11, glass, 0.01);
  const screen = (a: readonly [number, number], b: readonly [number, number]) => {
    const one = box([Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.14, 0.012, wide - 0.42], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], glass);
    one.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    group.add(one);
  };
  screen([half - 1.05, 0.82], [half - 1.7, top]);
  screen([-half + 0.24, 0.87], [-half + 0.7, top]);
  for (const side of [-1, 1]) group.add(box([0.06, 0.52, 0.012], [-0.1, 1.06, side * ((wide - 0.11) / 2 + 0.002)], paint));
  for (const [cx, down] of [[-half + 0.78, 0], [half - 0.82, 0.05]] as const) {
    for (const side of [-1, 1]) {
      const wheel = new Mesh(new CylinderGeometry(0.29, 0.29, 0.19, 20), black);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(cx, 0.29 - down * (side < 0 ? 1 : 0), side * (wide / 2 - 0.12));
      const cap = new Mesh(new CylinderGeometry(0.17, 0.17, 0.2, 14), gloss('#8d8b84'));
      cap.rotation.x = Math.PI / 2;
      cap.position.copy(wheel.position);
      wheel.castShadow = true;
      group.add(wheel, cap);
    }
  }
  for (const end of [-1, 1]) {
    group.add(box([0.1, 0.15, wide - 0.06], [end * (half - 0.02), 0.34, 0], black), box([0.02, 0.1, 0.5], [end * (half + 0.032), 0.36, 0], gloss(end > 0 ? '#d4cfc2' : '#b89a3a')));
    for (const side of [-1, 1]) group.add(box([0.05, 0.13, 0.3], [end * (half - 0.055), 0.58, side * (wide / 2 - 0.24)], gloss(end > 0 ? '#d9d6cb' : '#8f2a1e')));
  }
  group.position.set(x, YARD.road, z);
  if (seed % 2) group.rotation.y = Math.PI;
  return group;
}

/** Two bins side by side, as they were the last time anyone thought they'd be emptied. */
function bins({ x, z, seed }: Lump): Group {
  const group = new Group();
  const colours = ['#3f4f42', '#4a4f56', '#5b4a3c'];
  group.add(wheelieBin(x - 0.33, z, 0.07, colours[seed % 3]!, seed % 2 === 0), wheelieBin(x + 0.33, z + 0.02, -0.09, colours[(seed + 1) % 3]!, seed % 3 === 0));
  return group;
}

/** Over the top of a fence: a trunk, and a lot of leaves that want cutting back. */
function tree(x: number, z: number, tall: number, seed: number, green: Material): Group {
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

/** A garden at the front: lawn, path, low wall with a gate standing open, a bed under the windows gone to seed. */
function frontGarden(root: Group, plan: Plan, { outer, gate, plot, brick: kind, storeys }: HousePlan, rng: Rng, use: Stuffs): void {
  const eaves = topOf({ storeys });
  const { wall, pavement } = linesOf(plan);
  const { ground } = YARD;
  const { paving, lawn, stone, ply, green, soil } = use;
  const bricks = use.bricks(kind);
  const front = outer.z0;
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));
  const path = 0.6;
  flat(plot.x0, gate - path, wall, front, ground, lawn);
  flat(gate + path, plot.x1, wall, front, ground, lawn);
  flat(gate - path, gate + path, pavement, front, ground, paving);
  for (const side of [-1, 1]) root.add(box([0.05, 0.07, front - wall], [gate + side * (path + 0.025), ground, (front + wall) / 2], stone));

  const { thick, height } = YARD.wall;
  const post = YARD.gateWide / 2;
  const wallZ = wall - thick / 2;
  lowWall(root, plot.x0, gate - post - 0.2, wallZ, bricks, stone);
  lowWall(root, gate + post + 0.2, plot.x1, wallZ, bricks, stone);
  for (const side of [-1, 1]) {
    const x = gate + side * (post + 0.13);
    root.add(box([0.32, height + 0.2, 0.32], [x, ground + height / 2 + 0.1, wallZ], bricks), box([0.4, 0.07, 0.4], [x, ground + height + 0.23, wallZ], stone));
  }
  // The gate itself, wide open against the wall.
  const gateX = gate + post + 0.04;
  for (let i = 0; i < 8; i++) root.add(box([0.075, 0.74 + Math.sin((i / 7) * Math.PI) * 0.1, 0.018], [gateX + 0.12 + i * 0.12, ground + 0.45, wall + 0.075], ply));
  for (const y of [0.22, 0.66]) root.add(box([1, 0.07, 0.03], [gateX + 0.52, ground + y, wall + 0.05], ply));

  for (const [a, b] of [[outer.x0 + 0.3, gate - 1.1], [gate + 1.1, outer.x1 - 0.3]] as const) {
    if (b - a < 0.8) continue;
    root.add(box([b - a, 0.05, 0.42], [(a + b) / 2, ground + 0.01, front - 0.25], soil));
    for (let x = a + 0.25; x < b - 0.2; x += between(rng, 0.42, 0.8)) root.add(shrub(x, front - 0.27, between(rng, 0.13, 0.22), between(rng, 0.2, 0.5), rng() * 9, green));
  }
  root.add(box([0.07, eaves + 0.1, 0.07], [outer.x1 - 0.12, eaves / 2 - 0.05, front - 0.045], gloss('#4a4742')));
  root.add(
    tufts(rng, [
      [plot.x0, gate - path - 0.05, wall, front - 0.5, Math.round(900 * Math.min(1.2, (gate - plot.x0) / 8))],
      [gate + path + 0.05, plot.x1, wall, front - 0.5, Math.round(900 * Math.min(1, (plot.x1 - gate) / 5))],
      [gate - path - 0.04, gate - path + 0.03, wall, front - 0.4, 130],
      [gate + path - 0.03, gate + path + 0.04, wall, front - 0.4, 130],
      [plot.x0, gate - post - 0.3, pavement - 0.05, pavement + 0.02, 120],
    ]),
  );
}

/** And at the back: a few slabs by the door, then grass up to your knees, and whatever they grew. */
function backGarden(root: Group, plan: Plan, { outer, plot }: HousePlan, rng: Rng, use: Stuffs): void {
  const { ground } = YARD;
  const { paving, lawn, green, soil } = use;
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => b - a > 0.02 && root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));
  // Down the sides: slabs where there's a way round, and bare earth where there isn't.
  for (const [a, b] of [[plot.x0, outer.x0], [outer.x1, plot.x1]] as const) flat(a, b, outer.z0, outer.z1, ground, b - a > 1 ? paving : soil);
  const slab = 1.9;
  const end = plot.z1;
  flat(plot.x0, plot.x1, outer.z1, outer.z1 + slab, ground, paving);
  flat(plot.x0, plot.x1, outer.z1 + slab, end, ground, lawn);
  // Beds along the fences, with things in them that have done well out of it.
  const busy = plan.lumps.filter(({ kind, x, z }) => kind !== 'car' && x > plot.x0 && x < plot.x1 && z > outer.z1);
  for (const [x, side] of [[plot.x0, 1], [plot.x1, -1]] as const) {
    const until = busy.some((lump) => Math.abs(lump.x - x) < 2.4) ? end - 2 : end - 0.1;
    const from = outer.z1 + slab + 0.2;
    root.add(box([0.5, 0.05, until - from], [x + side * 0.31, ground + 0.01, (from + until) / 2], soil));
    for (let z = from + 0.3; z < until - 0.3; z += between(rng, 0.5, 1.1)) root.add(shrub(x + side * 0.33, z, between(rng, 0.16, 0.3), between(rng, 0.3, 0.9), rng() * 9, green));
  }
  root.add(
    tufts(rng, [
      [plot.x0 + 0.5, plot.x1 - 0.5, outer.z1 + slab, end - 0.1, 1500],
      [plot.x0 + 0.5, plot.x1 - 0.5, outer.z1 + slab - 0.03, outer.z1 + slab + 0.03, 240],
      [plot.x0 + 0.1, plot.x1 - 0.1, outer.z1 + 0.55, outer.z1 + 0.66, 60],
    ]),
  );
  // A washing line, with nothing on it.
  if (rng() < 0.7) {
    const [z, a, b] = [outer.z1 + slab + 0.9, plot.x0 + 1.5, plot.x1 - 1.5];
    const steel = gloss('#7c8079');
    for (const x of [a, b]) {
      const pole = new Mesh(new CylinderGeometry(0.022, 0.026, 2, 10), steel);
      pole.position.set(x, ground + 1, z);
      pole.castShadow = true;
      root.add(pole);
    }
    const sag = new CatmullRomCurve3([new Vector3(a, ground + 1.95, z), new Vector3((a + b) / 2, ground + 1.72, z), new Vector3(b, ground + 1.95, z)]);
    root.add(new Mesh(new TubeGeometry(sag, 20, 0.004, 4), matt('#b9b6a8')));
  }
}

/** A low garden wall with coping on it. */
function lowWall(root: Group, a: number, b: number, z: number, material: Material, stone: Material, tall: number = YARD.wall.height): void {
  const { thick } = YARD.wall;
  if (b - a < 0.05) return;
  root.add(box([b - a, tall, thick], [(a + b) / 2, YARD.ground + tall / 2, z], material), box([b - a, 0.06, thick + 0.06], [(a + b) / 2, YARD.ground + tall + 0.03, z], stone));
}

/** Everything out of doors but the houses themselves. */
export function buildYard(plan: Plan): { root: Group; backdrops: Group; dome: Mesh } {
  const home = plan.name === 'home';
  const { houses, van: g } = plan;
  const [first, last] = [houses[0]!, houses.at(-1)!];
  const rng = makeRng(home ? 301 : 307 + Math.abs(Math.round(first.gate * 1000 + last.gate * 100)));
  const root = new Group();
  const use = stuffs();
  const { paving, lawn, green, tiles, stone } = use;
  const { wall, pavement, kerb, road, far, left, right } = linesOf(plan);
  const { ground } = YARD;
  const low = YARD.road;
  const [x0, x1] = [first.plot.x0, last.plot.x1];
  const [w0, w1] = home ? [g - 46, g + 46] : [left - 32, right + 32];
  const middle = (w0 + w1) / 2;
  const front = Math.min(...houses.map(({ outer }) => outer.z0));
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));

  for (const house of houses) {
    frontGarden(root, plan, house, rng, use);
    if (!home) backGarden(root, plan, house, rng, use);
  }
  for (const { kind, along, x, z, into } of plan.doors) {
    if (kind !== 'front' && kind !== 'back') continue;
    const out = -into * (OUTER / 2 + 0.21);
    const [sx, sz] = along === 'x' ? [x, z + out] : [x + out, z];
    root.add(box(along === 'x' ? [1.24, 0.1, 0.42] : [0.42, 0.1, 1.24], [sx, -0.08, sz], stone));
    if (kind === 'front') root.add(box([0.62, 0.012, 0.32], [sx, -0.024, sz], matt('#4d3f30')));
  }

  // Road, kerbs and pavements, both ways into the fog.
  flat(w0, w1, kerb, pavement, ground, paving);
  root.add(box([w1 - w0, 0.2, YARD.kerb], [middle, ground - 0.1 + 0.004, (kerb + road) / 2], stone));
  flat(w0, w1, far, road, low, textured(tarmac(), 0.92));
  root.add(box([w1 - w0, 0.2, YARD.kerb], [middle, ground - 0.1 + 0.004, far - YARD.kerb / 2], stone));
  flat(w0, w1, far - 2, far, ground, paving);
  flat(w0, w1, far - 30, far - 2, ground, lawn);
  const line = matt('#aca692');
  for (let x = w0; x < w1; x += 3) root.add(panel(1.7, 0.1, [x, low + 0.004, (road + far) / 2], 'up', line));

  plan.fences.forEach((fence, i) => {
    const { kind, at, from, to } = fence;
    if (kind === 'panels') root.add(paling(fence, rng, use));
    else root.add(hedge(at - YARD.hedge.thick / 2, at + YARD.hedge.thick / 2, from, to, YARD.hedge.high + (i % 3) * 0.04, i * 3 + 1, green));
  });
  for (const lump of plan.lumps) root.add({ shed, bins, car, greenhouse: (each: Lump) => greenhouse(each, green) }[lump.kind](lump));
  // Posts for the gates to hang on and shut against.
  for (const { kind, x, z, width, height } of plan.doors) {
    if (kind === 'gate') for (const side of [-1, 1]) root.add(box([0.09, height + 0.14, 0.09], [x + side * (width / 2 + 0.05), ground + (height + 0.14) / 2, z], use.ply));
  }
  root.add(tufts(rng, [[g - 8, g + 8, kerb - 0.02, kerb + 0.05, 90]]));

  // Next door, over the road, and on down.
  const wallZ = wall - YARD.wall.thick / 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const edge = side < 0 ? first.outer.x0 : last.outer.x1;
      const x = edge + side * ((home ? 7.4 : 8.2) + i * 13);
      root.add(neighbour(x, front + 0.1, -1, KINDS[(i + (side > 0 ? 1 : 0)) % 4]!, 2 + i * 2 + (side > 0 ? 1 : 0), tiles));
    }
    const [a, b] = side < 0 ? [w0, x0] : [x1, w1];
    flat(a, b, wall, front + 0.1, ground, lawn);
    lowWall(root, side < 0 ? w0 : x1 + 0.4, side < 0 ? x0 - 0.4 : w1, wallZ, use.bricks(side < 0 ? 'buff' : 'red'), stone);
  }
  const across = Math.ceil((w1 - w0) / 26);
  for (let i = -across; i <= across; i++) {
    const x = (home ? g : middle) + i * 13;
    root.add(neighbour(x + 3, far - 8, 1, KINDS[(((i + 5) % 4) + 4) % 4]!, 20 + i, tiles));
    root.add(hedge(x - 3.4, x - 2.9 + (i % 2 ? 2 : 4), far - 2.9, far - 2.3, 1.3 + Math.abs(i % 2) * 0.2, i, green));
  }
  lowWall(root, w0, w1, far - 2.1, use.bricks('grey'), stone, 0.7);

  // Bins that nobody came for, a lamp post, and the end of the road.
  root.add(
    lampPost(g + 3.4, kerb + 0.35, -1),
    lampPost(g - 17, kerb + 0.35, -1),
    lampPost(g - 6, far - 0.4, 1),
    wheelieBin(g + 4, far - 0.5, 3.0, '#3f4f42', false),
    wheelieBin(g - 5, far - 0.5, 3.3, '#5b4a3c', true),
    barrier(left, far, kerb, kerb, 1),
    barrier(right, far, kerb, kerb, -1),
  );
  if (home) {
    root.add(
      wheelieBin(g - 2.6, pavement - 0.45, 0.12, '#3f4f42', false),
      wheelieBin(g - 3.22, pavement - 0.4, -0.2, '#4a4f56', true),
      wheelieBin(g + 6.4, pavement - 0.4, 0.3, '#3f4f42', false),
    );
  }
  const poles = matt('#6b5a48');
  for (const x of [g - 14, g + 12]) root.add(box([0.2, 7, 0.2], [x, 3.4, far - 1.6], poles), box([1.3, 0.1, 0.1], [x, 6.5, far - 1.6], poles));
  const wire = lit(new MeshBasicMaterial({ color: '#8b867a' }));
  for (const off of [-0.55, 0.55]) {
    const sag = new CatmullRomCurve3([new Vector3(g - 14, 6.55, far - 1.6 + off * 0.1), new Vector3(g - 1, 5.7, far - 1.6 + off * 0.1), new Vector3(g + 12, 6.55, far - 1.6 + off * 0.1)]);
    root.add(new Mesh(new TubeGeometry(sag, 24, 0.012, 4), wire));
  }
  if (!home) {
    // Over the back fences: grass, trees, and the next street's roofs.
    const end = Math.max(...houses.map(({ plot }) => plot.z1));
    for (const { plot } of houses) if (end - plot.z1 > 0.02) flat(plot.x0, plot.x1, plot.z1, end, ground, lawn);
    flat(w0, w1, end, end + 26, ground, lawn);
    flat(w0, x0, front + 0.1, end, ground, lawn);
    flat(x1, w1, front + 0.1, end, ground, lawn);
    for (let x = w0 + 6, i = 0; x < w1; x += 13, i++) root.add(neighbour(x + between(rng, -1, 1), end + 9.5, -1, KINDS[(i * 3 + 1) % 4]!, 40 + i, tiles));
    for (let x = x0 - 8; x < x1 + 8; x += between(rng, 4, 8)) root.add(tree(x, end + between(rng, 2.2, 6.5), between(rng, 3.4, 5.6), Math.round(x * 10) + 900, green));
  }

  // What the back windows at home look out on. Only there from indoors.
  const backdrops = new Group();
  if (home) paintBackdrops(backdrops, plan, first.outer);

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

/** Painted countryside, one picture for each side of the house, however many windows look out on it. */
function paintBackdrops(backdrops: Group, plan: Plan, outer: HousePlan['outer']): void {
  const view = lit(new MeshBasicMaterial({ map: garden(), toneMapped: false, fog: false }));
  const turf = lit(new MeshBasicMaterial({ map: meadow(), toneMapped: false, fog: false }));
  const beyond = (ax: number, bx: number, az: number, bz: number) => {
    const mesh = new Mesh(new PlaneGeometry(bx - ax, bz - az), turf);
    const uv = mesh.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (bx - ax)) / MEADOW, (uv.getY(i) * (bz - az)) / MEADOW);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((ax + bx) / 2, YARD.ground, (az + bz) / 2);
    backdrops.add(mesh);
  };
  const looksOut = (side: Side) => plan.rooms.some(({ openings }) => openings[side]?.some(({ kind }) => kind === 'window'));
  const middle = { x: (outer.x0 + outer.x1) / 2, z: (outer.z0 + outer.z1) / 2 };
  if (looksOut('back')) {
    const picture = new Mesh(new PlaneGeometry(56, 20), view);
    picture.rotation.y = Math.PI;
    picture.position.set(middle.x, 4.2, outer.z1 + 19);
    backdrops.add(picture);
    beyond(middle.x - 28, middle.x + 28, outer.z1, outer.z1 + 19);
  }
  if (looksOut('right')) {
    const picture = new Mesh(new PlaneGeometry(56, 20), view);
    picture.rotation.y = -Math.PI / 2;
    picture.position.set(outer.x1 + 19, 4.2, middle.z + 3);
    backdrops.add(picture);
    beyond(outer.x1, outer.x1 + 19, outer.z0 - 24, outer.z1);
  }
}

/** The outside of one house: brick on all four sides, with holes where the windows and doors are, sills, and a roof. */
export function buildSkin(plan: Plan, { outer, rooms: [from, to], brick: kind, chimney: stack, storeys }: HousePlan): Group {
  const root = new Group();
  const bricks = textured(brick(kind));
  const lintel = matt('#a79f8b');
  const off = 0.004;
  const eaves = topOf({ storeys });
  const [low, high] = [YARD.ground - 0.03, eaves + 0.02];
  for (const side of SIDES) {
    const tall = upright(side);
    const line = { front: outer.z0 - off, back: outer.z1 + off, left: outer.x0 - off, right: outer.x1 + off }[side];
    /** Towards the middle of the house. */
    const inwards = side === 'front' || side === 'left' ? 1 : -1;
    const at = (along: number, y: number, deep: number): Spot => (tall ? [line + inwards * deep, y, along] : [along, y, line + inwards * deep]);
    const sized = (wide: number, up: number, deep: number): [number, number, number] => (tall ? [deep, up, wide] : [wide, up, deep]);
    const ends = tall ? [outer.z0, outer.z1] as const : [outer.x0, outer.x1] as const;
    const openings = plan.rooms
      .slice(from, to)
      .filter((room) => room.thick[side] > 0.2)
      .flatMap(({ openings: found, y = 0 }) => (found[side] ?? []).map((opening) => ({ ...opening, bottom: opening.bottom + y, upstairs: y > 0 })))
      .sort((a, b) => a.at - b.at);
    const piece = (a: number, b: number, y0: number, y1: number) => {
      if (b - a > 0.001 && y1 - y0 > 0.001) root.add(panel(b - a, y1 - y0, at((a + b) / 2, (y0 + y1) / 2, 0), side, bricks));
    };
    // One band of bricks to a floor, each with its own holes.
    const bands = storeys === 2 ? ([[low, STOREY], [STOREY, high]] as const) : ([[low, high]] as const);
    bands.forEach(([bottom, top], up) => {
      let done: number = ends[0];
      for (const { at: middle, width, bottom: sill, height, upstairs } of openings) {
        if (upstairs !== (up === 1)) continue;
        const [a, b] = [middle - width / 2, middle + width / 2];
        piece(done, a, bottom, top);
        piece(a, b, bottom, sill);
        piece(a, b, sill + height, top);
        done = b;
      }
      piece(done, ends[1], bottom, top);
    });
    for (const { kind: what, at: middle, width, bottom, height } of openings) {
      const [a, b, top] = [middle - width / 2, middle + width / 2, bottom + height];
      // The way in through the wall, on the outside of the frame.
      const deep = 0.12;
      const [up, down] = tall ? (['back', 'front'] as const) : (['right', 'left'] as const);
      root.add(
        panel(deep, height, at(a + 0.002, bottom + height / 2, deep / 2), up, bricks),
        panel(deep, height, at(b - 0.002, bottom + height / 2, deep / 2), down, bricks),
        panel(tall ? deep : width, tall ? width : deep, at(middle, top - 0.002, deep / 2), 'down', bricks),
        box(sized(width + 0.3, 0.16, 0.02), at(middle, top + 0.08, -0.008), lintel),
      );
      if (what === 'window') root.add(box(sized(width + 0.16, 0.06, 0.17), at(middle, bottom - 0.03, 0.03), lintel));
    }
  }
  root.add(roof(outer.x0, outer.x1, outer.z0, outer.z1, eaves + 0.06, textured(roofTiles(), 0.9)));
  if (stack) {
    const room = plan.rooms[stack.room]!;
    root.add(chimney(stack.side === 'left' ? room.x0 + 0.16 : room.x1 - 0.16, eaves + 2.1, stack.z, eaves + 0.1, bricks));
  }
  // House number.
  const door = plan.doors.find(({ kind: what, x }) => what === 'front' && x > outer.x0 && x < outer.x1)!;
  root.add(box([0.16, 0.1, 0.012], [door.x + door.width / 2 + 0.28, 1.62, outer.z0 - off - 0.006], brass));
  root.traverse((object) => (object.castShadow = false));
  return root;
}
