/**
 * Generators, and what people plugged into them. Every badge, game and label is made up. Metres.
 */
import { CylinderGeometry, DoubleSide, type Group, LatheGeometry, Matrix4, MeshStandardMaterial as Standard, type MeshStandardMaterial, PlaneGeometry, TorusGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { PINBALL } from './fittings';
import { lying, picture } from './ornaments';
import { speckle, type Ctx } from './paint';
import { pad, plank, wood } from './surfaces';

const FLAT: XYZ = [-Math.PI / 2, 0, 0];
const FACE: XYZ = [Math.PI / 2, 0, 0];

const say = (ctx: Ctx, words: string, x: number, y: number, size: number, colour: string, font = 'Helvetica, Arial, sans-serif', wide?: number) => {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px ${font}`;
  ctx.fillText(words, x, y, wide);
};
const printed = (map: ReturnType<typeof picture>, roughness = 0.5) => new Standard({ map, roughness });

// Power -------------------------------------------------------------------------------

/** A tank on top of an engine, in a frame you can lift it by. */
function generator(_look: string, [on = 0, ...leads]: State = []): Group {
  const red = shiny('#9c2f22', 0.32, 0.1, 0.7);
  const frame = shiny('#1f2022', 0.42, 0.3, 0.5);
  const engine = dull('#5b5d5c', 0.6);
  const cast = shiny('#85878a', 0.45, 0.7, 0.7);
  const dark = dull('#232324', 0.75);
  const parts = new Parts();
  for (const side of [-1, 1]) {
    const x = side * 0.275;
    parts.add(tube([[x, 0.03, -0.2], [x, 0.03, 0.2], [x, 0.06, 0.212], [x, 0.38, 0.212], [x, 0.43, 0.17], [x, 0.43, -0.17], [x, 0.38, -0.212], [x, 0.06, -0.212]], 0.0125, 54, 9, true), frame);
    for (const z of [-0.15, 0.15]) parts.add(new CylinderGeometry(0.019, 0.023, 0.02, pieces(14, 7)), dark, [x, 0.01, z]);
  }
  for (const z of [-0.212, 0.212]) parts.rod(0.0115, 0.55, frame, [0, 0.055, z], [0, 0, Math.PI / 2], 10);
  for (const z of [-0.15, 0.15]) parts.rod(0.0115, 0.55, frame, [0, 0.43, z], [0, 0, Math.PI / 2], 10);
  parts.box([0.54, 0.012, 0.16], frame, [0, 0.06, 0]);

  // The tank, with a seam round it, a cap, and a gauge.
  pad(parts, [0.46, 0.115, 0.33], 0.035, red, [0, 0.4, 0]);
  parts.add(new RoundedBoxGeometry(0.475, 0.008, 0.345, pieces(2, 1), 0.003), red, [0, 0.382, 0]);
  parts.add(new CylinderGeometry(0.033, 0.036, 0.018, pieces(24, 9)), dark, [-0.1, 0.4625, 0]);
  parts.box([0.05, 0.007, 0.012], dark, [-0.1, 0.4725, 0]);
  parts.rod(0.017, 0.008, cast, [0.1, 0.459, 0], undefined, 18);

  // The engine, with fins to keep it cool, and its pull cord.
  parts.box([0.17, 0.13, 0.2], engine, [-0.14, 0.14, -0.01]);
  for (let i = 0; i < 7; i++) parts.box([0.15, 0.007, 0.17], cast, [-0.14, 0.219 + i * 0.0155, -0.02]);
  parts.box([0.105, 0.11, 0.13], engine, [-0.14, 0.262, -0.02]);
  parts.add(new CylinderGeometry(0.085, 0.092, 0.04, pieces(36, 11)), red, [-0.245, 0.17, -0.01], [0, 0, Math.PI / 2]);
  parts.add(new CylinderGeometry(0.04, 0.045, 0.012, pieces(24, 9)), dark, [-0.27, 0.17, -0.01], [0, 0, Math.PI / 2]);
  parts.box([0.016, 0.018, 0.055], dark, [-0.246, 0.262, 0.05]);
  // What makes the power, and the silencer behind.
  parts.rod(0.088, 0.24, cast, [0.09, 0.17, -0.035], [0, 0, Math.PI / 2], 28);
  for (let i = 0; i < 5; i++) parts.rod(0.091, 0.008, engine, [0.02 + i * 0.035, 0.17, -0.035], [0, 0, Math.PI / 2], 28);
  parts.add(new RoundedBoxGeometry(0.3, 0.085, 0.075, pieces(3, 1), 0.025), cast, [0.06, 0.305, -0.165]);
  parts.add(tube([[0.21, 0.305, -0.165], [0.24, 0.305, -0.17], [0.25, 0.3, -0.2]], 0.011, 10, 8), cast);

  // What you plug things into.
  const panel = picture(`generator-panel-${on}`, 384, 192, (ctx) => {
    ctx.fillStyle = '#2a2b2d';
    ctx.fillRect(0, 0, 384, 192);
    ctx.strokeStyle = '#4a4b4d';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 372, 180);
    say(ctx, 'TARRANT', 86, 36, 26, '#d8cfb8', 'Georgia, serif');
    say(ctx, '2 KVA', 86, 62, 15, '#a59d88');
    for (let i = 0; i < 3; i++) {
      const x = 196 + i * 66;
      ctx.fillStyle = '#3c5b86';
      ctx.fillRect(x - 27, 78, 56, 78);
      ctx.fillStyle = '#16181b';
      ctx.beginPath();
      ctx.arc(x + 1, 117, 22, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#050505';
      for (const [a, b, w, h] of [[-2, -14, 6, 11], [-13, 2, 9, 6], [6, 2, 9, 6]] as const) ctx.fillRect(x + a, 117 + b, w, h);
    }
    say(ctx, '240 V', 262, 44, 20, '#d8cfb8');
  });
  parts.add(new RoundedBoxGeometry(0.28, 0.15, 0.06, pieces(3, 1), 0.008), dark, [0.1, 0.235, 0.17]);
  parts.add(new PlaneGeometry(0.264, 0.132), printed(panel, 0.5), [0.1, 0.235, 0.2006]);
  parts.add(new RoundedBoxGeometry(0.03, 0.02, 0.012, pieces(2, 1), 0.004), red, [0.014, 0.2, 0.203]);
  const lamp = shiny(on ? '#ff8a4a' : '#5a2a1c', 0.2, 0, 0.8);
  parts.ball([0.0075, 0.0075, 0.005], on ? alight(lamp, '#ff5a20', 1.6) : lamp, [0.058, 0.2, 0.202], undefined, 12);
  // Each lead goes off from a plug of its own.
  leads.forEach((lead, i) => {
    if (!lead) return;
    const orange = dull('#b8581f', 0.6);
    const x = 0.071 + i * 0.045;
    parts.add(new RoundedBoxGeometry(0.03, 0.034, 0.03, pieces(2, 1), 0.006), dark, [x, 0.221, 0.214]);
    parts.add(tube([[x, 0.212, 0.226], [x, 0.17, 0.24], [x + 0.03, 0.1, 0.232], [x + 0.05, 0.04, 0.236]], 0.0045, 18, 6), orange);
  });
  return parts.solid([0.58, 0.45, 0.45], [0, 0.225, 0]).build();
}

/** Wound on a drum, with the sockets in the middle. */
function extensionLead(): Group {
  const black = shiny('#232426', 0.5, 0, 0.35);
  const orange = dull('#c2601f', 0.55);
  const parts = new Parts();
  for (const y of [0.014, 0.112]) {
    const disc = new LatheGeometry([new Vector2(0.03, -0.005), new Vector2(0.108, -0.005), new Vector2(0.115, 0), new Vector2(0.108, 0.005), new Vector2(0.03, 0.005)], pieces(44, 12));
    parts.add(disc, black, [0, y, 0.014]);
  }
  parts.rod(0.055, 0.1, black, [0, 0.063, 0.014], undefined, 28);
  for (let row = 0; row < 7; row++) parts.add(new TorusGeometry(0.0905 - (row % 2) * 0.002, 0.0072, pieces(8, 4), pieces(48, 12)), orange, [0, 0.0265 + row * 0.0122, 0.014], FACE);
  const top = picture('reel-top', 256, 256, (ctx) => {
    ctx.fillStyle = '#2c2d30';
    ctx.fillRect(0, 0, 256, 256);
    for (const [x, y] of [[74, 74], [182, 74], [74, 182], [182, 182]] as const) {
      ctx.fillStyle = '#141416';
      ctx.fillRect(x - 36, y - 36, 72, 72);
      ctx.fillStyle = '#000';
      ctx.fillRect(x - 5, y - 24, 10, 18);
      ctx.fillRect(x - 22, y + 6, 15, 9);
      ctx.fillRect(x + 7, y + 6, 15, 9);
    }
    ctx.fillStyle = '#a5321f';
    ctx.beginPath();
    ctx.arc(128, 128, 11, 0, 7);
    ctx.fill();
  });
  parts.add(new PlaneGeometry(0.108, 0.108), printed(top, 0.5), [0, 0.1182, 0.014], FLAT);
  parts.add(tube([[-0.11, 0.05, 0.02], [-0.115, 0.062, -0.06], [-0.07, 0.066, -0.118], [0.07, 0.066, -0.118], [0.115, 0.062, -0.06], [0.11, 0.05, 0.02]], 0.0068, 40, 8), black);
  parts.rod(0.0095, 0.085, orange, [0, 0.066, -0.118], [0, 0, Math.PI / 2], 14);
  parts.rod(0.009, 0.022, orange, [0.07, 0.128, 0.074], undefined, 14);
  parts.add(new RoundedBoxGeometry(0.036, 0.026, 0.04, pieces(2, 1), 0.006), black, [-0.06, 0.016, 0.118], [0, 0.5, 0]);
  return parts.build();
}

// Small parts -------------------------------------------------------------------------

function fuse(): Group {
  const steel = shiny('#b3b0a8', 0.25, 0.95, 0.9);
  const glass = shiny('#dfe8e8', 0.08, 0, 1);
  Object.assign(glass, { transparent: true, opacity: 0.28, depthWrite: false });
  const parts = new Parts();
  parts.rod(0.0006, 0.05, steel, [0, 0.0095, 0], FACE, 6);
  for (const end of [-1, 1]) {
    parts.rod(0.0095, 0.016, steel, [0, 0.0095, end * 0.027], FACE, 26);
    parts.rod(0.0078, 0.002, steel, [0, 0.0095, end * 0.0355], FACE, 20);
  }
  parts.rod(0.0086, 0.04, glass, [0, 0.0095, 0], FACE, 26);
  return parts.build();
}

/** The kind with wings. */
function clockKey(): Group {
  const brass = shiny('#a5874a', 0.3, 0.85, 0.9);
  const parts = new Parts();
  parts.rod(0.0052, 0.036, brass, [0, 0.0055, 0.018], FACE, 18);
  parts.rod(0.0033, 0.004, dull('#2a2115'), [0, 0.0055, 0.0343], FACE, 4);
  parts.rod(0.0068, 0.005, brass, [0, 0.0055, 0.002], FACE, 18);
  for (const side of [-1, 1]) {
    const wing = plate(Array.from({ length: 21 }, (_, i): [number, number] => {
      const t = (i / 20) * Math.PI * 2;
      return [Math.cos(t) * 0.0125, Math.sin(t) * 0.0155];
    }), 0.0035, 0.0009);
    parts.add(wing, brass, [side * 0.0095, 0.0037, -0.0195], [0, side * 0.35, 0]);
  }
  return parts.build();
}

// Arcade machines ---------------------------------------------------------------------

type Cabinet = { readonly name: string; readonly body: string; readonly trim: string; readonly glow: string; readonly art: (ctx: Ctx, wide: number, tall: number) => void };
const CABINETS: Record<string, Cabinet> = {
  lamplighter: {
    name: 'LAMPLIGHTER',
    body: '#2c3152',
    trim: '#c98a3a',
    glow: '#ffc46a',
    art: (ctx, wide, tall) => {
      const sky = ctx.createLinearGradient(0, 0, 0, tall);
      sky.addColorStop(0, '#1e2140');
      sky.addColorStop(0.7, '#7c4a5c');
      sky.addColorStop(1, '#d58b55');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, wide, tall);
      const rng = makeRng(41);
      ctx.fillStyle = '#15162b';
      for (let x = -20; x < wide; x += 54) {
        const high = tall * between(rng, 0.24, 0.5);
        ctx.fillRect(x, tall - high, 58, high);
        ctx.beginPath();
        ctx.moveTo(x - 6, tall - high);
        ctx.lineTo(x + 29, tall - high - 34);
        ctx.lineTo(x + 64, tall - high);
        ctx.fill();
        ctx.fillRect(x + 40, tall - high - 46, 10, 34);
      }
      for (let i = 0; i < 7; i++) {
        const [x, y] = [between(rng, 20, wide - 20), tall * between(rng, 0.45, 0.8)];
        const halo = ctx.createRadialGradient(x, y, 1, x, y, 26);
        halo.addColorStop(0, '#fff0b8');
        halo.addColorStop(0.25, 'rgba(255,196,106,.7)');
        halo.addColorStop(1, 'rgba(255,196,106,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x - 26, y - 26, 52, 52);
      }
    },
  },
  moonpost: {
    name: 'MOON POST',
    body: '#33504c',
    trim: '#b8452f',
    glow: '#bfe0e6',
    art: (ctx, wide, tall) => {
      ctx.fillStyle = '#12191f';
      ctx.fillRect(0, 0, wide, tall);
      const rng = makeRng(77);
      ctx.fillStyle = '#e9e4cf';
      for (let i = 0; i < 90; i++) ctx.fillRect(between(rng, 0, wide), between(rng, 0, tall), i % 9 ? 1.5 : 3, i % 9 ? 1.5 : 3);
      ctx.fillStyle = '#cfc6a4';
      ctx.beginPath();
      ctx.arc(wide * 0.5, tall + wide * 0.35, wide * 0.72, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#b3a982';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.ellipse(wide * between(rng, 0.05, 0.95), tall * between(rng, 0.8, 1), 18, 8, 0, 0, 7);
        ctx.fill();
      }
      // A rocket, with the post in it.
      ctx.save();
      ctx.translate(wide * 0.62, tall * 0.4);
      ctx.rotate(0.6);
      ctx.fillStyle = '#b8452f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 46, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e9e4cf';
      ctx.fillRect(-10, -8, 20, 14);
      ctx.fillStyle = '#e9a04a';
      ctx.beginPath();
      ctx.ellipse(0, 58, 7, 20, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    },
  },
};

/** The side of the cabinet from behind, as z and y, from the floor at the back round to the front. */
const CABINET: readonly (readonly [number, number])[] = [
  [-0.37, 0.02], [-0.37, 1.66], [-0.31, 1.73], [0.12, 1.73], [0.19, 1.69], [0.16, 1.47], [0.075, 1.43], [0.155, 1.0], [0.36, 0.945], [0.385, 0.88], [0.27, 0.76], [0.27, 0.02],
];
/** Where the picture is on each kind of screen: its middle, how big, and how far it leans back. In the model as it's written. */
export const SCREENS: Readonly<Record<string, { readonly at: XYZ; readonly size: readonly [number, number]; readonly lean: number; readonly lying?: true; /** Somewhere the camera has to be close to, and so see more of at once. Degrees. */ readonly fov?: number }>> = {
  arcade: { at: [0, 1.215, 0.093], size: [0.344, 0.43], lean: 0.184 },
  handheld: { at: [0, 0.1055, 0.0156], size: [0.054, 0.045], lean: 0, lying: true },
  // Under the glass, looked down on.
  pinball: { at: [0, PINBALL.front + (PINBALL.long / 2 - PINBALL.near) * Math.tan(PINBALL.slope) - 0.0035, PINBALL.near], size: PINBALL.glass, lean: Math.PI / 2 - PINBALL.slope, fov: 72 },
  television: { at: [-0.058, 0.25, 0.2275], size: [0.316, 0.237], lean: 0 },
};

/** And where the middle of a clock's face is, and how big it is, for hands that go round. */
export const DIALS: Readonly<Record<string, (look: string) => { readonly at: XYZ; readonly r: number; readonly lying?: true }>> = {
  mantelClock: (look) => ({ at: [0, look === 'slate' ? 0.085 : 0.104, 0.0488], r: 0.0468, lying: true }),
  longcase: () => ({ at: [0, 1.61, 0.1168], r: 0.121 }),
};

function arcade(look: string, [on = 0]: State = []): Group {
  const { name, body, trim, glow, art } = CABINETS[look] ?? CABINETS.lamplighter!;
  const shell = shiny(body, 0.5, 0, 0.35);
  const edge = shiny(trim, 0.4, 0, 0.5);
  const black = shiny('#1b1b1e', 0.5, 0, 0.35);
  const steel = shiny('#8f8f8c', 0.35, 0.8, 0.8);
  const parts = new Parts();
  const sides = picture(`arcade-side-${look}`, 384, 512, (ctx) => {
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 384, 512);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(192, 236, 150, 190, 0, 0, 7);
    ctx.clip();
    ctx.translate(42, 46);
    art(ctx, 300, 380);
    ctx.restore();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(192, 236, 150, 190, 0, 0, 7);
    ctx.stroke();
    say(ctx, name, 192, 468, 38, trim, 'Georgia, serif', 340);
    speckle(ctx, makeRng(5), 1800, 0.07);
  });
  for (const side of [-1, 1]) {
    const flat = plate(CABINET.map(([z, y]) => [z, y] as [number, number]), 0.022, 0);
    // Stood on its bottom edge, running front to back.
    flat.applyMatrix4(new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1));
    parts.add(flat, shell, [side * 0.329 - 0.011, 0, 0]);
    parts.add(new PlaneGeometry(0.54, 0.72), printed(sides, 0.55), [side * 0.3409, 0.52, -0.06], [0, (side * Math.PI) / 2, 0]);
    // The strip round the edge.
    parts.add(tube([[side * 0.329, 0.02, 0.271], [side * 0.329, 0.76, 0.271], [side * 0.329, 0.88, 0.386], [side * 0.329, 0.945, 0.361], [side * 0.329, 1.0, 0.156], [side * 0.329, 1.43, 0.076], [side * 0.329, 1.47, 0.16], [side * 0.329, 1.69, 0.19], [side * 0.329, 1.731, 0.12], [side * 0.329, 1.731, -0.31]], 0.0138, 90, 8), edge);
  }
  const inside = 0.636;
  parts.box([inside, 1.64, 0.02], black, [0, 0.84, -0.355]);
  parts.box([inside, 0.1, 0.02], shell, [0, 1.683, -0.338], [0.75, 0, 0]);
  parts.box([inside, 0.02, 0.43], shell, [0, 1.718, -0.095]);
  parts.box([inside, 0.034, 0.08], shell, [0, 1.703, 0.15], [0.5, 0, 0]);
  parts.box([inside, 0.72, 0.02], shell, [0, 0.4, 0.257]);
  parts.box([inside, 0.06, 0.02], black, [0, 0.05, 0.268]);
  parts.box([inside, 0.02, 0.6], black, [0, 0.03, -0.06]);
  // Where the money went. There's a door for getting it out again.
  pad(parts, [0.26, 0.3, 0.014], 0.005, black, [0, 0.45, 0.272]);
  for (const x of [-0.055, 0.055]) {
    parts.add(new RoundedBoxGeometry(0.06, 0.09, 0.012, pieces(2, 1), 0.004), steel, [x, 0.5, 0.281]);
    parts.box([0.004, 0.03, 0.002], dull('#0b0b0c'), [x, 0.515, 0.2878]);
    const button = shiny('#a5321f', 0.25, 0, 0.6);
    parts.box([0.024, 0.02, 0.002], on ? alight(button, '#ff4a28', 0.7) : button, [x, 0.478, 0.2878]);
  }
  parts.box([0.1, 0.03, 0.006], steel, [0, 0.36, 0.281]);

  // Something to hold on to.
  const deck = Math.atan2(0.055, 0.205);
  parts.box([inside, 0.02, 0.222], black, [0, 0.963, 0.262], [deck, 0, 0]);
  parts.box([inside, 0.075, 0.02], edge, [0, 0.907, 0.3655], [-0.36, 0, 0]);
  parts.box([inside, 0.02, 0.17], shell, [0, 0.818, 0.319], [-0.81, 0, 0]);
  const top = (x: number, z: number, up: number): XYZ => [x, 0.974 - (z - 0.262) * Math.tan(deck) + up, z];
  parts.rod(0.032, 0.006, steel, top(-0.15, 0.27, 0.002), [deck, 0, 0], 24);
  parts.rod(0.006, 0.07, steel, top(-0.15, 0.275, 0.035), [deck, 0, 0], 10);
  parts.ball([0.02, 0.02, 0.02], shiny(trim, 0.2, 0, 0.8), top(-0.15, 0.284, 0.078), undefined, 20);
  for (const [x, z, colour] of [[0.1, 0.285, '#b8452f'], [0.17, 0.262, '#c9a23a']] as const) {
    parts.rod(0.024, 0.008, black, top(x, z, 0.003), [deck, 0, 0], 24);
    parts.rod(0.018, 0.014, shiny(colour, 0.25, 0, 0.7), top(x, z, 0.006), [deck, 0, 0], 24);
  }

  // The screen, sunk in, with a printed surround.
  const { at, size, lean } = SCREENS.arcade!;
  const surround = picture(`arcade-front-${look}`, 318, 220, (ctx) => {
    ctx.fillStyle = '#141417';
    ctx.fillRect(0, 0, 318, 220);
    ctx.globalAlpha = 0.5;
    art(ctx, 318, 220);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(62, 0, 194, 220);
  });
  parts.add(new PlaneGeometry(inside, 0.436), printed(surround, 0.4), [0, at[1], at[2] - 0.006], [-lean, 0, 0]);
  parts.add(new RoundedBoxGeometry(size[0] + 0.02, size[1] + 0.006, 0.012, pieces(3, 1), 0.005), shiny('#20262a', 0.12, 0.1, 1), [0, at[1], at[2] - 0.0085], [-lean, 0, 0]);
  // Up under the sign there's a speaker.
  parts.box([inside, 0.012, 0.1], black, [0, 1.452, 0.117], [0.44, 0, 0]);
  const sign = picture(`arcade-sign-${look}`, 636, 210, (ctx) => {
    art(ctx, 636, 210);
    ctx.fillStyle = 'rgba(10,10,16,.28)';
    ctx.fillRect(0, 50, 636, 104);
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 8;
    say(ctx, name, 318, 106, 84, '#fbeecb', 'Georgia, serif', 580);
  });
  const lit = printed(sign, 0.45);
  if (on) {
    // Its own picture, lit from behind. Without a map of where it's bright, it would only wash out.
    alight(lit, glow, 0.42);
  }
  parts.add(new PlaneGeometry(inside, 0.214), lit, [0, 1.58, 0.1775], [0.134, 0, 0]);
  return parts.solid([0.68, 1.72, 0.55], [0, 0.87, -0.1]).solid([0.68, 0.24, 0.24], [0, 0.88, 0.26]).solid([0.68, 0.8, 0.1], [0, 0.4, 0.22]).build();
}

// Games at home -----------------------------------------------------------------------

const GAMES: Record<string, { name: string; ground: string; draw: (ctx: Ctx) => void }> = {
  steeple: {
    name: 'STEEPLE',
    ground: '#c7a46a',
    draw: (ctx) => {
      ctx.fillStyle = '#86a7b5';
      ctx.fillRect(0, 0, 220, 200);
      ['#8c5a46', '#a87b53', '#7a6a5c', '#b08b5a', '#8c5a46'].forEach((colour, i) => {
        ctx.fillStyle = colour;
        ctx.fillRect(70 + ((i * 17) % 23) - 10, 172 - i * 28, 84, 26);
      });
      ctx.fillStyle = '#4d4a55';
      ctx.beginPath();
      ctx.moveTo(74, 60);
      ctx.lineTo(112, 6);
      ctx.lineTo(150, 60);
      ctx.fill();
    },
  },
  bramble: {
    name: 'BRAMBLE',
    ground: '#4a6a44',
    draw: (ctx) => {
      ctx.fillStyle = '#1f2f25';
      ctx.fillRect(0, 0, 220, 200);
      ctx.strokeStyle = '#4f7a44';
      ctx.lineWidth = 9;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(30 + i * 36, 210 - (i % 3) * 22, 60 + (i % 2) * 26, Math.PI, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.fillStyle = '#7a2f5a';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(16 + ((i * 53) % 194), 40 + ((i * 37) % 130), 9, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#e6c16a';
      ctx.fillRect(100, 92, 20, 44);
    },
  },
  longway: {
    name: 'LONG WAY HOME',
    ground: '#34547a',
    draw: (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 120);
      sky.addColorStop(0, '#3a4a7a');
      sky.addColorStop(1, '#e59a5a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 220, 120);
      ctx.fillStyle = '#3f5138';
      ctx.fillRect(0, 112, 220, 88);
      ctx.fillStyle = '#3a3a3f';
      ctx.beginPath();
      ctx.moveTo(104, 112);
      ctx.lineTo(116, 112);
      ctx.lineTo(196, 200);
      ctx.lineTo(24, 200);
      ctx.fill();
      ctx.fillStyle = '#e8dcae';
      for (const [y, w] of [[120, 2], [136, 4], [160, 7]] as const) ctx.fillRect(110 - w / 2, y, w, 12);
      ctx.fillStyle = '#a5321f';
      ctx.fillRect(80, 150, 46, 26);
    },
  },
  tideline: {
    name: 'TIDELINE',
    ground: '#2f6a7c',
    draw: (ctx) => {
      ctx.fillStyle = '#e0cc94';
      ctx.fillRect(0, 0, 220, 200);
      ctx.fillStyle = '#3f8a98';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(220, 0);
      ctx.lineTo(220, 84);
      for (let i = 0; i <= 11; i++) ctx.quadraticCurveTo(210 - i * 20, i % 2 ? 96 : 74, 200 - i * 20, 84 + i * 3);
      ctx.fill();
      ctx.strokeStyle = '#f4efdc';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = '#c27a5c';
      for (const [x, y, r] of [[48, 156, 17], [172, 132, 13], [186, 178, 15]] as const) {
        ctx.beginPath();
        ctx.arc(x, y, r, Math.PI, 0);
        ctx.fill();
      }
      ctx.fillStyle = '#a5321f';
      ctx.fillRect(98, 134, 26, 36);
      ctx.fillStyle = '#e8c09a';
      ctx.beginPath();
      ctx.arc(111, 124, 13, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e6c84a';
      ctx.fillRect(94, 106, 34, 12);
      ctx.fillRect(98, 170, 10, 18);
      ctx.fillRect(114, 170, 10, 18);
    },
  },
  attic: {
    name: 'ATTIC',
    ground: '#8a6a2c',
    draw: (ctx) => {
      ctx.fillStyle = '#3c2c24';
      ctx.fillRect(0, 0, 220, 200);
      ctx.fillStyle = '#6b4c34';
      ctx.beginPath();
      ctx.moveTo(0, 130);
      ctx.lineTo(110, 34);
      ctx.lineTo(220, 130);
      ctx.lineTo(220, 200);
      ctx.lineTo(0, 200);
      ctx.fill();
      for (const [x, y, w, h, colour] of [[20, 160, 62, 40, '#b08a54'], [84, 150, 54, 50, '#8c3f34'], [140, 164, 60, 36, '#4f7a7c'], [44, 126, 52, 34, '#c9a24a'], [100, 116, 44, 34, '#6a8a4c'], [150, 130, 36, 34, '#a8653a']] as const) {
        ctx.fillStyle = colour;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.fillRect(x + w / 2 - 3, y, 6, h);
      }
      ctx.fillStyle = '#f0dc9a';
      ctx.beginPath();
      ctx.arc(110, 78, 13, 0, 7);
      ctx.fill();
    },
  },
};
export const cartridgeArt = (look: string) => GAMES[look] ?? GAMES.steeple!;

function shellOfCartridge(parts: Parts, look: string, at: XYZ, turn: XYZ = [0, 0, 0], scale = 1): void {
  const { name, ground, draw } = GAMES[look] ?? GAMES.steeple!;
  const grey = dull('#77767c', 0.6);
  const label = picture(`game-${look}`, 220, 200, (ctx) => {
    draw(ctx);
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 220, 40);
    say(ctx, name, 110, 22, 27, '#f5ecd2', 'Georgia, serif', 200);
  });
  // Everything's put in place before it's tipped up, so that it all tips together.
  const place = (geometry: PlaneGeometry | RoundedBoxGeometry | CylinderGeometry, material: MeshStandardMaterial, p: XYZ, tip: XYZ = [0, 0, 0]) => {
    geometry.rotateX(tip[0]);
    geometry.translate(...p);
    geometry.scale(scale, scale, scale);
    parts.add(geometry, material, at, turn);
  };
  place(new RoundedBoxGeometry(0.086, 0.0185, 0.07, pieces(3, 1), 0.003), grey, [0, 0.0093, -0.004]);
  place(new RoundedBoxGeometry(0.07, 0.013, 0.014, pieces(2, 1), 0.002), grey, [0, 0.0093, 0.032]);
  for (const x of [-0.037, 0.037]) for (let i = 0; i < 4; i++) place(new RoundedBoxGeometry(0.005, 0.002, 0.045, 1, 0.0008), dull('#5e5d63', 0.6), [x + Math.sign(x) * -i * 0.0001, 0.0186, -0.006 + i * 0.00001]);
  place(new PlaneGeometry(0.062, 0.056), printed(label, 0.45), [0, 0.0189, -0.005], FLAT);
}
function cartridge(look: string): Group {
  const parts = new Parts();
  shellOfCartridge(parts, look, [0, 0, 0]);
  return parts.build();
}

/** Two handles with a bar between, and its lead gathered up behind. */
function pad_(parts: Parts, look: string, [x, y, z]: XYZ, spin: number, lead: boolean): void {
  const shell = shiny(look === 'black' ? '#26262a' : '#a9a69e', 0.5, 0, 0.4);
  const dark = shiny(look === 'black' ? '#45454b' : '#37373c', 0.45, 0, 0.4);
  const place = (geometry: RoundedBoxGeometry | CylinderGeometry | ReturnType<typeof tube> | TorusGeometry, material: MeshStandardMaterial, p: XYZ) => {
    geometry.translate(...p);
    parts.add(geometry, material, [x, y, z], [0, spin, 0]);
  };
  place(new RoundedBoxGeometry(0.12, 0.022, 0.05, pieces(4, 1), 0.01), shell, [0, 0.016, 0.01]);
  for (const side of [-1, 1]) {
    const round = new CylinderGeometry(0.029, 0.027, 0.026, pieces(26, 9));
    place(round, shell, [side * 0.048, 0.015, 0.014]);
  }
  for (const [w, d] of [[0.026, 0.0088], [0.0088, 0.026]] as const) place(new RoundedBoxGeometry(w, 0.006, d, 1, 0.0015), dark, [-0.048, 0.0305, 0.014]);
  for (const [dx, dz, colour] of [[0.01, -0.006, '#b8452f'], [-0.009, 0.008, '#3d6a8a']] as const) place(new CylinderGeometry(0.0072, 0.0076, 0.006, pieces(18, 8)), shiny(colour, 0.25, 0, 0.7), [0.048 + dx, 0.0305, 0.014 + dz]);
  for (const dx of [-0.009, 0.009]) place(new RoundedBoxGeometry(0.011, 0.004, 0.0045, 1, 0.0015), dark, [dx, 0.0278, 0.016]);
  if (!lead) return;
  for (let i = 0; i < 3; i++) {
    const coil = new TorusGeometry(0.02 - i * 0.0006, 0.0026, pieces(7, 4), pieces(30, 10));
    coil.rotateX(Math.PI / 2);
    coil.scale(1.5, 1, 0.72);
    place(coil, dark, [0.004 * i - 0.004, 0.0035 + i * 0.0046, -0.033]);
  }
  place(tube([[0, 0.016, -0.014], [0, 0.016, -0.022], [0.014, 0.01, -0.027], [0.024, 0.006, -0.033]], 0.0026, 12, 6), dark, [0, 0, 0]);
}
function controller(look: string): Group {
  const parts = new Parts();
  pad_(parts, look, [0, 0, 0], 0, true);
  return parts.build();
}

/** With its controller left on top, and whatever game was last in it. */
function console_(look: string, [on = 0, held = 0, game = 0]: State = []): Group {
  const walnut = look === 'walnut';
  const shell = walnut ? shiny('#232326', 0.55, 0, 0.35) : shiny('#a5a29a', 0.5, 0, 0.35);
  const dark = shiny(walnut ? '#151517' : '#4a494e', 0.5, 0, 0.35);
  const parts = new Parts();
  pad(parts, [0.31, 0.05, 0.228], 0.008, shell, [0, 0.032, 0]);
  for (const x of [-0.125, 0.125]) for (const z of [-0.085, 0.085]) parts.rod(0.011, 0.008, dark, [x, 0.004, z], undefined, 12);
  if (walnut) {
    plank(parts, [0.3, 0.034, 0.006], wood('mahogany'), [0, 0.031, 0.1145]);
    for (let i = 0; i < 9; i++) parts.box([0.29, 0.0045, 0.005], dark, [0, 0.0585, 0.01 + i * 0.011]);
  } else {
    parts.box([0.3, 0.012, 0.004], dark, [0, 0.036, 0.1135]);
    for (let i = 0; i < 12; i++) parts.box([0.004, 0.0035, 0.07], dark, [0.055 + i * 0.008, 0.0575, 0.055]);
  }
  // The slot, standing up a bit at the back.
  pad(parts, [0.13, 0.016, 0.06], 0.004, dark, [0, 0.0615, -0.062]);
  parts.box([0.092, 0.002, 0.022], dull('#060607'), [0, 0.0696, -0.062]);
  for (const x of [-0.1, -0.072]) parts.add(new RoundedBoxGeometry(0.018, 0.009, 0.018, pieces(2, 1), 0.002), shiny(walnut ? '#a87b3a' : '#8f3a2c', 0.35, 0, 0.5), [x, 0.06, 0.07]);
  const light = shiny(on ? '#ff6a4a' : '#4a1a14', 0.2, 0, 0.7);
  parts.rod(0.0035, 0.003, on ? alight(light, '#ff3a1a', 1.8) : light, [-0.128, 0.041, walnut ? 0.1182 : 0.116], FACE, 12);
  for (const x of [-0.045, 0.03]) parts.box([0.034, 0.016, 0.003], dull('#0e0e10', 0.6), [x, 0.027, walnut ? 0.1178 : 0.1145]);
  if (game) shellOfCartridge(parts, Object.keys(GAMES)[game - 1] ?? 'steeple', [0, 0.1085, -0.0727], [Math.PI / 2, 0, 0]);
  if (held) {
    pad_(parts, held === 2 ? 'black' : 'grey', [0.07, 0.0605, 0.045], -0.35, false);
    parts.add(tube([[0.055, 0.076, 0.024], [0.03, 0.075, 0.0], [-0.03, 0.064, 0.02], [-0.06, 0.062, 0.08], [-0.05, 0.055, 0.123], [-0.045, 0.028, 0.12]], 0.0024, 30, 6), dark);
  }
  return parts.solid([0.31, 0.06, 0.23], [0, 0.03, 0]).solid([0.13, 0.016, 0.06], [0, 0.0615, -0.062]).build();
}

function handheld(look: string, [on = 0]: State = []): Group {
  const shell = shiny(look === 'plum' ? '#6b4560' : '#b0ada2', 0.45, 0, 0.45);
  const dark = shiny('#35343a', 0.45, 0, 0.4);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(0.086, 0.146, 0.026, pieces(4, 1), 0.007), shell, [0, 0.073, 0]);
  parts.add(new RoundedBoxGeometry(0.073, 0.063, 0.003, pieces(3, 1), 0.0012), dark, [0, 0.1055, 0.0132]);
  const { at, size } = SCREENS.handheld!;
  parts.add(new PlaneGeometry(...size), shiny(on ? '#a8b47a' : '#5d6a4d', 0.2, 0, 0.6), [at[0], at[1], 0.01505]);
  const light = shiny(on ? '#ff6a4a' : '#4a1a14', 0.2, 0, 0.7);
  parts.rod(0.0016, 0.002, on ? alight(light, '#ff3a1a', 1.8) : light, [-0.0318, 0.112, 0.0146], FACE, 8);
  // A round pad for your thumb, and one long button.
  parts.turned([[0, 0], [0.0158, 0], [0.0158, 0.003], [0.013, 0.005], [0.004, 0.0038], [0, 0.0036]], dark, [-0.0215, 0.047, 0.0125], FACE);
  parts.add(new RoundedBoxGeometry(0.029, 0.0118, 0.007, pieces(4, 1), 0.0034), shiny('#c98a2c', 0.25, 0, 0.7), [0.0215, 0.047, 0.0142], [0, 0, 0.5]);
  for (let i = 0; i < 7; i++) for (const y of [0.0135, 0.0185]) parts.rod(0.0011, 0.001, dark, [-0.0135 + i * 0.0045, y, 0.0129], FACE, 7);
  return lying(parts.build());
}

// In the kitchen ----------------------------------------------------------------------

/** One handle, one spout, and somewhere on top to keep the cups warm. */
function espresso(look: string, [on = 0]: State = []): Group {
  const body = look === 'cream' ? shiny('#c9bf9f', 0.28, 0, 0.6) : shiny('#a8a7a2', 0.2, 0.9, 1);
  const steel = shiny('#b4b2ac', 0.2, 0.95, 1);
  const black = shiny('#1f1f21', 0.45, 0, 0.4);
  const parts = new Parts();
  pad(parts, [0.24, 0.042, 0.172], 0.008, body, [0, 0.027, 0]);
  for (const x of [-0.095, 0.095]) for (const z of [-0.065, 0.065]) parts.rod(0.012, 0.008, black, [x, 0.004, z], undefined, 12);
  // Slats to stand a cup on.
  parts.box([0.19, 0.004, 0.084], black, [0, 0.0485, 0.038]);
  for (let i = 0; i < 9; i++) parts.box([0.182, 0.003, 0.0045], steel, [0, 0.0515, 0.004 + i * 0.0088]);
  pad(parts, [0.232, 0.2, 0.072], 0.008, body, [0, 0.145, -0.047]);
  pad(parts, [0.24, 0.085, 0.16], 0.014, body, [0, 0.243, -0.004]);
  // The rail.
  parts.add(tube([[-0.11, 0.297, -0.074], [0.11, 0.297, -0.074], [0.113, 0.297, 0.06], [-0.113, 0.297, 0.06]], 0.0032, 50, 7, true), steel);
  for (const x of [-0.106, 0.106]) for (const z of [-0.07, 0.056]) parts.rod(0.003, 0.02, steel, [x, 0.29, z], undefined, 8);
  // Where the coffee comes from.
  parts.turned([[0, 0.0], [0.03, 0], [0.033, 0.006], [0.033, 0.026], [0, 0.026]], steel, [0, 0.178, 0.036]);
  parts.turned([[0, 0], [0.024, 0.002], [0.03, 0.012], [0.03, 0.02], [0, 0.02]], black, [0, 0.16, 0.036]);
  parts.rod(0.0085, 0.05, black, [0, 0.172, 0.086], [Math.PI / 2 - 0.12, 0, 0], 16);
  for (const x of [-0.008, 0.008]) parts.add(tube([[x * 0.3, 0.162, 0.036], [x, 0.153, 0.038], [x, 0.144, 0.038]], 0.0036, 8, 7), steel);
  // For frothing milk, if anyone had any.
  parts.add(tube([[0.096, 0.21, 0.064], [0.108, 0.19, 0.076], [0.108, 0.12, 0.078], [0.1, 0.085, 0.082]], 0.0036, 18, 7), steel);
  const gauge = picture('espresso-gauge', 128, 128, (ctx) => {
    ctx.fillStyle = '#e6dfc9';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#2b251d';
    ctx.lineWidth = 5;
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (0.75 + (i / 8) * 1.5);
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42);
      ctx.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54);
      ctx.stroke();
    }
    ctx.strokeStyle = '#a5321f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(36, 92);
    ctx.stroke();
  });
  parts.add(new TorusGeometry(0.019, 0.003, pieces(7, 4), pieces(28, 9)), steel, [-0.066, 0.243, 0.0765]);
  const disc = new CylinderGeometry(0.019, 0.019, 0.002, pieces(26, 9));
  disc.rotateY(Math.PI / 2);
  parts.add(disc, printed(gauge, 0.35), [-0.066, 0.243, 0.0762], FACE);
  for (const [x, lit] of [[0.046, on], [0.082, 0]] as const) {
    parts.add(new RoundedBoxGeometry(0.02, 0.026, 0.006, pieces(2, 1), 0.002), black, [x, 0.25, 0.077]);
    const light = shiny(lit ? '#ffb04a' : '#4a3a1c', 0.25, 0, 0.6);
    parts.rod(0.003, 0.003, lit ? alight(light, '#ff9020', 1.6) : light, [x, 0.226, 0.0765], FACE, 10);
  }
  return parts.solid([0.24, 0.05, 0.172], [0, 0.025, 0]).solid([0.24, 0.25, 0.08], [0, 0.17, -0.045]).solid([0.24, 0.1, 0.16], [0, 0.245, -0.004]).build();
}

function beans(): Group {
  const foil = shiny('#2b2320', 0.42, 0.15, 0.55);
  const parts = new Parts();
  pad(parts, [0.082, 0.134, 0.052], 0.012, foil, [0, 0.067, 0], undefined, 0.005);
  // The top folded over and held with a strip.
  parts.add(new RoundedBoxGeometry(0.08, 0.034, 0.016, pieces(3, 1), 0.005), foil, [0, 0.146, 0], [0.08, 0, 0]);
  parts.box([0.084, 0.007, 0.0185], dull('#a58a4a', 0.5), [0, 0.1555, 0.0008], [0.08, 0, 0]);
  const label = picture('beans-dark', 200, 260, (ctx) => {
    ctx.fillStyle = '#c9b184';
    ctx.fillRect(0, 0, 200, 260);
    say(ctx, 'PELLOW & SON', 100, 30, 21, '#4a2a1c', 'Georgia, serif', 180);
    ctx.fillStyle = '#4a2a1c';
    for (const [x, y, a] of [[74, 110, -0.4], [124, 104, 0.3], [102, 150, 0]] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 29, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#c9b184';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.bezierCurveTo(12, -8, -12, 8, 0, 28);
      ctx.stroke();
      ctx.restore();
    }
    say(ctx, 'COFFEE', 100, 206, 34, '#7e2f2b', 'Georgia, serif');
    say(ctx, 'DARK ROAST', 100, 236, 18, '#4a2a1c');
  });
  parts.add(new PlaneGeometry(0.058, 0.0755), printed(label, 0.7), [0, 0.066, 0.0322]);
  return lying(parts.build());
}

/** One ring on the left, and a place for the gas on the right. */
function campingStove(_look: string, [on = 0, gas = 0]: State = []): Group {
  const green = shiny('#4a5f45', 0.42, 0.2, 0.5);
  const dark = shiny('#28292a', 0.5, 0.3, 0.4);
  const steel = shiny('#9a9992', 0.35, 0.85, 0.8);
  const parts = new Parts();
  pad(parts, [0.26, 0.046, 0.176], 0.006, green, [0, 0.031, 0]);
  for (const x of [-0.11, 0.11]) for (const z of [-0.07, 0.07]) parts.rod(0.009, 0.008, dark, [x, 0.004, z], undefined, 10);
  parts.add(new CylinderGeometry(0.075, 0.07, 0.004, pieces(40, 12)), steel, [-0.045, 0.0555, -0.004]);
  parts.turned([[0, 0], [0.03, 0], [0.032, 0.006], [0.032, 0.014], [0.027, 0.018], [0, 0.018]], dark, [-0.045, 0.0575, -0.004]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    parts.add(tube([[-0.045 + c * 0.072, 0.056, -0.004 + s * 0.072], [-0.045 + c * 0.072, 0.095, -0.004 + s * 0.072], [-0.045 + c * 0.03, 0.095, -0.004 + s * 0.03]], 0.0034, 14, 6), dark);
  }
  const knob = new CylinderGeometry(0.0155, 0.017, 0.016, pieces(24, 9));
  parts.add(knob, dark, [0.084, 0.031, 0.095], FACE);
  parts.box([0.003, 0.014, 0.002], steel, [0.084, 0.031, 0.1035], [0, 0, on ? 0.9 : 0]);
  if (on) {
    // Small and blue, all round the ring.
    const flame = alight(shiny('#6aa0e0', 0.5, 0, 0), '#4a8cff', 2.2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      parts.ball([0.0032, 0.011, 0.0032], flame, [-0.045 + Math.cos(a) * 0.036, 0.0775, -0.004 + Math.sin(a) * 0.036], undefined, 8);
    }
  }
  if (gas) {
    parts.add(new CylinderGeometry(0.0285, 0.0285, 0.15, pieces(30, 9), 1, false), shiny('#35597e', 0.35, 0.3, 0.6), [0.088, 0.058, -0.004], FACE);
    parts.rod(0.02, 0.01, steel, [0.088, 0.058, 0.076], FACE, 18);
    parts.box([0.06, 0.003, 0.03], dark, [0.088, 0.0875, -0.04]);
    parts.box([0.06, 0.003, 0.03], dark, [0.088, 0.0875, 0.03]);
  } else {
    parts.box([0.058, 0.002, 0.15], dull('#1c1d1d', 0.8), [0.088, 0.0545, -0.004]);
    parts.rod(0.008, 0.008, steel, [0.088, 0.06, 0.066], FACE, 12);
  }
  return parts.solid([0.26, 0.055, 0.176], [0, 0.0275, 0]).solid([0.15, 0.043, 0.15], [-0.045, 0.077, -0.004]).build();
}

function canister(): Group {
  const steel = shiny('#a5a39b', 0.3, 0.9, 0.8);
  const wrap = picture('canister', 512, 256, (ctx) => {
    ctx.fillStyle = '#35597e';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#e2dccb';
    ctx.fillRect(0, 86, 512, 84);
    ctx.fillStyle = '#b8452f';
    ctx.fillRect(0, 170, 512, 10);
    for (const x of [0, 256, 512]) {
      say(ctx, 'BUTANE', x, 120, 42, '#24384f');
      say(ctx, 'FOR SMALL STOVES', x, 152, 15, '#24384f');
    }
  });
  const body = shiny('#ffffff', 0.35, 0.2, 0.5);
  body.map = wrap;
  const parts = new Parts();
  parts.add(new CylinderGeometry(0.034, 0.034, 0.134, pieces(40, 12), 1, true), body, [0, 0.07, 0]);
  parts.turned([[0, 0.004], [0.028, 0.002], [0.0335, 0], [0.0335, 0.004]], steel, [0, 0, 0]);
  parts.turned([[0.0345, 0], [0.0335, 0.006], [0.026, 0.014], [0.018, 0.018], [0.018, 0.026], [0.006, 0.026], [0.005, 0.036], [0, 0.036]], steel, [0, 0.136, 0]);
  return lying(parts.build());
}

function lantern(look: string, [on = 0]: State = []): Group {
  const paint = shiny(look === 'red' ? '#8e3326' : '#3f5a44', 0.38, 0.1, 0.6);
  const dark = shiny('#242526', 0.5, 0, 0.35);
  const glass = shiny('#dfe6e2', 0.1, 0, 1);
  Object.assign(glass, { transparent: true, opacity: 0.18, depthWrite: false, side: DoubleSide });
  const core = dull(on ? '#fff3d0' : '#cfcabb', 0.5);
  if (on) alight(core, '#ffe0a0', 1.5);
  const parts = new Parts();
  parts.turned([[0, 0], [0.064, 0], [0.069, 0.006], [0.069, 0.05], [0.061, 0.062], [0, 0.062]], paint, [0, 0, 0]);
  parts.add(new TorusGeometry(0.0695, 0.0025, pieces(6, 4), pieces(40, 12)), dark, [0, 0.03, 0], FACE);
  parts.rod(0.011, 0.01, dark, [0, 0.032, 0.07], FACE, 16);
  parts.turned([[0, 0], [0.027, 0], [0.029, 0.01], [0.029, 0.098], [0.022, 0.106], [0, 0.107]], core, [0, 0.062, 0]);
  parts.add(new CylinderGeometry(0.056, 0.058, 0.11, pieces(40, 12), 1, true), glass, [0, 0.117, 0]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.rod(0.0026, 0.112, dark, [Math.cos(a) * 0.061, 0.117, Math.sin(a) * 0.061], undefined, 7);
  }
  parts.turned([[0, 0], [0.066, 0], [0.069, 0.005], [0.066, 0.014], [0.045, 0.028], [0.02, 0.034], [0, 0.035]], paint, [0, 0.172, 0]);
  parts.add(tube([[-0.066, 0.18, 0], [-0.06, 0.215, 0], [-0.03, 0.243, 0], [0.03, 0.243, 0], [0.06, 0.215, 0], [0.066, 0.18, 0]], 0.0024, 34, 6), dark);
  return lying(parts.solid([0.14, 0.205, 0.14], [0, 0.1025, 0]).build());
}


export const MACHINE_MODELS: Record<string, (look: string, state?: State) => Group> = {
  generator,
  extensionLead,
  fuse,
  clockKey,
  arcade,
  console: console_,
  controller,
  cartridge,
  handheld,
  espresso,
  beans,
  campingStove,
  canister,
  lantern,
};
