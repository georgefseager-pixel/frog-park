/**
 * Toys made of something hard: plastic, tin and wood. The two official sets are here as well. Made the right way up, facing +z,
 * and laid on their backs if that's how they'd lie in a drawer. Metres.
 */
import { BoxGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { dull, Parts, pieces, plate, shiny, tube, type XYZ } from './build';
import { lying, picture } from './ornaments';
import { limb } from './plush';
import { plank, wood } from './surfaces';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const plastic = (colour: string, rough = 0.42) => shiny(colour, rough, 0, 0.4);
const tin = (colour: string) => shiny(colour, 0.3, 0.55, 0.8);
const eyeball = () => shiny('#14110f', 0.15, 0, 0.9);
const white = () => dull('#ebe6d6', 0.5);
const block = (parts: Parts, size: XYZ, round: number, material: Standard, at: XYZ, turn?: XYZ) => parts.add(new RoundedBoxGeometry(...size, pieces(2, 1), round), material, at, turn);

// Action figures --------------------------------------------------------------------------

/** A body off the same line as all the others, with its joints showing. Everything that makes it somebody goes on afterwards. */
type Hero = { readonly suit: string; readonly trim: string; readonly skin: string; readonly broad?: number; readonly arms?: readonly [lift: number, lift: number]; readonly more: (parts: Parts, suit: Standard, trim: Standard, skin: Standard) => void };
function body(parts: Parts, { broad = 1, arms = [0, 0] }: Hero, suit: Standard, trim: Standard, skin: Standard): void {
  const joint = shiny('#37322e', 0.5, 0, 0.3);
  for (const side of sides) {
    parts.ball([0.0078, 0.0058, 0.0115], trim, [side * 0.0108 * broad, 0.0055, 0.0032], undefined, 14);
    limb(parts, [[side * 0.0108 * broad, 0.0365, 0], [side * 0.0112 * broad, 0.02, -0.001], [side * 0.0108 * broad, 0.0095, 0.0005]], 0.0062, trim, 0.0056);
    parts.rod(0.0047, 0.0125, joint, [side * 0.0108 * broad, 0.0385, 0], [0, 0, Math.PI / 2], 12);
    limb(parts, [[side * 0.0092 * broad, 0.066, 0], [side * 0.0108 * broad, 0.053, 0.001], [side * 0.0108 * broad, 0.0395, 0]], 0.0073, suit, 0.0064);
    const lift = arms[side < 0 ? 0 : 1];
    const [sx, sy] = [side * 0.0195 * broad, 0.0985];
    const elbow: XYZ = [sx + side * 0.0075, sy - 0.0185 + lift * 0.012, 0.0015 + lift * 0.0075];
    const hand: XYZ = [elbow[0] + side * 0.0005, elbow[1] - 0.0165 + lift * 0.024, 0.0065 + lift * 0.019];
    parts.ball([0.0078, 0.0076, 0.0078], suit, [sx, sy, 0], undefined, 14);
    limb(parts, [[sx, sy, 0], elbow], 0.0056, suit, 0.0054);
    limb(parts, [elbow, hand], 0.005, trim, 0.0045);
    parts.ball([0.005, 0.0056, 0.005], skin, [hand[0], hand[1] - 0.0035 + lift * 0.005, hand[2] + lift * 0.0035], undefined, 12);
  }
  parts.ball([0.0125 * broad, 0.0085, 0.0088], trim, [0, 0.0665, 0], undefined, 16);
  parts.ball([0.0125 * broad, 0.0155, 0.0085], suit, [0, 0.0785, 0], undefined, 18);
  parts.ball([0.0185 * broad, 0.0135, 0.0105], suit, [0, 0.0945, 0.0005], undefined, 20);
  parts.rod(0.0045, 0.01, skin, [0, 0.108, 0], undefined, 10);
  parts.ball([0.0092, 0.0112, 0.0098], skin, [0, 0.1205, 0.0008], undefined, 20);
}
/** A cape, from the shoulders to the ankles. */
const cape = (parts: Parts, colour: string, wide = 1) => {
  const cloth = dull(colour, 0.8);
  parts.add(tube([[-0.0125, 0.1055, -0.003], [0, 0.109, -0.0075], [0.0125, 0.1055, -0.003]], 0.0034, 16, 7), cloth);
  for (let i = -3; i <= 3; i++) parts.add(new BoxGeometry(0.0088 * wide, 0.0885, 0.0016), cloth, [i * 0.0068 * wide, 0.0605, -0.0165 - (i % 2 ? 0.0016 : 0)], [0.085, i * 0.12, i * 0.055 * wide]);
};
const badge = (parts: Parts, key: string, ground: string, draw: (ctx: CanvasRenderingContext2D) => void, size = 0.0135) =>
  parts.add(new PlaneGeometry(size, size), new Standard({ roughness: 0.45, map: picture(`badge-${key}`, 64, 64, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 64, 64);
    draw(ctx);
  }) }), [0, 0.0955, 0.0113], [-0.12, 0, 0]);
const HEROES: Readonly<Record<string, Hero>> = {
  heron: {
    suit: '#2e3b57', trim: '#1c2130', skin: '#c99a78', arms: [0, 0.2],
    more: (parts, _, trim) => {
      cape(parts, '#1f2740', 1.15);
      parts.ball([0.0102, 0.0098, 0.0108], trim, [0, 0.1245, 0], undefined, 18);
      // A mask with a beak, and a crest down the back of it.
      parts.add(new CylinderGeometry(0.0006, 0.0036, 0.0145, pieces(10, 5)), plastic('#d2a33a'), [0, 0.1205, 0.0155], [Math.PI / 2 + 0.2, 0, 0]);
      for (const side of sides) parts.ball([0.0026, 0.0016, 0.001], white(), [side * 0.0042, 0.1235, 0.0098], [0, side * 0.4, side * -0.35], 10);
      for (let i = 0; i < 3; i++) parts.add(tube([[0, 0.133 - i * 0.004, -0.004], [0, 0.1365 - i * 0.006, -0.013 - i * 0.002], [0, 0.132 - i * 0.008, -0.0215 - i * 0.002]], 0.0017, 10, 5), trim);
      badge(parts, 'heron', '#2e3b57', (ctx) => {
        ctx.fillStyle = '#dfe3dc';
        ctx.beginPath();
        ctx.moveTo(8, 20);
        ctx.quadraticCurveTo(32, 30, 56, 12);
        ctx.quadraticCurveTo(44, 44, 32, 54);
        ctx.quadraticCurveTo(26, 36, 8, 20);
        ctx.fill();
      });
    },
  },
  thunder: {
    suit: '#6a3a86', trim: '#d9ab32', skin: '#7c4e33', broad: 0.88, arms: [0, 1.6],
    more: (parts, _, trim) => {
      cape(parts, '#d9ab32', 0.9);
      const hair = plastic('#201815', 0.7);
      parts.ball([0.0125, 0.0115, 0.0108], hair, [0, 0.1255, -0.0035], undefined, 16);
      for (const side of sides) {
        parts.ball([0.006, 0.0125, 0.0065], hair, [side * 0.0098, 0.1165, -0.0045], [0, 0, side * 0.3], 12);
        parts.ball([0.0015, 0.0013, 0.0008], white(), [side * 0.0036, 0.1215, 0.0101], undefined, 8);
      }
      parts.add(new TorusGeometry(0.0097, 0.0011, pieces(6, 4), pieces(24, 9)), trim, [0, 0.1262, 0.0008], FACE);
      // The bolt she throws.
      const bolt = shiny('#f0cf4a', 0.25, 0.1, 0.9);
      parts.add(plate([[-0.004, -0.02], [0.006, -0.02], [0.001, -0.005], [0.007, -0.005], [-0.005, 0.022], [-0.001, 0.003], [-0.007, 0.003]], 0.0022, 0.0003), bolt, [0.0285, 0.126, 0.0335], [Math.PI / 2, 0, 0]);
      badge(parts, 'thunder', '#6a3a86', (ctx) => {
        ctx.fillStyle = '#f0cf4a';
        ctx.beginPath();
        for (const [x, y] of [[36, 6], [14, 36], [30, 36], [24, 58], [50, 26], [34, 26]] as const) ctx.lineTo(x, y);
        ctx.fill();
      });
    },
  },
  anvil: {
    suit: '#9c3a2c', trim: '#5d6468', skin: '#d8a586', broad: 1.36, arms: [1.1, 1.1],
    more: (parts, _, trim) => {
      for (const side of sides) {
        // Fists like anvils, which is all there is to him.
        block(parts, [0.0165, 0.0145, 0.0165], 0.002, trim, [side * 0.0342, 0.0985, 0.0265]);
        parts.ball([0.0115, 0.0085, 0.0095], trim, [side * 0.026, 0.103, 0], undefined, 14);
        parts.ball([0.0013, 0.0014, 0.0008], eyeball(), [side * 0.0034, 0.122, 0.0105], undefined, 8);
      }
      parts.ball([0.0098, 0.0055, 0.0102], plastic('#b8662e', 0.7), [0, 0.1298, -0.0005], undefined, 14);
      parts.ball([0.0072, 0.0062, 0.0055], plastic('#b8662e', 0.7), [0, 0.1135, 0.0058], undefined, 12);
      badge(parts, 'anvil', '#9c3a2c', (ctx) => {
        ctx.fillStyle = '#d5d0c0';
        ctx.beginPath();
        for (const [x, y] of [[6, 16], [58, 16], [44, 30], [38, 30], [42, 50], [20, 50], [26, 30], [20, 30]] as const) ctx.lineTo(x, y);
        ctx.fill();
      }, 0.0165);
    },
  },
  xul: {
    suit: '#4d6b3d', trim: '#3c2b4a', skin: '#8fb356', broad: 0.86, arms: [1, 0.5],
    more: (parts, _, trim, skin) => {
      // Mostly brain.
      parts.ball([0.0155, 0.0145, 0.0155], skin, [0, 0.134, -0.0025], undefined, 22);
      const vein = plastic('#5f8236');
      for (let i = 0; i < 5; i++) parts.add(tube([[-0.0105 + i * 0.005, 0.144, 0.006], [-0.0125 + i * 0.006, 0.1485 - Math.abs(i - 2) * 0.0015, -0.003], [-0.009 + i * 0.0045, 0.144, -0.013]], 0.0011, 12, 5), vein);
      for (const side of sides) {
        parts.ball([0.0042, 0.0031, 0.0019], shiny('#c23b26', 0.15, 0, 1), [side * 0.0055, 0.1242, 0.0098], [0, side * 0.5, side * 0.45], 12);
        parts.ball([0.0085, 0.0125, 0.0024], trim, [side * 0.0125, 0.1135, -0.006], [0.25, side * 0.6, side * -0.4], 12);
      }
      parts.turned([[0.0125, 0.008], [0.021, 0.0085], [0.0195, 0.03], [0.0132, 0.066], [0.0128, 0.074]], dull('#3c2b4a', 0.7), [0, 0, 0]);
      parts.add(new TorusGeometry(0.013, 0.0015, pieces(6, 4), pieces(26, 9)), tin('#c9a24a'), [0, 0.072, 0], FACE);
    },
  },
  unit: {
    suit: '#8f979b', trim: '#4f6f8c', skin: '#8f979b', broad: 1.12, arms: [0.6, 0],
    more: (parts, suit, trim) => {
      const steel = tin('#aab2b4');
      block(parts, [0.035, 0.029, 0.021], 0.0025, steel, [0, 0.0925, 0.0005]);
      block(parts, [0.0205, 0.0215, 0.0195], 0.0025, steel, [0, 0.1232, 0.0005]);
      parts.box([0.0165, 0.0056, 0.0012], eyeball(), [0, 0.1258, 0.0107]);
      const lamp = shiny('#d8482e', 0.2, 0, 1);
      for (const x of [-0.0045, 0.0045]) parts.ball([0.0017, 0.0017, 0.0009], lamp, [x, 0.1258, 0.0115], undefined, 10);
      for (let i = 0; i < 4; i++) parts.box([0.0105, 0.0007, 0.0008], eyeball(), [0, 0.1165 + i * 0.0015, 0.0106]);
      for (const side of sides) {
        parts.rod(0.0033, 0.0035, trim, [side * 0.0118, 0.1245, 0], [0, 0, Math.PI / 2], 12);
        block(parts, [0.0125, 0.0105, 0.0135], 0.002, trim, [side * 0.0232, 0.1015, 0]);
        block(parts, [0.0145, 0.0085, 0.022], 0.002, steel, [side * 0.0121, 0.0046, 0.0035]);
      }
      parts.rod(0.0006, 0.0125, steel, [0.006, 0.139, 0], undefined, 5).ball([0.0016, 0.0016, 0.0016], lamp, [0.006, 0.1455, 0], undefined, 8);
      badge(parts, 'unit', '#2c3338', (ctx) => {
        ctx.fillStyle = '#58c2a2';
        ctx.font = 'bold 46px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('9', 32, 48);
      }, 0.0125);
      parts.ball([0.001, 0.001, 0.001], suit, [0, 0.09, 0], undefined, 6);
    },
  },
  scuttle: {
    suit: '#a8702c', trim: '#5a3a1e', skin: '#a8702c', broad: 0.9, arms: [0.9, 0.9],
    more: (parts, suit, trim) => {
      // Two more arms than he needs, a shell, and a face like a wasp.
      for (const side of sides) {
        limb(parts, [[side * 0.014, 0.084, 0], [side * 0.0265, 0.076, 0.006], [side * 0.0235, 0.068, 0.0205]], 0.0038, trim, 0.0035);
        parts.ball([0.0058, 0.0072, 0.0046], shiny('#2f6b52', 0.15, 0.2, 1), [side * 0.0072, 0.1235, 0.0062], [0, side * 0.5, side * -0.2], 14);
        parts.add(tube([[side * 0.0035, 0.131, 0.0045], [side * 0.0085, 0.1435, 0.0075], [side * 0.0155, 0.1445, 0.0135]], 0.0009, 14, 5), trim);
        parts.add(tube([[side * 0.0032, 0.1125, 0.0085], [side * 0.0055, 0.1085, 0.0125], [side * 0.0012, 0.107, 0.0145]], 0.0012, 10, 5), trim);
        parts.ball([0.0115, 0.0265, 0.0058], shiny('#6b4a1f', 0.25, 0.1, 0.8), [side * 0.0078, 0.084, -0.0115], [0.1, side * -0.3, side * 0.1], 16);
      }
      for (let i = 0; i < 3; i++) parts.add(new TorusGeometry(0.0118 - i * 0.0012, 0.0014, pieces(6, 4), pieces(22, 8)), suit, [0, 0.082 - i * 0.0055, 0.0005], FACE);
    },
  },
};
function hero(look: string): Group {
  const own = HEROES[look] ?? HEROES.heron!;
  const [suit, trim, skin] = [plastic(own.suit), plastic(own.trim), plastic(own.skin)];
  const parts = new Parts();
  body(parts, own, suit, trim, skin);
  own.more(parts, suit, trim, skin);
  return lying(parts.build());
}

// Fathom Patrol: twelve of them, and nobody's told you that --------------------------------

type Diver = { readonly suit: string; readonly metal: string; readonly dark?: string; readonly glass?: string; readonly stout?: number; readonly bare?: true; readonly more: (parts: Parts, suit: Standard, metal: Standard, dark: Standard) => void };
/** The two that came first were made on their own, in `models.ts`. These are all the same size as them. */
export const PATROL: Readonly<Record<string, Diver>> = {
  lumen: {
    suit: '#d6d2c4', metal: '#9aa3a4', glass: '#9ad0c0',
    more: (parts, _, metal) => {
      const green = plastic('#3f8a5c');
      parts.box([0.0125, 0.0042, 0.0014], green, [0, 0.0482, 0.0112]).box([0.0042, 0.0125, 0.0014], green, [0, 0.0482, 0.0113]);
      // A lamp on a pole, for looking down throats.
      parts.rod(0.0011, 0.038, metal, [0.0225, 0.042, 0.0075], undefined, 8);
      parts.ball([0.0046, 0.0046, 0.0046], shiny('#f1e6a8', 0.15, 0, 1), [0.0225, 0.0635, 0.0075], undefined, 14);
    },
  },
  ruby: {
    suit: '#a3293a', metal: '#b58a3e', stout: 0.84,
    more: (parts, _, metal, dark) => {
      for (const side of sides) parts.add(plate([[-0.0045, -0.008], [0.0045, -0.008], [0.0085, 0.0165], [0, 0.0185], [-0.0085, 0.0165]], 0.0017, 0.0003), dark, [side * 0.0085, 0.0004, 0.0085], [0, side * 0.2, 0]);
      parts.rod(0.0014, 0.046, metal, [0.0212, 0.0305, 0.0165], [1.25, 0, 0.1], 8);
      parts.add(new CylinderGeometry(0.0001, 0.0026, 0.0075, pieces(8, 5)), metal, [0.0192, 0.0385, 0.0405], [1.25, 0, 0.1]);
    },
  },
  weed: {
    suit: '#5f6b3a', metal: '#7c8a52', dark: '#3a3a22',
    more: (parts) => {
      const weed = dull('#3f6e35', 0.8);
      const pale = dull('#7d9a45', 0.8);
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4;
        const [x, z] = [Math.sin(a) * 0.0125, Math.cos(a) * 0.0105];
        parts.add(tube([[x, 0.0585 + (i % 3) * 0.008, z], [x * 1.35, 0.047, z * 1.35], [x * 1.2, 0.03 - (i % 4) * 0.004, z * 1.3]], 0.0013, 12, 5), i % 2 ? weed : pale);
      }
      const barnacle = dull('#c9bfa6', 0.9);
      for (const [x, y, z] of [[0.008, 0.077, 0.004], [-0.0095, 0.074, 0.0015], [0.0045, 0.0795, -0.005]] as const) parts.ball([0.0024, 0.0018, 0.0024], barnacle, [x, y, z], undefined, 9);
    },
  },
  inkwell: {
    suit: '#232429', metal: '#3a3c44', dark: '#141417', glass: '#b0352a',
    more: (parts, suit) => {
      for (const side of sides) limb(parts, [[side * 0.0065, 0.0555, -0.0095], [side * 0.0075, 0.037, -0.0115], [side * 0.0055, 0.0235, -0.0095]], 0.0044, suit, 0.0044);
      parts.add(new CylinderGeometry(0.0001, 0.0018, 0.0155, pieces(8, 5)), tin('#b9bdb8'), [-0.0225, 0.0215, 0.011], [Math.PI - 0.5, 0, 0]);
    },
  },
  bess: {
    suit: '#9da3a3', metal: '#7d8687', dark: '#4b5256', stout: 1.28,
    more: (parts, suit, metal, dark) => {
      // Built to go deeper than anybody should.
      for (const y of [0.0345, 0.0405, 0.0465]) parts.add(new TorusGeometry(0.0158, 0.002, pieces(8, 4), pieces(28, 10)), metal, [0, y, 0], FACE);
      for (const side of sides) {
        parts.ball([0.0092, 0.0092, 0.0092], suit, [side * 0.0195, 0.0525, 0.0005], undefined, 16);
        for (const way of [-1, 1]) parts.add(tube([[side * 0.0265, 0.0265, 0.0085], [side * 0.0265 + way * 0.0055, 0.0205, 0.0125], [side * 0.0265 + way * 0.0016, 0.0155, 0.0165]], 0.0019, 10, 6), dark);
      }
      parts.ball([0.0036, 0.0036, 0.0036], shiny('#e8d68a', 0.15, 0, 1), [0, 0.0835, 0.006], undefined, 12);
    },
  },
  periwinkle: {
    suit: '#4f79a8', metal: '#c9a24a', stout: 0.9,
    more: (parts, _, metal) => {
      const tank = plastic('#c9532e');
      limb(parts, [[0, 0.0545, -0.0115], [0, 0.0315, -0.0115]], 0.0062, tank, 0.0062);
      parts.rod(0.0011, 0.034, metal, [-0.0225, 0.042, 0.0125], [0.35, 0, 0.1], 8);
      parts.add(new TorusGeometry(0.0078, 0.0009, pieces(6, 4), pieces(24, 9)), metal, [-0.0238, 0.0625, 0.0195], [0.35, 0, 0]);
      const net = dull('#d8d1b8', 0.9);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        parts.add(tube([[-0.0238 + Math.cos(a) * 0.0078, 0.0625 + Math.sin(a) * 0.0073, 0.0195], [-0.0238 + Math.cos(a) * 0.005, 0.0605 + Math.sin(a) * 0.0045, 0.0125], [-0.0238, 0.0595, 0.0085]], 0.0005, 8, 4), net);
      }
    },
  },
  abyss: {
    suit: '#4b3766', metal: '#8d7ab0', bare: true,
    more: (parts, _, metal) => {
      // All that's left of the Professor, and it's got a hat on.
      const glass = shiny('#9fd6c8', 0.08, 0, 1.2);
      glass.transparent = true;
      glass.opacity = 0.34;
      const brain = plastic('#d08a8e', 0.5);
      for (const side of sides) for (let i = 0; i < 3; i++) parts.ball([0.0052, 0.0038, 0.0045], brain, [side * 0.0042, 0.0735 + (i === 1 ? 0.0022 : 0), -0.0058 + i * 0.0055], [0, i, side * 0.3], 12);
      for (const side of sides) parts.ball([0.0016, 0.0016, 0.001], eyeball(), [side * 0.0042, 0.0722, 0.0095], undefined, 8);
      parts.ball([0.0138, 0.0135, 0.0138], glass, [0, 0.0735, 0], undefined, 24);
      const felt = dull('#26232e', 0.8);
      parts.rod(0.0092, 0.0012, felt, [0, 0.0868, 0], [0.12, 0, 0.1], 18).rod(0.0058, 0.0085, felt, [0.0005, 0.0915, 0], [0.12, 0, 0.1], 18);
      parts.rod(0.0011, 0.05, metal, [0.0225, 0.0265, 0.0115], undefined, 8).ball([0.0026, 0.0026, 0.0026], shiny('#58c2a2', 0.15, 0, 1), [0.0225, 0.0525, 0.0115], undefined, 10);
    },
  },
  king: {
    suit: '#3d6a63', metal: '#d8ac3c', dark: '#6d4a2a', glass: '#1d3a38',
    more: (parts, _, metal) => {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        parts.add(new CylinderGeometry(0.0001, 0.0021, 0.0085, pieces(6, 4)), metal, [Math.sin(a) * 0.0088, 0.0872, Math.cos(a) * 0.0088], [Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2]);
      }
      parts.add(new TorusGeometry(0.0092, 0.0017, pieces(7, 4), pieces(28, 9)), metal, [0, 0.0825, 0], FACE);
      const robe = dull('#7b2b3a', 0.8);
      for (let i = -2; i <= 2; i++) parts.add(new BoxGeometry(0.0088, 0.05, 0.0016), robe, [i * 0.0066, 0.034, -0.0135 - (i % 2 ? 0.0013 : 0)], [0.1, i * 0.14, i * 0.06]);
      parts.rod(0.0011, 0.064, metal, [0.0228, 0.0335, 0.0105], undefined, 8);
      for (const x of [-0.0045, 0, 0.0045]) parts.add(new CylinderGeometry(0.0002, 0.001, 0.0125, pieces(6, 4)), metal, [0.0228 + x, 0.0715, 0.0105]);
      parts.rod(0.0009, 0.01, metal, [0.0228, 0.0655, 0.0105], [0, 0, Math.PI / 2], 6);
    },
  },
};
/** Two of them aren't people, or never were. */
const CREW: Readonly<Record<string, (parts: Parts) => void>> = {
  nipper: (parts) => {
    const shell = plastic('#c4562e');
    const steel = tin('#a9afae');
    parts.ball([0.0215, 0.0125, 0.0165], shell, [0, 0.0265, 0], undefined, 24);
    parts.add(new TorusGeometry(0.0205, 0.0016, pieces(6, 4), pieces(30, 10)), steel, [0, 0.0262, 0], [Math.PI / 2, 0, 0]);
    for (const side of sides) {
      for (let i = 0; i < 3; i++) parts.add(tube([[side * 0.0165, 0.0235, -0.0085 + i * 0.0075], [side * 0.029, 0.0225, -0.0125 + i * 0.0105], [side * 0.0325, 0.0015, -0.014 + i * 0.0125]], 0.0016, 12, 6), steel);
      parts.add(tube([[side * 0.0145, 0.0285, 0.0105], [side * 0.0245, 0.0365, 0.0165], [side * 0.0225, 0.0465, 0.0205]], 0.0024, 12, 7), steel);
      parts.ball([0.0066, 0.0088, 0.0052], shell, [side * 0.0222, 0.0535, 0.0215], [0.2, 0, side * 0.2], 14);
      for (const way of [-1, 1]) parts.add(new CylinderGeometry(0.0004, 0.0024, 0.0095, pieces(7, 4)), shell, [side * 0.0222 + way * 0.0032, 0.0635, 0.0235], [0.2, 0, way * 0.16]);
      parts.rod(0.0011, 0.0115, steel, [side * 0.0066, 0.0415, 0.0085], undefined, 7);
      parts.ball([0.0037, 0.0037, 0.0037], shiny('#8fc7c2', 0.1, 0, 1.1), [side * 0.0066, 0.0485, 0.0085], undefined, 12);
    }
  },
  eight: (parts) => {
    const skin = plastic('#9a5a8c');
    const brass = tin('#b58a3e');
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      parts.add(tube([[s * 0.0065, 0.0335, c * 0.0065], [s * 0.0145, 0.0175, c * 0.0135], [s * 0.0205, 0.0045, c * 0.0185], [s * 0.0275, 0.0045, c * 0.0235], [s * 0.0285, 0.0105, c * 0.0245]], 0.0032, 22, 8), skin);
    }
    parts.ball([0.0125, 0.0105, 0.0115], skin, [0, 0.0385, 0], undefined, 18);
    // A helmet, and something to keep his hands in.
    parts.add(new TorusGeometry(0.0125, 0.0026, pieces(8, 4), pieces(30, 10)), brass, [0, 0.0465, 0], FACE);
    parts.ball([0.0155, 0.0152, 0.0155], brass, [0, 0.0605, 0], undefined, 26);
    parts.add(new TorusGeometry(0.0092, 0.0018, pieces(8, 4), pieces(26, 9)), brass, [0, 0.0605, 0.0128]);
    parts.ball([0.009, 0.009, 0.0035], shiny('#274c4c', 0.1, 0, 1.1), [0, 0.0605, 0.0125], undefined, 18);
    for (const side of sides) parts.ball([0.0023, 0.0027, 0.001], shiny('#f0dc8a', 0.2, 0, 1), [side * 0.0034, 0.0612, 0.0157], undefined, 10);
    parts.rod(0.0028, 0.005, brass, [0, 0.0775, 0], undefined, 12);
  },
};
export function patrol(look: string): Group {
  const parts = new Parts();
  const crew = CREW[look];
  if (crew) {
    crew(parts);
    return lying(parts.build());
  }
  const own = PATROL[look] ?? PATROL.lumen!;
  const { stout = 1, bare, more } = own;
  const [suit, metal, dark] = [plastic(own.suit, 0.5), shiny(own.metal, 0.36, 0.6, 0.9), plastic(own.dark ?? '#2c2a2a')];
  const glass = shiny(own.glass ?? '#6f949b', 0.12, 0, 1.2);
  for (const side of sides) {
    parts.add(new RoundedBoxGeometry(0.0115, 0.0095, 0.0165, pieces(2, 1), 0.0032), dark, [side * 0.0085 * stout, 0.0048, 0.0018]);
    limb(parts, [[side * 0.006 * stout, 0.0285, 0], [side * 0.0078 * stout, 0.0185, 0], [side * 0.0082 * stout, 0.0095, 0]], 0.0054, suit, 0.0053);
    limb(parts, [[side * 0.0125 * stout, 0.0525, 0], [side * 0.0185 * stout, 0.0435, 0.0012], [side * 0.0212 * stout, 0.0345, 0.0045]], 0.0044, suit, 0.0044);
    parts.ball([0.0047, 0.0052, 0.0045], dark, [side * 0.0222 * stout, 0.0295, 0.0065], undefined, 12);
  }
  parts.ball([0.0128 * stout, 0.0165, 0.0102], suit, [0, 0.0435, 0], undefined, 20);
  parts.ball([0.0116 * stout, 0.0095, 0.0094], suit, [0, 0.031, 0], undefined, 16);
  parts.add(new TorusGeometry(0.0112, 0.0027, pieces(10, 4), pieces(32, 10)), metal, [0, 0.0588, 0], FACE);
  parts.box([0.0262 * stout, 0.0034, 0.0172], dark, [0, 0.0362, 0]);
  if (!bare) {
    parts.ball([0.0128, 0.0128, 0.0125], metal, [0, 0.0712, 0], undefined, 28);
    parts.add(new TorusGeometry(0.0062, 0.0014, pieces(8, 4), pieces(26, 9)), metal, [0, 0.0712, 0.0112]);
    parts.ball([0.006, 0.006, 0.0022], glass, [0, 0.0712, 0.0112], undefined, 16);
    for (const side of sides) parts.add(new TorusGeometry(0.0038, 0.0011, pieces(8, 4), pieces(18, 8)), metal, [side * 0.0118, 0.0712, 0.0035], [0, Math.PI / 2, 0]);
  }
  more(parts, suit, metal, dark);
  return lying(parts.build());
}

// Out of this world --------------------------------------------------------------------------

/** Pressed tin, with somebody waving out of the top. */
function saucer(look: string): Group {
  const [shell, trim, glow] = ({ silver: ['#aeb6b6', '#b0402c', '#f0cf5a'], green: ['#4f8a6a', '#d8b548', '#f2e6b0'], violet: ['#6a5a9a', '#c9ccc4', '#7fd6c2'] } as const)[look as 'silver'] ?? ['#aeb6b6', '#b0402c', '#f0cf5a'];
  const [metal, band] = [tin(shell), tin(trim)];
  const light = shiny(glow, 0.15, 0, 1);
  const parts = new Parts();
  parts.turned([[0, 0.016], [0.022, 0.0155], [0.041, 0.0215], [0.0785, 0.0345], [0.0815, 0.037], [0.0785, 0.0395], [0.046, 0.0495], [0.0355, 0.0545], [0, 0.0555]], metal, [0, 0, 0]);
  parts.add(new TorusGeometry(0.0808, 0.0026, pieces(8, 4), pieces(52, 16)), band, [0, 0.037, 0], FACE);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    parts.ball([0.0046, 0.0034, 0.0046], light, [Math.sin(a) * 0.0625, 0.0452, Math.cos(a) * 0.0625], [0, a, 0], 10);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    parts.add(tube([[s * 0.03, 0.0205, c * 0.03], [s * 0.045, 0.0085, c * 0.045], [s * 0.05, 0.002, c * 0.05]], 0.0023, 8, 7), band).rod(0.0062, 0.0028, band, [s * 0.0505, 0.0014, c * 0.0505], undefined, 12);
  }
  // The pilot, and its bubble.
  const green = plastic('#7fb04a');
  parts.ball([0.0125, 0.0105, 0.0112], green, [0, 0.0725, 0], undefined, 16).ball([0.0072, 0.0092, 0.0068], green, [0, 0.0595, 0], undefined, 12);
  for (const side of sides) parts.ball([0.0032, 0.0042, 0.002], eyeball(), [side * 0.0048, 0.0735, 0.0095], [0, side * 0.5, side * -0.3], 10);
  limb(parts, [[0.0062, 0.0605, 0.002], [0.0135, 0.0645, 0.0045], [0.0145, 0.0735, 0.0062]], 0.002, green, 0.0028);
  const bubble = shiny('#cfe6e2', 0.05, 0, 1.3);
  bubble.transparent = true;
  bubble.opacity = 0.24;
  parts.ball([0.0265, 0.0335, 0.0265], bubble, [0, 0.0555, 0], undefined, 26);
  parts.add(new TorusGeometry(0.0272, 0.0022, pieces(7, 4), pieces(34, 11)), band, [0, 0.0555, 0], FACE);
  if (look === 'silver') parts.rod(0.0022, 0.014, band, [-0.0845, 0.037, 0], [0, 0, Math.PI / 2], 7).box([0.0024, 0.0135, 0.0165], band, [-0.0915, 0.037, 0]);
  return parts.build();
}

/** Giant robots, if you happen to be the one in the cockpit. */
const MECHA: Readonly<Record<string, { readonly main: string; readonly second: string; readonly dark: string; readonly lamp: string; readonly number: string }>> = {
  colossus: { main: '#3f5f94', second: '#d9d3c2', dark: '#2a2c31', lamp: '#f0cf5a', number: '7' },
  harrier: { main: '#a53a2e', second: '#2f3136', dark: '#55595c', lamp: '#7fd6c2', number: '12' },
  bulwark: { main: '#6d7a4a', second: '#c9a23a', dark: '#33352c', lamp: '#e8653a', number: '3' },
};
function mecha(look: string): Group {
  const { main, second, dark: deep, lamp: glow, number } = MECHA[look] ?? MECHA.colossus!;
  const [shell, trim, dark] = [plastic(main, 0.35), plastic(second, 0.35), plastic(deep, 0.45)];
  const lamp = shiny(glow, 0.12, 0, 1.1);
  const parts = new Parts();
  for (const side of sides) {
    const x = side * 0.0305;
    block(parts, [0.0335, 0.0165, 0.0565], 0.004, trim, [x, 0.0083, 0.0052]);
    block(parts, [0.0245, 0.0095, 0.0145], 0.003, dark, [x, 0.0062, 0.0345]);
    parts.rod(0.0092, 0.0155, dark, [x, 0.0225, 0], [0, 0, Math.PI / 2], 14);
    block(parts, [0.0325, 0.0465, 0.0345], 0.005, shell, [x, 0.0505, 0.001]);
    block(parts, [0.0195, 0.0325, 0.0065], 0.002, trim, [x, 0.0515, 0.0192]);
    parts.rod(0.0105, 0.0265, dark, [x, 0.0785, 0], [0, 0, Math.PI / 2], 16);
    block(parts, [0.0255, 0.0325, 0.0255], 0.004, trim, [x * 0.92, 0.0985, 0]);
    // Shoulders, arms, and what's on the ends of them.
    const sx = side * 0.0645;
    block(parts, [0.0385, 0.0325, 0.0445], 0.006, shell, [sx, 0.1695, 0], [0, 0, side * -0.12]);
    block(parts, [0.0245, 0.0045, 0.0465], 0.0015, trim, [sx, 0.1865, 0], [0, 0, side * -0.12]);
    parts.rod(0.0085, 0.0295, dark, [sx + side * 0.002, 0.1465, 0.001], undefined, 14);
    block(parts, [0.0265, 0.0415, 0.0285], 0.004, shell, [sx + side * 0.0025, 0.1195, 0.0065], [-0.28, 0, 0]);
    if (side > 0 && look !== 'colossus') {
      parts.rod(0.0105, 0.0265, dark, [sx + 0.0025, 0.0955, 0.0185], [-0.28 + Math.PI / 2 - 1.2, 0, 0], 16);
      for (let i = 0; i < 4; i++) parts.rod(0.0028, 0.0265, trim, [sx + 0.0025 + Math.cos(i * 1.57) * 0.0055, 0.0785, 0.0245 + Math.sin(i * 1.57) * 0.0055], [0.18, 0, 0], 8);
    } else {
      block(parts, [0.0215, 0.0185, 0.0235], 0.004, dark, [sx + side * 0.0025, 0.0905, 0.0155]);
      for (let i = -1; i <= 1; i++) block(parts, [0.0058, 0.0145, 0.0075], 0.0018, trim, [sx + side * 0.0025 + i * 0.0068, 0.0805, 0.0225]);
    }
    parts.rod(0.0058, 0.0385, dark, [side * 0.0205, 0.1825, -0.0295], [0.25, 0, 0], 12).rod(0.0068, 0.0062, lamp, [side * 0.0205, 0.1625, -0.0345], [0.25, 0, 0], 12);
  }
  block(parts, [0.0635, 0.0245, 0.0335], 0.005, dark, [0, 0.1195, 0]);
  block(parts, [0.0845, 0.0505, 0.0475], 0.008, shell, [0, 0.1595, 0]);
  block(parts, [0.0305, 0.0365, 0.0165], 0.004, dark, [0, 0.1655, -0.0295]);
  // The pilot's in the chest, behind glass.
  block(parts, [0.0335, 0.0315, 0.0045], 0.003, trim, [0, 0.1605, 0.0238]);
  parts.ball([0.0052, 0.0058, 0.0035], dull('#d8a586', 0.7), [0, 0.1625, 0.0262], undefined, 12);
  parts.ball([0.0058, 0.0038, 0.0038], dull('#3b2a20', 0.8), [0, 0.1672, 0.0258], undefined, 10).ball([0.0085, 0.0052, 0.0028], plastic(second), [0, 0.1525, 0.0262], undefined, 12);
  const glass = shiny('#a9d6d2', 0.05, 0, 1.2);
  glass.transparent = true;
  glass.opacity = 0.32;
  parts.ball([0.0142, 0.0135, 0.0085], glass, [0, 0.1605, 0.0262], undefined, 18);
  for (const x of [-0.0295, 0.0295]) parts.add(new PlaneGeometry(0.0155, 0.0155), new Standard({
    roughness: 0.4,
    map: picture(`mecha-${look}`, 64, 64, (ctx) => {
      ctx.fillStyle = main;
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#efe8d4';
      ctx.font = 'bold 50px Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(number, 32, 50);
    }),
  }), [x, 0.1665, 0.0242]);
  // A head that's mostly for show.
  parts.rod(0.0082, 0.0085, dark, [0, 0.1885, 0], undefined, 12);
  block(parts, [0.0245, 0.0225, 0.0245], 0.004, shell, [0, 0.2035, 0.001]);
  parts.box([0.0185, 0.0052, 0.0016], lamp, [0, 0.2055, 0.0138]);
  block(parts, [0.0125, 0.0068, 0.0052], 0.0015, trim, [0, 0.1968, 0.0132]);
  const fin = look === 'colossus' ? [[-1, 0.5], [1, 0.5]] : look === 'harrier' ? [[0, 0]] : [[-1, 1.05], [1, 1.05]];
  for (const [side, lean] of fin as [number, number][]) parts.add(new CylinderGeometry(0.0006, 0.0032, 0.0285, pieces(4, 4)), trim, [side * 0.0125, 0.2235 - Math.abs(lean) * 0.0042, 0.0062], [0.1, 0, -side * lean]);
  return lying(parts.build());
}

// Weapons, of a sort -------------------------------------------------------------------------

/** Lying on their sides, pointing away from you. */
function toyGun(look: string): Group {
  const parts = new Parts();
  // Along the barrel is -z, and the grip goes to the right.
  if (look === 'water') {
    const clear = shiny('#e07a2c', 0.14, 0, 0.9);
    clear.transparent = true;
    clear.opacity = 0.78;
    const white_ = plastic('#e6e2d4');
    const y = 0.0165;
    block(parts, [0.0265, 0.0265, 0.118], 0.008, clear, [0, y, -0.012]);
    block(parts, [0.069, 0.0235, 0.029], 0.008, clear, [0.038, y, 0.0325], [0, -0.28, 0]);
    parts.ball([0.0245, 0.0162, 0.0305], clear, [-0.0165, y, 0.0125], undefined, 20);
    parts.rod(0.0062, 0.0125, white_, [-0.0035, y, -0.0765], FACE, 12).rod(0.0032, 0.0165, white_, [-0.0035, y, -0.0785], FACE, 10);
    parts.rod(0.0078, 0.0062, white_, [-0.0415, y, 0.0125], [0, 0, Math.PI / 2], 14);
    parts.add(tube([[0.0135, y, -0.0175], [0.0305, y, -0.0125], [0.0335, y, 0.0095]], 0.0026, 14, 7), white_);
    parts.box([0.0135, 0.0065, 0.0052], white_, [0.0185, y, 0.0015]);
    return parts.build();
  }
  if (look === 'cap') {
    const steel = shiny('#a9aba6', 0.28, 0.75, 0.9);
    const grip = plastic('#5a3a24', 0.5);
    const y = 0.0125;
    parts.rod(0.0068, 0.0925, steel, [-0.0125, y, -0.048], FACE, 16).rod(0.0071, 0.0085, plastic('#e0662a'), [-0.0125, y, -0.0965], FACE, 16);
    parts.rod(0.0145, 0.0315, steel, [-0.0095, y, 0.0105], FACE, 20);
    for (let i = 0; i < 6; i++) parts.rod(0.0028, 0.0325, dull('#4c4d4a', 0.5), [-0.0095 + Math.cos(i * 1.047) * 0.0122, y + Math.sin(i * 1.047) * 0.0122, 0.0105], FACE, 8);
    block(parts, [0.0225, 0.0115, 0.0655], 0.004, steel, [-0.0085, y, 0.0185]);
    block(parts, [0.0655, 0.0165, 0.0245], 0.006, grip, [0.0265, y, 0.0545], [0, -0.42, 0]);
    parts.add(tube([[0.0025, y, 0.0165], [0.0245, y, 0.0185], [0.0225, y, 0.0415]], 0.0017, 14, 7), steel).add(tube([[0.0025, y, 0.0285], [0.0145, y, 0.0275]], 0.0015, 6, 6), steel);
    parts.add(tube([[-0.0155, y, 0.0485], [-0.0265, y, 0.0585]], 0.0026, 5, 6), steel);
    parts.ball([0.0062, 0.0021, 0.0062], tin('#c9a24a'), [0.0265, y + 0.0078, 0.0545], undefined, 12);
    return parts.build();
  }
  const red = look === 'red';
  const shell = plastic(red ? '#b03a2a' : '#3f7f78', 0.28);
  const trim = tin(red ? '#c9a24a' : '#c3c7c2');
  const lamp = shiny(red ? '#f0d86a' : '#e8653a', 0.12, 0, 1.1);
  const y = 0.0225;
  parts.ball([0.0235, 0.0212, 0.0385], shell, [0, y, 0.0135], undefined, 22);
  parts.rod(0.0092, 0.052, trim, [0, y, -0.0425], FACE, 16);
  for (const [z, r] of [[-0.0285, 0.0195], [-0.0415, 0.0165], [-0.0535, 0.0135]] as const) parts.add(new TorusGeometry(r, 0.0024, pieces(8, 4), pieces(30, 10)), shell, [0, y, z]).rod(r, 0.0011, trim, [0, y, z], FACE, 24);
  parts.ball([0.0078, 0.0078, 0.0098], lamp, [0, y, -0.0735], undefined, 16);
  block(parts, [0.0625, 0.0165, 0.0235], 0.006, shell, [0.0365, y, 0.0365], [0, -0.35, 0]);
  parts.add(tube([[0.0165, y, 0.0015], [0.0365, y, 0.0035], [0.0355, y, 0.0255]], 0.0018, 14, 7), trim).add(tube([[0.0205, y, 0.0135], [0.0305, y, 0.0115]], 0.0018, 5, 6), trim);
  // A fin, and a dial for how much.
  parts.add(plate([[-0.0215, 0.0365], [-0.0455, 0.0605], [-0.0385, 0.0245], [-0.0215, -0.0035]], 0.0032, 0.0008), trim, [0, y - 0.0016, 0]);
  parts.rod(0.0092, 0.0042, trim, [0.0012, y + 0.0205, 0.0125], undefined, 18).ball([0.0058, 0.0021, 0.0058], lamp, [0.0012, y + 0.0232, 0.0125], undefined, 12);
  // It lies flat, for all that the grip is off the floor.
  return parts.solid([0.046, 0.044, 0.13], [0, 0.022, -0.018]).solid([0.066, 0.044, 0.028], [0.036, 0.022, 0.036]).build();
}

/** Flat on the floor, pointing away from you. */
function toySword(look: string): Group {
  const parts = new Parts();
  if (look === 'pirate') {
    const blade = plastic('#b9bdb6', 0.3);
    const gold = plastic('#c99a34', 0.35);
    parts.add(plate([[-0.0135, 0.075], [-0.0145, -0.05], [-0.0055, -0.155], [0.014, -0.245], [0.0185, -0.2], [0.0195, -0.1], [0.0135, 0.075]], 0.0052, 0.0014), blade, [0, 0.008, 0]);
    parts.rod(0.0092, 0.085, plastic('#3a2a22', 0.6), [0, 0.0125, 0.1265], FACE, 14);
    parts.add(tube([[-0.0125, 0.0125, 0.0835], [-0.0465, 0.0145, 0.0985], [-0.0425, 0.0145, 0.1525], [-0.0065, 0.0125, 0.1725]], 0.0052, 24, 8), gold);
    parts.ball([0.0385, 0.0105, 0.0105], gold, [0, 0.0125, 0.0815], undefined, 18).ball([0.0125, 0.0125, 0.0115], gold, [0, 0.0125, 0.1745], undefined, 16);
    parts.ball([0.0065, 0.0035, 0.0065], plastic('#a3293a', 0.2), [0, 0.0222, 0.0815], undefined, 12);
    return parts.build();
  }
  if (look === 'light') {
    // It lit up once.
    const tube_ = shiny('#63c987', 0.15, 0, 0.9);
    const hilt = shiny('#54585a', 0.3, 0.3, 0.8);
    parts.rod(0.0125, 0.315, tube_, [0, 0.0165, -0.085], FACE, 20).ball([0.0125, 0.0125, 0.0125], tube_, [0, 0.0165, -0.2425], undefined, 18);
    parts.rod(0.0165, 0.108, hilt, [0, 0.0165, 0.1265], FACE, 20);
    for (let i = 0; i < 5; i++) parts.add(new TorusGeometry(0.0162, 0.0021, pieces(7, 4), pieces(26, 9)), dull('#26282a', 0.6), [0, 0.0165, 0.1155 + i * 0.0125]);
    parts.add(new TorusGeometry(0.0162, 0.0032, pieces(8, 4), pieces(28, 10)), tin('#c9a24a'), [0, 0.0165, 0.0745]);
    parts.ball([0.0042, 0.0028, 0.0062], plastic('#b03a2a', 0.2), [0, 0.0335, 0.0935], undefined, 12);
    return parts.build();
  }
  // Two bits of wood and a nail, and some string.
  const pine = wood('pine');
  plank(parts, [0.032, 0.011, 0.335], pine, [0, 0.0075, -0.0785]);
  parts.add(plate([[-0.016, 0], [0, -0.032], [0.016, 0]], 0.0095, 0.0006), pine, [0, 0.0028, -0.245]);
  plank(parts, [0.118, 0.0125, 0.024], pine, [0, 0.0175, 0.0815], [0, 0.03, 0]);
  plank(parts, [0.026, 0.0165, 0.118], pine, [0, 0.0085, 0.1425]);
  const string = dull('#bca77e', 0.95);
  for (let i = 0; i < 6; i++) parts.add(new TorusGeometry(0.0155, 0.0019, pieces(6, 4), pieces(22, 8)), string, [0, 0.0095, 0.1145 + i * 0.0062], [0, i % 2 ? 0.1 : -0.1, 0]);
  return parts.build();
}

// Whatever else a child would have kept --------------------------------------------------------

const PLAYTHINGS: Readonly<Record<string, (parts: Parts) => void>> = {
  /** He's been out for years. */
  jack: (parts) => {
    const side = picture('toy-jack', 128, 128, (ctx) => {
      ctx.fillStyle = '#35548a';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#d9b548';
      for (const [x, y] of [[64, 64], [22, 22], [106, 22], [22, 106], [106, 106]] as const) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = (i % 2 ? 0.42 : 1) * (x === 64 ? 34 : 13);
          ctx.lineTo(x + Math.sin(i * 0.628) * r, y - Math.cos(i * 0.628) * r);
        }
        ctx.fill();
      }
      ctx.strokeStyle = '#b0402c';
      ctx.lineWidth = 9;
      ctx.strokeRect(4, 4, 120, 120);
    });
    parts.add(new BoxGeometry(0.1, 0.1, 0.1), new Standard({ map: side, roughness: 0.45 }), [0, 0.05, 0]);
    plank(parts, [0.102, 0.005, 0.102], plastic('#b0402c'), [0, 0.1255, -0.069], [-1.05, 0, 0]);
    const spring: XYZ[] = Array.from({ length: 46 }, (_, i) => [Math.cos(i * 0.7) * 0.0165 + i * 0.0002, 0.098 + i * 0.0012, Math.sin(i * 0.7) * 0.0165]);
    parts.add(tube(spring, 0.0013, 160, 5), tin('#9da09a'));
    const cloth = dull('#b0402c', 0.9);
    parts.turned([[0.026, 0.142], [0.022, 0.15], [0.0105, 0.172], [0, 0.174]], cloth, [0.0085, 0, 0]);
    parts.ball([0.0215, 0.0225, 0.0205], plastic('#e3c3a2', 0.5), [0.0095, 0.1905, 0], undefined, 20);
    for (const s of sides) {
      parts.add(tube([[0.0095 + s * 0.0125, 0.2055, 0], [0.0095 + s * 0.0305, 0.2225, 0], [0.0095 + s * 0.0455, 0.2045, 0.004]], 0.0095, 14, 9), s < 0 ? dull('#d9b548', 0.9) : cloth);
      parts.ball([0.0052, 0.0052, 0.0052], tin('#c9a24a'), [0.0095 + s * 0.0465, 0.1985, 0.004], undefined, 10);
      parts.ball([0.0034, 0.0044, 0.0022], eyeball(), [0.0095 + s * 0.0078, 0.1945, 0.0182], undefined, 10);
    }
    parts.ball([0.0052, 0.0052, 0.0052], plastic('#c9352a', 0.2), [0.0095, 0.1885, 0.0215], undefined, 12);
    parts.add(tube([[-0.0035, 0.1805, 0.0172], [0.0095, 0.1765, 0.0198], [0.0225, 0.1805, 0.0172]], 0.0013, 14, 5), eyeball());
    parts.rod(0.0022, 0.0225, tin('#9da09a'), [0.0605, 0.055, 0], [0, 0, Math.PI / 2], 7).rod(0.0022, 0.0225, tin('#9da09a'), [0.0705, 0.0445, 0], undefined, 7).ball([0.0058, 0.0072, 0.0058], plastic('#b0402c'), [0.0705, 0.0315, 0], undefined, 12);
  },
  /** Lying the way it stopped. */
  top: (parts) => {
    const skin = picture('toy-top', 128, 64, (ctx) => {
      for (const [y, tall, colour] of [[0, 64, '#b0402c'], [6, 9, '#d9b548'], [20, 6, '#ebe2cb'], [30, 12, '#35548a'], [46, 6, '#d9b548']] as const) {
        ctx.fillStyle = colour;
        ctx.fillRect(0, y, 128, tall);
      }
      ctx.fillStyle = '#ebe2cb';
      for (let i = 0; i < 12; i++) ctx.fillRect(i * 10.67 + 3, 33, 4, 6);
    });
    const tilt: XYZ = [0, 0, -0.62];
    parts.turned([[0, 0], [0.004, 0.004], [0.032, 0.0305], [0.0565, 0.0465], [0.0585, 0.0505], [0.0565, 0.0545], [0.031, 0.0705], [0.0085, 0.0785], [0, 0.0795]], shiny('#ffffff', 0.25, 0.35, 0.7), [-0.0325, 0.0092, 0], tilt);
    const last = new Standard({ map: skin, roughness: 0.28, metalness: 0.2 });
    parts.turned([[0.0045, 0.0045], [0.0325, 0.0303], [0.0572, 0.0462], [0.0592, 0.0505], [0.0572, 0.0548], [0.0315, 0.071], [0.009, 0.0791]], last, [-0.0325, 0.0092, 0], tilt);
    parts.rod(0.0042, 0.042, wood('pine'), [0.0245, 0.0895, 0], tilt, 10).ball([0.0092, 0.0092, 0.0092], plastic('#b0402c'), [0.0372, 0.1075, 0], undefined, 14);
  },
  blocks: (parts) => {
    const letters = picture('toy-blocks', 192, 64, (ctx) => {
      (['A', 'F', '4'] as const).forEach((letter, i) => {
        ctx.fillStyle = '#d6bd92';
        ctx.fillRect(i * 64, 0, 64, 64);
        ctx.strokeStyle = ctx.fillStyle = ['#a8382b', '#35608a', '#4c7f45'][i]!;
        ctx.lineWidth = 6;
        ctx.strokeRect(i * 64 + 5, 5, 54, 54);
        ctx.font = 'bold 44px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(letter, i * 64 + 32, 48);
      });
    });
    const painted = new Standard({ map: letters, roughness: 0.6 });
    const cubes: readonly (readonly [number, number, number, number])[] = [[-0.0245, 0.021, 0.006, 0.12], [0.0225, 0.021, -0.004, -0.2], [-0.002, 0.0632, 0.001, 0.5], [0.0385, 0.021, 0.0485, 0.9]];
    cubes.forEach(([x, y, z, turn], i) => {
      const cube = new BoxGeometry(0.042, 0.042, 0.042);
      const uv = cube.getAttribute('uv');
      for (let n = 0; n < uv.count; n++) uv.setX(n, (uv.getX(n) + ((Math.floor(n / 4) + i) % 3)) / 3);
      parts.add(cube, painted, [x, y, z], [0, turn, 0]);
    });
  },
  rings: (parts) => {
    const colours = ['#b0402c', '#d98a32', '#d9b548', '#4c8a52', '#35608a'];
    parts.turned([[0, 0], [0.046, 0], [0.047, 0.004], [0.043, 0.0125], [0, 0.0135]], wood('pine'), [0, 0, 0]);
    colours.forEach((colour, i) => parts.add(new TorusGeometry(0.0385 - i * 0.0052, 0.0125, pieces(14, 6), pieces(40, 14)), plastic(colour, 0.35), [(i % 2 ? 1 : -1) * 0.0008, 0.0245 + i * 0.0212, 0], FACE));
    parts.rod(0.0062, 0.118, wood('pine'), [0, 0.0665, 0], undefined, 12).ball([0.0165, 0.0165, 0.0165], plastic('#b0402c', 0.35), [0, 0.1365, 0], undefined, 18);
  },
};
function plaything(look: string): Group {
  const parts = new Parts();
  (PLAYTHINGS[look] ?? PLAYTHINGS.jack!)(parts);
  return parts.build();
}

// Ducks ------------------------------------------------------------------------------------

type Duck = { readonly body?: string; readonly beak?: string; readonly more?: (parts: Parts) => void };
const DUCKS: Readonly<Record<string, Duck>> = {
  plain: {},
  sailor: {
    more: (parts) => {
      const cap = plastic('#ebe7db');
      parts.turned([[0, 0], [0.0135, 0], [0.0142, 0.004], [0.0165, 0.007], [0.0105, 0.01], [0, 0.0103]], cap, [0, 0.0695, 0.0128], [0.06, 0, -0.1]);
      parts.add(new TorusGeometry(0.0138, 0.0015, pieces(6, 4), pieces(26, 9)), plastic('#24406e'), [0, 0.0712, 0.0129], [Math.PI / 2 + 0.06, 0.1, 0]);
      parts.ball([0.0092, 0.0052, 0.0032], plastic('#24406e'), [0, 0.0385, 0.0265], [0.4, 0, 0], 12);
    },
  },
  devil: {
    body: '#a82a22', beak: '#26211f',
    more: (parts) => {
      const horn = plastic('#26211f', 0.3);
      for (const side of sides) parts.add(tube([[side * 0.0075, 0.0665, 0.0135], [side * 0.0135, 0.0735, 0.0135], [side * 0.0125, 0.0805, 0.0155]], 0.0024, 12, 7), horn);
      parts.add(tube([[0, 0.0295, -0.0325], [0, 0.0405, -0.0455], [0, 0.0525, -0.0415]], 0.0016, 14, 6), horn).add(plate([[-0.0052, 0], [0, -0.0092], [0.0052, 0]], 0.002, 0.0003), horn, [0, 0.0535, -0.0405], [1.3, 0, 0]);
    },
  },
  pirate: {
    more: (parts) => {
      const black = plastic('#221f1f', 0.6);
      parts.add(plate([[-0.0255, 0], [-0.0165, -0.0105], [0, -0.0175], [0.0165, -0.0105], [0.0255, 0]], 0.0045, 0.0008), black, [0, 0.0675, 0.0205], [Math.PI / 2 - 0.1, 0, 0]);
      parts.ball([0.0135, 0.0075, 0.0125], black, [0, 0.0685, 0.0125], undefined, 14);
      parts.ball([0.0036, 0.0036, 0.0008], dull('#ebe6d6', 0.6), [0, 0.0762, 0.0262], undefined, 10);
      parts.ball([0.0042, 0.0046, 0.0014], black, [-0.0082, 0.0585, 0.0262], [0, -0.5, 0], 10).add(new TorusGeometry(0.0165, 0.0007, 4, pieces(28, 10)), black, [0, 0.0585, 0.0128], [Math.PI / 2, -0.28, 0]);
    },
  },
  king: {
    more: (parts) => {
      const gold = tin('#d3a63a');
      parts.turned([[0.0125, 0.0665], [0.0135, 0.0745], [0.0131, 0.0745], [0.0121, 0.0665]], gold, [0, 0, 0.0132]);
      for (let i = 0; i < 6; i++) parts.add(new CylinderGeometry(0.0002, 0.0032, 0.0072, pieces(4, 4)), gold, [Math.sin(i * 1.047) * 0.0132, 0.0778, 0.0132 + Math.cos(i * 1.047) * 0.0132]).ball([0.0014, 0.0014, 0.0014], plastic('#a3293a', 0.2), [Math.sin(i * 1.047) * 0.0132, 0.082, 0.0132 + Math.cos(i * 1.047) * 0.0132], undefined, 8);
    },
  },
  cowboy: {
    more: (parts) => {
      const felt = dull('#7a5433', 0.8);
      parts.ball([0.0262, 0.0026, 0.0205], felt, [0, 0.0675, 0.0132], [0, 0, 0], 20);
      for (const side of sides) parts.ball([0.0062, 0.0021, 0.0165], felt, [side * 0.0222, 0.0705, 0.0132], [0, 0, side * 0.7], 12);
      parts.ball([0.0125, 0.0098, 0.0115], felt, [0, 0.0735, 0.0132], undefined, 16);
      parts.add(new TorusGeometry(0.0122, 0.0012, pieces(6, 4), pieces(24, 9)), plastic('#a3382b'), [0, 0.0705, 0.0132], FACE);
      parts.ball([0.0105, 0.0042, 0.0032], plastic('#a3382b'), [0, 0.0395, 0.0268], [0.4, 0, 0], 12);
    },
  },
  diver: {
    more: (parts) => {
      const brass = tin('#b58a3e');
      const glass = shiny('#8fc7c2', 0.06, 0, 1.2);
      glass.transparent = true;
      glass.opacity = 0.4;
      parts.ball([0.0215, 0.0212, 0.0212], glass, [0, 0.0568, 0.0145], undefined, 22);
      parts.add(new TorusGeometry(0.0172, 0.0028, pieces(8, 4), pieces(30, 10)), brass, [0, 0.0412, 0.0132], FACE);
      parts.rod(0.0042, 0.0062, brass, [0, 0.0792, 0.0145], undefined, 12);
    },
  },
  ghost: { body: '#dcdcd2', beak: '#b9b5a4' },
};
function duck(look: string): Group {
  const { body: skin = '#dfb22c', beak = '#cf6a28', more } = DUCKS[look] ?? DUCKS.plain!;
  const rubber = plastic(skin, 0.3);
  const bill = plastic(beak, 0.3);
  const parts = new Parts();
  parts.ball([0.0262, 0.0195, 0.0345], rubber, [0, 0.0192, 0], undefined, 26);
  parts.ball([0.0115, 0.0092, 0.0155], rubber, [0, 0.0295, -0.0305], [0.75, 0, 0], 14);
  parts.ball([0.0165, 0.0115, 0.0155], rubber, [0, 0.0365, 0.0115], undefined, 16);
  parts.ball([0.0178, 0.0172, 0.0172], rubber, [0, 0.0558, 0.0132], undefined, 24);
  parts.ball([0.0092, 0.0028, 0.0098], bill, [0, 0.0538, 0.0302], [-0.16, 0, 0], 14).ball([0.0078, 0.0024, 0.0078], bill, [0, 0.0502, 0.0285], [0.16, 0, 0], 12);
  for (const side of sides) {
    parts.ball([0.0072, 0.0105, 0.0195], rubber, [side * 0.0228, 0.0238, -0.0045], [0.25, side * -0.2, 0], 14);
    parts.ball([0.0029, 0.0036, 0.0018], look === 'ghost' ? shiny('#a3293a', 0.15, 0, 1) : eyeball(), [side * 0.0082, 0.0592, 0.0272], [0, side * 0.5, 0], 10);
    parts.ball([0.0009, 0.0009, 0.0006], white(), [side * 0.0078, 0.0606, 0.0289], undefined, 6);
  }
  more?.(parts);
  return parts.build();
}

// Somewhere for them all to live ---------------------------------------------------------------

/** Across, up and back. */
export const DOLLS_HOUSE = { wide: 0.7, tall: 0.56, deep: 0.33, roof: 0.24, wall: 0.012, floors: [0.03, 0.295] } as const;
/** Open at the front, with two rooms up, two down, and the attic. Anything small enough will stand in any of them. */
function dollsHouse(look: string): Group {
  const { wide, tall, deep, roof, wall, floors } = DOLLS_HOUSE;
  const blue = look === 'blue';
  const outside = dull(blue ? '#7f9aa6' : '#a85c4a', 0.8);
  const trim = dull('#e6dfcd', 0.75);
  const slate = dull(blue ? '#5c4a44' : '#4b5660', 0.8);
  const parts = new Parts();
  // Four papers and the attic's, all in one picture.
  const papers = new Standard({
    roughness: 0.9,
    map: picture(`dolls-house-${look}`, 256, 256, (ctx) => {
      const rooms = blue ? ['#d9c9a0', '#9fb59a', '#c9a0a0', '#a9b4c9'] : ['#c9b48a', '#b0c0b4', '#d3b3b8', '#c4b9d3'];
      rooms.forEach((ground, i) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect((i % 2) * 128, Math.floor(i / 2) * 128, 128, 128);
        ctx.clip();
        ctx.translate((i % 2) * 128, Math.floor(i / 2) * 128);
        ctx.fillStyle = ground;
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = ctx.strokeStyle = ['#8a5a3c', '#5b7a5c', '#8f4a55', '#4f5f8a'][i]!;
        ctx.globalAlpha = 0.55;
        if (i === 0) for (let x = 4; x < 128; x += 12) ctx.fillRect(x, 0, 3, 128);
        else if (i === 1) for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) ctx.fillRect(x * 16 + (y % 2) * 8, y * 16, 5, 5);
        else for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
          ctx.beginPath();
          ctx.arc(x * 16 + (y % 2) * 8, y * 16 + 4, i === 2 ? 3.4 : 2.2, 0, i === 2 ? 7 : 4);
          if (i === 2) ctx.fill();
          else ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#e6dfcd';
        ctx.fillRect(0, 119, 128, 9);
        ctx.restore();
      });
    }),
  });
  const room = (w: number, h: number, index: number) => {
    const paper = new PlaneGeometry(w, h);
    const uv = paper.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ((index % 2) + uv.getX(i) * 0.99 + 0.005) / 2, 1 - (Math.floor(index / 2) + 1 - uv.getY(i) * 0.99 - 0.005) / 2);
    return paper;
  };
  const half = wide / 2;
  const back = -deep / 2;
  const box = (size: XYZ, material: Standard, at: XYZ) => parts.box(size, material, at).solid(size, at);
  box([wide + 0.05, 0.02, deep + 0.05], trim, [0, 0.01, 0]);
  for (const side of sides) box([wall, tall, deep], outside, [side * (half - wall / 2), 0.02 + tall / 2, 0]);
  box([wide, tall, wall], outside, [0, 0.02 + tall / 2, back + wall / 2]);
  const board = wood('pine');
  for (const y of [...floors, 0.02 + tall]) {
    // The top one goes over the walls.
    if (y > 0.5) plank(parts, [wide + 0.003, 0.011, deep - wall], board, [0, y - 0.0045, wall / 2]);
    else plank(parts, [wide - wall * 2, 0.01, deep - wall], board, [0, y - 0.005, wall / 2]);
    parts.solid([wide - wall, 0.01, deep - wall], [0, y - 0.005, wall / 2]);
    parts.box([wide + (y > 0.5 ? 0.006 : 0), 0.015, 0.006], trim, [0, y - 0.005, deep / 2 + 0.001]);
  }
  box([wall, tall - 0.02, deep - wall], trim, [0.045, 0.02 + tall / 2, wall / 2]);
  const inner = [[-half + wall, 0.045 - wall / 2], [0.045 + wall / 2, half - wall]] as const;
  floors.forEach((floor, j) => inner.forEach(([a, b], i) => {
    const high = (j ? 0.02 + tall - 0.01 : floors[1] - 0.01) - floor;
    const index = j * 2 + i;
    parts.add(room(b - a, high, index), papers, [(a + b) / 2, floor + high / 2, back + wall + 0.0008]);
    parts.add(room(deep - wall, high, index), papers, [a + 0.0008, floor + high / 2, wall / 2], [0, Math.PI / 2, 0]);
    parts.add(room(deep - wall, high, index), papers, [b - 0.0008, floor + high / 2, wall / 2], [0, -Math.PI / 2, 0]);
  }));
  // A fireplace downstairs, which doesn't get in the way of much.
  parts.box([0.085, 0.075, 0.018], trim, [-0.18, floors[0] + 0.0375, back + wall + 0.009]).box([0.05, 0.05, 0.002], dull('#1f1b19', 0.9), [-0.18, floors[0] + 0.026, back + wall + 0.0195]).box([0.098, 0.006, 0.026], trim, [-0.18, floors[0] + 0.078, back + wall + 0.012]);
  // The roof, and windows in the sides that somebody painted on.
  const slope = Math.atan2(roof, half + 0.03);
  const long = Math.hypot(roof, half + 0.03);
  for (const side of sides) {
    const at: XYZ = [(side * (half + 0.03)) / 2, 0.02 + tall + roof / 2 + 0.004, 0];
    parts.box([long, 0.011, deep + 0.05], slate, at, [0, 0, -side * slope]).solid([long, 0.011, deep + 0.05], at, [0, 0, -side * slope]);
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      parts.box([0.0035, 0.0035, deep + 0.05], dull(blue ? '#463833' : '#39424a', 0.9), [side * (half + 0.03) * t, 0.02 + tall + roof * (1 - t) + 0.0115, 0], [0, 0, -side * slope]);
    }
    for (const y of [0.16, 0.42]) {
      parts.box([0.003, 0.125, 0.092], trim, [side * (half + 0.0012), y, 0]).box([0.002, 0.105, 0.072], shiny('#55707a', 0.15, 0, 0.9), [side * (half + 0.0028), y, 0]);
      parts.box([0.0022, 0.105, 0.005], trim, [side * (half + 0.0035), y, 0]).box([0.0022, 0.005, 0.072], trim, [side * (half + 0.0035), y, 0]);
    }
  }
  parts.add(plate([[-half, 0], [0, -roof + 0.006], [half, 0]], wall, 0), outside, [0, 0.02 + tall, back], [Math.PI / 2, 0, 0]).solid([wide * 0.5, roof * 0.5, wall], [0, 0.02 + tall + roof * 0.25, back + wall / 2]);
  parts.box([0.07, 0.13, 0.06], outside, [-0.19, 0.02 + tall + roof * 0.66, -0.06]).solid([0.07, 0.13, 0.06], [-0.19, 0.02 + tall + roof * 0.66, -0.06]).box([0.08, 0.012, 0.07], trim, [-0.19, 0.02 + tall + roof * 0.66 + 0.068, -0.06]);
  for (const x of [-0.205, -0.175]) parts.rod(0.0095, 0.03, dull('#b0684a', 0.9), [x, 0.02 + tall + roof * 0.66 + 0.088, -0.06], undefined, 12);
  return parts.build();
}

export const TOY_MODELS = { hero, patrol, saucer, mecha, toyGun, toySword, plaything, duck, dollsHouse };
