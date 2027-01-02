/**
 * Houseplants, dead and alive, in whatever pot somebody had. The pot's the item's look. What's growing in it is its
 * state: which seeds, how far they've got, and how badly they want watering. Metres.
 */
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, type Group, type MeshStandardMaterial, MeshStandardMaterial as Standard, PlaneGeometry, TorusGeometry } from 'three';
import { between, makeRng, type Rng } from '../rng';
import { dull, Parts, pieces, shiny, type State, tube, type XYZ } from './build';
import { lying, picture } from './ornaments';
import { speckle } from './paint';

const TAU = Math.PI * 2;
/** How high the soil is, in every pot. */
const SOIL = 0.133;

/** The pots are all the same size, near enough, so what's in one would go in any. */
function pot(parts: Parts, look: string): void {
  if (look === 'blue') {
    const glaze = shiny('#2f4f6e', 0.16, 0, 0.85);
    parts.turned([[0, 0], [0.05, 0], [0.056, 0.006], [0.077, 0.05], [0.083, 0.09], [0.078, 0.128], [0.08, 0.142], [0.084, 0.148], [0.074, 0.149], [0.071, 0.13], [0, 0.13]], glaze, [0, 0, 0]);
    parts.add(new TorusGeometry(0.0795, 0.0022, pieces(6, 4), pieces(36, 10)), shiny('#c9bd98', 0.3, 0, 0.5), [0, 0.125, 0], [Math.PI / 2, 0, 0]);
  } else if (look === 'ribbed') {
    const china = shiny('#d3cdbe', 0.3, 0, 0.5);
    const shape = new CylinderGeometry(0.079, 0.058, 0.146, pieces(56, 14), 1, true);
    const at = shape.getAttribute('position');
    for (let i = 0; i < at.count; i++) {
      const [x, z] = [at.getX(i), at.getZ(i)];
      const rib = 1 + 0.034 * Math.cos(Math.atan2(z, x) * 14);
      at.setX(i, x * rib);
      at.setZ(i, z * rib);
    }
    shape.computeVertexNormals();
    parts.add(shape, china, [0, 0.075, 0]);
    parts.turned([[0.0745, 0.142], [0.082, 0.146], [0.0835, 0.1515], [0.077, 0.152], [0.072, 0.13], [0, 0.13]], china, [0, 0, 0]);
    parts.rod(0.056, 0.004, china, [0, 0.002, 0], undefined, 24);
  } else if (look === 'tin') {
    const label = picture('pot-tin', 512, 160, (ctx) => {
      ctx.fillStyle = '#8a3324';
      ctx.fillRect(0, 0, 512, 160);
      ctx.fillStyle = '#d9c68e';
      for (const x of [0, 256]) {
        ctx.beginPath();
        ctx.ellipse(x + 128, 80, 100, 58, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#5a1f16';
      ctx.textAlign = 'center';
      ctx.font = 'bold 32px Georgia, serif';
      for (const x of [128, 384]) ctx.fillText('CREAM', x, 74), ctx.fillText('CRACKERS', x, 108);
      const rng = makeRng(7);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = `rgba(70,40,20,${rng() * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(rng() * 512, rng() < 0.5 ? rng() * 14 : 160 - rng() * 14, 4 + rng() * 12, 2 + rng() * 6, 0, 0, 7);
        ctx.fill();
      }
      speckle(ctx, rng, 2400, 0.16);
    });
    parts.add(new CylinderGeometry(0.074, 0.074, 0.146, pieces(36, 11), 1, true), new Standard({ map: label, roughness: 0.45 }), [0, 0.073, 0]);
    const steel = shiny('#8a8b88', 0.4, 0.7, 0.7);
    for (const y of [0.002, 0.146]) parts.add(new TorusGeometry(0.0745, 0.0021, pieces(6, 4), pieces(36, 11)), steel, [0, y, 0], [Math.PI / 2, 0, 0]);
    parts.add(new CylinderGeometry(0.0735, 0.0735, 0.002, pieces(24, 9)), steel, [0, 0.002, 0]);
  } else if (look === 'face') {
    const clay = shiny('#b98d62', 0.5, 0, 0.3);
    const dark = dull('#3a2619', 0.8);
    parts.turned([[0, 0], [0.056, 0], [0.066, 0.01], [0.082, 0.06], [0.083, 0.095], [0.075, 0.135], [0.078, 0.147], [0.07, 0.148], [0.067, 0.13], [0, 0.13]], clay, [0, 0, 0]);
    // Somebody's pleased about something.
    for (const side of [-1, 1]) {
      parts.add(tube([[side * 0.046, 0.088, 0.0695], [side * 0.033, 0.0965, 0.0778], [side * 0.02, 0.088, 0.0808]], 0.0021, 12, 6), dark);
      parts.ball([0.011, 0.007, 0.003], shiny('#b5634c', 0.6, 0, 0.2), [side * 0.05, 0.068, 0.0645], [0, side * 0.7, 0], 12);
      parts.ball([0.0085, 0.014, 0.009], clay, [side * 0.0845, 0.083, 0], undefined, 12);
    }
    parts.ball([0.009, 0.012, 0.011], clay, [0, 0.074, 0.084], undefined, 14);
    parts.add(tube([[-0.027, 0.056, 0.0765], [-0.013, 0.046, 0.0795], [0, 0.0435, 0.0805], [0.013, 0.046, 0.0795], [0.027, 0.056, 0.0765]], 0.0022, 18, 6), dark);
  } else {
    parts.turned([[0, 0], [0.052, 0], [0.072, 0.118], [0.08, 0.119], [0.083, 0.148], [0.074, 0.149], [0.07, 0.13], [0, 0.13]], dull('#94583c', 0.95), [0, 0, 0]);
  }
}

/** Leaves and petals are folded down the middle, with a droop. They're gathered up and added all at once. */
export class Foliage {
  readonly #sheets = new Map<MeshStandardMaterial, number[]>();
  constructor(readonly parts: Parts) {}

  /**
   * One leaf, from `at`, going the way of `yaw` and up by `rise` radians. `shape` is how wide it is along its length, out of 1.
   * `bend` is how far it falls over by the end, in radians, and `fold` how deep the crease is.
   */
  leaf(material: MeshStandardMaterial, at: XYZ, yaw: number, rise: number, long: number, wide: number, shape: readonly number[], bend = 0.9, fold = 0.35): void {
    const rows = Math.max(Math.round(pieces(shape.length - 1, 2)), 2);
    const sheet = this.#sheets.get(material) ?? [];
    this.#sheets.set(material, sheet);
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    let [out, up] = [0, 0];
    const line: [XYZ, XYZ, XYZ][] = [];
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const f = t * (shape.length - 1);
      const k = Math.min(Math.floor(f), shape.length - 2);
      const half = ((shape[k]! + (shape[k + 1]! - shape[k]!) * (f - k)) * wide) / 2;
      const angle = rise - bend * t;
      if (i) {
        out += (Math.cos(angle) * long) / rows;
        up += (Math.sin(angle) * long) / rows;
      }
      const lift = half * fold;
      const on = (side: number, high: number): XYZ => [at[0] + c * out - s * side, at[1] + up + high, at[2] + s * out + c * side];
      line.push([on(-half, lift), on(0, 0), on(half, lift)]);
    }
    for (let i = 0; i < rows; i++) {
      for (const k of [0, 1] as const) {
        const [a, b, d, e] = [line[i]![k]!, line[i]![k + 1]!, line[i + 1]![k]!, line[i + 1]![k + 1]!];
        sheet.push(...a, ...b, ...d, ...b, ...e, ...d);
      }
    }
  }

  done(): void {
    for (const [material, points] of this.#sheets) {
      const sheet = new BufferGeometry();
      sheet.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
      sheet.setAttribute('uv', new BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
      sheet.computeVertexNormals();
      this.parts.add(sheet, material);
    }
  }
}

export const OVAL = [0.16, 0.7, 1, 0.86, 0.4, 0.02];
const LANCE = [0.2, 0.8, 1, 0.75, 0.35, 0.02];
export const LOBED = [0.3, 0.95, 0.7, 1, 0.55, 0.05];
const PETAL = [0.3, 0.8, 1, 0.7];

export const leafy = (tone: string): MeshStandardMaterial => {
  const material = dull(tone, 0.78);
  material.side = DoubleSide;
  return material;
};

/** How the leaves and stems look: fresh, thirsty, or nearly done for. */
export const GREENS = [
  { stem: '#5d7a3e', leaf: '#4c7a38', pale: '#7d9c4c' },
  { stem: '#75803f', leaf: '#74803a', pale: '#98974c' },
  { stem: '#8a7a42', leaf: '#8d7c3e', pale: '#a58d4e' },
] as const;

type Growing = { readonly leaves: Foliage; readonly parts: Parts; readonly rng: Rng; readonly grown: number; readonly flowers: boolean; readonly sag: number; readonly stem: MeshStandardMaterial; readonly leaf: MeshStandardMaterial; readonly pale: MeshStandardMaterial };
const colour = (tone: string, rough = 0.7) => {
  const material = dull(tone, rough);
  material.side = DoubleSide;
  return material;
};

/** Canes, tied at the top, for anything that climbs. */
function canes(parts: Parts, tall: number): (i: number, t: number) => XYZ {
  const cane = dull('#a88a52', 0.8);
  const on = (i: number, t: number): XYZ => {
    const a = (i / 3) * TAU + 0.5;
    const r = 0.052 * (1 - t * 0.84);
    return [Math.cos(a) * r, SOIL - 0.01 + tall * t, Math.sin(a) * r];
  };
  for (let i = 0; i < 3; i++) parts.add(tube([on(i, 0), on(i, 1.04)], 0.0022, 2, 5), cane);
  parts.add(new TorusGeometry(0.0105, 0.0017, pieces(5, 4), pieces(12, 6)), dull('#8e3b2c', 0.9), [0, SOIL - 0.01 + tall * 0.96, 0], [Math.PI / 2, 0, 0]);
  return on;
}

/** Winds up the canes, with leaves all the way and whatever flowers it has. */
function climber(growing: Growing, tall: number, flower: (at: XYZ, yaw: number) => void, leafShape: readonly number[], leafSize: number): void {
  const { leaves, parts, rng, grown, flowers, sag, stem, leaf, pale } = growing;
  const on = canes(parts, tall);
  for (let i = 0; i < 3; i++) {
    const top = Math.min(0.24 + grown * 0.78 - i * 0.05, 1);
    const turns = 3.2 * top;
    const at = (t: number): XYZ => {
      const [x, y, z] = on(i, t * top);
      const a = t * turns * TAU + i * 2;
      return [x + Math.cos(a) * 0.006, y, z + Math.sin(a) * 0.006];
    };
    parts.add(tube(Array.from({ length: 15 }, (_, k) => at(k / 14)), 0.0016, 46, 4), stem);
    const count = Math.round(3 + grown * 8);
    for (let k = 1; k <= count; k++) {
      const t = k / count;
      const spot = at(t);
      const yaw = (i / 3) * TAU + 0.5 + between(rng, -1.5, 1.5);
      const size = leafSize * between(rng, 0.75, 1.1) * (1.15 - t * 0.45);
      leaves.leaf(k % 3 ? leaf : pale, spot, yaw, 0.5 - sag * 1.2, size, size * 0.78, leafShape, 1 + sag * 0.8);
      if (flowers && k % 2 === (i % 2) && t > 0.25) flower([spot[0] + Math.cos(yaw + 1) * 0.012, spot[1] + 0.004, spot[2] + Math.sin(yaw + 1) * 0.012], yaw + 1);
    }
  }
}

/** Stalks from the middle, each leaning its own way. Calls back with where each one's tip is. */
function stalks(growing: Growing, count: number, tall: number, spread: number, thick: number, tip: (at: XYZ, yaw: number, i: number, along: (t: number) => XYZ) => void): void {
  const { parts, rng, sag, stem } = growing;
  for (let i = 0; i < count; i++) {
    const yaw = (i / count) * TAU + between(rng, -0.35, 0.35);
    const high = tall * between(rng, 0.72, 1);
    const out = spread * between(rng, 0.55, 1) * (1 + sag * 0.6);
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    const along = (t: number): XYZ => [c * (0.01 + out * t ** 1.7), SOIL + high * (t - sag * 0.42 * t ** 3), s * (0.01 + out * t ** 1.7)];
    parts.add(tube([along(0), along(0.35), along(0.7), along(1)], thick, 10, 5), stem);
    tip(along(1), yaw, i, along);
  }
}

const flat = (growing: Growing, material: MeshStandardMaterial, at: XYZ, petals: number, long: number, wide: number, rise: number, bend = 0.4, start = 0) => {
  for (let p = 0; p < petals; p++) growing.leaves.leaf(material, at, start + (p / petals) * TAU, rise, long, wide, PETAL, bend, 0.16);
};

/** Each kind of seed, in the order of the catalogue. `tall` is when it's fully grown, above the soil. */
const KINDS: readonly ((growing: Growing) => void)[] = [
  // Marrow: big rough leaves going everywhere, and yellow trumpets.
  (growing) => {
    const { leaves, parts, grown, flowers, sag, leaf, pale } = growing;
    const yellow = colour('#d9a22e');
    stalks(growing, 4 + Math.round(grown * 3), 0.08 + grown * 0.1, 0.05 + grown * 0.055, 0.0032, (at, yaw, i) => {
      const size = 0.05 + grown * 0.05;
      leaves.leaf(i % 3 ? leaf : pale, [at[0] * 0.8, at[1], at[2] * 0.8], yaw, 0.35 - sag, size, size * 1.06, LOBED, 0.9 + sag, 0.28);
      if (flowers && i % 3 === 0) flat(growing, yellow, [at[0] * 0.5, at[1] * 0.96, at[2] * 0.5], 5, 0.034, 0.024, 1.0 - sag, 0.9, yaw);
    });
    if (flowers) parts.ball([0.021, 0.02, 0.048], shiny('#5f7a34', 0.4, 0, 0.35), [0.04, SOIL + 0.018, 0.034], [0, 0.9, 0], 16);
  },
  // Sweet peas: three colours of them, up canes.
  (growing) => {
    const tones = ['#b0608c', '#d9b9c4', '#6f4f8a'].map((tone) => colour(tone));
    let n = 0;
    climber(growing, 0.27, (at, yaw) => {
      const tone = tones[n++ % 3]!;
      growing.leaves.leaf(tone, at, yaw, 1.5, 0.02, 0.026, PETAL, -0.5, 0.2);
      growing.leaves.leaf(tone, at, yaw, 0.5, 0.014, 0.014, PETAL, 0.4, 0.5);
    }, LANCE, 0.033);
  },
  // Runner beans: the same way up, with more leaf, red flowers, and a few beans.
  (growing) => {
    const red = colour('#b5352a');
    const bean = colour('#5d8a3c', 0.6);
    let n = 0;
    climber(growing, 0.28, (at, yaw) => {
      if (n++ % 3 === 2) growing.leaves.leaf(bean, at, yaw, -0.9, 0.058, 0.0085, [0.5, 1, 0.9, 1, 0.2], 0.5, 0.5);
      else flat(growing, red, at, 3, 0.012, 0.011, 0.9, 0.2, yaw);
    }, OVAL, 0.05);
  },
  // Poppies: all stalk, and then that red.
  (growing) => {
    const { leaves, parts, rng, grown, flowers, sag, leaf, stem } = growing;
    const red = colour('#bb3322', 0.55);
    const black = dull('#1b1517', 0.8);
    for (let i = 0; i < 6 + grown * 5; i++) leaves.leaf(leaf, [0, SOIL, 0], i * 2.4, 0.9 - sag, 0.06 + grown * 0.04, 0.022, LOBED, 1.3 + sag);
    if (grown > 0.4) {
      stalks(growing, 5, 0.1 + grown * 0.16, 0.07, 0.0014, (at, yaw, i) => {
        if (!flowers || i === 4) return void parts.ball([0.0065, 0.009, 0.0065], stem, [at[0], at[1] - 0.004, at[2]], [0, 0, 0.5], 9);
        const lean = between(rng, 0.4, 0.7) - sag * 0.6;
        flat(growing, red, at, 4, 0.031, 0.04, lean, 0.25, yaw);
        parts.ball([0.0058, 0.0045, 0.0058], black, [at[0], at[1] + 0.004, at[2]], undefined, 9);
      });
    }
  },
  // Sunflowers: two, and one's always the taller.
  (growing) => {
    const { leaves, parts, grown, flowers, sag, leaf, pale } = growing;
    const gold = colour('#d99a24');
    const seed = dull('#3d2717', 0.95);
    stalks(growing, 2, 0.12 + grown * 0.17, 0.03, 0.0042, (at, yaw, i, along) => {
      const pairs = 2 + Math.round(grown * 2);
      for (let k = 1; k <= pairs; k++) for (const side of [0, Math.PI]) leaves.leaf(k % 2 ? leaf : pale, along((k / (pairs + 1)) * 0.95), yaw + k * 1.57 + side, 0.5 - sag, 0.03 + grown * 0.035, 0.03 + grown * 0.02, OVAL, 1 + sag);
      if (!flowers) return void parts.ball([0.012, 0.01, 0.012], leaf, at, undefined, 10);
      // It faces outwards, and a bit up.
      const face = yaw + (i ? 0.4 : -0.3);
      const [c, s] = [Math.cos(face), Math.sin(face)];
      const r = i ? 0.02 : 0.025;
      const lift = 0.35 - sag * 0.8;
      const disc = new CylinderGeometry(r, r * 0.9, 0.008, pieces(20, 8));
      disc.rotateZ(-Math.PI / 2 + lift);
      disc.rotateY(-face);
      const middle: XYZ = [at[0] + c * 0.01, at[1] + 0.006, at[2] + s * 0.01];
      parts.add(disc, seed, middle);
      for (let p = 0; p < 15; p++) {
        const a = (p / 15) * TAU;
        const petal = new PlaneGeometry(0.0115, r * 1.15, 1, pieces(2, 1));
        petal.translate(0, r * 1.45, 0);
        petal.rotateX(0.16);
        petal.rotateZ(a);
        petal.rotateX(-lift);
        petal.rotateY(Math.PI / 2 - face);
        parts.add(petal, gold, middle);
      }
    });
  },
  // Nasturtiums: round leaves spilling over the side, with orange among them.
  (growing) => {
    const { leaves, rng, grown, flowers, sag, leaf, pale } = growing;
    const tones = [colour('#cf5f22'), colour('#d98f2a')];
    stalks(growing, 7 + Math.round(grown * 9), 0.03 + grown * 0.09, 0.05 + grown * 0.07, 0.0013, (at, yaw, i) => {
      const low: XYZ = [at[0], at[1] - (i % 3 === 0 ? grown * 0.05 : 0), at[2]];
      // Round, and held flat like a plate.
      const size = (0.018 + grown * 0.014) * between(rng, 0.8, 1.15);
      for (const turn of [0, Math.PI]) leaves.leaf(i % 4 ? leaf : pale, low, yaw + turn, 0.15 - sag * 0.7, size, size * 1.7, [1, 0.96, 0.8, 0.42], 0.2 + sag, 0.1);
      if (flowers && i % 3 === 1) flat(growing, tones[i % 2]!, [low[0] * 1.04, low[1] + 0.02, low[2] * 1.04], 5, 0.02, 0.017, 0.75 - sag, 0.4, yaw);
    });
  },
  // Basil: a round green bush, and not much else to say about it.
  (growing) => {
    const { leaves, rng, grown, sag, leaf, pale } = growing;
    stalks(growing, 5 + Math.round(grown * 5), 0.06 + grown * 0.12, 0.03 + grown * 0.04, 0.0018, (_, yaw, i, along) => {
      const rows = 2 + Math.round(grown * 3);
      for (let k = 1; k <= rows; k++) {
        for (const side of [0, Math.PI]) {
          const size = (0.024 + grown * 0.016) * between(rng, 0.8, 1.1);
          leaves.leaf((i + k) % 3 ? leaf : pale, along(0.25 + (k / rows) * 0.75), yaw + k * 1.57 + side, 0.55 - sag, size, size * 0.66, OVAL, 1 + sag, 0.5);
        }
      }
    });
  },
  // A spider plant: long striped leaves, and babies on strings.
  (growing) => {
    const { leaves, parts, rng, grown, flowers, sag, leaf, pale } = growing;
    const cream = leafy('#b9bd84');
    for (let i = 0; i < 12 + grown * 22; i++) {
      const yaw = i * 2.399 + between(rng, -0.2, 0.2);
      const long = (0.07 + grown * 0.13) * between(rng, 0.7, 1.1);
      const rise = between(rng, 0.7, 1.35) - sag * 0.7;
      leaves.leaf(i % 3 === 0 ? cream : i % 3 === 1 ? leaf : pale, [Math.cos(yaw) * 0.01, SOIL, Math.sin(yaw) * 0.01], yaw, rise, long, 0.0135, [0.7, 1, 0.95, 0.7, 0.35, 0.02], 1.9 + sag * 0.5, 0.5);
    }
    if (!flowers) return;
    for (const yaw of [0.6, 2.9, 4.7]) {
      const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
      const end: XYZ = [c * 0.128, SOIL - 0.02, s * 0.128];
      parts.add(tube([[c * 0.01, SOIL + 0.02, s * 0.01], [c * 0.06, SOIL + 0.11, s * 0.06], [c * 0.108, SOIL + 0.07, s * 0.108], end], 0.0012, 16, 4), pale);
      for (let k = 0; k < 7; k++) leaves.leaf(k % 2 ? leaf : cream, end, k * 0.9 + yaw, 0.4, 0.034, 0.006, LANCE, 1.1, 0.4);
    }
  },
];
/** How many kinds of thing there are to grow. */
export const GROWS = KINDS.length;
/** Sown, up, half grown, grown. */
export const STAGES = 4;

/** What nobody watered. */
function dead(parts: Parts): void {
  const stem = dull('#6d5434', 0.95);
  const leaf = dull('#7f6539', 0.95);
  leaf.side = DoubleSide;
  const rng = makeRng(331);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * TAU + between(rng, -0.3, 0.3);
    const out = between(rng, 0.05, 0.11);
    const tall = between(rng, 0.17, 0.29);
    const droop = between(rng, 0.02, 0.09);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    parts.add(tube([[c * 0.012, 0.132, s * 0.012], [c * out * 0.45, 0.132 + tall * 0.7, s * out * 0.45], [c * out, 0.132 + tall, s * out], [c * (out + 0.03), 0.132 + tall - droop, s * (out + 0.03)]], 0.0021, 14, 5), stem);
    // Curled, papery leaves hanging where they died.
    for (const [t, size] of [[0.62, 0.042], [1, 0.055]] as const) {
      const blade = new PlaneGeometry(size * 0.42, size, pieces(4, 1), pieces(6, 2));
      const p = blade.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const [x, y] = [p.getX(k), p.getY(k)];
        const along = y / size + 0.5;
        p.setXYZ(k, x * Math.sin(Math.PI * Math.min(0.97, along + 0.06)) * 1.2, y - size / 2, Math.abs(x) * 0.7 + Math.sin(along * 4) * 0.007);
      }
      blade.computeVertexNormals();
      const reach = t === 1 ? out + 0.03 : out * 0.5;
      parts.add(blade, leaf, [c * reach, 0.132 + (t === 1 ? tall - droop : tall * 0.72), s * reach], [0.35, -angle + Math.PI / 2 + between(rng, -0.5, 0.5), 0]);
    }
  }
}

/** `kind` counts from 1, `stage` is 1 to `STAGES`, and `thirst` is 0 to 2. */
export function plant(look: string, [kind = 0, stage = 0, thirst = 0]: State = []): Group {
  const parts = new Parts();
  pot(parts, look);
  const grow = KINDS[kind - 1];
  const wet = !!grow && thirst === 0;
  parts.add(new CylinderGeometry(0.0735, 0.0735, 0.004, pieces(24, 8)), dull(wet ? '#2b1f17' : '#4a392c', 1), [0, SOIL, 0]);
  if (!grow) dead(parts);
  else {
    const rng = makeRng(kind * 101);
    const crumb = dull(wet ? '#33261c' : '#56442f', 1);
    for (let i = 0; i < 12; i++) {
      const [a, r] = [rng() * TAU, Math.sqrt(rng()) * 0.06];
      parts.box([0.008, 0.005, 0.007], crumb, [Math.cos(a) * r, SOIL + 0.003, Math.sin(a) * r], [rng(), rng() * 3, rng()]);
    }
    const tones = GREENS[Math.min(thirst, 2)]!;
    const [stem, leaf, pale] = [dull(tones.stem, 0.85), leafy(tones.leaf), leafy(tones.pale)];
    const leaves = new Foliage(parts);
    if (stage === 2) {
      // Everything looks the same when it's just come up.
      for (const [x, z, high] of [[0, 0, 0.032], [0.028, 0.014, 0.022], [-0.022, 0.025, 0.026], [0.006, -0.031, 0.019]] as const) {
        const top = SOIL + high * (1 - thirst * 0.2);
        parts.add(tube([[x, SOIL, z], [x + 0.001, SOIL + high * 0.6, z], [x + 0.002, top, z]], 0.0013, 6, 5), stem);
        for (const turn of [0, Math.PI]) leaves.leaf(pale, [x + 0.002, top, z], turn + x * 60, 0.5 - thirst * 0.5, 0.0145, 0.01, OVAL, 0.6, 0.3);
      }
    } else if (stage > 2) grow({ leaves, parts, rng, grown: stage === 3 ? 0.42 : 1, flowers: stage >= 4, sag: thirst * 0.3, stem, leaf, pale });
    leaves.done();
  }
  return lying(parts.solid([0.15, 0.15, 0.15], [0, 0.075, 0]).solid([0.17, 0.26, 0.17], [0, 0.28, 0]).build());
}
