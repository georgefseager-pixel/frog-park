/** What's in warehouses, offices and garages, and what ends up in a showroom. Small things lie as seen from above; furniture stands, facing +z. Metres. */
import { CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, strut, tube, type XYZ } from './build';
import { SANS, say } from './draw';
import { lying, picture } from './ornaments';
import { inMetres, pad, plank, upholstery, wood } from './surfaces';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const steel = (rough = 0.3) => shiny('#a3a29b', rough, 0.85, 0.9);
const iron = () => shiny('#3a3b3d', 0.5, 0.6, 0.6);
const rubber = () => dull('#1f1e1e', 0.85);

// Tools -----------------------------------------------------------------------------------

/** Handle towards you, like a bat. */
function hammer(): Group {
  const parts = new Parts();
  const y = 0.017;
  const ash = wood('pale');
  const head = steel(0.35);
  const grip = shiny('#a8352b', 0.7, 0, 0.3);
  const z = -0.132;
  parts.add(strut([0, y, z], [0, y, 0.03], 0.0095, 12, 0.0115), ash).add(strut([0, y, 0.02], [0, y, 0.158], 0.0135, 14, 0.0145), grip).ball([0.0145, 0.0145, 0.006], grip, [0, y, 0.157], undefined, 12);
  for (let i = 0; i < 5; i++) parts.add(new TorusGeometry(0.0143, 0.0012, 5, pieces(16, 7)), rubber(), [0, y, 0.05 + i * 0.022]);
  parts.add(new RoundedBoxGeometry(0.04, 0.026, 0.028, pieces(2, 1), 0.005), head, [0, y, z]);
  parts.add(strut([0.018, y, z], [0.046, y, z], 0.0085, 12, 0.0095), head).add(strut([0.045, y, z], [0.064, y, z], 0.0135, 16), head);
  // The claw, curving back over the handle.
  for (const side of sides) parts.add(tube([[-0.014, y + side * 0.005, z], [-0.034, y + side * 0.007, z - 0.004], [-0.054, y + side * 0.0085, z + 0.006], [-0.068, y + side * 0.0095, z + 0.03]], 0.0052, 18, 6), head);
  return parts.solid([0.03, 0.03, 0.3], [0, y, 0.01]).solid([0.13, 0.03, 0.034], [0, y, z]).build();
}

function sledgehammer(): Group {
  const parts = new Parts();
  const y = 0.032;
  const head = iron();
  const z = -0.232;
  parts.add(strut([0, y, z], [0, y, 0.2], 0.0155, 14, 0.0135), wood('oak')).add(strut([0, y, 0.19], [0, y, 0.262], 0.0135, 14, 0.0175), wood('oak'));
  parts.add(new CylinderGeometry(0.031, 0.031, 0.15, 8), head, [0, y, z], [0, Math.PI / 8, Math.PI / 2] as XYZ);
  for (const side of sides) parts.add(new CylinderGeometry(0.0285, 0.031, 0.01, 8), steel(0.4), [side * 0.08, y, z], [0, 0, -side * (Math.PI / 2)]);
  for (const k of [0.0, 0.018, 0.036]) parts.add(new TorusGeometry(0.0158, 0.0016, 5, pieces(16, 7)), dull('#c8a83c', 0.8), [0, y, z + 0.06 + k]);
  return parts.solid([0.036, 0.036, 0.52], [0, y, 0.01]).solid([0.17, 0.062, 0.062], [0, y, z]).build();
}

function boltCutters(): Group {
  const parts = new Parts();
  const y = 0.018;
  const red = shiny('#b0342a', 0.4, 0.1, 0.5);
  const jaw = steel(0.4);
  parts.add(new CylinderGeometry(0.011, 0.011, 0.034, pieces(16, 7)), iron(), [0, y, -0.17]).add(new CylinderGeometry(0.0085, 0.0085, 0.032, pieces(14, 7)), iron(), [0, y, -0.118]);
  for (const side of sides) {
    // Two blades that nearly meet, and long handles so you can lean on them.
    parts.add(plate([[side * 0.001, -0.262], [side * 0.016, -0.255], [side * 0.034, -0.205], [side * 0.026, -0.15], [side * 0.004, -0.16], [side * 0.008, -0.2]].map(([a, b]) => [a!, b!] as const), 0.018, 0.002), jaw, [0, y - 0.009, 0]);
    parts.add(plate([[side * 0.022, -0.17], [side * 0.032, -0.165], [side * 0.03, -0.105], [side * 0.005, -0.11], [side * 0.004, -0.125]].map(([a, b]) => [a!, b!] as const), 0.02, 0.002), red, [0, y - 0.01, 0]);
    parts.add(tube([[side * 0.02, y, -0.12], [side * 0.034, y, -0.07], [side * 0.046, y, 0.02], [side * 0.058, y, 0.13]], 0.0085, 24, 10), red).add(strut([side * 0.0575, y, 0.125], [side * 0.071, y, 0.258], 0.0125, 12, 0.0135), rubber()).ball([0.0135, 0.0135, 0.006], rubber(), [side * 0.071, y, 0.258], undefined, 10);
  }
  // Its outline has so many edges that are nearly in line that it was let through the floor.
  const [thin, thick] = [0.0045, 0.0135];
  parts.hull([[-0.034, y, -0.255], [0.034, y, -0.255], [-0.0845, y, 0.264], [0.0845, y, 0.264]].flatMap(([a, , c]): XYZ[] => { const t = c! < 0 ? thin * 2 : thick; return [[a!, y - t, c!], [a!, y + t, c!]]; }));
  return parts.build();
}

function hardHat(look: string): Group {
  const parts = new Parts();
  const shell = shiny({ yellow: '#e2b32e', white: '#dedad0', orange: '#d8682a' }[look] ?? '#e2b32e', 0.3, 0, 0.7);
  const dome = new SphereGeometry(1, pieces(36, 12), pieces(18, 7), 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(0.1, 0.122, 0.122);
  parts.add(dome, shell, [0, 0.022, 0.012]);
  const inside = new SphereGeometry(1, pieces(24, 10), pieces(10, 5), 0, Math.PI * 2, 0, Math.PI / 2);
  inside.scale(-0.096, 0.114, 0.117);
  parts.add(inside, dull('#8a8678', 1), [0, 0.0215, 0.012]);
  // The peak, and a ridge over the top with one each side of it.
  const peak = (r: number, sx: number, sz: number): [number, number][] => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [Math.sin(a) * sx * r, -Math.cos(a) * sz * r + 0.012 - (Math.cos(a) > 0 ? Math.cos(a) ** 2 * 0.026 : 0)]; });
  parts.add(plate(peak(1, 0.109, 0.131), 0.007, 0.002), shell, [0, 0.017, 0]);
  for (const [x, wide, up] of [[0, 0.019, 1], [-0.036, 0.009, 0.94], [0.036, 0.009, 0.94]] as const) parts.add(tube(Array.from({ length: 13 }, (_, i): XYZ => { const a = 0.35 + (i / 12) * (Math.PI - 0.7); return [x, 0.022 + Math.sin(a) * 0.1215 * up, 0.012 - Math.cos(a) * 0.1215 * up]; }), wide / 2, 30, 7), shell);
  parts.add(new TorusGeometry(0.088, 0.0055, 5, pieces(30, 12)), dull('#2a2a2a', 0.9), [0, 0.0215, 0.01], [Math.PI / 2, 0, 0]);
  const badge = picture(`hard-hat-${look}`, 96, 48, (ctx) => {
    ctx.fillStyle = '#1f3c5a', ctx.fillRect(0, 0, 96, 48), say(ctx, 'MIND', 48, 16, 17, '#f0e8d0', { font: SANS }), say(ctx, 'YOUR HEAD', 48, 34, 14, '#f0e8d0', { font: SANS });
  });
  parts.add(new PlaneGeometry(0.046, 0.023), new Standard({ map: badge, roughness: 0.5 }), [0, 0.066, -0.1015], [0.34, Math.PI, 0]);
  return parts.solid([0.2, 0.06, 0.24], [0, 0.03, 0]).solid([0.15, 0.13, 0.18], [0, 0.075, 0.012]).build();
}

/** Somebody's spent years dripping things on it. */
function workbench(): Group {
  const parts = new Parts();
  const beech = wood('pale');
  const frame = wood('pine');
  const [w, d, h] = [1.5, 0.62, 0.86];
  for (let i = 0; i < 4; i++) plank(parts, [w, 0.05, 0.153], beech, [0, h - 0.025, -d / 2 + 0.078 + i * 0.1545]);
  for (const x of [-w / 2 + 0.09, w / 2 - 0.09]) {
    for (const z of [-d / 2 + 0.07, d / 2 - 0.09]) plank(parts, [0.08, h - 0.05, 0.08], frame, [x, (h - 0.05) / 2, z]);
    plank(parts, [0.04, 0.08, d - 0.18], frame, [x, 0.2, 0]);
  }
  for (const z of [-d / 2 + 0.07, d / 2 - 0.09]) plank(parts, [w - 0.12, 0.09, 0.03], frame, [0, h - 0.1, z]);
  for (let i = 0; i < 3; i++) plank(parts, [w - 0.16, 0.02, 0.15], frame, [0, 0.25, -0.16 + i * 0.158]);
  // A board along the back with a row of holes, and not one thing in its place.
  plank(parts, [w, 0.1, 0.02], frame, [0, h + 0.05, -d / 2 + 0.01]);
  for (let i = 0; i < 12; i++) parts.rod(0.007, 0.002, dull('#2a1c12', 1), [-0.64 + i * 0.116, h + 0.06, -d / 2 + 0.0205], FACE, 10);
  for (let i = 0, rng = makeRng(77); i < 9; i++) parts.rod(0.012 + rng() * 0.03, 0.0008, dull(['#3a2a20', '#5a6a72', '#8a3a2c', '#c9bfa4'][i % 4]!, 0.8), [-0.6 + rng() * 0.95, h + 0.0006 + i * 0.00005, -0.2 + rng() * 0.42], undefined, 14);
  // The vice.
  const blue = shiny('#35607e', 0.5, 0.2, 0.45);
  const x = 0.5;
  parts.add(new CylinderGeometry(0.06, 0.07, 0.03, pieces(22, 9)), blue, [x, h + 0.015, 0.15]).add(new RoundedBoxGeometry(0.1, 0.07, 0.13, pieces(2, 1), 0.01), blue, [x, h + 0.06, 0.16]);
  for (const [z, deep] of [[0.2, 0.035], [0.252, 0.03]] as const) parts.add(new RoundedBoxGeometry(0.13, 0.05, deep, pieces(2, 1), 0.006), blue, [x, h + 0.115, z]).box([0.124, 0.026, 0.006], steel(), [x, h + 0.123, z + (z < 0.22 ? 0.019 : -0.017)]);
  parts.box([0.045, 0.04, 0.09], blue, [x, h + 0.07, 0.25]).add(strut([x, h + 0.062, 0.25], [x, h + 0.062, 0.335], 0.011, 10), steel()).add(strut([x - 0.075, h + 0.09, 0.325], [x + 0.06, h + 0.014, 0.325], 0.006, 8), steel());
  for (const [a, b] of [[-0.075, 0.09], [0.06, 0.014]] as const) parts.ball([0.01, 0.01, 0.01], steel(), [x + a, h + b, 0.325], undefined, 9);
  return parts.solid([w, 0.05, d], [0, h - 0.025, 0]).solid([w, 0.1, 0.02], [0, h + 0.05, -d / 2 + 0.01]).solid([w - 0.14, 0.03, 0.5], [0, 0.25, 0]).solid([0.08, h - 0.05, d - 0.05], [-w / 2 + 0.09, (h - 0.05) / 2, 0]).solid([0.08, h - 0.05, d - 0.05], [w / 2 - 0.09, (h - 0.05) / 2, 0]).solid([0.14, 0.14, 0.22], [x, h + 0.07, 0.2]).build();
}

/** What a warehouse is made of. Three levels to put things on, and the floor. */
function palletRack(): Group {
  const parts = new Parts();
  const blue = shiny('#2f568a', 0.45, 0.2, 0.45);
  const orange = shiny('#d8692a', 0.45, 0.1, 0.45);
  const board = wood('pine');
  const [w, d, h] = [1.9, 0.64, 2.1];
  for (const x of [-w / 2 + 0.035, w / 2 - 0.035]) {
    for (const z of [-d / 2 + 0.035, d / 2 - 0.035]) {
      parts.box([0.06, h, 0.06], blue, [x, h / 2, z]).box([0.1, 0.006, 0.1], blue, [x, 0.003, z]);
      // Keyholes all the way up, for moving the shelves, which nobody ever did.
      for (let i = 0; i < 20; i++) parts.box([0.0015, 0.03, 0.014], dull('#101620', 1), [x + (x < 0 ? 0.0302 : -0.0302), 0.16 + i * 0.1, z]).box([0.014, 0.03, 0.0015], dull('#101620', 1), [x, 0.16 + i * 0.1, z + (z < 0 ? -0.0302 : 0.0302)]);
    }
    for (let i = 0; i < 4; i++) parts.add(strut([x, 0.2 + i * 0.44, i % 2 ? d / 2 - 0.05 : -d / 2 + 0.05], [x, 0.2 + (i + 1) * 0.44, i % 2 ? -d / 2 + 0.05 : d / 2 - 0.05], 0.011, 6), blue);
  }
  for (const y of [0.12, 0.72, 1.32, 1.9]) {
    for (const z of [-d / 2 + 0.035, d / 2 - 0.035]) parts.box([w - 0.13, 0.085, 0.045], orange, [0, y - 0.0225, z]);
    for (let i = 0; i < 4; i++) plank(parts, [w - 0.15, 0.018, 0.13], board, [0, y + 0.029, -d / 2 + 0.11 + i * 0.14]);
    parts.solid([w - 0.06, 0.1, d], [0, y - 0.012, 0]);
  }
  for (const x of [-w / 2 + 0.035, w / 2 - 0.035]) parts.solid([0.07, h, d], [x, h / 2, 0]);
  return parts.build();
}

// Offices ---------------------------------------------------------------------------------

function officeChair(look: string): Group {
  const parts = new Parts();
  const cloth = upholstery({ black: '#33343a', wine: '#7a2c38', mustard: '#b8862c' }[look] ?? '#33343a');
  const black = shiny('#232326', 0.55, 0, 0.35);
  const metal = steel();
  // Five feet, so that it goes wherever it likes.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    parts.add(strut([c * 0.02, 0.115, s * 0.02], [c * 0.27, 0.075, s * 0.27], 0.019, 9, 0.013), black).add(strut([c * 0.27, 0.07, s * 0.27], [c * 0.27, 0.045, s * 0.27], 0.006, 6), metal);
    for (const side of sides) parts.add(new CylinderGeometry(0.027, 0.027, 0.018, pieces(16, 7)), black, [c * 0.275 + -s * side * 0.013, 0.027, s * 0.275 + c * side * 0.013], [Math.PI / 2, 0, a + 0.4] as XYZ);
  }
  parts.add(strut([0, 0.09, 0], [0, 0.28, 0], 0.028, 14), black).add(strut([0, 0.28, 0], [0, 0.43, 0], 0.014, 12), metal).box([0.2, 0.03, 0.22], black, [0, 0.435, 0]);
  pad(parts, [0.48, 0.085, 0.47], 0.04, cloth, [0, 0.49, 0.01], undefined, 0.016);
  parts.add(tube([[0, 0.44, -0.08], [0, 0.45, -0.25], [0, 0.56, -0.285], [0, 0.72, -0.265]], 0.016, 22, 8), black);
  pad(parts, [0.43, 0.48, 0.075], 0.037, cloth, [0, 0.8, -0.235], [-0.12, 0, 0], 0.016);
  for (const side of sides) parts.add(tube([[side * 0.19, 0.44, 0.02], [side * 0.285, 0.46, 0.02], [side * 0.29, 0.62, 0.0], [side * 0.29, 0.66, -0.02]], 0.013, 20, 8), black).add(new RoundedBoxGeometry(0.06, 0.028, 0.25, pieces(3, 1), 0.012), black, [side * 0.285, 0.675, 0.01]);
  parts.add(strut([0.1, 0.43, 0.03], [0.23, 0.42, 0.06], 0.005, 6), metal).ball([0.018, 0.009, 0.012], black, [0.24, 0.42, 0.062], undefined, 9);
  return parts.solid([0.48, 0.1, 0.47], [0, 0.485, 0]).solid([0.43, 0.5, 0.09], [0, 0.8, -0.24], [-0.12, 0, 0]).solid([0.56, 0.1, 0.56], [0, 0.05, 0]).solid([0.1, 0.36, 0.1], [0, 0.27, 0]).solid([0.06, 0.24, 0.24], [-0.285, 0.57, 0]).solid([0.06, 0.24, 0.24], [0.285, 0.57, 0]).build();
}

/** Nine times out of ten, the last person didn't change the bottle. `water` is how much there is, in eighths. */
function waterCooler(_look: string, [water = 0]: State = []): Group {
  const parts = new Parts();
  const shell = shiny('#d4d2c8', 0.4, 0, 0.45);
  const dark = dull('#26282b', 0.7);
  parts.add(new RoundedBoxGeometry(0.32, 0.94, 0.33, pieces(3, 1), 0.03), shell, [0, 0.47, -0.01]);
  parts.add(new RoundedBoxGeometry(0.25, 0.27, 0.03, pieces(2, 1), 0.012), dark, [0, 0.72, 0.146]).box([0.2, 0.014, 0.07], shell, [0, 0.6, 0.165]).box([0.18, 0.003, 0.055], dark, [0, 0.6085, 0.166]);
  for (const [x, tone] of [[-0.05, '#31669a'], [0.05, '#b0382e']] as const) parts.box([0.03, 0.036, 0.04], shell, [x, 0.77, 0.178]).add(new RoundedBoxGeometry(0.026, 0.014, 0.038, pieces(2, 1), 0.005), shiny(tone, 0.35, 0, 0.5), [x, 0.797, 0.182]).rod(0.0055, 0.02, steel(), [x, 0.745, 0.186], undefined, 9);
  // A tube of paper cups down the side.
  const cups = dull('#e6e1d2', 0.85);
  for (let i = 0; i < 9; i++) parts.add(new CylinderGeometry(0.029, 0.024, 0.03, pieces(16, 7), 1, true), cups, [0.176, 0.5 + i * 0.022, 0.03]);
  parts.add(new CylinderGeometry(0.024, 0.024, 0.002, pieces(16, 7)), cups, [0.176, 0.486, 0.03]).add(new TorusGeometry(0.031, 0.003, 5, pieces(18, 8)), shell, [0.176, 0.6, 0.03], FACE);
  parts.add(new CylinderGeometry(0.1, 0.115, 0.03, pieces(28, 11)), dark, [0, 0.952, -0.01]);
  const bottle = new Standard({ color: '#8fb4cc', roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false });
  parts.turned([[0.03, 0], [0.034, 0.035], [0.075, 0.068], [0.128, 0.1], [0.134, 0.125], [0.129, 0.18], [0.134, 0.2], [0.134, 0.235], [0.129, 0.255], [0.134, 0.31], [0.132, 0.375], [0.115, 0.398], [0, 0.4]], bottle, [0, 0.955, -0.01]);
  if (water) {
    const high = 0.07 + (water / 8) * 0.3;
    const r = (y: number) => (y < 0.1 ? 0.03 + Math.max((y - 0.035) / 0.065, 0) * 0.094 : 0.126);
    parts.turned([[0, 0.02], [0.028, 0.021], ...[0.04, 0.07, 0.1, 0.16, 0.24, 0.32, 0.37].filter((y) => y < high - 0.01).map((y): [number, number] => [r(y), y]), [r(high), high], [0, high + 0.0005]], new Standard({ color: '#4f8cb0', roughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false }), [0, 0.955, -0.01]);
  }
  return parts.solid([0.32, 0.94, 0.34], [0, 0.47, -0.01]).solid([0.24, 0.42, 0.24], [0, 1.15, -0.01]).build();
}

// For sitting about -----------------------------------------------------------------------

const LAVA: Readonly<Record<string, readonly [liquid: string, wax: string, glow: string]>> = {
  red: ['#7a2432', '#e0482c', '#ff6a3a'],
  green: ['#1f5a5e', '#9ccc3c', '#a8f050'],
  purple: ['#3a2a6e', '#d060c0', '#e070ff'],
  blue: ['#243a7a', '#e6dcd0', '#b8d8ff'],
};
function lavaLamp(look: string, [on = 0]: State = []): Group {
  const [liquid, wax, glow] = LAVA[look] ?? LAVA.red!;
  const parts = new Parts();
  const metal = shiny('#b0a78c', 0.25, 0.85, 0.95);
  parts.turned([[0, 0], [0.056, 0], [0.058, 0.004], [0.034, 0.072], [0.033, 0.08], [0.053, 0.15], [0.05, 0.154], [0, 0.154]], metal, [0, 0, 0]);
  parts.turned([[0, 0.338], [0.0275, 0.338], [0.0285, 0.342], [0.019, 0.384], [0, 0.385]], metal, [0, 0, 0]);
  const glass = new Standard({ color: liquid, roughness: 0.06, transparent: true, opacity: 0.45, depthWrite: false });
  parts.turned([[0.049, 0.15], [0.0525, 0.17], [0.049, 0.22], [0.0385, 0.285], [0.0275, 0.34]], on ? alight(glass, glow, 0.3) : glass, [0, 0, 0]);
  const blob = shiny(wax, 0.35, 0, 0.3);
  if (on) alight(blob, glow, 0.62);
  // Cold, it's all sunk to the bottom.
  for (const [x, y, z, r, tall] of (on ? [[0, 0.168, 0, 0.041, 0.5], [0.006, 0.2, 0.004, 0.022, 1.5], [-0.012, 0.248, 0, 0.0165, 1.15], [0.009, 0.285, -0.004, 0.0125, 1.3], [-0.003, 0.318, 0.004, 0.0155, 0.8]] : [[0, 0.168, 0, 0.045, 0.45], [0.012, 0.18, 0.006, 0.027, 0.6]]) as readonly (readonly [number, number, number, number, number])[]) parts.ball([r, r * tall, r], blob, [x, y, z], undefined, 18);
  return lying(parts.solid([0.1, 0.155, 0.1], [0, 0.0775, 0]).solid([0.08, 0.23, 0.08], [0, 0.27, 0]).build());
}

function beanBag(look: string): Group {
  const parts = new Parts();
  const cover =
    look === 'orange'
      ? upholstery('#cc6a28')
      : new Standard({
          roughness: 0.97,
          map: picture(`bean-bag-${look}`, 128, 128, (ctx) => {
            ctx.fillStyle = look === 'cord' ? '#6a4630' : '#3a5f8a', ctx.fillRect(0, 0, 128, 128);
            if (look === 'cord') for (let x = 0; x < 128; x += 8) (ctx.fillStyle = 'rgba(30,16,8,.55)'), ctx.fillRect(x, 0, 2.6, 128), (ctx.fillStyle = 'rgba(190,140,100,.28)'), ctx.fillRect(x + 4, 0, 2, 128);
            else for (let i = 0; i < 4; i++) (ctx.fillStyle = 'rgba(232,226,208,.5)'), ctx.fillRect(i * 32, 0, 16, 128), ctx.fillRect(0, i * 32, 128, 16);
          }),
        });
  if (look !== 'orange') cover.map!.wrapS = cover.map!.wrapT = 1000;
  // Still dented where somebody sat.
  const shape = new SphereGeometry(1, pieces(44, 16), pieces(30, 12));
  const [p, uv] = [shape.getAttribute('position'), shape.getAttribute('uv')];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const round = Math.atan2(x, z);
    const flat = Math.hypot(x, z);
    const back = Math.max(-Math.cos(round), 0) * flat;
    let high = y > 0 ? y ** 0.8 * (0.3 + back * 0.26) : y * 0.06;
    const dent = Math.exp(-((x / 0.5) ** 2 + ((z - 0.18) / 0.5) ** 2) * 1.3) * (y > 0 ? 1 : 0);
    high -= dent * 0.13;
    const slump = 1 + (1 - Math.min(Math.abs(y), 1)) * 0.06 + Math.sin(round * 6) * 0.014 * (1 - Math.abs(y));
    p.setXYZ(i, x * 0.4 * slump, high + 0.055 + (y > 0 ? 0.03 : 0), z * 0.4 * slump);
    if (look !== 'orange') uv.setXY(i, uv.getX(i) * 12, uv.getY(i) * 6);
  }
  shape.computeVertexNormals();
  parts.add(look === 'orange' ? inMetres(shape, 'x') : shape, cover);
  parts.add(new TorusGeometry(0.03, 0.009, 6, pieces(18, 8)), cover, [0, 0.497, -0.2], [0.35, 0, 0]);
  return parts.solid([0.72, 0.18, 0.72], [0, 0.09, 0]).solid([0.6, 0.16, 0.5], [0, 0.24, -0.06]).solid([0.5, 0.22, 0.2], [0, 0.42, -0.24]).build();
}

const HIDES: Readonly<Record<string, () => Standard>> = { tan: () => shiny('#9a6236', 0.45, 0, 0.45), black: () => shiny('#2a2624', 0.4, 0, 0.5), plum: () => upholstery('#5a2f4e', 0.92) };
/** With a lever on the side, and its feet up a bit already. */
function recliner(look: string): Group {
  const parts = new Parts();
  const hide = (HIDES[look] ?? HIDES.tan!)();
  const d = -0.02;
  pad(parts, [0.56, 0.2, 0.62], 0.07, hide, [0, 0.4, 0.06 + d], [-0.04, 0, 0], 0.024);
  pad(parts, [0.56, 0.22, 0.5], 0.05, hide, [0, 0.2, 0.05 + d]);
  for (const side of sides) {
    pad(parts, [0.17, 0.46, 0.76], 0.06, hide, [side * 0.355, 0.31, 0.0 + d], undefined, 0.008);
    pad(parts, [0.19, 0.11, 0.78], 0.054, hide, [side * 0.355, 0.57, 0.01 + d], undefined, 0.014);
    parts.box([0.1, 0.05, 0.6], dull('#1f1a17', 1), [side * 0.33, 0.03, 0 + d]);
  }
  // Three fat cushions up the back.
  for (const [y, tall, z, lean] of [[0.58, 0.24, -0.23, 0.16], [0.77, 0.23, -0.27, 0.2], [0.945, 0.2, -0.305, 0.12]] as const) pad(parts, [0.58, tall, 0.2], 0.085, hide, [0, y, z + d], [-lean, 0, 0], 0.024);
  pad(parts, [0.6, 0.74, 0.12], 0.05, hide, [0, 0.64, -0.37 + d], [-0.18, 0, 0]);
  // The footrest's come forward and stayed there.
  pad(parts, [0.54, 0.09, 0.29], 0.04, hide, [0, 0.33, 0.44 + d], [0.5, 0, 0], 0.016);
  for (const side of sides) parts.add(strut([side * 0.2, 0.25, 0.25 + d], [side * 0.2, 0.29, 0.42 + d], 0.009, 7), steel());
  parts.add(strut([0.445, 0.34, 0.14 + d], [0.452, 0.45, 0.2 + d], 0.009, 8), steel()).ball([0.014, 0.03, 0.016], wood('walnut'), [0.453, 0.465, 0.208 + d], [0.5, 0, 0], 12);
  return parts.solid([0.9, 0.5, 0.78], [0, 0.25, d]).solid([0.17, 0.14, 0.78], [-0.36, 0.56, d]).solid([0.17, 0.14, 0.78], [0.36, 0.56, d]).solid([0.6, 0.68, 0.24], [0, 0.7, -0.33 + d], [-0.17, 0, 0]).solid([0.54, 0.1, 0.28], [0, 0.33, 0.44 + d], [0.5, 0, 0]).build();
}

// Compost and packets ---------------------------------------------------------------------

/** A plastic sack, lying down. */
function compost(): Group {
  const parts = new Parts();
  const front = picture('compost', 192, 288, (ctx) => {
    ctx.fillStyle = '#3c6b3a', ctx.fillRect(0, 0, 192, 288);
    ctx.fillStyle = '#e6d9a8', ctx.beginPath(), ctx.arc(96, 128, 70, 0, 7), ctx.fill();
    ctx.fillStyle = '#4a3120', ctx.beginPath(), ctx.arc(96, 128, 70, 0.2, Math.PI - 0.2), ctx.fill();
    for (const [lean, long] of [[-0.6, 52], [0.5, 60], [0, 78]] as const) {
      ctx.save(), ctx.translate(96, 142), ctx.rotate(lean);
      ctx.fillStyle = '#5f9a44', ctx.beginPath(), ctx.ellipse(0, -long * 0.62, 11, long * 0.4, 0, 0, 7), ctx.fill(), ctx.fillRect(-2, -long * 0.6, 4, long * 0.6), ctx.restore();
    }
    say(ctx, 'MOLE’S', 96, 28, 34, '#f0e6bc', { edge: '#1f3a20' }), say(ctx, 'FINEST', 96, 52, 18, '#f0e6bc');
    say(ctx, 'COMPOST', 96, 222, 38, '#f0e6bc', { edge: '#1f3a20', wide: 176 }), say(ctx, 'VERY GOOD DIRT', 96, 254, 15, '#f0e6bc', { font: SANS });
  });
  const shape = new PlaneGeometry(1, 1, pieces(18, 7), pieces(26, 9));
  const make = (up: boolean) => {
    const sheet = shape.clone();
    const [p, uv] = [sheet.getAttribute('position'), sheet.getAttribute('uv')];
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i) * 2, -p.getY(i) * 2];
      // Fat in the middle, and crimped flat across both ends.
      const full = Math.sqrt(Math.max((1 - u ** 4) * (1 - Math.min(Math.abs(v) / 0.93, 1) ** 4), 0));
      const wrinkle = Math.sin(u * 23 + v * 3) * 0.0022 * (Math.abs(v) ** 3);
      const y = up ? 0.032 + full * 0.082 + wrinkle + Math.sin(u * 4 + v * 5) * 0.004 * full : 0.031 - full * 0.031;
      p.setXYZ(i, (up ? u : -u) * 0.17 * (1 - 0.06 * v * v), y, v * 0.26);
      uv.setXY(i, (up ? u : -u) / 2 + 0.5, 0.5 - v / 2);
    }
    sheet.computeVertexNormals();
    return sheet;
  };
  parts.add(make(true), Object.assign(shiny('#ffffff', 0.4, 0, 0.45), { map: front })).add(make(false), shiny('#3c6b3a', 0.4, 0, 0.4));
  return parts.solid([0.31, 0.1, 0.46], [0, 0.054, 0]).build();
}

export const INDUSTRY_MODELS = { hammer, sledgehammer, boltCutters, hardHat, workbench, palletRack, officeChair, waterCooler, lavaLamp, beanBag, recliner, compost };
