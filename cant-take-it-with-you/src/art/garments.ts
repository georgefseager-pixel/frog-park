/**
 * Things to wear that are made of cloth, painted flat. Anything with sleeves has its body on the left and one sleeve on the
 * right, which both of them use, and trousers have a leg on each side. Where they start is at the top of the canvas.
 */
import type { Texture } from 'three';
import { between, makeRng, type Rng } from '../rng';
import { paint, single, speckle, type Ctx } from './paint';
import { knit, weave } from './stitches';

type Painter = (ctx: Ctx, look: string, rng: Rng) => void;
type Point = readonly [x: number, y: number];

/** How much of it is the body, and how much a sleeve. */
const BODY = 560;
const WIDE = 800;
const TALL = 640;
const MIDDLE = BODY / 2;
const SLEEVE = 568;

const area = (ctx: Ctx, colour: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};
const shape = (ctx: Ctx, colour: string, points: readonly Point[]) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
};
const line = (ctx: Ctx, colour: string, width: number, points: readonly Point[], dash: readonly number[] = []) => {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash([...dash]);
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
};
const round = (ctx: Ctx, colour: string, x: number, y: number, r: number, tall = r) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, r, tall, 0, 0, Math.PI * 2);
  ctx.fill();
};
/** Draws in a square `size` across, one unit to each side of its middle, allowing for cloth that's wider than it is tall on the canvas. */
function inSquare(ctx: Ctx, x: number, y: number, size: number, draw: () => void, squash = 1.16): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((size / 2) * squash, size / 2);
  draw();
  ctx.restore();
}
/** A seam: a groove with a row of stitches beside it. */
const seam = (ctx: Ctx, points: readonly Point[], thread = 'rgba(236,226,204,0.4)', off = 5) => {
  line(ctx, 'rgba(14,10,8,0.5)', 2.5, points);
  line(ctx, thread, 1.6, points.map(([x, y]) => [x + off, y + off * 0.4] as const), [6, 4]);
};
const button = (ctx: Ctx, x: number, y: number, r: number, colour: string, holes = true) => {
  round(ctx, 'rgba(12,8,6,0.45)', x, y + r * 0.25, r * 1.08);
  round(ctx, colour, x, y, r);
  round(ctx, 'rgba(255,255,255,0.2)', x - r * 0.25, y - r * 0.3, r * 0.45);
  if (holes) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) round(ctx, 'rgba(12,8,6,0.7)', x + dx * r * 0.28, y + dy * r * 0.28, r * 0.13);
};

// Rips --------------------------------------------------------------------------------

/** Three claws have been across it, and one down the sleeve. `under` is what you'd see through them: the inside of its back, or you. */
function rip(ctx: Ctx, rng: Rng, under: string | null): void {
  const gash = (x: number, y: number, long: number, angle: number, wide: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const steps = 15;
    const [upper, lower]: [Point[], Point[]] = [[], []];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const open = Math.sin(t ** 0.8 * Math.PI) * wide;
      upper.push([t * long, -open * between(rng, 0.62, 1.1)]);
      lower.push([t * long, open * between(rng, 0.62, 1.1)]);
    }
    const all = [...upper, ...[...lower].reverse()];
    // Its edges have curled back.
    line(ctx, 'rgba(255,244,222,0.3)', 7, upper);
    line(ctx, 'rgba(10,7,5,0.42)', 8, lower.map(([a, b]) => [a, b + 2] as const));
    shape(ctx, under ?? 'rgba(13,9,7,0.8)', all);
    ctx.save();
    ctx.beginPath();
    for (const [a, b] of all) ctx.lineTo(a, b);
    ctx.clip();
    line(ctx, 'rgba(8,5,4,0.55)', 11, upper);
    ctx.restore();
    // Loose threads.
    for (let i = 0; i < long / 7; i++) {
      const t = between(rng, 0.04, 0.96);
      const open = Math.sin(t ** 0.8 * Math.PI) * wide;
      const from = rng() < 0.5 ? -1 : 1;
      const across = rng() < 0.3 ? 2 : between(rng, 0.3, 0.9);
      ctx.strokeStyle = `rgba(${rng() < 0.5 ? '232,220,194' : '26,20,16'},${between(rng, 0.4, 0.8)})`;
      ctx.lineWidth = between(rng, 1, 2.2);
      ctx.beginPath();
      ctx.moveTo(t * long, from * open);
      ctx.quadraticCurveTo(t * long + between(rng, -12, 12), from * open * (1 - across / 2), t * long + between(rng, -14, 14), from * open * (1 - across));
      ctx.stroke();
    }
    ctx.restore();
  };
  gash(322, 176, 250, 1.98, 17);
  gash(386, 188, 300, 1.94, 24);
  gash(448, 216, 220, 1.9, 15);
  gash(SLEEVE + 74, 300, 190, 1.36, 15);
  gash(SLEEVE + 132, 330, 130, 1.42, 10);
}

// Jumpers -----------------------------------------------------------------------------

const JUMPERS: Record<string, { base: string; pattern: string; second: string; cuff: string }> = {
  fairisle: { base: '#b8a88a', pattern: '#7c3f36', second: '#3f5a5c', cuff: '#a39372' },
  navy: { base: '#323c52', pattern: '#323c52', second: '#323c52', cuff: '#2a3347' },
  mustard: { base: '#a37f3c', pattern: '#a37f3c', second: '#a37f3c', cuff: '#8f6d30' },
  green: { base: '#56674c', pattern: '#56674c', second: '#56674c', cuff: '#46553e' },
  puffins: { base: '#4a6070', pattern: '#e6e0d0', second: '#26282d', cuff: '#3b4d5a' },
  argyle: { base: '#6e3236', pattern: '#c0a35c', second: '#2f4a4c', cuff: '#5a272b' },
  cable: { base: '#cfc4a7', pattern: '#cfc4a7', second: '#cfc4a7', cuff: '#c2b696' },
  stripes: { base: '#b5573a', pattern: '#d6ab52', second: '#37605f', cuff: '#4d3a30' },
};

/** A puffin in stitches: dark back, white front, and the beak everybody knows them by. */
const PUFFIN = ['...kkk....', '..kkkkk...', '..kwwkoo..', '..kwwkroo.', '.kkwwkr...', '.kkkkk....', '.kkwwww...', 'kkkwwww...', 'kkkwwww...', '.kkkwww...', '..kkww....', '...o.o....'] as const;
const PUFFIN_COLOURS: Record<string, string> = { k: '#212329', w: '#e8e2d2', o: '#d9782f', r: '#a83a2c' };

function jumper(ctx: Ctx, look: string, rng: Rng): void {
  const { base, pattern, second, cuff } = JUMPERS[look] ?? JUMPERS.navy!;
  const ribs = (on: Ctx, width: number, y: number, height: number) => {
    for (let x = 0; x < width; x += 14) area(on, 'rgba(14,10,8,0.28)', x, y, 6, height);
  };
  const cable = (on: Ctx, x: number, from: number, to: number, wide = 15) => {
    for (let y = from; y < to; y += 6) {
      const swing = Math.sin(y * 0.055) * wide;
      area(on, 'rgba(12,10,8,0.2)', x + swing - 9, y, 6, 6);
      area(on, 'rgba(12,10,8,0.2)', x - swing - 9, y, 6, 6);
      area(on, 'rgba(255,246,226,0.1)', x + swing, y, 7, 6);
      area(on, 'rgba(255,246,226,0.1)', x - swing, y, 7, 6);
    }
  };
  /** What colour each stitch is, where there's a pattern. */
  const stitch = (col: number, row: number, top: number): string => {
    if (look === 'fairisle') {
      // A row of diamonds between two rows of zigzag.
      const x = Math.abs((col % 12) - 6);
      const at = row - top;
      if ((at >= 0 && at < 5) || (at >= 20 && at < 25)) return (x + at) % 4 === 0 ? second : base;
      const diamond = Math.abs(at - 12) + x;
      return at > 6 && at < 18 && diamond < 6 && diamond > 2 ? pattern : base;
    }
    if (look === 'puffins') {
      const at = row - top - 4;
      const bird = PUFFIN[at]?.[col % 12];
      if (bird && bird !== '.') return PUFFIN_COLOURS[bird]!;
      if (at === -3 || at === 14) return col % 2 ? pattern : base;
      if (at === -5 || at === 16) return second;
      // Flecks of snow everywhere else.
      return (at < -6 || at > 17) && row % 6 === 3 && (col + (row % 12 === 3 ? 0 : 3)) % 6 === 0 ? pattern : base;
    }
    if (look === 'argyle') {
      const [x, y] = [((col + 6) % 12) - 6, (row % 20) - 10];
      const inside = Math.abs(x) / 6 + Math.abs(y) / 10;
      // Thin lines cross from the middle of one to the middle of the next.
      if (Math.abs(Math.abs(((col % 12) - 6) / 6) + Math.abs((((row + 10) % 20) - 10) / 10) - 0.5) < 0.06) return '#ddd2b6';
      return inside < 0.94 ? (Math.floor((col + 6) / 12) % 2 ? pattern : second) : base;
    }
    if (look === 'stripes') return [base, base, '#e0d4b6', pattern, pattern, '#e0d4b6', second, second][Math.floor(row / 3) % 8]!;
    return base;
  };

  const body = paint(BODY, TALL, (on) => {
    knit(on, rng, 48, 64, (col, row) => (row < 5 || row > 58 ? cuff : stitch(col, row, 11)));
    if (look === 'navy' || look === 'mustard') for (const x of [94, 280, 466]) cable(on, x, 60, 580);
    if (look === 'cable') {
      for (const [x, wide] of [[64, 12], [150, 22], [280, 34], [410, 22], [496, 12]] as const) cable(on, x, 56, 580, wide);
      for (const x of [104, 206, 354, 456]) line(on, 'rgba(12,10,8,0.24)', 5, [[x, 50], [x, 584]]);
    }
    // Fisherman's rib, all the way up, and a patch on each shoulder.
    if (look === 'green') {
      for (let x = 4; x < BODY; x += 23) area(on, 'rgba(12,16,8,0.16)', x, 46, 8, 540);
      for (const x of [88, 392]) {
        shape(on, '#4b4a34', [[x, 60], [x + 80, 54], [x + 84, 148], [x - 4, 150]]);
        line(on, 'rgba(220,206,170,0.5)', 2, [[x + 6, 66], [x + 74, 60], [x + 77, 142], [x + 3, 144], [x + 6, 66]], [6, 4]);
      }
    }
    ribs(on, BODY, 0, 46);
    ribs(on, BODY, 586, 54);
  });
  const sleeve = paint(240, TALL, (on) => {
    knit(on, rng, 24, 64, (col, row) => (row > 55 ? cuff : stitch(col, row, 20)));
    if (look === 'navy' || look === 'mustard' || look === 'cable') cable(on, 120, 0, 550, look === 'cable' ? 26 : 15);
    if (look === 'green') {
      for (let x = 4; x < 240; x += 23) area(on, 'rgba(12,16,8,0.16)', x, 0, 8, 556);
      shape(on, '#4b4a34', [[70, 270], [168, 266], [172, 400], [66, 404]]);
      line(on, 'rgba(220,206,170,0.5)', 2, [[76, 278], [162, 274], [165, 392], [73, 396], [76, 278]], [6, 4]);
    }
    ribs(on, 240, 556, 84);
  });
  area(ctx, base, 0, 0, WIDE, TALL);
  ctx.drawImage(body, 0, 0);
  ctx.drawImage(sleeve, SLEEVE, 0, WIDE - SLEEVE, TALL);
  speckle(ctx, rng, 12000, 0.12);
}

// Shirts ------------------------------------------------------------------------------

const SHIRTS: Record<string, { base: string; line: string }> = {
  white: { base: '#d5d1c5', line: 'rgba(0,0,0,0)' },
  blue: { base: '#c3c9cb', line: 'rgba(66,92,128,0.62)' },
  check: { base: '#9a4f42', line: 'rgba(38,34,40,0.42)' },
  parrots: { base: '#1f6f70', line: 'rgba(0,0,0,0)' },
  denim: { base: '#4d6685', line: 'rgba(0,0,0,0)' },
  cowboy: { base: '#7c2c2e', line: 'rgba(0,0,0,0)' },
};

const leaf = (ctx: Ctx, x: number, y: number, long: number, angle: number, colour: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = -5; i <= 5; i++) {
    const from = ((i + 5) / 10) * long * 0.9;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(from, 0);
      ctx.quadraticCurveTo(from + long * 0.14, side * long * 0.1, from + long * 0.22, side * long * (0.34 - Math.abs(i) * 0.03));
      ctx.quadraticCurveTo(from + long * 0.05, side * long * 0.14, from, 0);
      ctx.fill();
    }
  }
  line(ctx, colour, 3, [[0, 0], [long, 0]]);
  ctx.restore();
};

function parrot(ctx: Ctx, x: number, y: number, size: number, flip: 1 | -1, [body, wing, tail]: readonly [string, string, string]): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * flip, size);
  ctx.rotate(0.22);
  shape(ctx, tail, [[-0.1, 0.42], [0.1, 0.42], [0.05, 1.15], [-0.07, 1.2]]);
  round(ctx, body, 0, 0.06, 0.25, 0.48);
  round(ctx, body, 0.05, -0.44, 0.2);
  round(ctx, '#e6dfcb', 0.12, -0.45, 0.09, 0.1);
  round(ctx, '#17161a', 0.12, -0.47, 0.032);
  ctx.fillStyle = '#26221f';
  ctx.beginPath();
  ctx.moveTo(0.2, -0.56);
  ctx.quadraticCurveTo(0.42, -0.48, 0.28, -0.28);
  ctx.quadraticCurveTo(0.25, -0.38, 0.18, -0.38);
  ctx.fill();
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-0.2, -0.24);
  ctx.quadraticCurveTo(-0.44, 0.2, -0.14, 0.66);
  ctx.quadraticCurveTo(0.14, 0.3, 0.02, -0.16);
  ctx.fill();
  ctx.restore();
}

const rose = (ctx: Ctx, x: number, y: number, r: number) => {
  for (const [dx, dy] of [[-1.5, 0.5], [1.4, 0.8]] as const) round(ctx, '#4f6b45', x + dx * r, y + dy * r, r * 0.8, r * 0.36);
  for (let i = 0; i < 6; i++) round(ctx, i % 2 ? '#d9b27c' : '#c99555', x + Math.cos(i * 1.05) * r * 0.55, y + Math.sin(i * 1.05) * r * 0.55, r * 0.55);
  round(ctx, '#8d4a33', x, y, r * 0.3);
};

function shirt(ctx: Ctx, look: string, rng: Rng): void {
  const { base, line: stripe } = SHIRTS[look] ?? SHIRTS.white!;
  area(ctx, base, 0, 0, WIDE, TALL);
  const check = look === 'check';
  const step = check ? 40 : 17;
  for (let x = 6; x < WIDE; x += step) area(ctx, stripe, x, 0, check ? 18 : 4, TALL);
  if (check) for (let y = 6; y < TALL; y += step) area(ctx, stripe, 0, y, WIDE, 18);
  if (look === 'parrots') {
    for (let i = 0; i < 74; i++) leaf(ctx, rng() * WIDE, rng() * TALL, between(rng, 70, 130), rng() * 7, ['#2f8a72', '#19585f', '#5fa06a', '#c9a24a'][Math.floor(rng() * 4)]!);
    for (const [x, y, flip, kind] of [[96, 170, 1, 0], [420, 130, -1, 1], [180, 400, -1, 1], [462, 372, 1, 0], [84, 590, 1, 1], [360, 566, -1, 0], [640, 130, 1, 1], [724, 330, -1, 0], [640, 510, 1, 1]] as const) {
      parrot(ctx, x, y, 66, flip, kind ? ['#c9412f', '#2f6aa0', '#b8352a'] : ['#d9a032', '#3a86a8', '#c98a2a']);
    }
  }
  if (look === 'denim') {
    for (let x = 0; x < WIDE; x += 2.5) area(ctx, `rgba(${rng() < 0.5 ? '18,28,48' : '206,220,232'},${between(rng, 0.03, 0.17)})`, x, 0, 1.3, TALL);
    // Faded where it's been worn most.
    for (const [x, y, w, h] of [[150, 90, 90, 60], [410, 90, 90, 60], [690, 330, 80, 120], [280, 600, 220, 40]] as const) {
      for (let i = 4; i > 0; i--) round(ctx, 'rgba(214,224,230,0.05)', x, y, (w * i) / 4, (h * i) / 4);
    }
  }
  weave(ctx, rng, 0.07);

  const yoke = look === 'denim' || look === 'cowboy';
  if (yoke) {
    // Down to a point on each side, as they have them out west.
    const edge: Point[] = [[0, 172], [70, 184], [140, 216], [206, 176], [262, 156]];
    const both = [edge, edge.map(([x, y]) => [BODY - x, y] as const).reverse()];
    if (look === 'cowboy') for (const points of both) shape(ctx, '#2a2528', [[points[0]![0], 40], ...points, [points.at(-1)![0], 40]]);
    for (const points of both) {
      line(ctx, 'rgba(12,8,8,0.5)', 4, points.map(([x, y]) => [x, y + 3] as const));
      line(ctx, look === 'cowboy' ? '#dccfae' : 'rgba(200,142,70,0.85)', look === 'cowboy' ? 5 : 2.4, points, look === 'cowboy' ? [] : [7, 4]);
    }
    if (look === 'cowboy') for (const x of [136, 424]) rose(ctx, x, 132, 21);
  }
  // Collar, button band and cuffs.
  const shade = yoke ? 'rgba(14,12,14,0.3)' : 'rgba(30,24,18,0.13)';
  area(ctx, shade, 0, 0, BODY, 40);
  area(ctx, shade, 262, 40, 3, 600);
  area(ctx, shade, 296, 40, 3, 600);
  area(ctx, shade, 576, 566, 224, 4);
  for (let y = 74; y < 620; y += 88) button(ctx, 280, y, 8.5, look === 'cowboy' ? '#e9e2d0' : look === 'denim' ? '#b9a98a' : look === 'parrots' ? '#3b2a20' : '#e6e0d0', !yoke);
  ctx.strokeStyle = yoke ? 'rgba(220,170,104,0.7)' : 'rgba(40,32,26,0.4)';
  ctx.lineWidth = 2;
  for (const x of yoke ? [92, 352] : [352]) {
    const y = yoke ? 236 : 150;
    ctx.strokeRect(x, y, 104, 116);
    if (!yoke) continue;
    line(ctx, 'rgba(10,8,10,0.5)', 3, [[x, y + 22], [x + 52, y + 44], [x + 104, y + 22]]);
    button(ctx, x + 52, y + 30, 6, '#e9e2d0', false);
  }
  speckle(ctx, rng, 5000, 0.06);
}

// T-shirts ----------------------------------------------------------------------------

const TEES: Record<string, string> = { wasps: '#26262b', pier: '#5d8788', moth: '#36473b', patrol: '#2b4767', breton: '#ddd6c3', sunrise: '#7b3f35', snail: '#a3a39c', white: '#d9d6cb', magnets: '#8f2f2a', gravel: '#d8d3c4', dye: '#d9cfe0', crab: '#2f5f6e', quiz: '#c9a13b', bones: '#1f1f23' };

const lettering = (ctx: Ctx, text: string, x: number, y: number, size: number, colour: string, font = 'bold', wide = 400) => {
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.font = `${font} ${size}px Helvetica, Arial, sans-serif`;
  ctx.fillText(text, x, y, wide);
};

function wasp(ctx: Ctx, x: number, y: number, size: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * 0.5);
    round(ctx, 'rgba(226,222,206,0.75)', -0.1, side * 0.5, 0.2, 0.48);
    ctx.restore();
  }
  round(ctx, '#d9a92e', -0.55, 0, 0.5, 0.26);
  for (const at of [-0.86, -0.62, -0.38]) area(ctx, '#1d1b1e', at, -0.25, 0.1, 0.5);
  round(ctx, '#d9a92e', 0.1, 0, 0.24);
  round(ctx, '#d9a92e', 0.44, 0, 0.17);
  shape(ctx, '#d9a92e', [[-1, -0.06], [-1.25, 0], [-1, 0.06]]);
  ctx.restore();
}

function tShirt(ctx: Ctx, look: string, rng: Rng): void {
  const base = TEES[look] ?? TEES.white!;
  area(ctx, base, 0, 0, WIDE, TALL);
  const ink = '#d8ccb0';
  if (look === 'breton') {
    for (let y = 118; y < 600; y += 38) area(ctx, '#2e3c59', 0, y, BODY, 15);
    for (let y = 40; y < 610; y += 62) area(ctx, '#2e3c59', SLEEVE - 8, y, 240, 25);
  }
  if (look === 'wasps') {
    inSquare(ctx, MIDDLE, 300, 250, () => {
      ctx.fillStyle = '#d9a92e';
      ctx.beginPath();
      ctx.moveTo(-0.5, 0.6);
      ctx.bezierCurveTo(-0.72, 0.1, -0.5, -0.3, 0, -0.32);
      ctx.bezierCurveTo(0.5, -0.3, 0.72, 0.1, 0.5, 0.6);
      ctx.fill();
      shape(ctx, '#d9a92e', [[0.5, 0.3], [0.88, -0.14], [0.98, -0.06], [0.58, 0.52]]);
      round(ctx, '#d9a92e', 0, -0.4, 0.09);
      ctx.strokeStyle = '#d9a92e';
      ctx.lineWidth = 0.085;
      ctx.beginPath();
      ctx.arc(0, -0.1, 0.62, Math.PI * 1.13, Math.PI * 1.87);
      ctx.stroke();
      area(ctx, '#26262b', -0.52, 0.42, 1.04, 0.05);
      round(ctx, '#26262b', -0.18, 0.1, 0.11, 0.13);
      round(ctx, '#26262b', 0.2, 0.1, 0.11, 0.13);
    });
    for (const [x, y, angle] of [[436, 246, -0.8], [474, 196, -0.5], [404, 178, -1.4], [150, 206, 3.6], [112, 268, 3], [330, 156, -1.9]] as const) wasp(ctx, x, y, 21, angle);
    lettering(ctx, 'KETTLE OF WASPS', MIDDLE, 438, 50, '#d9a92e', 'italic 900', 330);
    lettering(ctx, 'BOILING OVER TOUR', MIDDLE, 472, 23, ink, 'bold', 260);
  }
  if (look === 'pier') {
    inSquare(ctx, MIDDLE, 290, 260, () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, 7);
      ctx.clip();
      area(ctx, '#e3c98f', -1, -1, 2, 2);
      round(ctx, '#d9814d', 0.3, -0.16, 0.36);
      area(ctx, '#2f5f68', -1, 0.24, 2, 1);
      for (let y = 0.34; y < 1; y += 0.14) for (let x = -1; x < 1; x += 0.3) area(ctx, '#e3c98f', x + (y * 3) % 0.3, y, 0.16, 0.025);
      const dark = '#26363b';
      area(ctx, dark, -1, 0.06, 1.5, 0.07);
      for (let x = -0.95; x < 0.5; x += 0.2) area(ctx, dark, x, 0.1, 0.03, 0.26);
      shape(ctx, dark, [[0.02, 0.06], [0.02, -0.2], [0.14, -0.38], [0.26, -0.2], [0.26, 0.06]]);
      shape(ctx, dark, [[-0.6, 0.06], [-0.6, -0.12], [-0.3, -0.24], [-0.05, -0.12], [-0.05, 0.06]]);
      line(ctx, dark, 0.025, [[0.14, -0.36], [0.14, -0.54]]);
      ctx.restore();
    });
    lettering(ctx, 'SALTHOLME PIER', MIDDLE, 470, 42, '#e3d9bd', '900', 300);
    lettering(ctx, 'IT’S STILL THERE', MIDDLE, 502, 21, '#e3d9bd', 'bold', 240);
  }
  if (look === 'moth') {
    inSquare(ctx, MIDDLE, 300, 320, () => {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.fillStyle = '#b5a27c';
        ctx.beginPath();
        ctx.moveTo(0.04, -0.3);
        ctx.bezierCurveTo(0.5, -0.8, 0.98, -0.72, 0.94, -0.4);
        ctx.bezierCurveTo(0.9, 0.02, 0.5, 0.12, 0.05, 0.06);
        ctx.fill();
        ctx.fillStyle = '#9c8560';
        ctx.beginPath();
        ctx.moveTo(0.05, 0);
        ctx.bezierCurveTo(0.7, 0.04, 0.74, 0.5, 0.44, 0.66);
        ctx.bezierCurveTo(0.2, 0.6, 0.06, 0.34, 0.05, 0);
        ctx.fill();
        ctx.strokeStyle = '#6d5a3e';
        ctx.lineWidth = 0.035;
        for (const reach of [0.84, 0.66]) {
          ctx.beginPath();
          ctx.moveTo(reach * 0.94, -0.66 * reach);
          ctx.quadraticCurveTo(reach * 0.8, -0.2, reach * 0.62, 0.0);
          ctx.stroke();
        }
        round(ctx, '#2b2a24', 0.56, -0.34, 0.12);
        round(ctx, '#d9b767', 0.56, -0.34, 0.075);
        round(ctx, '#2b2a24', 0.56, -0.34, 0.035);
        round(ctx, '#2b2a24', 0.38, 0.32, 0.08);
        round(ctx, '#d9b767', 0.38, 0.32, 0.045);
        for (let i = 0; i < 7; i++) line(ctx, '#d6c6a0', 0.016, [[0.04 + i * 0.03, -0.46 - i * 0.04], [0.1 + i * 0.035, -0.44 - i * 0.045]]);
        line(ctx, '#d6c6a0', 0.02, [[0.03, -0.4], [0.24, -0.72]]);
        ctx.restore();
      }
      round(ctx, '#d6c6a0', 0, -0.24, 0.1, 0.17);
      round(ctx, '#8a7350', 0, 0.16, 0.08, 0.32);
      for (let y = -0.02; y < 0.44; y += 0.09) area(ctx, '#5d4c34', -0.075, y, 0.15, 0.025);
    });
  }
  if (look === 'patrol') {
    inSquare(ctx, MIDDLE, 284, 250, () => {
      round(ctx, '#d8ccb0', 0, 0, 1, 0.98);
      round(ctx, '#1d3550', 0, 0, 0.92, 0.9);
      round(ctx, '#4f8f9c', 0, 0.14, 0.7, 0.3);
      // The sub, nose first, with its lamps on.
      shape(ctx, 'rgba(240,214,120,0.4)', [[0.5, 0], [1, -0.26], [1, 0.3], [0.5, 0.14]]);
      round(ctx, '#d9762f', -0.04, 0.06, 0.58, 0.26);
      area(ctx, '#d9762f', -0.26, -0.34, 0.32, 0.26);
      shape(ctx, '#b55a22', [[-0.56, 0.02], [-0.84, -0.2], [-0.84, 0.32]]);
      for (const x of [-0.24, 0.02, 0.28]) {
        round(ctx, '#f0e2b4', x, 0.04, 0.085);
        round(ctx, '#1d3550', x, 0.04, 0.05);
      }
      line(ctx, '#b55a22', 0.05, [[-0.1, -0.34], [-0.1, -0.54], [0.06, -0.54]]);
      for (const [x, y, r] of [[-0.66, -0.46, 0.05], [-0.52, -0.6, 0.035], [-0.74, -0.3, 0.03]] as const) round(ctx, '#d8ccb0', x, y, r);
    });
    lettering(ctx, 'FATHOM PATROL', MIDDLE, 448, 48, '#e8a23c', 'italic 900', 310);
  }
  if (look === 'sunrise') {
    inSquare(ctx, MIDDLE, 300, 280, () => {
      for (const [r, colour] of [[1, '#c05a34'], [0.82, '#d98340'], [0.62, '#e0a94f'], [0.4, '#eed79a']] as const) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(0, 0.3, r, Math.PI, 0);
        ctx.fill();
      }
      for (const [y, colour] of [[0.36, '#c05a34'], [0.48, '#d98340'], [0.6, '#e0a94f']] as const) area(ctx, colour, -1, y, 2, 0.07);
    });
  }
  if (look === 'snail') {
    for (let i = 0; i < 9000; i++) area(ctx, `rgba(${rng() < 0.5 ? '60,60,62' : '220,220,214'},0.22)`, rng() * WIDE, rng() * TALL, 1.4, 5);
    inSquare(ctx, MIDDLE, 280, 250, () => {
      const dark = '#33404a';
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-0.95, 0.5);
      ctx.quadraticCurveTo(-0.3, 0.2, 0.3, 0.3);
      ctx.quadraticCurveTo(0.56, 0.2, 0.56, -0.14);
      ctx.quadraticCurveTo(0.72, -0.34, 0.88, -0.12);
      ctx.quadraticCurveTo(0.96, 0.44, 0.66, 0.54);
      ctx.closePath();
      ctx.fill();
      for (const x of [0.66, 0.84]) {
        line(ctx, dark, 0.05, [[x, -0.16], [x + 0.06, -0.5]]);
        round(ctx, dark, x + 0.06, -0.52, 0.055);
      }
      round(ctx, '#b0482f', -0.14, -0.06, 0.5);
      round(ctx, '#e4dcc6', -0.14, -0.06, 0.34);
      ctx.fillStyle = dark;
      ctx.textAlign = 'center';
      ctx.font = '900 0.56px Helvetica, Arial, sans-serif';
      ctx.fillText('7', -0.14, 0.15);
      // Not fast, but it's trying.
      for (const [y, long] of [[-0.3, 0.3], [0, 0.44], [0.24, 0.26]] as const) line(ctx, dark, 0.04, [[-0.78 - long, y], [-0.78, y]]);
    });
    lettering(ctx, 'SALTHOLME SNAIL DERBY', MIDDLE, 436, 32, '#33404a', '900', 320);
  }
  if (look === 'magnets') {
    // Horseshoe magnets, dripping.
    inSquare(ctx, MIDDLE, 290, 250, () => {
      for (const [x, turn] of [[-0.44, -0.3], [0.44, 0.3]] as const) {
        ctx.save();
        ctx.translate(x, -0.06);
        ctx.rotate(turn);
        ctx.strokeStyle = '#e8dfc8';
        ctx.lineWidth = 0.26;
        ctx.beginPath();
        ctx.arc(0, 0, 0.36, 0, Math.PI, true);
        ctx.lineTo(-0.36, 0.34);
        ctx.moveTo(0.36, 0);
        ctx.lineTo(0.36, 0.34);
        ctx.stroke();
        for (const side of [-1, 1]) area(ctx, '#232126', side * 0.36 - 0.13, 0.34, 0.26, 0.2);
        ctx.restore();
      }
      for (const [dx, y, r] of [[-0.78, 0.72, 0.06], [-0.24, 0.8, 0.075], [0.26, 0.7, 0.06], [0.8, 0.82, 0.07]] as const) {
        round(ctx, '#8fc4cf', dx, y, r, r * 1.3);
        shape(ctx, '#8fc4cf', [[dx - r * 0.7, y - r * 0.6], [dx, y - r * 2.6], [dx + r * 0.7, y - r * 0.6]]);
      }
    });
    lettering(ctx, 'WET MAGNETS', MIDDLE, 446, 56, '#e8dfc8', '900', 320);
    lettering(ctx, 'ALL ATTRACTION NO GRIP', MIDDLE, 476, 20, '#e8dfc8', 'bold', 280);
  }
  if (look === 'gravel') {
    lettering(ctx, 'I', 206, 292, 96, '#26262b', '900');
    inSquare(ctx, 306, 262, 104, () => {
      ctx.fillStyle = '#b5382e';
      ctx.beginPath();
      ctx.moveTo(0, 0.9);
      ctx.bezierCurveTo(-1.4, -0.1, -0.75, -1.15, 0, -0.42);
      ctx.bezierCurveTo(0.75, -1.15, 1.4, -0.1, 0, 0.9);
      ctx.fill();
    });
    lettering(ctx, 'GRAVEL', MIDDLE, 384, 88, '#26262b', '900', 310);
    for (let i = 0; i < 70; i++) round(ctx, ['#8c867a', '#6f6a60', '#a59d8c'][i % 3]!, MIDDLE - 150 + rng() * 300, 414 + rng() * 32, 4 + rng() * 5, 3 + rng() * 3);
  }
  if (look === 'dye') {
    const tones = ['#c2456a', '#d9883a', '#e0c246', '#5f9a5c', '#3f79a8', '#7d4f9a'];
    for (const [x, y, reach] of [[MIDDLE, 300, 420], [SLEEVE + 116, 200, 260]] as const)
      for (let i = 0; i < 1500; i++) {
        const out = Math.sqrt(rng()) * reach;
        const around = rng() * Math.PI * 2;
        ctx.globalAlpha = 0.5;
        round(ctx, tones[Math.floor(((around / (Math.PI * 2)) * 12 + out / 46) % 6)]!, x + Math.cos(around) * out, y + Math.sin(around) * out, 9 + rng() * 15);
        ctx.globalAlpha = 1;
      }
  }
  if (look === 'crab') {
    inSquare(ctx, MIDDLE, 310, 290, () => {
      const [shell, dark] = ['#e07a42', '#b5532a'];
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) line(ctx, shell, 0.07, [[side * 0.4, 0.1 + i * 0.07], [side * (0.78 - i * 0.03), -0.02 + i * 0.16], [side * (0.92 - i * 0.06), 0.28 + i * 0.16]]);
        line(ctx, shell, 0.12, [[side * 0.4, -0.02], [side * 0.72, -0.24], [side * 0.6, -0.5]]);
        round(ctx, shell, side * 0.58, -0.62, 0.2, 0.24);
        shape(ctx, base, [[side * 0.52, -0.96], [side * 0.7, -0.92], [side * 0.58, -0.58]]);
        line(ctx, shell, 0.045, [[side * 0.14, -0.16], [side * 0.17, -0.38]]);
        round(ctx, '#f0e6cf', side * 0.17, -0.42, 0.075);
        round(ctx, '#1a1a1e', side * 0.17, -0.41, 0.035);
      }
      round(ctx, shell, 0, 0.12, 0.56, 0.36);
      round(ctx, dark, 0, 0.27, 0.4, 0.15);
      round(ctx, shell, 0, 0.2, 0.4, 0.15);
    });
    lettering(ctx, 'NOT TODAY', MIDDLE, 480, 44, '#f0e6cf', '900', 270);
  }
  if (look === 'quiz') {
    lettering(ctx, 'THE IDLE BADGER', MIDDLE, 208, 30, '#3a2a1c', '900', 300);
    lettering(ctx, 'PUB QUIZ', MIDDLE, 282, 76, '#3a2a1c', '900', 320);
    area(ctx, '#3a2a1c', MIDDLE - 150, 300, 300, 5);
    lettering(ctx, '3RD', MIDDLE, 400, 108, '#8f2f2a', '900', 320);
    lettering(ctx, 'OUT OF THREE', MIDDLE, 442, 34, '#3a2a1c', 'bold', 300);
  }
  if (look === 'bones') {
    const bone = '#d9d4c2';
    for (let i = 0; i < 6; i++) {
      const [y, half] = [172 + i * 42, 112 - Math.abs(i - 2) * 9];
      for (const side of [-1, 1]) {
        ctx.strokeStyle = bone;
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.moveTo(MIDDLE + side * 14, y);
        ctx.quadraticCurveTo(MIDDLE + side * half, y - 6, MIDDLE + side * half, y + 34);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 11; i++) area(ctx, bone, MIDDLE - 13, 160 + i * 31, 26, 22);
    for (const side of [-1, 1]) round(ctx, bone, MIDDLE + side * 62, 510, 52, 34), round(ctx, base, MIDDLE + side * 62, 512, 22, 15), line(ctx, bone, 13, [[MIDDLE + side * 20, 140], [MIDDLE + side * 128, 122]]);
    line(ctx, bone, 20, [[SLEEVE + 116, 30], [SLEEVE + 116, 420]]);
  }
  if (look === 'white') {
    ctx.strokeStyle = 'rgba(60,54,46,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(352, 176, 96, 104);
    line(ctx, 'rgba(60,54,46,0.3)', 2, [[352, 190], [448, 190]]);
  }
  weave(ctx, rng, 0.06);
  // Ribbed at the neck, and turned up at the hem and the ends of the sleeves.
  area(ctx, 'rgba(16,12,10,0.14)', 0, 0, BODY, 34);
  for (let x = 0; x < BODY; x += 9) area(ctx, 'rgba(16,12,10,0.16)', x, 0, 3, 32);
  for (const y of [34, 606]) area(ctx, 'rgba(16,12,10,0.3)', 0, y, BODY, 2.5);
  area(ctx, 'rgba(16,12,10,0.3)', BODY, 560, 240, 2.5);
  // Washed a good many times, so the print has started to crack.
  if (look !== 'white' && look !== 'breton' && look !== 'dye') for (let i = 0; i < 520; i++) area(ctx, base, between(rng, 130, 430), between(rng, 160, 500), between(rng, 1, 5), between(rng, 0.8, 2));
  speckle(ctx, rng, 7000, 0.08);
}

// Jackets and coats -------------------------------------------------------------------

const LEATHERS: Record<string, { base: string; light: string; dark: string; metal: string }> = {
  black: { base: '#2b2a2c', light: '92,92,98', dark: '8,8,10', metal: '#a9abab' },
  brown: { base: '#6a452b', light: '176,128,84', dark: '28,16,8', metal: '#b89a5a' },
  red: { base: '#7a2723', light: '196,96,80', dark: '34,8,8', metal: '#b4b4b0' },
};

/** A zip, closed: its tape, its teeth, and the tag at the top. */
const zip = (ctx: Ctx, from: Point, to: Point, metal: string, wide = 9) => {
  line(ctx, 'rgba(10,8,8,0.7)', wide * 1.9, [from, to]);
  line(ctx, metal, wide, [from, to], [3, 2.4]);
  round(ctx, metal, from[0], from[1] + 8, wide * 0.62, wide * 1.3);
};

function leatherJacket(ctx: Ctx, look: string, rng: Rng): void {
  const { base, light, dark, metal } = LEATHERS[look] ?? LEATHERS.black!;
  area(ctx, base, 0, 0, WIDE, TALL);
  // Worn pale along every crease.
  for (let i = 0; i < 420; i++) {
    const [x, y, turn] = [rng() * WIDE, rng() * TALL, rng() * Math.PI];
    const long = between(rng, 10, 54);
    const end: Point = [x + Math.cos(turn) * long, y + Math.sin(turn) * long * 0.7];
    line(ctx, `rgba(${dark},${between(rng, 0.06, 0.22)})`, between(rng, 1, 3), [[x, y], end]);
    line(ctx, `rgba(${light},${between(rng, 0.06, 0.24)})`, between(rng, 0.8, 2), [[x + 2, y + 2], [end[0] + 2, end[1] + 2]]);
  }
  for (const [x, y, r] of [[120, 110, 70], [440, 110, 70], [90, 560, 90], [470, 560, 90], [690, 300, 80], [690, 600, 70]] as const) {
    for (let i = 5; i > 0; i--) round(ctx, `rgba(${light},0.05)`, x, y, (r * i) / 5);
  }
  const thread = `rgba(${light},0.75)`;
  // The zip goes off to one side, and there's a broad lapel folded back over it.
  zip(ctx, [332, 200], [300, 626], metal);
  for (const points of [[[262, 30], [140, 96], [96, 196], [196, 236], [300, 214]], [[300, 30], [420, 96], [470, 196], [372, 232], [330, 214]]] as Point[][]) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    shape(ctx, base, points);
    ctx.restore();
    shape(ctx, `rgba(${light},0.13)`, points);
    line(ctx, thread, 1.8, points.slice(1).map(([x, y]) => [x + (MIDDLE - x) * 0.05, y - 8] as const), [7, 4]);
    button(ctx, points[2]![0] + Math.sign(MIDDLE - points[2]![0]) * 20, points[2]![1] - 4, 6, metal, false);
  }
  area(ctx, `rgba(${dark},0.45)`, 0, 0, BODY, 32);
  for (const [x, lean] of [[84, 34], [392, -34]] as const) zip(ctx, [x + (lean > 0 ? 0 : 84), 430 - lean], [x + (lean > 0 ? 84 : 0), 430 + lean], metal, 6);
  zip(ctx, [404, 300], [478, 292], metal, 5);
  for (const x of [56, 504]) seam(ctx, [[x, 120], [x + (x < 200 ? 20 : -20), 590]], thread);
  // Its belt, hanging open.
  area(ctx, `rgba(${dark},0.5)`, 0, 584, BODY, 4);
  area(ctx, `rgba(${light},0.12)`, 0, 588, BODY, 52);
  for (const y of [594, 632]) line(ctx, thread, 1.6, [[0, y], [BODY, y]], [7, 4]);
  ctx.strokeStyle = metal;
  ctx.lineWidth = 7;
  ctx.strokeRect(176, 592, 50, 40);
  line(ctx, metal, 5, [[200, 594], [200, 630]]);
  seam(ctx, [[SLEEVE + 116, 0], [SLEEVE + 116, 560]], thread);
  zip(ctx, [SLEEVE + 62, 500], [SLEEVE + 62, 636], metal, 6);
  for (let y = 300; y < 380; y += 16) line(ctx, `rgba(${dark},0.5)`, 3, [[SLEEVE + 20, y], [SLEEVE + 212, y + 4]]);
  speckle(ctx, rng, 9000, 0.1);
}

function coat(ctx: Ctx, look: string, rng: Rng): void {
  const [base, collar, thread] = look === 'mac' ? ['#cfa02c', '#b88a20', 'rgba(70,48,10,0.5)'] : look === 'duffel' ? ['#2f3a50', '#293347', 'rgba(190,196,206,0.28)'] : ['#50503a', '#5d4128', 'rgba(206,192,140,0.45)'];
  area(ctx, base, 0, 0, WIDE, TALL);
  if (look === 'duffel') {
    // Thick wool, with a nap to it.
    for (let i = 0; i < 16000; i++) area(ctx, `rgba(${rng() < 0.5 ? '12,14,22' : '150,160,180'},${between(rng, 0.05, 0.2)})`, rng() * WIDE, rng() * TALL, between(rng, 2, 7), 1.5);
  } else {
    for (let i = 0; i < 90; i++) {
      const [x, y] = [rng() * WIDE, rng() * TALL];
      line(ctx, `rgba(20,18,8,${between(rng, 0.04, 0.14)})`, between(rng, 2, 7), [[x, y], [x + between(rng, -50, 50), y + between(rng, -60, 60)]]);
      line(ctx, `rgba(255,246,206,${between(rng, 0.03, look === 'mac' ? 0.2 : 0.1)})`, between(rng, 1, 4), [[x + 3, y + 3], [x + between(rng, -40, 40), y + between(rng, -50, 50)]]);
    }
    weave(ctx, rng, 0.05);
  }
  // A flap all the way down the front.
  area(ctx, 'rgba(10,8,6,0.3)', 322, 60, 4, 580);
  area(ctx, 'rgba(10,8,6,0.12)', 326, 60, 10, 580);
  line(ctx, thread, 1.8, [[312, 60], [312, 640]], [7, 4]);
  // Its collar, turned down.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  shape(ctx, collar, [[0, 0], [BODY, 0], [BODY, 60], [430, 128], [300, 66], [150, 128], [0, 60]]);
  ctx.restore();
  if (look === 'wax') for (let x = 2; x < BODY; x += 8) line(ctx, 'rgba(20,10,4,0.4)', 3, [[x, 0], [x, 118 - Math.min(Math.abs(x - 150), Math.abs(x - 430)) * 0.42]]);
  const pocket = (x: number, y: number, w: number, h: number) => {
    area(ctx, 'rgba(10,8,6,0.22)', x - 3, y + 3, w + 6, h + 4);
    area(ctx, base, x, y, w, h);
    area(ctx, 'rgba(255,246,220,0.05)', x, y, w, h);
    line(ctx, thread, 1.8, [[x + 6, y + 30], [x + 6, y + h - 6], [x + w - 6, y + h - 6], [x + w - 6, y + 30]], [7, 4]);
    area(ctx, 'rgba(10,8,6,0.4)', x - 2, y + 30, w + 4, 4);
    area(ctx, base, x - 3, y - 4, w + 6, 35);
    area(ctx, 'rgba(255,246,220,0.09)', x - 3, y - 4, w + 6, 35);
  };
  for (const x of [66, 364]) pocket(x, 420, 132, 136);
  if (look === 'duffel') {
    // Toggles, and the loops they go through.
    for (const y of [176, 272, 368]) {
      line(ctx, '#b9a67e', 6, [[232, y - 7], [330, y - 7], [342, y], [330, y + 7], [232, y + 7]]);
      shape(ctx, '#3b2c20', [[212, y - 14], [240, y - 14], [240, y + 14], [212, y + 14]]);
      ctx.save();
      ctx.translate(326, y);
      round(ctx, 'rgba(0,0,0,0.4)', 0, 4, 11, 25);
      round(ctx, '#8d6238', 0, 0, 10, 24);
      round(ctx, 'rgba(255,226,176,0.35)', -3, -4, 3, 15);
      ctx.restore();
    }
    seam(ctx, [[0, 150], [BODY, 150]], thread);
  } else {
    const metal = look === 'mac' ? '#3b3a3a' : '#b08f4a';
    if (look === 'wax') zip(ctx, [338, 74], [338, 632], metal, 7);
    for (let y = 150; y < 620; y += 92) button(ctx, 296, y, 8, metal, false);
    for (const x of [66, 364]) for (const dx of [22, 110]) button(ctx, x + dx, 438, 7, metal, false);
  }
  line(ctx, thread, 1.8, [[0, 626], [BODY, 626]], [7, 4]);
  seam(ctx, [[SLEEVE + 116, 0], [SLEEVE + 116, TALL]], thread);
  area(ctx, 'rgba(10,8,6,0.3)', SLEEVE, 560, 232, 4);
  if (look !== 'duffel') {
    area(ctx, 'rgba(255,246,220,0.08)', SLEEVE + 30, 576, 120, 34);
    button(ctx, SLEEVE + 130, 593, 7, look === 'mac' ? '#3b3a3a' : '#b08f4a', false);
  }
  speckle(ctx, rng, 9000, look === 'mac' ? 0.06 : 0.11);
}

// Trousers ----------------------------------------------------------------------------

export const LEGS = { wide: 560, tall: 900 } as const;
const TROUSERS: Record<string, string> = { charcoal: '#45433f', jeans: '#3f5878', cords: '#8a4a2c', pyjamas: '#5d2b2b', pinstripe: '#2c2e38', dungarees: '#4f6049' };

function trousers(ctx: Ctx, look: string, rng: Rng): void {
  const { wide, tall } = LEGS;
  const base = TROUSERS[look] ?? TROUSERS.charcoal!;
  const half = wide / 2;
  area(ctx, base, 0, 0, wide, tall);
  if (look === 'cords') for (let x = 0; x < wide; x += 7) {
    area(ctx, 'rgba(30,10,4,0.34)', x, 0, 2.6, tall);
    area(ctx, 'rgba(255,214,176,0.13)', x + 3.4, 0, 2, tall);
  }
  if (look === 'pinstripe') for (let x = 9; x < wide; x += 20) area(ctx, 'rgba(210,206,194,0.42)', x, 0, 1.8, tall);
  if (look === 'pyjamas') {
    for (let x = 0; x < wide; x += 70) {
      area(ctx, 'rgba(24,42,38,0.72)', x + 8, 0, 24, tall);
      area(ctx, 'rgba(222,184,92,0.6)', x + 52, 0, 4, tall);
    }
    for (let y = 0; y < tall; y += 64) {
      area(ctx, 'rgba(24,42,38,0.6)', 0, y + 8, wide, 22);
      area(ctx, 'rgba(222,184,92,0.55)', 0, y + 47, wide, 4);
    }
  }
  const denim = look === 'jeans';
  if (denim || look === 'dungarees') {
    for (let x = 0; x < wide; x += 2.5) area(ctx, `rgba(${rng() < 0.5 ? '10,18,34' : '206,220,232'},${between(rng, 0.03, 0.16)})`, x, 0, 1.3, tall);
    // Thighs and knees go first.
    for (const x of [half * 0.5, half * 1.5]) {
      for (const [y, h] of [[330, 190], [520, 90]] as const) for (let i = 6; i > 0; i--) round(ctx, 'rgba(206,218,224,0.05)', x, y, (82 * i) / 6, (h * i) / 6);
    }
  }
  weave(ctx, rng, denim ? 0.05 : 0.08);
  const thread = denim ? 'rgba(206,138,62,0.9)' : look === 'dungarees' ? 'rgba(214,196,140,0.6)' : 'rgba(230,220,200,0.16)';
  // Creases down the front of anything you'd wear to work.
  if (look === 'charcoal' || look === 'pinstripe') for (const x of [half * 0.5, half * 1.5]) {
    area(ctx, 'rgba(255,246,228,0.11)', x - 2, 120, 3, tall);
    area(ctx, 'rgba(8,6,6,0.3)', x + 1, 120, 3, tall);
  }
  // Waistband, fly and pockets.
  area(ctx, 'rgba(10,8,8,0.28)', 0, 48, wide, 4);
  line(ctx, thread, 2, [[0, 56], [wide, 56]], [8, 4]);
  if (look === 'pyjamas') {
    for (let x = 0; x < wide; x += 12) area(ctx, 'rgba(10,8,8,0.2)', x, 0, 4, 46);
    for (const way of [-1, 1]) {
      ctx.strokeStyle = '#d9d0b8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(half, 30);
      ctx.bezierCurveTo(half + way * 60, 10, half + way * 62, 78, half + way * 8, 52);
      ctx.quadraticCurveTo(half + way * 26, 110, half + way * 22, 150);
      ctx.stroke();
    }
  } else {
    for (const x of [64, 176, wide - 176, wide - 64]) {
      area(ctx, 'rgba(10,8,8,0.35)', x - 9, 2, 20, 56);
      area(ctx, base, x - 7, 0, 14, 54);
      area(ctx, 'rgba(255,246,228,0.1)', x - 7, 0, 14, 54);
    }
    line(ctx, 'rgba(8,6,6,0.5)', 3, [[half, 48], [half, 190]]);
    line(ctx, thread, 2, [[half + 24, 56], [half + 24, 160], [half + 4, 192]], [8, 4]);
    button(ctx, half - 2, 27, 9, denim ? '#b07a42' : '#1f1c1a', !denim);
    for (const side of [-1, 1]) {
      const at = (x: number) => half + side * x;
      const mouth: Point[] = denim ? [[at(244), 120], [at(190), 116], [at(160), 92], [at(152), 52]] : [[at(226), 196], [at(168), 54]];
      line(ctx, 'rgba(8,6,6,0.55)', 4, mouth);
      line(ctx, thread, 2, mouth.map(([x, y]) => [x - side * 7, y + 7] as const), [8, 4]);
    }
  }
  if (look === 'dungarees') {
    // Mended with whatever there was.
    for (const [x, y, w, h, colour, spots] of [[66, 470, 120, 116, '#8a4f3a', true], [356, 430, 110, 126, '#a98d4e', false], [90, 690, 84, 90, '#56657a', false]] as const) {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(x === 66 ? 0.07 : -0.09);
      area(ctx, 'rgba(10,8,8,0.3)', -w / 2 - 2, -h / 2 + 2, w + 6, h + 5);
      area(ctx, colour, -w / 2, -h / 2, w, h);
      if (spots) for (let i = 0; i < 20; i++) round(ctx, '#dccfae', -w / 2 + 12 + (i % 5) * 24, -h / 2 + 14 + Math.floor(i / 5) * 28, 5);
      else for (let i = 0; i < w; i += 16) area(ctx, 'rgba(255,246,228,0.16)', -w / 2 + i, -h / 2, 6, h);
      ctx.strokeStyle = '#e0d4b6';
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
      ctx.restore();
    }
    ctx.setLineDash([]);
  }
  // The seams up the middle and down each side.
  for (const x of [5, wide - 5]) line(ctx, 'rgba(8,6,6,0.34)', 5, [[x, 50], [x, tall]]);
  line(ctx, 'rgba(8,6,6,0.3)', 6, [[half, 190], [half, tall]]);
  for (const off of denim || look === 'dungarees' ? [-14, 14] : []) line(ctx, thread, 1.8, [[half + off, 300], [half + off, tall]], [8, 4]);
  area(ctx, 'rgba(8,6,6,0.3)', 0, tall - 36, wide, 3);
  if (denim) line(ctx, thread, 2, [[0, tall - 29], [wide, tall - 29]], [8, 4]);
  speckle(ctx, rng, 9000, 0.1);
}

// -------------------------------------------------------------------------------------

/** What's seen through the rips, if there are any. */
type Torn = { readonly under: string | null } | null;
const painted = (draw: Painter, seed: number, [wide, tall]: readonly [number, number] = [WIDE, TALL]) => (look: string, torn: Torn = null): HTMLCanvasElement =>
  paint(wide, tall, (ctx) => {
    draw(ctx, look, makeRng(seed));
    if (torn) rip(ctx, makeRng(seed + 1), torn.under);
  });

const PAINTED = {
  jumper: painted(jumper, 113),
  shirt: painted(shirt, 117),
  tShirt: painted(tShirt, 123),
  leatherJacket: painted(leatherJacket, 127),
  coat: painted(coat, 131),
  trousers: painted(trousers, 137, [LEGS.wide, LEGS.tall]),
} as const;
export type Garment = keyof typeof PAINTED;
export const isGarment = (model: string): model is Garment => model in PAINTED;

const ROUGH: Record<Garment, number> = { jumper: 0.98, shirt: 0.92, tShirt: 0.95, leatherJacket: 0.42, coat: 0.86, trousers: 0.95 };
/** For lying about. */
export const GARMENTS = Object.fromEntries(
  (Object.keys(PAINTED) as Garment[]).map((key) => [key, { paint: (look: string, torn = false): Texture => single(PAINTED[key](look, torn ? { under: null } : null)), rough: ROUGH[key] }]),
) as Record<Garment, { paint: (look: string, torn?: boolean) => Texture; rough: number }>;

/** One sleeve, or one leg, for drawing on whoever's got it on. `skin` shows through wherever it's ripped. */
export function partOfGarment(key: Garment, look: string, torn: boolean, skin: string): { readonly canvas: HTMLCanvasElement; readonly from: readonly [x: number, y: number, w: number, h: number] } {
  const canvas = PAINTED[key](look, torn ? { under: skin } : null);
  return { canvas, from: key === 'trousers' ? [8, 60, LEGS.wide / 2 - 16, LEGS.tall - 60] : [SLEEVE + 4, 0, WIDE - SLEEVE - 8, TALL] };
}

/** What you've got on top, small enough for a button: its body, and both its sleeves hanging down. */
export function badgeOf(key: Garment, look: string, torn: boolean, into: HTMLCanvasElement): void {
  const canvas = PAINTED[key](look, torn ? { under: null } : null);
  const ctx = into.getContext('2d')!;
  const { width: size } = into;
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  ctx.scale(size / 100, size / 100);
  const short = key === 'tShirt';
  const long = key === 'coat' ? 93 : 84;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(50, 0);
    ctx.scale(side, 1);
    ctx.beginPath();
    for (const [x, y] of short ? [[12, 15], [27, 19], [44, 42], [31, 52], [20, 40]] : [[12, 15], [26, 19], [45, 74], [31, 80], [20, 46]]) ctx.lineTo(x!, y!);
    ctx.closePath();
    ctx.clip();
    ctx.translate(19, 12);
    ctx.rotate(-0.31);
    ctx.drawImage(canvas, SLEEVE, 0, WIDE - SLEEVE, short ? TALL * 0.75 : TALL, -10, 0, 24, short ? 46 : 74);
    ctx.fillStyle = 'rgba(10,8,6,0.22)';
    ctx.fillRect(-12, 0, 30, 80);
    ctx.restore();
  }
  const body = new Path2D(`M26 19 L40 13 Q50 23 60 13 L74 19 L72 ${long} L28 ${long} Z`);
  ctx.save();
  ctx.clip(body);
  ctx.drawImage(canvas, 0, 0, BODY, TALL, 26, 12, 48, long - 11);
  ctx.restore();
  // Outlined like the rest of them up there, or something dark would be lost.
  ctx.strokeStyle = '#e6dfce';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(short
    ? `M26 19 L40 13 Q50 23 60 13 L74 19 L94 42 L81 52 L72 43 L72 ${long} L28 ${long} L28 43 L19 52 L6 42 Z`
    : `M26 19 L40 13 Q50 23 60 13 L74 19 L95 74 L81 80 L72 53 L72 ${long} L28 ${long} L28 53 L19 80 L5 74 Z`));
  ctx.restore();
  canvas.width = canvas.height = 0;
}

/** One whole garment, painted flat, and where its parts are: a body and a sleeve, or a pair of legs. `under` shows through the rips. */
export const FLAT = { body: [0, 0, BODY, TALL], sleeve: [SLEEVE, 0, WIDE - SLEEVE, TALL], legs: [0, 0, LEGS.wide, LEGS.tall] } as const;
export const flatGarment = (key: Garment, look: string, torn: boolean, under: string): HTMLCanvasElement => PAINTED[key](look, torn ? { under } : null);
