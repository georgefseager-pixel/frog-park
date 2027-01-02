/** What big plain buildings are made of: ribbed steel, painted blocks and concrete, and the pictures of each. */
import { DoubleSide, MeshStandardMaterial, type Texture } from 'three';
import { once, paint, single, speckle, tiled, type Ctx } from '../art/paint';
import { weathered } from '../art/build';
import { between, makeRng, type Rng } from '../rng';

/** Ribs running up it: each so many pixels across, lit from one side. */
function ribs(ctx: Ctx, count: number, flat: string, { lit = 'rgba(255,255,250,0.5)', dark = 'rgba(20,24,26,0.5)', share = 0.34 } = {}): void {
  const { width, height } = ctx.canvas;
  const each = width / count;
  ctx.fillStyle = flat;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < count; i++) {
    const x = i * each;
    const wide = each * share;
    const slope = wide * 0.28;
    const up = ctx.createLinearGradient(x, 0, x + slope, 0);
    up.addColorStop(0, dark);
    up.addColorStop(1, lit);
    ctx.fillStyle = up;
    ctx.fillRect(x, 0, slope, height);
    ctx.fillStyle = 'rgba(255,255,250,0.13)';
    ctx.fillRect(x + slope, 0, wide - slope * 2, height);
    const down = ctx.createLinearGradient(x + wide - slope, 0, x + wide + slope * 0.8, 0);
    down.addColorStop(0, 'rgba(255,255,250,0.1)');
    down.addColorStop(0.5, dark);
    down.addColorStop(1, 'rgba(20,24,26,0)');
    ctx.fillStyle = down;
    ctx.fillRect(x + wide - slope, 0, slope * 1.8, height);
  }
}

/** What the rain has brought down it. */
function streaks(ctx: Ctx, rng: Rng, count: number, ink: string, alpha: number): void {
  const { width, height } = ctx.canvas;
  for (let i = 0; i < count; i++) {
    const [x, y, wide, tall] = [rng() * width, rng() * height, between(rng, 2, width * 0.05), between(rng, height * 0.15, height * 0.7)];
    const strength = between(rng, 0.3, 1) * alpha;
    for (const at of [y, y - height]) {
      const run = ctx.createLinearGradient(0, at, 0, at + tall);
      run.addColorStop(0, `rgba(${ink},0)`);
      run.addColorStop(0.1, `rgba(${ink},${strength})`);
      run.addColorStop(1, `rgba(${ink},0)`);
      ctx.fillStyle = run;
      ctx.fillRect(x, at, wide, tall);
    }
  }
}

/** The outside of a shed, in a grey that takes any colour. */
const claddingPicture = (): Texture =>
  once('cladding', () => {
    const rng = makeRng(761);
    return tiled(paint(512, 512, (ctx) => {
      ribs(ctx, 6, '#cfcfca');
      streaks(ctx, rng, 24, '66,62,50', 0.24);
      speckle(ctx, rng, 2600, 0.07);
    }), [1.2, 2.4]);
  });
/** The roof, the same but shallower, and greener. */
const roofSheet = (): Texture =>
  once('roof-sheet', () => {
    const rng = makeRng(769);
    return tiled(paint(256, 256, (ctx) => {
      ribs(ctx, 4, '#8e918c', { lit: 'rgba(230,232,224,0.4)', dark: 'rgba(26,28,26,0.45)', share: 0.26 });
      streaks(ctx, rng, 18, '62,70,44', 0.3);
      speckle(ctx, rng, 1400, 0.1);
    }), [1.1, 2.6]);
  });

/** Indoors: painted blocks as high as a fork-lift can reach them, and pale sheet from there up. Measured from the floor. */
const LINED = { blocks: 2.1, tall: 6 } as const;
const sheetingPicture = (): Texture =>
  once('sheeting', () => {
    const rng = makeRng(773);
    return tiled(paint(256, 1024, (ctx) => {
      ribs(ctx, 5, '#c4c5bd', { lit: 'rgba(255,255,250,0.35)', dark: 'rgba(50,54,54,0.3)', share: 0.3 });
      const up = (metres: number) => 1024 - (metres / LINED.tall) * 1024;
      const top = up(LINED.blocks);
      ctx.fillStyle = '#bcbbad';
      ctx.fillRect(0, top, 256, 1024 - top);
      const row = (0.225 / LINED.tall) * 1024;
      for (let y = 1024, k = 0; y > top; y -= row, k++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = `rgba(${rng() < 0.5 ? '52,52,44' : '228,226,210'},${between(rng, 0.02, 0.1)})`;
          ctx.fillRect(((col + (k % 2) * 0.5) * 72) % 288, y - row, 70, row);
        }
        ctx.fillStyle = 'rgba(58,56,46,0.42)';
        ctx.fillRect(0, y - 1.4, 256, 1.6);
        for (let col = 0; col < 4; col++) ctx.fillRect((col * 64 + (k % 2) * 32) % 256, y - row, 1.6, row);
      }
      // A band of darker paint along the bottom of it, where it gets knocked.
      ctx.fillStyle = 'rgba(84,104,108,0.45)';
      ctx.fillRect(0, up(1.1), 256, 1024 - up(1.1));
      ctx.fillStyle = 'rgba(222,190,90,0.55)';
      ctx.fillRect(0, up(1.16), 256, up(1.1) - up(1.16));
      ctx.fillStyle = 'rgba(40,40,34,0.5)';
      ctx.fillRect(0, top - 3, 256, 4);
      speckle(ctx, rng, 2600, 0.09);
    }), [1.6, LINED.tall]);
  });

/** What the units are divided up with. */
const ribbedPicture = (): Texture =>
  once('ribbed', () => {
    const rng = makeRng(787);
    return tiled(paint(256, 256, (ctx) => {
      ribs(ctx, 8, '#c9c8bd', { lit: 'rgba(255,255,250,0.45)', dark: 'rgba(54,56,54,0.42)', share: 0.5 });
      streaks(ctx, rng, 10, '90,84,66', 0.14);
      speckle(ctx, rng, 900, 0.08);
    }), [0.72, 2.9]);
  });

/** Power-floated once, and driven over ever since. */
const floorPicture = (): Texture =>
  once('concrete', () => {
    const rng = makeRng(797);
    return tiled(paint(512, 512, (ctx) => {
      ctx.fillStyle = '#9c978a';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = `rgba(${rng() < 0.5 ? '70,66,56' : '196,190,172'},${between(rng, 0.03, 0.09)})`;
        ctx.beginPath();
        ctx.ellipse(rng() * 512, rng() * 512, between(rng, 14, 90), between(rng, 10, 60), rng() * 3, 0, 7);
        ctx.fill();
      }
      // Where the wheels went round.
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        ctx.strokeStyle = `rgba(44,42,38,${between(rng, 0.05, 0.13)})`;
        ctx.lineWidth = between(rng, 5, 10);
        ctx.beginPath();
        ctx.arc(rng() * 512, rng() * 512, between(rng, 90, 260), rng() * 6, rng() * 3 + 1);
        ctx.stroke();
      }
      speckle(ctx, rng, 9000, 0.13);
    }), [3.4, 3.4]);
  });

/** Poured in squares, out of doors, with weeds up through the joins. */
const slabPicture = (): Texture =>
  once('concrete-yard', () => {
    const rng = makeRng(809);
    return tiled(paint(768, 768, (ctx) => {
      ctx.fillStyle = '#8f8a7c';
      ctx.fillRect(0, 0, 768, 768);
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(${rng() < 0.55 ? '62,58,48' : '186,180,162'},${between(rng, 0.03, 0.1)})`;
        ctx.beginPath();
        ctx.ellipse(rng() * 768, rng() * 768, between(rng, 14, 110), between(rng, 10, 70), rng() * 3, 0, 7);
        ctx.fill();
      }
      for (let i = 0; i < 5; i++) {
        // Oil.
        const [x, y, r] = [rng() * 768, rng() * 768, between(rng, 8, 30)];
        const spot = ctx.createRadialGradient(x, y, 0, x, y, r);
        spot.addColorStop(0, 'rgba(34,31,27,0.5)');
        spot.addColorStop(1, 'rgba(34,31,27,0)');
        ctx.fillStyle = spot;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.fillStyle = '#4e4a3e';
      for (const at of [0, 384]) {
        ctx.fillRect(at, 0, 5, 768);
        ctx.fillRect(0, at, 768, 5);
      }
      for (let i = 0; i < 620; i++) {
        const line = (Math.floor(rng() * 2) * 384) + between(rng, -3, 8);
        const along = rng() ** 1.6 * 768;
        ctx.fillStyle = `rgba(${Math.round(between(rng, 84, 124))},${Math.round(between(rng, 98, 126))},58,0.75)`;
        ctx.beginPath();
        ctx.arc(rng() < 0.5 ? line : along, rng() < 0.5 ? along : line, between(rng, 1, 4), 0, 7);
        ctx.fill();
      }
      speckle(ctx, rng, 15000, 0.15);
    }), [6, 6]);
  });

/** A grey to paint steel with, so that every shutter and container can be its own colour. Ridges run across it. */
const slatPicture = (): Texture =>
  once('slats', () => {
    const rng = makeRng(811);
    return tiled(paint(128, 256, (ctx) => {
      for (let i = 0; i < 8; i++) {
        const round = ctx.createLinearGradient(0, i * 32, 0, (i + 1) * 32);
        round.addColorStop(0, '#6d6d68');
        round.addColorStop(0.1, '#b5b5ae');
        round.addColorStop(0.35, '#e4e4dc');
        round.addColorStop(0.8, '#b9b9b2');
        round.addColorStop(1, '#55554f');
        ctx.fillStyle = round;
        ctx.fillRect(0, i * 32, 128, 32);
      }
      streaks(ctx, rng, 12, '60,54,42', 0.24);
      speckle(ctx, rng, 900, 0.09);
    }), [0.8, 0.64]);
  });

const made = new Map<string, MeshStandardMaterial>();
/** One of each, in each colour, so that everything in the same stuff is drawn together. */
function stuff(name: string, colour: string, map: () => Texture, roughness: number): MeshStandardMaterial {
  const key = `${name}/${colour}`;
  const known = made.get(key) ?? new MeshStandardMaterial({ map: map(), color: colour, roughness });
  made.set(key, known);
  return known;
}
export const cladding = (colour: string) => stuff('cladding', colour, claddingPicture, 0.62);
export const roofing = () => stuff('roof', '#ffffff', roofSheet, 0.8);
export const yardConcrete = () => stuff('yard', '#ffffff', slabPicture, 0.95);
/** Coloured a corner at a time, as they're only ever painted on the outside. */
export const slats = (): MeshStandardMaterial => {
  const material = stuff('slats', '#ffffff', slatPicture, 0.5);
  material.vertexColors = true;
  return material;
};
/** Emulsion, rolled straight on to the plaster by whoever was cheapest, and knocked about at the height of chairs. */
const emulsionPicture = (): Texture =>
  once('emulsion', () => {
    const rng = makeRng(61);
    return tiled(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = '#eeece3';
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1500; i++) {
          ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(120,112,92,0.045)';
          ctx.fillRect(rng() * 256, rng() * 256, 1.5 + rng() * 2, 2 + rng() * 5);
        }
      }),
      [0.8, 0.8],
    );
  });
export const PAPERS = { sheeting: sheetingPicture, ribbed: ribbedPicture, painted: emulsionPicture } as const;
export const concrete = floorPicture;

/** Glass-fibre sheet let into the roof, gone yellow, with the sky coming through it. */
export const skylight = (): MeshStandardMaterial => {
  const known = made.get('skylight');
  if (known) return known;
  const material = new MeshStandardMaterial({ color: '#d9d6bd', roughness: 0.8 });
  material.userData.through = material.color.clone().multiplyScalar(1.15);
  made.set('skylight', material);
  return material;
};

/** Steel posts with a gap between each and the next, painted so that a whole stretch of them is one flat piece. */
const palingPicture = (): Texture =>
  once('palisade', () => {
    const rng = makeRng(821);
    const texture = tiled(paint(256, 512, (ctx) => {
      ctx.clearRect(0, 0, 256, 512);
      const bar = (x: number, y: number, wide: number, tall: number, across: boolean) => {
        const round = across ? ctx.createLinearGradient(x, 0, x + wide, 0) : ctx.createLinearGradient(0, y, 0, y + tall);
        round.addColorStop(0, '#5b605c');
        round.addColorStop(0.35, '#b2b6ae');
        round.addColorStop(0.5, '#7d827c');
        round.addColorStop(0.65, '#a7aba3');
        round.addColorStop(1, '#4b504c');
        ctx.fillStyle = round;
        ctx.fillRect(x, y, wide, tall);
      };
      bar(0, 82, 256, 22, false);
      bar(0, 408, 256, 22, false);
      for (let i = 0; i < 2; i++) {
        const x = i * 128 + 30;
        bar(x, 34, 68, 478, true);
        // Split at the top into three points, and bent outwards.
        ctx.fillStyle = '#8c918a';
        ctx.beginPath();
        ctx.moveTo(x, 36);
        ctx.lineTo(x + 6, 4);
        ctx.lineTo(x + 20, 26);
        ctx.lineTo(x + 34, 0);
        ctx.lineTo(x + 48, 26);
        ctx.lineTo(x + 62, 4);
        ctx.lineTo(x + 68, 36);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-atop';
      streaks(ctx, rng, 14, '112,66,38', 0.4);
      speckle(ctx, rng, 900, 0.14);
    }), [0.3, 2.1]);
    return texture;
  });
export const palings = (): MeshStandardMaterial => {
  const known = made.get('palings');
  if (known) return known;
  const material = new MeshStandardMaterial({ map: palingPicture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.6, metalness: 0.2 });
  made.set('palings', material);
  return material;
};

/** A picture of its own, once. */
export const picture = (key: string, wide: number, tall: number, draw: (ctx: Ctx, rng: Rng) => void): Texture => once(key, () => single(paint(wide, tall, (ctx) => draw(ctx, makeRng(key.length * 97 + key.charCodeAt(0))))));
export const painted = (colour: string, strength = 0.6): MeshStandardMaterial => {
  const key = `steel/${colour}`;
  const known = made.get(key) ?? weathered(new MeshStandardMaterial({ color: colour, roughness: 0.48 }), strength);
  made.set(key, known);
  return known;
};
