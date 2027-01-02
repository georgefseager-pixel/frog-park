/** Cloth and paper, painted flat. The strip's far end is at the top of the canvas. */
import type { Texture } from 'three';
import { between, makeRng, type Rng } from '../rng';
import { paint, single, speckle, type Ctx } from './paint';

const WIDE = 384;

/** Rows of little V stitches. `colour` is asked for each stitch by column and row. */
function knit(ctx: Ctx, rng: Rng, cols: number, rows: number, colour: (col: number, row: number) => string) {
  const { width, height } = ctx.canvas;
  const w = width / cols;
  const h = height / rows;
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * w;
      const y = row * h;
      ctx.fillStyle = colour(col, row);
      ctx.fillRect(x, y - h, w + 1, h + 1);
      ctx.strokeStyle = `rgba(20,16,12,${between(rng, 0.2, 0.34)})`;
      ctx.lineWidth = Math.max(1, w * 0.13);
      ctx.beginPath();
      ctx.moveTo(x, y - h * 1.1);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + w, y - h * 1.1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,232,0.13)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y - h * 1.0);
      ctx.lineTo(x + w * 0.5, y - h * 0.34);
      ctx.lineTo(x + w * 0.75, y - h * 1.0);
      ctx.stroke();
    }
  }
}

function weave(ctx: Ctx, rng: Rng, alpha: number) {
  const { width, height } = ctx.canvas;
  for (let x = 0; x < width; x += 3) {
    ctx.fillStyle = `rgba(30,24,18,${alpha * rng()})`;
    ctx.fillRect(x, 0, 1.4, height);
  }
  for (let y = 0; y < height; y += 3) {
    ctx.fillStyle = `rgba(255,250,238,${alpha * rng()})`;
    ctx.fillRect(0, y, width, 1.4);
  }
}

const SOCKS: Record<string, { base: string; toe: string; band: string | null }> = {
  grey: { base: '#77777a', toe: '#58585c', band: null },
  navy: { base: '#36405a', toe: '#8b3f38', band: null },
  stripe: { base: '#b9ad95', toe: '#4e6259', band: '#4e6259' },
  oatmeal: { base: '#b7a88c', toe: '#b7a88c', band: '#96866a' },
};

function sock(look: string): Texture {
  const { base, toe, band } = SOCKS[look] ?? SOCKS.grey!;
  const rng = makeRng(101);
  return single(
    paint(192, 768, (ctx) => {
      knit(ctx, rng, 24, 84, (_, row) => {
        const along = row / 84;
        if (along < 0.14) return base;
        if (along > 0.86) return toe;
        if (band && along < 0.62 && Math.floor(row / 5) % 3 === 0) return band;
        return base;
      });
      // Ribbed cuff, and a darker heel on the outside of the bend.
      for (let x = 0; x < 192; x += 12) {
        ctx.fillStyle = 'rgba(18,14,10,0.34)';
        ctx.fillRect(x, 0, 5, 768 * 0.14);
      }
      ctx.fillStyle = toe;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 768 * 0.6, 92, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      speckle(ctx, rng, 5000, 0.14);
    }),
  );
}

function teaTowel(look: string): Texture {
  const rng = makeRng(103);
  return single(
    paint(WIDE, 512, (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = look === 'check' ? '#d6cfbf' : look === 'stripe' ? '#cfcabb' : '#d9d2c0';
      ctx.fillRect(0, 0, width, height);
      if (look === 'check') {
        ctx.fillStyle = 'rgba(146,60,52,0.5)';
        for (let x = 8; x < width; x += 48) ctx.fillRect(x, 0, 24, height);
        for (let y = 8; y < height; y += 48) ctx.fillRect(0, y, width, 24);
      } else if (look === 'stripe') {
        ctx.fillStyle = 'rgba(60,82,112,0.8)';
        for (const x of [34, 48, 62, width - 70, width - 56, width - 42]) ctx.fillRect(x, 0, 8, height);
        ctx.fillRect(0, 34, width, 10);
        ctx.fillRect(0, height - 44, width, 10);
      } else {
        lighthouse(ctx);
      }
      weave(ctx, rng, 0.11);
      ctx.strokeStyle = 'rgba(70,58,44,0.4)';
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(9, 9, width - 18, height - 18);
    }),
  );
}

function lighthouse(ctx: Ctx) {
  const { width, height } = ctx.canvas;
  ctx.strokeStyle = '#46606c';
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 30, width - 60, height - 60);
  ctx.fillStyle = '#8aa3a6';
  ctx.fillRect(48, 270, width - 96, 90);
  ctx.strokeStyle = '#d9d2c0';
  ctx.lineWidth = 3;
  for (let y = 286; y < 350; y += 18) {
    ctx.beginPath();
    for (let x = 48; x <= width - 48; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.16 + y) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#6d7156';
  ctx.beginPath();
  ctx.ellipse(215, 292, 104, 34, 0, Math.PI, 0);
  ctx.fill();
  const x = 212;
  ctx.fillStyle = '#efe9da';
  ctx.beginPath();
  ctx.moveTo(x - 24, 264);
  ctx.lineTo(x - 15, 124);
  ctx.lineTo(x + 15, 124);
  ctx.lineTo(x + 24, 264);
  ctx.fill();
  ctx.fillStyle = '#a34a3c';
  for (const [y, h, w] of [
    [150, 28, 18],
    [206, 28, 22],
  ] as const) ctx.fillRect(x - w, y, w * 2, h);
  ctx.fillStyle = '#46606c';
  ctx.fillRect(x - 20, 116, 40, 9);
  ctx.fillRect(x - 11, 94, 22, 22);
  ctx.beginPath();
  ctx.arc(x, 94, 13, Math.PI, 0);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('A Present', width / 2, 404);
  ctx.fillText('from the Coast', width / 2, 438);
}

/** Loose handwriting: readable as writing, not as words. */
function scrawl(ctx: Ctx, rng: Rng, x: number, y: number, length: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let at = 0; at < length; ) {
    const word = between(rng, 3, 8);
    for (let i = 0; i < word && at < length; i++) {
      const tall = rng() < 0.25 ? 1.7 : 0.7;
      const step = size * between(rng, 0.4, 0.62);
      ctx.quadraticCurveTo(x + at + step * 0.2, y - size * tall, x + at + step * 0.55, y - size * 0.1);
      ctx.quadraticCurveTo(x + at + step * 0.8, y + size * 0.12, x + at + step, y - size * 0.22);
      at += step;
    }
    at += size * 0.8;
    ctx.moveTo(x + at, y);
  }
  ctx.stroke();
}

function letter(look: string): Texture {
  const rng = makeRng(look === 'bill' ? 109 : 107);
  return single(
    paint(512, 358, (ctx) => {
      const { width, height } = ctx.canvas;
      if (look === 'postcard') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#7ea2b4');
        sky.addColorStop(0.5, '#d9d3bd');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#5b8791';
        ctx.fillRect(0, 170, width, 90);
        ctx.fillStyle = '#cdb68a';
        ctx.beginPath();
        ctx.moveTo(0, 262);
        ctx.quadraticCurveTo(250, 206, width, 250);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.fill();
        ctx.fillStyle = '#7b8a66';
        ctx.beginPath();
        ctx.moveTo(300, 172);
        ctx.quadraticCurveTo(400, 86, width, 104);
        ctx.lineTo(width, 172);
        ctx.fill();
        for (let i = 0; i < 9; i++) {
          const x = 40 + i * 46 + between(rng, -9, 9);
          const y = 286 + between(rng, -18, 26);
          ctx.fillStyle = ['#a94f43', '#d3a348', '#4b6f80'][i % 3]!;
          ctx.beginPath();
          ctx.moveTo(x, y - 20);
          ctx.lineTo(x + 20, y);
          ctx.lineTo(x - 18, y);
          ctx.fill();
        }
        ctx.strokeStyle = '#efe9da';
        ctx.lineWidth = 20;
        ctx.strokeRect(0, 0, width, height);
        ctx.fillStyle = '#efe9da';
        ctx.font = 'italic 34px Georgia, serif';
        ctx.fillText('Greetings', 38, 70);
        speckle(ctx, rng, 3000, 0.08);
        return;
      }
      ctx.fillStyle = look === 'bill' ? '#b39a72' : '#d9d0bb';
      ctx.fillRect(0, 0, width, height);
      speckle(ctx, rng, 5000, 0.07);
      ctx.strokeStyle = 'rgba(60,46,30,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width / 2, height * 0.54);
      ctx.lineTo(width, 0);
      ctx.stroke();
      if (look === 'bill') {
        ctx.fillStyle = '#ded8c8';
        ctx.beginPath();
        ctx.roundRect(48, 170, 232, 112, 10);
        ctx.fill();
        ctx.fillStyle = 'rgba(40,38,36,0.72)';
        for (const [y, w] of [
          [192, 128],
          [212, 168],
          [232, 112],
          [252, 84],
        ] as const) ctx.fillRect(66, y, w, 7);
        ctx.fillStyle = '#7b3a30';
        ctx.font = 'bold 21px Helvetica, Arial, sans-serif';
        ctx.fillText('PRIVATE', 48, 62);
        ctx.fillRect(width - 128, 36, 86, 50);
        ctx.fillStyle = '#b39a72';
        ctx.fillRect(width - 122, 42, 74, 38);
      } else {
        ctx.strokeStyle = '#2f3a5c';
        ctx.lineWidth = 3;
        for (const [i, length] of [190, 230, 160, 120].entries()) scrawl(ctx, rng, 150 + i * 9, 182 + i * 36, length, 20);
        ctx.fillStyle = '#efe9dc';
        ctx.fillRect(width - 104, 26, 74, 90);
        ctx.fillStyle = '#8a4a4c';
        ctx.fillRect(width - 98, 32, 62, 78);
        ctx.fillStyle = 'rgba(239,233,220,0.75)';
        ctx.beginPath();
        ctx.ellipse(width - 67, 66, 17, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,28,28,0.5)';
        ctx.lineWidth = 2.5;
        for (const r of [30, 23]) {
          ctx.beginPath();
          ctx.arc(width - 122, 74, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }),
  );
}

const JUMPERS: Record<string, { base: string; pattern: string; second: string; cuff: string }> = {
  fairisle: { base: '#b8a88a', pattern: '#7c3f36', second: '#3f5a5c', cuff: '#a39372' },
  navy: { base: '#323c52', pattern: '#323c52', second: '#323c52', cuff: '#2a3347' },
  mustard: { base: '#a37f3c', pattern: '#a37f3c', second: '#a37f3c', cuff: '#8f6d30' },
};

/** Body on the left, one sleeve on the right. Both sleeves use the same one. */
function jumper(look: string): Texture {
  const { base, pattern, second, cuff } = JUMPERS[look] ?? JUMPERS.navy!;
  const rng = makeRng(113);
  const plain = look !== 'fairisle';
  const ribs = (ctx: Ctx, width: number, y: number, height: number) => {
    ctx.fillStyle = 'rgba(14,10,8,0.28)';
    for (let x = 0; x < width; x += 14) ctx.fillRect(x, y, 6, height);
  };
  const cable = (ctx: Ctx, x: number, from: number, to: number) => {
    for (let y = from; y < to; y += 6) {
      const swing = Math.sin(y * 0.055) * 15;
      ctx.fillStyle = 'rgba(12,10,8,0.2)';
      ctx.fillRect(x + swing - 9, y, 6, 6);
      ctx.fillRect(x - swing - 9, y, 6, 6);
      ctx.fillStyle = 'rgba(255,246,226,0.1)';
      ctx.fillRect(x + swing, y, 7, 6);
      ctx.fillRect(x - swing, y, 7, 6);
    }
  };
  /** A row of diamonds between two rows of zigzag, starting at `top`. */
  const band = (col: number, row: number, top: number) => {
    const x = Math.abs((col % 12) - 6);
    const at = row - top;
    if ((at >= 0 && at < 5) || (at >= 20 && at < 25)) return (x + at) % 4 === 0 ? second : base;
    const diamond = Math.abs(at - 12) + x;
    return at > 6 && at < 18 && diamond < 6 && diamond > 2 ? pattern : base;
  };

  const body = paint(560, 640, (ctx) => {
    knit(ctx, rng, 48, 64, (col, row) => (row < 5 || row > 58 ? cuff : band(col, row, 11)));
    if (plain) for (const x of [94, 280, 466]) cable(ctx, x, 60, 580);
    ribs(ctx, 560, 0, 46);
    ribs(ctx, 560, 586, 54);
  });
  const sleeve = paint(240, 640, (ctx) => {
    knit(ctx, rng, 24, 64, (col, row) => (row > 55 ? cuff : band(col, row, 20)));
    if (plain) cable(ctx, 120, 0, 550);
    ribs(ctx, 240, 556, 84);
  });
  return single(
    paint(800, 640, (ctx) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 800, 640);
      ctx.drawImage(body, 0, 0);
      ctx.drawImage(sleeve, 568, 0, 232, 640);
      speckle(ctx, rng, 12000, 0.12);
    }),
  );
}

const SHIRTS: Record<string, { base: string; line: string }> = {
  white: { base: '#d5d1c5', line: 'rgba(0,0,0,0)' },
  blue: { base: '#c3c9cb', line: 'rgba(66,92,128,0.62)' },
  check: { base: '#9a4f42', line: 'rgba(38,34,40,0.42)' },
};

/** Laid out like a jumper: body on the left, one sleeve on the right. */
function shirt(look: string): Texture {
  const { base, line } = SHIRTS[look] ?? SHIRTS.white!;
  const rng = makeRng(117);
  return single(
    paint(800, 640, (ctx) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 800, 640);
      ctx.fillStyle = line;
      const step = look === 'check' ? 40 : 17;
      for (let x = 6; x < 800; x += step) ctx.fillRect(x, 0, look === 'check' ? 18 : 4, 640);
      if (look === 'check') for (let y = 6; y < 640; y += step) ctx.fillRect(0, y, 800, 18);
      weave(ctx, rng, 0.07);
      // Collar, button band and cuffs.
      ctx.fillStyle = 'rgba(30,24,18,0.13)';
      ctx.fillRect(0, 0, 560, 40);
      ctx.fillRect(262, 40, 3, 600);
      ctx.fillRect(296, 40, 3, 600);
      ctx.fillRect(576, 566, 224, 4);
      for (let y = 74; y < 620; y += 88) {
        ctx.fillStyle = 'rgba(34,28,22,0.5)';
        ctx.beginPath();
        ctx.arc(280, y + 2, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e6e0d0';
        ctx.beginPath();
        ctx.arc(280, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(40,32,26,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(352, 150, 104, 116);
      speckle(ctx, rng, 5000, 0.06);
    }),
  );
}

const TOWELS: Record<string, string> = { green: '#75826a', pink: '#a87f74', white: '#cbc6b8' };

function towel(look: string): Texture {
  const rng = makeRng(119);
  return single(
    paint(WIDE, 560, (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = TOWELS[look] ?? TOWELS.green!;
      ctx.fillRect(0, 0, width, height);
      // Looped all over, but for a flat band near each end.
      for (let y = 0; y < height; y += 5) {
        for (let x = 0; x < width; x += 5) {
          ctx.fillStyle = rng() < 0.5 ? 'rgba(255,250,236,0.12)' : 'rgba(24,20,14,0.14)';
          ctx.fillRect(x + rng() * 2, y + rng() * 2, 3, 3);
        }
      }
      for (const y of [58, height - 88]) {
        ctx.fillStyle = TOWELS[look] ?? TOWELS.green!;
        ctx.fillRect(0, y, width, 30);
        ctx.fillStyle = 'rgba(255,248,228,0.24)';
        ctx.fillRect(0, y + 9, width, 4);
        ctx.fillRect(0, y + 17, width, 4);
      }
      speckle(ctx, rng, 6000, 0.12);
    }),
  );
}

function newspaper(): Texture {
  const rng = makeRng(127);
  return single(
    paint(640, 844, (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = '#cdc6b2';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#2b2927';
      ctx.textAlign = 'center';
      ctx.font = 'bold 60px Georgia, serif';
      ctx.fillText('The Morning Ledger', width / 2, 76, width - 60);
      ctx.fillRect(30, 94, width - 60, 3);
      ctx.fillRect(30, 118, width - 60, 1.5);
      ctx.font = 'bold 84px Georgia, serif';
      ctx.fillText('STAY INDOORS', width / 2, 206, width - 60);
      ctx.font = '30px Georgia, serif';
      ctx.fillText('Schools and stations closed until further notice', width / 2, 250, width - 70);
      // A street with nobody in it.
      const photo = ctx.createLinearGradient(0, 280, 0, 520);
      photo.addColorStop(0, '#aaa598');
      photo.addColorStop(1, '#5c5953');
      ctx.fillStyle = photo;
      ctx.fillRect(232, 280, 376, 240);
      ctx.fillStyle = '#4b4844';
      ctx.beginPath();
      ctx.moveTo(232, 330);
      ctx.lineTo(372, 400);
      ctx.lineTo(372, 440);
      ctx.lineTo(232, 490);
      ctx.moveTo(608, 316);
      ctx.lineTo(456, 398);
      ctx.lineTo(456, 440);
      ctx.lineTo(608, 500);
      ctx.fill();
      ctx.fillStyle = '#8d887d';
      ctx.beginPath();
      ctx.moveTo(404, 432);
      ctx.lineTo(424, 432);
      ctx.lineTo(530, 520);
      ctx.lineTo(300, 520);
      ctx.fill();
      const column = (x: number, from: number, to: number, w: number) => {
        for (let y = from; y < to; y += 9) {
          ctx.fillStyle = `rgba(44,42,40,${between(rng, 0.42, 0.62)})`;
          ctx.fillRect(x, y, rng() < 0.12 ? w * between(rng, 0.3, 0.8) : w, 3.6);
        }
      };
      column(32, 284, 820, 182);
      column(232, 540, 820, 182);
      column(428, 540, 620, 180);
      // The crossword, half done.
      const size = 17;
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          const black = (r % 2 === 1 && c % 2 === 1) || rng() < 0.08;
          ctx.fillStyle = black ? '#2b2927' : '#ddd7c5';
          ctx.fillRect(430 + c * size, 640 + r * size, size - 1, size - 1);
          if (!black && r < 5 && rng() < 0.75) {
            ctx.fillStyle = '#34456e';
            ctx.font = '14px Georgia, serif';
            ctx.fillText('ETAOINSRHLD'[Math.floor(rng() * 11)]!, 438 + c * size, 653 + r * size);
          }
        }
      }
      ctx.fillStyle = 'rgba(70,58,40,0.13)';
      ctx.fillRect(0, height / 2 - 2, width, 4);
      speckle(ctx, rng, 7000, 0.06);
    }),
  );
}

const BLANKETS: Record<string, { ground: string; over: string; under: string; line: string }> = {
  tartan: { ground: '#7a2f28', over: '#26392f', under: '#2f3a52', line: '#d3b457' },
  heather: { ground: '#8a8390', over: '#665c70', under: '#a39a9c', line: '#c9c0b4' },
  cream: { ground: '#cfc5ab', over: '#cfc5ab', under: '#cfc5ab', line: '#8a4a3c' },
};
/** Wool, with a fringe's worth of loose ends at both ends of it. */
function blanket(look: string): Texture {
  const { ground, over, under, line } = BLANKETS[look] ?? BLANKETS.tartan!;
  const rng = makeRng(131);
  return single(
    paint(560, 700, (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, width, height);
      if (look === 'cream') {
        // Plain, with a band across each end.
        ctx.fillStyle = line;
        for (const y of [64, 86, height - 78, height - 100]) ctx.fillRect(0, y, width, y % 4 ? 8 : 14);
      } else {
        const check = look === 'tartan' ? 140 : 70;
        for (const [turned, long] of [[false, width], [true, height]] as const) {
          for (let at = 0; at < long; at += check) {
            const band = (from: number, wide: number, tone: string, alpha: number) => {
              ctx.globalAlpha = alpha;
              ctx.fillStyle = tone;
              if (turned) ctx.fillRect(0, at + from, width, wide);
              else ctx.fillRect(at + from, 0, wide, height);
            };
            band(check * 0.1, check * 0.34, over, 0.52);
            band(check * 0.62, check * 0.14, under, 0.5);
            band(check * 0.53, 3, line, 0.7);
            band(check * 0.84, 2, line, 0.5);
          }
        }
        ctx.globalAlpha = 1;
      }
      weave(ctx, rng, 0.14);
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = rng() < 0.5 ? `rgba(255,248,234,${rng() * 0.12})` : `rgba(24,16,12,${rng() * 0.16})`;
        ctx.fillRect(rng() * width, rng() * height, 1.5, 3 + rng() * 5);
      }
      for (const y of [0, height - 16]) {
        for (let x = 0; x < width; x += 7) {
          ctx.fillStyle = 'rgba(20,14,10,0.42)';
          ctx.fillRect(x, y, 3, 16);
        }
      }
    }),
  );
}

/** By model name, then look. */
export const FABRICS: Record<string, { paint: (look: string) => Texture; rough: number }> = {
  sock: { paint: sock, rough: 1 },
  teaTowel: { paint: teaTowel, rough: 1 },
  letter: { paint: letter, rough: 0.8 },
  jumper: { paint: jumper, rough: 1 },
  shirt: { paint: shirt, rough: 0.95 },
  towel: { paint: towel, rough: 1 },
  newspaper: { paint: () => newspaper(), rough: 0.92 },
  blanket: { paint: blanket, rough: 1 },
};
