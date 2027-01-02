/** Things for mantelpieces and window sills, shades for lamps, and what there is to take out of a pub. Made standing up, facing +z. Metres. */
import { BoxGeometry, CylinderGeometry, DoubleSide, Euler, type Group, type MeshStandardMaterial, MeshStandardMaterial as Standard, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { lying, picture } from './ornaments';
import { speckle, type Ctx } from './paint';
import { limb } from './plush';
import { inMetres, plank, upholstery, wood } from './surfaces';
import { water } from './water';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const SERIF = 'Georgia, serif';
const brass = () => shiny('#a8853d', 0.28, 0.8, 0.9);
const china = (colour: string) => shiny(colour, 0.14, 0, 0.8);
const clear = (colour: string, seen: number, strength = 1.2) => {
  const glass = shiny(colour, 0.05, 0, strength);
  glass.transparent = true;
  glass.opacity = seen;
  return glass;
};
const say = (ctx: Ctx, words: string, x: number, y: number, size: number, colour: string, font = SERIF, wide?: number) => {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px ${font}`;
  ctx.fillText(words, x, y, wide);
};

// Knick-knacks --------------------------------------------------------------------------------

/** Something in a ball of water, with the snow settled. */
function snowGlobe(parts: Parts, inside: (parts: Parts) => void, base: MeshStandardMaterial): void {
  parts.turned([[0, 0], [0.0335, 0], [0.0345, 0.004], [0.0305, 0.0165], [0.0285, 0.0215], [0, 0.0215]], base, [0, 0, 0]);
  parts.ball([0.0265, 0.0052, 0.0265], dull('#e8e9e4', 0.9), [0, 0.0235, 0], undefined, 20);
  inside(parts);
  const rng = makeRng(61);
  for (let i = 0; i < 26; i++) {
    const [a, r] = [rng() * 6.28, Math.sqrt(rng()) * 0.024];
    parts.ball([0.0007, 0.0007, 0.0007], dull('#f2f2ec', 0.8), [Math.cos(a) * r, 0.029 + rng() * 0.028, Math.sin(a) * r], undefined, 4);
  }
  parts.ball([0.0335, 0.0335, 0.0335], clear('#dfeeee', 0.2, 1.5), [0, 0.0485, 0], undefined, 30);
}

const KNICK_KNACKS: Readonly<Record<string, (parts: Parts) => void>> = {
  lighthouse: (parts) => snowGlobe(parts, (inside) => {
    const [white, red] = [china('#e6e2d6'), china('#a8352b')];
    for (let i = 0; i < 5; i++) inside.add(new CylinderGeometry(0.0062 - i * 0.00065, 0.0068 - i * 0.00065, 0.0062, pieces(18, 7)), i % 2 ? red : white, [0, 0.0285 + i * 0.0062, 0]);
    inside.rod(0.0034, 0.0042, shiny('#f0cf5a', 0.1, 0, 1), [0, 0.0585, 0], undefined, 12).add(new CylinderGeometry(0.0004, 0.0046, 0.0042, pieces(14, 6)), red, [0, 0.0627, 0]);
    inside.ball([0.012, 0.0052, 0.0095], dull('#5f6259', 0.95), [0.002, 0.0255, 0.002], undefined, 9);
  }, wood('mahogany')),
  cottage: (parts) => snowGlobe(parts, (inside) => {
    inside.add(new BoxGeometry(0.018, 0.0125, 0.0125), china('#d8c7a0'), [-0.002, 0.0325, 0.002]);
    for (const side of sides) inside.box([0.022, 0.0018, 0.0105], dull('#e9eae4', 0.9), [-0.002, 0.0428, 0.002 + side * 0.0042], [side * 0.72, 0, 0]);
    inside.box([0.0036, 0.0068, 0.001], china('#7a3a2c'), [-0.002, 0.0302, 0.0086]).box([0.003, 0.009, 0.003], china('#9a5a44'), [0.0045, 0.0465, 0.002]);
    for (const x of [-0.0075, 0.0035]) inside.box([0.0032, 0.0032, 0.001], shiny('#f0cf5a', 0.2, 0, 0.9), [x, 0.0335, 0.0086]);
    for (const [x, z, tall] of [[0.0135, -0.004, 0.017], [-0.0155, -0.006, 0.014]] as const) inside.add(new CylinderGeometry(0.0002, 0.0062, tall, pieces(10, 5)), dull('#41603f', 0.9), [x, 0.027 + tall / 2, z]);
  }, china('#3c4f78')),
  dog: (parts) => {
    // One of a pair, once.
    const [white, rust, black] = [china('#e9e3d2'), china('#b0562e'), china('#1f1a17')];
    parts.add(new RoundedBoxGeometry(0.066, 0.009, 0.045, pieces(3, 1), 0.004), white, [0, 0.0045, 0]);
    parts.ball([0.0195, 0.0335, 0.0175], white, [-0.006, 0.0415, 0], [0, 0, -0.18], 20);
    parts.ball([0.0185, 0.0145, 0.0165], white, [-0.0125, 0.0215, 0.001], undefined, 16);
    limb(parts, [[0.0085, 0.0475, 0.0055], [0.0125, 0.0285, 0.0075], [0.0125, 0.0115, 0.0085]], 0.0062, white, 0.0062);
    parts.ball([0.0172, 0.0162, 0.0158], white, [0.004, 0.0865, 0.003], undefined, 18);
    parts.ball([0.0092, 0.0072, 0.0082], white, [0.0092, 0.0812, 0.0152], [0, 0.45, 0], 14);
    parts.ball([0.0032, 0.0026, 0.0022], black, [0.0135, 0.0835, 0.0225], undefined, 9);
    for (const side of sides) {
      parts.ball([0.0062, 0.0155, 0.0085], rust, [0.004 + side * 0.0168, 0.0795, 0.0005], [0, 0, side * 0.16], 14);
      parts.ball([0.0021, 0.0024, 0.0014], black, [0.0075 + side * 0.0062, 0.0895, 0.0172], [0, 0.4, 0], 9);
    }
    parts.ball([0.0115, 0.0105, 0.0085], rust, [-0.0195, 0.0415, 0.0085], [0, -0.4, 0], 12);
    // A gold chain, painted on.
    parts.add(new TorusGeometry(0.0152, 0.0014, pieces(6, 4), pieces(28, 10)), brass(), [0.0015, 0.0705, 0.0015], [Math.PI / 2 + 0.2, 0, 0]).ball([0.0026, 0.0032, 0.0016], brass(), [0.0042, 0.0645, 0.0185], undefined, 9);
  },
  nesting: (parts) => {
    const shawl = china('#b0352c');
    const gold = '#e2b84e';
    const apron = picture('nesting-doll', 128, 128, (ctx) => {
      ctx.fillStyle = '#b0352c';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#e9dfc4';
      ctx.beginPath();
      ctx.ellipse(64, 74, 27, 58, 0, 0, 7);
      ctx.fill();
      for (const [x, y, r, colour] of [[64, 66, 9, '#b0352c'], [54, 90, 7, '#3f6a9a'], [74, 92, 7, '#d98a32'], [64, 112, 6, '#b0352c']] as const) {
        ctx.fillStyle = '#4c7a42';
        ctx.fillRect(x - r - 5, y, r * 2 + 10, 3);
        ctx.fillStyle = colour;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(x + Math.cos(i * 1.047) * r * 0.62, y + Math.sin(i * 1.047) * r * 0.62, r * 0.5, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.36, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = gold;
      for (const x of [14, 114]) for (let y = 20; y < 128; y += 24) ctx.beginPath(), ctx.arc(x, y, 4, 0, 7), ctx.fill();
    });
    const body = [[0, 0], [0.0225, 0], [0.0262, 0.006], [0.0315, 0.0265], [0.0312, 0.0425], [0.0262, 0.0605], [0.0212, 0.0695]] as const;
    parts.turned(body, new Standard({ map: apron, roughness: 0.22 }), [0, 0, 0], [0, Math.PI, 0]);
    parts.turned([[0.0212, 0.0695], [0.0225, 0.0805], [0.0212, 0.0965], [0.0135, 0.1085], [0, 0.1125]], shawl, [0, 0, 0]);
    parts.ball([0.0155, 0.0155, 0.0085], china('#edcfa9'), [0, 0.0885, 0.0155], undefined, 20);
    parts.add(new TorusGeometry(0.0315, 0.0006, 5, pieces(40, 12)), dull('#3a1712', 0.6), [0, 0.0365, 0], FACE);
    const ink = dull('#2a1b14', 0.5);
    for (const side of sides) {
      parts.ball([0.0016, 0.0021, 0.001], ink, [side * 0.0055, 0.0905, 0.0228], undefined, 8).ball([0.0028, 0.0021, 0.0008], china('#d98c7c'), [side * 0.0082, 0.0855, 0.0215], [0, side * 0.5, 0], 8);
      parts.ball([0.0066, 0.0026, 0.0026], dull('#6b4220', 0.6), [side * 0.0055, 0.1012, 0.0178], [0, side * 0.4, side * -0.5], 10);
      parts.ball([0.0062, 0.0035, 0.0032], shawl, [side * 0.0062, 0.0715, 0.0222], [0, 0, side * -0.3], 9);
    }
    parts.ball([0.0026, 0.0013, 0.0009], china('#b0352c'), [0, 0.0825, 0.0235], undefined, 8);
  },
  fish: (parts) => {
    // Every charity shop has one.
    const [orange, blue, yellow] = [clear('#e0702a', 0.82), clear('#2f6fae', 0.72), clear('#e6b23a', 0.85)];
    parts.ball([0.0265, 0.0215, 0.0155], orange, [0, 0.0535, 0], [0, 0, 0.16], 22).ball([0.0205, 0.0155, 0.0162], yellow, [0.004, 0.0485, 0], [0, 0, 0.16], 18);
    parts.add(new TorusGeometry(0.0062, 0.0031, pieces(9, 5), pieces(20, 8)), yellow, [0.0285, 0.0585, 0], [0, 1.35, 0]);
    for (const side of sides) parts.ball([0.0048, 0.0048, 0.0036], china('#eceade'), [0.0155, 0.0625, side * 0.0125], undefined, 12).ball([0.0026, 0.0026, 0.002], china('#1c1a1c'), [0.0165, 0.0627, side * 0.0152], undefined, 9);
    limb(parts, [[-0.0215, 0.0505, 0], [-0.0295, 0.0605, 0.001], [-0.0325, 0.0785, 0.004]], 0.0062, blue, 0.0026);
    limb(parts, [[-0.0215, 0.0505, 0], [-0.0315, 0.0475, -0.001], [-0.0365, 0.0365, 0.002]], 0.0058, blue, 0.0024);
    limb(parts, [[0.0105, 0.0725, 0], [-0.002, 0.0885, 0.001], [-0.0165, 0.0925, 0.003]], 0.0052, blue, 0.0022);
    for (const [x, bend] of [[0.0125, 0.0175], [-0.0095, -0.0165]] as const) limb(parts, [[x * 0.6, 0.0345, 0], [x, 0.0185, 0.003], [x + bend, 0.0052, 0]], 0.0062, blue, 0.0052);
  },
  bell: (parts) => {
    const gold = brass();
    gold.side = DoubleSide;
    parts.turned([[0.0365, 0], [0.0372, 0.0026], [0.0305, 0.0145], [0.0265, 0.0325], [0.0225, 0.0465], [0.0115, 0.0535], [0, 0.0545]], gold, [0, 0, 0]);
    for (const [r, y] of [[0.0305, 0.0145], [0.0262, 0.0345]] as const) parts.add(new TorusGeometry(r, 0.0011, pieces(6, 4), pieces(34, 11)), gold, [0, y, 0], FACE);
    parts.ball([0.0062, 0.0062, 0.0062], dull('#5b4a2a', 0.5), [0.002, 0.0095, 0], undefined, 12);
    // A lady for a handle.
    parts.turned([[0, 0.0535], [0.0115, 0.0545], [0.0092, 0.0665], [0.0062, 0.0785], [0.0078, 0.0875], [0.0042, 0.0955], [0, 0.0965]], gold, [0, 0, 0]);
    parts.ball([0.0058, 0.0066, 0.0058], gold, [0, 0.1015, 0], undefined, 14).ball([0.0098, 0.0026, 0.0098], gold, [0, 0.1055, 0], [0.16, 0, 0], 14).ball([0.0052, 0.0042, 0.0052], gold, [0, 0.1082, 0], undefined, 12);
    for (const side of sides) parts.add(tube([[side * 0.0072, 0.0885, 0], [side * 0.0125, 0.0795, 0.002], [side * 0.0055, 0.0725, 0.0072]], 0.0021, 12, 7), gold);
  },
  elephant: (parts) => {
    const ebony = shiny('#3a2519', 0.3, 0, 0.6);
    const ivory = dull('#e5dcc2', 0.5);
    parts.ball([0.0255, 0.0225, 0.0195], ebony, [-0.006, 0.0475, 0], undefined, 20);
    parts.ball([0.0155, 0.0165, 0.0155], ebony, [0.0215, 0.0605, 0], undefined, 18);
    for (const side of sides) {
      for (const x of [-0.0195, 0.0085]) parts.add(new CylinderGeometry(0.0068, 0.0076, 0.0355, pieces(12, 6)), ebony, [x, 0.0177, side * 0.0098]);
      parts.ball([0.0042, 0.0155, 0.0125], ebony, [0.0145, 0.0605, side * 0.0165], [side * 0.3, side * 0.45, 0], 14);
      parts.add(tube([[0.0305, 0.0515, side * 0.0058], [0.0395, 0.0475, side * 0.0072], [0.0425, 0.0545, side * 0.0072]], 0.0016, 12, 6), ivory);
      parts.ball([0.0013, 0.0016, 0.001], ivory, [0.0325, 0.0655, side * 0.0092], undefined, 7);
    }
    // Trunk up, for luck.
    parts.add(tube([[0.0315, 0.0585, 0], [0.0385, 0.0605, 0], [0.0405, 0.0755, 0], [0.0365, 0.0875, 0], [0.0285, 0.0905, 0]], 0.0046, 26, 9), ebony);
    parts.add(tube([[-0.0305, 0.0555, 0], [-0.0345, 0.0425, 0], [-0.0335, 0.0305, 0]], 0.0013, 10, 5), ebony);
  },
  lucky: (parts) => {
    const [white, red, gold, black] = [china('#ece7da'), china('#b3302a'), shiny('#d3a63a', 0.25, 0.4, 0.9), china('#211c1a')];
    parts.ball([0.0285, 0.0305, 0.0255], white, [0, 0.0305, 0], undefined, 22).ball([0.0265, 0.0225, 0.0225], white, [0, 0.0765, 0.001], undefined, 20);
    for (const side of sides) {
      parts.add(new CylinderGeometry(0.0006, 0.0085, 0.0155, pieces(8, 4)), white, [side * 0.0165, 0.0985, 0], [0, 0, side * -0.28]).add(new CylinderGeometry(0.0004, 0.0048, 0.0095, pieces(7, 4)), red, [side * 0.0162, 0.0972, 0.0045], [0.1, 0, side * -0.28]);
      parts.add(tube([[side * 0.0062, 0.0785, 0.0225], [side * 0.0095, 0.0812, 0.0212], [side * 0.0135, 0.0785, 0.0188]], 0.0008, 10, 5), black);
      parts.ball([0.0105, 0.0072, 0.0125], white, [side * 0.0165, 0.0072, 0.0165], undefined, 12);
      for (const y of [0.0715, 0.0745]) parts.rod(0.0004, 0.0125, black, [side * 0.0185, y, 0.0178], [0, side * -0.55, Math.PI / 2 + side * (y - 0.073) * 60], 4);
    }
    parts.ball([0.0019, 0.0014, 0.0012], red, [0, 0.0755, 0.0238], undefined, 8);
    parts.add(new TorusGeometry(0.0198, 0.0024, pieces(7, 4), pieces(30, 10)), red, [0, 0.0592, 0.001], FACE).ball([0.0042, 0.0042, 0.0042], gold, [0, 0.0555, 0.0225], undefined, 12);
    limb(parts, [[0.0225, 0.0455, 0.002], [0.0335, 0.0625, 0.0035], [0.0325, 0.0865, 0.0065]], 0.0068, white, 0.0085);
    parts.ball([0.0135, 0.0165, 0.0035], gold, [-0.0125, 0.0335, 0.0265], [0, -0.25, 0], 16);
    limb(parts, [[-0.0235, 0.0415, 0.0055], [-0.0265, 0.0325, 0.0165], [-0.0185, 0.0285, 0.0285]], 0.0062, white, 0.0062);
  },
};
function knickKnack(look: string): Group {
  const parts = new Parts();
  (KNICK_KNACKS[look] ?? KNICK_KNACKS.lighthouse!)(parts);
  return lying(parts.build());
}

/** It lies on a stand, with its neck to the right. Nobody's ever said how they get in. */
function shipInBottle(look: string): Group {
  const parts = new Parts();
  const stand = wood(look === 'steamer' ? 'oak' : 'mahogany');
  const y = 0.056;
  for (const x of [-0.055, 0.035]) {
    parts.add(plate([[-0.034, 0], [0.034, 0], [0.03, -0.022], [0.018, -0.02], [0, -0.013], [-0.018, -0.02], [-0.03, -0.022]], 0.008, 0.0008), stand, [x - 0.004, 0, 0], [0, Math.PI / 2, Math.PI / 2]);
  }
  plank(parts, [0.13, 0.006, 0.02], stand, [-0.01, 0.006, 0]);
  const sea = shiny(look === 'steamer' ? '#47666a' : '#3a6288', 0.18, 0, 0.8);
  parts.ball([0.074, 0.013, 0.031], sea, [-0.024, y - 0.022, 0], undefined, 24);
  const foam = dull('#dfe5df', 0.9);
  for (const [x, z, w] of [[-0.065, 0.008, 0.007], [-0.01, 0.014, 0.009], [0.018, -0.006, 0.006], [-0.04, -0.014, 0.008]] as const) parts.ball([w, 0.0012, 0.0016], foam, [x, y - 0.0098, z], [0, 0.3, 0], 8);
  const sail = dull(look === 'pirate' ? '#2b2827' : '#e5dcc2', 0.9);
  sail.side = DoubleSide;
  const hull = shiny({ clipper: '#3a2a20', pirate: '#6a3a22', steamer: '#26282c' }[look] ?? '#3a2a20', 0.4, 0, 0.4);
  const long = 0.041;
  parts.add(plate([[-long, 0], [-long * 0.9, 0.007], [long * 0.55, 0.0078], [long * 1.12, 0], [long * 0.55, -0.0078], [-long * 0.9, -0.007]], 0.011, 0.0008), hull, [-0.026, y - 0.0125, 0]);
  parts.add(plate([[-long * 0.92, 0], [-long * 0.84, 0.0062], [long * 0.5, 0.0068], [long, 0], [long * 0.5, -0.0068], [-long * 0.84, -0.0062]], 0.0013, 0.0002), dull('#b08a54', 0.8), [-0.026, y - 0.0005, 0]);
  const spar = dull('#7a5a38', 0.8);
  if (look === 'steamer') {
    parts.add(new RoundedBoxGeometry(0.036, 0.0075, 0.01, 1, 0.001), china('#e3dfd2'), [-0.03, y + 0.005, 0]).box([0.016, 0.005, 0.008], china('#e3dfd2'), [-0.026, y + 0.0112, 0]);
    for (const x of [-0.038, -0.027]) parts.rod(0.0028, 0.016, china('#b3382b'), [x, y + 0.0185, 0], [0, 0, 0.1], 12).rod(0.0029, 0.0036, china('#26282c'), [x - 0.0007, y + 0.0255, 0], [0, 0, 0.1], 12);
    for (const x of [-0.058, 0.002]) parts.rod(0.0005, 0.028, spar, [x, y + 0.014, 0], undefined, 5);
  } else {
    for (const [x, tall] of [[-0.052, 0.028], [-0.029, 0.033], [-0.007, 0.028]] as const) {
      parts.rod(0.0007, tall + 0.002, spar, [x, y + tall / 2, 0], undefined, 6);
      for (let i = 0; i < 3; i++) {
        const wide = 0.0105 - i * 0.0021;
        const at = y + tall * (0.3 + i * 0.27);
        const cloth = new CylinderGeometry(0.0125, 0.0125, tall * 0.23, pieces(10, 4), 1, true, Math.PI / 2 - wide / 0.0145, (wide / 0.0145) * 2);
        parts.add(cloth, sail, [x - 0.0095, at, 0]);
      }
      if (look === 'pirate' && tall > 0.03) parts.box([0.0085, 0.0048, 0.0005], sail, [x - 0.0045, y + tall + 0.0005, 0]);
    }
    for (const i of [0, 1, 2]) parts.add(plate([[0, 0], [0.0175 - i * 0.004, 0], [0, -0.0165 + i * 0.003]], 0.0004, 0), sail, [0.0005 + i * 0.0045, y + 0.0032, 0], [Math.PI / 2, 0, 0]);
    parts.rod(0.0006, 0.022, spar, [0.0265, y + 0.0045, 0], [0, 0, -1.25], 5);
  }
  const glass = clear('#bfd9cf', 0.24, 1.6);
  glass.side = DoubleSide;
  const across = [[0, -0.103], [0.028, -0.1025], [0.0355, -0.096], [0.0365, -0.085], [0.0365, 0.028], [0.0325, 0.046], [0.0155, 0.062], [0.0125, 0.072], [0.0125, 0.098], [0.0145, 0.1], [0.0145, 0.1055], [0.0118, 0.107]] as const;
  parts.turned(across, glass, [0, y, 0], [0, 0, -Math.PI / 2]);
  parts.rod(0.0112, 0.021, dull('#a5804f', 0.95), [0.1035, y, 0], [0, 0, Math.PI / 2], 14);
  parts.add(new TorusGeometry(0.0138, 0.0022, pieces(6, 4), pieces(22, 8)), dull('#b3a06c', 0.95), [0.083, y, 0], [0, Math.PI / 2, 0]);
  return parts.solid([0.215, 0.074, 0.074], [0.005, y, 0]).solid([0.13, 0.02, 0.066], [-0.01, 0.01, 0]).build();
}

// Tea ------------------------------------------------------------------------------------------

/** Spout to the right. */
function teapot(look: string): Group {
  const parts = new Parts();
  if (look === 'cottage') {
    const [wall, thatch, timber] = [china('#e6dabb'), china('#9a7038'), china('#4a2f20')];
    parts.add(new RoundedBoxGeometry(0.098, 0.07, 0.082, pieces(3, 1), 0.01), wall, [0, 0.036, 0]);
    parts.turned([[0.0665, 0.064], [0.0675, 0.069], [0.05, 0.098], [0.026, 0.114], [0, 0.117]], thatch, [0, 0, 0]);
    parts.box([0.014, 0.03, 0.014], china('#a5563c'), [0.018, 0.118, -0.008]).ball([0.006, 0.006, 0.006], china('#a5563c'), [0.018, 0.1345, -0.008], undefined, 10);
    parts.box([0.019, 0.036, 0.003], china('#4c7a5c'), [-0.012, 0.022, 0.0412]).ball([0.0016, 0.0016, 0.0016], brass(), [-0.0058, 0.022, 0.0432], undefined, 7);
    for (const x of [-0.036, 0.022]) parts.box([0.0165, 0.0165, 0.002], china('#5d7f94'), [x, 0.042, 0.0412]).box([0.0018, 0.0165, 0.003], wall, [x, 0.042, 0.0415]).box([0.0165, 0.0018, 0.003], wall, [x, 0.042, 0.0415]);
    for (const x of [-0.047, 0.006, 0.047]) parts.box([0.0035, 0.056, 0.002], timber, [x * 0.96, 0.036, 0.0411]);
    for (let i = 0; i < 7; i++) parts.ball([0.0052, 0.0052, 0.0042], china(['#c4574f', '#e0b04a', '#cf7fa0'][i % 3]!), [-0.046 + i * 0.0152, 0.0062, 0.0425], undefined, 9);
    limb(parts, [[0.046, 0.032, 0], [0.068, 0.04, 0], [0.082, 0.074, 0]], 0.0115, thatch, 0.0068);
    parts.add(tube([[-0.046, 0.06, 0], [-0.078, 0.066, 0], [-0.084, 0.036, 0], [-0.046, 0.016, 0]], 0.0062, 26, 9), thatch);
    return parts.build();
  }
  if (look === 'cat') {
    const [fur, pale, dark] = [china('#c77d34'), china('#eadfc6'), china('#7c4216')];
    parts.turned([[0, 0], [0.04, 0], [0.056, 0.018], [0.061, 0.042], [0.053, 0.072], [0.036, 0.09], [0, 0.094]], fur, [0, 0, 0]);
    parts.ball([0.034, 0.029, 0.031], fur, [0, 0.113, 0.004], undefined, 22).ball([0.014, 0.0095, 0.009], pale, [0, 0.105, 0.0305], undefined, 14).ball([0.0032, 0.0024, 0.002], china('#c46a64'), [0, 0.111, 0.0395], undefined, 9);
    parts.ball([0.03, 0.036, 0.014], pale, [0, 0.042, 0.0505], undefined, 18);
    for (const side of sides) {
      parts.add(new CylinderGeometry(0.0008, 0.0105, 0.021, pieces(9, 5)), fur, [side * 0.021, 0.141, 0.002], [0, 0, side * -0.3]);
      parts.ball([0.0052, 0.0062, 0.0032], china('#5d8a3e'), [side * 0.012, 0.118, 0.0325], [0, side * 0.35, 0], 12).ball([0.0016, 0.0048, 0.0018], china('#1c1917'), [side * 0.0125, 0.118, 0.0352], undefined, 8);
      parts.ball([0.011, 0.0065, 0.013], pale, [side * 0.02, 0.0065, 0.051], undefined, 12);
      for (const y of [0.1, 0.125]) parts.ball([0.0105, 0.0024, 0.0065], dark, [side * 0.0265, y, 0.0175], [0, side * 0.9, 0], 9);
    }
    // One paw's the spout, and the tail's the handle.
    limb(parts, [[0.05, 0.042, 0.006], [0.075, 0.056, 0.008], [0.088, 0.094, 0.01]], 0.0125, fur, 0.0085);
    parts.add(tube([[-0.052, 0.03, 0], [-0.084, 0.032, 0], [-0.09, 0.07, 0], [-0.046, 0.082, 0]], 0.0075, 28, 10), fur);
    return parts.build();
  }
  const roses = look === 'roses';
  const glaze = roses
    ? new Standard({
        roughness: 0.16,
        map: picture('teapot-roses', 256, 128, (ctx) => {
          ctx.fillStyle = '#ebe5d4';
          ctx.fillRect(0, 0, 256, 128);
          for (let i = 0; i < 9; i++) {
            const [x, y, r] = [14 + i * 28.4, 62 + Math.sin(i * 2.1) * 20, 9 + (i % 3) * 2];
            ctx.fillStyle = '#6f8c54';
            for (const a of [0.4, 2.2, 4]) ctx.beginPath(), ctx.ellipse(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r, r * 0.8, r * 0.35, a, 0, 7), ctx.fill();
            for (const [share, colour] of [[1, '#c9748a'], [0.7, '#dd95a4'], [0.38, '#a84a66']] as const) ctx.fillStyle = colour, ctx.beginPath(), ctx.arc(x, y, r * share, 0, 7), ctx.fill();
          }
          ctx.fillStyle = '#c99f45';
          ctx.fillRect(0, 119, 256, 4);
        }),
      })
    : china('#54301c');
  const trim = roses ? shiny('#c99f45', 0.25, 0.5, 0.9) : glaze;
  const pot = roses ? china('#ebe5d4') : glaze;
  parts.turned([[0, 0.003], [0.032, 0.003], [0.034, 0], [0.038, 0], [0.039, 0.004], [0.0585, 0.03], [0.0635, 0.05], [0.0575, 0.073], [0.039, 0.0905], [0.034, 0.0925]], glaze, [0, 0, 0]);
  parts.turned([[0.0355, 0.091], [0.036, 0.0945], [0.028, 0.102], [0.01, 0.107], [0, 0.1075]], pot, [0, 0, 0]).ball([0.0095, 0.0085, 0.0095], trim, [0, 0.114, 0], undefined, 14);
  limb(parts, [[0.05, 0.037, 0], [0.078, 0.046, 0], [0.086, 0.07, 0], [0.1, 0.087, 0]], 0.0145, pot, 0.0075, 14);
  parts.add(tube([[-0.05, 0.075, 0], [-0.082, 0.083, 0], [-0.094, 0.057, 0], [-0.08, 0.028, 0], [-0.054, 0.027, 0]], 0.0062, 30, 10), trim === glaze ? pot : trim);
  if (roses) parts.add(new TorusGeometry(0.0357, 0.0011, 5, pieces(36, 12)), trim, [0, 0.0922, 0], FACE);
  return parts.build();
}

// Shades --------------------------------------------------------------------------------------

type ShadeLook = { readonly paint?: (ctx: Ctx) => void; readonly cloth?: string; readonly glow?: string; readonly trim?: string; readonly tassels?: string; readonly glass?: true; readonly top?: number };
const SHADES: Readonly<Record<string, ShadeLook>> = {
  cream: { cloth: '#cbbd99', trim: '#7d6a43' },
  oatmeal: { cloth: '#b7a583', trim: '#7d6a43' },
  velvet: { cloth: '#7c2b34', trim: '#c4a04e', tassels: '#c4a04e', glow: '#d8502c' },
  tartan: {
    trim: '#2c3a2c', glow: '#d06a34',
    paint: (ctx) => {
      ctx.fillStyle = '#9a3329';
      ctx.fillRect(0, 0, 512, 128);
      for (const [step, wide, colour] of [[64, 20, 'rgba(30,48,38,.72)'], [64, 3, 'rgba(228,198,96,.85)']] as const) for (let i = 0; i < 9; i++) {
        ctx.fillStyle = colour;
        ctx.fillRect(i * step + (wide < 9 ? 40 : 0), 0, wide, 128);
        ctx.fillRect(0, i * step * 0.66 + (wide < 9 ? 28 : 4), 512, wide * 0.7);
      }
    },
  },
  glass: {
    trim: '#3a3226', glass: true, glow: '#e0a040', top: 0.04,
    paint: (ctx) => {
      const colours = ['#c9893a', '#b0452e', '#5f8a4a', '#d9b65c', '#3f7a7c'];
      const rng = makeRng(83);
      for (let row = 0; row < 5; row++) for (let i = 0; i < 24; i++) {
        ctx.fillStyle = colours[row === 2 ? (i % 2 ? 1 : 0) : row === 3 ? 2 : row > 3 ? 4 : 3]!;
        ctx.globalAlpha = 0.72 + rng() * 0.28;
        ctx.fillRect(i * 21.33, row * 25.6, 21.4, 25.7);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#2c2721';
      ctx.lineWidth = 3;
      for (let i = 0; i < 24; i++) ctx.beginPath(), ctx.moveTo(i * 21.33, 0), ctx.lineTo(i * 21.33, 128), ctx.stroke();
      for (let row = 0; row < 6; row++) ctx.beginPath(), ctx.moveTo(0, row * 25.6), ctx.lineTo(512, row * 25.6), ctx.stroke();
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = '#c0405a';
        ctx.beginPath();
        ctx.arc(21.33 + i * 42.66, 66, 11, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  rockets: {
    trim: '#c9c2ae', glow: '#8f9cc8',
    paint: (ctx) => {
      ctx.fillStyle = '#2c3a63';
      ctx.fillRect(0, 0, 512, 128);
      const rng = makeRng(41);
      ctx.fillStyle = '#e9dfae';
      for (let i = 0; i < 70; i++) ctx.fillRect(rng() * 512, rng() * 128, 2 + rng() * 2, 2 + rng() * 2);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(52 + i * 102, i % 2 ? 78 : 58);
        ctx.rotate(0.5);
        ctx.fillStyle = '#d98a32';
        ctx.beginPath(), ctx.moveTo(-7, 24), ctx.lineTo(0, 44), ctx.lineTo(7, 24), ctx.fill();
        ctx.fillStyle = '#b3382b';
        ctx.fillRect(-16, 12, 32, 13);
        ctx.fillStyle = '#e6e0d0';
        ctx.beginPath(), ctx.ellipse(0, 0, 11, 29, 0, 0, 7), ctx.fill();
        ctx.fillStyle = '#4f8aa0';
        ctx.beginPath(), ctx.arc(0, -6, 5, 0, 7), ctx.fill();
        ctx.restore();
      }
    },
  },
  paper: {
    trim: '#2b2622', glow: '#f0b060',
    paint: (ctx) => {
      ctx.fillStyle = '#e6dcc0';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#6b5136';
      ctx.fillStyle = '#c0574a';
      ctx.lineCap = 'round';
      for (const [x, lean] of [[30, 1], [205, -1], [380, 1]] as const) {
        ctx.lineWidth = 6;
        ctx.beginPath(), ctx.moveTo(x, 128), ctx.quadraticCurveTo(x + 30 * lean, 76, x + 74, 34), ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath(), ctx.moveTo(x + 26, 80), ctx.lineTo(x + 76, 74), ctx.stroke();
        for (const [dx, y] of [[14, 96], [34, 66], [58, 46], [74, 32], [54, 76], [78, 74], [46, 30]] as const) for (let p = 0; p < 5; p++) ctx.beginPath(), ctx.arc(x + dx + Math.cos(p * 1.257) * 5, y + Math.sin(p * 1.257) * 5, 4, 0, 7), ctx.fill();
      }
    },
  },
  floral: {
    trim: '#8a7248', glow: '#d99a5a',
    paint: (ctx) => {
      ctx.fillStyle = '#dbcfae';
      ctx.fillRect(0, 0, 512, 128);
      const rng = makeRng(29);
      for (let i = 0; i < 30; i++) {
        const [x, y] = [rng() * 512, rng() * 128];
        ctx.fillStyle = '#71804f';
        ctx.beginPath(), ctx.ellipse(x + 9, y + 7, 11, 4, 0.7, 0, 7), ctx.ellipse(x - 9, y + 7, 11, 4, -0.7, 0, 7), ctx.fill();
        for (const [r, colour] of [[9, i % 3 ? '#b0647a' : '#c9924a'], [4, '#e8d9a8']] as const) ctx.fillStyle = colour, ctx.beginPath(), ctx.arc(x, y, r, 0, 7), ctx.fill();
      }
    },
  },
  green: { cloth: '#3f5f46', trim: '#c4a04e', tassels: '#c4a04e', glow: '#9a9a3c' },
};
/** Which shade each variation of a lampshade is, in the order they're in the catalogue. */
export const SHADE_LOOKS = ['cream', 'oatmeal', 'velvet', 'tartan', 'glass', 'rockets', 'paper'] as const;
export const BIG_SHADE_LOOKS = ['cream', 'velvet', 'floral', 'green'] as const;

/** Puts one on a lamp, or on the floor: `y` is the height of its bottom edge. */
export function shadeOn(parts: Parts, look: string, y: number, [low, high, tall]: readonly [low: number, high: number, tall: number], on = 0): void {
  const { paint, cloth = '#ffffff', glow = '#e08a34', trim: edge = '#7d6a43', tassels, glass, top = high } = SHADES[look] ?? SHADES.cream!;
  const material = paint
    ? new Standard({ roughness: glass ? 0.2 : 0.95, map: picture(`shade-${look}`, 512, 128, paint) })
    : upholstery(cloth);
  material.side = DoubleSide;
  if (on) {
    alight(material, glow, glass ? 1.1 : 0.85);
    // What's painted on it still has to show.
    if (paint) {
      material.emissive.set('#ffd9a0');
      material.emissiveMap = material.map;
      material.emissiveIntensity = glass ? 1.15 : 0.75;
    }
  }
  const narrow = glass ? top : high;
  const shell = glass
    ? [[low, 0], [low * 0.98, tall * 0.2], [low * 0.84, tall * 0.5], [low * 0.55, tall * 0.8], [narrow, tall]]
    : [[low, 0], [narrow, tall]];
  if (glass) parts.turned(shell as [number, number][], material, [0, y, 0]);
  else {
    const cone = new CylinderGeometry(narrow, low, tall, pieces(40, 10), 1, true);
    parts.add(paint ? cone : inMetres(cone, 'y'), material, [0, y + tall / 2, 0]);
  }
  const trim = glass ? shiny(edge, 0.4, 0.6, 0.6) : dull(edge);
  const thick = low * 0.0185;
  for (const [r, at] of [[low, 0], [narrow, tall]] as const) parts.add(new TorusGeometry(r, thick, pieces(6, 4), pieces(44, 10)), trim, [0, y + at, 0], FACE);
  if (tassels) {
    const fringe = dull(tassels, 0.9);
    const n = pieces(44, 22);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.add(new CylinderGeometry(thick * 0.5, thick * 0.85, low * 0.17, 4), fringe, [Math.sin(a) * low, y - low * 0.08, Math.cos(a) * low]);
    }
  }
}
export const SHADE_SIZE = [0.13, 0.076, 0.165] as const;
export const BIG_SHADE_SIZE = [0.18, 0.11, 0.27] as const;

/** Off the lamp, with the ring it sits on showing through the top. */
const shade = (size: typeof SHADE_SIZE | typeof BIG_SHADE_SIZE) => (look: string): Group => {
  const parts = new Parts();
  const [low, high, tall] = size;
  const lift = look === 'velvet' || look === 'green' ? low * 0.165 : 0;
  shadeOn(parts, look, lift, size);
  const wire = shiny('#8d8f8a', 0.4, 0.7, 0.6);
  const at = lift + tall * 0.82;
  const r = look === 'glass' ? 0.05 : high * 1.08;
  for (let i = 0; i < 3; i++) parts.rod(0.0013, r, wire, [Math.sin(i * 2.094) * r * 0.5, at, Math.cos(i * 2.094) * r * 0.5], [Math.PI / 2, i * 2.094, 0, ] as XYZ, 6);
  parts.add(new TorusGeometry(0.0155, 0.0015, 5, pieces(20, 8)), wire, [0, at, 0], FACE);
  return parts.build();
};

// Down the pub ----------------------------------------------------------------------------------

/** One dart, with its point going into something at `at`, and the rest of it standing up from there. */
function stick(parts: Parts, at: XYZ, turn: XYZ): void {
  const along = new Vector3(0, 1, 0).applyEuler(new Euler(...turn));
  const up = (y: number): XYZ => [at[0] + along.x * y, at[1] + along.y * y, at[2] + along.z * y];
  parts.rod(0.0011, 0.03, shiny('#9a9c98', 0.3, 0.8, 0.8), up(0.011), turn, 6).rod(0.0034, 0.05, brass(), up(0.048), turn, 10).rod(0.0019, 0.045, dull('#26221f', 0.6), up(0.094), turn, 7);
  for (const spin of [Math.PI / 4, -Math.PI / 4]) parts.box([0.036, 0.036, 0.0008], dull('#3f9fd8', 0.55), up(0.122), [turn[0], spin, turn[2]]).box([0.0364, 0.007, 0.0012], dull('#fbf3df', 0.55), up(0.1315), [turn[0], spin, turn[2]]);
}

/** For throwing: its point's at the middle, and it stands along y. */
export function dart(): Group {
  const parts = new Parts();
  stick(parts, [0, 0, 0], [0, 0, 0]);
  return parts.build();
}

/** On its back, as it's packed. It hangs face out. */
export function dartboard(darts: boolean): Group {
  const board = picture('dartboard', 512, 512, (ctx) => {
    ctx.fillStyle = '#171513';
    ctx.fillRect(0, 0, 512, 512);
    ctx.translate(256, 256);
    const wedge = Math.PI / 10;
    const ring = (from: number, to: number, a: string, b: string) => {
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i % 2 ? a : b;
        ctx.beginPath();
        ctx.arc(0, 0, to, (i - 0.5) * wedge - Math.PI / 2, (i + 0.5) * wedge - Math.PI / 2);
        ctx.arc(0, 0, from, (i + 0.5) * wedge - Math.PI / 2, (i - 0.5) * wedge - Math.PI / 2, true);
        ctx.fill();
      }
    };
    ring(20, 190, '#d8c48f', '#1d1a18');
    ring(108, 118, '#3c7a48', '#a8342a');
    ring(180, 190, '#3c7a48', '#a8342a');
    for (const [r, colour] of [[19, '#3c7a48'], [8, '#a8342a']] as const) ctx.fillStyle = colour, ctx.beginPath(), ctx.arc(0, 0, r, 0, 7), ctx.fill();
    ctx.strokeStyle = '#9c9a90';
    ctx.lineWidth = 1.6;
    for (const r of [8, 19, 108, 118, 180, 190]) ctx.beginPath(), ctx.arc(0, 0, r, 0, 7), ctx.stroke();
    for (let i = 0; i < 20; i++) ctx.beginPath(), ctx.moveTo(Math.cos((i + 0.5) * wedge) * 19, Math.sin((i + 0.5) * wedge) * 19), ctx.lineTo(Math.cos((i + 0.5) * wedge) * 190, Math.sin((i + 0.5) * wedge) * 190), ctx.stroke();
    [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].forEach((n, i) => say(ctx, String(n), Math.sin(i * wedge) * 217, -Math.cos(i * wedge) * 217, 29, '#cfcabb', 'Helvetica, Arial, sans-serif'));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Where everyone aimed.
    const rng = makeRng(19);
    ctx.fillStyle = 'rgba(20,14,8,.55)';
    for (let i = 0; i < 260; i++) {
      const [a, r] = [rng() * 6.28, rng() ** 0.6 * 46];
      ctx.fillRect(256 + Math.cos(a) * r, 256 - 148 + Math.sin(a) * r, 2, 2);
    }
  });
  const parts = new Parts();
  parts.rod(0.2255, 0.032, dull('#171513', 0.9), [0, 0.016, 0], undefined, 48);
  const face = new CylinderGeometry(0.224, 0.224, 0.002, pieces(48, 16));
  // The lid of a tin is painted sideways on, and twenty goes at the top.
  parts.add(face, new Standard({ map: board, roughness: 0.9 }), [0, 0.0325, 0], [0, Math.PI / 2, 0]);
  parts.add(new TorusGeometry(0.2215, 0.0035, pieces(6, 4), pieces(56, 16)), shiny('#8b8d8a', 0.35, 0.7, 0.7), [0, 0.0345, 0], FACE);
  // Two of three. The other's behind a radiator somewhere.
  if (darts) for (const [x, z, turn] of [[0.012, -0.071, [0.14, 0, -0.1]], [-0.046, 0.035, [0.14, 0, 0.12]]] as const) stick(parts, [x, 0.0325, z], turn);
  return parts.solid([0.45, 0.035, 0.32], [0, 0.0175, 0]).solid([0.32, 0.035, 0.45], [0, 0.0175, 0]).build();
}

const PUBS: Readonly<Record<string, { readonly name: string; readonly ground: string; readonly ink: string; readonly draw: (ctx: Ctx) => void }>> = {
  moon: {
    name: 'THE MOON & MACKEREL', ground: '#1f2c44', ink: '#e6cf8e',
    draw: (ctx) => {
      ctx.fillStyle = '#e9dfb8';
      ctx.beginPath(), ctx.arc(128, 128, 58, 0, 7), ctx.fill();
      ctx.fillStyle = '#c9ba8a';
      for (const [x, y, r] of [[108, 110, 9], [144, 148, 12], [152, 104, 6]] as const) ctx.beginPath(), ctx.arc(x, y, r, 0, 7), ctx.fill();
      ctx.fillStyle = '#7d98a6';
      ctx.beginPath(), ctx.ellipse(122, 176, 62, 19, -0.25, 0, 7), ctx.fill();
      ctx.beginPath(), ctx.moveTo(178, 164), ctx.lineTo(214, 138), ctx.lineTo(206, 176), ctx.fill();
      ctx.strokeStyle = '#2b3c50';
      ctx.lineWidth = 5;
      for (let i = 0; i < 7; i++) ctx.beginPath(), ctx.moveTo(90 + i * 13, 176 - i * 3.4), ctx.lineTo(94 + i * 13, 164 - i * 3.4), ctx.stroke();
      ctx.fillStyle = '#1b2430';
      ctx.beginPath(), ctx.arc(78, 184, 4.5, 0, 7), ctx.fill();
    },
  },
  badger: {
    name: 'THE IDLE BADGER', ground: '#3b4a2f', ink: '#ebe2c4',
    draw: (ctx) => {
      ctx.fillStyle = '#b08a54';
      ctx.fillRect(42, 184, 172, 16);
      ctx.fillStyle = '#77756c';
      ctx.beginPath(), ctx.ellipse(146, 166, 64, 30, 0, 0, 7), ctx.fill();
      ctx.fillStyle = '#ece6d4';
      ctx.beginPath(), ctx.ellipse(80, 168, 38, 21, 0.12, 0, 7), ctx.fill();
      ctx.fillStyle = '#211f1c';
      ctx.beginPath(), ctx.ellipse(82, 161, 31, 7, 0.1, 0, 7), ctx.fill();
      ctx.beginPath(), ctx.arc(43, 168, 6, 0, 7), ctx.fill();
      ctx.beginPath(), ctx.arc(110, 148, 8, 0, 7), ctx.fill();
      say(ctx, 'z', 98, 124, 30, '#ece6d4');
      say(ctx, 'z', 122, 100, 40, '#ece6d4');
    },
  },
  anchor: {
    name: 'THE LOST ANCHOR', ground: '#6d2a26', ink: '#e9d9a6',
    draw: (ctx) => {
      ctx.strokeStyle = '#e3dcc6';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath(), ctx.arc(128, 82, 15, 0, 7), ctx.stroke();
      ctx.beginPath(), ctx.moveTo(128, 100), ctx.lineTo(128, 200), ctx.moveTo(92, 120), ctx.lineTo(164, 120), ctx.stroke();
      ctx.beginPath(), ctx.arc(128, 142, 58, 0.25, Math.PI - 0.25), ctx.stroke();
      ctx.strokeStyle = '#b99a54';
      ctx.lineWidth = 6;
      ctx.beginPath(), ctx.moveTo(140, 72), ctx.bezierCurveTo(206, 60, 196, 130, 150, 138), ctx.bezierCurveTo(84, 150, 90, 190, 168, 182), ctx.stroke();
    },
  },
  goose: {
    name: 'THE GOOSE & GASKET', ground: '#2f4f5c', ink: '#f0e3bc',
    draw: (ctx) => {
      ctx.strokeStyle = '#9aa0a0';
      ctx.lineWidth = 13;
      ctx.beginPath(), ctx.arc(128, 138, 64, 0, 7), ctx.stroke();
      ctx.fillStyle = '#9aa0a0';
      for (let i = 0; i < 6; i++) ctx.beginPath(), ctx.arc(128 + Math.cos(i * 1.047) * 76, 138 + Math.sin(i * 1.047) * 76, 12, 0, 7), ctx.fill();
      ctx.fillStyle = '#efeadb';
      ctx.beginPath(), ctx.ellipse(138, 160, 42, 25, -0.1, 0, 7), ctx.fill();
      ctx.strokeStyle = '#efeadb';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath(), ctx.moveTo(108, 152), ctx.bezierCurveTo(86, 132, 112, 116, 104, 92), ctx.stroke();
      ctx.beginPath(), ctx.arc(102, 88, 12, 0, 7), ctx.fill();
      ctx.fillStyle = '#dc8a34';
      ctx.beginPath(), ctx.moveTo(92, 82), ctx.lineTo(70, 92), ctx.lineTo(93, 97), ctx.fill();
      ctx.fillRect(130, 182, 5, 18), ctx.fillRect(148, 180, 5, 18);
      ctx.fillStyle = '#1e1b19';
      ctx.beginPath(), ctx.arc(100, 85, 2.6, 0, 7), ctx.fill();
    },
  },
};
/** Flat on its back, with the iron it swung from. */
function pubSign(look: string): Group {
  const { name, ground, ink, draw } = PUBS[look] ?? PUBS.moon!;
  const map = picture(`pub-${look}`, 256, 320, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 256, 320);
    draw(ctx);
    const [first, ...rest] = name.split(/ (?=[^ ]+$)/);
    say(ctx, first!, 128, 242, 30, ink, SERIF, 222);
    say(ctx, rest.join(' '), 128, 280, 36, ink, SERIF, 222);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(11, 11, 234, 298);
    speckle(ctx, makeRng(name.length), 1600, 0.16);
  });
  const parts = new Parts();
  const frame = dull('#2b2420', 0.7);
  const [w, l] = [0.52, 0.65];
  parts.box([w - 0.02, 0.016, l - 0.02], new Standard({ color: '#3b332b', roughness: 0.8 }), [0, 0.014, 0.01]);
  const face = new BoxGeometry(w - 0.034, 0.001, l - 0.034);
  parts.add(face, new Standard({ map, roughness: 0.55 }), [0, 0.0226, 0.01]);
  for (const side of sides) parts.add(new RoundedBoxGeometry(0.026, 0.028, l, pieces(2, 1), 0.006), frame, [side * (w / 2 - 0.01), 0.014, 0.01]).add(new RoundedBoxGeometry(w, 0.028, 0.026, pieces(2, 1), 0.006), frame, [0, 0.014, 0.01 + side * (l / 2 - 0.01)]);
  const iron = shiny('#2a2a2b', 0.5, 0.6, 0.5);
  for (const side of sides) parts.add(new TorusGeometry(0.014, 0.0032, pieces(7, 4), pieces(20, 8)), iron, [side * 0.16, 0.014, 0.01 - l / 2 - 0.012], FACE);
  return parts.solid([w, 0.028, l + 0.01], [0, 0.014, 0.01]).build();
}

const ALES: Readonly<Record<string, { readonly name: readonly [string, string]; readonly ground: string; readonly ink: string; readonly band: string }>> = {
  otter: { name: ['DROWNED', 'OTTER'], ground: '#2f4f4a', ink: '#eadfb8', band: '#c08a3a' },
  bishop: { name: ['MUDDY', 'BISHOP'], ground: '#5a2b35', ink: '#eadfb8', band: '#8a6a3a' },
  stump: { name: ['OLD', 'STUMP'], ground: '#a8752c', ink: '#2c1d12', band: '#4c5a34' },
};
/** One of a row, unscrewed from the bar, with its badge still on. */
function beerPump(look: string): Group {
  const { name, ground, ink, band } = ALES[look] ?? ALES.otter!;
  const parts = new Parts();
  const gold = brass();
  parts.turned([[0, 0], [0.042, 0], [0.043, 0.006], [0.032, 0.014], [0.024, 0.03], [0.022, 0.09], [0.026, 0.096], [0.026, 0.108], [0.018, 0.116], [0, 0.118]], gold, [0, 0, 0]);
  parts.add(tube([[0, 0.078, 0.02], [0, 0.082, 0.062], [0, 0.07, 0.078], [0, 0.046, 0.08]], 0.0068, 24, 10), gold);
  const handle = look === 'stump' ? wood('oak') : look === 'bishop' ? china('#e6e0cf') : china('#26262a');
  parts.turned([[0, 0.112], [0.0105, 0.114], [0.0095, 0.136], [0.0135, 0.18], [0.0185, 0.232], [0.0195, 0.262], [0.0145, 0.284], [0, 0.29]], handle, [0, 0, 0], [-0.08, 0, 0]);
  for (const y of [0.137, 0.252]) parts.add(new TorusGeometry(y < 0.2 ? 0.0102 : 0.0196, 0.0024, pieces(7, 4), pieces(26, 9)), gold, [0, y, -0.0805 * y], [Math.PI / 2 - 0.08, 0, 0]);
  const badge = picture(`ale-${look}`, 128, 160, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 128, 160);
    ctx.fillStyle = band;
    ctx.fillRect(0, 100, 128, 26);
    say(ctx, name[0], 64, 48, 21, ink, SERIF, 100);
    say(ctx, name[1], 64, 76, 28, ink, SERIF, 104);
    say(ctx, look === 'bishop' ? 'STOUT' : look === 'stump' ? 'BEST BITTER' : 'PALE ALE', 64, 114, 14, ink, 'Helvetica, Arial, sans-serif', 100);
    say(ctx, look === 'bishop' ? '5.1%' : '4.2%', 64, 142, 12, ink);
  });
  const shield: [number, number][] = [[-0.036, -0.045], [0.036, -0.045], [0.036, 0.018], [0.021, 0.041], [0, 0.049], [-0.021, 0.041], [-0.036, 0.018]];
  parts.add(plate(shield, 0.0035, 0.0006), dull('#3a2d22', 0.6), [0, 0.176, 0.0185], [Math.PI / 2, 0, 0]);
  const front = plate(shield.map(([x, z]) => [x * 0.94, z * 0.94] as const), 0.0006, 0);
  const [uv, at] = [front.getAttribute('uv'), front.getAttribute('position')];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / 0.068 + 0.5, 0.5 - (at.getZ(i) - 0.002) / 0.09);
  parts.add(front, new Standard({ map: badge, roughness: 0.35 }), [0, 0.176, 0.0226], [Math.PI / 2, 0, 0]);
  return lying(parts.build());
}

/** Somebody's going to want to know who it was. */
function tankard(look: string, [full = 0]: State = []): Group {
  const pewter = shiny(look === 'copper' ? '#a86a42' : '#8d8f8c', 0.36, 0.8, 0.8);
  pewter.side = DoubleSide;
  const parts = new Parts();
  parts.turned([[0, 0.004], [0.036, 0.005], [0.0375, 0.1], [0.0395, 0.101], [0.0405, 0.099], [0.0395, 0.06], [0.0425, 0.016], [0.0465, 0.006], [0.0455, 0], [0, 0]], pewter, [0, 0, 0]);
  for (const y of [0.024, 0.078]) parts.add(new TorusGeometry(y < 0.05 ? 0.0418 : 0.0402, 0.0015, pieces(6, 4), pieces(34, 11)), pewter, [0, y, 0], FACE);
  parts.add(tube([[0.0385, 0.086, 0], [0.062, 0.09, 0], [0.07, 0.062, 0], [0.059, 0.032, 0], [0.0405, 0.026, 0]], 0.0052, 28, 9), pewter);
  if (full) water(parts, full, () => 0.0362, 0.014, 0.09);
  return parts.build();
}

/** It still has a float in it. Nobody's coming back for it. */
function till(look: string): Group {
  const parts = new Parts();
  if (look === 'brass') {
    const gold = shiny('#9c7a3c', 0.34, 0.75, 0.9);
    const oak = wood('oak');
    plank(parts, [0.4, 0.11, 0.36], oak, [0, 0.055, 0]);
    parts.box([0.35, 0.082, 0.006], gold, [0, 0.055, 0.181]).ball([0.012, 0.012, 0.01], gold, [0, 0.055, 0.19], undefined, 12);
    parts.add(new RoundedBoxGeometry(0.38, 0.2, 0.24, pieces(4, 1), 0.03), gold, [0, 0.2, -0.05]);
    parts.add(new RoundedBoxGeometry(0.37, 0.05, 0.12, pieces(3, 1), 0.02), gold, [0, 0.15, 0.1], [0.35, 0, 0]);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
      const at: XYZ = [-0.15 + i * 0.0375, 0.165 + row * 0.024, 0.155 - row * 0.022];
      parts.rod(0.0115, 0.006, i > 6 ? china('#a8352b') : china('#e9e3d2'), at, [0.9, 0, 0], 14).rod(0.0024, 0.03, gold, [at[0], at[1] - 0.012, at[2] - 0.012], [0.9, 0, 0], 6);
    }
    parts.add(new RoundedBoxGeometry(0.34, 0.1, 0.1, pieces(3, 1), 0.02), gold, [0, 0.345, -0.1]);
    parts.box([0.28, 0.06, 0.004], dull('#1d1a18', 0.4), [0, 0.348, -0.0485]);
    const price = picture('till-price', 256, 56, (ctx) => {
      ctx.fillStyle = '#1d1a18';
      ctx.fillRect(0, 0, 256, 56);
      for (const [x, n] of [[44, '1'], [128, '7'], [212, '6']] as const) ctx.fillStyle = '#e9e3d2', ctx.fillRect(x - 26, 6, 52, 44), say(ctx, n, x, 30, 38, '#1d1a18');
    });
    parts.add(new BoxGeometry(0.27, 0.055, 0.001), new Standard({ map: price, roughness: 0.4 }), [0, 0.348, -0.0458]);
    parts.add(tube([[0.19, 0.2, -0.02], [0.215, 0.2, -0.02], [0.22, 0.23, 0.02]], 0.006, 14, 8), gold).ball([0.014, 0.014, 0.014], china('#1d1a18'), [0.22, 0.238, 0.028], undefined, 12);
    return parts.solid([0.4, 0.3, 0.36], [0, 0.15, 0]).solid([0.34, 0.1, 0.12], [0, 0.345, -0.1]).build();
  }
  const shell = shiny('#b9b4a4', 0.5, 0, 0.4);
  const dark = shiny('#3a3a3d', 0.5, 0, 0.4);
  parts.add(new RoundedBoxGeometry(0.4, 0.1, 0.38, pieces(2, 1), 0.006), dark, [0, 0.05, 0]).rod(0.008, 0.003, shiny('#8d8f8a', 0.3, 0.8, 0.8), [0.15, 0.06, 0.191], FACE, 12);
  parts.hull([[-0.18, 0.1, 0.17], [0.18, 0.1, 0.17], [-0.18, 0.1, -0.17], [0.18, 0.1, -0.17], [-0.18, 0.25, -0.17], [0.18, 0.25, -0.17], [-0.18, 0.14, 0.17], [0.18, 0.14, 0.17]]);
  parts.solid([0.4, 0.1, 0.38], [0, 0.05, 0]);
  const wedge = plate([[0.17, 0], [-0.17, 0], [-0.17, -0.15], [-0.05, -0.15], [0.17, -0.045]], 0.36, 0.003);
  parts.add(wedge, shell, [0.18, 0.1, 0], [Math.PI / 2, 0, Math.PI / 2] as XYZ);
  const keys = picture('till-keys', 256, 192, (ctx) => {
    ctx.fillStyle = '#b9b4a4';
    ctx.fillRect(0, 0, 256, 192);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i > 4 ? (row > 2 ? '#4f8a5a' : '#a8413a') : i === 0 ? '#4f6f9a' : '#ebe6d6';
      ctx.fillRect(8 + i * 35, 8 + row * 36, 29, 28);
      if (i && i < 4 && row && row < 4) say(ctx, String((3 - row) * 3 + i), 22 + i * 35, 23 + row * 36, 17, '#2a2825', 'Helvetica, Arial, sans-serif');
    }
  });
  parts.add(new BoxGeometry(0.29, 0.001, 0.205), new Standard({ map: keys, roughness: 0.5 }), [0, 0.2022, 0.062], [0.445, 0, 0]);
  parts.add(new RoundedBoxGeometry(0.15, 0.05, 0.05, pieces(2, 1), 0.008), dark, [-0.06, 0.285, -0.12]).rod(0.01, 0.04, dark, [-0.06, 0.255, -0.12], undefined, 10);
  const shown = picture('till-shown', 128, 32, (ctx) => {
    ctx.fillStyle = '#0c1a14';
    ctx.fillRect(0, 0, 128, 32);
    say(ctx, '0.00', 86, 18, 24, '#3f7a58', 'Courier New, monospace');
  });
  parts.add(new BoxGeometry(0.12, 0.03, 0.001), new Standard({ map: shown, roughness: 0.3 }), [-0.06, 0.287, -0.0945]);
  parts.add(new RoundedBoxGeometry(0.075, 0.025, 0.1, pieces(2, 1), 0.006), dark, [0.12, 0.262, -0.115]).add(plate([[-0.025, 0], [0.025, 0], [0.024, -0.055], [-0.026, -0.05]], 0.0005, 0), dull('#e9e5d8', 0.9), [0.12, 0.27, -0.1], [1.2, 0, 0]);
  return parts.build();
}

export const CURIO_MODELS = { knickKnack, shipInBottle, teapot, lampshade: shade(SHADE_SIZE), bigLampshade: shade(BIG_SHADE_SIZE), dartboard: () => dartboard(true), pubSign, beerPump, tankard, till };
