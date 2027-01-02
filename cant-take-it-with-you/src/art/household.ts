/** The ordinary things a lived-in house is full of. Lying as they would in a drawer, or standing for furniture. */
import { BufferAttribute, CylinderGeometry, DoubleSide, type Group, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { ticking } from '../scene/textures';
import { dull, Parts, pieces, plate as slab, shiny, type State, tube, type XYZ } from './build';
import { once, paint, single, speckle } from './paint';
import { inMetres, plank, wood } from './surfaces';
import { water } from './water';

function plate(look: string): Group {
  const glaze = shiny(look === 'blue' ? '#c9ccc6' : '#d9d4c6', 0.26, 0, 0.45);
  glaze.side = DoubleSide;
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.004],
      [0.062, 0.004],
      [0.07, 0.006],
      [0.084, 0.0145],
      [0.123, 0.021],
      [0.125, 0.0195],
      [0.086, 0.0115],
      [0.068, 0.0015],
      [0.05, 0],
      [0, 0.001],
    ],
    glaze,
    [0, 0, 0],
  );
  const band = shiny(look === 'blue' ? '#46607c' : '#8c6a4c', 0.3, 0, 0.35);
  for (const [r, y, wide] of [
    [0.1195, 0.0212, 0.0016],
    [0.098, 0.0176, 0.0009],
  ] as const) {
    parts.add(tube(Array.from({ length: 24 }, (_, i): XYZ => [Math.cos((i / 24) * Math.PI * 2) * r, y, Math.sin((i / 24) * Math.PI * 2) * r]), wide, 72, 4, true), band);
  }
  return parts.build();
}

function saucepan(look: string, [full = 0]: State = []): Group {
  const steel = shiny(look === 'enamel' ? '#6e3b31' : '#a19f98', look === 'enamel' ? 0.3 : 0.32, look === 'enamel' ? 0 : 0.85, 0.7);
  steel.side = DoubleSide;
  const black = dull('#201d1b', 0.55);
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.004],
      [0.078, 0.004],
      [0.081, 0.012],
      [0.082, 0.096],
      [0.0855, 0.0985],
      [0.086, 0.096],
      [0.085, 0.01],
      [0.078, 0],
      [0, 0],
    ],
    steel,
    [0, 0, 0],
  );
  parts.add(tube([[0, 0.082, 0.083], [0, 0.09, 0.12], [0, 0.098, 0.18], [0, 0.1, 0.25]], 0.0085, 24, 10), black);
  parts.box([0.03, 0.022, 0.012], steel, [0, 0.081, 0.09]);
  water(parts, full, () => 0.0802, 0.01, 0.088);
  parts.solid([0.172, 0.0985, 0.172], [0, 0.049, 0]);
  return parts.solid([0.018, 0.026, 0.17], [0, 0.092, 0.17]).build();
}

const PACKETS: Record<string, { paper: string; ink: string; title: string; under: string; food: string }> = {
  flakes: { paper: '#c08a34', ink: '#f1e8d0', title: 'CORN', under: 'FLAKES', food: '#e3b55c' },
  oats: { paper: '#46574a', ink: '#ebe3cc', title: 'OATS', under: 'FOR PORRIDGE', food: '#cdb88c' },
  pasta: { paper: '#375475', ink: '#efe9d8', title: 'PENNE', under: '500 g', food: '#dfbd70' },
};

function packet(look: string): Group {
  const { paper, ink, title, under, food } = PACKETS[look] ?? PACKETS.flakes!;
  const front = once(`packet-${look}`, () =>
    single(
      paint(384, 576, (ctx) => {
        const rng = makeRng(311);
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, 384, 576);
        ctx.fillStyle = 'rgba(255,248,226,0.1)';
        ctx.fillRect(0, 300, 384, 276);
        for (let i = 0; i < 90; i++) {
          ctx.save();
          ctx.translate(between(rng, 70, 314), between(rng, 350, 500));
          ctx.rotate(rng() * 6.3);
          ctx.fillStyle = food;
          ctx.strokeStyle = 'rgba(80,46,16,0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (look === 'pasta') ctx.rect(-20, -6, 40, 12);
          else ctx.ellipse(0, 0, look === 'oats' ? 10 : 18, look === 'oats' ? 7 : 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.font = 'bold 104px Georgia, serif';
        ctx.fillText(title, 192, 158, 340);
        ctx.font = 'bold 36px Helvetica, Arial, sans-serif';
        ctx.fillText(under, 192, 218, 320);
        ctx.fillRect(40, 246, 304, 6);
        speckle(ctx, rng, 3000, 0.08);
      }),
    ),
  );
  const card = dull(paper, 0.72);
  const [w, h, l] = [0.17, 0.056, 0.252];
  const parts = new Parts();
  parts.box([w, h, l], card, [0, h / 2, 0]);
  const face = new PlaneGeometry(w - 0.002, l - 0.002);
  face.rotateX(-Math.PI / 2);
  // Standing up, the top of the picture is the end away from the ground.
  parts.add(face, new MeshStandardMaterial({ map: front, roughness: 0.6 }), [0, h + 0.0004, 0]);
  return parts.build();
}

function toiletRoll(): Group {
  const paper = dull('#d8d4c8', 1);
  paper.side = DoubleSide;
  const card = dull('#8d7450', 1);
  card.side = DoubleSide;
  const [r, inner, l] = [0.0425, 0.018, 0.088];
  const parts = new Parts();
  const turn: XYZ = [Math.PI / 2, 0, 0];
  parts.turned([[inner, -l / 2], [r - 0.002, -l / 2], [r, -l / 2 + 0.002], [r, l / 2 - 0.002], [r - 0.002, l / 2], [inner, l / 2]], paper, [0, r, 0], turn);
  parts.add(new CylinderGeometry(inner, inner, l, pieces(20, 7), 1, true), card, [0, r, 0], turn);
  return parts.build();
}

function shoes(look: string): Group {
  const leather = shiny(look === 'black' ? '#26221f' : '#6b4227', 0.45, 0, 0.35);
  const sole = dull(look === 'black' ? '#171412' : '#2e2018', 0.8);
  const inside = dull('#a18660', 1);
  const lace = dull(look === 'black' ? '#1a1715' : '#3b2415', 0.9);
  const parts = new Parts();
  for (const side of [-1, 1]) {
    const x = side * 0.05;
    const turn: XYZ = [0, side * 0.05, 0];
    parts.ball([0.041, 0.034, 0.072], leather, [x, 0.03, 0.062], turn, 22);
    parts.ball([0.036, 0.05, 0.064], leather, [x, 0.036, -0.066], turn, 22);
    parts.ball([0.033, 0.04, 0.07], leather, [x, 0.042, -0.012], [0.42, 0, 0], 18);
    parts.ball([0.026, 0.008, 0.044], inside, [x, 0.081, -0.066], [0.06, 0, 0], 16);
    for (const [z, long] of [[0.066, 0.068], [-0.07, 0.056]] as const) parts.add(new CylinderGeometry(0.039, 0.039, 0.012, pieces(28, 8)).scale(1, 1, long / 0.039), sole, [x, 0.006, z]);
    parts.box([0.05, 0.012, 0.07], sole, [x, 0.006, -0.005]);
    for (let i = 0; i < 4; i++) parts.rod(0.0022, 0.034, lace, [x, 0.079 - i * 0.0055, -0.004 + i * 0.013], [0, 0, Math.PI / 2], 6);
  }
  return parts.build();
}

/** A double, still made. */
function bed(look: string): Group {
  const frame = wood(look === 'dark' ? 'mahogany' : 'pine');
  const parts = new Parts();
  const rng = makeRng(331);
  const [width, length] = [1.42, 2.0];
  const back = -length / 2;
  plank(parts, [width, 0.62, 0.035], frame, [0, 0.62, back + 0.02]);
  plank(parts, [width + 0.04, 0.05, 0.05], frame, [0, 0.94, back + 0.022]);
  plank(parts, [width, 0.3, 0.03], frame, [0, 0.36, -back - 0.015]);
  for (const side of [-1, 1]) {
    plank(parts, [0.03, 0.16, length - 0.06], frame, [side * (width / 2 - 0.015), 0.3, 0]);
    for (const [z, tall] of [[back + 0.03, 0.96], [-back - 0.03, 0.54]] as const) plank(parts, [0.055, tall, 0.055], frame, [side * (width / 2 - 0.02), tall / 2, z]);
  }
  const cover = new MeshStandardMaterial({ map: once('ticking', ticking), roughness: 0.96 });
  parts.add(inMetres(new RoundedBoxGeometry(width - 0.07, 0.2, length - 0.09, pieces(5, 1), 0.05), 'x'), cover, [0, 0.43, 0]);
  const linen = dull('#cfc9ba', 0.96);
  for (const side of [-1, 1]) {
    const pillow = new SphereGeometry(1, pieces(36, 12), pieces(24, 8));
    const p = pillow.getAttribute('position');
    const plump = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, plump(p.getX(i)) * 0.3, p.getY(i) * 0.075, plump(p.getZ(i)) * 0.2);
    pillow.computeVertexNormals();
    parts.add(pillow, linen, [side * 0.33, 0.585, back + 0.29], [0.16, side * 0.05, 0]);
  }
  // The quilt hangs over both sides and the end, a little creased.
  const quilt = new PlaneGeometry(1.86, 1.62, pieces(72, 24), pieces(64, 20));
  quilt.rotateX(-Math.PI / 2);
  const q = quilt.getAttribute('position');
  const uv = new Float32Array(q.count * 2);
  const waves = Array.from({ length: 7 }, () => ({ x: between(rng, -8, 8), z: between(rng, -9, 9), phase: rng() * 6.3, height: between(rng, 0.002, 0.006) }));
  const half = width / 2 + 0.005;
  for (let i = 0; i < q.count; i++) {
    const [x, z] = [q.getX(i), q.getZ(i)];
    uv.set([x, z], i * 2);
    const over = Math.max(0, Math.abs(x) - half);
    const ruck = waves.reduce((sum, w) => sum + w.height * (1 + Math.sin(x * w.x + z * w.z + w.phase)), 0);
    const fold = 0.035 * Math.exp(-(((z + 0.78) / 0.07) ** 2));
    q.setXYZ(i, Math.sign(x) * (Math.min(Math.abs(x), half) + over * 0.08 + (over ? 0.008 + Math.sin(z * 15) * 0.008 * Math.min(1, over * 8) : 0)), 0.545 - over + (over ? 0 : ruck + fold), z);
  }
  quilt.setAttribute('uv', new BufferAttribute(uv, 2));
  quilt.computeVertexNormals();
  const cloth = new MeshStandardMaterial({ map: once(`quilt-${look}`, () => patchwork(look)), roughness: 1, side: DoubleSide });
  parts.add(quilt, cloth, [0, 0, 0.14]);
  return parts
    .solid([width, 0.55, length], [0, 0.275, 0])
    .solid([width, 0.97, 0.06], [0, 0.485, back + 0.03])
    .build();
}

/** Squares of old frocks and curtains. Covers 1.92 m each way. */
function patchwork(look: string) {
  const rng = makeRng(look === 'dark' ? 337 : 331);
  const tones = look === 'dark' ? ['#5d3f3c', '#7a6a52', '#434b56', '#8c7d63', '#5a5f4c'] : ['#8d9a94', '#c3b795', '#a2735f', '#d1c9b4', '#6f7f8b'];
  const canvas = paint(768, 768, (ctx) => {
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 12; col++) {
        const [x, y] = [col * 64, row * 64];
        ctx.fillStyle = tones[Math.floor(rng() * tones.length)]!;
        ctx.fillRect(x, y, 64, 64);
        const kind = rng();
        ctx.fillStyle = 'rgba(250,240,214,0.34)';
        if (kind < 0.35) for (let i = 0; i < 9; i++) ctx.fillRect(x + 8 + (i % 3) * 20, y + 8 + Math.floor(i / 3) * 20, 7, 7);
        else if (kind < 0.6) for (let i = 0; i < 4; i++) ctx.fillRect(x + 6 + i * 16, y, 5, 64);
        ctx.strokeStyle = 'rgba(40,30,22,0.42)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 64, 64);
      }
    }
    speckle(ctx, rng, 9000, 0.07);
  });
  const texture = single(canvas);
  texture.wrapS = texture.wrapT = 1000;
  texture.repeat.set(1 / 1.92, 1 / 1.92);
  return texture;
}

function cooker(): Group {
  const enamel = shiny('#cfccc2', 0.3, 0, 0.35);
  const black = shiny('#1c1a19', 0.35, 0.2, 0.5);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const parts = new Parts();
  const [w, d, h] = [0.6, 0.58, 0.9];
  parts.box([w, h - 0.08, d], enamel, [0, 0.08 + (h - 0.08) / 2, 0]);
  parts.box([w - 0.05, 0.08, d - 0.08], dull('#1f1d1b'), [0, 0.04, 0]);
  parts.box([w, 0.17, 0.03], enamel, [0, h + 0.085, -d / 2 + 0.015]);
  parts.box([w - 0.06, 0.004, d - 0.1], black, [0, h + 0.002, 0.02]);
  for (const [x, z, r] of [[-0.14, -0.1, 0.085], [0.14, -0.1, 0.068], [-0.14, 0.14, 0.068], [0.14, 0.14, 0.085]] as const) {
    for (let ring = 1; ring <= 3; ring++) {
      const at = (r * ring) / 3;
      parts.add(tube(Array.from({ length: 16 }, (_, i): XYZ => [x + Math.cos((i / 16) * Math.PI * 2) * at, h + 0.01, z + Math.sin((i / 16) * Math.PI * 2) * at]), 0.006, 36, 5, true), black);
    }
  }
  // Knobs, then the oven door with its window and rail.
  for (let i = 0; i < 5; i++) parts.rod(0.019, 0.026, black, [-0.2 + i * 0.1, h - 0.055, d / 2 + 0.012], [Math.PI / 2, 0, 0], 16);
  parts.box([w - 0.03, 0.5, 0.022], enamel, [0, 0.5, d / 2 + 0.01]);
  parts.box([w - 0.16, 0.27, 0.004], black, [0, 0.49, d / 2 + 0.022]);
  parts.rod(0.009, w - 0.12, steel, [0, 0.71, d / 2 + 0.05], [0, 0, Math.PI / 2], 12);
  for (const side of [-1, 1]) parts.box([0.014, 0.014, 0.035], steel, [side * 0.22, 0.71, d / 2 + 0.034]);
  parts.box([w - 0.03, 0.13, 0.02], enamel, [0, 0.165, d / 2 + 0.009]);
  return parts.solid([w, h, d], [0, h / 2, 0]).solid([w, 0.17, 0.03], [0, h + 0.085, -d / 2 + 0.015]).build();
}

function bedside(): Group {
  const board = wood('pine');
  const parts = new Parts();
  const [w, d, h] = [0.42, 0.36, 0.52];
  plank(parts, [w, 0.022, d], board, [0, h - 0.011, 0]);
  plank(parts, [w - 0.05, 0.018, d - 0.05], board, [0, 0.19, 0]);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) plank(parts, [0.034, h - 0.022, 0.034], board, [x * (w / 2 - 0.03), (h - 0.022) / 2, z * (d / 2 - 0.03)]);
    plank(parts, [0.016, 0.06, d - 0.08], board, [x * (w / 2 - 0.03), h - 0.052, 0]);
  }
  plank(parts, [w - 0.08, 0.06, 0.016], board, [0, h - 0.052, d / 2 - 0.03]);
  parts.solid([w, 0.082, d], [0, h - 0.041, 0]).solid([w - 0.05, 0.018, d - 0.05], [0, 0.19, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.solid([0.034, h - 0.022, 0.034], [x * (w / 2 - 0.03), (h - 0.022) / 2, z * (d / 2 - 0.03)]);
  return parts.build();
}

/** Two bars and a bit of a lean, for a hall. */
function umbrella(look: string): Group {
  const cloth = dull(look === 'red' ? '#7a2f2a' : '#23252b', 0.9);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const handle = wood('teak');
  const parts = new Parts();
  const y = 0.024;
  parts.add(new CylinderGeometry(0.009, 0.024, 0.32, pieces(14, 7)), cloth, [0, y, -0.1], [-Math.PI / 2, 0, 0]);
  parts.rod(0.004, 0.44, steel, [0, y, -0.02], [Math.PI / 2, 0, 0], 8);
  parts.rod(0.022, 0.012, cloth, [0, y, 0.0], [Math.PI / 2, 0, 0], 14);
  parts.add(tube([[0, y, 0.12], [0, y, 0.19], [0.012, y, 0.216], [0.032, y, 0.212], [0.04, y, 0.188]], 0.0085, 24, 9), handle);
  return parts.build();
}

/** A child's one. Willow, gone yellow, with a red ball's marks on it. */
function cricketBat(): Group {
  const blade = new MeshStandardMaterial({
    map: once('bat-blade', () =>
      single(
        paint(128, 512, (ctx) => {
          const rng = makeRng(521);
          ctx.fillStyle = '#c9a877';
          ctx.fillRect(0, 0, 128, 512);
          for (let i = 0; i < 26; i++) {
            ctx.fillStyle = `rgba(120,82,44,${0.06 + rng() * 0.12})`;
            ctx.fillRect(rng() * 128, 0, 1 + rng() * 2.5, 512);
          }
          for (let i = 0; i < 9; i++) {
            ctx.fillStyle = `rgba(132,40,30,${0.1 + rng() * 0.16})`;
            ctx.beginPath();
            ctx.ellipse(64 + (rng() - 0.5) * 70, 300 + rng() * 170, 9 + rng() * 9, 8 + rng() * 8, 0, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = '#31463a';
          ctx.fillRect(22, 92, 84, 62);
          ctx.fillStyle = '#e1d3a8';
          ctx.font = 'bold 21px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('PELL', 64, 130);
          speckle(ctx, rng, 2600, 0.16);
        }),
      ),
    ),
    roughness: 0.62,
  });
  const grip = dull('#2c2b2e', 0.8);
  const parts = new Parts();
  // Flat on its face, with the spine along the top.
  const half = 0.142;
  const outline: [number, number][] = [[-0.027, -half], [0.027, -half], [0.038, -half + 0.026], [0.038, half - 0.018], [0.027, half], [-0.027, half], [-0.038, half - 0.018], [-0.038, -half + 0.026]];
  const body = slab(outline, 0.018, 0.002);
  const at = body.getAttribute('position');
  const uv = body.getAttribute('uv');
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / 0.076 + 0.5, 0.5 - at.getZ(i) / (half * 2));
  parts.add(body, blade, [0, 0, 0.076]);
  const spine = new CylinderGeometry(0.02, 0.026, half * 1.8, 3, 1);
  parts.add(spine, dull('#b8935f', 0.7), [0, 0.0205, 0.08], [-Math.PI / 2, Math.PI / 6, 0]);
  parts.rod(0.0125, 0.145, grip, [0, 0.0155, -0.135], [Math.PI / 2, 0, 0], 12);
  for (let i = 0; i < 6; i++) parts.rod(0.0134, 0.004, grip, [0, 0.0155, -0.195 + i * 0.022], [Math.PI / 2, 0, 0], 12);
  parts.ball([0.0145, 0.0145, 0.006], grip, [0, 0.0155, -0.208], undefined, 12);
  return parts.build();
}

export const HOUSEHOLD_MODELS: Record<string, (look: string, state?: State) => Group> = {
  plate,
  saucepan,
  packet,
  toiletRoll,
  shoes,
  umbrella,
  cricketBat,
  bed,
  bedside,
  cooker,
};
