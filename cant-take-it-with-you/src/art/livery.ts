/** What the van's painted with, what has happened to the paint since, and who it used to belong to. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, type Texture } from 'three';
import { FRONT_DOOR, over, PAINT, reachAt, ROUND, SCREEN, SHEET, SIDE_WINDOW, SPLIT, WHEEL, type Flat } from '../scene/bodywork';
import { between, makeRng, type Rng } from '../rng';
import { dropOnceSent, once, paint, single, speckle, type Ctx } from './paint';

export const CREAM = '#d6cdb6';
const GREEN = '#5d7c74';
const MUD = '104,86,60';
const RUST = ['#6e3a1e', '#8a4b24', '#54301d', '#9a6234'] as const;

/** Across and up, in metres, for drawing on one part of it. */
export function within(ctx: Ctx, [x, y, wide, tall]: readonly number[], scale: readonly [number, number, number, number], draw: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x!, y!, wide!, tall!);
  ctx.clip();
  ctx.transform(scale[0], 0, 0, scale[1], scale[2], scale[3]);
  draw();
  ctx.restore();
}

export const trace = (ctx: Ctx, outline: readonly Flat[]) => {
  ctx.beginPath();
  for (const [x, y] of outline) ctx.lineTo(x, y);
  ctx.closePath();
};

/** A soft patch of something. */
export function blot(ctx: Ctx, x: number, y: number, wide: number, tall: number, colour: string, strength: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wide, tall);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(0, `rgba(${colour},${strength})`);
  fade.addColorStop(0.5, `rgba(${colour},${strength * 0.45})`);
  fade.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = fade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** Paint that has lifted, with bare rust in the middle and a stain round it. */
export function rust(ctx: Ctx, rng: Rng, x: number, y: number, size: number): void {
  blot(ctx, x, y, size * 2.4, size * 2, '134,82,42', 0.34);
  for (let i = 0; i < 16; i++) {
    const [way, far] = [rng() * Math.PI * 2, size * Math.sqrt(rng())];
    ctx.fillStyle = RUST[Math.floor(rng() * RUST.length)]!;
    ctx.globalAlpha = between(rng, 0.45, 0.95);
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(way) * far * 1.3, y + Math.sin(way) * far, size * between(rng, 0.12, 0.42), size * between(rng, 0.1, 0.3), rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A dribble down from somewhere that water sits. `up` is which way up is. */
export function dribble(ctx: Ctx, x: number, y: number, long: number, wide: number, up: number, colour: string, strength: number): void {
  const fade = ctx.createLinearGradient(0, y, 0, y - long * up);
  fade.addColorStop(0, `rgba(${colour},${strength})`);
  fade.addColorStop(0.25, `rgba(${colour},${strength * 0.6})`);
  fade.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = fade;
  ctx.fillRect(x - wide / 2, Math.min(y, y - long * up), wide, long);
}

/** Road muck, thrown up from below: thick at the bottom, and ragged at the top. */
export function muck(ctx: Ctx, rng: Rng, from: number, to: number, low: number, high: number, strength: number): void {
  const fade = ctx.createLinearGradient(0, low, 0, high);
  fade.addColorStop(0, `rgba(${MUD},${strength})`);
  fade.addColorStop(0.4, `rgba(${MUD},${strength * 0.42})`);
  fade.addColorStop(1, `rgba(${MUD},0)`);
  ctx.fillStyle = fade;
  ctx.fillRect(from, low, to - from, high - low);
  for (let i = 0; i < (to - from) * 110; i++) {
    const y = low + (high - low) * rng() ** 2.2 * 1.1;
    blot(ctx, between(rng, from, to), y, between(rng, 0.02, 0.11), between(rng, 0.012, 0.045), MUD, between(rng, 0.04, 0.2) * strength * 1.4);
  }
}

const two = (ctx: Ctx, from: number, to: number, low: number, high: number) => {
  ctx.fillStyle = CREAM;
  ctx.fillRect(from, SPLIT, to - from, high - SPLIT);
  ctx.fillStyle = GREEN;
  ctx.fillRect(from, low, to - from, SPLIT - low);
  // The line between them was done by hand.
  ctx.fillStyle = '#e4dcc6';
  ctx.fillRect(from, SPLIT - 0.006, to - from, 0.012);
};

function side(ctx: Ctx): void {
  const rng = makeRng(811);
  two(ctx, -0.1, 5.4, 0.2, 2.1);
  // Sun and rain have had the top of it, and where hands and shoulders go is darker.
  for (let i = 0; i < 90; i++) blot(ctx, between(rng, 0, 4.3), between(rng, 0.4, 2), between(rng, 0.1, 0.5), between(rng, 0.06, 0.25), rng() < 0.5 ? '255,250,232' : '92,82,62', between(rng, 0.02, 0.07));
  // The shade round the pressed panels, which the light alone doesn't catch.
  for (const [a, b, c, d] of PANELS) {
    ctx.save();
    ctx.strokeStyle = 'rgba(70,60,42,0.16)';
    ctx.lineWidth = 0.012;
    ctx.strokeRect(a + 0.008, c + 0.008, b - a - 0.016, d - c - 0.016);
    ctx.restore();
  }
  // Water gets out from under the gutter and the window rubbers, and brings the dirt down with it.
  for (let i = 0; i < 64; i++) dribble(ctx, between(rng, 0, 3.2), 2.06, between(rng, 0.1, 0.75), between(rng, 0.004, 0.02), 1, '84,74,52', between(rng, 0.05, 0.2));
  for (let i = 0; i < 16; i++) dribble(ctx, between(rng, 2.9, 3.5), 1.39, between(rng, 0.08, 0.34), between(rng, 0.004, 0.014), 1, '76,68,50', between(rng, 0.06, 0.2));
  for (let i = 0; i < 22; i++) dribble(ctx, between(rng, 0.2, 2.6), 1.12, between(rng, 0.05, 0.3), between(rng, 0.004, 0.012), 1, '80,70,50', between(rng, 0.05, 0.16));
  muck(ctx, rng, 0, 4.4, 0.28, 0.86, 0.72);
  // More of it behind each wheel, thrown back and up.
  for (const at of WHEEL.at) {
    for (let i = 0; i < 190; i++) {
      const [way, far] = [Math.PI - between(rng, -0.1, 1.15), WHEEL.arch + rng() ** 1.7 * 0.55];
      blot(ctx, at + Math.cos(way) * far, WHEEL.up + Math.sin(way) * far, between(rng, 0.012, 0.06), between(rng, 0.01, 0.035), MUD, between(rng, 0.05, 0.3));
    }
  }
  // It goes first round the arches, along the sills, and at the bottom of the doors.
  for (const at of WHEEL.at) {
    for (let i = 0; i < 9; i++) {
      const way = rng() < 0.6 ? between(rng, 2.3, 3.1) : between(rng, 0.05, 2.3);
      rust(ctx, rng, at + Math.cos(way) * (WHEEL.arch + 0.022), WHEEL.up + Math.sin(way) * (WHEEL.arch + 0.022), between(rng, 0.008, 0.026));
    }
  }
  for (let i = 0; i < 20; i++) rust(ctx, rng, between(rng, 0, 4.2), between(rng, 0.315, 0.345), between(rng, 0.006, 0.02));
  for (const [x, y, size] of [[2.84, 0.42, 0.024], [2.81, 0.52, 0.01], [3.72, 1.19, 0.012], [0.05, 0.62, 0.016], [1.56, 1.96, 0.01], [2.96, 1.385, 0.01]] as const) {
    rust(ctx, rng, x, y, size);
    dribble(ctx, x, y, between(rng, 0.1, 0.24), size * 1.1, 1, '128,76,38', 0.42);
  }
  // Gateposts.
  for (const [x, y, long, drop, strength] of [[0.5, 0.94, 0.62, 0.012, 0.5], [0.62, 0.925, 0.4, 0.01, 0.4], [1.9, 0.78, 0.5, -0.02, 0.4], [3.05, 1.12, 0.3, 0.015, 0.35], [0.12, 1.3, 0.24, 0.05, 0.3]] as const) {
    ctx.strokeStyle = `rgba(226,218,198,${strength})`;
    ctx.lineWidth = 0.0035;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + long * 0.5, y + drop * 1.6, x + long, y + drop);
    ctx.stroke();
    ctx.strokeStyle = `rgba(58,48,36,${strength * 0.7})`;
    ctx.lineWidth = 0.0018;
    ctx.stroke();
  }
  // Soft dark either side of the gap round the door.
  ctx.strokeStyle = 'rgba(52,44,32,0.1)';
  for (const wide of [0.05, 0.026]) {
    ctx.lineWidth = wide;
    trace(ctx, FRONT_DOOR);
    ctx.stroke();
  }
}

/** Pressed into the sides of the load space, where a minibus would have had windows. Along and up. */
const PANELS = [
  [0.13, 1.5, 1.13, 1.92],
  [1.62, 2.58, 1.13, 1.92],
] as const;

function top(ctx: Ctx): void {
  const rng = makeRng(97);
  ctx.fillStyle = CREAM;
  ctx.fillRect(-0.1, -1.3, 5.8, 2.6);
  // On the front, the green comes up to the edge of the bonnet.
  const split = Array.from({ length: 49 }, (_, i): Flat => {
    // Level all the way round, which isn't the same distance along the skin at the corners as in the middle.
    const share = (i - 24) / 24;
    let [a, b] = [ROUND.lip as number, ROUND.chin as number];
    for (let k = 0; k < 24; k++) {
      const m = (a + b) / 2;
      if (over(m, share * reachAt(m)).y > SPLIT) a = m;
      else b = m;
    }
    return [a, share * reachAt(a)];
  });
  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.moveTo(6, -1.3);
  ctx.lineTo(split[0]![0], -1.3);
  for (const [s, a] of split) ctx.lineTo(s, a);
  ctx.lineTo(split[48]![0], 1.3);
  ctx.lineTo(6, 1.3);
  ctx.fill();
  ctx.strokeStyle = '#e4dcc6';
  ctx.lineWidth = 0.012;
  ctx.beginPath();
  for (const [s, a] of split) ctx.lineTo(s, a);
  ctx.stroke();
  for (let i = 0; i < 150; i++) blot(ctx, between(rng, 0, 5.5), between(rng, -1.2, 1.2), between(rng, 0.08, 0.42), between(rng, 0.06, 0.3), rng() < 0.45 ? '255,250,232' : '90,82,58', between(rng, 0.02, 0.08));
  // Leaves have been lying on the roof, and it's gone green along the edges.
  for (let i = 0; i < 70; i++) blot(ctx, between(rng, 0, 3), (rng() < 0.5 ? -1 : 1) * between(rng, 0.8, 1.15), between(rng, 0.03, 0.14), between(rng, 0.02, 0.06), '78,88,48', between(rng, 0.08, 0.26));
  for (let i = 0; i < 24; i++) blot(ctx, ROUND.foot + between(rng, -0.05, 0.05), between(rng, -0.95, 0.95), between(rng, 0.02, 0.06), between(rng, 0.03, 0.1), '66,58,38', between(rng, 0.15, 0.4));
  // The bonnet: stone chips along the front, and rain marks running down it.
  for (let i = 0; i < 26; i++) {
    const from = ROUND.foot + between(rng, 0.03, 0.2);
    ctx.fillStyle = `rgba(88,78,54,${between(rng, 0.03, 0.1)})`;
    ctx.fillRect(from, between(rng, -0.85, 0.85), between(rng, 0.1, 0.34), between(rng, 0.006, 0.03));
  }
  for (let i = 0; i < 130; i++) {
    const [x, y, size] = [ROUND.edge + between(rng, -0.16, 0.5) * rng(), between(rng, -0.95, 0.95), between(rng, 0.002, 0.006)];
    ctx.fillStyle = rng() < 0.5 ? '#6e4a30' : '#4a4338';
    ctx.globalAlpha = between(rng, 0.4, 0.9);
    ctx.fillRect(x, y, size, size * 1.4);
  }
  ctx.globalAlpha = 1;
  for (const [x, y, size] of [[ROUND.edge - 0.05, 0.62, 0.016], [ROUND.edge - 0.03, -0.3, 0.01], [ROUND.edge + 0.02, 0.7, 0.02], [ROUND.foot + 0.05, -0.88, 0.016], [ROUND.header + 0.02, 0.5, 0.012], [ROUND.header + 0.03, -0.66, 0.018]] as const) rust(ctx, rng, x, y, size);
  const fade = ctx.createLinearGradient(ROUND.end, 0, ROUND.edge + 0.1, 0);
  fade.addColorStop(0, `rgba(${MUD},0.7)`);
  fade.addColorStop(0.5, `rgba(${MUD},0.24)`);
  fade.addColorStop(1, `rgba(${MUD},0)`);
  ctx.fillStyle = fade;
  ctx.fillRect(ROUND.edge + 0.1, -1.3, 1, 2.6);
}

/** Back doors are the dirtiest part of any van. */
function door(ctx: Ctx, seed: number): void {
  const rng = makeRng(seed);
  two(ctx, -0.1, 1.2, 0.4, 2.2);
  for (let i = 0; i < 30; i++) blot(ctx, between(rng, 0, 1.06), between(rng, 0.5, 2.1), between(rng, 0.08, 0.36), between(rng, 0.06, 0.22), rng() < 0.45 ? '255,250,232' : '90,80,58', between(rng, 0.03, 0.09));
  ctx.strokeStyle = 'rgba(70,60,42,0.18)';
  ctx.lineWidth = 0.014;
  for (const [a, b, c, d] of DOOR_PANELS) ctx.strokeRect(a + 0.008, c + 0.008, b - a - 0.016, d - c - 0.016);
  for (let i = 0; i < 24; i++) dribble(ctx, between(rng, 0.2, 0.86), 1.5, between(rng, 0.08, 0.4), between(rng, 0.004, 0.016), 1, '84,72,50', between(rng, 0.08, 0.24));
  for (let i = 0; i < 10; i++) dribble(ctx, between(rng, 0.02, 1.04), 2.1, between(rng, 0.06, 0.3), between(rng, 0.004, 0.02), 1, '84,72,50', between(rng, 0.06, 0.2));
  muck(ctx, rng, 0, 1.08, 0.5, 1.72, 0.66);
  // Where hands go, the dirt has come off.
  blot(ctx, 0.95, 1.24, 0.13, 0.17, '206,196,172', 0.34);
  for (let i = 0; i < 9; i++) rust(ctx, rng, between(rng, 0.02, 1.04), between(rng, 0.545, 0.575), between(rng, 0.006, 0.022));
  for (const y of [0.72, 1.82]) {
    rust(ctx, rng, 0.03, y, 0.012);
    dribble(ctx, 0.03, y, 0.2, 0.014, 1, '128,76,38', 0.45);
  }
}
/** Pressed into the back doors, from the hinge and up. */
const DOOR_PANELS = [[0.13, 0.92, 0.66, 1.2]] as const;
export const DOOR_WINDOW: readonly [number, number, number, number] = [0.2, 0.86, 1.53, 1.98];

/** All of it, as one picture. The windows are left out. */
export function bodyPaint(): Texture {
  return once('van-paint', () => {
    const texture = single(
      paint(SHEET, SHEET, (ctx) => {
        ctx.fillStyle = CREAM;
        ctx.fillRect(0, 0, SHEET, SHEET);
        const { top: t, side: s, door: d } = PAINT;
        within(ctx, [0, 0, SHEET, 610], [t.wide, t.tall, t.x, t.y], () => top(ctx));
        within(ctx, [0, 612, SHEET, 728], [s.each, -s.each, s.x, s.y], () => side(ctx));
        for (const leaf of [0, 1]) within(ctx, [leaf * d.apart, 1342, d.apart, 706], [d.each, -d.each, d.x + leaf * d.apart, d.y], () => door(ctx, 31 + leaf * 6));
        speckle(ctx, makeRng(5), 52000, 0.07);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        within(ctx, [0, 0, SHEET, 610], [t.wide, t.tall, t.x, t.y], () => {
          trace(ctx, SCREEN);
          ctx.fill();
        });
        within(ctx, [0, 612, SHEET, 728], [s.each, -s.each, s.x, s.y], () => {
          trace(ctx, SIDE_WINDOW);
          ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';
      }),
    );
    return texture;
  });
}

/** The pressed shapes in it, and the dents, as which way each bit of it leans. */
export function bodyRelief(): Texture {
  return once('van-relief', () => {
    const size = SHEET / 2;
    const [lx, ly] = [new Float32Array(size * size), new Float32Array(size * size)];
    /** Adds the slope of something, over a box of the picture given in metres. `v` is which way up it goes there. */
    const press = (at: { x: number; y: number; wide: number; tall: number }, [a, b, c, d]: readonly number[], slope: (x: number, y: number) => readonly [number, number]) => {
      const [i0, i1] = [Math.max(Math.floor((at.x + a! * at.wide) / 2), 0), Math.min(Math.ceil((at.x + b! * at.wide) / 2), size - 1)];
      const [p0, p1] = [(at.y + c! * at.tall) / 2, (at.y + d! * at.tall) / 2];
      for (let p = Math.max(Math.floor(Math.min(p0, p1)), 0); p <= Math.min(Math.ceil(Math.max(p0, p1)), size - 1); p++) {
        for (let i = i0; i <= i1; i++) {
          const [x, y] = [(i * 2 + 1 - at.x) / at.wide, (p * 2 + 1 - at.y) / at.tall];
          const [dx, dy] = slope(x, y);
          const k = (size - 1 - p) * size + i;
          lx[k]! += dx;
          ly[k]! += dy * -Math.sign(at.tall);
        }
      }
    };
    /** A panel with round corners, pushed in or out by `deep` over the width of its border. */
    const panel = (at: Parameters<typeof press>[0], [a, b, c, d]: readonly number[], r: number, deep: number, border: number) => {
      const [cx, cy, hx, hy] = [(a! + b!) / 2, (c! + d!) / 2, (b! - a!) / 2 - r, (d! - c!) / 2 - r];
      press(at, [a! - 0.01, b! + 0.01, c! - 0.01, d! + 0.01], (x, y) => {
        const [qx, qy] = [Math.abs(x - cx) - hx, Math.abs(y - cy) - hy];
        const [ox, oy] = [Math.max(qx, 0), Math.max(qy, 0)];
        const far = Math.hypot(ox, oy);
        const off = far + Math.min(Math.max(qx, qy), 0) - r;
        if (off > 0 || off < -border) return NONE;
        const steep = (deep / border) * Math.sin((-off / border) * Math.PI) ** 2 * 2;
        const [nx, ny] = far > 1e-6 ? [ox / far, oy / far] : qx > qy ? [1, 0] : [0, 1];
        return [nx * Math.sign(x - cx) * steep, ny * Math.sign(y - cy) * steep];
      });
    };
    const { top: t, side: s, door: d } = PAINT;
    const [over, beside] = [{ x: t.x, y: t.y, wide: t.wide, tall: t.tall }, { x: s.x, y: s.y, wide: s.each, tall: -s.each }];
    const doors = [0, 1].map((leaf) => ({ x: d.x + leaf * d.apart, y: d.y, wide: d.each, tall: -d.each }));
    for (const one of PANELS) panel(beside, one, 0.07, -0.014, 0.034);
    // A crease along the waist, and another lower down.
    for (const [y, deep, wide] of [[SPLIT, 0.011, 0.034], [0.62, 0.005, 0.03]] as const) {
      press(beside, [0, 4.35, y - wide, y + wide], (_, at) => [0, (deep / wide) * Math.sin(((at - y) / wide) * Math.PI) * 1.5]);
    }
    // Somebody reversed into something, and leaned on something else.
    for (const [x, y, wide, tall, deep] of [[0.28, 0.9, 0.2, 0.12, 0.012], [2.2, 0.72, 0.28, 0.13, 0.009], [3.3, 1.14, 0.16, 0.09, 0.006]] as const) {
      press(beside, [x - wide, x + wide, y - tall, y + tall], (px, py) => {
        const [u, v] = [(px - x) / wide, (py - y) / tall];
        const k = Math.max(1 - u * u - v * v, 0);
        return [(4 * deep * u * k) / wide, (4 * deep * v * k) / tall];
      });
    }
    // Ribs across the roof, and the raised middle of the bonnet.
    for (let i = 0; i < 7; i++) panel(over, [0.2 + i * 0.37, 0.3 + i * 0.37, -0.84, 0.84], 0.045, 0.009, 0.03);
    panel(over, [ROUND.foot + 0.13, ROUND.edge - 0.03, -0.56, 0.56], 0.07, 0.01, 0.045);
    for (const at of doors) for (const one of DOOR_PANELS) panel(at, one, 0.05, -0.012, 0.032);

    const data = new Uint8Array(size * size * 4);
    for (let k = 0; k < size * size; k++) {
      const [x, y] = [-lx[k]!, -ly[k]!];
      const long = 127.5 / Math.sqrt(x * x + y * y + 1);
      data[k * 4] = 127.5 + x * long;
      data[k * 4 + 1] = 127.5 + y * long;
      data[k * 4 + 2] = 127.5 + long;
      data[k * 4 + 3] = 255;
    }
    const texture = new DataTexture(data, size, size);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return dropOnceSent(texture);
  });
}
const NONE = [0, 0] as const;

/** Whose it was. It has been up there for thirty years, and some of it has gone. */
export function signwriting(): Texture {
  return once('van-sign', () =>
    single(
      paint(1024, 290, (ctx) => {
        const rng = makeRng(61);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const line = (words: string, y: number, font: string, spaced: number, wide: number) => {
          ctx.font = font;
          const letters = [...words];
          const sizes = letters.map((each) => ctx.measureText(each).width + spaced);
          const long = sizes.reduce((a, b) => a + b, 0);
          ctx.save();
          ctx.translate(512, y);
          ctx.scale(wide / long, 1);
          let x = -long / 2;
          letters.forEach((each, i) => {
            ctx.fillStyle = '#b98a4a';
            ctx.fillText(each, x + sizes[i]! / 2 + 3, 3);
            ctx.fillStyle = '#35524b';
            ctx.fillText(each, x + sizes[i]! / 2, 0);
            x += sizes[i]!;
          });
          ctx.restore();
        };
        line('E. TUCKWELL', 76, '700 62px Georgia, "Times New Roman", serif', 9, 470);
        line('HOUSE CLEARANCES', 186, '700 104px Georgia, "Times New Roman", serif', 5, 980);
        line('01632 960184', 262, '700 50px Georgia, "Times New Roman", serif', 6, 380);
        ctx.fillStyle = '#35524b';
        for (const x of [120, 764]) ctx.fillRect(x, 50, 140, 5);
        // Worn through in places, and scrubbed thin everywhere.
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(0, 0, 1024, 290);
        for (let i = 0; i < 60; i++) blot(ctx, rng() * 1024, rng() * 290, between(rng, 20, 110), between(rng, 8, 40), '0,0,0', between(rng, 0.1, 0.55));
        for (let i = 0; i < 2600; i++) {
          ctx.fillStyle = `rgba(0,0,0,${between(rng, 0.2, 0.9)})`;
          ctx.fillRect(rng() * 1024, rng() * 290, between(rng, 1, 7), between(rng, 1, 2.5));
        }
      }),
    ),
  );
}

/** Dust on the windscreen, except where the wipers go. */
const settled = () =>
  paint(1024, 640, (on) => {
    const rng = makeRng(17);
    on.fillStyle = 'rgba(178,162,126,0.34)';
    on.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 130; i++) blot(on, rng() * 1024, rng() * 640, between(rng, 20, 130), between(rng, 14, 90), '186,170,134', between(rng, 0.05, 0.24));
    for (const x of [0, 1024]) blot(on, x, 560, 260, 300, '150,132,96', 0.35);
    on.globalCompositeOperation = 'destination-out';
    // The foot of the screen is at the bottom, and each wiper turns about a spot just below it.
    for (const [x, y, reach] of [[262, 655, 490], [636, 655, 490]] as const) {
      const clean = on.createRadialGradient(x, y, reach * 0.24, x, y, reach);
      clean.addColorStop(0, 'rgba(0,0,0,0)');
      clean.addColorStop(0.08, 'rgba(0,0,0,0.8)');
      clean.addColorStop(0.975, 'rgba(0,0,0,0.86)');
      clean.addColorStop(1, 'rgba(0,0,0,0)');
      on.fillStyle = clean;
      on.beginPath();
      on.moveTo(x, y);
      on.arc(x, y, reach, Math.PI * 1.03, Math.PI * 1.93);
      on.fill();
    }
  });

/** From the seat, all you see is the dust. */
export const dust = (): Texture => once('van-dust', () => single(settled()));

/** From outside, the glass has a tint to it too. */
export function dustyScreen(): Texture {
  return once('van-screen', () =>
    single(
      paint(1024, 640, (ctx) => {
        ctx.fillStyle = 'rgba(30,38,37,0.34)';
        ctx.fillRect(0, 0, 1024, 640);
        ctx.drawImage(settled(), 0, 0);
      }),
    ),
  );
}

/** The screen once somebody's been over it: a star low down on the passenger's side, and another in the driver's top corner. Nothing where it isn't cracked. */
export function crackedScreen(): Texture {
  return once('van-cracks', () =>
    single(
      paint(1024, 640, (ctx) => {
        const rng = makeRng(61);
        ctx.lineCap = 'round';
        for (const [x, y, least, most] of [[250, 400, 110, 250], [812, 190, 60, 205]] as const) {
          const many = 15;
          const rays = Array.from({ length: many }, (_, i) => {
            const way = ((i + (rng() - 0.5) * 0.8) / many) * Math.PI * 2;
            const far = between(rng, least, most);
            const points: [number, number][] = [];
            let bend = way;
            let [px, py] = [x + Math.cos(way) * 7, y + Math.sin(way) * 7];
            for (let gone = 7; gone < far; gone += 17) {
              points.push([px, py]);
              bend += (rng() - 0.5) * 0.2 + (way - bend) * 0.3;
              px += Math.cos(bend) * 17;
              py += Math.sin(bend) * 17;
            }
            return points;
          });
          const line = (points: readonly (readonly [number, number])[], wide: number, strength: number) => {
            // A dark side and a bright side, as the light catches the edge of it.
            for (const [colour, aside] of [['20,26,25', 1.1], ['236,241,236', 0]] as const) {
              ctx.strokeStyle = `rgba(${colour},${strength})`;
              ctx.lineWidth = wide;
              ctx.beginPath();
              points.forEach(([a, b], i) => (i ? ctx.lineTo(a + aside, b + aside) : ctx.moveTo(a + aside, b + aside)));
              ctx.stroke();
            }
          };
          rays.forEach((points, i) => {
            points.forEach((at, k) => {
              const next = points[k + 1];
              if (next) line([at, next], 2.5 * (1 - k / points.length) + 0.8, 0.85 - (0.45 * k) / points.length);
            });
            // Webbed together, near the middle.
            const beside = rays[(i + 1) % many]!;
            for (const k of [1, 2, 4, 6]) {
              const [a, b] = [points[k], beside[k]];
              if (a && b && rng() < 1.15 - k * 0.13) line([a, [(a[0] + b[0]) / 2 + (rng() - 0.5) * 6, (a[1] + b[1]) / 2 + (rng() - 0.5) * 6], b], 1.4, 0.6);
            }
          });
          const white = ctx.createRadialGradient(x, y, 2, x, y, 30);
          white.addColorStop(0, 'rgba(238,243,238,0.85)');
          white.addColorStop(0.35, 'rgba(228,234,228,0.4)');
          white.addColorStop(1, 'rgba(228,234,228,0)');
          ctx.fillStyle = white;
          ctx.fillRect(x - 32, y - 32, 64, 64);
        }
      }),
    ),
  );
}

/** Two number plates: white for the front, and yellow for the back underneath it. */
export function plates(): Texture {
  return once('van-plates', () =>
    single(
      paint(512, 256, (ctx) => {
        const rng = makeRng(3);
        for (const [y, ground] of [[0, '#d9d5c6'], [128, '#cfa53a']] as const) {
          ctx.save();
          ctx.translate(0, y);
          numberPlate(ctx, 'K183 HWP', ground, 512, 128);
          ctx.restore();
          for (let i = 0; i < 26; i++) blot(ctx, rng() * 512, y + 128 - rng() ** 2 * 90, between(rng, 10, 60), between(rng, 6, 22), MUD, between(rng, 0.1, 0.34));
        }
      }),
    ),
  );
}

/** A lamp with a bulb somewhere behind ribbed glass, 128 pixels each way. */
export type LampKind = 'head' | 'amber' | 'red' | 'white';
export function lamp(ctx: Ctx, kind: LampKind): void {
  const [dark, mid, bright] = { head: ['#6f736e', '#aeb2a9', '#eceadb'], amber: ['#7a3c10', '#b8641c', '#e29a45'], red: ['#4a100c', '#8c231a', '#c2493a'], white: ['#7d7f78', '#b9bbb2', '#e8e6da'] }[kind];
  const glow = ctx.createRadialGradient(64, 60, 4, 64, 64, 88);
  glow.addColorStop(0, bright!);
  glow.addColorStop(0.28, mid!);
  glow.addColorStop(1, dark!);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(i * 8, 0, 2, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(i * 8 + 5, 0, 2.5, 128);
  }
  if (kind !== 'head') return;
  ctx.strokeStyle = 'rgba(40,42,38,0.35)';
  ctx.lineWidth = 3;
  for (const y of [34, 96]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
}
export const lampGlass = (kind: LampKind): Texture => once(`van-lamp-${kind}`, () => single(paint(128, 128, (ctx) => lamp(ctx, kind))));

/** A number plate, `wide` by `tall`, and the number on it. */
export function numberPlate(ctx: Ctx, number: string, ground: string, wide: number, tall: number): void {
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, wide, tall);
  ctx.strokeStyle = 'rgba(30,26,20,0.75)';
  ctx.lineWidth = tall * 0.023;
  ctx.strokeRect(tall * 0.055, tall * 0.055, wide - tall * 0.11, tall * 0.89);
  ctx.fillStyle = '#1f1c18';
  ctx.font = `700 ${tall * 0.75}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(wide / 2, tall * 0.54);
  ctx.scale((wide * 0.855) / (ctx.measureText(number).width || 1), 1);
  ctx.fillText(number, 0, 0);
  ctx.restore();
}
