/**
 * What's on the paintwork of the cars people left behind: dust, road muck and rust, with holes where the glass goes. It's painted pale, and
 * whatever colour the car is goes over it, so there's one picture for each kind of car. Its lamps and number plates are on it too.
 */
import type { Texture } from 'three';
import { type CarStyle } from '../house/plan';
import { between, makeRng, type Rng } from '../rng';
import { carShape, TYRE, type CarShape, type Painting } from '../scene/carbody';
import type { Flat } from '../scene/coachwork';
import { blot, dribble, lamp, type LampKind, muck, numberPlate, rust, trace, within } from './livery';
import { once, paint, single, type Ctx } from './paint';

const [WIDE, TALL] = [1024, 640] as const;
/** Pixels to a metre along the side, where that starts, and across the top. */
const SIDE = { each: 240, x: 12, top: 1.44, y: 4, tall: 318 } as const;
const TOP = { y: 326, each: 176, tall: 168 } as const;
const BITS = { y: 504, lamp: 128, plate: [240, 62] } as const;

const flat = (x: number, y: number): Flat => [x / WIDE, 1 - y / TALL];
/** Metres round the outline, in pixels, for one kind. */
const roundOf = ({ round }: CarShape) => (WIDE - 24) / round.end;

export function paintingOf(shape: CarShape): Painting {
  const each = roundOf(shape);
  return {
    over: (s, across) => flat(12 + s * each, TOP.y + across * TOP.each),
    beside: (f, y) => flat(SIDE.x + f * SIDE.each, SIDE.y + (SIDE.top - y) * SIDE.each),
  };
}

const LAMPS: readonly LampKind[] = ['head', 'amber', 'red', 'white'];
/** `u` and `v` are from 0 to 1 across a lamp, or a plate. */
export const lampAt = (kind: LampKind, u: number, v: number): Flat => flat(LAMPS.indexOf(kind) * BITS.lamp + 2 + u * (BITS.lamp - 4), BITS.y + 2 + (1 - v) * (BITS.lamp - 4));
/** Each kind comes with either of two numbers, in white for the front and yellow for the back. */
export const plateAt = (which: 0 | 1, end: 'front' | 'back', u: number, v: number): Flat => flat(520 + which * 250 + u * BITS.plate[0], BITS.y + (end === 'back' ? 66 : 0) + (1 - v) * BITS.plate[1]);

const NUMBERS: Readonly<Record<CarStyle, readonly [string, string]>> = { hatch: ['F604 LTN', 'C27 RBD'], saloon: ['D918 OVK', 'H352 MEW'], estate: ['E75 JNG', 'G440 YAL'] };

const MUD = '104,86,60';
const DUST = '214,202,176';

export const carSheet = (style: CarStyle): Texture =>
  once(`car-${style}`, () =>
    single(
      paint(WIDE, TALL, (ctx) => {
        const shape = carShape(style);
        const rng = makeRng({ hatch: 5, saloon: 23, estate: 61 }[style]);
        ctx.fillStyle = '#e4e1da';
        ctx.fillRect(0, 0, WIDE, TALL);
        within(ctx, [0, 0, WIDE, SIDE.y + SIDE.tall], [SIDE.each, -SIDE.each, SIDE.x, SIDE.y + SIDE.top * SIDE.each], () => side(ctx, rng, shape));
        within(ctx, [0, TOP.y - 4, WIDE, TOP.tall + 8], [roundOf(shape), TOP.each, 12, TOP.y], () => top(ctx, rng, shape));
        LAMPS.forEach((kind, i) => within(ctx, [i * BITS.lamp, BITS.y, BITS.lamp, BITS.lamp], [1, 1, i * BITS.lamp, BITS.y], () => lamp(ctx, kind)));
        NUMBERS[style].forEach((number, i) =>
          (['#d9d5c6', '#cfa53a'] as const).forEach((ground, k) => {
            within(ctx, [520 + i * 250, BITS.y + k * 66, ...BITS.plate], [1, 1, 520 + i * 250, BITS.y + k * 66], () => {
              numberPlate(ctx, number, ground, ...BITS.plate);
              for (let n = 0; n < 14; n++) blot(ctx, rng() * 240, 62 - rng() ** 2 * 44, between(rng, 6, 30), between(rng, 3, 11), MUD, between(rng, 0.1, 0.34));
            });
          }),
        );
      }),
    ),
  );

/** Cuts a hole for glass. */
function hole(ctx: Ctx, outline: readonly Flat[]): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  trace(ctx, outline);
  ctx.fill();
  ctx.restore();
}

function side(ctx: Ctx, rng: Rng, { style, long, wheels, sides, doors }: CarShape): void {
  // Two months of sun and rain, in patches.
  for (let i = 0; i < 70; i++) blot(ctx, between(rng, 0, long), between(rng, 0.3, 1.3), between(rng, 0.1, 0.5), between(rng, 0.05, 0.2), rng() < 0.55 ? DUST : '80,74,62', between(rng, 0.03, 0.1));
  // Dust lies along the shoulder, where the side starts to lean in.
  const shoulder = ctx.createLinearGradient(0, 0.82, 0, 0.93);
  shoulder.addColorStop(0, `rgba(${DUST},0)`);
  shoulder.addColorStop(0.5, `rgba(${DUST},0.34)`);
  shoulder.addColorStop(1, `rgba(${DUST},0)`);
  ctx.fillStyle = shoulder;
  ctx.fillRect(0, 0.82, long, 0.11);
  for (let i = 0; i < 46; i++) dribble(ctx, between(rng, 0.1, long - 0.9), between(rng, 0.84, 0.91), between(rng, 0.06, 0.34), between(rng, 0.004, 0.016), 1, '74,66,48', between(rng, 0.06, 0.24));
  muck(ctx, rng, 0, long, 0.2, 0.62, 0.78);
  for (const at of wheels) {
    for (let i = 0; i < 130; i++) {
      const [way, far] = [Math.PI - between(rng, -0.1, 1.1), TYRE.arch + rng() ** 1.7 * 0.5];
      blot(ctx, at + Math.cos(way) * far, TYRE.up + Math.sin(way) * far, between(rng, 0.012, 0.05), between(rng, 0.01, 0.03), MUD, between(rng, 0.06, 0.32));
    }
    for (let i = 0; i < 10; i++) {
      const way = rng() < 0.6 ? between(rng, 2.2, 3.1) : between(rng, 0.05, 2.2);
      rust(ctx, rng, at + Math.cos(way) * (TYRE.arch + 0.02), TYRE.up + Math.sin(way) * (TYRE.arch + 0.02), between(rng, 0.006, 0.022));
    }
  }
  for (let i = 0; i < 16; i++) rust(ctx, rng, between(rng, 0.1, long - 0.1), between(rng, 0.225, 0.25), between(rng, 0.005, 0.017));
  for (let i = 0; i < 4; i++) {
    const [x, y, size] = [between(rng, 0.3, long - 0.5), between(rng, 0.36, 0.84), between(rng, 0.006, 0.013)];
    rust(ctx, rng, x, y, size);
    dribble(ctx, x, y, between(rng, 0.08, 0.2), size * 1.1, 1, '128,76,38', 0.42);
  }
  // Soft dark either side of the gaps round the doors.
  for (const door of doors) {
    ctx.strokeStyle = 'rgba(40,34,24,0.2)';
    ctx.lineWidth = 0.022;
    trace(ctx, door);
    ctx.stroke();
  }
  if (style === 'estate') blot(ctx, 0.5, 0.7, 0.3, 0.14, MUD, 0.16);
  for (const window of sides) hole(ctx, window);
}

function top(ctx: Ctx, rng: Rng, { round, screen, rear }: CarShape): void {
  const { end, lip, foot, head, hind, deck } = round;
  for (let i = 0; i < 90; i++) blot(ctx, between(rng, 0, end), between(rng, 0, 0.95), between(rng, 0.1, 0.5), between(rng, 0.06, 0.28), rng() < 0.7 ? DUST : '92,84,66', between(rng, 0.04, 0.13));
  // It settles on anything level, and gets washed into the corners.
  for (const [from, to, strength] of [[foot, lip, 0.3], [hind, head, 0.24], [deck, deck + 0.4, 0.16]] as const) {
    ctx.fillStyle = `rgba(${DUST},${strength})`;
    ctx.fillRect(from, -0.05, to - from, 1.05);
  }
  for (let i = 0; i < 60; i++) {
    const s = between(rng, foot + 0.02, lip);
    ctx.fillStyle = `rgba(70,62,46,${between(rng, 0.05, 0.18)})`;
    ctx.fillRect(s, between(rng, 0, 0.9), between(rng, 0.05, 0.3), between(rng, 0.003, 0.012));
  }
  // Birds have been sitting on the wire.
  for (let i = 0; i < 9; i++) {
    const [s, a] = [between(rng, deck, lip), rng() * 0.6];
    blot(ctx, s, a, between(rng, 0.008, 0.02), between(rng, 0.008, 0.022), '236,232,220', 0.95);
    blot(ctx, s, a, 0.007, 0.007, '96,92,70', 0.8);
  }
  for (let i = 0; i < 10; i++) rust(ctx, rng, rng() < 0.5 ? between(rng, lip - 0.08, lip + 0.03) : between(rng, foot + 0.02, lip), rng() * 0.8, between(rng, 0.004, 0.012));
  // Road muck up both ends.
  for (const [from, to] of [[0, deck * 0.8], [end, lip + 0.05]] as const) {
    const fade = ctx.createLinearGradient(from, 0, to, 0);
    fade.addColorStop(0, `rgba(${MUD},0.72)`);
    fade.addColorStop(0.5, `rgba(${MUD},0.24)`);
    fade.addColorStop(1, `rgba(${MUD},0)`);
    ctx.fillStyle = fade;
    ctx.fillRect(Math.min(from, to), -0.05, Math.abs(to - from), 1.05);
  }
  hole(ctx, screen);
  hole(ctx, rear);
}
