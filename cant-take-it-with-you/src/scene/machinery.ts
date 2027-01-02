/** What works for a living on an industrial estate, and stopped: a fork-lift, a lorry, a shipping container and the board by the gate. Each is made round its own middle, on the ground. */
import { BufferAttribute, BufferGeometry, CylinderGeometry, Group, LatheGeometry, type Material, Mesh, MeshStandardMaterial, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { weathered } from '../art/build';
import { LUMPS, type Lump, type Plan } from '../house/plan';
import { box, gloss, matt, panel, type Spot } from './kit';
import { FACES } from './shopfront';
import { cladding, painted, picture } from './steel';
import { FIRMS, nameBoard } from './works';

const [RUBBER, IRON] = ['#22211e', '#3a3b38'];

/** A wheel on its side, with a hub in it. `across` is the way its axle goes. */
function wheel(radius: number, wide: number, [x, y, z]: Spot, across: 'x' | 'z', hub: string): Group {
  const group = new Group();
  const half = wide / 2;
  const tyre = new Mesh(new LatheGeometry([[radius * 0.58, -half], [radius * 0.94, -half], [radius, -half * 0.7], [radius, half * 0.7], [radius * 0.94, half], [radius * 0.58, half]].map(([r, h]) => new Vector2(r, h)), 26), matt(RUBBER));
  const rim = new Mesh(new LatheGeometry([[0, -half * 0.5], [radius * 0.2, -half * 0.62], [radius * 0.24, -half * 0.3], [radius * 0.5, -half * 0.2], [radius * 0.59, -half * 0.94], [radius * 0.59, half * 0.94], [radius * 0.5, half * 0.2], [radius * 0.24, half * 0.3], [radius * 0.2, half * 0.62], [0, half * 0.5]].map(([r, h]) => new Vector2(r, h)), 20), painted(hub, 0.5));
  tyre.castShadow = tyre.receiveShadow = rim.receiveShadow = true;
  group.add(tyre, rim);
  if (across === 'x') group.rotation.z = Math.PI / 2;
  else group.rotation.x = Math.PI / 2;
  group.position.set(x, y, z);
  return group;
}

/** A shape drawn from the side, as thick as it needs to be. Points go along z and up. */
function slab(outline: readonly (readonly [z: number, y: number])[], x0: number, x1: number, material: Material): Mesh {
  const position: number[] = [];
  const index: number[] = [];
  const count = outline.length;
  const push = (...at: number[]) => position.push(...at) / 3 - 1;
  for (const [x, way] of [[x0, -1], [x1, 1]] as const) {
    const first = position.length / 3;
    for (const [z, y] of outline) push(x, y, z);
    for (let i = 1; i < count - 1; i++) index.push(...(way < 0 ? [first, first + i, first + i + 1] : [first, first + i + 1, first + i]));
  }
  for (let i = 0; i < count; i++) {
    const [[z, y], [w, v]] = [outline[i]!, outline[(i + 1) % count]!];
    const first = position.length / 3;
    push(x0, y, z);
    push(x1, y, z);
    push(x1, v, w);
    push(x0, v, w);
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const area = outline.reduce((sum, [z, y], i) => sum + z * outline[(i + 1) % count]![1] - outline[(i + 1) % count]![0] * y, 0);
  if (area < 0) index.reverse();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
const rounded = (size: [number, number, number], round: number, at: Spot, material: Material): Mesh => {
  const mesh = new Mesh(new RoundedBoxGeometry(...size, 2, round), material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};

/** Its forks are at −z, on the ground, which is how you're meant to leave one. */
export function forklift({ seed }: Lump): Group {
  const group = new Group();
  const colour = ['#c9912c', '#b4532f', '#4d7357'][seed % 3]!;
  const [body, dark, iron] = [painted(colour, 0.7), painted(IRON, 0.5), matt('#2b2a27')];
  // The weight at the back, the floor, and the cowl under the seat.
  group.add(slab([[0.98, 0.3], [0.42, 0.24], [0.42, 0.86], [0.86, 0.92], [1.02, 0.72], [1.04, 0.42]], -0.46, 0.46, body));
  group.add(slab([[0.44, 0.26], [-0.34, 0.22], [-0.34, 0.5], [-0.2, 0.52], [-0.1, 0.34], [0.12, 0.34], [0.16, 0.74], [0.44, 0.82]], -0.43, 0.43, body));
  group.add(box([0.7, 0.02, 0.24], [0, 0.352, -0.02], iron), box([0.86, 0.05, 0.02], [0, 0.56, 1.03], dark), box([0.5, 0.16, 0.02], [0, 0.66, 1.0], iron));
  // Seat, wheel and levers.
  group.add(rounded([0.46, 0.13, 0.44], 0.05, [0, 0.87, 0.28], iron), rounded([0.44, 0.44, 0.12], 0.05, [0, 1.1, 0.5], iron));
  const column = box([0.045, 0.5, 0.045], [0, 0.78, -0.2], dark);
  column.rotation.x = 0.45;
  const steering = new Mesh(new CylinderGeometry(0.155, 0.155, 0.025, 24, 1, true), matt(RUBBER));
  steering.position.set(0, 1.02, -0.1);
  steering.rotation.x = 0.45;
  group.add(column, steering, box([0.28, 0.02, 0.03], [0, 1.016, -0.1], dark));
  for (let i = 0; i < 3; i++) {
    const lever = new Mesh(new CylinderGeometry(0.007, 0.007, 0.22, 6), dark);
    lever.position.set(0.22 + i * 0.05, 0.9, -0.17);
    const knob = rounded([0.03, 0.035, 0.03], 0.012, [0.22 + i * 0.05, 1.02, -0.17], matt(['#a1322b', '#26241f', '#c9b23e'][i]!));
    group.add(lever, knob);
  }
  // Something to stop things falling on your head.
  for (const x of [-0.42, 0.42]) {
    const front = box([0.055, 1.66, 0.06], [x, 1.28, -0.3], dark);
    front.rotation.x = 0.1;
    group.add(front, box([0.055, 1.28, 0.06], [x, 1.46, 0.66], dark), box([0.055, 0.055, 0.96], [x, 2.1, 0.24], dark));
  }
  for (let i = 0; i < 6; i++) group.add(box([0.84, 0.035, 0.035], [0, 2.11, -0.2 + i * 0.168], dark));
  // The mast, and the forks on it.
  for (const x of [-0.3, 0.3]) {
    group.add(box([0.07, 2.02, 0.11], [x, 1.1, -0.52], dark), box([0.05, 1.9, 0.07], [x * 0.78, 1.06, -0.53], painted('#8b8f89', 0.8)));
    group.add(box([0.11, 0.045, 0.94], [x * 0.84, 0.045, -0.98], dark), box([0.11, 0.56, 0.045], [x * 0.84, 0.3, -0.66], dark));
  }
  for (const y of [0.2, 0.62, 1.0, 2.06]) group.add(box([0.62, 0.07, 0.04], [0, y, y > 1.5 ? -0.52 : -0.62], dark));
  const ram = new Mesh(new CylinderGeometry(0.035, 0.035, 1.7, 12), painted('#8b8f89', 0.9));
  ram.position.set(0, 1.0, -0.5);
  group.add(ram);
  for (const x of [-0.46, 0.46]) group.add(wheel(0.29, 0.2, [x, 0.29, -0.26], 'x', '#d8d4c4'), wheel(0.22, 0.17, [x * 0.92, 0.22, 0.72], 'x', '#d8d4c4'));
  // A gas bottle on the back.
  const bottle = new Mesh(new CylinderGeometry(0.14, 0.14, 0.56, 20), painted('#a1443a', 0.6));
  bottle.rotation.z = Math.PI / 2;
  bottle.position.set(0, 1.06, 0.84);
  bottle.castShadow = true;
  group.add(bottle, box([0.6, 0.03, 0.2], [0, 0.93, 0.84], dark));
  return group;
}

const windscreen = () => weathered(new MeshStandardMaterial({ color: '#1f2725', roughness: 0.07 }), 1.5);
let screen: MeshStandardMaterial | null = null;

/** It lies along x, with its cab at −x. The name of somebody's firm is down the side of it. */
export function lorry({ seed, z }: Lump, road: number): Group {
  const group = new Group();
  const all = [...FIRMS.warehouse, ...FIRMS.showroom];
  const firm = all[seed % all.length]!;
  const [cab, dark] = [painted(firm.board, 0.8), painted(IRON, 0.5)];
  const glass = (screen ??= windscreen());
  const [long, high, wide] = LUMPS.lorry;
  const [front, back] = [-long / 2, long / 2];
  const deck = 0.96;
  // Chassis, and the box on it.
  for (const side of [-0.42, 0.42]) group.add(box([long - 0.9, 0.16, 0.1], [0.35, 0.78, side], dark));
  const load = front + 1.78;
  const body = [back - load, high - deck, wide - 0.06] as const;
  const middle = (load + back) / 2;
  group.add(box([body[0], body[1], body[2]], [middle, deck + body[1] / 2, 0], painted('#cfcabb', 0.45)));
  for (const end of [load, back]) for (const side of [-1, 1]) group.add(box([0.07, body[1] + 0.02, 0.07], [end + (end === load ? 0.02 : -0.02), deck + body[1] / 2, side * (body[2] / 2 - 0.02)], painted('#8b8f89')));
  for (const y of [deck + 0.02, high - 0.02]) for (const side of [-1, 1]) group.add(box([body[0] + 0.02, 0.08, 0.05], [middle, y, side * (body[2] / 2)], painted('#8b8f89')));
  // Doors at the back, with bars down them.
  group.add(box([0.02, body[1] - 0.14, 0.016], [back + 0.006, deck + body[1] / 2, 0], dark));
  for (const side of [-0.72, -0.28, 0.28, 0.72]) group.add(box([0.03, body[1] - 0.16, 0.03], [back + 0.02, deck + body[1] / 2, side], painted('#a9aba3')), box([0.03, 0.03, 0.2], [back + 0.03, 1.5, side + 0.08], painted('#a9aba3')));
  const paint = new MeshStandardMaterial({ roughness: 0.55, map: picture(`lorry-${firm.name}`, 512, 180, (ctx, rng) => {
    ctx.fillStyle = '#cfcabb';
    ctx.fillRect(0, 0, 512, 180);
    ctx.fillStyle = firm.board;
    ctx.fillRect(0, 128, 512, 34);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Whichever of its two colours shows up on white.
    ctx.fillStyle = Number.parseInt(firm.board.slice(1, 3), 16) > 0xd0 ? firm.letters : firm.board;
    ctx.font = FACES[firm.style](62);
    ctx.fillText(firm.name, 256, 72, 440);
    ctx.fillStyle = firm.letters;
    ctx.font = FACES.plain(19);
    ctx.fillText(firm.under, 256, 146, 440);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(70,60,44,${rng() * 0.09})`;
      ctx.fillRect(rng() * 512, rng() * 120, 2 + rng() * 10, 180);
    }
  }) });
  for (const side of [-1, 1] as const) {
    const name = panel(body[0] - 0.14, body[1] - 0.16, [middle, deck + body[1] / 2, side * (body[2] / 2 + 0.003)], side < 0 ? 'front' : 'back', paint);
    const uv = name.geometry.getAttribute('uv');
    const at = name.geometry.getAttribute('position');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) * side > 0 ? 1 : 0, at.getY(i) > 0 ? 1 : 0);
    group.add(name);
  }
  // The cab, drawn from the side and turned to face along the road.
  const nose = new Group();
  nose.add(slab([[0, 0.5], [1.62, 0.5], [1.62, 2.28], [1.3, 2.36], [0.42, 2.34], [0.13, 1.5], [0.02, 1.34]], -1.02, 1.02, cab));
  nose.add(slab([[0.158, 1.53], [0.40, 2.24], [0.398, 2.26], [0.13, 1.5]], -0.9, 0.9, glass));
  for (const side of [-1, 1]) {
    nose.add(slab([[0.42, 1.44], [1.18, 1.44], [1.18, 2.16], [0.62, 2.16]], side * 1.02 - 0.004, side * 1.02 + 0.004, glass));
    nose.add(box([0.012, 0.03, 0.14], [side * 1.03, 1.32, 1.08], dark), box([0.008, 1.5, 0.012], [side * 1.024, 1.42, 1.26], dark), box([0.008, 1.5, 0.012], [side * 1.024, 1.42, 0.34], dark));
    nose.add(box([0.05, 0.34, 0.17], [side * 1.2, 1.78, 0.28], dark), box([0.17, 0.03, 0.03], [side * 1.1, 1.92, 0.28], dark));
    nose.add(box([0.3, 0.16, 0.04], [side * 0.76, 0.8, -0.004], gloss('#e4e0cf')), box([0.12, 0.16, 0.04], [side * 0.97, 0.8, 0.0], gloss('#b97d3a')));
    nose.add(box([0.1, 0.04, 0.34], [side * 1.0, 0.5, 0.9], dark));
  }
  nose.add(box([1.3, 0.3, 0.03], [0, 1.12, 0.0], matt('#2b2a27')), box([2.1, 0.24, 0.16], [0, 0.56, 0.0], dark), box([0.5, 0.11, 0.02], [0, 0.56, -0.09], gloss('#d9c25a')));
  for (let i = 0; i < 4; i++) nose.add(box([1.28, 0.02, 0.04], [0, 1.02 + i * 0.066, -0.006], painted('#8b8f89')));
  nose.rotation.y = Math.PI / 2;
  nose.position.x = front + 0.06;
  group.add(nose);
  for (const side of [-1, 1]) {
    group.add(wheel(0.46, 0.27, [front + 0.92, 0.46, side * 0.9], 'z', '#b9b6a8'), wheel(0.46, 0.5, [back - 1.5, 0.46, side * 0.8], 'z', '#b9b6a8'));
    group.add(box([1.5, 0.05, 0.04], [0.1, 0.7, side * 1.02], dark), box([0.9, 0.42, 0.34], [-0.45, 0.68, side * 0.72], dark));
    group.add(box([0.06, 0.1, 0.24], [back + 0.01, 0.76, side * 0.86], gloss('#8a2f28')));
  }
  group.add(box([1.9, 0.02, 0.62], [back - 1.5, 0.94, 0], dark));
  // It was going the way that side of the road goes.
  if (z < road) group.rotation.y = Math.PI;
  return group;
}

/** Ribbed all over, and locked. Nobody's ever going to know. */
export function container({ seed }: Lump): Group {
  const group = new Group();
  const colour = ['#7d3a31', '#35566e', '#5d6f52', '#a0702f'][seed % 4]!;
  const [long, high, wide] = LUMPS.container;
  const [sheet, frame] = [cladding(colour), painted(colour, 0.4)];
  group.add(box([long - 0.1, high - 0.24, wide - 0.1], [0, high / 2, 0], sheet), box([long - 0.06, 0.04, wide - 0.06], [0, high - 0.09, 0], frame));
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      group.add(box([0.16, high - 0.012, 0.16], [x * (long / 2 - 0.08), high / 2, z * (wide / 2 - 0.08)], frame));
      for (const y of [0.06, high - 0.06]) group.add(box([0.18, 0.12, 0.17], [x * (long / 2 - 0.085), y, z * (wide / 2 - 0.08)], painted(IRON)));
    }
    for (const y of [0.1, high - 0.08]) group.add(box([0.14, 0.14, wide - 0.2], [x * (long / 2 - 0.07), y, 0], frame));
  }
  for (const z of [-1, 1]) for (const y of [0.1, high - 0.08]) group.add(box([long - 0.3, 0.14, 0.09], [0, y, z * (wide / 2 - 0.045)], frame));
  // The doors, and the bars that hold them.
  const end = long / 2 - 0.03;
  for (const z of [-0.86, -0.34, 0.34, 0.86]) {
    const bar = new Mesh(new CylinderGeometry(0.022, 0.022, high - 0.3, 10), painted('#a9aba3'));
    bar.position.set(end + 0.02, high / 2, z);
    group.add(bar, box([0.03, 0.05, 0.26], [end + 0.045, 1.14, z + 0.1], painted('#a9aba3')));
  }
  group.add(box([0.03, high - 0.3, 0.03], [end - 0.005, high / 2, 0], matt('#22211e')));
  return group;
}

/** Turned to the road, on two posts. */
export function board({ x, seed }: Lump, plan: Plan): Group {
  const group = new Group();
  const { wide, face } = nameBoard(plan, x, seed);
  const tall = (wide * 240) / 320;
  const y = LUMPS.board[1] - tall / 2;
  for (const side of [-1, 1]) group.add(box([0.07, LUMPS.board[1] - 0.02, 0.07], [side * (wide / 2 - 0.1), LUMPS.board[1] / 2 - 0.01, 0.03], painted('#6e736d')));
  const sign = panel(wide - 0.04, tall - 0.04, [0, y, -0.036], 'front', face);
  const uv = sign.geometry.getAttribute('uv');
  const at = sign.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) < 0 ? 1 : 0, at.getY(i) > 0 ? 1 : 0);
  group.add(sign, box([wide, tall, 0.05], [0, y, -0.008], painted('#8b8f89')));
  return group;
}
