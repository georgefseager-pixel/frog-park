/**
 * Bags, and everything else you wear that holds things: unzipped and lying open to be packed, and done up, as they are
 * anywhere else. The squares are stitched into the lining, and each bag is the shape they are.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  type Texture,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clothMaterial } from '../art/fabrics';
import { dull, Parts, pieces, shiny, tube, type XYZ } from '../art/build';
import { type Ctx, once, paint, single, speckle, tiled } from '../art/paint';
import { typeOf, type TypeKey } from '../items/catalogue';
import { rowOf } from '../items/packing';
import { makeRng } from '../rng';
import { layOut } from '../rummage/pockets';
import { DRAWER, GRIDS, type GridSize, type Pocket } from '../tuning';

const S = DRAWER.square;
/** How deep they all are, so that one floor does for everything. */
export const BAG_DEPTH = 0.085;
/** A pocket off to one side is seen at a slant, so its edge has to be low or it'd hide its own squares. */
const SHALLOW = 0.045;
/** How far the lining goes past the squares, for a top that's rounded. */
const SPARE = 0.06;
/** How far the sides are from the squares. */
const HEM = 0.0072;
/** The roll of cloth round the outside: how far out, and how thick. */
const ROLL = { out: 0.019, thick: 0.015 };

export type BagKey = 'rucksack' | 'schoolBag' | 'holdall' | 'hikingRucksack' | 'bigRucksack';

/** What each colour of each is made of. `base` is round the bottom. `print` is a pattern all over it. */
type Skin = { readonly cloth: string; readonly base: string; readonly web: string; readonly lining: readonly [ground: string, squares: string]; readonly print?: Print; readonly pull?: string };
type Print = 'rockets' | 'frogs' | 'flowers';
const GREY = ['#5c5d5c', '#85867f'] as const;
const SKINS: Record<BagKey | 'bumBag' | 'toolBelt', Record<string, Skin>> = {
  rucksack: {
    olive: { cloth: '#787c58', base: '#a2703f', web: '#4b4c38', lining: ['#6d654e', '#8f866c'] },
    blue: { cloth: '#4f6784', base: '#8a5f3a', web: '#31384a', lining: ['#6a6354', '#918a74'] },
    red: { cloth: '#96493d', base: '#6d4a31', web: '#3f2a26', lining: ['#6f6250', '#94886f'] },
  },
  schoolBag: {
    rocket: { cloth: '#ffffff', base: '#d8503a', web: '#e0a63a', lining: ['#49566e', '#7584a0'], print: 'rockets', pull: '#e9c04a' },
    navy: { cloth: '#33415f', base: '#262f45', web: '#1f2636', lining: ['#5a5f6b', '#8a8f99'], pull: '#c9ccd2' },
    frogs: { cloth: '#ffffff', base: '#3f7a4a', web: '#2c5435', lining: ['#5f6a4c', '#909b76'], print: 'frogs', pull: '#f0d65c' },
  },
  holdall: {
    teal: { cloth: '#2f7f83', base: '#23595d', web: '#e6dfcb', lining: GREY },
    maroon: { cloth: '#7c2f3d', base: '#561f2a', web: '#e8d9a8', lining: GREY },
    black: { cloth: '#3a3b3e', base: '#232427', web: '#c9482f', lining: ['#64625c', '#8f8c83'] },
  },
  hikingRucksack: {
    orange: { cloth: '#cf6a2c', base: '#3c4148', web: '#2c2f34', lining: ['#50565c', '#828a90'], pull: '#f1d34c' },
    forest: { cloth: '#3d6a4d', base: '#2e3833', web: '#242a27', lining: ['#555a50', '#878d7e'], pull: '#e07a3a' },
    purple: { cloth: '#67528f', base: '#37324a', web: '#272433', lining: ['#56535f', '#888594'], pull: '#58c0b0' },
  },
  bigRucksack: {
    red: { cloth: '#b23a33', base: '#2f3338', web: '#212428', lining: ['#525860', '#868d95'], pull: '#f0c75a' },
    blue: { cloth: '#2f5f98', base: '#2c3138', web: '#202329', lining: ['#525860', '#868d95'], pull: '#f0c75a' },
  },
  bumBag: {
    purple: { cloth: '#6a4a9c', base: '#2fa7a0', web: '#2b2536', lining: ['#3f5f66', '#6b979a'], pull: '#f2e14e' },
    orange: { cloth: '#e2762e', base: '#e2762e', web: '#33302c', lining: ['#5f5a50', '#928b7c'], pull: '#2f2f33' },
    flowers: { cloth: '#ffffff', base: '#8d4460', web: '#5e2c40', lining: ['#775a63', '#ab8b93'], print: 'flowers', pull: '#e9d9a0' },
  },
  toolBelt: {
    tan: { cloth: '#a8713c', base: '#7d5129', web: '#8b5a2c', lining: ['#7d5a35', '#ad8150'] },
    black: { cloth: '#3b3632', base: '#26221f', web: '#2c2825', lining: ['#4d4640', '#80766c'] },
  },
};
const skinOf = (key: keyof typeof SKINS, look: string): Skin => SKINS[key][look] ?? Object.values(SKINS[key])[0]!;

// The shapes of them -------------------------------------------------------------------

/** An outline, this far outside the squares and at this height. Every one from the same bag has as many points, in the same order, going clockwise. */
type Outline = (out: number, y: number) => Vector3[];

/** From the side of a corner round to the end of it: cut off, or only rounded. Both are in metres. */
function corner(half: number, end: number, out: number, cut: number, round: number): [x: number, z: number][] {
  const points: [number, number][] = [];
  if (!cut) {
    const r = round + out;
    for (let k = 0; k <= 14; k++) {
      const angle = (k / 14) * (Math.PI / 2);
      points.push([half - r + Math.cos(angle) * r, end - r + Math.sin(angle) * r]);
    }
    return points;
  }
  const c = cut + out * (1 - Math.SQRT1_2) * 2 * Math.SQRT1_2;
  const bend = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number) => {
    for (let k = points.length ? 1 : 0; k <= 7; k++) {
      const t = k / 7;
      points.push([(1 - t) ** 2 * ax + 2 * t * (1 - t) * bx + t * t * cx, (1 - t) ** 2 * az + 2 * t * (1 - t) * bz + t * t * cz]);
    }
  };
  bend(half, end - c * 1.25, half, end - c, half - c * 0.18, end - c * 0.82);
  bend(half - c * 0.82, end - c * 0.18, half - c, end, half - c * 1.25, end);
  return points;
}

/** An oblong, with its corners cut off or rounded. */
function oblong(cols: number, rows: number, cuts: { readonly top: number; readonly bottom: number }, hem = HEM, round = 0.022): Outline {
  return (out, y) => {
    const [half, end] = [(cols * S) / 2 + hem + out, (rows * S) / 2 + hem + out];
    const [top, bottom] = [corner(half, end, out, cuts.top, round), corner(half, end, out, cuts.bottom, round)];
    const points: [number, number][] = [];
    const along = (to: readonly [number, number], steps: number) => {
      const from = points.at(-1)!;
      for (let k = 1; k < steps; k++) points.push([MathUtils.lerp(from[0], to[0], k / steps), MathUtils.lerp(from[1], to[1], k / steps)]);
    };
    for (const [x, z] of top) points.push([-x, -z]);
    along([top.at(-1)![0], -end], 8);
    for (const [x, z] of [...top].reverse()) points.push([x, -z]);
    along(bottom[0]!, 8);
    for (const [x, z] of bottom) points.push([x, z]);
    along([-bottom.at(-1)![0], end], 8);
    for (const [x, z] of [...bottom].reverse()) points.push([-x, z]);
    along([-top[0]![0], -top[0]![1]], 8);
    return points.map(([x, z]) => new Vector3(x, y, z));
  };
}

/** The small one's top is half an ellipse, which takes in the corners of its narrower row: its middle is this far down, and it's this big. All in metres. */
const SMALL = GRIDS.backpack;
const DOME = { down: 1.35 * S, wide: (SMALL.cols * S) / 2 + HEM, tall: 1.775 * S };
const domed: Outline = (out, y) => {
  const [half, end] = [DOME.wide + out, (SMALL.rows * S) / 2 + HEM + out];
  const middle = (-SMALL.rows * S) / 2 + DOME.down;
  const points: [number, number][] = [];
  for (let k = 0; k <= 32; k++) {
    const angle = (k / 32) * Math.PI;
    points.push([-Math.cos(angle) * half, middle - Math.sin(angle) * (DOME.tall + out)]);
  }
  const low = corner(half, end, out, S, 0);
  for (let k = 1; k < 8; k++) points.push([half, middle + ((low[0]![1] - middle) * k) / 8]);
  points.push(...low);
  const last = low.at(-1)![0];
  for (let k = 1; k < 8; k++) points.push([last * (1 - k / 4), end]);
  for (const [x, z] of [...low].reverse()) points.push([-x, z]);
  for (let k = 7; k > 0; k--) points.push([-half, middle + ((low[0]![1] - middle) * k) / 8]);
  return points.map(([x, z]) => new Vector3(x, y, z));
};

const OUTLINES: Record<BagKey, Outline> = {
  rucksack: domed,
  schoolBag: oblong(6, 6, { top: 0, bottom: 0 }),
  holdall: oblong(8, 5, { top: 0, bottom: 0 }),
  hikingRucksack: oblong(5, 6, { top: 0, bottom: 0 }),
  bigRucksack: oblong(8, 7, { top: S, bottom: S }),
};

/** How far past its squares each one goes when it's open: its top, its bottom and its sides. Lids and handles can go off the edge. */
export const BAG_EDGES: Record<BagKey, { readonly top: number; readonly bottom: number; readonly side: number }> = {
  rucksack: { top: DOME.tall - DOME.down + ROLL.out + ROLL.thick, bottom: 0.041, side: 0.041 },
  schoolBag: { top: 0.046, bottom: 0.041, side: 0.041 },
  holdall: { top: 0.046, bottom: 0.041, side: 0.041 },
  hikingRucksack: { top: 0.062, bottom: 0.041, side: 0.041 },
  bigRucksack: { top: 0.056, bottom: 0.041, side: 0.041 },
};
export const isBag = (type: TypeKey): type is BagKey => type in OUTLINES;

type Squares = Pick<GridSize, 'cols' | 'rows' | 'shape'>;

/** Every square's edges, and which of them have another square on the other side. */
function seams(grid: Squares, draw: (x0: number, y0: number, x1: number, y1: number, inner: boolean) => void): void {
  const { cols, rows } = grid;
  const has = (col: number, row: number) => row >= 0 && row < rows && col >= rowOf(grid, row)[0] && col < rowOf(grid, row)[1];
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

function lining(grid: Squares, [ground, squares]: Skin['lining']): Texture {
  const px = 124 / S;
  const { cols, rows } = grid;
  const [wide, tall] = [cols * S + SPARE * 2, rows * S + SPARE * 2];
  return single(
    paint(Math.round(wide * px), Math.round(tall * px), (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, width, height);
      const at = (squares: number) => (SPARE + squares * S) * px;
      // The squares are on a lighter piece, sewn in.
      ctx.fillStyle = squares;
      for (let row = 0; row < rows; row++) {
        const [from, to] = rowOf(grid, row);
        ctx.fillRect(at(from), at(row), (to - from) * S * px, S * px + 1);
      }
      weave(ctx, 173);
      ctx.lineCap = 'butt';
      seams(grid, (x0, y0, x1, y1, inner) => {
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
      });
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

/** A tile of cloth with something printed all over it. */
function printed(print: Print): Texture {
  return tiled(
    paint(384, 384, (ctx) => {
      const rng = makeRng({ rockets: 911, frogs: 919, flowers: 929 }[print]);
      const shape = (colour: string, points: readonly (readonly [number, number])[]) => {
        ctx.fillStyle = colour;
        ctx.beginPath();
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.fill();
      };
      const blob = (colour: string, x: number, y: number, w: number, h = w, turn = 0) => {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.ellipse(x, y, w, h, turn, 0, 7);
        ctx.fill();
      };
      ctx.fillStyle = { rockets: '#2c3e75', frogs: '#8cbf5a', flowers: '#c8678a' }[print];
      ctx.fillRect(0, 0, 384, 384);
      // Two rows, the second half a step along, and all of it clear of the edges so the tiles meet.
      for (const [n, [x, y]] of ([[96, 96], [288, 288], [288, 96], [96, 288]] as const).entries()) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate([0.5, -0.4, -0.7, 0.3][n]!);
        if (print === 'rockets') {
          if (n < 2) {
            shape('#e9693c', [[-16, 44], [0, 74], [16, 44]]);
            shape('#f2c14b', [[-8, 44], [0, 62], [8, 44]]);
            shape('#d8503a', [[-34, 46], [-18, 8], [-18, 46]]);
            shape('#d8503a', [[34, 46], [18, 8], [18, 46]]);
            blob('#ece7da', 0, 0, 21, 52);
            shape('#d8503a', [[-17, -28], [0, -62], [17, -28]]);
            blob('#2c3e75', 0, -8, 11);
            blob('#9fd0e0', 0, -8, 7.5);
          } else {
            blob('#e9b64a', 0, 0, 24);
            blob('#d99a35', -7, 6, 6);
            blob('#d99a35', 9, -6, 4);
            ctx.strokeStyle = '#ece7da';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.ellipse(0, 0, 42, 11, 0.35, 0, 7);
            ctx.stroke();
          }
        } else if (print === 'frogs') {
          const [skin, dark] = n < 2 ? ['#2f6d3c', '#1f4c2b'] : ['#e9a13b', '#a8621f'];
          for (const side of [-1, 1]) {
            blob(dark, side * 34, 24, 21, 12, side * 0.7);
            blob(dark, side * 40, 40, 12, 6);
            blob(skin, side * 17, -30, 13);
            blob('#f4efdc', side * 17, -32, 8);
            blob('#1a1a17', side * 17, -32, 4);
          }
          blob(skin, 0, 6, 34, 30);
          blob('#dfe3ad', 0, 16, 21, 17);
          ctx.strokeStyle = '#1d2a1c';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, -12, 18, 0.35, Math.PI - 0.35);
          ctx.stroke();
        } else {
          const petal = ['#f0e6d2', '#f2c14b', '#f6b9c4', '#f0e6d2'][n]!;
          for (let k = 0; k < 6; k++) blob(petal, Math.cos(k * 1.0472) * 24, Math.sin(k * 1.0472) * 24, 21, 15, k * 1.0472);
          blob(n === 1 ? '#a8432f' : '#d98a2b', 0, 0, 14);
          blob('#4f7a4a', 54, 30, 18, 8, 0.6);
        }
        ctx.restore();
      }
      if (print === 'rockets') for (const [x, y, r] of [[192, 30, 5], [30, 190, 4], [200, 196, 6], [346, 186, 4], [190, 350, 4]] as const) blob('#f3ecd2', x, y, r);
      for (let y = 0; y < 384; y += 3) {
        for (let x = 0; x < 384; x += 3) {
          ctx.fillStyle = (x + y) % 6 ? `rgba(20,18,14,${rng() * 0.16})` : `rgba(255,252,236,${rng() * 0.16})`;
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }),
    [0.17, 0.17],
  );
}

const clothMap = ({ print }: Skin): Texture => (print ? once(`bag-${print}`, () => printed(print)) : once('bag-cloth', canvasCloth));

/** Zip teeth, end to end. */
const teeth = () =>
  once('bag-zip', () =>
    tiled(
      paint(64, 32, (ctx) => {
        ctx.fillStyle = '#1f1c17';
        ctx.fillRect(0, 0, 64, 32);
        ctx.fillStyle = '#b39a62';
        ctx.fillRect(4, 4, 24, 24);
        ctx.fillRect(36, 4, 24, 24);
      }),
      [0.011, 0.01],
    ),
  );

// Lying open --------------------------------------------------------------------------

/** A tube round an outline. `base` is a different colour for everything below a line across it. */
function ring(outline: Outline, out: number, y: number, radius: number, flat: number, base?: { readonly from: number; readonly cloth: Color; readonly other: Color }): BufferGeometry {
  const path = new CatmullRomCurve3(outline(out, 0), true, 'centripetal');
  const geometry = new TubeGeometry(path, 260, radius, 10, true);
  const round = path.getLength();
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * round, uv.getY(i) * radius * 6);
  geometry.scale(1, flat, 1);
  geometry.computeVertexNormals();
  geometry.translate(0, y, 0);
  if (base) {
    const at = geometry.getAttribute('position');
    const colour = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) (at.getZ(i) > base.from ? base.other : base.cloth).toArray(colour, i * 3);
    geometry.setAttribute('color', new BufferAttribute(colour, 3));
  }
  return geometry;
}

const UP = new Vector3(0, 1, 0);
/** A flat strap along a line, this wide, padded up to this thick in the middle. It faces upwards, unless it's told otherwise. */
function strap(points: readonly Vector3[], width: number, thick: number, face = UP): BufferGeometry {
  const curve = new CatmullRomCurve3([...points], false, 'centripetal');
  const [steps, over] = [pieces(36, 8), 6];
  const [place, uv, index]: [number[], number[], number[]] = [[], [], []];
  const length = curve.getLength();
  for (let i = 0; i <= steps; i++) {
    const at = curve.getPointAt(i / steps);
    const side = new Vector3().crossVectors(face, curve.getTangentAt(i / steps)).normalize();
    for (let k = 0; k <= over; k++) {
      const t = (k / over) * 2 - 1;
      at.clone().addScaledVector(side, (width * t) / 2).addScaledVector(face, thick * (1 - t ** 4)).toArray(place, place.length);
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

/** What everything of one colour is made of. */
function materialsOf(skin: Skin) {
  const map = clothMap(skin);
  const plain = once('bag-cloth', canvasCloth);
  const cloth = (color: string, extra = {}) => new MeshStandardMaterial({ map: plain, color, roughness: 0.96, side: DoubleSide, ...extra });
  return {
    cloth: cloth(skin.cloth, { map }),
    base: cloth(skin.base),
    web: cloth(skin.web, { roughness: 0.9 }),
    buckle: shiny('#26241f', 0.45, 0, 0.4),
    pull: skin.pull ? dull(skin.pull, 0.7) : shiny('#a98f58', 0.35, 0.9, 0.6),
  };
}

/** One lot of squares and the sides round them, with a zip or only a hem. `base` is how far down it changes colour. */
function tray(name: string, grid: Squares, outline: Outline, skin: Skin, { roll = ROLL, zip = true, base = Infinity, deep = BAG_DEPTH }: { roll?: typeof ROLL; zip?: boolean; base?: number; deep?: number } = {}): Group {
  const group = new Group();
  const [width, length] = [grid.cols * S, grid.rows * S];
  // A little past the sides, so nothing shows through the seam.
  const flat = new ShapeGeometry(new Shape(outline(0.003, 0).map(({ x, z }) => new Vector2(x, -z))));
  const on = flat.getAttribute('position');
  const picture = flat.getAttribute('uv');
  for (let i = 0; i < on.count; i++) picture.setXY(i, on.getX(i) / (width + SPARE * 2) + 0.5, on.getY(i) / (length + SPARE * 2) + 0.5);
  const floor = new Mesh(flat, new MeshStandardMaterial({ map: once(`bag-lining-${name}`, () => lining(grid, skin.lining)), roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.userData.lining = true;
  group.add(floor);

  // Sides, leaning out a little.
  const low = outline(0, 0);
  const high = outline(0.005, deep);
  const wall = new PlaneGeometry(1, 1, low.length, 1);
  const p = wall.getAttribute('position');
  for (let i = 0; i <= low.length; i++) {
    const at = i % low.length;
    p.setXYZ(i, high[at]!.x, high[at]!.y, high[at]!.z);
    p.setXYZ(i + low.length + 1, low[at]!.x, low[at]!.y, low[at]!.z);
  }
  wall.computeVertexNormals();
  const sides = new Mesh(wall, new MeshStandardMaterial({ color: new Color(skin.lining[0]), roughness: 1, side: DoubleSide }));
  sides.receiveShadow = true;
  group.add(sides);

  const outside = new MeshStandardMaterial({ map: clothMap(skin), vertexColors: true, roughness: 0.96, side: DoubleSide });
  const around = [
    new Mesh(ring(outline, roll.out, deep - 0.01, roll.thick, 0.9, { from: base, cloth: new Color(skin.cloth), other: new Color(skin.base) }), outside),
    new Mesh(ring(outline, 0.0065, deep, 0.005, 0.6), dull('#33352a', 0.8)),
  ];
  if (zip) {
    const brass = shiny('#ffffff', 0.4, 0.5, 0.45);
    brass.map = teeth();
    around.push(new Mesh(ring(outline, 0.0005, deep + 0.0022, 0.0028, 0.7), brass));
  }
  for (const mesh of around) {
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

/** Straps lie on the floor, a bit below the squares, so that a pocket beside the bag is never under one. */
const UNDER = 0.05;

/** Your bag, lying open on its back. The middle of its squares is at the origin, on its floor, and its zip is at y = depth. Any pockets on its sides come with it. */
export function openBag(key: BagKey, look: string): Group {
  const skin = skinOf(key, look);
  const grid: GridSize = typeOf(key).wear!.holds!;
  const [x1, z1] = [(grid.cols * S) / 2, (grid.rows * S) / 2];
  const { cloth, base, web, buckle, pull } = materialsOf(skin);
  const group = tray(`${key}-${look}`, grid, OUTLINES[key], skin, { base: z1 - S * 1.5 });
  const extras = new Parts();

  let side = x1;
  for (const { part, pocket, x, z } of layOut(grid, 'below')) {
    if (!pocket) continue;
    const sewn = tray(`${key}-${look}-side`, part, oblong(part.cols, part.rows, { top: 0, bottom: 0 }, 0.006, 0.016), { ...skin, cloth: skin.base }, { roll: { out: 0.008, thick: 0.01 }, zip: false, deep: SHALLOW });
    sewn.position.set(x, 0, z);
    group.add(sewn);
    side = Math.max(side, Math.abs(x) + (part.cols * S) / 2);
  }

  const top = -z1 - BAG_EDGES[key].top + 0.01;
  const grip = (x: number, z: number, way: 1 | -1, wide = 0.05, tall = 0.037, down = 0) => {
    const at = (dx: number, y: number, dz: number) => new Vector3(x + dx, y - down, z + way * dz);
    extras.add(strap([at(-wide, 0.05, -0.006), at(-wide * 0.92, 0.055, tall * 0.54), at(-wide * 0.48, 0.058, tall), at(wide * 0.48, 0.058, tall), at(wide * 0.92, 0.055, tall * 0.54), at(wide, 0.05, -0.006)], 0.019, 0.007), web);
  };
  if (key === 'holdall') {
    // A pair of handles, one on each long side, sewn on over webbing that goes all the way round.
    // The near one's flopped right down, and what's round your waist can lie on top of it.
    for (const way of [-1, 1] as const) grip(0, way * (z1 + 0.032), way, 0.15, 0.07, way > 0 ? UNDER + 0.03 : 0);
    for (const end of [-1, 1]) {
      extras.add(strap([new Vector3(end * (x1 + 0.03), 0, -0.05), new Vector3(end * (x1 + 0.05), -0.008, -0.03), new Vector3(end * (x1 + 0.05), -0.008, 0.03), new Vector3(end * (x1 + 0.03), 0, 0.05)], 0.019, 0.006), web);
    }
  } else {
    for (const way of [-1, 1]) {
      const at = (x: number, y: number, z: number) => new Vector3(way * x, y - UNDER, z);
      // Shoulder straps, out from behind the top and round the sides, then the webbing they're let out with.
      const padded = ([[-0.2, -0.06], [-0.14, -0.079], [-0.055, -0.058], [0.022, 0.018], [0.067, 0.12], [0.079, 0.24], [0.071, 0.34]] as const).map(([x, z]) => [side + x, z - z1] as const);
      extras.add(strap(padded.map(([x, z]) => at(x, 0.024, z)), 0.05, 0.018), key === 'schoolBag' ? base : cloth);
      extras.add(strap(padded.slice(1).map(([x, z]) => at(x, 0.042, z)), 0.019, 0.0016), web);
      extras.add(strap([at(side + 0.071, 0.03, 0.32 - z1), at(side + 0.068, 0.024, 0.4 - z1), at(side + 0.048, 0.018, 0.47 - z1), at(side, 0.012, 0.51 - z1)], 0.019, 0.002), web);
      extras.box([0.03, 0.008, 0.024], buckle, [way * (side + 0.07), 0.04 - UNDER, 0.342 - z1], [0, way * 0.06, 0]);
      if (side > x1) continue;
      // A pocket on each side, for a bottle, gathered in at its top.
      const pocket = new PlaneGeometry(1, 1, 24, 8);
      const q = pocket.getAttribute('position');
      const uv = pocket.getAttribute('uv');
      for (let i = 0; i < q.count; i++) {
        const [along, up] = [q.getX(i) + 0.5, q.getY(i) + 0.5];
        const full = Math.sin(Math.PI * Math.min(along * 1.06, 1)) ** 0.6;
        const gathered = along < 0.1 ? Math.sin(up * 40) * 0.0016 : 0;
        q.setXYZ(i, way * (x1 + 0.02 + full * 0.033 * Math.cos(up * 1.5) + gathered), 0.002 + up * 0.072, 0.03 + along * 0.15);
        uv.setXY(i, along * 0.15, up * 0.09);
      }
      pocket.computeVertexNormals();
      extras.add(pocket, web);
    }
    // The loop you'd pick it up by.
    grip(0, top, -1);
  }
  if (key === 'hikingRucksack' || key === 'bigRucksack') {
    // Its hood, thrown back, with the two straps that hold it down.
    const wide = x1 * 0.9;
    extras.add(hood(wide * 2, 0.12), cloth, [0, 0.012, -z1 - BAG_EDGES[key].top - 0.045]);
    for (const way of [-1, 1]) extras.add(strap([new Vector3(way * wide * 0.5, 0.06, -z1 - 0.16), new Vector3(way * wide * 0.5, 0.066, -z1 - 0.09), new Vector3(way * wide * 0.5, 0.05, -z1 - 0.035)], 0.02, 0.003), web);
  }
  extras.box([0.0075, 0.003, 0.012], pull, [x1 - 0.15, BAG_DEPTH + 0.005, z1 + 0.0077]);
  extras.box([0.006, 0.0022, 0.024], pull, [x1 - 0.146, BAG_DEPTH + 0.0045, z1 + 0.025], [0, 0.25, 0]);
  group.add(extras.build());
  return group;
}

/** A padded flap, seen from above. */
function hood(wide: number, deep: number): BufferGeometry {
  const geometry = new PlaneGeometry(wide, deep, pieces(24, 8), pieces(10, 5));
  geometry.rotateX(-Math.PI / 2);
  const p = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const [u, v] = [(p.getX(i) / wide) * 2, (p.getZ(i) / deep) * 2];
    const edge = Math.max((1 - Math.abs(u) ** 5) * (1 - Math.abs(v) ** 4), 0);
    p.setXYZ(i, p.getX(i) * (1 - 0.07 * (v < 0 ? v * v : 0)), 0.045 * edge ** 0.5 + Math.sin(u * 7 + v * 3) * 0.0015, p.getZ(i));
    uv.setXY(i, p.getX(i), p.getZ(i));
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** One of your pockets, or whatever's round your waist, lying open beside your bag. `type` is what it's part of. */
export function openPocket(type: TypeKey, look: string, { key, cols, rows }: Pocket): Group {
  const size = { cols, rows };
  const extras = new Parts();
  const [x1, z1] = [(cols * S) / 2, (rows * S) / 2];
  let group: Group;
  if (key === 'waist') {
    const skin = skinOf(type === 'toolBelt' ? 'toolBelt' : 'bumBag', look);
    const { base, web, buckle, pull } = materialsOf(skin);
    group = tray(`${type}-${look}`, size, oblong(cols, rows, { top: 0, bottom: 0 }, 0.006, type === 'toolBelt' ? 0.014 : 0.019), skin, { roll: { out: 0.008, thick: 0.01 }, zip: type === 'bumBag', deep: SHALLOW, base: type === 'bumBag' ? 0 : Infinity });
    // The belt it's on, going off round the back.
    for (const way of [-1, 1]) {
      const at = (x: number, y: number, z: number) => new Vector3(way * (x1 + x), y - UNDER, z);
      const wide = type === 'toolBelt' ? 0.046 : 0.032;
      extras.add(strap([at(0.012, 0.03, 0), at(0.05, 0.02, 0.002), at(0.09, 0.01, 0.016), at(0.12, 0.004, 0.05)], wide, 0.004), web);
      if (type === 'toolBelt') for (const x of [0.028, 0.044]) extras.rod(0.0035, 0.004, shiny('#b08d4a', 0.35, 0.9, 0.7), [way * (x1 + x), 0.033 - UNDER, 0.01], [0, 0, 0], 10);
    }
    if (type === 'bumBag') {
      extras.box([0.03, 0.012, 0.04], buckle, [x1 + 0.07, 0.02 - UNDER, 0.008], [0, -0.2, -0.3]);
      extras.box([0.007, 0.003, 0.03], pull, [x1 - 0.05, SHALLOW + 0.005, -z1 - 0.018], [0, 0.4, 0]);
    } else for (const x of [-x1 + S, x1 - S]) extras.add(strap([new Vector3(x, SHALLOW - 0.03, -z1 - 0.016), new Vector3(x, SHALLOW + 0.004, -z1 - 0.008), new Vector3(x, SHALLOW - 0.03, -z1 + 0.002)], 0.026, 0.003), base);
  } else {
    // A patch of the coat, with a pocket in it.
    const wool = clothMaterial('coat', look);
    const skin: Skin = { cloth: '#ffffff', base: '#ffffff', web: '#3a3a34', lining: ['#6c6352', '#a0967f'] };
    group = tray(`coat-${look}`, size, oblong(cols, rows, { top: 0, bottom: 0 }, 0.006, 0.014), skin, { roll: { out: 0.007, thick: 0.007 }, zip: false, deep: SHALLOW });
    const patch = (wide: number, long: number) => {
      const plane = new PlaneGeometry(wide, long, 6, 6);
      plane.rotateX(-Math.PI / 2);
      const uv = plane.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.14 + uv.getX(i) * wide, 0.3 + uv.getY(i) * long);
      return plane;
    };
    const cloth = wool.clone();
    cloth.vertexColors = false;
    for (const mesh of group.children as Mesh[]) if ((mesh.material as MeshStandardMaterial).vertexColors) mesh.material = tinted(mesh, cloth);
    extras.add(patch(cols * S + 0.052, rows * S + 0.052), cloth, [0, -0.002, 0]);
    extras.add(patch(cols * S + 0.03, 0.05), cloth, [0, SHALLOW - 0.015, -z1 - 0.026], [0.35, 0, 0]);
    extras.rod(0.008, 0.005, dull('#4b3a28', 0.5), [0, SHALLOW - 0.013, -z1 - 0.034], [0.35, 0, 0], 14);
  }
  group.add(extras.build());
  return group;
}

/** The same cloth as the rest of what it's part of, for something whose picture is counted in metres. */
function tinted(mesh: Mesh, cloth: MeshStandardMaterial): MeshStandardMaterial {
  mesh.geometry.deleteAttribute('color');
  const uv = mesh.geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.14 + (uv.getX(i) % 0.2), 0.3 + uv.getY(i));
  return cloth;
}

// Done up -----------------------------------------------------------------------------

/** Something full and soft, standing with its back at z = 0. All in metres. */
type Sack = {
  readonly wide: number;
  readonly tall: number;
  readonly deep: number;
  /** How round its top and bottom edges are. */
  readonly top: number;
  readonly base: number;
  /** From 2, which is round, up to 6 or so, which is a box. */
  readonly square?: number;
  /** How much further its front comes out in the middle. */
  readonly full?: number;
  /** Only this much of its height, and a bit bigger, for a layer over the rest. */
  readonly upto?: number;
  readonly over?: number;
};

/** A point on the outside of it: this high, and this far round from its right-hand side towards its front. */
function onSack({ wide, tall, deep, top, base, square = 3.4, full = 0.1, over = 0 }: Sack, y: number, angle: number): Vector3 {
  const bend = (radius: number, from: number) => radius * (1 - Math.sqrt(Math.max(1 - (1 - Math.min(Math.max(from / radius, 0), 1)) ** 2, 0)));
  const inset = Math.max(bend(top, tall - y), bend(base, y));
  const shrink = (half: number, radius: number) => half - (inset * Math.min(radius, half * 0.92)) / radius;
  const r = Math.max(tall - y < y ? top : base, 1e-4);
  const [a, b] = [shrink(wide / 2, r) + over, shrink(deep / 2, r) + over];
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const out = (v: number, half: number) => half * Math.sign(v) * Math.abs(v) ** (2 / square);
  const belly = s > 0 ? 1 + full * Math.sin(Math.PI * MathUtils.clamp(y / tall, 0, 1)) * s : 1;
  // Nothing soft is ever quite smooth.
  const give = 0.0022 * (Math.sin(y * 41 + angle * 3) + Math.sin(y * 23 - angle * 5 + 1.3));
  return new Vector3(out(c, a + give), y, deep / 2 + out(s, b + give) * belly);
}

function sack(shape: Sack): BufferGeometry {
  const { tall, top, base, upto = tall } = shape;
  const heights: number[] = [];
  const bends = pieces(7, 4);
  for (let k = 0; k <= bends; k++) heights.push(base * (1 - Math.cos((k / bends) * (Math.PI / 2))));
  const middle = pieces(10, 4);
  for (let k = 1; k < middle; k++) heights.push(MathUtils.lerp(base, tall - top, k / middle));
  for (let k = 0; k <= bends; k++) heights.push(tall - top + top * Math.sin((k / bends) * (Math.PI / 2)));
  const rows = heights.filter((y) => y < upto);
  rows.push(Math.min(upto, tall));
  const around = pieces(44, 16);
  const [place, uv, index]: [number[], number[], number[]] = [[], [], []];
  const wide = around + 1;
  rows.forEach((y, j) => {
    let u = 0;
    let last: Vector3 | null = null;
    for (let k = 0; k <= around; k++) {
      const at = onSack(shape, y, (k / around) * Math.PI * 2);
      if (last) u += at.distanceTo(last);
      last = at;
      at.toArray(place, place.length);
      uv.push(u, y);
      if (!j || !k) continue;
      const [a, b] = [(j - 1) * wide + k - 1, j * wide + k - 1];
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  });
  // The top and the bottom.
  for (const [j, y, way] of [[0, rows[0]!, 1], [rows.length - 1, rows.at(-1)!, -1]] as const) {
    if (way < 0 && upto < tall) continue;
    const first = place.length / 3;
    for (let k = 0; k <= around; k++) {
      place.push(...place.slice((j * wide + k) * 3, (j * wide + k) * 3 + 3));
      uv.push(place.at(-3)!, place.at(-1)!);
    }
    place.push(0, y - way * 0.002, shape.deep / 2);
    uv.push(0, shape.deep / 2);
    const hub = first + wide;
    for (let k = 0; k < around; k++) index.push(...(way > 0 ? [first + k, first + k + 1, hub] : [first + k + 1, first + k, hub]));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A line over the front of something, from one side up over its top and down the other, for a zip. */
function overTop(shape: Sack, from: number, angle = 0.26): XYZ[] {
  const { tall } = shape;
  const points: XYZ[] = [];
  const at = (y: number, turn: number) => points.push(onSack({ ...shape, over: 0.001 }, y, turn * Math.PI).toArray() as [number, number, number]);
  for (let k = 0; k <= 6; k++) at(MathUtils.lerp(from, tall * 0.955, k / 6), angle);
  for (let k = 1; k < 6; k++) at(tall * 0.958, MathUtils.lerp(angle, 1 - angle, k / 6));
  for (let k = 6; k >= 0; k--) at(MathUtils.lerp(from, tall * 0.955, k / 6), 1 - angle);
  return points;
}

const FRONT = new Vector3(0, 0, 1);
/** Something rolled up and strapped on, lying across. */
function rolled(parts: Parts, radius: number, long: number, colour: string, at: XYZ, web: MeshStandardMaterial): void {
  const foam = dull(colour, 0.95);
  parts.rod(radius, long, foam, at, [0, 0, Math.PI / 2], 26);
  const dark = dull('#2a2a2c', 0.9);
  for (const end of [-1, 1]) {
    // How many times round it goes.
    for (const share of [0.8, 0.56, 0.32]) parts.add(tube(Array.from({ length: 12 }, (_, k): XYZ => [0, Math.cos((k / 12) * 6.283) * radius * share, Math.sin((k / 12) * 6.283) * radius * share]), 0.0016, 30, 5, true), dark, [at[0] + end * (long / 2 + 0.0004), at[1], at[2]]);
    parts.add(tube(Array.from({ length: 16 }, (_, k): XYZ => [0, Math.cos((k / 16) * 6.283) * (radius + 0.002), Math.sin((k / 16) * 6.283) * (radius + 0.002)]), 0.006, 40, 6, true), web, [at[0] + end * long * 0.28, at[1], at[2]]);
  }
}

/** One of them done up, with its back at z = 0, facing +z. */
function closedBag(key: BagKey, look: string): Parts {
  const skin = skinOf(key, look);
  const { cloth, base, web, buckle, pull } = materialsOf(skin);
  const piping = dull('#2b2a26', 0.8);
  const parts = new Parts();
  const zip = (shape: Sack, from: number, angle?: number) => parts.add(tube(overTop(shape, from, angle), 0.0026, 70, 6), piping);
  const pulled = (x: number, y: number, z: number) => parts.box([0.006, 0.026, 0.0035], pull, [x, y, z], [0, 0, 0.14]);
  const loop = (y: number, z: number, wide = 0.035) => parts.add(tube([[-wide, y - 0.012, z], [-wide * 0.9, y + 0.014, z], [-wide * 0.4, y + 0.026, z], [wide * 0.4, y + 0.026, z], [wide * 0.9, y + 0.014, z], [wide, y - 0.012, z]], 0.0062, 26, 7), web);
  /** Two straps down the back of it, out as far as they'd be with nobody in them. */
  const shoulders = (tall: number, wide: number) => {
    for (const way of [-1, 1]) {
      const at = (x: number, y: number, z: number) => new Vector3(way * x, y, z);
      parts.add(strap([at(wide * 0.16, tall * 0.9, 0.012), at(wide * 0.2, tall * 0.84, -0.018), at(wide * 0.27, tall * 0.62, -0.034), at(wide * 0.33, tall * 0.4, -0.028), at(wide * 0.37, tall * 0.2, -0.008), at(wide * 0.38, tall * 0.12, 0.012)], 0.045, 0.012, new Vector3(0, 0, -1)), key === 'schoolBag' ? base : cloth);
    }
  };
  /** A strap down the front, with a buckle. */
  const held = (x: number, from: XYZ, to: XYZ) => {
    parts.add(strap([new Vector3(x + from[0], from[1], from[2]), new Vector3(x, (from[1] + to[1]) / 2, Math.max(from[2], to[2]) + 0.006), new Vector3(x + to[0], to[1], to[2])], 0.02, 0.003, FRONT), web);
    parts.box([0.027, 0.026, 0.01], buckle, [x, (from[1] + to[1]) / 2, Math.max(from[2], to[2]) + 0.011]);
  };

  if (key === 'rucksack') {
    const body: Sack = { wide: 0.31, tall: 0.42, deep: 0.155, top: 0.1, base: 0.035 };
    parts.add(sack(body), cloth).add(sack({ ...body, upto: 0.1, over: 0.0022 }), base);
    const pocket: Sack = { wide: 0.235, tall: 0.19, deep: 0.07, top: 0.045, base: 0.03, full: 0.25 };
    parts.add(sack(pocket), cloth, [0, 0.045, 0.13]).add(sack({ ...pocket, upto: 0.055, over: 0.002 }), base, [0, 0.045, 0.13]);
    zip(body, 0.2);
    parts.add(tube(overTop(pocket, 0.11), 0.0022, 50, 6), piping, [0, 0.045, 0.13]);
    for (const way of [-1, 1]) parts.add(sack({ wide: 0.05, tall: 0.15, deep: 0.1, top: 0.012, base: 0.03, square: 2.6 }), web, [way * 0.158, 0.03, 0.025]);
    parts.add(strap([new Vector3(0, 0.372, 0.14), new Vector3(0, 0.3, 0.171), new Vector3(0, 0.215, 0.2)], 0.024, 0.003, FRONT), base);
    parts.box([0.034, 0.03, 0.01], buckle, [0, 0.262, 0.187], [-0.25, 0, 0]);
    pulled(-0.075, 0.21, 0.166);
    loop(0.418, 0.035);
    shoulders(0.42, 0.31);
  } else if (key === 'schoolBag') {
    const body: Sack = { wide: 0.33, tall: 0.42, deep: 0.15, top: 0.055, base: 0.03, square: 4.6 };
    parts.add(sack(body), cloth).add(sack({ ...body, upto: 0.06, over: 0.0022 }), base);
    const pocket: Sack = { wide: 0.27, tall: 0.22, deep: 0.065, top: 0.035, base: 0.025, full: 0.2, square: 4.4 };
    parts.add(sack(pocket), base, [0, 0.03, 0.128]);
    zip(body, 0.16, 0.22);
    parts.add(tube(overTop(pocket, 0.1, 0.22), 0.0024, 50, 6), web, [0, 0.03, 0.128]);
    // So that cars can see who's wearing it.
    parts.box([0.17, 0.022, 0.004], shiny('#d9dcd6', 0.25, 0.3, 0.9), [0, 0.125, 0.206]);
    parts.box([0.07, 0.045, 0.004], dull('#e9e3d0', 0.9), [0, 0.2, 0.2035]);
    for (const way of [-1, 1]) parts.add(sack({ wide: 0.045, tall: 0.14, deep: 0.1, top: 0.012, base: 0.025, square: 2.6 }), web, [way * 0.17, 0.03, 0.022]);
    pulled(-0.08, 0.215, 0.2);
    pulled(0.1, 0.375, 0.163);
    loop(0.418, 0.035);
    shoulders(0.42, 0.33);
  } else if (key === 'holdall') {
    // It's the same sort of thing as the others, lying on its side.
    const body: Sack = { wide: 0.27, tall: 0.6, deep: 0.25, top: 0.02, base: 0.02, square: 2.9, full: 0.08 };
    const lying: XYZ = [0, 0, Math.PI / 2];
    const turned = (geometry: BufferGeometry, material: MeshStandardMaterial, x: number) => parts.add(geometry, material, [x, 0.137, 0.01], lying);
    turned(sack(body), cloth, 0.3);
    for (const way of [-1, 1]) {
      // Its ends, and the webbing that goes right round it and up into the handles.
      turned(sack({ ...body, tall: 0.05, top: 0.02, over: 0.0024 }), base, way > 0 ? 0.303 : -0.253);
      const band = Array.from({ length: 24 }, (_, k): XYZ => {
        const at = onSack({ ...body, over: 0.0025 }, 0.3, (k / 24) * Math.PI * 2);
        return [0, at.x, at.z];
      });
      for (const edge of [-0.009, 0, 0.009]) parts.add(tube(band, 0.0045, 60, 5, true), web, [way * 0.13 + edge, 0.137, 0.01]);
    }
    for (const z of [0.09, 0.175]) parts.add(tube([[-0.13, 0.262, z], [-0.118, 0.3, z + (z - 0.13) * 0.3], [-0.06, 0.328, 0.13 + (z - 0.13) * 0.5], [0.06, 0.328, 0.13 + (z - 0.13) * 0.5], [0.118, 0.3, z + (z - 0.13) * 0.3], [0.13, 0.262, z]], 0.007, 50, 7), web);
    parts.add(tube(Array.from({ length: 9 }, (_, k): XYZ => [-0.27 + k * 0.0675, 0.2735 + Math.sin(k * 2.1) * 0.0012, 0.135]), 0.003, 40, 6), piping);
    parts.box([0.03, 0.0035, 0.006], pull, [0.2, 0.278, 0.139], [0, 0.4, 0]);
    parts.box([0.1, 0.04, 0.003], dull(skin.web, 0.9), [0, 0.15, 0.2735]);
  } else {
    const big = key === 'bigRucksack';
    const [wide, tall, deep] = big ? [0.4, 0.6, 0.27] : [0.33, 0.5, 0.21];
    const under = big ? 0.13 : 0.1;
    const lift: XYZ = [0, under, 0];
    const body: Sack = { wide, tall, deep, top: 0.05, base: 0.04, square: 3.6 };
    // Its harder bottom is under it as well as round it.
    parts.add(sack(body), cloth, lift).add(sack({ ...body, upto: tall * 0.24, over: 0.0024 }), base, [0, under - 0.003, 0]);
    // Its hood, buckled down over the top.
    const cap: Sack = { wide: wide * 1.06, tall: big ? 0.13 : 0.1, deep: deep * 1.1, top: 0.05, base: 0.025, square: 3.4 };
    const over: XYZ = [0, under + tall - 0.055, -0.006];
    parts.add(sack(cap), cloth, over);
    parts.add(tube(overTop({ ...cap, tall: cap.tall }, 0.05, 0.24), 0.0024, 50, 6), piping, over);
    for (const way of [-1, 1]) {
      held(way * wide * 0.27, [0, under + tall - 0.03, deep * 1.06], [0, under + tall * 0.55, deep * 1.05]);
      // Long enough for something to stand up in, and strapped in at the top.
      parts.add(sack({ wide: 0.075, tall: tall * 0.62, deep: deep * 0.62, top: 0.02, base: 0.03, square: 2.8 }), base, [way * (wide / 2 + 0.016), under + 0.02, deep * 0.16]);
      parts.add(strap([new Vector3(way * (wide / 2 + 0.03), under + tall * 0.78, deep * 0.16), new Vector3(way * (wide / 2 + 0.014), under + tall * 0.79, deep * 0.5), new Vector3(way * (wide / 2 - 0.01), under + tall * 0.78, deep * 0.86)], 0.016, 0.003, new Vector3(way, 0, 0)), web);
      // What goes round your hips.
      parts.add(strap([new Vector3(way * wide * 0.3, under + 0.05, 0.006), new Vector3(way * wide * 0.5, under + 0.045, -0.02), new Vector3(way * wide * 0.62, under + 0.03, 0.03)], 0.05, 0.012, new Vector3(0, 0, -1)), base);
    }
    const pocket: Sack = { wide: wide * 0.64, tall: tall * 0.42, deep: 0.055, top: 0.03, base: 0.025, full: 0.3 };
    parts.add(sack(pocket), big ? base : cloth, [0, under + 0.035, deep * 0.92]);
    parts.add(tube(overTop(pocket, tall * 0.25, 0.24), 0.0022, 50, 6), piping, [0, under + 0.035, deep * 0.92]);
    rolled(parts, under * 0.5, wide * 1.06, big ? '#7b8f5a' : '#5a7fa0', [0, under * 0.5, deep * 0.5], web);
    pulled(-wide * 0.18, under + tall * 0.27, deep * 0.92 + 0.07);
    loop(under + tall + 0.045, 0.03);
    shoulders(under + tall, wide);
    if (big) {
      // Everywhere it's been, sewn on.
      const face = deep * 0.92 + 0.0625;
      for (const [x, y, colour, mark, turn] of [[-0.075, 0.2, '#e8c34a', '#2f5f98', 0.12], [0.06, 0.24, '#e9e2cf', '#b8432f', -0.15], [-0.02, 0.11, '#3f8a63', '#f0e3b8', -0.05]] as const) {
        parts.rod(0.027, 0.004, dull(colour, 0.9), [x, under + y - 0.03, face], [Math.PI / 2, 0, turn], 20);
        parts.add(tube([[x - 0.016, under + y - 0.036, face + 0.003], [x - 0.005, under + y - 0.02, face + 0.003], [x + 0.004, under + y - 0.033, face + 0.003], [x + 0.016, under + y - 0.024, face + 0.003]], 0.003, 16, 5), dull(mark, 0.9));
      }
    }
  }
  return parts;
}

/** Round your waist, lying on its back with its belt done up behind it. */
export function bumBag(look: string): Group {
  const skin = skinOf('bumBag', look);
  const { cloth, base, web, buckle, pull } = materialsOf(skin);
  const parts = new Parts();
  const body: Sack = { wide: 0.25, tall: 0.145, deep: 0.075, top: 0.03, base: 0.055, full: 0.22, square: 2.9 };
  const flat: XYZ = [-Math.PI / 2, 0, 0];
  parts.add(sack(body), cloth, [0, 0, 0.0725], flat);
  parts.add(sack({ ...body, upto: 0.06, over: 0.002 }), base, [0, 0, 0.0725], flat);
  parts.add(tube(Array.from({ length: 9 }, (_, k): XYZ => [-0.095 + k * 0.02375, -0.009 * Math.abs(k / 4 - 1) ** 3, 0]), 0.0028, 30, 6), dull('#22201e', 0.8), [0, 0.0835, -0.03]);
  parts.box([0.006, 0.0035, 0.03], pull, [-0.085, 0.086, -0.018], [0, 0.3, 0]);
  for (const way of [-1, 1]) {
    const at = (x: number, y: number, z: number) => new Vector3(way * x, y, z);
    parts.add(strap([at(0.11, 0.03, 0.005), at(0.138, 0.02, -0.012), at(0.142, 0.014, -0.05), at(0.11, 0.01, -0.09), at(0.02, 0.008, -0.104)], 0.03, 0.003), web);
  }
  parts.box([0.05, 0.014, 0.034], buckle, [0, 0.012, -0.104]);
  return parts.build();
}

/** Done up, and laid flat: a pouch, a loop to put something through, and a buckle. */
export function toolBelt(look: string): Group {
  const skin = skinOf('toolBelt', look);
  const hide = new MeshStandardMaterial({ map: once('bag-cloth', canvasCloth), color: skin.cloth, roughness: 0.62, side: DoubleSide });
  const dark = new MeshStandardMaterial({ map: once('bag-cloth', canvasCloth), color: skin.base, roughness: 0.66, side: DoubleSide });
  const brass = shiny('#b08d4a', 0.35, 0.9, 0.7);
  const thread = dull('#c9ab74', 0.9);
  const parts = new Parts();
  const wide = 0.044;
  const at = (angle: number, y: number) => new Vector3(Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.6 * 0.112, y, Math.sign(Math.sin(angle)) * Math.abs(Math.sin(angle)) ** 0.8 * 0.062);
  // Round once, and over itself where it's buckled.
  parts.add(strap(Array.from({ length: 33 }, (_, k) => at(-1.9 + (k / 32) * Math.PI * 2.16, 0.005 + Math.max(k - 29, 0) * 0.0022)), wide, 0.005), hide);
  for (const side of [-1, 1]) {
    const edge = Array.from({ length: 34 }, (_, k): XYZ => {
      const { x, z } = at(-1.78 + (k / 33) * Math.PI * 1.92, 0);
      const out = 1 + (side * (wide / 2 - 0.005)) / Math.hypot(x, z);
      return [x * out, 0.0078, z * out];
    });
    parts.add(tube(edge, 0.0009, 90, 4), thread);
  }
  // Its buckle, and the holes it might have gone through.
  const buckle: XYZ[] = [[-0.052, 0.014, -0.088], [-0.018, 0.014, -0.088], [-0.018, 0.014, -0.034], [-0.052, 0.014, -0.034]];
  parts.add(tube(buckle, 0.0036, 60, 7, true), brass);
  parts.add(tube([[-0.052, 0.015, -0.061], [-0.035, 0.0175, -0.061], [-0.016, 0.0165, -0.061]], 0.0022, 10, 6), brass);
  for (const x of [0.006, 0.026, 0.046]) parts.rod(0.0028, 0.001, dull('#17120e', 1), [x, 0.0085, -0.061], undefined, 10);
  // The pouch, with its flap done up.
  const pouch = (x: number, w: number, long: number, tall: number, z: number) => {
    parts.add(new RoundedBoxGeometry(w, tall, long, pieces(4, 1), Math.min(tall / 2 - 0.0005, 0.012)), dark, [x, 0.008 + tall / 2, z]);
    parts.add(new RoundedBoxGeometry(w + 0.006, 0.006, long * 0.46, pieces(3, 1), 0.0028), hide, [x, 0.0095 + tall, z - long * 0.26], [0.05, 0, 0]);
    parts.ball([0.005, 0.003, 0.005], brass, [x, 0.0135 + tall, z - long * 0.09], undefined, 10);
  };
  pouch(0.05, 0.084, 0.082, 0.032, 0.046);
  parts.add(strap([new Vector3(-0.075, 0.009, 0.036), new Vector3(-0.07, 0.03, 0.05), new Vector3(-0.055, 0.036, 0.062), new Vector3(-0.04, 0.03, 0.074), new Vector3(-0.034, 0.009, 0.086)], 0.016, 0.004), dark);
  for (const [x, z] of [[-0.075, 0.036], [-0.034, 0.086]] as const) parts.ball([0.004, 0.003, 0.004], brass, [x, 0.012, z], undefined, 8);
  return parts.build();
}

/** The sizes they are done up: width, height and depth. Straps and all, so nothing goes into the wall one's hung on. */
const SIZES: Record<BagKey, readonly [number, number, number]> = { rucksack: [0.35, 0.44, 0.24], schoolBag: [0.37, 0.44, 0.24], holdall: [0.62, 0.33, 0.29], hikingRucksack: [0.45, 0.66, 0.34], bigRucksack: [0.52, 0.8, 0.4] };
const STRAPS = 0.046;

/** What `units.ts` needs to make something you can keep things in out of one: how it looks shut, and what it's like inside. */
export function bagParts(key: BagKey, look: string) {
  const skin = skinOf(key, look);
  const { cloth } = materialsOf(skin);
  const shut = closedBag(key, look).build();
  if (key !== 'holdall') shut.position.z = STRAPS;
  return { shut, size: SIZES[key], cloth, inside: dull(skin.lining[1], 1), edge: ring(oblong(DRAWER.width / S, DRAWER.depth / S, { top: 0, bottom: 0 }, 0.004, 0.03), 0.014, 0, 0.017, 0.9) };
}
