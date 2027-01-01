/** What stands about out of doors: bins, sheds, parked cars, lamp posts, and whatever has been left in the road. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, type Material, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, TubeGeometry, Vector3 } from 'three';
import { shiny } from '../art/build';
import { wood } from '../art/surfaces';
import { footOf, LUMPS, YARD, type Lump } from '../house/plan';
import { between, makeRng } from '../rng';
import { box, gloss, matt, type Spot } from './kit';
import { iron } from './outdoors';
import { shrub } from './plants';

export function wheelieBin(x: number, z: number, turn: number, colour: string, open: boolean): Group {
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

export function lampPost(x: number, z: number, out: number): Group {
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
export function barrier(x: number, z0: number, z1: number, kerb: number, facing: number): Group {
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
function car(lump: Lump): Group {
  const { seed } = lump;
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
  if (seed % 2) group.rotation.y = Math.PI;
  return put(group, lump);
}

/** Two bins side by side, as they were the last time anyone thought they'd be emptied. */
function bins({ x, z, seed }: Lump): Group {
  const group = new Group();
  const colours = ['#3f4f42', '#4a4f56', '#5b4a3c'];
  group.add(wheelieBin(x - 0.33, z, 0.07, colours[seed % 3]!, seed % 2 === 0), wheelieBin(x + 0.33, z + 0.02, -0.09, colours[(seed + 1) % 3]!, seed % 3 === 0));
  return group;
}

/** Stands something made round its own middle where it goes, and turns it if it lies across. */
function put(made: Group, lump: Lump): Group {
  const group = new Group();
  group.add(made);
  group.position.set(lump.x, footOf(lump), lump.z);
  if (lump.turn) group.rotation.y = Math.PI / 2;
  return group;
}

/** A tube from one place to another. */
export function pole(from: Spot, to: Spot, thick: number, material: Material, sides = 8): Mesh {
  const [a, b] = [new Vector3(...from), new Vector3(...to)];
  const mesh = new Mesh(new CylinderGeometry(thick, thick, a.distanceTo(b), sides), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** One sheet of corrugated iron, standing up and facing along z. */
export function sheet(wide: number, tall: number, seed: number): Mesh {
  const ridges = Math.round(wide / 0.076);
  const geometry = new PlaneGeometry(wide, tall, ridges * 4, 1);
  const p = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, Math.sin((p.getX(i) / wide) * ridges * Math.PI * 2) * 0.012);
    uv.setXY(i, p.getX(i) + seed * 0.37, p.getY(i) + seed * 0.61);
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, rusty());
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
let rust: MeshStandardMaterial | null = null;
const rusty = () => (rust ??= new MeshStandardMaterial({ map: iron(), roughness: 0.62, metalness: 0.18, side: DoubleSide }));

/** One pallet, lying flat with its top at 14 cm. */
export function pallet(seed: number, material: Material): Group {
  const group = new Group();
  const rng = makeRng(seed + 31);
  for (const z of [-0.45, 0, 0.45]) {
    group.add(box([1.18, 0.018, 0.09], [0, 0.01, z], material));
    for (const x of [-0.53, 0, 0.53]) group.add(box([0.13, 0.085, 0.09], [x, 0.062, z], material));
  }
  for (let i = 0; i < 7; i++) if (rng() > 0.07) group.add(box([0.1, 0.018, 0.98], [-0.54 + i * 0.18, 0.118, between(rng, -0.01, 0.01)], material));
  return group;
}

/** Full of somebody's kitchen, and never collected. */
function skip(lump: Lump): Group {
  const group = new Group();
  const [long, high, wide] = LUMPS.skip;
  const rng = makeRng(lump.seed + 5);
  const paint = gloss(['#a3833a', '#5f6e58', '#7c4a38'][lump.seed % 3]!);
  const dark = matt('#2c2a26');
  // Sloping at both ends, and open on top.
  const outline = new Shape();
  ([[-long / 2 + 0.62, 0.06], [long / 2 - 0.62, 0.06], [long / 2, high - 0.16], [-long / 2, high - 0.16]] as const).forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
  for (const side of [-1, 1]) {
    const face = new Mesh(new ExtrudeGeometry(outline, { depth: 0.03, bevelEnabled: false }), paint);
    face.position.z = side * (wide / 2 - 0.03) - 0.015;
    face.castShadow = face.receiveShadow = true;
    group.add(face);
    for (const x of [-0.72, 0, 0.72]) group.add(box([0.07, high - 0.3, 0.04], [x, high / 2, side * (wide / 2 - 0.005)], paint));
    for (const x of [-0.95, 0.95]) group.add(pole([x, high * 0.62, side * (wide / 2 - 0.04)], [x, high * 0.62, side * (wide / 2 + 0.06)], 0.035, dark));
    group.add(box([long, 0.07, 0.07], [0, high - 0.15, side * (wide / 2 - 0.035)], paint));
    const end = box([0.03, Math.hypot(0.62, high - 0.22), wide - 0.06], [side * (long / 2 - 0.31), (high - 0.1) / 2, 0], paint);
    end.rotation.z = -side * Math.atan2(0.62, high - 0.22);
    group.add(end, box([0.07, 0.07, wide], [side * (long / 2 - 0.035), high - 0.15, 0], paint));
  }
  group.add(box([long - 1.2, 0.06, wide - 0.1], [0, 0.05, 0], dark), box([long - 0.3, 0.04, wide - 0.08], [0, high - 0.42, 0], matt('#6e675a')));
  // Rubble, old boards and a cupboard door.
  const rubble = [matt('#8d8674'), matt('#7a5a4c'), matt('#a39a87'), wood('pale')];
  for (let i = 0; i < 26; i++) {
    const long0 = rng() < 0.3;
    const one = box(long0 ? [between(rng, 0.7, 1.3), 0.03, between(rng, 0.1, 0.3)] : [between(rng, 0.1, 0.26), between(rng, 0.07, 0.15), between(rng, 0.1, 0.2)], [0, 0, 0], rubble[long0 ? 3 : Math.floor(rng() * 3)]!);
    one.position.set(between(rng, -1.15, 1.15), high - 0.36 + between(rng, 0, 0.12), between(rng, -0.6, 0.6));
    one.rotation.set(between(rng, -0.25, 0.25), rng() * 3, between(rng, -0.25, 0.25));
    group.add(one);
  }
  return put(group, lump);
}

/** A hole somebody dug and went home from, with barriers round it and a heap of what came out. */
function works(lump: Lump): Group {
  const group = new Group();
  const [long, , wide] = LUMPS.works;
  const rng = makeRng(lump.seed + 9);
  const orange = gloss('#b4532f');
  const pale = gloss('#d8d2c2');
  const foot = matt('#33302b');
  const rail = (w: number, x: number, z: number, turn: number) => {
    const one = new Group();
    one.add(box([w, 0.19, 0.04], [0, 0.88, 0], orange), box([w - 0.06, 0.12, 0.03], [0, 0.66, 0], pale), box([w, 0.14, 0.04], [0, 0.27, 0], orange));
    for (const end of [-1, 1]) one.add(box([0.05, 0.95, 0.045], [end * (w / 2 - 0.05), 0.5, 0], orange), box([0.14, 0.06, 0.4], [end * (w / 2 - 0.2), 0.03, 0], foot));
    one.position.set(x, 0, z);
    one.rotation.y = turn;
    group.add(one);
  };
  for (const side of [-1, 1]) {
    for (const half of [-1, 1]) rail(long / 2 - 0.2, half * (long / 4 - 0.06), side * (wide / 2 - 0.21), side * half * 0.03);
    rail(wide - 0.62, side * (long / 2 - 0.21), 0, Math.PI / 2);
  }
  // The cut edge, and the dark inside it.
  group.add(box([1.5, 0.012, 0.9], [-0.25, 0.008, 0.1], matt('#1a1815')), box([1.6, 0.008, 1], [-0.25, 0.006, 0.1], matt('#4b4840')));
  const soil = matt('#5d4f3e');
  for (let i = 0; i < 16; i++) {
    const lump0 = new Mesh(new CylinderGeometry(between(rng, 0.03, 0.1), between(rng, 0.14, 0.26), between(rng, 0.14, 0.3), 6), soil);
    lump0.position.set(0.82 + between(rng, -0.16, 0.16), between(rng, 0.06, 0.2), between(rng, -0.55, 0.5));
    lump0.rotation.y = rng() * 3;
    lump0.castShadow = lump0.receiveShadow = true;
    group.add(lump0);
  }
  return put(group, lump);
}

/** Half a tree, down since some storm. */
function branch(lump: Lump, green: Material): Group {
  const group = new Group();
  const [long, high, wide] = LUMPS.branch;
  const rng = makeRng(lump.seed + 17);
  const bark = matt('#5a4a3a');
  const end: Spot = [long / 2 - 0.5, 0.42, 0.1];
  group.add(pole([-long / 2 + 0.05, 0.16, -0.1], [0, 0.24, 0.04], 0.13, bark), pole([0, 0.24, 0.04], end, 0.085, bark));
  for (let i = 0; i < 7; i++) {
    const x = between(rng, -0.7, long / 2 - 0.6);
    group.add(pole([x, 0.24, 0], [x + between(rng, 0.2, 0.6), between(rng, 0.3, high - 0.15), between(rng, -1, 1) * (wide / 2 - 0.15)], between(rng, 0.02, 0.04), bark, 6));
  }
  for (let i = 0; i < 6; i++) {
    const size = between(rng, 0.22, 0.36);
    const blob = shrub(between(rng, -0.3, long / 2 - 0.45), between(rng, -0.3, 0.3), size, size * 1.9, rng() * 9, green);
    blob.position.y = between(rng, 0.26, high - size);
    group.add(blob);
  }
  return put(group, lump);
}

function pallets(lump: Lump): Group {
  const group = new Group();
  for (let i = 0; i < 6; i++) {
    const one = pallet(lump.seed * 7 + i, wood(i % 3 ? 'pale' : 'pine'));
    one.position.y = i * 0.14;
    one.rotation.y = Math.sin(lump.seed * 3 + i * 2.1) * 0.045;
    group.add(one);
  }
  return put(group, lump);
}

function drums(lump: Lump): Group {
  const group = new Group();
  for (const [x, colour] of [[-0.31, '#4d5d68'], [0.31, '#7c4a38']] as const) {
    const paint = gloss(colour);
    const body = new Mesh(new CylinderGeometry(0.285, 0.285, 0.86, 22), paint);
    body.position.set(x, 0.44, x * 0.06);
    body.castShadow = body.receiveShadow = true;
    group.add(body);
    for (const y of [0.02, 0.3, 0.58, 0.87]) {
      const hoop = new Mesh(new CylinderGeometry(0.296, 0.296, 0.022, 22), paint);
      hoop.position.set(x, y, x * 0.06);
      group.add(hoop);
    }
  }
  return put(group, lump);
}

/** What was left of the scaffolding. */
function poles(lump: Lump): Group {
  const group = new Group();
  const [long] = LUMPS.poles;
  const steel = gloss('#8a8c84');
  const rng = makeRng(lump.seed + 3);
  const thick = 0.027;
  for (let row = 0, y = 0.1; row < 4; row++, y += thick * 1.75) {
    for (let i = 0; i < 7 - row; i++) {
      const z = (i - (6 - row) / 2) * thick * 2.05;
      const off = between(rng, -0.12, 0.12);
      group.add(pole([-long / 2 + 0.16 + off, y, z], [long / 2 - 0.16 + off, y, z], thick, steel));
    }
  }
  for (const x of [-long / 3, long / 3]) group.add(box([0.1, 0.072, 0.46], [x, 0.036, 0], wood('pine')));
  return put(group, lump);
}

/** Catches what comes off the roof. */
function butt(lump: Lump): Group {
  const group = new Group();
  const plastic = gloss('#3c4a3f');
  const body = new Mesh(new CylinderGeometry(0.28, 0.24, 0.84, 22), plastic);
  body.position.y = 0.66;
  body.castShadow = body.receiveShadow = true;
  const lid = new Mesh(new CylinderGeometry(0.29, 0.29, 0.03, 22), plastic);
  lid.position.y = 1.08;
  const foot = new Mesh(new CylinderGeometry(0.25, 0.28, 0.24, 18), plastic);
  foot.position.y = 0.12;
  foot.castShadow = true;
  group.add(body, lid, foot, box([0.03, 0.03, 0.08], [0, 0.36, -0.27], gloss('#26241f')));
  return put(group, lump);
}

function tyres(lump: Lump): Group {
  const group = new Group();
  const rubber = matt('#26241f');
  for (let i = 0; i < 4; i++) {
    const ring = new Mesh(new CylinderGeometry(0.325, 0.325, 0.17, 24), rubber);
    ring.position.set(Math.sin(i * 2.3 + lump.seed) * 0.02, 0.09 + i * 0.185, Math.cos(i * 1.9) * 0.02);
    ring.castShadow = ring.receiveShadow = true;
    const hole = new Mesh(new CylinderGeometry(0.19, 0.19, 0.176, 20), matt('#12110f'));
    hole.position.copy(ring.position);
    group.add(ring, hole);
  }
  return put(group, lump);
}

/** Any of them. */
export function drawLump(lump: Lump, green: Material): Group {
  switch (lump.kind) {
    case 'shed':
      return shed(lump);
    case 'bins':
      return bins(lump);
    case 'car':
      return car(lump);
    case 'greenhouse':
      return greenhouse(lump, green);
    case 'lamp':
      // It hangs out over the road, whichever side that is.
      return lampPost(lump.x, lump.z, lump.z > ROAD_MIDDLE ? -1 : 1);
    case 'skip':
      return skip(lump);
    case 'works':
      return works(lump);
    case 'branch':
      return branch(lump, green);
    case 'pallets':
      return pallets(lump);
    case 'drums':
      return drums(lump);
    case 'poles':
      return poles(lump);
    case 'butt':
      return butt(lump);
    case 'tyres':
      return tyres(lump);
  }
}
/** Every street is laid out from the same line. */
const ROAD_MIDDLE = -4.68 - YARD.wall.thick - YARD.pavement - YARD.kerb - YARD.roadWide / 2;
