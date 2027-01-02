/** Little monsters to collect, bigger ones to knock a city down with, and dinosaurs. All made standing up, facing +z. Metres. */
import { CylinderGeometry, type Group, MeshStandardMaterial as Standard, TorusGeometry } from 'three';
import { makeRng } from '../rng';
import { dull, Parts, pieces, plate, shiny, tube, type XYZ } from './build';
import { lying, picture } from './ornaments';
import { limb } from './plush';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const rubber = (colour: string, rough = 0.45) => shiny(colour, rough, 0, 0.45);
const black = () => shiny('#14110f', 0.12, 0, 1);
const cone = (r: number, tall: number, top = 0.0002) => new CylinderGeometry(top, r, tall, pieces(10, 5));
/** A pair of eyes, with a shine in them. */
function eyes(parts: Parts, x: number, y: number, z: number, r: number, iris?: string): void {
  for (const side of sides) {
    if (iris) parts.ball([r * 1.5, r * 1.6, r * 0.9], dull('#efe9d8', 0.4), [side * x, y, z - r * 0.35], [0, side * 0.35, 0], 14);
    parts.ball([r, r * 1.15, r * 0.7], iris ? rubber(iris, 0.15) : black(), [side * x, y, z + (iris ? r * 0.3 : 0)], [0, side * 0.35, 0], 12);
    if (iris) parts.ball([r * 0.5, r * 0.6, r * 0.4], black(), [side * x, y, z + r * 0.75], [0, side * 0.35, 0], 9);
    parts.ball([r * 0.3, r * 0.3, r * 0.2], dull('#fbf8ee', 0.4), [side * x - r * 0.3, y + r * 0.45, z + r * (iris ? 1.05 : 0.65)], undefined, 7);
  }
}
const smile = (parts: Parts, wide: number, y: number, z: number, drop = wide * 0.35, r = 0.0006) => parts.add(tube([[-wide, y, z - wide * 0.3], [0, y - drop, z], [wide, y, z - wide * 0.3]], r, 14, 5), dull('#2a1b18', 0.6));

// The Fenlings: twelve things somebody said lived in a marsh --------------------------------

/** Each about five centimetres high, in soft vinyl, on its own feet. */
export const FENLINGS: Readonly<Record<string, (parts: Parts) => void>> = {
  /** A frog, under a lily leaf. */
  dribbet: (parts) => {
    const skin = rubber('#5f9a4f');
    parts.ball([0.0165, 0.0145, 0.0145], skin, [0, 0.0155, 0], undefined, 22);
    parts.ball([0.0115, 0.0092, 0.005], rubber('#dfe0a2'), [0, 0.0125, 0.0108], undefined, 14);
    for (const side of sides) {
      parts.ball([0.0062, 0.0062, 0.0058], skin, [side * 0.0085, 0.0285, 0.0042], undefined, 14);
      parts.ball([0.0065, 0.0032, 0.0085], skin, [side * 0.0122, 0.0032, 0.0085], [0, side * 0.4, 0], 12);
    }
    eyes(parts, 0.0088, 0.0292, 0.0092, 0.0026);
    smile(parts, 0.0082, 0.0205, 0.0138);
    parts.rod(0.0008, 0.0165, rubber('#3c6a34'), [0, 0.0395, -0.002], [0.1, 0, 0], 6);
    parts.turned([[0, 0.046], [0.0125, 0.0468], [0.0212, 0.0502], [0.0206, 0.0512], [0.012, 0.0482], [0, 0.0475]], rubber('#3f7a3c'), [0, 0, 0], [0.12, 0, 0.08]);
    parts.ball([0.0042, 0.0032, 0.0042], rubber('#e3a7b4'), [0.0035, 0.0505, -0.0075], undefined, 10);
  },
  mossop: (parts) => {
    const moss = dull('#6d8a3c', 1);
    const rng = makeRng(7);
    parts.ball([0.0175, 0.0185, 0.0165], moss, [0, 0.0235, 0], undefined, 18);
    for (let i = 0; i < 74; i++) {
      const [a, b] = [i * 2.4, Math.asin(1 - (2 * (i + 0.5)) / 74)];
      const out = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)] as const;
      if (out[2] > 0.55 && Math.abs(out[1]) < 0.55) continue;
      const long = 0.0065 + rng() * 0.004;
      const at: XYZ = [out[0] * 0.0165, 0.0235 + out[1] * 0.0175, out[2] * 0.0155];
      parts.add(tube([at, [at[0] + out[0] * long, at[1] + out[1] * long - 0.0012, at[2] + out[2] * long], [at[0] + out[0] * long * 1.35, at[1] + out[1] * long * 1.1 - 0.0048, at[2] + out[2] * long * 1.35]], 0.0021, 5, 5), moss);
    }
    const foot = rubber('#a8804f');
    for (const side of sides) parts.ball([0.0072, 0.0034, 0.0095], foot, [side * 0.0082, 0.0034, 0.0062], [0, side * 0.3, 0], 12);
    eyes(parts, 0.0062, 0.0262, 0.0162, 0.0031, '#c98a2e');
    parts.ball([0.0032, 0.0022, 0.0024], rubber('#a8804f'), [0, 0.0205, 0.0172], undefined, 10);
    // A snail's got on.
    parts.add(new TorusGeometry(0.0032, 0.002, pieces(8, 4), pieces(18, 8)), rubber('#b0583a'), [0.0082, 0.0458, 0.001], [0, 0.5, 0]);
  },
  embery: (parts) => {
    const skin = rubber('#c4512b');
    const gold = rubber('#eaa53a');
    limb(parts, [[0, 0.0105, -0.0155], [0, 0.0135, -0.002], [0, 0.0245, 0.0085]], 0.0088, skin, 0.0075);
    parts.ball([0.0118, 0.0095, 0.0118], skin, [0, 0.0325, 0.0125], undefined, 18);
    limb(parts, [[0, 0.0095, -0.0165], [0.0085, 0.0065, -0.0285], [0.0015, 0.0115, -0.0365], [-0.0055, 0.0205, -0.0335]], 0.0052, skin, 0.0028);
    // The end of it's alight.
    parts.ball([0.0052, 0.0092, 0.0052], gold, [-0.0062, 0.0285, -0.033], undefined, 12).ball([0.0028, 0.0055, 0.0032], rubber('#f4dc7a'), [-0.0062, 0.0275, -0.0295], undefined, 10);
    for (const side of sides) {
      limb(parts, [[side * 0.0065, 0.0145, 0.0035], [side * 0.0135, 0.0095, 0.0075], [side * 0.0132, 0.0025, 0.0115]], 0.0032, skin, 0.0036);
      limb(parts, [[side * 0.0065, 0.0095, -0.0125], [side * 0.0142, 0.0085, -0.0145], [side * 0.0148, 0.0025, -0.0115]], 0.0034, skin, 0.0038);
      parts.ball([0.0024, 0.0018, 0.0012], gold, [side * 0.0098, 0.0335, 0.0045], [0, side * 1.2, 0], 9);
    }
    for (let i = 0; i < 5; i++) parts.ball([0.0026, 0.0012, 0.0026], gold, [(i % 2 ? 1 : -1) * 0.003, 0.0195 + Math.max(i - 2, 0) * 0.005, -0.0125 + i * 0.0052], [0.3, 0, 0], 9);
    eyes(parts, 0.0062, 0.0352, 0.0228, 0.0024);
    smile(parts, 0.0062, 0.0305, 0.0248);
  },
  glimmoth: (parts) => {
    const fluff = dull('#cfc6de', 1);
    const wing = new Standard({
      roughness: 0.6,
      map: picture('fen-glimmoth', 64, 64, (ctx) => {
        ctx.fillStyle = '#7f6fae';
        ctx.fillRect(0, 0, 64, 64);
        for (const [x, y] of [[20, 24], [44, 24], [32, 48]] as const) for (const [r, colour] of [[10, '#d9c978'], [7, '#39305a'], [3, '#efe7c4']] as const) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 7);
          ctx.fill();
        }
      }),
    });
    parts.ball([0.0098, 0.0125, 0.0095], fluff, [0, 0.0165, 0], undefined, 16);
    parts.ball([0.0108, 0.0098, 0.0098], fluff, [0, 0.0335, 0.002], undefined, 16);
    for (const side of sides) {
      const top = [[0, 0], [0.011, -0.013], [0.0235, -0.0125], [0.0225, 0.002], [0.012, 0.0095], [0.016, 0.0195], [0.0075, 0.0205]] as const;
      const shape = plate(top.map(([x, z]) => [x * side, z] as const), 0.0016, 0.0004);
      const uv = shape.getAttribute('uv');
      const at = shape.getAttribute('position');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, Math.abs(at.getX(i)) / 0.024, 0.5 - at.getZ(i) / 0.042);
      parts.add(shape, wing, [side * 0.0045, 0.0265, -0.0075], [Math.PI / 2, 0, side * 0.1]);
      parts.add(tube([[side * 0.0035, 0.0415, 0.004], [side * 0.0065, 0.0505, 0.0055], [side * 0.0125, 0.0525, 0.0085]], 0.0012, 12, 6), fluff);
      for (let i = 0; i < 4; i++) parts.rod(0.0006, 0.0055, fluff, [side * (0.0055 + i * 0.0018), 0.0482 + i * 0.0011, 0.005 + i * 0.0008], [0.9, 0, side * 0.8], 4);
      parts.ball([0.0045, 0.0032, 0.0055], rubber('#5b4a7a'), [side * 0.0055, 0.0032, 0.0032], undefined, 10);
    }
    eyes(parts, 0.0052, 0.0345, 0.0105, 0.0034);
  },
  pebblit: (parts) => {
    const stone = dull('#8d8a82', 0.95);
    const pale = dull('#a9a69b', 0.95);
    parts.turned([[0, 0.007], [0.0195, 0.007], [0.0215, 0.0115], [0.0195, 0.0185], [0.0135, 0.0265], [0.005, 0.0302], [0, 0.0305]], stone, [0, 0, -0.003]);
    for (const [x, y, z, r] of [[0.0095, 0.0235, 0.0035, 0.0055], [-0.0098, 0.0222, -0.0055, 0.0062], [0.002, 0.0295, -0.0062, 0.0052], [-0.0062, 0.0245, 0.0085, 0.0042], [0.0125, 0.019, -0.0105, 0.0052]] as const) parts.ball([r, r * 0.5, r], pale, [x, y, z], [z * 30, 0, -x * 30], 9);
    const skin = rubber('#6f8c86');
    parts.ball([0.0092, 0.0085, 0.0092], skin, [0, 0.0165, 0.0195], undefined, 16);
    for (const side of sides) for (const z of [-0.0145, 0.0085]) parts.ball([0.0055, 0.0055, 0.0062], skin, [side * 0.0148, 0.0055, z], undefined, 12);
    eyes(parts, 0.005, 0.0188, 0.0275, 0.0019);
    smile(parts, 0.0035, 0.0142, 0.0287);
    // Something's growing on it.
    parts.rod(0.0006, 0.009, rubber('#4f7a3a'), [-0.001, 0.0345, -0.002], [0, 0, 0.12], 5);
    for (const side of sides) parts.ball([0.0036, 0.0011, 0.002], rubber('#6fa04a'), [-0.0015 + side * 0.0032, 0.0392, -0.002], [0, 0, side * 0.35], 9);
  },
  snorkle: (parts) => {
    const skin = rubber('#3f8fa0');
    const band = rubber('#e2c04a');
    parts.ball([0.0135, 0.0155, 0.0128], skin, [0, 0.0185, 0], undefined, 20);
    parts.ball([0.0122, 0.0108, 0.0115], skin, [0, 0.0355, 0.001], undefined, 18);
    // Half nose.
    parts.add(tube([[0, 0.0345, 0.0105], [0, 0.0315, 0.0205], [0, 0.0195, 0.0265], [0, 0.0125, 0.0345]], 0.0046, 24, 10), skin);
    parts.add(new TorusGeometry(0.0046, 0.0015, pieces(8, 4), pieces(20, 8)), skin, [0, 0.0122, 0.0352], [-0.65, 0, 0]);
    parts.add(new TorusGeometry(0.0123, 0.0012, pieces(6, 4), pieces(26, 9)), band, [0, 0.0372, 0.001], [Math.PI / 2 - 0.1, 0, 0]);
    parts.add(tube([[0.0125, 0.0345, 0.0045], [0.0152, 0.0405, 0.0015], [0.0155, 0.0545, -0.0012]], 0.0017, 12, 7), band);
    for (const side of sides) {
      parts.add(new TorusGeometry(0.0042, 0.0011, pieces(6, 4), pieces(18, 8)), band, [side * 0.0052, 0.0385, 0.0112], [0, side * 0.4, 0]);
      parts.ball([0.0068, 0.0026, 0.0105], rubber('#e2c04a'), [side * 0.0088, 0.0026, 0.0072], [0, side * 0.3, 0], 12);
      parts.ball([0.0034, 0.0075, 0.0034], skin, [side * 0.0142, 0.0205, 0.0025], [0, 0, side * 0.5], 10);
    }
    eyes(parts, 0.0052, 0.0385, 0.0112, 0.0022);
  },
  thornapple: (parts) => {
    const skin = rubber('#a62f35');
    const thorn = rubber('#59383a');
    parts.ball([0.0185, 0.0172, 0.0178], skin, [0, 0.0205, 0], undefined, 24);
    for (let i = 0; i < 34; i++) {
      const [a, b] = [i * 2.4, Math.asin(1 - (2 * (i + 0.5)) / 34)];
      const out = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)] as const;
      if (out[2] > 0.5 || out[1] < -0.55) continue;
      parts.add(tube([[out[0] * 0.0178, 0.0205 + out[1] * 0.0165, out[2] * 0.0172], [out[0] * 0.0248, 0.0205 + out[1] * 0.0232, out[2] * 0.024]], 0.0013, 2, 5), thorn);
    }
    parts.rod(0.0011, 0.0085, rubber('#5a4026'), [0, 0.0405, 0], [0, 0, 0.16], 6);
    parts.ball([0.0062, 0.0011, 0.0032], rubber('#5f8f3c'), [0.0062, 0.0415, 0], [0, 0.3, 0.35], 10);
    for (const side of sides) {
      parts.ball([0.0052, 0.0034, 0.0068], thorn, [side * 0.0075, 0.0034, 0.0075], undefined, 10);
      // Cross, and always will be.
      parts.box([0.0062, 0.0013, 0.0015], thorn, [side * 0.0058, 0.0285, 0.0162], [0, side * 0.35, side * 0.42]);
    }
    eyes(parts, 0.0058, 0.0242, 0.0168, 0.0025);
    parts.add(tube([[-0.0045, 0.0162, 0.0178], [0, 0.0182, 0.0188], [0.0045, 0.0162, 0.0178]], 0.0006, 12, 5), black());
  },
  wispen: (parts) => {
    const cold = rubber('#7fc4c9', 0.3);
    cold.transparent = true;
    cold.opacity = 0.82;
    const pale = rubber('#dff0e4', 0.3);
    parts.turned([[0, 0.003], [0.0062, 0.0045], [0.0142, 0.0145], [0.0152, 0.0225], [0.0108, 0.0345], [0.0045, 0.0455], [0, 0.0535]], cold, [0, 0, 0], [0.05, 0, -0.1]);
    parts.add(tube([[-0.0105, 0.0195, -0.002], [-0.0185, 0.0285, -0.003], [-0.0155, 0.0395, -0.002]], 0.0026, 12, 7), cold);
    parts.ball([0.0078, 0.0105, 0.0058], pale, [0, 0.0185, 0.0095], undefined, 14);
    for (let i = 0; i < 3; i++) parts.ball([0.0026 - i * 0.0005, 0.0026 - i * 0.0005, 0.0026 - i * 0.0005], cold, [0.0155 - i * 0.002, 0.0365 + i * 0.008, 0.002], undefined, 10);
    eyes(parts, 0.0034, 0.0215, 0.0145, 0.0019);
    parts.ball([0.0013, 0.0019, 0.0008], black(), [0, 0.0158, 0.0151], undefined, 9);
    // It has to stand on something.
    parts.turned([[0, 0], [0.0115, 0], [0.0122, 0.0015], [0.0095, 0.0042], [0, 0.0048]], dull('#5d5140', 0.9), [0, 0, 0]);
  },
  bogstag: (parts) => {
    const hide = rubber('#6b5137');
    const weed = dull('#5b7a3c', 0.9);
    parts.ball([0.0105, 0.0098, 0.0148], hide, [0, 0.0205, -0.0035], undefined, 18);
    limb(parts, [[0, 0.0245, 0.0072], [0, 0.0315, 0.0125]], 0.0055, hide, 0.0055);
    parts.ball([0.0062, 0.0062, 0.0088], hide, [0, 0.0355, 0.0155], [0.3, 0, 0], 14);
    parts.ball([0.0034, 0.003, 0.0026], black(), [0, 0.0335, 0.0238], undefined, 10);
    for (const side of sides) {
      for (const z of [-0.0115, 0.0052]) {
        parts.rod(0.0021, 0.0145, hide, [side * 0.0062, 0.0085, z], undefined, 8);
        parts.ball([0.0027, 0.0019, 0.0032], black(), [side * 0.0062, 0.0019, z + 0.0006], undefined, 9);
      }
      const beam: XYZ[] = [[side * 0.0032, 0.0405, 0.0125], [side * 0.0092, 0.0485, 0.0095], [side * 0.0142, 0.0525, 0.0125], [side * 0.0165, 0.0605, 0.0135]];
      parts.add(tube(beam, 0.0013, 18, 6), hide);
      parts.add(tube([[side * 0.0092, 0.0485, 0.0095], [side * 0.0078, 0.0555, 0.0115]], 0.001, 5, 5), hide).add(tube([[side * 0.0142, 0.0525, 0.0125], [side * 0.0205, 0.0545, 0.0145]], 0.001, 5, 5), hide);
      // Hung with whatever it last walked through.
      for (const [x, y, z, long] of [[0.0092, 0.048, 0.0095, 0.0105], [0.0142, 0.052, 0.0125, 0.014], [0.0195, 0.054, 0.0145, 0.0085]] as const) parts.add(tube([[side * x, y, z], [side * (x + 0.0008), y - long * 0.5, z + 0.001], [side * x, y - long, z]], 0.0011, 8, 5), weed);
      parts.ball([0.0048, 0.0021, 0.0014], hide, [side * 0.0078, 0.0385, 0.0115], [0, side * 0.3, side * -0.2], 9);
    }
    eyes(parts, 0.0042, 0.0372, 0.0205, 0.0014);
  },
  eelio: (parts) => {
    const skin = rubber('#3c4f8c', 0.28);
    const belly = rubber('#e8cf72');
    limb(parts, [[0.0125, 0.0055, -0.0085], [-0.0055, 0.0055, -0.0135], [-0.0145, 0.0055, 0.0005], [-0.0015, 0.0062, 0.0105], [0.0092, 0.0115, 0.0035], [0.0035, 0.0265, -0.0005], [0, 0.0405, 0.0045]], 0.0052, skin, 0.0052, 12);
    parts.ball([0.0092, 0.0078, 0.0105], skin, [0, 0.0425, 0.0085], undefined, 16);
    parts.ball([0.0075, 0.0042, 0.0085], belly, [0, 0.0378, 0.0102], undefined, 12);
    parts.add(plate([[0, 0], [0.0062, -0.0045], [0.0125, 0.0015], [0.0062, 0.0052]], 0.0012, 0.0003), belly, [0.0152, 0.0045, -0.0075], [0.3, 0.3, 0.2]);
    for (let i = 0; i < 4; i++) parts.add(cone(0.0024, 0.0062), belly, [0.0012 + i * 0.0014, 0.0478 - i * 0.0068, -0.0015 - Math.min(i, 2) * 0.0024], [-1.1, 0, 0]);
    // Sparks.
    const spark = rubber('#f4e27a', 0.2);
    for (const side of sides) parts.add(tube([[side * 0.0082, 0.0445, 0.0055], [side * 0.0125, 0.0482, 0.0055], [side * 0.0118, 0.0512, 0.0055], [side * 0.0165, 0.0552, 0.0055]], 0.0008, 12, 4), spark);
    eyes(parts, 0.0058, 0.0448, 0.0158, 0.0022, '#c94a2e');
    smile(parts, 0.0056, 0.0402, 0.0188);
  },
  toadstole: (parts) => {
    const cap = new Standard({
      roughness: 0.4,
      map: picture('fen-toadstole', 64, 64, (ctx) => {
        ctx.fillStyle = '#9c2f5a';
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = '#efe3cf';
        for (const [x, y, r] of [[6, 40, 4], [20, 26, 5], [33, 44, 4], [46, 24, 5], [58, 40, 4], [32, 12, 4], [12, 12, 3]] as const) {
          ctx.beginPath();
          ctx.ellipse(x, y, r * 0.7, r * 1.3, 0, 0, 7);
          ctx.fill();
        }
      }),
    });
    const stalk = rubber('#e0d2b8');
    parts.turned([[0, 0.002], [0.0105, 0.0025], [0.0118, 0.0085], [0.0098, 0.0205], [0.0085, 0.0285], [0, 0.029]], stalk, [0, 0, 0]);
    parts.turned([[0.0085, 0.0275], [0.0205, 0.0262], [0.0225, 0.0295], [0.0192, 0.0382], [0.0112, 0.0458], [0, 0.0488]], cap, [0, 0, 0], [0.06, 0, -0.07]);
    parts.add(new TorusGeometry(0.0102, 0.0019, pieces(7, 4), pieces(24, 9)), stalk, [0, 0.0232, 0], FACE);
    for (const side of sides) {
      parts.ball([0.0052, 0.0028, 0.0068], rubber('#7a5a42'), [side * 0.0065, 0.0028, 0.0052], [0, side * 0.3, 0], 10);
      parts.ball([0.0026, 0.0062, 0.0026], stalk, [side * 0.0122, 0.0135, 0.0025], [-0.4, 0, side * 0.6], 9);
    }
    eyes(parts, 0.0042, 0.0165, 0.0095, 0.0019);
    smile(parts, 0.0036, 0.0122, 0.0112);
  },
  /** The one nobody's ever got. */
  fenner: (parts) => {
    const feather = rubber('#45506b', 0.35);
    const gold = shiny('#d3a63a', 0.25, 0.4, 0.9);
    parts.ball([0.0125, 0.0142, 0.0165], feather, [0, 0.0265, -0.004], undefined, 20);
    limb(parts, [[0, 0.0335, 0.0062], [0, 0.0445, 0.0105], [0, 0.0525, 0.0045], [0, 0.0605, 0.0062]], 0.0042, feather, 0.0052);
    parts.ball([0.0068, 0.0065, 0.0078], feather, [0, 0.0625, 0.0082], undefined, 14);
    parts.add(cone(0.0034, 0.0215), gold, [0, 0.0605, 0.0255], [Math.PI / 2 + 0.16, 0, 0]);
    for (const side of sides) {
      parts.add(plate([[0, -0.004], [side * 0.021, -0.019], [side * 0.0295, -0.0105], [side * 0.0245, -0.0055], [side * 0.0275, 0.0015], [side * 0.0185, 0.0015], [side * 0.0195, 0.0095], [side * 0.0095, 0.0055], [0, 0.0105]], 0.0015, 0.0004), feather, [side * 0.0085, 0.0325, -0.0065], [Math.PI / 2 - 0.25, 0, side * 0.12]);
      parts.add(tube([[side * 0.0052, 0.0165, -0.002], [side * 0.0062, 0.0095, 0.0005], [side * 0.0058, 0.0022, -0.0008]], 0.0014, 10, 6), gold);
      for (const turn of [-0.5, 0, 0.5]) parts.rod(0.0009, 0.0082, gold, [side * 0.0058 + Math.sin(turn) * 0.0038, 0.0012, 0.0032], [Math.PI / 2, 0, -turn], 5);
      parts.add(tube([[side * 0.0022, 0.0675, 0.0035], [side * 0.0052, 0.0745, -0.0022], [side * 0.0042, 0.0772, -0.0105]], 0.0011, 12, 5), gold);
    }
    limb(parts, [[0, 0.0225, -0.0185], [0, 0.0145, -0.0285], [0.0035, 0.0165, -0.0385]], 0.0046, feather, 0.0014);
    eyes(parts, 0.0042, 0.0645, 0.0132, 0.0015, '#d8a02e');
    parts.turned([[0, 0], [0.0125, 0], [0.0132, 0.0008], [0.0125, 0.0012], [0, 0.0012]], rubber('#4f7a5a'), [0, 0, 0]);
  },
};
function fenling(look: string): Group {
  const parts = new Parts();
  (FENLINGS[look] ?? FENLINGS.dribbet!)(parts);
  return lying(parts.build());
}

// Dinosaurs ---------------------------------------------------------------------------------

/** Solid plastic, out of a bag of them, with the seam still showing. */
const DINOSAURS: Readonly<Record<string, (parts: Parts) => void>> = {
  tyrannosaurus: (parts) => {
    const skin = rubber('#5f7a3a', 0.5);
    // Its feet are bigger than they look.
    parts.solid([0.05, 0.05, 0.07], [0, 0.025, 0.002]).solid([0.034, 0.05, 0.085], [0, 0.072, 0.004]).solid([0.022, 0.022, 0.08], [0.006, 0.062, -0.076]).solid([0.026, 0.034, 0.05], [0, 0.104, 0.052]);
    parts.ball([0.0165, 0.0235, 0.0325], skin, [0, 0.0655, 0], [-0.35, 0, 0], 22);
    limb(parts, [[0, 0.0665, -0.0185], [0, 0.0615, -0.0555], [0.006, 0.0585, -0.0875], [0.016, 0.0625, -0.1125]], 0.0125, skin, 0.0038);
    limb(parts, [[0, 0.0775, 0.0215], [0, 0.0985, 0.0385]], 0.0112, skin, 0.0115);
    parts.ball([0.0118, 0.0115, 0.0225], skin, [0, 0.1085, 0.0525], [0.1, 0, 0], 18);
    parts.ball([0.0095, 0.0048, 0.0192], skin, [0, 0.0945, 0.0535], [0.35, 0, 0], 14);
    const tooth = dull('#ebe4cc', 0.6);
    for (const side of sides) {
      for (let i = 0; i < 6; i++) parts.add(cone(0.0012, 0.0042), tooth, [side * (0.0092 - i * 0.0009), 0.1008, 0.0485 + i * 0.0042], [Math.PI, 0, 0]);
      parts.ball([0.0021, 0.0024, 0.0016], rubber('#d8a02e', 0.2), [side * 0.0098, 0.1135, 0.0485], undefined, 9);
      limb(parts, [[side * 0.0135, 0.0565, -0.0045], [side * 0.0175, 0.0375, 0.0065], [side * 0.0165, 0.0195, -0.0065], [side * 0.0165, 0.0055, 0.0015]], 0.0085, skin, 0.0058);
      parts.ball([0.0092, 0.0042, 0.0142], skin, [side * 0.0165, 0.0042, 0.0085], undefined, 12);
      limb(parts, [[side * 0.0125, 0.0765, 0.0265], [side * 0.0155, 0.0665, 0.0335], [side * 0.0135, 0.0645, 0.0415]], 0.0028, skin, 0.0024);
    }
  },
  triceratops: (parts) => {
    const skin = rubber('#8a5a3c', 0.5);
    const horn = dull('#e2d8ba', 0.6);
    parts.ball([0.0265, 0.0265, 0.0425], skin, [0, 0.0465, -0.0085], undefined, 24);
    limb(parts, [[0, 0.0455, -0.0445], [0, 0.0305, -0.0685], [0.0055, 0.0225, -0.0885]], 0.0115, skin, 0.0035);
    parts.ball([0.0165, 0.0165, 0.0245], skin, [0, 0.0425, 0.0485], [0.25, 0, 0], 18);
    parts.add(cone(0.0095, 0.0155, 0.0015), horn, [0, 0.0345, 0.0725], [Math.PI / 2 + 0.35, 0, 0]);
    parts.turned([[0, 0], [0.0305, 0.0052], [0.0325, 0.0082], [0.029, 0.0088], [0, 0.0042]], skin, [0, 0.0575, 0.0295], [0.95, 0, 0]);
    for (let i = -3; i <= 3; i++) parts.add(cone(0.0026, 0.0052), horn, [Math.sin(i * 0.44) * 0.0315, 0.0575 + Math.cos(i * 0.44) * 0.0255, 0.0165 + Math.cos(i * 0.44) * 0.0045 - 0.0045], [-0.4, 0, -i * 0.44]);
    for (const side of sides) {
      parts.add(tube([[side * 0.0085, 0.0565, 0.0485], [side * 0.0112, 0.0695, 0.0615], [side * 0.0108, 0.0745, 0.0785]], 0.0026, 12, 7), horn);
      for (const z of [-0.0345, 0.0195]) {
        parts.rod(0.0088, 0.0355, skin, [side * 0.0185, 0.0195, z], undefined, 12);
        parts.ball([0.0098, 0.0045, 0.0105], skin, [side * 0.0185, 0.0045, z + 0.0015], undefined, 12);
      }
      parts.ball([0.0019, 0.0022, 0.0015], black(), [side * 0.0148, 0.0485, 0.0535], undefined, 8);
    }
    parts.add(cone(0.0028, 0.0098), horn, [0, 0.0535, 0.0685], [0.45, 0, 0]);
  },
  stegosaurus: (parts) => {
    const skin = rubber('#4f7f86', 0.5);
    const fin = rubber('#c9703a', 0.5);
    parts.ball([0.0225, 0.0285, 0.0445], skin, [0, 0.0485, -0.005], [0.1, 0, 0], 24);
    limb(parts, [[0, 0.0475, -0.0395], [0, 0.0445, -0.0665], [-0.0045, 0.0475, -0.0925]], 0.0125, skin, 0.0042);
    limb(parts, [[0, 0.0425, 0.0345], [0, 0.0335, 0.0535], [0, 0.0315, 0.0685]], 0.0098, skin, 0.0085);
    parts.ball([0.0065, 0.0058, 0.0105], skin, [0, 0.0305, 0.0765], undefined, 12);
    for (let i = 0; i < 9; i++) {
      const z = 0.0445 - i * 0.0155;
      const size = 0.0062 + Math.sin(Math.min((i + 0.6) / 8, 1) * Math.PI) * 0.0105;
      const y = 0.0485 + Math.sqrt(Math.max(1 - ((z + 0.005) / 0.052) ** 2, 0)) * 0.0275 - (i === 8 ? 0.0045 : 0);
      parts.add(plate([[-size * 0.45, 0], [-size * 0.75, -size * 0.7], [0, -size * 1.75], [size * 0.75, -size * 0.7], [size * 0.45, 0]], 0.0021, 0.0005), fin, [(i % 2 ? 1 : -1) * 0.0042, Math.max(y, 0.0505) - 0.002, z], [Math.PI / 2, 0, Math.PI / 2]);
    }
    for (const side of sides) {
      for (const [z, tall] of [[-0.0265, 0.0385], [0.0235, 0.0275]] as const) {
        parts.rod(0.0078, tall, skin, [side * 0.0165, tall / 2 + 0.003, z], undefined, 12);
        parts.ball([0.0088, 0.0042, 0.0098], skin, [side * 0.0165, 0.0042, z + 0.0015], undefined, 12);
      }
      for (const z of [-0.0855, -0.0925]) parts.add(cone(0.0019, 0.0125), dull('#e2d8ba', 0.6), [-0.0042 + side * 0.0072, 0.0525, z], [-0.3, 0, side * -1.0]);
      parts.ball([0.0013, 0.0015, 0.001], black(), [side * 0.0058, 0.0328, 0.0805], undefined, 8);
    }
  },
  diplodocus: (parts) => {
    const skin = rubber('#8a7f9c', 0.5);
    parts.ball([0.0215, 0.0235, 0.0365], skin, [0, 0.0465, -0.0125], undefined, 24);
    limb(parts, [[0, 0.0515, 0.0155], [0, 0.0685, 0.0385], [0, 0.0985, 0.0525], [0, 0.1185, 0.0665]], 0.0095, skin, 0.0062, 14);
    parts.ball([0.0068, 0.0062, 0.0125], skin, [0, 0.1205, 0.0735], [0.25, 0, 0], 14);
    limb(parts, [[0, 0.0485, -0.0425], [0, 0.0365, -0.0725], [0.0085, 0.0225, -0.1005], [0.0265, 0.0155, -0.1185]], 0.0108, skin, 0.0024, 12);
    for (const side of sides) {
      for (const z of [-0.0345, 0.0105]) {
        parts.rod(0.0078, 0.0375, skin, [side * 0.0155, 0.0195, z], undefined, 12);
        parts.ball([0.0088, 0.0042, 0.0098], skin, [side * 0.0155, 0.0042, z + 0.0012], undefined, 12);
      }
      parts.ball([0.0014, 0.0016, 0.0011], black(), [side * 0.0062, 0.1235, 0.0745], undefined, 8);
    }
    smile(parts, 0.0042, 0.1178, 0.0855, 0.0008, 0.0005);
  },
};
function dinosaur(look: string): Group {
  const parts = new Parts();
  (DINOSAURS[look] ?? DINOSAURS.tyrannosaurus!)(parts);
  return parts.build();
}

// Things that come up out of the harbour -------------------------------------------------------

const MONSTERS: Readonly<Record<string, (parts: Parts) => void>> = {
  /** All fins and temper. */
  garrow: (parts) => {
    const hide = rubber('#3f5c4c', 0.45);
    const belly = rubber('#c9b98a', 0.5);
    const fin = rubber('#58b3a8', 0.3);
    parts.ball([0.0385, 0.0465, 0.0345], hide, [0, 0.0685, 0], undefined, 24);
    parts.ball([0.0265, 0.0405, 0.0145], belly, [0, 0.0665, 0.0235], undefined, 18);
    parts.ball([0.0295, 0.0285, 0.0265], hide, [0, 0.1145, 0.0035], undefined, 20);
    parts.ball([0.0185, 0.0165, 0.0235], hide, [0, 0.1535, 0.0135], undefined, 20);
    parts.ball([0.0142, 0.0055, 0.0185], hide, [0, 0.1385, 0.0195], [0.35, 0, 0], 14);
    limb(parts, [[0, 0.0425, -0.0225], [0, 0.0205, -0.0585], [0.0165, 0.0145, -0.0885], [0.0425, 0.0115, -0.0945]], 0.0205, hide, 0.0058, 14);
    for (let i = 0; i < 7; i++) {
      const size = [0.0085, 0.0125, 0.0172, 0.0205, 0.0182, 0.0135, 0.0095][i]!;
      const [y, z] = [[0.1685, 0.002], [0.1475, -0.0125], [0.1225, -0.0235], [0.0945, -0.0315], [0.0645, -0.0345], [0.0385, -0.0435], [0.0285, -0.0655]][i] as [number, number];
      parts.add(plate([[-size * 0.5, 0], [-size * 0.8, -size * 1.1], [-size * 0.2, -size * 0.8], [0.0005, -size * 1.5], [size * 0.3, -size * 0.7], [size * 0.5, 0]], 0.0026, 0.0006), fin, [0.0013, y, z], [-1.0 - i * 0.12 + Math.PI / 2, 0, Math.PI / 2]);
    }
    const tooth = dull('#efe8d0', 0.5);
    for (const side of sides) {
      for (let i = 0; i < 5; i++) parts.add(cone(0.0013, 0.0046), tooth, [side * (0.0138 - i * 0.0015), 0.1452, 0.0165 + i * 0.0045], [Math.PI, 0, 0]);
      parts.ball([0.0031, 0.0026, 0.0022], rubber('#e8b02e', 0.15), [side * 0.0112, 0.1595, 0.0292], [0, side * 0.5, side * 0.4], 10);
      parts.ball([0.0009, 0.0021, 0.001], black(), [side * 0.0118, 0.1595, 0.0312], undefined, 8);
      limb(parts, [[side * 0.0265, 0.1175, 0.0055], [side * 0.0455, 0.1015, 0.0145], [side * 0.0425, 0.0935, 0.0355]], 0.0095, hide, 0.0092, 12);
      for (const turn of [-0.4, 0, 0.4]) parts.add(cone(0.0022, 0.0115), tooth, [side * 0.0425 + turn * 0.012, 0.0905, 0.0475], [Math.PI / 2, 0, 0]);
      limb(parts, [[side * 0.0235, 0.0465, 0.0025], [side * 0.0285, 0.0285, 0.0085], [side * 0.0285, 0.0125, 0.0045]], 0.0178, hide, 0.0135, 14);
      parts.ball([0.0175, 0.0082, 0.0235], hide, [side * 0.0285, 0.0082, 0.0155], [0, side * 0.2, 0], 14);
      for (const turn of [-1, 0, 1]) parts.add(cone(0.0028, 0.0105), tooth, [side * 0.0285 + turn * 0.0092, 0.0055, 0.0405 - Math.abs(turn) * 0.003], [Math.PI / 2, 0, 0]);
    }
  },
  /** An ape, but nobody's told it. */
  mubb: (parts) => {
    const fur = dull('#7c4a3a', 1);
    const skin = rubber('#a88c78', 0.6);
    parts.ball([0.0455, 0.0425, 0.0325], fur, [0, 0.0905, 0], undefined, 24);
    parts.ball([0.0325, 0.0295, 0.0265], fur, [0, 0.0555, 0], undefined, 20);
    parts.ball([0.0305, 0.0225, 0.0105], skin, [0, 0.0985, 0.0265], undefined, 18);
    parts.ball([0.0245, 0.0255, 0.0225], fur, [0, 0.1415, 0.0045], undefined, 20);
    parts.ball([0.0172, 0.0165, 0.0125], skin, [0, 0.1375, 0.0185], undefined, 16);
    parts.ball([0.0165, 0.0042, 0.0062], fur, [0, 0.1505, 0.0265], undefined, 12);
    const horn = dull('#d9cda8', 0.6);
    const tooth = dull('#efe8d0', 0.5);
    for (const side of sides) {
      parts.add(tube([[side * 0.0165, 0.1565, 0.002], [side * 0.0325, 0.1625, 0.0015], [side * 0.0365, 0.1805, 0.0045]], 0.0045, 16, 8), horn);
      limb(parts, [[side * 0.0405, 0.1095, 0.0015], [side * 0.0635, 0.0785, 0.0055], [side * 0.0605, 0.0415, 0.0185]], 0.0162, fur, 0.0165, 14);
      parts.ball([0.0165, 0.0155, 0.0165], skin, [side * 0.0595, 0.0245, 0.0215], undefined, 14);
      limb(parts, [[side * 0.0195, 0.0425, 0], [side * 0.0235, 0.0165, 0.0035]], 0.0165, fur, 0.0155, 14);
      parts.ball([0.0165, 0.0075, 0.0235], skin, [side * 0.0245, 0.0075, 0.0115], [0, side * 0.2, 0], 14);
      parts.ball([0.0028, 0.0024, 0.0018], rubber('#d8482e', 0.15), [side * 0.0075, 0.1445, 0.0295], undefined, 9);
      parts.add(cone(0.0019, 0.0078), tooth, [side * 0.0085, 0.1315, 0.0282]);
      parts.ball([0.0019, 0.0016, 0.0012], black(), [side * 0.0032, 0.1385, 0.0312], undefined, 8);
    }
    parts.ball([0.0115, 0.0026, 0.0035], black(), [0, 0.1295, 0.0275], undefined, 10);
  },
  /** One eye, and no patience. */
  skarn: (parts) => {
    const shell = rubber('#8c3550', 0.3);
    const under = rubber('#dba57c', 0.5);
    parts.ball([0.0545, 0.0305, 0.0405], shell, [0, 0.0745, 0], undefined, 26);
    parts.ball([0.0465, 0.0205, 0.0355], under, [0, 0.0615, 0.0035], undefined, 20);
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.7;
      parts.add(cone(0.0055, 0.0195), shell, [Math.sin(a) * 0.045, 0.0925 + Math.cos(a) * 0.0085, -0.0125], [-0.45, 0, -a * 0.75]);
    }
    limb(parts, [[0, 0.0905, 0.0185], [0, 0.1125, 0.0265], [0, 0.1285, 0.0225]], 0.0082, under, 0.0085, 12);
    parts.ball([0.0195, 0.0195, 0.0185], dull('#ebe3cc', 0.4), [0, 0.1445, 0.0235], undefined, 20);
    parts.ball([0.0095, 0.0105, 0.0062], rubber('#4fa05c', 0.15), [0, 0.1445, 0.0372], undefined, 14);
    parts.ball([0.0028, 0.0085, 0.0032], black(), [0, 0.1445, 0.0415], undefined, 10);
    parts.ball([0.0205, 0.0115, 0.0192], shell, [0, 0.1535, 0.0215], [-0.25, 0, 0], 16);
    for (const side of sides) {
      for (let i = 0; i < 3; i++) limb(parts, [[side * 0.0385, 0.0605, -0.0225 + i * 0.0195], [side * 0.0685, 0.0745, -0.0325 + i * 0.0265], [side * 0.0745, 0.0045, -0.0385 + i * 0.0335]], 0.0052, shell, 0.0024, 9);
      limb(parts, [[side * 0.0405, 0.0785, 0.0265], [side * 0.0625, 0.0905, 0.0425], [side * 0.0465, 0.1005, 0.0605]], 0.0085, shell, 0.0085, 12);
      for (const way of [-1, 1]) parts.add(tube([[side * 0.0465, 0.1005, 0.0605], [side * 0.0445 + way * 0.0135, 0.1095, 0.0705], [side * 0.0405 + way * 0.0042, 0.1185, 0.0805]], 0.0062, 14, 8), shell);
    }
    for (let i = -2; i <= 2; i++) parts.add(cone(0.0022, 0.0085), dull('#efe8d0', 0.5), [i * 0.0088, 0.0585, 0.0365 - Math.abs(i) * 0.002], [Math.PI, 0, 0]);
  },
};
function cityMonster(look: string): Group {
  const parts = new Parts();
  (MONSTERS[look] ?? MONSTERS.garrow!)(parts);
  return lying(parts.build());
}

export const CREATURE_MODELS = { fenling, dinosaur, cityMonster };
