/** A pack of cards. Big letters, as they have to be read on a phone, and the court's a fox, an owl and a stag. All our own. */
import type { Ctx } from './paint';
import { both, crown, dressed, PACKS, penFor, type Pen } from './packs';

const INK = '#2b211a';
const RED = '#c2412b';
const PAPER = '#fffaf0';
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'] as const;
const COURT = ['jack', 'queen', 'king'] as const;

/** What one's called, for anyone having it read out. */
export const cardName = (card: number): string => {
  const rank = card % 13;
  return `${rank === 0 ? 'Ace' : rank > 9 ? `${COURT[rank - 10]![0]!.toUpperCase()}${COURT[rank - 10]!.slice(1)}` : RANKS[rank]} of ${SUITS[Math.floor(card / 13)]}`;
};

/** A spade, heart, club or diamond, `size` tall, about its middle. */
export function suit(ctx: Ctx, which: number, x: number, y: number, size: number, colour: string): void {
  const r = size / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  const heart = (up: number) => {
    ctx.moveTo(0, up * r);
    ctx.bezierCurveTo(-r * 0.3, up * r * 0.55, -r * 1.02, up * r * 0.2, -r * 0.92, -up * r * 0.34);
    ctx.bezierCurveTo(-r * 0.84, -up * r * 1.02, -r * 0.12, -up * r * 1.02, 0, -up * r * 0.36);
    ctx.bezierCurveTo(r * 0.12, -up * r * 1.02, r * 0.84, -up * r * 1.02, r * 0.92, -up * r * 0.34);
    ctx.bezierCurveTo(r * 1.02, up * r * 0.2, r * 0.3, up * r * 0.55, 0, up * r);
  };
  const stalk = (from: number) => {
    ctx.moveTo(0, from);
    ctx.quadraticCurveTo(-r * 0.06, r * 0.78, -r * 0.4, r);
    ctx.lineTo(r * 0.4, r);
    ctx.quadraticCurveTo(r * 0.06, r * 0.78, 0, from);
  };
  if (which === 1) heart(1);
  else if (which === 3) {
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.4, r * 0.74, 0);
    ctx.quadraticCurveTo(r * 0.3, r * 0.4, 0, r);
    ctx.quadraticCurveTo(-r * 0.3, r * 0.4, -r * 0.74, 0);
    ctx.quadraticCurveTo(-r * 0.3, -r * 0.4, 0, -r);
  } else if (which === 0) {
    ctx.save();
    ctx.scale(1, 0.86);
    ctx.translate(0, -r * 0.16);
    heart(-1);
    ctx.restore();
    ctx.fill();
    ctx.beginPath();
    stalk(0);
  } else {
    for (const [cx, cy] of [[0, -0.5], [-0.5, 0.18], [0.5, 0.18]] as const) ctx.moveTo(cx * r + r * 0.47, cy * r), ctx.arc(cx * r, cy * r, r * 0.47, 0, 7);
    ctx.fill();
    ctx.beginPath();
    stalk(-r * 0.1);
  }
  ctx.fill();
  ctx.restore();
}

const GOLD = '#e8a33a';
const PEOPLE: readonly ((pen: Pen, colour: string) => void)[] = [
  // The jack's a fox, in a cap with a feather in it.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    dressed(pen, colour);
    both((side) => {
      shape('#c8622c', [[side * 0.28, -0.42], [side * 0.62, -0.98], [side * 0.66, -0.2]]);
      shape('#3a241a', [[side * 0.42, -0.52], [side * 0.58, -0.82], [side * 0.6, -0.36]]);
    });
    shape('#d8702f', [[-0.66, -0.34], [0, -0.66], [0.66, -0.34], [0.62, 0.06], [0.16, 0.5], [0, 0.56], [-0.16, 0.5], [-0.62, 0.06]], true);
    both((side) => shape('#fff3dc', [[side * 0.64, -0.02], [side * 0.22, 0.02], [side * 0.05, 0.44], [side * 0.16, 0.48]], false));
    both((side) => spot(INK, side * 0.25, -0.08, 0.06, 0.085));
    spot(INK, 0, 0.44, 0.1, 0.075);
    shape(colour, [[-0.56, -0.38], [-0.44, -0.74], [0.1, -0.86], [0.56, -0.62], [0.56, -0.38]], true);
    shape(GOLD, [[-0.52, -0.36], [0.53, -0.4], [0.53, -0.5], [-0.5, -0.47]]);
    line('#f4ead2', 0.075, [[0.3, -0.5], [0.5, -0.86], [0.78, -1]]);
  },
  // The queen's an owl.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    dressed(pen, colour);
    both((side) => shape('#7c5636', [[side * 0.2, -0.5], [side * 0.66, -0.86], [side * 0.62, -0.28]]));
    spot('#8f6540', 0, -0.06, 0.66, 0.56);
    both((side) => {
      spot('#f0dfbd', side * 0.28, -0.08, 0.32, 0.34);
      spot(GOLD, side * 0.26, -0.08, 0.19);
      spot(INK, side * 0.25, -0.08, 0.115);
      spot('#fff', side * 0.25 + 0.04, -0.13, 0.036);
    });
    shape('#d98a2b', [[-0.1, 0.03], [0.1, 0.03], [0, 0.3]]);
    for (const [x, y] of [[-0.2, 0.34], [0, 0.4], [0.2, 0.34]] as const) line('#f0dfbd', 0.045, [[x - 0.06, y - 0.03], [x, y + 0.02], [x + 0.06, y - 0.03]]);
    crown(pen, -0.5, 0.34, 0.42);
  },
  // And the king's a stag.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    dressed(pen, colour);
    both((side) => {
      line('#6b4a2e', 0.085, [[side * 0.2, -0.46], [side * 0.46, -0.7], [side * 0.6, -1.02]]);
      line('#6b4a2e', 0.07, [[side * 0.46, -0.7], [side * 0.84, -0.78], [side * 0.94, -1]]);
      line('#6b4a2e', 0.065, [[side * 0.33, -0.58], [side * 0.68, -0.52]]);
      spot('#8a5a36', side * 0.56, -0.24, 0.23, 0.1, side * -0.35);
      spot('#e3bd94', side * 0.56, -0.23, 0.14, 0.05, side * -0.35);
    });
    shape('#9c6a40', [[-0.4, -0.5], [0.4, -0.5], [0.4, -0.05], [0.24, 0.5], [0, 0.6], [-0.24, 0.5], [-0.4, -0.05]], true);
    shape('#ecd2ad', [[-0.25, 0.2], [0.25, 0.2], [0.22, 0.52], [0, 0.6], [-0.22, 0.52]], true);
    both((side) => spot(INK, side * 0.23, -0.1, 0.06, 0.08));
    spot(INK, 0, 0.34, 0.13, 0.09);
    crown(pen, -0.38, 0.27, 0.36);
  },
];

/** The side with something on it. `high` by about seven tenths as wide. */
export function face(ctx: Ctx, card: number, look: string, wide: number, high: number): void {
  const pack = PACKS[look];
  const rank = card % 13;
  const which = Math.floor(card / 13);
  const colour = which % 2 ? (pack?.red ?? RED) : (pack?.dark ?? INK);
  ctx.fillStyle = pack?.paper ?? PAPER;
  ctx.fillRect(0, 0, wide, high);
  const big = high * 0.27;
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `${big}px Caprasimo, Georgia, serif`;
  const words = RANKS[rank]!;
  const room = wide * 0.5;
  const long = ctx.measureText(words).width;
  ctx.save();
  ctx.translate(wide * 0.075, high * 0.235);
  ctx.scale(Math.min(room / long, 1), 1);
  ctx.fillText(words, 0, 0);
  ctx.restore();
  suit(ctx, which, wide * 0.785, high * 0.14, high * 0.17, colour);
  if (rank > 9) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, high * 0.28, wide, high * 0.72);
    ctx.clip();
    ctx.translate(wide / 2, high * 0.67);
    ctx.scale(high * 0.345, high * 0.345);
    (pack?.court ?? PEOPLE)[rank - 10]!(penFor(ctx), (pack?.coats ?? ['#2f4668', RED])[which % 2]!);
    ctx.restore();
  } else suit(ctx, which, wide / 2, high * 0.63, high * (rank ? 0.42 : 0.56), colour);
}

/** The back of one with something on it: a pattern all over, and somebody looking out of the middle. */
function printed(ctx: Ctx, look: string, boxed: boolean): void {
  const { paper, tone, pale, pattern, tile, court, motif, coats } = PACKS[look]!;
  ctx.fillStyle = boxed ? tone : paper;
  ctx.fillRect(0, 0, 200, 280);
  ctx.save();
  ctx.beginPath();
  ctx.rect(12, 12, 176, 256);
  ctx.clip();
  ctx.fillStyle = tone;
  ctx.fill();
  const pen = penFor(ctx);
  for (let y = 0; y * tile < 280 + tile; y++) for (let x = 0; x * tile < 200 + tile; x++) {
    ctx.save();
    ctx.translate(100 + (x - Math.round(100 / tile)) * tile, 140 + (y - Math.round(140 / tile)) * tile);
    ctx.scale(tile / 2, tile / 2);
    pattern(pen, pale);
    ctx.restore();
  }
  ctx.restore();
  const disc = (size: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(100, 140, size, 0, 7);
    ctx.fill();
  };
  const size = boxed ? 78 : 62;
  disc(size + 7, tone);
  disc(size + 3, pale);
  disc(size, paper);
  ctx.save();
  ctx.beginPath();
  ctx.arc(100, 140, size, 0, 7);
  ctx.clip();
  ctx.translate(100, 142);
  ctx.scale(size * 0.84, size * 0.84);
  court[boxed ? 2 : motif]!(pen, coats[1]);
  ctx.restore();
}

/** The lid of the box it comes in. */
export function lid(ctx: Ctx, look: string, wide: number, high: number): void {
  if (!PACKS[look]) return back(ctx, look, wide, high);
  ctx.save();
  ctx.scale(wide / 200, high / 280);
  printed(ctx, look, true);
  ctx.restore();
}

/** And the side without. */
export function back(ctx: Ctx, look: string, wide: number, high: number): void {
  if (PACKS[look]) {
    ctx.save();
    ctx.scale(wide / 200, high / 280);
    printed(ctx, look, false);
    return ctx.restore();
  }
  const tone = look === 'blue' ? '#2f4668' : '#7c2b28';
  const paper = '#d8d2c2';
  ctx.save();
  ctx.scale(wide / 200, high / 280);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 200, 280);
  ctx.fillStyle = tone;
  ctx.fillRect(12, 12, 176, 256);
  ctx.strokeStyle = paper;
  ctx.lineWidth = 3;
  for (let i = -14; i < 26; i++) {
    ctx.beginPath();
    ctx.moveTo(12, i * 20);
    ctx.lineTo(188, i * 20 + 176);
    ctx.moveTo(188, i * 20);
    ctx.lineTo(12, i * 20 + 176);
    ctx.stroke();
  }
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 200, 12);
  ctx.fillRect(0, 268, 200, 12);
  ctx.beginPath();
  ctx.arc(100, 140, 42, 0, 7);
  ctx.fill();
  suit(ctx, 0, 100, 140, 50, tone);
  ctx.restore();
}
