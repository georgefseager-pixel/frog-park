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
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Ground } from '../player/walk';
import { between, makeRng } from '../rng';
import { RENDER } from '../tuning';
import {
  blanketCheck,
  contactShadow,
  cornerShade,
  floorboards,
  privet,
  street,
  ticking,
  wallpaper,
} from './textures';

/** Metres. x runs right, y up, and the window is in the wall at -z. */
export const ROOM = { width: 4.4, depth: 5, height: 2.5, wall: 0.28 };
const WINDOW = { x: 0.1, width: 2, sill: 0.82, height: 1.36 };
const BACK = -ROOM.depth / 2;

type Box = [width: number, height: number, depth: number];
type Spot = [x: number, y: number, z: number];

/**
 * Lays textures out in metres, so one pattern runs unbroken across every piece
 * of a wall. The second set of UVs covers the whole wall once, for corner shade.
 */
function mapInMetres(geometry: BufferGeometry, at: Spot) {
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
    const across = x / ROOM.width + 0.5;
    const along = z / ROOM.depth + 0.5;
    const up = y / ROOM.height;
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

function box(size: Box, at: Spot, material: Material): Mesh {
  const geometry = new BoxGeometry(...size);
  mapInMetres(geometry, at);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

const gloss = (color: string) => new MeshStandardMaterial({ color, roughness: 0.42 });
const matt = (color: string) => new MeshStandardMaterial({ color, roughness: 0.95 });

function shell(): { group: Group; ceiling: Mesh } {
  const group = new Group();
  const { width, depth, height, wall } = ROOM;
  const shade = cornerShade();
  const paper = new MeshStandardMaterial({ map: wallpaper(), aoMap: shade, aoMapIntensity: 1, roughness: 0.93 });
  // Shadows come from the outer faces too, so no sun creeps in along the corners.
  paper.shadowSide = DoubleSide;
  const boards = floorboards();
  const floor = new MeshStandardMaterial({
    map: boards.map,
    bumpMap: boards.bump,
    bumpScale: 0.7,
    aoMap: shade,
    aoMapIntensity: 1,
    roughness: 0.58,
  });
  const plaster = new MeshStandardMaterial({ color: '#cfc9ba', aoMap: shade, aoMapIntensity: 1, roughness: 1 });
  const ceiling = box([width + wall * 2, 0.1, depth + wall * 2], [0, height + 0.05, 0], plaster);

  const left = WINDOW.x - WINDOW.width / 2;
  const right = WINDOW.x + WINDOW.width / 2;
  const top = WINDOW.sill + WINDOW.height;
  const z = BACK - wall / 2;
  const edge = width / 2 + wall;
  // Pieces run a little way into each other, or daylight shows through the joins.
  const lap = 0.06;
  group.add(
    box([width + wall * 2, 0.1, depth + wall * 2], [0, -0.05, 0], floor),
    ceiling,
    box([wall, height, depth + lap * 2], [-width / 2 - wall / 2, height / 2, 0], paper),
    box([wall, height, depth + lap * 2], [width / 2 + wall / 2, height / 2, 0], paper),
    box([edge * 2, height, wall], [0, height / 2, depth / 2 + wall / 2], paper),
    // The window wall, in four pieces around the opening.
    box([left + edge, height, wall], [(left - edge) / 2, height / 2, z], paper),
    box([edge - right, height, wall], [(right + edge) / 2, height / 2, z], paper),
    box([WINDOW.width + lap * 2, WINDOW.sill, wall], [WINDOW.x, WINDOW.sill / 2, z + 0.001], paper),
    box([WINDOW.width + lap * 2, height - top, wall], [WINDOW.x, (height + top) / 2, z + 0.001], paper),
  );

  const paint = gloss('#d6d0be');
  const skirting = (length: number, at: Spot, alongZ: boolean) => {
    const size = (tall: number, thick: number): Box => (alongZ ? [thick, tall, length] : [length, tall, thick]);
    group.add(box(size(0.13, 0.022), at, paint), box(size(0.025, 0.03), [at[0], 0.142, at[2]], paint));
  };
  skirting(width, [0, 0.065, BACK + 0.011], false);
  skirting(depth, [-width / 2 + 0.011, 0.065, 0], true);
  skirting(depth, [width / 2 - 0.011, 0.065, 0], true);

  // Coving, a little proud of the wall.
  const coving = matt('#cdc7b7');
  group.add(
    box([width, 0.07, 0.07], [0, height - 0.035, BACK + 0.035], coving),
    box([0.07, 0.07, depth], [-width / 2 + 0.035, height - 0.035, 0], coving),
    box([0.07, 0.07, depth], [width / 2 - 0.035, height - 0.035, 0], coving),
  );
  return { group, ceiling };
}

/** Wooden casement: three lights with small panes above, painted many times over. */
function windowFrame(): Group {
  const group = new Group();
  const paint = gloss('#dcd7c8');
  const { x, width, sill, height } = WINDOW;
  const z = BACK - 0.14;
  const top = sill + height;
  const transom = top - 0.36;
  const bar = 0.055;
  group.add(
    box([width, bar, 0.09], [x, sill + bar / 2, z], paint),
    box([width, bar, 0.09], [x, top - bar / 2, z], paint),
    box([width, bar, 0.08], [x, transom, z], paint),
  );
  for (let i = 0; i <= 3; i++) {
    const inset = i === 0 ? bar / 2 : i === 3 ? -bar / 2 : 0;
    group.add(box([bar, height, 0.085], [x - width / 2 + (i * width) / 3 + inset, sill + height / 2, z], paint));
  }
  // Opening sashes stand slightly proud, with a stay and a catch.
  for (const side of [-1, 1]) {
    const cx = x + (side * width) / 3;
    const w = width / 3 - bar;
    const h = transom - sill - bar * 1.5;
    const cy = sill + bar + h / 2;
    group.add(
      box([w, 0.035, 0.05], [cx, cy - h / 2 + 0.017, z + 0.04], paint),
      box([w, 0.035, 0.05], [cx, cy + h / 2 - 0.017, z + 0.04], paint),
      box([0.035, h, 0.05], [cx - w / 2 + 0.017, cy, z + 0.04], paint),
      box([0.035, h, 0.05], [cx + w / 2 - 0.017, cy, z + 0.04], paint),
    );
    const brass = new MeshStandardMaterial({ color: '#8a7444', roughness: 0.45, metalness: 0.7 });
    group.add(
      box([0.2, 0.01, 0.014], [cx, cy - h / 2 + 0.045, z + 0.072], brass),
      box([0.014, 0.1, 0.02], [cx - side * (w / 2 - 0.017), cy, z + 0.074], brass),
    );
  }
  group.add(box([width + 0.12, 0.035, 0.3], [x, sill - 0.012, BACK - 0.08], paint));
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
  mesh.position.set(centre, 2.3 - drop / 2, BACK + 0.12);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function curtains(): Group {
  const group = new Group();
  const cloth = new MeshStandardMaterial({ color: '#8b7a5e', roughness: 1, side: DoubleSide });
  const wood = new MeshStandardMaterial({ color: '#4c3524', roughness: 0.6 });
  const left = WINDOW.x - WINDOW.width / 2;
  const right = WINDOW.x + WINDOW.width / 2;
  group.add(curtain(left - 0.06, 0.5, 3, cloth), curtain(right + 0.1, 0.4, 8, cloth));
  const pole = new Mesh(new CylinderGeometry(0.014, 0.014, WINDOW.width + 0.8, 12), wood);
  pole.rotation.z = Math.PI / 2;
  pole.position.set(WINDOW.x, 2.31, BACK + 0.12);
  pole.castShadow = true;
  group.add(pole);
  for (const end of [-1, 1]) {
    const finial = new Mesh(new SphereGeometry(0.028, 16, 12), wood);
    finial.position.set(WINDOW.x + end * (WINDOW.width / 2 + 0.41), 2.31, BACK + 0.12);
    group.add(finial, box([0.02, 0.05, 0.12], [WINDOW.x + end * (WINDOW.width / 2 + 0.33), 2.3, BACK + 0.06], wood));
  }
  return group;
}

function radiator(): Group {
  const group = new Group();
  const paint = gloss('#cdc8b9');
  const width = 1.4;
  const height = 0.5;
  const x = WINDOW.x;
  const y = 0.2 + height / 2;
  const geometry = new PlaneGeometry(width, height, 280, 1);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const ridge = Math.cos((position.getX(i) / width) * Math.PI * 2 * 30);
    position.setZ(i, Math.max(-0.35, Math.min(0.35, ridge)) * 0.016);
  }
  geometry.computeVertexNormals();
  const front = new Mesh(geometry, paint);
  front.position.set(x, y, BACK + 0.105);
  front.castShadow = front.receiveShadow = true;
  group.add(
    front,
    box([width, 0.02, 0.07], [x, y + height / 2, BACK + 0.062], paint),
    box([width, 0.02, 0.07], [x, y - height / 2 + 0.01, BACK + 0.062], paint),
    box([0.012, height, 0.07], [x - width / 2, y, BACK + 0.07], paint),
    box([0.012, height, 0.07], [x + width / 2, y, BACK + 0.07], paint),
  );
  const copper = new MeshStandardMaterial({ color: '#8d6a4e', roughness: 0.5, metalness: 0.6 });
  for (const side of [-1, 1]) {
    const pipe = new Mesh(new CylinderGeometry(0.0075, 0.0075, 0.25, 10), copper);
    pipe.position.set(x + side * (width / 2 + 0.045), 0.125, BACK + 0.07);
    const valve = new Mesh(new CylinderGeometry(0.017, 0.02, 0.07, 14), gloss('#c9c4b6'));
    valve.position.set(x + side * (width / 2 + 0.045), 0.27, BACK + 0.07);
    pipe.castShadow = valve.castShadow = true;
    group.add(pipe, valve);
  }
  return group;
}

/** Four-panel door in the right-hand wall, shut. */
function door(): Group {
  const group = new Group();
  const paint = gloss('#cfc9b8');
  const x = ROOM.width / 2;
  const z = -0.35;
  const width = 0.78;
  const height = 1.98;
  const brass = new MeshStandardMaterial({ color: '#8f7a48', roughness: 0.38, metalness: 0.75 });
  // Panels sit back in shade, so they're painted a touch darker.
  group.add(box([0.03, height, width], [x - 0.005, height / 2, z], gloss('#b7b1a0')));
  // Stiles and rails stand proud of the panels between them.
  const rail = (tall: number, y: number) => box([0.02, tall, width], [x - 0.028, y, z], paint);
  group.add(rail(0.2, 0.1), rail(0.17, 0.84), rail(0.11, height - 0.055));
  for (const at of [-width / 2 + 0.05, 0, width / 2 - 0.05]) {
    group.add(box([0.02, height, 0.1], [x - 0.028, height / 2, z + at], paint));
  }
  for (const side of [-1, 1]) {
    group.add(box([0.03, height + 0.07, 0.07], [x - 0.015, (height + 0.07) / 2, z + side * (width / 2 + 0.04)], paint));
  }
  group.add(box([0.03, 0.07, width + 0.15], [x - 0.015, height + 0.04, z], paint));
  const knob = new Mesh(new SphereGeometry(0.027, 20, 16), brass);
  knob.position.set(x - 0.085, 0.98, z - width / 2 + 0.055);
  const stem = new Mesh(new CylinderGeometry(0.01, 0.022, 0.05, 14), brass);
  stem.rotation.z = Math.PI / 2;
  stem.position.set(x - 0.05, 0.98, z - width / 2 + 0.055);
  knob.castShadow = true;
  group.add(knob, stem);
  return group;
}

const MATTRESS = { x: 1.12, z: -0.95, angle: -0.1 };

function mattress(): Group {
  const group = new Group();
  const rng = makeRng(71);
  const width = 0.92;
  const length = 1.88;
  const thick = 0.2;

  const body = new RoundedBoxGeometry(width, thick, length, 6, 0.055);
  mapInMetres(body, [0, 0, 0]);
  const cover = new Mesh(body, new MeshStandardMaterial({ map: ticking(), roughness: 0.96 }));
  cover.position.y = thick / 2;

  const pillowShape = new SphereGeometry(1, 40, 28);
  const p = pillowShape.getAttribute('position');
  const plump = (v: number, power: number) => Math.sign(v) * Math.abs(v) ** power;
  for (let i = 0; i < p.count; i++) {
    const x = plump(p.getX(i), 0.62);
    const z = plump(p.getZ(i), 0.62);
    // A dent where a head has been.
    const dent = 0.42 * Math.exp(-(x * x * 4 + z * z * 5));
    p.setXYZ(i, x * 0.33, (p.getY(i) - (p.getY(i) > 0 ? dent : 0)) * 0.075, z * 0.21);
  }
  pillowShape.computeVertexNormals();
  const pillow = new Mesh(pillowShape, matt('#c9c4b4'));
  pillow.position.set(0.02, thick + 0.06, -length / 2 + 0.27);
  pillow.rotation.y = 0.12;

  // The blanket lies over the foot end, hangs down both sides and is rucked up.
  const cloth = new PlaneGeometry(1.46, 1.1, 90, 70);
  cloth.rotateX(-Math.PI / 2);
  mapInMetres(cloth, [0, 0, 0]);
  const b = cloth.getAttribute('position');
  const waves = Array.from({ length: 6 }, () => ({
    x: between(rng, -9, 9),
    z: between(rng, 4, 15),
    phase: rng() * 6.3,
    height: between(rng, 0.003, 0.009),
  }));
  const half = width / 2 + 0.012;
  for (let i = 0; i < b.count; i++) {
    const across = b.getX(i);
    const along = b.getZ(i);
    const over = Math.max(0, Math.abs(across) - half);
    const ruck = waves.reduce((sum, w) => sum + w.height * (1 + Math.sin(across * w.x + along * w.z + w.phase)), 0);
    const turned = 0.05 * Math.exp(-(((along + 0.5) / 0.06) ** 2));
    const ripple = Math.sin(along * 17 + across * 2) * 0.014 * Math.min(1, over * 8);
    const slope = 0.16;
    b.setXYZ(
      i,
      Math.sign(across) * (Math.min(Math.abs(across), half) + over * slope + ripple + (over > 0 ? ruck * 0.4 : 0)),
      Math.max(0.006, thick + 0.012 - over + (over > 0 ? 0 : ruck + turned)),
      along + Math.sin(across * 3.1) * 0.05,
    );
  }
  cloth.computeVertexNormals();
  const blanket = new Mesh(cloth, new MeshStandardMaterial({ map: blanketCheck(), roughness: 1, side: DoubleSide }));
  blanket.position.set(0, 0, 0.34);

  for (const mesh of [cover, pillow, blanket]) mesh.castShadow = mesh.receiveShadow = true;

  const under = new Mesh(
    new PlaneGeometry(width * 1.62, length * 1.34),
    new MeshBasicMaterial({ map: contactShadow(), transparent: true, opacity: 0.6, depthWrite: false }),
  );
  under.rotation.x = -Math.PI / 2;
  under.position.y = 0.004;
  group.add(under, cover, pillow, blanket);
  group.position.set(MATTRESS.x, 0, MATTRESS.z);
  group.rotation.y = MATTRESS.angle;
  return group;
}

/** What the last people left on the walls: the marks where pictures were, a socket, a bulb. */
function traces(): Group {
  const group = new Group();
  const mark = new MeshBasicMaterial({ color: '#5a5a44', transparent: true, opacity: 0.27, depthWrite: false });
  const nail = new MeshStandardMaterial({ color: '#4b4640', roughness: 0.5, metalness: 0.6 });
  const wall = -ROOM.width / 2;
  for (const [z, y, w, h] of [
    [-1.35, 1.6, 0.62, 0.46],
    [-0.62, 1.68, 0.3, 0.4],
    [-0.2, 1.5, 0.26, 0.34],
  ] as const) {
    const patch = new Mesh(new PlaneGeometry(w, h), mark);
    patch.rotation.y = Math.PI / 2;
    patch.position.set(wall + 0.003, y, z);
    group.add(patch, box([0.022, 0.004, 0.004], [wall + 0.011, y + h / 2 - 0.03, z], nail));
  }

  const plastic = gloss('#d9d5c9');
  group.add(box([0.146, 0.086, 0.01], [-1.55, 0.32, BACK + 0.005], plastic));
  for (const side of [-1, 1]) {
    group.add(box([0.012, 0.018, 0.008], [-1.55 + side * 0.052, 0.345, BACK + 0.012], plastic));
    for (const [dx, dy, w, h] of [
      [0, 0.012, 0.006, 0.013],
      [-0.012, -0.013, 0.011, 0.006],
      [0.012, -0.013, 0.011, 0.006],
    ] as const) {
      group.add(box([w, h, 0.002], [-1.55 + side * 0.034 + dx, 0.313 + dy, BACK + 0.0105], matt('#1d1b19')));
    }
  }

  const flex = new CatmullRomCurve3([
    new Vector3(-0.35, ROOM.height, -0.5),
    new Vector3(-0.345, ROOM.height - 0.25, -0.503),
    new Vector3(-0.35, ROOM.height - 0.46, -0.5),
  ]);
  const cord = new Mesh(new TubeGeometry(flex, 12, 0.0035, 6), matt('#cbc5b6'));
  const rose = new Mesh(new CylinderGeometry(0.045, 0.03, 0.03, 24), matt('#a5a092'));
  rose.position.set(-0.35, ROOM.height - 0.015, -0.5);
  const holder = new Mesh(new CylinderGeometry(0.014, 0.02, 0.055, 16), plastic);
  holder.position.set(-0.35, ROOM.height - 0.48, -0.5);
  const bulb = new Mesh(
    new SphereGeometry(0.03, 24, 18),
    new MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.12, transparent: true, opacity: 0.5 }),
  );
  bulb.scale.y = 1.2;
  bulb.position.set(-0.35, ROOM.height - 0.54, -0.5);
  group.add(cord, rose, holder, bulb);
  return group;
}

function outside(): Group {
  const group = new Group();
  const view = new Mesh(new PlaneGeometry(36, 18), new MeshBasicMaterial({ map: street(), toneMapped: false }));
  // The painted ground line sits at 72% down, which puts it just below our floor.
  view.position.set(1.5, 3.8, -26);
  group.add(view);

  // Our own front hedge, close enough to shift against the houses as the view turns.
  const hedge = new Mesh(
    new PlaneGeometry(16, 1.5),
    new MeshBasicMaterial({ map: privet(), transparent: true, toneMapped: false }),
  );
  hedge.position.set(0.5, 0.42, -8);
  group.add(hedge);
  return group;
}

/** Dust hanging in the sun, drifting. Only the motes inside the beam are worth drawing. */
function dust(sun: Vector3): { points: Points; drift: (seconds: number) => void } {
  const rng = makeRng(97);
  const count = 80;
  const home = Array.from({ length: count }, () => {
    const along = between(rng, 0.4, 3.6);
    const start = new Vector3(
      WINDOW.x + between(rng, -0.48, 0.48) * WINDOW.width,
      WINDOW.sill + rng() * WINDOW.height,
      BACK,
    );
    return { at: start.addScaledVector(sun, along), phase: rng() * 6.3, pace: between(rng, 0.05, 0.16) };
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

/** Daylight from the window. It leaves here to light a drawer while one is being searched. */
export const SKY = {
  colour: '#cfd9de',
  strength: 26,
  spread: 1.05,
  near: 1.35,
  from: new Vector3(WINDOW.x, 2, BACK - 0.7),
  to: new Vector3(WINDOW.x, 0.4, 1.5),
};

function lights(sun: Vector3): { group: Group; sky: SpotLight } {
  const group = new Group();
  group.add(new HemisphereLight('#c9ced0', '#978774', 1.3));

  const beam = new DirectionalLight('#ffd9a0', 6.5);
  const target = new Vector3(0, 0.6, -0.5);
  beam.target.position.copy(target);
  beam.position.copy(target).addScaledVector(sun, -9);
  beam.castShadow = true;
  beam.shadow.mapSize.setScalar(RENDER.shadowMapSize);
  Object.assign(beam.shadow.camera, { left: -3.4, right: 3.4, top: 2.8, bottom: -2.8, near: 3, far: 14 });
  beam.shadow.bias = -0.0004;
  beam.shadow.normalBias = 0.012;
  beam.shadow.radius = 3;
  group.add(beam, beam.target);

  // Sky through the window. It sits outside, so the window wall itself stays dim.
  const sky = new SpotLight(SKY.colour, SKY.strength, 9, SKY.spread, 1, 1.6);
  sky.position.copy(SKY.from);
  sky.target.position.copy(SKY.to);
  sky.castShadow = true;
  sky.shadow.mapSize.setScalar(1024);
  // Starts past the window wall, which would otherwise shade the whole room.
  sky.shadow.camera.near = SKY.near;
  sky.shadow.bias = -0.0006;
  sky.shadow.normalBias = 0.008;
  sky.shadow.radius = 4;
  group.add(sky, sky.target);

  // Sunlight coming back up off the boards.
  const bounce = new PointLight('#e8a765', 1.5, 5, 1.7);
  bounce.position.set(0.5, 0.32, 0.1);
  group.add(bounce);
  // Shadows are only drawn again when something has moved.
  for (const light of [beam, sky]) {
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
  }
  return { group, sky };
}

export type Room = {
  root: Group;
  ceiling: Mesh;
  sky: SpotLight;
  update: (seconds: number) => void;
  /** Where you can walk, before any furniture is brought in. */
  ground: Ground;
};

/** The house as it is on the first day: empty, apart from a mattress on the floor. */
export function buildRoom(): Room {
  const sun = new Vector3(0.24, -0.56, 1).normalize();
  const root = new Group();
  const motes = dust(sun);
  const walls = shell();
  const light = lights(sun);
  root.add(
    walls.group,
    windowFrame(),
    curtains(),
    radiator(),
    door(),
    mattress(),
    traces(),
    outside(),
    motes.points,
    light.group,
  );
  const { x, z } = MATTRESS;
  return {
    root,
    ceiling: walls.ceiling,
    sky: light.sky,
    update: motes.drift,
    ground: {
      inside: { x0: -ROOM.width / 2, x1: ROOM.width / 2, z0: BACK, z1: ROOM.depth / 2 },
      blocks: [{ x0: WINDOW.x - 0.78, x1: WINDOW.x + 0.78, z0: BACK, z1: BACK + 0.12 }],
      steps: [{ x, z, halfX: 0.5, halfZ: 0.97, angle: MATTRESS.angle, height: 0.17 }],
    },
  };
}
