/** Houses: rooms, windows, doors, what's fitted, and everything outside them. Furniture is separate. */
import {
  BoxGeometry,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { shiny } from '../art/build';
import { once, putAway } from '../art/paint';
import { inMetres, wood } from '../art/surfaces';
import { around, BATH, COUNTER, doorOf, HEIGHT, highOf, houseOf, hungIn, inGarden, isOuthouse, LAVATORY, lavatoryBowl, numberOf, outhousesOf, roomOf, SIDES, skirtings, stairsIn, STOREY, tallIn, topOf, upright, wellOf, windowsOf, type ChimneyPlan, type CounterPlan, type DoorPlan, type Extent, type Lump, type Plan, type RoomPlan } from '../house/plan';
import { between, makeRng } from '../rng';
import { SUN } from './daylight';
import { box, brass, gloss, joined, mapInMetres, matt, paintwork, wall, type Spot } from './kit';
import { Battered, type Pane } from './battered';
import { forgetCars } from './cars';
import { castersOf } from './casters';
import { carpet, chainLink, gravel, iron, leaves, stripes, woodchip } from './outdoors';
import { concrete, PAPERS as STEEL_PAPERS } from './steel';
import { cornerShade, floorboards, lino, tiles, trellis, wallpaper } from './textures';
import { flight, gallery } from './stairs';
import { buildVan, type Van } from './van';
import { against, glassFor, pole, windowFrame, type Glass } from './window';
import { drawLump, outhouseDoor } from './lumps';
import { frontOf, shaded } from './shopfront';
import { firmOf, palingGate, shutterFrame, shutterLeaf, strips, underRoof } from './works';
import { buildSkin, buildYard } from './yard';

const skirtingPaint = gloss('#d6d0be');
const shade = cornerShade();
const boards = floorboards();

const papers = {
  sprig: () => once('paper-sprig', wallpaper),
  trellis: () => once('paper-trellis', trellis),
  stripe: stripes,
  plain: woodchip,
  tiled: () => once('tiles', tiles),
  ...STEEL_PAPERS,
} as Record<string, () => MeshStandardMaterial['map']>;
function papered(room: RoomPlan): MeshStandardMaterial {
  const tiled = room.paper === 'tiled';
  const paper = new MeshStandardMaterial({ color: room.tint ?? '#ffffff', map: papers[room.paper]!(), aoMap: shade, aoMapIntensity: 1, roughness: tiled ? 0.35 : 0.93 });
  // Shadows come from the outer faces too, so no sun creeps in along the corners.
  paper.shadowSide = DoubleSide;
  return paper;
}

function flooring({ floor, floorTint }: RoomPlan): MeshStandardMaterial {
  const shaded = { color: floorTint ?? '#ffffff', aoMap: shade, aoMapIntensity: 1 };
  if (floor === 'carpet') return new MeshStandardMaterial({ map: carpet(), roughness: 1, ...shaded });
  if (floor === 'concrete') return new MeshStandardMaterial({ map: concrete(), roughness: 0.72, ...shaded });
  if (floor === 'lino') return new MeshStandardMaterial({ map: once('lino', lino), roughness: 0.5, ...shaded });
  return new MeshStandardMaterial({ map: boards.map, bumpMap: boards.bump, bumpScale: 0.7, roughness: 0.58, ...shaded });
}

/** Pubs have dark wood halfway up the walls. */
const panelled = (plan: Plan, index: number) => plan.rooms[index]!.name === 'shop' && plan.houses[houseOf(plan, index)]!.shop?.trade === 'pub';
const PANELS = { high: 0.93, every: 0.46 };
/** One stretch of it, between doors. */
function panelling(line: number, inwards: number, along: boolean, from: number, to: number): Group {
  const group = new Group();
  const oak = wood('mahogany');
  const { high } = PANELS;
  const add = (a: number, b: number, low: number, top: number, deep: number) => {
    const [middle, off, tall] = [(a + b) / 2, line + (inwards * deep) / 2, top - low];
    const size: [number, number, number] = along ? [deep, tall, b - a] : [b - a, tall, deep];
    const mesh = new Mesh(inMetres(new BoxGeometry(...size), b - a > tall ? (along ? 'z' : 'x') : 'y'), oak);
    mesh.position.set(...(along ? ([off, (low + top) / 2, middle] as const) : ([middle, (low + top) / 2, off] as const)));
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  add(from, to, 0.15, high - 0.02, 0.01);
  add(from, to, high - 0.03, high, 0.034);
  add(from, to, high - 0.12, high - 0.03, 0.018);
  add(from, to, 0.15, 0.24, 0.018);
  const many = Math.max(Math.round((to - from) / PANELS.every), 1);
  for (let i = 0; i <= many; i++) {
    const at = from + ((to - from) * i) / many;
    add(Math.max(at - 0.035, from), Math.min(at + 0.035, to), 0.24, high - 0.12, 0.018);
  }
  return group;
}

/** Four walls, a floor and a ceiling, with a hole in one or the other where the stairs go through. Built on the ground, wherever it's going. */
function shell(plan: Plan, index: number, room: RoomPlan, paper: Material): { group: Group; ceiling: Group } {
  const group = new Group();
  const { x0, x1, z0, z1, thick } = room;
  const HEIGHT = highOf(room);
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const plaster = new MeshStandardMaterial({ color: '#cfc9ba', aoMap: shade, aoMapIntensity: 1, roughness: 1 });
  const wide = x1 - x0 + thick.left + thick.right;
  const long = z1 - z0 + thick.front + thick.back;
  const [middle, along] = [cx + (thick.right - thick.left) / 2, cz + (thick.back - thick.front) / 2];
  const whole = { x0: middle - wide / 2, x1: middle + wide / 2, z0: along - long / 2, z1: along + long / 2 };
  const [below, above] = (['hall', 'landing'] as const).map((end) => (plan.stairs ?? []).filter((stair) => stair[end] === index).map(wellOf)) as [Extent[], Extent[]];
  const slabs = (holes: Extent[], y: number, material: Material) => around(whole, holes).map((piece) => box([piece.x1 - piece.x0, 0.1, piece.z1 - piece.z0], [(piece.x0 + piece.x1) / 2, y, (piece.z0 + piece.z1) / 2], material, room));
  const over = new Group();
  const steel = room.floor === 'concrete';
  if (steel) over.add(...underRoof(room, whole, new MeshStandardMaterial({ color: '#b9bab2', map: STEEL_PAPERS.ribbed(), aoMap: shade, aoMapIntensity: 1, roughness: 0.9 })).children);
  else over.add(...slabs(below, HEIGHT + 0.05, plaster));
  over.children.forEach((slab) => (slab.castShadow = false));
  const ceiling = joined(over);
  group.add(...slabs(above, -0.05, flooring(room)));
  for (const side of SIDES) {
    const upwards = upright(side);
    // Front and back walls run past the corners, and the side ones just into them.
    const [from, to] = upwards ? [z0 - 0.06, z1 + 0.06] : [x0 - thick.left, x1 + thick.right];
    const holes = (room.openings[side] ?? []).map(({ at, width, bottom, height }) => ({ from: at - width / 2, to: at + width / 2, low: bottom, high: bottom + height }));
    group.add(wall(side, { front: z0, back: z1, left: x0, right: x1 }[side], thick[side], { from, to, low: 0, high: HEIGHT }, holes, paper, room));
  }

  for (const { side, from, to } of skirtings(plan, index)) {
    const [line, inwards, along] = (
      { front: [z0, 1, false], back: [z1, -1, false], left: [x0, 1, true], right: [x1, -1, true] } as const
    )[side];
    const run = (tall: number, deep: number, y: number) => {
      const off = line + (inwards * deep) / 2;
      const middle = (from + to) / 2;
      group.add(
        box(along ? [deep, tall, to - from] : [to - from, tall, deep], along ? [off, y, middle] : [middle, y, off], skirtingPaint, room),
      );
    };
    run(0.13, 0.022, 0.065);
    run(0.025, 0.015, 0.142);
    if (panelled(plan, index)) group.add(panelling(line, inwards, along, from, to));
  }

  if (steel) return { group, ceiling };
  // Coving, a little proud of the wall.
  const coving = matt('#cdc7b7');
  const y = HEIGHT - 0.035;
  for (const strip of [
    { x0, x1, z0, z1: z0 + 0.07 },
    { x0, x1, z0: z1 - 0.07, z1 },
    { x0, x1: x0 + 0.07, z0, z1 },
    { x0: x1 - 0.07, x1, z0, z1 },
  ]) {
    for (const piece of around(strip, below)) group.add(box([piece.x1 - piece.x0, 0.07, piece.z1 - piece.z0], [(piece.x0 + piece.x1) / 2, y, (piece.z0 + piece.z1) / 2], coving, room));
  }
  return { group, ceiling };
}

function radiator(width: number): Group {
  const group = new Group();
  const paint = gloss('#cdc8b9');
  const height = 0.5;
  const y = 0.2 + height / 2;
  const geometry = new PlaneGeometry(width, height, 280, 1);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const ridge = Math.cos((position.getX(i) / width) * Math.PI * 2 * 30);
    position.setZ(i, Math.max(-0.35, Math.min(0.35, ridge)) * 0.016);
  }
  geometry.computeVertexNormals();
  const front = new Mesh(geometry, paint);
  front.position.set(0, y, 0.105);
  front.castShadow = front.receiveShadow = true;
  group.add(
    front,
    box([width, 0.02, 0.07], [0, y + height / 2, 0.062], paint),
    box([width, 0.02, 0.07], [0, y - height / 2 + 0.01, 0.062], paint),
    box([0.012, height, 0.07], [-width / 2, y, 0.07], paint),
    box([0.012, height, 0.07], [width / 2, y, 0.07], paint),
  );
  const copper = new MeshStandardMaterial({ color: '#8d6a4e', roughness: 0.5, metalness: 0.6 });
  for (const side of [-1, 1]) {
    const pipe = new Mesh(new CylinderGeometry(0.0075, 0.0075, 0.25, 10), copper);
    pipe.position.set(side * (width / 2 + 0.045), 0.125, 0.07);
    const valve = new Mesh(new CylinderGeometry(0.017, 0.02, 0.07, 14), gloss('#c9c4b6'));
    valve.position.set(side * (width / 2 + 0.045), 0.27, 0.07);
    pipe.castShadow = valve.castShadow = true;
    group.add(pipe, valve);
  }
  return group;
}

/** Front doors, and a darker shade of each for the panels. */
const FRONTS = [
  ['#5f7068', '#4f5f58'],
  ['#7c3f37', '#67332d'],
  ['#3f5069', '#334157'],
  ['#8a7a4a', '#73653c'],
  ['#4a4440', '#3b3633'],
  ['#67513c', '#544230'],
] as const;

/** Boards on a frame, grey from the weather, with a latch. */
function gate({ width, height }: DoorPlan): Group {
  const group = new Group();
  const ply = wood('pine');
  const boards = Math.round(width / 0.105);
  for (let i = 0; i < boards; i++) {
    const board = box([width / boards - 0.007, height - 0.07 - (i % 3) * 0.006, 0.02], [((i + 0.5) * width) / boards, 0.05 + height / 2, 0], ply);
    board.castShadow = false;
    group.add(board);
  }
  // Solid behind, or the sky glitters through between them as you go by.
  group.add(box([width - 0.01, height - 0.096, 0.012], [width / 2, 0.05 + height / 2, 0], ply));
  for (const y of [0.34, height - 0.24]) group.add(box([width - 0.04, 0.09, 0.024], [width / 2, y, 0.022], ply));
  for (const face of [-1, 1]) group.add(box([0.11, 0.03, 0.012], [width - 0.1, 1.02, face * 0.018 + 0.006], matt('#2c2a27')));
  return joined(group);
}

/** The glass in a door, measured from its hinge. */
function panesOf({ width, height, kind, shop }: DoorPlan): Pane[] {
  if (kind !== 'front' && kind !== 'back') return [];
  const [wide, tall] = [width - 0.012, height - 0.012];
  if (shop) return [{ x: wide / 2 + 0.006, y: (tall - 0.12 + 0.56) / 2, width: wide - 0.23, height: tall - 0.12 - 0.56 }];
  const [y, up] = kind === 'front' ? [tall - 0.33, 0.42] : [(tall + 0.84) / 2 + 0.02, tall - 1.12];
  return [-1, 1].map((side) => ({ x: wide / 2 + 0.006 + side * (wide / 4 - 0.005), y, width: wide / 2 - 0.16, height: up }));
}

/** A door, with its hinge at x = 0 and its foot on the floor. Front doors have small panes at the top, and back doors half of one big one. */
function leaf(plan: DoorPlan, style: number, lump?: Lump, shopPaint?: string, works = false): Group {
  const { width, height, kind, shop } = plan;
  if (kind === 'gate') return works ? palingGate(plan) : gate(plan);
  if (isOuthouse(kind)) return outhouseDoor(plan, lump);
  const group = new Group();
  const front = kind === 'front';
  const own = front ? shopPaint : undefined;
  const paint = own ? gloss(own) : front ? gloss(FRONTS[style % FRONTS.length]![0]) : paintwork;
  // Panels sit back in shade, so they're painted a touch darker.
  const middle = (width - 0.012) / 2 + 0.006;
  const wide = width - 0.012;
  const tall = height - 0.012;
  const back = own ? gloss(shaded(own)) : front ? gloss(FRONTS[style % FRONTS.length]![1]) : gloss('#cbc5b4');
  group.add(box([wide - 0.006, tall - 0.006, 0.022], [middle, tall / 2 + 0.004, 0], back));
  const rail = (deep: number, y: number) => group.add(box([wide, deep, 0.04], [middle, y, 0], paint));
  rail(0.2, 0.104);
  rail(shop ? 0.14 : 0.17, shop ? 0.49 : 0.84);
  rail(0.11, tall - 0.05);
  for (const x of shop ? [0.056, width - 0.056] : [0.056, middle, width - 0.056]) group.add(box([0.1, tall, 0.04], [x, tall / 2 + 0.004, 0], paint));
  const panes = panesOf(plan);
  const glass = shop ? shiny('#4a504b', 0.12, 0, 0.5) : shiny('#8f9a94', 0.16, 0, 0.8);
  for (const { x, y, width: across, height: up } of panes) group.add(box([across, up, 0.026], [x, y, 0], glass));
  // A bar to push, and the sign hung inside the glass, turned to the side you don't want.
  if (shop) {
    for (const side of [-1, 1]) group.add(box([0.6, 0.03, 0.02], [middle, 1.02, side * 0.045], brass));
    group.add(box([0.27, 0.15, 0.006], [middle, 1.42, 0.017], matt('#d9d2bb')), box([0.27, 0.15, 0.006], [middle, 1.42, -0.017], matt('#d9d2bb')));
  } else if (front) {
    rail(0.08, tall - 0.58);
    group.add(box([0.24, 0.05, 0.056], [middle, 0.84, 0], brass), box([0.05, 0.075, 0.056], [width - 0.056, 1.3, 0], brass));
  }
  if (kind === 'back') rail(0.03, panes[0]!.y);
  for (const side of [-1, 1]) {
    const knob = new Mesh(new SphereGeometry(0.027, 18, 12), brass);
    knob.position.set(width - 0.056, 0.98, side * 0.066);
    const stem = new Mesh(new CylinderGeometry(0.01, 0.022, 0.05, 12), brass);
    stem.rotation.x = (side * Math.PI) / 2;
    stem.position.set(width - 0.056, 0.98, side * 0.036);
    knob.castShadow = true;
    group.add(knob, stem, box([0.045, 0.2, 0.004], [width - 0.056, 0.95, side * 0.022], brass));
  }
  return joined(group);
}

/** A way through a wall, lined and framed both sides, with or without a door in it. */
function casing(along: 'x' | 'z', line: number, at: number, width: number, height: number, deep: number, faces: readonly number[], hinges: boolean): Group {
  const group = new Group();
  const through = deep + 0.004;
  // Far enough in front of the ends of the wall that a phone can tell them apart from across the road.
  const proud = 0.004;
  for (const side of [-1, 1]) {
    group.add(box([0.02, height, through], [side * (width / 2 + 0.01 - proud), height / 2, 0], paintwork));
    for (const face of faces) {
      group.add(box([0.07, height + 0.07, 0.024], [side * (width / 2 + 0.036), (height + 0.07) / 2, face * (deep / 2 + 0.012)], paintwork));
    }
  }
  group.add(box([width, 0.02, through], [0, height + 0.01 - proud, 0], paintwork));
  for (const face of faces) group.add(box([width + 0.142, 0.07, 0.024], [0, height + 0.035, face * (deep / 2 + 0.012)], paintwork));
  group.add(box([width - 0.01, 0.004, through + 0.02], [0, 0.002, 0], wood('oak')));
  // Where the hinges were.
  if (hinges) for (const y of [0.24, 1.78]) group.add(box([0.003, 0.09, 0.05], [width / 2 - 0.004, y, 0], gloss('#a9a291')));
  if (along === 'x') group.position.set(at, 0, line);
  else {
    group.position.set(line, 0, at);
    group.rotation.y = -Math.PI / 2;
  }
  return group;
}

function fireplace(paper: Material, room: RoomPlan, { side: where, z, width, depth, mantel, fire }: ChimneyPlan): Group {
  const group = new Group();
  /** So far out from the wall it's built against. */
  const out = (far: number) => (where === 'left' ? room.x0 + far : room.x1 - far);
  const side = (width - fire.width) / 2;
  const breast = (y0: number, y1: number, zc: number, w: number) => group.add(box([depth, y1 - y0, w], [out(depth / 2), (y0 + y1) / 2, zc], paper, room));
  breast(fire.height, HEIGHT, z, width);
  breast(0, fire.height, z - width / 2 + side / 2, side);
  breast(0, fire.height, z + width / 2 - side / 2, side);
  group.add(box([0.07, 0.07, width + 0.14], [out(depth + 0.035), HEIGHT - 0.035, z], matt('#cdc7b7'), room));
  for (const end of [-1, 1]) {
    group.add(
      box([0.022, 0.13, side - 0.17], [out(depth + 0.011), 0.065, z + end * (width / 2 - (side - 0.17) / 2)], skirtingPaint, room),
      box([depth, 0.13, 0.022], [out(depth / 2), 0.065, z + end * (width / 2 + 0.011)], skirtingPaint, room),
    );
  }

  const glaze = shiny('#ffffff', 0.32, 0, 0.35);
  glaze.map = once('tiles', tiles);
  const soot = matt('#1d1916');
  const oak = wood('oak');
  // Tiled surround, with a black iron grate inside.
  const lip = 0.17;
  group.add(
    box([0.03, fire.height + lip, lip], [out(depth + 0.014), (fire.height + lip) / 2, z - fire.width / 2 - lip / 2], glaze, room),
    box([0.03, fire.height + lip, lip], [out(depth + 0.014), (fire.height + lip) / 2, z + fire.width / 2 + lip / 2], glaze, room),
    box([0.03, lip, fire.width], [out(depth + 0.014), fire.height + lip / 2, z], glaze, room),
    box([0.38, 0.03, 1.04], [out(depth + 0.17), 0.015, z], glaze, room),
    box([0.01, fire.height, fire.width], [out(0.03), fire.height / 2, z], soot, room),
    box([depth, 0.012, fire.width], [out(depth / 2), 0.006, z], soot, room),
  );
  for (const end of [-1, 1]) group.add(box([depth, fire.height, 0.006], [out(depth / 2), fire.height / 2, z + end * (fire.width / 2 - 0.002)], soot, room));
  const iron = shiny('#24211f', 0.6, 0.6, 0.5);
  for (let i = 0; i < 7; i++) group.add(box([0.012, 0.13, 0.012], [out(depth - 0.08), 0.13, z - 0.18 + i * 0.06], iron));
  group.add(box([0.016, 0.014, 0.42], [out(depth - 0.08), 0.2, z], iron), box([0.016, 0.014, 0.42], [out(depth - 0.08), 0.065, z], iron));

  // Mantelpiece: a deep shelf on two uprights.
  group.add(box([0.19, 0.045, width + 0.1], [out(depth + 0.095), mantel - 0.0225, z], oak, room), box([0.12, 0.05, width - 0.02], [out(depth + 0.06), mantel - 0.07, z], oak, room));
  for (const end of [-1, 1]) {
    group.add(box([0.07, mantel - 0.09, 0.13], [out(depth + 0.035), (mantel - 0.09) / 2, z + end * (fire.width / 2 + lip + 0.066)], oak, room));
  }
  group.add(box([0.05, mantel - fire.height - lip - 0.09, fire.width + lip * 2], [out(depth + 0.025), (mantel - 0.09 + fire.height + lip) / 2, z], oak, room));
  return group;
}

/** Worktop with a sink let into it, taps, and tiles behind. The cupboards under it are furniture in their own right. */
function counter({ side, from, to, sink: where, kind }: CounterPlan): Group {
  const group = new Group();
  const { depth, height } = COUNTER;
  const basin = kind === 'basin';
  const top = basin ? shiny('#cfcabb', 0.2, 0, 0.5) : shiny('#7b6a55', 0.42, 0, 0.3);
  const bowl = basin ? top : shiny('#a3a29b', 0.3, 0.85, 0.9);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const middle = (from + to) / 2;
  const way = side === 'front' || side === 'right' ? 1 : -1;
  const sink = (where - middle) * way;
  const half = (to - from) / 2;
  const slab = (a: number, b: number, z0 = 0, z1 = depth + 0.015) => group.add(box([b - a, 0.036, z1 - z0], [(a + b) / 2, height - 0.018, (z0 + z1) / 2], top));
  slab(-half, sink - 0.27);
  slab(sink + 0.27, half);
  slab(sink - 0.27, sink + 0.27, depth - 0.1);
  slab(sink - 0.27, sink + 0.27, 0, 0.12);
  // The bowl.
  const [bz, bw] = [0.12 + (depth - 0.22) / 2, depth - 0.22];
  group.add(
    box([0.54, 0.006, bw], [sink, height - 0.186, bz], bowl),
    box([0.006, 0.18, bw], [sink - 0.268, height - 0.095, bz], bowl),
    box([0.006, 0.18, bw], [sink + 0.268, height - 0.095, bz], bowl),
    box([0.54, 0.18, 0.006], [sink, height - 0.095, depth - 0.102], bowl),
    box([0.54, 0.18, 0.006], [sink, height - 0.095, 0.122], bowl),
    box([0.02, 0.004, bw + 0.05], [sink - 0.275, height + 0.002, bz], bowl),
    box([0.02, 0.004, bw + 0.05], [sink + 0.275, height + 0.002, bz], bowl),
    box([0.55, 0.004, 0.02], [sink, height + 0.002, depth - 0.095], bowl),
    box([0.55, 0.004, 0.02], [sink, height + 0.002, 0.115], bowl),
  );
  const plug = new Mesh(new CylinderGeometry(0.022, 0.022, 0.003, 18), matt('#3b3833'));
  plug.position.set(sink, height - 0.1815, bz);
  group.add(plug);
  const rise = basin ? 0.6 : 1;
  const spout = new Mesh(
    new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(sink, height, 0.06),
        new Vector3(sink, height + 0.17 * rise, 0.06),
        new Vector3(sink, height + 0.22 * rise, 0.11),
        new Vector3(sink, height + 0.2 * rise, 0.2),
        new Vector3(sink, height + 0.15 * rise, 0.215),
      ]),
      30,
      0.01,
      12,
    ),
    steel,
  );
  spout.castShadow = true;
  group.add(spout);
  for (const end of [-1, 1]) {
    const tap = new Mesh(new CylinderGeometry(0.014, 0.018, 0.05, 16), steel);
    tap.position.set(sink + end * 0.09, height + 0.025, 0.06);
    group.add(tap, box([0.01, 0.01, 0.05], [sink + end * 0.09, height + 0.052, 0.06], steel), box([0.05, 0.01, 0.01], [sink + end * 0.09, height + 0.052, 0.06], steel));
  }
  if (!basin) {
    // Tiles up to the window board.
    const glaze = shiny('#ffffff', 0.3, 0, 0.35);
    glaze.map = once('tiles', tiles);
    group.add(box([half * 2, 0.15, 0.008], [0, height + 0.075, 0.004], glaze));
  }
  return group;
}

/** Lino under a kitchen that shares its room with bare boards. */
function linoPatch(room: RoomPlan, from: number): Group {
  const group = new Group();
  const [wide, long] = [room.x1 - room.x0, room.z1 - from];
  const floor = new Mesh(new PlaneGeometry(wide, long), new MeshStandardMaterial({ map: once('lino', lino), roughness: 0.5, aoMap: shade }));
  floor.geometry.rotateX(-Math.PI / 2);
  const at: Spot = [(room.x0 + room.x1) / 2, 0.0016, (from + room.z1) / 2];
  mapInMetres(floor.geometry, at, room);
  floor.position.set(...at);
  floor.receiveShadow = true;
  group.add(floor, box([wide, 0.004, 0.035], [at[0], 0.002, from], brass, room));
  return group;
}

/** Bath across the back. The basin is a counter. */
function bathtub({ x0, x1, z1 }: RoomPlan): Group {
  const group = new Group();
  const china = shiny('#c4bfae', 0.18, 0, 0.55);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const { wide, high } = BATH;
  const [long, front] = [x1 - x0, z1 - wide];
  const cx = (x0 + x1) / 2;
  group.add(
    box([long, high - 0.03, 0.016], [cx, (high - 0.03) / 2, front + 0.02], gloss('#cfc9b8')),
    box([long, 0.035, 0.075], [cx, high - 0.0175, front + 0.0375], china),
    box([long, 0.035, 0.075], [cx, high - 0.0175, z1 - 0.0375], china),
    box([0.1, 0.035, wide], [x0 + 0.05, high - 0.0175, z1 - wide / 2], china),
    box([0.1, 0.035, wide], [x1 - 0.05, high - 0.0175, z1 - wide / 2], china),
  );
  // Inside of the tub: walls that lean in to a flat floor.
  const tub = new BufferGeometry();
  const rim = [[x0 + 0.1, front + 0.075], [x1 - 0.1, front + 0.075], [x1 - 0.1, z1 - 0.075], [x0 + 0.1, z1 - 0.075]] as const;
  const low = [[x0 + 0.3, front + 0.14], [x1 - 0.17, front + 0.14], [x1 - 0.17, z1 - 0.14], [x0 + 0.3, z1 - 0.14]] as const;
  const corners: number[] = [];
  const at = ([x, z]: readonly [number, number], y: number) => corners.push(x, y, z);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    at(rim[i]!, high - 0.03);
    at(low[i]!, 0.2);
    at(low[j]!, 0.2);
    at(rim[i]!, high - 0.03);
    at(low[j]!, 0.2);
    at(rim[j]!, high - 0.03);
  }
  for (const i of [0, 2, 1, 0, 3, 2]) at(low[i]!, 0.2);
  tub.setAttribute('position', new BufferAttribute(new Float32Array(corners), 3));
  tub.setAttribute('uv', new BufferAttribute(new Float32Array((corners.length / 3) * 2), 2));
  tub.computeVertexNormals();
  const inside = new Mesh(tub, china.clone());
  (inside.material as MeshStandardMaterial).side = DoubleSide;
  inside.receiveShadow = true;
  group.add(inside);
  for (const side of [-1, 1]) {
    const tap = new Mesh(new CylinderGeometry(0.014, 0.018, 0.08, 14), steel);
    tap.position.set(x1 - 0.05, high + 0.04, z1 - wide / 2 + side * 0.09);
    group.add(tap, box([0.09, 0.016, 0.016], [x1 - 0.08, high + 0.06, z1 - wide / 2 + side * 0.09], steel), box([0.012, 0.012, 0.05], [x1 - 0.05, high + 0.085, z1 - wide / 2 + side * 0.09], steel));
  }

  return group;
}

function lavatory(room: RoomPlan, washroom?: boolean): Group {
  const { x1 } = room;
  const group = new Group();
  const china = shiny('#c4bfae', 0.18, 0, 0.55);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const z = LAVATORY.z(room, washroom);
  const spun = (outline: readonly (readonly [number, number])[], x: number, y: number, material: Material): Mesh => {
    const geometry = new LatheGeometry(outline.map(([r, h]) => new Vector2(r, h)), 28);
    geometry.scale(LAVATORY.long, 1, 1);
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const lid = shiny('#3d2a1e', 0.35, 0, 0.4);
  const inner = Array.from({ length: 8 }, (_, i) => 0.385 - (i / 7) ** 1.6 * 0.185).map((h) => [lavatoryBowl(h), h] as const);
  spun([[0.12, 0], [0.11, 0.1], [0.1, 0.18], [0.16, 0.33], [0.175, 0.385], ...inner, [0, 0.196]], x1 - LAVATORY.out, 0, china);
  // The seat, and the lid up against the cistern.
  spun([[0.13, 0], [0.181, 0], [0.186, 0.01], [0.178, 0.022], [0.139, 0.022], [0.13, 0.01], [0.13, 0]], x1 - LAVATORY.out, 0.388, lid);
  const up = spun([[0, 0], [0.18, 0], [0.185, 0.008], [0.177, 0.018], [0, 0.021]], x1 - 0.19, 0.64, lid);
  up.rotation.z = Math.PI / 2 + 0.03;
  group.add(
    // What it stands on at the back, which stops short of the inside of the bowl.
    box([0.2, 0.19, 0.13], [x1 - 0.18, 0.095, z], china),
    box([0.07, 0.24, 0.13], [x1 - 0.115, 0.3, z], china),
    box([0.18, 0.36, 0.4], [x1 - 0.095, 0.6, z], china),
    box([0.2, 0.03, 0.43], [x1 - 0.1, 0.795, z], china),
    box([0.07, 0.012, 0.03], [x1 - 0.13, 0.72, z - 0.213], steel),
  );
  return group;
}

/** What the last people left: the marks where pictures were, a socket. */
function traces(plan: Plan): Group {
  const group = new Group();
  const [bedroom, living] = plan.rooms as [RoomPlan, RoomPlan];
  const chimney = plan.houses[0]!.chimney!;
  const mark = new MeshBasicMaterial({ color: '#5a5a44', transparent: true, opacity: 0.27, depthWrite: false });
  const nail = new MeshStandardMaterial({ color: '#4b4640', roughness: 0.5, metalness: 0.6 });
  for (const [x, z, y, w, h] of [
    [bedroom.x0, -1.35, 1.6, 0.62, 0.46],
    [bedroom.x0, -0.62, 1.68, 0.3, 0.4],
    [bedroom.x0, -0.2, 1.5, 0.26, 0.34],
    [living.x0 + chimney.depth, chimney.z, 1.72, 0.76, 0.56],
    [living.x0, 2.7, 1.6, 0.4, 0.5],
  ] as const) {
    const patch = new Mesh(new PlaneGeometry(w, h), mark);
    patch.rotation.y = Math.PI / 2;
    patch.position.set(x + 0.002, y, z);
    group.add(patch, box([0.022, 0.004, 0.004], [x + 0.011, y + h / 2 - 0.03, z], nail));
  }
  const plastic = gloss('#d9d5c9');
  const socket = (x: number, z: number) => {
    group.add(box([0.146, 0.086, 0.01], [x, 0.32, z + 0.005], plastic));
    for (const side of [-1, 1]) {
      group.add(box([0.012, 0.018, 0.008], [x + side * 0.052, 0.345, z + 0.012], plastic));
      for (const [dx, dy, w, h] of [
        [0, 0.012, 0.006, 0.013],
        [-0.012, -0.013, 0.011, 0.006],
        [0.012, -0.013, 0.011, 0.006],
      ] as const) {
        group.add(box([w, h, 0.002], [x + side * 0.034 + dx, 0.313 + dy, z + 0.0105], matt('#1d1b19')));
      }
    }
  };
  socket(-1.55, bedroom.z0);
  socket(3.1, living.z0);
  for (const [x, z] of [
    [-0.35, -0.5],
    [4.9, -0.3],
    [5.4, 2.7],
  ] as const) {
    group.add(bareBulb(x, z, plastic));
  }
  return group;
}

/** A lampshade in the middle of the ceiling, or so much of the way across it. */
function pendant({ x0, x1, z0, z1 }: RoomPlan, colour: string, across = 0.5): Group {
  const group = new Group();
  const shadeCloth = new MeshStandardMaterial({ color: colour, roughness: 1, side: DoubleSide });
  const cord = new Mesh(new CylinderGeometry(0.004, 0.004, 0.36, 6), matt('#cbc5b6'));
  cord.position.y = HEIGHT - 0.18;
  const rose = new Mesh(new CylinderGeometry(0.045, 0.03, 0.03, 20), matt('#a5a092'));
  rose.position.y = HEIGHT - 0.015;
  const cone = new Mesh(new CylinderGeometry(0.09, 0.19, 0.2, 28, 1, true), shadeCloth);
  cone.position.y = HEIGHT - 0.44;
  cone.castShadow = true;
  group.add(cord, rose, cone);
  group.position.set(x0 + (x1 - x0) * across, 0, (z0 + z1) / 2);
  return group;
}

function bareBulb(x: number, z: number, plastic: Material): Group {
  const group = new Group();
  const flex = new CatmullRomCurve3([
    new Vector3(0, HEIGHT, 0),
    new Vector3(0.005, HEIGHT - 0.25, -0.003),
    new Vector3(0, HEIGHT - 0.46, 0),
  ]);
  const cord = new Mesh(new TubeGeometry(flex, 12, 0.0035, 6), matt('#cbc5b6'));
  const rose = new Mesh(new CylinderGeometry(0.045, 0.03, 0.03, 24), matt('#a5a092'));
  rose.position.y = HEIGHT - 0.015;
  const holder = new Mesh(new CylinderGeometry(0.014, 0.02, 0.055, 16), plastic);
  holder.position.y = HEIGHT - 0.48;
  const bulb = new Mesh(
    new SphereGeometry(0.03, 24, 18),
    new MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.12, transparent: true, opacity: 0.5 }),
  );
  bulb.scale.y = 1.2;
  bulb.position.y = HEIGHT - 0.54;
  group.add(cord, rose, holder, bulb);
  group.position.set(x, 0, z);
  return group;
}

/** Dust hanging in the sun, drifting. Only the motes inside the beams are worth drawing. */
function dust(plan: Plan): { points: Points; drift: (seconds: number, share: number) => void } {
  const rng = makeRng(97);
  const home = plan.rooms.flatMap((room) => {
    const { y: floor = 0 } = room;
    const window = room.openings.front?.find(({ kind }) => kind === 'window');
    if (!window) return [];
    return Array.from({ length: 80 }, () => {
      const along = between(rng, 0.4, 3.6);
      const start = new Vector3(window.at + between(rng, -0.48, 0.48) * window.width, floor + window.bottom + rng() * window.height, room.z0);
      return { at: start.addScaledVector(SUN, along), phase: rng() * 6.3, pace: between(rng, 0.05, 0.16) };
    }).filter(({ at }) => at.y > floor + 0.05);
  });
  const position = new BufferAttribute(new Float32Array(home.length * 3), 3);
  const geometry = new BufferGeometry().setAttribute('position', position);
  const specks = new PointsMaterial({ color: '#ffe9c4', size: 0.004, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false });
  const points = new Points(geometry, specks);
  points.frustumCulled = false;
  const drift = (seconds: number, share: number) => {
    specks.opacity = 0.5 * share;
    points.visible = share > 0.02;
    home.forEach(({ at, phase, pace }, i) => {
      const t = seconds * pace + phase;
      position.setXYZ(i, at.x + Math.sin(t) * 0.09, at.y + Math.sin(t * 0.7 + 2) * 0.07, at.z + Math.cos(t * 0.8) * 0.09);
    });
    position.needsUpdate = true;
  };
  drift(0, 1);
  return { points, drift };
}

export type House = {
  readonly plan: Plan;
  readonly root: Group;
  /** Each room on its own, so that ones you can't see needn't be drawn. */
  readonly rooms: readonly Group[];
  readonly ceilings: readonly Group[];
  /** What belongs to no one room of a house: brickwork, roof, frames and doorways. */
  readonly shells: readonly Group[];
  /** Hung by `Doors`. Each turns about its own origin. */
  readonly doors: readonly Group[];
  /** What shows on each of them. */
  readonly battered: readonly Battered[];
  /** In the same order as `windowsOf`. */
  readonly windows: readonly Glass[];
  readonly outside: Group;
  readonly dome: Mesh;
  readonly van: Van;
  /** The two halves of the gate at home, each turning about its post. */
  readonly gates: readonly [Group, Group] | null;
  /** Draws shadows, with all of one of the houses there to cast them, whether or not you can see it. */
  cast(region: number, draw: () => void): void;
  /** `sun` is how strong the sun is, as a share of noon. */
  update(seconds: number, sun: number): void;
};

const SHADES = ['#b9a274', '#a98f6a', '#b7b29c', '#a8867a', '#8d9a8c', '#a3a08e'];

let home: House | null = null;
let away: House | null = null;
/** A place with nothing in it. Your own is kept once it's built, and so is the last street, until there's another. */
export function buildHouse(plan: Plan): House {
  const known = [home, away].find((house) => house?.plan === plan);
  if (known) return known;
  if (plan.name === 'home') return (home = build(plan));
  forgetStreet();
  return (away = build(plan));
}

/** What you see most of from home, and not always anywhere else. Any that's wanted there is painted again. */
export function forgetHome(): void {
  for (const each of [gravel(), iron(), chainLink(), leaves()]) putAway(each);
}

/** Once you've left. The next one will be a different street. */
export function forgetStreet(): void {
  away?.root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    // Shop signs belong to the one street.
    for (const material of [object.material].flat() as MeshStandardMaterial[]) {
      if (!material.userData.mine) continue;
      material.map?.dispose();
      material.dispose();
    }
  });
  away?.van.cab.free();
  forgetCars();
  away = null;
}

function build(plan: Plan): House {
  const root = new Group();
  const motes = dust(plan);
  const ceilings: Group[] = [];
  const windows = windowsOf(plan);
  const unseen = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const rooms = plan.rooms.map((real, i) => {
    const drawn = new Group();
    const { y: base = 0 } = real;
    // Everything's made on the ground, and then goes up to the floor it belongs on.
    const room = base ? { ...real, y: 0 } : real;
    const { chimney, bathroom: bath } = plan.houses[houseOf(plan, i)]!;
    const paper = papered(room);
    const { group, ceiling } = shell(plan, i, room, paper);
    drawn.add(group);
    for (const { room: where, side, opening, cover } of windows) if (where === i && cover === 'curtains') drawn.add(against(pole(opening.width), room, side, opening.at));
    for (const { room: where, side, at, width } of plan.radiators) if (where === i) drawn.add(against(radiator(width), room, side, at));
    for (const each of plan.counters) if (each.room === i) drawn.add(against(counter(each), room, each.side, (each.from + each.to) / 2));
    if (chimney?.room === i) drawn.add(fireplace(paper, room, chimney));
    if (bath === i) drawn.add(lavatory(room, plan.houses[houseOf(plan, i)]!.washroom), ...(plan.houses[houseOf(plan, i)]!.washroom ? [] : [bathtub(room)]));
    // One's enough for most rooms.
    if (plan.houses[houseOf(plan, i)]!.unit) drawn.add(strips(room));
    else if (plan.name === 'street') for (const across of room.x1 - room.x0 > 7 ? [0.25, 0.75] : [0.5]) drawn.add(pendant(room, SHADES[Math.abs(i * 5 + Math.round(room.x0 * 3)) % SHADES.length]!, across));
    else for (const { room: where, from } of plan.counters) if (where === i) drawn.add(linoPatch(room, from - 0.25));
    for (const stair of plan.stairs ?? []) {
      if (stair.hall === i) drawn.add(flight(stair, room, paper));
      if (stair.landing === i) drawn.add(gallery(stair, room, paper));
    }
    for (const lump of plan.lumps) if (roomOf(plan, lump) === i) drawn.add(drawLump(lump, unseen, plan));
    const still = joined(drawn);
    ceilings.push(ceiling);
    still.add(ceiling);
    still.position.y = base;
    return still;
  });

  // Ways through belong to both rooms, so they're always there.
  const shells = plan.houses.map((house, h) => {
    const shared = buildSkin(plan, house);
    const [from, to] = house.rooms;
    if (plan.name === 'home') shared.add(traces(plan));
    windows.forEach((window) => {
      if (window.room >= from && window.room < to) shared.add(against(windowFrame(window), plan.rooms[window.room]!, window.side, window.opening.at));
    });
    const add = (made: Group, y = 0) => {
      made.position.y += y;
      shared.add(made);
    };
    for (const door of plan.doors) {
      const { along, x, z, width, height, deep, kind, into, y } = door;
      if (inGarden(kind) || x < house.outer.x0 || x > house.outer.x1) continue;
      if (kind === 'shutter') {
        shared.add(shutterFrame(door, numberOf(plan, door), firmOf(house.unit!).doors, z < house.outer.z0 + 0.3));
        continue;
      }
      const faces = kind === 'inside' ? [-1, 1] : [along === 'x' ? into : -into];
      add(casing(along, along === 'x' ? z : x, along === 'x' ? x : z, width, height, deep, faces, false), y);
    }
    for (const room of plan.rooms.slice(from, to)) {
      for (const { kind, at, width, height } of room.openings.right ?? []) {
        if (kind === 'doorway' && !hungIn(plan.doors, room, at)) add(casing('z', room.x1 + room.thick.right, at, width, height, room.thick.right * 2, [-1, 1], true), room.y);
      }
    }
    // Something for the sun to be stopped by over every room, even while a ceiling isn't being drawn.
    const { x0, x1, z0, z1 } = house.outer;
    const lid = (y: number, holes: Extent[] = []) => {
      for (const { x0: a, x1: b, z0: c, z1: d } of around({ x0, x1, z0, z1 }, holes)) {
        const made = box([b - a, 0.1, d - c], [(a + b) / 2, y + 0.05, (c + d) / 2], unseen);
        made.receiveShadow = false;
        shared.add(made);
      }
    };
    lid(topOf(house), plan.rooms.slice(from, to).flatMap(({ rooflights = [] }) => rooflights));
    if ((house.storeys ?? 1) > 1) {
      lid(HEIGHT, [...stairsIn(plan, house).map(wellOf), ...tallIn(plan, house)]);
      // And in the walls, level with the floorboards.
      for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.2], [x0, x1, z1 - 0.2, z1], [x0, x0 + 0.2, z0, z1], [x1 - 0.2, x1, z0, z1]] as const) {
        const made = box([b - a, STOREY - HEIGHT, d - c], [(a + b) / 2, (HEIGHT + STOREY) / 2, (c + d) / 2], unseen);
        made.receiveShadow = false;
        shared.add(made);
      }
    }
    const still = joined(shared);
    still.userData.house = h;
    return still;
  });

  const styles = plan.houses.map(({ gate }, h) => (plan.name === 'home' ? 0 : Math.abs(Math.round(gate * 37)) + h));
  const doors = plan.doors.map((door) => {
    const h = plan.houses.findIndex(({ plot }) => door.x >= plot.x0 && door.x <= plot.x1);
    const shop = plan.houses[h]?.shop;
    const unit = plan.houses[h]?.unit;
    if (door.kind === 'shutter') return shutterLeaf(door, firmOf(unit!).doors, numberOf(plan, door) !== null);
    const hung = leaf(door, styles[h] ?? 0, outhousesOf(plan).find((lump) => plan.doors[doorOf(plan, lump)] === door), shop && (door.shop || shop.trade === 'pub') ? frontOf(shop).paint : unit && door.kind === 'front' ? firmOf(unit).doors : undefined, !!unit);
    hung.rotation.order = 'YXZ';
    return hung;
  });
  const battered = plan.doors.map((door, i) => {
    const marks = new Battered(door.width, door.height, panesOf(door), door.kind === 'shutter');
    doors[i]!.add(marks.root);
    const { roll } = doors[i]!.userData as { roll?: (share: number) => void };
    if (roll) {
      doors[i]!.userData.roll = (share: number) => {
        roll(share);
        marks.root.visible = share < 0.02;
      };
    }
    return marks;
  });
  const glass = windows.map((window, i) => glassFor(window, plan.rooms[window.room]!, 3 + i * 6));
  const { root: yard, dome, gates } = buildYard(plan);
  const van = buildVan();
  const outside = new Group();
  outside.add(yard, van.root, dome);
  root.add(...rooms, ...shells, ...doors, ...glass.map((each) => each.root), outside, motes.points);

  // Indoors only matters for the house you're at. Its walls and everybody's gardens always do.
  const within = plan.houses.map(({ rooms: [from, to] }) => castersOf(rooms.slice(from, to)));
  const casters = new Group();
  casters.add(...within, castersOf([...shells, yard], gates ?? []));
  casters.visible = false;
  root.add(casters);
  const moving = plan.houses.map(({ rooms: [from, to], plot }) => [
    ...plan.doors.flatMap(({ x }, i) => (x > plot.x0 - 1 && x < plot.x1 + 1 ? [doors[i]!] : [])),
    ...windows.flatMap(({ room }, i) => (room >= from && room < to ? glass[i]!.casts : [])),
    outside,
    casters,
  ]);
  const cast = (region: number, draw: () => void) => {
    within.forEach((each, h) => (each.visible = h === region));
    const hidden = moving[region]!.filter(({ visible }) => !visible);
    for (const each of hidden) each.visible = true;
    draw();
    for (const each of hidden) each.visible = false;
  };
  return { cast, plan, root, rooms, ceilings, shells, doors, battered, windows: glass, outside, dome, van, gates, update: motes.drift };
}
