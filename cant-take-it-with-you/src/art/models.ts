/**
 * Solid items, lying down as they'd be seen from above: x across, z towards you,
 * underside at y = 0. Metres.
 */
import { type Group, type MeshStandardMaterial, PlaneGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { dull, Parts, pieces, plate, shiny, tube, type XYZ } from './build';
import { EVERYDAY_MODELS } from './everyday';
import { FIND_MODELS } from './finds';
import { MACHINE_MODELS } from './machines';
import { FOOD_MODELS } from './food';
import { FURNITURE_MODELS } from './furniture';
import { HOUSEHOLD_MODELS } from './household';
import { ORNAMENT_MODELS } from './ornaments';
import { bumBag, toolBelt } from '../scene/bags';
import { once, paint, single, soft, speckle } from './paint';
import { CREATURE_MODELS } from './creatures';
import { PLUSH_MODELS } from './plush';
import { patrol, TOY_MODELS } from './toys';
import { CROP_MODELS } from './crops';
import { CURIO_MODELS } from './curios';
import { FITTING_MODELS } from './fittings';
import { INDUSTRY_MODELS } from './industry';
import { PAPER_MODELS } from './paper';
import { SIGN_MODELS } from './signs';
import { SPORT_MODELS } from './sport';
import { WEARABLE_MODELS } from './wearables';

const FLAT: XYZ = [-Math.PI / 2, 0, 0];

// Tin ---------------------------------------------------------------------------------

const TINS: Record<string, { paper: string; ink: string; title: string; under: string; fruit: string }> = {
  peaches: { paper: '#c98a3e', ink: '#f0e6cc', title: 'PEACHES', under: 'HALVES IN SYRUP', fruit: '#e2a65a' },
  tomatoes: { paper: '#8f3a30', ink: '#efe2c6', title: 'TOMATOES', under: 'WHOLE PEELED PLUM', fruit: '#c4523f' },
  rice: { paper: '#46627a', ink: '#efe8d6', title: 'RICE', under: 'CREAMED PUDDING', fruit: '#e8e0cb' },
};

function tin(look: string): Group {
  const { paper, ink, title, under, fruit } = TINS[look] ?? TINS.peaches!;
  const label = once(`tin-${look}`, () => {
    const texture = single(
      paint(1024, 330, (ctx) => {
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, 1024, 330);
        for (const middle of [0, 512, 1024]) {
          ctx.fillStyle = ink;
          ctx.textAlign = 'center';
          ctx.font = 'bold 58px Georgia, serif';
          ctx.fillText(title, middle, 92, 300);
          ctx.font = '21px Helvetica, Arial, sans-serif';
          ctx.fillText(under, middle, 126, 270);
          for (const [dx, dy, r] of [
            [-48, 216, 46],
            [46, 222, 42],
            [0, 246, 44],
          ] as const) {
            ctx.fillStyle = fruit;
            ctx.beginPath();
            ctx.arc(middle + dx, dy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(50,26,14,0.32)';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,246,224,0.3)';
            ctx.beginPath();
            ctx.ellipse(middle + dx - r * 0.3, dy - r * 0.35, r * 0.3, r * 0.2, -0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = ink;
        ctx.fillRect(0, 14, 1024, 5);
        ctx.fillRect(0, 311, 1024, 5);
        speckle(ctx, makeRng(131), 3500, 0.09);
      }),
    );
    return texture;
  });
  const metal = shiny('#a8a69f', 0.34, 0.9, 0.6);
  const wrap = shiny('#ffffff', 0.62, 0, 0.18);
  wrap.map = label;
  const r = 0.0355;
  const parts = new Parts();
  parts.rod(r, 0.074, wrap, [0, 0.037, 0], FLAT, 48);
  for (const end of [-1, 1]) {
    const ring = new TorusGeometry(r + 0.0004, 0.0013, pieces(8, 4), pieces(48, 8));
    parts.add(ring, metal, [0, 0.037, end * 0.0395]);
    parts.rod(r + 0.0002, 0.0035, metal, [0, 0.037, end * 0.0378], FLAT, 48);
    for (const groove of [0.028, 0.02]) parts.add(new TorusGeometry(groove, 0.0007, pieces(6, 4), pieces(40, 8)), metal, [0, 0.037, end * 0.0396]);
  }
  return parts.build();
}

// Batteries ---------------------------------------------------------------------------

function batteries(): Group {
  const wrap = once('battery', () =>
    single(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = '#23262a';
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#a9773f';
        ctx.fillRect(0, 0, 256, 76);
        ctx.fillStyle = '#e6dfcf';
        ctx.font = 'bold 44px Helvetica, Arial, sans-serif';
        for (const x of [-40, 88, 216]) {
          ctx.fillText('AA', x, 150);
          ctx.fillRect(x, 170, 60, 4);
        }
      }),
    ),
  );
  const body = shiny('#ffffff', 0.35, 0.2, 0.5);
  body.map = wrap;
  const steel = shiny('#a9a69f', 0.3, 0.95, 0.65);
  const card = dull('#7e2f2b', 0.7);
  const film = shiny('#dfe6ea', 0.12, 0, 1);
  Object.assign(film, { transparent: true, opacity: 0.16, depthWrite: false });
  const parts = new Parts();
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.0148;
    parts.rod(0.0071, 0.047, body, [x, 0.0082, 0.01], [-Math.PI / 2, i * 0.35, 0], 24);
    parts.rod(0.0066, 0.002, steel, [x, 0.0082, 0.0345], FLAT, 20);
    parts.rod(0.0066, 0.001, steel, [x, 0.0082, -0.0138], FLAT, 20);
    parts.rod(0.0027, 0.0025, steel, [x, 0.0082, -0.0152], FLAT, 14);
  }
  parts.box([0.062, 0.0014, 0.074], card, [0, 0.0007, 0]);
  parts.box([0.062, 0.0085, 0.017], card, [0, 0.0045, -0.0285]);
  const label = once('battery-card', () =>
    single(
      paint(256, 70, (ctx) => {
        ctx.fillStyle = '#7e2f2b';
        ctx.fillRect(0, 0, 256, 70);
        ctx.fillStyle = '#ece4d2';
        ctx.textAlign = 'center';
        ctx.font = 'bold 34px Helvetica, Arial, sans-serif';
        ctx.fillText('LONG LIFE', 128, 47);
      }),
    ),
  );
  parts.add(new PlaneGeometry(0.06, 0.0164), dull('#ffffff', 0.6, label), [0, 0.0089, -0.0285], FLAT);
  parts.add(new RoundedBoxGeometry(0.0605, 0.016, 0.055, pieces(3, 1), 0.006), film, [0, 0.0086, 0.0092]);
  return parts.build();
}

// Bandage -----------------------------------------------------------------------------

function bandage(): Group {
  const crepe = once('crepe', () =>
    single(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = '#d3c7ac';
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 4) {
          ctx.fillStyle = `rgba(110,88,58,${0.1 + 0.14 * ((y / 4) % 2)})`;
          ctx.fillRect(0, y, 256, 1.6);
        }
        speckle(ctx, makeRng(137), 6000, 0.12);
      }),
    ),
  );
  const spiral = once('crepe-end', () =>
    single(
      paint(128, 128, (ctx) => {
        ctx.fillStyle = '#cbbfa3';
        ctx.fillRect(0, 0, 128, 128);
        ctx.strokeStyle = 'rgba(96,76,50,0.6)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let a = 0; a < 62; a += 0.15) ctx.lineTo(64 + Math.cos(a) * a, 64 + Math.sin(a) * a);
        ctx.stroke();
      }),
    ),
  );
  const parts = new Parts();
  const cloth = dull('#ffffff', 1, crepe);
  parts.turned(
    [
      [0.0222, -0.037],
      [0.0236, -0.0355],
      [0.0238, 0],
      [0.0236, 0.0355],
      [0.0222, 0.037],
    ],
    cloth,
    [0, 0.0238, 0],
    FLAT,
  );
  const end = dull('#ffffff', 1, spiral);
  for (const side of [-1, 1]) {
    parts.rod(0.0224, 0.001, end, [0, 0.0238, side * 0.0368], FLAT, 32);
  }
  parts.rod(0.0242, 0.019, dull('#55705f', 0.75), [0, 0.0238, 0.002], FLAT, 32);
  parts.box([0.016, 0.0012, 0.004], dull('#e6dfce', 0.8), [0, 0.0479, 0.002]);
  parts.box([0.004, 0.0012, 0.013], dull('#e6dfce', 0.8), [0, 0.0479, 0.002]);
  // The loose end, pinned.
  parts.box([0.0014, 0.0008, 0.07], dull('#a08f6d', 1), [0.0135, 0.0436, 0], [0, 0, -0.6]);
  parts.rod(0.0006, 0.02, shiny('#c9c6bd', 0.25, 1, 1), [0.0142, 0.0436, 0.022], [Math.PI / 2, 0, 0], 8);
  return parts.build();
}

// Tin opener --------------------------------------------------------------------------

function tinOpener(look: string): Group {
  const enamel = shiny(look === 'red' ? '#8a332c' : '#4c6b58', 0.34, 0, 0.5);
  const steel = shiny('#9d9a93', 0.34, 0.95, 0.6);
  const parts = new Parts();
  // Two handles, slightly apart, meeting at the rivet.
  for (const side of [-1, 1]) {
    const grip = new RoundedBoxGeometry(0.0105, 0.011, 0.098, pieces(4, 1), 0.005);
    parts.add(grip, enamel, [side * 0.0125, 0.009, 0.033], [0, side * 0.1, 0]);
    parts.box([0.0085, 0.0032, 0.066], steel, [side * 0.0052, 0.008 + side * 0.0017, -0.036], [0, side * 0.13, 0]);
  }
  parts.rod(0.0062, 0.0085, steel, [0, 0.011, -0.03], undefined, 24);
  parts.rod(0.0036, 0.0105, steel, [0, 0.012, -0.03], undefined, 6);
  // Toothed feed wheel and the blade beside it.
  const round = pieces(36, 12);
  const teeth = Array.from({ length: round }, (_, i) => {
    const angle = (i / round) * Math.PI * 2;
    const r = i % 2 ? 0.0092 : 0.0077;
    return [Math.cos(angle) * r, Math.sin(angle) * r] as const;
  });
  parts.add(plate(teeth, 0.0024), steel, [-0.004, 0.0136, -0.06]);
  parts.rod(0.0082, 0.0014, steel, [0.0095, 0.0142, -0.066], [0.16, 0, 0], 28);
  // Butterfly key, lying across.
  parts.rod(0.0026, 0.013, steel, [-0.004, 0.0215, -0.06]);
  for (const side of [-1, 1]) {
    const about = pieces(24, 8);
    const wing = Array.from({ length: about }, (_, i) => {
      const angle = (i / about) * Math.PI * 2;
      return [side * (0.014 + Math.cos(angle) * 0.0125), Math.sin(angle) * (0.0074 + 0.0018 * Math.cos(angle))] as const;
    });
    parts.add(plate(wing, 0.0022, 0.0005), steel, [-0.004, 0.0262, -0.06], [0, 0.34, side * 0.07]);
  }
  return parts.build();
}

// Crowbar -----------------------------------------------------------------------------

function crowbar(): Group {
  const worn = once('crowbar', () =>
    single(
      paint(512, 128, (ctx) => {
        const rng = makeRng(139);
        ctx.fillStyle = '#3f5670';
        ctx.fillRect(0, 0, 512, 128);
        for (let i = 0; i < 190; i++) {
          const ends = rng() < 0.6 ? (rng() < 0.5 ? rng() * 90 : 512 - rng() * 90) : rng() * 512;
          ctx.fillStyle = rng() < 0.4 ? `rgba(120,74,46,${between(rng, 0.2, 0.6)})` : `rgba(150,146,138,${between(rng, 0.2, 0.7)})`;
          ctx.fillRect(ends, rng() * 128, between(rng, 2, 18), between(rng, 1, 5));
        }
        speckle(ctx, rng, 2500, 0.2);
      }),
    ),
  );
  const paintwork = shiny('#ffffff', 0.45, 0.35, 0.6);
  paintwork.map = worn;
  const steel = shiny('#827f79', 0.42, 0.9, 0.6);
  const parts = new Parts();
  const y = 0.0095;
  const hook: XYZ[] = [
    [0.0145, y, 0.154],
    [0.0145, y, 0.06],
    [0.0145, y, -0.06],
    [0.0145, y, -0.128],
    [0.01, y, -0.152],
    [-0.006, y, -0.163],
    [-0.02, y, -0.153],
    [-0.0255, y, -0.136],
  ];
  parts.add(tube(hook, 0.0083, 90, 6), paintwork);
  const claw = plate(
    [
      [-0.0085, 0],
      [0.0085, 0],
      [0.0115, 0.03],
      [0.0022, 0.034],
      [0, 0.012],
      [-0.0022, 0.034],
      [-0.0115, 0.03],
    ],
    0.0042,
    0.0008,
  );
  parts.add(claw, steel, [-0.0252, y - 0.003, -0.14], [0, -0.2, 0]);
  const chisel = plate(
    [
      [-0.008, -0.006],
      [0.008, -0.006],
      [0.0118, 0.021],
      [-0.0118, 0.021],
    ],
    0.004,
    0.0012,
  );
  parts.add(chisel, steel, [0.0145, y - 0.003, 0.151]);
  return parts.build();
}

function screwdriver(look: string): Group {
  const grip = shiny({ red: '#a33a2a', yellow: '#c99a2e' }[look] ?? '#a33a2a', 0.35, 0, 0.4);
  const dark = dull('#26221e', 0.7);
  const steel = shiny('#a19d95', 0.3, 0.95, 0.65);
  const parts = new Parts();
  const y = 0.0155;
  // A fluted handle, turned about its own length.
  parts.turned(
    [
      [0, -0.108],
      [0.009, -0.1075],
      [0.0135, -0.1],
      [0.0145, -0.07],
      [0.0125, -0.04],
      [0.0095, -0.022],
      [0.0115, -0.014],
      [0.0075, -0.008],
      [0, -0.008],
    ],
    grip,
    [0, y, 0],
    [Math.PI / 2, 0, 0],
  );
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3;
    parts.box([0.0035, 0.0022, 0.05], dark, [Math.sin(turn) * 0.0138, y + Math.cos(turn) * 0.0138, -0.073], [0, 0, -turn]);
  }
  parts.rod(0.0033, 0.1, steel, [0, y, 0.042], [Math.PI / 2, 0, 0], 12);
  parts.add(
    plate(
      [
        [-0.0033, 0],
        [0.0033, 0],
        [0.0046, 0.008],
        [0.0034, 0.017],
        [-0.0034, 0.017],
        [-0.0046, 0.008],
      ],
      0.0016,
      0.0004,
    ),
    steel,
    [0, y - 0.0008, 0.09],
  );
  return parts.solid([0.029, 0.029, 0.1], [0, y, -0.058]).solid([0.012, 0.012, 0.115], [0, y, 0.05]).build();
}

/** Open at one end and a ring at the other. */
function spanner(): Group {
  const steel = shiny('#8f8b84', 0.34, 0.95, 0.6);
  const parts = new Parts();
  const y = 0.0015;
  parts.add(
    plate(
      [
        [-0.0075, -0.082],
        [0.0075, -0.082],
        [0.006, -0.03],
        [0.006, 0.03],
        [0.0085, 0.07],
        [0.02, 0.078],
        [0.0262, 0.092],
        [0.0215, 0.109],
        [0.0125, 0.113],
        [0.0098, 0.092],
        [0.001, 0.0885],
        [-0.0075, 0.0945],
        [-0.0068, 0.1125],
        [-0.0165, 0.1105],
        [-0.0232, 0.096],
        [-0.0195, 0.0805],
        [-0.0085, 0.07],
        [-0.006, 0.03],
        [-0.006, -0.03],
      ],
      0.008,
      0.0016,
    ),
    steel,
    [0, y, 0],
  );
  parts.add(new TorusGeometry(0.0135, 0.0052, pieces(10, 6), pieces(28, 12)), steel, [0, y + 0.0045, -0.0945], [Math.PI / 2, 0, 0]);
  return parts.solid([0.018, 0.011, 0.17], [0, 0.0062, 0]).solid([0.048, 0.011, 0.036], [0, 0.0062, 0.094]).solid([0.037, 0.011, 0.037], [0, 0.0062, -0.0945]).build();
}

// Cutlery -----------------------------------------------------------------------------

function cutlery(look: string): Group {
  const steel = shiny('#a9a69f', 0.27, 1, 0.62);
  const parts = new Parts();
  const handle = [
    [0.0034, -0.008],
    [0.0036, 0.03],
    [0.0072, 0.068],
    [0.0076, 0.08],
    [0.0052, 0.0845],
    [0, 0.0855],
    [-0.0052, 0.0845],
    [-0.0076, 0.08],
    [-0.0072, 0.068],
    [-0.0036, 0.03],
    [-0.0034, -0.008],
  ] as const;
  const bend = (geometry: ReturnType<typeof plate>) => {
    // Handles rise a little towards the middle, so they catch the light.
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      p.setY(i, p.getY(i) + 0.0055 * Math.exp(-(((z + 0.012) / 0.03) ** 2)) + (z < -0.05 ? (-0.05 - z) * 0.09 : 0));
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  if (look === 'knife') {
    const blade = [
      [0.0052, 0.004],
      [0.0082, -0.02],
      [0.0088, -0.06],
      [0.0062, -0.079],
      [0, -0.0845],
      [-0.0056, -0.08],
      [-0.0056, 0.004],
    ] as const;
    parts.add(plate(blade, 0.0012, 0.0004), steel, [0, 0.0032, 0]);
    parts.add(new RoundedBoxGeometry(0.0125, 0.0066, 0.084, pieces(4, 1), 0.0031), steel, [0, 0.0036, 0.043]);
    return parts.build();
  }
  parts.add(bend(plate(handle, 0.0018, 0.0006)), steel, [0, 0.0006, 0]);
  if (look === 'spoon') {
    parts.add(bend(plate([[0.0033, -0.006], [0.0052, -0.03], [-0.0052, -0.03], [-0.0033, -0.006]], 0.0018, 0.0006)), steel, [0, 0.0006, 0]);
    const steps = 14;
    const rounds = 32;
    // A shallow bowl, as rings from the middle out.
    const bowl = new PlaneGeometry(1, 1, rounds, steps);
    const p = bowl.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const angle = (p.getX(i) + 0.5) * Math.PI * 2;
      const out = p.getY(i) + 0.5;
      const narrow = 1 - 0.17 * Math.sin(angle);
      p.setXYZ(i, Math.cos(angle) * out * 0.0152 * narrow, 0.0015 + out ** 2.2 * 0.0062, -0.0515 + Math.sin(angle) * out * -0.0268);
    }
    bowl.computeVertexNormals();
    steel.side = 2;
    parts.add(bowl, steel);
  } else {
    const prongs = [-1.5, -0.5, 0.5, 1.5].map((n) => n * 0.0052);
    const outline: [number, number][] = [
      [0.0034, -0.006],
      [0.0068, -0.024],
      [0.0094, -0.042],
    ];
    for (const x of [...prongs].reverse()) {
      outline.push([x + 0.0016, -0.046], [x + 0.0011, -0.0835], [x - 0.0011, -0.0835], [x - 0.0016, -0.046]);
    }
    outline.push([-0.0094, -0.042], [-0.0068, -0.024], [-0.0034, -0.006]);
    parts.add(bend(plate(outline, 0.0015, 0.0005)), steel, [0, 0.0007, 0]);
  }
  return parts.build();
}

// Phone charger -----------------------------------------------------------------------

function charger(look: string): Group {
  const plastic = shiny(look === 'black' ? '#262525' : '#c2beb3', 0.42, 0, 0.25);
  const brass = shiny('#b49a5c', 0.3, 0.95, 1);
  const parts = new Parts();
  // Cable wound round a hand a few times, then its tail tucked through.
  const rng = makeRng(149);
  const loops: XYZ[] = Array.from({ length: 58 }, (_, i) => {
    const angle = i * 0.44;
    const r = 0.029 + 0.0055 * Math.sin(i * 1.9) + between(rng, -0.0015, 0.0015);
    return [Math.cos(angle) * r * 1.12, 0.0035 + (i / 58) * 0.011 + 0.002 * Math.sin(i * 2.7), Math.sin(angle) * r];
  });
  parts.add(tube(loops, 0.0017, 460, 6), plastic);
  parts.add(
    tube(
      [
        [-0.03, 0.016, 0.006],
        [-0.014, 0.0205, 0.002],
        [0.006, 0.0212, 0.008],
        [0.021, 0.018, 0.024],
      ],
      0.0017,
      40,
      6,
    ),
    plastic,
  );
  // Three-pin plug, face up, and the small end.
  parts.add(new RoundedBoxGeometry(0.036, 0.016, 0.036, pieces(4, 1), 0.004), plastic, [-0.004, 0.012, -0.008], [0, 0.3, 0]);
  for (const [x, z, w, l] of [
    [0, -0.0085, 0.0042, 0.0082],
    [-0.0082, 0.0075, 0.0064, 0.004],
    [0.0082, 0.0075, 0.0064, 0.004],
  ] as const) {
    const cos = Math.cos(0.3);
    const sin = Math.sin(0.3);
    parts.box([w, 0.012, l], brass, [-0.004 + x * cos + z * sin, 0.025, -0.008 - x * sin + z * cos], [0, 0.3, 0]);
  }
  parts.add(new RoundedBoxGeometry(0.0105, 0.0062, 0.02, pieces(3, 1), 0.0022), plastic, [0.0265, 0.0165, 0.0315], [0, 0.7, 0]);
  parts.box([0.0068, 0.002, 0.007], shiny('#bdbab2', 0.25, 1, 1), [0.0344, 0.0165, 0.0408], [0, 0.7, 0]);
  return parts.build();
}

// Reading glasses ---------------------------------------------------------------------

function glasses(look: string): Group {
  const frame = shiny(look === 'black' ? '#1f1d1c' : '#4a2a17', 0.28, 0, 0.4);
  const tape = dull('#ddd6c4', 0.8);
  const lens = shiny('#dfe8ea', 0.05, 0, 0.8);
  Object.assign(lens, { transparent: true, opacity: 0.2, depthWrite: false });
  const parts = new Parts();
  // Folded, lying on its arms with the lenses up. The long way runs along z.
  for (const side of [-1, 1]) {
    const rim: XYZ[] = Array.from({ length: 20 }, (_, i) => {
      const angle = (i / 20) * Math.PI * 2;
      const square = 1 - 0.09 * Math.cos(angle * 4);
      return [Math.cos(angle) * 0.0195 * square, 0.0165, side * 0.0345 + Math.sin(angle) * 0.0258 * square];
    });
    parts.add(tube(rim, 0.0021, 72, 8, true), frame);
    const glass = rim.map(([x, , z]) => [x, z - side * 0.0345] as const);
    parts.add(plate(glass, 0.001, 0), lens, [0, 0.0162, side * 0.0345]);
    parts.box([0.006, 0.0055, 0.0062], frame, [-0.0105, 0.0148, side * 0.0632]);
    const arm: XYZ[] = [
      [-0.0105, 0.0085 + side * 0.0025, side * 0.063],
      [-0.0095, 0.0078 + side * 0.0025, 0],
      [-0.008, 0.0068 + side * 0.0025, side * -0.036],
      [0.0065, 0.005 + side * 0.0025, side * -0.0585],
    ];
    parts.add(tube(arm, 0.0021, 40, 8), frame);
  }
  parts.add(
    tube(
      [
        [-0.0035, 0.0168, -0.0105],
        [-0.0085, 0.0178, 0],
        [-0.0035, 0.0168, 0.0105],
      ],
      0.0023,
      24,
      8,
    ),
    frame,
  );
  parts.add(new RoundedBoxGeometry(0.0082, 0.0076, 0.0135, pieces(3, 1), 0.0024), tape, [-0.0102, 0.0135, 0.0585]);
  // A plain block to land on. The shape of the frame has so many little faces that it sank into the floor.
  return parts.solid([0.04, 0.0186, 0.133], [0.0005, 0.0096, 0]).build();
}

// Toy diver ---------------------------------------------------------------------------

function figure(look: string): Group {
  if (look !== 'orange' && look !== 'yellow') return patrol(look);
  const suit = shiny(look === 'yellow' ? '#b8963c' : '#b8602f', 0.5, 0, 0.25);
  const brass = shiny('#a98445', 0.36, 0.6, 0.9);
  const dark = shiny('#2c2a2a', 0.4, 0, 0.5);
  const glass = shiny('#6f949b', 0.12, 0, 1.2);
  const parts = new Parts();
  const y = 0.0118;
  // On its back, head away from you.
  parts.ball([0.0128, 0.0102, 0.0165], suit, [0, y, 0.0005]);
  parts.ball([0.0116, 0.0092, 0.0095], suit, [0, y - 0.0008, 0.0125]);
  for (const side of [-1, 1]) {
    parts.ball([0.0056, 0.0056, 0.0066], suit, [side * 0.0125, y, -0.0085]);
    parts.add(
      tube(
        [
          [side * 0.0122, y, -0.0082],
          [side * 0.0182, y - 0.001, -0.0005],
          [side * 0.0205, y - 0.0025, 0.0085],
        ],
        0.0043,
        16,
        12,
      ),
      suit,
    );
    parts.ball([0.0046, 0.0044, 0.0052], dark, [side * 0.0211, y - 0.003, 0.0125]);
    parts.add(new TorusGeometry(0.0043, 0.0011, pieces(8, 4), pieces(20, 8)), dark, [side * 0.0208, y - 0.0028, 0.0092], [0, side * 0.2, 0]);
    parts.add(
      tube(
        [
          [side * 0.0055, y - 0.001, 0.014],
          [side * 0.0074, y - 0.0015, 0.0235],
          [side * 0.0078, y - 0.0018, 0.033],
        ],
        0.0053,
        16,
        12,
      ),
      suit,
    );
    parts.add(new RoundedBoxGeometry(0.0115, 0.0165, 0.0095, pieces(3, 1), 0.0032), dark, [side * 0.0081, y - 0.0005, 0.0373]);
  }
  parts.box([0.0262, 0.0165, 0.0034], dark, [0, y, 0.0092]);
  parts.box([0.0068, 0.003, 0.0052], brass, [0, y + 0.0088, 0.0092]);
  // Helmet: collar, dome, three ports with bars.
  parts.add(new TorusGeometry(0.0112, 0.0027, pieces(10, 4), pieces(32, 8)), brass, [0, y, -0.0128]);
  parts.ball([0.0128, 0.0125, 0.0128], brass, [0, y + 0.0004, -0.0245], undefined, 32);
  parts.add(new TorusGeometry(0.0062, 0.0014, pieces(8, 4), pieces(28, 8)), brass, [0, y + 0.0112, -0.0247], [Math.PI / 2, 0, 0]);
  parts.ball([0.006, 0.0022, 0.006], glass, [0, y + 0.0112, -0.0247]);
  for (const x of [-0.0021, 0.0021]) parts.box([0.0008, 0.001, 0.0118], brass, [x, y + 0.0134, -0.0247]);
  for (const side of [-1, 1]) {
    parts.add(new TorusGeometry(0.0038, 0.0011, pieces(8, 4), pieces(20, 8)), brass, [side * 0.0118, y + 0.0035, -0.0247], [0, Math.PI / 2, 0]);
  }
  if (look === 'yellow') {
    parts.rod(0.0032, 0.006, dark, [0, y + 0.0042, -0.037], FLAT);
    parts.ball([0.0028, 0.0028, 0.0016], shiny('#e8dfb8', 0.2, 0, 1), [0, y + 0.0042, -0.0402]);
  } else {
    parts.add(
      tube(
        [
          [0.0098, y + 0.001, -0.032],
          [0.0185, y - 0.002, -0.026],
          [0.0165, y - 0.005, -0.012],
        ],
        0.0014,
        20,
        8,
      ),
      dark,
    );
  }
  return parts.build();
}

// Wedding photo -----------------------------------------------------------------------

/** With the leg at the back folded out, for standing on a shelf. */
const photoStanding = () => photo('standing');

function photo(pose = ''): Group {
  const print = once('wedding', () =>
    single(
      paint(420, 540, (ctx) => {
        const rng = makeRng(151);
        ctx.fillStyle = '#a7a488';
        ctx.fillRect(0, 0, 420, 540);
        soft(ctx, 3, (far) => {
          far.fillStyle = '#c9c4ac';
          far.fillRect(0, 0, 420, 90);
          far.fillStyle = '#9c927a';
          far.fillRect(40, 30, 340, 380);
          for (let row = 0; row < 16; row++) {
            for (let col = 0; col < 9; col++) {
              far.fillStyle = `rgba(${between(rng, 90, 180)},${between(rng, 84, 160)},${between(rng, 64, 130)},0.3)`;
              far.fillRect(40 + col * 38 + (row % 2) * 19, 30 + row * 24, 34, 21);
            }
          }
          far.fillStyle = '#4b3f33';
          far.beginPath();
          far.moveTo(128, 410);
          far.lineTo(128, 180);
          far.quadraticCurveTo(136, 88, 210, 62);
          far.quadraticCurveTo(284, 88, 292, 180);
          far.lineTo(292, 410);
          far.fill();
          far.fillStyle = '#8f8c72';
          far.fillRect(0, 404, 420, 140);
        });
        soft(ctx, 1.6, (near) => {
          // Him.
          near.fillStyle = '#34343a';
          near.beginPath();
          near.moveTo(214, 500);
          near.lineTo(218, 262);
          near.quadraticCurveTo(262, 226, 306, 262);
          near.lineTo(312, 500);
          near.fill();
          near.fillStyle = '#e0d8c4';
          near.beginPath();
          near.moveTo(250, 244);
          near.lineTo(274, 244);
          near.lineTo(262, 316);
          near.fill();
          near.fillStyle = '#6b4b52';
          near.fillRect(258, 250, 8, 58);
          near.fillStyle = '#c69f82';
          near.beginPath();
          near.ellipse(262, 208, 22, 29, 0, 0, Math.PI * 2);
          near.fill();
          near.fillStyle = '#4a382c';
          near.beginPath();
          near.ellipse(262, 190, 25, 18, 0, Math.PI, 0);
          near.fill();
          // Her.
          near.fillStyle = '#e9e3d2';
          near.beginPath();
          near.moveTo(148, 270);
          near.quadraticCurveTo(176, 246, 204, 270);
          near.lineTo(204, 344);
          near.quadraticCurveTo(262, 440, 250, 512);
          near.lineTo(84, 512);
          near.quadraticCurveTo(100, 420, 150, 344);
          near.fill();
          near.fillStyle = 'rgba(240,236,224,0.66)';
          near.beginPath();
          near.moveTo(176, 184);
          near.quadraticCurveTo(108, 236, 112, 420);
          near.lineTo(152, 400);
          near.lineTo(158, 260);
          near.fill();
          near.fillStyle = '#cda68a';
          near.beginPath();
          near.ellipse(177, 222, 19, 26, 0, 0, Math.PI * 2);
          near.fill();
          near.fillStyle = '#6a4a34';
          near.beginPath();
          near.ellipse(177, 206, 22, 16, 0, Math.PI, 0);
          near.fill();
          for (let i = 0; i < 26; i++) {
            near.fillStyle = ['#b7626a', '#e6d9c0', '#6e7f56'][i % 3]!;
            near.beginPath();
            near.arc(196 + between(rng, -20, 20), 352 + between(rng, -15, 18), between(rng, 4, 8), 0, Math.PI * 2);
            near.fill();
          }
        });
        // Colours gone warm with age.
        ctx.fillStyle = 'rgba(196,140,70,0.17)';
        ctx.fillRect(0, 0, 420, 540);
        speckle(ctx, rng, 5000, 0.07);
      }),
    ),
  );
  const wood = dull('#5a3b26', 0.55);
  const parts = new Parts();
  const w = 0.138;
  const l = 0.172;
  const bar = 0.0145;
  for (const side of [-1, 1]) {
    parts.add(new RoundedBoxGeometry(bar, 0.0145, l, pieces(3, 1), 0.0036), wood, [side * (w / 2 - bar / 2), 0.0075, 0]);
    parts.add(new RoundedBoxGeometry(w, 0.0145, bar, pieces(3, 1), 0.0036), wood, [0, 0.0075, side * (l / 2 - bar / 2)]);
  }
  parts.box([w - 0.01, 0.005, l - 0.01], dull('#cfc6b0', 0.9), [0, 0.003, 0]);
  parts.add(new PlaneGeometry(w - bar * 2 - 0.012, l - bar * 2 - 0.012), dull('#ffffff', 0.5, print), [0, 0.0058, 0], FLAT);
  const glass = shiny('#eef2f2', 0.04, 0, 1);
  Object.assign(glass, { transparent: true, opacity: 0.1, depthWrite: false });
  parts.add(new PlaneGeometry(w - bar * 2, l - bar * 2), glass, [0, 0.0094, 0], FLAT);
  if (pose === 'standing') {
    parts.box([0.032, 0.0022, 0.1134], dull('#4b3b2c', 0.9), [0, -0.0332, 0.026], [0.6256, 0, 0]);
    parts.solid([w, 0.0145, l], [0, 0.0073, 0]).solid([0.032, 0.003, 0.1134], [0, -0.0332, 0.026], [0.6256, 0, 0]);
  }
  return parts.build();
}

// Teddy bear --------------------------------------------------------------------------

/** The fur, shared by the bear lying down and the bear sitting up. */
function plushFor(look: string) {
  const tone = look === 'brown' ? ['#7a5638', '#b0906a'] : ['#b88a50', '#d8bd8e'];
  const fur = (name: string, colour: string) =>
    once(`fur-${look}-${name}`, () => {
      const rng = makeRng(157);
      const texture = single(
        paint(512, 512, (ctx) => {
          ctx.fillStyle = colour;
          ctx.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 15000; i++) {
            const x = rng() * 512;
            const y = rng() * 512;
            const angle = Math.sin(x * 0.02) + Math.cos(y * 0.025) + between(rng, -0.8, 0.8);
            const length = between(rng, 5, 13);
            ctx.strokeStyle = rng() < 0.52 ? `rgba(44,26,12,${between(rng, 0.1, 0.3)})` : `rgba(255,236,200,${between(rng, 0.1, 0.32)})`;
            ctx.lineWidth = between(rng, 0.8, 1.7);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
            ctx.stroke();
          }
        }),
      );
      return texture;
    });
  const plush = (name: string, colour: string): MeshStandardMaterial => {
    const map = fur(name, colour);
    const material = dull('#ffffff', 1, map);
    material.bumpMap = map;
    material.bumpScale = 2.4;
    return material;
  };
  return { coat: plush('coat', tone[0]!), pale: plush('pale', tone[1]!) };
}

/** Sitting up, legs out, arms at its sides. */
function bearSitting(look: string): Group {
  const { coat, pale } = plushFor(look);
  const nose = dull('#2a1d18', 0.55);
  const eye = shiny('#140d0a', 0.16, 0, 0.5);
  const thread = dull('#3a2a22', 0.9);
  const parts = new Parts();
  parts.ball([0.041, 0.045, 0.035], coat, [0, 0.043, -0.006], [-0.08, 0, 0], 36);
  parts.ball([0.029, 0.033, 0.012], pale, [0, 0.044, 0.0205], [-0.1, 0, 0], 28);
  parts.ball([0.037, 0.034, 0.0325], coat, [0, 0.108, 0], [0.12, 0, 0], 36);
  parts.ball([0.0185, 0.0148, 0.0155], pale, [0, 0.0995, 0.026], undefined, 28);
  for (const side of [-1, 1]) {
    parts.ball([0.0155, 0.0145, 0.0085], coat, [side * 0.032, 0.1345, -0.001], [0, 0, side * -0.4], 24);
    parts.ball([0.0098, 0.0092, 0.0048], pale, [side * 0.0318, 0.1335, 0.0052], [0, 0, side * -0.4], 20);
    parts.ball([0.0165, 0.034, 0.0165], coat, [side * 0.047, 0.052, 0.012], [-0.5, 0, side * 0.42], 28);
    parts.ball([0.0112, 0.0112, 0.0082], pale, [side * 0.0572, 0.026, 0.0315], [0.5, 0, 0], 20);
    parts.ball([0.0195, 0.0195, 0.0345], coat, [side * 0.0315, 0.0195, 0.041], [0, side * 0.36, 0], 28);
    parts.ball([0.0168, 0.018, 0.0085], pale, [side * 0.0425, 0.0205, 0.0685], [0, side * 0.36, 0], 24);
    parts.ball([0.0036, 0.0036, 0.0028], eye, [side * 0.0142, 0.1145, 0.029], undefined, 16);
  }
  parts.ball([0.0062, 0.0046, 0.0042], nose, [0, 0.1045, 0.0408], undefined, 18);
  for (const side of [-1, 1]) {
    parts.add(
      tube(
        [
          [0, 0.1005, 0.0415],
          [0, 0.0955, 0.0413],
          [side * 0.0052, 0.0915, 0.039],
        ],
        0.0007,
        14,
        5,
      ),
      thread,
    );
  }
  return parts.build();
}

function bear(look: string): Group {
  const { coat, pale } = plushFor(look);
  const nose = dull('#2a1d18', 0.55);
  const eye = shiny('#140d0a', 0.16, 0, 0.5);
  const thread = dull('#3a2a22', 0.9);
  const odd = dull('#8c3b34', 0.9);
  const parts = new Parts();
  // On its back, looking up, head away from you.
  parts.ball([0.041, 0.034, 0.043], coat, [0, 0.034, 0.018], undefined, 36);
  parts.ball([0.03, 0.012, 0.031], pale, [0, 0.0585, 0.02], undefined, 28);
  parts.ball([0.037, 0.0325, 0.034], coat, [0, 0.037, -0.046], undefined, 36);
  parts.ball([0.0185, 0.0155, 0.0148], pale, [0, 0.0625, -0.0385], undefined, 28);
  for (const side of [-1, 1]) {
    parts.ball([0.0155, 0.0085, 0.0145], coat, [side * 0.0325, 0.036, -0.0715], [0, side * -0.4, 0], 24);
    parts.ball([0.0098, 0.0048, 0.0092], pale, [side * 0.0322, 0.0418, -0.0705], [0, side * -0.4, 0], 20);
    parts.ball([0.0172, 0.0168, 0.0335], coat, [side * 0.0545, 0.0265, 0.0015], [0.1, side * 0.95, 0], 28);
    parts.ball([0.0115, 0.0085, 0.0115], pale, [side * 0.0742, 0.031, 0.0138], [0, 0, side * -0.5], 20);
    parts.ball([0.0198, 0.02, 0.0335], coat, [side * 0.0295, 0.0235, 0.056], [0.1, side * 0.36, 0], 28);
    parts.ball([0.0165, 0.0185, 0.0085], pale, [side * 0.0375, 0.0285, 0.0795], [-0.4, side * 0.3, 0], 24);
    parts.ball([0.0036, 0.0028, 0.0036], eye, [side * 0.0142, 0.0655, -0.0535], undefined, 16);
  }
  parts.ball([0.0062, 0.0042, 0.0046], nose, [0, 0.0772, -0.0435], undefined, 18);
  parts.add(
    tube(
      [
        [0, 0.0785, -0.0398],
        [0, 0.0778, -0.0345],
        [0.0052, 0.0752, -0.0305],
      ],
      0.0007,
      18,
      5,
    ),
    thread,
  );
  parts.add(
    tube(
      [
        [0, 0.0778, -0.0345],
        [-0.0052, 0.0752, -0.0305],
      ],
      0.0007,
      10,
      5,
    ),
    thread,
  );
  // The mended ear, in the wrong colour of thread.
  for (let i = 0; i < 6; i++) {
    parts.rod(0.0006, 0.0062, odd, [0.0202 + i * 0.0034, 0.0452 - i * 0.0009, -0.0655 + i * 0.0026], [Math.PI / 2, 0.5, 0.4], 6);
  }
  return parts.build();
}

export const MODELS: Record<string, (look: string, ajar?: readonly number[]) => Group> = {
  tin,
  batteries,
  bandage,
  tinOpener,
  crowbar,
  screwdriver,
  spanner,
  cutlery,
  charger,
  glasses,
  figure,
  photo: () => photo(),
  photoStanding,
  bear,
  bearSitting,
  ...ORNAMENT_MODELS,
  ...FURNITURE_MODELS,
  ...HOUSEHOLD_MODELS,
  ...FOOD_MODELS,
  ...FIND_MODELS,
  ...MACHINE_MODELS,
  ...EVERYDAY_MODELS,
  ...WEARABLE_MODELS,
  ...PLUSH_MODELS,
  ...TOY_MODELS,
  ...CREATURE_MODELS,
  ...CURIO_MODELS,
  ...PAPER_MODELS,
  ...FITTING_MODELS,
  ...SPORT_MODELS,
  ...INDUSTRY_MODELS,
  ...SIGN_MODELS,
  ...CROP_MODELS,
  bumBag,
  toolBelt,
};
