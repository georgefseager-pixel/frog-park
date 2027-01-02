/**
 * You, as a cardboard doll out of the back of a comic, with everything you could put on cut out round the edge in white.
 * It's all drawn in the doll's own space, `DOLL` units across and down, so a piece goes on wherever it's been drawn.
 */
import { flatGarment, FLAT, isGarment, type Garment } from './garments';
import { paint, type Ctx } from './paint';
import { SHOES, type Shoes } from '../zombies/clothes';

export const DOLL = { wide: 300, tall: 640 } as const;
/** What's drawn of it, with room for a top hat and a pair of flippers: left, top, width, height. */
export const VIEW = [14, -42, 272, 684] as const;
const MIDDLE = DOLL.wide / 2;
const INK = '#2c211a';
const SKIN = '#d9ab8a';
const SHADE = 'rgba(112, 58, 34, 0.24)';
const HAIR = '#5a3a25';
const VEST = '#f6f0e2';

export type Part = 'head' | 'top' | 'legs' | 'feet' | 'waist' | 'bag';
/** Something to put on it. `picture` is what a solid thing looks like from in front. */
export type Piece = { readonly on: Part; readonly model: string; readonly look: string; readonly torn: boolean; readonly picture: HTMLCanvasElement | null };
/** Where each part of you is, for a thumb and for a line to point at: left, top, right, bottom. */
export const PLACES: Readonly<Record<Part, readonly [number, number, number, number]>> = {
  head: [104, 4, 196, 108],
  bag: [60, 100, 240, 128],
  top: [44, 128, 256, 262],
  waist: [100, 262, 200, 300],
  legs: [98, 300, 202, 545],
  feet: [86, 545, 214, 632],
};

/** The same path on both sides of the middle, from the top of the middle round to the bottom of it. */
function both(points: (path: Path2D, x: (off: number) => number) => void): Path2D {
  const path = new Path2D();
  points(path, (off) => MIDDLE + off);
  const other = new Path2D();
  points(other, (off) => MIDDLE - off);
  path.addPath(other);
  return path;
}

const LIMB = both((path, x) => {
  path.moveTo(x(0), 108);
  path.lineTo(x(13), 108);
  path.bezierCurveTo(x(14), 122, x(24), 124, x(40), 129);
  path.bezierCurveTo(x(54), 134, x(58), 146, x(63), 166);
  path.bezierCurveTo(x(72), 196, x(84), 224, x(95), 262);
  path.bezierCurveTo(x(101), 270, x(108), 284, x(107), 297);
  path.bezierCurveTo(x(106), 307, x(96), 306, x(92), 296);
  path.bezierCurveTo(x(86), 286, x(84), 276, x(83), 267);
  path.bezierCurveTo(x(68), 232, x(54), 204, x(42), 172);
  path.bezierCurveTo(x(38), 200, x(33), 220, x(33), 240);
  path.bezierCurveTo(x(34), 262, x(41), 280, x(42), 306);
  path.bezierCurveTo(x(43), 360, x(36), 410, x(35), 440);
  path.bezierCurveTo(x(36), 480, x(28), 530, x(26), 572);
  path.bezierCurveTo(x(34), 584, x(44), 594, x(43), 603);
  path.lineTo(x(10), 603);
  path.bezierCurveTo(x(9), 560, x(10), 500, x(8), 440);
  path.bezierCurveTo(x(7), 400, x(4), 360, x(2), 322);
  path.lineTo(x(0), 322);
  path.closePath();
});

function ink(ctx: Ctx, path: Path2D, width = 1.8, colour = INK): void {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.stroke(path);
}
const line = (ctx: Ctx, d: string, width = 1.6, colour = INK) => ink(ctx, new Path2D(d), width, colour);
function fill(ctx: Ctx, path: Path2D | string, colour: string): void {
  ctx.fillStyle = colour;
  ctx.fill(typeof path === 'string' ? new Path2D(path) : path);
}

/** Darker down one side, as if it were printed with a second colour. */
function shaded(ctx: Ctx, path: Path2D, colour = SHADE, off = 7): void {
  ctx.save();
  ctx.clip(path);
  ctx.beginPath();
  ctx.rect(-50, -50, DOLL.wide + 100, DOLL.tall + 100);
  const inside = new Path2D();
  inside.rect(-50, -50, DOLL.wide + 100, DOLL.tall + 100);
  inside.addPath(path, new DOMMatrix([1, 0, 0, 1, -off, -2]));
  ctx.fillStyle = colour;
  ctx.fill(inside, 'evenodd');
  ctx.restore();
}

/** You, in your vest and pants. */
export function drawBody(ctx: Ctx): void {
  // Ears, and then the rest of you over them.
  for (const side of [-1, 1]) {
    const ear = new Path2D();
    ear.ellipse(MIDDLE + side * 37, 70, 7, 11, side * 0.15, 0, Math.PI * 2);
    fill(ctx, ear, SKIN);
    ink(ctx, ear);
  }
  fill(ctx, LIMB, SKIN);
  shaded(ctx, LIMB);
  ink(ctx, LIMB);
  // The line up the middle isn't there: only its outside is.
  fill(ctx, `M${MIDDLE - 7} 110 H${MIDDLE + 7} V316 H${MIDDLE - 7} Z`, SKIN);

  const vest = both((path, x) => {
    path.moveTo(x(0), 156);
    path.bezierCurveTo(x(10), 156, x(15), 140, x(16), 125);
    path.lineTo(x(27), 126);
    path.bezierCurveTo(x(27), 148, x(33), 162, x(42), 170);
    path.bezierCurveTo(x(37), 205, x(33), 222, x(34), 250);
    path.bezierCurveTo(x(35), 262, x(38), 268, x(39), 276);
    path.lineTo(x(0), 276);
    path.closePath();
  });
  const pants = both((path, x) => {
    path.moveTo(x(0), 268);
    path.lineTo(x(39), 268);
    path.bezierCurveTo(x(42), 285, x(43), 300, x(43), 332);
    path.lineTo(x(5), 338);
    path.lineTo(x(1), 322);
    path.lineTo(x(0), 322);
    path.closePath();
  });
  for (const under of [pants, vest]) {
    fill(ctx, under, VEST);
    shaded(ctx, under, 'rgba(70, 60, 80, 0.16)', 6);
    ink(ctx, under, 1.6);
  }
  fill(ctx, `M${MIDDLE - 1.2} 158 H${MIDDLE + 1.2} V264 H${MIDDLE - 1.2} Z M${MIDDLE - 1.2} 280 H${MIDDLE + 1.2} V318 H${MIDDLE - 1.2} Z`, VEST);
  line(ctx, `M${MIDDLE - 38} 276 H${MIDDLE + 38}`, 1.4);
  for (let x = -33; x <= 33; x += 6) line(ctx, `M${MIDDLE + x} 270 V275`, 0.8, 'rgba(44,33,26,0.4)');
  // Knees, fingers and toes.
  for (const side of [-1, 1]) {
    const x = (off: number) => MIDDLE + side * off;
    line(ctx, `M${x(14)} 446 Q${x(21)} 452 ${x(29)} 445`, 1.2, 'rgba(90,46,28,0.6)');
    line(ctx, `M${x(99)} 303 L${x(96)} 289 M${x(104)} 300 L${x(100)} 285`, 1, 'rgba(90,46,28,0.75)');
    const thumb = new Path2D(`M${x(86)} 270 C${x(80)} 276 ${x(77)} 286 ${x(79)} 293 C${x(83)} 295 ${x(86)} 290 ${x(88)} 283`);
    fill(ctx, thumb, SKIN);
    ink(ctx, thumb, 1.6);
    for (const toe of [18, 24, 30, 36]) line(ctx, `M${x(toe)} 603 V597`, 1, 'rgba(90,46,28,0.75)');
  }

  const face = new Path2D(`M${MIDDLE - 36} 58 C${MIDDLE - 38} 18 ${MIDDLE + 38} 18 ${MIDDLE + 36} 58 C${MIDDLE + 37} 86 ${MIDDLE + 20} 108 ${MIDDLE} 108 C${MIDDLE - 20} 108 ${MIDDLE - 37} 86 ${MIDDLE - 36} 58 Z`);
  fill(ctx, `M${MIDDLE - 13} 100 H${MIDDLE + 13} V122 Q${MIDDLE} 132 ${MIDDLE - 13} 122 Z`, SKIN);
  fill(ctx, `M${MIDDLE - 13} 104 Q${MIDDLE} 118 ${MIDDLE + 13} 104 V112 Q${MIDDLE} 124 ${MIDDLE - 13} 112 Z`, SHADE);
  fill(ctx, face, SKIN);
  shaded(ctx, face, SHADE, 6);
  ink(ctx, face);
  // Not much going on, and pink cheeks, as they always had.
  for (const side of [-1, 1]) {
    const cheek = new Path2D();
    cheek.ellipse(MIDDLE + side * 21, 82, 8, 6, 0, 0, Math.PI * 2);
    fill(ctx, cheek, 'rgba(214, 92, 70, 0.3)');
    const eye = new Path2D();
    eye.ellipse(MIDDLE + side * 14, 67, 2.7, 3.7, 0, 0, Math.PI * 2);
    fill(ctx, eye, INK);
    fill(ctx, `M${MIDDLE + side * 14 + 0.6} 64.6 h1.6 v1.6 h-1.6 Z`, '#fff6e6');
    line(ctx, `M${MIDDLE + side * 8.5} 57 Q${MIDDLE + side * 15} 53 ${MIDDLE + side * 21} 56.5`, 2.2, HAIR);
  }
  line(ctx, `M${MIDDLE - 1} 70 Q${MIDDLE + 5} 79 ${MIDDLE - 2} 80`, 1.5, 'rgba(90,46,28,0.9)');
  line(ctx, `M${MIDDLE - 8} 92 Q${MIDDLE + 1} 96 ${MIDDLE + 9} 91`, 1.9, '#8a3a2c');

  const hair = new Path2D(`M${MIDDLE - 38} 66 C${MIDDLE - 47} 30 ${MIDDLE - 30} 8 ${MIDDLE + 2} 10 C${MIDDLE + 36} 9 ${MIDDLE + 47} 32 ${MIDDLE + 38} 66 C${MIDDLE + 35} 60 ${MIDDLE + 35} 52 ${MIDDLE + 32} 45 C${MIDDLE + 14} 46 ${MIDDLE - 6} 42 ${MIDDLE - 17} 32 C${MIDDLE - 20} 42 ${MIDDLE - 31} 48 ${MIDDLE - 33} 52 C${MIDDLE - 35} 56 ${MIDDLE - 36} 62 ${MIDDLE - 38} 66 Z`);
  fill(ctx, hair, HAIR);
  ctx.save();
  ctx.clip(hair);
  line(ctx, `M${MIDDLE - 17} 32 C${MIDDLE - 8} 20 ${MIDDLE + 10} 16 ${MIDDLE + 30} 24 M${MIDDLE - 15} 34 C${MIDDLE - 2} 30 ${MIDDLE + 14} 30 ${MIDDLE + 34} 40 M${MIDDLE - 18} 30 C${MIDDLE - 24} 24 ${MIDDLE - 34} 30 ${MIDDLE - 38} 44`, 2.4, 'rgba(232, 186, 132, 0.4)');
  ctx.restore();
  ink(ctx, hair);
}

/** Where the sleeves and the body of each thing for your top come to. */
const TOPS: Readonly<Record<Exclude<Garment, 'trousers'>, { readonly hem: number; readonly loose: number; readonly cuff: number; readonly neck: number }>> = {
  jumper: { hem: 300, loose: 5, cuff: 270, neck: 15 },
  shirt: { hem: 306, loose: 4, cuff: 268, neck: 14 },
  tShirt: { hem: 294, loose: 3, cuff: 192, neck: 16 },
  leatherJacket: { hem: 292, loose: 8, cuff: 272, neck: 14 },
  coat: { hem: 408, loose: 11, cuff: 276, neck: 14 },
};

/** Puts a flat garment through a shape, and then shades and outlines it. */
function cloth(ctx: Ctx, path: Path2D, draw: () => void, off = 8): void {
  ctx.save();
  ctx.clip(path);
  draw();
  ctx.restore();
  shaded(ctx, path, 'rgba(24, 14, 18, 0.28)', off);
  ink(ctx, path, 1.8);
}

function drawTop(ctx: Ctx, key: Exclude<Garment, 'trousers'>, look: string, torn: boolean): void {
  const flat = flatGarment(key, look, torn, VEST);
  const { hem, loose, cuff, neck } = TOPS[key];
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(MIDDLE, 0);
    ctx.scale(side, 1);
    // How far along the arm it comes, which goes out as it goes down.
    const t = (cuff - 128) / (276 - 128);
    const [outX, inX] = [44 + t * 55 + loose, 40 + t * 40 - loose * 0.3];
    const sleeve = new Path2D(`M24 122 C44 122 58 130 64 152 L${outX} ${cuff - 6} L${inX} ${cuff + 5} L38 178 Z`);
    cloth(ctx, sleeve, () => {
      ctx.translate(46, 120);
      ctx.rotate(-0.35);
      const [x, y, w, h] = FLAT.sleeve;
      const long = key === 'tShirt' ? 0.62 : 1;
      ctx.drawImage(flat, x, y, w, h * long, -26 - loose, 0, 52 + loose * 2, (cuff - 110) * 1.09);
    }, side * 6);
    ctx.restore();
  }
  const body = both((path, x) => {
    path.moveTo(x(0), 138);
    path.bezierCurveTo(x(neck * 0.7), 137, x(neck), 129, x(neck), 120);
    path.bezierCurveTo(x(30), 120, x(44), 126, x(50), 133);
    path.lineTo(x(45 + loose * 0.5), 176);
    path.bezierCurveTo(x(42 + loose), 210, x(40 + loose), 250, x(43 + loose + (hem > 350 ? 9 : 0)), hem);
    path.quadraticCurveTo(x(20), hem + 5, x(0), hem + 5);
    path.closePath();
  });
  const wide = 112 + loose * 3;
  // What you can see down the neck of it.
  fill(ctx, `M${MIDDLE - neck} 120 Q${MIDDLE} 112 ${MIDDLE + neck} 120 Q${MIDDLE + neck} 138 ${MIDDLE} 139 Q${MIDDLE - neck} 138 ${MIDDLE - neck} 120 Z`, 'rgba(40, 20, 16, 0.3)');
  ctx.save();
  cloth(ctx, body, () => ctx.drawImage(flat, ...FLAT.body, MIDDLE - wide / 2, 118, wide, hem - 112));
  ctx.restore();
  // Not down the middle, where the two sides of the outline meet.
  ctx.save();
  ctx.beginPath();
  ctx.rect(MIDDLE - 2.5, 142, 5, hem - 139);
  ctx.clip();
  ctx.drawImage(flat, ...FLAT.body, MIDDLE - wide / 2, 118, wide, hem - 112);
  ctx.restore();
  flat.width = flat.height = 0;
}

function drawLegs(ctx: Ctx, look: string, torn: boolean): void {
  const flat = flatGarment('trousers', look, torn, SKIN);
  const path = both((each, x) => {
    each.moveTo(x(0), 252);
    each.lineTo(x(38), 250);
    each.bezierCurveTo(x(45), 275, x(49), 300, x(49), 330);
    each.bezierCurveTo(x(49), 400, x(45), 500, x(44), 574);
    each.lineTo(x(8), 576);
    each.bezierCurveTo(x(9), 500, x(7), 400, x(2), 334);
    each.lineTo(x(0), 334);
    each.closePath();
  });
  const print = () => ctx.drawImage(flat, ...FLAT.legs, MIDDLE - 52, 250, 104, 328);
  cloth(ctx, path, print, 9);
  ctx.save();
  ctx.beginPath();
  ctx.rect(MIDDLE - 2.5, 253, 5, 80);
  ctx.clip();
  print();
  ctx.restore();
  flat.width = flat.height = 0;
}

/** The part of a picture that isn't empty: left, top, width and height. */
const bounds = new WeakMap<HTMLCanvasElement, readonly [number, number, number, number]>();
function boundsOf(picture: HTMLCanvasElement): readonly [number, number, number, number] {
  let known = bounds.get(picture);
  if (!known) {
    const { width, height } = picture;
    const { data } = picture.getContext('2d')!.getImageData(0, 0, width, height);
    let [left, top, right, bottom] = [width, height, 0, 0];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! < 90) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
    bounds.set(picture, (known = right > left ? [left, top, right - left, bottom - top] : [0, 0, width, height]));
  }
  return known;
}

/** Puts a picture of something solid down with its bottom edge in the middle at `x`, `y`, and this wide. `squash` is how much shorter to make it. */
function stand(ctx: Ctx, picture: HTMLCanvasElement, x: number, y: number, wide: number, squash = 1): void {
  const [left, top, w, h] = boundsOf(picture);
  ctx.imageSmoothingQuality = 'high';
  const tall = ((wide * h) / w) * squash;
  ctx.drawImage(picture, left, top, w, h, x - wide / 2, y - tall, wide, tall);
}

/** How low each hat comes, and how wide it is on you. */
const HATS: Readonly<Record<string, readonly [bottom: number, wide: number, squash?: number]>> = { woollyHat: [52, 99, 0.8], flatCap: [45, 108], hardHat: [47, 106], topHat: [42, 118], divingHelmet: [143, 138] };
/** A bag's behind you, so all you see of it is round the edges. */
const BAGS: Readonly<Record<string, readonly [bottom: number, wide: number]>> = { rucksack: [272, 128], schoolBag: [274, 128], holdall: [300, 208], hikingRucksack: [298, 124], bigRucksack: [318, 142] };

/** What the top of a bag's made of, and so its straps, a bit darker than the rest. */
function strapOf(picture: HTMLCanvasElement): string {
  const [left, top, w, h] = boundsOf(picture);
  const { data } = picture.getContext('2d')!.getImageData(left + w * 0.3, top + h * 0.2, w * 0.4, h * 0.12);
  let [r, g, b, all] = [0, 0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 200) continue;
    r += data[i]!;
    g += data[i + 1]!;
    b += data[i + 2]!;
    all++;
  }
  const dull = (sum: number) => Math.round((sum / Math.max(all, 1)) * 0.8 + 8);
  return `rgb(${dull(r)}, ${dull(g)}, ${dull(b)})`;
}

function drawStraps(ctx: Ctx, { model, picture }: Piece): void {
  const colour = picture ? strapOf(picture) : '#3a3228';
  // One over one shoulder, or two.
  const paths = model === 'holdall' ? [`M${MIDDLE + 30} 122 C${MIDDLE + 16} 180 ${MIDDLE - 24} 230 ${MIDDLE - 46} 262`] : [-1, 1].map((side) => `M${MIDDLE + side * 28} 121 C${MIDDLE + side * 32} 160 ${MIDDLE + side * 34} 196 ${MIDDLE + side * 47} 226`);
  for (const path of paths) {
    line(ctx, path, 14, INK);
    line(ctx, path, 11, colour);
    line(ctx, path, 7, 'rgba(255, 244, 214, 0.16)');
  }
}

/** What's on your feet, turned out the way they'd be in a drawing. */
function drawFeet(ctx: Ctx, model: string, look: string): void {
  const { upper, sole, laces, stripe }: Shoes = SHOES[`${model}/${look}`] ?? SHOES['shoes/brown']!;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(MIDDLE, 0);
    ctx.scale(side, 1);
    const shade = side * 5;
    if (model === 'flippers') {
      const fin = new Path2D('M8 566 L28 566 C34 578 44 584 54 590 L96 616 L90 634 L70 636 L50 638 L30 634 C22 622 10 612 7 600 Z');
      fill(ctx, fin, upper);
      shaded(ctx, fin, 'rgba(0,0,0,0.28)', shade);
      ink(ctx, fin);
      for (const d of ['M34 594 L84 628', 'M28 602 L62 632', 'M44 592 L92 618']) line(ctx, d, 2.4, 'rgba(255,255,255,0.22)');
      line(ctx, 'M8 580 Q20 586 32 578', 5, sole);
    } else if (model === 'slippers') {
      const shoe = new Path2D('M4 590 C4 578 12 574 22 575 C36 577 52 586 54 598 Q55 610 46 610 L8 610 Q2 604 4 590 Z');
      fill(ctx, shoe, upper);
      if (stripe) {
        ctx.save();
        ctx.clip(shoe);
        for (const x of [12, 26, 40]) line(ctx, `M${x} 570 L${x + 5} 612`, 4, stripe);
        line(ctx, 'M0 592 L60 600', 4, stripe);
        line(ctx, 'M0 584 L60 592', 1.3, '#dcb95c');
        ctx.restore();
      }
      shaded(ctx, shoe, 'rgba(40,16,10,0.25)', shade);
      line(ctx, 'M5 607 L50 607', 4, sole);
      ink(ctx, shoe);
      // Fluff round the top, and whatever's stuck on the toe.
      const fluff = new Path2D();
      for (let i = 0; i < 6; i++) {
        fluff.moveTo(8 + i * 4.6 + 5.5, 577 + i * 0.5);
        fluff.arc(8 + i * 4.6, 577 + i * 0.5, 5.5, 0, Math.PI * 2);
      }
      ink(ctx, fluff, 2.4);
      fill(ctx, fluff, '#f2e6cd');
      if (look === 'pink') {
        const bobble = new Path2D();
        bobble.arc(38, 588, 7, 0, Math.PI * 2);
        fill(ctx, bobble, '#f6dfe0');
        ink(ctx, bobble, 1.4);
      }
      if (look === 'bear') {
        for (const [x, y] of [[32, 581], [46, 587]] as const) {
          const ear = new Path2D();
          ear.arc(x, y, 4.6, 0, Math.PI * 2);
          fill(ctx, ear, upper);
          ink(ctx, ear, 1.4);
        }
        fill(ctx, 'M34 594 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 M43 597 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 M38 601 a2.4 1.8 0 1 0 4.8 0 a2.4 1.8 0 1 0 -4.8 0', INK);
      }
    } else {
      const shoe = new Path2D('M6 562 L30 562 C32 578 46 584 54 594 Q58 604 54 608 L6 608 Z');
      fill(ctx, shoe, upper);
      if (stripe) for (const x of [14, 22]) line(ctx, `M${x} 582 L${x + 8} 602`, 3.4, stripe);
      shaded(ctx, shoe, 'rgba(20,8,6,0.26)', shade);
      if (laces) for (let i = 0; i < 3; i++) line(ctx, `M${24 + i * 5} ${582 + i * 4.5} L${32 + i * 5.5} ${578 + i * 5}`, 2.2, laces);
      ink(ctx, shoe);
      const under = new Path2D(model === 'runningShoes' ? 'M4 602 L56 602 Q60 611 53 612 L7 612 Q2 610 4 602 Z' : 'M5 605 L56 605 L55 611 L5 611 Z');
      fill(ctx, under, sole);
      ink(ctx, under, 1.4);
    }
    ctx.restore();
  }
}

/** Something round your middle, over whatever's there. `half` is how far that comes out to each side. */
function drawWaist(ctx: Ctx, { model, look, picture }: Piece, half: number): void {
  const black = look === 'black';
  const [band, dark] = model === 'toolBelt' ? (black ? ['#3a3633', '#211e1d'] : ['#a46c38', '#70441f']) : ['#3a3532', '#262220'];
  const tall = model === 'toolBelt' ? 13 : 7;
  const y = 262;
  const belt = new Path2D(`M${MIDDLE - half} ${y} Q${MIDDLE} ${y + 9} ${MIDDLE + half} ${y} L${MIDDLE + half + 0.6} ${y + tall} Q${MIDDLE} ${y + tall + 9} ${MIDDLE - half - 0.6} ${y + tall} Z`);
  fill(ctx, belt, band!);
  ink(ctx, belt, 1.6);
  if (model !== 'toolBelt') {
    if (picture) stand(ctx, picture, MIDDLE, y + 27, 62);
    return;
  }
  // A hammer through its loop, a pouch, and the buckle.
  ctx.save();
  ctx.translate(MIDDLE - half + 15, y + 2);
  ctx.rotate(0.08);
  const handle = new Path2D('M-3 4 H3 L4 58 H-4 Z');
  fill(ctx, handle, '#d8ab69');
  ink(ctx, handle, 1.5);
  const head = new Path2D('M-15 -7 L-4 -5 H10 V6 H-4 Q-10 2 -15 -7 Z');
  fill(ctx, head, '#8d9194');
  ink(ctx, head, 1.5);
  ctx.restore();
  const loop = new Path2D(`M${MIDDLE - half + 7} ${y + 12} h16 v9 h-16 Z`);
  fill(ctx, loop, dark!);
  ink(ctx, loop, 1.4);
  const pouch = new Path2D(`M${MIDDLE + half - 34} ${y + 6} h30 l2 30 q-17 8 -34 1 Z`);
  fill(ctx, pouch, band!);
  ink(ctx, pouch, 1.6);
  line(ctx, `M${MIDDLE + half - 34} ${y + 16} h31`, 1.4, dark);
  line(ctx, `M${MIDDLE + half - 32} ${y + 34} q15 5 29 0`, 1, 'rgba(255,236,200,0.6)');
  const buckle = new Path2D(`M${MIDDLE - 9} ${y + 2} h18 v17 h-18 Z M${MIDDLE - 5} ${y + 6} v9 h10 v-9 Z`);
  fill(ctx, buckle, '#d8b25a');
  ink(ctx, buckle, 1.2);
}

/** Everything you've got on, on top of you. */
export function drawDoll(ctx: Ctx, pieces: readonly Piece[]): void {
  const on = (part: Part) => pieces.find((piece) => piece.on === part);
  const bag = on('bag');
  const behind = bag && BAGS[bag.model];
  if (bag?.picture && behind) stand(ctx, bag.picture, MIDDLE, ...behind);
  drawBody(ctx);
  const [legs, top, feet, waist, head] = [on('legs'), on('top'), on('feet'), on('waist'), on('head')];
  if (feet) drawFeet(ctx, feet.model, feet.look);
  if (legs) drawLegs(ctx, legs.look, legs.torn);
  const over = top && isGarment(top.model) && top.model !== 'trousers' ? top.model : null;
  if (top && over) drawTop(ctx, over, top.look, top.torn);
  if (bag) drawStraps(ctx, bag);
  if (waist) drawWaist(ctx, waist, over ? 42 + TOPS[over].loose : 37);
  const hat = head && HATS[head.model];
  if (head?.picture && hat) stand(ctx, head.picture, MIDDLE, ...hat);
}

/** One thing by itself, cut out of the page with a white edge left on, and the tabs that fold over. */
export function cutOut(piece: Omit<Piece, 'on'>, wide: number, tall: number, scale: number): HTMLCanvasElement {
  const { model, look, torn } = piece;
  const garment = isGarment(model);
  const [x0, y0, x1, y1] = !garment ? [0, 0, 300, 300] : model === 'trousers' ? [94, 234, 206, 582] : [40, 104, 260, TOPS[model].hem + 8];
  const thing = paint(Math.round(wide * scale), Math.round(tall * scale), (ctx) => {
    const size = Math.min((wide - 16) / (x1 - x0), (tall - 16) / (y1 - y0)) * scale;
    ctx.translate((wide * scale) / 2, (tall * scale) / 2);
    ctx.scale(size, size);
    ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    ctx.imageSmoothingQuality = 'high';
    // Little tabs to fold over, or it'd never stay on.
    if (garment) for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(MIDDLE + side * (model === 'trousers' ? 27 : 33), y0 + 11);
      ctx.rotate(side * (model === 'trousers' ? 0 : 0.2));
      fill(ctx, 'M-8 12 L-7 -9 H7 L8 12 Z', '#fffaf0');
      line(ctx, 'M-7.5 1 H7.5', 1.2, 'rgba(44,33,26,0.28)');
      ctx.restore();
    }
    if (!garment) {
      if (!piece.picture) return;
      const [left, top, w, h] = boundsOf(piece.picture);
      const big = 300 / Math.max(w, h);
      ctx.drawImage(piece.picture, left, top, w, h, 150 - (w * big) / 2, 150 - (h * big) / 2, w * big, h * big);
    } else if (model === 'trousers') drawLegs(ctx, look, torn);
    else drawTop(ctx, model, look, torn);
  });
  const edge = 3.4 * scale;
  return paint(thing.width, thing.height, (ctx) => {
    for (let i = 0; i < 20; i++) ctx.drawImage(thing, Math.cos((i / 20) * Math.PI * 2) * edge, Math.sin((i / 20) * Math.PI * 2) * edge);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, thing.width, thing.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(thing, 0, 0);
    thing.width = thing.height = 0;
  });
}
