/** The fronts of shops and pubs: painted timber, what's written over the door, blinds, and a sign to hang outside a pub. */
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, type Texture } from 'three';
import { paint, single, speckle, type Ctx } from '../art/paint';
import { type HousePlan, type Plan, type RoomPlan, type Trade, YARD } from '../house/plan';
import { makeRng } from '../rng';
import { box, brass, gloss, matt, panel, wall, type Spot } from './kit';

export type Front = {
  readonly name: string;
  /** Smaller, underneath. */
  readonly under: string;
  /** The woodwork, the board the name's on, and the letters. */
  readonly paint: string;
  readonly board: string;
  readonly letters: string;
  readonly style: 'serif' | 'plain' | 'script' | 'wide';
  /** The stripes of a canvas blind, if it has one out. */
  readonly blind?: readonly [string, string];
};

/** Every shop there is, by what it sold. */
export const FRONTS: Readonly<Record<Trade, readonly Front[]>> = {
  charity: [
    { name: 'Second Chances', under: 'Everything helps', paint: '#4d6f6a', board: '#3c5b57', letters: '#f0e6c8', style: 'plain' },
    { name: 'The Cat and Kettle Trust', under: 'Homes for old cats since 1962', paint: '#7a4a63', board: '#643a50', letters: '#f3e3d0', style: 'serif' },
    { name: 'Helping Paws', under: 'Donations welcome', paint: '#3f5f8a', board: '#e9e2cd', letters: '#3f5f8a', style: 'wide' },
  ],
  pub: [
    { name: 'The Mitre', under: 'Ales and stouts', paint: '#2f4138', board: '#24332c', letters: '#d9b766', style: 'serif' },
    { name: 'The Plough', under: 'Food served daily', paint: '#5a2f2a', board: '#472420', letters: '#e2c27a', style: 'serif' },
    { name: 'The Drowned Bell', under: 'Free house', paint: '#2f3f58', board: '#253247', letters: '#dcc586', style: 'serif' },
    { name: 'The Ferryman', under: 'Rooms', paint: '#33302c', board: '#262421', letters: '#d9b766', style: 'serif' },
  ],
  toys: [
    { name: 'Pocket & Pim', under: 'Toys · Games · Models', paint: '#b0392f', board: '#f0d98e', letters: '#a2332a', style: 'script', blind: ['#c0473c', '#efe3c4'] },
    { name: 'The Toy Ark', under: 'Two of everything', paint: '#2f6a8f', board: '#25567a', letters: '#f6d878', style: 'wide' },
    { name: 'Jollyboat', under: 'For children and others', paint: '#d0913a', board: '#3d5d58', letters: '#f4dfa4', style: 'script', blind: ['#3f665f', '#efe3c4'] },
  ],
  books: [
    { name: 'Dog-Eared', under: 'Books, comics and films bought and sold', paint: '#41513a', board: '#33412e', letters: '#e9dcb4', style: 'serif' },
    { name: 'The Spare Page', under: 'Second-hand books', paint: '#6c5238', board: '#57412c', letters: '#f0deb0', style: 'script' },
    { name: 'Panel Nine', under: 'Comics · Books · Games', paint: '#2b2b30', board: '#e0c23c', letters: '#232327', style: 'wide' },
  ],
  music: [
    { name: 'Loud Weather', under: 'Records', paint: '#3a3346', board: '#2d2738', letters: '#f09a5a', style: 'wide' },
    { name: 'B Flat', under: 'Instruments · Records · Lessons', paint: '#7c3f37', board: '#1f1c1a', letters: '#e8d9ae', style: 'serif' },
    { name: 'Semibreve Music', under: 'Est. 1974', paint: '#2f5d55', board: '#e9e0c6', letters: '#2a4f48', style: 'script' },
  ],
  corner: [
    { name: 'Bell Lane Stores', under: 'Groceries · Papers · Ices', paint: '#3d6b46', board: '#2f5538', letters: '#f3ecd2', style: 'plain', blind: ['#43764d', '#ece5cf'] },
    { name: 'Early and Late', under: 'Open all hours', paint: '#8a5a2c', board: '#b84a35', letters: '#f7ecd0', style: 'wide' },
    { name: 'Quill’s News', under: 'Newsagent and tobacconist', paint: '#2f4f7c', board: '#274268', letters: '#f2dc8a', style: 'plain', blind: ['#31548a', '#ece5cf'] },
  ],
  cafe: [
    { name: 'The Copper Pot', under: 'Coffee and cakes', paint: '#6b4a35', board: '#513726', letters: '#e6a872', style: 'serif', blind: ['#7a5138', '#eadfc6'] },
    { name: 'Elevenses', under: 'Tea rooms', paint: '#8fa39a', board: '#dfe5d8', letters: '#4b6058', style: 'script', blind: ['#94aba1', '#f0ead8'] },
    { name: 'Crumb', under: 'Bakery and coffee', paint: '#3a3a3c', board: '#2c2c2e', letters: '#ecd9a8', style: 'wide' },
  ],
};
/** The same paint where it's set back. */
export const shaded = (paint: string): string => `#${new Color(paint).multiplyScalar(0.7).getHexString()}`;
export const frontOf = ({ trade, look }: NonNullable<HousePlan['shop']>): Front => FRONTS[trade][look % FRONTS[trade].length]!;

export const FACES: Readonly<Record<Front['style'], (size: number) => string>> = {
  serif: (size) => `bold ${size}px Georgia, "Times New Roman", serif`,
  plain: (size) => `bold ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`,
  script: (size) => `italic bold ${size}px Georgia, "Times New Roman", serif`,
  wide: (size) => `900 ${size}px "Arial Black", "Helvetica Neue", Arial, sans-serif`,
};

/** One that belongs to this street, and goes when it does. */
function mine(texture: Texture, roughness = 0.6): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ map: texture, roughness });
  material.userData.mine = true;
  return material;
}

/** Signwriting: the name, as big as will go, with a shadow to one side of every letter. */
export function signboard({ name, under, board, letters, style }: Front, wide: number, tall: number, seed: number): MeshStandardMaterial {
  return mine(single(paint(1024, Math.round((1024 * tall) / wide), (ctx) => {
    const { width, height } = ctx.canvas;
    const rng = makeRng(seed);
    ctx.fillStyle = board;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = letters;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 3;
    ctx.strokeRect(9, 9, width - 18, height - 18);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const line = height * 0.42;
    let size = height * 0.6;
    ctx.font = FACES[style](size);
    const across = ctx.measureText(name).width;
    if (across > width * 0.86) ctx.font = FACES[style]((size *= (width * 0.86) / across));
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillText(name, width / 2 + size * 0.045, line + size * 0.05);
    ctx.fillStyle = letters;
    ctx.fillText(name, width / 2, line);
    ctx.font = FACES.plain(height * 0.15);
    ctx.globalAlpha = 0.85;
    ctx.fillText(under.toUpperCase(), width / 2, height * 0.83, width * 0.9);
    ctx.globalAlpha = 1;
    // Nobody has been up there with a cloth in a while.
    for (let i = 0; i < 26; i++) {
      const x = rng() * width;
      const run = ctx.createLinearGradient(0, 0, 0, height);
      run.addColorStop(0, `rgba(40,34,24,${0.05 + rng() * 0.13})`);
      run.addColorStop(0.3 + rng() * 0.6, 'rgba(40,34,24,0)');
      ctx.fillStyle = run;
      ctx.fillRect(x, 0, 2 + rng() * 16, height);
    }
    speckle(ctx, rng, 900, 0.1);
  })));
}

/** What's on the sign that hangs outside, over its name. */
const EMBLEMS: readonly ((ctx: Ctx) => void)[] = [
  // A bishop's hat.
  (ctx) => {
    ctx.fillStyle = '#8f2f3a';
    ctx.beginPath();
    ctx.moveTo(150, 330);
    ctx.quadraticCurveTo(120, 200, 256, 90);
    ctx.quadraticCurveTo(392, 200, 362, 330);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle = '#d9b04c';
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.fillRect(244, 110, 24, 210);
    ctx.fillRect(150, 300, 212, 40);
    for (const x of [200, 312]) ctx.fillRect(x - 22, 218, 44, 14), ctx.fillRect(x - 7, 203, 14, 44);
  },
  // A plough in a field.
  (ctx) => {
    ctx.fillStyle = '#7d8a4a';
    ctx.fillRect(40, 250, 432, 130);
    ctx.strokeStyle = '#5a4a2c';
    ctx.lineWidth = 7;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(256 + (i - 3) * 14, 252);
      ctx.lineTo(256 + (i - 3) * 96, 380);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3a2a1c';
    ctx.lineCap = 'round';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(96, 196);
    ctx.quadraticCurveTo(200, 262, 380, 214);
    ctx.moveTo(108, 150);
    ctx.quadraticCurveTo(190, 236, 268, 250);
    ctx.stroke();
    ctx.fillStyle = '#8d9496';
    ctx.beginPath();
    ctx.moveTo(214, 236);
    ctx.lineTo(312, 236);
    ctx.quadraticCurveTo(300, 322, 210, 326);
    ctx.closePath();
    ctx.fill();
  },
  // A bell with the sea coming over it.
  (ctx) => {
    ctx.fillStyle = '#c49a3e';
    ctx.beginPath();
    ctx.moveTo(150, 310);
    ctx.quadraticCurveTo(196, 270, 200, 190);
    ctx.quadraticCurveTo(206, 112, 256, 108);
    ctx.quadraticCurveTo(306, 112, 312, 190);
    ctx.quadraticCurveTo(316, 270, 362, 310);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6a26';
    ctx.beginPath();
    ctx.arc(256, 322, 22, 0, 7);
    ctx.arc(256, 100, 14, 0, 7);
    ctx.fill();
    for (const [y, colour] of [[250, 'rgba(70,122,140,0.72)'], [292, 'rgba(46,92,114,0.86)'], [336, '#274e66']] as const) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(40, 380);
      for (let x = 40; x <= 472; x += 8) ctx.lineTo(x, y + Math.sin(x / 27 + y) * 11);
      ctx.lineTo(472, 380);
      ctx.fill();
    }
  },
  // A man in a boat.
  (ctx) => {
    ctx.fillStyle = '#e2c98a';
    ctx.beginPath();
    ctx.arc(352, 144, 42, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#31536a';
    ctx.fillRect(40, 292, 432, 90);
    ctx.fillStyle = '#26211d';
    ctx.beginPath();
    ctx.moveTo(110, 262);
    ctx.quadraticCurveTo(256, 342, 410, 258);
    ctx.lineTo(370, 322);
    ctx.lineTo(160, 322);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(198, 282);
    ctx.quadraticCurveTo(200, 176, 232, 160);
    ctx.quadraticCurveTo(270, 176, 270, 286);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(234, 146, 23, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#26211d';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(180, 96);
    ctx.lineTo(310, 356);
    ctx.stroke();
  },
];

/** Hangs over the pavement from an iron bracket, painted on both sides. */
function hangingSign(front: Front, look: number): Group {
  const group = new Group();
  const iron = gloss('#1f1e1c');
  const picture = mine(single(paint(512, 640, (ctx) => {
    ctx.fillStyle = front.board;
    ctx.fillRect(0, 0, 512, 640);
    const sky = ctx.createLinearGradient(0, 40, 0, 380);
    sky.addColorStop(0, '#9db3b0');
    sky.addColorStop(1, '#e4d7ae');
    ctx.fillStyle = sky;
    ctx.fillRect(40, 40, 432, 342);
    ctx.save();
    ctx.beginPath();
    ctx.rect(40, 40, 432, 342);
    ctx.clip();
    EMBLEMS[look % EMBLEMS.length]!(ctx);
    ctx.restore();
    ctx.strokeStyle = front.letters;
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, 440, 350);
    ctx.strokeRect(14, 14, 484, 612);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = front.letters;
    const words = front.name.toUpperCase().split(' ');
    const lines = [words[0]!, words.slice(1).join(' ')];
    lines.forEach((line, i) => {
      ctx.font = FACES.serif(i ? 74 : 44);
      ctx.fillText(line, 256, i ? 530 : 440, 430);
    });
    speckle(ctx, makeRng(look), 800, 0.13);
  })));
  const [wide, tall] = [0.8, 1];
  const board = box([0.05, tall, wide], [0, 0, 0], gloss(front.board));
  const faces = [-1, 1].map((side) => {
    const face = panel(wide, tall, [side * 0.0265, 0, 0], side < 0 ? 'left' : 'right', picture);
    fullUv(face);
    return face;
  });
  const arm = box([0.035, 0.035, 1.02], [0, tall / 2 + 0.16, 0.06], iron);
  group.add(board, ...faces, arm, box([0.02, 0.46, 0.05], [0, tall / 2 + 0.1, 0.56], iron));
  for (const z of [-0.3, 0.3]) group.add(box([0.012, 0.15, 0.012], [0, tall / 2 + 0.08, z], iron));
  const stay = box([0.02, 0.02, 0.62], [0, tall / 2 + 0.36, 0.3], iron);
  stay.rotation.x = -0.72;
  group.add(stay);
  group.traverse((object) => (object.castShadow = false));
  return group;
}

/** Panels are laid out in metres, for bricks. This has one picture over the whole of it. */
function fullUv(mesh: Mesh): Mesh {
  const uv = mesh.geometry.getAttribute('uv');
  for (let i = 0; i < 4; i++) uv.setXY(i, i % 2, i < 2 ? 1 : 0);
  return mesh;
}

/** A striped canvas blind, let down over the pavement, with a scalloped edge. */
function blind(a: number, b: number, line: number, [one, other]: readonly [string, string]): Group {
  const group = new Group();
  const [top, out, drop, edge] = [2.4, 1.05, 0.34, 0.17];
  const count = Math.round((b - a) / 0.3);
  const wide = (b - a) / count;
  for (const which of [0, 1]) {
    const points: number[] = [];
    const quad = (...p: readonly Spot[]) => points.push(...[0, 2, 1, 0, 3, 2].flatMap((i) => p[i]!));
    for (let i = which; i < count; i += 2) {
      const [x0, x1] = [a + i * wide, a + (i + 1) * wide];
      const [y, z] = [top - drop, line - out];
      quad([x0, top, line], [x1, top, line], [x1, y, z], [x0, y, z]);
      const steps = 6;
      for (let k = 0; k < steps; k++) {
        const [u0, u1] = [x0 + (k / steps) * wide, x0 + ((k + 1) / steps) * wide];
        const hang = (u: number) => y - edge * (0.55 + 0.45 * Math.sin(Math.min(Math.max((u - x0) / wide, 0), 1) * Math.PI));
        quad([u0, y, z], [u1, y, z], [u1, hang(u1), z], [u0, hang(u0), z]);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
    geometry.computeVertexNormals();
    const canvas = new MeshStandardMaterial({ color: which ? other : one, roughness: 1, side: 2 });
    const mesh = new Mesh(geometry, canvas);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const iron = matt('#4b4842');
  group.add(box([b - a, 0.03, 0.03], [(a + b) / 2, top - drop - 0.005, line - out + 0.02], iron), box([b - a + 0.06, 0.1, 0.1], [(a + b) / 2, top + 0.015, line - 0.04], iron));
  for (const x of [a + 0.03, b - 0.03]) {
    const arm = box([0.022, 0.022, Math.hypot(out, 0.5)], [x, top - drop / 2 - 0.27, line - out / 2], iron);
    arm.rotation.x = -Math.atan2(0.2, out);
    group.add(arm);
  }
  return group;
}

/** A lamp on a bracket, either side of a pub's door. */
function lantern(x: number, y: number, z: number): Group {
  const group = new Group();
  const iron = gloss('#1f1e1c');
  const glass = new MeshStandardMaterial({ color: '#cfc39a', roughness: 0.3 });
  group.add(box([0.14, 0.2, 0.14], [0, 0, 0], glass), box([0.18, 0.02, 0.18], [0, -0.11, 0], iron), box([0.19, 0.025, 0.19], [0, 0.11, 0], iron), box([0.1, 0.05, 0.1], [0, 0.145, 0], iron), box([0.02, 0.02, 0.2], [0, 0.17, 0.09], iron));
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) group.add(box([0.014, 0.22, 0.014], [dx * 0.075, 0, dz * 0.075], iron));
  const knob = new Mesh(new SphereGeometry(0.018, 10, 8), brass);
  knob.position.y = 0.185;
  group.add(knob);
  group.position.set(x, y, z);
  return group;
}

/** Hung up for the summer, and nobody has watered it since. */
function basket(x: number, y: number, z: number, seed: number): Group {
  const group = new Group();
  const rng = makeRng(seed);
  const bowl = new Mesh(new SphereGeometry(0.19, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), matt('#6a5437'));
  group.add(bowl);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const chain = box([0.006, 0.4, 0.006], [Math.cos(a) * 0.09, 0.19, Math.sin(a) * 0.09], gloss('#3a3834'));
    chain.rotation.set(-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45);
    group.add(chain);
  }
  const stem = [matt('#7d6a3c'), matt('#8c7748')];
  for (let i = 0; i < 26; i++) {
    const [a, long] = [rng() * 6.3, 0.16 + rng() * 0.24];
    const stalk = new Mesh(new CylinderGeometry(0.003, 0.005, long, 4), stem[i % 2]!);
    const out = 0.07 + rng() * 0.1;
    stalk.position.set(Math.cos(a) * (out + 0.03), 0.02 - long * 0.2, Math.sin(a) * (out + 0.03));
    stalk.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
    group.add(stalk);
  }
  group.position.set(x, y, z);
  return group;
}

/** Everything in front of the bricks, as far up as the flat's windowsills. */
export function shopfront(plan: Plan, house: HousePlan): Group {
  const group = new Group();
  const { outer, shop, rooms: [from, to] } = house;
  const front = frontOf(shop!);
  const pub = shop!.trade === 'pub';
  const room = plan.rooms.slice(from, to).find(({ name }) => name === 'shop') as RoomPlan;
  const [timber, shade] = [gloss(front.paint), gloss(shaded(front.paint))];
  // As far as the walls either side of the shop, and over the corner of the building if that's where it ends.
  const a = room.x0 - room.thick.left < outer.x0 + 0.05 ? outer.x0 : room.x0 - room.thick.left;
  const b = room.x1 + room.thick.right > outer.x1 - 0.05 ? outer.x1 : room.x1 + room.thick.right;
  const line = outer.z0;
  const ground = YARD.ground;
  const top = 2.4;
  const middle = (a + b) / 2;
  const openings = room.openings.front ?? [];
  const holes = openings.map(({ at, width, bottom, height, kind }) => ({ from: at - width / 2 - (kind === 'doorway' ? 0 : 0.01), to: at + width / 2 + (kind === 'doorway' ? 0 : 0.01), low: bottom - (kind === 'doorway' ? 0.03 : 0), high: bottom + height }));
  group.add(wall('front', line - 0.05, -0.0001, { from: a, to: b, low: ground - 0.02, high: top }, holes, timber));
  // The edges of it, round each opening.
  for (const { from: p, to: q, low, high } of holes) {
    for (const [x, way] of [[p, 1], [q, -1]] as const) group.add(box([0.016, high - low, 0.052], [x + way * 0.006, (low + high) / 2, line - 0.026], timber));
    group.add(box([q - p, 0.012, 0.052], [(p + q) / 2, high - 0.005, line - 0.026], timber));
  }
  // Panels under the windows, and a bar across above them.
  for (const { at, width, bottom, kind } of openings) {
    if (kind === 'doorway') continue;
    const count = Math.max(2, Math.round(width / 0.75));
    const each = (width + 0.1) / count;
    for (let i = 0; i < count; i++) {
      const x = at - width / 2 - 0.05 + each * (i + 0.5);
      const [low, high] = [ground + 0.14, bottom - 0.1];
      if (high - low < 0.1) continue;
      const [w, h, y] = [each - 0.1, high - low, (low + high) / 2];
      group.add(box([w, h, 0.01], [x, y, line - 0.054], shade));
      for (const side of [-1, 1]) group.add(box([w + 0.03, 0.022, 0.022], [x, y + (side * h) / 2, line - 0.058], timber), box([0.022, h, 0.022], [x + (side * w) / 2, y, line - 0.058], timber));
    }
    group.add(box([width + 0.14, 0.05, 0.15], [at, bottom - 0.03, line - 0.09], timber));
  }
  // Next to another shop, it stops where the other one starts.
  const beside = (x: number) => plan.houses.some((other) => other !== house && Math.min(Math.abs(other.outer.x0 - x), Math.abs(other.outer.x1 - x)) < 0.12);
  const [least, most] = [beside(a) ? a : a - 0.1, beside(b) ? b : b + 0.1];
  const trimmed = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const [p, q] = [Math.max(x - w / 2, least), Math.min(x + w / 2, most)];
    return box([q - p, h, d], [(p + q) / 2, y, z], timber);
  };
  // Pilasters, with a foot and a bracket at the top of each.
  for (const x of [a + 0.1, b - 0.1]) {
    group.add(box([0.2, top - ground, 0.1], [x, (top + ground) / 2, line - 0.06], timber), trimmed(0.24, 0.26, 0.14, x, ground + 0.13, line - 0.07), box([0.1, top - 0.75, 0.012], [x, 1.16, line - 0.114], shade));
  }
  // The board with the name on, leaning out a little so that you can read it from the pavement.
  const tall = 0.58;
  const y = top + tall / 2 + 0.02;
  group.add(box([b - a, tall + 0.06, 0.16], [middle, y, line - 0.08], timber));
  const sign = panel(b - a - 0.44, tall, [middle, y, line - 0.2], 'front', signboard(front, b - a - 0.44, tall, shop!.look + 3));
  sign.rotation.x = -0.09;
  // One picture over the whole of it, the right way round for anybody facing it.
  const uv = sign.geometry.getAttribute('uv');
  const at = sign.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) < 0 ? 1 : 0, at.getY(i) > 0 ? 1 : 0);
  const behind = box([b - a - 0.42, tall + 0.02, 0.05], [middle, y, line - 0.172], timber);
  behind.rotation.x = -0.09;
  group.add(sign, behind);
  for (const x of [a + 0.11, b - 0.11]) group.add(box([0.22, tall + 0.1, 0.22], [x, y, line - 0.11], timber), trimmed(0.26, 0.05, 0.26, x, y + tall / 2 + 0.07, line - 0.12));
  group.add(trimmed(b - a + 0.06, 0.06, 0.3, middle, y + tall / 2 + 0.06, line - 0.13), trimmed(b - a + 0.02, 0.05, 0.22, middle, y + tall / 2 + 0.01, line - 0.1));
  if (front.blind) group.add(blind(a + 0.24, b - 0.24, line - 0.06, front.blind));
  if (pub) {
    const door = plan.doors.find(({ kind, x }) => kind === 'front' && x > outer.x0 && x < outer.x1)!;
    for (const side of [-1, 1]) group.add(lantern(door.x + side * 0.72, 2.06, line - 0.2));
    const swings = hangingSign(front, FRONTS.pub.indexOf(front));
    const end = shop!.look % 2 ? 1 : -1;
    swings.position.set(end > 0 ? outer.x1 - 0.5 : outer.x0 + 0.5, 4.05, line - 0.62);
    group.add(swings);
    for (const [i, { at: x, kind }] of openings.entries()) if (kind === 'window') group.add(basket(x, 2.05, line - 0.34, i + shop!.look), box([0.02, 0.02, 0.36], [x, 2.44, line - 0.2], gloss('#1f1e1c')));
  }
  return group;
}
