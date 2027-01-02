/**
 * Food that was fresh a few weeks ago. Most of it has a good version and one that's gone over, and
 * you should be able to tell which from across a kitchen. Metres; tall things are made standing up.
 */
import { CylinderGeometry, type Group, type MeshStandardMaterial, MeshStandardMaterial as Standard, PlaneGeometry, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng, type Rng } from '../rng';
import { dull, Parts, pieces, shiny, tube, type XYZ } from './build';
import { lying, settled, picture } from './ornaments';
import { speckle, type Ctx } from './paint';

/** Fur, in rings: pale at the edge and darker in the middle. */
function blooms(ctx: Ctx, rng: Rng, count: number, size: number): void {
  const { width, height } = ctx.canvas;
  for (let i = 0; i < count; i++) {
    const [x, y, r] = [rng() * width, rng() * height, between(rng, size * 0.4, size)];
    const tone = rng() < 0.6 ? ['#d5dacb', '#7f9a83', '#4d6b5c'] : ['#e4e2d6', '#a9a894', '#6f6a58'];
    tone.forEach((colour, ring) => {
      ctx.fillStyle = colour;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let a = 0; a < 18; a++) {
        const angle = (a / 18) * Math.PI * 2;
        const far = r * (1 - ring * 0.3) * between(rng, 0.82, 1.1);
        ctx.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
      }
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    for (let k = 0; k < 26; k++) {
      ctx.fillStyle = 'rgba(235,240,228,0.5)';
      ctx.fillRect(x + between(rng, -r, r) * 0.8, y + between(rng, -r, r) * 0.8, 2, 2);
    }
  }
}

/** A lumpy thing with bloom on it. */
function lump(parts: Parts, size: XYZ, material: MeshStandardMaterial, at: XYZ, turn: XYZ, seed: number, rough = 0.08): void {
  const geometry = new SphereGeometry(1, pieces(26, 9), pieces(18, 6));
  geometry.scale(...size);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) / size[0], p.getY(i) / size[1], p.getZ(i) / size[2]];
    const swell = 1 + Math.sin(x * 3.1 + seed) * Math.sin(y * 2.7 + seed * 2) * rough + Math.sin(z * 4.3 + seed * 3) * rough * 0.6;
    p.setXYZ(i, p.getX(i) * swell, p.getY(i) * swell, p.getZ(i) * swell);
  }
  geometry.computeVertexNormals();
  parts.add(geometry, material, at, turn);
}

const skin = (key: string, draw: (ctx: Ctx, rng: Rng) => void, roughness = 0.7, seed = 41): MeshStandardMaterial =>
  new Standard({ roughness, map: picture(key, 256, 256, (ctx) => draw(ctx, makeRng(seed))) });

function bread(look: string): Group {
  const off = look === 'mouldy';
  const crust = skin(`bread-${look}`, (ctx, rng) => {
    ctx.fillStyle = off ? '#8f6f45' : '#a06a35';
    ctx.fillRect(0, 0, 256, 256);
    speckle(ctx, rng, 3000, 0.16);
    if (off) blooms(ctx, rng, 15, 30);
  }, 0.95);
  const crumb = skin(`crumb-${look}`, (ctx, rng) => {
    ctx.fillStyle = off ? '#b9a98a' : '#d9c39a';
    ctx.fillRect(0, 0, 256, 256);
    speckle(ctx, rng, 2600, 0.2);
    if (off) blooms(ctx, rng, 9, 46);
  }, 1);
  const parts = new Parts();
  const loaf = new RoundedBoxGeometry(0.108, 0.078, 0.2, pieces(5, 2), 0.03);
  parts.add(loaf, crust, [0, 0.039, -0.018]);
  for (const side of [-1, 1]) lump(parts, [0.033, 0.028, 0.099], crust, [side * 0.024, 0.08, -0.018], [0, 0, 0], side + 3, 0.05);
  // The cut end, and a slice that came away.
  parts.add(new RoundedBoxGeometry(0.1, 0.088, 0.004, pieces(3, 1), 0.0019), crumb, [0, 0.046, 0.0835]);
  parts.add(new RoundedBoxGeometry(0.1, 0.012, 0.095, pieces(3, 1), 0.005), crumb, [0.002, 0.008, 0.083], [0.06, 0.08, 0]);
  return parts.build();
}

/** A pint, as the milkman leaves it. */
function milk(look: string): Group {
  const off = look === 'off';
  const glass = shiny('#cdd6d2', 0.1, 0, 0.9);
  glass.transparent = true;
  glass.opacity = 0.34;
  const parts = new Parts();
  const at = (r: number) => r;
  // What's in it: cream, or what cream turns into.
  const bands: readonly (readonly [number, number, string])[] = off
    ? [[0.006, 0.05, '#c9c48f'], [0.05, 0.074, '#a9ad7c'], [0.074, 0.128, '#d8d2ae'], [0.128, 0.139, '#8b9a72']]
    : [[0.006, 0.14, '#e6e1d2']];
  for (const [low, high, tone] of bands) {
    parts.turned([[0, low], [at(0.0335), low], [0.0335, Math.min(high, 0.118)], [high > 0.12 ? 0.027 : 0.0335, high], [0, high]], dull(tone, 0.55), [0, 0, 0]);
  }
  parts.turned([[0, 0.003], [0.031, 0], [0.0365, 0.006], [0.0365, 0.12], [0.03, 0.14], [0.0195, 0.165], [0.0185, 0.19], [0.0215, 0.196], [0.0215, 0.203], [0, 0.204]], glass, [0, 0, 0]);
  const foil = shiny(off ? '#8d8f78' : '#a9aeb0', 0.35, 0.85, 0.9);
  parts.turned([[0.0228, 0.192], [0.0228, 0.204], [0.018, off ? 0.214 : 0.207], [0, off ? 0.216 : 0.2065]], foil, [0, 0, 0]);
  return lying(parts.build());
}

/** Keeps for months, unopened. There's a cap on it, so the empty's worth having too. */
function longLife(): Group {
  const card = new Standard({
    roughness: 0.55,
    map: picture('long-life', 512, 400, (ctx) => {
      ctx.fillStyle = '#ddd9cc';
      ctx.fillRect(0, 0, 512, 400);
      for (const x of [0, 256]) {
        ctx.fillStyle = '#3f5f7c';
        ctx.fillRect(x, 250, 256, 150);
        ctx.fillStyle = '#4f6e4a';
        ctx.beginPath();
        ctx.ellipse(x + 128, 262, 150, 40, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#35516b';
        ctx.font = 'bold 44px Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LONG LIFE', x + 128, 96, 226);
        ctx.fillText('MILK', x + 128, 146, 226);
        ctx.font = '22px Helvetica, Arial, sans-serif';
        ctx.fillStyle = '#e8e4d8';
        ctx.fillText('KEEP UNOPENED', x + 128, 340, 220);
      }
      speckle(ctx, makeRng(17), 1500, 0.06);
    }),
  });
  const parts = new Parts();
  parts.box([0.07, 0.176, 0.07], dull('#d6d2c5', 0.6), [0, 0.088, 0]);
  for (const [turn, u] of [[0, 0], [1, 0.5], [2, 0], [3, 0.5]] as const) {
    const face = new PlaneGeometry(0.07, 0.176);
    const uv = face.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setX(i, u + uv.getX(i) * 0.5);
    const angle = (turn * Math.PI) / 2;
    parts.add(face, card, [Math.sin(angle) * 0.0352, 0.088, Math.cos(angle) * 0.0352], [0, angle, 0]);
  }
  parts.box([0.07, 0.016, 0.004], dull('#c9c5b8', 0.6), [0, 0.18, -0.012], [0.5, 0, 0]);
  parts.add(new CylinderGeometry(0.0115, 0.0125, 0.011, pieces(18, 8)), shiny('#3f5f7c', 0.45, 0, 0.4), [0, 0.181, 0.018]);
  return lying(parts.build());
}

const FRUIT: Record<string, { base: string; over: string; off?: true }> = {
  red: { base: '#9c3327', over: '#c9973f' },
  green: { base: '#7f9440', over: '#a8ab58' },
  orange: { base: '#c9762a', over: '#d88c3c' },
  rotten: { base: '#5b3a24', over: '#7b5630', off: true },
  mouldy: { base: '#a5642c', over: '#8d7b45', off: true },
};
function fruit(look: string): Group {
  const { base, over, off } = FRUIT[look] ?? FRUIT.red!;
  const citrus = look === 'orange' || look === 'mouldy';
  const peel = skin(`fruit-${look}`, (ctx, rng) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = over;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = between(rng, 1, 5);
      const x = rng() * 256;
      ctx.beginPath();
      ctx.moveTo(x, between(rng, 0, 90));
      ctx.lineTo(x + between(rng, -6, 6), between(rng, 120, 256));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    speckle(ctx, rng, 1500, 0.14);
    if (off) blooms(ctx, rng, citrus ? 7 : 4, 62);
  }, off ? 0.95 : 0.42);
  const parts = new Parts();
  // One that's gone has started to sink.
  const tall = off ? 0.029 : 0.0345;
  lump(parts, [0.0365, tall, 0.0365], peel, [0, tall, 0], [0, 0.5, off ? 0.16 : 0], citrus ? 2 : 5, off ? 0.1 : citrus ? 0.015 : 0.05);
  if (citrus) parts.rod(0.003, 0.003, dull('#6d6a3a'), [0, tall * 2 - 0.0005, 0]);
  else {
    parts.add(tube([[0, tall * 1.75, 0], [0.002, tall * 1.95, 0.001], [0.007, tall * 2.1, 0.002]], 0.0015, 8, 6), dull('#4b3825', 0.95));
  }
  return parts.build();
}

/** A paper sack, rolled down, with the potatoes showing. */
function potatoes(look: string): Group {
  const off = look === 'rotten';
  const sack = new Standard({
    roughness: 0.96,
    side: 2,
    map: picture(`sack-${look}`, 512, 256, (ctx) => {
      const rng = makeRng(61);
      ctx.fillStyle = off ? '#8f8064' : '#b8a684';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = off ? '#5b4b38' : '#5f4a31';
      ctx.textAlign = 'center';
      ctx.font = 'bold 42px Helvetica, Arial, sans-serif';
      for (const x of [0, 256, 512]) {
        ctx.fillText('POTATOES', x, 120, 200);
        ctx.font = '22px Helvetica, Arial, sans-serif';
        ctx.fillText('WHITES', x, 152);
        ctx.font = 'bold 42px Helvetica, Arial, sans-serif';
      }
      speckle(ctx, rng, 4000, 0.16);
      if (off) {
        // Something's come through the bottom.
        ctx.fillStyle = 'rgba(38,28,16,0.62)';
        for (let i = 0; i < 20; i++) {
          ctx.beginPath();
          ctx.arc(rng() * 512, 256 - rng() * 40, between(rng, 10, 48), 0, 7);
          ctx.fill();
        }
      }
    }),
  });
  const parts = new Parts();
  const body = new CylinderGeometry(0.083, 0.077, 0.15, pieces(40, 10), pieces(8, 3), true);
  const p = body.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const fold = 1 + Math.sin(Math.atan2(z, x) * 5 + y * 26) * 0.028 + Math.sin(Math.atan2(z, x) * 9 - y * 44) * 0.016;
    p.setXYZ(i, x * fold, y, z * fold);
  }
  body.computeVertexNormals();
  parts.add(body, sack, [0, 0.075, 0]);
  parts.add(new CylinderGeometry(0.0885, 0.0885, 0.028, pieces(26, 9), 1, true), sack, [0, 0.145, 0]);
  parts.add(new CylinderGeometry(0.076, 0.076, 0.004, pieces(20, 8)), dull('#4f4030'), [0, 0.002, 0]);
  const rng = makeRng(off ? 71 : 67);
  const earth = skin(`potato-${look}`, (ctx, more) => {
    ctx.fillStyle = off ? '#4c3c2a' : '#a68858';
    ctx.fillRect(0, 0, 256, 256);
    speckle(ctx, more, 2600, 0.25);
    if (off) blooms(ctx, more, 4, 50);
  }, 0.95);
  for (let i = 0; i < 7; i++) {
    const [a, r] = [i * 2.4, i ? between(rng, 0.032, 0.05) : 0];
    lump(parts, [between(rng, 0.024, 0.031), 0.021, between(rng, 0.03, 0.038)], earth, [Math.cos(a) * r, between(rng, 0.14, 0.155), Math.sin(a) * r], [0, a, 0], i, 0.09);
    if (off) parts.add(tube([[Math.cos(a) * r, 0.16, Math.sin(a) * r], [Math.cos(a) * r * 1.1, 0.169, Math.sin(a) * r * 1.2], [Math.cos(a) * r * 1.3, 0.1755, Math.sin(a) * r]], 0.0025, 8, 5), dull('#b6a6a0'));
  }
  return settled(lying(parts.build()), 0.74);
}

/** In a net, tied at the top. */
function onions(look: string): Group {
  const off = look === 'rotten';
  const rng = makeRng(83);
  const papery = skin(`onion-${look}`, (ctx, more) => {
    ctx.fillStyle = off ? '#5c4630' : '#b5783a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = more() < 0.5 ? 'rgba(90,50,20,0.35)' : 'rgba(236,196,130,0.3)';
      ctx.lineWidth = between(more, 0.6, 2.6);
      const x = more() * 256;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + between(more, -8, 8), 256);
      ctx.stroke();
    }
    if (off) blooms(ctx, more, 6, 54);
  }, off ? 0.95 : 0.5);
  const parts = new Parts();
  const spots: XYZ[] = [[-0.032, 0.033, 0.03], [0.034, 0.033, 0.026], [0.002, 0.033, -0.034], [-0.02, 0.087, -0.008], [0.03, 0.088, -0.01], [0.004, 0.086, 0.036], [0.004, 0.136, 0.006]];
  spots.forEach((at, i) => lump(parts, [0.033, off ? 0.029 : 0.0325, 0.033], papery, at, [between(rng, -0.5, 0.5), i, between(rng, -0.5, 0.5)], i, 0.03));
  const net = dull(off ? '#6a4a35' : '#a5452c', 0.8);
  const waist = (y: number) => (y < 0.16 ? 0.071 * Math.sqrt(Math.max(1 - ((y - 0.075) / 0.1) ** 2, 0.05)) + 0.002 : 0.008);
  for (let i = 0; i < 10; i++) {
    for (const way of [-1, 1]) {
      const line = Array.from({ length: 8 }, (_, k): XYZ => {
        const y = 0.004 + (k / 7) * 0.176;
        const a = (i / 10) * Math.PI * 2 + way * (k / 7) * 1.5;
        return [Math.cos(a) * waist(y), y, Math.sin(a) * waist(y)];
      });
      parts.add(tube(line, 0.0009, 14, 4), net);
    }
  }
  parts.rod(0.009, 0.01, shiny('#a9a9a2', 0.4, 0.7), [0, 0.171, 0], undefined, 12);
  parts.ball([0.014, 0.012, 0.014], net, [0, 0.19, 0], undefined, 12);
  return settled(lying(parts.build()), 0.86);
}

/** A small round cheese in red wax. Cut open, it doesn't last. */
function cheese(look: string): Group {
  const off = look === 'mouldy';
  const parts = new Parts();
  const wax = shiny('#8c2c24', 0.36, 0, 0.45);
  const turn = [[0, 0.002], [0.045, 0.002], [0.053, 0.012], [0.053, 0.044], [0.045, 0.054], [0, 0.054]] as const;
  if (!off) {
    parts.turned(turn, wax, [0, 0, 0]);
    const label = picture('cheese-label', 200, 200, (ctx) => {
      ctx.fillStyle = '#e0d6b9';
      ctx.fillRect(0, 0, 200, 200);
      ctx.fillStyle = '#6a2a22';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('RED', 100, 84);
      ctx.fillText('WAX', 100, 122);
      ctx.font = '16px Georgia, serif';
      ctx.fillText('CHEDDAR', 100, 150);
    });
    const disc = new CylinderGeometry(0.03, 0.03, 0.0006, pieces(28, 9));
    disc.rotateY(Math.PI / 2);
    parts.add(disc, new Standard({ map: label, roughness: 0.7 }), [0, 0.0545, 0]);
    return parts.build();
  }
  const inside = skin('cheese-off', (ctx, rng) => {
    ctx.fillStyle = '#b59a4e';
    ctx.fillRect(0, 0, 256, 256);
    blooms(ctx, rng, 22, 40);
  }, 0.95);
  // Most of it's been eaten, and the rest has grown a coat.
  const half = new CylinderGeometry(0.051, 0.051, 0.05, pieces(28, 10), 1, false, 0.3, Math.PI * 1.35);
  parts.add(half, inside, [0, 0.027, 0]);
  for (const angle of [0.3, 0.3 + Math.PI * 1.35]) {
    parts.add(new PlaneGeometry(0.051, 0.05), inside, [Math.sin(angle) * 0.0255, 0.027, Math.cos(angle) * 0.0255], [0, angle + (angle < 1 ? Math.PI / 2 : -Math.PI / 2), 0]);
  }
  parts.add(new CylinderGeometry(0.0535, 0.0535, 0.045, pieces(28, 10), 1, true, 0.4, Math.PI * 1.25), wax, [0, 0.027, 0]);
  return parts.build();
}

/** In a tray, under film. There's no good version of this any more. */
function meat(look: string): Group {
  const parts = new Parts();
  const tray = dull('#2c2e2f', 0.6);
  parts.box([0.168, 0.004, 0.225], tray, [0, 0.002, 0]);
  for (const side of [-1, 1]) {
    parts.box([0.005, 0.026, 0.225], tray, [side * 0.082, 0.014, 0], [0, 0, side * -0.18]);
    parts.box([0.168, 0.026, 0.005], tray, [0, 0.014, side * 0.1105], [side * 0.18, 0, 0]);
  }
  const flesh = skin(`meat-${look}`, (ctx, rng) => {
    ctx.fillStyle = look === 'sausages' ? '#7d6a55' : '#57483a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = ['#6d4b3b', '#4b4a36', '#8a7a5c', '#3f352b'][Math.floor(rng() * 4)]!;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(rng() * 256, rng() * 256, 8, 2.5, rng() * 3, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    blooms(ctx, rng, 7, 34);
  }, 0.5);
  if (look === 'sausages') {
    for (let i = 0; i < 5; i++) {
      const x = -0.058 + i * 0.029;
      parts.add(tube([[x, 0.018, -0.088], [x + 0.003, 0.019, 0], [x, 0.018, 0.088]], 0.0135, 12, 10), flesh);
      for (const end of [-1, 1]) parts.ball([0.0134, 0.0134, 0.012], flesh, [x, 0.018, end * 0.088], undefined, 10);
    }
  } else if (look === 'chops') {
    for (const [z, seed] of [[-0.05, 2], [0.048, 6]] as const) {
      lump(parts, [0.058, 0.014, 0.046], flesh, [-0.008, 0.017, z], [0, 0.3, 0], seed, 0.1);
      parts.ball([0.012, 0.01, 0.034], dull('#b5ab8d', 0.8), [0.058, 0.016, z], [0, 0.3, 0], 12);
    }
  } else lump(parts, [0.072, 0.02, 0.1], flesh, [0, 0.018, 0], [0, 0, 0], 4, 0.06);
  // Film, blown up tight.
  const film = shiny('#cfd2c2', 0.12, 0, 1);
  film.transparent = true;
  film.opacity = 0.24;
  parts.ball([0.083, 0.021, 0.111], film, [0, 0.0215, 0], undefined, 22);
  return parts.build();
}

/** Somebody's tea, from a few weeks ago, in a tub. */
function leftovers(): Group {
  const parts = new Parts();
  const tub = shiny('#b9c3bd', 0.3, 0, 0.5);
  tub.transparent = true;
  tub.opacity = 0.5;
  parts.add(new RoundedBoxGeometry(0.15, 0.05, 0.15, pieces(3, 1), 0.016), tub, [0, 0.025, 0]);
  const fur = skin('leftovers', (ctx, rng) => {
    ctx.fillStyle = '#6f5a35';
    ctx.fillRect(0, 0, 256, 256);
    blooms(ctx, rng, 26, 46);
  }, 1);
  lump(parts, [0.066, 0.017, 0.066], fur, [0, 0.03, 0], [0, 0, 0], 9, 0.16);
  parts.box([0.13, 0.02, 0.13], fur, [0, 0.014, 0]);
  const lid = shiny('#4f6f86', 0.45, 0, 0.35);
  // Left half on.
  parts.add(new RoundedBoxGeometry(0.158, 0.008, 0.158, pieces(2, 1), 0.0035), lid, [0.004, 0.0575, -0.002], [0.05, 0.05, 0]);
  return parts.build();
}

function eggs(look: string): Group {
  const card = dull(look === 'old' ? '#8f8a7c' : '#9a8f78', 1);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.1, 0.034, 0.152, pieces(2, 1), 0.008), card, [0, 0.017, 0]);
  for (let i = 0; i < 6; i++) {
    const [x, z] = [(i % 2 ? 1 : -1) * 0.0235, -0.048 + Math.floor(i / 2) * 0.048];
    parts.ball([0.0225, 0.017, 0.0225], card, [x, 0.041, z], undefined, 14);
  }
  parts.add(new RoundedBoxGeometry(0.1, 0.014, 0.152, pieces(2, 1), 0.006), card, [0, 0.041, 0]);
  const stamp = picture(`eggs-${look}`, 256, 150, (ctx) => {
    ctx.fillStyle = '#d8cfae';
    ctx.fillRect(0, 0, 256, 150);
    ctx.fillStyle = '#6a3a2a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('SIX EGGS', 128, 62);
    ctx.font = 'bold 26px Helvetica, Arial, sans-serif';
    ctx.fillStyle = look === 'old' ? '#8d2f24' : '#3c5a3c';
    ctx.fillText(look === 'old' ? 'USE BY 9 MAR' : 'USE BY 30 JUN', 128, 112);
  });
  parts.add(new PlaneGeometry(0.074, 0.043), new Standard({ map: stamp, roughness: 0.85 }), [0, 0.0587, 0], [-Math.PI / 2, 0, 0]);
  return parts.build();
}

const JARS: Record<string, { inside: string; lid: string; label: string; words: string; bits?: string }> = {
  strawberry: { inside: '#6d1d1c', lid: '#a34a3c', label: '#e3d9bd', words: 'STRAWBERRY' },
  marmalade: { inside: '#b3661d', lid: '#8a8c52', label: '#e3d9bd', words: 'MARMALADE', bits: '#d3903a' },
  pickled: { inside: '#8a8350', lid: '#3f4a3f', label: '#d5d2c0', words: 'PICKLED ONIONS', bits: '#d6d0b0' },
  honey: { inside: '#a8741f', lid: '#b9964a', label: '#efe2b8', words: 'HONEY' },
};
function jar(look: string): Group {
  const { inside, lid, label, words, bits } = JARS[look] ?? JARS.strawberry!;
  const parts = new Parts();
  const filling = shiny(inside, 0.2, 0, 0.6);
  parts.turned([[0, 0.003], [0.027, 0.002], [0.031, 0.008], [0.031, 0.066], [0.025, 0.077], [0, 0.077]], filling, [0, 0, 0]);
  if (bits) {
    const rng = makeRng(29);
    for (let i = 0; i < 18; i++) {
      const a = rng() * 6.3;
      parts.ball([0.004, 0.006, 0.006], dull(bits, 0.5), [Math.cos(a) * 0.0264, between(rng, 0.012, 0.064), Math.sin(a) * 0.0264], [0, -a, 0], 8);
    }
  }
  const top = shiny(lid, 0.42, 0.2, 0.5);
  parts.rod(0.0285, 0.012, top, [0, 0.083, 0], undefined, 28);
  const paper = picture(`jar-${look}`, 512, 110, (ctx) => {
    ctx.fillStyle = label;
    ctx.fillRect(0, 0, 512, 110);
    ctx.strokeStyle = lid;
    ctx.lineWidth = 6;
    ctx.strokeRect(-10, 6, 532, 98);
    ctx.fillStyle = '#4a3324';
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px Georgia, serif';
    for (const x of [0, 256, 512]) ctx.fillText(words, x, 68, 190);
  });
  parts.add(new CylinderGeometry(0.0314, 0.0314, 0.034, pieces(30, 9), 1, true), new Standard({ map: paper, roughness: 0.8 }), [0, 0.037, 0]);
  return lying(parts.build());
}

export const FOOD_MODELS: Record<string, (look: string) => Group> = { bread, milk, longLife, fruit, potatoes, onions, cheese, meat, leftovers, eggs, jar };
