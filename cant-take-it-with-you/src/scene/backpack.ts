/** The backpack, unzipped and lying open on its back: a school one, with a suede bottom. Its squares are stitched into the lining, and it's the shape they are. */
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { Parts, shiny } from '../art/build';
import { type Ctx, once, paint, single, speckle, tiled } from '../art/paint';
import { rowOf } from '../items/packing';
import { makeRng } from '../rng';
import { DRAWER, GRIDS } from '../tuning';

const GRID = GRIDS.backpack;
const { cols, rows } = GRID;
const S = DRAWER.square;
export const BACKPACK = { width: cols * S, length: rows * S, depth: 0.085 };
/** How far the lining goes past the squares, for the top, which is rounded. */
const SPARE = 0.06;
/** The top's half an ellipse, which takes in the corners of the narrower row: its middle is this far down, and it's this big. All in metres. */
const DOME = { down: 1.35 * S, wide: BACKPACK.width / 2 + 0.0072, tall: 1.775 * S };
/** The roll of cloth round the outside: how far out, and how thick. */
const ROLL = { out: 0.019, thick: 0.015 };
/** How far the outside of the bag is from its squares, at the top and everywhere else. */
export const BAG_TOP = DOME.tall - DOME.down + ROLL.out + ROLL.thick;
/** How far down it the suede starts. */
const SUEDE = BACKPACK.length / 2 - S * 1.5;

/** Its outline, this far outside the squares and at this height. Every one of them has as many points, in the same order, going clockwise. */
function loop(out: number, y: number): Vector3[] {
  const points: Vector3[] = [];
  const [half, end] = [DOME.wide + out, BACKPACK.length / 2 + 0.0072 + out];
  const middle = -BACKPACK.length / 2 + DOME.down;
  for (let k = 0; k <= 32; k++) {
    const angle = (k / 32) * Math.PI;
    points.push(new Vector3(-Math.cos(angle) * half, y, middle - Math.sin(angle) * (DOME.tall + out)));
  }
  // Down the side, and round the corner that's been cut off.
  const slope = out * (1 - Math.SQRT1_2) * 2 * Math.SQRT1_2;
  const [from, to] = rowOf(GRID, rows - 1);
  const cut = (Math.min(from, cols - to) || 0.3) * S + slope;
  const side: [x: number, z: number][] = [];
  for (let k = 1; k <= 8; k++) side.push([half, middle + ((end - cut * 1.25 - middle) * k) / 8]);
  const bend = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number) => {
    for (let k = 1; k <= 7; k++) {
      const t = k / 7;
      side.push([(1 - t) ** 2 * ax + 2 * t * (1 - t) * bx + t * t * cx, (1 - t) ** 2 * az + 2 * t * (1 - t) * bz + t * t * cz]);
    }
  };
  bend(half, end - cut * 1.25, half, end - cut, half - cut * 0.18, end - cut * 0.82);
  bend(half - cut * 0.82, end - cut * 0.18, half - cut, end, half - cut * 1.25, end);
  for (const [x, z] of side) points.push(new Vector3(x, y, z));
  for (let k = 1; k < 8; k++) points.push(new Vector3((half - cut * 1.25) * (1 - k / 4), y, end));
  for (const [x, z] of side.reverse()) points.push(new Vector3(-x, y, z));
  return points;
}

/** Every square's edges, and which of them have another square on the other side. */
function seams(draw: (x0: number, y0: number, x1: number, y1: number, inner: boolean) => void): void {
  const has = (col: number, row: number) => row >= 0 && row < rows && col >= rowOf(GRID, row)[0] && col < rowOf(GRID, row)[1];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!has(col, row)) continue;
      draw(col + 1, row, col + 1, row + 1, has(col + 1, row));
      draw(col, row + 1, col + 1, row + 1, has(col, row + 1));
      if (!has(col - 1, row)) draw(col, row, col, row + 1, false);
      if (!has(col, row - 1)) draw(col, row, col + 1, row, false);
    }
  }
}

const weave = (ctx: Ctx, seed: number) => {
  const rng = makeRng(seed);
  const { width, height } = ctx.canvas;
  for (let y = 0; y < height; y += 4) {
    ctx.fillStyle = `rgba(38,32,22,${0.05 + rng() * 0.07})`;
    ctx.fillRect(0, y, width, 2);
  }
  for (let x = 0; x < width; x += 4) {
    ctx.fillStyle = `rgba(236,226,198,${0.02 + rng() * 0.05})`;
    ctx.fillRect(x, 0, 2, height);
  }
  speckle(ctx, rng, 9000, 0.08);
};

function lining() {
  const px = 124 / S;
  const [wide, tall] = [BACKPACK.width + SPARE * 2, BACKPACK.length + SPARE * 2];
  return single(
    paint(Math.round(wide * px), Math.round(tall * px), (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = '#6d654e';
      ctx.fillRect(0, 0, width, height);
      const at = (squares: number) => (SPARE + squares * S) * px;
      // The squares are on a lighter piece, sewn in.
      ctx.fillStyle = '#8f866c';
      for (let row = 0; row < rows; row++) {
        const [from, to] = rowOf(GRID, row);
        ctx.fillRect(at(from), at(row), (to - from) * S * px, S * px + 1);
      }
      weave(ctx, 173);
      const line = (x0: number, y0: number, x1: number, y1: number, inner: boolean) => {
        ctx.setLineDash([]);
        ctx.strokeStyle = inner ? 'rgba(34,28,18,0.42)' : 'rgba(34,28,18,0.6)';
        ctx.lineWidth = inner ? 7 : 9;
        ctx.beginPath();
        ctx.moveTo(at(x0), at(y0));
        ctx.lineTo(at(x1), at(y1));
        ctx.stroke();
        ctx.setLineDash([9, 6]);
        ctx.strokeStyle = inner ? 'rgba(222,208,168,0.75)' : 'rgba(232,216,172,0.9)';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      };
      ctx.lineCap = 'butt';
      seams(line);
    }),
  );
}

function canvasCloth() {
  const rng = makeRng(179);
  return tiled(
    paint(256, 256, (ctx) => {
      ctx.fillStyle = '#b9b9ae';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        for (let x = 0; x < 256; x += 4) {
          ctx.fillStyle = (x + y) % 8 ? `rgba(40,38,30,${rng() * 0.34})` : `rgba(255,252,236,${rng() * 0.3})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      speckle(ctx, rng, 4000, 0.12);
    }),
    [0.09, 0.09],
  );
}

const CANVAS = new Color('#787c58');
const HIDE = new Color('#a2703f');

/** A tube round the outline, with what's round the bottom of the bag in suede if it's the outside of it. */
function ring(out: number, y: number, radius: number, flat: number, suede = false): BufferGeometry {
  const path = new CatmullRomCurve3(loop(out, 0), true, 'centripetal');
  const geometry = new TubeGeometry(path, 260, radius, 10, true);
  const round = path.getLength();
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * round, uv.getY(i) * radius * 6);
  geometry.scale(1, flat, 1);
  geometry.computeVertexNormals();
  geometry.translate(0, y, 0);
  if (suede) {
    const at = geometry.getAttribute('position');
    const colour = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) (at.getZ(i) > SUEDE ? HIDE : CANVAS).toArray(colour, i * 3);
    geometry.setAttribute('color', new BufferAttribute(colour, 3));
  }
  return geometry;
}

/** A flat strap along a line on the ground, this wide, padded up to this thick in the middle. */
function strap(points: readonly Vector3[], width: number, thick: number): BufferGeometry {
  const curve = new CatmullRomCurve3([...points], false, 'centripetal');
  const [steps, over] = [36, 6];
  const [place, uv, index]: [number[], number[], number[]] = [[], [], []];
  const length = curve.getLength();
  for (let i = 0; i <= steps; i++) {
    const at = curve.getPointAt(i / steps);
    const way = curve.getTangentAt(i / steps);
    const side = new Vector3(way.z, 0, -way.x).normalize();
    for (let k = 0; k <= over; k++) {
      const t = (k / over) * 2 - 1;
      place.push(at.x + (side.x * width * t) / 2, at.y + thick * (1 - t ** 4), at.z + (side.z * width * t) / 2);
      uv.push((i / steps) * length, (t * width) / 2);
      if (i && k) {
        const [a, b] = [i * (over + 1) + k, (i - 1) * (over + 1) + k];
        index.push(a, b, a - 1, b, b - 1, a - 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The middle of its squares is at the origin, on its floor, and its zip is at y = depth. */
export function buildBackpack(): Group {
  const group = new Group();
  const { width, length, depth } = BACKPACK;
  const map = once('backpack-cloth', canvasCloth);
  const cloth = new MeshStandardMaterial({ map, color: CANVAS, roughness: 0.96, side: DoubleSide });
  const outside = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.96, side: DoubleSide });
  const webbing = new MeshStandardMaterial({ map, color: '#4b4c38', roughness: 0.9, side: DoubleSide });
  const inner = new MeshStandardMaterial({ color: '#6f6853', roughness: 1, side: DoubleSide });

  // A little past the sides, so nothing shows through the seam.
  const flat = new ShapeGeometry(new Shape(loop(0.003, 0).map(({ x, z }) => new Vector2(x, -z))));
  const on = flat.getAttribute('position');
  const picture = flat.getAttribute('uv');
  for (let i = 0; i < on.count; i++) picture.setXY(i, on.getX(i) / (width + SPARE * 2) + 0.5, on.getY(i) / (length + SPARE * 2) + 0.5);
  const floor = new Mesh(flat, new MeshStandardMaterial({ map: once('backpack-lining', lining), roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Sides, leaning out a little.
  const low = loop(0, 0);
  const high = loop(0.005, depth);
  const wall = new PlaneGeometry(1, 1, low.length, 1);
  const p = wall.getAttribute('position');
  for (let i = 0; i <= low.length; i++) {
    const at = i % low.length;
    p.setXYZ(i, high[at]!.x, high[at]!.y, high[at]!.z);
    p.setXYZ(i + low.length + 1, low[at]!.x, low[at]!.y, low[at]!.z);
  }
  wall.computeVertexNormals();
  const sides = new Mesh(wall, inner);
  sides.receiveShadow = true;
  group.add(sides);

  const roll = new Mesh(ring(ROLL.out, depth - 0.01, ROLL.thick, 0.9, true), outside);
  const piping = new Mesh(ring(0.0065, depth, 0.005, 0.6), new MeshStandardMaterial({ color: '#33352a', roughness: 0.8 }));
  // Zip teeth, all the way round.
  const teeth = tiled(
    paint(64, 32, (ctx) => {
      ctx.fillStyle = '#1f1c17';
      ctx.fillRect(0, 0, 64, 32);
      ctx.fillStyle = '#b39a62';
      ctx.fillRect(4, 4, 24, 24);
      ctx.fillRect(36, 4, 24, 24);
    }),
    [0.011, 0.01],
  );
  teeth.wrapS = teeth.wrapT = RepeatWrapping;
  const brass = shiny('#ffffff', 0.4, 0.5, 0.45);
  brass.map = teeth;
  const zip = new Mesh(ring(0.0005, depth + 0.0022, 0.0028, 0.7), brass);

  const extras = new Parts();
  const [x1, z1] = [width / 2, length / 2];
  const buckle = shiny('#26241f', 0.45, 0, 0.4);
  for (const side of [-1, 1]) {
    const at = (x: number, y: number, z: number) => new Vector3(side * x, y, z);
    // Shoulder straps, out from behind the top and round the sides, then the webbing they're let out with.
    const padded: [number, number][] = [[0.07, -0.33], [0.13, -0.349], [0.215, -0.328], [0.292, -0.252], [0.337, -0.15], [0.349, -0.03], [0.341, 0.07]];
    extras.add(strap(padded.map(([x, z]) => at(x, 0.024, z)), 0.05, 0.018), cloth);
    extras.add(strap(padded.slice(1).map(([x, z]) => at(x, 0.042, z)), 0.019, 0.0016), webbing);
    extras.add(strap([at(0.341, 0.03, 0.05), at(0.338, 0.024, 0.13), at(0.318, 0.018, 0.2), at(0.27, 0.012, 0.24)], 0.019, 0.002), webbing);
    extras.box([0.03, 0.008, 0.024], buckle, [side * 0.34, 0.04, 0.072], [0, side * 0.06, 0]);
    // A pocket on each side, for a bottle, gathered in at its top.
    const pocket = new PlaneGeometry(1, 1, 24, 8);
    const q = pocket.getAttribute('position');
    const uv = pocket.getAttribute('uv');
    for (let i = 0; i < q.count; i++) {
      const [along, up] = [q.getX(i) + 0.5, q.getY(i) + 0.5];
      const full = Math.sin(Math.PI * Math.min(along * 1.06, 1)) ** 0.6;
      const gathered = along < 0.1 ? Math.sin(up * 40) * 0.0016 : 0;
      q.setXYZ(i, side * (x1 + 0.02 + full * 0.033 * Math.cos(up * 1.5) + gathered), 0.002 + up * 0.072, 0.03 + along * 0.15);
      uv.setXY(i, along * 0.15, up * 0.09);
    }
    pocket.computeVertexNormals();
    extras.add(pocket, webbing);
  }
  // The loop you'd pick it up by.
  const top = -z1 - BAG_TOP + 0.01;
  extras.add(strap([new Vector3(-0.05, 0.05, top + 0.006), new Vector3(-0.046, 0.055, top - 0.02), new Vector3(-0.024, 0.058, top - 0.037), new Vector3(0.024, 0.058, top - 0.037), new Vector3(0.046, 0.055, top - 0.02), new Vector3(0.05, 0.05, top + 0.006)], 0.019, 0.007), webbing);
  const pull = shiny('#a98f58', 0.35, 0.9, 0.6);
  extras.box([0.0075, 0.003, 0.012], pull, [width / 2 - 0.15, depth + 0.005, length / 2 + 0.0077]);
  extras.box([0.006, 0.0022, 0.024], pull, [width / 2 - 0.146, depth + 0.0045, length / 2 + 0.025], [0, 0.25, 0]);
  group.add(extras.build());
  for (const mesh of [roll, piping, zip]) {
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
