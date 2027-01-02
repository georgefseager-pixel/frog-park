/** Where there is to go, and the map of it that's kept in the van. */
import type { Region } from '../house/plan';

export type Place = {
  readonly name: string;
  /** How dangerous it is out of five, when it's how it usually is. */
  readonly about: number;
  /** What there's likely to be there. Never what's in it. */
  readonly likely: string;
  /** Where it is on the map, and how big a ring goes round it. */
  readonly at: readonly [x: number, y: number];
  readonly ring: number;
  /** Where its name goes. */
  readonly label: readonly [x: number, y: number];
  /** And which side of that goes how busy it is, where there's room. */
  readonly tag: 'beside' | 'over' | 'under';
  /** The way there from home. */
  readonly route: string;
};

/** How big the map is, and how much of it is above where the measuring starts. Everything on it is measured in these. */
export const SHEET = { wide: 600, tall: 560, north: 130 } as const;
export const HOME_AT = [112, 332] as const;

/** Nearest first. */
export const REGIONS: Readonly<Record<Region, Place>> = {
  suburbs: {
    name: 'Suburbs',
    about: 2,
    likely: 'Houses and gardens',
    at: [262, 322],
    ring: 54,
    label: [266, 394],
    tag: 'beside',
    route: 'M112 332 C134 334 142 352 166 352 C196 352 204 330 232 324 L262 322',
  },
  highStreet: {
    name: 'High street',
    about: 3,
    likely: 'Shops, pubs and flats',
    at: [372, 196],
    ring: 50,
    label: [448, 158],
    tag: 'over',
    route: 'M112 332 C118 300 108 282 126 262 C148 238 196 250 232 236 C276 218 300 204 330 200 L372 196',
  },
  estate: {
    name: 'Industrial estate',
    about: 3,
    likely: 'Warehouses and lock-ups',
    at: [508, 300],
    ring: 44,
    label: [488, 362],
    tag: 'under',
    route: 'M112 332 C134 334 142 352 166 352 C196 352 204 330 232 324 L262 322 C306 318 336 342 380 340 C424 338 440 300 470 290 C482 299 494 306 508 313',
  },
};
export const PLACES = Object.keys(REGIONS) as readonly Region[];

type Ctx = CanvasRenderingContext2D;

/** The same every time, like the map it is. */
function steady(seed: number): () => number {
  let v = seed;
  return () => {
    v = (Math.imul(v ^ (v >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0;
    return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
  };
}

const ROADS: readonly { readonly path: string; readonly kind: keyof typeof KINDS }[] = [
  // Lanes.
  { path: 'M112 332 C96 352 92 384 70 434', kind: 'lane' },
  { path: 'M112 332 C86 322 50 322 -4 304', kind: 'lane' },
  { path: 'M166 352 C178 378 214 392 220 434', kind: 'lane' },
  { path: 'M126 262 C106 236 96 200 60 172 C36 152 14 150 -4 142', kind: 'lane' },
  { path: 'M232 236 C236 262 232 294 232 324', kind: 'lane' },
  { path: 'M486 82 C470 58 478 30 466 -4 C458 -36 482 -62 470 -92 C466 -106 470 -120 468 -136', kind: 'lane' },
  { path: 'M350 -4 C300 -16 262 -48 214 -38 C172 -30 150 -66 104 -62 C60 -58 40 -88 -4 -84', kind: 'lane' },
  { path: 'M104 -62 C112 -20 82 14 96 56 C104 86 82 124 60 172', kind: 'lane' },
  { path: 'M214 -38 C222 -72 204 -100 212 -136', kind: 'lane' },
  { path: 'M470 -92 C500 -80 550 -96 604 -82', kind: 'lane' },
  { path: 'M486 82 C520 88 556 70 604 78', kind: 'lane' },
  { path: 'M412 110 C436 120 462 96 486 82', kind: 'lane' },
  { path: 'M498 246 C520 232 548 196 604 190', kind: 'lane' },
  // What goes somewhere.
  { path: REGIONS.suburbs.route, kind: 'minor' },
  { path: 'M262 322 C306 318 336 342 380 340 C424 338 440 300 470 290', kind: 'minor' },
  { path: REGIONS.highStreet.route, kind: 'minor' },
  // And what goes a long way.
  { path: 'M604 340 C548 334 512 316 470 290 C430 264 396 232 372 196 C352 166 330 128 336 86 C340 54 352 26 350 -4 C348 -40 366 -70 360 -136', kind: 'main' },
  { path: 'M372 196 C392 168 396 132 412 110 C420 84 408 40 420 -4 C426 -40 404 -70 362 -96', kind: 'second' },
];
const KINDS = {
  lane: { wide: 3.2, fill: '#fffdf4', edge: '#8d826c' },
  minor: { wide: 5, fill: '#ffe27a', edge: '#7c6a3a' },
  second: { wide: 5.6, fill: '#f0a558', edge: '#7a5430' },
  main: { wide: 7, fill: '#dd6a63', edge: '#6e2d2a' },
} as const;

/** Little streets: each a line, with houses along it. */
const TOWN: readonly { readonly path: readonly (readonly [number, number])[]; readonly packed: boolean }[] = [
  // Closes and crescents, a house at a time.
  { path: [[238, 323], [240, 300], [256, 288], [278, 290], [286, 304], [284, 321]], packed: false },
  { path: [[222, 327], [218, 346], [232, 360], [254, 360], [262, 344], [260, 322]], packed: false },
  { path: [[262, 344], [286, 350], [304, 342], [304, 322]], packed: false },
  { path: [[256, 288], [252, 274]], packed: false },
  { path: [[286, 304], [304, 298], [316, 304]], packed: false },
  // Terraces.
  { path: [[330, 200], [350, 198], [372, 196]], packed: true },
  { path: [[372, 196], [358, 172], [348, 150]], packed: true },
  { path: [[372, 196], [386, 216], [402, 234]], packed: true },
  { path: [[372, 196], [384, 178], [392, 158]], packed: true },
  { path: [[372, 196], [396, 200], [418, 196]], packed: true },
  { path: [[351, 199], [356, 218], [372, 230], [386, 218]], packed: true },
  { path: [[359, 172], [338, 176], [332, 198]], packed: true },
];

/** Somewhere built up. */
const BUILT = [
  'M214 318 C216 292 234 272 258 268 C284 266 312 284 324 302 C330 322 320 346 304 354 C286 362 266 372 240 370 C216 364 208 342 214 318 Z',
  'M322 196 C324 168 336 144 356 140 C384 136 404 150 412 170 C426 184 430 202 418 216 C410 240 388 246 366 238 C342 232 322 220 322 196 Z',
];

/** Where things were made, kept and sent out from: grey, with a road round it. */
const WORKS = 'M476 282 C488 268 520 262 542 274 C556 288 554 312 538 320 C524 318 500 312 486 302 C478 298 472 290 476 282 Z';
const SHEDS = [[491, 284, 13, 9, 0.5], [509, 279, 15, 10, 0.08], [528, 286, 11, 15, 0.1], [503, 299, 12, 7, 0.45], [524, 307, 14, 8, 0.3], [541, 299, 8, 12, 0.1]] as const;

const WOODS = [
  { path: 'M20 200 C34 178 70 182 84 206 C98 226 84 252 56 252 C26 254 8 226 20 200 Z', trees: [54, 218, 34, 30] },
  { path: 'M420 372 C446 352 500 360 520 384 C528 404 500 424 466 420 C432 418 404 394 420 372 Z', trees: [470, 388, 46, 26] },
  { path: 'M196 120 C214 98 262 102 272 126 C280 152 250 172 222 164 C196 158 182 140 196 120 Z', trees: [234, 134, 36, 28] },
  { path: 'M528 118 C548 104 584 110 590 130 C592 150 562 160 542 152 C524 146 516 130 528 118 Z', trees: [556, 132, 30, 18] },
  { path: 'M8 386 C18 372 44 376 46 394 C46 410 20 416 10 406 C2 400 2 392 8 386 Z', trees: [26, 394, 14, 12] },
  { path: 'M244 -112 C268 -128 312 -122 322 -98 C328 -74 296 -62 268 -66 C242 -70 230 -94 244 -112 Z', trees: [282, -94, 36, 24] },
  { path: 'M8 -18 C24 -36 62 -32 70 -12 C74 8 48 20 28 16 C6 12 -2 -4 8 -18 Z', trees: [38, -8, 28, 20] },
] as const;

const WATER = 'M-6 76 C60 72 88 104 130 130 C168 154 176 192 206 210 C246 232 280 262 330 274 C392 288 404 326 440 340 C496 360 544 352 606 388';

function line(ctx: Ctx, path: string | Path2D, style: string, width: number, dash: readonly number[] = []): void {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.setLineDash([...dash]);
  ctx.stroke(typeof path === 'string' ? new Path2D(path) : path);
}

/** Words, with the paper showing round them so that they can be read over anything. */
function words(ctx: Ctx, text: string, x: number, y: number, font: string, ink: string): void {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  line(ctx, new Path2D(), ink, 0);
  ctx.strokeStyle = 'rgb(246 241 224 / 0.92)';
  ctx.lineWidth = 4;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = ink;
  ctx.fillText(text, x, y);
}

const SANS = "'Gill Sans', 'Gill Sans MT', 'Trebuchet MS', Calibri, sans-serif";

/** Draws it, folded and unfolded a few hundred times. */
export function paintMap(fine: number): HTMLCanvasElement {
  const { wide, tall, north } = SHEET;
  const canvas = Object.assign(document.createElement('canvas'), { width: wide * fine, height: tall * fine });
  const ctx = canvas.getContext('2d')!;
  const rng = steady(41);
  ctx.scale(fine, fine);
  ctx.translate(0, north);
  ctx.fillStyle = '#f5f0df';
  ctx.fillRect(0, -north, wide, tall);
  ctx.lineCap = ctx.lineJoin = 'round';

  // Hills, closer together where they're steeper.
  for (const [x, y, across, down, rings, turn] of [[505, 66, 150, 96, 8, -0.3], [56, 60, 120, 50, 4, 0.35], [120, -118, 130, 46, 5, -0.12], [556, -30, 90, 52, 4, 0.3], [130, 408, 110, 42, 4, 0.1], [560, 262, 76, 48, 4, 0.5]] as const) {
    for (let ring = 1; ring <= rings; ring++) {
      const size = (ring / rings) ** 1.15;
      const path = new Path2D();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const r = size * (1 + 0.1 * Math.sin(a * 3 + x) + 0.06 * Math.sin(a * 5 + y + ring * 0.25));
        const [dx, dy] = [Math.cos(a) * across * r, Math.sin(a) * down * r];
        path.lineTo(x + dx * Math.cos(turn) - dy * Math.sin(turn) + ring * 1.5, y + dx * Math.sin(turn) + dy * Math.cos(turn));
      }
      line(ctx, path, ring % 4 === 0 ? 'rgb(196 128 70 / 0.62)' : 'rgb(204 142 88 / 0.42)', ring % 4 === 0 ? 1.1 : 0.7);
    }
  }

  for (const { path, trees } of WOODS) {
    const wood = new Path2D(path);
    ctx.fillStyle = '#cfe2b4';
    ctx.fill(wood);
    line(ctx, wood, '#8fae74', 0.8, [3, 2]);
    const [x, y, across, down] = trees;
    for (let i = 0; i < across * down * 0.016; i++) {
      const [a, r] = [rng() * Math.PI * 2, Math.sqrt(rng()) * 0.86];
      const [tx, ty] = [x + Math.cos(a) * across * r, y + Math.sin(a) * down * r];
      if (rng() < 0.5) {
        line(ctx, `M${tx} ${ty + 3} v-2 M${tx - 2.4} ${ty + 1} L${tx} ${ty - 4} L${tx + 2.4} ${ty + 1} Z`, '#5d8a4a', 0.8);
      } else line(ctx, `M${tx} ${ty + 3} v-2.4 M${tx - 2.2} ${ty - 1} a2.2 2.2 0 1 1 4.4 0 a2.2 1.9 0 1 1 -4.4 0`, '#5d8a4a', 0.8);
    }
  }

  // A reservoir, and what runs out of it.
  line(ctx, WATER, '#5b9cc0', 7.4);
  line(ctx, WATER, '#b5dcec', 5.6);
  const lake = new Path2D('M252 20 C274 6 304 14 308 32 C312 52 288 58 276 70 C264 80 240 76 236 58 C234 42 238 28 252 20 Z');
  ctx.fillStyle = '#b5dcec';
  ctx.fill(lake);
  line(ctx, lake, '#5b9cc0', 1);
  line(ctx, 'M240 68 C214 82 190 88 176 110 C168 124 160 132 152 146', '#5b9cc0', 1.6);

  // Where people lived.
  for (const path of BUILT) {
    const built = new Path2D(path);
    ctx.fillStyle = '#ecd6bb';
    ctx.fill(built);
    line(ctx, built, 'rgb(150 112 76 / 0.5)', 0.7);
  }
  const works = new Path2D(WORKS);
  ctx.fillStyle = '#d8d4c9';
  ctx.fill(works);
  line(ctx, works, 'rgb(110 104 92 / 0.6)', 0.7);
  for (const width of [3.4, 2.2]) line(ctx, 'M482 296 C496 292 512 292 518 294 C520 284 519 276 518 270 M518 294 C530 297 542 290 548 288', width > 3 ? '#a08d72' : '#fffdf4', width);
  for (const [x, y, across, down, turn] of SHEDS) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = '#8f8a80';
    ctx.fillRect(-across / 2, -down / 2, across, down);
    line(ctx, `M${-across / 2} ${-down / 2} h${across} v${down} h${-across} Z`, '#4f4a42', 0.7);
    ctx.restore();
  }
  for (const { path } of TOWN) {
    const street = new Path2D();
    for (const [x, y] of path) street.lineTo(x, y);
    line(ctx, street, '#a08d72', 3.6);
    line(ctx, street, '#fffdf4', 2.4);
  }
  ctx.fillStyle = '#8a6f5b';
  for (const { path, packed } of TOWN) {
    for (let i = 1; i < path.length; i++) {
      const [[x0, y0], [x1, y1]] = [path[i - 1]!, path[i]!];
      const long = Math.hypot(x1 - x0, y1 - y0);
      const [dx, dy] = [(x1 - x0) / long, (y1 - y0) / long];
      for (const side of [-1, 1]) {
        for (let t = packed ? 4 : 5; t < long - 3; t += packed ? 3.4 + rng() * 1.4 : 6.4 + rng() * 2) {
          if (rng() < (packed ? 0.12 : 0.1)) continue;
          const [long2, deep] = packed ? [3.6, 3 + rng() * 2.4] : [3, 2.6];
          ctx.save();
          ctx.translate(x0 + dx * t - dy * side * (packed ? 4.6 : 5), y0 + dy * t + dx * side * (packed ? 4.6 : 5));
          ctx.rotate(Math.atan2(dy, dx));
          ctx.fillRect(-long2 / 2, -deep / 2, long2, deep);
          ctx.restore();
        }
      }
    }
  }

  // The railway, black with ticks across it.
  const rails = 'M-4 282 C60 300 170 290 250 250 C300 226 346 246 404 252 C470 258 520 214 604 226';
  line(ctx, rails, '#3f3a35', 1.6);
  line(ctx, rails, '#3f3a35', 5, [0.9, 7]);

  for (const pass of ['edge', 'fill'] as const) for (const { path, kind } of ROADS) line(ctx, path, KINDS[kind][pass], KINDS[kind].wide - (pass === 'edge' ? 0 : 1.5));
  // Where it crosses the water and the line.
  for (const [x, y, turn] of [[242, 232, -0.4], [114, 288, -1.5], [234, 257, 1.55], [418, 327, -0.59], [421, 252, 0.74], [517, 233, -0.69]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    line(ctx, 'M-7 -5 l2 1.8 h10 l2 -1.8 M-7 5 l2 -1.8 h10 l2 1.8', '#3f3a35', 1);
    ctx.restore();
  }

  // A church with a tower, one with a spire, a pub, a station, a windmill, a viewpoint and a triangulation pillar.
  ctx.fillStyle = '#2f2a26';
  const cross = (x: number, y: number) => line(ctx, `M${x} ${y - 9} v6.4 M${x - 2.4} ${y - 6.8} h4.8`, '#2f2a26', 1.2);
  cross(340, 214);
  ctx.fillRect(337.4, 212, 5.2, 5.2);
  cross(300, 332);
  ctx.beginPath();
  ctx.arc(300, 332, 2.8, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#c8352c';
  ctx.beginPath();
  ctx.arc(352, 246, 3.6, 0, 7);
  ctx.fill();
  line(ctx, 'M352 246 m-3.6 0 a3.6 3.6 0 1 0 7.2 0 a3.6 3.6 0 1 0 -7.2 0', '#2f2a26', 0.8);
  line(ctx, 'M540 40 l5 9 h-10 Z', '#2f6a9c', 1.1);
  line(ctx, 'M134 390 v9 M130 399 h8 M129.5 383.5 l9 9 M138.5 383.5 l-9 9', '#2f2a26', 1);
  ctx.fillStyle = '#2f6a9c';
  ctx.beginPath();
  ctx.arc(540, 45.5, 1, 0, 7);
  ctx.fill();

  // Farms, a building or two at a time.
  ctx.fillStyle = '#4f4a42';
  for (const [x, y, turn] of [[146, -44, 0.3], [64, -72, 0], [224, -76, 1.4], [102, 24, 1.5], [492, -74, 0.2], [456, 34, 1.3], [60, 322, 0.1], [178, 386, 0.8], [548, 72, 0.1]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillRect(-4, -5, 8, 3.4);
    ctx.fillRect(-4, 0, 3.4, 4.6);
    ctx.fillRect(1.6, 0.6, 2.8, 3);
    ctx.restore();
  }
  for (const [text, x, y, ink] of [['Long Copse', 54, 268, '#3f6a34'], ['Badger Wood', 470, 412, '#3f6a34'], ['Reservoir', 272, 44, '#2f6a9c'], ['Sta', 334, 262, '#2b2521'], ['214', 556, 49, '#a8683a'], ['Hollin Farm', 142, -24, '#2b2521'], ['Moor Plantation', 282, -50, '#3f6a34'], ['Dob’s Brow', 120, -104, '#a8683a'], ['Low Barn', 536, -58, '#2b2521'], ['Windmill (disused)', 134, 413, '#2b2521'], ['Nun’s Copse', 236, 182, '#3f6a34']] as const) {
    words(ctx, text, x, y, `italic 500 12px ${SANS}`, ink);
  }

  // Blue squares, as on every map.
  for (let x = 50; x < wide; x += 100) line(ctx, `M${x} ${-north} V${tall - north}`, 'rgb(86 158 196 / 0.34)', 0.7);
  for (let y = -85; y < tall - north; y += 100) line(ctx, `M0 ${y} H${wide}`, 'rgb(86 158 196 / 0.34)', 0.7);

  // Folded in six, and worn white where the folds cross.
  const crease = (x0: number, y0: number, across: boolean) => {
    const shade = across ? ctx.createLinearGradient(0, y0 - 16, 0, y0 + 16) : ctx.createLinearGradient(x0 - 16, 0, x0 + 16, 0);
    for (const [at, ink] of [[0, 'rgb(70 50 20 / 0)'], [0.47, 'rgb(70 50 20 / 0.16)'], [0.5, 'rgb(255 255 250 / 0.75)'], [0.53, 'rgb(255 255 250 / 0.2)'], [1, 'rgb(255 255 250 / 0)']] as const) shade.addColorStop(at, ink);
    ctx.fillStyle = shade;
    if (across) ctx.fillRect(0, y0 - 16, wide, 32);
    else ctx.fillRect(x0 - 16, -north, 32, tall);
  };
  const fold = tall / 2 - north;
  crease(0, fold, true);
  for (const x of [wide / 3, (wide * 2) / 3]) {
    crease(x, 0, false);
    const worn = ctx.createRadialGradient(x, fold, 0, x, fold, 13);
    worn.addColorStop(0, 'rgb(250 248 238 / 0.95)');
    worn.addColorStop(0.35, 'rgb(250 248 238 / 0.6)');
    worn.addColorStop(1, 'rgb(250 248 238 / 0)');
    ctx.fillStyle = worn;
    ctx.fillRect(x - 13, fold - 13, 26, 26);
  }
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = `rgb(90 66 30 / ${0.03 + rng() * 0.07})`;
    ctx.fillRect(rng() * wide, rng() * tall - north, 0.6 + rng() * 1.6, 0.6 + rng() * 1.2);
  }
  return canvas;
}
