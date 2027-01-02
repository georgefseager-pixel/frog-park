/** What shops and pubs are fitted out with, and the big machines in the corner. Standing, front towards +z. Metres. */
import { BoxGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RACKS } from '../items/racks';
import { makeRng } from '../rng';
import { alight, dull, Parts, pieces, plate, shiny, type State, tube, type XYZ } from './build';
import { picture } from './ornaments';
import type { Ctx } from './paint';
import { inMetres, plank, upholstery, wood } from './surfaces';

const sides = [-1, 1] as const;
const FACE: XYZ = [Math.PI / 2, 0, 0];
const SERIF = 'Georgia, serif';
const say = (ctx: Ctx, words: string, x: number, y: number, size: number, colour: string, font = SERIF, wide?: number) => {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px ${font}`;
  ctx.fillText(words, x, y, wide);
};
const printed = (map: ReturnType<typeof picture>, roughness = 0.5) => new Standard({ map, roughness });
const brass = () => shiny('#a8853d', 0.28, 0.8, 0.9);
const chrome = () => shiny('#b4b6b3', 0.18, 0.9, 1);

// Shelves and counters -------------------------------------------------------------------------

/** The sort that go along the walls of a shop: a back with holes in it, and a strip along each edge for the price. */
function shopShelves(look: string): Group {
  const { levels } = RACKS.shopShelves!;
  const [w, h, d] = [1, 1.5, 0.36];
  const parts = new Parts();
  if (look === 'pine') {
    const board = wood('pine');
    for (const side of sides) {
      plank(parts, [0.024, h, d], board, [side * (w / 2 - 0.012), h / 2, 0]);
      parts.solid([0.024, h, d], [side * (w / 2 - 0.012), h / 2, 0]);
    }
    for (const y of [...levels, h]) {
      plank(parts, [w - 0.048, 0.022, d - 0.012], board, [0, y - 0.011, 0.002]);
      parts.solid([w - 0.048, 0.022, d - 0.012], [0, y - 0.011, 0.002]);
    }
    // Tongue and groove behind.
    for (let i = 0; i < 9; i++) plank(parts, [(w - 0.05) / 9 - 0.003, h - 0.02, 0.008], board, [-(w - 0.05) / 2 + ((i + 0.5) * (w - 0.05)) / 9, h / 2, -d / 2 + 0.006]);
    plank(parts, [w - 0.048, 0.11, 0.016], board, [0, 0.06, d / 2 - 0.03]);
    return parts.solid([w - 0.04, h, 0.01], [0, h / 2, -d / 2 + 0.006]).build();
  }
  const enamel = shiny('#d5d1c4', 0.45, 0.1, 0.4);
  const dark = shiny('#8a8a84', 0.5, 0.3, 0.4);
  const holes = new Standard({
    roughness: 0.6,
    map: picture('shop-pegboard', 128, 128, (ctx) => {
      ctx.fillStyle = '#cfcabb';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#5d5a52';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) ctx.beginPath(), ctx.arc(16 + x * 32, 16 + y * 32, 4.2, 0, 7), ctx.fill();
    }),
  });
  holes.map!.wrapS = holes.map!.wrapT = 1000;
  const back = new PlaneGeometry(w - 0.03, h - 0.14);
  const uv = back.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 11);
  parts.add(back, holes, [0, h / 2 + 0.06, -d / 2 + 0.0135]);
  parts.box([w - 0.03, h - 0.03, 0.008], enamel, [0, h / 2, -d / 2 + 0.008]);
  for (const side of sides) {
    parts.box([0.03, h, 0.04], dark, [side * (w / 2 - 0.015), h / 2, -d / 2 + 0.022]).solid([0.03, h, 0.04], [side * (w / 2 - 0.015), h / 2, -d / 2 + 0.022]);
    parts.box([0.03, 0.12, d - 0.04], dark, [side * (w / 2 - 0.015), 0.06, 0.02]).rod(0.018, 0.016, dark, [side * (w / 2 - 0.02), 0.008, d / 2 - 0.03], undefined, 12);
    for (const y of levels.slice(1)) parts.add(plate([[-d / 2 + 0.03, 0], [d / 2 - 0.03, 0], [d / 2 - 0.05, 0.016], [-d / 2 + 0.03, 0.07]], 0.003, 0), dark, [side * (w / 2 - 0.02), y - 0.02, 0], [Math.PI / 2, 0, -Math.PI / 2] as XYZ);
  }
  const strip = picture('shop-prices', 512, 20, (ctx) => {
    ctx.fillStyle = '#b8402f';
    ctx.fillRect(0, 0, 512, 20);
    const rng = makeRng(8);
    for (const x of [26, 118, 196, 300, 352, 455]) {
      ctx.fillStyle = '#f0ead6';
      ctx.fillRect(x, 2, 38, 16);
      say(ctx, `${20 + Math.floor(rng() * 70)}p`, x + 19, 11, 12, '#1f1c19', 'Helvetica, Arial, sans-serif');
    }
  });
  const edge = printed(strip, 0.4);
  for (const y of levels) {
    parts.add(new RoundedBoxGeometry(w - 0.01, 0.022, d - 0.03, 1, 0.003), enamel, [0, y - 0.011, 0.012]).solid([w - 0.01, 0.022, d - 0.03], [0, y - 0.011, 0.012]);
    parts.add(new PlaneGeometry(w - 0.02, 0.026), edge, [0, y - 0.016, d / 2 + 0.0005]).box([w - 0.014, 0.03, 0.003], dark, [0, y - 0.016, d / 2 - 0.0025]);
  }
  parts.box([w - 0.05, 0.11, 0.01], enamel, [0, 0.06, d / 2 - 0.03]);
  // The feet, as one, all the way to the front.
  return parts.solid([w - 0.03, h, 0.02], [0, h / 2, -d / 2 + 0.01]).solid([w, 0.11, d - 0.03], [0, 0.055, 0]).build();
}

/** You stand on the other side of it from the front. */
function counter(look: string): Group {
  const [w, h, d] = [1.5, 0.98, 0.52];
  const parts = new Parts();
  const bar = look === 'bar';
  const body = wood(bar ? 'mahogany' : look === 'painted' ? 'painted' : 'pine');
  const top = wood(bar ? 'mahogany' : 'oak');
  parts.add(inMetres(new RoundedBoxGeometry(w, 0.045, d, pieces(3, 1), 0.012), 'x'), top, [0, h - 0.0225, 0]).solid([w, 0.045, d], [0, h - 0.0225, 0]);
  plank(parts, [w - 0.08, h - 0.05, 0.022], body, [0, (h - 0.05) / 2, d / 2 - 0.06]);
  for (const side of sides) plank(parts, [0.024, h - 0.05, d - 0.1], body, [side * (w / 2 - 0.05), (h - 0.05) / 2, -0.005]);
  parts.solid([w - 0.08, h - 0.05, 0.024], [0, (h - 0.05) / 2, d / 2 - 0.06]);
  for (const side of sides) parts.solid([0.024, h - 0.05, d - 0.1], [side * (w / 2 - 0.05), (h - 0.05) / 2, -0.005]);
  plank(parts, [w - 0.12, 0.018, d - 0.14], body, [0, 0.42, -0.02]);
  parts.solid([w - 0.12, 0.018, d - 0.14], [0, 0.42, -0.02]);
  const front = d / 2 - 0.05;
  plank(parts, [w - 0.06, 0.1, 0.03], body, [0, 0.05, front]);
  plank(parts, [w - 0.06, 0.05, 0.026], body, [0, h - 0.072, front]);
  const n = bar ? 4 : 5;
  for (let i = 0; i < n; i++) {
    const [x, each] = [-(w - 0.08) / 2 + ((i + 0.5) * (w - 0.08)) / n, (w - 0.08) / n];
    if (bar) {
      parts.add(inMetres(new RoundedBoxGeometry(each - 0.1, h - 0.34, 0.018, pieces(2, 1), 0.006), 'y'), body, [x, 0.49, front]);
      for (const [size, at] of [[[each - 0.04, 0.018, 0.022], h - 0.15], [[each - 0.04, 0.018, 0.022], 0.17]] as const) plank(parts, size, body, [x, at, front]);
      for (const side of sides) plank(parts, [0.018, h - 0.33, 0.022], body, [x + side * (each / 2 - 0.028), 0.5, front]);
    } else plank(parts, [each - 0.006, h - 0.2, 0.014], body, [x, 0.49, front - 0.006]);
  }
  if (bar) {
    // Somewhere for your feet.
    const gold = brass();
    parts.rod(0.017, w - 0.02, gold, [0, 0.19, d / 2 + 0.045], [0, 0, Math.PI / 2], 16);
    for (const x of [-0.62, 0, 0.62]) parts.add(tube([[x, 0.19, d / 2 + 0.045], [x, 0.165, d / 2 + 0.01], [x, 0.16, d / 2 - 0.045]], 0.009, 12, 8), gold).add(new TorusGeometry(0.018, 0.004, pieces(6, 4), pieces(20, 8)), gold, [x, 0.19, d / 2 + 0.045], [0, Math.PI / 2, 0]);
    parts.solid([w - 0.02, 0.034, 0.034], [0, 0.19, d / 2 + 0.045]);
  }
  return parts.build();
}

function barStool(look: string): Group {
  const parts = new Parts();
  const green = look === 'green';
  const frame = look === 'chrome' ? chrome() : wood('mahogany');
  const cover = green ? upholstery('#3c5a42') : shiny(look === 'chrome' ? '#26262a' : '#8a2f2b', 0.42, 0, 0.5);
  if (look === 'chrome') {
    parts.turned([[0, 0], [0.19, 0], [0.192, 0.008], [0.06, 0.026], [0.03, 0.05], [0, 0.05]], frame, [0, 0, 0]).rod(0.025, 0.64, frame, [0, 0.37, 0], undefined, 16);
    parts.add(new TorusGeometry(0.15, 0.011, pieces(8, 4), pieces(36, 12)), frame, [0, 0.27, 0], FACE);
    for (let i = 0; i < 3; i++) parts.rod(0.007, 0.14, frame, [Math.sin(i * 2.094) * 0.08, 0.27, Math.cos(i * 2.094) * 0.08], [Math.PI / 2, i * 2.094, 0], 8);
  } else {
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + Math.PI / 4;
      const [x, z] = [Math.cos(a), Math.sin(a)];
      parts.turned([[0.0125, 0], [0.018, 0.1], [0.0145, 0.24], [0.022, 0.3], [0.0145, 0.36], [0.02, 0.66], [0.016, 0.7]], frame, [x * 0.185, 0, z * 0.185], [-z * 0.1, 0, x * 0.1]);
    }
    for (const y of [0.25, 0.47]) for (const turn of [0, 1]) for (const side of sides) {
      const r = (0.185 - (y + turn * 0.03) * 0.1) * Math.SQRT1_2;
      plank(parts, turn ? [0.018, 0.022, r * 2] : [r * 2, 0.022, 0.018], frame, turn ? [side * r, y + 0.03, 0] : [0, y, side * r]);
    }
    parts.rod(0.165, 0.025, frame, [0, 0.695, 0], undefined, 28);
  }
  parts.turned([[0, 0.7], [0.165, 0.7], [0.178, 0.712], [0.18, 0.735], [0.165, 0.757], [0.1, 0.766], [0, 0.768]], cover, [0, 0, 0]);
  for (let i = 0; i < (look === 'chrome' ? 0 : pieces(26, 12)); i++) parts.ball([0.004, 0.004, 0.004], brass(), [Math.sin(i * 0.2417) * 0.177, 0.714, Math.cos(i * 0.2417) * 0.177], undefined, 6);
  return parts.solid([0.34, 0.07, 0.34], [0, 0.733, 0]).solid([0.36, 0.7, 0.36], [0, 0.35, 0]).build();
}

/** With iron legs that have taken a few kicks, and rings on the top that won't come out. */
function pubTable(): Group {
  const parts = new Parts();
  const iron = shiny('#26282a', 0.45, 0.5, 0.5);
  const top = wood('mahogany');
  const r = 0.35;
  const round = new CylinderGeometry(r, r, 0.028, pieces(48, 14));
  const at = round.getAttribute('position');
  const uv = round.getAttribute('uv');
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) + 0.3, at.getZ(i) + 0.4);
  parts.add(round, top, [0, 0.706, 0]).add(new TorusGeometry(r - 0.003, 0.0095, pieces(8, 4), pieces(54, 16)), brass(), [0, 0.706, 0], FACE);
  const stain = dull('#3a2018', 0.5);
  for (const [x, z, size] of [[0.12, 0.08, 0.034], [-0.13, -0.05, 0.036], [0.02, -0.17, 0.033], [0.155, 0.045, 0.034]] as const) parts.add(new TorusGeometry(size, 0.0012, 4, pieces(28, 10)), stain, [x, 0.7202, z], FACE);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.3;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    parts.add(tube([[s * 0.24, 0.69, c * 0.24], [s * 0.225, 0.55, c * 0.225], [s * 0.115, 0.34, c * 0.115], [s * 0.2, 0.14, c * 0.2], [s * 0.27, 0.016, c * 0.27]], 0.0165, 30, 9), iron);
    parts.add(tube([[s * 0.2, 0.52, c * 0.2], [s * 0.13, 0.5, c * 0.13], [s * 0.14, 0.44, c * 0.14], [s * 0.175, 0.46, c * 0.175]], 0.0085, 18, 7), iron).ball([0.03, 0.016, 0.03], iron, [s * 0.275, 0.016, c * 0.275], undefined, 14);
  }
  parts.add(new TorusGeometry(0.115, 0.012, pieces(8, 4), pieces(34, 12)), iron, [0, 0.34, 0], FACE).rod(0.25, 0.012, iron, [0, 0.685, 0], undefined, 30);
  return parts.solid([0.7, 0.035, 0.36], [0, 0.7025, 0]).solid([0.36, 0.035, 0.7], [0, 0.7025, 0]).solid([0.56, 0.035, 0.56], [0, 0.7025, 0]).solid([0.3, 0.66, 0.3], [0, 0.35, 0]).solid([0.5, 0.03, 0.5], [0, 0.015, 0]).build();
}

/** What a tailor leaves the jacket on overnight. */
function dummy(look: string): Group {
  const parts = new Parts();
  const cloth = upholstery(look === 'red' ? '#8a3a34' : '#b3a384');
  const oak = wood('oak');
  const body = [[0, 0.86], [0.1, 0.865], [0.158, 0.9], [0.166, 0.96], [0.128, 1.09], [0.134, 1.15], [0.166, 1.27], [0.172, 1.34], [0.13, 1.42], [0.062, 1.45], [0.052, 1.48], [0.05, 1.52], [0, 1.522]] as const;
  const torso = new Parts();
  torso.turned(body, cloth, [0, 0, 0]);
  const shape = torso.build().children[0] as unknown as { geometry: CylinderGeometry };
  shape.geometry.scale(1, 1, 0.68);
  parts.add(inMetres(shape.geometry, 'y'), cloth);
  for (const side of sides) parts.ball([0.05, 0.062, 0.05], cloth, [side * 0.158, 1.345, 0], [0, 0, side * 0.5], 16);
  parts.ball([0.05, 0.012, 0.036], oak, [0, 1.525, 0], undefined, 18).ball([0.014, 0.018, 0.014], oak, [0, 1.542, 0], undefined, 12);
  const seam = dull('#4a3d2c', 0.9);
  for (const [r, y] of [[0.1295, 1.095], [0.167, 0.965], [0.1725, 1.33]] as const) {
    const ring = new TorusGeometry(r, 0.0016, 5, pieces(44, 14));
    ring.scale(1, 0.68, 1);
    parts.add(ring, seam, [0, y, 0], FACE);
  }
  parts.rod(0.019, 0.6, oak, [0, 0.6, 0], undefined, 14).ball([0.034, 0.022, 0.034], oak, [0, 0.33, 0], undefined, 16);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    parts.add(tube([[Math.sin(a) * 0.015, 0.34, Math.cos(a) * 0.015], [Math.sin(a) * 0.11, 0.24, Math.cos(a) * 0.11], [Math.sin(a) * 0.2, 0.025, Math.cos(a) * 0.2], [Math.sin(a) * 0.225, 0.012, Math.cos(a) * 0.225]], 0.0125, 22, 9), oak);
  }
  return parts.solid([0.36, 0.64, 0.24], [0, 1.2, 0]).solid([0.1, 0.88, 0.1], [0, 0.44, 0]).solid([0.4, 0.03, 0.36], [0, 0.015, 0]).build();
}

// A tune, and a game -------------------------------------------------------------------------------

const BOXES: Readonly<Record<string, { readonly shell: string; readonly glow: string; readonly second: string; readonly name: string; readonly wood: string }>> = {
  ruby: { shell: '#8a2c28', glow: '#ff9a3c', second: '#ffd05a', name: 'RHAPSODY', wood: 'walnut' },
  lagoon: { shell: '#2f6f72', glow: '#58d0c0', second: '#f0e08a', name: 'LAGOON', wood: 'pale' },
};
/** Full of other people's favourites. */
function jukebox(look: string, [on = 0]: State = []): Group {
  const { shell, glow, second, name, wood: grain } = BOXES[look] ?? BOXES.ruby!;
  const [w, h, d] = [0.82, 1.45, 0.52];
  const parts = new Parts();
  const case_ = wood(grain);
  const metal = chrome();
  const paint = shiny(shell, 0.25, 0, 0.8);
  const lamp = shiny(glow, 0.2, 0, 0.9);
  const lamp2 = shiny(second, 0.2, 0, 0.9);
  if (on) alight(lamp, glow, 0.95), alight(lamp2, second, 0.9);
  const arch = (half: number, tall: number, from = 0): [number, number][] => [[-half, from], [half, from], ...Array.from({ length: 19 }, (_, i) => [Math.cos((i / 18) * Math.PI) * half, -(tall - half) - Math.sin((i / 18) * Math.PI) * half] as [number, number])];
  const stood: XYZ = [Math.PI / 2, 0, 0];
  parts.add(inMetres(plate(arch(w / 2, h), d - 0.06, 0.004), 'y'), case_, [0, 0, -d / 2], stood);
  const z = d / 2 - 0.06;
  // Two tubes of light all the way round, with chrome between.
  const hoop = (half: number, top: number, from: number): XYZ[] => [[-half, from, z], [-half, (top - half + from) / 2, z], ...Array.from({ length: 13 }, (_, i) => [-Math.cos((i / 12) * Math.PI) * half, top - half + Math.sin((i / 12) * Math.PI) * half, z] as XYZ), [half, (top - half + from) / 2, z], [half, from, z]];
  parts.add(tube(hoop(w / 2 - 0.045, h - 0.045, 0.2), 0.034, 70, 12), lamp).add(tube(hoop(w / 2 - 0.118, h - 0.118, 0.2), 0.026, 70, 12), lamp2);
  for (const inset of [0.083, 0.15]) parts.add(tube(hoop(w / 2 - inset, h - inset, 0.16), 0.0085, 70, 7), metal);
  for (const side of sides) for (const y of [0.24, 0.62, 0.98]) parts.add(new RoundedBoxGeometry(0.13, 0.03, 0.09, pieces(2, 1), 0.01), metal, [side * (w / 2 - 0.085), y, z + 0.006]);
  // Behind glass, the arm and everything there is to choose from.
  const back = picture(`jukebox-${look}`, 256, 192, (ctx) => {
    const wash = ctx.createRadialGradient(128, 120, 10, 128, 100, 150);
    wash.addColorStop(0, second);
    wash.addColorStop(1, shell);
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 256, 192);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(20,16,14,.9)' : 'rgba(44,38,34,.9)';
      ctx.fillRect(18 + i * 9.2, 88, 8, 84);
    }
    say(ctx, name, 128, 44, 42, '#fff4d6', SERIF, 220);
  });
  const inside = printed(back, 0.5);
  if (on) {
    inside.emissive.set('#ffffff');
    inside.emissiveMap = inside.map;
    inside.emissiveIntensity = 0.55;
  }
  parts.add(new PlaneGeometry(0.5, 0.38), inside, [0, 1.06, z + 0.008]);
  const disc = shiny('#161414', 0.25, 0, 0.8);
  parts.rod(0.088, 0.003, disc, [0.02, 0.985, z + 0.035], [0.5, 0, 0], 32).rod(0.03, 0.004, lamp2, [0.02, 0.9855, z + 0.036], [0.5, 0, 0], 20);
  parts.add(tube([[0.17, 0.94, z + 0.03], [0.16, 1.02, z + 0.045], [0.09, 1.02, z + 0.05]], 0.0042, 14, 7), metal);
  const list = picture('jukebox-list', 384, 128, (ctx) => {
    ctx.fillStyle = '#e9dfc2';
    ctx.fillRect(0, 0, 384, 128);
    const rng = makeRng(56);
    const names = ['GOOLE NIGHTS', 'MY OTHER VAN', 'RAIN AGAIN', 'DON’T, MARIE', 'TEN PAST TWO', 'BIG COAT', 'HARBOUR ROAD', 'SHE SOLD IT', 'NOT YOU, KEN', 'SLOW PUNCTURE', 'LAST BUS', 'WET SAND', 'EVERY MONDAY', 'LOOSE CHANGE', 'OH, GERALD', 'BLUE GATE', 'HALF A POUND', 'THE LONG WEIR'];
    for (let i = 0; i < 18; i++) {
      const [x, y] = [4 + (i % 3) * 127, 4 + Math.floor(i / 3) * 20.5];
      ctx.fillStyle = i % 2 ? '#f6eed6' : '#f1e5c4';
      ctx.fillRect(x, y, 122, 18);
      ctx.fillStyle = '#a8342a';
      ctx.fillRect(x, y + 8, 122, 1.4);
      ctx.textAlign = 'left', ctx.fillStyle = '#2b2520', ctx.font = 'bold 7.5px Helvetica, Arial, sans-serif', ctx.textBaseline = 'middle';
      ctx.fillText(`${'ABCDEF'[i % 6]}${1 + Math.floor(rng() * 9)}  ${names[i]}`, x + 4, y + 4.6, 114), ctx.fillText(names[(i + 7) % 18]!, x + 18, y + 14, 100);
    }
  });
  const shelf = printed(list, 0.45);
  if (on) shelf.emissive.set('#ffffff'), (shelf.emissiveMap = shelf.map), (shelf.emissiveIntensity = 0.35);
  parts.add(new RoundedBoxGeometry(0.56, 0.05, 0.16, pieces(2, 1), 0.012), metal, [0, 0.79, z + 0.045]);
  parts.add(new PlaneGeometry(0.5, 0.15), shelf, [0, 0.835, z + 0.05], [-0.95, 0, 0]).box([0.53, 0.008, 0.16], metal, [0, 0.829, z + 0.046], [0.62, 0, 0]);
  for (let i = 0; i < 12; i++) parts.add(new RoundedBoxGeometry(0.028, 0.016, 0.014, pieces(2, 1), 0.004), i < 6 ? lamp2 : paint, [-0.2 + i * 0.0365, 0.79, z + 0.127]);
  // And the speaker, under a grille.
  parts.add(new RoundedBoxGeometry(0.53, 0.5, 0.03, pieces(3, 1), 0.012), paint, [0, 0.47, z + 0.004]);
  const weave = dull('#6b5636', 0.95);
  parts.add(new CylinderGeometry(0.2, 0.2, 0.012, pieces(40, 14)), weave, [0, 0.47, z + 0.022], FACE).add(new TorusGeometry(0.2, 0.012, pieces(8, 4), pieces(44, 14)), metal, [0, 0.47, z + 0.024]);
  for (let i = -2; i <= 2; i++) parts.box([0.008, Math.sqrt(0.04 - (i * 0.066) ** 2) * 2, 0.008], metal, [i * 0.066, 0.47, z + 0.032]);
  for (const side of sides) parts.add(new RoundedBoxGeometry(0.13, 0.14, d - 0.04, pieces(2, 1), 0.02), paint, [side * (w / 2 - 0.07), 0.08, 0.0]);
  parts.box([w - 0.2, 0.05, 0.02], metal, [0, 0.06, z + 0.004]);
  return parts.solid([w, 1.04, d - 0.05], [0, 0.52, -0.02]).solid([0.62, 0.4, d - 0.06], [0, 1.25, -0.03]).solid([0.56, 0.1, 0.14], [0, 0.8, z + 0.05]).build();
}

type Table = { readonly name: string; readonly body: string; readonly trim: string; readonly glow: string; readonly art: (ctx: Ctx, wide: number, tall: number) => void };
const TABLES: Readonly<Record<string, Table>> = {
  gullrock: {
    name: 'GULL ROCK', body: '#24506a', trim: '#e0a83c', glow: '#ffe0a0',
    art: (ctx, wide, tall) => {
      const sky = ctx.createLinearGradient(0, 0, 0, tall);
      sky.addColorStop(0, '#d9713c'), sky.addColorStop(0.55, '#f0c878'), sky.addColorStop(0.56, '#2a6078'), sky.addColorStop(1, '#173a4e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, wide, tall);
      ctx.fillStyle = '#4a3a3c';
      ctx.beginPath(), ctx.moveTo(wide * 0.52, tall * 0.7), ctx.lineTo(wide * 0.6, tall * 0.46), ctx.lineTo(wide * 0.74, tall * 0.4), ctx.lineTo(wide * 0.9, tall * 0.56), ctx.lineTo(wide, tall * 0.72), ctx.fill();
      ctx.fillStyle = '#efe6d2', ctx.fillRect(wide * 0.69, tall * 0.14, wide * 0.05, tall * 0.28);
      ctx.fillStyle = '#b0352b', ctx.fillRect(wide * 0.69, tall * 0.2, wide * 0.05, tall * 0.06), ctx.fillRect(wide * 0.69, tall * 0.32, wide * 0.05, tall * 0.05);
      ctx.fillStyle = 'rgba(255,240,180,.55)';
      ctx.beginPath(), ctx.moveTo(wide * 0.69, tall * 0.16), ctx.lineTo(0, tall * 0.02), ctx.lineTo(0, tall * 0.3), ctx.fill();
      // One big gull, in the way of everything.
      const s = Math.min(wide, tall) / 100;
      ctx.save();
      ctx.translate(wide * 0.27, tall * 0.56), ctx.scale(s, s);
      ctx.fillStyle = '#f6f1e2';
      ctx.beginPath(), ctx.ellipse(0, 0, 27, 15, -0.2, 0, 7), ctx.fill(), ctx.beginPath(), ctx.arc(26, -14, 10, 0, 7), ctx.fill();
      ctx.fillStyle = '#a3aeb2';
      ctx.beginPath(), ctx.moveTo(-6, -6), ctx.lineTo(-40, -42), ctx.lineTo(14, -12), ctx.fill();
      ctx.fillStyle = '#f0962c';
      ctx.beginPath(), ctx.moveTo(34, -18), ctx.lineTo(56, -10), ctx.lineTo(34, -8), ctx.fill();
      ctx.fillStyle = '#1c2024', ctx.beginPath(), ctx.arc(29, -17, 2.4, 0, 7), ctx.fill();
      ctx.restore();
    },
  },
  nightschool: {
    name: 'NIGHT SCHOOL', body: '#3c2a52', trim: '#6fb04a', glow: '#c8f0a0',
    art: (ctx, wide, tall) => {
      const sky = ctx.createLinearGradient(0, 0, 0, tall);
      sky.addColorStop(0, '#1c1430'), sky.addColorStop(1, '#5a3a78');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, wide, tall);
      ctx.fillStyle = '#e8e0b0', ctx.beginPath(), ctx.arc(wide * 0.8, tall * 0.26, tall * 0.15, 0, 7), ctx.fill();
      ctx.fillStyle = '#120c20';
      ctx.fillRect(wide * 0.12, tall * 0.4, wide * 0.6, tall * 0.42), ctx.fillRect(wide * 0.36, tall * 0.2, wide * 0.12, tall * 0.3);
      ctx.beginPath(), ctx.moveTo(wide * 0.33, tall * 0.22), ctx.lineTo(wide * 0.42, tall * 0.03), ctx.lineTo(wide * 0.51, tall * 0.22), ctx.fill();
      ctx.fillStyle = '#a8e06a';
      for (let i = 0; i < 6; i++) ctx.fillRect(wide * (0.16 + i * 0.095), tall * 0.5, wide * 0.045, tall * 0.1);
      const s = Math.min(wide, tall) / 100;
      for (const [x, y, k] of [[0.2, 0.84, 1], [0.5, 0.88, 1.15], [0.8, 0.82, 0.95]] as const) {
        ctx.save(), ctx.translate(wide * x, tall * y), ctx.scale(s * k, s * k);
        ctx.fillStyle = '#dfe6dc', ctx.beginPath(), ctx.arc(0, -16, 15, Math.PI, 0), ctx.lineTo(15, 18), ctx.lineTo(8, 11), ctx.lineTo(0, 18), ctx.lineTo(-8, 11), ctx.lineTo(-15, 18), ctx.fill();
        ctx.fillStyle = '#1c1430';
        for (const side of sides) ctx.beginPath(), ctx.ellipse(side * 5.5, -16, 2.8, 4.4, 0, 0, 7), ctx.fill();
        ctx.fillStyle = '#26262a', ctx.fillRect(-13, -33, 26, 4), ctx.fillRect(-7, -37, 14, 5);
        ctx.restore();
      }
    },
  },
};
/** Looking up the table from the front: the glass slopes away, and the box at the back stands up. `near` is how much closer to you what moves is, to be clear of the box. */
export const PINBALL = { wide: 0.66, long: 1.34, front: 0.86, slope: 0.1, glass: [0.51, 1.02], near: 0.045 } as const;
function pinball(look: string, [on = 0]: State = []): Group {
  const { name, body, trim, glow, art } = TABLES[look] ?? TABLES.gullrock!;
  const { wide, long, front, slope, glass, near } = PINBALL;
  const parts = new Parts();
  const metal = chrome();
  const shell = shiny(body, 0.4, 0, 0.5);
  const edge = shiny(trim, 0.35, 0, 0.6);
  const zf = long / 2;
  const rise = (z: number) => front + (zf - z) * Math.tan(slope);
  // The sides are deeper at the back than the front.
  const flank: [number, number][] = [[-zf, -rise(-zf)], [zf, -rise(zf)], [zf, -(front - 0.2)], [-zf, -(front - 0.2)]];
  const side_ = picture(`pinball-side-${look}`, 256, 96, (ctx) => {
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 256, 96);
    ctx.globalAlpha = 0.85;
    art(ctx, 256, 96);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = trim;
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 250, 90);
  });
  for (const side of sides) {
    parts.add(plate(flank, 0.022, 0), shell, [side * (wide / 2 - 0.011) + 0.011, 0, 0], [Math.PI / 2, 0, Math.PI / 2] as XYZ);
    const decal = new BoxGeometry(0.0006, 0.19, long - 0.06);
    parts.add(decal, printed(side_, 0.45), [side * (wide / 2 + 0.0008), front - 0.075 + 0.02, 0]);
    parts.box([0.034, 0.012, Math.hypot(long, long * Math.tan(slope))], metal, [side * (wide / 2 - 0.012), rise(0) + 0.005, 0], [slope, 0, 0]);
    for (const z of [-zf + 0.07, zf - 0.07]) {
      const tall = front - 0.16;
      parts.box([0.042, tall, 0.042], metal, [side * (wide / 2 - 0.012), tall / 2 + 0.02, z]).rod(0.022, 0.02, dull('#26262a', 0.7), [side * (wide / 2 - 0.012), 0.01, z], undefined, 12);
    }
    // One button each, and the left one's worn.
    parts.rod(0.013, 0.014, side < 0 ? edge : shiny('#b0352b', 0.3, 0, 0.6), [side * (wide / 2 + 0.008), front - 0.045, zf - 0.11], [0, 0, Math.PI / 2], 14);
  }
  parts.box([wide, 0.2, 0.024], shell, [0, front - 0.1, zf - 0.012]).box([wide - 0.02, 0.03, 0.05], metal, [0, front + 0.002, zf - 0.02], [slope, 0, 0]).box([wide, 0.3, 0.024], shell, [0, rise(-zf) - 0.15, -zf + 0.012]).box([wide - 0.04, 0.01, long - 0.04], shell, [0, front - 0.19, 0]);
  parts.add(new RoundedBoxGeometry(0.24, 0.13, 0.008, pieces(2, 1), 0.006), metal, [0, front - 0.11, zf + 0.003]);
  for (const x of [-0.05, 0.05]) parts.box([0.036, 0.05, 0.004], dull('#1f1f22', 0.5), [x, front - 0.1, zf + 0.0085]).box([0.005, 0.022, 0.002], edge, [x, front - 0.1, zf + 0.0112]);
  parts.rod(0.006, 0.07, metal, [wide / 2 - 0.07, front - 0.06, zf + 0.03], FACE, 10).ball([0.0165, 0.0165, 0.013], shiny('#1b1a1c', 0.2, 0, 0.8), [wide / 2 - 0.07, front - 0.06, zf + 0.07], undefined, 14);
  parts.rod(0.011, 0.01, edge, [-wide / 2 + 0.1, front - 0.06, zf + 0.004], FACE, 14);
  // The table, down under the glass.
  const field = picture(`pinball-field-${look}`, 128, 256, (ctx) => {
    ctx.fillStyle = '#16181f';
    ctx.fillRect(0, 0, 128, 256);
    ctx.globalAlpha = 0.45;
    ctx.save(), ctx.translate(0, 60), art(ctx, 128, 120), ctx.restore();
    ctx.globalAlpha = 1;
  });
  const tip: XYZ = [-Math.PI / 2 + slope, 0, 0];
  parts.add(new PlaneGeometry(wide - 0.05, long - 0.06), printed(field, 0.35), [0, rise(0) - 0.012, 0], tip);
  const black = shiny('#15151a', 0.15, 0.1, 0.9);
  for (const side of sides) parts.box([(wide - 0.05 - glass[0]) / 2, 0.006, long - 0.06], black, [side * (glass[0] / 2 + (wide - 0.05 - glass[0]) / 4), rise(0) - 0.008, 0], [slope, 0, 0]);
  for (const side of sides) {
    const deep = (long - 0.06 - glass[1]) / 2 - side * near;
    const z = near + side * (glass[1] / 2 + deep / 2);
    parts.box([wide - 0.05, 0.006, deep], black, [0, rise(z) - 0.008, z], [slope, 0, 0]);
  }
  const card = picture(`pinball-card-${look}`, 128, 40, (ctx) => {
    ctx.fillStyle = '#efe6cc';
    ctx.fillRect(0, 0, 128, 40);
    say(ctx, '3 BALLS. NO TILTING.', 64, 13, 11, '#2a2420', 'Helvetica, Arial, sans-serif', 118), say(ctx, 'NO REFUNDS.', 64, 29, 11, '#a8342a', 'Helvetica, Arial, sans-serif');
  });
  parts.add(new PlaneGeometry(0.15, 0.046), printed(card, 0.5), [-0.15, rise(zf - 0.073) - 0.0035, zf - 0.073], tip);
  // And the box with the name on.
  const y = rise(-zf) + 0.02;
  const tall = 0.62;
  const zb = -zf + 0.13;
  parts.add(new RoundedBoxGeometry(wide + 0.06, tall, 0.2, pieces(2, 1), 0.012), shell, [0, y + tall / 2, zb]);
  const glassArt = picture(`pinball-back-${look}`, 384, 320, (ctx) => {
    art(ctx, 384, 320);
    ctx.fillStyle = 'rgba(12,10,20,.72)';
    ctx.fillRect(0, 262, 384, 58);
    for (const x of [34, 152, 270]) {
      ctx.fillStyle = '#0c0a10', ctx.fillRect(x, 272, 82, 36);
      say(ctx, x === 34 ? '4 210' : x === 152 ? '87 650' : '0', x + 41, 291, 21, '#e8803c', 'Courier New, monospace', 76);
    }
    ctx.shadowColor = '#000', ctx.shadowBlur = 10;
    say(ctx, name, 192, 52, 62, '#fff2cc', SERIF, 350);
    ctx.shadowBlur = 0;
  });
  const lit = printed(glassArt, 0.3);
  if (on) {
    lit.emissive.set(glow);
    lit.emissiveMap = lit.map;
    lit.emissiveIntensity = 0.75;
  }
  parts.add(new PlaneGeometry(wide - 0.02, tall - 0.08), lit, [0, y + tall / 2, zb + 0.1006]);
  for (const side of sides) parts.box([0.02, tall - 0.04, 0.012], metal, [side * (wide / 2 + 0.002), y + tall / 2, zb + 0.102]);
  for (const at of [0.03, tall - 0.03]) parts.box([wide + 0.02, 0.02, 0.012], metal, [0, y + at, zb + 0.102]);
  return parts.hull([[-wide / 2, front - 0.2, zf], [wide / 2, front - 0.2, zf], [-wide / 2, front, zf], [wide / 2, front, zf], [-wide / 2, front - 0.2, -zf], [wide / 2, front - 0.2, -zf], [-wide / 2, rise(-zf), -zf], [wide / 2, rise(-zf), -zf]])
    .solid([wide + 0.06, tall, 0.2], [0, y + tall / 2, zb]).solid([wide, front - 0.2, 0.06], [0, (front - 0.2) / 2, zf - 0.07]).solid([wide, front - 0.2, 0.06], [0, (front - 0.2) / 2, -zf + 0.07]).build();
}

/** What it says outside, on its own two feet. Nobody's coming in. */
function aBoard(look: string): Group {
  const parts = new Parts();
  const frame = wood('pine');
  const board = picture(`a-board-${look}`, 192, 288, (ctx) => {
    ctx.fillStyle = '#23282a';
    ctx.fillRect(0, 0, 192, 288);
    const rng = makeRng(14);
    for (let i = 0; i < 40; i++) ctx.fillStyle = `rgba(220,222,214,${rng() * 0.05})`, ctx.beginPath(), ctx.ellipse(rng() * 192, rng() * 288, 20 + rng() * 40, 6 + rng() * 14, rng() * 3, 0, 7), ctx.fill();
    const chalk = ['#efece0', '#f0c95a', '#e88a8a', '#9fd0c0'];
    const lines = ({ pie: ['TODAY', 'Pie', 'Pie & chips', 'Chips', 'No pie'], quiz: ['QUIZ', 'NIGHT', 'Weds 8pm', 'No phones', 'No Alan'], soup: ['SOUP', 'of the day:', 'yesterday’s', 'soup', '£1'] } as const)[look as 'pie'] ?? ['CLOSED'];
    lines.forEach((words, i) => {
      ctx.save(), ctx.translate(96, 46 + i * 52), ctx.rotate((rng() - 0.5) * 0.07);
      ctx.font = `bold ${i ? 29 : 42}px "Chalkboard SE", "Comic Sans MS", cursive`, ctx.textAlign = 'center', ctx.textBaseline = 'middle', ctx.fillStyle = chalk[i ? i % 4 : 1]!;
      ctx.fillText(words, 0, 0, 168), ctx.restore();
    });
  });
  for (const side of sides) {
    const at = (x: number, y: number, out = 0): XYZ => [x * side, 0.44 + y * Math.cos(0.2), side * (0.1 - y * Math.sin(0.2)) + side * out];
    const turned: XYZ = [side * -0.2, 0, 0];
    parts.box([0.5, 0.74, 0.01], dull('#23282a', 0.9), at(0, 0.03), turned);
    for (const x of [-0.25, 0.25]) plank(parts, [0.04, 0.9, 0.024], frame, at(x, 0), turned);
    for (const y of [-0.32, 0.43]) plank(parts, [0.54, 0.045, 0.026], frame, at(0, y), turned);
    const face = new PlaneGeometry(0.46, 0.69);
    if (side < 0) face.rotateY(Math.PI);
    parts.add(face, printed(board, 0.95), at(0, 0.055, 0.0068), turned);
  }
  return parts.hull([[-0.28, 0, 0.2], [0.28, 0, 0.2], [-0.28, 0, -0.2], [0.28, 0, -0.2], [-0.28, 0.88, 0.03], [0.28, 0.88, 0.03], [-0.28, 0.88, -0.03], [0.28, 0.88, -0.03]]).build();
}
export const FITTING_MODELS = { shopShelves, counter, barStool, pubTable, dummy, jukebox, pinball, aBoard };
