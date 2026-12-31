/** Furniture, standing as it's used and facing you: x across, y up, front towards +z. Metres. */
import {
  BufferAttribute,
  CylinderGeometry,
  DoubleSide,
  type Group,
  type Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { buildChest } from '../scene/chest';
import { blanketCheck, ticking } from '../scene/textures';
import { dull, Parts, pieces, shiny, type XYZ } from './build';
import { once, paint, single, speckle, tiled } from './paint';
import { inMetres, pad, plank, upholstery, wood } from './surfaces';

const COVERS: Record<string, string> = { green: '#5d6a52', brown: '#6b4a37', rust: '#8a4a30' };

/** A tapered wooden leg, thick end up. */
function leg(parts: Parts, top: number, bottom: number, tall: number, material: MeshStandardMaterial, at: XYZ, lean: XYZ = [0, 0, 0]) {
  parts.add(new CylinderGeometry(top, bottom, tall, pieces(12, 5)), material, at, lean);
}

function sofa(look: string): Group {
  const cover = upholstery(COVERS[look] ?? COVERS.green!);
  const dark = wood('walnut');
  const parts = new Parts();
  pad(parts, [1.5, 0.2, 0.7], 0.03, cover, [0, 0.24, 0.0]);
  for (const side of [-1, 1]) {
    pad(parts, [0.735, 0.16, 0.62], 0.055, cover, [side * 0.372, 0.405, 0.09], [0.03, 0, 0], 0.016);
    pad(parts, [0.725, 0.42, 0.17], 0.065, cover, [side * 0.372, 0.6, -0.235], [-0.2, 0, 0], 0.022);
    // Rolled arms.
    pad(parts, [0.15, 0.4, 0.74], 0.04, cover, [side * 0.765, 0.335, 0.02]);
    parts.add(inMetres(new CylinderGeometry(0.088, 0.088, 0.75, pieces(24, 8)), 'y'), cover, [side * 0.772, 0.545, 0.02], [Math.PI / 2, 0, 0]);
    for (const z of [-0.33, 0.33]) leg(parts, 0.026, 0.018, 0.14, dark, [side * 0.74, 0.07, z]);
  }
  pad(parts, [1.62, 0.62, 0.15], 0.06, cover, [0, 0.5, -0.33], [-0.12, 0, 0]);
  // Piping along the front of the seat.
  parts.rod(0.007, 1.46, dull('#3b3a30'), [0, 0.335, 0.352], [0, 0, Math.PI / 2], 8);
  return parts
    .solid([1.72, 0.43, 0.78], [0, 0.265, 0.02])
    .solid([1.6, 0.4, 0.2], [0, 0.62, -0.3], [-0.14, 0, 0])
    .solid([0.18, 0.2, 0.75], [-0.77, 0.535, 0.02])
    .solid([0.18, 0.2, 0.75], [0.77, 0.535, 0.02])
    .build();
}

function armchair(look: string): Group {
  const cover = upholstery(COVERS[look] ?? COVERS.rust!);
  const dark = wood('walnut');
  const parts = new Parts();
  pad(parts, [0.66, 0.2, 0.64], 0.03, cover, [0, 0.26, 0.02]);
  pad(parts, [0.52, 0.15, 0.58], 0.055, cover, [0, 0.42, 0.08], [0.04, 0, 0], 0.018);
  pad(parts, [0.6, 0.66, 0.16], 0.07, cover, [0, 0.62, -0.27], [-0.2, 0, 0], 0.02);
  for (const side of [-1, 1]) {
    pad(parts, [0.12, 0.3, 0.6], 0.045, cover, [side * 0.33, 0.45, 0.04], [0, 0, side * -0.04], 0.008);
    // Wings.
    pad(parts, [0.09, 0.4, 0.27], 0.04, cover, [side * 0.31, 0.72, -0.2], [-0.2, side * -0.18, 0]);
    parts.add(inMetres(new CylinderGeometry(0.068, 0.068, 0.6, pieces(20, 8)), 'y'), cover, [side * 0.345, 0.6, 0.05], [Math.PI / 2, 0, 0]);
    leg(parts, 0.024, 0.015, 0.17, dark, [side * 0.28, 0.085, 0.29], [-0.08, 0, side * 0.08]);
    leg(parts, 0.022, 0.015, 0.17, dark, [side * 0.27, 0.085, -0.25], [0.14, 0, side * 0.08]);
  }
  return parts
    .solid([0.8, 0.44, 0.7], [0, 0.265, 0.02])
    .solid([0.62, 0.52, 0.18], [0, 0.68, -0.27], [-0.2, 0, 0])
    .solid([0.14, 0.2, 0.62], [-0.345, 0.57, 0.05])
    .solid([0.14, 0.2, 0.62], [0.345, 0.57, 0.05])
    .build();
}

function bookcase(look: string): Group {
  const board = wood(look === 'white' ? 'white' : 'pine');
  const parts = new Parts();
  const [w, h, d, t] = [0.82, 1.72, 0.28, 0.02];
  for (const side of [-1, 1]) {
    plank(parts, [t, h - 0.02, d], board, [side * (w / 2 - t / 2), (h - 0.02) / 2, 0]);
    parts.solid([t, h - 0.02, d], [side * (w / 2 - t / 2), (h - 0.02) / 2, 0]);
  }
  const shelves = [0.085, 0.45, 0.78, 1.1, 1.41];
  for (const y of shelves) {
    plank(parts, [w - t * 2, t, d - 0.012], board, [0, y - t / 2, 0.002]);
    parts.solid([w - t * 2, t, d - 0.012], [0, y - t / 2, 0.002]);
  }
  plank(parts, [w + 0.03, 0.024, d + 0.012], board, [0, h - 0.012, 0.006]);
  parts.solid([w + 0.03, 0.024, d + 0.012], [0, h - 0.012, 0.006]);
  plank(parts, [w - t * 2, 0.065, 0.016], board, [0, 0.0325, d / 2 - 0.022]);
  plank(parts, [w - t * 2, 0.045, 0.014], board, [0, h - 0.045, d / 2 - 0.014]);
  plank(parts, [w - 0.01, h - 0.06, 0.006], board, [0, h / 2, -d / 2 + 0.004]);
  parts.solid([w - 0.01, h - 0.06, 0.008], [0, h / 2, -d / 2 + 0.004]);
  return parts.build();
}

/** The same chest you search, drawn shut and all in one piece. */
function drawers(count: number, look: string): Group {
  const { group } = buildChest(count, look);
  group.updateMatrixWorld(true);
  const parts = new Parts();
  group.traverse((child) => {
    const mesh = child as Mesh;
    if (!mesh.isMesh || mesh.userData.inside) return;
    parts.add(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), mesh.material as MeshStandardMaterial);
  });
  return parts.build();
}

function wardrobe(): Group {
  const board = wood('walnut');
  const brass = shiny('#9a7f49', 0.36, 0.8, 0.8);
  const parts = new Parts();
  const [w, d] = [0.92, 0.5];
  plank(parts, [w, 1.62, d], board, [0, 0.95, 0]);
  plank(parts, [w + 0.03, 0.1, d + 0.02], board, [0, 0.1, 0.004]);
  plank(parts, [w + 0.03, 0.03, d + 0.03], board, [0, 1.77, 0.006]);
  plank(parts, [w + 0.06, 0.03, d + 0.05], board, [0, 1.8, 0.01]);
  // A shallow arched top board.
  const crest = new CylinderGeometry(1.35, 1.35, 0.03, pieces(24, 8), 1, false, -0.33, 0.66);
  crest.rotateX(Math.PI / 2);
  crest.scale(1, 1, 1);
  parts.add(inMetres(crest, 'x'), board, [0, 1.875 - 1.35, 0.225]);
  for (const side of [-1, 1]) {
    const x = side * 0.222;
    plank(parts, [0.425, 1.48, 0.018], board, [x, 0.95, d / 2 + 0.009]);
    // Raised frame round a sunk panel.
    for (const edge of [-1, 1]) plank(parts, [0.06, 1.48, 0.012], board, [x + edge * 0.18, 0.95, d / 2 + 0.022]);
    for (const y of [0.25, 0.94, 1.65]) plank(parts, [0.31, y === 0.94 ? 0.07 : 0.08, 0.012], board, [x, y, d / 2 + 0.022]);
    parts.ball([0.013, 0.013, 0.013], brass, [side * 0.036, 0.98, d / 2 + 0.046], undefined, 14);
    parts.rod(0.006, 0.024, brass, [side * 0.036, 0.98, d / 2 + 0.034], [Math.PI / 2, 0, 0], 8);
    for (const z of [-d / 2 + 0.04, d / 2 - 0.03]) plank(parts, [0.05, 0.05, 0.05], board, [side * (w / 2 - 0.03), 0.025, z]);
  }
  parts.box([0.004, 1.48, 0.004], dull('#1c120c'), [0, 0.95, d / 2 + 0.019]);
  return parts.solid([0.98, 1.815, 0.55], [0, 0.9075, 0.01]).build();
}

function diningTable(): Group {
  const board = wood('pine');
  const parts = new Parts();
  for (const z of [-0.253, 0, 0.253]) plank(parts, [1.25, 0.028, 0.252], board, [0, 0.736, z]);
  for (const z of [-0.3, 0.3]) plank(parts, [1.04, 0.09, 0.02], board, [0, 0.675, z]);
  for (const x of [-0.53, 0.53]) plank(parts, [0.02, 0.09, 0.58], board, [x, 0.675, 0]);
  parts.solid([1.25, 0.03, 0.76], [0, 0.735, 0]);
  for (const x of [-0.54, 0.54]) {
    for (const z of [-0.31, 0.31]) {
      plank(parts, [0.06, 0.16, 0.06], board, [x, 0.642, z]);
      leg(parts, 0.028, 0.018, 0.56, board, [x, 0.28, z]);
      parts.solid([0.05, 0.72, 0.05], [x, 0.36, z]);
    }
  }
  return parts.build();
}

function chair(look: string): Group {
  const board = wood(look === 'painted' ? 'painted' : 'pine');
  const parts = new Parts();
  pad(parts, [0.42, 0.032, 0.4], 0.014, board, [0, 0.446, 0.02]);
  for (const side of [-1, 1]) {
    leg(parts, 0.019, 0.013, 0.44, board, [side * 0.17, 0.22, 0.17], [-0.05, 0, side * 0.05]);
    leg(parts, 0.019, 0.013, 0.44, board, [side * 0.165, 0.22, -0.15], [0.07, 0, side * 0.05]);
    leg(parts, 0.012, 0.016, 0.44, board, [side * 0.175, 0.675, -0.185], [-0.13, 0, side * -0.03]);
    parts.rod(0.009, 0.32, board, [side * 0.176, 0.19, 0.01], [Math.PI / 2, 0, 0], 8);
  }
  for (const x of [-0.105, -0.035, 0.035, 0.105]) parts.rod(0.0075, 0.4, board, [x, 0.65, -0.183], [-0.13, 0, 0], 8);
  pad(parts, [0.41, 0.075, 0.022], 0.01, board, [0, 0.862, -0.212], [-0.13, 0, 0]);
  parts.rod(0.009, 0.34, board, [0, 0.21, 0.01], [0, 0, Math.PI / 2], 8);
  parts.solid([0.42, 0.034, 0.4], [0, 0.446, 0.02]).solid([0.41, 0.44, 0.03], [0, 0.68, -0.187], [-0.13, 0, 0]);
  for (const x of [-0.175, 0.175]) for (const z of [-0.155, 0.175]) parts.solid([0.036, 0.43, 0.036], [x, 0.215, z]);
  return parts.build();
}

function coffeeTable(): Group {
  const board = wood('teak');
  const parts = new Parts();
  pad(parts, [0.98, 0.024, 0.5], 0.011, board, [0, 0.396, 0]);
  plank(parts, [0.8, 0.014, 0.34], board, [0, 0.16, 0]);
  for (const x of [-0.42, 0.42]) {
    for (const z of [-0.19, 0.19]) {
      leg(parts, 0.02, 0.011, 0.39, board, [x, 0.195, z], [z > 0 ? -0.07 : 0.07, 0, x > 0 ? 0.07 : -0.07]);
      parts.solid([0.04, 0.38, 0.04], [x, 0.19, z]);
    }
  }
  return parts.solid([0.98, 0.026, 0.5], [0, 0.396, 0]).solid([0.8, 0.014, 0.34], [0, 0.16, 0]).build();
}

function floorLamp(): Group {
  const brass = shiny('#8d7443', 0.38, 0.75, 0.7);
  const shade = upholstery('#c9b88f');
  shade.side = DoubleSide;
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.042],
      [0.03, 0.04],
      [0.045, 0.026],
      [0.14, 0.02],
      [0.152, 0.01],
      [0.152, 0],
    ],
    brass,
    [0, 0, 0],
  );
  parts.rod(0.0105, 1.26, brass, [0, 0.66, 0], undefined, 14);
  for (const y of [0.42, 0.98]) parts.ball([0.021, 0.014, 0.021], brass, [0, y, 0], undefined, 16);
  parts.add(inMetres(new CylinderGeometry(0.125, 0.205, 0.27, pieces(36, 10), 1, true), 'y'), shade, [0, 1.405, 0]);
  const trim = dull('#8f7a4c');
  for (const [r, y] of [
    [0.205, 1.27],
    [0.125, 1.54],
  ] as const) {
    parts.add(new TorusGeometry(r, 0.004, pieces(6, 4), pieces(40, 10)), trim, [0, y, 0], [Math.PI / 2, 0, 0]);
  }
  parts.ball([0.03, 0.04, 0.03], shiny('#d8d4c8', 0.2), [0, 1.35, 0], undefined, 14);
  return parts
    .solid([0.27, 0.03, 0.27], [0, 0.015, 0])
    .solid([0.03, 1.25, 0.03], [0, 0.65, 0])
    .solid([0.31, 0.27, 0.31], [0, 1.405, 0])
    .build();
}

function longcase(): Group {
  const board = wood('mahogany');
  const brass = shiny('#b0904e', 0.3, 0.85, 1);
  const parts = new Parts();
  plank(parts, [0.46, 0.4, 0.25], board, [0, 0.24, 0]);
  plank(parts, [0.49, 0.06, 0.28], board, [0, 0.03, 0]);
  plank(parts, [0.48, 0.03, 0.27], board, [0, 0.45, 0]);
  plank(parts, [0.33, 0.9, 0.2], board, [0, 0.91, 0]);
  plank(parts, [0.23, 0.76, 0.014], board, [0, 0.91, 0.107]);
  plank(parts, [0.47, 0.03, 0.27], board, [0, 1.37, 0]);
  plank(parts, [0.42, 0.48, 0.23], board, [0, 1.62, 0]);
  plank(parts, [0.48, 0.035, 0.28], board, [0, 1.875, 0]);
  // Swan-neck top, simplified to two sloping rails and a ball.
  for (const side of [-1, 1]) {
    plank(parts, [0.21, 0.035, 0.03], board, [side * 0.115, 1.915, 0.11], [0, 0, side * -0.18]);
    parts.rod(0.014, 0.46, board, [side * 0.195, 1.62, 0.112], undefined, 10);
  }
  parts.ball([0.022, 0.028, 0.022], brass, [0, 1.945, 0.11], undefined, 16);
  // Glass over the pendulum.
  parts.box([0.13, 0.5, 0.004], dull('#17100c', 0.4), [0, 0.97, 0.115]);
  parts.rod(0.004, 0.36, brass, [0, 1.02, 0.119], undefined, 6);
  parts.add(new CylinderGeometry(0.043, 0.043, 0.008, pieces(28, 8)), brass, [0.006, 0.81, 0.121], [Math.PI / 2, 0, 0]);
  const dial = once('longcase-dial', () =>
    single(
      paint(512, 512, (ctx) => {
        ctx.fillStyle = '#cbbd95';
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = '#8d7340';
        for (const [x, y] of [
          [52, 52],
          [460, 52],
          [52, 460],
          [460, 460],
        ] as const) {
          for (let i = 0; i < 7; i++) {
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(i) * 18, y + Math.sin(i) * 18, 15, 7, i, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = '#e3dcc4';
        ctx.beginPath();
        ctx.arc(256, 256, 214, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2c241a';
        ctx.lineWidth = 3;
        for (const r of [212, 196]) {
          ctx.beginPath();
          ctx.arc(256, 256, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#2c241a';
        ctx.font = 'bold 42px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((mark, i) => {
          ctx.save();
          ctx.translate(256, 256);
          ctx.rotate((i / 12) * Math.PI * 2);
          ctx.fillText(mark, 0, -168);
          ctx.restore();
        });
        // Stopped at twenty past seven.
        ctx.lineCap = 'round';
        for (const [turn, long, wide] of [
          [7.33 / 12, 96, 11],
          [20 / 60, 150, 7],
        ] as const) {
          ctx.lineWidth = wide;
          ctx.beginPath();
          ctx.moveTo(256, 256);
          ctx.lineTo(256 + Math.sin(turn * Math.PI * 2) * long, 256 - Math.cos(turn * Math.PI * 2) * long);
          ctx.stroke();
        }
        speckle(ctx, makeRng(223), 2600, 0.08);
      }),
    ),
  );
  const face = new MeshStandardMaterial({ map: dial, roughness: 0.4 });
  parts.add(new PlaneGeometry(0.29, 0.29), face, [0, 1.61, 0.1165]);
  for (const side of [-1, 1]) {
    plank(parts, [0.02, 0.33, 0.012], board, [side * 0.155, 1.61, 0.121]);
    plank(parts, [0.33, 0.02, 0.012], board, [0, 1.61 + side * 0.155, 0.121]);
  }
  return parts.solid([0.48, 1.9, 0.27], [0, 0.95, 0]).build();
}

function television(): Group {
  const board = wood('teak');
  const dark = shiny('#26221f', 0.5, 0, 0.4);
  const silver = shiny('#8e8a80', 0.35, 0.7, 0.8);
  const parts = new Parts();
  pad(parts, [0.56, 0.42, 0.34], 0.018, board, [0, 0.25, 0.03]);
  parts.box([0.4, 0.3, 0.09], dark, [0, 0.25, -0.17]);
  parts.box([0.53, 0.385, 0.01], dark, [0, 0.25, 0.2]);
  const glass = new SphereGeometry(1, pieces(28, 8), pieces(18, 6), 0, Math.PI * 2, 0, Math.PI / 2);
  glass.rotateX(Math.PI / 2);
  glass.scale(0.188, 0.152, 0.022);
  glass.computeVertexNormals();
  parts.add(glass, shiny('#39413c', 0.1, 0.1, 1.1), [-0.058, 0.25, 0.204]);
  for (const y of [0.35, 0.285]) {
    parts.add(new CylinderGeometry(0.018, 0.021, 0.022, pieces(20, 8)), silver, [0.2, y, 0.214], [Math.PI / 2, 0, 0]);
  }
  for (let i = 0; i < 6; i++) parts.box([0.07, 0.004, 0.004], silver, [0.2, 0.13 + i * 0.016, 0.206]);
  for (const x of [-0.23, 0.23]) for (const z of [-0.08, 0.14]) leg(parts, 0.014, 0.01, 0.042, dark, [x, 0.021, z]);
  return parts.solid([0.56, 0.42, 0.36], [0, 0.25, 0.025]).solid([0.4, 0.3, 0.09], [0, 0.25, -0.17]).solid([0.48, 0.05, 0.25], [0, 0.025, 0.03]).build();
}

function mattress(): Group {
  const parts = new Parts();
  const rng = makeRng(71);
  const [width, length, thick] = [0.92, 1.88, 0.2];
  const cover = new MeshStandardMaterial({ map: once('ticking', ticking), roughness: 0.96 });
  parts.add(inMetres(new RoundedBoxGeometry(width, thick, length, pieces(6, 1), 0.055), 'x'), cover, [0, thick / 2, 0]);

  const pillow = new SphereGeometry(1, pieces(40, 12), pieces(28, 8));
  const p = pillow.getAttribute('position');
  const plump = (v: number, power: number) => Math.sign(v) * Math.abs(v) ** power;
  for (let i = 0; i < p.count; i++) {
    const x = plump(p.getX(i), 0.62);
    const z = plump(p.getZ(i), 0.62);
    // A dent where a head has been.
    const dent = 0.42 * Math.exp(-(x * x * 4 + z * z * 5));
    p.setXYZ(i, x * 0.33, (p.getY(i) - (p.getY(i) > 0 ? dent : 0)) * 0.075, z * 0.21);
  }
  pillow.computeVertexNormals();
  parts.add(pillow, dull('#c9c4b4', 0.95), [0.02, thick + 0.055, -length / 2 + 0.27], [0, 0.12, 0]);

  // The blanket lies over the foot end, hangs down both sides and is rucked up.
  const sheet = new PlaneGeometry(1.46, 1.1, pieces(90, 24), pieces(70, 18));
  sheet.rotateX(-Math.PI / 2);
  const b = sheet.getAttribute('position');
  const uv = new Float32Array(b.count * 2);
  const waves = Array.from({ length: 6 }, () => ({
    x: between(rng, -9, 9),
    z: between(rng, 4, 15),
    phase: rng() * 6.3,
    height: between(rng, 0.003, 0.009),
  }));
  const half = width / 2 + 0.012;
  for (let i = 0; i < b.count; i++) {
    const across = b.getX(i);
    const along = b.getZ(i);
    uv.set([across, along], i * 2);
    const over = Math.max(0, Math.abs(across) - half);
    const ruck = waves.reduce((sum, w) => sum + w.height * (1 + Math.sin(across * w.x + along * w.z + w.phase)), 0);
    const turned = 0.05 * Math.exp(-(((along + 0.5) / 0.06) ** 2));
    const ripple = Math.sin(along * 17 + across * 2) * 0.014 * Math.min(1, over * 8);
    b.setXYZ(
      i,
      Math.sign(across) * (Math.min(Math.abs(across), half) + over * 0.16 + ripple + (over > 0 ? ruck * 0.4 : 0)),
      Math.max(0.006, thick + 0.012 - over + (over > 0 ? 0 : ruck + turned)),
      along + Math.sin(across * 3.1) * 0.05,
    );
  }
  sheet.setAttribute('uv', new BufferAttribute(uv, 2));
  sheet.computeVertexNormals();
  parts.add(sheet, new MeshStandardMaterial({ map: once('blanket', blanketCheck), roughness: 1, side: DoubleSide }), [0, 0, 0.34]);
  return parts.solid([width, thick + 0.012, length], [0, (thick + 0.012) / 2, 0]).build();
}

const RUGS: Record<string, [ground: string, mid: string, light: string, dark: string]> = {
  red: ['#7a3b30', '#4d3a42', '#c0a477', '#2e2424'],
  blue: ['#46566b', '#7d4a3c', '#c2b48e', '#262c36'],
};

function rug(look: string): Group {
  const [ground, mid, light, dark] = RUGS[look] ?? RUGS.red!;
  const map = once(`rug-${look}`, () =>
    single(
      paint(768, 1152, (ctx) => {
        const rng = makeRng(229);
        ctx.fillStyle = dark;
        ctx.fillRect(0, 0, 768, 1152);
        const frame = (inset: number, colour: string) => {
          ctx.fillStyle = colour;
          ctx.fillRect(inset, inset, 768 - inset * 2, 1152 - inset * 2);
        };
        frame(18, light);
        frame(26, mid);
        frame(98, light);
        frame(106, ground);
        const flower = (x: number, y: number, r: number, turn: number) => {
          for (let k = 0; k < 8; k++) {
            const angle = turn + (k / 8) * Math.PI * 2;
            ctx.fillStyle = k % 2 ? light : dark;
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(angle) * r * 0.55, y + Math.sin(angle) * r * 0.55, r * 0.46, r * 0.17, angle, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = mid;
          ctx.beginPath();
          ctx.arc(x, y, r * 0.26, 0, Math.PI * 2);
          ctx.fill();
        };
        for (let i = 0; i < 15; i++) {
          flower(62, 62 + i * 73.4, 25, 0);
          flower(706, 62 + i * 73.4, 25, 0);
        }
        for (let i = 1; i < 9; i++) {
          flower(62 + i * 71.6, 62, 25, 0);
          flower(62 + i * 71.6, 1090, 25, 0);
        }
        // A stepped medallion down the middle, and a scatter of smaller flowers.
        for (const [cy, size] of [
          [320, 150],
          [576, 210],
          [832, 150],
        ] as const) {
          for (let step = 0; step < 4; step++) {
            ctx.fillStyle = [light, mid, ground, dark][step]!;
            const s = size * (1 - step * 0.2);
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const angle = (k / 8) * Math.PI * 2 + Math.PI / 8;
              ctx.lineTo(384 + Math.cos(angle) * s, cy + Math.sin(angle) * s * 0.86);
            }
            ctx.fill();
          }
          flower(384, cy, size * 0.36, 0.2);
        }
        for (const x of [176, 592]) for (let i = 0; i < 9; i++) flower(x + (i % 2 ? 24 : -24), 190 + i * 97, 30, i);
        // Worn pile: rows of knots, and paler where feet have been.
        for (let y = 0; y < 1152; y += 3) {
          ctx.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '255,240,214'},${rng() * 0.09})`;
          ctx.fillRect(0, y, 768, 2);
        }
        ctx.fillStyle = 'rgba(190,170,140,0.13)';
        ctx.beginPath();
        ctx.ellipse(420, 640, 210, 380, 0.2, 0, Math.PI * 2);
        ctx.fill();
        speckle(ctx, rng, 26000, 0.17);
      }),
    ),
  );
  const parts = new Parts();
  const [w, l, t] = [1.35, 2.02, 0.011];
  const pile = new PlaneGeometry(w, l);
  pile.rotateX(-Math.PI / 2);
  parts.add(pile, new MeshStandardMaterial({ map, roughness: 1 }), [0, t, 0]);
  const edge = dull('#6b6252', 1);
  parts.box([w, t - 0.001, l], edge, [0, t / 2 - 0.0005, 0]);
  const fringe = once('fringe', () => {
    const texture = tiled(
      paint(64, 32, (ctx) => {
        ctx.clearRect(0, 0, 64, 32);
        ctx.fillStyle = '#b8ab8c';
        for (let i = 0; i < 8; i++) ctx.fillRect(i * 8 + 1, 0, 4.5, 32);
      }),
      [0.064, 1],
    );
    return texture;
  });
  const threads = new MeshStandardMaterial({ map: fringe, roughness: 1, alphaTest: 0.5, side: DoubleSide });
  for (const end of [-1, 1]) {
    const strip = new PlaneGeometry(w, 0.04);
    strip.rotateX(-Math.PI / 2);
    const at = strip.getAttribute('position');
    const uvs = strip.getAttribute('uv');
    for (let i = 0; i < at.count; i++) uvs.setXY(i, at.getX(i), 0.5);
    parts.add(strip, threads, [0, 0.004, end * (l / 2 + 0.02)], [end * 0.12, 0, 0]);
  }
  return parts.solid([w, t, l + 0.04], [0, t / 2, 0]).build();
}

export const FURNITURE_MODELS: Record<string, (look: string) => Group> = {
  sofa,
  armchair,
  bookcase,
  chest: (look) => drawers(3, look),
  cabinet: (look) => drawers(1, look),
  wardrobe,
  diningTable,
  chair,
  coffeeTable,
  floorLamp,
  longcase,
  television,
  mattress,
  rug,
};
