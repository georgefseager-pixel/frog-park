/** Sporting things, and what was won with them. Small ones lie as they'd be seen from above, and big ones stand, front towards +z. Metres. */
import { CircleGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, RingGeometry, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { dull, Parts, pieces, plate, shiny, strut, tube, type XYZ } from './build';
import { disc, fill, SANS, say, SERIF, star, stroke } from './draw';
import { lying, picture } from './ornaments';
import type { Ctx } from './paint';
import { inMetres, plank, upholstery, wood } from './surfaces';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const SIDEWAYS: XYZ = [0, 0, Math.PI / 2];
const chrome = () => shiny('#b4b6b3', 0.18, 0.9, 1);
const rubber = (colour = '#1f1e1e') => dull(colour, 0.85);
const printed = (map: ReturnType<typeof picture>, roughness = 0.5) => new Standard({ map, roughness });

// Balls -----------------------------------------------------------------------------------

type Ball = { readonly ground: string; readonly rough: number; readonly draw: (ctx: Ctx) => void };
/** Painted round, 256 by 128, with the top of it along the top edge. */
const BALLS: Readonly<Record<string, Ball>> = {
  leather: {
    ground: '#7d5230', rough: 0.7,
    draw: (ctx) => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) stroke(ctx, 'rgba(40,20,8,.75)', 1.6, [[i * 42.7 + j * 14.2, 30], [i * 42.7 + j * 14.2, 98]]);
      for (const y of [30, 98]) stroke(ctx, 'rgba(40,20,8,.75)', 2, [[0, y], [256, y]]);
      for (let i = 0; i < 7; i++) stroke(ctx, '#d8c49a', 2.2, [[60 + i * 5, 58], [60 + i * 5, 70]]);
      for (let i = 0, rng = makeRng(5); i < 60; i++) disc(ctx, `rgba(190,150,100,${rng() * 0.25})`, rng() * 256, rng() * 128, 2 + rng() * 6);
    },
  },
  panels: {
    ground: '#e4e0d4', rough: 0.45,
    draw: (ctx) => {
      for (const [y, n, off] of [[6, 1, 0], [38, 5, 0], [90, 5, 25.6], [122, 1, 0]] as const) for (let i = 0; i < n; i++) {
        const wide = n === 1 ? 128 : 13;
        if (n === 1) { ctx.fillStyle = '#23242a', ctx.fillRect(0, y - 6, 256, 12); continue; }
        const x = off + 25.6 + i * 51.2;
        fill(ctx, '#23242a', Array.from({ length: 5 }, (_, k) => [x + Math.sin(k * 1.2566) * wide, y - Math.cos(k * 1.2566) * 12] as const));
        for (let k = 0; k < 5; k++) stroke(ctx, 'rgba(70,68,64,.6)', 1, [[x + Math.sin(k * 1.2566) * wide, y - Math.cos(k * 1.2566) * 12], [x + Math.sin(k * 1.2566) * wide * 1.9, y - Math.cos(k * 1.2566) * 22]]);
      }
    },
  },
  orange: { ground: '#b8602c', rough: 0.75, draw: (ctx) => seams(ctx, '#241a16') },
  stars: {
    ground: '#b0332e', rough: 0.55,
    draw: (ctx) => {
      ctx.fillStyle = '#2f4a86', ctx.fillRect(64, 0, 64, 128), ctx.fillRect(192, 0, 64, 128);
      for (const x of [32, 96, 160, 224]) star(ctx, '#ece6d4', x, 64, 14, 5, 0.45);
      seams(ctx, '#e8e0cc');
    },
  },
  volley: {
    ground: '#dcb83c', rough: 0.5,
    draw: (ctx) => {
      for (let i = 0; i < 6; i += 2) ctx.fillStyle = '#3b6a8a', ctx.fillRect(i * 42.7, 0, 42.7, 128);
      for (let i = 0; i < 18; i++) stroke(ctx, 'rgba(50,40,20,.45)', i % 3 ? 0.9 : 1.8, [[i * 14.2, 0], [i * 14.2 + 6, 128]]);
    },
  },
  beach: {
    ground: '#ece7d8', rough: 0.25,
    draw: (ctx) => {
      ['#d84a3a', '#ece7d8', '#3c7fb0', '#ece7d8', '#e2b53a', '#ece7d8'].forEach((colour, i) => (ctx.fillStyle = colour, ctx.fillRect(i * 42.7, 0, 42.8, 128)));
      ctx.fillStyle = '#ece7d8', ctx.fillRect(0, 0, 256, 12), ctx.fillRect(0, 116, 256, 12);
    },
  },
};
/** Two straight round, and two that curve away from each other. */
function seams(ctx: Ctx, colour: string): void {
  stroke(ctx, colour, 2.2, [[0, 64], [256, 64]]);
  for (const x of [0, 128, 256]) stroke(ctx, colour, 2.2, [[x, 0], [x, 128]]);
  for (const [x, way] of [[64, 1], [64, -1], [192, 1], [192, -1]] as const) stroke(ctx, colour, 2.2, Array.from({ length: 13 }, (_, i) => [x + way * (18 + 22 * Math.sin((i / 12) * Math.PI)), (i / 12) * 128] as const));
}
function ball(look: string): Group {
  const { ground, rough, draw } = BALLS[look] ?? BALLS.leather!;
  const map = picture(`ball-${look}`, 256, 128, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 256, 128);
    draw(ctx);
  });
  return new Parts().add(new SphereGeometry(0.11, pieces(34, 10), pieces(24, 8)), rough < 0.5 ? Object.assign(shiny('#ffffff', rough, 0, 0.5), { map }) : printed(map, rough), [0, 0.11, 0], [0.5, 0.3, 0]).build();
}

// Rackets and bats -----------------------------------------------------------------------

const RACKETS: Readonly<Record<string, { readonly frame: string; readonly grip: string; readonly wide: number; readonly long: number; readonly stripe: string }>> = {
  wooden: { frame: 'wood', grip: '#6a4428', wide: 1, long: 1, stripe: '#a8352b' },
  red: { frame: '#b0362e', grip: '#26262a', wide: 1, long: 1, stripe: '#ece6d4' },
  green: { frame: '#3c7a52', grip: '#e6e0cc', wide: 1, long: 1, stripe: '#e2c04a' },
  squash: { frame: '#31567e', grip: '#26262a', wide: 0.82, long: 0.84, stripe: '#e88a3c' },
  badminton: { frame: '#dad6c8', grip: '#a8352b', wide: 0.8, long: 0.82, stripe: '#31567e' },
};
function racket(look: string): Group {
  const { frame, grip, wide, long, stripe } = RACKETS[look] ?? RACKETS.wooden!;
  const parts = new Parts();
  const y = 0.017;
  const ash = frame === 'wood';
  const rim = ash ? wood('pale') : shiny(frame, 0.3, 0.1, 0.7);
  const [a, b] = [0.1 * wide, 0.132 * long];
  const top = -0.269 + 0.0075;
  const middle = top + b;
  const thick = look === 'badminton' ? 0.0048 : 0.0076;
  const loop = (ra: number, rb: number): XYZ[] => Array.from({ length: 30 }, (_, i) => [Math.sin((i / 30) * Math.PI * 2) * ra, y, middle - Math.cos((i / 30) * Math.PI * 2) * rb]);
  parts.add(tube(loop(a, b), thick, 60, 9, true), rim);
  if (ash) parts.add(tube(loop(a - 0.001, b - 0.001), thick * 0.5, 60, 5, true), wood('mahogany'), [0, thick * 0.66, 0]);
  const gut = dull(look === 'badminton' ? '#e8e6de' : '#d6c8a0', 0.6);
  for (let i = -6; i <= 6; i++) {
    const at = i / 6.9;
    const reach = Math.sqrt(1 - at * at);
    parts.add(strut([at * a, y, middle - b * reach], [at * a, y, middle + b * reach], 0.00065, 4), gut).add(strut([-a * reach, y, middle + at * b], [a * reach, y, middle + at * b], 0.00065, 4), gut);
  }
  const [neck, end] = [middle + b, 0.269];
  // The throat, and the handle it runs into.
  const hand = neck + (end - neck) * 0.42;
  for (const side of sides) parts.add(strut([side * a * 0.42, y, middle + b * 0.9], [side * 0.004, y, hand + 0.01], thick * 0.92, 8), rim);
  parts.add(strut([-a * 0.28, y, neck + 0.012], [a * 0.28, y, neck + 0.012], thick * 0.7, 7), ash ? wood('mahogany') : shiny(stripe, 0.4, 0, 0.5));
  parts.add(new RoundedBoxGeometry(0.03, 0.026, end - hand, pieces(2, 1), 0.009), dull(grip, 0.9), [0, y, (hand + end) / 2]);
  for (let i = 0; i < 9; i++) parts.box([0.0312, 0.0268, 0.0012], dull('#171412', 1), [0, y, hand + 0.012 + (i * (end - hand - 0.02)) / 9], [0, 0.35, 0]);
  parts.add(new RoundedBoxGeometry(0.033, 0.029, 0.012, pieces(2, 1), 0.006), shiny(stripe, 0.5, 0, 0.4), [0, y, end - 0.006]);
  return parts.solid([a * 2, 0.014, b * 2], [0, y, middle]).solid([0.033, 0.029, end - neck], [0, y, (neck + end) / 2]).build();
}

function roundersBat(): Group {
  const parts = new Parts();
  const ash = wood('pale');
  const at: XYZ = [0, 0.029, 0.23];
  parts.turned([[0, 0], [0.0165, 0.001], [0.019, 0.006], [0.0165, 0.012], [0.0125, 0.018], [0.0125, 0.14], [0.0165, 0.2], [0.0245, 0.29], [0.0285, 0.36], [0.029, 0.43], [0.025, 0.453], [0.012, 0.46], [0, 0.46]], ash, at, [-Math.PI / 2, 0, 0]);
  const tape = dull('#8a3a2c', 0.95);
  for (let i = 0; i < 9; i++) parts.add(new TorusGeometry(0.0126, 0.0015, 5, pieces(18, 8)), tape, [0, 0.029, 0.2 - i * 0.0112], [0, 0.1, 0]);
  for (const z of [-0.06, -0.072]) parts.add(new TorusGeometry(0.0256 - (z + 0.072) * 0.1, 0.0008, 4, pieces(22, 9)), shiny('#31567e', 0.5, 0, 0.4), [0, 0.029, z]);
  return parts.build();
}

// For hitting, lifting and falling off --------------------------------------------------------

function boxingGloves(look: string): Group {
  const parts = new Parts();
  const skin = shiny({ red: '#9c2b26', brown: '#6a4227', gold: '#b08a34' }[look] ?? '#9c2b26', 0.42, 0, 0.6);
  const cuff = shiny(look === 'brown' ? '#8a6a44' : '#e0d8c2', 0.55, 0, 0.35);
  const lace = dull('#e8e2d0', 0.9);
  for (const side of sides) {
    const x = side * 0.07;
    const lean = side * 0.1;
    const at = (dx: number, y: number, z: number): XYZ => [x + Math.cos(lean) * dx * side + Math.sin(lean) * z, y, z];
    // A big padded fist, with the thumb tucked along the inside of it.
    parts.turned([[0.04, 0], [0.0385, 0.02], [0.041, 0.055], [0.05, 0.1], [0.0565, 0.15], [0.0575, 0.19], [0.053, 0.222], [0.041, 0.246], [0.021, 0.26], [0, 0.264]], skin, at(0, 0.0575, 0.125), [-Math.PI / 2, 0, lean]);
    parts.ball([0.021, 0.024, 0.056], skin, at(-0.043, 0.076, -0.03), [0.06, lean - side * 0.16, 0], 18).ball([0.0205, 0.021, 0.026], skin, at(-0.033, 0.084, -0.075), [0, lean, 0], 16);
    parts.add(tube(Array.from({ length: 12 }, (_, i): XYZ => { const a = -0.3 + (i / 11) * 2.2; return at(0.012 + Math.sin(i * 0.3) * 0.004, 0.0575 + Math.sin(a) * 0.0585, -0.045 - Math.cos(a) * 0.088); }), 0.0011, 24, 4), dull('#2a1c16', 0.9));
    parts.turned([[0, 0.001], [0.0385, 0.001], [0.047, 0], [0.0485, 0.012], [0.0475, 0.032], [0.0395, 0.034]], cuff, at(0, 0.0575, 0.146), [-Math.PI / 2, 0, lean]);
    parts.add(new CircleGeometry(0.039, pieces(24, 10)), dull('#2a1c16', 1), at(0, 0.0575, 0.1455), [0, lean, 0]);
    for (let i = 0; i < 4; i++) parts.add(strut(at(-0.011, 0.1045 - i * 0.0029, 0.044 + i * 0.017), at(0.011, 0.1045 - i * 0.0029, 0.052 + i * 0.017), 0.0019, 5), lace);
  }
  // Tied together, so there's always two.
  parts.add(tube([[-0.06, 0.088, 0.13], [-0.03, 0.05, 0.155], [0.01, 0.004, 0.148], [0.045, 0.045, 0.157], [0.062, 0.088, 0.13]], 0.0019, 24, 5), lace);
  return parts.solid([0.12, 0.1, 0.27], [-0.07, 0.052, 0.0]).solid([0.12, 0.1, 0.27], [0.07, 0.052, 0.0]).build();
}

function dumbbell(look: string): Group {
  const parts = new Parts();
  const iron = look === 'iron';
  const coat = iron ? shiny('#33363a', 0.55, 0.5, 0.5) : shiny(look === 'pink' ? '#d0708e' : '#3c6a9a', 0.5, 0, 0.45);
  const r = 0.059;
  const y = r * Math.cos(Math.PI / 6);
  parts.add(strut([-0.07, y, 0], [0.07, y, 0], 0.0145, 14), iron ? chrome() : coat);
  const label = picture(`dumbbell-${look}`, 64, 64, (ctx) => {
    ctx.fillStyle = { pink: '#d0708e', blue: '#3c6a9a', iron: '#33363a' }[look] ?? '#33363a';
    ctx.fillRect(0, 0, 64, 64);
    say(ctx, '5', 32, 29, 30, 'rgba(255,255,255,.85)', { font: SANS }), say(ctx, 'KG', 32, 49, 11, 'rgba(255,255,255,.7)', { font: SANS });
  });
  for (const side of sides) {
    for (const [at, size, wide] of iron ? ([[0.066, 1, 0.014], [0.083, 1, 0.014], [0.1, 0.78, 0.014]] as const) : ([[0.098, 1, 0.062]] as const)) {
      // Six-sided, so it can't roll away under anything.
      parts.add(new CylinderGeometry(r * size, r * size, wide, iron ? pieces(30, 10) : 6), coat, [side * (at + (iron ? 0.006 : 0)), iron ? 0.059 : y, 0], SIDEWAYS);
    }
    if (!iron) parts.add(new CylinderGeometry(r * 0.86, r, 0.004, 6), coat, [side * 0.1305, y, 0], [0, 0, -side * (Math.PI / 2)]);
    parts.add(new CircleGeometry(iron ? 0.034 : 0.04, pieces(22, 9)), printed(label), [side * (iron ? 0.1134 : 0.1329), iron ? 0.059 : y, 0], [0, side * (Math.PI / 2), 0]);
  }
  return parts.solid([0.064, 0.1, 0.1], [-0.099, y, 0]).solid([0.064, 0.1, 0.1], [0.099, y, 0]).solid([0.14, 0.03, 0.03], [0, y, 0]).build();
}

const SKATES: Readonly<Record<string, { readonly boot: string; readonly wheel: string; readonly lace: string }>> = {
  white: { boot: '#dcd6c6', wheel: '#b8433a', lace: '#e88aa0' },
  teal: { boot: '#2f7d7a', wheel: '#e2b53a', lace: '#ece6d4' },
  tan: { boot: '#a06a3c', wheel: '#d06a34', lace: '#f0e2c0' },
};
function rollerSkates(look: string): Group {
  const { boot, wheel, lace } = SKATES[look] ?? SKATES.white!;
  const parts = new Parts();
  const skin = shiny(boot, 0.5, 0, 0.45);
  const turns = shiny(wheel, 0.35, 0, 0.6);
  const metal = chrome();
  for (const side of sides) {
    const x = side * 0.062;
    const z = side * 0.016;
    parts.add(new RoundedBoxGeometry(0.07, 0.014, 0.262, pieces(2, 1), 0.006), dull('#3a2a20', 0.7), [x, 0.071, z]);
    // The foot, the toe, and the ankle, which goes up.
    parts.ball([0.037, 0.034, 0.07], skin, [x, 0.098, z - 0.064], undefined, 22).add(new RoundedBoxGeometry(0.07, 0.066, 0.13, pieces(3, 1), 0.028), skin, [x, 0.11, z + 0.055]);
    parts.add(new CylinderGeometry(0.041, 0.0385, 0.125, pieces(24, 9), 1, false), skin, [x, 0.187, z + 0.076], [-0.06, 0, 0]);
    // A padded top, and the dark where a foot would go.
    parts.add(new TorusGeometry(0.0365, 0.0062, 7, pieces(26, 10)), dull(lace, 0.9), [x, 0.2495, z + 0.072], [Math.PI / 2, 0, 0]).add(new CircleGeometry(0.036, pieces(20, 8)), dull('#2a1f1a', 1), [x, 0.2505, z + 0.072], [-Math.PI / 2, 0, 0]);
    for (const [y, r] of [[0.158, 0.0398], [0.235, 0.0418]] as const) parts.add(new TorusGeometry(r, 0.0011, 4, pieces(26, 10)), dull(lace, 0.9), [x, y, z + 0.0755], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) {
      const [ly, lz] = [[0.132, -0.045], [0.138, -0.024], [0.147, -0.002], [0.168, 0.0335], [0.194, 0.0345], [0.22, 0.0345]][i]!;
      parts.add(strut([x - 0.017, ly!, z + lz!], [x + 0.017, ly! + 0.004, z + lz! + 0.002], 0.0024, 5), dull(lace, 0.9));
    }
    parts.ball([0.014, 0.012, 0.014], turns, [x, 0.049, z - 0.139], undefined, 12);
    for (const fore of sides) {
      parts.box([0.03, 0.02, 0.03], metal, [x, 0.052, z + fore * 0.08]).add(strut([x - 0.047, 0.027, z + fore * 0.08], [x + 0.047, 0.027, z + fore * 0.08], 0.005, 8), metal);
      for (const across of sides) parts.add(new CylinderGeometry(0.027, 0.027, 0.022, pieces(22, 9)), turns, [x + across * 0.04, 0.027, z + fore * 0.08], SIDEWAYS).add(new CylinderGeometry(0.008, 0.008, 0.0235, pieces(10, 5)), metal, [x + across * 0.04, 0.027, z + fore * 0.08], SIDEWAYS);
    }
  }
  return parts.solid([0.11, 0.06, 0.28], [-0.062, 0.03, -0.016]).solid([0.11, 0.06, 0.28], [0.062, 0.03, 0.016]).solid([0.08, 0.19, 0.1], [-0.062, 0.155, 0.06]).solid([0.08, 0.19, 0.1], [0.062, 0.155, 0.09]).solid([0.08, 0.06, 0.24], [-0.062, 0.1, -0.02]).solid([0.08, 0.06, 0.24], [0.062, 0.1, 0.012]).build();
}

const TROPHIES: Readonly<Record<string, { readonly line: readonly [string, string]; readonly top: (parts: Parts, gold: Standard) => void }>> = {
  darts: { line: ['DARTS', '2ND OF 2'], top: (parts, gold) => void parts.add(strut([0, 0.19, 0], [0, 0.222, 0], 0.006, 9), gold).rod(0.036, 0.009, gold, [0, 0.252, 0], FACE, 30).add(new RingGeometry(0.011, 0.014, pieces(20, 8)), dull('#4a3a1c', 0.8), [0, 0.252, 0.0052]).add(new RingGeometry(0.023, 0.027, pieces(26, 10)), dull('#4a3a1c', 0.8), [0, 0.252, 0.0052]).add(strut([0.006, 0.256, 0.004], [0.022, 0.266, 0.042], 0.0022, 7), gold).ball([0.004, 0.008, 0.008], gold, [0.02, 0.265, 0.038], undefined, 8) },
  leeks: { line: ['BEST LEEK', 'IN SHOW'], top: (parts, gold) => { parts.turned([[0, 0.196], [0.013, 0.198], [0.014, 0.21], [0.0105, 0.225], [0.011, 0.26], [0, 0.262]], gold, [0, 0, 0]); for (let i = 0; i < 5; i++) parts.add(tube([[0, 0.25, 0], [Math.sin(i * 1.257) * 0.012, 0.28, Math.cos(i * 1.257) * 0.01], [Math.sin(i * 1.257) * 0.036, 0.3 - (i % 2) * 0.012, Math.cos(i * 1.257) * 0.022]], 0.0042, 12, 6), gold); } },
  bowls: { line: ['BOWLS', '1974'], top: (parts, gold) => void parts.ball([0.03, 0.03, 0.03], gold, [0, 0.229, 0], undefined, 24).ball([0.011, 0.011, 0.011], gold, [0.038, 0.21, 0.012], undefined, 14).rod(0.046, 0.005, gold, [0, 0.198, 0], undefined, 30) },
  football: {
    line: ['MOST', 'IMPROVED'],
    top: (parts, gold) => {
      // Somebody about to kick something.
      parts.ball([0.0085, 0.01, 0.009], gold, [0.002, 0.299, 0], undefined, 14).ball([0.012, 0.02, 0.0095], gold, [0, 0.27, 0], [0, 0, 0.12], 16).ball([0.011, 0.01, 0.009], gold, [0.002, 0.25, 0], undefined, 12);
      for (const path of [[[0.004, 0.248, 0.002], [0.004, 0.224, 0.006], [0.002, 0.199, 0.002]], [[-0.003, 0.248, -0.002], [-0.024, 0.236, -0.002], [-0.036, 0.218, 0.0]], [[0.008, 0.283, 0], [0.024, 0.272, 0.002], [0.035, 0.28, 0.006]], [[-0.008, 0.283, 0], [-0.02, 0.268, 0.004], [-0.014, 0.256, 0.012]]] as XYZ[][]) parts.add(tube(path, 0.0042, 10, 7), gold);
      parts.ball([0.0105, 0.0105, 0.0105], gold, [0.03, 0.207, 0], undefined, 14).rod(0.04, 0.004, gold, [0, 0.196, 0], undefined, 28);
    },
  },
  pigeon: { line: ['FASTEST', 'PIGEON'], top: (parts, gold) => void parts.ball([0.03, 0.021, 0.017], gold, [-0.004, 0.24, 0], [0, 0, 0.3], 20).ball([0.0125, 0.0135, 0.012], gold, [0.023, 0.264, 0], undefined, 14).add(new CylinderGeometry(0.0004, 0.003, 0.01, 7), gold, [0.038, 0.263, 0], [0, 0, -1.5]).ball([0.022, 0.006, 0.01], gold, [-0.036, 0.226, 0], [0, 0, 0.35], 12).ball([0.022, 0.013, 0.004], gold, [-0.006, 0.245, 0.0165], [0, 0, 0.25], 12).ball([0.022, 0.013, 0.004], gold, [-0.006, 0.245, -0.0165], [0, 0, 0.25], 12).add(strut([0, 0.196, 0], [0, 0.225, 0], 0.004, 8), gold) },
  taking: { line: ['THANK YOU FOR', 'TAKING PART'], top: (parts, gold) => void parts.turned([[0, 0.2], [0.006, 0.202], [0.007, 0.214], [0.026, 0.226], [0.036, 0.25], [0.038, 0.296], [0.036, 0.297], [0.033, 0.25], [0, 0.232]], gold, [0, 0, 0]).add(new TorusGeometry(0.018, 0.0035, 7, pieces(20, 9), 4.2), gold, [-0.042, 0.264, 0], [0, 0, 1.05]).add(new TorusGeometry(0.018, 0.0035, 7, pieces(20, 9), 4.2), gold, [0.042, 0.264, 0], [0, 0, -2.1]) },
};
/** Nobody knows who won any of them. */
function trophy(look: string): Group {
  const { line, top } = TROPHIES[look] ?? TROPHIES.taking!;
  const parts = new Parts();
  const gold = shiny('#b8923e', 0.24, 0.75, 0.95);
  const marble = shiny('#e0dccf', 0.25, 0, 0.6);
  parts.add(new RoundedBoxGeometry(0.11, 0.05, 0.08, pieces(2, 1), 0.004), shiny('#241d1a', 0.3, 0, 0.7), [0, 0.025, 0]).add(new RoundedBoxGeometry(0.084, 0.018, 0.06, pieces(2, 1), 0.003), marble, [0, 0.059, 0]);
  const tag = picture(`trophy-${look}`, 128, 52, (ctx) => {
    ctx.fillStyle = '#c8a452', ctx.fillRect(0, 0, 128, 52);
    ctx.strokeStyle = '#6a5220', ctx.lineWidth = 2, ctx.strokeRect(3, 3, 122, 46);
    say(ctx, line[0], 64, 18, 16, '#3a2c10', { font: SERIF, wide: 112 }), say(ctx, line[1], 64, 36, 15, '#3a2c10', { font: SERIF, wide: 112 });
  });
  parts.add(new PlaneGeometry(0.078, 0.032), printed(tag, 0.35), [0, 0.0255, 0.0404]);
  // A column of something that looks like marble from a distance.
  const column = shiny({ darts: '#7a2a28', leeks: '#3a6a44', bowls: '#31567e', football: '#2f6f72', pigeon: '#6a4a7a', taking: '#8a6a2c' }[look] ?? '#7a2a28', 0.2, 0.2, 0.9);
  parts.rod(0.019, 0.1, column, [0, 0.12, 0], undefined, 22).turned([[0, 0.066], [0.032, 0.068], [0.033, 0.072], [0.021, 0.078], [0.02, 0.082]], gold, [0, 0, 0]).turned([[0.019, 0.164], [0.0225, 0.168], [0.021, 0.178], [0.03, 0.186], [0.031, 0.193], [0, 0.194]], gold, [0, 0, 0]);
  top(parts, gold);
  return lying(parts.solid([0.11, 0.07, 0.08], [0, 0.035, 0]).solid([0.066, 0.13, 0.05], [0, 0.13, 0]).solid([0.08, 0.1, 0.05], [0, 0.25, 0]).build());
}

// Boards -----------------------------------------------------------------------------------

/** What's on the bottom of each skateboard, 96 by 288, and the colour of its wheels. */
const DECKS: Readonly<Record<string, { readonly wheel: string; readonly draw: (ctx: Ctx) => void }>> = {
  eel: {
    wheel: '#8fd06a',
    draw: (ctx) => {
      ctx.fillStyle = '#173a44', ctx.fillRect(0, 0, 96, 288);
      for (let i = 0; i < 22; i++) disc(ctx, 'rgba(160,220,214,.35)', (i * 37) % 96, (i * 61) % 288, 1.5 + (i % 3));
      const path = Array.from({ length: 40 }, (_, i) => [48 + Math.sin(i * 0.32) * 26, 40 + i * 5.6] as const);
      stroke(ctx, '#0e2228', 27, path), stroke(ctx, '#7fc04e', 22, path), stroke(ctx, '#d8ec8a', 6, path.map(([x, y]) => [x - 4, y] as const));
      disc(ctx, '#7fc04e', 48, 34, 20, 16), disc(ctx, '#f4f0dc', 41, 28, 6), disc(ctx, '#f4f0dc', 57, 28, 6), disc(ctx, '#14181a', 42, 27, 3), disc(ctx, '#14181a', 58, 27, 3);
      for (let i = 0; i < 5; i++) fill(ctx, '#f4f0dc', [[36 + i * 5, 42], [41 + i * 5, 42], [38.5 + i * 5, 49]]);
    },
  },
  skull: {
    wheel: '#e6e0d0',
    draw: (ctx) => {
      ctx.fillStyle = '#b8352c', ctx.fillRect(0, 0, 96, 288);
      for (let i = 0; i < 9; i++) ctx.save(), ctx.translate(48, 150), ctx.rotate(i * 0.7), ctx.fillStyle = 'rgba(236,170,70,.55)', ctx.fillRect(-4, 0, 8, 260), ctx.restore();
      fill(ctx, '#efe8d4', [[18, 74], [26, 112], [70, 112], [78, 74], [63, 93], [33, 93]]);
      disc(ctx, '#efe8d4', 48, 117, 32, 27), disc(ctx, '#efe8d4', 48, 144, 19, 15);
      for (const x of [35, 61]) disc(ctx, '#2a1a1a', x, 117, 9, 11, x < 48 ? 0.3 : -0.3);
      fill(ctx, '#2a1a1a', [[44, 133], [52, 133], [48, 140]]);
      for (let i = 0; i < 5; i++) stroke(ctx, '#2a1a1a', 1.8, [[38 + i * 5, 147], [38 + i * 5, 157]]);
      for (const side of sides) for (const y of [135, 142, 149]) stroke(ctx, '#2a1a1a', 1.6, [[48 + side * 20, 142], [48 + side * 44, y]]);
      say(ctx, 'NINE', 48, 175, 24, '#efe8d4', { slant: true }), say(ctx, 'LIVES', 48, 196, 20, '#efe8d4', { slant: true });
    },
  },
  checks: {
    wheel: '#e06a9a',
    draw: (ctx) => {
      for (let y = 0; y < 18; y++) for (let x = 0; x < 6; x++) ctx.fillStyle = (x + y) % 2 ? '#e6e0d0' : '#26262a', ctx.fillRect(x * 16, y * 16, 16, 16);
      ctx.fillStyle = '#e06a9a', ctx.fillRect(0, 118, 96, 52);
      say(ctx, 'WOBBLE', 48, 145, 28, '#26262a', { slant: true, wide: 88 });
    },
  },
  lava: {
    wheel: '#f0a23c',
    draw: (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 288);
      sky.addColorStop(0, '#2a1f4a'), sky.addColorStop(0.45, '#c04a5a'), sky.addColorStop(0.62, '#f0a050');
      ctx.fillStyle = sky, ctx.fillRect(0, 0, 96, 288);
      disc(ctx, '#f6dc9a', 70, 60, 13);
      fill(ctx, '#3a2430', [[0, 288], [0, 232], [32, 130], [64, 130], [96, 226], [96, 288]]);
      for (const [x, to, wide] of [[40, 24, 7], [50, 52, 10], [58, 78, 6]] as const) stroke(ctx, '#f06a2c', wide, [[x, 131], [(x + to) / 2 - 3, 190], [to, 286]]), stroke(ctx, '#ffd45a', wide * 0.4, [[x, 131], [(x + to) / 2 - 3, 190], [to, 286]]);
      for (let i = 0; i < 12; i++) disc(ctx, i % 2 ? '#ffd45a' : '#f06a2c', 48 + Math.sin(i * 2.3) * (6 + i * 2.4), 122 - i * 6, 2.6 - i * 0.1);
    },
  },
  plain: { wheel: '#3c6a9a', draw: (ctx) => { ctx.fillStyle = '#e0bb3c', ctx.fillRect(0, 0, 96, 288); say(ctx, 'SLIP', 48, 144, 34, '#7a5a1c', { lean: -Math.PI / 2 }); } },
};
function skateboard(look: string): Group {
  const { wheel, draw } = DECKS[look] ?? DECKS.plain!;
  const parts = new Parts();
  const [half, long, deck] = [0.1, 0.38, 0.082];
  // Kicks up at both ends.
  const lift = (z: number) => Math.max(Math.abs(z) - 0.25, 0) ** 1.5 * 0.72;
  const edge = (z: number) => half * Math.sqrt(Math.max(1 - Math.max((Math.abs(z) - 0.28) / 0.1, 0) ** 2, 0));
  const rows = pieces(28, 10);
  const sheet = (up: boolean, y: number) => {
    const plane = new PlaneGeometry(1, 1, 2, rows);
    const [p, uv] = [plane.getAttribute('position'), plane.getAttribute('uv')];
    for (let i = 0; i < p.count; i++) {
      const [u, z] = [p.getX(i) * 2, -p.getY(i) * 2 * long];
      const x = u * edge(z);
      p.setXYZ(i, up ? x : -x, y + lift(z) + Math.abs(u) * 0.004, z);
      uv.setXY(i, 0.5 - x / 0.21, 0.5 + z / 0.77);
    }
    plane.computeVertexNormals();
    return plane;
  };
  const art = picture(`skateboard-${look}`, 96, 288, draw);
  parts.add(sheet(true, deck + 0.011), dull('#2b2a2a', 1)).add(sheet(false, deck), printed(art, 0.35));
  const ply = wood('pale');
  const rim: XYZ[] = Array.from({ length: 44 }, (_, i) => {
    const a = (i / 44) * Math.PI * 2;
    const z = Math.sin(a) * long;
    return [Math.sign(Math.cos(a)) * edge(z), deck + 0.0055 + lift(z) + 0.004, z];
  });
  parts.add(tube(rim, 0.0058, 88, 6, true), ply);
  const [metal, turns] = [shiny('#8a8c8c', 0.35, 0.8, 0.8), shiny(wheel, 0.4, 0, 0.5)];
  for (const fore of sides) {
    const z = fore * 0.215;
    parts.box([0.05, 0.008, 0.075], metal, [0, deck - 0.004, z]).add(strut([0, deck - 0.006, z - fore * 0.014], [0, 0.034, z + fore * 0.004], 0.013, 10, 0.009), metal).add(strut([-0.084, 0.028, z], [0.084, 0.028, z], 0.0055, 8), metal).box([0.1, 0.015, 0.017], metal, [0, 0.03, z]);
    for (const side of sides) parts.add(new CylinderGeometry(0.028, 0.028, 0.032, pieces(24, 10)), turns, [side * 0.084, 0.028, z], SIDEWAYS).add(new CylinderGeometry(0.01, 0.01, 0.0332, pieces(12, 6)), metal, [side * 0.084, 0.028, z], SIDEWAYS);
  }
  return parts.solid([0.2, 0.014, 0.56], [0, deck + 0.006, 0]).solid([0.17, 0.012, 0.1], [0, deck + 0.024, -0.32], [0.3, 0, 0]).solid([0.17, 0.012, 0.1], [0, deck + 0.024, 0.32], [-0.3, 0, 0]).solid([0.2, 0.056, 0.056], [0, 0.028, -0.215]).solid([0.2, 0.056, 0.056], [0, 0.028, 0.215]).build();
}

/** Painted from the nose down, 128 by 448. */
const SURF: Readonly<Record<string, (ctx: Ctx) => void>> = {
  sunset: (ctx) => {
    ctx.fillStyle = '#ece2c8', ctx.fillRect(0, 0, 128, 448);
    ['#8a2f4a', '#c04a3c', '#e07a34', '#ecae48'].forEach((colour, i) => disc(ctx, colour, 64, 250, 64 - i * 13));
    ctx.fillStyle = '#ece2c8', ctx.fillRect(0, 250, 128, 90);
    for (let i = 0; i < 5; i++) ctx.fillStyle = ['#c04a3c', '#e07a34', '#ecae48', '#e07a34', '#c04a3c'][i]!, ctx.fillRect(10 + i * 9, 258 + i * 12, 108 - i * 18, 6);
    ctx.fillStyle = '#8a2f4a', ctx.fillRect(0, 58, 128, 7), ctx.fillRect(0, 70, 128, 3);
  },
  hibiscus: (ctx) => {
    ctx.fillStyle = '#2f7d84', ctx.fillRect(0, 0, 128, 448);
    for (const [x, y, r, turn] of [[34, 84, 30, 0.2], [96, 160, 34, 1], [30, 246, 36, 0.5], [92, 334, 32, 1.4], [40, 406, 26, 0.1]] as const) {
      for (const way of sides) disc(ctx, '#1f5a5c', x + way * r * 0.9, y + r * 0.7, r * 0.7, r * 0.24, way * 0.7);
      for (let i = 0; i < 5; i++) disc(ctx, i % 2 ? '#f0d2c4' : '#f6e4d8', x + Math.cos(turn + i * 1.257) * r * 0.5, y + Math.sin(turn + i * 1.257) * r * 0.5, r * 0.52, r * 0.36, turn + i * 1.257);
      disc(ctx, '#c8405a', x, y, r * 0.2), stroke(ctx, '#ecc04a', 3, [[x, y], [x + Math.cos(turn) * r * 0.62, y - Math.sin(turn + 1) * r * 0.5]]);
    }
  },
  longboard: (ctx) => {
    ctx.fillStyle = '#d9b26a', ctx.fillRect(0, 0, 128, 448);
    for (let i = 0, rng = makeRng(19); i < 40; i++) stroke(ctx, `rgba(120,76,30,${0.08 + rng() * 0.16})`, 1 + rng(), [[rng() * 128, 0], [rng() * 128, 448]]);
    for (const x of [46, 82]) ctx.fillStyle = '#7a2a28', ctx.fillRect(x - 5, 0, 10, 448);
    ctx.fillStyle = '#5a3a1c', ctx.fillRect(62.5, 0, 3, 448);
    disc(ctx, '#efe6cc', 64, 120, 21), say(ctx, 'TIDE', 64, 115, 13, '#7a2a28', { font: SERIF }), say(ctx, '& SONS', 64, 128, 9, '#7a2a28', { font: SERIF });
  },
  shark: (ctx) => {
    ctx.fillStyle = '#dfe6e2', ctx.fillRect(0, 0, 128, 448);
    ctx.fillStyle = '#e88a3c', ctx.fillRect(0, 300, 128, 148);
    for (let i = 0; i < 6; i++) fill(ctx, '#e88a3c', [[i * 24 - 8, 302], [i * 24 + 4, 276], [i * 24 + 16, 302]]);
    say(ctx, 'NOT', 64, 334, 27, '#dfe6e2'), say(ctx, 'FOOD', 64, 363, 27, '#dfe6e2', { wide: 60 });
  },
};
function surfboard(look: string): Group {
  const parts = new Parts();
  const [half, long] = [0.25, 0.92];
  const bitten = look === 'shark';
  const wideAt = (t: number) => half * Math.sin(Math.PI * Math.min(Math.max(t, 0), 1) ** 0.72) ** 0.56 * (1 - 0.12 * Math.max(t - 0.6, 0));
  const rocker = (t: number) => 0.055 * Math.max(0.35 - t, 0) ** 2 * 6 + 0.02 * Math.max(t - 0.8, 0);
  const [rows, cols] = [pieces(44, 14), pieces(10, 4)];
  const sheet = (up: boolean) => {
    const plane = new PlaneGeometry(1, 1, cols, rows);
    const [p, uv] = [plane.getAttribute('position'), plane.getAttribute('uv')];
    for (let i = 0; i < p.count; i++) {
      // Closer together at the ends, where it curves most.
      const [u, t] = [p.getX(i) * 2, (1 - Math.cos((0.5 - p.getY(i)) * Math.PI)) / 2];
      const wide = wideAt(t);
      let x = u * wide;
      // Somebody came off worse.
      if (bitten) {
        const far = (t - 0.34) / 0.09;
        if (Math.abs(far) < 1) x = Math.min(x, wide - 0.14 * Math.sqrt(1 - far * far) + 0.012 * Math.abs(Math.sin(far * 9)));
      }
      const plump = Math.sqrt(Math.max(1 - Math.min(Math.abs(u), 1) ** 3, 0)) * Math.min(1, wide / 0.1);
      const y = 0.062 + rocker(t) + (up ? 0.027 : -0.022) * plump;
      p.setXYZ(i, up ? x : -x, y, -long + t * 2 * long);
      uv.setXY(i, 0.5 + (up ? x : -x) / 0.5, 1 - t);
    }
    plane.computeVertexNormals();
    return plane;
  };
  const skin = Object.assign(shiny('#ffffff', 0.25, 0, 0.6), { map: picture(`surfboard-${look}`, 128, 448, SURF[look] ?? SURF.sunset!) });
  parts.add(sheet(true), skin).add(sheet(false), shiny('#ddd6c2', 0.3, 0, 0.5));
  const fin = shiny(look === 'hibiscus' ? '#c8405a' : '#26262a', 0.35, 0, 0.5);
  for (const x of look === 'longboard' ? [0] : [-0.1, 0, 0.1]) parts.add(plate([[0, 0], [0.085, 0], [0.11, 0.052], [0.085, 0.05]], 0.005, 0), fin, [x + 0.0025, 0.047, 0.62 + (x ? 0 : 0.1)], [Math.PI / 2, 0, Math.PI / 2] as XYZ);
  return parts.solid([0.46, 0.05, 1.1], [0, 0.066, 0.1]).solid([0.34, 0.05, 0.3], [0, 0.066, -0.56]).solid([0.22, 0.05, 0.2], [0, 0.085, -0.8]).solid([0.24, 0.05, 0.22], [0, 0.066, 0.76]).solid([0.22, 0.045, 0.14], [0, 0.0225, 0.72]).solid([0.2, 0.03, 0.05], [0, 0.03, -0.5]).build();
}

function sledge(look: string): Group {
  const parts = new Parts();
  if (look === 'red') {
    const shell = shiny('#b8332c', 0.35, 0, 0.6);
    parts.add(new RoundedBoxGeometry(0.36, 0.014, 0.9, pieces(3, 1), 0.006), shell, [0, 0.05, 0.012]);
    for (const side of sides) parts.add(tube([[side * 0.17, 0.05, 0.45], [side * 0.18, 0.09, 0.42], [side * 0.19, 0.1, 0], [side * 0.18, 0.13, -0.38], [side * 0.12, 0.17, -0.455], [0, 0.18, -0.465]], 0.012, 40, 8), shell).add(new RoundedBoxGeometry(0.05, 0.05, 0.84, pieces(2, 1), 0.02), shell, [side * 0.1, 0.026, 0.02]).box([0.012, 0.06, 0.8], shell, [side * 0.182, 0.075, 0.02]);
    parts.add(plate([[-0.17, 0], [0.17, 0], [0.11, 0.15], [-0.11, 0.15]], 0.01, 0), shell, [0, 0.05, -0.43], [1.15, 0, 0]);
    parts.add(tube([[-0.1, 0.165, -0.45], [-0.06, 0.1, -0.36], [0.02, 0.066, -0.2], [0.09, 0.1, -0.34], [0.1, 0.165, -0.45]], 0.005, 30, 6), dull('#e0c04a', 0.9));
    return parts.solid([0.38, 0.1, 0.9], [0, 0.05, 0.01]).solid([0.24, 0.1, 0.06], [0, 0.13, -0.44]).build();
  }
  const ash = wood('pale');
  const iron = shiny('#6a6a66', 0.45, 0.7, 0.6);
  for (const side of sides) {
    const x = side * 0.16;
    const run: XYZ[] = [[x, 0.014, 0.465], [x, 0.012, 0.2], [x, 0.012, -0.2], [x, 0.03, -0.36], [x, 0.1, -0.455], [x, 0.175, -0.43], [x, 0.19, -0.37]];
    parts.add(tube(run, 0.0125, 50, 8), ash).add(tube(run.map(([a, b, c]) => [a, b - 0.0085, c]), 0.006, 50, 5), iron);
    for (const z of [0.34, 0.02, -0.26]) parts.add(strut([x, 0.014, z], [x * 0.9, 0.165, z], 0.011, 8), ash);
    plank(parts, [0.03, 0.018, 0.82], ash, [x * 0.9, 0.168, 0.05]);
  }
  for (const z of [0.34, 0.02, -0.26]) plank(parts, [0.33, 0.02, 0.03], ash, [0, 0.152, z]);
  for (let i = 0; i < 5; i++) plank(parts, [0.052, 0.012, 0.84], ash, [-0.13 + i * 0.065, 0.184, 0.04]);
  parts.add(strut([-0.17, 0.18, -0.4], [0.17, 0.18, -0.4], 0.012, 8), ash);
  parts.add(tube([[-0.15, 0.18, -0.4], [-0.1, 0.2, -0.28], [0.02, 0.196, -0.1], [0.12, 0.2, -0.25], [0.15, 0.18, -0.4]], 0.0055, 36, 6), dull('#a8352b', 0.95));
  return parts.solid([0.34, 0.03, 0.9], [0, 0.18, 0.0]).solid([0.03, 0.17, 0.84], [-0.16, 0.085, 0.04]).solid([0.03, 0.17, 0.84], [0.16, 0.085, 0.04]).build();
}

// Big things ------------------------------------------------------------------------------

/** With more clubs in it than anyone ever used. */
function golfBag(look: string): Group {
  const parts = new Parts();
  const plain = { tartan: '#8a3a2c', cream: '#d8ccac', navy: '#2c3a5a' }[look] ?? '#2c3a5a';
  const cloth = look === 'tartan' ? printed(picture('golf-tartan', 128, 128, (ctx) => {
    ctx.fillStyle = '#7a2a26', ctx.fillRect(0, 0, 128, 128);
    for (const [at, wide, colour] of [[10, 22, 'rgba(24,50,38,.72)'], [74, 22, 'rgba(24,50,38,.72)'], [46, 3, '#d8b84a'], [110, 3, 'rgba(236,228,204,.85)'], [52, 3, '#d8b84a']] as const) ctx.fillStyle = colour, ctx.fillRect(at, 0, wide, 128), ctx.fillRect(0, at, 128, wide);
  }), 0.9) : upholstery(plain);
  if (look === 'tartan') cloth.map!.wrapS = cloth.map!.wrapT = 1000;
  const trim = shiny(look === 'cream' ? '#6a4428' : '#26221f', 0.55, 0, 0.4);
  const metal = chrome();
  const body = new CylinderGeometry(0.115, 0.105, 0.72, pieces(28, 10), 1, true);
  const uv = body.getAttribute('uv');
  if (look === 'tartan') for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 5);
  const lean = 0.07;
  const at = (x: number, y: number, z: number): XYZ => [x, y * Math.cos(lean) + z * Math.sin(lean) * 0, z - y * Math.sin(lean) + 0.03];
  parts.add(look === 'tartan' ? body : inMetres(body, 'y'), cloth, at(0, 0.4, 0), [-lean, 0, 0]);
  for (const [y, r] of [[0.045, 0.111], [0.745, 0.121]] as const) parts.add(new CylinderGeometry(r, r, 0.05, pieces(28, 10)), trim, at(0, y, 0), [-lean, 0, 0]);
  parts.add(new CylinderGeometry(0.108, 0.108, 0.004, pieces(26, 9)), dull('#15110e', 1), at(0, 0.7715, 0), [-lean, 0, 0]);
  // A pocket for the balls, and the strap nobody's shoulder ever forgave.
  parts.add(new RoundedBoxGeometry(0.15, 0.26, 0.07, pieces(3, 1), 0.02), trim, at(0, 0.24, 0.125), [-lean, 0, 0]).add(new RoundedBoxGeometry(0.13, 0.15, 0.05, pieces(3, 1), 0.02), trim, at(0, 0.52, 0.125), [-lean, 0, 0]);
  for (const [y, wide] of [[0.345, 0.12], [0.582, 0.1]] as const) parts.box([wide, 0.004, 0.003], metal, at(0, y, 0.161), [-lean, 0, 0]);
  parts.add(tube([at(0.11, 0.72, 0), at(0.165, 0.6, 0.02), at(0.17, 0.42, 0.02), at(0.105, 0.28, 0)], 0.012, 26, 7), trim);
  const rng = makeRng(41);
  const grip = rubber();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * 0.065, Math.sin(a) * 0.065];
    const top = 0.96 + rng() * 0.12;
    const foot = at(x, 0.7, z);
    const head = at(x * 1.5, top, z * 1.5);
    parts.add(strut(foot, head, 0.0046, 7), i < 3 ? grip : metal);
    if (i < 3) {
      // Woods, with little hats on.
      const wool = upholstery(['#a8352b', '#d8ccac', '#31567e'][i]!);
      parts.add(inMetres(new SphereGeometry(0.04, pieces(16, 8), pieces(12, 6)), 'x'), wool, [head[0] + Math.cos(a) * 0.01, head[1] - 0.005, head[2] + Math.sin(a) * 0.01], [0, -a, 0.4]).ball([0.016, 0.016, 0.016], dull('#ece6d4', 1), [head[0] + Math.cos(a) * 0.01, head[1] + 0.036, head[2] + Math.sin(a) * 0.01], undefined, 9);
    } else parts.add(plate([[-0.006, 0], [0.05, -0.006], [0.062, 0.018], [0.05, 0.034], [-0.006, 0.014]], 0.009, 0.002), metal, [head[0], head[1] - 0.012, head[2]], [0.4, -a + 0.5, 0.1] as XYZ);
  }
  return parts.solid([0.26, 0.78, 0.3], [0, 0.39, 0.02]).solid([0.3, 0.02, 0.32], [0, 0.01, 0]).solid([0.2, 0.3, 0.2], [0, 0.93, -0.04]).build();
}

const BIKES: Readonly<Record<string, { readonly paint: string; readonly trim: string; readonly saddle: string; readonly name: string }>> = {
  racer: { paint: '#2f6f8a', trim: '#e0b83c', saddle: '#26221f', name: 'KESTREL' },
  shopper: { paint: '#8a3a44', trim: '#e6dcc4', saddle: '#6a4428', name: 'DORIS' },
  chopper: { paint: '#c8602c', trim: '#26262a', saddle: '#26262a', name: 'RUMBLE' },
};
/** Side on. It's on its stand. */
function bicycle(look: string): Group {
  const { paint, trim, saddle, name } = BIKES[look] ?? BIKES.racer!;
  const parts = new Parts();
  const frame = shiny(paint, 0.28, 0.1, 0.85);
  const metal = chrome();
  const tyre = rubber();
  const r = look === 'chopper' ? 0.27 : 0.32;
  const front = look === 'chopper' ? 0.22 : r;
  const [back, fore] = [-0.49, 0.49 + (r - front)];
  const wheel = (x: number, size: number) => {
    const fat = look === 'racer' ? 0.012 : 0.019;
    parts.add(new TorusGeometry(size - fat, fat, pieces(9, 5), pieces(46, 16)), tyre, [x, size, 0]).add(new TorusGeometry(size - fat * 2.2, 0.0075, pieces(6, 4), pieces(46, 16)), metal, [x, size, 0]).add(strut([x, size, -0.045], [x, size, 0.045], 0.016, 12), metal);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const b = a + (i % 2 ? 0.3 : -0.3);
      parts.add(strut([x + Math.cos(b) * 0.016, size + Math.sin(b) * 0.016, i % 4 < 2 ? 0.024 : -0.024], [x + Math.cos(a) * (size - fat * 2.4), size + Math.sin(a) * (size - fat * 2.4), 0], 0.0011, 3), metal);
    }
    if (look !== 'racer') parts.add(new TorusGeometry(size + 0.016, 0.02, 4, pieces(22, 9), 2.6), frame, [x, size, 0], [0, 0, x < 0 ? 0.75 : 0.2]);
  };
  wheel(back, r), wheel(fore, front);
  const low = look === 'shopper';
  const pedal: XYZ = [-0.06, 0.27, 0];
  const seat: XYZ = [-0.2, low ? 0.62 : 0.66, 0];
  const head: XYZ = [0.33, 0.72, 0];
  const under: XYZ = [0.36, 0.6, 0];
  const t = 0.0155;
  // Down from the steering, up to the saddle, and along to the back wheel, both sides of it.
  parts.add(strut(under, pedal, t, 12), frame).add(strut(pedal, seat, t, 12), frame).add(strut(under, [head[0] - 0.01, head[1] + 0.03, 0], t * 1.15, 12), frame);
  if (low) parts.add(tube([[under[0], under[1] + 0.06, 0], [0.16, 0.42, 0], [-0.02, 0.38, 0], [-0.11, 0.42, 0]], t * 0.85, 24, 10), frame);
  else parts.add(strut([head[0], head[1] - 0.01, 0], [seat[0], seat[1] - 0.03, 0], t, 12), frame);
  for (const side of sides) {
    parts.add(strut([pedal[0], pedal[1], side * 0.022], [back, r, side * 0.046], 0.0085, 8), frame).add(strut([seat[0], seat[1] - 0.06, side * 0.012], [back, r, side * 0.046], 0.0075, 8), frame);
    parts.add(tube([[under[0], under[1], side * 0.014], [under[0] + 0.035, under[1] - 0.05, side * 0.044], [under[0] + 0.07, front + 0.16, side * 0.046], [fore, front, side * 0.046]], 0.0095, 20, 8), look === 'chopper' ? metal : frame);
    // Cranks and pedals, one up and one down.
    const [cx, cy] = [pedal[0] + side * 0.13, pedal[1] + side * 0.085];
    parts.add(strut([pedal[0], pedal[1], side * 0.05], [cx, cy, side * 0.066], 0.008, 7), metal).add(new RoundedBoxGeometry(0.085, 0.02, 0.07, pieces(2, 1), 0.006), tyre, [cx, cy, side * 0.105]);
  }
  parts.add(new TorusGeometry(0.083, 0.005, 5, pieces(34, 12)), metal, [pedal[0], pedal[1], 0.045]).add(new CircleGeometry(0.05, pieces(20, 8)), metal, [pedal[0], pedal[1], 0.046]);
  for (const y of [0.084, -0.084]) parts.add(strut([pedal[0], pedal[1] + y, 0.045], [back, r + y * 0.4, 0.045], 0.0032, 4), dull('#3a3430', 0.6));
  parts.add(new TorusGeometry(0.033, 0.006, 5, pieces(18, 8)), metal, [back, r, 0.045]);
  const steer = head[1] + 0.06;
  const grip = look === 'racer' ? shiny(trim, 0.6, 0, 0.3) : tyre;
  if (look === 'racer') {
    parts.add(strut([head[0], head[1], 0], [head[0] + 0.05, steer + 0.04, 0], 0.011, 8), metal).add(strut([head[0] + 0.05, steer + 0.04, 0], [head[0] + 0.1, steer + 0.045, 0], 0.0105, 8), metal);
    for (const side of sides) parts.add(tube([[head[0] + 0.1, steer + 0.045, 0], [head[0] + 0.1, steer + 0.05, side * 0.16], [head[0] + 0.15, steer + 0.045, side * 0.205], [head[0] + 0.19, steer - 0.03, side * 0.205], [head[0] + 0.13, steer - 0.085, side * 0.205], [head[0] + 0.05, steer - 0.08, side * 0.205]], 0.0125, 34, 9), grip).add(strut([head[0] + 0.19, steer + 0.03, side * 0.205], [head[0] + 0.2, steer - 0.07, side * 0.195], 0.005, 6), metal);
  } else {
    const top = look === 'chopper' ? 1.005 : 0.94;
    parts.add(strut([head[0], head[1], 0], [head[0] - 0.01, steer + 0.02, 0], 0.011, 8), metal);
    for (const side of sides) parts.add(tube(look === 'chopper' ? [[head[0] - 0.01, steer + 0.01, 0], [head[0], steer + 0.03, side * 0.09], [head[0] - 0.01, top - 0.06, side * 0.16], [head[0] - 0.03, top, side * 0.2], [head[0] - 0.16, top - 0.02, side * 0.235]] : [[head[0] - 0.01, steer + 0.02, 0], [head[0] + 0.03, steer + 0.05, side * 0.08], [head[0] + 0.01, top, side * 0.19], [head[0] - 0.13, top - 0.005, side * 0.24]], 0.0105, 30, 9), metal).add(strut([head[0] - 0.09, top - 0.008, side * (look === 'chopper' ? 0.215 : 0.225)], [head[0] - 0.19, top - 0.022, side * 0.243], 0.0155, 10), grip);
  }
  if (look === 'shopper') {
    const cane = wood('pale');
    const [x, y] = [head[0] + 0.19, 0.74];
    for (let i = 0; i < 6; i++) {
      const [wide, deep, up] = [0.13 + i * 0.006, 0.085 + i * 0.004, y + i * 0.042];
      const ring: XYZ[] = Array.from({ length: 16 }, (_, k) => [x + Math.cos((k / 16) * Math.PI * 2) * deep, up, Math.sin((k / 16) * Math.PI * 2) * wide]);
      parts.add(tube(ring, i === 5 ? 0.009 : 0.0055, 40, 5, true), cane);
    }
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; parts.add(strut([x + Math.cos(a) * 0.085, y, Math.sin(a) * 0.13], [x + Math.cos(a) * 0.105, y + 0.21, Math.sin(a) * 0.16], 0.004, 4), cane); }
    parts.add(new CylinderGeometry(0.084, 0.084, 0.008, pieces(20, 8)), cane, [x, y, 0]);
    for (const side of sides) parts.add(strut([x - 0.05, y, side * 0.08], [fore, front, side * 0.052], 0.004, 5), metal);
    for (const [dx, wide] of [[-0.06, 0.13], [0.0, 0.15], [0.06, 0.15], [0.12, 0.13]] as const) parts.box([0.012, 0.008, wide], metal, [back - 0.06 + dx, r * 2 + 0.06, 0]);
    for (const side of sides) parts.add(strut([back - 0.14, r * 2 + 0.06, side * 0.06], [back + 0.09, r * 2 + 0.06, side * 0.06], 0.005, 5), metal).add(strut([back - 0.05, r * 2 + 0.06, side * 0.06], [back, r, side * 0.05], 0.004, 5), metal);
  }
  const cover = shiny(saddle, 0.55, 0, 0.4);
  if (look === 'chopper') {
    parts.add(tube([[-0.02, 0.7, 0], [-0.22, 0.705, 0], [-0.42, 0.735, 0], [-0.52, 0.86, 0]], 0.042, 26, 9), cover);
    for (const side of sides) parts.add(strut([back + 0.01, r, side * 0.05], [-0.51, 0.97, side * 0.05], 0.007, 7), metal);
    parts.add(strut([-0.51, 0.97, -0.05], [-0.51, 0.97, 0.05], 0.007, 7), metal).add(strut([seat[0], seat[1] - 0.05, 0], [seat[0], 0.69, 0], 0.012, 8), metal);
  } else {
    const high = low ? 0.83 : 0.88;
    parts.add(strut([seat[0] + 0.004, seat[1] - 0.03, 0], [seat[0] - 0.02, high - 0.03, 0], 0.0125, 10), metal);
    parts.ball([0.1, 0.026, look === 'racer' ? 0.05 : 0.078], cover, [seat[0] - 0.05, high, 0], [0, 0, -0.03], 20).ball([0.1, 0.018, 0.021], cover, [seat[0] + 0.045, high - 0.004, 0], undefined, 14);
  }
  // Its name, down the long tube.
  const badge = picture(`bicycle-${look}`, 128, 16, (ctx) => {
    ctx.fillStyle = paint, ctx.fillRect(0, 0, 128, 16);
    say(ctx, name, 64, 8.5, 13, trim, { font: SANS, wide: 120 });
  });
  const slant = Math.atan2(under[1] - pedal[1], under[0] - pedal[0]);
  parts.add(new PlaneGeometry(0.2, 0.024), printed(badge, 0.3), [(under[0] + pedal[0]) / 2, (under[1] + pedal[1]) / 2, t + 0.0008], [0, 0, slant]);
  parts.add(strut([pedal[0] - 0.05, pedal[1] - 0.01, -0.03], [pedal[0] - 0.12, 0.008, -0.17], 0.008, 7), metal);
  // More of a footprint than it looks, or a breath of wind would have it over.
  return parts.solid([0.5, 0.02, 0.44], [-0.05, 0.01, 0]).solid([0.62, 0.62, 0.07], [back, 0.32, 0]).solid([0.58, 0.58, 0.07], [fore, 0.3, 0]).solid([0.72, 0.5, 0.06], [0.02, 0.5, 0]).solid([0.24, 0.07, 0.12], [-0.26, 0.86, 0]).solid([0.16, 0.16, 0.46], [0.34, 0.9, 0]).build();
}

/** With a row of numbers on it that never went up much. */
function exerciseBike(look: string): Group {
  const parts = new Parts();
  const frame = shiny(look === 'black' ? '#2a2b2e' : '#d6cdb6', 0.4, 0.1, 0.6);
  const metal = chrome();
  const black = rubber('#232224');
  for (const x of [-0.4, 0.38]) {
    parts.add(strut([x, 0.03, -0.235], [x, 0.03, 0.235], 0.022, 12), frame);
    for (const side of sides) parts.ball([0.03, 0.03, 0.02], black, [x, 0.03, side * 0.235], undefined, 10);
  }
  parts.add(new RoundedBoxGeometry(0.8, 0.05, 0.05, pieces(2, 1), 0.015), frame, [-0.01, 0.065, 0]);
  // The flywheel, in its case.
  parts.add(new CylinderGeometry(0.21, 0.21, 0.075, pieces(36, 14)), frame, [0.19, 0.33, 0], FACE).add(new TorusGeometry(0.21, 0.012, 6, pieces(36, 14)), metal, [0.19, 0.33, 0.036]).add(new TorusGeometry(0.21, 0.012, 6, pieces(36, 14)), metal, [0.19, 0.33, -0.036]);
  parts.add(new CircleGeometry(0.085, pieces(24, 10)), shiny(look === 'black' ? '#a8352b' : '#b8702c', 0.35, 0, 0.6), [0.19, 0.33, 0.0385]).add(new CircleGeometry(0.085, pieces(24, 10)), shiny(look === 'black' ? '#a8352b' : '#b8702c', 0.35, 0, 0.6), [0.19, 0.33, -0.0385], [0, Math.PI, 0]);
  parts.add(strut([-0.14, 0.07, 0], [-0.24, 0.72, 0], 0.024, 12), frame).add(strut([-0.235, 0.66, 0], [-0.25, 0.8, 0], 0.014, 10), metal);
  parts.ball([0.115, 0.034, 0.105], black, [-0.285, 0.83, 0], undefined, 20).ball([0.1, 0.024, 0.034], black, [-0.18, 0.826, 0], undefined, 14);
  parts.add(strut([0.28, 0.5, 0], [0.36, 1.0, 0], 0.022, 12), frame);
  for (const side of sides) {
    parts.add(tube([[0.36, 0.98, 0], [0.34, 1.0, side * 0.12], [0.22, 1.03, side * 0.21], [0.1, 1.045, side * 0.215]], 0.013, 26, 9), metal).add(strut([0.19, 1.034, side * 0.213], [0.08, 1.047, side * 0.215], 0.018, 10), black);
    const [cx, cy] = [0.0 + side * 0.1, 0.31 + side * 0.11];
    parts.add(strut([0, 0.31, side * 0.05], [cx, cy, side * 0.068], 0.01, 7), metal).add(new RoundedBoxGeometry(0.1, 0.022, 0.085, pieces(2, 1), 0.006), black, [cx, cy, side * 0.115]);
  }
  parts.add(new RoundedBoxGeometry(0.18, 0.12, 0.05, pieces(2, 1), 0.02), frame, [0.05, 0.31, 0]);
  const dial = picture('exercise-dial', 128, 96, (ctx) => {
    ctx.fillStyle = '#1c1c20', ctx.fillRect(0, 0, 128, 96);
    disc(ctx, '#ece6d4', 64, 54, 40);
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.85 + i * 0.1625); stroke(ctx, '#26262a', i % 2 ? 1.5 : 3, [[64 + Math.cos(a) * 30, 54 + Math.sin(a) * 30], [64 + Math.cos(a) * 37, 54 + Math.sin(a) * 37]]); }
    stroke(ctx, '#b8352c', 3, [[64, 54], [38, 62]]), disc(ctx, '#26262a', 64, 54, 4);
    say(ctx, 'KM', 64, 72, 9, '#26262a', { font: SANS }), ctx.fillStyle = '#26262a', ctx.fillRect(46, 78, 36, 11), say(ctx, '0 0 0 4', 64, 84, 9, '#ece6d4', { font: SANS });
  });
  parts.add(new RoundedBoxGeometry(0.05, 0.12, 0.16, pieces(2, 1), 0.014), black, [0.38, 1.08, 0], [0, 0, -0.5]).add(new PlaneGeometry(0.14, 0.105), printed(dial, 0.3), [0.3555, 1.0933, 0], [0, -Math.PI / 2, 0.5] as XYZ);
  return parts.solid([0.84, 0.09, 0.1], [0, 0.045, 0]).solid([0.05, 0.05, 0.48], [-0.4, 0.03, 0]).solid([0.05, 0.05, 0.48], [0.38, 0.03, 0]).solid([0.44, 0.44, 0.26], [0.16, 0.32, 0]).solid([0.24, 0.08, 0.2], [-0.27, 0.82, 0]).solid([0.07, 0.8, 0.07], [-0.2, 0.42, 0]).solid([0.3, 0.14, 0.44], [0.24, 1.05, 0]).solid([0.08, 0.5, 0.08], [0.33, 0.76, 0]).build();
}

/** On a spring, with a base full of sand. It always comes back. */
function punchbag(look: string): Group {
  const parts = new Parts();
  const skin = Object.assign(shiny('#ffffff', 0.45, 0, 0.5), {
    map: picture(`punchbag-${look}`, 256, 192, (ctx) => {
      ctx.fillStyle = look === 'face' ? '#c9a184' : '#8f2a26', ctx.fillRect(0, 0, 256, 192);
      for (const y of [6, 186]) ctx.fillStyle = '#2a2220', ctx.fillRect(0, y - 6, 256, 12);
      if (look !== 'face') {
        for (let i = 0, rng = makeRng(3); i < 60; i++) disc(ctx, `rgba(40,10,8,${rng() * 0.16})`, rng() * 256, 40 + rng() * 100, 3 + rng() * 12, 2 + rng() * 6);
        for (const x of [64, 192]) say(ctx, 'THUD', x, 50, 26, '#e8dcc0', { slant: true });
        return;
      }
      // Drawn on by somebody who had a boss.
      ctx.lineCap = 'round';
      for (const side of sides) disc(ctx, '#f4f0e4', 64 + side * 17, 66, 11, 8), disc(ctx, '#26221f', 64 + side * 17, 67, 4), stroke(ctx, '#3a2a20', 4, [[64 + side * 30, 50 - 2], [64 + side * 8, 56]]);
      stroke(ctx, '#7a5a44', 3, [[64, 66], [58, 84], [68, 86]]), stroke(ctx, '#3a2a20', 4, [[44, 106], [56, 99], [74, 99], [86, 107]]);
      stroke(ctx, '#3a2a20', 7, [[48, 93], [64, 89], [80, 93]]), stroke(ctx, '#3a2a20', 3, [[34, 30], [94, 28]]), stroke(ctx, '#3a2a20', 3, [[38, 24], [90, 22]]);
      fill(ctx, '#31436a', [[58, 134], [70, 134], [76, 180], [64, 188], [52, 180]]), fill(ctx, '#31436a', [[56, 126], [72, 126], [68, 136], [60, 136]]);
      for (const side of sides) fill(ctx, '#efe9da', [[64, 128], [64 + side * 34, 120], [64 + side * 20, 142]]);
    }),
  });
  const bag = new CylinderGeometry(0.17, 0.165, 0.94, pieces(32, 12), 1, true);
  bag.rotateY(-Math.PI / 2 - 0.0);
  parts.add(bag, skin, [0, 1.17, 0]).ball([0.17, 0.06, 0.17], shiny('#2a2220', 0.5, 0, 0.4), [0, 1.64, 0], undefined, 24).ball([0.165, 0.045, 0.165], shiny('#2a2220', 0.5, 0, 0.4), [0, 0.7, 0], undefined, 24);
  const metal = chrome();
  const coil: XYZ[] = Array.from({ length: 60 }, (_, i) => [Math.cos(i * 0.62) * 0.048, 0.36 + (i / 59) * 0.26, Math.sin(i * 0.62) * 0.048]);
  parts.add(tube(coil, 0.0085, 130, 6), metal).rod(0.03, 0.4, dull('#26262a', 0.7), [0, 0.5, 0], undefined, 12);
  parts.turned([[0, 0], [0.27, 0.0], [0.28, 0.02], [0.275, 0.1], [0.22, 0.22], [0.1, 0.33], [0.07, 0.36], [0, 0.362]], shiny('#232326', 0.55, 0, 0.35), [0, 0, 0]);
  parts.rod(0.022, 0.012, shiny('#a8352b', 0.4, 0, 0.5), [0.17, 0.262, 0.0], [0, 0, -0.9], 12);
  return parts.solid([0.5, 0.2, 0.5], [0, 0.1, 0]).solid([0.34, 0.4, 0.34], [0, 0.4, 0]).solid([0.32, 1.0, 0.32], [0, 1.18, 0]).build();
}

/** Two sides of eleven, on sticks. Long way across, with the handles front and back. */
function tableFootball(look: string): Group {
  const parts = new Parts();
  const [w, d, top, floor] = [1.3, 0.72, 0.9, 0.74];
  const side_ = wood(look === 'stripes' ? 'painted' : 'mahogany');
  const grass = picture('football-pitch', 256, 144, (ctx) => {
    for (let i = 0; i < 8; i++) ctx.fillStyle = i % 2 ? '#3f7a45' : '#47854c', ctx.fillRect(i * 32, 0, 32, 144);
    ctx.strokeStyle = 'rgba(240,238,224,.85)', ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, 244, 132), ctx.beginPath(), ctx.moveTo(128, 6), ctx.lineTo(128, 138), ctx.stroke(), ctx.beginPath(), ctx.arc(128, 72, 22, 0, 7), ctx.stroke();
    for (const x of [6, 208]) ctx.strokeRect(x, 34, 42, 76);
  });
  parts.add(new PlaneGeometry(w - 0.06, d - 0.06), printed(grass, 0.5), [0, floor + 0.0125, 0], [-Math.PI / 2, 0, 0]);
  plank(parts, [w - 0.02, 0.024, d - 0.02], side_, [0, floor, 0]);
  for (const s of sides) {
    plank(parts, [w, 0.22, 0.026], side_, [0, top - 0.11, s * (d / 2 - 0.013)]);
    // A goal cut in each end.
    for (const k of sides) plank(parts, [0.026, 0.22, d / 2 - 0.11], side_, [s * (w / 2 - 0.013), top - 0.11, k * (d / 4 + 0.04)]);
    plank(parts, [0.026, 0.05, 0.24], side_, [s * (w / 2 - 0.013), top - 0.025, 0]);
    plank(parts, [0.026, 0.06, 0.24], side_, [s * (w / 2 - 0.013), top - 0.19, 0]);
    parts.box([0.004, 0.13, 0.22], dull('#14120f', 1), [s * (w / 2 - 0.004), top - 0.105, 0]);
    for (const k of sides) {
      plank(parts, [0.07, floor - 0.01, 0.07], side_, [s * (w / 2 - 0.1), floor / 2 + 0.005, k * (d / 2 - 0.07)]);
      parts.rod(0.036, 0.016, rubber(), [s * (w / 2 - 0.1), 0.008, k * (d / 2 - 0.07)], undefined, 14);
    }
    plank(parts, [0.04, 0.05, d - 0.2], side_, [s * (w / 2 - 0.1), 0.2, 0]);
    // Beads along the end, for the score.
    parts.add(strut([s * (w / 2 - 0.012), top + 0.016, -0.14], [s * (w / 2 - 0.012), top + 0.016, 0.14], 0.0022, 5), chrome());
    for (let i = 0; i < 8; i++) parts.add(new CylinderGeometry(0.0085, 0.0085, 0.013, pieces(10, 6)), shiny(s < 0 ? '#b0362e' : '#31567e', 0.35, 0, 0.5), [s * (w / 2 - 0.012), top + 0.016, (i < (s < 0 ? 3 : 5) ? -0.13 : 0.03) + i * 0.0138], FACE);
  }
  plank(parts, [w - 0.242, 0.05, 0.03], side_, [0, 0.2, 0]);
  const metal = chrome();
  const grip = rubber('#26221f');
  const kits = look === 'stripes' ? (['#e0b83c', '#6a4a8a'] as const) : (['#b0362e', '#31567e'] as const);
  const rods: readonly (readonly [x: number, team: 0 | 1, men: number])[] = [[-0.525, 0, 1], [-0.375, 0, 2], [-0.225, 1, 3], [-0.075, 0, 5], [0.075, 1, 5], [0.225, 0, 3], [0.375, 1, 2], [0.525, 1, 1]];
  const y = top - 0.075;
  rods.forEach(([x, team, men], i) => {
    const way = team ? -1 : 1;
    const slide = [0.02, -0.03, 0.03, 0, -0.02, 0.025, 0, -0.025][i]!;
    parts.add(strut([x, y, -d / 2 - 0.09 + slide], [x, y, d / 2 + 0.09 + slide], 0.0068, 8), metal);
    parts.add(strut([x, y, way * (d / 2 + 0.055) + slide], [x, y, way * (d / 2 + 0.135) + slide * 0.2], 0.0155, 12), grip);
    for (const s of sides) parts.add(new CylinderGeometry(0.014, 0.014, 0.008, pieces(12, 6)), rubber(), [x, y, s * (d / 2 + 0.004)], FACE);
    const shirt = shiny(kits[team]!, 0.4, 0, 0.5);
    const legs = shiny(team ? '#e8e2d0' : '#26262a', 0.45, 0, 0.4);
    const face = shiny('#c79a78', 0.5, 0, 0.35);
    const lean = [0.25, 0, -0.35, 0.1, 0, 0.5, -0.1, 0.2][i]!;
    for (let m = 0; m < men; m++) {
      const z = (m - (men - 1) / 2) * (men === 5 ? 0.115 : men === 1 ? 0 : 0.18) + slide;
      const at = (up: number): XYZ => [x + Math.sin(lean) * up, y + Math.cos(lean) * up, z];
      const turn: XYZ = [0, 0, -lean];
      parts.add(new RoundedBoxGeometry(0.019, 0.045, 0.034, pieces(2, 1), 0.006), shirt, at(0.002), turn).ball([0.0115, 0.0125, 0.0105], face, at(0.037), turn, 12).add(new RoundedBoxGeometry(0.016, 0.045, 0.024, 1, 0.004), legs, at(-0.038), turn).add(new RoundedBoxGeometry(0.026, 0.012, 0.022, 1, 0.003), dull('#1c1a1a', 0.7), at(-0.0625), turn);
      if (look === 'stripes') for (const k of [-1, 0, 1]) parts.add(new RoundedBoxGeometry(0.0196, team ? 0.006 : 0.044, team ? 0.0062 : 0.0052, 1, 0.001), shiny(team ? '#e8e2d0' : '#26262a', 0.45, 0, 0.4), at(team ? 0.002 + k * 0.012 : 0.002), turn);
    }
  });
  parts.ball([0.0165, 0.0165, 0.0165], dull('#ece6d4', 0.5), [0.14, floor + 0.029, 0.11], undefined, 14);
  return parts.solid([w, 0.03, d], [0, floor, 0]).solid([w, 0.19, 0.03], [0, top - 0.095, d / 2 - 0.013]).solid([w, 0.19, 0.03], [0, top - 0.095, -d / 2 + 0.013]).solid([0.03, 0.19, d], [w / 2 - 0.013, top - 0.095, 0]).solid([0.03, 0.19, d], [-w / 2 + 0.013, top - 0.095, 0])
    .solid([1.12, 0.05, 0.96], [0, y, 0]).solid([0.08, floor, d - 0.06], [-w / 2 + 0.1, floor / 2, 0]).solid([0.08, floor, d - 0.06], [w / 2 - 0.1, floor / 2, 0]).build();
}

export const SPORT_MODELS = { ball, racket, roundersBat, boxingGloves, dumbbell, rollerSkates, trophy, skateboard, surfboard, sledge, golfBag, bicycle, exerciseBike, punchbag, tableFootball };
