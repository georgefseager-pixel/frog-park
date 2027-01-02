/** What people collected, or played, or couldn't leave alone. Tall things are made standing up, facing +z. Metres. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, type Group, type MeshStandardMaterial, MeshStandardMaterial as Standard, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { lying, settled, picture } from './ornaments';
import { speckle } from './paint';
import { inMetres, plank, wood } from './surfaces';
import { water } from './water';

const brass = () => shiny('#a5874a', 0.3, 0.85, 0.9);
const black = () => shiny('#24252a', 0.42, 0, 0.4);
/** Lies on its side, with its round faces to the front and back. */
const FACE: XYZ = [Math.PI / 2, 0, 0];

// Clocks ------------------------------------------------------------------------------

function dial(key: string, ground: string, ink: string, roman: boolean, hour: number, minute: number, hands = true): MeshStandardMaterial {
  const map = picture(`dial-${key}`, 256, 256, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 256, 256);
    ctx.translate(128, 128);
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 25px Georgia, serif';
    const names = roman ? ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'] : ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
    names.forEach((name, i) => {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillText(name, Math.sin(a) * 92, -Math.cos(a) * 92);
    });
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      ctx.lineWidth = i % 5 ? 1.5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 111, -Math.cos(a) * 111);
      ctx.lineTo(Math.sin(a) * 118, -Math.cos(a) * 118);
      ctx.stroke();
    }
    // Once a clock's going, its hands are real ones.
    for (const [turn, long, wide] of hands ? ([[(hour + minute / 60) / 12, 54, 8], [minute / 60, 86, 5]] as const) : []) {
      ctx.save();
      ctx.rotate(turn * Math.PI * 2);
      ctx.fillRect(-wide / 2, -long, wide, long + 12);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, 7);
    ctx.fill();
  });
  return new Standard({ map, roughness: 0.6 });
}
/** A round face, looking along +z. */
function face(parts: Parts, r: number, material: MeshStandardMaterial, at: XYZ): void {
  const disc = new CylinderGeometry(r, r, 0.001, pieces(36, 12));
  // So that twelve comes out at the top once it's tipped forward.
  disc.rotateY(Math.PI / 2);
  parts.add(disc, material, at, FACE);
}

function mantelClock(look: string, [going = 0]: State = []): Group {
  const slate = look === 'slate';
  const timber = slate ? shiny('#2c2d31', 0.35, 0, 0.4) : wood('mahogany');
  const parts = new Parts();
  plank(parts, [0.26, 0.022, 0.118], timber, [0, 0.011, 0]);
  if (slate) {
    parts.box([0.226, 0.12, 0.096], timber, [0, 0.082, 0]);
    parts.box([0.25, 0.016, 0.112], timber, [0, 0.15, 0]);
    parts.box([0.13, 0.03, 0.09], timber, [0, 0.173, 0]);
    for (const side of [-1, 1]) parts.rod(0.0095, 0.118, brass(), [side * 0.098, 0.081, 0.049], undefined, 14);
  } else {
    // A hump like a policeman's helmet.
    const outline = Array.from({ length: 33 }, (_, i): [number, number] => {
      const t = i / 32;
      const x = -0.122 + t * 0.244;
      return [x, 0.022 + 0.045 + 0.1 * Math.exp(-((x / 0.062) ** 2))];
    });
    const body = plate([[-0.122, 0.022], ...outline, [0.122, 0.022]].map(([x, y]) => [x!, -y!] as [number, number]), 0.084, 0.002);
    body.rotateX(Math.PI / 2);
    parts.add(inMetres(body, 'x', 3), timber, [0, 0, -0.042]);
  }
  const y = slate ? 0.085 : 0.104;
  parts.add(new TorusGeometry(0.0475, 0.0045, pieces(8, 4), pieces(40, 12)), brass(), [0, y, 0.0495]);
  face(parts, 0.0468, dial(`mantel-${look}-${going}`, '#d9d0b6', '#2a231c', true, slate ? 2 : 9, slate ? 20 : 41, !going), [0, y, 0.0487]);
  return lying(parts.build());
}

function alarmClock(look: string): Group {
  const paint = shiny({ red: '#8e3128', green: '#4e6a58' }[look] ?? '#a7a8a2', 0.3, look === 'chrome' ? 0.85 : 0.1, 0.7);
  const metal = shiny('#a7a8a2', 0.28, 0.85, 0.9);
  const parts = new Parts();
  parts.rod(0.048, 0.042, paint, [0, 0.062, 0], FACE, 36);
  parts.add(new TorusGeometry(0.046, 0.0035, pieces(8, 4), pieces(36, 12)), metal, [0, 0.062, 0.021]);
  face(parts, 0.0445, dial(`alarm-${look}`, '#e0dac6', '#26221d', false, 6, 35), [0, 0.062, 0.0217]);
  for (const side of [-1, 1]) {
    parts.turned([[0.021, 0], [0.019, 0.01], [0.011, 0.017], [0, 0.019]], metal, [side * 0.024, 0.1085, 0], [0, 0, side * -0.42]);
    parts.rod(0.003, 0.03, metal, [side * 0.026, 0.0105, 0.004], [0, 0, side * 0.5], 8);
    parts.ball([0.0045, 0.0045, 0.0045], metal, [side * 0.0335, 0.0045, 0.004], undefined, 10);
  }
  parts.rod(0.0022, 0.03, metal, [0, 0.12, 0], undefined, 8);
  parts.ball([0.005, 0.007, 0.005], metal, [0, 0.134, 0], undefined, 10);
  return lying(parts.build());
}

// Somebody's animals ------------------------------------------------------------------

const furry = (key: string, base: string, dark: string, light: string) =>
  new Standard({
    roughness: 1,
    map: picture(`fur-${key}`, 256, 256, (ctx) => {
      const rng = makeRng(key.length * 31);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        ctx.strokeStyle = rng() < 0.55 ? dark : light;
        ctx.globalAlpha = between(rng, 0.1, 0.4);
        ctx.lineWidth = between(rng, 0.6, 1.8);
        const [x, y] = [rng() * 256, rng() * 256];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + between(rng, -3, 3), y + between(rng, 7, 18));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }),
  });

/** Sitting up on a board, and not quite right about the eyes. */
function stuffedFox(): Group {
  const coat = furry('fox', '#9a5628', '#5e2f14', '#c98a4c');
  const bib = furry('bib', '#cfc4ae', '#a79a82', '#ece4d2');
  const sock = furry('sock', '#33281f', '#1c1510', '#4c3c30');
  const glass = shiny('#b07a26', 0.1, 0, 1);
  const dark = shiny('#171412', 0.2, 0, 0.8);
  const parts = new Parts();
  plank(parts, [0.22, 0.024, 0.3], wood('oak'), [0, 0.012, 0]);
  // Haunches, body, neck.
  parts.ball([0.074, 0.082, 0.085], coat, [0, 0.1, -0.045], [0.2, 0, 0], 26);
  parts.ball([0.056, 0.105, 0.06], coat, [0, 0.178, 0.006], [-0.3, 0, 0], 26);
  parts.ball([0.04, 0.08, 0.034], bib, [0, 0.182, 0.042], [-0.2, 0, 0], 22);
  parts.ball([0.04, 0.056, 0.042], coat, [0, 0.266, 0.02], [0.16, 0, 0], 20);
  for (const side of [-1, 1]) {
    parts.ball([0.036, 0.05, 0.062], coat, [side * 0.052, 0.076, -0.02], [0.1, side * 0.25, 0], 20);
    parts.ball([0.02, 0.015, 0.045], sock, [side * 0.06, 0.037, 0.045], [0, side * 0.16, 0], 14);
    parts.add(tube([[side * 0.03, 0.16, 0.046], [side * 0.032, 0.1, 0.07], [side * 0.031, 0.04, 0.075]], 0.0135, 12, 9), sock);
    parts.ball([0.015, 0.011, 0.024], sock, [side * 0.031, 0.034, 0.085], undefined, 12);
    // Ears.
    const ear = new CylinderGeometry(0.0015, 0.021, 0.056, pieces(10, 5));
    ear.scale(1, 1, 0.45);
    parts.add(ear, coat, [side * 0.029, 0.354, 0.012], [-0.1, 0, side * -0.24]);
    const inner = new CylinderGeometry(0.001, 0.013, 0.04, pieces(8, 4));
    inner.scale(1, 1, 0.3);
    parts.add(inner, sock, [side * 0.028, 0.349, 0.02], [-0.1, 0, side * -0.24]);
    parts.ball([0.0062, 0.0066, 0.0045], glass, [side * 0.0195, 0.322, 0.059], undefined, 12);
    parts.ball([0.003, 0.0052, 0.003], dark, [side * 0.0198, 0.322, 0.0622], undefined, 8);
    parts.ball([0.023, 0.016, 0.03], bib, [side * 0.02, 0.3, 0.042], [0, side * 0.35, 0], 16);
  }
  parts.ball([0.042, 0.037, 0.045], coat, [0, 0.315, 0.022], undefined, 24);
  parts.add(new CylinderGeometry(0.0095, 0.024, 0.062, pieces(14, 7)), coat, [0, 0.305, 0.083], [Math.PI / 2 - 0.05, 0, 0]);
  parts.add(new CylinderGeometry(0.008, 0.0185, 0.056, pieces(12, 6)), bib, [0, 0.297, 0.083], [Math.PI / 2 - 0.05, 0, 0]);
  parts.ball([0.0085, 0.007, 0.007], dark, [0, 0.307, 0.116], undefined, 12);
  // Brush, round its feet.
  const curl = new TubeGeometry(new CatmullRomCurve3([new Vector3(0.03, 0.06, -0.11), new Vector3(0.088, 0.052, -0.095), new Vector3(0.1, 0.05, -0.03), new Vector3(0.094, 0.048, 0.035)]), pieces(20, 6), 0.027, pieces(12, 6));
  parts.add(curl, coat);
  parts.ball([0.022, 0.022, 0.034], bib, [0.093, 0.047, 0.045], undefined, 16);
  const tag = picture('fox-tag', 128, 48, (ctx) => {
    ctx.fillStyle = '#b39a58';
    ctx.fillRect(0, 0, 128, 48);
    ctx.fillStyle = '#3a2c18';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MABEL', 64, 32);
  });
  parts.add(new PlaneGeometry(0.05, 0.018), new Standard({ map: tag, roughness: 0.5 }), [0, 0.012, 0.1503]);
  return lying(parts.build());
}

/** On a branch, looking at you wherever you are. */
function stuffedOwl(): Group {
  const plume = furry('owl', '#8d7350', '#4c3a26', '#cdb890');
  const pale = furry('face', '#cbbf9f', '#8f8163', '#e6dfc8');
  const glass = shiny('#c27d1c', 0.1, 0, 1);
  const dark = shiny('#171412', 0.2, 0, 0.8);
  const bark = dull('#54422f', 1);
  const parts = new Parts();
  parts.turned([[0, 0], [0.078, 0], [0.083, 0.008], [0.076, 0.02], [0, 0.022]], wood('oak'), [0, 0, 0]);
  parts.add(tube([[0, 0.018, -0.01], [0.006, 0.05, -0.006], [0, 0.078, 0]], 0.015, 10, 8), bark);
  parts.add(tube([[-0.072, 0.07, 0.008], [-0.02, 0.08, 0], [0.04, 0.078, 0.003], [0.078, 0.092, -0.008]], 0.0125, 16, 8), bark);
  parts.ball([0.058, 0.088, 0.054], plume, [0, 0.172, -0.004], [-0.1, 0, 0], 26);
  parts.ball([0.042, 0.068, 0.03], pale, [0, 0.166, 0.027], [-0.1, 0, 0], 20);
  parts.ball([0.054, 0.047, 0.047], plume, [0, 0.272, 0.004], undefined, 24);
  for (const side of [-1, 1]) {
    parts.ball([0.016, 0.082, 0.042], plume, [side * 0.055, 0.166, -0.012], [-0.16, 0, side * 0.08], 18);
    parts.ball([0.0245, 0.027, 0.01], pale, [side * 0.0195, 0.278, 0.042], [0, side * 0.3, 0], 18);
    parts.ball([0.0105, 0.0105, 0.006], glass, [side * 0.0185, 0.28, 0.0505], undefined, 14);
    parts.ball([0.0055, 0.0055, 0.004], dark, [side * 0.0185, 0.28, 0.0545], undefined, 10);
    parts.add(new CylinderGeometry(0.001, 0.0085, 0.03, pieces(8, 4)), plume, [side * 0.034, 0.318, 0.006], [0, 0, side * -0.4]);
    for (const toe of [-1, 0, 1]) parts.add(tube([[side * 0.022 + toe * 0.007, 0.096, 0.01], [side * 0.022 + toe * 0.008, 0.094, 0.02], [side * 0.022 + toe * 0.008, 0.08, 0.021]], 0.0028, 6, 5), dull('#b49a4a', 0.7));
  }
  parts.add(new CylinderGeometry(0.0008, 0.006, 0.021, pieces(8, 4)), dark, [0, 0.263, 0.053], [2.6, 0, 0]);
  return lying(parts.build());
}

/** Soft, with long ears that have been held a great deal. */
function rabbit(look: string): Group {
  const plush = furry(`rabbit-${look}`, { white: '#c9c2b2', grey: '#86837c', brown: '#8a6a4a' }[look] ?? '#c9c2b2', '#6b655a', '#e8e2d4');
  const pink = dull('#b98d84', 1);
  const eye = shiny('#1d1917', 0.15, 0, 0.9);
  const thread = dull('#5a4038', 0.9);
  const parts = new Parts();
  parts.ball([0.058, 0.066, 0.05], plush, [0, 0.072, 0], undefined, 24);
  parts.ball([0.036, 0.044, 0.02], pink, [0, 0.072, 0.036], undefined, 18);
  parts.ball([0.05, 0.046, 0.044], plush, [0, 0.168, 0.006], undefined, 24);
  parts.ball([0.026, 0.018, 0.018], plush, [0, 0.154, 0.043], undefined, 16);
  parts.ball([0.0062, 0.0046, 0.005], pink, [0, 0.165, 0.06], undefined, 10);
  parts.rod(0.0009, 0.014, thread, [0, 0.153, 0.0615], undefined, 5);
  parts.ball([0.02, 0.02, 0.02], plush, [0, 0.045, -0.05], undefined, 14);
  for (const side of [-1, 1]) {
    parts.ball([0.0052, 0.006, 0.0042], eye, [side * 0.022, 0.178, 0.0435], undefined, 12);
    parts.ball([0.022, 0.016, 0.046], plush, [side * 0.046, 0.018, 0.038], [0, side * 0.3, 0], 16);
    parts.ball([0.016, 0.04, 0.017], plush, [side * 0.062, 0.1, 0.014], [-0.4, 0, side * 0.45], 16);
    // One ear up and the other given up.
    const points: XYZ[] = side < 0
      ? [[-0.021, 0.203, 0], [-0.028, 0.258, -0.004], [-0.026, 0.33, 0.004]]
      : [[0.021, 0.203, 0], [0.035, 0.25, -0.002], [0.072, 0.262, 0.01], [0.092, 0.214, 0.018]];
    for (const [r, material, out] of [[0.0155, plush, 0], [0.0085, pink, 0.0085]] as const) {
      const ear = new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z + out))), pieces(16, 6), r, pieces(10, 5));
      parts.add(ear, material);
      const [x, y, z] = points.at(-1)!;
      parts.ball([r, r, r], material, [x, y, z + out], undefined, 12);
    }
  }
  return settled(lying(parts.build()), 0.88);
}

/** Four goes of brass wire, a perch and a bell, and nobody in. */
function birdcage(): Group {
  const wire = brass();
  const parts = new Parts();
  parts.turned([[0, 0], [0.134, 0], [0.14, 0.006], [0.14, 0.03], [0.134, 0.034], [0, 0.034]], shiny('#4d6a63', 0.4, 0.1, 0.5), [0, 0, 0]);
  const count = 26;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    parts.add(tube([[c * 0.132, 0.03, s * 0.132], [c * 0.132, 0.16, s * 0.132], [c * 0.13, 0.27, s * 0.13], [c * 0.1, 0.345, s * 0.1], [c * 0.045, 0.385, s * 0.045], [0, 0.397, 0]], 0.0011, 18, 4), wire);
  }
  for (const [r, y] of [[0.1325, 0.06], [0.1325, 0.17], [0.1305, 0.275]] as const) parts.add(new TorusGeometry(r, 0.0016, pieces(5, 3), pieces(44, 14)), wire, [0, y, 0], FACE);
  parts.add(new TorusGeometry(0.018, 0.0022, pieces(6, 4), pieces(20, 8)), wire, [0, 0.418, 0]);
  parts.ball([0.007, 0.007, 0.007], wire, [0, 0.398, 0], undefined, 10);
  parts.rod(0.0035, 0.256, wood('pine'), [0, 0.15, 0], [0, 0.4, Math.PI / 2], 8);
  parts.add(tube([[0, 0.39, 0], [0, 0.34, 0]], 0.0007, 2, 4), wire).ball([0.009, 0.01, 0.009], wire, [0, 0.332, 0], undefined, 12);
  // The door, left open.
  for (let i = 0; i <= 4; i++) parts.rod(0.0011, 0.075, wire, [0.034 + i * 0.013 * 0.45, 0.115, 0.134 + i * 0.013 * 0.9], undefined, 4);
  for (const y of [0.0785, 0.1515]) parts.rod(0.0014, 0.058, wire, [0.0457, y, 0.1574], [0, -1.107, Math.PI / 2], 4);
  parts.solid([0.24, 0.37, 0.24], [0, 0.185, 0]).solid([0.1, 0.06, 0.1], [0, 0.4, 0]);
  return lying(parts.build());
}

// Sheds and gardens -------------------------------------------------------------------

function jerrycan(): Group {
  const green = shiny('#4a5238', 0.5, 0.15, 0.35);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.3, 0.33, 0.15, pieces(4, 1), 0.03), green, [0, 0.165, 0]);
  // The cross pressed into each side.
  for (const side of [-1, 1]) {
    for (const turn of [-0.83, 0.83]) parts.add(new RoundedBoxGeometry(0.33, 0.024, 0.01, pieces(2, 1), 0.0045), green, [0, 0.16, side * 0.074], [0, 0, turn]);
  }
  for (const z of [-0.045, 0, 0.045]) parts.add(tube([[-0.1, 0.325, z], [-0.095, 0.358, z], [-0.05, 0.366, z], [0.0, 0.366, z], [0.03, 0.326, z]], 0.008, 20, 8), green);
  parts.rod(0.024, 0.042, green, [0.1, 0.338, 0], [0, 0, -0.35], 18);
  parts.rod(0.028, 0.012, shiny('#8b8c86', 0.4, 0.8), [0.108, 0.3595, 0], [0, 0, -0.35], 18);
  parts.box([0.012, 0.03, 0.05], shiny('#8b8c86', 0.4, 0.8), [0.139, 0.341, 0], [0, 0, -0.35]);
  return lying(parts.build());
}

function wateringCan(look: string, [full = 0]: State = []): Group {
  const metal = look === 'green' ? shiny('#4e6a4a', 0.45, 0.1, 0.45) : shiny('#8d9190', 0.48, 0.7, 0.6);
  metal.side = DoubleSide;
  const parts = new Parts();
  parts.turned([[0, 0.002], [0.088, 0], [0.09, 0.006], [0.082, 0.155], [0.085, 0.16]], metal, [-0.04, 0, 0]);
  parts.add(new TorusGeometry(0.0835, 0.0035, pieces(6, 4), pieces(36, 10)), metal, [-0.04, 0.16, 0], FACE);
  parts.add(new CylinderGeometry(0.081, 0.081, 0.003, pieces(28, 9), 1, false, 0, Math.PI), metal, [-0.04, 0.157, 0]);
  parts.add(tube([[0.035, 0.035, 0], [0.085, 0.075, 0], [0.15, 0.17, 0], [0.175, 0.205, 0]], 0.0125, 20, 10), metal);
  parts.add(tube([[0.03, 0.14, 0], [0.11, 0.128, 0]], 0.004, 4, 6), metal);
  parts.turned([[0.012, 0], [0.034, 0.03], [0.034, 0.035], [0, 0.039]], metal, [0.171, 0.198, 0], [0, 0, -0.62]);
  parts.add(tube([[-0.118, 0.06, 0], [-0.17, 0.1, 0], [-0.165, 0.18, 0], [-0.1, 0.225, 0], [-0.02, 0.22, 0], [0.02, 0.165, 0]], 0.0075, 30, 8), metal);
  water(parts, full, (y) => 0.0885 - y * 0.05, 0.01, 0.146, false, -0.04);
  return lying(parts.build());
}

const SEEDS: Record<string, { name: string; ground: string; draw: string; round: boolean }> = {
  marrow: { name: 'MARROW', ground: '#d9c98e', draw: '#5f7f3a', round: false },
  peas: { name: 'SWEET PEAS', ground: '#d8d0c4', draw: '#a9688c', round: true },
  beans: { name: 'RUNNER BEANS', ground: '#cfd3ae', draw: '#4f7a3c', round: false },
  poppies: { name: 'POPPIES', ground: '#e0d6bd', draw: '#b23c28', round: true },
  sunflowers: { name: 'SUNFLOWERS', ground: '#cdd7d6', draw: '#d99a24', round: true },
  nasturtiums: { name: 'NASTURTIUMS', ground: '#dcd6b4', draw: '#cf5f22', round: true },
  basil: { name: 'BASIL', ground: '#dfe0c6', draw: '#4c7a38', round: false },
  spider: { name: 'SPIDER PLANT', ground: '#d6cfc2', draw: '#7d9c4c', round: false },
};
function seeds(look: string): Group {
  const { name, ground, draw, round } = SEEDS[look] ?? SEEDS.marrow!;
  const front = picture(`seeds-${look}`, 200, 280, (ctx) => {
    const rng = makeRng(name.length * 13);
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 200, 280);
    ctx.strokeStyle = '#5d6f47';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const [x, y] = [between(rng, 40, 160), between(rng, 95, 205)];
      ctx.beginPath();
      ctx.moveTo(100, 262);
      ctx.quadraticCurveTo(x, 230, x, y);
      ctx.stroke();
      ctx.fillStyle = draw;
      ctx.beginPath();
      if (round) for (let p = 0; p < 5; p++) ctx.ellipse(x + Math.cos(p * 1.26) * 11, y + Math.sin(p * 1.26) * 11, 11, 11, 0, 0, 7);
      else ctx.ellipse(x, y, 11, 36, between(rng, -0.6, 0.6), 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#5b2f24';
    ctx.fillRect(0, 16, 200, 46);
    ctx.fillStyle = ground;
    ctx.textAlign = 'center';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(name, 100, 49, 184);
    speckle(ctx, rng, 1600, 0.1);
  });
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.086, 0.006, 0.122, pieces(2, 1), 0.0028), dull(ground, 0.9), [0, 0.003, 0]);
  parts.add(new PlaneGeometry(0.084, 0.118), new Standard({ map: front, roughness: 0.8 }), [0, 0.0062, 0], [-Math.PI / 2, 0, 0]);
  return parts.build();
}

// Music, magic and the sea ------------------------------------------------------------

/** Lying on its back, neck away from you. Front faces up. */
function guitar(look: string): Group {
  const top = look === 'dark' ? wood('mahogany') : wood('pale');
  const side = wood('mahogany');
  const neck = wood('walnut');
  const parts = new Parts();
  const waist = (t: number) => 0.18 - 0.055 * Math.exp(-(((t - 0.56) / 0.11) ** 2)) - 0.035 * Math.max(0, (t - 0.62) / 0.38);
  const outline: [number, number][] = [];
  const n = 40;
  const long = 0.48;
  const edge = (t: number) => waist(t) * Math.min(1, Math.sqrt(Math.max(0, 1 - (1 - Math.min(t / 0.24, 1)) ** 2)), Math.sqrt(Math.max(0, 1 - (1 - Math.min((1 - t) / 0.2, 1)) ** 2)));
  for (let i = 0; i <= n; i++) outline.push([edge(i / n), 0.48 - (i / n) * long]);
  for (let i = n - 1; i > 0; i--) outline.push([-edge(i / n), 0.48 - (i / n) * long]);
  parts.add(inMetres(plate(outline, 0.086, 0.002), 'z'), side, [0, 0.002, 0]);
  parts.add(inMetres(plate(outline.map(([x, z]) => [x * 0.985, (z - 0.24) * 0.985 + 0.24] as [number, number]), 0.003, 0.0005), 'z', 5), top, [0, 0.0895, 0]);
  const dark = shiny('#1b1613', 0.5, 0, 0.3);
  parts.rod(0.048, 0.001, dark, [0, 0.0937, 0.17], undefined, 36);
  parts.add(new TorusGeometry(0.053, 0.0022, pieces(4, 3), pieces(40, 12)), dull('#5b3a22'), [0, 0.0932, 0.17], FACE);
  plank(parts, [0.052, 0.021, 0.4], neck, [0, 0.088, -0.155]);
  parts.box([0.05, 0.005, 0.49], dark, [0, 0.1005, -0.11]);
  const steel = shiny('#b0b0aa', 0.25, 0.9, 1);
  for (let i = 0; i < 14; i++) parts.box([0.05, 0.0015, 0.0018], steel, [0, 0.1037, -0.33 + 0.55 * (1 - 2 ** (-i / 12))]);
  plank(parts, [0.062, 0.016, 0.13], neck, [0, 0.0835, -0.412], [0.14, 0, 0]);
  plank(parts, [0.13, 0.01, 0.026], dark as MeshStandardMaterial, [0, 0.098, 0.33]);
  for (let i = 0; i < 6; i++) {
    const x = -0.019 + i * 0.0076;
    parts.add(tube([[x, 0.106, -0.348], [x * 1.3, 0.106, 0.33]], 0.0006, 1, 4), steel);
    const s = i < 3 ? -1 : 1;
    parts.rod(0.003, 0.02, steel, [s * 0.039, 0.082, -0.375 - (i % 3) * 0.032], [0, 0, Math.PI / 2], 8).ball([0.008, 0.006, 0.005], dull('#d6cfba', 0.5), [s * 0.051, 0.082, -0.375 - (i % 3) * 0.032], undefined, 10);
  }
  return parts.build();
}

function divingHelmet(): Group {
  const copper = shiny('#9a5f3a', 0.36, 0.85, 0.9);
  const metal = brass();
  const glass = shiny('#26302f', 0.06, 0.1, 1);
  const parts = new Parts();
  // The collar it bolts to, and the dome.
  const collar = new CylinderGeometry(0.115, 0.168, 0.075, pieces(40, 12), 1, true);
  parts.add(collar, copper, [0, 0.0475, 0]);
  parts.add(new TorusGeometry(0.168, 0.008, pieces(8, 4), pieces(44, 14)), metal, [0, 0.012, 0], FACE);
  parts.turned([[0.117, 0.078], [0.124, 0.082], [0.124, 0.1], [0.117, 0.104]], metal, [0, 0, 0]);
  parts.ball([0.134, 0.142, 0.134], copper, [0, 0.205, 0], undefined, 34);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    parts.rod(0.0075, 0.014, metal, [Math.cos(a) * 0.147, 0.045, Math.sin(a) * 0.147], undefined, 6);
  }
  const port = (yaw: number, up: number, r: number, grille: boolean) => {
    const [s, c] = [Math.sin(yaw) * Math.cos(up), Math.cos(yaw) * Math.cos(up)];
    const at = (d: number): XYZ => [s * d, 0.205 + Math.sin(up) * d, c * d];
    const turn: XYZ = [0, 0, 0];
    const ring = new CylinderGeometry(r, r * 1.06, 0.026, pieces(28, 10));
    const rim = new TorusGeometry(r, 0.0065, pieces(8, 4), pieces(28, 10));
    const pane = new CylinderGeometry(r * 0.84, r * 0.84, 0.002, pieces(24, 9));
    for (const shape of [ring, pane]) shape.rotateX(Math.PI / 2 - up).rotateY(yaw);
    rim.rotateX(-up).rotateY(yaw);
    parts.add(ring, metal, at(0.136), turn).add(rim, metal, at(0.15), turn).add(pane, glass, at(0.1495), turn);
    if (!grille) return;
    for (const off of [-0.45, 0, 0.45]) {
      const bar = new CylinderGeometry(0.003, 0.003, r * 1.8 * Math.sqrt(1 - off * off), pieces(8, 4));
      bar.translate(off * r, 0, 0.0155);
      bar.rotateX(-up).rotateY(yaw);
      parts.add(bar, metal, at(0.1435), turn);
    }
  };
  port(0, 0, 0.056, false);
  port(1.4, 0.05, 0.044, true);
  port(-1.4, 0.05, 0.044, true);
  port(0, 0.95, 0.036, true);
  parts.add(tube([[-0.05, 0.215, -0.122], [-0.06, 0.24, -0.17], [-0.05, 0.28, -0.175]], 0.014, 12, 10), metal);
  parts.add(tube([[0.05, 0.215, -0.122], [0.06, 0.235, -0.165], [0.06, 0.26, -0.17]], 0.011, 12, 10), metal);
  return lying(parts.build());
}

/** A pair, one on the other. */
function flippers(look: string): Group {
  const rubber = shiny(look === 'blue' ? '#35516e' : '#25272a', 0.55, 0, 0.3);
  const parts = new Parts();
  for (const [x, y, turn] of [[-0.052, 0, 0.03], [0.052, 0.008, -0.06]] as const) {
    const blade = plate([[-0.032, 0.02], [-0.05, -0.1], [-0.052, -0.235], [-0.02, -0.222], [0, -0.238], [0.02, -0.222], [0.052, -0.235], [0.05, -0.1], [0.032, 0.02]].map(([a, b]) => [a!, b!] as [number, number]), 0.008, 0.0015);
    blade.rotateY(turn);
    parts.add(blade, rubber, [x, y + 0.008, 0]);
    for (const side of [-1, 1]) {
      const rib = tube([[side * 0.03, 0.02, 0.02], [side * 0.047, 0.016, -0.1], [side * 0.05, 0.013, -0.225]], 0.006, 12, 7);
      rib.rotateY(turn);
      parts.add(rib, rubber, [x, y, 0]);
    }
    const foot = new SphereGeometry(1, pieces(20, 8), pieces(12, 6));
    foot.scale(0.04, 0.03, 0.1);
    foot.computeVertexNormals();
    foot.rotateY(turn);
    parts.add(foot, rubber, [x - Math.sin(turn) * -0.1, y + 0.03, 0.1]);
    const hole = new SphereGeometry(1, pieces(16, 7), pieces(8, 4));
    hole.scale(0.028, 0.006, 0.05);
    parts.add(hole, dull('#111112'), [x, y + 0.055, 0.135], [0.28, 0, 0]);
  }
  return parts.build();
}

function binoculars(): Group {
  const body = shiny('#26272a', 0.6, 0, 0.3);
  const rim = brass();
  const glass = shiny('#3a4a58', 0.05, 0.2, 1);
  const parts = new Parts();
  for (const side of [-1, 1]) {
    const x = side * 0.042;
    parts.rod(0.027, 0.07, body, [x, 0.029, -0.042], FACE, 24);
    parts.add(new CylinderGeometry(0.0195, 0.027, 0.03, pieces(20, 8)), body, [x, 0.029, 0.008], FACE);
    parts.rod(0.0165, 0.045, body, [x * 0.86, 0.029, 0.044], FACE, 20);
    parts.add(new CylinderGeometry(0.0205, 0.0165, 0.012, pieces(20, 8)), body, [x * 0.86, 0.029, 0.07], FACE);
    parts.add(new TorusGeometry(0.0262, 0.0016, pieces(5, 3), pieces(24, 9)), rim, [x, 0.029, -0.0765]);
    parts.rod(0.0245, 0.001, glass, [x, 0.029, -0.0755], FACE, 24).rod(0.014, 0.001, glass, [x * 0.86, 0.029, 0.0758], FACE, 20);
    parts.box([0.03, 0.02, 0.03], body, [x * 0.5, 0.029, 0.01]);
  }
  parts.rod(0.0075, 0.06, body, [0, 0.032, 0.014], FACE, 14).rod(0.0105, 0.014, rim, [0, 0.032, 0.05], FACE, 16);
  parts.add(tube([[-0.066, 0.012, 0.0], [-0.084, 0.004, 0.05], [-0.03, 0.004, 0.092], [0.04, 0.004, 0.09], [0.085, 0.004, 0.04], [0.068, 0.012, 0]], 0.0026, 36, 6), dull('#4b3626'));
  return parts.build();
}

/** Brass, on three wooden legs, and pointed at where the window was. */
function telescope(): Group {
  const metal = brass();
  const timber = wood('walnut');
  const parts = new Parts();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const lean = Math.atan2(0.27, 0.96);
    const leg = new BoxGeometry(0.03, 1, 0.02);
    inMetres(leg, 'y', i);
    leg.rotateZ(lean).rotateY(-a);
    parts.add(leg, timber, [c * 0.17, 0.483, s * 0.17]);
    parts.add(new BoxGeometry(0.014, 0.035, 0.014).rotateZ(lean).rotateY(-a), metal, [c * 0.303, 0.019, s * 0.303]);
    parts.add(tube([[c * 0.19, 0.4, s * 0.19], [0, 0.43, 0]], 0.004, 2, 5), metal);
  }
  parts.rod(0.042, 0.04, metal, [0, 0.965, 0], undefined, 24).rod(0.017, 0.12, metal, [0, 1.02, 0], undefined, 16);
  const tilt = -0.5;
  const along = (d: number, r: number, long: number, material: MeshStandardMaterial) => {
    const shape = new CylinderGeometry(r, r, long, pieces(28, 9));
    shape.rotateX(Math.PI / 2).rotateX(tilt);
    parts.add(shape, material, [0, 1.11 + Math.sin(-tilt) * d, Math.cos(tilt) * d]);
  };
  const tubeBlack = shiny('#2c3b3a', 0.35, 0.1, 0.5);
  along(0.06, 0.037, 0.62, tubeBlack);
  along(0.38, 0.044, 0.06, metal);
  along(0.413, 0.036, 0.004, shiny('#3a4a58', 0.05, 0.2, 1));
  along(-0.255, 0.04, 0.03, metal);
  along(-0.33, 0.022, 0.13, metal);
  along(-0.405, 0.026, 0.02, black());
  along(-0.1, 0.04, 0.02, metal);
  along(0.16, 0.04, 0.02, metal);
  const finder = new CylinderGeometry(0.011, 0.011, 0.2, pieces(14, 6));
  finder.rotateX(Math.PI / 2).rotateX(tilt);
  parts.add(finder, metal, [0, 1.165, -0.06]);
  parts.solid([0.6, 0.5, 0.56], [0, 0.25, 0.02]).solid([0.24, 0.5, 0.24], [0, 0.72, 0]).solid([0.09, 0.45, 0.72], [0, 1.13, 0.03]);
  return parts.build();
}

function topHat(): Group {
  const silk = shiny('#1d1e22', 0.4, 0, 0.5);
  silk.side = DoubleSide;
  const parts = new Parts();
  const brim = new CylinderGeometry(0.142, 0.142, 0.006, pieces(44, 14), 1);
  const p = brim.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (Math.abs(p.getX(i)) / 0.142) ** 3 * 0.02);
  brim.scale(1, 1, 1);
  brim.computeVertexNormals();
  parts.add(brim, silk, [0, 0.003, 0]);
  parts.turned([[0.087, 0.004], [0.083, 0.052], [0.09, 0.124], [0.093, 0.131], [0.088, 0.1345], [0, 0.1345]], silk, [0, 0, 0]);
  parts.add(new CylinderGeometry(0.0855, 0.0885, 0.032, pieces(40, 12), 1, true), dull('#6d2530', 0.8), [0, 0.021, 0]);
  return parts.build();
}

function cards(look: string): Group {
  const tone = look === 'blue' ? '#2f4668' : '#7c2b28';
  const back = picture(`cards-${look}`, 200, 280, (ctx) => {
    ctx.fillStyle = '#d8d2c2';
    ctx.fillRect(0, 0, 200, 280);
    ctx.fillStyle = tone;
    ctx.fillRect(12, 12, 176, 256);
    ctx.strokeStyle = '#d8d2c2';
    ctx.lineWidth = 3;
    for (let i = -14; i < 26; i++) {
      ctx.beginPath();
      ctx.moveTo(12, i * 20);
      ctx.lineTo(188, i * 20 + 176);
      ctx.moveTo(188, i * 20);
      ctx.lineTo(12, i * 20 + 176);
      ctx.stroke();
    }
    ctx.fillStyle = '#d8d2c2';
    ctx.fillRect(0, 0, 200, 12);
    ctx.fillRect(0, 268, 200, 12);
    ctx.beginPath();
    ctx.arc(100, 140, 42, 0, 7);
    ctx.fill();
    ctx.fillStyle = tone;
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♠', 100, 158);
  });
  const parts = new Parts();
  parts.box([0.0635, 0.0165, 0.0885], dull('#cfc9b8', 0.8), [0, 0.00825, 0]);
  parts.add(new PlaneGeometry(0.063, 0.088), new Standard({ map: back, roughness: 0.6 }), [0, 0.0167, 0], [-Math.PI / 2, 0, 0]);
  return parts.build();
}

// Toys and trains ---------------------------------------------------------------------

/** Tinplate, with a key in its back. */
function toyRobot(look: string): Group {
  const shell = shiny(look === 'red' ? '#8f3a2c' : '#7c868a', 0.35, 0.6, 0.8);
  const trim = shiny(look === 'red' ? '#a8a79c' : '#a5482f', 0.35, 0.5, 0.8);
  const dark = shiny('#26272a', 0.4, 0.2, 0.5);
  const lamp = shiny('#c49a3a', 0.15, 0, 0.9);
  const parts = new Parts();
  for (const side of [-1, 1]) {
    parts.box([0.034, 0.016, 0.055], dark, [side * 0.024, 0.008, 0.004]);
    parts.box([0.026, 0.055, 0.03], shell, [side * 0.024, 0.043, 0]);
    parts.add(tube([[side * 0.047, 0.133, 0], [side * 0.063, 0.116, 0.002], [side * 0.064, 0.086, 0.014]], 0.0085, 12, 8), trim);
    parts.rod(0.0115, 0.008, dark, [side * 0.064, 0.078, 0.017], [0.3, 0, 0], 12);
    for (const claw of [-1, 1]) parts.box([0.004, 0.018, 0.01], dark, [side * 0.064 + claw * 0.007, 0.066, 0.021], [0.3, 0, 0]);
    parts.rod(0.007, 0.006, lamp, [side * 0.013, 0.177, 0.0235], FACE, 14);
    parts.rod(0.007, 0.006, trim, [side * 0.029, 0.172, 0], [0, 0, Math.PI / 2], 12);
  }
  parts.add(new RoundedBoxGeometry(0.084, 0.078, 0.05, pieces(2, 1), 0.006), shell, [0, 0.108, 0]);
  const chest = picture(`robot-${look}`, 160, 130, (ctx) => {
    ctx.fillStyle = '#26272a';
    ctx.fillRect(0, 0, 160, 130);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#c9543a', '#c9a23a', '#5a8a5c'][i]!;
      ctx.beginPath();
      ctx.arc(36 + i * 44, 34, 14, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#d8cfae';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(80, 112, 42, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(80, 112);
    ctx.lineTo(104, 82);
    ctx.stroke();
  });
  parts.add(new PlaneGeometry(0.056, 0.046), new Standard({ map: chest, roughness: 0.4 }), [0, 0.112, 0.0254]);
  parts.add(new RoundedBoxGeometry(0.05, 0.04, 0.042, pieces(2, 1), 0.005), shell, [0, 0.172, 0]);
  parts.box([0.03, 0.005, 0.002], dark, [0, 0.161, 0.0214]);
  parts.rod(0.0015, 0.018, trim, [0, 0.2, 0], undefined, 6).ball([0.0045, 0.0045, 0.0045], lamp, [0, 0.211, 0], undefined, 10);
  parts.rod(0.0025, 0.014, trim, [0, 0.11, -0.031], FACE, 8).box([0.026, 0.012, 0.003], trim, [0, 0.11, -0.0385]);
  return lying(parts.build());
}

function toyCar(look: string): Group {
  const paint = shiny({ red: '#8e2f26', green: '#35553f', blue: '#34547a', yellow: '#b8922f' }[look] ?? '#8e2f26', 0.25, 0.1, 0.8);
  const glass = shiny('#2b3338', 0.1, 0.1, 1);
  const metal = shiny('#a7a8a2', 0.25, 0.85, 0.9);
  const tyre = dull('#232220', 0.9);
  const parts = new Parts();
  // A saloon from the side, pulled out to its width.
  const body = plate([[-0.074, -0.014], [-0.073, -0.03], [-0.045, -0.034], [-0.024, -0.052], [0.022, -0.052], [0.044, -0.034], [0.072, -0.031], [0.075, -0.014]], 0.058, 0.002);
  body.rotateX(Math.PI / 2).rotateY(Math.PI / 2);
  parts.add(body, paint, [-0.029, 0, 0]);
  const cab = plate([[-0.04, -0.0355], [-0.023, -0.0495], [0.02, -0.0495], [0.039, -0.0355]], 0.0605, 0.0002);
  cab.rotateX(Math.PI / 2).rotateY(Math.PI / 2);
  parts.add(cab, glass, [-0.03025, 0, 0]);
  parts.box([0.046, 0.012, 0.001], glass, [0, 0.043, -0.0358], [0.9, 0, 0]).box([0.046, 0.012, 0.001], glass, [0, 0.043, 0.0345], [-0.9, 0, 0]);
  for (const z of [-0.047, 0.047]) {
    for (const side of [-1, 1]) parts.rod(0.0135, 0.011, tyre, [side * 0.0275, 0.0135, z], [0, 0, Math.PI / 2], 18).rod(0.007, 0.0118, metal, [side * 0.0275, 0.0135, z], [0, 0, Math.PI / 2], 12);
  }
  for (const end of [-1, 1]) {
    parts.box([0.06, 0.005, 0.005], metal, [0, 0.0165, end * 0.0765]);
    for (const side of [-1, 1]) parts.ball([0.0052, 0.0052, 0.003], end < 0 ? dull('#8f2f22', 0.4) : metal, [side * 0.021, 0.0255, end * 0.0752], undefined, 10);
  }
  return parts.build();
}

function locomotive(look: string): Group {
  const livery = shiny(look === 'maroon' ? '#6b2528' : '#33523a', 0.3, 0.1, 0.7);
  const dark = shiny('#222326', 0.45, 0.2, 0.5);
  const steel = shiny('#9b9c96', 0.3, 0.85, 0.9);
  const gold = brass();
  const parts = new Parts();
  parts.box([0.05, 0.007, 0.212], dark, [0, 0.0255, 0]);
  parts.rod(0.0185, 0.118, livery, [0, 0.05, 0.033], FACE, 26).rod(0.0192, 0.016, dark, [0, 0.05, 0.1], FACE, 26);
  for (const z of [0.072, 0.04, 0.008]) parts.add(new TorusGeometry(0.0187, 0.001, pieces(4, 3), pieces(26, 10)), gold, [0, 0.05, z]);
  parts.turned([[0.008, 0], [0.0075, 0.014], [0.0095, 0.017], [0, 0.0175]], dark, [0, 0.067, 0.086]);
  parts.turned([[0.008, 0], [0.0075, 0.006], [0, 0.0095]], gold, [0, 0.067, 0.045]);
  parts.box([0.046, 0.046, 0.046], livery, [0, 0.0515, -0.05]).box([0.054, 0.003, 0.058], dark, [0, 0.0765, -0.05]);
  for (const side of [-1, 1]) {
    parts.box([0.001, 0.018, 0.022], dark, [side * 0.0234, 0.06, -0.05]);
    parts.box([0.009, 0.013, 0.062], livery, [side * 0.0205, 0.0345, 0.048]);
    for (const [z, r] of [[-0.05, 0.015], [-0.012, 0.015], [0.026, 0.015], [0.072, 0.009], [0.094, 0.009], [-0.088, 0.009]] as const) {
      parts.rod(r, 0.004, dark, [side * 0.0175, r, z], [0, 0, Math.PI / 2], 20);
      parts.add(new TorusGeometry(r - 0.0005, 0.0012, pieces(4, 3), pieces(22, 8)), steel, [side * 0.0197, r, z], [0, Math.PI / 2, 0]);
    }
    parts.box([0.0025, 0.003, 0.084], steel, [side * 0.0225, 0.0125, -0.012]);
  }
  // Its tender, coupled close.
  parts.box([0.046, 0.032, 0.03], livery, [0, 0.045, -0.095]).box([0.038, 0.006, 0.024], dull('#1a1817'), [0, 0.062, -0.095]);
  parts.box([0.052, 0.006, 0.004], shiny('#8e2f26', 0.4), [0, 0.0255, 0.108]);
  for (const side of [-1, 1]) parts.rod(0.0042, 0.006, steel, [side * 0.0165, 0.0255, 0.1125], FACE, 12);
  return parts.build();
}

/** Rails and sleepers along a line of points, on the flat. */
function rails(parts: Parts, line: readonly (readonly [x: number, z: number])[], y: number, gauge: number, sleepers: number, closed: boolean): void {
  const steel = shiny('#9b9c96', 0.3, 0.85, 0.9);
  const timber = dull('#4b3a2b');
  const middle = new CatmullRomCurve3(line.map(([x, z]) => new Vector3(x, y, z)), closed, 'centripetal');
  const side = (off: number) =>
    Array.from({ length: closed ? 48 : 12 }, (_, i): XYZ => {
      const t = i / (closed ? 48 : 11);
      const p = middle.getPointAt(t);
      const way = middle.getTangentAt(t);
      return [p.x - way.z * off, y + 0.0042, p.z + way.x * off];
    });
  for (const s of [-1, 1]) parts.add(tube(side((s * gauge) / 2), 0.0015, closed ? 110 : 22, 4, closed), steel);
  for (let i = 0; i < sleepers; i++) {
    const t = (i + 0.5) / sleepers;
    const p = middle.getPointAt(t);
    const way = middle.getTangentAt(t);
    parts.box([gauge * 1.7, 0.003, 0.0075], timber, [p.x, y + 0.0015, p.z], [0, Math.atan2(way.x, way.z), 0]);
  }
}

/** A handful of pieces, clipped together. */
function track(look: string): Group {
  const parts = new Parts();
  if (look === 'curved') rails(parts, Array.from({ length: 7 }, (_, i) => [-0.26 + Math.cos(-0.43 + i * 0.1433) * 0.28, Math.sin(-0.43 + i * 0.1433) * 0.28] as const), 0, 0.033, 13, false);
  else for (const [x, y] of [[-0.03, 0], [0.03, 0.0], [0.0, 0.0075]] as const) rails(parts, [[x, -0.118], [x, 0], [x, 0.118]], y, 0.033, 13, false);
  return parts.build();
}

/** A whole railway on a board: an oval, a hill with a hole through it, and a station nobody's waiting at. */
function railway(): Group {
  const parts = new Parts();
  const timber = wood('pine');
  const green = dull('#66723f', 1);
  const stone = dull('#8a8474', 1);
  const roof = dull('#6a3a2c', 0.9);
  const wall = dull('#b09a72', 0.95);
  plank(parts, [1.18, 0.012, 0.74], timber, [0, 0.046, 0]);
  for (const side of [-1, 1]) {
    plank(parts, [1.18, 0.05, 0.018], timber, [0, 0.025, side * 0.36]);
    plank(parts, [0.018, 0.05, 0.7], timber, [side * 0.58, 0.025, 0]);
  }
  parts.box([1.15, 0.004, 0.71], green, [0, 0.054, 0]);
  const loop: [number, number][] = [];
  for (let i = 0; i < 8; i++) loop.push([0.22 + Math.cos(-Math.PI / 2 + (i / 7) * Math.PI) * 0.25, Math.sin(-Math.PI / 2 + (i / 7) * Math.PI) * 0.25]);
  for (let i = 0; i < 8; i++) loop.push([-0.22 + Math.cos(Math.PI / 2 + (i / 7) * Math.PI) * 0.25, Math.sin(Math.PI / 2 + (i / 7) * Math.PI) * 0.25]);
  rails(parts, loop, 0.058, 0.033, 84, true);
  // The hill, over the far corner of the line.
  const hill = new SphereGeometry(1, pieces(26, 9), pieces(14, 6), 0, Math.PI * 2, 0, Math.PI / 2);
  const p = hill.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const swell = 1 + Math.sin(p.getX(i) * 5) * Math.sin(p.getZ(i) * 4 + 1) * 0.1;
    p.setXYZ(i, p.getX(i) * 0.19 * swell, p.getY(i) * 0.125 * swell, p.getZ(i) * 0.15 * swell);
  }
  hill.computeVertexNormals();
  parts.add(hill, green, [-0.36, 0.055, -0.17]);
  for (const [x, z, turn] of [[-0.185, -0.247, 1.5], [-0.462, -0.052, 0.18]] as const) {
    const mouth = new TorusGeometry(0.036, 0.011, pieces(6, 4), pieces(18, 8), Math.PI);
    mouth.rotateY(turn);
    parts.add(mouth, stone, [x, 0.06, z]);
    const hole = new CylinderGeometry(0.034, 0.034, 0.004, pieces(16, 8), 1, false, 0, Math.PI);
    hole.rotateZ(Math.PI / 2).rotateX(Math.PI / 2).rotateY(turn + Math.PI / 2);
    parts.add(hole, dull('#15130f'), [x, 0.06, z]);
  }
  // Station, platform, trees.
  parts.box([0.3, 0.016, 0.055], stone, [0.05, 0.063, 0.188]);
  parts.box([0.13, 0.05, 0.045], wall, [0.02, 0.095, 0.183]);
  for (const side of [-1, 1]) parts.box([0.15, 0.004, 0.036], roof, [0.02, 0.13, 0.183 + side * 0.0145], [side * 0.62, 0, 0]);
  parts.box([0.012, 0.03, 0.014], roof, [0.06, 0.145, 0.183]);
  const rng = makeRng(23);
  for (const [x, z] of [[0.48, -0.28], [0.52, 0.27], [0.12, -0.05], [-0.06, 0.04], [0.26, 0.06], [-0.5, 0.3], [0.05, -0.33]] as const) {
    const tall = between(rng, 0.05, 0.08);
    parts.rod(0.003, 0.03, dull('#54402c'), [x, 0.068, z], undefined, 6);
    parts.ball([tall * 0.42, tall * 0.55, tall * 0.42], dull(rng() < 0.5 ? '#48592f' : '#5b6635', 1), [x, 0.08 + tall * 0.4, z], undefined, 12);
  }
  parts.solid([1.18, 0.056, 0.74], [0, 0.028, 0]).solid([0.34, 0.11, 0.28], [-0.36, 0.11, -0.17]).solid([0.15, 0.09, 0.07], [0.02, 0.1, 0.183]);
  return parts.build();
}

export const FIND_MODELS: Record<string, (look: string, state?: State) => Group> = {
  mantelClock,
  alarmClock,
  stuffedFox,
  stuffedOwl,
  rabbit,
  birdcage,
  jerrycan,
  wateringCan,
  seeds,
  guitar,
  divingHelmet,
  flippers,
  binoculars,
  telescope,
  topHat,
  cards,
  toyRobot,
  toyCar,
  locomotive,
  track,
  railway,
};
