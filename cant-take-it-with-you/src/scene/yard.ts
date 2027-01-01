/** Outside: the front garden, the pavement, the road, and the other houses. */
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  type Color,
  CylinderGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { linesOf, OUTER, SIDES, STOREY, topOf, upright, wallsOf, YARD, type Fence, type HousePlan, type Plan } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { buildCompound, type Yard } from './compound';
import { box, brass, gloss, joined, lit, matt, paintwork, panel, type Spot } from './kit';
import { barrier, drawLump, lampPost, wheelieBin } from './lumps';
import { brick, facade, roofTiles } from './outdoors';
import { hedge, shrub, tree, tufts } from './plants';
import { skyDome, stuffs, textured, type Stuffs } from './stuffs';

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

/** A garden at the front: lawn, path, low wall with a gate standing open, a bed under the windows gone to seed. */
function frontGarden(root: Group, plan: Plan, house: HousePlan, rng: Rng, use: Stuffs): void {
  const { outer, gate, plot, brick: kind, storeys, drive } = house;
  const eaves = topOf({ storeys });
  const { wall, pavement } = linesOf(plan);
  const { ground } = YARD;
  const { paving, lawn, stone, ply, green, soil } = use;
  const bricks = use.bricks(kind);
  const front = outer.z0;
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));
  const path = 0.6;
  // Grass, but for the path and wherever the car went.
  const strips = [[gate - path, gate + path] as const, ...(drive ? [drive] : [])].sort((a, b) => a[0] - b[0]);
  const edges = [plot.x0, ...strips.flat(), plot.x1];
  const lawns = Array.from({ length: strips.length + 1 }, (_, i) => [edges[i * 2]!, edges[i * 2 + 1]!] as const).filter(([a, b]) => b - a > 0.02);
  for (const [a, b] of lawns) flat(a, b, wall, front, ground, lawn);
  flat(gate - path, gate + path, pavement, front, ground, paving);
  for (const side of [-1, 1]) root.add(box([0.05, 0.07, front - wall], [gate + side * (path + 0.025), ground, (front + wall) / 2], stone));
  if (drive) {
    const [a, b] = drive;
    flat(a, b, pavement, front, ground + 0.003, use.tarmac);
    for (const x of [a + 0.03, b - 0.03]) root.add(box([0.06, 0.08, front - wall], [x, ground, (front + wall) / 2], stone));
  }

  const { thick, height } = YARD.wall;
  const post = YARD.gateWide / 2;
  const wallZ = wall - thick / 2;
  for (const [a, b] of wallsOf(house)) {
    const [c, d] = [a > plot.x0 + 0.01 ? a : null, b < plot.x1 - 0.01 ? b : null];
    lowWall(root, c === null ? a : a + 0.2, d === null ? b : b - 0.2, wallZ, bricks, stone);
    for (const x of [...(c === null ? [] : [c + 0.13]), ...(d === null ? [] : [d - 0.13])]) {
      root.add(box([0.32, height + 0.2, 0.32], [x, ground + height / 2 + 0.1, wallZ], bricks), box([0.4, 0.07, 0.4], [x, ground + height + 0.23, wallZ], stone));
    }
  }
  // The gate itself, wide open against the wall, on whichever side there's wall to open it against.
  const swing = drive && drive[0] > gate ? -1 : 1;
  const gateX = gate + swing * (post + 0.04);
  for (let i = 0; i < 8; i++) root.add(box([0.075, 0.74 + Math.sin((i / 7) * Math.PI) * 0.1, 0.018], [gateX + swing * (0.12 + i * 0.12), ground + 0.45, wall + 0.075], ply));
  for (const y of [0.22, 0.66]) root.add(box([1, 0.07, 0.03], [gateX + swing * 0.52, ground + y, wall + 0.05], ply));

  const beds: (readonly [number, number])[] = [];
  for (const [a, b] of [[outer.x0 + 0.3, gate - 1.1], [gate + 1.1, outer.x1 - 0.3]] as const) {
    if (!drive || drive[1] < a || drive[0] > b) beds.push([a, b]);
    else beds.push([a, drive[0] - 0.1], [drive[1] + 0.1, b]);
  }
  for (const [a, b] of beds) {
    if (b - a < 0.8) continue;
    root.add(box([b - a, 0.05, 0.42], [(a + b) / 2, ground + 0.01, front - 0.25], soil));
    for (let x = a + 0.25; x < b - 0.2; x += between(rng, 0.42, 0.8)) root.add(shrub(x, front - 0.27, between(rng, 0.13, 0.22), between(rng, 0.2, 0.5), rng() * 9, green));
  }
  root.add(box([0.07, eaves + 0.1, 0.07], [outer.x1 - 0.12, eaves / 2 - 0.05, front - 0.045], gloss('#4a4742')));
  root.add(
    tufts(rng, [
      ...lawns.map(([a, b]) => [a + 0.03, b - 0.03, wall, front - 0.5, Math.round(150 * Math.max(b - a - 0.06, 0))] as const),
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
  const busy = plan.lumps.filter(({ x, z }) => x > plot.x0 && x < plot.x1 && z > outer.z1);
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
export function buildYard(plan: Plan): Yard {
  if (plan.fence) return buildCompound(plan, plan.fence);
  const { houses, exit = 0 } = plan;
  const [first, last] = [houses[0]!, houses.at(-1)!];
  const rng = makeRng(307 + Math.abs(Math.round(first.gate * 1000 + last.gate * 100)));
  const root = new Group();
  const use = stuffs();
  const { paving, lawn, green, tiles, stone } = use;
  const { wall, pavement, kerb, road, far, left, right } = linesOf(plan);
  const { ground } = YARD;
  const low = YARD.road;
  const [x0, x1] = [first.plot.x0, last.plot.x1];
  const [w0, w1] = [left - 32, right + 32];
  const middle = (w0 + w1) / 2;
  const front = Math.min(...houses.map(({ outer }) => outer.z0));
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));

  for (const house of houses) {
    frontGarden(root, plan, house, rng, use);
    backGarden(root, plan, house, rng, use);
  }
  for (const { kind, along, x, z, into } of plan.doors) {
    if (kind !== 'front' && kind !== 'back') continue;
    const out = -into * (OUTER / 2 + 0.21);
    const [sx, sz] = along === 'x' ? [x, z + out] : [x + out, z];
    root.add(box(along === 'x' ? [1.24, 0.1, 0.42] : [0.42, 0.1, 1.24], [sx, -0.08, sz], stone));
    if (kind === 'front') root.add(box([0.62, 0.012, 0.32], [sx, -0.024, sz], matt('#4d3f30')));
  }

  // Road, kerbs and pavements, both ways into the fog. The kerb goes down where a car would cross it.
  flat(w0, w1, kerb, pavement, ground, paving);
  let from = w0;
  for (const drive of houses.flatMap((house) => (house.drive ? [house.drive] : []))) {
    const [a, b] = drive;
    root.add(box([a - from, 0.2, YARD.kerb], [(from + a) / 2, ground - 0.1 + 0.004, (kerb + road) / 2], stone));
    const slope = box([b - a, 0.2, YARD.kerb + 0.03], [(a + b) / 2, ground - 0.147, (kerb + road) / 2 - 0.012], stone);
    slope.rotation.x = -0.4;
    root.add(slope);
    from = b;
  }
  root.add(box([w1 - from, 0.2, YARD.kerb], [(from + w1) / 2, ground - 0.1 + 0.004, (kerb + road) / 2], stone));
  flat(w0, w1, far, road, low, use.tarmac);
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
  for (const lump of plan.lumps) root.add(drawLump(lump, green));
  // Posts for the gates to hang on and shut against.
  for (const { kind, x, z, width, height } of plan.doors) {
    if (kind === 'gate') for (const side of [-1, 1]) root.add(box([0.09, height + 0.14, 0.09], [x + side * (width / 2 + 0.05), ground + (height + 0.14) / 2, z], use.ply));
  }
  root.add(tufts(rng, [[x0, x1, kerb - 0.02, kerb + 0.05, 260]]));

  // Next door, over the road, and on down. The way in is a lane, with a hedge along it.
  const wallZ = wall - YARD.wall.thick / 2;
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [w0, x0] : [x1, w1];
    flat(a, b, wall, front + 0.1, ground, lawn);
    if (side === exit) {
      const [c, d] = side < 0 ? [w0, x0 - 0.75] : [x1 + 0.75, w1];
      const pieces = Math.round((d - c) / 9);
      for (let i = 0; i < pieces; i++) root.add(hedge(c + ((d - c) * i) / pieces, c + ((d - c) * (i + 1)) / pieces + 0.04, pavement + 0.02, pavement + 0.95, 2.05 + between(rng, -0.1, 0.22), i * 5 + 2, green, 0.21));
      for (let x = c + 3; x < d - 1; x += between(rng, 5, 9)) root.add(tree(x, pavement + between(rng, 2.4, 6), between(rng, 3.6, 5.8), Math.round(x * 10) + 400, green));
      root.add(tufts(rng, [[side < 0 ? left - 6 : x1, side < 0 ? x0 : right + 6, pavement - 0.16, pavement + 0.02, 700]]));
      continue;
    }
    for (let i = 0; i < 3; i++) {
      const edge = side < 0 ? first.outer.x0 : last.outer.x1;
      root.add(neighbour(edge + side * (8.2 + i * 13), front + 0.1, -1, KINDS[(i + (side > 0 ? 1 : 0)) % 4]!, 2 + i * 2 + (side > 0 ? 1 : 0), tiles));
    }
    lowWall(root, side < 0 ? w0 : x1 + 0.4, side < 0 ? x0 - 0.4 : w1, wallZ, use.bricks(side < 0 ? 'buff' : 'red'), stone);
  }
  for (let x = w0 + 6, i = 0; x < w1; x += 13, i++) {
    root.add(neighbour(x + 3, far - 8, 1, KINDS[(i + 1) % 4]!, 20 + i, tiles));
    root.add(hedge(x - 3.4, x - 2.9 + (i % 2 ? 2 : 4), far - 2.9, far - 2.3, 1.3 + (i % 2) * 0.2, i, green, 0.21));
  }
  lowWall(root, w0, w1, far - 2.1, use.bricks('grey'), stone, 0.7);

  // Streets from before it could be driven have their lamp posts where they always were.
  if (!plan.start) {
    const { van: g } = plan;
    root.add(lampPost(g + 3.4, kerb + 0.35, -1), lampPost(g - 17, kerb + 0.35, -1), lampPost(g - 6, far - 0.4, 1), wheelieBin(g + 4, far - 0.5, 3.0, '#3f4f42', false), wheelieBin(g - 5, far - 0.5, 3.3, '#5b4a3c', true));
  }
  // Shut at one end, or both if it has been like that a while.
  if (exit !== -1) root.add(barrier(left, far, pavement, kerb, 1));
  if (exit !== 1) root.add(barrier(right, far, pavement, kerb, -1));
  const poles = matt('#6b5a48');
  const wire = lit(new MeshBasicMaterial({ color: '#8b867a' }));
  for (let x = x0 - 20; x < x1 + 10; x += 26) {
    for (const at of [x, x + 26]) root.add(box([0.2, 7, 0.2], [at, 3.4, far - 1.6], poles), box([1.3, 0.1, 0.1], [at, 6.5, far - 1.6], poles));
    for (const off of [-0.55, 0.55]) {
      const sag = new CatmullRomCurve3([new Vector3(x, 6.55, far - 1.6 + off * 0.1), new Vector3(x + 13, 5.7, far - 1.6 + off * 0.1), new Vector3(x + 26, 6.55, far - 1.6 + off * 0.1)]);
      root.add(new Mesh(new TubeGeometry(sag, 24, 0.012, 4), wire));
    }
  }
  // Over the back fences: grass, trees, and the next street's roofs.
  const end = Math.max(...houses.map(({ plot }) => plot.z1));
  for (const { plot } of houses) if (end - plot.z1 > 0.02) flat(plot.x0, plot.x1, plot.z1, end, ground, lawn);
  flat(w0, w1, end, end + 26, ground, lawn);
  flat(w0, x0, front + 0.1, end, ground, lawn);
  flat(x1, w1, front + 0.1, end, ground, lawn);
  for (let x = w0 + 6, i = 0; x < w1; x += 13, i++) root.add(neighbour(x + between(rng, -1, 1), end + 9.5, -1, KINDS[(i * 3 + 1) % 4]!, 40 + i, tiles));
  for (let x = x0 - 8; x < x1 + 8; x += between(rng, 4, 8)) root.add(tree(x, end + between(rng, 2.2, 6.5), between(rng, 3.4, 5.6), Math.round(x * 10) + 900, green));

  const still = joined(root);
  root.clear();
  root.add(still);
  return { root, dome: skyDome(), gates: null };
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
