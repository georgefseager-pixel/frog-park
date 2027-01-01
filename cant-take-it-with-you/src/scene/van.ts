/**
 * The van: load space you can see into from behind, and a cab. Built with its back doors at z = 0, facing +z, on a road at y = 0.
 * `bodywork.ts` is the shape of it, and `art/livery.ts` the paint.
 */
import { type BufferGeometry, CircleGeometry, CylinderGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, LinearFilter, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, Shape, ShapeGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { weathered } from '../art/build';
import { bodyPaint, bodyRelief, DOOR_WINDOW, dustyScreen, lampGlass, plates, signwriting } from '../art/livery';
import { wood } from '../art/surfaces';
import { VAN } from '../house/plan';
import { along, beside, buildBody, edgeOf, type Flat, FRONT_DOOR, frontAt, laid, over, PAINT, reachAt, ROUND, rounded, SCREEN, SCREEN_FROM, SCREEN_TO, SIDE_WINDOW, type Skin, swept, wellOver, WHEEL } from './bodywork';
import { buildCab, type Cab } from './cab';
import { box, gloss, joined, matt } from './kit';

export type Van = {
  readonly root: Group;
  /** Cut away while you're packing it. */
  readonly roof: Group;
  /** Middle of the load floor. Columns run along x from the cab to the doors, rows along z. */
  readonly bay: Group;
  /** What you see from the seat. Only there while you're in it, when the outside isn't. */
  readonly cab: Cab;
  /** Opens the back doors: 0 is shut, and 1 is folded right back against the sides. */
  swing(open: number): void;
  /** Whether you're looking at it, or out of it. */
  seated(inside: boolean): void;
};

/** Everything on the outside of it, so that what's the same is drawn together. */
function finishes() {
  const paint = weathered(new MeshStandardMaterial({ map: bodyPaint(), normalMap: bodyRelief(), roughness: 0.46, alphaTest: 0.5, side: DoubleSide, shadowSide: DoubleSide }), 0.75);
  const rough = (colour: string, roughness: number, strength: number, metalness = 0) => weathered(new MeshStandardMaterial({ color: colour, roughness, metalness }), strength);
  const lamp = (kind: Parameters<typeof lampGlass>[0]) => weathered(new MeshStandardMaterial({ map: lampGlass(kind), roughness: 0.12 }), 1);
  return {
    paint,
    /** Bumpers and trim, gone grey in the sun. */
    plastic: rough('#37352f', 0.62, 0.6),
    rubber: rough('#1d1c19', 0.74, 0.45),
    chrome: rough('#b9b7ab', 0.24, 1, 0.85),
    steel: rough('#8e8b80', 0.55, 0.7),
    /** What's between two panels. */
    gap: matt('#1b1915'),
    under: matt('#211f1b'),
    glass: weathered(new MeshStandardMaterial({ color: '#1d2524', roughness: 0.05, transparent: true, opacity: 0.5, depthWrite: false }), 1.7),
    screen: weathered(new MeshStandardMaterial({ map: dustyScreen(), roughness: 0.08, transparent: true, depthWrite: false }), 1.5),
    sign: weathered(new MeshStandardMaterial({ map: signwriting(), roughness: 0.6, transparent: true, depthWrite: false }), 0.5),
    plate: weathered(new MeshStandardMaterial({ map: plates(), roughness: 0.4 }), 0.6),
    head: lamp('head'),
    amber: lamp('amber'),
    red: lamp('red'),
    white: lamp('white'),
  };
}
type Finish = ReturnType<typeof finishes>;

const NOSE = VAN.long;
const line = (from: Flat, to: Flat, count: number): Flat[] => Array.from({ length: count + 1 }, (_, i) => [from[0] + ((to[0] - from[0]) * i) / count, from[1] + ((to[1] - from[1]) * i) / count]);
const oblong = (u0: number, u1: number, v0: number, v1: number, r: number): Flat[] => rounded([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], r);

/** Adds things to a group, casting a shadow or not. */
const onto = (group: Group) => (geometry: BufferGeometry, material: Material, casts = false) => {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = casts;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

/** Everything fixed to one side of it. */
function dressSide(still: Group, use: Finish, side: -1 | 1): void {
  const add = onto(still);
  const skin = beside(side);
  const paint = PAINT.beside;
  // The front door, with its window, handle and mirror.
  add(along(skin, FRONT_DOOR, 0.008, 0, { closed: true }), use.gap);
  add(laid(skin, SIDE_WINDOW, { rise: -0.006 }), use.glass);
  add(along(skin, SIDE_WINDOW, 0.034, 0.008, { closed: true }), use.rubber);
  add(along(skin, line([NOSE + 0.58, 1.4], [NOSE + 0.58, 1.69], 5), 0.022, 0.007), use.rubber);
  add(laid(skin, oblong(NOSE + 0.075, NOSE + 0.245, 1.1, 1.155, 0.02), { rise: 0.003 }), use.gap);
  add(along(skin, line([NOSE + 0.085, 1.136], [NOSE + 0.235, 1.136], 6), 0.026, 0.017, { sides: 6 }), use.chrome);
  // Rubbing strips, and the gutter all round the roof.
  for (const [a, b] of [[0.03, NOSE - 0.03], [NOSE + 0.055, NOSE + 0.965], [NOSE + 1.005, NOSE + 1.4]] as const) add(along(skin, line([a, 0.815], [b, 0.815], Math.ceil((b - a) / 0.14)), 0.046, 0.012, { sides: 6 }), use.plastic);
  const gutter: Flat[] = [];
  for (let s = 0.004; s < ROUND.foot - 0.05; s += s < ROUND.header - 0.3 ? 0.3 : 0.05) {
    const [f, y] = edgeOf(s);
    gutter.push([f, y - 0.006]);
  }
  add(along(skin, gutter, 0.018, 0.01, { paint: () => PAINT.beside(1.2, 2.0) }), use.paint);
  // A lip rolled round each arch, and the dark inside it.
  for (const at of WHEEL.at) {
    const arc = (r: number): Flat[] => Array.from({ length: 25 }, (_, i) => [at - Math.cos((i / 24) * Math.PI) * r, WHEEL.up + Math.sin((i / 24) * Math.PI) * r - 0.018 * Number(i === 0 || i === 24)]);
    add(along(skin, arc(WHEEL.arch + 0.008), 0.034, 0.014, { sides: 6, paint }), use.paint);
    // At the back there's only the thickness of the wall to go into, above the floor.
    const shallow = at === WHEEL.at[0];
    const deep = shallow ? SHALLOW : 0.66;
    add(wellOver(side, at, deep), dark);
    const from = shallow ? Math.asin((VAN.floor - 0.008 - WHEEL.up) / WHEEL.arch) : 0;
    const back = new Shape(Array.from({ length: 21 }, (_, i) => {
      const way = from + ((Math.PI - from * 2) * i) / 20;
      return new Vector2(Math.cos(way) * WHEEL.arch, Math.sin(way) * WHEEL.arch);
    }));
    const wall = add(new ShapeGeometry(back), dark);
    wall.rotation.y = Math.PI / 2;
    wall.position.set(side * deep, WHEEL.up, -at);
    still.add(box([0.2, 0.24, 0.008], [side * 0.945, 0.235, -(at - WHEEL.arch - 0.012)], use.rubber));
  }
  add(laid(skin, oblong(4.1, 4.155, 0.885, 0.915, 0.01), { rise: 0.011, soft: 0.3 }), use.amber);
  // The firm's name, which has to read from front to back on one side and back to front on the other.
  add(laid(skin, oblong(0.2, 2.56, 1.2, 1.87, 0.001), { rise: 0.0012, rings: 5, paint: (f, y) => [side > 0 ? (f - 0.2) / 2.36 : 1 - (f - 0.2) / 2.36, (y - 1.2) / 0.67] }), use.sign);
  if (side < 0) {
    // A sliding door on the pavement side, and the rail it runs along.
    add(along(skin, oblong(1.555, 2.665, 0.37, 1.995, 0.07), 0.008, 0, { closed: true, lift: 0.0024 }), use.gap);
    add(laid(skin, oblong(0.1, 1.53, 1.045, 1.083, 0.012), { rise: 0.0022, rings: 2 }), use.gap);
    add(along(skin, line([0.1, 1.09], [1.53, 1.09], 10), 0.012, 0.008), use.steel);
    add(laid(skin, oblong(2.43, 2.6, 1.045, 1.1, 0.02), { rise: 0.003 }), use.gap);
    add(along(skin, line([2.44, 1.08], [2.59, 1.08], 6), 0.026, 0.017, { sides: 6 }), use.chrome);
  } else {
    add(along(skin, oblong(1.34, 1.52, 0.86 + 0.02, 1.04, 0.025), 0.006, 0, { closed: true }), use.gap);
    add(laid(skin, oblong(1.355, 1.375, 0.95, 0.975, 0.006), { rise: 0.006, soft: 0.3 }), use.plastic);
  }
  // The mirror, on two struts.
  const shell = new RoundedBoxGeometry(0.17, 0.27, 0.09, 4, 0.032);
  const mirror = add(shell, use.plastic, true);
  mirror.position.set(side * 1.235, 1.52, -(NOSE + 0.66));
  mirror.rotation.y = side * 0.16;
  const face = add(new PlaneGeometry(0.135, 0.225), use.chrome);
  face.position.set(side * (1.235 + 0.008), 1.52, -(NOSE + 0.66) + 0.047);
  face.rotation.y = side * 0.16;
  for (const y of [1.43, 1.6]) {
    const strut = add(new CylinderGeometry(0.009, 0.009, 0.18, 8), use.plastic);
    strut.rotation.z = Math.PI / 2 + side * (y > 1.5 ? 0.1 : -0.06);
    strut.position.set(side * 1.125, y, -(NOSE + 0.68));
  }
}
/** How far out the back wheels have to stay, over the load floor, to be outside the lining. */
const SHALLOW = VAN.wide / 2 + 0.026;
const dark = Object.assign(matt('#16140f').clone(), { side: DoubleSide });

/** The screen, the bonnet, and the face of it. */
function dressFront(still: Group, use: Finish): void {
  const add = onto(still);
  const { foot, edge } = ROUND;
  add(laid(over, SCREEN, { rise: -0.006, rings: 7, paint: (s, a) => [(a + 0.94) / 1.88, 1 - (s - SCREEN_FROM) / (SCREEN_TO - SCREEN_FROM)] }), use.screen);
  add(along(over, SCREEN, 0.042, 0.01, { closed: true }), use.rubber);
  // Wipers, parked. They turn on the two spots the clean arcs are drawn round.
  for (const a of [-0.445, 0.22]) {
    add(along(over, line([foot + 0.006, a], [foot - 0.07, a + 0.34], 4), 0.016, 0.016), use.rubber);
    add(along(over, line([foot - 0.055, a + 0.06], [foot - 0.078, a + 0.6], 8), 0.012, 0.014), use.rubber);
    const spindle = add(new CylinderGeometry(0.014, 0.018, 0.03, 12), use.rubber);
    spindle.position.copy(over(foot + 0.01, a)).y += 0.008;
  }
  // The vent at the foot of the screen, the edges of the bonnet, and where it's pulled up from.
  for (let i = 0; i < 3; i++) add(along(over, line([foot + 0.045 + i * 0.014, -0.62], [foot + 0.045 + i * 0.014, 0.62], 10), 0.007, 0), use.gap);
  const [b0, b1, half] = [foot + 0.022, edge + 0.045, 0.8];
  add(along(over, rounded([[b0, -half - 0.02], [b1, -half], [b1, half], [b0, half + 0.02]], [0, 0.05, 0.05, 0]), 0.007, 0, { most: 0.035, lift: 0.002 }), use.gap);
  // Lamps either side of the grille, in one black band.
  const at = (y: number) => frontAt(y);
  add(laid(over, oblong(at(0.955), at(0.665), -0.845, 0.845, 0.03), { rise: 0.0065, rings: 8 }), use.plastic);
  for (let i = 0; i < 6; i++) add(along(over, line([at(0.925 - i * 0.045), -0.5], [at(0.925 - i * 0.045), 0.5], 14), 0.018, 0.016), use.plastic);
  for (const a of [-0.505, 0.505]) add(along(over, line([at(0.945), a], [at(0.675), a], 4), 0.02, 0.018), use.plastic);
  add(laid(over, oblong(at(0.835), at(0.785), -0.11, 0.11, 0.02), { rise: 0.024, base: 0.003, soft: 0.14 }), use.chrome);
  for (const side of [-1, 1]) {
    const a = (from: number, to: number) => (side < 0 ? [-to, -from] : [from, to]) as [number, number];
    const turned = (u0: number, u1: number, v0: number, v1: number) => (s: number, x: number): Flat => [(x - v0) / (v1 - v0), 1 - (s - u0) / (u1 - u0)];
    const [h0, h1] = a(0.545, 0.825);
    const [top, low] = [at(0.935), at(0.69)];
    add(laid(over, oblong(top, low, h0, h1, 0.03), { rise: 0.024, base: 0.003, soft: 0.08, paint: turned(top, low, h0, h1) }), use.head);
    add(along(over, oblong(top, low, h0 - 0.001, h1 + 0.001, 0.03), 0.016, 0.0115, { closed: true }), use.chrome);
    const [i0, i1] = a(0.865, 0.985);
    add(laid(over, oblong(top, low, i0, i1, 0.02), { rise: 0.014, soft: 0.12, rings: 5, paint: turned(top, low, i0, i1) }), use.amber);
  }
  // The bumper goes right round to the wheels.
  const path: Flat[] = [];
  const s = at(0.5);
  const reach = reachAt(s);
  const corner = edgeOf(s)[0];
  const first = WHEEL.at[1] + WHEEL.arch + 0.03;
  const point = (p: Vector3): Flat => [p.x, p.z];
  for (let i = 0; i < 3; i++) path.push(point(beside(1)(first + ((corner - first) * i) / 3, 0.5)));
  for (let i = 0; i <= 32; i++) {
    // Close together round the corners.
    const t = 1 - i / 16;
    path.push(point(over(s, Math.sign(t) * reach * (1 - (1 - Math.abs(t)) ** 1.5))));
  }
  for (let i = 2; i >= 0; i--) path.push(point(beside(-1)(first + ((corner - first) * i) / 3, 0.5)));
  add(swept(path, [[-0.03, 0.335], [0.03, 0.33], [0.046, 0.345], [0.05, 0.4], [0.05, 0.44], [0.038, 0.45], [0.038, 0.475], [0.05, 0.485], [0.05, 0.55], [0.042, 0.58], [0.02, 0.59], [-0.03, 0.59]]), use.plastic, true);
  const plate = add(new PlaneGeometry(0.52, 0.112), use.plate);
  const uv = plate.geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + uv.getY(i) / 2);
  const [front] = [over(s, 0).z];
  plate.rotation.y = Math.PI;
  plate.position.set(0, 0.455, front - 0.058);
  still.add(box([0.536, 0.128, 0.03], [0, 0.455, front - 0.0425], use.rubber));
  const aerial = add(new CylinderGeometry(0.0018, 0.003, 0.72, 6), use.rubber);
  aerial.position.copy(over(foot + 0.1, -0.9)).add(new Vector3(0, 0.35, 0.1));
  aerial.rotation.x = 0.29;
}

/** One wheel: a tyre that's seen better days on a steel rim. `deep` is how far in it can come, where the load floor is over it. */
function wheel(still: Group, use: Finish, side: -1 | 1, at: number, out: number, floor: number): void {
  const add = onto(still);
  const turned = (points: readonly Flat[], material: Material, casts: boolean, around: number) => {
    const geometry = new LatheGeometry(points.map(([r, h]) => new Vector2(r, h)), around);
    geometry.rotateZ(-Math.PI / 2);
    if (side < 0) geometry.rotateY(Math.PI);
    geometry.translate(side * out, WHEEL.up, -at);
    return add(geometry, material, casts);
  };
  const tread: Flat[] = [-0.068, -0.116].flatMap((h) => [[0.33, h + 0.006], [0.321, h + 0.003], [0.321, h - 0.003], [0.33, h - 0.006]] as Flat[]);
  const tyre = turned(([[0.2, -0.016], [0.211, -0.004], [0.236, 0.002], [0.262, 0.005], [0.265, 0.003], [0.3, -0.001], [0.321, -0.018], [0.33, -0.032], ...tread, [0.33, -0.154], [0.31, -0.178], [0.2, -0.178]] as Flat[]).slice().reverse(), use.rubber, true, 36);
  const p = tyre.geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    // It sits on the road, with the weight of the van on it.
    const sat = Math.max(0.012 - p.getY(i), 0);
    if (sat) p.setY(i, 0.012 - sat * 0.3);
    if (floor > 0 && p.getY(i) > floor - 0.13 && Math.abs(p.getX(i)) < SHALLOW + 0.002) p.setX(i, side * (SHALLOW + 0.002));
  }
  turned(([[0.214, -0.01], [0.215, 0.001], [0.209, 0.004], [0.202, 0], [0.196, -0.018], [0.186, -0.034], [0.172, -0.041], [0.152, -0.037], [0.13, -0.02], [0.112, -0.012], [0.092, -0.014], [0.082, -0.025], [0.056, -0.026], [0.05, -0.006], [0.042, 0], [0, 0.002]] as Flat[]), use.steel, false, 30);
  const dot = (r: number, way: number, h: number, geometry: BufferGeometry, material: Material) => {
    const made = add(geometry, material);
    made.position.set(side * (out + h), WHEEL.up + Math.sin(way) * r, -at + Math.cos(way) * r);
    return made;
  };
  for (let i = 0; i < 8; i++) {
    const way = (i / 8) * Math.PI * 2 + at;
    const hole = dot(0.161, way, -0.0355, new CircleGeometry(0.024, 14), use.gap);
    hole.rotation.order = 'YXZ';
    hole.rotation.set(0, (side * Math.PI) / 2, side > 0 ? -way : way);
    hole.scale.set(0.62, 1, 1);
  }
  for (let i = 0; i < 5; i++) dot(0.069, (i / 5) * Math.PI * 2 + 0.3, -0.019, new CylinderGeometry(0.0095, 0.0095, 0.018, 6), use.steel).rotation.z = Math.PI / 2;
  dot(0, 0, 0.001, new CylinderGeometry(0.03, 0.034, 0.012, 20), use.rubber).rotation.z = Math.PI / 2;
}

/** What you can make out of the cab through the glass. */
function cabin(still: Group, use: Finish): void {
  const add = onto(still);
  const cloth = matt('#4f5458');
  const trim = matt('#35322c');
  const soft = (size: readonly [number, number, number], round: number, [x, y, f]: readonly [number, number, number], material: Material, lean = 0) => {
    const mesh = add(new RoundedBoxGeometry(...size, 3, round), material);
    mesh.position.set(x, y, -(NOSE + f));
    mesh.rotation.x = lean;
  };
  for (const [x, wide] of [[0.43, 0.5], [-0.43, 0.84]] as const) {
    soft([wide, 0.16, 0.5], 0.05, [x, 0.92, 0.36], cloth);
    soft([wide, 0.62, 0.13], 0.05, [x, 1.28, 0.1], cloth, 0.12);
  }
  for (const x of [0.43, -0.25, -0.63]) soft([0.26, 0.17, 0.09], 0.04, [x, 1.69, 0.06], cloth, 0.1);
  soft([1.9, 0.34, 0.42], 0.06, [0, 1.13, 0.78], trim);
  const rim = add(new TorusGeometry(0.19, 0.0135, 8, 32), use.rubber);
  rim.position.set(0.42, 1.33, -(NOSE + 0.5));
  rim.rotation.x = -0.72;
  still.add(
    box([1.96, 0.03, 1.25], [0, 0.56, -(NOSE + 0.66)], trim),
    box([1.97, 1.52, 0.02], [0, 1.31, -(NOSE + 0.014)], matt('#77736a')),
  );
  for (const side of [-1, 1]) still.add(box([0.03, 0.76, 0.9], [side * 0.985, 0.97, -(NOSE + 0.5)], trim));
}

/** One back door, hung so that it turns about its own hinges. */
function backDoor(use: Finish, side: -1 | 1): Group {
  const { floor } = VAN;
  const made = new Group();
  const add = onto(made);
  // Hinges are out past the side, so it can fold right back. `across` is in from them.
  const pin = VAN.wide / 2 + VAN.skin + 0.036;
  const [inset, bevel] = [0.016, 0.008];
  const skin = beside(1);
  const edge: Flat[] = [];
  const low = floor - 0.012;
  for (let i = 0; i <= 10; i++) edge.push([skin(0, low + ((edgeOf(0)[1] - low) * i) / 10).x - inset, low + ((edgeOf(0)[1] - low) * i) / 10]);
  const reach = reachAt(0);
  for (let i = 1; i <= 16; i++) {
    const [a, b] = [over(0, reach * (1 - i / 16)), over(0, reach * (1 - (i - 0.5) / 16))];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const long = Math.hypot(dx, dy);
    // In from the skin, at right angles to it.
    edge.push([Math.max(a.x - Math.abs(dy / long) * inset, 0.004 + bevel), a.y - Math.abs(dx / long) * inset]);
  }
  const shape = new Shape();
  shape.moveTo(-side * (pin - 0.004 - bevel), low);
  for (const [x, y] of edge) shape.lineTo(-side * (pin - x + bevel * Number(x > 0.9)), y - bevel);
  const [w0, w1, w2, w3] = DOOR_WINDOW;
  const window = oblong(w0, w1, w2, w3, 0.06);
  const hole = new Path();
  window.forEach(([a, y], i) => (i ? hole.lineTo(-side * a, y) : hole.moveTo(-side * a, y)));
  shape.holes.push(hole);
  const geometry = new ExtrudeGeometry(shape, { depth: 0.028, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  geometry.translate(0, 0, -0.014);
  const [p, uv] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  const leaf = side < 0 ? 0 : 1;
  for (let i = 0; i < p.count; i++) uv.setXY(i, ...PAINT.doors(leaf, -side * p.getX(i), p.getY(i)));
  add(geometry, use.paint, true);
  const face: Skin = (a, y) => new Vector3(-side * a, y, 0.022);
  add(laid(face, window, { rise: -0.02, rings: 1 }), use.glass);
  for (const way of [1, -1]) {
    const seal = add(along(face, window, 0.036, 0.009, { closed: true }), use.rubber);
    if (way > 0) continue;
    // The same again on the inside.
    seal.rotation.y = Math.PI;
    seal.position.x = -side * (w0 + w1);
  }
  // Inside: a board, and the rod that works the catches.
  made.add(box([0.72, 0.68, 0.008], [-side * 0.55, 1.03, -0.0275], wood('pale')));
  const rod = add(new CylinderGeometry(0.008, 0.008, 1.48, 8), use.steel);
  rod.position.set(-side * 0.995, 1.3, -0.032);
  made.add(box([0.05, 0.12, 0.014], [-side * 0.985, 1.24, -0.031], use.plastic));
  for (const y of [0.72, 1.28, 1.82]) {
    const barrel = add(new CylinderGeometry(0.014, 0.014, 0.1, 12), use.steel);
    barrel.position.set(0, y, 0);
    add(laid(face, oblong(0.012, 0.13, y - 0.028, y + 0.028, 0.015), { rise: 0.008, soft: 0.1, rings: 1, paint: (a, v) => PAINT.doors(leaf, a, v) }), use.paint);
    for (const a of [0.065, 0.108]) add(laid(face, oblong(a - 0.007, a + 0.007, y - 0.007, y + 0.007, 0.0068), { rise: 0.0115, base: 0.007, soft: 0.4, rings: 1 }), use.steel);
  }
  if (side > 0) {
    // The one that opens first has the handle on it, and covers the join.
    add(laid(face, oblong(0.9, 1.035, 1.215, 1.315, 0.03), { rise: 0.0025, rings: 2 }), use.gap);
    add(along(face, line([0.915, 1.268], [1.02, 1.268], 6), 0.036, 0.022, { sides: 6 }), use.chrome);
    const lock = add(new CylinderGeometry(0.013, 0.013, 0.01, 16), use.chrome);
    lock.rotation.x = Math.PI / 2;
    lock.position.set(-side * 0.97, 1.165, 0.024);
    add(along(face, line([1.083, low + 0.03], [1.083, 2.12], 12), 0.022, 0.008), use.rubber);
  }
  const hung = new Group();
  hung.add(joined(made));
  hung.position.set(side * pin, 0, 0.036);
  return hung;
}

/** Round the back: the frame the doors shut on, the bumper, and the lights in it. */
function dressBack(still: Group, use: Finish): void {
  const add = onto(still);
  const { floor, high, wide } = VAN;
  const skin = beside(1);
  const frame = new Shape();
  const right: Flat[] = [];
  const eaves = edgeOf(0)[1];
  for (let i = 0; i <= 8; i++) right.push([skin(0, 0.33 + ((eaves - 0.33) * i) / 8).x - 0.003, 0.33 + ((eaves - 0.33) * i) / 8]);
  const reach = reachAt(0);
  for (let i = 1; i <= 14; i++) {
    const at = over(0, reach * (1 - i / 14));
    right.push([at.x * 0.997, at.y - 0.003]);
  }
  [...right, ...right.slice(0, -1).reverse().map(([x, y]): Flat => [-x, y])].forEach(([x, y], i) => (i ? frame.lineTo(x, y) : frame.moveTo(x, y)));
  const opening = new Path();
  oblong(-wide / 2 + 0.004, wide / 2 - 0.004, floor - 0.006, floor + high - 0.012, 0.03).forEach(([x, y], i) => (i ? opening.lineTo(x, y) : opening.moveTo(x, y)));
  frame.holes.push(opening);
  const geometry = new ExtrudeGeometry(frame, { depth: 0.045, bevelEnabled: false });
  geometry.translate(0, 0, -0.0452);
  const [p, uv] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  for (let i = 0; i < p.count; i++) uv.setXY(i, ...PAINT.beside(0.02 + Math.abs(p.getZ(i)), p.getY(i)));
  add(geometry, use.paint, true);
  for (const side of [-1, 1]) for (const y of [0.72, 1.28, 1.82]) still.add(box([0.07, 0.05, 0.012], [side * (wide / 2 + VAN.skin + 0.004), y, 0.012], use.steel));
  // A rubber for them to shut against.
  const face: Skin = (x, y) => new Vector3(x, y, 0);
  add(along(face, oblong(-wide / 2 - 0.012, wide / 2 + 0.012, floor - 0.018, floor + high + 0.006, 0.05), 0.014, 0.009, { closed: true }), use.rubber);

  const path: Flat[] = [[-1.055, -0.34], [-1.06, -0.2], [-1.06, -0.05]];
  for (let i = 1; i <= 6; i++) path.push([-0.99 - 0.07 * Math.cos((i / 6) * (Math.PI / 2)), -0.05 + 0.08 * Math.sin((i / 6) * (Math.PI / 2))]);
  path.push([-0.5, 0.034]);
  const round = [...path, ...path.slice().reverse().map(([x, z]): Flat => [-x, z])];
  add(swept(round, [[-0.05, 0.325], [0.045, 0.32], [0.07, 0.335], [0.078, 0.37], [0.078, 0.46], [0.07, 0.488], [0.045, 0.5], [-0.05, 0.5]]), use.plastic, true);
  // A tread to stand on.
  for (let i = 0; i < 4; i++) still.add(box([1.1, 0.005, 0.008], [0, 0.502, 0.03 + i * 0.017], use.rubber));
  const back = 0.034 + 0.078;
  for (const side of [-1, 1]) {
    const lens = (x: number, w: number, material: Material) => {
      const one = add(new RoundedBoxGeometry(w, 0.085, 0.026, 3, 0.01), material);
      one.position.set(side * x, 0.413, back + 0.004);
    };
    lens(0.9, 0.13, use.red);
    lens(0.787, 0.09, use.amber);
    lens(0.702, 0.074, use.white);
  }
  const plate = add(new PlaneGeometry(0.52, 0.112), use.plate);
  const spot = plate.geometry.getAttribute('uv');
  for (let i = 0; i < spot.count; i++) spot.setY(i, spot.getY(i) / 2);
  plate.position.set(0, 0.413, back + 0.0105);
  still.add(box([0.536, 0.128, 0.02], [0, 0.413, back], use.rubber));
  // Underneath.
  const pipe = add(new CylinderGeometry(0.024, 0.024, 0.9, 14, 1, true), use.steel);
  pipe.material = Object.assign(use.steel.clone(), { side: DoubleSide, color: new MeshStandardMaterial({ color: '#6b5f50' }).color });
  pipe.rotation.x = Math.PI / 2 - 0.03;
  pipe.position.set(-0.52, 0.265, -0.36);
}

export function buildVan(): Van {
  const root = new Group();
  const still = new Group();
  const { long, wide, floor, high, cab } = VAN;
  const use = finishes();
  // Its sides are thin, so shade starts from their outer faces, or the sun would creep in along the ribs.
  const lining = Object.assign(matt('#8f8a7c').clone(), { shadowSide: DoubleSide });
  const rib = gloss('#a39d8b');
  const ply = wood('pale');
  const half = wide / 2;
  const nose = -long;
  const top = floor + high;
  const body = buildBody();
  onto(still)(body.sides, use.paint, true);
  onto(still)(body.cab, use.paint, true);

  // The load space: boarded halfway up, with the ribs of it showing above, and rails to tie things to.
  for (const side of [-1, 1]) {
    still.add(
      box([0.012, 0.85, long - 0.04], [side * (half - 0.006), floor + 0.43, nose / 2], ply),
      box([0.02, high - 0.01, long - 0.05], [side * (half + 0.012), floor + high / 2 - 0.005, nose / 2 - 0.022], lining),
      box([0.016, 0.03, long - 0.06], [side * (half - 0.013), floor + 0.87, nose / 2 - 0.02], rib),
      box([0.014, 0.05, long - 0.06], [side * (half - 0.005), top - 0.035, nose / 2 - 0.02], rib),
    );
    for (let z = -0.35; z > nose; z -= 0.68) still.add(box([0.05, high - 0.94, 0.07], [side * (half - 0.024), floor + 0.885 + (high - 0.94) / 2, z], rib));
    // What shows along the top when the roof's off.
    const cap = box([0.082, 0.006, long - 0.05], [side * 1.029, 2.066, nose / 2 - 0.022], lining);
    cap.rotation.z = side * -1.08;
    still.add(cap);
  }
  still.add(
    box([wide, 0.05, long], [0, floor - 0.026, nose / 2], ply),
    box([1.66, 0.12, long], [0, floor - 0.112, nose / 2], use.under),
    box([wide - 0.006, high, 0.03], [0, floor + high / 2, nose + 0.014], lining),
    box([wide - 0.1, 0.85, 0.012], [0, floor + 0.43, nose + 0.036], ply),
    box([wide - 0.014, 0.008, 0.045], [0, floor + 0.0005, -0.0235], use.steel),
    // The chassis.
    box([1.3, 0.16, long + 1], [0, 0.28, nose / 2 - 0.5], use.under),
    box([1.5, 0.1, 0.12], [0, WHEEL.up, -WHEEL.at[0]], use.under),
  );
  // Battens across the floor, one every two squares, to judge by.
  for (let i = 1; i < 11; i += 2) still.add(box([wide - 0.03, 0.004, 0.006], [0, floor + 0.001, nose + i * VAN.square], matt('#6f5a3c')));

  for (const side of [-1, 1] as const) {
    dressSide(still, use, side);
    wheel(still, use, side, WHEEL.at[0], 1.052, floor);
    wheel(still, use, side, WHEEL.at[1], 1.018, 0);
  }
  dressFront(still, use);
  dressBack(still, use);
  cabin(still, use);
  const doors = ([-1, 1] as const).map((side) => backDoor(use, side));

  const roof = new Group();
  onto(roof)(body.lid, use.paint, true);
  roof.add(box([wide - 0.1, 0.012, long - 0.06], [0, top - 0.008, nose / 2], lining));
  for (let i = 1; i < 6; i++) roof.add(box([wide - 0.12, 0.03, 0.05], [0, top - 0.028, (nose * i) / 6], rib));

  const lid = joined(roof);
  const shell = joined(still);
  root.rotation.order = 'YXZ';
  const shade = shadeUnder(wide + VAN.skin * 2, long + cab);
  shade.position.z = -(long + cab) / 2;
  root.add(shell, lid, ...doors, shade);
  const bay = new Group();
  bay.position.set(0, floor + 0.001, nose / 2);
  bay.rotation.y = -Math.PI / 2;
  root.add(bay);
  const inside = buildCab(body, use.paint);
  inside.root.visible = false;
  root.add(inside.root);
  return {
    root,
    roof: lid,
    bay,
    cab: inside,
    swing: (open) => doors.forEach((leaf, i) => (leaf.rotation.y = (i ? 1 : -1) * open * Math.PI * 1.5)),
    seated: (sitting) => {
      for (const part of [shell, bay, shade, ...doors]) part.visible = !sitting;
      inside.root.visible = sitting;
    },
  };
}

/** The dark there always is underneath, sun or no sun. Without it, it looks as if it's floating. */
function shadeUnder(wide: number, long: number): Mesh {
  const [cols, rows, spill] = [48, 96, 0.5];
  const data = new Uint8Array(cols * rows * 4);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const out = (at: number, count: number, size: number) => Math.max((Math.abs((at + 0.5) / count - 0.5) * (size + spill * 2) - size / 2 + 0.22) / (spill + 0.22), 0);
      const away = Math.min(Math.hypot(out(i, cols, wide), out(j, rows, long)), 1);
      data[(j * cols + i) * 4 + 3] = 150 * (1 - away) ** 1.6;
    }
  }
  const map = new DataTexture(data, cols, rows);
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  const made = new Mesh(new PlaneGeometry(wide + spill * 2, long + spill * 2), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  made.rotation.x = -Math.PI / 2;
  made.position.y = 0.012;
  return made;
}
