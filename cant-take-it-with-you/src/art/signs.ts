/** Things for the wall that used to be somewhere else: outside a garage, over a counter, or on a car. Lying down, seen from above; they hang with the far edge up. Metres. */
import { BufferAttribute, CircleGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { alight, dull, Parts, pieces, shiny, type State, strut, tube, type XYZ } from './build';
import { burst, disc, fill, LOUD, SANS, say, SERIF, star, stroke } from './draw';
import { picture } from './ornaments';
import type { Ctx } from './paint';

type Flat = readonly [x: number, z: number];
/** A length of glass, bent into something. Across is from -27 to 27, and up is -21, in centimetres. */
type Bend = { readonly colour: string; readonly at: readonly Flat[]; readonly closed?: boolean };
const ring = (x: number, z: number, rx: number, rz: number, turn = 0, from = 0, to = 1, n = 22): Flat[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (from + ((to - from) * i) / (to - from >= 1 ? n : n - 1)) * Math.PI * 2;
    const [p, q] = [Math.cos(a) * rx, Math.sin(a) * rz];
    return [x + p * Math.cos(turn) - q * Math.sin(turn), z + p * Math.sin(turn) + q * Math.cos(turn)] as const;
  });
/** A corner, with its points doubled up so the glass goes round it tightly. */
const sharp = (points: readonly Flat[]): Flat[] =>
  points.flatMap((each, i) => {
    const [before, after] = [points[i - 1], points[i + 1]];
    const nudge = (to: Flat): Flat => { const far = Math.hypot(to[0] - each[0], to[1] - each[1]); return [each[0] + ((to[0] - each[0]) / far) * 0.55, each[1] + ((to[1] - each[1]) / far) * 0.55]; };
    return [...(before ? [nudge(before)] : []), ...(before && after ? [] : [each]), ...(after ? [nudge(after)] : [])];
  });

const RED = '#ff4a3c';
const NEON: Readonly<Record<string, readonly Bend[]>> = {
  open: [
    { colour: '#4a9aff', at: ring(0, 0, 24.5, 17.5, 0, 0, 1, 40), closed: true },
    { colour: RED, at: ring(-14.5, 0, 3.6, 6.2), closed: true },
    { colour: RED, at: sharp([[-7.8, 6.4], [-7.8, -6.2], [-4.2, -6.2], [-1.9, -3.1], [-4.2, 0], [-7.4, 0]]) },
    { colour: RED, at: sharp([[6.2, -6.2], [1, -6.2], [1, 6.2], [6.2, 6.2]]) },
    { colour: RED, at: [[1.4, 0], [5.2, 0]] },
    { colour: RED, at: sharp([[9.4, 6.4], [9.4, -6.2], [16.6, 6.2], [16.6, -6.4]]) },
  ],
  cactus: [
    { colour: '#4cf07a', at: [[-3.6, 9], [-3.6, 5], [-8.6, 4.4], [-12, 1], [-12, -5.4], [-10, -7], [-8.2, -5.4], [-8, -0.6], [-5.4, 0.8], [-3.6, 0], [-3.6, -12], [-1.9, -16.4], [1.9, -16.4], [3.6, -12], [3.6, -4.6], [5.4, -4], [8, -5.2], [8.2, -10], [10, -11.6], [12, -10], [12, -3.6], [8.6, -0.2], [3.6, 0.4], [3.6, 9]] },
    { colour: '#4cf07a', at: [[0, 6.5], [0, -11]] },
    { colour: '#ffa03c', at: sharp([[-7.4, 10.6], [7.4, 10.6], [5, 18], [-5, 18], [-7.4, 10.8]]) },
    { colour: '#ff6ab0', at: ring(9.9, -14, 1.9, 1.7), closed: true },
    { colour: '#ff6ab0', at: ring(0.3, -18.4, 2, 1.5), closed: true },
  ],
  flamingo: [
    { colour: '#ff5fa8', at: [[-11.4, -11.6], [-8.6, -13.4], [-7, -16.6], [-3.4, -17.6], [-0.9, -14.8], [-2.6, -10.6], [-6, -6.4], [-6.2, -2], [-2, 1.4], [6, 1.8], [13, -2.4], [15.4, -5.4], [9, -5.6], [2, -6.4], [-2.6, -4.2], [-4, -1.4]] },
    { colour: '#ffb03c', at: [[-11.8, -11.2], [-13.6, -8.8], [-12.2, -7.4]] },
    { colour: '#ffb03c', at: [[1.4, 3], [0.6, 10], [1.2, 18.4], [-2.6, 18.8]] },
    { colour: '#ffb03c', at: sharp([[4.6, 3], [9, 9.4], [2.6, 11]]) },
    { colour: '#48c8e8', at: [[-16, 18.9], [-12, 17.4], [-8.4, 18.9], [-5.6, 17.9]] },
    { colour: '#48c8e8', at: [[5, 18], [9, 19], [13, 17.5], [17, 19]] },
  ],
  planet: [
    { colour: '#7a7cff', at: ring(0, 0, 10.6, 10.6, 0, 0.07, 0.43, 16) },
    { colour: '#7a7cff', at: ring(0, 0, 10.6, 10.6, 0, 0.55, 0.96, 18) },
    { colour: '#ff9a4a', at: ring(0, 0, 21, 5.4, -0.34, -0.43, 0.43, 34) },
    { colour: '#7a7cff', at: [[-7.6, -3.4], [-2, -3], [4.8, -5.6]] },
    { colour: '#ffe27a', at: sharp([[17.4, 10.4], [18.4, 13], [21, 14], [18.4, 15], [17.4, 17.6], [16.4, 15], [13.8, 14], [16.4, 13], [17.4, 10.5]]) },
    { colour: '#ffe27a', at: ring(-19, -13.6, 1.5, 1.5), closed: true },
  ],
  pies: [
    { colour: RED, at: [[-20, -17.6], [-20, -7.4]] }, { colour: RED, at: [[-13.6, -17.6], [-13.6, -7.4]] }, { colour: RED, at: [[-19.6, -12.5], [-14, -12.5]] },
    { colour: RED, at: ring(0, -12.5, 4.4, 5), closed: true },
    { colour: RED, at: [[12.6, -17.4], [21, -17.4]] }, { colour: RED, at: [[16.8, -17], [16.8, -7.4]] },
    { colour: '#ffb04a', at: [[-15, 8], [-13, 3.4], [-6, 0.6], [0, 0], [6, 0.6], [13, 3.4], [15, 8]] },
    { colour: '#ffb04a', at: sharp([[-16.4, 8.4], [16.4, 8.4], [12.6, 17.4], [-12.6, 17.4], [-16.2, 8.6]]) },
    { colour: '#ffb04a', at: [[-3, 3.6], [0, 5.2], [3, 3.6]] },
    { colour: '#8ad8ff', at: [[-6, -1.4], [-7.4, -3], [-5.4, -4.6]] }, { colour: '#8ad8ff', at: [[6, -1.4], [4.6, -3], [6.6, -4.6]] },
  ],
  moth: [
    { colour: '#7fe0f0', at: [[-1.4, -6.4], [-6, -13], [-14, -16.6], [-21.4, -15], [-20.6, -7.4], [-14, -1], [-2, 0.4]] },
    { colour: '#7fe0f0', at: [[1.4, -6.4], [6, -13], [14, -16.6], [21.4, -15], [20.6, -7.4], [14, -1], [2, 0.4]] },
    { colour: '#7fe0f0', at: [[-2, 1.6], [-10, 1.8], [-14.4, 7], [-12, 14.6], [-6.4, 13.4], [-2, 6]] },
    { colour: '#7fe0f0', at: [[2, 1.6], [10, 1.8], [14.4, 7], [12, 14.6], [6.4, 13.4], [2, 6]] },
    { colour: '#ffdf8a', at: ring(0, 0.6, 1.5, 9), closed: true },
    { colour: '#ffdf8a', at: [[-0.8, -9.4], [-3.4, -13.6], [-7.2, -18.6]] }, { colour: '#ffdf8a', at: [[0.8, -9.4], [3.4, -13.6], [7.2, -18.6]] },
    { colour: '#ff8ac0', at: ring(-13.6, -8.8, 2.7, 2.3), closed: true }, { colour: '#ff8ac0', at: ring(13.6, -8.8, 2.7, 2.3), closed: true },
  ],
  arrow: [
    { colour: '#ffd75a', at: sharp([[-22, -14], [4, -14], [9, -13], [13, -9], [14, -3], [14, 4], [20, 4], [9, 16.6], [-2, 4], [4, 4], [4, -2], [2.4, -4], [-22, -4], [-22, -13.8]]) },
    { colour: RED, at: sharp([[-18.6, -9], [2, -9], [6.6, -7.6], [9, -3], [9, 10]]) },
  ],
};
/** Glass tube on a black board. Off, it's milky, and you can only just see what it says. */
function neonSign(look: string, [on = 0]: State = []): Group {
  const bends = NEON[look] ?? NEON.open!;
  const parts = new Parts();
  const board = on
    ? alight(new Standard({ roughness: 0.4, color: '#17171a' }), '#ffffff', 0.75)
    : shiny('#17171a', 0.35, 0, 0.5);
  if (on) {
    board.emissiveMap = picture(`neon-${look}`, 270, 210, (ctx) => {
      ctx.fillStyle = '#000', ctx.fillRect(0, 0, 270, 210);
      ctx.globalCompositeOperation = 'lighter';
      for (const [wide, share] of [[46, 0.045], [32, 0.06], [20, 0.1], [10, 0.2]] as const) {
        ctx.globalAlpha = share;
        for (const { colour, at, closed } of bends) stroke(ctx, colour, wide, (closed ? [...at, at[0]!] : at).map(([x, z]) => [135 + x * 5, 105 + z * 5] as const));
      }
      ctx.globalAlpha = 1, (ctx.globalCompositeOperation = 'source-over');
    });
    board.map = null;
  }
  parts.add(new RoundedBoxGeometry(0.54, 0.01, 0.42, pieces(2, 1), 0.004), dull('#17171a', 0.6), [0, 0.005, 0]).add(new PlaneGeometry(0.532, 0.412), board, [0, 0.0103, 0], [-Math.PI / 2, 0, 0]);
  const metal = shiny('#8c8c88', 0.35, 0.8, 0.8);
  for (const x of [-0.245, 0.245]) for (const z of [-0.185, 0.185]) parts.rod(0.007, 0.004, metal, [x, 0.012, z], undefined, 12);
  const glass = new Map<string, Standard>();
  for (const { colour, at, closed } of bends) {
    let made = glass.get(colour);
    if (!made) glass.set(colour, (made = on ? alight(new Standard({ color: '#ffffff', roughness: 0.3 }), colour, 1.15) : tinted(colour)));
    const line: XYZ[] = at.map(([x, z]) => [x / 100, 0.034, z / 100]);
    parts.add(tube(line, 0.0042, Math.max(at.length * 3, 12), 8, closed), made);
    // It's held off the board on little posts, with the ends taped black.
    if (!closed) for (const [end, next] of [[line[0]!, line[1]!], [line.at(-1)!, line.at(-2)!]] as const) parts.add(strut([end[0], 0.01, end[2]], end, 0.0044, 7), dull('#101012', 0.8)).add(strut(end, [end[0] + (next[0] - end[0]) * 0.3, 0.034, end[2] + (next[2] - end[2]) * 0.3], 0.0049, 7), dull('#101012', 0.8));
    else parts.add(strut([line[0]![0], 0.01, line[0]![2]], [line[0]![0], 0.031, line[0]![2]], 0.003, 6), dull('#101012', 0.8));
  }
  return parts.solid([0.54, 0.04, 0.42], [0, 0.02, 0]).build();
}
/** Unlit glass is mostly white, with a bit of whatever it's going to be. */
const tinted = (colour: string) => { const made = shiny('#d8d6ce', 0.18, 0, 0.7); made.color.lerp(made.color.clone().set(colour), 0.28); return made; };

function numberPlate(look: string): Group {
  const parts = new Parts();
  const back = ['B16VAN', 'P13SHP', 'OLD60S'].includes(look);
  const old = look === 'OLD60S';
  const ground = old ? '#1c1c1e' : back ? '#e0b52c' : '#e4e1d6';
  const ink = old ? '#d4d2ca' : '#1a1a1c';
  const face = picture(`number-plate-${look}`, 416, 90, (ctx) => {
    ctx.fillStyle = ground, ctx.fillRect(0, 0, 416, 90);
    ctx.strokeStyle = ink, (ctx.lineWidth = 3), ctx.strokeRect(5, 5, 406, 80);
    say(ctx, `${look.slice(0, old ? 3 : look === 'B16VAN' || look === 'P13SHP' || look === 'N0T80T' ? 3 : 2)} ${look.slice(old || look === 'B16VAN' || look === 'P13SHP' || look === 'N0T80T' ? 3 : 2)}`, 208, 46, 76, ink, { font: SANS, wide: 372 });
    say(ctx, { K3VIN: 'Wren Road Motors', B16VAN: 'Dunnock Commercials', L8AG4N: 'Wren Road Motors', P13SHP: 'Crust & Sons', N0T80T: 'Heron Garage', OLD60S: '' }[look] ?? '', 208, 81, 7, ink, { font: SANS });
    // Flies, and one bend where it met something.
    for (let i = 0, rng = makeRng(look.charCodeAt(0) * 7 + look.charCodeAt(2)); i < 26; i++) disc(ctx, `rgba(60,46,30,${0.15 + rng() * 0.4})`, rng() * 416, rng() * 90, 0.8 + rng() * 2);
  });
  const sheet = new PlaneGeometry(0.514, 0.106, pieces(16, 4), 1);
  const p = sheet.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.0006 * Math.cos(p.getX(i) * 14) + 0.0022);
  sheet.computeVertexNormals();
  parts.add(new RoundedBoxGeometry(0.52, 0.005, 0.112, pieces(2, 1), 0.002), shiny(ground, 0.4, 0, 0.4), [0, 0.0025, 0]).add(sheet, Object.assign(shiny('#ffffff', 0.35, 0, 0.5), { map: face }), [0, 0.0036, 0], [-Math.PI / 2, 0, 0]);
  for (const x of [-0.2, 0.2]) parts.rod(0.005, 0.0024, shiny(old ? '#8c8c88' : '#ecead8', 0.4, 0.2, 0.5), [x, 0.0072, 0], undefined, 12);
  return parts.build();
}

/** 168 by 216. They've all been outside for sixty years. */
const ENAMEL: Readonly<Record<string, (ctx: Ctx) => void>> = {
  heron: (ctx) => {
    ctx.fillStyle = '#e6ddc2', ctx.fillRect(0, 0, 168, 216);
    ctx.fillStyle = '#1f4f5e', ctx.fillRect(0, 150, 168, 66);
    disc(ctx, '#d8702c', 84, 78, 58);
    // One leg, and every intention of staying there.
    const ink = '#16323c';
    stroke(ctx, ink, 3, [[88, 118], [88, 150]]), stroke(ctx, ink, 3, [[92, 116], [104, 124], [94, 132]]);
    fill(ctx, ink, [[56, 118], [74, 92], [98, 84], [122, 100], [138, 128], [110, 116], [88, 122]]);
    stroke(ctx, ink, 9, [[78, 96], [66, 78], [80, 62], [74, 44]]), disc(ctx, ink, 72, 42, 10, 8), fill(ctx, '#e6b93c', [[65, 39], [28, 48], [65, 48]]), stroke(ctx, ink, 3, [[78, 38], [98, 44]]), disc(ctx, '#e6ddc2', 70, 40, 2);
    say(ctx, 'HERON OIL', 84, 172, 30, '#e6ddc2', { font: SERIF, wide: 148 }), say(ctx, 'STANDS UP TO ANYTHING', 84, 196, 12, '#e6b93c', { font: SANS, wide: 122 });
  },
  tyres: (ctx) => {
    ctx.fillStyle = '#d8a824', ctx.fillRect(0, 0, 168, 216);
    disc(ctx, '#1c1c1e', 84, 112, 62), disc(ctx, '#d8a824', 84, 112, 37);
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; stroke(ctx, '#d8a824', 2, [[84 + Math.cos(a) * 52, 112 + Math.sin(a) * 52], [84 + Math.cos(a + 0.08) * 62, 112 + Math.sin(a + 0.08) * 62]]); }
    // A plover, sat in the middle of it as if it were a nest.
    disc(ctx, '#8a6a44', 84, 122, 25, 15), disc(ctx, '#efe8d4', 82, 129, 20, 9), disc(ctx, '#8a6a44', 64, 108, 10, 9), fill(ctx, '#1c1c1e', [[56, 106], [44, 110], [56, 111]]), stroke(ctx, '#1c1c1e', 4, [[58, 100], [70, 102]]), stroke(ctx, '#1c1c1e', 4, [[62, 118], [72, 118]]), disc(ctx, '#1c1c1e', 62, 106, 2);
    say(ctx, 'PLOVER', 84, 29, 36, '#1c1c1e', { font: SERIF, wide: 118 }), say(ctx, 'TYRES', 84, 192, 32, '#a8281f', { font: LOUD });
  },
  sparks: (ctx) => {
    ctx.fillStyle = '#16345e', ctx.fillRect(0, 0, 168, 216);
    burst(ctx, 84, 108, 74, 13, '#e8c23a', '#16345e');
    ctx.save(), ctx.translate(84, 110), ctx.rotate(0.35);
    ctx.fillStyle = '#efe9da', ctx.fillRect(-13, -52, 26, 52), ctx.fillRect(-9, -62, 18, 12);
    for (const y of [-40, -28, -16]) ctx.fillStyle = '#a8a294', ctx.fillRect(-13, y, 26, 3);
    ctx.fillStyle = '#8c8e90', ctx.fillRect(-20, 0, 40, 16), ctx.fillRect(-12, 16, 24, 26);
    for (const y of [20, 27, 34]) stroke(ctx, '#55585a', 2, [[-12, y + 3], [12, y]]);
    stroke(ctx, '#55585a', 4, [[10, 42], [10, 54], [-3, 54]]), ctx.restore();
    star(ctx, '#fff6cc', 62, 164, 12, 7, 0.4);
    say(ctx, 'BRIGHT SPARK', 84, 24, 25, '#efe9da', { slant: true, wide: 118 }), say(ctx, 'PLUGS', 84, 196, 28, '#e8c23a', { slant: true });
  },
  teas: (ctx) => {
    ctx.fillStyle = '#9a2a24', ctx.fillRect(0, 0, 168, 216);
    ctx.strokeStyle = '#efe4c4', (ctx.lineWidth = 3), ctx.strokeRect(9, 9, 150, 198);
    say(ctx, 'TEAS', 84, 50, 54, '#efe4c4', { font: SERIF }), say(ctx, '&', 84, 88, 24, '#e0b04a', { font: SERIF, slant: true }), say(ctx, 'PETROL', 84, 124, 40, '#efe4c4', { font: SERIF, wide: 138 });
    say(ctx, 'NOT FROM THE SAME PUMP', 84, 156, 11, '#efe4c4', { font: SANS, wide: 138 });
    fill(ctx, '#efe4c4', [[40, 178], [108, 178], [108, 170], [134, 184], [108, 198], [108, 190], [40, 190]]);
  },
  danger: (ctx) => {
    ctx.fillStyle = '#e0b52c', ctx.fillRect(0, 0, 168, 216);
    ctx.strokeStyle = '#1c1c1e', (ctx.lineWidth = 5), ctx.strokeRect(7, 7, 154, 202);
    fill(ctx, '#1c1c1e', [[84, 18], [146, 124], [22, 124]]), fill(ctx, '#e0b52c', [[84, 34], [132, 116], [36, 116]]);
    // Somebody not having a good time.
    disc(ctx, '#1c1c1e', 62, 72, 6), stroke(ctx, '#1c1c1e', 7, [[66, 80], [78, 94], [70, 108]]), stroke(ctx, '#1c1c1e', 5, [[68, 82], [56, 92]]), stroke(ctx, '#1c1c1e', 5, [[78, 94], [88, 110]]), stroke(ctx, '#1c1c1e', 5, [[70, 84], [84, 82]]);
    fill(ctx, '#1c1c1e', [[106, 44], [88, 74], [98, 74], [84, 92], [112, 68], [101, 68]]);
    say(ctx, 'DANGER', 84, 146, 36, '#1c1c1e', { font: SANS, wide: 140 }), say(ctx, 'OF DEATH', 84, 174, 24, '#1c1c1e', { font: SANS, wide: 140 }), say(ctx, 'IT’S THE ELECTRICITY', 84, 196, 10, '#1c1c1e', { font: SANS, wide: 140 });
  },
  days: (ctx) => {
    ctx.fillStyle = '#e6e2d4', ctx.fillRect(0, 0, 168, 216);
    ctx.fillStyle = '#2f6b45', ctx.fillRect(0, 0, 168, 46);
    say(ctx, 'THIS SITE HAS GONE', 84, 25, 16, '#e6e2d4', { font: SANS, wide: 120 });
    ctx.fillStyle = '#1c1c1e', ctx.fillRect(44, 58, 80, 76), (ctx.fillStyle = '#f2eedd'), ctx.fillRect(49, 63, 70, 66), say(ctx, '0', 84, 98, 62, '#b02a22', { font: SANS });
    say(ctx, 'DAYS', 84, 152, 30, '#2a2a2c', { font: SANS }), say(ctx, 'WITHOUT AN ACCIDENT', 84, 178, 13, '#2a2a2c', { font: SANS, wide: 150 }), say(ctx, '(our best is 4)', 84, 199, 13, '#b02a22', { font: SERIF, slant: true });
  },
};
/** Chipped back to the rust round the holes and at the corners. */
function enamelSign(look: string): Group {
  const parts = new Parts();
  const face = picture(`enamel-${look}`, 168, 216, (ctx) => {
    (ENAMEL[look] ?? ENAMEL.heron!)(ctx);
    const rng = makeRng(look.length * 31 + look.charCodeAt(1));
    const chip = (x: number, y: number, r: number) => {
      const edge = (k: number, wobble: number) => Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; const far = r * k * (0.7 + Math.abs(Math.sin(a * 2.3 + wobble)) * 0.5); return [x + Math.cos(a) * far, y + Math.sin(a) * far] as const; });
      const wobble = rng() * 6;
      fill(ctx, '#d2ccbc', edge(1.15, wobble)), fill(ctx, '#3a241a', edge(0.95, wobble)), fill(ctx, '#7a4022', edge(0.6, wobble));
      const run = ctx.createLinearGradient(0, y, 0, y + r * 6);
      run.addColorStop(0, 'rgba(122,64,34,.35)'), run.addColorStop(1, 'rgba(122,64,34,0)');
      ctx.fillStyle = run, ctx.fillRect(x - r * 0.4, y, r * 0.8, r * 6);
    };
    for (const [x, y] of [[13, 13], [155, 13], [13, 203], [155, 203]] as const) chip(x, y, 4 + rng() * 5), disc(ctx, '#171210', x, y, 2.6);
    for (let i = 0; i < 6; i++) { const side = rng() < 0.5; chip(side ? (rng() < 0.5 ? 1 : 167) : rng() * 168, side ? rng() * 216 : rng() < 0.5 ? 1 : 215, 3 + rng() * 7); }
  });
  const sheet = new PlaneGeometry(0.416, 0.536, pieces(10, 3), pieces(10, 3));
  const p = sheet.getAttribute('position');
  // Very slightly domed, which is how you tell it's a real one.
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.0052 * (1 - (p.getX(i) / 0.208) ** 2) * (1 - (p.getY(i) / 0.268) ** 2));
  sheet.computeVertexNormals();
  parts.add(new RoundedBoxGeometry(0.42, 0.004, 0.54, 1, 0.0015), dull('#4a2c1e', 0.9), [0, 0.002, 0]).add(sheet, Object.assign(shiny('#ffffff', 0.16, 0, 0.75), { map: face }), [0, 0.0045, 0], [-Math.PI / 2, 0, 0]);
  return parts.solid([0.42, 0.01, 0.54], [0, 0.005, 0]).build();
}

function hubcap(look: string): Group {
  const parts = new Parts();
  const chrome = shiny('#b4b6b3', 0.16, 0.92, 1);
  const dark = dull('#232324', 0.8);
  const red = shiny('#a8302a', 0.3, 0, 0.6);
  const r = 0.176;
  // A dish with a rolled edge, and something in the middle of it.
  parts.turned([[0, 0.016], [0.06, 0.016], [0.118, 0.01], [0.15, 0.012], [0.166, 0.02], [0.172, 0.014], [r, 0.006], [r - 0.002, 0.001], [0, 0]], chrome, [0, 0, 0]);
  if (look === 'star') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      // A ridge along each arm, sloping off both ways.
      for (const way of [-1, 1]) parts.add(wedge([[0, 0.036, 0], [c * 0.146, 0.016, s * 0.146], [Math.cos(a + way * 0.63) * 0.058, 0.017, Math.sin(a + way * 0.63) * 0.058]], way > 0), chrome);
      parts.add(new CylinderGeometry(0.011, 0.011, 0.002, pieces(14, 7)), dark, [Math.cos(a + 0.63) * 0.112, 0.0125, Math.sin(a + 0.63) * 0.112]);
    }
    parts.turned([[0, 0.042], [0.02, 0.041], [0.027, 0.034], [0.027, 0.026]], red, [0, 0, 0]);
  } else if (look === 'spokes') {
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const b = a + (i % 2 ? 0.16 : -0.16);
      parts.add(strut([Math.cos(a) * 0.03, 0.034, Math.sin(a) * 0.03], [Math.cos(b) * 0.158, 0.019, Math.sin(b) * 0.158], 0.0017, 5), chrome);
    }
    parts.add(new CircleGeometry(0.15, pieces(36, 12)), dark, [0, 0.0165, 0], [-Math.PI / 2, 0, 0]).turned([[0, 0.042], [0.012, 0.041], [0.026, 0.035], [0.034, 0.03], [0.034, 0.018]], chrome, [0, 0, 0]);
    for (const way of [0, Math.PI]) parts.add(strut([Math.cos(way) * 0.01, 0.037, Math.sin(way) * 0.01], [Math.cos(way) * 0.056, 0.036, Math.sin(way) * 0.056], 0.0075, 8, 0.004), chrome);
  } else {
    parts.turned([[0, 0.041], [0.03, 0.04], [0.056, 0.033], [0.072, 0.022], [0.075, 0.014]], chrome, [0, 0, 0]).add(new TorusGeometry(0.096, 0.0035, 6, pieces(44, 14)), red, [0, 0.0135, 0], [Math.PI / 2, 0, 0]).add(new TorusGeometry(0.108, 0.0025, 6, pieces(44, 14)), chrome, [0, 0.0125, 0], [Math.PI / 2, 0, 0]);
    const badge = picture('hubcap-heron', 64, 64, (ctx) => { ctx.fillStyle = '#16323c', ctx.fillRect(0, 0, 64, 64), say(ctx, 'H', 32, 34, 44, '#d8d4c6', { font: SERIF }); });
    parts.add(new CircleGeometry(0.02, pieces(24, 9)), new Standard({ map: badge, roughness: 0.3 }), [0, 0.0416, 0], [-Math.PI / 2, 0, 0]);
  }
  // Kerbed, a good few times.
  for (let i = 0, rng = makeRng(look.length * 9); i < 7; i++) { const a = rng() * 6.3; parts.add(strut([Math.cos(a) * 0.168, 0.0185, Math.sin(a) * 0.168], [Math.cos(a + 0.09) * 0.168, 0.0185, Math.sin(a + 0.09) * 0.168], 0.0013, 4), dark); }
  return parts.solid([0.25, 0.03, 0.25], [0, 0.015, 0]).solid([0.34, 0.018, 0.16], [0, 0.009, 0]).solid([0.16, 0.018, 0.34], [0, 0.009, 0]).build();
}
/** A single sloping face. */
function wedge([a, b, c]: readonly [XYZ, XYZ, XYZ], over: boolean) {
  const made = new PlaneGeometry(1, 1, 1, 1).toNonIndexed();
  made.setAttribute('position', new BufferAttribute(new Float32Array(over ? [...a, ...c, ...b] : [...a, ...b, ...c]), 3));
  made.setAttribute('uv', new BufferAttribute(new Float32Array(6), 2));
  made.deleteAttribute('normal');
  made.computeVertexNormals();
  return made;
}

/** Off a junction somewhere, post and all, or as much of the post as would come. */
function trafficLight(look: string, [on = 0]: State = []): Group {
  const parts = new Parts();
  const black = shiny('#1d1e20', 0.5, 0, 0.4);
  const grey = shiny('#8c8e8c', 0.5, 0.3, 0.4);
  parts.turned([[0, 0], [0.16, 0], [0.165, 0.012], [0.16, 0.024], [0.06, 0.036], [0.05, 0.05], [0, 0.05]], grey, [0, 0, 0]).rod(0.042, 0.14, grey, [0, 0.1, 0], undefined, 22);
  // White round the edge, so that you could see it coming.
  parts.add(new RoundedBoxGeometry(0.34, 0.8, 0.012, pieces(3, 1), 0.005), black, [0, 0.57, -0.03]);
  for (const side of [-1, 1]) parts.box([0.012, 0.77, 0.002], dull('#dedad0', 0.6), [side * 0.155, 0.57, -0.0232]).box([0.322, 0.012, 0.002], dull('#dedad0', 0.6), [0, 0.57 + side * 0.385, -0.0232]);
  parts.add(new RoundedBoxGeometry(0.22, 0.72, 0.12, pieces(3, 1), 0.02), black, [0, 0.57, 0.02]);
  for (const [i, key, lit, off] of [[0, 'red', '#ff3a28', '#4a1512'], [1, 'amber', '#ffa028', '#4e3210'], [2, 'green', '#3cf09a', '#0f3a2a']] as const) {
    const y = 0.795 - i * 0.225;
    const going = !!on && key === look;
    const lens = new SphereGeometry(0.11, pieces(26, 10), pieces(6, 3), 0, Math.PI * 2, 0, 0.86);
    lens.rotateX(Math.PI / 2);
    parts.add(lens, going ? alight(shiny(lit, 0.25, 0, 0.5), lit, 1.1) : shiny(off, 0.2, 0, 0.8), [0, y, 0.015]);
    parts.add(new TorusGeometry(0.086, 0.007, 7, pieces(32, 12)), black, [0, y, 0.082]);
    // Its hood, open at the bottom.
    const hood = new CylinderGeometry(0.09, 0.09, 0.12, pieces(26, 10), 1, true, Math.PI * 0.18, Math.PI * 1.64);
    hood.rotateX(Math.PI / 2);
    const inner = new Standard({ color: '#1d1e20', roughness: 0.7, side: 2 });
    parts.add(hood, inner, [0, y, 0.138]);
  }
  parts.add(new RoundedBoxGeometry(0.1, 0.05, 0.1, 1, 0.01), black, [0, 0.19, 0]);
  return parts.solid([0.32, 0.03, 0.32], [0, 0.015, 0]).solid([0.34, 0.8, 0.05], [0, 0.57, -0.03]).solid([0.22, 0.74, 0.2], [0, 0.57, 0.1]).solid([0.1, 0.2, 0.1], [0, 0.1, 0]).build();
}

export const SIGN_MODELS = { neonSign, numberPlate, enamelSign, hubcap, trafficLight };
