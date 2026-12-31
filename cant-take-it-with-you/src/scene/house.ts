/** The house you start with: its rooms, windows, light and the view outside. Furniture is separate. */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  SphereGeometry,
  SpotLight,
  TubeGeometry,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shiny } from '../art/build';
import { wood } from '../art/surfaces';
import { CHIMNEY, COUNTER, FRONT_DOOR, HEIGHT, panels, RADIATORS, ROOMS, skirtings, type Opening, type RoomPlan } from '../house/plan';
import { between, makeRng } from '../rng';
import { RENDER } from '../tuning';
import { cornerShade, floorboards, garden, lino, privet, street, tiles, trellis, wallpaper } from './textures';

type Box = readonly [width: number, height: number, depth: number];
type Spot = readonly [x: number, y: number, z: number];

/**
 * Lays textures out in metres, so one pattern runs unbroken across every piece
 * of a wall. The second set of UVs covers the whole wall once, for corner shade.
 */
function mapInMetres(geometry: BufferGeometry, at: Spot, room: RoomPlan) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const metres = new Float32Array(position.count * 2);
  const whole = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + at[0];
    const y = position.getY(i) + at[1];
    const z = position.getZ(i) + at[2];
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    const nz = Math.abs(normal.getZ(i));
    const across = (x - room.x0) / (room.x1 - room.x0);
    const along = (z - room.z0) / (room.z1 - room.z0);
    const up = y / HEIGHT;
    if (ny > nx && ny > nz) {
      metres.set([x, z], i * 2);
      whole.set([across, along], i * 2);
    } else if (nx > nz) {
      metres.set([z, y], i * 2);
      whole.set([along, up], i * 2);
    } else {
      metres.set([x, y], i * 2);
      whole.set([across, up], i * 2);
    }
  }
  geometry.setAttribute('uv', new BufferAttribute(metres, 2));
  geometry.setAttribute('uv1', new BufferAttribute(whole, 2));
}

function box(size: Box, at: Spot, material: Material, room = ROOMS[0]!): Mesh {
  const geometry = new BoxGeometry(...size);
  mapInMetres(geometry, at, room);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** One of each paint, so that everything in the same paint can be drawn together. */
const paints = new Map<string, MeshStandardMaterial>();
function painted(color: string, roughness: number): MeshStandardMaterial {
  const key = `${color}/${roughness}`;
  const known = paints.get(key) ?? new MeshStandardMaterial({ color, roughness });
  paints.set(key, known);
  return known;
}
const gloss = (color: string) => painted(color, 0.42);
const matt = (color: string) => painted(color, 0.95);

const paintwork = gloss('#dcd7c8');
const skirtingPaint = gloss('#d6d0be');
const brass = new MeshStandardMaterial({ color: '#8f7a48', roughness: 0.38, metalness: 0.75 });

const shade = cornerShade();
const boards = floorboards();

function papered(room: RoomPlan): MeshStandardMaterial {
  const paper = new MeshStandardMaterial({
    map: room.name === 'bedroom' ? wallpaper() : trellis(),
    aoMap: shade,
    aoMapIntensity: 1,
    roughness: 0.93,
  });
  // Shadows come from the outer faces too, so no sun creeps in along the corners.
  paper.shadowSide = DoubleSide;
  return paper;
}

function shell(room: RoomPlan, paper: Material): { group: Group; ceiling: Mesh } {
  const group = new Group();
  const { x0, x1, z0, z1, thick } = room;
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const floor = new MeshStandardMaterial({
    map: boards.map,
    bumpMap: boards.bump,
    bumpScale: 0.7,
    aoMap: shade,
    aoMapIntensity: 1,
    roughness: 0.58,
  });
  const plaster = new MeshStandardMaterial({ color: '#cfc9ba', aoMap: shade, aoMapIntensity: 1, roughness: 1 });
  const wide = x1 - x0 + thick.left + thick.right;
  const long = z1 - z0 + thick.front + thick.back;
  const middle = cx + (thick.right - thick.left) / 2;
  const ceiling = box([wide, 0.1, long], [middle, HEIGHT + 0.05, cz], plaster, room);
  group.add(box([wide, 0.1, long], [middle, -0.05, cz], floor, room), ceiling);
  for (const { size, at } of panels(room)) group.add(box(size, at, paper, room));

  for (const { side, from, to } of skirtings(room)) {
    const [line, inwards, upright] = (
      { front: [z0, 1, false], back: [z1, -1, false], left: [x0, 1, true], right: [x1, -1, true] } as const
    )[side];
    const run = (tall: number, deep: number, y: number) => {
      const off = line + (inwards * deep) / 2;
      const middle = (from + to) / 2;
      group.add(
        box(upright ? [deep, tall, to - from] : [to - from, tall, deep], upright ? [off, y, middle] : [middle, y, off], skirtingPaint, room),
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

/** Puts something built against a wall at z = 0 onto a real one. */
function against(group: Group, room: RoomPlan, side: 'front' | 'right', at: number): Group {
  if (side === 'front') group.position.set(at, 0, room.z0);
  else {
    group.position.set(room.x1, 0, at);
    group.rotation.y = -Math.PI / 2;
  }
  return group;
}

/** Wooden casement, painted many times over. Big ones have small panes above. */
function windowFrame({ width, bottom, height }: Opening): Group {
  const group = new Group();
  const z = -0.14;
  const top = bottom + height;
  const big = height > 1.2;
  const transom = big ? top - 0.36 : top;
  const bar = 0.055;
  const lights = width > 1.5 ? 3 : 2;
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
    const cx = lights === 3 ? (side * width) / 3 : width / 4;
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

/** Four-panel front door, shut. */
function frontDoor(): Group {
  const group = new Group();
  const paint = gloss('#5f7068');
  const { width, height } = FRONT_DOOR;
  // Panels sit back in shade, so they're painted a touch darker.
  group.add(box([width, height, 0.03], [0, height / 2, 0.005], gloss('#4f5f58')));
  const rail = (tall: number, y: number) => box([width, tall, 0.02], [0, y, 0.028], paint);
  group.add(rail(0.2, 0.1), rail(0.17, 0.84), rail(0.11, height - 0.055));
  for (const at of [-width / 2 + 0.05, 0, width / 2 - 0.05]) group.add(box([0.1, height, 0.02], [at, height / 2, 0.028], paint));
  for (const side of [-1, 1]) {
    group.add(box([0.07, height + 0.07, 0.03], [side * (width / 2 + 0.04), (height + 0.07) / 2, 0.015], paintwork));
  }
  group.add(box([width + 0.15, 0.07, 0.03], [0, height + 0.04, 0.015], paintwork));
  const knob = new Mesh(new SphereGeometry(0.027, 20, 16), brass);
  knob.position.set(width / 2 - 0.055, 0.98, 0.085);
  const stem = new Mesh(new CylinderGeometry(0.01, 0.022, 0.05, 14), brass);
  stem.rotation.x = Math.PI / 2;
  stem.position.set(width / 2 - 0.055, 0.98, 0.05);
  knob.castShadow = true;
  group.add(knob, stem, box([0.24, 0.05, 0.008], [0, 0.84, 0.042], brass), box([0.05, 0.075, 0.02], [width / 2 - 0.05, 1.3, 0.044], brass));
  return group;
}

/** The way through between the rooms: lined, framed both sides, its door long gone. */
function doorway({ at, width, height }: Opening, x0: number, x1: number): Group {
  const group = new Group();
  const middle = (x0 + x1) / 2;
  const deep = x1 - x0 + 0.004;
  for (const side of [-1, 1]) {
    group.add(box([deep, height, 0.02], [middle, height / 2, at + side * (width / 2 - 0.009)], paintwork));
    for (const x of [x0 - 0.012, x1 + 0.012]) {
      group.add(box([0.024, height + 0.07, 0.07], [x, (height + 0.07) / 2, at + side * (width / 2 + 0.03)], paintwork));
    }
    // Where the hinges were.
    if (side > 0) for (const y of [0.24, 1.78]) group.add(box([0.05, 0.09, 0.003], [middle, y, at + width / 2 - 0.02], gloss('#a9a291')));
  }
  group.add(box([deep, 0.02, width], [middle, height - 0.009, at], paintwork));
  for (const x of [x0 - 0.012, x1 + 0.012]) group.add(box([0.024, 0.07, width + 0.13], [x, height + 0.035, at], paintwork));
  group.add(box([deep + 0.02, 0.004, width - 0.03], [middle, 0.002, at], wood('oak')));
  return group;
}

function fireplace(paper: Material, room: RoomPlan): Group {
  const group = new Group();
  const { z, width, depth, mantel, fire } = CHIMNEY;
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

function kitchen(room: RoomPlan): Group {
  const group = new Group();
  const { x0, x1, z0, z1, height, sink } = COUNTER;
  const unit = gloss('#a9ab96');
  const door = gloss('#b6b8a3');
  const dark = matt('#2b2723');
  const top = shiny('#7b6a55', 0.42, 0, 0.3);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const deep = x1 - x0;
  const long = z1 - z0;
  group.add(
    box([deep - 0.03, height - 0.13, long - 0.01], [x0 + 0.03 + (deep - 0.03) / 2, 0.09 + (height - 0.13) / 2, z0 + 0.01 + (long - 0.01) / 2], unit, room),
    box([deep - 0.09, 0.09, long - 0.02], [x0 + 0.09 + (deep - 0.09) / 2, 0.045, z0 + 0.02 + (long - 0.02) / 2], dark, room),
  );
  const slab = (a: number, b: number, from = x0 - 0.015, to = x1) =>
    group.add(box([to - from, 0.036, b - a], [(from + to) / 2, height - 0.018, (a + b) / 2], top, room));
  slab(z0, sink - 0.27);
  slab(sink + 0.27, z1);
  slab(sink - 0.27, sink + 0.27, x0 - 0.015, x0 + 0.1);
  slab(sink - 0.27, sink + 0.27, x1 - 0.12, x1);
  // The bowl.
  const [bx, bw] = [x0 + 0.1 + (deep - 0.22) / 2, deep - 0.22];
  group.add(
    box([bw, 0.006, 0.54], [bx, height - 0.186, sink], steel, room),
    box([bw, 0.18, 0.006], [bx, height - 0.095, sink - 0.268], steel, room),
    box([bw, 0.18, 0.006], [bx, height - 0.095, sink + 0.268], steel, room),
    box([0.006, 0.18, 0.54], [x0 + 0.102, height - 0.095, sink], steel, room),
    box([0.006, 0.18, 0.54], [x1 - 0.122, height - 0.095, sink], steel, room),
    box([bw + 0.05, 0.004, 0.02], [bx, height + 0.002, sink - 0.275], steel, room),
    box([bw + 0.05, 0.004, 0.02], [bx, height + 0.002, sink + 0.275], steel, room),
    box([0.02, 0.004, 0.55], [x0 + 0.095, height + 0.002, sink], steel, room),
    box([0.02, 0.004, 0.55], [x1 - 0.115, height + 0.002, sink], steel, room),
  );
  const spout = new Mesh(
    new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(x1 - 0.06, height, sink),
        new Vector3(x1 - 0.06, height + 0.17, sink),
        new Vector3(x1 - 0.11, height + 0.22, sink),
        new Vector3(x1 - 0.2, height + 0.2, sink),
        new Vector3(x1 - 0.215, height + 0.15, sink),
      ]),
      30,
      0.01,
      12,
    ),
    steel,
  );
  spout.castShadow = true;
  group.add(spout);
  for (const side of [-1, 1]) {
    const tap = new Mesh(new CylinderGeometry(0.014, 0.018, 0.05, 16), steel);
    tap.position.set(x1 - 0.06, height + 0.025, sink + side * 0.09);
    group.add(tap, box([0.05, 0.01, 0.01], [x1 - 0.06, height + 0.052, sink + side * 0.09], steel), box([0.01, 0.01, 0.05], [x1 - 0.06, height + 0.052, sink + side * 0.09], steel));
  }
  // Doors and one bank of dummy drawers, with cup handles.
  const doors = Math.round(long / 0.5);
  const wide = long / doors;
  for (let i = 0; i < doors; i++) {
    const zc = z0 + (i + 0.5) * wide;
    const parts: [number, number][] = i === 0 ? [[0.115, 0.27], [0.4, 0.27], [0.685, 0.165]] : [[0.115, 0.74]];
    for (const [y, tall] of parts) {
      group.add(box([0.02, tall, wide - 0.014], [x0 + 0.02, y + tall / 2, zc], door, room));
      const handle = i === 0 ? ([y + tall / 2, zc] as const) : ([y + tall - 0.09, zc + (i % 2 ? 1 : -1) * (wide / 2 - 0.06)] as const);
      group.add(box([0.022, 0.014, 0.09], [x0 - 0.001, handle[0], handle[1]], steel, room));
    }
  }
  // Tiles up to the window board.
  const glaze = shiny('#ffffff', 0.3, 0, 0.35);
  glaze.map = tiles();
  group.add(box([0.008, 0.15, long], [x1 - 0.004, height + 0.075, (z0 + z1) / 2], glaze, room));

  const floor = new Mesh(new PlaneGeometry(room.x1 - room.x0, z1 - z0 + 0.25), new MeshStandardMaterial({ map: lino(), roughness: 0.5, aoMap: shade }));
  floor.geometry.rotateX(-Math.PI / 2);
  const at: Spot = [(room.x0 + room.x1) / 2, 0.0016, (z0 - 0.25 + z1) / 2];
  mapInMetres(floor.geometry, at, room);
  floor.position.set(...at);
  floor.receiveShadow = true;
  group.add(floor, box([room.x1 - room.x0, 0.004, 0.035], [(room.x0 + room.x1) / 2, 0.002, z0 - 0.25], brass, room));
  return group;
}

/** What the last people left: the marks where pictures were, a socket. */
function traces(): Group {
  const group = new Group();
  const [bedroom, living] = ROOMS as [RoomPlan, RoomPlan];
  const mark = new MeshBasicMaterial({ color: '#5a5a44', transparent: true, opacity: 0.27, depthWrite: false });
  const nail = new MeshStandardMaterial({ color: '#4b4640', roughness: 0.5, metalness: 0.6 });
  for (const [x, z, y, w, h] of [
    [bedroom.x0, -1.35, 1.6, 0.62, 0.46],
    [bedroom.x0, -0.62, 1.68, 0.3, 0.4],
    [bedroom.x0, -0.2, 1.5, 0.26, 0.34],
    [living.x0 + CHIMNEY.depth, CHIMNEY.z, 1.72, 0.76, 0.56],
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

function outside(): Group {
  const group = new Group();
  const view = new Mesh(new PlaneGeometry(44, 18), new MeshBasicMaterial({ map: street(), toneMapped: false }));
  // The painted ground line sits at 72% down, which puts it just below our floor.
  view.position.set(2.5, 3.8, -26);
  group.add(view);

  // Our own front hedge, close enough to shift against the houses as the view turns.
  const hedge = new Mesh(
    new PlaneGeometry(24, 1.5),
    new MeshBasicMaterial({ map: privet(), transparent: true, toneMapped: false }),
  );
  hedge.position.set(2.5, 0.42, -8);
  const back = new Mesh(new PlaneGeometry(40, 20), new MeshBasicMaterial({ map: garden(), toneMapped: false }));
  back.rotation.y = -Math.PI / 2;
  back.position.set(26, 4.2, 5.5);
  group.add(hedge, back);
  return group;
}

/** Dust hanging in the sun, drifting. Only the motes inside the beams are worth drawing. */
function dust(sun: Vector3): { points: Points; drift: (seconds: number) => void } {
  const rng = makeRng(97);
  const home = ROOMS.flatMap((room) => {
    const [window] = room.openings.front!;
    return Array.from({ length: 80 }, () => {
      const along = between(rng, 0.4, 3.6);
      const start = new Vector3(
        window!.at + between(rng, -0.48, 0.48) * window!.width,
        window!.bottom + rng() * window!.height,
        room.z0,
      );
      return { at: start.addScaledVector(sun, along), phase: rng() * 6.3, pace: between(rng, 0.05, 0.16) };
    });
  }).filter(({ at }) => at.y > 0.05);
  const position = new BufferAttribute(new Float32Array(home.length * 3), 3);
  const geometry = new BufferGeometry().setAttribute('position', position);
  const points = new Points(
    geometry,
    new PointsMaterial({
      color: '#ffe9c4',
      size: 0.004,
      transparent: true,
      opacity: 0.5,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  points.frustumCulled = false;
  const drift = (seconds: number) => {
    home.forEach(({ at, phase, pace }, i) => {
      const t = seconds * pace + phase;
      position.setXYZ(i, at.x + Math.sin(t) * 0.09, at.y + Math.sin(t * 0.7 + 2) * 0.07, at.z + Math.cos(t * 0.8) * 0.09);
    });
    position.needsUpdate = true;
  };
  drift(0);
  return { points, drift };
}

/** Daylight from a room's window. It leaves there to light a drawer while one is being searched. */
export const SKY = { colour: '#cfd9de', strength: 26, spread: 1.05, near: 1.35 };
export const skyFrom = (room: number) => new Vector3(ROOMS[room]!.light, 2, ROOMS[room]!.z0 - 0.7);
export const skyTo = (room: number) => new Vector3(ROOMS[room]!.light, 0.4, 1.5);

/** Sunlight coming back up off the boards, in each room. */
export const bounceAt = (room: number) => new Vector3(ROOMS[room]!.light + 0.4, 0.32, 0.1);
export const BOUNCE = 1.5;

function lights(sun: Vector3): { group: Group; skies: SpotLight[]; beam: DirectionalLight; bounce: PointLight } {
  const group = new Group();
  group.add(new HemisphereLight('#c9ced0', '#978774', 1.3));

  const beam = new DirectionalLight('#ffd9a0', 6.5);
  const target = new Vector3(2.6, 1.2, 0.9);
  beam.target.position.copy(target);
  beam.position.copy(target).addScaledVector(sun, -11);
  beam.castShadow = true;
  // The whole house has to be in it, or whatever's left out would be in full sun.
  beam.shadow.mapSize.set(RENDER.shadowMapSize * 1.25, RENDER.shadowMapSize * 0.75);
  Object.assign(beam.shadow.camera, { left: -6, right: 6, top: 3.2, bottom: -3.2, near: 3, far: 19 });
  beam.shadow.bias = -0.0004;
  beam.shadow.normalBias = 0.014;
  beam.shadow.radius = 2.4;
  group.add(beam, beam.target);

  // Sky through each window. It sits outside, so the window wall itself stays dim.
  const skies = ROOMS.map((_, i) => {
    const sky = new SpotLight(SKY.colour, SKY.strength, 9, SKY.spread, 1, 1.6);
    sky.position.copy(skyFrom(i));
    sky.target.position.copy(skyTo(i));
    sky.castShadow = true;
    sky.shadow.mapSize.setScalar(1024);
    // Starts past the window wall, which would otherwise shade the whole room.
    sky.shadow.camera.near = SKY.near;
    sky.shadow.bias = -0.0006;
    sky.shadow.normalBias = 0.008;
    sky.shadow.radius = 4;
    group.add(sky, sky.target);
    return sky;
  });

  const bounce = new PointLight('#e8a765', BOUNCE, 5, 1.7);
  bounce.position.copy(bounceAt(0));
  group.add(bounce);
  // Shadows are only drawn again when something has moved.
  for (const light of [beam, ...skies]) {
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
  }
  return { group, skies, beam, bounce };
}

export type House = {
  readonly root: Group;
  /** Kept apart, so the room can be hidden and its light left on. */
  readonly lights: Group;
  readonly ceilings: readonly Mesh[];
  readonly skies: readonly SpotLight[];
  readonly beam: DirectionalLight;
  readonly bounce: PointLight;
  update(seconds: number): void;
};

/** The house as it is on the first day: empty. */
export function buildHouse(): House {
  const sun = new Vector3(0.24, -0.56, 1).normalize();
  const root = new Group();
  const motes = dust(sun);
  const light = lights(sun);
  const ceilings: Mesh[] = [];
  ROOMS.forEach((room, i) => {
    const paper = papered(room);
    const { group, ceiling } = shell(room, paper);
    ceilings.push(ceiling);
    root.add(group);
    const [window] = room.openings.front!;
    root.add(
      against(windowFrame(window!), room, 'front', window!.at),
      against(curtains(window!, i ? '#7a5a48' : '#8b7a5e', 3 + i * 6), room, 'front', window!.at),
      against(radiator(RADIATORS[i]!.width), room, 'front', RADIATORS[i]!.x),
    );
    for (const opening of room.openings.right ?? []) {
      if (opening.kind === 'window') root.add(against(windowFrame(opening), room, 'right', opening.at));
      else root.add(doorway(opening, room.x1, ROOMS[i + 1]!.x0));
    }
    if (room.name === 'living') root.add(against(frontDoor(), room, 'front', FRONT_DOOR.x), fireplace(paper, room), kitchen(room));
  });
  root.add(traces());
  const solid = joined(root, ceilings);
  root.clear();
  root.add(solid, ...ceilings, outside(), motes.points);
  const { group: lamps, skies, beam, bounce } = light;
  return { root, lights: lamps, ceilings, skies, beam, bounce, update: motes.drift };
}

/** Everything that never moves, as one mesh for each material and room, so it's quick to draw. */
function joined(root: Group, apart: readonly Mesh[]): Group {
  root.updateMatrixWorld(true);
  const batches = new Map<string, { material: Material; casts: boolean; parts: BufferGeometry[] }>();
  root.traverse((object) => {
    if (!(object instanceof Mesh) || apart.includes(object)) return;
    const material = object.material as Material;
    const geometry = (object.geometry as BufferGeometry).clone().applyMatrix4(object.matrixWorld);
    if (!geometry.getAttribute('uv1')) geometry.setAttribute('uv1', geometry.getAttribute('uv').clone());
    geometry.computeBoundingBox();
    const side = geometry.boundingBox!.min.x < ROOMS[0]!.x1 + 0.05 ? 0 : 1;
    const key = `${material.uuid}/${side}/${object.castShadow}`;
    const batch = batches.get(key) ?? { material, casts: object.castShadow, parts: [] };
    batch.parts.push(geometry);
    batches.set(key, batch);
  });
  const group = new Group();
  for (const { material, casts, parts } of batches.values()) {
    const mesh = new Mesh(mergeGeometries(parts), material);
    mesh.castShadow = casts;
    mesh.receiveShadow = !(material instanceof MeshBasicMaterial);
    group.add(mesh);
    for (const part of parts) part.dispose();
  }
  return group;
}
