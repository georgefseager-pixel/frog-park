/** Windows that do things: curtains that draw, a part that opens, and glass that cracks, breaks and can be seen through. */
import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { pictureOf } from '../art/paint';
import { shiny } from '../art/build';
import { GLASS, LEDGE, lightsOf, upright, type Opening, type RoomPlan, type Side, type WindowPlan } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { box, brass, gloss, joined, lit, paintwork } from './kit';
import { pane, shopPane } from './outdoors';

export const BAR = 0.055;
/** Big windows have a row of small panes above the part that opens. */
const TRANSOM = 0.36;
/** The glass, back from the inside face of the wall. */
const LINE = -GLASS;

/** Puts something built against a wall at z = 0, facing +z, onto a real one. */
export function against(group: Group, room: RoomPlan, side: Side, at: number): Group {
  const line = { front: room.z0, back: room.z1, left: room.x0, right: room.x1 }[side];
  const { y = 0 } = room;
  if (upright(side)) group.position.set(line, y, at);
  else group.position.set(at, y, line);
  group.rotation.y = { front: 0, back: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[side];
  return group;
}

/** Which end the part that opens is, in the window's own terms. */
const sashEnd = (side: Side): 1 | -1 => (side === 'front' || side === 'right' ? 1 : -1);

/** Wooden casement, painted many times over. `opens` leaves out the part that does. */
export function windowFrame({ opening, side, climbs, opens }: WindowPlan): Group {
  const { width, bottom, height } = opening;
  const group = new Group();
  if (!opens) return shopFrame(group, width, bottom, height);
  const z = LINE;
  const top = bottom + height;
  const big = height > 1.2;
  const lights = lightsOf(opening);
  group.add(box([width, BAR, 0.09], [0, bottom + BAR / 2, z], paintwork), box([width, BAR, 0.09], [0, top - BAR / 2, z], paintwork));
  if (big) group.add(box([width, BAR, 0.08], [0, top - TRANSOM, z], paintwork));
  for (let i = 0; i <= lights; i++) {
    const inset = i === 0 ? BAR / 2 : i === lights ? -BAR / 2 : 0;
    group.add(box([BAR, height, 0.085], [-width / 2 + (i * width) / lights + inset, bottom + height / 2, z], paintwork));
  }
  const end = sashEnd(side);
  const { w, h, middle } = casement(opening);
  for (const way of lights === 3 ? [-1, 1] : [end]) {
    if (climbs && way === end) continue;
    const leaf = frame(w, h, way);
    leaf.position.set(lights === 1 ? 0 : way * (width / 2 - width / lights / 2), middle, z + 0.04);
    group.add(leaf);
  }
  group.add(box([width + 0.13, 0.035, 0.3], [0, bottom - 0.012, -0.08], paintwork));
  return group;
}

/** One sheet of glass in a slim frame, with a deep sill behind it to put things on. */
function shopFrame(group: Group, width: number, bottom: number, height: number): Group {
  const bar = 0.05;
  const dark = gloss('#3c3a36');
  for (const y of [bottom + bar / 2, bottom + height - bar / 2]) group.add(box([width, bar, 0.08], [0, y, LINE], dark));
  for (const x of [-1, 1]) group.add(box([bar, height, 0.08], [x * (width / 2 - bar / 2), bottom + height / 2, LINE], dark));
  group.add(box([width + 0.13, 0.035, LEDGE + 0.23], [0, bottom - 0.012, (LEDGE - 0.23) / 2], paintwork));
  return group;
}

/** The size of the part that opens, and how high its middle is. */
function casement(opening: Opening): { w: number; h: number; middle: number } {
  const { width, bottom, height } = opening;
  const top = height > 1.2 ? bottom + height - TRANSOM : bottom + height;
  const h = top - bottom - BAR * 1.5;
  return { w: width / lightsOf(opening) - BAR, h, middle: bottom + BAR + h / 2 };
}

/** Stands slightly proud, with a stay and a catch. `hinge` is which end it's hung from. */
function frame(w: number, h: number, hinge: number): Group {
  const group = new Group();
  group.add(
    box([w, 0.035, 0.05], [0, -h / 2 + 0.017, 0], paintwork),
    box([w, 0.035, 0.05], [0, h / 2 - 0.017, 0], paintwork),
    box([0.035, h, 0.05], [-w / 2 + 0.017, 0, 0], paintwork),
    box([0.035, h, 0.05], [w / 2 - 0.017, 0, 0], paintwork),
    box([0.2, 0.01, 0.014], [0, -h / 2 + 0.045, 0.032], brass),
    box([0.014, 0.1, 0.02], [-hinge * (w / 2 - 0.017), 0, 0.034], brass),
  );
  return group;
}

let clear: MeshStandardMaterial | null = null;
/** Glass you can see through, with a bit of sky in it. */
function glazing(): MeshStandardMaterial {
  if (clear) return clear;
  clear = shiny('#aebbbd', 0.06, 0, 0.9);
  Object.assign(clear, { transparent: true, opacity: 0.15, side: DoubleSide, depthWrite: false });
  return clear;
}
let sharp: MeshStandardMaterial | null = null;
function splinters(): MeshStandardMaterial {
  if (sharp) return sharp;
  sharp = shiny('#c3d0cf', 0.1, 0, 0.9);
  Object.assign(sharp, { transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false });
  return sharp;
}
const frosting = lit(new MeshBasicMaterial({ color: '#c2cbc6', side: DoubleSide }));

/** Cracks running out from where a fist landed. */
let cracked: MeshBasicMaterial | null = null;
function cracks(): MeshBasicMaterial {
  if (cracked) return cracked;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rng = makeRng(77);
  for (const [x, y, size] of [[88, 96, 1], [172, 140, 0.8]] as const) {
    for (let i = 0; i < 13; i++) {
      let [px, py, way] = [x, y, (i / 13) * Math.PI * 2 + rng() * 0.4];
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let k = 0; k < 7; k++) {
        way += (rng() - 0.5) * 0.7;
        const far = between(rng, 9, 24) * size;
        px += Math.cos(way) * far;
        py += Math.sin(way) * far;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(240, 244, 242, 0.9)';
      ctx.lineWidth = between(rng, 0.7, 1.8);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i <= 9; i++) ctx.lineTo(x + Math.cos(i * 0.7) * 15 * (0.8 + rng() * 0.4) * size, y + Math.sin(i * 0.7) * 15 * (0.8 + rng() * 0.4) * size);
    ctx.stroke();
  }
  const map = pictureOf(canvas);
  map.colorSpace = SRGBColorSpace;
  cracked = lit(new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, depthWrite: false }));
  return cracked;
}

/** Loose triangles, as one shape. */
function slivers(points: readonly number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
  geometry.computeVertexNormals();
  return geometry;
}

/** What's left in the frame, and what's on the floor. */
function shards(rng: Rng, width: number, bottom: number, height: number): Mesh {
  const points: number[] = [];
  const tooth = (x: number, y: number, dx: number, dy: number) => {
    const wide = between(rng, 0.05, 0.17);
    const long = between(rng, 0.05, 0.24);
    const skew = between(rng, -0.08, 0.08);
    points.push(x - dy * wide, y - dx * wide, LINE, x + dy * wide, y + dx * wide, LINE, x + dx * long + dy * skew, y + dy * long + dx * skew, LINE);
  };
  for (let x = -width / 2 + 0.08; x < width / 2 - 0.05; x += between(rng, 0.11, 0.26)) {
    tooth(x, bottom + BAR, 0, 1);
    if (rng() < 0.6) tooth(x, bottom + height - BAR, 0, -1);
  }
  for (let y = bottom + 0.14; y < bottom + height - 0.1; y += between(rng, 0.14, 0.34)) for (const side of [-1, 1]) tooth(side * (width / 2 - BAR), y, -side, 0);
  for (let i = 0; i < 46; i++) {
    const inside = rng() < 0.7;
    const [x, z] = [between(rng, -width * 0.62, width * 0.62), inside ? 0.1 + rng() * rng() * 1.1 : -0.32 - rng() * rng() * 0.8];
    const [turn, size] = [rng() * 6.3, between(rng, 0.012, 0.055)];
    const y = (inside ? 0.007 : -0.112) + rng() * 0.004;
    for (const off of [0, 2, 3.7]) points.push(x + Math.cos(turn + off) * size, y, z + Math.sin(turn + off) * size);
  }
  return new Mesh(slivers(points), splinters());
}

/** How much light gets through each part of a fold: least where the cloth is doubled up, edge on to you. */
let folds: DataTexture | null = null;
function pleats(): DataTexture {
  if (folds) return folds;
  const wide = 64;
  const data = new Uint8Array(wide * 4);
  for (let i = 0; i < wide; i++) {
    const t = (i / wide) * Math.PI * 2;
    const through = 0.34 + 0.5 * (0.5 + 0.5 * Math.sin(t)) ** 1.5 + 0.16 * Math.abs(Math.sin(t));
    data.set([through * 255, through * 255, through * 255, 255], i * 4);
  }
  folds = new DataTexture(data, wide, 1);
  folds.wrapS = RepeatWrapping;
  folds.magFilter = folds.minFilter = LinearFilter;
  folds.needsUpdate = true;
  return folds;
}

/** One curtain, a metre wide before it's drawn in or out. Its outside edge is at x = 0, and it goes `way` from there. */
function drape(way: 1 | -1, drop: number, seed: number, material: MeshStandardMaterial): Mesh {
  const phase = makeRng(seed)() * 6;
  const geometry = new PlaneGeometry(1, drop, 72, 12);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) + 0.5;
    const down = 0.5 - position.getY(i) / drop;
    const along = u * Math.PI * 15 + phase + Math.sin(down * 2.2 + u * 5) * 0.5;
    const fold = Math.sin(along);
    uv.setXY(i, along / (Math.PI * 2), 0.5);
    position.setZ(i, fold * (0.026 + down * 0.018) + Math.sin(u * 7 + phase) * 0.012);
    // The middle edge hangs straight, so that there's no gap when they meet.
    position.setX(i, way * u * (1 - 0.06 * Math.sin(down * Math.PI) * (1 - u)));
  }
  if (way < 0) {
    const index = geometry.getIndex()!;
    for (let i = 0; i < index.count; i += 3) {
      const first = index.getX(i);
      index.setX(i, index.getX(i + 1));
      index.setX(i + 1, first);
    }
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

const POLE = 2.31;

export type Glass = {
  readonly root: Group;
  /** What of it casts a shadow, for showing those while the rest's out of sight. */
  readonly casts: readonly Object3D[];
  /** `seen` is whether the room behind it is being drawn. `near` is whether it's anywhere you could be looking. */
  show(how: { readonly drawn: number; readonly open: number; readonly broken: boolean; readonly hurt: number; readonly shake: number; readonly seen: boolean; readonly near: boolean }): void;
};

export function glassFor(plan: WindowPlan, room: RoomPlan, seed: number): Glass {
  const { opening, side, cover } = plan;
  const climbs = plan.climbs && plan.opens;
  const { at, width, bottom, height } = opening;
  const root = against(new Group(), room, side, at);
  const frosted = cover === 'frosted';
  const glass = frosted ? frosting : glazing();
  const end = sashEnd(side);
  const { w, h, middle } = casement(opening);

  const fixed = new Group();
  const sheet = (x0: number, x1: number, y0: number, y1: number) => {
    if (x1 - x0 < 0.01) return;
    const mesh = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), glass);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, LINE);
    fixed.add(mesh);
  };
  const inner = end * (width / 2 - width / lightsOf(opening));
  if (climbs) {
    sheet(Math.min(-end * (width / 2), inner), Math.max(-end * (width / 2), inner), bottom, bottom + height);
    if (height > 1.2) sheet(Math.min(inner, end * (width / 2)), Math.max(inner, end * (width / 2)), bottom + height - TRANSOM, bottom + height);
  } else sheet(-width / 2, width / 2, bottom, bottom + height);
  const panes = joined(fixed);
  root.add(panes);

  // The part that opens, hung from its outside edge.
  const hinge = new Group();
  const light = new Mesh(new PlaneGeometry(w, h), glass);
  if (climbs) {
    hinge.position.set(end * (width / 2 - BAR / 2), middle, LINE + 0.04);
    const leaf = joined(frame(w, h, end));
    light.position.x = leaf.position.x = -end * (w / 2);
    hinge.add(leaf, light);
    root.add(hinge);
  }

  // What's painted on it from outside, when it isn't worth drawing the room.
  const painted = new Mesh(new PlaneGeometry(width, height), lit(new MeshBasicMaterial({ map: plan.opens ? pane(room.curtains ?? '#8b7a5e') : shopPane(width > 3) })));
  painted.rotation.y = Math.PI;
  painted.position.set(0, bottom + height / 2, LINE - 0.004);
  if (!frosted) root.add(painted);

  const curtains: Mesh[] = [];
  const edge = width / 2 + 0.3;
  if (cover === 'curtains') {
    const cloth = new MeshStandardMaterial({ color: room.curtains!, roughness: 1, side: DoubleSide, emissiveMap: pleats() });
    // Daylight comes through them a little.
    cloth.userData.through = cloth.color.clone().multiplyScalar(0.36);
    // Clear of the top of a radiator.
    const drop = POLE - (bottom > 1 ? bottom - 0.14 : 0.74);
    for (const way of [1, -1] as const) {
      const hung = drape(way, drop, seed + way, cloth);
      hung.position.set(-way * edge, POLE - 0.01 - drop / 2, 0.12);
      curtains.push(hung);
      root.add(hung);
    }
  }

  let crazed: Mesh | null = null;
  let bits: Mesh | null = null;
  return {
    root,
    casts: [root, ...curtains],
    show({ drawn, open, broken, hurt, shake, seen, near }) {
      root.visible = near;
      // Their shadows are there even so.
      for (const hung of curtains) hung.scale.x = 0.4 + (edge + 0.015 - 0.4) * drawn;
      hinge.rotation.y = -end * open * 1.35;
      if (!near) return;
      const shut = drawn > 0.98;
      painted.visible = !seen && !shut;
      const real = seen || shut || frosted;
      panes.visible = light.visible = real && !broken;
      for (const hung of curtains) hung.visible = real;
      const jump = shake * Math.sin(shake * 40) * 0.008;
      panes.position.z = light.position.z = jump;
      if (hurt > 0 && !broken && !crazed) {
        crazed = new Mesh(new PlaneGeometry(Math.min(width, 1.5), height), cracks());
        crazed.position.set(0, bottom + height / 2, LINE + 0.004);
        root.add(crazed);
      }
      if (crazed) crazed.visible = !broken && hurt > 0;
      if (broken && !bits) root.add((bits = shards(makeRng(seed * 7 + 3), width, bottom, height)));
      if (bits) bits.visible = broken;
    },
  };
}

/** What curtains hang from. */
export function pole(width: number): Group {
  const group = new Group();
  const dark = new MeshStandardMaterial({ color: '#4c3524', roughness: 0.6 });
  group.add(box([width + 0.8, 0.026, 0.026], [0, POLE, 0.12], dark));
  for (const end of [-1, 1]) group.add(box([0.05, 0.05, 0.05], [end * (width / 2 + 0.41), POLE, 0.12], dark), box([0.02, 0.05, 0.12], [end * (width / 2 + 0.33), POLE - 0.01, 0.06], dark));
  return group;
}

