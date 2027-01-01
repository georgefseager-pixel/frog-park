/** Houses: rooms, windows, doors, what's fitted, and everything outside them. Furniture is separate. */
import {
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
import { wood } from '../art/surfaces';
import { BATH, COUNTER, HEIGHT, LAVATORY, linesOf, panels, SIDES, skirtings, upright, YARD, type CounterPlan, type DoorPlan, type Opening, type Plan, type RoomPlan, type Side } from '../house/plan';
import { between, makeRng } from '../rng';
import { SUN } from './daylight';
import { box, brass, gloss, joined, mapInMetres, matt, paintwork, type Spot } from './kit';
import { carpet, stripes, woodchip } from './outdoors';
import { cornerShade, floorboards, lino, tiles, trellis, wallpaper } from './textures';
import { buildVan, type Van } from './van';
import { buildSkin, buildYard } from './yard';

const skirtingPaint = gloss('#d6d0be');
const shade = cornerShade();
const boards = floorboards();

const papers = { sprig: wallpaper, trellis, stripe: stripes, plain: woodchip, tiled: tiles } as Record<string, () => MeshStandardMaterial['map']>;
function papered(room: RoomPlan): MeshStandardMaterial {
  const tiled = room.paper === 'tiled';
  const paper = new MeshStandardMaterial({ map: papers[room.paper]!(), aoMap: shade, aoMapIntensity: 1, roughness: tiled ? 0.35 : 0.93 });
  // Shadows come from the outer faces too, so no sun creeps in along the corners.
  paper.shadowSide = DoubleSide;
  return paper;
}

function flooring({ floor }: RoomPlan): MeshStandardMaterial {
  const shaded = { aoMap: shade, aoMapIntensity: 1 };
  if (floor === 'carpet') return new MeshStandardMaterial({ map: carpet(), roughness: 1, ...shaded });
  if (floor === 'lino') return new MeshStandardMaterial({ map: lino(), roughness: 0.5, ...shaded });
  return new MeshStandardMaterial({ map: boards.map, bumpMap: boards.bump, bumpScale: 0.7, roughness: 0.58, ...shaded });
}

function shell(plan: Plan, index: number, paper: Material): { group: Group; ceiling: Mesh } {
  const room = plan.rooms[index]!;
  const group = new Group();
  const { x0, x1, z0, z1, thick } = room;
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const plaster = new MeshStandardMaterial({ color: '#cfc9ba', aoMap: shade, aoMapIntensity: 1, roughness: 1 });
  const wide = x1 - x0 + thick.left + thick.right;
  const long = z1 - z0 + thick.front + thick.back;
  const middle = cx + (thick.right - thick.left) / 2;
  const ceiling = box([wide, 0.1, long], [middle, HEIGHT + 0.05, cz], plaster, room);
  ceiling.castShadow = false;
  group.add(box([wide, 0.1, long], [middle, -0.05, cz], flooring(room), room));
  for (const { size, at } of panels(room)) group.add(box(size, at, paper, room));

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
  }

  // Coving, a little proud of the wall.
  const coving = matt('#cdc7b7');
  const y = HEIGHT - 0.035;
  group.add(
    box([x1 - x0, 0.07, 0.07], [cx, y, z0 + 0.035], coving, room),
    box([x1 - x0, 0.07, 0.07], [cx, y, z1 - 0.035], coving, room),
    box([0.07, 0.07, z1 - z0], [x0 + 0.035, y, cz], coving, room),
    box([0.07, 0.07, z1 - z0], [x1 - 0.035, y, cz], coving, room),
  );
  return { group, ceiling };
}

/** Puts something built against a wall at z = 0, facing +z, onto a real one. */
function against(group: Group, room: RoomPlan, side: Side, at: number): Group {
  const line = { front: room.z0, back: room.z1, left: room.x0, right: room.x1 }[side];
  if (upright(side)) group.position.set(line, 0, at);
  else group.position.set(at, 0, line);
  group.rotation.y = { front: 0, back: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[side];
  return group;
}

/** Wooden casement, painted many times over. Big ones have small panes above. */
function windowFrame({ width, bottom, height }: Opening): Group {
  const group = new Group();
  const z = -0.14;
  const top = bottom + height;
  const big = height > 1.2;
  const single = width < 0.9;
  const transom = big ? top - 0.36 : top;
  const bar = 0.055;
  const lights = width > 1.5 ? 3 : single ? 1 : 2;
  group.add(
    box([width, bar, 0.09], [0, bottom + bar / 2, z], paintwork),
    box([width, bar, 0.09], [0, top - bar / 2, z], paintwork),
  );
  if (big) group.add(box([width, bar, 0.08], [0, transom, z], paintwork));
  for (let i = 0; i <= lights; i++) {
    const inset = i === 0 ? bar / 2 : i === lights ? -bar / 2 : 0;
    group.add(box([bar, height, 0.085], [-width / 2 + (i * width) / lights + inset, bottom + height / 2, z], paintwork));
  }
  // Opening sashes stand slightly proud, with a stay and a catch.
  for (const side of lights === 3 ? [-1, 1] : [1]) {
    const cx = lights === 3 ? (side * width) / 3 : single ? 0 : width / 4;
    const w = width / lights - bar;
    const h = transom - bottom - bar * 1.5;
    const cy = bottom + bar + h / 2;
    group.add(
      box([w, 0.035, 0.05], [cx, cy - h / 2 + 0.017, z + 0.04], paintwork),
      box([w, 0.035, 0.05], [cx, cy + h / 2 - 0.017, z + 0.04], paintwork),
      box([0.035, h, 0.05], [cx - w / 2 + 0.017, cy, z + 0.04], paintwork),
      box([0.035, h, 0.05], [cx + w / 2 - 0.017, cy, z + 0.04], paintwork),
      box([0.2, 0.01, 0.014], [cx, cy - h / 2 + 0.045, z + 0.072], brass),
      box([0.014, 0.1, 0.02], [cx - side * (w / 2 - 0.017), cy, z + 0.074], brass),
    );
  }
  group.add(box([width + 0.12, 0.035, 0.3], [0, bottom - 0.012, -0.08], paintwork));
  return group;
}

function curtain(centre: number, width: number, seed: number, material: Material): Mesh {
  const rng = makeRng(seed);
  const drop = 1.72;
  const geometry = new PlaneGeometry(width, drop, 72, 20);
  const position = geometry.getAttribute('position');
  const phase = rng() * 6;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / width + 0.5;
    const down = 0.5 - position.getY(i) / drop;
    const fold = Math.sin(u * Math.PI * 13 + phase + Math.sin(down * 2.2 + u * 5) * 0.5);
    position.setZ(i, fold * (0.028 + down * 0.02) + Math.sin(u * 7 + phase) * 0.014);
    position.setX(i, position.getX(i) * (1 - 0.1 * Math.sin(down * Math.PI)));
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.position.set(centre, 2.3 - drop / 2, 0.12);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function curtains({ width }: Opening, colour: string, seed: number): Group {
  const group = new Group();
  const cloth = new MeshStandardMaterial({ color: colour, roughness: 1, side: DoubleSide });
  const dark = new MeshStandardMaterial({ color: '#4c3524', roughness: 0.6 });
  group.add(curtain(-width / 2 - 0.06, 0.5, seed, cloth), curtain(width / 2 + 0.1, 0.4, seed + 5, cloth));
  const pole = new Mesh(new CylinderGeometry(0.014, 0.014, width + 0.8, 12), dark);
  pole.rotation.z = Math.PI / 2;
  pole.position.set(0, 2.31, 0.12);
  pole.castShadow = true;
  group.add(pole);
  for (const end of [-1, 1]) {
    const finial = new Mesh(new SphereGeometry(0.028, 16, 12), dark);
    finial.position.set(end * (width / 2 + 0.41), 2.31, 0.12);
    group.add(finial, box([0.02, 0.05, 0.12], [end * (width / 2 + 0.33), 2.3, 0.06], dark));
  }
  return group;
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

/** A panelled door, both sides the same, with its hinge at x = 0 and its foot on the floor. */
function leaf({ width, height, front }: DoorPlan): Group {
  const group = new Group();
  const paint = front ? gloss('#5f7068') : paintwork;
  // Panels sit back in shade, so they're painted a touch darker.
  const middle = (width - 0.012) / 2 + 0.006;
  const wide = width - 0.012;
  const tall = height - 0.012;
  const back = front ? gloss('#4f5f58') : gloss('#cbc5b4');
  group.add(box([wide, tall, 0.022], [middle, tall / 2 + 0.004, 0], back));
  const rail = (deep: number, y: number) => group.add(box([wide, deep, 0.04], [middle, y, 0], paint));
  rail(0.2, 0.104);
  rail(0.17, 0.84);
  rail(0.11, tall - 0.05);
  for (const x of [0.056, middle, width - 0.056]) group.add(box([0.1, tall, 0.04], [x, tall / 2 + 0.004, 0], paint));
  if (front) {
    const glass = shiny('#8f9a94', 0.16, 0, 0.8);
    for (const side of [-1, 1]) group.add(box([wide / 2 - 0.16, 0.42, 0.026], [middle + side * (wide / 4 - 0.005), tall - 0.33, 0], glass));
    rail(0.08, tall - 0.58);
    group.add(box([0.24, 0.05, 0.056], [middle, 0.84, 0], brass), box([0.05, 0.075, 0.056], [width - 0.056, 1.3, 0], brass));
  }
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
function casing(along: 'x' | 'z', line: number, at: number, width: number, height: number, deep: number, front: boolean, hinges: boolean): Group {
  const group = new Group();
  const through = deep + 0.004;
  for (const side of [-1, 1]) {
    group.add(box([0.02, height, through], [side * (width / 2 + 0.009), height / 2, 0], paintwork));
    for (const face of front ? [1] : [-1, 1]) {
      group.add(box([0.07, height + 0.07, 0.024], [side * (width / 2 + 0.036), (height + 0.07) / 2, face * (deep / 2 + 0.012)], paintwork));
    }
  }
  group.add(box([width, 0.02, through], [0, height + 0.009, 0], paintwork));
  for (const face of front ? [1] : [-1, 1]) group.add(box([width + 0.142, 0.07, 0.024], [0, height + 0.035, face * (deep / 2 + 0.012)], paintwork));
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

function fireplace(paper: Material, plan: Plan): Group {
  const group = new Group();
  const { z, width, depth, mantel, fire } = plan.chimney;
  const room = plan.rooms[plan.chimney.room]!;
  const x = room.x0;
  const front = x + depth;
  const side = (width - fire.width) / 2;
  const breast = (y0: number, y1: number, zc: number, w: number) => group.add(box([depth, y1 - y0, w], [x + depth / 2, (y0 + y1) / 2, zc], paper, room));
  breast(fire.height, HEIGHT, z, width);
  breast(0, fire.height, z - width / 2 + side / 2, side);
  breast(0, fire.height, z + width / 2 - side / 2, side);
  group.add(box([0.07, 0.07, width + 0.14], [front + 0.035, HEIGHT - 0.035, z], matt('#cdc7b7'), room));
  for (const end of [-1, 1]) {
    group.add(
      box([0.022, 0.13, side - 0.17], [front + 0.011, 0.065, z + end * (width / 2 - (side - 0.17) / 2)], skirtingPaint, room),
      box([depth, 0.13, 0.022], [x + depth / 2, 0.065, z + end * (width / 2 + 0.011)], skirtingPaint, room),
    );
  }

  const glaze = shiny('#ffffff', 0.32, 0, 0.35);
  glaze.map = tiles();
  const soot = matt('#1d1916');
  const oak = wood('oak');
  // Tiled surround, with a black iron grate inside.
  const lip = 0.17;
  group.add(
    box([0.03, fire.height + lip, lip], [front + 0.014, (fire.height + lip) / 2, z - fire.width / 2 - lip / 2], glaze, room),
    box([0.03, fire.height + lip, lip], [front + 0.014, (fire.height + lip) / 2, z + fire.width / 2 + lip / 2], glaze, room),
    box([0.03, lip, fire.width], [front + 0.014, fire.height + lip / 2, z], glaze, room),
    box([0.36, 0.03, 1.04], [front + 0.18, 0.015, z], glaze, room),
    box([0.01, fire.height, fire.width], [x + 0.03, fire.height / 2, z], soot, room),
    box([depth, 0.012, fire.width], [x + depth / 2, 0.006, z], soot, room),
  );
  for (const end of [-1, 1]) group.add(box([depth, fire.height, 0.006], [x + depth / 2, fire.height / 2, z + end * (fire.width / 2 - 0.002)], soot, room));
  const iron = shiny('#24211f', 0.6, 0.6, 0.5);
  for (let i = 0; i < 7; i++) group.add(box([0.012, 0.13, 0.012], [front - 0.08, 0.13, z - 0.18 + i * 0.06], iron));
  group.add(box([0.016, 0.014, 0.42], [front - 0.08, 0.2, z], iron), box([0.016, 0.014, 0.42], [front - 0.08, 0.065, z], iron));

  // Mantelpiece: a deep shelf on two uprights.
  group.add(box([0.19, 0.045, width + 0.1], [front + 0.095, mantel - 0.0225, z], oak, room), box([0.12, 0.05, width - 0.02], [front + 0.06, mantel - 0.07, z], oak, room));
  for (const end of [-1, 1]) {
    group.add(box([0.07, mantel - 0.09, 0.13], [front + 0.035, (mantel - 0.09) / 2, z + end * (fire.width / 2 + lip + 0.066)], oak, room));
  }
  group.add(box([0.05, mantel - fire.height - lip - 0.09, fire.width + lip * 2], [front + 0.025, (mantel - 0.09 + fire.height + lip) / 2, z], oak, room));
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
    glaze.map = tiles();
    group.add(box([half * 2, 0.15, 0.008], [0, height + 0.075, 0.004], glaze));
  }
  return group;
}

/** Lino under a kitchen that shares its room with bare boards. */
function linoPatch(room: RoomPlan, from: number): Group {
  const group = new Group();
  const [wide, long] = [room.x1 - room.x0, room.z1 - from];
  const floor = new Mesh(new PlaneGeometry(wide, long), new MeshStandardMaterial({ map: lino(), roughness: 0.5, aoMap: shade }));
  floor.geometry.rotateX(-Math.PI / 2);
  const at: Spot = [(room.x0 + room.x1) / 2, 0.0016, (from + room.z1) / 2];
  mapInMetres(floor.geometry, at, room);
  floor.position.set(...at);
  floor.receiveShadow = true;
  group.add(floor, box([wide, 0.004, 0.035], [at[0], 0.002, from], brass, room));
  return group;
}

/** Bath across the back, and a lavatory. The basin is a counter. */
function bathroom({ x0, x1, z1 }: RoomPlan): Group {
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

  const z = LAVATORY.z(z1);
  const spun = (outline: [number, number][], x: number, y: number, stretch: number, material: Material) => {
    const geometry = new LatheGeometry(outline.map(([r, h]) => new Vector2(r, h)), 28);
    geometry.scale(stretch, 1, 1);
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  const lid = shiny('#3d2a1e', 0.35, 0, 0.4);
  spun([[0.12, 0], [0.11, 0.1], [0.1, 0.18], [0.16, 0.33], [0.175, 0.385], [0, 0.385]], x1 - LAVATORY.out, 0, 1.22, china);
  spun([[0.183, 0], [0.186, 0.012], [0.18, 0.03], [0, 0.034]], x1 - LAVATORY.out, 0.388, 1.22, lid);
  group.add(
    box([0.2, 0.36, 0.13], [x1 - 0.18, 0.18, z], china),
    box([0.18, 0.36, 0.4], [x1 - 0.095, 0.6, z], china),
    box([0.2, 0.03, 0.43], [x1 - 0.1, 0.795, z], china),
    box([0.03, 0.012, 0.07], [x1 - 0.195, 0.72, z - 0.13], steel),
  );
  return group;
}

/** What the last people left: the marks where pictures were, a socket. */
function traces(plan: Plan): Group {
  const group = new Group();
  const [bedroom, living] = plan.rooms as [RoomPlan, RoomPlan];
  const { chimney } = plan;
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

/** A lampshade in the middle of the ceiling. */
function pendant({ x0, x1, z0, z1 }: RoomPlan, colour: string): Group {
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
  group.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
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
    const window = room.openings.front?.find(({ kind }) => kind === 'window');
    if (!window) return [];
    return Array.from({ length: 80 }, () => {
      const along = between(rng, 0.4, 3.6);
      const start = new Vector3(window.at + between(rng, -0.48, 0.48) * window.width, window.bottom + rng() * window.height, room.z0);
      return { at: start.addScaledVector(SUN, along), phase: rng() * 6.3, pace: between(rng, 0.05, 0.16) };
    });
  }).filter(({ at }) => at.y > 0.05);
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
  readonly ceilings: readonly Mesh[];
  /** Hung by `Doors`. Each turns about its own origin. */
  readonly doors: readonly Group[];
  readonly outside: Group;
  /** What shows through the back windows. */
  readonly backdrops: Group;
  readonly dome: Mesh;
  readonly van: Van;
  /** `sun` is how strong the sun is, as a share of noon. */
  update(seconds: number, sun: number): void;
};

const built = new Map<Plan, House>();
/** A house with nothing in it, and its street. Building one takes a moment, so they're kept. */
export function buildHouse(plan: Plan): House {
  const known = built.get(plan);
  if (known) return known;
  const root = new Group();
  const motes = dust(plan);
  const ceilings: Mesh[] = [];
  const rooms = plan.rooms.map((room, i) => {
    const drawn = new Group();
    const paper = papered(room);
    const { group, ceiling } = shell(plan, i, paper);
    drawn.add(group);
    for (const side of SIDES) {
      for (const opening of room.openings[side] ?? []) {
        if (opening.kind !== 'window') continue;
        drawn.add(against(windowFrame(opening), room, side, opening.at));
        if (room.curtains && opening.width > 1.4) drawn.add(against(curtains(opening, room.curtains, 3 + i * 6), room, side, opening.at));
      }
    }
    for (const { room: where, side, at, width } of plan.radiators) if (where === i) drawn.add(against(radiator(width), room, side, at));
    for (const each of plan.counters) if (each.room === i) drawn.add(against(counter(each), room, each.side, (each.from + each.to) / 2));
    if (plan.chimney.room === i) drawn.add(fireplace(paper, plan));
    if (plan.bathroom === i) drawn.add(bathroom(room));
    if (plan.name === 'street') drawn.add(pendant(room, ['#b9a274', '#a98f6a', '#b7b29c', '#a8867a', '#8d9a8c', '#b7b29c'][i]!));
    const still = joined(drawn);
    ceiling.matrixAutoUpdate = false;
    ceiling.updateMatrix();
    ceilings.push(ceiling);
    still.add(ceiling);
    return still;
  });

  // Ways through belong to both rooms, so they're always there.
  const shared = new Group();
  for (const { along, x, z, width, height, deep, front } of plan.doors) shared.add(casing(along, along === 'x' ? z : x, along === 'x' ? x : z, width, height, deep, front, false));
  for (const room of plan.rooms) {
    for (const { kind, at, width, height } of room.openings.right ?? []) {
      const hung = plan.doors.some(({ along, z }) => along === 'z' && Math.abs(z - at) < 0.1);
      if (kind === 'doorway' && !hung) shared.add(casing('z', room.x1 + room.thick.right, at, width, height, room.thick.right * 2, false, true));
    }
  }
  if (plan.name === 'home') {
    shared.add(traces(plan));
    const [counterPlan] = plan.counters;
    shared.add(linoPatch(plan.rooms[counterPlan!.room]!, counterPlan!.from - 0.25));
  }
  // Something for the sun to be stopped by over every room, even while a ceiling isn't being drawn.
  const { outer } = plan;
  const unseen = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const lid = box([outer.x1 - outer.x0, 0.1, outer.z1 - outer.z0], [(outer.x0 + outer.x1) / 2, HEIGHT + 0.05, (outer.z0 + outer.z1) / 2], unseen);
  lid.receiveShadow = false;

  const doors = plan.doors.map(leaf);
  const { root: yard, backdrops, dome } = buildYard(plan);
  const van = buildVan();
  const lines = linesOf(plan);
  van.root.position.set(lines.van.x, YARD.road, lines.back);
  const outside = new Group();
  outside.add(yard, buildSkin(plan), van.root, dome);
  root.add(...rooms, joined(shared), lid, ...doors, outside, backdrops, motes.points);
  const house: House = { plan, root, rooms, ceilings, doors, outside, backdrops, dome, van, update: motes.drift };
  built.set(plan, house);
  return house;
}
