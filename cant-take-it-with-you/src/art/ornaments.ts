/**
 * Things to have about the house. Tall ones are written standing up, facing +z, then laid
 * on their backs by `lying`, because that's how everything is packed. Metres.
 */
import {
  CylinderGeometry,
  DoubleSide,
  type Group,
  type Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  type Texture,
  TorusGeometry,
} from 'three';
import { between, makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { COVERS, SLEEVES_TOO, type Cover, type Sleeve } from './covers';
import { once, paint, single, soft, speckle, type Ctx } from './paint';
import { SHADE_LOOKS, SHADE_SIZE, shadeOn } from './curios';
import { aged, decorate, frameOf, GNOMES, gnomeExtras, MUG_GLAZES, paintingOf } from './gifts';
import { plant } from './plants';
import { pad, plank, upholstery, wood } from './surfaces';
import { water, WATER_STEPS } from './water';

/** Tips a standing model onto its back, face up and head away from you. */
export function lying(group: Group): Group {
  for (const child of group.children as Mesh[]) child.geometry.rotateX(-Math.PI / 2);
  for (const corners of group.userData.solids as Float32Array[]) {
    for (let i = 0; i < corners.length; i += 3) {
      const y = corners[i + 1]!;
      corners[i + 1] = corners[i + 2]!;
      corners[i + 2] = -y;
    }
  }
  return group;
}

/** Squashes a lying model to this much of how tall it was. Soft things settle when they're put down. */
export function settled(group: Group, by: number): Group {
  for (const child of group.children as Mesh[]) child.geometry.scale(1, by, 1);
  for (const corners of group.userData.solids as Float32Array[]) for (let i = 1; i < corners.length; i += 3) corners[i]! *= by;
  return group;
}

export const picture = (key: string, width: number, height: number, draw: (ctx: Ctx) => void): Texture =>
  once(key, () => single(paint(width, height, draw)));

function mug(look: string, [full = 0]: State = []): Group {
  const glaze = shiny({ blue: '#4f6a80', white: '#d8d3c5', stripe: '#d8d0bc', ...MUG_GLAZES }[look] ?? '#4f6a80', 0.28, 0, 0.45);
  glaze.side = DoubleSide;
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.005],
      [0.03, 0.006],
      [0.036, 0.012],
      [0.0368, 0.05],
      [0.0375, 0.09],
      [0.0395, 0.092],
      [0.0412, 0.0895],
      [0.0405, 0.05],
      [0.0395, 0.01],
      [0.036, 0.001],
      [0, 0],
    ],
    glaze,
    [0, 0, 0],
  );
  parts.add(
    tube(
      [
        [0.039, 0.074, 0],
        [0.056, 0.076, 0],
        [0.066, 0.056, 0],
        [0.06, 0.032, 0],
        [0.0395, 0.022, 0],
      ],
      0.0052,
      28,
      10,
    ),
    glaze,
  );
  if (look === 'stripe') {
    for (const [y, tall, tone] of [
      [0.066, 0.016, '#7a5140'],
      [0.036, 0.007, '#4c6470'],
    ] as const) {
      parts.add(new CylinderGeometry(0.0414, 0.0408, tall, pieces(32, 9), 1, true), shiny(tone, 0.3, 0, 0.4), [0, y, 0]);
    }
  }
  decorate(parts, look, glaze, picture);
  // The dregs of the last cup.
  if (full) water(parts, full, () => 0.0368, 0.016, 0.082);
  else parts.add(new CylinderGeometry(0.0368, 0.0368, 0.001, pieces(24, 8)), dull('#3a2516', 0.4), [0, 0.014, 0]);
  return parts.build();
}

const BOOKS: Record<string, Omit<Cover, 'draw'> & Partial<Pick<Cover, 'draw'>>> = {
  ...COVERS,
  red: { cover: '#7d342c', ink: '#d9bd7a', title: 'THE LONG FIELD', by: 'M. ORRELL' },
  green: { cover: '#41543f', ink: '#d8cfa6', title: 'BRITISH MOTHS', by: 'H. J. PELL' },
  navy: { cover: '#2f3a50', ink: '#cdbf95', title: 'TIDE TABLES', by: '1978' },
  cream: { cover: '#c3b593', ink: '#5b4632', title: 'PLAIN COOKING', by: 'E. MARSH' },
  black: { cover: '#26272a', ink: '#c9a24e', title: 'MURDER AT LOW WATER', by: 'D. STRAND' },
  rust: { cover: '#9a5a2c', ink: '#efdcb0', title: 'THE SALT ROAD', by: 'T. ARKLEY' },
  violet: { cover: '#46384f', ink: '#c8c0cf', title: 'THE COLD NURSERY', by: 'I. VANE' },
  teal: { cover: '#2f5b5c', ink: '#dcd9c2', title: 'NINE MOONS OUT', by: 'R. CASK' },
  rose: { cover: '#a56a6a', ink: '#f3e6d2', title: 'A SUMMER IN WHITBY', by: 'L. HART' },
  olive: { cover: '#66643a', ink: '#e6dbb2', title: 'THE SIEGE OF HARFLEUR', by: 'G. TOLL' },
};

function book(look: string): Group {
  const { cover, ink, title, by, draw: art } = BOOKS[look] ?? BOOKS.red!;
  const [w, t, l] = [0.142, 0.034, 0.212];
  const cloth = (name: string, wide: number, tall: number, draw: (ctx: Ctx) => void) => {
    const map = picture(`book-${look}-${name}`, wide, tall, (ctx) => {
      ctx.fillStyle = cover;
      ctx.fillRect(0, 0, wide, tall);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.textAlign = 'center';
      draw(ctx);
      speckle(ctx, makeRng(311), wide * 8, 0.12);
    });
    return new MeshStandardMaterial({ map, roughness: 0.82 });
  };
  const front = cloth('front', 284, 424, (ctx) => {
    ctx.lineWidth = 2.5;
    ctx.strokeRect(22, 22, 240, 380);
    ctx.font = 'bold 30px Georgia, serif';
    if (art) {
      // Two or three lines along the top, to leave room for a picture.
      const lines: string[] = [];
      for (const word of title.split(' ')) {
        if (lines.length && `${lines.at(-1)} ${word}`.length <= 13) lines[lines.length - 1] += ` ${word}`;
        else lines.push(word);
      }
      lines.forEach((words, i) => ctx.fillText(words, 142, 62 + i * 35, 224));
      ctx.font = '19px Georgia, serif';
      ctx.fillText(by, 142, 392);
      art(ctx);
      return;
    }
    title.split(' ').forEach((word, i, all) => ctx.fillText(word, 142, 150 + (i - (all.length - 1) / 2) * 38, 224));
    ctx.font = '19px Georgia, serif';
    ctx.fillText(by, 142, 350);
  });
  const spine = cloth('spine', 424, 68, (ctx) => {
    ctx.fillRect(20, 6, 3, 56);
    ctx.fillRect(401, 6, 3, 56);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 176, 35, 290);
    ctx.font = '15px Georgia, serif';
    ctx.fillText(by, 356, 35);
  });
  const plain = new MeshStandardMaterial({ color: cover, roughness: 0.85 });
  const pages = dull('#cdc2a4', 0.95);
  const parts = new Parts();
  parts.box([w - 0.008, t - 0.007, l - 0.008], pages, [0.002, t / 2, 0]);
  parts.box([w, 0.0032, l], plain, [0, 0.0016, 0]);
  parts.box([w, 0.0032, l], plain, [0, t - 0.0017, 0]);
  parts.box([0.0034, t, l], plain, [-w / 2 + 0.0017, t / 2, 0]);
  const top = new PlaneGeometry(w, l);
  parts.add(top, front, [0, t + 0.0001, 0], [-Math.PI / 2, 0, 0]);
  // Reads from the top of the book down, as it would on a shelf.
  const back = new PlaneGeometry(l, t);
  back.rotateY(-Math.PI / 2);
  parts.add(back, spine, [-w / 2 - 0.0001, t / 2, 0]);
  return parts.build();
}

function gnome(look: string): Group {
  const made = GNOMES[look] ?? GNOMES.red!;
  const { metal = 0 } = made;
  const paint = (colour: string, rough: number, strength: number) => (metal ? shiny(colour, 0.34, metal, 0.85) : shiny(colour, rough, 0, strength));
  const hat = paint(made.hat, 0.55, 0.3);
  const coat = paint(made.coat, 0.6, 0.25);
  const skin = paint(made.skin ?? '#c4977a', 0.6, 0.25);
  const beard = paint(made.beard ?? '#c9c4b7', 0.75, 0.2);
  const dark = paint(made.dark ?? '#332a23', 0.6, 0.3);
  const parts = new Parts();
  parts.turned(
    [
      [0, 0],
      [0.06, 0],
      [0.063, 0.008],
      [0.055, 0.016],
      [0, 0.018],
    ],
    made.base ? paint(made.base, 0.9, 0.1) : dull('#5b6446', 0.9),
    [0, 0, 0],
  );
  for (const side of [-1, 1]) {
    parts.ball([0.02, 0.0155, 0.03], dark, [side * 0.023, 0.026, 0.012], [0, side * 0.2, 0], 18);
    parts.ball([0.0165, 0.036, 0.0165], coat, [side * 0.049, 0.102, 0.008], [-0.35, 0, side * 0.35], 18);
    parts.ball([0.0115, 0.0115, 0.0115], skin, [side * 0.046, 0.075, 0.03], undefined, 14);
  }
  parts.turned(
    [
      [0, 0.03],
      [0.046, 0.03],
      [0.051, 0.05],
      [0.049, 0.08],
      [0.038, 0.116],
      [0.024, 0.135],
      [0, 0.14],
    ],
    coat,
    [0, 0, 0],
  );
  parts.add(new TorusGeometry(0.0495, 0.0045, pieces(8, 4), pieces(32, 9)), dark, [0, 0.068, 0], [Math.PI / 2, 0, 0]);
  parts.box([0.014, 0.012, 0.004], shiny('#b0904e', 0.35, 0.8, 0.8), [0, 0.068, 0.053]);
  parts.ball([0.031, 0.031, 0.029], skin, [0, 0.152, 0.002], undefined, 22);
  parts.ball([0.03, 0.036, 0.018], beard, [0, 0.128, 0.022], [0.15, 0, 0], 22);
  parts.ball([0.0075, 0.0065, 0.008], skin, [0, 0.155, 0.034], undefined, 14);
  for (const side of [-1, 1]) {
    parts.ball([0.0027, 0.0032, 0.0024], dark, [side * 0.0112, 0.163, 0.0265], undefined, 10);
    parts.ball([0.012, 0.0045, 0.006], beard, [side * 0.0095, 0.147, 0.033], [0, 0, side * -0.3], 12);
  }
  gnomeExtras(parts, look, { hat, coat, skin, dark });
  if (made.bare) return lying(parts.build());
  parts.turned(
    [
      [0.036, 0.166],
      [0.0345, 0.174],
      [0.025, 0.2],
      [0.013, 0.232],
      [0.004, 0.254],
      [0, 0.257],
    ],
    hat,
    [0, 0, -0.002],
  );
  parts.add(new TorusGeometry(0.034, 0.0045, pieces(8, 4), pieces(28, 9)), hat, [0, 0.168, -0.002], [Math.PI / 2, 0, 0]);
  return lying(parts.build());
}

/** `gone` is how much of it has been drunk, in eighths. */
function bottle(_look: string, [gone = 0]: State = []): Group {
  const plastic = shiny('#a9bdc0', 0.12, 0, 0.9);
  plastic.transparent = true;
  plastic.opacity = 0.36;
  const label = new MeshStandardMaterial({
    roughness: 0.6,
    map: picture('water-label', 512, 128, (ctx) => {
      ctx.fillStyle = '#d5d9d0';
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#4c7284';
      for (const x of [0, 256]) {
        ctx.beginPath();
        ctx.moveTo(x, 96);
        ctx.lineTo(x + 70, 40);
        ctx.lineTo(x + 112, 74);
        ctx.lineTo(x + 158, 28);
        ctx.lineTo(x + 256, 96);
        ctx.fill();
      }
      ctx.fillStyle = '#2d4654';
      ctx.font = 'bold 30px Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STILL WATER', 128, 121, 230);
      ctx.fillText('STILL WATER', 384, 121, 230);
    }),
  });
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.004],
      [0.03, 0],
      [0.037, 0.008],
      [0.038, 0.05],
      [0.0365, 0.056],
      [0.038, 0.062],
      [0.038, 0.16],
      [0.036, 0.18],
      [0.026, 0.212],
      [0.0145, 0.232],
      [0.0135, 0.246],
      [0, 0.247],
    ],
    plastic,
    [0, 0, 0],
  );
  water(parts, WATER_STEPS - gone, (y) => (y < 0.17 ? 0.0352 : Math.max(0.0352 - (y - 0.17) * 0.36, 0.0125)), 0.006, 0.226, true);
  parts.add(new CylinderGeometry(0.0384, 0.0384, 0.062, pieces(36, 9), 1, true), label, [0, 0.112, 0]);
  parts.rod(0.0155, 0.018, shiny('#4c7284', 0.5, 0, 0.4), [0, 0.249, 0], undefined, 24);
  return lying(parts.build());
}

function vase(look: string, [full = 0]: State = []): Group {
  const glaze = shiny(look === 'white' ? '#d3cdbd' : '#40597a', 0.2, 0, 0.65);
  glaze.side = DoubleSide;
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.004],
      [0.034, 0],
      [0.04, 0.008],
      [0.058, 0.05],
      [0.068, 0.1],
      [0.062, 0.145],
      [0.038, 0.185],
      [0.027, 0.21],
      [0.03, 0.232],
      [0.041, 0.25],
      [0.0375, 0.2495],
      [0.026, 0.232],
      [0.023, 0.21],
      [0, 0.19],
    ],
    glaze,
    [0, 0, 0],
  );
  const band = shiny(look === 'white' ? '#40597a' : '#cfc7b0', 0.3, 0, 0.5);
  for (const [r, y] of [
    [0.0672, 0.115],
    [0.064, 0.072],
    [0.0285, 0.205],
  ] as const) {
    parts.add(new TorusGeometry(r, 0.0016, pieces(6, 4), pieces(44, 9)), band, [0, y, 0], [Math.PI / 2, 0, 0]);
  }
  water(parts, full, (y) => 0.0225 + Math.max(y - 0.21, 0) * 0.13, 0.19, 0.232);
  return lying(parts.build());
}

/** With whichever shade is on it, or none, and the bulb showing. */
function tableLamp(look: string, [on = 0, shade = 0]: State = []): Group {
  const brass = shiny('#93783f', 0.32, 0.8, 0.8);
  const bulb = shiny('#d8d4c8', 0.2);
  if (on) alight(bulb, '#ffdf9e', 2.4);
  const parts = new Parts();
  if (look === 'duck') {
    const [body, head, bill] = [shiny('#8d7a5c', 0.25, 0, 0.6), shiny('#2f5f46', 0.2, 0, 0.7), shiny('#c9963a', 0.3, 0, 0.6)];
    parts.turned([[0, 0], [0.064, 0], [0.065, 0.008], [0.055, 0.016], [0, 0.017]], wood('mahogany'), [0, 0, 0]);
    parts.ball([0.042, 0.036, 0.056], body, [0, 0.05, -0.004], [-0.1, 0, 0], 22).ball([0.016, 0.014, 0.026], body, [0, 0.068, -0.054], [0.6, 0, 0], 12);
    parts.add(tube([[0, 0.07, 0.034], [0, 0.1, 0.044], [0, 0.126, 0.036]], 0.0165, 14, 12), head).ball([0.0215, 0.0205, 0.024], head, [0, 0.136, 0.04], undefined, 18).ball([0.0102, 0.0036, 0.0165], bill, [0, 0.131, 0.067], [0.12, 0, 0], 12);
    parts.add(new TorusGeometry(0.0168, 0.0022, pieces(6, 4), pieces(24, 9)), dull('#e3ddcb', 0.5), [0, 0.0935, 0.0425], [Math.PI / 2 + 0.25, 0, 0]);
    for (const side of [-1, 1]) parts.ball([0.011, 0.023, 0.041], body, [side * 0.037, 0.058, -0.01], [-0.15, side * 0.1, 0], 14).ball([0.003, 0.003, 0.002], shiny('#14110f', 0.1, 0, 1), [side * 0.0165, 0.143, 0.052], [0, side * 0.7, 0], 8);
    parts.rod(0.006, 0.18, brass, [0, 0.165, -0.014], [0.08, 0, 0], 10);
  } else if (look === 'twist') {
    const oak = wood('oak');
    parts.turned([[0, 0], [0.062, 0], [0.064, 0.008], [0.054, 0.018], [0.026, 0.026], [0.022, 0.032], [0, 0.033]], oak, [0, 0, 0]);
    // Two strands, wound round each other.
    for (const half of [0, Math.PI]) parts.add(tube(Array.from({ length: 30 }, (_, i) => [Math.cos(i * 0.5 + half) * 0.0115, 0.03 + i * 0.0052, Math.sin(i * 0.5 + half) * 0.0115] as XYZ), 0.0105, 90, 9), oak);
    parts.turned([[0, 0.176], [0.02, 0.177], [0.021, 0.184], [0.012, 0.192], [0, 0.193]], oak, [0, 0, 0]);
  } else {
    const base = look === 'brass' ? brass : shiny('#4c6353', 0.25, 0, 0.6);
    parts.turned([[0, 0.0], [0.062, 0], [0.064, 0.01], [0.05, 0.018], [0.03, 0.03], [0.05, 0.07], [0.056, 0.1], [0.046, 0.14], [0.02, 0.175], [0.012, 0.19], [0, 0.192]], base, [0, 0, 0]);
  }
  parts.rod(0.006, 0.1, brass, [0, 0.23, 0], undefined, 10);
  parts.rod(0.0135, 0.04, dull('#d8d2c2', 0.5), [0, 0.262, 0], undefined, 14);
  parts.ball([0.024, 0.032, 0.024], bulb, [0, 0.305, 0], undefined, 14);
  // The wire that holds a shade up.
  for (const side of [-1, 1]) parts.add(tube([[side * 0.012, 0.279, 0], [side * 0.032, 0.305, 0], [side * 0.024, 0.342, 0], [0, 0.352, 0]], 0.0011, 16, 5), brass);
  if (shade) shadeOn(parts, SHADE_LOOKS[shade - 1] ?? 'cream', 0.2655, SHADE_SIZE, on);
  const lamp = lying(parts.solid([0.12, 0.19, 0.12], [0, 0.095, 0]).solid([0.2, 0.17, 0.2], [0, 0.348, 0]).build());
  lamp.userData.whole = true;
  return lamp;
}

function globe(): Group {
  const map = picture('globe', 1024, 512, (ctx) => {
    const rng = makeRng(337);
    ctx.fillStyle = '#8a9d98';
    ctx.fillRect(0, 0, 1024, 512);
    // Rough continents: each a clump of overlapping blobs, a little like the real ones.
    const land = (tone: string, blobs: readonly (readonly [number, number, number, number])[]) => {
      ctx.fillStyle = tone;
      for (const [x, y, rx, ry] of blobs) {
        ctx.beginPath();
        for (let k = 0; k <= 22; k++) {
          const angle = (k / 22) * Math.PI * 2;
          const ragged = 1 + Math.sin(k * 2.7 + x) * 0.13 + between(rng, -0.06, 0.06);
          ctx.lineTo(x + Math.cos(angle) * rx * ragged, y + Math.sin(angle) * ry * ragged);
        }
        ctx.fill();
      }
    };
    land('#b59a66', [[190, 130, 92, 46], [225, 175, 52, 38], [250, 215, 20, 22], [170, 92, 60, 24], [330, 74, 34, 26]]);
    land('#a88d5d', [[306, 290, 42, 48], [300, 350, 24, 54], [322, 270, 34, 26]]);
    land('#b3a071', [[530, 232, 62, 44], [556, 300, 40, 62], [590, 236, 30, 26]]);
    land('#a5906a', [[545, 128, 52, 28], [500, 118, 10, 16]]);
    land('#b89c68', [[700, 122, 130, 52], [780, 160, 80, 40], [706, 200, 24, 34], [800, 214, 22, 26], [640, 180, 36, 24]]);
    land('#b08a5a', [[868, 338, 50, 30], [846, 268, 30, 9]]);
    land('#c9c3ae', [[512, 505, 540, 22]]);
    ctx.strokeStyle = 'rgba(60,54,40,0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 1024 / 24) ctx.strokeRect(x, -1, 0.1, 514);
    for (let y = 0; y <= 512; y += 512 / 12) ctx.strokeRect(-1, y, 1026, 0.1);
    ctx.fillStyle = 'rgba(112,78,34,0.12)';
    ctx.fillRect(0, 0, 1024, 512);
    speckle(ctx, rng, 7000, 0.1);
  });
  const paper = shiny('#ffffff', 0.45, 0, 0.3);
  paper.map = map;
  const board = wood('walnut');
  const brass = shiny('#a08447', 0.3, 0.85, 0.9);
  const parts = new Parts();
  parts.turned(
    [
      [0, 0.03],
      [0.02, 0.03],
      [0.032, 0.022],
      [0.078, 0.016],
      [0.084, 0.008],
      [0.082, 0],
      [0, 0],
    ],
    board,
    [0, 0, 0],
  );
  parts.rod(0.011, 0.05, board, [0, 0.05, 0], undefined, 14);
  const tilt = 0.41;
  const middle: XYZ = [0, 0.215, 0];
  const ball = new SphereGeometry(0.121, pieces(48, 14), pieces(32, 10));
  parts.add(ball, paper, middle, [0, 2.2, -tilt]);
  parts.add(new TorusGeometry(0.132, 0.0042, pieces(8, 4), pieces(44, 12), Math.PI), brass, middle, [0, 0, Math.PI / 2 + Math.PI - tilt]);
  parts.rod(0.0035, 0.276, brass, middle, [0, 0, -tilt], 8);
  return lying(parts.solid([0.13, 0.08, 0.13], [0, 0.04, 0]).solid([0.19, 0.2, 0.19], middle).build());
}

function radio(look: string, [on = 0]: State = []): Group {
  const shell = shiny(look === 'cream' ? '#c3b897' : '#7e3a2f', 0.45, 0, 0.45);
  const dark = shiny('#26221e', 0.6, 0, 0.3);
  const silver = shiny('#a39d8f', 0.35, 0.8, 0.8);
  const parts = new Parts();
  pad(parts, [0.25, 0.145, 0.068], 0.014, shell, [0, 0.076, 0]);
  const grille = picture('radio-grille', 256, 256, (ctx) => {
    ctx.fillStyle = '#8d8776';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#211d19';
    for (let x = 6; x < 256; x += 13) for (let y = 6; y < 256; y += 13) ctx.fillRect(x, y, 7, 7);
  });
  parts.add(new PlaneGeometry(0.108, 0.108), new MeshStandardMaterial({ map: grille, roughness: 0.5, metalness: 0.4 }), [-0.058, 0.076, 0.0345]);
  const dial = picture('radio-dial', 384, 160, (ctx) => {
    ctx.fillStyle = '#d6cba8';
    ctx.fillRect(0, 0, 384, 160);
    ctx.fillStyle = '#2b251d';
    ctx.font = '24px Helvetica, Arial, sans-serif';
    ['FM 88', '92', '96', '100', '104'].forEach((mark, i) => ctx.fillText(mark, 14 + i * 76 + (i ? 14 : 0), 50));
    ['MW 6', '8', '10', '12', '16'].forEach((mark, i) => ctx.fillText(mark, 14 + i * 76 + (i ? 14 : 0), 132));
    ctx.fillRect(14, 78, 356, 3);
    ctx.fillStyle = '#a63c2c';
    ctx.fillRect(206, 12, 5, 136);
  });
  parts.add(new PlaneGeometry(0.096, 0.04), on ? alight(new MeshStandardMaterial({ map: dial, roughness: 0.35 }), '#c98a3a', 0.55) : new MeshStandardMaterial({ map: dial, roughness: 0.35 }), [0.062, 0.11, 0.0345]);
  for (const x of [0.034, 0.09]) parts.add(new CylinderGeometry(0.0145, 0.0155, 0.014, pieces(24, 8)), silver, [x, 0.052, 0.04], [Math.PI / 2, 0, 0]);
  parts.add(
    tube(
      [
        [-0.105, 0.138, 0],
        [-0.1, 0.163, 0],
        [0, 0.169, 0],
        [0.1, 0.163, 0],
        [0.105, 0.138, 0],
      ],
      0.0052,
      30,
      8,
    ),
    dark,
  );
  parts.rod(0.0022, 0.2, silver, [0.02, 0.153, -0.03], [0, 0, Math.PI / 2 + 0.02], 6);
  return lying(parts.build());
}

const SLEEVES: Record<string, Omit<Sleeve, 'draw'> & Partial<Pick<Sleeve, 'draw'>>> = {
  brass: { ground: '#8a4c34', ink: '#e4d3a4', title: 'BRASS AT THE BATHS', under: 'Colliery Band' },
  piano: { ground: '#3f4d57', ink: '#d8d2be', title: 'NOCTURNES', under: 'for piano' },
  choir: { ground: '#6b6a4c', ink: '#e6dcbb', title: 'EVENSONG', under: 'Cathedral Choir' },
  folk: { ground: '#a5793f', ink: '#3a2b1c', title: 'SONGS FROM THE FOLD', under: 'The Arkley Sisters' },
  jazz: { ground: '#2d3350', ink: '#d9a95a', title: 'LATE AT THE MITRE', under: 'The Cask Quartet' },
  rock: { ground: '#1f1f22', ink: '#c4513a', title: 'LOUD WEATHER', under: 'Strand' },
  ...SLEEVES_TOO,
};

function record(look: string): Group {
  const { ground, ink, title, under, draw } = SLEEVES[look] ?? SLEEVES.brass!;
  const map = picture(`sleeve-${look}`, 512, 512, (ctx) => {
    ctx.scale(0.8, 0.8);
    const rng = makeRng(347 + look.length);
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 640, 640);
    ctx.fillStyle = ink;
    if (draw) draw(ctx);
    else if (look === 'brass') {
      ctx.strokeStyle = ink;
      for (let i = 0; i < 6; i++) {
        ctx.lineWidth = 20 - i * 2;
        ctx.globalAlpha = 0.85 - i * 0.1;
        ctx.beginPath();
        ctx.arc(320, 400, 46 + i * 34, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (look === 'piano') {
      for (let i = 0; i < 14; i++) ctx.fillRect(40 + i * 40, 250, 36, 300);
      ctx.fillStyle = '#262a2e';
      for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) ctx.fillRect(66 + i * 40, 250, 24, 180);
    } else if (look === 'folk') {
      // Hills, one behind another, and a low sun.
      ctx.beginPath();
      ctx.arc(430, 300, 62, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.globalAlpha = 0.35 + i * 0.2;
        ctx.beginPath();
        ctx.moveTo(40, 560);
        for (let x = 40; x <= 600; x += 10) ctx.lineTo(x, 330 + i * 56 + Math.sin(x / (62 + i * 17) + i * 1.9) * (34 - i * 5));
        ctx.lineTo(600, 560);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (look === 'jazz') {
      for (let i = 0; i < 9; i++) {
        ctx.globalAlpha = 0.45 + ((i * 7) % 5) * 0.13;
        ctx.fillRect(60 + i * 59, 230 + ((i * 53) % 140), 40, 330 - ((i * 53) % 140) - ((i * 31) % 90));
      }
      ctx.globalAlpha = 1;
    } else if (look === 'rock') {
      ctx.beginPath();
      for (const [x, y] of [[372, 210], [214, 410], [310, 410], [262, 570], [438, 350], [338, 350]] as const) ctx.lineTo(x, y);
      ctx.fill();
    } else {
      for (let i = 0; i < 5; i++) {
        const x = 90 + i * 115;
        const tall = 210 - Math.abs(i - 2) * 42;
        ctx.beginPath();
        ctx.moveTo(x - 38, 560);
        ctx.lineTo(x - 38, 560 - tall);
        ctx.quadraticCurveTo(x - 34, 510 - tall - 26, x, 490 - tall - 26);
        ctx.quadraticCurveTo(x + 34, 510 - tall - 26, x + 38, 560 - tall);
        ctx.lineTo(x + 38, 560);
        ctx.fill();
      }
    }
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText(title, 320, 104, 560);
    ctx.font = 'italic 32px Georgia, serif';
    ctx.fillText(under, 320, 156, 540);
    // A ring worn through by the disc inside.
    ctx.strokeStyle = 'rgba(240,226,196,0.14)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(322, 318, 286, 0, Math.PI * 2);
    ctx.stroke();
    speckle(ctx, rng, 7000, 0.12);
  });
  const parts = new Parts();
  parts.box([0.315, 0.004, 0.315], dull(ground, 0.8), [0, 0.0022, 0]);
  parts.add(new PlaneGeometry(0.315, 0.315), new MeshStandardMaterial({ map, roughness: 0.6 }), [0, 0.0044, 0], [-Math.PI / 2, 0, 0]);
  parts.add(new CylinderGeometry(0.15, 0.15, 0.002, pieces(48, 12)), shiny('#17171a', 0.3, 0, 0.6), [0.012, 0.0022, 0]);
  return parts.build();
}

/** A record on the platter. `which` is its place among the sleeves, from 1. */
function spinning(parts: Parts, which: number): void {
  const sleeve = Object.values(SLEEVES)[which - 1] ?? SLEEVES.folk!;
  const grooves = picture(`grooves-${which}`, 512, 512, (ctx) => {
    ctx.fillStyle = '#151517';
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 88; r < 250; r += 2.4) {
      ctx.strokeStyle = `rgba(160,160,170,${r % 26 < 3 ? 0.22 : 0.08})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = sleeve.ground;
    ctx.beginPath();
    ctx.arc(256, 256, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sleeve.ink;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SIDE TWO', 256, 226, 120);
  });
  const vinyl = shiny('#ffffff', 0.3, 0, 0.55);
  vinyl.map = grooves;
  parts.add(new CylinderGeometry(0.145, 0.145, 0.0018, pieces(56, 12)), shiny('#151517', 0.3, 0, 0.5), [-0.045, 0.1165, 0]);
  parts.add(new PlaneGeometry(0.29, 0.29).scale(0.7071, 0.7071, 1), vinyl, [-0.045, 0.1177, 0], [-Math.PI / 2, 0, 0]);
}

function recordPlayer(_look: string, [, playing = 0]: State = []): Group {
  const board = wood('teak');
  const deck = shiny('#34312d', 0.45, 0, 0.4);
  const silver = shiny('#a8a294', 0.28, 0.85, 0.9);
  const parts = new Parts();
  plank(parts, [0.43, 0.085, 0.35], board, [0, 0.055, 0]);
  for (const x of [-0.18, 0.18]) for (const z of [-0.14, 0.14]) parts.rod(0.014, 0.014, deck, [x, 0.007, z], undefined, 12);
  parts.box([0.41, 0.004, 0.33], deck, [0, 0.0985, 0]);
  parts.add(new CylinderGeometry(0.148, 0.148, 0.012, pieces(56, 12)), silver, [-0.045, 0.108, 0]);
  parts.add(new CylinderGeometry(0.142, 0.142, 0.002, pieces(56, 12)), dull('#26262a', 0.95), [-0.045, 0.1146, 0]);
  parts.rod(0.003, 0.012, silver, [-0.045, 0.121, 0], undefined, 8);
  if (playing) spinning(parts, playing);
  parts.rod(0.018, 0.03, silver, [0.16, 0.113, -0.11], undefined, 20);
  parts.add(
    tube(
      [
        [0.16, 0.13, -0.11],
        [0.158, 0.131, 0.03],
        [0.125, 0.128, 0.095],
        [0.1, 0.122, 0.112],
      ],
      0.0036,
      24,
      8,
    ),
    silver,
  );
  parts.box([0.016, 0.009, 0.026], deck, [0.093, 0.121, 0.117], [0, -0.7, 0]);
  for (const z of [0.07, 0.125]) parts.add(new CylinderGeometry(0.012, 0.013, 0.012, pieces(18, 7)), silver, [0.184, 0.106, z]);
  return parts.solid([0.43, 0.1, 0.35], [0, 0.05, 0]).solid([0.21, 0.018, 0.21], [-0.045, 0.108, 0]).solid([0.05, 0.036, 0.26], [0.15, 0.118, 0]).build();
}

function kettle(): Group {
  const steel = shiny('#9a978e', 0.24, 0.92, 1);
  const black = shiny('#24211e', 0.5, 0, 0.4);
  const parts = new Parts();
  parts.turned(
    [
      [0, 0],
      [0.074, 0],
      [0.081, 0.01],
      [0.079, 0.05],
      [0.066, 0.09],
      [0.046, 0.115],
      [0.03, 0.122],
      [0, 0.124],
    ],
    steel,
    [0, 0, 0],
  );
  parts.add(new TorusGeometry(0.043, 0.0022, pieces(6, 4), pieces(36, 10)), steel, [0, 0.1165, 0], [Math.PI / 2, 0, 0]);
  parts.ball([0.011, 0.01, 0.011], black, [0, 0.133, 0], undefined, 16);
  parts.add(
    tube(
      [
        [0.066, 0.052, 0],
        [0.1, 0.07, 0],
        [0.122, 0.105, 0],
      ],
      0.0125,
      20,
      12,
    ),
    steel,
  );
  parts.add(
    tube(
      [
        [-0.052, 0.104, 0],
        [-0.062, 0.165, 0],
        [0, 0.204, 0],
        [0.062, 0.165, 0],
        [0.052, 0.104, 0],
      ],
      0.0052,
      40,
      8,
    ),
    steel,
  );
  parts.add(
    tube(
      [
        [-0.04, 0.189, 0],
        [0, 0.205, 0],
        [0.04, 0.189, 0],
      ],
      0.0095,
      20,
      10,
    ),
    black,
  );
  return parts.build();
}

function cushion(look: string): Group {
  const cover = upholstery({ mustard: '#a8843c', check: '#9c5b4a', green: '#66735a' }[look] ?? '#a8843c');
  if (look === 'check') {
    cover.map = once('cushion-check', () => {
      const texture = single(
        paint(256, 256, (ctx) => {
          ctx.fillStyle = '#e6dcc4';
          ctx.fillRect(0, 0, 256, 256);
          ctx.fillStyle = 'rgba(150,70,54,0.5)';
          for (let i = 0; i < 4; i++) {
            ctx.fillRect(i * 64, 0, 32, 256);
            ctx.fillRect(0, i * 64, 256, 32);
          }
          speckle(ctx, makeRng(349), 6000, 0.13);
        }),
      );
      return texture;
    });
    cover.color.set('#d8cdb6');
  }
  const parts = new Parts();
  const shape = new SphereGeometry(1, pieces(48, 14), pieces(32, 10));
  const p = shape.getAttribute('position');
  const uv = shape.getAttribute('uv');
  const square = (v: number, power: number) => Math.sign(v) * Math.abs(v) ** power;
  for (let i = 0; i < p.count; i++) {
    const angle = Math.atan2(p.getZ(i), p.getX(i));
    const flat = Math.hypot(p.getX(i), p.getZ(i));
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    // Corners pulled out to points, the sides drawn in between them, and the middle plump.
    const x = square(c, 0.36) * flat;
    const z = square(s, 0.36) * flat;
    const corner = Math.min(Math.abs(x), Math.abs(z));
    const draw = 1 - 0.07 * (1 - corner) * flat;
    const tuck = 1 - 0.6 * corner ** 1.6;
    p.setXYZ(i, x * 0.18 * draw, p.getY(i) * 0.068 * tuck + Math.sin(x * 9 + z * 4) * 0.0016, z * 0.18 * draw);
    uv.setXY(i, look === 'check' ? x * draw * 0.49 + 0.5 : x * 0.18, look === 'check' ? z * draw * 0.49 + 0.5 : z * 0.18);
  }
  shape.computeVertexNormals();
  parts.add(shape, cover, [0, 0.068, 0]);
  // Soft, so its edges can press into things.
  return parts.solid([0.2, 0.132, 0.2], [0, 0.068, 0]).solid([0.33, 0.034, 0.33], [0, 0.068, 0]).build();
}

function cone(): Group {
  const rubber = shiny('#b4532c', 0.62, 0, 0.25);
  const white = shiny('#cfcabd', 0.4, 0, 0.35);
  const black = dull('#2b2825', 0.9);
  const parts = new Parts();
  pad(parts, [0.29, 0.03, 0.29], 0.008, black, [0, 0.015, 0]);
  const radius = (y: number) => 0.112 - ((y - 0.03) / 0.42) * 0.088;
  for (const [low, high, material] of [
    [0.03, 0.15, rubber],
    [0.15, 0.23, white],
    [0.23, 0.3, rubber],
    [0.3, 0.35, white],
    [0.35, 0.45, rubber],
  ] as const) {
    parts.add(new CylinderGeometry(radius(high), radius(low), high - low, pieces(32, 9), 1, true), material, [0, (low + high) / 2, 0]);
  }
  parts.add(new TorusGeometry(0.021, 0.004, pieces(8, 4), pieces(24, 8)), rubber, [0, 0.449, 0], [Math.PI / 2, 0, 0]);
  return lying(parts.build());
}

/** A picture frame lying face up, with whatever's in it. */
function framed(width: number, length: number, bar: number, material: MeshStandardMaterial, inside: MeshStandardMaterial, mount = 0): Group {
  const parts = new Parts();
  const t = 0.02;
  for (const side of [-1, 1]) {
    plank(parts, [width, t, bar], material, [0, t / 2, side * (length / 2 - bar / 2)]);
    plank(parts, [bar, t, length - bar * 2], material, [side * (width / 2 - bar / 2), t / 2, 0]);
  }
  parts.box([width - bar, 0.006, length - bar], dull('#6b5a43', 1), [0, 0.004, 0]);
  const [w, l] = [width - bar * 2, length - bar * 2];
  if (mount) parts.add(new PlaneGeometry(w, l), dull('#cfc7b2', 0.95), [0, 0.0085, 0], [-Math.PI / 2, 0, 0]);
  parts.add(new PlaneGeometry(w - mount * 2, l - mount * 2), inside, [0, 0.0095, 0], [-Math.PI / 2, 0, 0]);
  return parts.build();
}

function pictureFrame(look: string): Group {
  const painting = paintingOf(look);
  if (painting) {
    const glass = shiny('#ffffff', painting.frame === 'gilt' ? 0.5 : 0.35, 0, 0.2);
    glass.map = picture(`print-${look}`, 400, 300, (ctx) => {
      painting.draw(ctx, makeRng(353 + look.length * 3));
      aged(ctx, 41);
    });
    return framed(0.44, 0.35, painting.frame === 'black' ? 0.014 : painting.frame === 'gilt' ? 0.032 : 0.022, frameOf(painting.frame) ?? wood('oak'), glass, painting.mount);
  }
  const map = picture(`print-${look}`, 640, 480, (ctx) => {
    const rng = makeRng(353 + look.length * 3);
    if (look === 'ship') {
      soft(ctx, 3, (far) => {
        const sky = far.createLinearGradient(0, 0, 0, 300);
        sky.addColorStop(0, '#8d948c');
        sky.addColorStop(1, '#cdbf98');
        far.fillStyle = sky;
        far.fillRect(0, 0, 640, 480);
        for (let i = 0; i < 16; i++) {
          far.fillStyle = `rgba(${rng() < 0.5 ? '226,214,178' : '92,98,96'},0.24)`;
          far.beginPath();
          far.ellipse(rng() * 640, 30 + rng() * 170, between(rng, 50, 130), between(rng, 12, 34), 0, 0, Math.PI * 2);
          far.fill();
        }
        far.fillStyle = '#55685f';
        far.fillRect(0, 292, 640, 190);
      });
      for (let i = 0; i < 240; i++) {
        const y = 296 + rng() * 184;
        ctx.strokeStyle = rng() < 0.4 ? 'rgba(214,212,188,0.36)' : 'rgba(36,50,46,0.32)';
        ctx.lineWidth = between(rng, 1, 3.4);
        const x = rng() * 640;
        const long = between(rng, 14, 60) * ((y - 230) / 180);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + long / 2, y - long * 0.13, x + long, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#3b2a20';
      ctx.beginPath();
      ctx.moveTo(196, 292);
      ctx.quadraticCurveTo(300, 330, 452, 284);
      ctx.lineTo(430, 332);
      ctx.lineTo(228, 336);
      ctx.fill();
      ctx.strokeStyle = '#3b2a20';
      ctx.lineWidth = 5;
      for (const [x, top] of [
        [254, 110],
        [324, 74],
        [392, 118],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(x, 305);
        ctx.lineTo(x, top);
        ctx.stroke();
        for (let row = 0; row < 3; row++) {
          const y = top + 14 + row * 58;
          const half = 25 + row * 7;
          ctx.fillStyle = ['#d8cba6', '#cbbd97', '#bfae88'][row]!;
          ctx.beginPath();
          ctx.moveTo(x - half, y);
          ctx.lineTo(x + half, y);
          ctx.quadraticCurveTo(x + half + 15, y + 27, x + half + 4, y + 50);
          ctx.lineTo(x - half + 2, y + 50);
          ctx.quadraticCurveTo(x - half + 13, y + 27, x - half, y);
          ctx.fill();
        }
      }
    } else if (look === 'hills') {
      soft(ctx, 2.4, (far) => {
        const sky = far.createLinearGradient(0, 0, 0, 260);
        sky.addColorStop(0, '#a5b3b3');
        sky.addColorStop(1, '#dcd3b8');
        far.fillStyle = sky;
        far.fillRect(0, 0, 640, 480);
        [
          ['#8c9a97', 210, 52],
          ['#7c8a72', 256, 40],
          ['#7d8454', 306, 34],
          ['#8d8244', 372, 26],
        ].forEach(([tone, y, tall], i) => {
          far.fillStyle = tone as string;
          far.beginPath();
          far.moveTo(0, 480);
          for (let x = 0; x <= 640; x += 16) {
            far.lineTo(x, (y as number) - Math.sin(x * (0.006 + i * 0.0016) + i * 2.1) * (tall as number) - Math.sin(x * 0.021 + i) * 7);
          }
          far.lineTo(640, 480);
          far.fill();
        });
      });
      ctx.strokeStyle = 'rgba(78,70,52,0.7)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let x = 0; x <= 640; x += 20) ctx.lineTo(x, 330 + i * 32 + Math.sin(x * 0.01 + i * 1.4) * 18);
        ctx.stroke();
      }
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = '#d9d2bd';
        ctx.beginPath();
        ctx.ellipse(40 + rng() * 560, 350 + rng() * 100, 5, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#5b5347';
      ctx.fillRect(0, 0, 640, 480);
      soft(ctx, 4, (far) => {
        far.fillStyle = 'rgba(120,108,84,0.7)';
        far.fillRect(0, 0, 640, 480);
        far.fillStyle = 'rgba(44,36,28,0.7)';
        far.fillRect(0, 372, 640, 108);
      });
      ctx.fillStyle = '#a9a08a';
      ctx.beginPath();
      ctx.moveTo(268, 268);
      ctx.quadraticCurveTo(238, 380, 288, 412);
      ctx.lineTo(352, 412);
      ctx.quadraticCurveTo(402, 380, 372, 268);
      ctx.fill();
      for (let i = 0; i < 46; i++) {
        const angle = rng() * Math.PI * 2;
        const out = Math.sqrt(rng()) * 140;
        const x = 320 + Math.cos(angle) * out * 1.2;
        const y = 176 + Math.sin(angle) * out * 0.82;
        const size = between(rng, 13, 30);
        if (rng() < 0.4) {
          ctx.fillStyle = ['#53603f', '#66704a', '#434f38'][i % 3]!;
          ctx.beginPath();
          ctx.ellipse(x, y, size * 1.2, size * 0.4, angle, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const tone = ['#b98a7c', '#c9b27e', '#a35c50', '#d3c8b2', '#8d7d97'][i % 5]!;
        for (let petal = 0; petal < 7; petal++) {
          const a = (petal / 7) * Math.PI * 2 + i;
          ctx.fillStyle = tone;
          ctx.globalAlpha = 0.82;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * size * 0.5, y + Math.sin(a) * size * 0.5, size * 0.5, size * 0.32, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#6a5230';
        ctx.beginPath();
        ctx.arc(x, y, size * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    speckle(ctx, rng, 6000, 0.1);
  });
  const glass = shiny('#ffffff', 0.35, 0, 0.22);
  glass.map = map;
  const bar = wood(look === 'ship' ? 'mahogany' : look === 'hills' ? 'oak' : 'walnut');
  return framed(0.44, 0.35, 0.024, bar, glass, look === 'hills' ? 0.03 : 0);
}

function mirror(): Group {
  const parts = new Parts();
  const gilt = shiny('#94773c', 0.4, 0.7, 0.8);
  const glass = shiny('#b9c1be', 0.04, 1, 1.15);
  parts.add(new CylinderGeometry(0.21, 0.21, 0.01, pieces(64, 14)), dull('#5b4a35'), [0, 0.006, 0]);
  parts.add(new TorusGeometry(0.202, 0.0165, pieces(14, 5), pieces(72, 16)), gilt, [0, 0.0165, 0], [Math.PI / 2, 0, 0]);
  parts.add(new TorusGeometry(0.184, 0.004, pieces(8, 4), pieces(72, 16)), gilt, [0, 0.018, 0], [Math.PI / 2, 0, 0]);
  const disc = new CylinderGeometry(0.186, 0.186, 0.002, pieces(64, 14));
  parts.add(disc, glass, [0, 0.013, 0]);
  return parts.build();
}

function wallClock(look: string): Group {
  const rim = shiny(look === 'red' ? '#8a3a2e' : '#bdb6a4', 0.35, 0, 0.55);
  const map = picture('clock-face', 384, 384, (ctx) => {
    ctx.fillStyle = '#ddd6c2';
    ctx.fillRect(0, 0, 384, 384);
    ctx.fillStyle = '#27221c';
    ctx.font = 'bold 40px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillText(String(i), 192 + Math.sin(a) * 134, 194 - Math.cos(a) * 134);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      ctx.fillRect(192 + Math.sin(a) * 166 - 1.5, 192 - Math.cos(a) * 166 - 1.5, 3, 3);
    }
    ctx.lineCap = 'round';
    for (const [turn, long, wide] of [
      [4.7 / 12, 76, 10],
      [42 / 60, 118, 7],
    ] as const) {
      ctx.lineWidth = wide;
      ctx.strokeStyle = '#27221c';
      ctx.beginPath();
      ctx.moveTo(192, 192);
      ctx.lineTo(192 + Math.sin(turn * Math.PI * 2) * long, 192 - Math.cos(turn * Math.PI * 2) * long);
      ctx.stroke();
    }
    speckle(ctx, makeRng(359), 1200, 0.07);
  });
  const face = shiny('#ffffff', 0.3, 0, 0.3);
  face.map = map;
  const parts = new Parts();
  parts.turned(
    [
      [0, 0],
      [0.118, 0],
      [0.129, 0.01],
      [0.13, 0.03],
      [0.122, 0.039],
      [0.115, 0.034],
      [0.114, 0.02],
      [0, 0.02],
    ],
    rim,
    [0, 0, 0],
  );
  const dial = new RingGeometry(0, 0.1135, pieces(48, 14), 1);
  parts.add(dial, face, [0, 0.0212, 0], [-Math.PI / 2, 0, 0]);
  return parts.build();
}

function roadSign(look: string): Group {
  const map = picture(`sign-${look}`, 640, 562, (ctx) => {
    const triangle = (inset: number, tone: string) => {
      // The point goes down for give way, up for a warning.
      const [cx, cy, r] = [320, look === 'giveWay' ? 190 : 372, 372 - inset * 2];
      ctx.fillStyle = tone;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + (look === 'giveWay' ? Math.PI / 2 : -Math.PI / 2);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = '#9b3a2d';
    ctx.fillRect(0, 0, 640, 562);
    triangle(42, '#d8d2c1');
    ctx.fillStyle = '#25211d';
    if (look === 'giveWay') {
      ctx.font = 'bold 74px Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GIVE', 320, 150);
      ctx.fillText('WAY', 320, 226);
    } else {
      // A deer mid-leap.
      ctx.beginPath();
      ctx.ellipse(324, 392, 74, 30, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#25211d';
      const line = (...points: [number, number][]) => {
        ctx.beginPath();
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.stroke();
      };
      line([384, 366], [410, 312]);
      line([376, 382], [420, 404], [452, 384]);
      line([366, 398], [404, 430], [428, 420]);
      line([264, 414], [224, 446], [192, 440]);
      line([276, 420], [250, 466], [216, 474]);
      ctx.beginPath();
      ctx.ellipse(424, 302, 27, 13, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 7;
      line([410, 294], [402, 258], [388, 240]);
      line([402, 262], [416, 240]);
      line([418, 292], [424, 256], [440, 236]);
    }
    // Rust and road dirt.
    const rng = makeRng(367);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(96,58,30,${between(rng, 0.05, 0.3)})`;
      ctx.beginPath();
      ctx.arc(rng() * 640, rng() * 562, between(rng, 1, 9), 0, Math.PI * 2);
      ctx.fill();
    }
    speckle(ctx, rng, 6000, 0.13);
  });
  const face = shiny('#ffffff', 0.5, 0.1, 0.35);
  face.map = map;
  const metal = shiny('#85837b', 0.5, 0.8, 0.6);
  const parts = new Parts();
  const flip = look === 'giveWay' ? 1 : -1;
  // A triangle with rounded corners: an arc round each, from one side's outward direction to the next's.
  const r = 0.024;
  const corners = [
    [-0.25 + r * 1.73, -0.2165 + r],
    [0.25 - r * 1.73, -0.2165 + r],
    [0, 0.2165 - r * 2],
  ] as const;
  const outline: [number, number][] = [];
  corners.forEach(([x, z], k) => {
    // Sides face -90, 30 and 150 degrees; each corner turns through 120 of them.
    const from = [150, 270, 30][k]!;
    for (let i = 0; i <= 6; i++) {
      const a = ((from + i * 20) * Math.PI) / 180;
      outline.push([x + Math.cos(a) * r, (z + Math.sin(a) * r) * flip]);
    }
  });
  const sheet = plate(outline, 0.003, 0);
  const uv = sheet.getAttribute('uv');
  const p = sheet.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.5 + 0.5, 0.5 - p.getZ(i) / 0.44);
  parts.add(sheet, face, [0, 0.007, 0]);
  parts.add(plate(outline, 0.002, 0), metal, [0, 0.0045, 0]);
  for (const z of [-0.09, 0.05]) parts.box([0.22, 0.005, 0.02], metal, [0, 0.0025, z * flip]);
  return parts.build();
}

function stagHead(): Group {
  const coat = dull('#75523a', 1);
  const pale = dull('#a58a69', 1);
  const dark = shiny('#2a1f18', 0.4, 0, 0.4);
  const bone = shiny('#a3906f', 0.6, 0, 0.25);
  const board = wood('oak');
  const parts = new Parts();
  // Standing on its shield, nose out towards +z.
  const shield: [number, number][] = [];
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * Math.PI;
    shield.push([Math.cos(a) * 0.125, -0.07 - Math.sin(a) * 0.07]);
  }
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    shield.push([-0.125 * (1 - t) ** 0.62, -0.07 + t * 0.27]);
  }
  for (let i = 1; i <= 12; i++) {
    const t = 1 - i / 12;
    shield.push([0.125 * (1 - t) ** 0.62, -0.07 + t * 0.27]);
  }
  const backing = plate(shield, 0.02, 0.003);
  backing.rotateX(Math.PI / 2);
  parts.add(backing, board, [0, -0.02, 0.0]);
  // Neck, sweeping up and out.
  const neck = (z: number, y: number, rx: number, ry: number) => parts.ball([rx, ry, rx * 0.92], coat, [0, y, z], [0.55, 0, 0], 26);
  neck(0.05, -0.045, 0.082, 0.12);
  neck(0.1, -0.015, 0.071, 0.115);
  neck(0.14, 0.035, 0.058, 0.1);
  parts.ball([0.05, 0.085, 0.035], pale, [0, -0.045, 0.115], [0.5, 0, 0], 20);
  // Skull, muzzle, nose.
  parts.ball([0.05, 0.052, 0.068], coat, [0, 0.105, 0.17], [0.3, 0, 0], 26);
  parts.ball([0.033, 0.034, 0.078], coat, [0, 0.077, 0.238], [0.42, 0, 0], 24);
  parts.ball([0.028, 0.024, 0.034], pale, [0, 0.043, 0.285], [0.42, 0, 0], 20);
  parts.ball([0.0165, 0.0125, 0.012], dark, [0, 0.05, 0.314], undefined, 16);
  for (const side of [-1, 1]) {
    parts.ball([0.0095, 0.0105, 0.009], dark, [side * 0.043, 0.112, 0.196], undefined, 14);
    parts.ball([0.05, 0.022, 0.009], coat, [side * 0.088, 0.126, 0.135], [0.2, side * 0.35, side * 0.35], 18);
    parts.ball([0.036, 0.013, 0.005], pale, [side * 0.09, 0.127, 0.143], [0.2, side * 0.35, side * 0.35], 14);
    const beam: XYZ[] = [
      [side * 0.022, 0.145, 0.152],
      [side * 0.06, 0.21, 0.128],
      [side * 0.135, 0.285, 0.115],
      [side * 0.185, 0.375, 0.125],
      [side * 0.17, 0.46, 0.15],
    ];
    parts.add(tube(beam, 0.0092, 40, 9), bone);
    parts.add(new TorusGeometry(0.0125, 0.0052, pieces(7, 4), pieces(16, 7)), bone, [side * 0.024, 0.15, 0.151], [Math.PI / 2 - 0.2, side * -0.35, 0]);
    for (const [from, to] of [
      [[0.036, 0.172, 0.143], [0.05, 0.222, 0.23]],
      [[0.09, 0.242, 0.12], [0.118, 0.29, 0.198]],
      [[0.16, 0.32, 0.118], [0.235, 0.372, 0.15]],
      [[0.184, 0.4, 0.13], [0.232, 0.462, 0.118]],
    ] as const) {
      parts.add(
        tube(
          [
            [side * from[0], from[1], from[2]],
            [side * (from[0] * 0.4 + to[0] * 0.6), from[1] * 0.55 + to[1] * 0.45, from[2] * 0.4 + to[2] * 0.6],
            [side * to[0], to[1], to[2]],
          ],
          0.0056,
          16,
          7,
        ),
        bone,
      );
    }
  }
  parts.solid([0.24, 0.34, 0.022], [0, -0.005, 0.01]).solid([0.15, 0.26, 0.2], [0, 0.03, 0.11]).solid([0.08, 0.1, 0.14], [0, 0.07, 0.25]);
  parts.solid([0.44, 0.24, 0.05], [0, 0.35, 0.135]);
  return lying(parts.build());
}

export const ORNAMENT_MODELS: Record<string, (look: string, state?: State) => Group> = {
  mug,
  book,
  gnome,
  bottle,
  vase,
  plant,
  tableLamp,
  globe,
  radio,
  record,
  recordPlayer,
  kettle,
  cushion,
  cone,
  picture: pictureFrame,
  mirror,
  wallClock,
  roadSign,
  stagHead,
};
