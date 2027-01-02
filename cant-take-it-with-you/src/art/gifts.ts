/** Things somebody was given: mugs with something on them, souvenir tea towels, pictures for the wall, and gnomes with a life of their own. */
import { ConeGeometry, CylinderGeometry, type MeshStandardMaterial, SphereGeometry, type Texture, TorusGeometry } from 'three';
import { between, makeRng, type Rng } from '../rng';
import { dull, type Parts, pieces, shiny, tube } from './build';
import { disc, fill, LOUD, SANS, say, SERIF, star, stroke } from './draw';
import { soft, speckle, type Ctx } from './paint';

const block = (ctx: Ctx, colour: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};

// Mugs --------------------------------------------------------------------------------------

/** One side of a mug, 256 by 176, with the middle of it at 128. Both sides are the same. */
type Print = { readonly glaze: string; readonly draw: (ctx: Ctx) => void };
const MUGS: Readonly<Record<string, Print>> = {
  dad: {
    glaze: '#e3dfd2',
    draw: (ctx) => {
      say(ctx, 'WORLD’S', 128, 40, 30, '#2f4a86', { font: LOUD });
      for (const x of [66, 190]) star(ctx, '#d8a23a', x, 130, 15, 5, 0.45);
      say(ctx, 'SECOND BEST', 128, 82, 38, '#b5382e', { font: LOUD, wide: 180 });
      say(ctx, 'DAD', 128, 130, 50, '#2f4a86', { font: LOUD });
    },
  },
  soup: {
    glaze: '#b8462f',
    draw: (ctx) => {
      say(ctx, 'THIS IS', 128, 42, 22, '#f2e3bd', { font: SANS });
      say(ctx, 'SOUP', 128, 90, 66, '#f2e3bd', { font: SERIF, wide: 190 });
      say(ctx, 'leave it alone', 128, 138, 20, '#f2e3bd', { font: SERIF, slant: true });
    },
  },
  pier: {
    glaze: '#dfe2dc',
    draw: (ctx) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(128, 78, 88, 58, 0, 0, 7);
      ctx.clip();
      block(ctx, '#e7c489', 30, 10, 200, 80);
      disc(ctx, '#dd7c46', 168, 76, 26);
      block(ctx, '#33697a', 30, 80, 200, 70);
      for (let i = 0; i < 14; i++) block(ctx, '#e7c489', 44 + ((i * 37) % 160), 88 + (i % 5) * 10, 16, 2.5);
      block(ctx, '#22333a', 30, 70, 120, 6);
      for (let x = 44; x < 148; x += 15) block(ctx, '#22333a', x, 74, 3, 26);
      fill(ctx, '#22333a', [[104, 70], [104, 52], [118, 38], [132, 52], [132, 70]]);
      fill(ctx, '#22333a', [[56, 70], [56, 58], [74, 50], [92, 58], [92, 70]]);
      ctx.restore();
      say(ctx, 'SALTHOLME PIER', 128, 154, 20, '#33697a', { font: SERIF, wide: 190 });
    },
  },
  patrol: {
    glaze: '#24405f',
    draw: (ctx) => {
      fill(ctx, 'rgba(244,222,134,0.45)', [[176, 72], [238, 40], [238, 106]]);
      disc(ctx, '#e07b2f', 122, 76, 58, 27);
      block(ctx, '#e07b2f', 98, 34, 34, 24);
      fill(ctx, '#b5581f', [[70, 72], [42, 52], [42, 100]]);
      for (const x of [98, 126, 154]) disc(ctx, '#f2e6bd', x, 74, 9), disc(ctx, '#24405f', x, 74, 5.4);
      say(ctx, 'FATHOM PATROL', 128, 138, 25, '#f2c14e', { font: LOUD, wide: 190, edge: '#14283f' });
    },
  },
  moth: {
    glaze: '#3c4a3e',
    draw: (ctx) => {
      say(ctx, 'IT’S NOT A', 128, 26, 17, '#d9ceb0', { font: SANS });
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(128, 84);
        ctx.scale(side, 1);
        fill(ctx, '#c9b78d', [[3, -14], [42, -44], [68, -36], [56, 0], [4, 6]]);
        fill(ctx, '#a89468', [[3, 2], [46, 8], [38, 38], [20, 36]]);
        disc(ctx, '#2c2a22', 42, -20, 8), disc(ctx, '#d9b767', 42, -20, 4.5);
        stroke(ctx, '#c9b78d', 2, [[2, -22], [16, -44]]);
        ctx.restore();
      }
      disc(ctx, '#8d7850', 128, 88, 7, 26);
      say(ctx, 'BUTTERFLY', 128, 148, 24, '#d9ceb0', { font: SANS, wide: 180 });
    },
  },
  spots: {
    glaze: '#e2ddcc',
    draw: (ctx) => {
      const tones = ['#c0503a', '#2f6d7a', '#d99a2b', '#5f7d45'];
      for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) disc(ctx, tones[(i + row * 3) % 4]!, 21.3 + i * 42.67 + (row % 2 ? 21.3 : 0), 24 + row * 43, 13.5);
      for (const row of [1, 3]) disc(ctx, tones[(5 + row * 3) % 4]!, 0, 24 + row * 43, 13.5);
    },
  },
};
/** What colour it is under whatever's on it. */
export const MUG_GLAZES: Readonly<Record<string, string>> = { ...Object.fromEntries(Object.entries(MUGS).map(([look, { glaze }]) => [look, glaze])), cat: '#3a3a3f', frog: '#c9d6c0' };

/** Puts whatever's on a mug onto it. Its handle's at +x and it's 9 cm tall. */
export function decorate(parts: Parts, look: string, glaze: MeshStandardMaterial, picture: (key: string, width: number, height: number, draw: (ctx: Ctx) => void) => Texture): void {
  const print = MUGS[look];
  if (print) {
    const map = picture(`mug-${look}`, 512, 176, (ctx) => {
      block(ctx, print.glaze, 0, 0, 512, 176);
      for (const side of [0, 256]) {
        ctx.save();
        // The picture's stretched sideways by going round, so it's drawn narrower.
        ctx.translate(side + 128, 0);
        ctx.scale(look === 'spots' ? 1 : 0.76, 1);
        ctx.translate(-128, 0);
        print.draw(ctx);
        ctx.restore();
      }
    });
    const round = shiny('#ffffff', 0.28, 0, 0.45);
    round.map = map;
    parts.add(new CylinderGeometry(0.04185, 0.04045, 0.07, pieces(32, 9), 1, true, Math.PI / 2), round, [0, 0.0475, 0]);
  }
  if (look === 'cat') {
    const [pink, white, dark] = [shiny('#c98f8b', 0.4, 0, 0.35), shiny('#e9e4d4', 0.3, 0, 0.45), shiny('#141416', 0.3, 0, 0.5)];
    for (const side of [-1, 1]) {
      parts.add(new ConeGeometry(0.0125, 0.022, pieces(4, 4), 1), glaze, [side * 0.0225, 0.0965, 0.031], [0.12, Math.PI / 4, side * -0.18]);
      parts.add(new ConeGeometry(0.007, 0.014, 4, 1), pink, [side * 0.0228, 0.0945, 0.0362], [0.12, Math.PI / 4, side * -0.18]);
      const turn = side * 0.34;
      const at = (angle: number, y: number, out: number) => [Math.sin(angle) * out, y, Math.cos(angle) * out] as const;
      parts.ball([0.0078, 0.0086, 0.0022], white, at(turn, 0.06, 0.0403), [0, turn, 0], 16);
      parts.ball([0.0024, 0.0066, 0.0014], dark, at(turn, 0.06, 0.0424), [0, turn, 0], 10);
      for (const i of [-1, 0, 1]) parts.rod(0.0005, 0.017, white, at(side * 0.5, 0.0405 + i * 0.0042, 0.0418), [0, side * 0.5, Math.PI / 2 + i * side * 0.16], 5);
      parts.add(new TorusGeometry(0.0042, 0.0008, pieces(6, 4), pieces(12, 6), Math.PI), white, [side * 0.0042, 0.0398, 0.0411], [0, side * 0.1, Math.PI]);
    }
    parts.ball([0.0036, 0.0026, 0.002], pink, [0, 0.0435, 0.041], undefined, 10);
  }
  if (look === 'frog') {
    // Sitting on the bottom, waiting for you to finish.
    const [green, pale, dark] = [shiny('#5f8f43', 0.3, 0, 0.5), shiny('#d7dca6', 0.35, 0, 0.4), shiny('#161a12', 0.2, 0, 0.7)];
    parts.ball([0.0125, 0.01, 0.014], green, [0, 0.0235, 0.001], [-0.5, 0, 0], 18);
    parts.ball([0.0085, 0.007, 0.0065], pale, [0, 0.022, 0.009], undefined, 14);
    parts.ball([0.0105, 0.0066, 0.009], green, [0, 0.0345, 0.006], undefined, 18);
    for (const side of [-1, 1]) {
      parts.ball([0.0036, 0.0036, 0.0036], green, [side * 0.0062, 0.0405, 0.006], undefined, 12);
      parts.ball([0.002, 0.0024, 0.0014], dark, [side * 0.0066, 0.0412, 0.0089], undefined, 8);
      parts.ball([0.0056, 0.0056, 0.0105], green, [side * 0.0128, 0.0185, 0.002], [0, side * 0.5, 0], 12);
      parts.ball([0.0026, 0.0068, 0.0026], green, [side * 0.007, 0.0195, 0.0122], [0.2, 0, side * 0.2], 10);
    }
    parts.add(new TorusGeometry(0.0062, 0.0006, 4, pieces(12, 6), Math.PI), dark, [0, 0.0349, 0.0142], [0.2, 0, Math.PI]);
  }
}

// Tea towels --------------------------------------------------------------------------------

function bird(ctx: Ctx, x: number, y: number, size: number, { back, breast, head, beak = '#3a3028', cap }: { readonly back: string; readonly breast: string; readonly head: string; readonly beak?: string; readonly cap?: string }, way = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * way, size);
  fill(ctx, back, [[-0.5, 0.05], [-1.15, 0.38], [-1.02, 0.52], [-0.3, 0.34]]);
  disc(ctx, breast, 0, 0.12, 0.62, 0.44, -0.25);
  fill(ctx, back, [[0.3, -0.3], [-0.3, -0.16], [-0.72, 0.22], [-0.2, 0.22], [0.26, 0]]);
  disc(ctx, head, 0.46, -0.3, 0.31);
  if (cap) {
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(0.46, -0.3, 0.315, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
  }
  fill(ctx, beak, [[0.74, -0.36], [1.02, -0.26], [0.74, -0.2]]);
  disc(ctx, '#14120f', 0.57, -0.33, 0.048);
  for (const leg of [-0.08, 0.14]) stroke(ctx, '#4f4234', 0.05, [[leg, 0.5], [leg + 0.04, 0.82], [leg + 0.18, 0.84]]);
  ctx.restore();
}

/** 384 by 512, on plain linen. */
const TOWELS: Readonly<Record<string, { readonly linen: string; readonly draw: (ctx: Ctx, rng: Rng) => void }>> = {
  birds: {
    linen: '#dcd6c4',
    draw: (ctx) => {
      say(ctx, 'GARDEN BIRDS', 192, 50, 34, '#3f5640', { font: SERIF, wide: 300 });
      const kinds = [
        ['Robin', { back: '#7a6447', breast: '#cf6a35', head: '#cf6a35' }],
        ['Blue tit', { back: '#5f7f9a', breast: '#dcc65e', head: '#e8e4d4', cap: '#3f6a94' }],
        ['Blackbird', { back: '#24221f', breast: '#2e2b27', head: '#24221f', beak: '#dd9a2c' }],
        ['Wren', { back: '#855c38', breast: '#b8946a', head: '#90673f' }],
        ['Greenfinch', { back: '#6f8248', breast: '#93a25a', head: '#7d8f4e' }],
        ['Some sort of owl', { back: '#8d7a5e', breast: '#d3c3a0', head: '#d8c9a8', beak: '#5b4a34' }],
      ] as const;
      kinds.forEach(([name, look], i) => {
        const [x, y] = [104 + (i % 2) * 176, 128 + Math.floor(i / 2) * 124];
        stroke(ctx, '#6d5b42', 4, [[x - 56, y + 44], [x, y + 40], [x + 60, y + 46]]);
        bird(ctx, x, y + 6, 42, look, i % 2 ? -1 : 1);
        say(ctx, name, x, y + 66, 17, '#3f5640', { font: SERIF, slant: true, wide: 150 });
      });
      ctx.strokeStyle = '#3f5640';
      ctx.lineWidth = 3;
      ctx.strokeRect(22, 22, 340, 468);
    },
  },
  knots: {
    linen: '#d8d6cb',
    draw: (ctx) => {
      block(ctx, '#2c4463', 0, 0, 384, 74);
      say(ctx, 'USEFUL KNOTS', 192, 40, 36, '#e6e0cc', { font: SERIF, wide: 320 });
      const rope = (points: readonly (readonly [number, number])[]) => (stroke(ctx, '#7d6541', 13, points), stroke(ctx, '#cbb383', 9, points));
      const loop = (x: number, y: number, rx: number, ry: number) => {
        for (const [colour, wide] of [['#7d6541', 13], ['#cbb383', 9]] as const) {
          ctx.strokeStyle = colour;
          ctx.lineWidth = wide;
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, 0, 0, 7);
          ctx.stroke();
        }
      };
      const names = ['Reef', 'Bowline', 'Figure of eight', 'Regret'];
      names.forEach((name, i) => {
        const [x, y] = [104 + (i % 2) * 176, 168 + Math.floor(i / 2) * 190];
        if (i === 0) rope([[x - 64, y - 14], [x - 20, y - 14], [x + 18, y + 18], [x + 22, y - 18], [x - 18, y + 16], [x + 64, y + 16]]), loop(x - 2, y, 30, 20);
        if (i === 1) loop(x, y + 18, 26, 34), rope([[x + 2, y - 62], [x + 2, y - 12], [x + 22, y - 2], [x - 20, y + 2], [x - 6, y + 20]]);
        if (i === 2) loop(x - 22, y, 23, 17), loop(x + 22, y, 23, 17), rope([[x - 70, y + 14], [x - 40, y + 12]]), rope([[x + 40, y - 12], [x + 70, y - 14]]);
        if (i === 3) for (let n = 0; n < 7; n++) loop(x + Math.sin(n * 2.4) * 20, y + Math.cos(n * 3.1) * 16, 20 + (n % 3) * 9, 13 + (n % 4) * 7);
        say(ctx, name, x, y + 76, 20, '#2c4463', { font: SERIF, slant: true, wide: 160 });
      });
      block(ctx, '#2c4463', 0, 478, 384, 8);
    },
  },
  cake: {
    linen: '#e2d5c0',
    draw: (ctx) => {
      say(ctx, 'Nan’s Fruit Cake', 192, 52, 38, '#8a3b30', { font: SERIF, slant: true, wide: 330 });
      // A cake with a slice out of it, on a stand.
      disc(ctx, '#b9b3a4', 192, 196, 108, 20);
      block(ctx, '#b9b3a4', 182, 200, 20, 34), disc(ctx, '#b9b3a4', 192, 236, 46, 9);
      fill(ctx, '#7d4a2a', [[108, 128], [108, 184], [276, 184], [276, 128]]);
      disc(ctx, '#7d4a2a', 192, 184, 84, 16), disc(ctx, '#a8683c', 192, 128, 84, 18);
      fill(ctx, '#c98f56', [[192, 128], [214, 146], [214, 202], [192, 186]]);
      fill(ctx, '#b87c46', [[192, 128], [256, 139], [256, 193], [192, 186]]);
      for (let i = 0; i < 12; i++) disc(ctx, i % 3 ? '#4a1f24' : '#c0392f', 199 + ((i * 17) % 52), 146 + ((i * 11) % 38), 3.4);
      for (const [x, y] of [[150, 124], [176, 119], [222, 121], [166, 134]] as const) disc(ctx, '#c0392f', x, y, 6, 4.5);
      const lines = ['8 oz butter, 8 oz brown sugar', '4 eggs, 10 oz flour', '2 lb fruit, soaked overnight', 'Brandy for the fruit', 'Brandy for Nan', 'Slow oven till it’s done', 'Hide from your uncle'];
      lines.forEach((line, i) => say(ctx, line, 192, 276 + i * 30, 19, '#4c352a', { font: SERIF, wide: 320 }));
      ctx.strokeStyle = '#8a3b30';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(18, 18, 348, 476);
      ctx.setLineDash([]);
    },
  },
  cats: {
    linen: '#d9d3c6',
    draw: (ctx) => {
      say(ctx, 'CATS OF THE COAST', 192, 44, 30, '#40383a', { font: SERIF, wide: 320 });
      const coats = ['#2b2a2d', '#c9803e', '#8c8a86', '#e9e3d4', '#6a4a33', '#b9a07c', '#50545c', '#d2a05c', '#3b3330'];
      const names = ['Black', 'Ginger', 'Grey', 'White', 'Brown', 'Biscuit', 'Slate', 'Marmalade', 'Also black'];
      coats.forEach((coat, i) => {
        const [x, y] = [72 + (i % 3) * 120, 126 + Math.floor(i / 3) * 140];
        const way = i % 2 ? -1 : 1;
        if (coat === '#e9e3d4') {
          // Or you'd never see it.
          disc(ctx, '#a89f90', x, y + 22, 29, 31), disc(ctx, '#a89f90', x + way * 4, y - 20, 23, 20);
          for (const side of [-1, 1]) fill(ctx, '#a89f90', [[x + way * 4 + side * 22, y - 20], [x + way * 4 + side * 17, y - 51], [x + way * 4, y - 36]]);
          stroke(ctx, '#a89f90', 13, [[x - way * 26, y + 40], [x - way * 46, y + 30], [x - way * 42, y + 4]]);
        }
        stroke(ctx, coat, 9, [[x - way * 26, y + 40], [x - way * 46, y + 30], [x - way * 42, y + 4]]);
        disc(ctx, coat, x, y + 22, 27, 29);
        disc(ctx, coat, x + way * 4, y - 20, 21, 18);
        for (const side of [-1, 1]) fill(ctx, coat, [[x + way * 4 + side * 19, y - 20], [x + way * 4 + side * 16, y - 47], [x + way * 4 + side * 2, y - 34]]);
        const eye = coat === '#e9e3d4' ? '#4a7f9a' : '#d9c24a';
        for (const side of [-1, 1]) disc(ctx, eye, x + way * 4 + side * 8, y - 22, 4.6, 4), disc(ctx, '#141214', x + way * 4 + side * 8, y - 22, 1.3, 3.6);
        disc(ctx, '#c98f8b', x + way * 4, y - 14, 2.4, 1.8);
        if (i === 1 || i === 7) for (const dy of [8, 20, 32]) stroke(ctx, '#9a5826', 3.5, [[x - 22, y + dy], [x - 8, y + dy + 4]]), stroke(ctx, '#9a5826', 3.5, [[x + 22, y + dy], [x + 8, y + dy + 4]]);
        say(ctx, names[i]!, x, y + 68, 16, '#40383a', { font: SERIF, slant: true, wide: 110 });
      });
    },
  },
  biscuits: {
    linen: '#cfd6cf',
    draw: (ctx, rng) => {
      say(ctx, 'KNOW YOUR', 192, 40, 24, '#7a3b2c', { font: LOUD });
      say(ctx, 'BISCUITS', 192, 76, 44, '#7a3b2c', { font: LOUD });
      const crumb = (x: number, y: number, r: number, many: number, colour: string) => {
        for (let i = 0; i < many; i++) disc(ctx, colour, x + Math.cos(i * 2.4) * r * Math.sqrt(rng()), y + Math.sin(i * 2.4) * r * Math.sqrt(rng()), 2.4);
      };
      const spots = [[100, 160], [284, 160], [100, 288], [284, 288], [100, 416], [284, 416]] as const;
      const names = ['Plain', 'Plain, but with jam', 'The good ones', 'Pink', 'Dog’s', 'Gone soft'];
      spots.forEach(([x, y], i) => {
        if (i === 0) disc(ctx, '#c99a5c', x, y, 42), crumb(x, y, 34, 22, '#9c6f3b');
        if (i === 1) disc(ctx, '#d3a768', x, y, 42), disc(ctx, '#a8262c', x, y, 16), disc(ctx, 'rgba(255,220,210,0.6)', x - 5, y - 6, 4);
        if (i === 2) disc(ctx, '#4a2a1c', x, y, 42), disc(ctx, '#5d3724', x, y, 36), stroke(ctx, '#3a1f14', 3, [[x - 30, y - 12], [x + 30, y - 12]]), stroke(ctx, '#3a1f14', 3, [[x - 34, y + 8], [x + 34, y + 8]]);
        if (i === 3) block(ctx, '#d98f94', x - 50, y - 26, 100, 20), block(ctx, '#f0e4d0', x - 50, y - 6, 100, 11), block(ctx, '#d98f94', x - 50, y + 5, 100, 20);
        if (i === 4) {
          for (const side of [-1, 1]) for (const up of [-1, 1]) disc(ctx, '#a87a46', x + side * 32, y + up * 12, 15);
          block(ctx, '#a87a46', x - 32, y - 12, 64, 24);
        }
        if (i === 5) disc(ctx, '#bda984', x, y + 4, 44, 34, 0.2), crumb(x, y, 30, 12, '#94805c');
        say(ctx, names[i]!, x, y + 62, 17, '#4a3a2e', { font: SERIF, slant: true, wide: 168 });
      });
    },
  },
};
export const towelPrint = (look: string) => TOWELS[look] ?? null;

// Pictures ----------------------------------------------------------------------------------

type Painting = { readonly frame: 'gilt' | 'black' | 'pale' | 'oak'; readonly mount: number; readonly draw: (ctx: Ctx, rng: Rng) => void };
/** 400 by 300. */
const PAINTINGS: Readonly<Record<string, Painting>> = {
  cow: {
    // Square cows are worth more.
    frame: 'oak', mount: 0,
    draw: (ctx, rng) => {
      soft(ctx, 3, (far) => {
        block(far, '#b9c0ae', 0, 0, 400, 300);
        for (let i = 0; i < 9; i++) disc(far, 'rgba(226,218,190,0.5)', rng() * 400, 20 + rng() * 80, 40 + rng() * 40, 12);
        block(far, '#7f8a5a', 0, 176, 400, 130);
        for (const [x, r] of [[20, 44], [64, 30], [372, 50]] as const) disc(far, '#56643e', x, 160, r, r * 0.8);
      });
      block(ctx, '#7a3f26', 92, 92, 206, 104);
      disc(ctx, '#7a3f26', 92, 144, 16, 50), disc(ctx, '#7a3f26', 298, 140, 14, 46);
      for (const [x, y, rx, ry] of [[140, 120, 30, 22], [210, 164, 40, 24], [262, 112, 22, 16]] as const) disc(ctx, '#d9cdb2', x, y, rx, ry, 0.2);
      for (const x of [104, 132, 256, 282]) block(ctx, '#6a3620', x, 190, 11, 46), block(ctx, '#241a14', x, 232, 11, 8);
      fill(ctx, '#7a3f26', [[290, 92], [330, 78], [346, 112], [336, 132], [300, 142]]);
      disc(ctx, '#d9cdb2', 340, 118, 15, 13), disc(ctx, '#3a211a', 348, 116, 2.4), disc(ctx, '#1a120e', 322, 96, 3.4);
      stroke(ctx, '#d8ccaa', 5, [[318, 80], [322, 64], [334, 60]]), stroke(ctx, '#d8ccaa', 5, [[306, 84], [300, 68], [290, 64]]);
      stroke(ctx, '#5d2f1c', 4, [[80, 108], [70, 150], [74, 190]]), disc(ctx, '#3a211a', 74, 194, 5, 10);
      // And the one who grew it, for scale.
      block(ctx, '#2b2f38', 42, 150, 20, 44), block(ctx, '#c9b892', 42, 192, 8, 34), block(ctx, '#c9b892', 54, 192, 8, 34);
      disc(ctx, '#d0a07c', 52, 140, 9, 10), block(ctx, '#1d1a18', 40, 129, 24, 4), block(ctx, '#1d1a18', 44, 112, 16, 18);
      say(ctx, 'The Pride of Saltholme, 1811', 200, 278, 16, '#2e2a1e', { font: SERIF, slant: true, wide: 300 });
    },
  },
  dog: {
    frame: 'gilt', mount: 0,
    draw: (ctx, rng) => {
      soft(ctx, 4, (far) => {
        block(far, '#2e241b', 0, 0, 400, 300);
        disc(far, '#5b4630', 200, 120, 170, 130);
        fill(far, '#5a1f1c', [[0, 0], [90, 0], [40, 300], [0, 300]]);
      });
      fill(ctx, '#1e2b4a', [[92, 300], [116, 214], [160, 190], [240, 190], [284, 214], [308, 300]]);
      for (let i = 0; i < 6; i++) disc(ctx, '#d1a542', 200, 226 + i * 14, 4);
      stroke(ctx, '#d1a542', 7, [[146, 196], [182, 250], [200, 262], [218, 250], [254, 196]]), disc(ctx, '#d1a542', 200, 268, 13), disc(ctx, '#a3262c', 200, 268, 7);
      // A ruff, in folds.
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        disc(ctx, i % 2 ? '#e9e3d2' : '#c9c1ac', 200 + Math.cos(a) * 66, 190 + Math.sin(a) * 20, 14, 11, a);
      }
      disc(ctx, '#dcd4c0', 200, 188, 56, 15);
      for (const side of [-1, 1]) fill(ctx, '#7a5433', [[200 + side * 38, 70], [200 + side * 74, 92], [200 + side * 72, 158], [200 + side * 48, 146]]);
      disc(ctx, '#a87a4c', 200, 112, 50, 56), disc(ctx, '#e2d3b4', 200, 142, 28, 34);
      fill(ctx, '#e2d3b4', [[192, 60], [208, 60], [212, 130], [188, 130]]);
      disc(ctx, '#1c1512', 200, 130, 12, 8), stroke(ctx, '#3a2a1e', 3, [[200, 138], [200, 154], [184, 160]]), stroke(ctx, '#3a2a1e', 3, [[200, 154], [216, 160]]);
      for (const side of [-1, 1]) disc(ctx, '#1c1512', 200 + side * 22, 104, 7.5, 8), disc(ctx, '#f2ead8', 200 + side * 22 - 2, 101, 2.2), stroke(ctx, '#6a4729', 4, [[200 + side * 32, 90], [200 + side * 16, 88]]);
      for (let i = 0; i < 260; i++) {
        const [x, y] = [200 + between(rng, -46, 46), between(rng, 66, 156)];
        stroke(ctx, rng() < 0.5 ? 'rgba(60,40,22,0.16)' : 'rgba(240,220,180,0.12)', 1, [[x, y], [x + 4, y + 9]]);
      }
    },
  },
  squares: {
    frame: 'black', mount: 0.026,
    draw: (ctx, rng) => {
      block(ctx, '#ded6c2', 0, 0, 400, 300);
      const tones = ['#b8412f', '#1f3d5c', '#d9a02c', '#2c2a28', '#e7e0cf', '#4f7a73'];
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 4; i++) {
          const [x, y] = [18 + i * 92, 14 + row * 92];
          [84, 58, 32].forEach((size, ring) => block(ctx, tones[Math.floor((i * 2 + row * 3 + ring * 2 + (i * row) / 2) % 6)]!, x + (84 - size) / 2 + between(rng, -2, 2), y + (84 - size) / 2 + between(rng, -2, 2), size, size));
        }
    },
  },
  pier: {
    frame: 'pale', mount: 0.03,
    draw: (ctx, rng) => {
      soft(ctx, 5, (far) => {
        const sky = far.createLinearGradient(0, 0, 0, 300);
        for (const [at, tone] of [[0, '#8fa6b4'], [0.35, '#d9c6b0'], [0.55, '#e5b48c'], [0.56, '#6d93a0'], [1, '#3d6674']] as const) sky.addColorStop(at, tone);
        far.fillStyle = sky;
        far.fillRect(0, 0, 400, 300);
        for (let i = 0; i < 12; i++) disc(far, 'rgba(244,232,214,0.4)', rng() * 400, 20 + rng() * 110, 30 + rng() * 50, 8 + rng() * 8);
      });
      for (let i = 0; i < 90; i++) stroke(ctx, rng() < 0.5 ? 'rgba(232,206,176,0.5)' : 'rgba(38,70,84,0.35)', 1.6, ((x: number, y: number) => [[x, y], [x + 14 + rng() * 20, y]] as const)(rng() * 400, 176 + rng() * 120));
      const dark = '#3b4248';
      fill(ctx, dark, [[0, 142], [290, 156], [290, 162], [0, 156]]);
      for (let x = 8; x < 290; x += 21) stroke(ctx, dark, 3, [[x, 150], [x, 196 - x * 0.06]]), stroke(ctx, dark, 1.4, [[x, 156], [x + 21, 184 - x * 0.05]]);
      fill(ctx, '#57616a', [[196, 153], [196, 126], [212, 110], [250, 110], [266, 126], [266, 156]]), fill(ctx, '#a34a3c', [[190, 128], [214, 102], [248, 102], [272, 128]]);
      fill(ctx, '#57616a', [[60, 146], [60, 128], [110, 128], [110, 149]]), fill(ctx, '#4f7a73', [[54, 130], [84, 112], [116, 130]]);
      stroke(ctx, dark, 2, [[231, 102], [231, 84]]), fill(ctx, '#a34a3c', [[231, 84], [248, 89], [231, 94]]);
      for (const [x, y] of [[310, 60], [330, 72], [292, 78], [140, 40]] as const) stroke(ctx, '#4c545a', 2, [[x - 8, y - 4], [x, y], [x + 8, y - 4]]);
      say(ctx, 'E. Marsh', 356, 284, 12, 'rgba(240,226,200,0.8)', { font: SERIF, slant: true });
    },
  },
  chips: {
    // In the manner of an old master, who was hungry.
    frame: 'gilt', mount: 0,
    draw: (ctx, rng) => {
      soft(ctx, 4, (far) => {
        block(far, '#1d1813', 0, 0, 400, 300);
        disc(far, '#4a3a26', 130, 90, 180, 110);
        block(far, '#3b2617', 0, 204, 400, 96);
        fill(far, '#8f8a78', [[40, 204], [210, 204], [170, 300], [20, 300]]);
      });
      fill(ctx, '#d9d2bd', [[110, 232], [132, 132], [250, 118], [292, 226], [200, 252]]);
      fill(ctx, '#b9b099', [[110, 232], [132, 132], [160, 150], [150, 240]]);
      for (let i = 0; i < 34; i++) {
        const [x, y, a] = [150 + rng() * 104, 112 + rng() * 52, between(rng, -1.1, 1.1)];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        block(ctx, ['#d8a544', '#e6bd63', '#b87f2e'][i % 3]!, -5, -28, 10, 56);
        block(ctx, 'rgba(255,240,190,0.5)', -4, -26, 2.5, 50);
        ctx.restore();
      }
      fill(ctx, '#e4dcc6', [[132, 166], [196, 186], [264, 158], [292, 226], [200, 252], [112, 232]]);
      say(ctx, 'NEWS', 200, 214, 22, 'rgba(50,44,36,0.5)', { font: SERIF, lean: -0.06 });
      fill(ctx, '#3a2d1f', [[306, 246], [306, 142], [314, 120], [314, 92], [330, 92], [330, 120], [338, 142], [338, 246]]), block(ctx, 'rgba(230,200,150,0.5)', 311, 146, 4, 80), block(ctx, '#d8c9a2', 306, 172, 32, 34);
      say(ctx, 'VINEGAR', 322, 189, 8, '#3a2d1f', { font: SERIF });
      disc(ctx, '#c9b64a', 74, 236, 27, 18), disc(ctx, '#e8dd8c', 74, 234, 20, 12);
      stroke(ctx, '#8f8f88', 4, [[240, 262], [330, 276]]), stroke(ctx, '#d3d0c2', 1.5, [[240, 260], [330, 274]]);
    },
  },
};
export const paintingOf = (look: string) => PAINTINGS[look] ?? null;
export const frameOf = (frame: Painting['frame']): MeshStandardMaterial | null =>
  frame === 'gilt' ? shiny('#a8863f', 0.42, 0.6, 0.75) : frame === 'black' ? shiny('#1e1d1f', 0.4, 0, 0.4) : frame === 'pale' ? dull('#cfc8b6', 0.7) : null;
/** So it looks as if it was painted by hand, and then hung over a fire. */
export const aged = (ctx: Ctx, seed: number) => speckle(ctx, makeRng(seed), 3000, 0.1);

// Gnomes ------------------------------------------------------------------------------------

type Gnome = { readonly hat: string; readonly coat: string; readonly skin?: string; readonly beard?: string; readonly dark?: string; readonly base?: string; readonly metal?: number; readonly bare?: true };
export const GNOMES: Readonly<Record<string, Gnome>> = {
  red: { hat: '#8d3429', coat: '#4a607a' },
  blue: { hat: '#3f5778', coat: '#7e5a34' },
  green: { hat: '#4c6340', coat: '#8a4032' },
  fishing: { hat: '#b8862f', coat: '#4f6b4a' },
  gold: { hat: '#c29a3c', coat: '#c29a3c', skin: '#c29a3c', beard: '#d3b057', dark: '#8f6e24', base: '#c29a3c', metal: 0.8 },
  astronaut: { hat: '#d5d2c8', coat: '#d5d2c8', dark: '#8a8f94', base: '#8d8a84', bare: true },
  pirate: { hat: '#1f1e22', coat: '#7a2530', beard: '#2f2a28', base: '#a58e5e', bare: true },
  zombie: { hat: '#5b3a33', coat: '#4c4f4a', skin: '#8ea06f', beard: '#8f8a72' },
  deckchair: { hat: '#c2603a', coat: '#c99a7c', skin: '#c99a7c', base: '#c9b27e' },
};
/** What makes it more than a gnome. It stands 26 cm high, on its base, facing +z. */
export function gnomeExtras(parts: Parts, look: string, { hat, coat, skin, dark }: { readonly hat: MeshStandardMaterial; readonly coat: MeshStandardMaterial; readonly skin: MeshStandardMaterial; readonly dark: MeshStandardMaterial }): void {
  if (look === 'fishing') {
    const [wood, line, fish] = [shiny('#6a4a2c', 0.6, 0, 0.3), dull('#cfcabb', 0.6), shiny('#7f9aa6', 0.3, 0.3, 0.7)];
    parts.add(tube([[0.046, 0.066, 0.03], [0.053, 0.11, 0.042], [0.055, 0.17, 0.055], [0.051, 0.196, 0.065]], 0.0024, 20, 7), wood);
    parts.rod(0.0006, 0.118, line, [0.051, 0.137, 0.065], undefined, 5);
    parts.ball([0.0065, 0.017, 0.0105], fish, [0.051, 0.064, 0.065], undefined, 16);
    parts.add(new ConeGeometry(0.0095, 0.014, pieces(8, 4)), fish, [0.051, 0.044, 0.065]);
    parts.ball([0.0016, 0.0016, 0.0016], dark, [0.0455, 0.071, 0.068], undefined, 6).ball([0.0016, 0.0016, 0.0016], dark, [0.0565, 0.071, 0.068], undefined, 6);
  }
  if (look === 'astronaut') {
    const [glass, pack, red] = [shiny('#a9c4cc', 0.08, 0.1, 1), shiny('#a9a8a2', 0.5, 0, 0.4), shiny('#b5382e', 0.45, 0, 0.4)];
    glass.transparent = true;
    glass.opacity = 0.3;
    parts.add(new SphereGeometry(0.049, pieces(28, 9), pieces(20, 7)), glass, [0, 0.165, 0.006]);
    parts.add(new TorusGeometry(0.037, 0.0055, pieces(8, 4), pieces(28, 9)), pack, [0, 0.129, 0.004], [Math.PI / 2, 0, 0]);
    parts.box([0.062, 0.07, 0.026], pack, [0, 0.092, -0.053]);
    for (const side of [-1, 1]) parts.add(tube([[side * 0.022, 0.06, -0.05], [side * 0.052, 0.064, -0.02], [side * 0.03, 0.084, 0.044]], 0.0036, 18, 7), pack);
    parts.box([0.03, 0.018, 0.006], pack, [0, 0.094, 0.049]).box([0.006, 0.006, 0.003], red, [-0.007, 0.095, 0.0528]).box([0.006, 0.006, 0.003], shiny('#3f8a5c', 0.45, 0, 0.4), [0.005, 0.095, 0.0528]);
    // His own hat wouldn't go under it, so it's on top.
    parts.turned([[0.022, 0.208], [0.0205, 0.215], [0.01, 0.24], [0, 0.258]], red, [0, 0, 0.004]);
    parts.rod(0.0011, 0.075, pack, [0.053, 0.08, 0.036], undefined, 6).box([0.001, 0.02, 0.03], red, [0.053, 0.108, 0.051]);
  }
  if (look === 'pirate') {
    const [gold, steel, bone] = [shiny('#c29a3c', 0.35, 0.7, 0.8), shiny('#a9adb0', 0.25, 0.8, 0.9), shiny('#e2dcca', 0.5, 0, 0.3)];
    // Three corners to it, turned up all round.
    parts.ball([0.033, 0.032, 0.033], hat, [0, 0.184, -0.002], undefined, 20);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      parts.ball([0.046, 0.021, 0.0075], hat, [Math.sin(a) * 0.03, 0.19, Math.cos(a) * 0.03 - 0.002], [-0.28, a, 0], 18);
    }
    parts.ball([0.0078, 0.0068, 0.0025], bone, [0, 0.196, 0.0375], [-0.28, 0, 0], 12);
    for (const side of [-1, 1]) parts.rod(0.0011, 0.026, bone, [0, 0.1865, 0.039], [-0.28, 0, side * 1.1], 6).ball([0.0013, 0.0018, 0.001], dark, [side * 0.0028, 0.1965, 0.0398], undefined, 6);
    parts.ball([0.0068, 0.0062, 0.0022], dark, [0.0112, 0.163, 0.0292], [0, 0.35, 0], 12);
    parts.add(tube([[0.031, 0.176, 0.006], [0.012, 0.166, 0.0302], [-0.014, 0.1745, 0.0285], [-0.031, 0.1785, 0.004]], 0.0011, 20, 5), dark);
    parts.add(tube([[-0.052, 0.068, 0.034], [-0.06, 0.1, 0.045], [-0.056, 0.136, 0.05], [-0.046, 0.166, 0.048]], 0.0025, 18, 6), steel).ball([0.0085, 0.0045, 0.0085], gold, [-0.0515, 0.072, 0.0355], undefined, 12);
    parts.add(new TorusGeometry(0.0042, 0.0009, 5, pieces(14, 7)), gold, [-0.0315, 0.147, 0.006], [0, Math.PI / 2, 0]);
    parts.turned([[0, 0.233], [0.0105, 0.233], [0.0095, 0.242], [0.005, 0.25], [0, 0.257]], shiny('#3f8a5c', 0.5, 0, 0.35), [-0.014, -0.0235, 0]);
  }
  if (look === 'zombie') {
    const [red, pale] = [shiny('#6a1f1c', 0.45, 0, 0.4), shiny('#d9dcc0', 0.3, 0, 0.5)];
    for (const side of [-1, 1]) parts.rod(0.0115, 0.036, coat, [side * 0.036, 0.107 + side * 0.006, 0.041], [Math.PI / 2 - 0.1, 0, 0], 12).ball([0.01, 0.0075, 0.014], skin, [side * 0.036, 0.108 + side * 0.006, 0.063], undefined, 12);
    parts.ball([0.0062, 0.0062, 0.004], pale, [0.0112, 0.163, 0.0265], undefined, 12).ball([0.0016, 0.0016, 0.0016], dark, [0.0118, 0.162, 0.0305], undefined, 6);
    parts.ball([0.012, 0.0075, 0.004], dark, [0, 0.14, 0.0385], undefined, 12);
    for (const [x, y, z, r] of [[0.012, 0.13, 0.039, 0.0045], [-0.008, 0.121, 0.0395, 0.006], [-0.02, 0.085, 0.045, 0.008]] as const) parts.ball([r, r * 1.5, 0.002], red, [x, y, z], [0.1, x * 8, 0], 10);
    for (const x of [-0.004, 0.005]) parts.box([0.003, 0.0045, 0.002], pale, [x, 0.143, 0.0422]);
  }
  if (look === 'deckchair') {
    // On holiday, in nothing but his trunks and his belt.
    const [trunks, rubber, black] = [shiny('#2f6d7a', 0.55, 0, 0.3), shiny('#d8a02e', 0.4, 0, 0.45), shiny('#161618', 0.15, 0, 0.9)];
    parts.turned([[0.0495, 0.026], [0.0525, 0.046], [0.0525, 0.066], [0.047, 0.067]], trunks, [0, 0, 0]);
    parts.add(new TorusGeometry(0.056, 0.0118, pieces(12, 5), pieces(32, 9)), rubber, [0, 0.079, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) parts.add(new TorusGeometry(0.0121, 0.0022, 5, pieces(14, 6)), shiny('#e4dfd0', 0.4, 0, 0.45), [Math.sin(i * 1.047) * 0.056, 0.079, Math.cos(i * 1.047) * 0.056], [0, i * 1.047 + Math.PI / 2, 0]);
    parts.ball([0.0088, 0.0072, 0.0026], black, [0.0112, 0.163, 0.0292], [0, 0.32, 0], 14).ball([0.0088, 0.0072, 0.0026], black, [-0.0112, 0.163, 0.0292], [0, -0.32, 0], 14).box([0.008, 0.0016, 0.002], black, [0, 0.165, 0.0315]);
  }
}
