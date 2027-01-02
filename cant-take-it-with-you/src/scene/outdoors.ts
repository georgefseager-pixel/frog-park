/** Textures for the street: brick, slabs, tarmac, grass, roof tiles, hedges and the sky. */
import { type Texture } from 'three';
import { once, paint, single, soft, speckle, tiled, type Ctx } from '../art/paint';
import { between, makeRng, type Rng } from '../rng';
import { HAZE } from '../tuning';

const BRICKS = { red: [120, 82, 70], brown: [112, 96, 84], buff: [142, 128, 108], grey: [122, 118, 110] } as const;
export type Brick = keyof typeof BRICKS;

export const brick = (kind: string): Texture =>
  once(`brick-${kind}`, () => {
    const [r, g, b] = BRICKS[(kind in BRICKS ? kind : 'red') as Brick];
    const rng = makeRng(71 + kind.length);
    return tiled(
      paint(720, 600, (ctx) => {
        ctx.fillStyle = '#a39a87';
        ctx.fillRect(0, 0, 720, 600);
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 4; col++) {
            const tone = between(rng, -15, 13);
            const x = col * 180 + (row % 2) * 90;
            for (const at of [x, x - 720]) {
              ctx.fillStyle = `rgb(${r + tone}, ${g + tone * 0.9}, ${b + tone * 0.8})`;
              ctx.fillRect(at + 4, row * 75 + 4, 171, 66);
              ctx.fillStyle = 'rgba(255,240,214,0.08)';
              ctx.fillRect(at + 4, row * 75 + 4, 171, 5);
              ctx.fillStyle = 'rgba(24,14,8,0.16)';
              ctx.fillRect(at + 4, row * 75 + 63, 171, 7);
            }
          }
        }
        speckle(ctx, rng, 12000, 0.14);
      }),
      [0.9, 0.6],
    );
  });

export const slabs = (): Texture =>
  once('slabs', () => {
    const rng = makeRng(83);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#5d584c';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 2; col++) {
            const tone = between(rng, -9, 9);
            const x = col * 512 + (row % 2) * 256;
            for (const at of [x, x - 1024]) {
              ctx.fillStyle = `rgb(${141 + tone}, ${136 + tone}, ${122 + tone})`;
              ctx.fillRect(at + 5, row * 341 + 5, 502, 331);
            }
          }
        }
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = `rgba(${rng() < 0.5 ? '60,56,46' : '196,190,172'},${between(rng, 0.04, 0.12)})`;
          ctx.beginPath();
          ctx.ellipse(rng() * 1024, rng() * 1024, between(rng, 8, 60), between(rng, 6, 40), rng() * 3, 0, 7);
          ctx.fill();
        }
        // Weeds along the joins: nobody's been by with a hoe.
        for (let i = 0; i < 500; i++) {
          const y = Math.floor(rng() * 3) * 341 + between(rng, -5, 8);
          ctx.fillStyle = `rgba(${between(rng, 78, 116)},${between(rng, 94, 122)},56,0.7)`;
          ctx.beginPath();
          ctx.arc(rng() ** 2 * 1024, y, between(rng, 1, 5), 0, 7);
          ctx.fill();
        }
        speckle(ctx, rng, 16000, 0.12);
      }),
      [1.8, 1.8],
    );
  });

export const tarmac = (): Texture =>
  once('tarmac', () => {
    const rng = makeRng(91);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#6c695f';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = `rgba(${rng() < 0.5 ? '44,42,38' : '140,134,120'},0.05)`;
          ctx.beginPath();
          ctx.ellipse(rng() * 1024, rng() * 1024, between(rng, 40, 200), between(rng, 30, 120), rng() * 3, 0, 7);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(38,36,32,0.5)';
        for (let i = 0; i < 9; i++) {
          let [x, y] = [rng() * 1024, rng() * 1024];
          ctx.lineWidth = between(rng, 1, 3);
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let k = 0; k < 9; k++) ctx.lineTo((x += between(rng, -40, 52)), (y += between(rng, -30, 42)));
          ctx.stroke();
        }
        speckle(ctx, rng, 60000, 0.2);
      }),
      [3, 3],
    );
  });

export const grass = (): Texture =>
  once('grass', () => {
    const rng = makeRng(101);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#737349';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 26000; i++) {
          const [x, y, long, lean] = [rng() * 1024, rng() * 1024, between(rng, 9, 30), between(rng, -9, 9)];
          const light = rng();
          ctx.strokeStyle = `rgba(${84 + light * 84}, ${90 + light * 72}, ${46 + light * 42}, 0.6)`;
          ctx.lineWidth = between(rng, 1, 2.6);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + lean, y - long);
          ctx.stroke();
        }
      }),
      [1.6, 1.6],
    );
  });

export const leaves = (): Texture =>
  once('leaves', () => {
    const rng = makeRng(103);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#3b4128';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 9000; i++) {
          const deep = i / 9000;
          const [x, y] = [rng() * 1024, rng() * 1024];
          const light = deep * 0.75 + rng() * 0.3;
          ctx.fillStyle = `rgb(${52 + light * 74}, ${62 + light * 74}, ${36 + light * 46})`;
          const [a, b, turn] = [between(rng, 9, 17), between(rng, 5, 8), rng() * Math.PI];
          for (const [ox, oy] of [[0, 0], [x < 20 ? 1024 : x > 1004 ? -1024 : 0, y < 20 ? 1024 : y > 1004 ? -1024 : 0]] as const) {
            ctx.beginPath();
            ctx.ellipse(x + ox, y + oy, a, b, turn, 0, 7);
            ctx.fill();
          }
        }
      }),
      [0.9, 0.9],
    );
  });

/** A handful of twigs with the leaves still on, and nothing behind them. */
export const spray = (): Texture =>
  once('spray', () => {
    const rng = makeRng(109);
    return single(
      paint(512, 512, (ctx) => {
        ctx.clearRect(0, 0, 512, 512);
        const sprigs = Array.from({ length: 13 }, (_, i) => ({ way: (i / 13) * Math.PI * 2 + rng() * 0.4, long: between(rng, 150, 238) }));
        ctx.strokeStyle = '#4a4030';
        ctx.lineWidth = 3;
        for (const { way, long } of sprigs) {
          ctx.beginPath();
          ctx.moveTo(256, 256);
          ctx.lineTo(256 + Math.cos(way) * long, 256 + Math.sin(way) * long);
          ctx.stroke();
        }
        for (let i = 0; i < 2100; i++) {
          // Most along the twigs, thinning out to the ends of them, and the rest in the middle.
          const { way, long } = sprigs[Math.floor(rng() * sprigs.length)]!;
          const out = rng() ** 0.75 * long;
          const spread = (1 - out / 260) * 46 + 9;
          const [x, y] = [256 + Math.cos(way) * out + (rng() - 0.5) * 2 * spread, 256 + Math.sin(way) * out + (rng() - 0.5) * 2 * spread];
          const light = (i / 2100) * 0.7 + rng() * 0.35;
          ctx.fillStyle = `rgb(${44 + light * 78}, ${56 + light * 78}, ${30 + light * 44})`;
          ctx.beginPath();
          ctx.ellipse(x, y, between(rng, 7, 12), between(rng, 3.5, 5.5), rng() * Math.PI, 0, 7);
          ctx.fill();
        }
      }),
    );
  });

/** One ivy leaf, five points to it and pale along the veins, with its tip at the bottom. */
function ivyLeaf(ctx: Ctx, rng: Rng, x: number, y: number, size: number, turn: number, light: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  const points = [[0, 1], [0.66, 0.3], [0.62, -0.42]] as const;
  const dips = [[0.3, 0.42], [0.44, 0.02], [0.26, -0.5]] as const;
  ctx.beginPath();
  ctx.moveTo(0, -0.34);
  for (const side of [1, -1]) {
    const order = side > 0 ? [2, 1, 0] : [0, 1, 2];
    for (const k of order) {
      const [px, py] = points[k]!;
      const before = side > 0 ? (k === 2 ? dips[2] : dips[k]) : k === 0 ? null : dips[k - 1];
      if (before) ctx.quadraticCurveTo(side * (before[0] + 0.06), before[1], side * px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.quadraticCurveTo(-0.32, -0.56, 0, -0.34);
  const [r, g, b] = [40 + light * 62, 56 + light * 66, 32 + light * 36];
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fill();
  // One half is always a little more in the light.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = `rgba(255, 250, 200, ${0.05 + rng() * 0.07})`;
  ctx.fillRect(0, -1, 1, 2.2);
  ctx.restore();
  ctx.strokeStyle = `rgba(${r + 62}, ${g + 58}, ${b + 46}, 0.75)`;
  ctx.lineWidth = 0.045;
  ctx.beginPath();
  for (const [vx, vy] of [[0, 0.82], [0.5, 0.23], [-0.5, 0.23], [0.44, -0.34], [-0.44, -0.34]] as const) {
    ctx.moveTo(0, -0.3);
    ctx.lineTo(vx, vy);
  }
  ctx.stroke();
  ctx.restore();
}

/** A sprig of ivy, hanging, with nothing behind it. */
export const ivyLeaves = (): Texture =>
  once('ivy', () => {
    const rng = makeRng(131);
    return single(
      paint(512, 512, (ctx) => {
        ctx.clearRect(0, 0, 512, 512);
        ctx.strokeStyle = '#4c4a30';
        ctx.lineWidth = 5;
        const spots = [[256, 92], [150, 128], [362, 120], [214, 172], [316, 186], [108, 222], [404, 228], [254, 250], [172, 292], [342, 300], [230, 350], [300, 384], [136, 372], [256, 430]] as const;
        for (const [x, y] of spots) {
          ctx.beginPath();
          ctx.moveTo(256, 40);
          ctx.quadraticCurveTo(256, y * 0.6, x, y - 30);
          ctx.stroke();
        }
        // From the back to the front, the further out the lighter.
        const order = spots.map((spot, i) => ({ spot, light: (i * 5) % 14 })).sort((a, b) => a.light - b.light);
        for (const { spot: [x, y], light } of order) {
          const [size, turn] = [between(rng, 50, 72), (256 - x) * 0.0026 + between(rng, -0.35, 0.35)];
          ivyLeaf(ctx, rng, x + between(rng, -12, 12), y + between(rng, -10, 10), size, turn, light / 14);
        }
      }),
    );
  });

export const roofTiles = (): Texture =>
  once('roof', () => {
    const rng = makeRng(107);
    return tiled(
      paint(800, 800, (ctx) => {
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const tone = between(rng, -11, 11);
            const x = col * 100 + (row % 2) * 50;
            for (const at of [x, x - 800]) {
              ctx.fillStyle = `rgb(${112 + tone}, ${84 + tone}, ${68 + tone})`;
              ctx.fillRect(at, row * 100, 100, 100);
              ctx.fillStyle = 'rgba(20,12,8,0.45)';
              ctx.fillRect(at, row * 100, 4, 100);
              ctx.fillRect(at, row * 100 + 88, 100, 12);
            }
          }
        }
        for (let i = 0; i < 150; i++) {
          ctx.fillStyle = `rgba(136,140,92,${between(rng, 0.08, 0.3)})`;
          ctx.beginPath();
          ctx.arc(rng() * 800, rng() * 800, between(rng, 4, 26), 0, 7);
          ctx.fill();
        }
        speckle(ctx, rng, 14000, 0.14);
      }),
      [2, 2],
    );
  });

/** All the way round: low sun in haze, with trees showing through it. The sun is at the middle. */
export const sky = (): Texture => once('sky', paintSky);
function paintSky(): Texture {
  const rng = makeRng(113);
  return single(
    paint(2048, 1024, (ctx: Ctx) => {
      const { width, height } = ctx.canvas;
      const horizon = height / 2;
      const up = ctx.createLinearGradient(0, 0, 0, horizon);
      up.addColorStop(0, '#a9b3b6');
      up.addColorStop(0.55, '#c4c5bc');
      up.addColorStop(0.85, '#d9d0b9');
      up.addColorStop(1, HAZE.colour);
      ctx.fillStyle = up;
      ctx.fillRect(0, 0, width, horizon);
      ctx.fillStyle = HAZE.colour;
      ctx.fillRect(0, horizon - 1, width, horizon + 1);
      const [sx, sy] = [width / 2, horizon - 150];
      const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 470);
      glow.addColorStop(0, 'rgba(255,248,226,1)');
      glow.addColorStop(0.05, 'rgba(255,242,210,0.85)');
      glow.addColorStop(0.25, 'rgba(255,232,190,0.4)');
      glow.addColorStop(1, 'rgba(255,226,180,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, horizon);
      soft(ctx, 5, (far) => {
        for (let i = 0; i < 52; i++) {
          far.fillStyle = `rgba(196,192,170,${between(rng, 0.5, 0.8)})`;
          far.fillRect(rng() * width, horizon - 2, 60, 4);
          far.beginPath();
          far.ellipse(rng() * width, horizon - 6, between(rng, 26, 80), between(rng, 16, 44), 0, Math.PI, 0);
          far.fill();
        }
      });
      const mist = ctx.createLinearGradient(0, horizon - 40, 0, horizon);
      mist.addColorStop(0, 'rgba(217,207,182,0)');
      mist.addColorStop(1, HAZE.colour);
      ctx.fillStyle = mist;
      ctx.fillRect(0, horizon - 40, width, 41);
    }),
  );
}

export const carpet = (): Texture =>
  once('carpet', () => {
    const rng = makeRng(127);
    return tiled(
      paint(512, 512, (ctx) => {
        ctx.fillStyle = '#7d5f4a';
        ctx.fillRect(0, 0, 512, 512);
        // Big faded leaves, the sort that hides everything.
        for (let col = 0; col < 2; col++) {
          for (let row = 0; row < 2; row++) {
            const [cx, cy] = [col * 256 + 128, row * 256 + 128 * ((col % 2) + 0.5)];
            for (let i = 0; i < 7; i++) {
              const turn = (i / 7) * Math.PI * 2 + col;
              ctx.fillStyle = i % 2 ? 'rgba(150,120,78,0.5)' : 'rgba(84,72,50,0.5)';
              ctx.beginPath();
              ctx.ellipse(cx + Math.cos(turn) * 52, cy + Math.sin(turn) * 52, 46, 17, turn, 0, 7);
              ctx.fill();
            }
            ctx.fillStyle = 'rgba(166,134,88,0.55)';
            ctx.beginPath();
            ctx.arc(cx, cy, 17, 0, 7);
            ctx.fill();
          }
        }
        for (let i = 0; i < 26000; i++) {
          ctx.fillStyle = rng() < 0.5 ? `rgba(30,20,12,${rng() * 0.3})` : `rgba(236,212,174,${rng() * 0.2})`;
          ctx.fillRect(rng() * 512, rng() * 512, 2, 2);
        }
      }),
      [0.8, 0.8],
    );
  });

/** Hall paper: narrow stripes, darker by the light switch. */
export const stripes = (): Texture =>
  once('stripes', () => {
    const rng = makeRng(131);
    return tiled(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = '#b3a583';
        ctx.fillRect(0, 0, 256, 256);
        for (let x = 0; x < 256; x += 64) {
          ctx.fillStyle = 'rgba(126,110,78,0.5)';
          ctx.fillRect(x, 0, 24, 256);
          ctx.fillStyle = 'rgba(226,214,180,0.4)';
          ctx.fillRect(x + 38, 0, 4, 256);
          ctx.fillRect(x + 48, 0, 4, 256);
        }
        speckle(ctx, rng, 2600, 0.06);
      }),
      [0.3, 0.3],
    );
  });

/** Woodchip, painted over again and again. */
export const woodchip = (): Texture =>
  once('woodchip', () => {
    const rng = makeRng(137);
    return tiled(
      paint(512, 512, (ctx) => {
        ctx.fillStyle = '#bdb69c';
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 2600; i++) {
          const [x, y, turn] = [rng() * 512, rng() * 512, rng() * 3];
          for (const [dx, tone] of [[1.4, 'rgba(70,62,44,0.2)'], [0, 'rgba(238,232,212,0.3)']] as const) {
            ctx.fillStyle = tone;
            ctx.beginPath();
            ctx.ellipse(x + dx, y + dx, 5, 2, turn, 0, 7);
            ctx.fill();
          }
        }
        speckle(ctx, rng, 3000, 0.05);
      }),
      [0.7, 0.7],
    );
  });

/** And through the front of a shop: shelves going back into the dark, with most of what was on them gone. */
/** `settees` is a showroom's, and anything else has shelves in it. */
export const shopPane = (settees = false): Texture =>
  once(settees ? 'pane-settees' : 'pane-shop', () => {
    const rng = makeRng(643);
    return single(
      paint(512, 300, (ctx) => {
        const dim = ctx.createLinearGradient(0, 0, 0, 300);
        dim.addColorStop(0, '#4d4c45');
        dim.addColorStop(0.5, '#2b2b27');
        dim.addColorStop(1, '#1b1b18');
        ctx.fillStyle = dim;
        ctx.fillRect(0, 0, 512, 300);
        // Backs of settees, and a lamp or two standing over them.
        if (settees) for (const [x, wide, colour] of [[-30, 170, '#5a4a3a'], [196, 120, '#3f4a40'], [352, 190, '#5c4038']] as const) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.roundRect(x, 206, wide, 84, 16);
          ctx.roundRect(x - 12, 232, 34, 60, 12);
          ctx.roundRect(x + wide - 22, 232, 34, 60, 12);
          ctx.fill();
          ctx.fillStyle = 'rgba(170,160,136,0.34)';
          ctx.fillRect(x + wide + 18, 126, 3, 150);
          ctx.beginPath();
          ctx.moveTo(x + wide + 6, 96);
          ctx.lineTo(x + wide + 33, 96);
          ctx.lineTo(x + wide + 44, 130);
          ctx.lineTo(x + wide - 5, 130);
          ctx.fill();
        }
        else for (const [x, wide, top] of [[24, 120, 84], [196, 104, 104], [356, 132, 78]] as const) {
          for (let y = top; y < 270; y += 42) {
            ctx.fillStyle = 'rgba(150,140,118,0.34)';
            ctx.fillRect(x, y, wide, 3);
            for (let at = x + 4; at < x + wide - 12; at += between(rng, 8, 30)) {
              const [w, h] = [between(rng, 5, 13), between(rng, 8, 26)];
              ctx.fillStyle = `rgba(${Math.round(between(rng, 90, 170))},${Math.round(between(rng, 80, 140))},${Math.round(between(rng, 60, 120))},0.4)`;
              ctx.fillRect(at, y - h, w, h);
            }
          }
        }
        // The sky in the glass, over the roofs opposite.
        const glare = ctx.createLinearGradient(0, 0, 0, 150);
        glare.addColorStop(0, 'rgba(222,212,186,0.5)');
        glare.addColorStop(1, 'rgba(222,212,186,0.16)');
        ctx.fillStyle = glare;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(512, 0);
        ctx.lineTo(512, 92);
        for (let x = 512; x >= 0; x -= 32) ctx.lineTo(x, 92 + between(rng, -14, 20));
        ctx.fill();
      }),
    );
  });

/** A window from outside in the morning: the sky in the glass, a curtain each side, and not much else. */
export const pane = (curtains: string): Texture =>
  once(`pane-${curtains}`, () => {
    const rng = makeRng(97 + curtains.charCodeAt(2));
    return single(
      paint(384, 261, (ctx) => {
        // There's one for every colour of curtain in a street, and it's all soft, so it needn't be big.
        ctx.scale(0.75, 0.75);
        const dim = ctx.createLinearGradient(0, 0, 0, 348);
        dim.addColorStop(0, '#5d5c53');
        dim.addColorStop(0.45, '#35362f');
        dim.addColorStop(1, '#20211d');
        ctx.fillStyle = dim;
        ctx.fillRect(0, 0, 512, 348);
        for (const [from, to] of [[0, 74], [438, 512]] as const) {
          ctx.fillStyle = curtains;
          ctx.fillRect(from, 0, to - from, 348);
          for (let x = from; x < to; x += between(rng, 9, 17)) {
            ctx.fillStyle = `rgba(12,10,8,${between(rng, 0.2, 0.5)})`;
            ctx.fillRect(x, 0, between(rng, 3, 7), 348);
          }
        }
        // Through the glass everything is a shade darker, with the roofs opposite across the middle of it.
        ctx.fillStyle = 'rgba(26,27,24,0.42)';
        ctx.fillRect(0, 0, 512, 348);
        const glare = ctx.createLinearGradient(0, 0, 0, 190);
        glare.addColorStop(0, 'rgba(222,212,186,0.62)');
        glare.addColorStop(1, 'rgba(222,212,186,0.3)');
        ctx.fillStyle = glare;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(512, 0);
        ctx.lineTo(512, 150);
        ctx.lineTo(430, 96);
        ctx.lineTo(330, 96);
        ctx.lineTo(240, 158);
        ctx.lineTo(170, 158);
        ctx.lineTo(92, 104);
        ctx.lineTo(0, 118);
        ctx.fill();
      }),
    );
  });

/** Diamonds of wire, with nothing between them. Far off it blurs into a grey veil, as it should. */
export const chainLink = (): Texture =>
  once('chain-link', () =>
    tiled(
      paint(256, 256, (ctx) => {
        ctx.clearRect(0, 0, 256, 256);
        for (const [colour, width, off] of [['rgba(58,58,52,1)', 15, 3], ['rgba(150,150,140,1)', 11, 0], ['rgba(196,196,184,1)', 4, -2]] as const) {
          ctx.strokeStyle = colour;
          ctx.lineWidth = width;
          for (const [x0, y0, x1, y1] of [[-64, 192, 192, -64], [64, 320, 320, 64], [-64, 64, 192, 320], [64, -64, 320, 192], [-64, 448, 448, -64], [-192, -64, 448, 576]] as const) {
            ctx.beginPath();
            ctx.moveTo(x0 + off, y0 + off);
            ctx.lineTo(x1 + off, y1 + off);
            ctx.stroke();
          }
        }
      }),
      [0.13, 0.13],
    ),
  );

/** Galvanised sheet that has been out in the rain for years. The ridges are real, so they aren't drawn here. */
export const iron = (): Texture =>
  once('iron', () => {
    const rng = makeRng(137);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#85857c';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 60; i++) {
          ctx.fillStyle = `rgba(${rng() < 0.5 ? '70,72,70' : '168,168,156'},${between(rng, 0.04, 0.1)})`;
          ctx.beginPath();
          ctx.ellipse(rng() * 1024, rng() * 1024, between(rng, 30, 160), between(rng, 30, 160), rng() * 3, 0, 7);
          ctx.fill();
        }
        for (let i = 0; i < 46; i++) {
          const [x, y, wide, tall] = [rng() * 1024, rng() * 1024, between(rng, 6, 46), between(rng, 60, 420)];
          for (const at of [y, y - 1024]) {
            const run = ctx.createLinearGradient(0, at, 0, at + tall);
            const [r, g, b] = [between(rng, 104, 140), between(rng, 58, 76), between(rng, 34, 46)];
            run.addColorStop(0, `rgba(${r},${g},${b},${between(rng, 0.25, 0.6)})`);
            run.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.fillStyle = run;
            ctx.fillRect(x, at, wide, tall);
          }
        }
        speckle(ctx, rng, 30000, 0.14);
      }),
      [1.8, 2.2],
    );
  });

/** Loose stones, worn into where the wheels go. */
export const gravel = (): Texture =>
  once('gravel', () => {
    const rng = makeRng(149);
    return tiled(
      paint(1024, 1024, (ctx) => {
        ctx.fillStyle = '#7d7564';
        ctx.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 9000; i++) {
          const [x, y, size, tone] = [rng() * 1024, rng() * 1024, between(rng, 3, 10), between(rng, -38, 44)];
          ctx.fillStyle = 'rgba(40,34,26,0.35)';
          ctx.beginPath();
          ctx.ellipse(x + 1.5, y + 2, size, size * 0.75, rng() * 3, 0, 7);
          ctx.fill();
          ctx.fillStyle = `rgb(${134 + tone}, ${126 + tone}, ${108 + tone})`;
          ctx.beginPath();
          ctx.ellipse(x, y, size, size * 0.72, rng() * 3, 0, 7);
          ctx.fill();
        }
      }),
      [1.7, 1.7],
    );
  });
