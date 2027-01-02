/**
 * What makes a house somewhere you could live: things for the bathroom and the bed, smokes, films, books to learn from,
 * instruments, and everything that holds water. Every brand, title and label is made up. Metres.
 */
import { type BufferAttribute, type BufferGeometry, CylinderGeometry, DoubleSide, type Group, type Mesh, MeshStandardMaterial as Standard, type MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { lying, picture } from './ornaments';
import { speckle, type Ctx } from './paint';
import { plank, wood } from './surfaces';
import { water } from './water';

const FLAT: XYZ = [-Math.PI / 2, 0, 0];
const FACE: XYZ = [Math.PI / 2, 0, 0];
const SERIF = 'Georgia, serif';
const SANS = 'Helvetica, Arial, sans-serif';

const say = (ctx: Ctx, words: string, x: number, y: number, size: number, colour: string, font = SANS, wide?: number) => {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px ${font}`;
  ctx.fillText(words, x, y, wide);
};
const printed = (map: ReturnType<typeof picture>, roughness = 0.5) => new Standard({ map, roughness });

// In the bathroom ---------------------------------------------------------------------

const BRISTLE: Record<string, string> = { red: '#a8352b', blue: '#37618f', green: '#4f8055', yellow: '#c99a2e' };
/** On its back, bristles up. */
function toothbrush(look: string): Group {
  const handle = shiny(BRISTLE[look] ?? BRISTLE.red!, 0.25, 0, 0.6);
  const parts = new Parts();
  parts.add(plate([[-0.0042, 0.088], [0.0042, 0.088], [0.0058, 0.06], [0.0062, 0.02], [0.0034, -0.03], [0.0032, -0.05], [0.0056, -0.06], [0.0056, -0.084], [0.0036, -0.0895], [-0.0036, -0.0895], [-0.0056, -0.084], [-0.0056, -0.06], [-0.0032, -0.05], [-0.0034, -0.03], [-0.0062, 0.02], [-0.0058, 0.06]], 0.0042, 0.0009), handle, [0, 0.001, 0]);
  const white = dull('#d9d5c6', 0.9);
  const tip = dull(BRISTLE[look] ?? BRISTLE.red!, 0.9);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 3; col++) {
      // Well used, so it's splayed a bit.
      const lean = (col - 1) * 0.16;
      parts.add(new CylinderGeometry(0.0017, 0.0013, 0.0092, pieces(7, 4)), row % 4 === 1 || row % 4 === 2 ? tip : white, [(col - 1) * 0.0034 + lean * 0.004, 0.0098, -0.0865 + row * 0.0036], [0, 0, -lean]);
    }
  }
  return parts.build();
}

/** Squeezed from the middle. */
function toothpaste(look: string): Group {
  const green = look === 'mint';
  const [ground, ink] = green ? ['#dbe1d6', '#3c7a5c'] : ['#e2d9d2', '#a9413a'];
  const map = picture(`toothpaste-${look}`, 256, 512, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, 256, 74);
    ctx.fillRect(0, 372, 256, 20);
    ctx.fillRect(0, 404, 256, 8);
    ctx.save();
    ctx.translate(132, 226);
    ctx.rotate(-Math.PI / 2);
    say(ctx, green ? 'GLEEM & CO' : 'PELL’S', 0, -24, 56, ink, SERIF, 250);
    say(ctx, green ? 'FRESH MINT' : 'CLOVE', 0, 34, 26, ink, SANS, 240);
    ctx.restore();
    speckle(ctx, makeRng(41), 1400, 0.06);
  });
  const parts = new Parts();
  // Flat at one end and round at the other, with a dent in it.
  const tubeOf = new CylinderGeometry(1, 1, 0.128, pieces(28, 9), pieces(14, 5), true);
  tubeOf.rotateX(Math.PI / 2);
  const at = tubeOf.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const t = at.getZ(i) / 0.128 + 0.5;
    const dent = 1 - 0.34 * Math.exp(-(((t - 0.45) / 0.16) ** 2)) * (at.getY(i) > 0 ? 1 : 0);
    const thick = 0.0018 + 0.0148 * Math.min(1, Math.max(t, 0) * 1.35) ** 0.75;
    at.setXYZ(i, at.getX(i) * (0.0245 - 0.0075 * t * t), 0.0172 + at.getY(i) * thick * dent, at.getZ(i) - 0.01);
  }
  tubeOf.computeVertexNormals();
  const skin = printed(map, 0.35);
  skin.side = DoubleSide;
  parts.add(tubeOf, skin);
  parts.box([0.05, 0.0034, 0.008], dull(ground, 0.5), [0, 0.0172, -0.0745]);
  const cap = shiny(ink, 0.35, 0, 0.5);
  parts.add(new CylinderGeometry(0.0095, 0.0172, 0.008, pieces(26, 9)), dull(ground, 0.5), [0, 0.0172, 0.058], FACE);
  parts.add(new CylinderGeometry(0.0098, 0.0108, 0.021, pieces(18, 8)), cap, [0, 0.0172, 0.0725], FACE);
  return parts.build();
}

const SOAPS: Record<string, { bar: string; words: string }> = {
  lavender: { bar: '#a79bb4', words: 'LAVENDER' },
  tar: { bar: '#b0672c', words: 'COAL TAR' },
  plain: { bar: '#d9d3bd', words: 'HART & SON' },
};
function soap(look: string): Group {
  const { bar, words } = SOAPS[look] ?? SOAPS.plain!;
  const shape = new RoundedBoxGeometry(0.058, 0.024, 0.086, pieces(6, 2), 0.011);
  const wax = shiny(bar, 0.42, 0, 0.3);
  const stamp = picture(`soap-${look}`, 256, 128, (ctx) => {
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(40,26,14,0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(128, 64, 112, 48, 0, 0, 7);
    ctx.stroke();
    say(ctx, words, 128, 66, 30, 'rgba(40,26,14,0.36)', SERIF, 180);
  });
  const parts = new Parts();
  parts.add(shape, wax, [0, 0.012, 0]);
  const top = new PlaneGeometry(0.062, 0.034);
  top.rotateZ(Math.PI / 2);
  parts.add(top, printed(stamp, 0.42), [0, 0.0242, 0], FLAT);
  return parts.build();
}

/** A mat with a pattern worked into it, and a bound edge. */
function mat(size: readonly [number, number], thick: number, key: string, draw: (ctx: Ctx, wide: number, tall: number) => void, edge: string): Group {
  const [w, l] = size;
  const [wide, tall] = [Math.round(w * 760), Math.round(l * 760)];
  const face = new PlaneGeometry(w - 0.012, l - 0.012, pieces(20, 4), pieces(14, 4));
  face.rotateX(-Math.PI / 2);
  const at = face.getAttribute('position');
  const rng = makeRng(key.length * 37);
  const [a, b] = [rng() * 6, rng() * 6];
  for (let i = 0; i < at.count; i++) at.setY(i, Math.sin(at.getX(i) * 9 + a) * Math.sin(at.getZ(i) * 11 + b) * thick * 0.06);
  face.computeVertexNormals();
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(w, thick * 0.84, l, pieces(3, 1), thick * 0.4), dull(edge, 1), [0, thick * 0.42, 0]);
  parts.add(face, printed(picture(key, wide, tall, (ctx) => draw(ctx, wide, tall)), 1), [0, thick * 0.92, 0]);
  return parts.build();
}

function doormat(look: string): Group {
  return mat([0.62, 0.38], 0.022, `doormat-${look}`, (ctx, wide, tall) => {
    const rng = makeRng(look === 'boots' ? 5 : 3);
    ctx.fillStyle = '#7c5b36';
    ctx.fillRect(0, 0, wide, tall);
    for (let i = 0; i < 15000; i++) {
      ctx.fillStyle = rng() < 0.5 ? `rgba(48,30,14,${rng() * 0.42})` : `rgba(190,148,96,${rng() * 0.4})`;
      ctx.fillRect(rng() * wide, rng() * tall, 1.5, 5 + rng() * 4);
    }
    ctx.globalAlpha = 0.82;
    if (look === 'boots') {
      ctx.strokeStyle = '#2a211a';
      ctx.lineWidth = 9;
      ctx.strokeRect(24, 24, wide - 48, tall - 48);
      say(ctx, 'WIPE YOUR', wide / 2, tall * 0.38, 62, '#2a211a', SERIF);
      say(ctx, 'BOOTS', wide / 2, tall * 0.66, 78, '#2a211a', SERIF);
    } else {
      ctx.fillStyle = '#31493a';
      for (const x of [26, wide - 50]) ctx.fillRect(x, 0, 24, tall);
      for (const x of [62, wide - 72]) ctx.fillRect(x, 0, 9, tall);
    }
    ctx.globalAlpha = 1;
    speckle(ctx, rng, 5000, 0.3);
  }, '#3a2c1f');
}

function bathMat(look: string): Group {
  const ground = look === 'pink' ? '#b98d88' : '#7d95a0';
  return mat([0.72, 0.46], 0.02, `bath-mat-${look}`, (ctx, wide, tall) => {
    const rng = makeRng(83);
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, wide, tall);
    // Tufts, in rows that wander.
    for (let y = 0; y < tall; y += 9) {
      for (let x = (y % 18) / 2; x < wide; x += 9) {
        const light = Math.sin(y * 0.11 + Math.sin(x * 0.03) * 2) * 0.16;
        ctx.fillStyle = `rgba(${light > 0 ? '255,248,236' : '30,24,24'},${Math.abs(light) + rng() * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(x + rng() * 3, y + rng() * 3, 5.4, 4.2, rng(), 0, 7);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255,248,236,0.3)';
    ctx.lineWidth = 12;
    ctx.strokeRect(38, 38, wide - 76, tall - 76);
  }, ground);
}

// In bed ------------------------------------------------------------------------------

function pillow(look: string): Group {
  const shape = new SphereGeometry(1, pieces(44, 14), pieces(28, 9));
  const p = shape.getAttribute('position');
  const plump = (v: number, by: number) => Math.sign(v) * Math.abs(v) ** by;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const ruck = 1 + 0.05 * Math.sin(x * 7 + z * 4) * Math.cos(z * 9 - x * 3);
    p.setXYZ(i, plump(x, 0.5) * 0.25, 0.062 + y * 0.062 * ruck * (y > 0 ? 1 : 0.92), plump(z, 0.5) * 0.165);
  }
  shape.computeVertexNormals();
  const uv = shape.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.5 + 0.5, p.getZ(i) / 0.33 + 0.5);
  const map = picture(`pillow-${look}`, 384, 256, (ctx) => {
    const rng = makeRng(61);
    ctx.fillStyle = look === 'stripe' ? '#cfcabc' : look === 'rose' ? '#cdb9ae' : '#d5d1c5';
    ctx.fillRect(0, 0, 384, 256);
    if (look === 'stripe') {
      for (let x = 6; x < 384; x += 24) {
        ctx.fillStyle = '#6d8296';
        ctx.fillRect(x, 0, 6, 256);
        ctx.fillRect(x + 9, 0, 2, 256);
      }
    } else if (look === 'rose') {
      for (let i = 0; i < 40; i++) {
        const [x, y] = [(i % 8) * 50 + (Math.floor(i / 8) % 2) * 25 + 12, Math.floor(i / 8) * 52 + 24];
        ctx.fillStyle = '#9c5c5c';
        for (let k = 0; k < 5; k++) ctx.beginPath(), ctx.ellipse(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 4.6, 4.6, 0, 0, 7), ctx.fill();
        ctx.fillStyle = '#66774f';
        ctx.fillRect(x + 8, y + 7, 7, 3);
      }
    }
    speckle(ctx, rng, 3000, 0.07);
  });
  const parts = new Parts();
  parts.add(shape, printed(map, 0.97));
  return parts.build();
}

// Smoking -----------------------------------------------------------------------------

const PACKETS: Record<string, { ground: string; band: string; ink: string; name: string; under: string }> = {
  kestrel: { ground: '#c9bd9c', band: '#7c2f26', ink: '#7c2f26', name: 'KESTREL', under: 'PLAIN' },
  harbour: { ground: '#2f4864', band: '#c8b88a', ink: '#d9cda4', name: 'OLD HARBOUR', under: 'NAVY CUT' },
  vesper: { ground: '#e0dccf', band: '#55705c', ink: '#3d5344', name: 'VESPER', under: 'MENTHOL' },
};
function cigarettes(look: string): Group {
  const { ground, band, ink, name, under } = PACKETS[look] ?? PACKETS.kestrel!;
  const front = picture(`cigarettes-${look}`, 224, 350, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 224, 350);
    ctx.fillStyle = band;
    ctx.fillRect(0, 112, 224, 6);
    if (look === 'kestrel') {
      // A bird with its wings out.
      ctx.beginPath();
      ctx.moveTo(112, 196);
      ctx.quadraticCurveTo(60, 150, 30, 176);
      ctx.quadraticCurveTo(70, 180, 100, 222);
      ctx.lineTo(112, 262);
      ctx.lineTo(124, 222);
      ctx.quadraticCurveTo(154, 180, 194, 176);
      ctx.quadraticCurveTo(164, 150, 112, 196);
      ctx.fill();
    } else if (look === 'harbour') {
      ctx.beginPath();
      ctx.arc(112, 212, 48, 0, 7);
      ctx.fill();
      ctx.fillStyle = ground;
      ctx.beginPath();
      ctx.moveTo(108, 172);
      ctx.lineTo(108, 232);
      ctx.lineTo(74, 232);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(114, 186);
      ctx.lineTo(114, 232);
      ctx.lineTo(144, 232);
      ctx.fill();
      ctx.fillRect(72, 237, 80, 7);
    } else {
      ctx.beginPath();
      ctx.moveTo(112, 160);
      ctx.lineTo(124, 200);
      ctx.lineTo(164, 212);
      ctx.lineTo(124, 224);
      ctx.lineTo(112, 264);
      ctx.lineTo(100, 224);
      ctx.lineTo(60, 212);
      ctx.lineTo(100, 200);
      ctx.fill();
    }
    say(ctx, name, 112, 62, 36, ink, SERIF, 196);
    say(ctx, under, 112, 300, 18, ink, SANS, 180);
    speckle(ctx, makeRng(name.length), 1100, 0.1);
  });
  const parts = new Parts();
  const card = dull(ground, 0.62);
  parts.add(new RoundedBoxGeometry(0.056, 0.0225, 0.088, 1, 0.0012), card, [0, 0.01125, 0]);
  parts.add(new PlaneGeometry(0.0545, 0.0865), printed(front, 0.4), [0, 0.0227, 0], FLAT);
  // Where the lid lifts, with a bit of silver paper showing.
  parts.box([0.0566, 0.0231, 0.0006], dull('#2b211a', 0.9), [0, 0.0113, -0.0155]);
  parts.box([0.05, 0.002, 0.003], shiny('#a9a9a4', 0.3, 0.8, 0.8), [0, 0.0226, -0.0168]);
  return parts.build();
}

function matches(): Group {
  const top = picture('matches', 256, 176, (ctx) => {
    ctx.fillStyle = '#b58a2f';
    ctx.fillRect(0, 0, 256, 176);
    ctx.fillStyle = '#8e2d20';
    ctx.fillRect(10, 10, 236, 156);
    ctx.fillStyle = '#e3cf94';
    ctx.beginPath();
    ctx.moveTo(44, 150);
    ctx.lineTo(56, 62);
    ctx.lineTo(76, 62);
    ctx.lineTo(88, 150);
    ctx.fill();
    ctx.fillRect(50, 44, 32, 14);
    // Its light, going out both ways.
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(66, 50);
    ctx.lineTo(236, 20);
    ctx.lineTo(236, 60);
    ctx.fill();
    ctx.globalAlpha = 1;
    say(ctx, 'BEACON', 164, 104, 34, '#e3cf94', SERIF, 140);
    say(ctx, 'SAFETY MATCHES', 164, 136, 14, '#e3cf94', SANS, 140);
    speckle(ctx, makeRng(9), 900, 0.14);
  });
  const parts = new Parts();
  parts.box([0.056, 0.0155, 0.038], dull('#9a7430', 0.85), [0, 0.00775, 0]);
  parts.add(new PlaneGeometry(0.056, 0.038), printed(top, 0.7), [0, 0.0157, 0], FLAT);
  for (const z of [-0.0192, 0.0192]) parts.box([0.055, 0.0125, 0.0005], dull('#3a2420', 0.95), [0, 0.0078, z]);
  parts.box([0.0035, 0.0125, 0.034], dull('#cdbf9b', 0.95), [0.0292, 0.0077, 0]);
  // One that's fallen out of the tray.
  parts.rod(0.0011, 0.03, dull('#c8ad78', 0.9), [0.0318, 0.0147, -0.004], [0, 0.12, Math.PI / 2], 5);
  return parts.build();
}

function lighter(look: string): Group {
  const parts = new Parts();
  const steel = shiny('#a6a49c', 0.25, 0.9, 1);
  if (look === 'brass') {
    const brass = shiny('#a8813c', 0.28, 0.9, 1);
    parts.add(new RoundedBoxGeometry(0.037, 0.0125, 0.036, pieces(3, 1), 0.0022), brass, [0, 0.00625, 0.0095]);
    parts.add(new RoundedBoxGeometry(0.037, 0.0125, 0.0178, pieces(3, 1), 0.0022), brass, [0, 0.00625, -0.0185]);
    parts.box([0.003, 0.004, 0.009], steel, [-0.0188, 0.00625, -0.009]);
    // Somebody's initials, all but rubbed off.
    for (const [x, turn] of [[-0.005, 0.3], [0.0005, -0.3], [0.006, 0]] as const) parts.box([0.0009, 0.0006, 0.009], dull('#6f5322', 0.7), [x, 0.0125, 0.011], [0, turn, 0]);
    return parts.build();
  }
  const tone = look === 'blue' ? '#2f5d93' : '#c0392b';
  const body = shiny(tone, 0.16, 0, 0.8);
  body.transparent = true;
  body.opacity = 0.8;
  parts.add(new RoundedBoxGeometry(0.0245, 0.0118, 0.06, pieces(4, 1), 0.0056), body, [0, 0.0059, 0.011]);
  parts.box([0.0225, 0.0105, 0.013], steel, [0, 0.0057, -0.026]);
  parts.rod(0.0044, 0.0062, dull('#5d5b55', 0.5), [-0.002, 0.0058, -0.0335], [0, 0, 0], 14);
  parts.add(new RoundedBoxGeometry(0.0085, 0.009, 0.0085, pieces(2, 1), 0.002), shiny('#26221f', 0.5, 0, 0.3), [0.008, 0.0058, -0.033]);
  return parts.build();
}

function ashtray(look: string): Group {
  const parts = new Parts();
  const pub = look === 'pub';
  const glass = pub ? shiny('#8c3026', 0.3, 0, 0.6) : shiny(look === 'amber' ? '#8a5a24' : '#8ea3a0', 0.08, 0, 1);
  if (!pub) {
    glass.transparent = true;
    glass.opacity = 0.78;
  }
  glass.side = DoubleSide;
  parts.turned([[0, 0.006], [0.044, 0.006], [0.05, 0.012], [0.056, 0.03], [0.064, 0.031], [0.067, 0.026], [0.062, 0.002], [0.058, 0], [0, 0]], glass, [0, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    parts.rod(0.0052, 0.016, glass, [Math.cos(a) * 0.06, 0.0295, Math.sin(a) * 0.06], [0, -a, Math.PI / 2], 9);
  }
  if (pub) {
    const ring = picture('ashtray-pub', 512, 48, (ctx) => {
      ctx.fillStyle = '#8c3026';
      ctx.fillRect(0, 0, 512, 48);
      for (const x of [64, 192, 320, 448]) say(ctx, 'THE PLOUGH', x, 25, 19, '#ddcfa4', SERIF, 112);
    });
    parts.add(new CylinderGeometry(0.0675, 0.0642, 0.018, pieces(36, 10), 1, true), printed(ring, 0.35), [0, 0.0145, 0]);
  }
  parts.rod(0.04, 0.0016, dull('#57534d', 1), [0.004, 0.0068, 0.002], undefined, 20);
  for (const [x, z, turn] of [[-0.012, 0.01, 0.4], [0.016, -0.006, 2.1]] as const) {
    parts.rod(0.0038, 0.014, dull('#c9c2ae', 0.95), [x, 0.0112, z], [Math.PI / 2, 0, turn], 9);
    parts.rod(0.0039, 0.009, dull('#b07a3c', 0.95), [x - Math.sin(-turn) * 0.011, 0.0112, z - Math.cos(turn) * -0.011], [Math.PI / 2, 0, turn], 9);
  }
  return parts.build();
}

// Films -------------------------------------------------------------------------------

export type FilmLook = { readonly title: string; readonly under: string; readonly sky: string; readonly ground: string; readonly ink: string; readonly draw: (ctx: Ctx, w: number, h: number) => void };
const blob = (ctx: Ctx, points: readonly (readonly [number, number])[]) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
};
/** What's on the front of each box, in the order of the catalogue. */
export const FILMS: Readonly<Record<string, FilmLook>> = {
  ferry: {
    title: 'THE LAST FERRY', under: 'Nobody gets off', sky: '#2d3b4a', ground: '#141b24', ink: '#dfd6b8',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#c9b98a';
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.36, 26, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#0c1118';
      blob(ctx, [[30, h * 0.66], [w - 24, h * 0.66], [w - 50, h * 0.76], [58, h * 0.76]]);
      ctx.fillRect(76, h * 0.56, 110, h * 0.1);
      ctx.fillRect(118, h * 0.47, 18, h * 0.1);
      ctx.fillStyle = '#e2b95c';
      for (let i = 0; i < 5; i++) ctx.fillRect(86 + i * 20, h * 0.6, 8, 8);
    },
  },
  teeth: {
    title: 'SOMETHING IN THE THATCH', under: 'It was there before you', sky: '#5b1f1c', ground: '#1a0d0c', ink: '#e0c9a4',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#140908';
      blob(ctx, [[36, h * 0.8], [36, h * 0.58], [w / 2, h * 0.38], [w - 36, h * 0.58], [w - 36, h * 0.8]]);
      ctx.fillStyle = '#e8c23e';
      for (const x of [-22, 22]) ctx.beginPath(), ctx.ellipse(w / 2 + x, h * 0.55, 11, 6, x * 0.01, 0, 7), ctx.fill();
    },
  },
  aunt: {
    title: 'AUNTIE’S BEEN ARRESTED', under: 'A family affair', sky: '#d7b04a', ground: '#a85a34', ink: '#3c2417',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#7f3d52';
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.78, 64, 70, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#e3bd98';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.49, 36, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#c9c3bb';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.45, 41, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#3c2417';
      ctx.lineWidth = 5;
      for (const x of [-15, 15]) ctx.beginPath(), ctx.arc(w / 2 + x, h * 0.49, 10, 0, 7), ctx.stroke();
    },
  },
  letters: {
    title: 'YOURS, EVENTUALLY', under: 'Two letters, forty years', sky: '#c98f86', ground: '#8d5a5e', ink: '#fbeede',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#f0dfc6';
      ctx.fillRect(52, h * 0.42, w - 104, h * 0.3);
      ctx.strokeStyle = '#a8716a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(52, h * 0.42);
      ctx.lineTo(w / 2, h * 0.59);
      ctx.lineTo(w - 52, h * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#a5323a';
      ctx.beginPath();
      ctx.arc(w / 2 - 9, h * 0.59, 10, 0, 7);
      ctx.arc(w / 2 + 9, h * 0.59, 10, 0, 7);
      ctx.fill();
      blob(ctx, [[w / 2 - 18, h * 0.6], [w / 2 + 18, h * 0.6], [w / 2, h * 0.67]]);
    },
  },
  orbit: {
    title: 'SATURN BY SUNDAY', under: 'They should have left on Friday', sky: '#10182e', ground: '#0a0e1c', ink: '#d8d3ea',
    draw: (ctx, w, h) => {
      const rng = makeRng(77);
      ctx.fillStyle = '#e8e4f4';
      for (let i = 0; i < 70; i++) ctx.fillRect(rng() * w, h * 0.3 + rng() * h * 0.5, 2, 2);
      ctx.fillStyle = '#c68f4c';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.58, 46, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#e0c48e';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.58, 86, 19, -0.3, 0, 7);
      ctx.stroke();
    },
  },
  gold: {
    title: 'DEAD MAN’S CREEK', under: 'One town. Two graves.', sky: '#d08a3e', ground: '#6e3d1e', ink: '#2c160b',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#e9c472';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, 44, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#2c160b';
      // A hat, and a man under it.
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.5, 38, 7, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(w / 2 - 18, h * 0.43, 36, h * 0.07);
      ctx.fillRect(w / 2 - 15, h * 0.5, 30, h * 0.08);
      blob(ctx, [[w / 2 - 34, h * 0.8], [w / 2 - 26, h * 0.58], [w / 2 + 26, h * 0.58], [w / 2 + 34, h * 0.8]]);
    },
  },
  bridge: {
    title: 'HOLD THE BRIDGE', under: 'Nineteen men and a dog', sky: '#7d8467', ground: '#3b3f2d', ink: '#e5dcb9',
    draw: (ctx, w, h) => {
      ctx.strokeStyle = '#22251a';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.64);
      ctx.lineTo(w, h * 0.64);
      for (let x = 0; x < w; x += 44) {
        ctx.moveTo(x, h * 0.64);
        ctx.lineTo(x + 22, h * 0.5);
        ctx.lineTo(x + 44, h * 0.64);
      }
      ctx.stroke();
      ctx.fillStyle = '#c7642f';
      for (const [x, r] of [[60, 20], [84, 28], [112, 18]] as const) ctx.beginPath(), ctx.arc(x, h * 0.52, r, 0, 7), ctx.fill();
    },
  },
  otters: {
    title: 'A YEAR WITH OTTERS', under: 'Season one, complete', sky: '#8fb0a8', ground: '#41685e', ink: '#f2ecd8',
    draw: (ctx, w, h) => {
      ctx.fillStyle = '#5b4230';
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.62, 74, 20, -0.12, 0, 7);
      ctx.ellipse(w / 2 + 62, h * 0.55, 24, 20, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#d3bf9f';
      ctx.beginPath();
      ctx.ellipse(w / 2 + 70, h * 0.57, 13, 11, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#17110c';
      for (const [x, y, r] of [[60, 0.535, 3], [78, 0.535, 3], [72, 0.56, 4]] as const) ctx.beginPath(), ctx.arc(w / 2 + x, h * y, r, 0, 7), ctx.fill();
    },
  },
};
function film(look: string): Group {
  const { title, under, sky, ground, ink, draw } = FILMS[look] ?? FILMS.ferry!;
  const front = picture(`film-${look}`, 256, 360, (ctx) => {
    const wash = ctx.createLinearGradient(0, 0, 0, 360);
    wash.addColorStop(0, sky);
    wash.addColorStop(0.7, sky);
    wash.addColorStop(1, ground);
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 256, 360);
    draw(ctx, 256, 360);
    const words = title.split(' ');
    const lines: string[] = [];
    for (const word of words) {
      const last = lines.at(-1);
      if (last && (last + word).length < 11) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    lines.forEach((line, i) => say(ctx, line, 128, 34 + i * 33, 31, ink, SERIF, 236));
    say(ctx, under, 128, 336, 16, ink, SERIF, 230);
    speckle(ctx, makeRng(title.length), 900, 0.1);
  });
  const spine = picture(`film-${look}-spine`, 360, 28, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 360, 28);
    say(ctx, title, 180, 15, 17, look === 'gold' ? '#e9c472' : look === 'aunt' ? '#f0d9a0' : ink, SERIF, 330);
  });
  const shell = shiny('#1d1d20', 0.4, 0, 0.45);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.136, 0.0148, 0.191, pieces(2, 1), 0.002), shell, [0, 0.0074, 0]);
  parts.add(new PlaneGeometry(0.129, 0.184), printed(front, 0.28), [0.002, 0.015, 0], FLAT);
  const back = new PlaneGeometry(0.184, 0.0125);
  back.rotateY(-Math.PI / 2);
  parts.add(back, printed(spine, 0.3), [-0.0682, 0.0074, 0]);
  return parts.build();
}

/** Flat and silver, and older than it looks. The tray's out when there's nothing in it. */
function filmPlayer(_look: string, [on = 0, disc = 0]: State = []): Group {
  const shell = shiny('#9d9c98', 0.38, 0.6, 0.7);
  const dark = shiny('#1b1c1f', 0.3, 0.1, 0.6);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.36, 0.046, 0.23, pieces(3, 1), 0.005), shell, [0, 0.029, 0]);
  for (const x of [-0.145, 0.145]) for (const z of [-0.085, 0.085]) parts.rod(0.013, 0.007, dark, [x, 0.0035, z], undefined, 12);
  parts.box([0.34, 0.03, 0.003], dark, [0, 0.03, 0.1152]);
  const face = picture(`film-player-${on}`, 512, 64, (ctx) => {
    ctx.fillStyle = '#17181b';
    ctx.fillRect(0, 0, 512, 64);
    say(ctx, 'HALDANE', 62, 22, 16, '#b5b2a8', SERIF, 96);
    ctx.fillStyle = '#0a0b0c';
    ctx.fillRect(318, 12, 104, 38);
    if (on) say(ctx, 'PLAY', 370, 32, 24, '#58e0c8', 'monospace');
    for (const x of [448, 480]) {
      ctx.fillStyle = '#5b5c5e';
      ctx.beginPath();
      ctx.arc(x, 32, 10, 0, 7);
      ctx.fill();
    }
  });
  const front = printed(face, 0.25);
  parts.add(new PlaneGeometry(0.336, 0.028), on ? alight(front, '#1c4a44', 0.5) : front, [0, 0.03, 0.117]);
  const out = disc ? 0 : 0.052;
  parts.add(new RoundedBoxGeometry(0.132, 0.01, 0.06, pieces(2, 1), 0.002), shell, [-0.03, 0.035, 0.0895 + out]);
  if (!disc) parts.add(new CylinderGeometry(0.045, 0.045, 0.002, pieces(30, 10), 1, false, -Math.PI / 2, Math.PI), dark, [-0.03, 0.0405, 0.118]);
  return parts.solid([0.36, 0.054, 0.23], [0, 0.027, 0]).build();
}

// Learning to play --------------------------------------------------------------------

const LESSONS: Record<string, { ground: string; ink: string; name: string }> = {
  guitar: { ground: '#9c4f2c', ink: '#f0dcae', name: 'GUITAR' },
  keyboard: { ground: '#2e5a66', ink: '#e8e0c4', name: 'KEYBOARD' },
  violin: { ground: '#5a2f45', ink: '#eadbc0', name: 'VIOLIN' },
};
const GRADES = { beginner: ['BEGINNER’S', 1], intermediate: ['INTERMEDIATE', 2], advanced: ['ADVANCED', 3] } as const;
/** Thin, floppy and big, as music always is. */
function lessonBook(look: string): Group {
  const [which, grade] = look.split('-') as [keyof typeof LESSONS, keyof typeof GRADES];
  const { ground, ink, name } = LESSONS[which] ?? LESSONS.guitar!;
  const [level, stars] = GRADES[grade] ?? GRADES.beginner;
  const front = picture(`lessons-${look}`, 300, 400, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 300, 400);
    ctx.fillStyle = 'rgba(255,246,224,0.9)';
    ctx.fillRect(18, 122, 264, 190);
    ctx.strokeStyle = ground;
    ctx.fillStyle = ground;
    ctx.lineWidth = 3;
    // A few bars of something.
    const rng = makeRng(look.length * 11 + stars);
    for (const top of [148, 228]) {
      for (let i = 0; i < 5; i++) ctx.beginPath(), ctx.moveTo(32, top + i * 11), ctx.lineTo(268, top + i * 11), ctx.stroke();
      for (let i = 0; i < 4 + stars * 3; i++) {
        const x = 50 + (i * 210) / (4 + stars * 3);
        const y = top + 44 - Math.floor(rng() * 9) * 5.5;
        ctx.beginPath();
        ctx.ellipse(x, y, 7.5, 5.6, -0.4, 0, 7);
        ctx.fill();
        ctx.fillRect(x + 5.5, y - 32, 2.5, 32);
        if (stars > 1 && i % 2) ctx.fillRect(x + 5.5 - 210 / (4 + stars * 3), y - 32, 210 / (4 + stars * 3), 5);
      }
    }
    say(ctx, level, 150, 42, 34, ink, SERIF, 268);
    say(ctx, name, 150, 88, 44, ink, SERIF, 268);
    for (let i = 0; i < stars; i++) ctx.beginPath(), ctx.arc(150 + (i - (stars - 1) / 2) * 34, 350, 10, 0, 7), (ctx.fillStyle = ink), ctx.fill();
    speckle(ctx, rng, 1700, 0.1);
  });
  const parts = new Parts();
  parts.box([0.21, 0.009, 0.28], dull('#cdc4a8', 0.95), [0, 0.005, 0]);
  const cover = dull(ground, 0.7);
  parts.box([0.214, 0.0009, 0.284], cover, [0, 0.0005, 0]);
  parts.box([0.0012, 0.0102, 0.284], cover, [-0.1066, 0.0052, 0]);
  parts.add(new PlaneGeometry(0.214, 0.284), printed(front, 0.55), [0, 0.0101, 0], FLAT);
  return parts.build();
}

/** Four octaves, and a tune of its own if you press the yellow button. */
function keyboard(_look: string, [on = 0]: State = []): Group {
  const shell = shiny('#2a2b2f', 0.45, 0, 0.4);
  const ivory = shiny('#ddd8c8', 0.3, 0, 0.45);
  const ebony = shiny('#151517', 0.25, 0, 0.6);
  const parts = new Parts();
  const wide = 0.78;
  parts.add(new RoundedBoxGeometry(wide, 0.042, 0.11, pieces(3, 1), 0.006), shell, [0, 0.031, -0.0625], [0.07, 0, 0]);
  parts.add(new RoundedBoxGeometry(wide, 0.022, 0.24, pieces(3, 1), 0.006), shell, [0, 0.016, 0.0]);
  for (const x of [-wide / 2 + 0.016, wide / 2 - 0.016]) parts.add(new RoundedBoxGeometry(0.032, 0.03, 0.135, pieces(2, 1), 0.005), shell, [x, 0.022, 0.052]);
  const keys = 29;
  const each = (wide - 0.066) / keys;
  for (let i = 0; i < keys; i++) {
    const x = -wide / 2 + 0.033 + each * (i + 0.5);
    parts.box([each - 0.0016, 0.013, 0.126], ivory, [x, 0.03, 0.055]);
    if ([0, 1, 3, 4, 5].includes(i % 7) && i < keys - 1) parts.box([each * 0.55, 0.012, 0.08], ebony, [x + each / 2, 0.0395, 0.032]);
  }
  const panel = picture(`keyboard-${on}`, 1024, 96, (ctx) => {
    ctx.fillStyle = '#232427';
    ctx.fillRect(0, 0, 1024, 96);
    for (const x of [20, 800]) {
      ctx.fillStyle = '#101113';
      ctx.fillRect(x, 12, 204, 72);
      ctx.fillStyle = '#35373b';
      for (let i = 0; i < 17; i++) ctx.fillRect(x + 8 + i * 11.4, 18, 5, 60);
    }
    say(ctx, 'ORRELL 49', 330, 32, 24, '#cfc8b4', SERIF, 170);
    ctx.fillStyle = on ? '#9fb27a' : '#4f5a42';
    ctx.fillRect(470, 20, 128, 54);
    if (on) say(ctx, 'PIANO 1', 534, 48, 24, '#1f2a14', 'monospace');
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i === 2 ? '#d0a032' : '#6b6d72';
      ctx.fillRect(622 + (i % 4) * 42, 24 + Math.floor(i / 4) * 30, 30, 18);
    }
  });
  const top = printed(panel, 0.45);
  parts.add(new PlaneGeometry(wide - 0.012, 0.073), on ? alight(top, '#3a4426', 0.35) : top, [0, 0.0535, -0.0645], [-Math.PI / 2 + 0.07, 0, 0]);
  return parts.solid([wide, 0.05, 0.24], [0, 0.025, 0]).build();
}

/** Lying on its back, with its bow beside it. */
function violin(look: string): Group {
  const body = shiny(look === 'dark' ? '#54250f' : '#8a4517', 0.22, 0, 0.7);
  const black = shiny('#171312', 0.35, 0, 0.5);
  const parts = new Parts();
  const long = 0.355;
  const edge = (t: number) => {
    // Two rounds with a waist between them, and the corners that go with it.
    const lower = 0.103 * Math.sqrt(Math.max(0, 1 - ((t - 0.27) / 0.3) ** 2));
    const upper = 0.083 * Math.sqrt(Math.max(0, 1 - ((t - 0.775) / 0.235) ** 2));
    const waist = t > 0.36 && t < 0.72 ? 0.056 + 0.9 * (t - 0.54) ** 2 : 0;
    return Math.max(lower, upper, waist, 0.004);
  };
  const outline: [number, number][] = [];
  const n = 44;
  for (let i = 0; i <= n; i++) outline.push([edge(i / n), 0.29 - (i / n) * long]);
  for (let i = n; i >= 0; i--) outline.push([-edge(i / n), 0.29 - (i / n) * long]);
  parts.add(plate(outline, 0.032, 0.0018), body, [0, 0.0035, 0]);
  parts.add(plate(outline.map(([x, z]) => [x * 0.8, (z - 0.115) * 0.84 + 0.115] as [number, number]), 0.004, 0.0018), body, [0, 0.0355, 0]);
  for (const side of [-1, 1]) {
    parts.add(tube([[side * 0.03, 0.0424, 0.088], [side * 0.037, 0.0424, 0.1], [side * 0.033, 0.0424, 0.125], [side * 0.041, 0.0424, 0.148], [side * 0.05, 0.0424, 0.156]], 0.0014, 16, 5), black);
    parts.rod(0.0031, 0.0012, black, [side * 0.03, 0.0424, 0.088], undefined, 9).rod(0.0031, 0.0012, black, [side * 0.05, 0.0424, 0.156], undefined, 9);
  }
  plank(parts, [0.024, 0.016, 0.15], wood('mahogany'), [0, 0.038, -0.125]);
  parts.box([0.03, 0.006, 0.265], black, [0, 0.0505, -0.065], [-0.02, 0, 0]);
  parts.box([0.026, 0.02, 0.055], body, [0, 0.036, -0.222], [0.1, 0, 0]);
  parts.add(new TorusGeometry(0.0095, 0.0055, pieces(9, 5), pieces(22, 9)), body, [0, 0.0285, -0.2525], [0, Math.PI / 2, 0]);
  for (const [side, z] of [[-1, -0.208], [-1, -0.232], [1, -0.214], [1, -0.238]] as const) parts.rod(0.0026, 0.03, black, [side * 0.022, 0.039, z], [0, 0, Math.PI / 2], 8).ball([0.003, 0.0075, 0.0055], black, [side * 0.0395, 0.039, z], undefined, 10);
  // The bridge, the tail, and somewhere for your chin.
  parts.box([0.041, 0.024, 0.003], dull('#b89560', 0.7), [0, 0.0535, 0.122]);
  parts.add(plate([[-0.0085, 0.16], [0.0085, 0.16], [0.018, 0.278], [-0.018, 0.278]], 0.006, 0.001), black, [0, 0.047, 0]);
  parts.ball([0.036, 0.009, 0.026], black, [-0.052, 0.049, 0.262], [0, 0.3, 0.12], 16);
  const gut = shiny('#c7c3b4', 0.3, 0.6, 0.8);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.0062;
    parts.add(tube([[x * 0.85, 0.0565, -0.196], [x * 1.25, 0.066, 0.122], [x, 0.0545, 0.162]], 0.0006, 8, 4), gut);
  }
  const [bx, stick] = [0.128, wood('walnut')];
  parts.add(tube([[bx, 0.007, -0.3], [bx, 0.0062, 0], [bx, 0.007, 0.3]], 0.0036, 12, 7), stick);
  parts.box([0.0025, 0.0022, 0.575], dull('#d3cbb4', 0.95), [bx - 0.0095, 0.0035, 0.004]);
  parts.box([0.0165, 0.009, 0.024], black, [bx - 0.006, 0.0055, 0.268]);
  parts.box([0.0135, 0.0065, 0.008], black, [bx - 0.005, 0.005, -0.294]);
  return parts
    .solid([0.2, 0.046, 0.355], [0, 0.023, 0.1125])
    .solid([0.05, 0.055, 0.21], [0, 0.028, -0.17])
    .solid([0.02, 0.012, 0.6], [bx - 0.004, 0.006, 0])
    .build();
}

// Anything that holds water -----------------------------------------------------------

function bucket(look: string, [full = 0]: State = []): Group {
  const plastic = look !== 'steel';
  const skin = plastic ? shiny(look === 'blue' ? '#33608a' : '#3b3f42', 0.38, 0, 0.5) : shiny('#8f9391', 0.42, 0.7, 0.7);
  skin.side = DoubleSide;
  const parts = new Parts();
  parts.turned([[0, 0.012], [0.085, 0.012], [0.088, 0.016], [0.125, 0.246], [0.131, 0.252], [0.134, 0.246], [0.13, 0.238], [0.092, 0.004], [0.088, 0], [0, 0.004]], skin, [0, 0, 0]);
  for (const y of plastic ? [0.216] : [0.07, 0.16]) parts.add(new TorusGeometry(0.0935 + y * 0.158, 0.0026, pieces(6, 4), pieces(40, 11)), skin, [0, y, 0], FACE);
  const wire = shiny('#85888a', 0.35, 0.8, 0.8);
  for (const side of [-1, 1]) parts.box([0.006, 0.026, 0.022], skin, [side * 0.1335, 0.228, 0]);
  // The handle's down, resting on the rim.
  parts.add(tube([[-0.137, 0.228, 0], [-0.133, 0.236, 0.05], [-0.1, 0.25, 0.108], [0, 0.257, 0.147], [0.1, 0.25, 0.108], [0.133, 0.236, 0.05], [0.137, 0.228, 0]], 0.0028, 36, 6), wire);
  parts.add(tube([[-0.045, 0.2558, 0.1415], [0, 0.257, 0.147], [0.045, 0.2558, 0.1415]], 0.0085, 10, 9), plastic ? shiny('#d3cebe', 0.5, 0, 0.3) : wood('pine'));
  water(parts, full, (y) => 0.0865 + (y - 0.014) * 0.1605, 0.02, 0.222);
  return parts.build();
}

/** For the washing-up, and everything else. */
function washingUpBowl(look: string, [full = 0]: State = []): Group {
  const skin = shiny(look === 'red' ? '#a33a2c' : '#c2b48c', 0.36, 0, 0.45);
  skin.side = DoubleSide;
  const parts = new Parts();
  // Square with round corners, so it's spun and then pushed out.
  const square = (geometry: BufferGeometry, flat = false) => {
    const at = geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < at.count; i++) {
      const [x, z] = [at.getX(i), at.getZ(i)];
      const r = Math.hypot(x, z);
      if (r < 1e-6) continue;
      const [c, s] = [x / r, z / r];
      const out = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (1 / 5);
      at.setX(i, c * out * r * 1.16);
      at.setZ(i, s * out * r);
    }
    if (!flat) geometry.computeVertexNormals();
  };
  const shell = new Parts().turned([[0, 0.006], [0.112, 0.006], [0.122, 0.016], [0.139, 0.128], [0.15, 0.132], [0.152, 0.127], [0.143, 0.122], [0.127, 0.008], [0.118, 0], [0, 0]], skin, [0, 0, 0]).build();
  const mesh = shell.children[0] as Mesh;
  square(mesh.geometry);
  parts.add(mesh.geometry, skin);
  if (full) {
    const surface = new Parts();
    water(surface, full, (y) => 0.1195 + (y - 0.014) * 0.15, 0.02, 0.112);
    for (const child of surface.build().children as Mesh[]) {
      square(child.geometry, true);
      parts.add(child.geometry, child.material as MeshStandardMaterial);
    }
  }
  return parts.solid([0.33, 0.13, 0.29], [0, 0.065, 0]).build();
}

function glass(look: string, [full = 0]: State = []): Group {
  const clear = shiny(look === 'pint' ? '#c6d0cc' : '#cdd5d3', 0.06, 0, 1);
  clear.transparent = true;
  clear.opacity = 0.24;
  clear.side = DoubleSide;
  const parts = new Parts();
  const pint = look === 'pint';
  const tall = pint ? 0.147 : 0.098;
  const at = (y: number) => (pint ? 0.0285 + y * 0.062 + 0.0045 * Math.exp(-(((y - 0.112) / 0.014) ** 2)) : 0.029 + y * 0.055);
  const up = Array.from({ length: 9 }, (_, i) => 0.008 + ((tall - 0.008) * i) / 8);
  parts.turned([[0, 0.008], ...up.map((y) => [at(y) - 0.0016, y] as const), ...[...up].reverse().map((y) => [at(y), y] as const), [at(0), 0.001], [0, 0]].map(([r, y]) => [r!, y!] as const), clear, [0, 0, 0]);
  water(parts, full, (y) => at(y) - 0.0024, 0.0085, tall - 0.014, true);
  return parts.build();
}

/** Once it's been drunk. The foil's gone, and it's been rinsed. */
function milkBottle(_look: string, [full = 0]: State = []): Group {
  const clear = shiny('#cdd6d2', 0.1, 0, 0.9);
  clear.transparent = true;
  clear.opacity = 0.34;
  const parts = new Parts();
  water(parts, full, (y) => (y < 0.12 ? 0.0335 : Math.max(0.0335 - (y - 0.12) * 0.42, 0.0165)), 0.006, 0.17, true);
  parts.turned([[0, 0.003], [0.031, 0], [0.0365, 0.006], [0.0365, 0.12], [0.03, 0.14], [0.0195, 0.165], [0.0185, 0.19], [0.0215, 0.196], [0.0215, 0.203], [0.0165, 0.204]], clear, [0, 0, 0]);
  const stopper = dull('#b08a55', 0.9);
  parts.add(new CylinderGeometry(0.0195, 0.0162, 0.022, pieces(20, 8)), stopper, [0, 0.207, 0]);
  return lying(parts.build());
}

/** Stands under a downpipe, if anyone ever put one up. */
function waterButt(_look: string, [full = 0]: State = []): Group {
  const green = shiny('#3a4b3c', 0.6, 0, 0.3);
  green.side = DoubleSide;
  const black = shiny('#1c1d1c', 0.5, 0, 0.3);
  const parts = new Parts();
  parts.turned([[0, 0.02], [0.235, 0.02], [0.245, 0.03], [0.268, 0.3], [0.275, 0.5], [0.27, 0.72], [0.255, 0.86], [0.268, 0.868], [0.275, 0.86], [0.285, 0.72], [0.291, 0.5], [0.284, 0.3], [0.26, 0.01], [0.25, 0], [0, 0]], green, [0, 0, 0]);
  for (const y of [0.2, 0.36, 0.52, 0.68]) parts.add(new TorusGeometry(0.286 - Math.abs(y - 0.5) * 0.03, 0.007, pieces(7, 4), pieces(44, 12)), green, [0, y, 0], FACE);
  parts.rod(0.016, 0.05, black, [0, 0.13, 0.29], FACE, 14).rod(0.011, 0.04, black, [0, 0.115, 0.318], undefined, 12).box([0.045, 0.008, 0.012], black, [0, 0.155, 0.305]);
  water(parts, full, (y) => 0.2415 + 0.032 * Math.sin(Math.min(y / 0.86, 1) * Math.PI * 0.86), 0.03, 0.8);
  return parts.solid([0.5, 0.87, 0.5], [0, 0.435, 0]).build();
}

/** What people washed in before there was a bathroom, and the dog after. */
function tinBath(_look: string, [full = 0]: State = []): Group {
  const zinc = shiny('#85898a', 0.5, 0.7, 0.6);
  zinc.side = DoubleSide;
  const parts = new Parts();
  const long = 1.9;
  const shell = new Parts().turned([[0, 0.008], [0.2, 0.008], [0.215, 0.02], [0.262, 0.28], [0.276, 0.286], [0.28, 0.278], [0.272, 0.27], [0.222, 0.006], [0.21, 0], [0, 0]], zinc, [0, 0, 0]).build();
  for (const child of shell.children as Mesh[]) {
    child.geometry.scale(long, 1, 1);
    child.geometry.computeVertexNormals();
    parts.add(child.geometry, zinc);
  }
  for (const side of [-1, 1]) parts.add(tube([[side * 0.5, 0.245, -0.06], [side * 0.56, 0.24, -0.05], [side * 0.56, 0.24, 0.05], [side * 0.5, 0.245, 0.06]], 0.0075, 18, 7), zinc);
  for (const y of [0.09, 0.18]) {
    const ring = new TorusGeometry(0.222 + y * 0.18, 0.004, pieces(6, 4), pieces(44, 12));
    ring.rotateX(Math.PI / 2);
    ring.scale(long, 1, 1);
    parts.add(ring, zinc, [0, y, 0]);
  }
  if (full) {
    const surface = new Parts();
    water(surface, full, (y) => 0.214 + (y - 0.02) * 0.176, 0.022, 0.235);
    for (const child of surface.build().children as Mesh[]) {
      child.geometry.scale(long, 1, 1);
      parts.add(child.geometry, child.material as MeshStandardMaterial);
    }
  }
  return parts.solid([1.0, 0.28, 0.5], [0, 0.14, 0]).build();
}

export const EVERYDAY_MODELS: Record<string, (look: string, state?: State) => Group> = {
  toothbrush,
  toothpaste,
  soap,
  doormat,
  bathMat,
  pillow,
  cigarettes,
  matches,
  lighter,
  ashtray,
  film,
  filmPlayer,
  lessonBook,
  keyboard,
  violin,
  bucket,
  washingUpBowl,
  glass,
  milkBottle,
  waterButt,
  tinBath,
};
