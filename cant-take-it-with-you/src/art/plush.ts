/**
 * Soft toys, as if four different companies had made them: round and sweet, dressed and on their hind legs, just like the real
 * animal, and the old-fashioned sort. They're made the right way up, facing +z, and most are laid on their backs. Metres.
 */
import { CatmullRomCurve3, type Group, MeshStandardMaterial as Standard, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { between, makeRng } from '../rng';
import { dull, Parts, pieces, shiny, tube, type XYZ } from './build';
import { lying, picture, settled } from './ornaments';
import type { Ctx } from './paint';

/** One picture of each kind of fur, nearly white, and dyed whatever colour it's wanted. */
const PILE: Readonly<Record<'short' | 'curly' | 'shaggy', (ctx: Ctx) => void>> = {
  short: (ctx) => {
    const rng = makeRng(71);
    for (let i = 0; i < 5200; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(60,46,36,0.16)' : 'rgba(255,255,255,0.3)';
      ctx.fillRect(rng() * 256, rng() * 256, between(rng, 1, 2.4), between(rng, 1.5, 4.5));
    }
  },
  curly: (ctx) => {
    const rng = makeRng(73);
    ctx.lineWidth = 2;
    for (let i = 0; i < 1900; i++) {
      ctx.strokeStyle = rng() < 0.55 ? 'rgba(64,46,30,0.3)' : 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      const turn = rng() * 6.3;
      ctx.arc(rng() * 256, rng() * 256, between(rng, 2.4, 5.4), turn, turn + between(rng, 2, 4.4));
      ctx.stroke();
    }
  },
  shaggy: (ctx) => {
    const rng = makeRng(79);
    for (let i = 0; i < 2400; i++) {
      ctx.strokeStyle = rng() < 0.55 ? 'rgba(50,38,30,0.34)' : 'rgba(255,255,255,0.42)';
      ctx.lineWidth = between(rng, 0.7, 2);
      const [x, y] = [rng() * 256, rng() * 256];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + between(rng, -4, 4), y + between(rng, 8, 20));
      ctx.stroke();
    }
  },
};
export const plush = (colour: string, kind: keyof typeof PILE = 'short') =>
  new Standard({
    color: colour,
    roughness: 1,
    map: picture(`pile-${kind}`, 256, 256, (ctx) => {
      ctx.fillStyle = '#e9e5de';
      ctx.fillRect(0, 0, 256, 256);
      PILE[kind](ctx);
    }),
  });
/** Cloth with a pattern on it, for what they're wearing. */
const patterned = (key: string, ground: string, draw: (ctx: Ctx) => void) =>
  new Standard({
    roughness: 0.95,
    map: picture(`toy-${key}`, 128, 128, (ctx) => {
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, 128, 128);
      draw(ctx);
    }),
  });
const stripes = (key: string, ground: string, bands: readonly (readonly [at: number, tall: number, colour: string])[]) =>
  patterned(key, ground, (ctx) => {
    for (const [at, tall, colour] of bands) {
      ctx.fillStyle = colour;
      ctx.fillRect(0, at, 128, tall);
    }
  });
const dots = (key: string, ground: string, colour: string, apart = 21, r = 4) =>
  patterned(key, ground, (ctx) => {
    ctx.fillStyle = colour;
    for (let j = 0; j * apart < 140; j++) for (let i = 0; i * apart < 140; i++) {
      ctx.beginPath();
      ctx.arc(i * apart + (j % 2) * (apart / 2), j * apart, r, 0, 7);
      ctx.fill();
    }
  });
const checks = (key: string, ground: string, colour: string, apart = 24) =>
  patterned(key, ground, (ctx) => {
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i * apart < 128; i++) {
      ctx.fillRect(i * apart, 0, apart / 2.6, 128);
      ctx.fillRect(0, i * apart, 128, apart / 2.6);
    }
  });

/** Round limbs that bend, rounded off at the far end. */
export function limb(parts: Parts, points: readonly XYZ[], r: number, material: Standard, end = r, sides = 12): void {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  parts.add(new TubeGeometry(curve, pieces(14, 4), r, pieces(sides, 6)), material);
  parts.ball([end, end, end], material, points.at(-1)!, undefined, 14);
  parts.ball([r, r, r], material, points[0]!, undefined, 14);
}
const sides = [-1, 1] as const;
const thread = () => dull('#3a2a26', 0.9);
const bead = () => shiny('#16130f', 0.12, 0, 1);

// Pudge: as round as they'll go, with their eyes a long way apart ----------------------------

type Pudge = { readonly fur: string; readonly tum?: string; readonly eyes?: XYZ; readonly feet?: string; readonly arms?: false; readonly more: (parts: Parts, fur: Standard) => void };
const PUDGES: Readonly<Record<string, Pudge>> = {
  frog: {
    fur: '#6f9a45', tum: '#d8d79a', eyes: [0.037, 0.142, 0.024],
    more: (parts, fur) => {
      for (const side of sides) parts.ball([0.023, 0.022, 0.021], fur, [side * 0.037, 0.135, 0.008], undefined, 18);
      parts.add(tube([[-0.036, 0.083, 0.061], [-0.018, 0.074, 0.069], [0, 0.0715, 0.0715], [0.018, 0.074, 0.069], [0.036, 0.083, 0.061]], 0.0013, 24, 5), thread());
    },
  },
  cat: {
    fur: '#8f8b86', tum: '#e4ded0', eyes: [0.03, 0.087, 0.062],
    more: (parts, fur) => {
      const pink = plush('#d79a93');
      const dark = plush('#5f5b58');
      for (const side of sides) {
        parts.add(ear(0.024, 0.04), fur, [side * 0.037, 0.132, 0.004], [0, 0, side * -0.32]);
        parts.add(ear(0.014, 0.025), pink, [side * 0.0372, 0.1335, 0.011], [0, 0, side * -0.32]);
        for (const [y, tilt] of [[0.076, 0.06], [0.07, -0.1]] as const) parts.rod(0.0006, 0.032, thread(), [side * 0.048, y, 0.0575], [0, side * 0.55, Math.PI / 2 + side * tilt], 4);
      }
      for (const [x, tall] of [[-0.013, 0.02], [0, 0.026], [0.013, 0.02]] as const) parts.ball([0.0042, tall / 2, 0.006], dark, [x, 0.127, 0.0385], [0.62, 0, 0], 10);
      limb(parts, [[0.045, 0.03, -0.048], [0.084, 0.03, -0.042], [0.09, 0.062, -0.02]], 0.0105, fur);
      muzzle(parts, pink, 0.0745, 0.069);
    },
  },
  alien: {
    fur: '#8a6aa8', tum: '#b7d39a', eyes: [0.031, 0.085, 0.0615],
    more: (parts, fur) => {
      const green = plush('#b7d39a');
      for (const side of sides) {
        limb(parts, [[side * 0.022, 0.126, 0], [side * 0.032, 0.158, 0.002], [side * 0.05, 0.17, 0.006]], 0.0045, fur, 0.004);
        parts.ball([0.0125, 0.0125, 0.0125], green, [side * 0.054, 0.172, 0.007], undefined, 14);
      }
      // The third one's in the middle.
      parts.ball([0.0125, 0.0135, 0.007], dull('#efeada', 0.6), [0, 0.106, 0.0575], [-0.4, 0, 0], 16);
      parts.ball([0.0065, 0.0075, 0.0045], bead(), [0, 0.106, 0.0632], [-0.4, 0, 0], 12);
      parts.add(tube([[-0.015, 0.072, 0.0695], [0, 0.066, 0.072], [0.015, 0.072, 0.0695]], 0.0013, 14, 5), thread());
    },
  },
  octopus: {
    fur: '#c8705a', eyes: [0.032, 0.094, 0.0595], arms: false, feet: '',
    more: (parts, fur) => {
      const pale = plush('#e9b79f');
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        const [s, c] = [Math.sin(a), Math.cos(a)];
        limb(parts, [[s * 0.045, 0.034, c * 0.042], [s * 0.072, 0.0135, c * 0.068], [s * 0.094, 0.015, c * 0.09 + 0.004], [s * 0.1, 0.03, c * 0.096]], 0.0125, fur, 0.0118);
        parts.ball([0.0095, 0.004, 0.0095], pale, [s * 0.082, 0.025, c * 0.078], [0, a, 0], 10);
      }
      parts.add(tube([[-0.009, 0.0775, 0.0695], [0, 0.0735, 0.0713], [0.009, 0.0775, 0.0695]], 0.0013, 12, 5), thread());
    },
  },
  dinosaur: {
    fur: '#4f9a92', tum: '#e3cf8f', eyes: [0.035, 0.097, 0.055],
    more: (parts, fur) => {
      const spike = plush('#d9813f');
      for (const [y, z, r, turn] of [[0.137, 0.014, 0.014, 0.1], [0.129, -0.026, 0.016, -0.7], [0.098, -0.06, 0.017, -1.25], [0.056, -0.077, 0.014, -1.7]] as const) parts.add(ear(r, r * 1.9), spike, [0, y, z], [turn, Math.PI / 2, 0]);
      limb(parts, [[0, 0.03, -0.055], [0, 0.02, -0.088], [0.01, 0.024, -0.116]], 0.019, fur, 0.0155);
      parts.ball([0.03, 0.0185, 0.022], fur, [0, 0.082, 0.063], undefined, 16);
      for (const side of sides) parts.ball([0.002, 0.0022, 0.001], thread(), [side * 0.009, 0.091, 0.083], undefined, 8);
    },
  },
  ghost: {
    fur: '#dfdccf', eyes: [0.022, 0.096, 0.0585], feet: '',
    more: (parts, fur) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        parts.ball([0.0215, 0.022, 0.0215], fur, [Math.sin(a) * 0.053, 0.0215, Math.cos(a) * 0.05], undefined, 12);
      }
      parts.ball([0.0085, 0.0115, 0.004], dull('#5b3a44', 0.9), [0, 0.0755, 0.068], undefined, 12);
    },
  },
  pig: {
    fur: '#d99a92', tum: '#e8b9ae', eyes: [0.032, 0.092, 0.0595],
    more: (parts, fur) => {
      const snout = plush('#c67a74');
      parts.ball([0.021, 0.0165, 0.016], snout, [0, 0.0755, 0.067], undefined, 18);
      for (const side of sides) {
        parts.ball([0.0028, 0.0046, 0.0016], thread(), [side * 0.0072, 0.0755, 0.0825], undefined, 8);
        parts.ball([0.02, 0.0235, 0.006], fur, [side * 0.036, 0.133, 0.018], [0.95, 0, side * -0.5], 14);
      }
      const curl: XYZ[] = Array.from({ length: 12 }, (_, i) => [Math.sin(i * 0.75) * 0.0085, 0.052 + Math.cos(i * 0.75) * 0.0085, -0.066 - i * 0.0019]);
      parts.add(tube(curl, 0.0032, 30, 6), snout);
    },
  },
  bee: {
    fur: '#d5a63a', eyes: [0.031, 0.094, 0.0585], feet: '#3c332d',
    more: (parts) => {
      const dark = plush('#3c332d');
      for (const [y, r] of [[0.048, 0.0725], [0.071, 0.0768]] as const) parts.add(new TorusGeometry(r - 0.005, 0.0075, pieces(8, 4), pieces(36, 12)), dark, [0, y, 0], [Math.PI / 2, 0, 0]);
      const wing = plush('#d9dcd6');
      for (const side of sides) {
        parts.ball([0.03, 0.0195, 0.006], wing, [side * 0.049, 0.108, -0.056], [0, side * 0.5, side * 0.5], 16);
        limb(parts, [[side * 0.015, 0.128, 0.016], [side * 0.02, 0.15, 0.024], [side * 0.03, 0.156, 0.032]], 0.0028, dark, 0.0055);
      }
      parts.add(tube([[-0.0125, 0.0825, 0.0703], [0, 0.0775, 0.0722], [0.0125, 0.0825, 0.0703]], 0.0013, 12, 5), thread());
    },
  },
};

/** A flat, padded, pointed shape, from the middle of its bottom edge. */
function ear(half: number, tall: number) {
  const points: XYZ[] = [[-half * 0.55, 0, 0], [0, tall * 0.78, 0], [half * 0.55, 0, 0]];
  const geometry = tube(points, half * 0.52, 18, 9);
  geometry.scale(1, 1, 0.62);
  return geometry;
}
function muzzle(parts: Parts, nose: Standard, y: number, z: number): void {
  parts.ball([0.0052, 0.0038, 0.0034], nose, [0, y + 0.0045, z], undefined, 10);
  parts.add(tube([[-0.0105, y - 0.005, z - 0.0005], [-0.005, y - 0.0085, z + 0.0008], [0, y - 0.002, z + 0.0022], [0.005, y - 0.0085, z + 0.0008], [0.0105, y - 0.005, z - 0.0005]], 0.001, 20, 5), thread());
}

export function pudge(look: string): Group {
  const { fur: colour, tum, eyes = [0.03, 0.09, 0.06], feet, arms, more } = PUDGES[look] ?? PUDGES.frog!;
  const fur = plush(colour);
  const parts = new Parts();
  parts.ball([0.079, 0.072, 0.0715], fur, [0, 0.0715, 0], undefined, 34);
  if (tum) parts.ball([0.05, 0.041, 0.02], plush(tum), [0, 0.043, 0.0535], [0.22, 0, 0], 22);
  const [x, y, z] = eyes;
  const blush = dull('#d98d84', 1);
  for (const side of sides) {
    parts.ball([0.0068, 0.0082, 0.005], bead(), [side * x, y, z], [0, side * 0.45, 0], 16);
    // Something for them to catch the light with, or they look as if they've given up.
    parts.ball([0.002, 0.002, 0.0012], dull('#f4f1e6', 0.5), [side * x - 0.002, y + 0.0032, z + 0.0046], undefined, 8);
    if (look !== 'ghost') parts.ball([0.0085, 0.0055, 0.0022], blush, [side * (x + 0.0135), Math.min(y, 0.095) - 0.0165, 0.0625 - (x - 0.02) * 0.55], [0, side * 0.72, 0], 12);
    if (arms !== false) parts.ball([0.0135, 0.0205, 0.0135], look === 'bee' ? plush('#3c332d') : fur, [side * 0.073, 0.056, 0.026], [-0.3, 0, side * 0.7], 14);
    if (feet !== '') parts.ball([0.0205, 0.0125, 0.026], feet ? plush(feet) : fur, [side * 0.035, 0.0125, 0.056], [0, side * 0.22, 0], 16);
  }
  more(parts, fur);
  return settled(lying(parts.build()), 0.94);
}

// The Hollyhocks: on their hind legs, in clothes, with somewhere to be -----------------------

type Folk = { readonly fur: string; readonly face: string; readonly shoes: string; readonly snout: readonly [long: number, wide: number, drop: number]; readonly dress: (parts: Parts) => Standard; readonly head: (parts: Parts, fur: Standard, face: Standard) => void };
/** Trousers, in two legs. */
const trousers = (parts: Parts, cloth: Standard) => {
  for (const side of sides) parts.turned([[0, 0.022], [0.0215, 0.022], [0.0225, 0.03], [0.024, 0.07], [0.022, 0.104], [0, 0.108]], cloth, [side * 0.0225, 0, 0]);
  parts.ball([0.045, 0.024, 0.032], cloth, [0, 0.1, 0], undefined, 20);
};
/** From the hips to the neck. */
const jacket = (parts: Parts, cloth: Standard, r = 1) => parts.turned([[0.0405 * r, 0.086], [0.0435 * r, 0.09], [0.044 * r, 0.115], [0.039 * r, 0.15], [0.029, 0.178], [0.016, 0.19], [0, 0.192]], cloth, [0, 0, 0]);
const buttons = (parts: Parts, colour: string, from: number, to: number, count: number, r = 0.0435) => {
  for (let i = 0; i < count; i++) {
    const y = from + ((to - from) * i) / (count - 1);
    parts.ball([0.0032, 0.0032, 0.0018], shiny(colour, 0.35, 0.3, 0.6), [0, y, r - Math.max(y - 0.115, 0) * 0.19], undefined, 10);
  }
};
const FOLK: Readonly<Record<string, Folk>> = {
  fox: {
    fur: '#b8602a', face: '#e6dbc6', shoes: '#3b2c22', snout: [0.034, 0.0165, 0.008],
    dress: (parts) => {
      trousers(parts, checks('tweed', '#7d7050', '#4e4630'));
      const shirt = dull('#ddd6c4', 0.95);
      jacket(parts, shirt);
      // A waistcoat, open at the neck.
      const wool = patterned('waistcoat', '#47603f', (ctx) => {
        ctx.fillStyle = 'rgba(20,30,18,0.35)';
        for (let i = 0; i < 26; i++) ctx.fillRect(0, i * 5, 128, 2);
      });
      parts.turned([[0.0425, 0.082], [0.0457, 0.087], [0.0462, 0.115], [0.0412, 0.147], [0.0365, 0.16]], wool, [0, 0, 0]);
      parts.add(ear(0.019, 0.05), shirt, [0, 0.161, 0.0365], [Math.PI - 0.16, 0, 0]);
      parts.ball([0.0095, 0.0055, 0.005], dull('#a33c30', 0.8), [0, 0.177, 0.0295], undefined, 12);
      buttons(parts, '#c7a04a', 0.092, 0.118, 3, 0.0462);
      return shirt;
    },
    head: (parts, fur, face) => {
      const dark = plush('#33251e');
      for (const side of sides) {
        parts.add(ear(0.021, 0.041), fur, [side * 0.0255, 0.238, -0.004], [0, 0, side * -0.24]);
        parts.add(ear(0.0125, 0.027), dark, [side * 0.0258, 0.24, 0.0025], [0, 0, side * -0.24]);
        parts.ball([0.0215, 0.015, 0.013], face, [side * 0.021, 0.2, 0.0165], [0, side * 0.7, side * 0.5], 14);
      }
      limb(parts, [[0, 0.085, -0.03], [0.02, 0.055, -0.056], [0.03, 0.03, -0.062]], 0.0165, fur, 0.016);
      parts.ball([0.0145, 0.0165, 0.0145], face, [0.0335, 0.021, -0.0635], undefined, 12);
    },
  },
  mouse: {
    fur: '#a08d78', face: '#ddcdb8', shoes: '#8c3b3a', snout: [0.024, 0.0135, 0.006],
    dress: (parts) => {
      const cloth = dots('mouse-dress', '#8fa9bd', '#eee6d2');
      parts.turned([[0.03, 0.04], [0.0655, 0.042], [0.066, 0.047], [0.056, 0.08], [0.04, 0.112], [0.036, 0.13], [0.036, 0.152], [0.027, 0.18], [0.014, 0.191], [0, 0.192]], cloth, [0, 0, 0]);
      const lace = dull('#ece4d2', 0.95);
      parts.add(new TorusGeometry(0.0645, 0.003, pieces(6, 4), pieces(40, 12)), lace, [0, 0.046, 0], [Math.PI / 2, 0, 0]);
      parts.add(new TorusGeometry(0.0205, 0.0055, pieces(8, 4), pieces(26, 10)), lace, [0, 0.183, 0.002], [Math.PI / 2, 0, 0]);
      // An apron, tied at the back.
      parts.ball([0.031, 0.036, 0.011], lace, [0, 0.083, 0.047], [-0.42, 0, 0], 20);
      parts.add(new TorusGeometry(0.0385, 0.0032, pieces(6, 4), pieces(30, 10)), lace, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
      for (const side of sides) parts.ball([0.014, 0.0075, 0.004], lace, [side * 0.013, 0.12, -0.041], [0, 0, side * 0.3], 12);
      return cloth;
    },
    head: (parts, fur) => {
      const pink = plush('#cf9d92');
      for (const side of sides) {
        parts.ball([0.0235, 0.0255, 0.0055], fur, [side * 0.034, 0.243, -0.005], [0, side * 0.24, side * -0.35], 20);
        parts.ball([0.0165, 0.0185, 0.0035], pink, [side * 0.0345, 0.243, 0.0005], [0, side * 0.24, side * -0.35], 18);
        for (const y of [0.2045, 0.1995]) parts.rod(0.0005, 0.026, thread(), [side * 0.0185, y, 0.041], [0, side * 0.35, Math.PI / 2 + side * (y - 0.202) * 50], 4);
      }
      parts.add(tube([[0, 0.06, -0.05], [0.02, 0.035, -0.066], [0.045, 0.03, -0.058], [0.056, 0.05, -0.05]], 0.0024, 24, 6), pink);
    },
  },
  badger: {
    fur: '#6d6b69', face: '#e6e0d3', shoes: '#4a3a28', snout: [0.034, 0.0175, 0.008],
    dress: (parts) => {
      trousers(parts, dull('#4b4a3c', 0.95));
      const knit = stripes('badger-jumper', '#a8432f', [[18, 12, '#dbc98e'], [56, 12, '#dbc98e'], [94, 12, '#dbc98e']]);
      jacket(parts, knit, 1.08);
      parts.add(new TorusGeometry(0.0235, 0.008, pieces(10, 4), pieces(26, 10)), dull('#a8432f', 0.95), [0, 0.1795, 0.002], [Math.PI / 2, 0, 0]);
      parts.add(new TorusGeometry(0.0425, 0.0062, pieces(8, 4), pieces(30, 10)), dull('#a8432f', 0.95), [0, 0.091, 0], [Math.PI / 2, 0, 0]);
      return knit;
    },
    head: (parts, _, face) => {
      const dark = plush('#26221f');
      for (const side of sides) {
        parts.ball([0.011, 0.0115, 0.006], dark, [side * 0.0335, 0.239, -0.004], undefined, 14);
        parts.ball([0.006, 0.006, 0.003], face, [side * 0.034, 0.24, 0.0015], undefined, 10);
        // The stripes: white down the middle and the sides, black over each eye.
        parts.ball([0.0092, 0.0095, 0.0345], dark, [side * 0.0165, 0.2235, 0.0125], [0.42, side * -0.2, 0], 16);
      }
      parts.ball([0.0085, 0.0095, 0.036], face, [0, 0.2285, 0.0115], [0.42, 0, 0], 16);
    },
  },
  hedgehog: {
    fur: '#b79a72', face: '#dcc7a3', shoes: '#b08a2c', snout: [0.031, 0.0135, 0.004],
    dress: (parts) => {
      const mac = shiny('#c9a02c', 0.45, 0, 0.35);
      for (const side of sides) parts.turned([[0, 0.022], [0.0165, 0.022], [0.0165, 0.08], [0, 0.082]], dull('#4a6480', 0.95), [side * 0.0205, 0, 0]);
      parts.turned([[0.034, 0.058], [0.058, 0.06], [0.0575, 0.066], [0.047, 0.11], [0.04, 0.15], [0.029, 0.178], [0.016, 0.19], [0, 0.192]], mac, [0, 0, 0]);
      buttons(parts, '#3b3126', 0.08, 0.15, 4, 0.0502);
      parts.add(new TorusGeometry(0.024, 0.0075, pieces(8, 4), pieces(24, 9)), mac, [0, 0.18, 0], [Math.PI / 2, 0, 0]);
      return mac;
    },
    head: (parts, _, face) => {
      const spines = plush('#5d4630', 'shaggy');
      parts.ball([0.0445, 0.043, 0.035], spines, [0, 0.2245, -0.013], undefined, 20);
      const rng = makeRng(17);
      for (let i = 0; i < 74; i++) {
        const [a, b] = [between(rng, 0, Math.PI * 2), between(rng, -0.25, 1.35)];
        const out = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b));
        if (out.z > 0.42 && out.y < 0.72) continue;
        const at: XYZ = [out.x * 0.0435, 0.2245 + out.y * 0.042, -0.013 + out.z * 0.034];
        parts.add(tube([at, [at[0] + out.x * 0.0125, at[1] + out.y * 0.0125, at[2] + out.z * 0.0125 - 0.003]], 0.0021, 2, 5), spines);
      }
      for (const side of sides) parts.ball([0.0095, 0.0105, 0.005], face, [side * 0.033, 0.221, 0.0145], [0, side * 0.6, 0], 12);
    },
  },
  hare: {
    fur: '#b3a487', face: '#e0d6c0', shoes: '#2f2b2a', snout: [0.022, 0.0165, 0.005],
    dress: (parts) => {
      trousers(parts, stripes('pinstripe', '#3f4350', Array.from({ length: 8 }, (_, i) => [i * 16, 1, '#a6a7a4'] as const)));
      const tails = dull('#2f3340', 0.9);
      jacket(parts, tails);
      parts.add(ear(0.018, 0.062), dull('#e6e0d2', 0.95), [0, 0.168, 0.0365], [Math.PI - 0.13, 0, 0]);
      const bow = dull('#7b3f6a', 0.8);
      for (const side of sides) parts.ball([0.011, 0.008, 0.0045], bow, [side * 0.0105, 0.178, 0.031], [0, 0, side * 0.2], 12);
      parts.ball([0.004, 0.004, 0.004], bow, [0, 0.178, 0.0335], undefined, 10);
      buttons(parts, '#c7a04a', 0.1, 0.122, 2, 0.0442);
      return tails;
    },
    head: (parts, fur) => {
      const pink = plush('#cf9d92');
      // One up, and one that's lost interest.
      const ears: readonly XYZ[][] = [
        [[-0.0165, 0.243, -0.004], [-0.0225, 0.285, -0.008], [-0.0235, 0.325, -0.004]],
        [[0.0165, 0.243, -0.004], [0.0255, 0.284, -0.006], [0.047, 0.296, 0.004], [0.0585, 0.272, 0.014]],
      ];
      for (const way of ears) {
        limb(parts, way, 0.0112, fur);
        limb(parts, way.map(([x, y, z]) => [x, y, z + 0.0065] as XYZ), 0.006, pink);
      }
      parts.ball([0.0155, 0.0155, 0.0155], plush('#e9e2d2'), [0, 0.093, -0.041], undefined, 14);
      for (const side of sides) parts.ball([0.013, 0.0115, 0.0105], fur, [side * 0.0095, 0.2, 0.0345], undefined, 12);
    },
  },
  mole: {
    fur: '#57504f', face: '#57504f', shoes: '#6a4a30', snout: [0.046, 0.0145, 0.004],
    dress: (parts) => {
      const shirt = checks('mole-shirt', '#d7cdb8', '#a4432f', 18);
      jacket(parts, shirt, 1.06);
      const denim = dull('#44608a', 0.95);
      trousers(parts, denim);
      parts.turned([[0.0445, 0.08], [0.0475, 0.088], [0.0478, 0.112], [0.046, 0.12]], denim, [0, 0, 0]);
      parts.ball([0.028, 0.0275, 0.009], denim, [0, 0.137, 0.0365], [-0.16, 0, 0], 16);
      for (const side of sides) {
        parts.add(tube([[side * 0.019, 0.152, 0.0425], [side * 0.024, 0.18, 0.019], [side * 0.022, 0.165, -0.029], [side * 0.014, 0.12, -0.044]], 0.0038, 24, 6), denim);
        parts.ball([0.0035, 0.0035, 0.0022], shiny('#c7a04a', 0.3, 0.6, 0.8), [side * 0.0185, 0.154, 0.0455], undefined, 10);
      }
      return shirt;
    },
    head: (parts) => {
      const pink = plush('#d3938a');
      parts.ball([0.0105, 0.0095, 0.0085], pink, [0, 0.2105, 0.0675], undefined, 14);
      const wire = shiny('#b8904a', 0.25, 0.8, 0.9);
      for (const side of sides) {
        parts.add(new TorusGeometry(0.0118, 0.0011, pieces(6, 4), pieces(28, 10)), wire, [side * 0.0158, 0.2245, 0.0425], [0, side * 0.12, 0]);
        parts.add(tube([[side * 0.0275, 0.2255, 0.041], [side * 0.0395, 0.223, 0.018], [side * 0.0405, 0.22, 0.002]], 0.0009, 12, 4), wire);
      }
      parts.rod(0.001, 0.005, wire, [0, 0.2265, 0.0435], [0, 0, Math.PI / 2], 6);
    },
  },
};

export function folk(look: string): Group {
  const { fur: colour, face: pale, shoes, snout: [long, wide, drop], dress, head } = FOLK[look] ?? FOLK.fox!;
  const [fur, face] = [plush(colour), plush(pale)];
  const parts = new Parts();
  const leather = shiny(shoes, 0.5, 0, 0.3);
  const sleeve = dress(parts);
  for (const side of sides) {
    parts.ball([0.0185, 0.0125, 0.0285], leather, [side * 0.0225, 0.0125, 0.0085], [0, side * 0.14, 0], 18);
    parts.rod(0.0125, 0.05, fur, [side * 0.0215, 0.035, 0], undefined, 12);
    limb(parts, [[side * 0.029, 0.166, 0], [side * 0.052, 0.141, 0.004], [side * 0.06, 0.107, 0.014]], 0.0125, sleeve, 0.0115);
    parts.ball([0.0108, 0.0125, 0.0105], fur, [side * 0.061, 0.0945, 0.0165], undefined, 14);
    parts.ball([0.0042, 0.005, 0.0032], bead(), [side * 0.0172, 0.221, 0.0345], undefined, 12);
  }
  parts.ball([0.0405, 0.037, 0.0375], fur, [0, 0.2165, 0], undefined, 26);
  parts.ball([wide, wide * 0.84, long * 0.62], face, [0, 0.2125 - drop, 0.0265 + long * 0.28], [0.1, 0, 0], 18);
  if (look !== 'mole') parts.ball([0.0052, 0.0044, 0.0042], shiny('#241b18', 0.3, 0, 0.7), [0, 0.2165 - drop, 0.0275 + long * 0.86], undefined, 12);
  head(parts, fur, face);
  return lying(parts.build());
}

// Fieldmark: no clothes and no smiles, just the animal ---------------------------------------

const FIELD: Readonly<Record<string, (parts: Parts) => void>> = {
  /** A seal pup, all eyes. */
  seal: (parts) => {
    const fur = plush('#d6d2c6');
    const grey = plush('#8e8a82');
    parts.ball([0.062, 0.0475, 0.088], fur, [0, 0.0465, -0.008], undefined, 30);
    parts.ball([0.041, 0.034, 0.05], fur, [0, 0.032, -0.083], undefined, 20);
    parts.ball([0.0415, 0.04, 0.0405], fur, [0, 0.083, 0.071], undefined, 26);
    for (const side of sides) {
      parts.ball([0.0165, 0.0125, 0.0135], fur, [side * 0.0105, 0.0725, 0.104], undefined, 14);
      parts.ball([0.0085, 0.0092, 0.006], bead(), [side * 0.0205, 0.092, 0.1035], [0, side * 0.5, 0], 16);
      parts.ball([0.0022, 0.0022, 0.0015], dull('#f3f0e4', 0.5), [side * 0.0195, 0.0955, 0.1092], undefined, 8);
      for (let i = 0; i < 4; i++) parts.rod(0.0005, 0.034, thread(), [side * 0.0325, 0.076 - i * 0.0035, 0.106], [0, side * 0.35, Math.PI / 2 + side * (i - 1.2) * 0.16], 4);
      parts.ball([0.036, 0.0062, 0.0195], grey, [side * 0.069, 0.014, 0.034], [0.1, side * 0.6, side * -0.3], 16);
      parts.ball([0.0145, 0.0048, 0.029], grey, [side * 0.0165, 0.015, -0.137], [0.1, side * -0.4, 0], 14);
    }
    parts.ball([0.0058, 0.0042, 0.0036], bead(), [0, 0.0825, 0.1168], undefined, 12);
    for (const [x, y, z] of [[0.03, 0.082, -0.03], [-0.035, 0.076, 0.008], [0.012, 0.094, -0.006], [-0.012, 0.086, -0.054]] as const) parts.ball([0.0095, 0.003, 0.0115], grey, [x, y, z], [-z * 4, 0, -x * 12], 10);
  },
  /** A sheepdog, lying down and listening. */
  sheepdog: (parts) => {
    const black = plush('#2f2c2b', 'shaggy');
    const white = plush('#e2ddd0', 'shaggy');
    parts.ball([0.047, 0.041, 0.077], black, [0, 0.042, -0.034], undefined, 26);
    parts.ball([0.0395, 0.04, 0.034], white, [0, 0.051, 0.037], undefined, 22);
    parts.ball([0.032, 0.031, 0.032], black, [0, 0.113, 0.0415], undefined, 24);
    parts.ball([0.0092, 0.0225, 0.014], white, [0, 0.1235, 0.0625], [-0.5, 0, 0], 14);
    parts.ball([0.0165, 0.0142, 0.0265], white, [0, 0.0995, 0.0745], undefined, 18);
    parts.ball([0.0062, 0.005, 0.0045], bead(), [0, 0.1055, 0.1005], undefined, 12);
    parts.ball([0.0065, 0.0022, 0.0125], dull('#c06a68', 0.7), [0, 0.089, 0.0965], [0.42, 0, 0], 12);
    for (const side of sides) {
      parts.ball([0.0045, 0.005, 0.0035], shiny('#4a2d16', 0.12, 0, 1), [side * 0.0135, 0.1185, 0.0685], undefined, 12);
      parts.add(ear(0.0135, 0.0245), black, [side * 0.0235, 0.134, 0.0365], [0, 0, side * -0.42]);
      parts.ball([0.0105, 0.0115, 0.0052], black, [side * 0.0345, 0.1525, 0.0435], [0.5, 0, side * -0.9], 12);
      limb(parts, [[side * 0.028, 0.03, 0.025], [side * 0.03, 0.0145, 0.056], [side * 0.03, 0.0125, 0.1]], 0.0125, white, 0.0145);
      parts.ball([0.021, 0.0285, 0.0375], black, [side * 0.041, 0.0285, -0.072], undefined, 16);
      limb(parts, [[side * 0.049, 0.0125, -0.064], [side * 0.052, 0.0115, -0.035]], 0.0112, white, 0.0125);
    }
    limb(parts, [[0, 0.032, -0.105], [0.022, 0.018, -0.137], [0.058, 0.0155, -0.142], [0.08, 0.0155, -0.125]], 0.0152, black, 0.014);
    parts.ball([0.0165, 0.0142, 0.0165], white, [0.088, 0.0155, -0.116], undefined, 12);
  },
  sheep: (parts) => {
    const wool = plush('#ddd4bd', 'curly');
    const face = plush('#2f2a28');
    parts.ball([0.056, 0.05, 0.076], wool, [0, 0.094, -0.012], undefined, 28);
    // Lumpy all over.
    const rng = makeRng(41);
    for (let i = 0; i < 46; i++) {
      const [a, b] = [rng() * 6.283, between(rng, -0.7, 1.5)];
      const r = between(rng, 0.014, 0.019);
      parts.ball([r, r, r], wool, [Math.sin(a) * Math.cos(b) * 0.05, 0.094 + Math.sin(b) * 0.044, -0.012 + Math.cos(a) * Math.cos(b) * 0.07], undefined, 9);
    }
    parts.ball([0.0195, 0.0235, 0.0295], face, [0, 0.132, 0.08], [0.55, 0, 0], 20);
    for (let i = 0; i < 7; i++) parts.ball([0.0125, 0.0115, 0.0125], wool, [Math.sin(i * 1.9) * 0.0145, 0.155 + (i % 2) * 0.006, 0.058 + Math.cos(i * 1.9) * 0.0115], undefined, 9);
    for (const side of sides) {
      parts.ball([0.0195, 0.0075, 0.0048], face, [side * 0.0325, 0.1385, 0.064], [0, side * 0.3, side * -0.4], 12);
      parts.ball([0.0042, 0.0046, 0.0032], shiny('#a07b2e', 0.15, 0, 1), [side * 0.0155, 0.1395, 0.0885], undefined, 12);
      parts.ball([0.0016, 0.0022, 0.0014], bead(), [side * 0.0168, 0.1395, 0.0912], undefined, 8);
      for (const z of [-0.055, 0.032]) {
        parts.rod(0.0098, 0.058, face, [side * 0.028, 0.034, z], undefined, 12);
        parts.ball([0.0112, 0.0075, 0.0135], face, [side * 0.028, 0.0075, z + 0.003], undefined, 12);
      }
    }
    parts.ball([0.011, 0.0175, 0.0095], wool, [0, 0.084, -0.0925], [0.4, 0, 0], 12);
  },
  tortoise: (parts) => {
    const skin = plush('#8f8450');
    const shell = patterned('shell', '#6e5530', (ctx) => {
      const rng = makeRng(53);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
        const [x, y] = [i * 16 + (j % 2) * 8, j * 30 + 6];
        ctx.fillStyle = '#c0a052';
        ctx.fillRect(x + 1.5, y + 2, 13, 25);
        ctx.fillStyle = '#8a6a36';
        ctx.fillRect(x + 4, y + 7, 8, 15);
        ctx.fillStyle = '#4a3820';
        ctx.fillRect(x + 6, y + 11, 4, 7);
      }
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rng() < 0.5 ? 'rgba(30,20,10,0.2)' : 'rgba(255,240,200,0.16)';
        ctx.fillRect(rng() * 128, rng() * 128, 2, 3);
      }
    });
    parts.turned([[0, 0.022], [0.0745, 0.022], [0.081, 0.03], [0.0765, 0.044], [0.0655, 0.067], [0.045, 0.086], [0.02, 0.0955], [0, 0.097]], shell, [0, 0, -0.012]);
    parts.ball([0.07, 0.0125, 0.07], plush('#c2b27a'), [0, 0.0225, -0.012], undefined, 22);
    limb(parts, [[0, 0.036, 0.05], [0, 0.046, 0.077], [0, 0.062, 0.096]], 0.0155, skin, 0.0165);
    parts.ball([0.0185, 0.0165, 0.0225], skin, [0, 0.0705, 0.106], undefined, 20);
    for (const side of sides) {
      parts.ball([0.0038, 0.0042, 0.003], bead(), [side * 0.0155, 0.0755, 0.113], undefined, 12);
      parts.ball([0.0195, 0.0135, 0.0265], skin, [side * 0.0565, 0.0145, 0.047], [0, side * 0.6, 0], 16);
      parts.ball([0.0185, 0.0125, 0.0215], skin, [side * 0.053, 0.0135, -0.069], [0, side * -0.6, 0], 16);
    }
    parts.add(tube([[-0.012, 0.0655, 0.1235], [0, 0.0635, 0.1295], [0.012, 0.0655, 0.1235]], 0.0009, 14, 4), thread());
    parts.ball([0.0055, 0.005, 0.0135], skin, [0, 0.022, -0.096], [0.3, 0, 0], 10);
  },
  /** A tabby, asleep, with its tail over its nose. */
  tabby: (parts) => {
    const fur = new Standard({
      roughness: 1,
      map: picture('toy-tabby', 128, 128, (ctx) => {
        const rng = makeRng(61);
        ctx.fillStyle = '#b98a56';
        ctx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 11; i++) {
          ctx.fillStyle = 'rgba(92,54,26,0.72)';
          ctx.beginPath();
          const x = i * 11.64;
          ctx.moveTo(x, 20);
          ctx.quadraticCurveTo(x + 7, 64, x + between(rng, -2, 2), 112);
          ctx.quadraticCurveTo(x + 1, 64, x + 4, 20);
          ctx.fill();
        }
        for (let i = 0; i < 1500; i++) {
          ctx.fillStyle = rng() < 0.5 ? 'rgba(60,34,14,0.2)' : 'rgba(255,236,200,0.24)';
          ctx.fillRect(rng() * 128, rng() * 128, 1, 3);
        }
      }),
    });
    const pale = plush('#e2cfac');
    const around: XYZ[] = [0.4, 1.1, 1.9, 2.7, 3.5, 4.3].map((a, i) => [Math.sin(a) * 0.053, 0.0385 - i * 0.0006, Math.cos(a) * 0.053]);
    const back = new TubeGeometry(new CatmullRomCurve3(around.map((p) => new Vector3(...p))), pieces(30, 8), 0.0378, pieces(18, 7));
    parts.add(back, fur);
    parts.ball([0.0378, 0.0378, 0.0378], fur, around[0]!, undefined, 20);
    parts.ball([0.0415, 0.0375, 0.042], fur, around.at(-1)!, undefined, 20);
    parts.ball([0.032, 0.022, 0.032], fur, [0, 0.032, 0], undefined, 14);
    parts.ball([0.0315, 0.0285, 0.0295], fur, [0.014, 0.0485, 0.079], undefined, 22);
    parts.ball([0.0165, 0.0125, 0.0125], pale, [0.0125, 0.0405, 0.1005], undefined, 14);
    parts.ball([0.0042, 0.0032, 0.003], plush('#b9766a'), [0.0125, 0.0465, 0.112], undefined, 10);
    for (const side of sides) {
      parts.add(ear(0.0135, 0.0225), fur, [0.014 + side * 0.019, 0.069, 0.073], [-0.2, 0, side * -0.36]);
      parts.add(tube([[0.0135 + side * 0.0065, 0.0525, 0.1055], [0.0135 + side * 0.0125, 0.0502, 0.1045], [0.0135 + side * 0.0185, 0.0525, 0.1005]], 0.001, 12, 4), thread());
    }
    limb(parts, [[-0.058, 0.02, 0.01], [-0.068, 0.0155, 0.054], [-0.046, 0.014, 0.093], [-0.018, 0.0155, 0.107]], 0.0125, fur, 0.012);
  },
  otter: (parts) => {
    const fur = plush('#6f4f35', 'shaggy');
    const pale = plush('#c9b08a');
    // On its back, with something it isn't going to share.
    parts.ball([0.0415, 0.0335, 0.083], fur, [0, 0.0335, -0.014], undefined, 26);
    parts.ball([0.0305, 0.0245, 0.066], pale, [0, 0.0465, -0.008], undefined, 20);
    parts.ball([0.0315, 0.0295, 0.0315], fur, [0, 0.046, 0.083], undefined, 22);
    parts.ball([0.0245, 0.0185, 0.0205], pale, [0, 0.0605, 0.0765], undefined, 16);
    parts.ball([0.0075, 0.0045, 0.0055], bead(), [0, 0.079, 0.0785], undefined, 12);
    limb(parts, [[0, 0.026, -0.085], [0.006, 0.016, -0.123], [0.022, 0.0135, -0.156]], 0.0165, fur, 0.009);
    for (const side of sides) {
      parts.ball([0.0038, 0.0035, 0.0042], bead(), [side * 0.0145, 0.0705, 0.0905], undefined, 10);
      parts.ball([0.0075, 0.005, 0.0075], fur, [side * 0.0285, 0.052, 0.0985], undefined, 10);
      for (const z of [0.07, 0.075]) parts.rod(0.0005, 0.026, thread(), [side * 0.0225, 0.073, z], [0, 0, Math.PI / 2 + side * (z - 0.072) * 60], 4);
      limb(parts, [[side * 0.035, 0.047, 0.036], [side * 0.034, 0.072, 0.026], [side * 0.0135, 0.0795, 0.017]], 0.0092, fur, 0.0098);
      parts.ball([0.0165, 0.0075, 0.0225], fur, [side * 0.028, 0.0515, -0.086], [-0.5, side * 0.35, 0], 14);
    }
    // A starfish.
    const star = plush('#cf7148');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      parts.ball([0.0062, 0.005, 0.0135], star, [Math.sin(a) * 0.0115, 0.0835, 0.0165 + Math.cos(a) * 0.0115], [0, a, 0], 10);
    }
  },
};
export function fieldToy(look: string): Group {
  const parts = new Parts();
  (FIELD[look] ?? FIELD.seal!)(parts);
  return parts.build();
}

// Dolls ------------------------------------------------------------------------------------

type Doll = { readonly skin: string; readonly hair: string; readonly cloth: () => Standard; readonly socks: () => Standard; readonly shoes: string; readonly face: (ctx: Ctx) => void; readonly style: (parts: Parts, hair: Standard) => void; readonly china?: true };
const DOLLS: Readonly<Record<string, Doll>> = {
  rag: {
    skin: '#e3cba8', hair: '#a8442a', shoes: '#2f2724',
    cloth: () => dots('rag-dress', '#3f6f8e', '#ead9a8', 16, 3),
    socks: () => stripes('rag-socks', '#e6dcc6', Array.from({ length: 6 }, (_, i) => [i * 22, 11, '#a8392f'] as const)),
    face: (ctx) => {
      // Buttons for eyes, one of them newer than the other.
      for (const [x, colour] of [[46, '#2a2320'], [82, '#3c5a78']] as const) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, 62, 8, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#e8dcc0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 3, 59);
        ctx.lineTo(x + 3, 65);
        ctx.moveTo(x + 3, 59);
        ctx.lineTo(x - 3, 65);
        ctx.stroke();
      }
      ctx.strokeStyle = '#8f3326';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(64, 72, 17, 0.35, Math.PI - 0.35);
      ctx.stroke();
      ctx.fillStyle = '#b8452f';
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.lineTo(59, 77);
      ctx.lineTo(69, 77);
      ctx.fill();
    },
    style: (parts, hair) => {
      for (const side of sides) {
        for (let i = 0; i < 5; i++) parts.ball([0.0135 - i * 0.0006, 0.0115, 0.0125], hair, [side * (0.0475 + i * 0.0055), 0.252 - i * 0.0185, 0.004], [0, 0, side * 0.3], 10);
        const bow = dull('#d8b04a', 0.9);
        parts.ball([0.013, 0.006, 0.004], bow, [side * 0.073, 0.166, 0.01], [0, 0, 0.3], 10).ball([0.013, 0.006, 0.004], bow, [side * 0.073, 0.166, 0.01], [0, 0, -0.5], 10);
      }
      for (let i = -3; i <= 3; i++) parts.ball([0.0085, 0.0155, 0.009], hair, [i * 0.0098, 0.283 - Math.abs(i) * 0.0038, 0.033], [0.3, 0, i * -0.12], 10);
    },
  },
  sailor: {
    skin: '#a8754e', hair: '#2b211c', shoes: '#26282f',
    cloth: () => dull('#2f4a70', 0.95),
    socks: () => dull('#e2dccb', 0.95),
    face: (ctx) => {
      ctx.fillStyle = '#201713';
      for (const x of [47, 81]) {
        ctx.beginPath();
        ctx.ellipse(x, 62, 5, 7, 0, 0, 7);
        ctx.fill();
      }
      ctx.strokeStyle = '#4b2a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(64, 72, 13, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(190,80,60,0.5)';
      for (const x of [36, 92]) {
        ctx.beginPath();
        ctx.arc(x, 78, 7, 0, 7);
        ctx.fill();
      }
    },
    style: (parts) => {
      const white = dull('#e6e0d0', 0.95);
      const navy = dull('#22355a', 0.95);
      // A square collar with a knot in it, and a hat.
      parts.ball([0.039, 0.0165, 0.031], white, [0, 0.19, 0.002], undefined, 20);
      parts.ball([0.0075, 0.0135, 0.005], dull('#a5382d', 0.9), [0, 0.174, 0.033], undefined, 10);
      parts.turned([[0, 0.281], [0.043, 0.281], [0.0455, 0.287], [0.044, 0.296], [0.03, 0.303], [0, 0.305]], white, [0, 0, -0.002]);
      parts.add(new TorusGeometry(0.0435, 0.0042, pieces(8, 4), pieces(32, 10)), navy, [0, 0.283, -0.002], [Math.PI / 2, 0, 0]);
    },
  },
  china: {
    skin: '#eadfd0', hair: '#3b2519', shoes: '#1f1c1c', china: true,
    cloth: () => patterned('china-dress', '#6d2436', (ctx) => {
      ctx.strokeStyle = '#a8654f';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
        ctx.beginPath();
        ctx.arc(i * 16 + (j % 2) * 8, j * 16, 4, 0, 5);
        ctx.stroke();
      }
    }),
    socks: () => dull('#e8e2d4', 0.95),
    face: (ctx) => {
      // Looking a little to one side, whichever side you're on.
      for (const x of [46, 82]) {
        ctx.fillStyle = '#f4f0e6';
        ctx.beginPath();
        ctx.ellipse(x, 62, 9, 7, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#4a7686';
        ctx.beginPath();
        ctx.arc(x + 2, 62, 5.4, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#15100e';
        ctx.beginPath();
        ctx.arc(x + 2, 62, 2.6, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#3b2519';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, 62, 9.5, 8, 0, Math.PI + 0.2, -0.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#a8343a';
      ctx.beginPath();
      ctx.ellipse(64, 88, 6.5, 3.6, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(206,110,100,0.4)';
      for (const x of [34, 94]) {
        ctx.beginPath();
        ctx.arc(x, 80, 9, 0, 7);
        ctx.fill();
      }
      // A crack, from when somebody dropped her.
      ctx.strokeStyle = '#5b4a40';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(92, 34);
      ctx.lineTo(87, 46);
      ctx.lineTo(94, 55);
      ctx.lineTo(89, 69);
      ctx.stroke();
    },
    style: (parts, hair) => {
      for (const side of sides) for (let i = 0; i < 4; i++) for (const x of [0.039, 0.05]) parts.ball([0.0085, 0.0095, 0.0085], hair, [side * (x - 0.001 * i), 0.246 - i * 0.0165, x === 0.05 ? -0.006 : 0.014], undefined, 9);
      const lace = dull('#e6dcc8', 0.95);
      parts.add(new TorusGeometry(0.0225, 0.0062, pieces(8, 4), pieces(26, 10)), lace, [0, 0.198, 0], [Math.PI / 2, 0, 0]);
      parts.ball([0.0185, 0.0075, 0.005], dull('#6d2436', 0.8), [0.026, 0.283, 0.016], [0.3, 0, 0.5], 12).ball([0.0185, 0.0075, 0.005], dull('#6d2436', 0.8), [0.026, 0.283, 0.016], [0.3, 0, -0.5], 12);
    },
  },
};
export function doll(look: string): Group {
  const { skin: tone, hair: dye, cloth, socks, shoes, face, style, china } = DOLLS[look] ?? DOLLS.rag!;
  const skin = china ? shiny(tone, 0.22, 0, 0.5) : dull(tone, 0.95);
  const hair = plush(dye, 'shaggy');
  const [dress, sock] = [cloth(), socks()];
  const leather = shiny(shoes, 0.35, 0, 0.5);
  const parts = new Parts();
  for (const side of sides) {
    parts.turned([[0, 0.016], [0.0105, 0.016], [0.0112, 0.05], [0.0125, 0.1], [0, 0.101]], sock, [side * 0.019, 0, 0]);
    parts.ball([0.0135, 0.0105, 0.0215], leather, [side * 0.019, 0.0105, 0.0065], undefined, 16);
    limb(parts, [[side * 0.024, 0.176, 0], [side * 0.049, 0.153, 0.004], [side * 0.064, 0.118, 0.008]], 0.0112, dress, 0.0112);
    parts.ball([0.0105, 0.0145, 0.0088], skin, [side * 0.0675, 0.1035, 0.0095], [0, 0, side * 0.3], 14);
  }
  if (look === 'sailor') {
    parts.turned([[0, 0.085], [0.034, 0.085], [0.0355, 0.1], [0.033, 0.14], [0.029, 0.175], [0.014, 0.196], [0, 0.198]], dress, [0, 0, 0]);
    parts.turned([[0.0345, 0.07], [0.0375, 0.072], [0.0362, 0.112], [0, 0.114]], dull('#e2dccb', 0.95), [0, 0, 0]);
  } else parts.turned([[0.03, 0.062], [0.0705, 0.064], [0.0715, 0.07], [0.056, 0.1], [0.034, 0.134], [0.032, 0.16], [0.027, 0.182], [0.013, 0.198], [0, 0.199]], dress, [0, 0, 0]);
  parts.rod(0.011, 0.022, skin, [0, 0.202, 0], undefined, 14);
  parts.ball([0.0415, 0.043, 0.0385], skin, [0, 0.2435, 0], undefined, 28);
  // The face is a patch that sits just proud of the head.
  const print = picture(`doll-${look}`, 128, 128, (ctx) => {
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 128, 128);
    face(ctx);
  });
  parts.add(facePatch(0.0419, 0.0434, 0.0389), new Standard({ map: print, roughness: china ? 0.24 : 0.95 }), [0, 0.2435, 0]);
  parts.ball([0.0445, 0.0425, 0.0385], hair, [0, 0.252, -0.0085], undefined, 22);
  style(parts, hair);
  return lying(parts.build());
}

/** The front of a stretched ball, with a picture across the whole of it. */
export function facePatch(x: number, y: number, z: number, wide = 1.05, tall = 0.92): SphereGeometry {
  const geometry = new SphereGeometry(1, pieces(20, 8), pieces(18, 8), Math.PI / 2 - wide, wide * 2, Math.PI / 2 - tall, tall * 2);
  geometry.scale(x, y, z);
  geometry.computeVertexNormals();
  return geometry;
}

// Very big, and very rare ----------------------------------------------------------------------

/** Over a metre of bear, sat on the floor, or a frog nobody could have had room for. It faces +z and isn't laid down. */
export function giantToy(look: string): Group {
  const parts = new Parts();
  if (look === 'frog') {
    const fur = plush('#6a9440');
    const tum = plush('#d9d59c');
    parts.ball([0.43, 0.36, 0.4], fur, [0, 0.36, -0.03], undefined, 44);
    parts.ball([0.29, 0.24, 0.13], tum, [0, 0.26, 0.262], [0.25, 0, 0], 30);
    parts.ball([0.345, 0.235, 0.3], fur, [0, 0.74, 0.02], undefined, 40);
    parts.add(tube([[-0.255, 0.735, 0.2], [-0.13, 0.675, 0.296], [0, 0.655, 0.322], [0.13, 0.675, 0.296], [0.255, 0.735, 0.2]], 0.0072, 40, 8), thread());
    for (const side of sides) {
      parts.ball([0.118, 0.115, 0.11], fur, [side * 0.185, 0.91, 0.075], undefined, 28);
      parts.ball([0.058, 0.064, 0.04], dull('#ece6cf', 0.6), [side * 0.196, 0.93, 0.152], [-0.1, side * 0.2, 0], 22);
      parts.ball([0.034, 0.041, 0.024], bead(), [side * 0.199, 0.93, 0.18], [-0.1, side * 0.2, 0], 20);
      parts.ball([0.01, 0.01, 0.006], dull('#f4f1e6', 0.5), [side * 0.19, 0.946, 0.2], undefined, 10);
      limb(parts, [[side * 0.32, 0.52, 0.06], [side * 0.44, 0.34, 0.15], [side * 0.36, 0.14, 0.31]], 0.078, fur, 0.082, 18);
      limb(parts, [[side * 0.3, 0.16, -0.05], [side * 0.47, 0.13, 0.1], [side * 0.44, 0.085, 0.34]], 0.105, fur, 0.1, 20);
      for (const toe of [-1, 0, 1]) parts.ball([0.046, 0.032, 0.084], fur, [side * 0.44 + toe * 0.062, 0.034, 0.44 - Math.abs(toe) * 0.02], [0, toe * 0.4, 0], 16);
      parts.ball([0.045, 0.025, 0.018], dull('#d98d84', 1), [side * 0.235, 0.745, 0.232], [0, side * 0.75, 0], 14);
    }
    parts.solid([0.86, 0.72, 0.8], [0, 0.36, -0.03]).solid([0.69, 0.47, 0.6], [0, 0.755, 0.02]).solid([1.0, 0.2, 0.55], [0, 0.1, 0.22]);
    return parts.build();
  }
  const fur = plush(look === 'pink' ? '#c98a92' : '#a9793f', 'curly');
  const pad = plush(look === 'pink' ? '#eadccd' : '#d9bf90');
  parts.ball([0.335, 0.375, 0.3], fur, [0, 0.38, 0], undefined, 44);
  parts.ball([0.225, 0.245, 0.09], pad, [0, 0.36, 0.228], [0.1, 0, 0], 30);
  parts.ball([0.272, 0.245, 0.238], fur, [0, 0.905, 0.02], undefined, 40);
  parts.ball([0.128, 0.104, 0.112], pad, [0, 0.855, 0.222], undefined, 28);
  parts.ball([0.042, 0.03, 0.026], shiny('#241a15', 0.25, 0, 0.8), [0, 0.898, 0.318], undefined, 18);
  parts.add(tube([[-0.055, 0.822, 0.313], [-0.028, 0.806, 0.327], [0, 0.826, 0.333], [0.028, 0.806, 0.327], [0.055, 0.822, 0.313]], 0.0052, 30, 7), thread());
  parts.rod(0.0048, 0.05, thread(), [0, 0.85, 0.334], undefined, 8);
  for (const side of sides) {
    parts.ball([0.023, 0.026, 0.017], bead(), [side * 0.102, 0.962, 0.221], [0, side * 0.3, 0], 18);
    parts.ball([0.0062, 0.0062, 0.004], dull('#f4f1e6', 0.5), [side * 0.097, 0.971, 0.238], undefined, 8);
    parts.ball([0.093, 0.093, 0.045], fur, [side * 0.205, 1.1, 0.0], [0, side * 0.2, side * -0.3], 24);
    parts.ball([0.058, 0.058, 0.025], pad, [side * 0.207, 1.1, 0.032], [0, side * 0.2, side * -0.3], 20);
    limb(parts, [[side * 0.26, 0.64, 0.02], [side * 0.4, 0.47, 0.1], [side * 0.41, 0.28, 0.2]], 0.1, fur, 0.106, 20);
    limb(parts, [[side * 0.17, 0.15, 0.08], [side * 0.27, 0.135, 0.28], [side * 0.325, 0.14, 0.46]], 0.124, fur, 0.128, 22);
    parts.ball([0.096, 0.102, 0.03], pad, [side * 0.345, 0.145, 0.575], [0, side * 0.2, 0], 22);
  }
  // A ribbon, tied by whoever gave it.
  const ribbon = shiny(look === 'pink' ? '#e8e0cc' : '#8f2f35', 0.45, 0, 0.35);
  parts.add(new TorusGeometry(0.205, 0.026, pieces(10, 5), pieces(48, 16)), ribbon, [0, 0.715, 0.022], [Math.PI / 2 - 0.1, 0, 0]);
  for (const side of sides) {
    parts.ball([0.092, 0.05, 0.024], ribbon, [side * 0.082, 0.7, 0.252], [0, side * -0.3, side * 0.28], 18);
    parts.box([0.05, 0.16, 0.008], ribbon, [side * 0.045, 0.605, 0.285], [-0.16, 0, side * 0.26]);
  }
  parts.ball([0.032, 0.03, 0.026], ribbon, [0, 0.7, 0.262], undefined, 14);
  parts.solid([0.78, 0.72, 0.6], [0, 0.36, 0]).solid([0.56, 0.5, 0.5], [0, 0.94, 0.04]).solid([0.9, 0.28, 0.6], [0, 0.14, 0.3]);
  return parts.build();
}

export const PLUSH_MODELS = { pudge, folk, fieldToy, doll, giantToy };
