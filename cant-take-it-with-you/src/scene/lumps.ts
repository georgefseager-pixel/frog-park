/** What stands about out of doors: bins, sheds, parked cars, lamp posts, and whatever has been left in the road. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, type Material, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, TubeGeometry, Vector3 } from 'three';
import { shiny } from '../art/build';
import { wood } from '../art/surfaces';
import { around, footOf, LUMPS, OUTHOUSES, outhouseWalls, YARD, type DoorPlan, type Lump, type Plan } from '../house/plan';
import { between, makeRng } from '../rng';
import { drawCar } from './cars';
import { box, brass, gloss, joined, matt, type Hole, type Spot } from './kit';
import { board, container, forklift, lorry } from './machinery';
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

/** What sheds get painted with. */
const STAINS = ['#5d4c39', '#4a5547', '#6a5340'] as const;
const stainOf = ({ seed }: Lump) => gloss(STAINS[seed % STAINS.length]!);

/** Boards on a frame, a felt roof, a window nobody has cleaned, and a bench along the back. `shut` is for ones that can't be got into. */
function shed(lump: Lump, shut: boolean): Group {
  const group = new Group();
  const [wide, high, deep] = LUMPS.shed;
  const { thick, eaves, door, shelves } = OUTHOUSES.shed;
  const { x0, x1, z0, z1 } = outhouseWalls({ ...lump, x: 0, z: 0, kind: 'shed' });
  const stain = stainOf(lump);
  const dark = gloss('#3b3226');
  const bare = wood('pine');
  const lining = 0.018;
  const doorway: Hole = { from: door.at - door.width / 2, to: door.at + door.width / 2, low: 0, high: door.height };
  const window: Hole = { from: 0.28, to: 0.88, low: 1.02, high: 1.52 };
  // Boards on both sides of it, every other one standing proud and lapping over its neighbours.
  const inner = thick - lining;
  const boards = (rows: number, lap: number, proud: number, holes: readonly Hole[], from: number, to: number, add: (size: [long: number, tall: number, through: number], along: number, y: number) => void) => {
    const tall = eaves / rows;
    for (let i = 0; i < rows; i++) {
      const over = i % 2 ? lap : 0;
      const row = { x0: from, x1: to, z0: Math.max(0, i * tall - over), z1: Math.min(eaves, (i + 1) * tall + over) };
      for (const { x0: left, x1: right, z0: low, z1: top } of around(row, holes.map((hole) => ({ x0: hole.from - 0.005, x1: hole.to + 0.005, z0: hole.low - 0.005, z1: hole.high + 0.005 })))) add([right - left, top - low, i % 2 ? proud : 0], (left + right) / 2, (low + top) / 2);
    }
  };
  const out = inner - 0.01;
  for (const side of [-1, 1]) {
    boards(12, 0.005, 0.006, [], z0 + 0.02, z1 - 0.02, ([long, tall, more], along, y) => group.add(box([out + more * 0.5, tall, long], [side * (x1 - inner + (out + more * 1.5) / 2), y, along], stain)));
    boards(9, 0.004, 0.004, [], z0 + thick - 0.004, z1 - thick + 0.004, ([long, tall, more], along, y) => group.add(box([lining + more * 0.5, tall, long], [side * (x1 - thick + (lining - more * 1.5) / 2), y, along], bare)));
  }
  for (const [end, holes] of [[-1, [doorway, window]], [1, []]] as const) {
    boards(12, 0.005, 0.006, holes, x0 - 0.007, x1 + 0.007, ([long, tall, more], along, y) => group.add(box([long, tall, out + more * 0.5], [along, y, end * (z1 - inner + (out + more * 1.5) / 2)], stain)));
    boards(9, 0.004, 0.004, holes, x0 + inner, x1 - inner, ([long, tall, more], along, y) => group.add(box([long, tall, lining + more * 0.5], [along, y, end * (z1 - thick + (lining - more * 1.5) / 2)], bare)));
  }
  // Frames round the door and the window, and what's left of the glass.
  const face = z0 - 0.011;
  for (const { from, to, low: sill, high: head } of [doorway, window]) {
    const low = sill || -0.008;
    for (const side of [from - 0.022, to + 0.022]) group.add(box([0.044, head - low, thick + 0.03], [side, (low + head) / 2, z0 + thick / 2 - 0.006], dark));
    group.add(box([to - from + 0.088, 0.05, thick + 0.034], [(from + to) / 2, head + 0.0251, z0 + thick / 2 - 0.006], dark));
    if (sill) group.add(box([to - from + 0.14, 0.035, thick + 0.07], [(from + to) / 2, low - 0.0176, z0 + thick / 2 - 0.012], dark));
  }
  const middle = (window.from + window.to) / 2;
  group.add(box([0.022, window.high - window.low, 0.024], [middle, (window.low + window.high) / 2, z0 + thick / 2], dark), glazing(window.to - window.from, window.high - window.low, [middle, (window.low + window.high) / 2, z0 + thick / 2 + 0.008], 0, 0.42));
  if (shut) {
    const leaf = shedDoor(door.width, door.height, stain);
    leaf.position.set(door.at - door.width / 2, 0, face + 0.02);
    group.add(leaf, box([0.95, 0.11, 0.025], [door.at, 0.95, face - 0.03], dark));
  }
  // The frame it all hangs on, from indoors.
  for (const x of [x0 + thick + 0.018, x1 - thick - 0.018]) for (const z of [z0 + thick + 0.018, 0.05]) group.add(box([0.036, eaves - 0.002, 0.036], [x, eaves / 2, z], bare));
  // Two gables, and a shallow roof over them.
  const rise = high - eaves - 0.06;
  const gable = new Shape();
  gable.moveTo(x0, 0);
  gable.lineTo(x1, 0);
  gable.lineTo(0, rise);
  for (const z of [z0 + 0.004, z1 - 0.034]) {
    const end = new Mesh(new ExtrudeGeometry(gable, { depth: 0.03, bevelEnabled: false }), stain);
    end.position.set(0, eaves - 0.002, z);
    end.castShadow = end.receiveShadow = true;
    group.add(end);
  }
  const felt = matt('#38362f');
  const [half, angle] = [wide / 2, Math.atan2(rise, x1)];
  for (const side of [-1, 1]) {
    const slope = new Group();
    slope.add(box([half / Math.cos(angle), 0.022, deep], [0, 0.028, 0], felt), box([half / Math.cos(angle) - 0.01, 0.014, deep - 0.02], [0, 0.0085, 0], bare));
    slope.position.set((side * half) / 2, eaves + rise - (half / 2) * Math.tan(angle), 0);
    slope.rotation.z = -side * angle;
    group.add(slope);
  }
  group.add(box([0.05, 0.05, deep - 0.12], [0, eaves + rise - 0.045, 0], bare));
  group.add(box([x1 - x0 - thick * 2, 0.02, z1 - z0 - thick * 2], [0, -0.005, 0], wood('oak')));
  for (const shelf of shelves) group.add(...shelving(shelf, x0 + thick, x1 - thick, z1 - thick, bare));
  return put(group, lump);
}

/** A board along the back, and whatever's holding it up. */
function shelving({ top, deep, thick }: { readonly top: number; readonly deep: number; readonly thick: number }, x0: number, x1: number, back: number, material: Material): Mesh[] {
  const board = box([x1 - x0 - 0.002, thick, deep - 0.001], [(x0 + x1) / 2, top - thick / 2, back - deep / 2 - 0.0005], material);
  if (top > 1.2) {
    // Brackets.
    return [board, ...[0.14, 0.5, 0.86].flatMap((t) => [box([0.03, 0.03, deep * 0.8], [x0 + (x1 - x0) * t, top - thick - 0.0152, back - deep * 0.4 - 0.001], material), box([0.0295, 0.16, 0.03], [x0 + (x1 - x0) * t, top - thick - 0.112, back - 0.016], material)])];
  }
  const leg = top - thick;
  return [board, ...[x0 + 0.045, x1 - 0.045].map((x) => box([0.05, leg - 0.006, 0.05], [x, leg / 2 + 0.0025, back - deep + 0.05], material)), box([x1 - x0 - 0.14, 0.07, 0.022], [(x0 + x1) / 2, leg - 0.0352, back - deep + 0.05], material)];
}

/** Old glass, gone green at the edges. */
function glazing(wide: number, tall: number, at: Spot, turn: number, opacity = 0.2): Mesh {
  const glass = shiny('#a9b6ad', 0.12, 0, 0.8);
  Object.assign(glass, { transparent: true, opacity, side: DoubleSide, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(wide, tall), glass);
  mesh.position.set(...at);
  mesh.rotation.y = turn;
  return mesh;
}

/** A shed's door, from its hinge. Its back is the side you see from the garden. */
export function shedDoor(width: number, height: number, stain: Material): Group {
  const group = new Group();
  const dark = gloss('#3b3226');
  const [wide, tall] = [width - 0.014, height - 0.024];
  const count = 7;
  for (let i = 0; i < count; i++) group.add(box([wide / count - 0.005, tall - (i % 2) * 0.004, 0.02], [0.007 + ((i + 0.5) * wide) / count, tall / 2 + 0.014, -0.004], stain));
  group.add(box([wide - 0.01, tall - 0.012, 0.01], [width / 2, tall / 2 + 0.014, -0.003], stain));
  // Ledges and a brace on the inside, and a bolt and its hinges on the out.
  for (const y of [0.24, tall - 0.22]) group.add(box([wide - 0.05, 0.1, 0.02], [width / 2, y, 0.0162], dark));
  const brace = box([Math.hypot(wide - 0.16, tall - 0.56), 0.085, 0.0185], [width / 2, tall / 2 + 0.01, 0.0158], dark);
  brace.rotation.z = Math.atan2(tall - 0.56, wide - 0.16);
  const iron = matt('#2c2a27');
  group.add(brace, box([0.2, 0.03, 0.012], [width - 0.11, 1.0, -0.0195], iron), box([0.05, 0.07, 0.016], [width - 0.16, 1.0, -0.0205], iron), box([0.1, 0.03, 0.02], [width - 0.1, 1.0, 0.0165], iron));
  for (const y of [0.25, tall - 0.21]) group.add(box([0.3, 0.035, 0.006], [0.16, y, -0.0172], iron));
  return group;
}

/** A greenhouse's: a frame, and glass you can see through. */
export function glassDoor(width: number, height: number): Group {
  const group = new Group();
  const frame = gloss('#aeb1a8');
  const [wide, tall] = [width - 0.016, height - 0.024];
  for (const x of [0.022, width - 0.022]) group.add(box([0.028, tall, 0.022], [x, tall / 2 + 0.014, 0], frame));
  for (const y of [0.0285, 0.82, tall]) group.add(box([wide - 0.057, 0.029, 0.021], [width / 2, y, 0], frame));
  group.add(box([wide - 0.058, 0.76, 0.006], [width / 2, 0.424, 0], gloss('#8d958b')), glazing(wide - 0.058, tall - 0.85, [width / 2, (tall + 0.82) / 2, 0], 0));
  for (const face of [-1, 1]) group.add(box([0.018, 0.16, 0.022], [width - 0.05, 0.98, face * 0.02], matt('#2c2a27')));
  return group;
}

/** The leaf of the door to one, to match it. */
export const outhouseDoor = ({ kind, width, height }: DoorPlan, lump: Lump | undefined): Group =>
  joined(kind === 'greenhouse' ? glassDoor(width, height) : shedDoor(width, height, stainOf(lump ?? { kind: 'shed', x: 0, z: 0, turn: 0, seed: 0 })));

const withered = new MeshStandardMaterial({ color: '#7a6a3c', roughness: 0.95, side: DoubleSide });

/** Up a cane, tied in twice, and dead. */
function tomato(rng: () => number, x: number, z: number): Mesh[] {
  const tall = between(rng, 1.05, 1.4);
  const cane = new Mesh(new CylinderGeometry(0.005, 0.006, tall, 6), matt('#a58c55'));
  cane.position.set(x, tall / 2 + 0.05, z);
  cane.castShadow = true;
  const up = tall * between(rng, 0.7, 0.92);
  const turn = rng() * 6;
  const stem = Array.from({ length: 7 }, (_, i) => new Vector3(x + Math.cos(turn + i * 1.1) * 0.016, 0.05 + (up * i) / 6, z + Math.sin(turn + i * 1.1) * 0.016));
  stem.push(stem.at(-1)!.clone().add(new Vector3(Math.cos(turn) * 0.07, -0.05, Math.sin(turn) * 0.07)));
  const vine = new Mesh(new TubeGeometry(new CatmullRomCurve3(stem), 26, 0.0045, 5), matt('#6b5a35'));
  vine.castShadow = true;
  // Everything on it has curled up and hung down.
  const position: number[] = [];
  for (let i = 0; i < 20; i++) {
    const [y, way] = [0.05 + up * between(rng, 0.16, 1), rng() * Math.PI * 2];
    const [long, wide, out] = [between(rng, 0.08, 0.17), between(rng, 0.016, 0.03), between(rng, 0.02, 0.085)];
    const [c, s] = [Math.cos(way), Math.sin(way)];
    const at = (along: number, side: number) => {
      const reach = 0.008 + out * Math.min(1, along * 2.2);
      const aside = side * wide * Math.sin(Math.PI * Math.min(0.98, along * 0.9 + 0.1));
      return [x + c * reach - s * aside, y + 0.02 * Math.sin(along * 3) - long * along ** 1.6, z + s * reach + c * aside] as const;
    };
    for (let k = 0; k < 3; k++) {
      const [a, b, c_, d] = [at(k / 3, -1), at(k / 3, 1), at((k + 1) / 3, -1), at((k + 1) / 3, 1)];
      position.push(...a, ...b, ...c_, ...b, ...d, ...c_);
    }
  }
  const leaves = new BufferGeometry();
  leaves.setAttribute('position', new Float32BufferAttribute(position, 3));
  leaves.computeVertexNormals();
  const foliage = new Mesh(leaves, withered);
  foliage.castShadow = foliage.receiveShadow = true;
  return [cane, vine, foliage];
}

/** Somebody's tomatoes, two months on. */
function greenhouse(lump: Lump, shut: boolean): Group {
  const group = new Group();
  const { seed } = lump;
  const rng = makeRng(seed + 11);
  const [, high] = LUMPS.greenhouse;
  const { thick, eaves, door, shelves } = OUTHOUSES.greenhouse;
  const { x0, x1, z0, z1 } = outhouseWalls({ ...lump, x: 0, z: 0, kind: 'greenhouse' });
  const frame = gloss('#aeb1a8');
  const bar = 0.028;
  const ridge = high - 0.03;
  const [w, d] = [x1 - x0 - bar, z1 - z0 - bar];
  const [front, back] = [-d / 2, d / 2];
  /** How high the roof is, so far out from the middle. */
  const roof = (px: number) => ridge - ((ridge - eaves) * Math.abs(px)) / (w / 2);
  const post = (px: number, pz: number, tall: number) => group.add(box([bar, tall, bar], [px, tall / 2, pz], frame));
  const [a, b] = [door.at - door.width / 2 - bar / 2, door.at + door.width / 2 + bar / 2];
  // The two sides, and the slopes over them.
  const bays = 3;
  const run = Math.hypot(w / 2, ridge - eaves);
  const pitch = Math.atan2(ridge - eaves, w / 2);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= bays; i++) {
      const pz = front + (i * d) / bays;
      post((side * w) / 2, pz, eaves);
      const rafter = box([run, bar, bar * 0.9], [(side * w) / 4, (eaves + ridge) / 2, pz], frame);
      rafter.rotation.z = -side * pitch;
      group.add(rafter);
      if (i === bays) continue;
      const middle = pz + d / bays / 2;
      group.add(glazing(d / bays - bar, eaves - 0.08, [(side * w) / 2, eaves / 2 + 0.02, middle], Math.PI / 2));
      // A few have gone from the top.
      if (rng() < 0.2) continue;
      const pane = glazing(run - bar, d / bays - bar, [(side * w) / 4, (eaves + ridge) / 2, middle], 0);
      pane.rotation.set(-Math.PI / 2, side * pitch, 0);
      group.add(pane);
    }
    for (const y of [0.024, eaves]) group.add(box([bar * 0.9, bar, d - bar], [(side * w) / 2, y, 0], frame));
  }
  group.add(box([bar * 1.4, bar * 1.2, d + bar], [0, ridge, 0], frame));
  // The ends, with the door in one of them.
  for (const pz of [front, back]) {
    const uprights = pz === front ? [a, b] : [-w / 6, w / 6];
    for (const px of uprights) post(px, pz, roof(px) - 0.012);
    group.add(box([w - bar, bar * 0.95, bar * 0.9], [0, eaves, pz], frame));
    const edges = [-w / 2, ...uprights, w / 2];
    edges.slice(0, -1).forEach((from, i) => {
      const to = edges[i + 1]!;
      const way = pz === front && i === 1;
      if (!way) group.add(box([to - from - bar, bar, bar * 0.9], [(from + to) / 2, 0.024, pz], frame), glazing(to - from - bar, eaves - 0.08, [(from + to) / 2, eaves / 2 + 0.02, pz], 0));
    });
    const gable = new Shape();
    gable.moveTo(-w / 2 + 0.03, 0.02);
    gable.lineTo(w / 2 - 0.03, 0.02);
    gable.lineTo(0, ridge - eaves - 0.01);
    const pane = glazing(1, 1, [0, eaves, pz], 0);
    pane.geometry.dispose();
    pane.geometry = new ShapeGeometry(gable);
    group.add(pane);
  }
  if (shut) {
    const leaf = glassDoor(door.width, door.height);
    leaf.position.set(door.at - door.width / 2, 0, front);
    group.add(leaf);
  }
  for (const shelf of shelves) group.add(...shelving(shelf, x0 + thick, x1 - thick, z1 - thick, wood('pine')));
  // A bed down one side, and what has come up in it since.
  const side = seed % 2 ? 1 : -1;
  const long = d - 0.62;
  const bed = side * (w / 2 - 0.16);
  group.add(box([0.27, 0.07, long], [bed, 0.0355, front + long / 2 + 0.06], matt('#4c3d2f')));
  for (let i = 0; i < 4; i++) group.add(...tomato(rng, bed + between(rng, -0.03, 0.03), front + 0.2 + (i * (long - 0.2)) / 3));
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
    for (const x of [-0.72, 0, 0.72]) group.add(box([0.07, high - 0.3, 0.04], [x, (high - 0.3) / 2 + 0.08, side * (wide / 2 - 0.005)], paint));
    for (const x of [-0.95, 0.95]) group.add(pole([x, high * 0.62, side * (wide / 2 - 0.04)], [x, high * 0.62, side * (wide / 2 + 0.06)], 0.035, dark));
    group.add(box([long, 0.07, 0.07], [0, high - 0.15, side * (wide / 2 - 0.035)], paint));
    const end = box([0.03, Math.hypot(0.62, high - 0.22), wide - 0.06], [side * (long / 2 - 0.31), (high - 0.1) / 2, 0], paint);
    end.rotation.z = -side * Math.atan2(0.62, high - 0.22);
    group.add(end, box([0.07, 0.07, wide], [side * (long / 2 - 0.035), high - 0.15, 0], paint));
  }
  group.add(box([long - 1.2, 0.06, wide - 0.1], [0, 0.05, 0], dark), box([long - 0.3, 0.04, wide - 0.08], [0, high - 0.42, 0], matt('#6e675a')));
  // Rubble, with old boards lying over it. Everything in it stays in it, clear of the sides, and no two things go through each other.
  const rubble = [matt('#8d8674'), matt('#7a5a4c'), matt('#a39a87')];
  const floor = high - 0.4;
  const [across, down] = [9, 4];
  for (let i = 0; i < across * down; i++) {
    if (rng() < 0.3) continue;
    const size = [between(rng, 0.11, 0.24), between(rng, 0.07, 0.13), between(rng, 0.1, 0.2)] as const;
    const one = box(size, [0, 0, 0], rubble[Math.floor(rng() * 3)]!);
    const [x, z] = [((i % across) + 0.5) / across - 0.5, (Math.floor(i / across) + 0.5) / down - 0.5];
    one.position.set(x * 2.55 + between(rng, -0.02, 0.02), floor + size[1] / 2 - 0.02, z * 1.5 + between(rng, -0.03, 0.03));
    one.rotation.y = between(rng, -0.4, 0.4);
    group.add(one);
  }
  const boards = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < boards; i++) {
    const [length, broad] = [between(rng, 0.9, 1.5), between(rng, 0.12, 0.28)];
    // As far round as there's room for it to lie.
    const turn = between(rng, -1, 1) * Math.asin(Math.min((wide - 0.3 - broad) / length, 1)) * 0.85;
    const reach = [(length * Math.cos(turn) + broad * Math.abs(Math.sin(turn))) / 2, (length * Math.abs(Math.sin(turn)) + broad * Math.cos(turn)) / 2] as const;
    const one = box([length, 0.028, broad], [0, 0, 0], wood('pale'));
    one.position.set(between(rng, -1, 1) * (1.35 - reach[0]), floor + 0.14 + i * 0.036, between(rng, -1, 1) * (wide / 2 - 0.1 - reach[1]));
    one.rotation.y = turn;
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
  group.add(box([1.5, 0.012, 0.9], [-0.25, 0.01, 0.1], matt('#1a1815')), box([1.6, 0.008, 1], [-0.25, 0.006, 0.1], matt('#4b4840')));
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

/** Beer crates and boxes of empties, stacked against a wall. */
function crates(lump: Lump): Group {
  const group = new Group();
  const rng = makeRng(lump.seed + 17);
  const plastics = [gloss('#8a3a2e'), gloss('#35506b'), gloss('#8d7434')];
  const glass = [gloss('#4d3a22'), gloss('#3d5638')];
  const [wide, tall, deep] = [0.43, 0.27, 0.33];
  for (const [x, count] of [[-0.235, 2 + (lump.seed % 3)], [0.235, 1 + (lump.seed % 4)]] as const) {
    for (let i = 0; i < Math.min(count, 4); i++) {
      const one = new Group();
      const paint = plastics[Math.floor(rng() * 3)]!;
      one.add(box([wide, 0.02, deep], [0, 0.01, 0], paint));
      for (const side of [-1, 1]) {
        for (const [low, high] of [[0.02, 0.1], [0.17, tall]] as const) {
          one.add(box([wide, high - low, 0.014], [0, (low + high) / 2, side * (deep / 2 - 0.007)], paint), box([0.014, high - low, deep - 0.028], [side * (wide / 2 - 0.007), (low + high) / 2, 0], paint));
        }
        for (const end of [-1, 1]) one.add(box([0.03, tall - 0.02, 0.03], [end * (wide / 2 - 0.016), tall / 2 + 0.01, side * (deep / 2 - 0.016)], paint));
      }
      // Only the top ones show what's in them.
      if (i === Math.min(count, 4) - 1) {
        for (let n = 0; n < 12; n++) {
          if (rng() < 0.3) continue;
          const [bx, bz] = [(-1.5 + (n % 4)) * 0.098, (-1 + Math.floor(n / 4)) * 0.098];
          const made = glass[Math.floor(rng() * 2)]!;
          const body = new Mesh(new CylinderGeometry(0.03, 0.03, 0.17, 10), made);
          body.position.set(bx, 0.105, bz);
          const neck = new Mesh(new CylinderGeometry(0.012, 0.026, 0.09, 10), made);
          neck.position.set(bx, 0.235, bz);
          one.add(body, neck);
        }
      }
      one.position.set(x, i * tall, (rng() - 0.5) * 0.03);
      one.rotation.y = (rng() - 0.5) * 0.08;
      group.add(one);
    }
  }
  return put(group, lump);
}

/** Slats on iron ends, looking at the road. */
function bench(lump: Lump): Group {
  const group = new Group();
  const [iron, slat] = [gloss('#22302a'), wood('pine')];
  for (const x of [-0.66, 0, 0.66]) {
    group.add(box([0.05, 0.42, 0.05], [x, 0.21, -0.18], iron), box([0.05, 0.84, 0.05], [x, 0.42, 0.2], iron), box([0.05, 0.05, 0.44], [x, 0.4, 0], iron));
    if (x) group.add(box([0.05, 0.05, 0.4], [x, 0.62, -0.01], iron), box([0.05, 0.22, 0.05], [x, 0.52, -0.18], iron));
  }
  for (let i = 0; i < 4; i++) group.add(box([1.6, 0.03, 0.085], [0, 0.44, -0.17 + i * 0.1], slat));
  for (let i = 0; i < 3; i++) group.add(box([1.6, 0.085, 0.026], [0, 0.56 + i * 0.11, 0.163], slat));
  // Over the road it looks the other way.
  if (lump.z < ROAD_MIDDLE) group.rotation.y = Math.PI;
  return put(group, lump);
}

/** A pillar box. The last collection was some time ago. */
function postbox(lump: Lump): Group {
  const group = new Group();
  const [red, black] = [gloss('#a1322b'), gloss('#1d1c1b')];
  const part = (low: number, high: number, bottom: number, top: number, paint: Material) => {
    const mesh = new Mesh(new CylinderGeometry(top, bottom, high - low, 28), paint);
    mesh.position.y = (low + high) / 2;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  part(0, 0.16, 0.235, 0.235, black);
  part(0.16, 1.3, 0.21, 0.21, red);
  part(1.3, 1.34, 0.215, 0.25, red);
  part(1.34, 1.4, 0.25, 0.25, red);
  part(1.4, 1.5, 0.245, 0.1, red);
  const face = lump.z > ROAD_MIDDLE ? 1 : -1;
  group.add(box([0.25, 0.05, 0.05], [0, 1.18, face * 0.195], black), box([0.27, 0.025, 0.07], [0, 1.22, face * 0.2], red));
  const notice = box([0.13, 0.17, 0.02], [0, 0.94, face * 0.205], matt('#d8d2bd'));
  group.add(notice, box([0.16, 0.2, 0.014], [0, 0.94, face * 0.202], red), box([0.03, 0.03, 0.03], [0.1, 0.72, face * 0.2], brass));
  return put(group, lump);
}

/** Any of them. `shut` is for a shed from before you could go in one, with no door of its own. */
export function drawLump(lump: Lump, green: Material, plan: Plan, shut = false): Group {
  switch (lump.kind) {
    case 'shed':
      return shed(lump, shut);
    case 'bins':
      return bins(lump);
    case 'car':
      return drawCar(lump, footOf(lump));
    case 'greenhouse':
      return greenhouse(lump, shut);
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
    case 'crates':
      return crates(lump);
    case 'bench':
      return bench(lump);
    case 'postbox':
      return postbox(lump);
    case 'forklift':
      return put(forklift(lump), lump);
    case 'lorry':
      return put(lorry(lump, ROAD_MIDDLE), lump);
    case 'container':
      return put(container(lump), lump);
    case 'board':
      return put(board(lump, plan), lump);
  }
}
/** Every street is laid out from the same line. */
const ROAD_MIDDLE = -4.68 - YARD.wall.thick - YARD.pavement - YARD.kerb - YARD.roadWide / 2;
