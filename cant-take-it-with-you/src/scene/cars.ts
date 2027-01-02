/**
 * The cars people left behind: everything on and in the shapes from `carbody.ts`, painted by `art/carpaint.ts`. Built like the van, with its back
 * edge at z = 0, facing +z, on a road at y = 0. Each kind is made once. The lid of the boot isn't here: that's `carBoot` in `units.ts`, since it opens.
 */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, type Material, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { weathered } from '../art/build';
import { carSheet, lampAt, paintingOf, plateAt } from '../art/carpaint';
import { dustyScreen, type LampKind } from '../art/livery';
import { type CarPaint, CARS, carOf, type CarStyle, type Lump } from '../house/plan';
import { makeRng } from '../rng';
import { carShape, carSkin, type CarShape, type CarSkin, SILL, TYRE } from './carbody';
import { along, type Flat, grid, laid, line, mix, oblong, shaded, shadeUnder, type Skin, swept } from './coachwork';
import { coloured, joined, matt } from './kit';

/** A few summers old, before this one. */
export const PAINTS: Readonly<Record<CarPaint, string>> = { red: '#8e3128', blue: '#44617f', white: '#dad6ca', green: '#3f5c49', sand: '#b8a176', brown: '#6d4c37', grey: '#82878a' };

const made = new Map<string, MeshStandardMaterial>();
function finish(name: string, make: () => MeshStandardMaterial): MeshStandardMaterial {
  const known = made.get(name) ?? make();
  made.set(name, known);
  return known;
}
/** The paintwork of every car of one kind, whatever colour it is, or in one colour for a piece that moves by itself. */
export const paintFor = (style: CarStyle, colour?: CarPaint): MeshStandardMaterial =>
  finish(`${style}/${colour ?? ''}`, () => weathered(new MeshStandardMaterial({ map: carSheet(style), roughness: 0.42, alphaTest: 0.5, side: DoubleSide, shadowSide: DoubleSide, ...(colour ? { color: PAINTS[colour] } : { vertexColors: true }) }), 0.75));
/** Bumpers, rubber, hubcaps and the like. Each has its colour on it, so that they're all drawn together. */
const trim = () => finish('trim', () => weathered(new MeshStandardMaterial({ roughness: 0.6, vertexColors: true }), 0.6));
const bright = () => finish('bright', () => weathered(new MeshStandardMaterial({ color: '#b9b7ab', roughness: 0.26, metalness: 0.85 }), 1));
export const tinted = () => finish('glass', () => weathered(new MeshStandardMaterial({ color: '#1d2524', roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, side: DoubleSide, forceSinglePass: true }), 1.6));
const screenGlass = () => finish('screen', () => weathered(new MeshStandardMaterial({ map: dustyScreen(), roughness: 0.08, transparent: true, depthWrite: false }), 1.4));

const COLOURS = { plastic: '#37352f', rubber: '#1d1c19', steel: '#8e8b80', cap: '#a9a69b', gap: '#14120f', soot: '#4a4238' } as const;
type Trim = keyof typeof COLOURS;
type Use = Trim | 'chrome' | 'glass' | 'paint' | 'white' | Material;

const skins = new Map<CarStyle, CarSkin>();
export function skinOf(style: CarStyle): CarSkin {
  const skin = skins.get(style) ?? carSkin(carShape(style), paintingOf(carShape(style)));
  skins.set(style, skin);
  return skin;
}

/** What one is made of: the paintwork, to be given its colour, the lamps and plates that share its picture, and everything else. */
class Dressing {
  readonly painted = new Group();
  readonly plain = new Group();
  readonly rest = new Group();
  constructor(readonly shape: CarShape) {}

  add(geometry: BufferGeometry, use: Use, casts = false): Mesh {
    const { style } = this.shape;
    const into = use === 'paint' ? this.painted : use === 'white' ? this.plain : this.rest;
    const colour = typeof use === 'string' && use in COLOURS ? COLOURS[use as Trim] : null;
    const material = typeof use !== 'string' ? use : colour ? trim() : use === 'chrome' ? bright() : use === 'glass' ? tinted() : paintFor(style);
    if (colour) coloured(geometry, new Color(colour));
    if (use === 'white') coloured(geometry, new Color('#ffffff'));
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  }

  box(size: readonly [number, number, number], [x, y, f]: readonly [number, number, number], use: Use, turn = 0): void {
    const mesh = this.add(new BoxGeometry(...size), use);
    mesh.position.set(x, y, -f);
    mesh.rotation.x = turn;
  }

  soft(size: readonly [number, number, number], round: number, [x, y, f]: readonly [number, number, number], use: Use, turn = 0): void {
    const mesh = this.add(new RoundedBoxGeometry(...size, 2, round), use);
    mesh.position.set(x, y, -f);
    mesh.rotation.x = turn;
  }

  /** A lamp on a skin, turned the way it's seen. `flip` is for one that's measured downwards. */
  lamp(skin: Skin, kind: LampKind, [u0, u1, v0, v1]: readonly [number, number, number, number], { rise = 0.012, soft = 0.1, round = 0.018, onSide = false } = {}): void {
    const paint = (u: number, v: number): Flat => (onSide ? lampAt(kind, (u - u0) / (u1 - u0), (v - v0) / (v1 - v0)) : lampAt(kind, (v - v0) / (v1 - v0), (u - u0) / (u1 - u0)));
    this.add(laid(skin, oblong(u0, u1, v0, v1, round), { rise, soft, base: 0.002, rings: 2, paint }), 'white');
  }
}

/** From here to the outside is a bumper's worth. */
export const BUMPER = 0.055;
const BUMPERS: readonly Flat[] = [[-0.03, 0.335], [0.026, 0.33], [0.046, 0.345], [0.052, 0.395], [0.052, 0.428], [0.041, 0.436], [0.041, 0.452], [0.052, 0.46], [0.052, 0.51], [0.044, 0.532], [0.02, 0.543], [-0.03, 0.543]];

function dressSide(to: Dressing, side: -1 | 1): void {
  const { shape } = to;
  const { style, wheels, long, round, edgeAt, doors, sides } = shape;
  const skin = shape.beside(side);
  const sheet = paintingOf(shape);
  for (const door of doors) to.add(along(skin, door, 0.0075, 0, { closed: true, most: 0.2, lift: 0.0034 }), 'gap');
  for (const window of sides) {
    to.add(laid(skin, window, { rise: -0.006, rings: 1 }), 'glass');
    to.add(along(skin, window, 0.024, 0.006, { closed: true, most: 0.25 }), 'rubber');
  }
  // Handles, each in a scoop.
  for (const door of doors) {
    const back = Math.min(...door.filter(([, y]) => Math.abs(y - 0.8) < 0.14).map(([f]) => f), ...door.filter(([, y]) => y > 0.88).map(([f]) => f)) + 0.055;
    to.add(laid(skin, oblong(back, back + 0.15, 0.775, 0.825, 0.018), { rise: 0.0022, rings: 2 }), 'gap');
    to.add(along(skin, line([back + 0.01, 0.809], [back + 0.14, 0.809], 5), 0.021, 0.013), style === 'saloon' ? 'chrome' : 'plastic');
  }
  // A strip along the side for other people's doors to hit.
  const [rear, front] = wheels;
  const clear = TYRE.arch + 0.035;
  const [b0, b1] = [Math.min(...doors[0]!.map(([f]) => f)), Math.max(...doors[0]!.map(([f]) => f))];
  for (const [a, b] of [[rear + clear, b0 - 0.012], [b0 + 0.012, b1 - 0.012], [b1 + 0.012, front - clear]] as const) {
    if (b - a > 0.05) to.add(along(skin, line([a, 0.522], [b, 0.522], Math.ceil((b - a) / 0.16)), 0.044, 0.011, { sides: 6 }), 'plastic');
  }
  // The gutter, from over the back window to the foot of the windscreen.
  const gutter: Flat[] = [];
  for (let s = round.hind - 0.3; s < round.foot - 0.06; s += s < round.hind + 0.1 || s > round.head - 0.15 ? 0.06 : 0.24) {
    const { f, y } = edgeAt(s);
    gutter.push([f, y - 0.004]);
  }
  to.add(along(skin, gutter, 0.014, 0.007), 'rubber');
  // A lip rolled round each arch, and the dark inside it.
  const low = Math.asin((SILL - TYRE.up) / TYRE.arch);
  for (const at of wheels) {
    const arc = (r: number): Flat[] => Array.from({ length: 19 }, (_, i) => mix(low, Math.PI - low, i / 18)).map((way) => [at - Math.cos(way) * r, TYRE.up + Math.sin(way) * r]);
    to.add(along(skin, arc(TYRE.arch + 0.007), 0.026, 0.011, { paint: sheet.beside }), 'paint');
    const deep = 0.5;
    const rows = arc(TYRE.arch - 0.001).map(([f, y]) => {
      const edge = skin(f, y);
      return [edge.clone().setX(edge.x - side * 0.002), edge.clone().setX(side * deep)];
    });
    to.add(shaded([grid(rows, rows.map((row) => row.map((): Flat => [0, 0])), side < 0)])[0]!, dark());
    const wall = new PlaneGeometry(TYRE.arch * 2, TYRE.arch + 0.06);
    wall.rotateY((side * Math.PI) / 2);
    wall.translate(side * deep, (TYRE.up + TYRE.arch + SILL) / 2, -at);
    to.add(wall, dark());
  }
  to.lamp(skin, 'amber', [front - 0.44, front - 0.385, 0.735, 0.762], { rise: 0.009, soft: 0.3, round: 0.009, onSide: true });
  if (side > 0) {
    to.add(along(skin, oblong(rear - 0.1, rear + 0.05, 0.69, 0.83, 0.024), 0.006, 0, { closed: true }), 'gap');
    to.add(laid(skin, oblong(rear - 0.088, rear - 0.07, 0.75, 0.772, 0.006), { rise: 0.005, soft: 0.3, rings: 1 }), 'plastic');
  }
  // The mirror, in the corner of the front window.
  const corner = sides.at(-1)!.reduce((best, each) => (each[1] < 0.95 && each[0] > best[0] ? each : best));
  const out = skin(corner[0], 0.95).x;
  const at = corner[0] - 0.02;
  const mirror = to.add(new RoundedBoxGeometry(0.155, 0.105, 0.075, 3, 0.026), 'plastic', true);
  mirror.position.set(out + side * 0.11, 0.972, -at);
  mirror.rotation.y = side * 0.2;
  const face = to.add(new ShapeGeometry(new Shape(oblong(-0.061, 0.061, -0.036, 0.036, 0.02).map(([u, v]) => new Vector2(u, v)))), 'chrome');
  face.position.set(out + side * 0.102, 0.972, -at + 0.0385);
  face.rotation.y = side * 0.2;
  const arm = to.add(new RoundedBoxGeometry(0.07, 0.04, 0.05, 2, 0.015), 'plastic');
  arm.position.set(out + side * 0.02, 0.935, -at - 0.004);
  // Underneath, between the wheels.
  to.box([0.03, 0.05, front - rear - TYRE.arch * 2 - 0.02], [side * 0.79, 0.205, (rear + front) / 2], dark());
  if (long > 4) to.box([0.13, 0.15, 0.006], [side * 0.735, 0.235, rear - TYRE.arch - 0.01], 'rubber');
}
const dark = () => matt('#16140f');

function dressFront(to: Dressing): void {
  const { shape } = to;
  const { style, round, over, edgeAt, frontAt, screen } = shape;
  const { foot, lip } = round;
  const us = screen.map(([s]) => s);
  const [s0, s1] = [Math.min(...us), Math.max(...us)];
  to.add(laid(over, screen, { rise: -0.006, rings: 6, paint: (s, a) => [(a + 0.69) / 1.38, 1 - (s - s0) / (s1 - s0)] }), screenGlass());
  to.add(along(over, screen, 0.032, 0.008, { closed: true }), 'rubber');
  // Wipers, parked, where the clean arcs are drawn from.
  for (const a of [-0.33, 0.16]) {
    to.add(along(over, line([foot + 0.004, a], [foot - 0.055, a + 0.25], 4), 0.014, 0.014), 'rubber');
    to.add(along(over, line([foot - 0.045, a + 0.04], [foot - 0.06, a + 0.46], 6), 0.01, 0.012), 'rubber');
  }
  for (let i = 0; i < 3; i++) to.add(along(over, line([foot + 0.04 + i * 0.013, -0.5], [foot + 0.04 + i * 0.013, 0.5], 8), 0.0065, 0), 'gap');
  const wide = (s: number) => edgeAt(s).flat - 0.016;
  const [b0, b1] = [foot + 0.016, lip - 0.02];
  const edge = Array.from({ length: 9 }, (_, i) => mix(b0, b1, i / 8));
  to.add(along(over, [...edge.map((s): Flat => [s, -wide(s)]), ...edge.slice().reverse().map((s): Flat => [s, wide(s)])], 0.0065, 0, { closed: true, most: 0.08, lift: 0.002 }), 'gap');
  // The grille and the lamps, in one black band.
  const [top, low] = [frontAt(0.697), frontAt(0.566)];
  to.add(laid(over, oblong(top, low, -0.66, 0.66, 0.02), { rise: 0.005, rings: 6 }), 'plastic');
  const inner = style === 'hatch' ? 0.405 : 0.36;
  for (let i = 0; i < (style === 'hatch' ? 3 : 4); i++) {
    const s = mix(top, low, (i + 0.7) / (style === 'hatch' ? 3.4 : 4.4));
    to.add(along(over, line([s, -inner + 0.03], [s, inner - 0.03], 10), 0.014, 0.014), style === 'saloon' ? 'steel' : 'plastic');
  }
  if (style === 'saloon') to.add(along(over, oblong(top, low, -inner + 0.014, inner - 0.014, 0.012), 0.013, 0.014, { closed: true }), 'chrome');
  to.add(laid(over, oblong(mix(top, low, 0.34), mix(top, low, 0.66), -0.05, 0.05, 0.02), { rise: 0.021, base: 0.003, soft: 0.14, rings: 2 }), 'chrome');
  for (const side of [-1, 1]) {
    const across = (from: number, to_: number) => (side < 0 ? ([-to_, -from] as const) : ([from, to_] as const));
    const lamp = [top + 0.006, low - 0.006, ...across(inner, 0.645)] as const;
    to.lamp(over, 'head', lamp, { rise: 0.02, soft: 0.08, round: style === 'hatch' ? 0.03 : 0.016 });
    to.add(along(over, oblong(...lamp, style === 'hatch' ? 0.03 : 0.016), 0.012, 0.01, { closed: true }), style === 'saloon' ? 'chrome' : 'plastic');
    to.lamp(over, 'amber', [top + 0.006, low - 0.006, ...across(0.662, 0.775)], { rise: 0.013 });
  }
  const s = frontAt(0.45);
  const first = shape.wheels[1] + TYRE.arch + 0.03;
  to.add(swept(bumper(shape, s, first), BUMPERS), 'plastic', true);
  plate(to, 'front', over(s, 0).z - BUMPER - 0.004, 0.425);
  // What air gets in underneath.
  to.add(laid(over, oblong(frontAt(0.315), frontAt(0.255), -0.42, 0.42, 0.02), { rise: 0.003, rings: 3 }), 'gap');
}

/** Right round one end, from one wheel to the other. */
function bumper({ over, beside, reachAt, edgeAt }: CarShape, s: number, first: number): Flat[] {
  const reach = reachAt(s);
  const corner = edgeAt(s).f;
  const point = (p: Vector3): Flat => [p.x, p.z];
  const path: Flat[] = [];
  for (let i = 0; i < 3; i++) path.push(point(beside(1)(mix(first, corner, i / 3), 0.45)));
  for (let i = 0; i <= 22; i++) {
    // Close together round the corners.
    const t = 1 - i / 11;
    path.push(point(over(s, Math.sign(t) * reach * (1 - (1 - Math.abs(t)) ** 1.5))));
  }
  for (let i = 2; i >= 0; i--) path.push(point(beside(-1)(mix(first, corner, i / 3), 0.45)));
  // Outwards is to the left of the way it goes.
  return first > corner ? path.reverse() : path.slice();
}

function plate(to: Dressing, end: 'front' | 'back', z: number, y: number): void {
  const way = end === 'front' ? -1 : 1;
  const plain = new PlaneGeometry(0.46, 0.105);
  // Either of its numbers, by which car it is. See `dressed`.
  const uv = plain.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ...plateAt(0, end, uv.getX(i), uv.getY(i)));
  if (way < 0) plain.rotateY(Math.PI);
  plain.translate(0, y, z + way * 0.0085);
  to.add(plain, 'white').userData.plate = true;
  to.box([0.476, 0.121, 0.012], [0, y, -z], 'rubber');
}

function dressBack(to: Dressing): void {
  const { shape } = to;
  const { style, lid, backAt, over, rear, wheels, long } = shape;
  const glazed = lid.glazed;
  if (!glazed) {
    to.add(laid(over, rear, { rise: -0.006, rings: 5 }), 'glass');
    to.add(along(over, rear, 0.03, 0.008, { closed: true }), 'rubber');
    for (let i = 1; i < 6; i++) {
      const s = mix(Math.min(...rear.map(([v]) => v)), Math.max(...rear.map(([v]) => v)), i / 6);
      to.add(along(over, line([s, -0.5], [s, 0.5], 6), 0.003, 0, { lift: -0.004 }), 'soot');
    }
  }
  const { join, lip } = skinOf(style);
  to.add(lip.clone(), 'rubber');
  to.add(along(over, join, 0.008, 0, { closed: true, most: 0.3 }), 'gap');
  const [low, high] = [backAt(0.588), backAt(glazed ? 0.752 : 0.768)];
  for (const side of [-1, 1]) {
    const lens = (kind: LampKind, from: number, upTo: number) => to.lamp(over, kind, [low, high, ...(side < 0 ? ([-upTo, -from] as const) : ([from, upTo] as const))], { rise: 0.014, round: 0.01 });
    const edges = glazed ? ([0.577, 0.625, 0.71, 0.8] as const) : ([0.37, 0.445, 0.62, 0.8] as const);
    lens('white', edges[0], edges[1]);
    lens('red', edges[1] + 0.003, edges[2]);
    lens('amber', edges[2] + 0.003, edges[3]);
  }
  const s = backAt(0.45);
  to.add(swept(bumper(shape, s, wheels[0] - TYRE.arch - 0.03), BUMPERS), 'plastic', true);
  if (glazed) plate(to, 'back', over(s, 0).z + BUMPER + 0.004, 0.425);
  else {
    plate(to, 'back', over(backAt(0.68), 0).z + 0.009, 0.68);
    to.add(along(over, line([backAt(0.768), -0.36], [backAt(0.768), 0.36], 10), 0.018, 0.01), 'chrome');
  }
  const pipe = new CylinderGeometry(0.021, 0.021, 0.5, 12, 1, true);
  const [inside, outside] = [pipe, new CylinderGeometry(0.018, 0.018, 0.49, 12, 1, true).scale(-1, 1, 1)];
  for (const [each, use] of [[inside, 'soot'], [outside, 'gap']] as const) {
    each.rotateX(Math.PI / 2 - 0.04);
    each.translate(-0.45, 0.235, -0.2);
    to.add(each, use);
  }
  // Underneath, so you can't see daylight through it.
  to.box([1.06, 0.1, long - 0.3], [0, 0.245, long / 2], dark());
  for (const at of wheels) to.box([1.2, 0.06, 0.09], [0, TYRE.up, at], dark());
}

/** One wheel. One that's gone down sits on its rim, with its sides spread. */
function wheel(to: Dressing, side: -1 | 1, at: number, flat: boolean): void {
  const out = Math.abs(to.shape.beside(side)(at, 0.64).x) - 0.022;
  const up = TYRE.up - (flat ? 0.042 : 0.004);
  const turned = (points: readonly Flat[], use: Use, casts: boolean, around: number) => {
    const geometry = new LatheGeometry(points.map(([r, h]) => new Vector2(r, h)), around);
    geometry.rotateZ(-Math.PI / 2);
    if (side < 0) geometry.rotateY(Math.PI);
    geometry.translate(side * out, up, -at);
    return to.add(geometry, use, casts);
  };
  const tread: Flat[] = [-0.06, -0.105].flatMap((h) => [[0.285, h + 0.005], [0.277, h + 0.002], [0.277, h - 0.002], [0.285, h - 0.005]] as Flat[]);
  const tyre = turned(([[0.16, -0.02], [0.178, -0.004], [0.2, 0.002], [0.232, 0.004], [0.262, -0.003], [0.279, -0.016], [0.285, -0.03], ...tread, [0.285, -0.135], [0.268, -0.158], [0.16, -0.16]] as Flat[]).slice().reverse(), 'rubber', true, 26).geometry;
  const p = tyre.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    // It sits on the road, with the weight of the car on it.
    const sat = Math.max(0.006 - p.getY(i), 0);
    const spread = Math.max((flat ? 0.1 : 0.03) - p.getY(i), 0) * (flat ? 0.32 : 0.25);
    const mid = side * (out - 0.08);
    p.setX(i, p.getX(i) + Math.sign(p.getX(i) - mid) * spread);
    if (sat) p.setY(i, 0.006 - sat * 0.06);
  }
  tyre.computeVertexNormals();
  const { style } = to.shape;
  const cap: readonly Flat[] = style === 'hatch'
    ? [[0.176, -0.012], [0.176, 0.001], [0.169, 0.004], [0.16, -0.004], [0.148, -0.022], [0.128, -0.03], [0.1, -0.022], [0.082, -0.01], [0.06, -0.008], [0.052, 0.002], [0, 0.005]]
    : [[0.178, -0.012], [0.178, 0.003], [0.17, 0.008], [0.158, 0.005], [0.135, 0.008], [0.1, 0.016], [0.064, 0.019], [0.056, 0.014], [0.05, 0.02], [0, 0.023]];
  turned(cap, style === 'hatch' ? 'steel' : 'cap', false, 24);
  const holes = style === 'hatch' ? 8 : 12;
  for (let i = 0; i < holes; i++) {
    const way = (i / holes) * Math.PI * 2 + at;
    const hole = new PlaneGeometry(style === 'hatch' ? 0.026 : 0.036, style === 'hatch' ? 0.034 : 0.013);
    hole.rotateZ(way);
    hole.rotateY((side * Math.PI) / 2);
    const r = style === 'hatch' ? 0.128 : 0.142;
    hole.translate(side * (out + (style === 'hatch' ? -0.028 : 0.0095)), up + Math.sin(way) * r, -at - side * Math.cos(way) * r);
    to.add(hole, 'gap');
  }
}

const CLOTH: Readonly<Record<CarStyle, string>> = { hatch: '#56524a', saloon: '#6a5844', estate: '#4a5660' };

/** What you can make out through the glass, and the back of it with the boot open. */
function inside(to: Dressing): void {
  const { shape } = to;
  const { style, edgeAt, round, lid, boot, pillars } = shape;
  const cloth = matt(CLOTH[style]);
  const grey = matt('#35322c');
  const carpet = matt('#2f2c27');
  const foot = edgeAt(round.foot).f;
  const seat = pillars - 0.02;
  const bench = boot.deep + 0.07;
  // Nothing wider than this goes as low as the back wheels, or it would come through into the arches.
  const [between, over, past] = [0.985, TYRE.up + TYRE.arch + 0.015, shape.wheels[0] + TYRE.arch + 0.01];
  to.box([between, 0.02, past - boot.deep], [0, 0.31, (past + boot.deep) / 2], carpet);
  to.box([1.4, 0.02, foot - past], [0, 0.31, (foot + past) / 2], carpet);
  for (const side of [-1, 1]) {
    to.soft([0.48, 0.15, 0.46], 0.05, [side * 0.35, 0.53, seat + 0.27], cloth);
    to.soft([0.47, 0.6, 0.12], 0.05, [side * 0.35, 0.85, seat], cloth, 0.18);
    to.soft([0.25, 0.15, 0.08], 0.035, [side * 0.35, 1.19, seat - 0.085], cloth, 0.12);
    // The inside of the doors, which would otherwise be the colour of the outside.
    to.box([0.02, 0.5, foot - 0.12 - past], [side * 0.772, 0.63, (foot - 0.12 + past) / 2], grey);
    to.box([0.02, 0.88 - over, past - boot.deep - 0.04], [side * 0.772, (0.88 + over) / 2, (past + boot.deep + 0.04) / 2], grey);
  }
  to.soft([between, 0.16, 0.42], 0.05, [0, 0.51, bench + 0.29], cloth);
  to.soft([1.3, 1.08 - over, 0.12], 0.05, [0, (1.08 + over) / 2, bench], cloth, 0.16);
  to.soft([1.42, 0.26, 0.36], 0.05, [0, 0.74, foot - 0.2], grey);
  const rim = to.add(new TorusGeometry(0.175, 0.012, 6, 20), 'rubber');
  rim.position.set(0.35, 0.9, -(foot - 0.46));
  rim.rotation.x = -0.62;
  for (const way of [-0.5, 0.5]) {
    const spoke = to.add(new BoxGeometry(0.34, 0.03, 0.012), 'rubber');
    spoke.position.copy(rim.position);
    spoke.rotation.set(-0.62, 0, way);
  }

  // The boot: a floor, a box over each wheel, and something to shut it in at the back and the sides.
  const { floor, deep } = boot;
  const wall = lid.glazed ? 0.86 : 0.8;
  const [edge, arch] = [0.025, shape.wheels[0] - TYRE.arch - 0.01];
  const top = Math.max(floor + 0.155, over);
  to.box([1.5, 0.02, arch - edge], [0, floor - 0.0145, (arch + edge) / 2], carpet);
  to.box([between, 0.02, deep - arch], [0, floor - 0.0145, (deep + arch) / 2], carpet);
  to.box([between, over - floor, 0.02], [0, (over + floor) / 2, deep - 0.02], carpet);
  to.box([1.42, 0.87 - over, 0.02], [0, (0.87 + over) / 2, deep - 0.02], carpet);
  to.box([1.3, lid.up - 0.03 - floor, 0.02], [0, (lid.up - 0.03 + floor) / 2, 0.052], carpet);
  for (const side of [-1, 1]) {
    to.box([0.4, 0.02, deep - 0.19], [side * 0.52, top - 0.01, deep / 2 + 0.065], grey);
    to.box([0.02, top - floor, deep - 0.19], [side * 0.33, (top + floor) / 2 - 0.001, deep / 2 + 0.065], grey);
    to.box([0.4, top - floor - 0.01, 0.02], [side * 0.52, (top + floor) / 2 - 0.004, 0.17], grey);
    to.box([0.02, wall - over, deep - 0.12], [side * 0.73, (wall + over) / 2, deep / 2 + 0.05], grey);
    to.box([0.02, over - floor, arch - 0.11], [side * 0.73, (over + floor) / 2, (arch + 0.11) / 2], grey);
    to.box([0.15, 0.755 - floor, 0.02], [side * 0.655, (0.755 + floor) / 2, 0.075], grey);
  }
  if (!lid.glazed) {
    // The shelf under the back window, and the roof of the boot under that.
    const [a, b] = [edgeAt(round.tail).f - 0.02, edgeAt(round.hind).f + 0.02];
    to.box([1.4, 0.02, b - a + 0.06], [0, 0.868, (a + b) / 2 + 0.01], grey);
    to.soft([0.3, 0.07, 0.12], 0.03, [-0.4, 0.9, (a + b) / 2], grey);
  }
}

type Made = { readonly painted: readonly Mesh[]; readonly others: readonly Mesh[] };
const dressed = new Map<string, Made>();
/** One kind, all but its colour, with whichever of its tyres have gone down and one of its two numbers. */
function carcass(style: CarStyle, down: number, number: 0 | 1): Made {
  const key = `${style}/${down}/${number}`;
  const known = dressed.get(key);
  if (known) return known;
  const shape = carShape(style);
  const to = new Dressing(shape);
  to.add(skinOf(style).body.clone(), 'paint', true);
  for (const side of [-1, 1] as const) {
    dressSide(to, side);
    shape.wheels.forEach((at, i) => wheel(to, side, at, (i * 2 + Number(side > 0)) === down || (i * 2 + Number(side > 0)) === (down * 3 + 2) % 7));
  }
  dressFront(to);
  dressBack(to);
  inside(to);
  if (number) {
    to.plain.children.filter(({ userData }) => userData.plate).forEach((mesh) => {
      const uv = (mesh as Mesh).geometry.getAttribute('uv');
      const along_ = plateAt(1, 'front', 0, 0)[0] - plateAt(0, 'front', 0, 0)[0];
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + along_);
    });
  }
  const pieces = (group: Group) => joined(group).children as Mesh[];
  const all = { painted: pieces(to.painted), others: [...pieces(to.plain), ...pieces(to.rest)] };
  dressed.set(key, all);
  return all;
}

/** Once they've been left behind. There are two dozen ways one can be, and no street has more than a few. */
export const forgetCars = (): void => dressed.clear();

/** What's dark underneath them, which is much the same for all three. */
let under: Mesh | null = null;

/** One of them, where it was left. */
export function drawCar(lump: Lump, road: number): Group {
  const { style, paint, x, z, yaw } = carOf(lump);
  const rng = makeRng(lump.seed + 977);
  const { painted, others } = carcass(style, Math.floor(rng() * 4), rng() < 0.5 ? 0 : 1);
  const group = new Group();
  for (const mesh of painted) {
    // Everything about the shape is shared, and only the colour's its own.
    const own = new BufferGeometry();
    for (const name of Object.keys(mesh.geometry.attributes)) own.setAttribute(name, mesh.geometry.getAttribute(name) as BufferAttribute);
    own.setIndex(mesh.geometry.index);
    coloured(own, new Color(PAINTS[paint]));
    const one = new Mesh(own, mesh.material);
    one.castShadow = one.receiveShadow = true;
    group.add(one);
  }
  for (const mesh of others) group.add(mesh.clone());
  const { long } = CARS[style];
  const shade = (under ??= shadeUnder(1.68, CARS.saloon.long)).clone();
  shade.position.z = -long / 2;
  shade.scale.y = long / CARS.saloon.long;
  group.add(shade);
  group.position.set(x, road, z);
  group.rotation.y = yaw;
  return group;
}
