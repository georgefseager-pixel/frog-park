/** Industrial buildings: steel sheds with shutters, what holds their roofs up, and the concrete they stand on. */
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, type Material, Mesh, MeshStandardMaterial, TorusGeometry } from 'three';
import { paint, single } from '../art/paint';
import { around, highOf, linesOf, OUTER, plotAt, SHUTTER, SIDES, topOf, upright, YARD, type DoorPlan, type Extent, type Fence, type HousePlan, type Plan, type RoomPlan, type Works } from '../house/plan';
import { between, type Rng } from '../rng';
import { box, brass, gloss, joined, matt, panel, wall, type Spot } from './kit';
import { brick } from './outdoors';
import { tufts } from './plants';
import { type Front, FACES, signboard } from './shopfront';
import { cladding, painted, palings, picture, roofing, skylight, slats, yardConcrete } from './steel';
import { textured, type Stuffs } from './stuffs';

/** A firm: its name, what it did, and the colours it painted everything. */
type Firm = Front & { readonly walls: string; readonly doors: string };
const firm = (name: string, under: string, walls: string, doors: string, board: string, letters: string, style: Front['style']): Firm => ({ name, under, paint: doors, board, letters, style, walls, doors });
export const FIRMS: Readonly<Record<Works, readonly Firm[]>> = {
  warehouse: [
    firm('Harrow & Tull', 'Haulage and storage', '#8a979b', '#3f5d78', '#33506b', '#f1ead2', 'wide'),
    firm('Ottershaw Freight', 'Next day, mostly', '#a9a791', '#8a3f34', '#efe7cd', '#8a3f34', 'plain'),
    firm('Dunmow Wholesale', 'Trade only', '#7d8f83', '#c19a3b', '#2f4a3e', '#f0d684', 'wide'),
  ],
  showroom: [
    firm('Plumpton’s', 'Sofas · Beds · Lighting', '#8f9ba0', '#5c5f66', '#7a3b4e', '#f6e6d2', 'script'),
    firm('The Settee Shed', 'Sale must end Monday', '#b0a894', '#b9523a', '#b9523a', '#fbeecb', 'wide'),
    firm('Hollis & Wren', 'Furniture for the home', '#77857d', '#3d4b45', '#e9e1ca', '#39473f', 'serif'),
  ],
  storage: [
    firm('Stow Away', 'Self storage · Your lock, your key', '#9ba3a1', '#d0762f', '#d0762f', '#fff3d8', 'wide'),
    firm('The Long Cupboard', 'Storage by the week', '#a3a595', '#2f7d77', '#2f7d77', '#f6efd4', 'plain'),
    firm('Boxwood Storage', 'Sizes to suit', '#8c9a8a', '#8c3444', '#f0e6c8', '#8c3444', 'wide'),
  ],
  workshop: [
    firm('Grindle Motors', 'Repairs · Tyres · MOT', '#95a0a3', '#3b5f93', '#e5bd3e', '#26303c', 'wide'),
    firm('Tappet & Daughter', 'Motor engineers since 1958', '#a69a86', '#33634a', '#2b5740', '#f2e6bf', 'serif'),
    firm('Two Spanners', 'No job too odd', '#848c8c', '#a33d31', '#a33d31', '#f8ebcb', 'plain'),
  ],
};
export const firmOf = ({ works, look }: NonNullable<HousePlan['unit']>): Firm => FIRMS[works][look % FIRMS[works].length]!;

const STEEL = '#8b8f89';
/** A shutter's other side, as it came. */
const BACK = '#b9bdb5';
const RUBBER = '#22211e';

// Shutters ------------------------------------------------------------------------------

/** The numbers on the doors of the units, all in one picture. */
const numbers = () =>
  picture('unit-numbers', 500, 50, (ctx) => {
    ctx.fillStyle = '#f2ead2';
    ctx.fillRect(0, 0, 500, 50);
    ctx.fillStyle = '#33332f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) {
      ctx.font = FACES.wide(33);
      ctx.fillText(String(i + 1), i * 50 + 25, 27, 42);
      ctx.strokeRect(i * 50 + 3, 3, 44, 44);
    }
  });
let numbered: MeshStandardMaterial | null = null;

/** A small square with a number on it, looking along z at whoever's on that side. */
export function numberPlate(number: number, size: number, face: 1 | -1): Mesh {
  numbered ??= new MeshStandardMaterial({ map: numbers(), roughness: 0.6 });
  const plate = panel(size, size, [0, 0, 0], face > 0 ? 'back' : 'front', numbered);
  const uv = plate.geometry.getAttribute('uv');
  const at = plate.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (number - 1 + (at.getX(i) * face > 0 ? 1 : 0)) / 10, at.getY(i) > 0 ? 1 : 0);
  return plate;
}

/** Which way is indoors from one that's been hung, along its own z. */
const inwards = ({ along, into, hinge }: DoorPlan): 1 | -1 => ((along === 'x' ? 1 : -1) * into * -hinge) as 1 | -1;

/**
 * Slats, from its foot and one side like any other door. `userData.roll` winds so much of it up, and everything below the box
 * goes up with it, so nothing has to come and go. `userData.lock` is the padlock on the outside, for one that has one.
 */
export function shutterLeaf(plan: DoorPlan, colour: string, padlocked: boolean): Group {
  const group = new Group();
  const { width, height } = plan;
  const side = inwards(plan);
  const faces = [new Color(colour), new Color(BACK)];
  const tint: number[] = [];
  const thick = 0.011;
  const geometry = new BufferGeometry();
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  for (const face of [1, -1]) for (const [x, y] of [[0, 0], [width, 0], [width, height], [0, height]] as const) {
    position.push(x, y, face * thick);
    normal.push(0, 0, face);
    uv.push(x, y);
    tint.push(...faces[face === side ? 1 : 0]!.toArray());
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('uv1', new BufferAttribute(new Float32Array(uv.length), 2));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  geometry.computeBoundingSphere();
  // It's wound up and down by moving its corners, picture and all.
  geometry.userData.bends = geometry.userData.slides = true;
  const curtain = new Mesh(geometry, slats());
  curtain.castShadow = curtain.receiveShadow = true;
  const bar = new Group();
  const pressed = painted(STEEL);
  bar.add(box([width - 0.01, 0.085, 0.034], [width / 2, 0.047, 0], pressed), box([width - 0.02, 0.014, 0.04], [width / 2, 0.007, 0], matt(RUBBER)));
  // Somewhere to get hold of it, both sides.
  for (const face of [1, -1]) bar.add(box([0.2, 0.022, 0.03], [width / 2, 0.055, face * 0.03], painted('#4f524e')));
  if (padlocked) bar.add(box([0.05, 0.07, 0.012], [width - 0.13, 0.06, -side * 0.0225], painted('#b5b6ae')));
  const foot = joined(bar);
  group.add(curtain, foot);
  if (padlocked) {
    const lock = new Group();
    lock.add(box([0.062, 0.052, 0.024], [0, -0.034, 0], brass));
    const shackle = new Mesh(new TorusGeometry(0.019, 0.0052, 8, 14, Math.PI), painted('#c9cac2', 1));
    shackle.position.y = -0.008;
    lock.add(shackle);
    lock.position.set(width - 0.13, 0.082, -side * 0.043);
    lock.children.forEach((each) => (each.castShadow = true));
    foot.add(lock);
    group.userData.lock = lock;
  }
  const points = geometry.getAttribute('position');
  const laid = geometry.getAttribute('uv');
  let was = 0;
  group.userData.roll = (share: number) => {
    if (share === was) return;
    was = share;
    const up = share * (height - 0.09);
    for (const i of [0, 1, 4, 5]) points.setY(i, up);
    for (const i of [2, 3, 6, 7]) laid.setY(i, height - up);
    points.needsUpdate = laid.needsUpdate = true;
    foot.position.y = up;
  };
  return group;
}

/** The steel it runs in, and the box it winds up into. `line` is the middle of the wall. */
export function shutterFrame({ along, x, z, width, height, deep, into, y = 0 }: DoorPlan, number: number | null, colour: string, outer: boolean): Group {
  const group = new Group();
  const steel = painted(STEEL);
  const dark = painted('#5c605b');
  const [half, in_] = [width / 2, deep / 2];
  // Lining the way through.
  for (const side of [-1, 1]) {
    group.add(box([0.016, height, deep + 0.004], [side * (half + 0.004), height / 2, 0], steel));
    // The rail each edge runs in.
    group.add(box([0.075, height + 0.1, SHUTTER.guide + 0.03], [side * (half + 0.033), (height + 0.1) / 2, in_ + (SHUTTER.guide + 0.03) / 2], dark));
  }
  group.add(box([width + 0.03, 0.016, deep + 0.004], [0, height + 0.004, 0], steel));
  const coil = SHUTTER.box;
  group.add(box([width + 0.16, coil, coil + 0.02], [0, height + coil / 2 + 0.02, in_ + coil / 2 + 0.01], painted(colour)), box([width + 0.19, 0.03, coil + 0.05], [0, height + coil + 0.03, in_ + coil / 2 + 0.01], dark));
  group.add(box([width - 0.01, 0.005, deep + (outer ? 0.03 : 0.01)], [0, 0.0025, 0], painted('#6b6f69')));
  if (number) {
    const plate = numberPlate(number, 0.3, -1);
    plate.position.set(0, height + 0.24, -in_ - 0.006);
    group.add(plate);
    for (const side of [-1, 1]) group.add(box([0.05, height + 0.05, 0.012], [side * (half + 0.03), (height + 0.05) / 2, -in_ - 0.006], painted(colour)));
    group.add(box([width + 0.11, 0.05, 0.012], [0, height + 0.025, -in_ - 0.006], painted(colour)));
  }
  // Built with indoors along +z.
  group.rotation.y = along === 'x' ? (into > 0 ? 0 : Math.PI) : (into * Math.PI) / 2;
  group.position.set(x, y, z);
  return group;
}

// Indoors -------------------------------------------------------------------------------

/** Strip lights that nothing has come through for months, in rows, as far down as they hang. */
export function strips(room: RoomPlan): Group {
  const group = new Group();
  const [wide, long, high] = [room.x1 - room.x0, room.z1 - room.z0, highOf(room)];
  const [across, along] = [Math.max(1, Math.round(wide / 4.2)), Math.max(1, Math.round(long / 4.4))];
  const drop = high > 3.5 ? 0.85 : high > 2.7 ? 0.14 : 0.0;
  const [tray, tube] = [gloss('#c9c8bd'), gloss('#ecebdf')];
  const turned = long > wide;
  const at = (a: number, y: number, b: number): Spot => (turned ? [b, y, a] : [a, y, b]);
  const sized = (a: number, y: number, b: number): [number, number, number] => (turned ? [b, y, a] : [a, y, b]);
  for (let i = 0; i < across; i++) for (let k = 0; k < along; k++) {
    const [x, z] = [room.x0 + ((i + 0.5) * wide) / across, room.z0 + ((k + 0.5) * long) / along];
    const one = new Group();
    const y = high - drop - 0.03;
    const reach = Math.min(1.5, (turned ? long : wide) - 0.5);
    one.add(box(sized(reach, 0.055, 0.13), at(0, y, 0), tray));
    for (const side of [-1, 1]) one.add(box(sized(reach - 0.08, 0.026, 0.026), at(0, y - 0.04, side * 0.036), tube));
    if (drop > 0.05) for (const end of [-1, 1]) one.add(box([0.006, drop, 0.006], at(end * reach * 0.4, high - drop / 2, 0), tray));
    one.position.set(x, 0, z);
    one.children.forEach((each) => (each.castShadow = false));
    group.add(one);
  }
  return group;
}

/** The underside of a steel roof: sheets on rails on beams, with clear ones let in to see by. Beams come down the walls where there's wall to. */
export function underRoof(room: RoomPlan, whole: Extent, sheet: Material): Group {
  const over = new Group();
  const high = highOf(room);
  const lights = room.rooflights ?? [];
  const slab = ({ x0, x1, z0, z1 }: Extent, y: number, material: Material) => {
    const made = box([x1 - x0, 0.06, z1 - z0], [(x0 + x1) / 2, y, (z0 + z1) / 2], material, room);
    over.add(made);
  };
  for (const piece of around(whole, lights)) slab(piece, high + 0.03, sheet);
  for (const light of lights) slab(light, high + 0.05, skylight());
  const { x0, x1, z0, z1 } = room;
  const tall = high > 3.6;
  const [rail, beam] = [painted('#a7a89e', 0.35), painted('#77807f', 0.45)];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  // Rails along it, holding the sheets.
  const rails = Math.max(2, Math.round((z1 - z0) / 1.5));
  for (let i = 0; i < rails; i++) {
    const z = z0 + ((i + 0.5) * (z1 - z0)) / rails;
    over.add(box([x1 - x0, 0.1, 0.05], [cx, high - 0.05, z], rail), box([x1 - x0, 0.012, 0.09], [cx, high - 0.1, z + 0.02], rail));
  }
  if (!tall) {
    return over;
  }
  const beams = Math.max(2, Math.round((z1 - z0) / 4));
  for (let i = 0; i <= beams; i++) {
    const z = Math.min(Math.max(z0 + (i * (z1 - z0)) / beams, z0 + 0.1), z1 - 0.1);
    const [y, deep] = [high - 0.28, 0.34];
    over.add(box([x1 - x0, 0.022, 0.17], [cx, y + deep / 2 - 0.011, z], beam), box([x1 - x0, 0.022, 0.17], [cx, y - deep / 2 + 0.011, z], beam), box([x1 - x0, deep, 0.014], [cx, y, z], beam));
    for (const [x, way] of [[x0, 1], [x1, -1]] as const) {
      // A gusset where it meets the wall, and what it stands on as far down as nobody bangs into it.
      const brace = box([0.5, 0.02, 0.15], [x + way * 0.24, y - deep / 2 - 0.13, z], beam);
      brace.rotation.z = way * 0.55;
      over.add(brace, box([0.02, high - 2.3, 0.15], [x + way * 0.1, (high + 2.3) / 2 - 0.14, z], beam), box([0.1, high - 2.3, 0.014], [x + way * 0.05, (high + 2.3) / 2 - 0.14, z], beam));
    }
  }
  // Ties from corner to corner.
  const reach = Math.hypot(x1 - x0, z1 - z0);
  for (const way of [-1, 1]) {
    const tie = new Mesh(new CylinderGeometry(0.012, 0.012, reach - 0.3, 6), beam);
    tie.rotation.set(0, way * Math.atan2(x1 - x0, z1 - z0), 0);
    tie.rotateX(Math.PI / 2);
    tie.position.set(cx, high - 0.16, cz);
    over.add(tie);
  }
  return over;
}

// Outside -------------------------------------------------------------------------------

/** How high the bricks go before the steel starts. */
const BRICKS = 1.35;

/** All four walls of one, the sheets that keep the rain off, and who it belonged to. */
export function shedSkin(plan: Plan, house: HousePlan): Group {
  const { outer, rooms: [from, to], unit, brick: kind } = house;
  const { walls, doors: colour } = firmOf(unit!);
  const root = new Group();
  const bricks = textured(brick(kind));
  const sheets = cladding(walls);
  const trim = painted(colour, 0.45);
  const grey = painted(STEEL);
  const top = topOf(house) + 0.24;
  const off = 0.004;
  const run = (outer.z1 - outer.z0) / 2;
  const rise = run * 0.13;
  const middleZ = (outer.z0 + outer.z1) / 2;
  for (const side of SIDES) {
    const tall = upright(side);
    const line = { front: outer.z0 - off, back: outer.z1 + off, left: outer.x0 - off, right: outer.x1 + off }[side];
    const inwards = side === 'front' || side === 'left' ? 1 : -1;
    const at = (along: number, y: number, deep: number): Spot => (tall ? [line + inwards * deep, y, along] : [along, y, line + inwards * deep]);
    const sized = (wide: number, up: number, deep: number): [number, number, number] => (tall ? [deep, up, wide] : [wide, up, deep]);
    const [a, b] = tall ? [outer.z0, outer.z1] : [outer.x0, outer.x1];
    const openings = plan.rooms
      .slice(from, to)
      .filter((room) => room.thick[side] > 0.2)
      .flatMap(({ openings: found, y = 0 }) => (found[side] ?? []).map((opening) => ({ ...opening, bottom: opening.bottom + y })));
    const holes = openings.map(({ at: middle, width, bottom, height }) => ({ from: middle - width / 2, to: middle + width / 2, low: bottom, high: bottom + height }));
    root.add(wall(side, line, 0, { from: a, to: b, low: YARD.ground - 0.03, high: BRICKS }, holes, bricks));
    root.add(wall(side, line - inwards * 0.02, 0, { from: a, to: b, low: BRICKS, high: top }, holes, sheets));
    // A drip along the bottom of the sheets, stopping at every opening.
    const cuts = holes.filter(({ low, high }) => low < BRICKS + 0.04 && high > BRICKS).sort((p, q) => p.from - q.from);
    let start = a;
    for (const { from: p, to: q } of [...cuts, { from: b, to: b }]) {
      if (p - start > 0.02) root.add(box(sized(p - start, 0.05, 0.05), at((start + p) / 2, BRICKS, -0.022), trim));
      start = q;
    }
    for (const { kind: what, at: middle, width, bottom, height } of openings) {
      const [p, q, head] = [middle - width / 2, middle + width / 2, bottom + height];
      const [across, down] = tall ? (['back', 'front'] as const) : (['right', 'left'] as const);
      const deep = 0.13;
      const shutter = plan.doors.some((door) => door.kind === 'shutter' && Math.abs((tall ? door.z : door.x) - middle) < 0.05 && Math.abs((tall ? door.x : door.z) - line) < 0.4);
      const proud = 0.002;
      if (!shutter) {
        root.add(
          panel(deep, height, at(p + proud, bottom + height / 2, deep / 2), across, grey),
          panel(deep, height, at(q - proud, bottom + height / 2, deep / 2), down, grey),
          panel(tall ? deep : width, tall ? width : deep, at(middle, head - proud, deep / 2), 'down', grey),
        );
      }
      // Flashing round it, in the colour everything of theirs was.
      const edge = shutter ? 0.13 : 0.07;
      const low = what === 'window' ? bottom : YARD.ground;
      for (const x of [p - edge / 2, q + edge / 2]) root.add(box(sized(edge, head + edge - low, 0.05), at(x, (head + edge + low) / 2, -0.022), trim));
      root.add(box(sized(width, edge, 0.05), at(middle, head + edge / 2, -0.022), trim));
      if (what === 'window') root.add(box(sized(width + edge * 2, 0.05, 0.14), at(middle, bottom - 0.03, 0.0), trim));
      // Somewhere to stand out of the rain with your keys.
      else if (!shutter && side === 'front') root.add(box([width + 0.9, 0.06, 0.8], [middle, head + 0.34, line - 0.4], trim), box([width + 0.86, 0.02, 0.76], [middle, head + 0.3, line - 0.4], grey));
    }
  }
  // Corners.
  for (const x of [outer.x0, outer.x1]) for (const z of [outer.z0, outer.z1]) root.add(box([0.14, top - BRICKS, 0.14], [x + (x === outer.x0 ? 0.035 : -0.035), (top + BRICKS) / 2, z + (z === outer.z0 ? 0.035 : -0.035)], trim));
  // The roof, hardly more than flat, and the bits of wall that fill in under the ends of it.
  const sheet = roofing();
  for (const way of [-1, 1]) {
    const geometry = new BufferGeometry();
    const edge = middleZ + way * (run + 0.16);
    const low = top + 0.02 - 0.16 * 0.13;
    const [p, q] = [outer.x0 - 0.1, outer.x1 + 0.1];
    const long = Math.hypot(run, rise);
    const corners = way < 0 ? [[q, low, edge], [p, low, edge], [p, top + rise, middleZ], [q, top + rise, middleZ]] : [[p, low, edge], [q, low, edge], [q, top + rise, middleZ], [p, top + rise, middleZ]];
    const uvs = corners.map(([x], i) => [x!, i < 2 ? 0 : long]);
    const order = [0, 1, 2, 0, 2, 3];
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(order.flatMap((i) => corners[i]!)), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(order.flatMap((i) => uvs[i]!)), 2));
    geometry.computeVertexNormals();
    root.add(new Mesh(geometry, sheet));
    // Gutter.
    root.add(box([outer.x1 - outer.x0 + 0.24, 0.13, 0.15], [(outer.x0 + outer.x1) / 2, top - 0.05, edge - way * 0.03], trim));
    root.add(box([0.09, top + 0.1, 0.09], [way < 0 ? outer.x0 + 0.2 : outer.x1 - 0.2, (top - 0.1) / 2, middleZ + way * (run + 0.07)], trim));
  }
  for (const [x, way] of [[outer.x0 - off - 0.02, -1], [outer.x1 + off + 0.02, 1]] as const) {
    const geometry = new BufferGeometry();
    const points = [[x, top, outer.z0], [x, top, outer.z1], [x, top + rise, middleZ]];
    const order = way < 0 ? [0, 1, 2] : [1, 0, 2];
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(order.flatMap((i) => points[i]!)), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(order.flatMap((i) => [points[i]![2]!, points[i]![1]!])), 2));
    geometry.computeVertexNormals();
    root.add(new Mesh(geometry, sheets));
    for (const end of [-1, 1]) {
      const verge = box([0.09, 0.12, Math.hypot(run + 0.16, rise) + 0.02], [x + way * 0.03, top + rise / 2, middleZ + (end * (run + 0.16)) / 2], trim);
      verge.rotation.x = end * Math.atan(0.13);
      root.add(verge);
    }
  }
  root.add(nameOver(plan, house, top));
  root.traverse((object) => (object.castShadow = false));
  return root;
}

/** The firm's name, up where you'd see it from the road, wherever there's room for it. */
function nameOver(plan: Plan, { outer, rooms: [from, to], unit, gate }: HousePlan, top: number): Group {
  const group = new Group();
  const firm = firmOf(unit!);
  const openings = plan.rooms.slice(from, to).flatMap(({ openings: { front = [] }, z0, y = 0 }) => (Math.abs(z0 - outer.z0 - OUTER) < 0.02 ? front.map((each) => ({ ...each, bottom: each.bottom + y })) : []));
  const over = Math.max(...openings.filter(({ kind }) => kind === 'doorway').map(({ bottom, height }) => bottom + height));
  // A storage place has a low roof, so theirs stands up over the edge of it.
  const proud = top - over < 1.6;
  const tall = proud ? 0.9 : Math.min(top - over - 0.5, 1.15);
  const wide = Math.min(tall * 6.2, outer.x1 - outer.x0 - 1.2);
  const clear = (x: number) => openings.every(({ at, width, bottom, height }) => Math.abs(at - x) > wide / 2 + width / 2 + 0.1 || bottom + height < top - 0.35 - tall || proud);
  const spots = [gate, (outer.x0 + outer.x1) / 2, ...Array.from({ length: 14 }, (_, i) => outer.x0 + 0.5 + wide / 2 + (i / 13) * (outer.x1 - outer.x0 - 1 - wide))];
  const x = spots.find((each) => each - wide / 2 > outer.x0 + 0.3 && each + wide / 2 < outer.x1 - 0.3 && clear(each)) ?? (outer.x0 + outer.x1) / 2;
  const y = proud ? top + 0.32 : top - 0.3 - tall / 2;
  const z = outer.z0 - (proud ? 0.3 : 0.1);
  const sign = panel(wide, tall, [x, y, z - 0.05], 'front', signboard(firm, wide, tall, unit!.look + 5));
  const uv = sign.geometry.getAttribute('uv');
  const at = sign.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) < 0 ? 1 : 0, at.getY(i) > 0 ? 1 : 0);
  group.add(sign, box([wide + 0.08, tall + 0.08, 0.06], [x, y, z], painted(STEEL)));
  for (const end of [-1, 1]) group.add(box([0.06, 0.06, proud ? 0.4 : 0.14], [x + end * wide * 0.36, y - tall * 0.3, z + (proud ? 0.2 : 0.07)], painted(STEEL)));
  return group;
}

/** Concrete, from the road to the front of it, painted with where you could and couldn't leave things, and a bit of grass that was somebody's idea. */
export function apron(root: Group, plan: Plan, house: HousePlan, rng: Rng, { lawn, stone }: Stuffs): void {
  const { outer, plot, gate, drive } = house;
  const { wall: line, pavement } = linesOf(plan);
  const { ground } = YARD;
  const deep = yardConcrete();
  const flat = (a: number, b: number, z0: number, z1: number, y: number, material: Material) => b - a > 0.01 && root.add(panel(b - a, z1 - z0, [(a + b) / 2, y, (z0 + z1) / 2], 'up', material));
  flat(plot.x0, plot.x1, pavement, outer.z0, ground, deep);
  const verge = line + 1.15;
  for (const [a, b] of [[plot.x0, drive![0] - 0.35], [drive![1] + 0.35, plot.x1]] as const) {
    // Broken by the way in on foot.
    for (const [p, q] of a < gate && gate < b ? [[a, gate - 0.8], [gate + 0.8, b]] as const : [[a, b]] as const) {
      if (q - p < 0.5) continue;
      flat(p, q, pavement + 0.08, verge, ground + 0.012, lawn);
      for (const z of [verge, pavement + 0.05]) root.add(box([q - p, 0.06, 0.08], [(p + q) / 2, ground + 0.005, z], stone));
      root.add(tufts(rng, [[p + 0.05, q - 0.05, pavement + 0.12, verge - 0.08, Math.round(210 * (q - p))]]));
    }
  }
  // Hatched in yellow, in front of every shutter.
  const yellow = matt('#a98f3d');
  const white = matt('#a9a696');
  const front = plan.doors.filter(({ kind, z, x }) => kind === 'shutter' && Math.abs(z - outer.z0) < 0.3 && x > outer.x0 && x < outer.x1);
  for (const { x, width } of front) {
    const [a, b, far, near] = [x - width / 2 - 0.15, x + width / 2 + 0.15, outer.z0 - 2.6, outer.z0 - 0.55];
    for (const at of [a, b]) root.add(panel(0.09, near - far, [at, ground + 0.004, (near + far) / 2], 'up', yellow));
    root.add(panel(b - a + 0.09, 0.09, [x, ground + 0.004, far], 'up', yellow));
    for (let i = 1; i < Math.ceil((b - a) / 0.8); i++) {
      const stripe = panel(0.08, (near - far) * 1.02, [a + (i * (b - a)) / Math.ceil((b - a) / 0.8), ground + 0.0035, (near + far) / 2], 'up', yellow);
      root.add(stripe);
    }
    // A way up over the step.
    const ramp = box([width + 0.1, 0.1, 0.62], [x, ground + 0.018, outer.z0 - 0.3], stone);
    ramp.rotation.x = -0.17;
    root.add(ramp);
  }
  for (const [a, b] of [[plot.x0 + 0.3, drive![0] - 0.3], [drive![1] + 0.3, plot.x1 - 0.3]] as const) {
    if (b - a < 2.1) continue;
    for (let x = a; x < b + 0.1; x += Math.max((b - a) / Math.max(1, Math.floor((b - a) / 2.3)), 1)) root.add(panel(0.08, 3.6, [x, ground + 0.004, outer.z0 - 3], 'up', white));
  }
}

/** Round the sides and the back. */
export function serviceYard(root: Group, { outer, plot }: HousePlan, rng: Rng): void {
  const { ground } = YARD;
  const deep = yardConcrete();
  const flat = (a: number, b: number, z0: number, z1: number) => b - a > 0.005 && root.add(panel(b - a, z1 - z0, [(a + b) / 2, ground, (z0 + z1) / 2], 'up', deep));
  flat(plot.x0, outer.x0, outer.z0, plot.z1);
  flat(outer.x1, plot.x1, outer.z0, plot.z1);
  flat(outer.x0, outer.x1, outer.z1, plot.z1);
  const strip = (x0: number, x1: number, z0: number, z1: number) => [x0, x1, z0, z1, Math.round(80 * (x1 - x0 + z1 - z0))] as const;
  root.add(
    tufts(rng, [
      strip(plot.x0, plot.x1, plot.z1 - 0.3, plot.z1 - 0.05),
      strip(outer.x0, outer.x1, outer.z1 + 0.02, outer.z1 + 0.12),
      strip(outer.x0 - 0.12, outer.x0 - 0.02, outer.z0 + 0.4, outer.z1),
      strip(outer.x1 + 0.02, outer.x1 + 0.12, outer.z0 + 0.4, outer.z1),
      strip(outer.x0, outer.x1, outer.z0 - 0.1, outer.z0 - 0.02),
    ]),
  );
  for (let i = 0; i < 2; i++) {
    // Extractor fans, and a tap.
    const x = between(rng, outer.x0 + 1, outer.x1 - 1);
    root.add(box([0.5, 0.5, 0.16], [x, 2.75, outer.z1 + 0.1], painted('#8b8f89')), box([0.56, 0.06, 0.24], [x, 3.03, outer.z1 + 0.13], painted('#6b6f69')));
    for (let k = 0; k < 5; k++) root.add(box([0.44, 0.05, 0.03], [x, 2.57 + k * 0.09, outer.z1 + 0.19], painted('#6b6f69')));
  }
}

/** Steel palings on posts. What's between them is drawn, not built. */
export function palisade({ along, at, from, to }: Fence): Group {
  const group = new Group();
  const long = to - from;
  if (long < 0.06) return group;
  const flat = along === 'x';
  const high = YARD.palisade;
  const middle = (from + to) / 2;
  const run = panel(long, high, [0, 0, 0], 'front', palings());
  const uv = run.geometry.getAttribute('uv');
  const position = run.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) + long / 2, position.getY(i) + high / 2);
  if (!flat) run.rotation.y = Math.PI / 2;
  run.position.set(flat ? middle : at, YARD.ground + high / 2, flat ? at : middle);
  run.castShadow = false;
  group.add(run);
  const post = painted('#6e736d', 0.4);
  const bays = Math.max(1, Math.round(long / 2.75));
  for (let i = 0; i <= bays; i++) {
    const a = Math.min(Math.max(from + (i * long) / bays, from + 0.05), to - 0.05);
    group.add(box([0.07, high - 0.08, 0.07], [flat ? a : at + 0.05, YARD.ground + (high - 0.08) / 2, flat ? at + 0.05 : a], post));
  }
  return group;
}

/** A gate in one of those, from its hinge. */
export function palingGate({ width, height }: DoorPlan): Group {
  const group = new Group();
  const frame = painted('#6e736d', 0.4);
  const run = panel(width - 0.04, height - 0.06, [0, 0, 0], 'front', palings());
  const uv = run.geometry.getAttribute('uv');
  const position = run.geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) + width / 2, (position.getY(i) / (height - 0.06) + 0.5) * YARD.palisade);
  run.position.set(width / 2, height / 2 + 0.03, 0);
  run.castShadow = false;
  group.add(run);
  for (const x of [0.03, width - 0.03]) group.add(box([0.05, height - 0.16, 0.05], [x, height / 2 - 0.02, 0], frame));
  for (const y of [0.1, height - 0.2]) group.add(box([width - 0.06, 0.05, 0.05], [width / 2, y, 0], frame));
  for (const face of [-1, 1]) group.add(box([0.12, 0.05, 0.02], [width - 0.1, 1.02, face * 0.034], painted('#3d403c')));
  return joined(group);
}

/** A board by the road on two posts, with who's in there on it. */
export function nameBoard(plan: Plan, x: number, seed: number): { readonly wide: number; readonly face: MeshStandardMaterial } {
  const house = plan.houses[plotAt(plan, x)]!;
  const firm = house.unit ? firmOf(house.unit) : FIRMS.warehouse[0]!;
  const number = plan.houses.indexOf(house) + 1;
  const material = new MeshStandardMaterial({
    roughness: 0.6,
    map: single(paint(320, 240, (ctx) => {
      ctx.fillStyle = firm.board;
      ctx.fillRect(0, 0, 320, 240);
      ctx.fillStyle = firm.letters;
      ctx.fillRect(0, 64, 320, 5);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = FACES.wide(34);
      ctx.fillText(`UNIT ${number}`, 160, 35);
      ctx.font = FACES[firm.style](46);
      ctx.fillText(firm.name, 160, 118, 292);
      ctx.font = FACES.plain(22);
      ctx.fillText(firm.under, 160, 164, 292);
      ctx.font = FACES.plain(15);
      ctx.fillText(['All visitors to reception', 'Deliveries 8 until 4', 'Keep clear of the doors'][seed % 3]!, 160, 212, 292);
    })),
  });
  material.userData.mine = true;
  return { wide: 1.3, face: material };
}
