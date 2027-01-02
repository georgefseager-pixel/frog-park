/** Things to wear that keep their shape: shoes and hats. Lying down as they'd be seen from above, toes towards the far side. */
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, type Group, LatheGeometry, type MeshStandardMaterial, type Texture, Vector2, Vector3 } from 'three';
import { between, makeRng } from '../rng';
import { dull, Parts, pieces, shiny, tube, type XYZ } from './build';
import { once, paint, single, speckle } from './paint';
import { knit, weave } from './stitches';

/** One slice across a shoe: how far along, how wide, how high its top is, and how far off the ground it starts. */
type Slice = readonly [z: number, half: number, top: number, low: number];

/** A smooth skin over slices from heel to toe. `up` is how square its sides are. Texture coordinates run along it and round it. */
function lofted(slices: readonly Slice[], { from = 0, to = 1, grow = 0, up = 2.4 }: { from?: number; to?: number; grow?: number; up?: number } = {}): BufferGeometry {
  const [along, round] = [pieces(26, 10), pieces(22, 9)];
  const at = (t: number, k: number) => {
    const i = Math.min(Math.floor(t * (slices.length - 1)), slices.length - 2);
    const s = t * (slices.length - 1) - i;
    const [a, b, c, d] = [slices[Math.max(i - 1, 0)]![k]!, slices[i]![k]!, slices[i + 1]![k]!, slices[Math.min(i + 2, slices.length - 1)]![k]!];
    return 0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s ** 3);
  };
  const points: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const [z, half, top, low] = [at(t, 0), Math.max(at(t, 1), 0.0005) + grow, at(t, 2) + grow, at(t, 3)];
    for (let j = 0; j <= round; j++) {
      const angle = Math.PI * (from + (to - from) * (j / round));
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      points.push(-Math.sign(c) * Math.abs(c) ** (2 / up) * half, low + Math.abs(s) ** (2 / up) * (top - low), z);
      uv.push(j / round, t);
    }
  }
  const index: number[] = [];
  for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j;
    index.push(a, a + 1, a + round + 1, a + 1, a + round + 2, a + round + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The shape of a sole, from above. */
function sole(slices: readonly Slice[], low: number, high: number, out: number): BufferGeometry {
  const ring: [number, number][] = [];
  const steps = pieces(40, 14);
  const at = (t: number, k: 0 | 1) => {
    const i = Math.min(Math.floor(t * (slices.length - 1)), slices.length - 2);
    const s = t * (slices.length - 1) - i;
    return slices[i]![k] + (slices[i + 1]![k] - slices[i]![k]) * (s * s * (3 - 2 * s));
  };
  for (const side of [1, -1]) for (let i = 0; i <= steps; i++) {
    const t = side > 0 ? i / steps : 1 - i / steps;
    ring.push([side * Math.max(at(t, 1) + out, 0.0005), at(t, 0) + (t - 0.5) * out * 2]);
  }
  const points: number[] = [];
  const middle = (slices[0]![0] + slices.at(-1)![0]) / 2;
  ring.forEach(([x, z], i) => {
    const [x2, z2] = ring[(i + 1) % ring.length]!;
    points.push(x, low, z, x2, low, z2, x, high, z, x2, low, z2, x2, high, z2, x, high, z);
    points.push(x, high, z, x2, high, z2, 0, high, middle);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
  geometry.computeVertexNormals();
  return geometry;
}

const cloth = (key: string, wide: number, tall: number, draw: (ctx: CanvasRenderingContext2D) => void): Texture => once(key, () => single(paint(wide, tall, draw)));
const mapped = (map: Texture, roughness: number, side?: typeof DoubleSide) => {
  const material = dull('#ffffff', roughness, map);
  if (side) material.side = side;
  return material;
};

// Slippers ----------------------------------------------------------------------------

const SLIPPERS: Record<string, { base: string; lining: string; sole: string }> = {
  tartan: { base: '#6e2c2a', lining: '#cdbf9f', sole: '#3a2c22' },
  pink: { base: '#c98a93', lining: '#e6dccb', sole: '#8d6a66' },
  bear: { base: '#7d5a3a', lining: '#c4a27a', sole: '#4a3524' },
};

/** Worn down at the heel, and none the worse for it. */
function slippers(look: string): Group {
  const { base, lining, sole: under } = SLIPPERS[look] ?? SLIPPERS.tartan!;
  const top = cloth(`slipper-${look}`, 256, 256, (ctx) => {
    const rng = makeRng(611);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    if (look === 'tartan') {
      for (let i = 0; i < 256; i += 64) {
        for (const [off, wide, colour] of [[6, 22, 'rgba(22,44,38,0.7)'], [46, 4, 'rgba(226,190,96,0.75)'], [38, 3, 'rgba(226,218,196,0.5)']] as const) {
          ctx.fillStyle = colour;
          ctx.fillRect(i + off, 0, wide, 256);
          ctx.fillRect(0, i + off, 256, wide);
        }
      }
      weave(ctx, rng, 0.14);
    } else {
      // All the fluff points the same way.
      for (let i = 0; i < 5200; i++) {
        const [x, y] = [rng() * 256, rng() * 256];
        ctx.strokeStyle = `rgba(${rng() < 0.5 ? '255,244,226' : '40,22,16'},${between(rng, 0.06, 0.24)})`;
        ctx.lineWidth = between(rng, 0.8, 2);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + between(rng, -5, 5), y + between(rng, 6, 15));
        ctx.stroke();
      }
    }
    speckle(ctx, rng, 2500, 0.12);
  });
  const upper = mapped(top, 1, DoubleSide);
  const fleece = dull(lining, 1);
  const rubber = dull(under, 0.9);
  const parts = new Parts();
  const foot: readonly Slice[] = [[0.13, 0.001, 0.046, 0.012], [0.127, 0.022, 0.049, 0.012], [0.112, 0.034, 0.052, 0.012], [0.07, 0.037, 0.058, 0.012], [0.02, 0.039, 0.064, 0.012], [-0.03, 0.043, 0.066, 0.012], [-0.08, 0.044, 0.055, 0.012], [-0.115, 0.034, 0.038, 0.012], [-0.13, 0.018, 0.024, 0.012], [-0.135, 0.001, 0.018, 0.012]];
  for (const side of [-1, 1]) {
    const x = side * 0.048;
    const turn: XYZ = [0, side * -0.05, 0];
    const put = (geometry: BufferGeometry, material: MeshStandardMaterial) => parts.add(geometry, material, [x, 0, 0], turn);
    put(sole(foot, 0, 0.013, 0.002), rubber);
    put(sole(foot.slice(1, -1), 0.011, 0.016, -0.006), fleece);
    // Open behind the toes, with the sides going back round the heel.
    put(lofted(foot.slice(4).map(([z, half, high, low]) => [z, half, high, low] as const)), upper);
    for (const [from, to] of [[0, 0.3], [0.7, 1]] as const) put(lofted(foot.slice(0, 6), { from, to }), upper);
    // Fleece turned over the edge of it.
    put(tube([[-0.034, 0.041, 0.016], [-0.03, 0.06, 0.008], [0, 0.0665, 0.004], [0.03, 0.06, 0.008], [0.034, 0.041, 0.016], [0.037, 0.045, 0.062], [0.032, 0.045, 0.102], [0, 0.044, 0.122], [-0.032, 0.045, 0.102], [-0.037, 0.045, 0.062]], 0.0075, 60, 8, true), fleece);
    if (look === 'bear') {
      const nose = shiny('#1c1613', 0.3, 0, 0.5);
      for (const ear of [-1, 1]) {
        put(tube([[ear * 0.03, 0.058, -0.03], [ear * 0.034, 0.072, -0.034], [ear * 0.026, 0.072, -0.036]], 0.009, 8, 8), upper);
        const eye = new CylinderGeometry(0.0042, 0.0042, 0.004, 10);
        eye.translate(ear * 0.015, 0.0615, -0.078);
        put(eye, nose);
      }
      parts.ball([0.02, 0.013, 0.017], dull('#c9ab80', 1), [x, 0.045, -0.109], turn, 16);
      parts.ball([0.0075, 0.005, 0.005], nose, [x, 0.055, -0.118], turn, 10);
    }
    if (look === 'pink') parts.ball([0.014, 0.014, 0.014], fleece, [x, 0.07, -0.035], turn, 14);
  }
  return parts.build();
}

// Running shoes -----------------------------------------------------------------------

const RUNNERS: Record<string, { base: string; flash: string; foam: string; tread: string; lace: string }> = {
  red: { base: '#b53a2c', flash: '#ece6d6', foam: '#e6e2d6', tread: '#2a2a2c', lace: '#efe9da' },
  blue: { base: '#2f5f98', flash: '#e8b53a', foam: '#e6e2d6', tread: '#b5562f', lace: '#e8b53a' },
  yellow: { base: '#d3b02c', flash: '#26282c', foam: '#2f3236', tread: '#8a8a86', lace: '#26282c' },
};

function runningShoes(look: string): Group {
  const { base, flash, foam, tread, lace } = RUNNERS[look] ?? RUNNERS.red!;
  const skin = cloth(`runner-${look}`, 384, 512, (ctx) => {
    // Across it goes from one side of the sole to the other, and down it from heel to toe.
    const rng = makeRng(617);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 384, 512);
    for (let y = 0; y < 512; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 384; x += 6) {
      ctx.fillStyle = 'rgba(12,10,10,0.3)';
      ctx.fillRect(x, y, 2.6, 2.6);
    }
    for (const way of [-1, 1]) {
      ctx.save();
      ctx.translate(192, 0);
      ctx.scale(way, 1);
      // Two bolts down each side, which aren't anybody's in particular.
      ctx.fillStyle = flash;
      for (const y of [214, 262]) {
        ctx.beginPath();
        for (const [px, py] of [[178, y], [120, y + 18], [132, y + 30], [76, y + 62], [142, y + 42], [130, y + 30], [178, y + 24]] as const) ctx.lineTo(px, py);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(20,16,16,0.34)';
      ctx.fillRect(0, 380, 192, 3);
      ctx.restore();
    }
    // A hard toe and heel.
    ctx.fillStyle = flash;
    ctx.fillRect(0, 462, 384, 50);
    ctx.fillRect(0, 0, 384, 34);
    speckle(ctx, rng, 2200, 0.1);
  });
  const upper = mapped(skin, 0.8, DoubleSide);
  const [white, black, inside, cord] = [dull(foam, 0.85), dull(tread, 0.9), dull('#2c2b2c', 1), dull(lace, 0.95)];
  const parts = new Parts();
  const foot: readonly Slice[] = [[0.135, 0.001, 0.088, 0.022], [0.132, 0.02, 0.09, 0.022], [0.116, 0.033, 0.09, 0.022], [0.075, 0.035, 0.088, 0.022], [0.03, 0.034, 0.09, 0.02], [-0.02, 0.037, 0.074, 0.018], [-0.07, 0.042, 0.055, 0.016], [-0.115, 0.037, 0.042, 0.02], [-0.136, 0.02, 0.034, 0.022], [-0.142, 0.001, 0.029, 0.024]];
  for (const side of [-1, 1]) {
    const x = side * 0.047;
    const turn: XYZ = [0, side * -0.04, 0];
    const put = (geometry: BufferGeometry, material: MeshStandardMaterial) => parts.add(geometry, material, [x, 0, 0], turn);
    put(sole(foot, 0, 0.007, 0.003), black);
    put(sole(foot, 0.007, 0.025, 0.0045), white);
    put(lofted(foot), upper);
    // Where your foot goes in, padded all round.
    const hole = new CylinderGeometry(1, 1, 0.004, pieces(24, 10));
    hole.scale(0.0225, 1, 0.042);
    hole.rotateX(-0.03);
    hole.translate(0, 0.0905, 0.074);
    put(hole, inside);
    put(tube([[-0.025, 0.088, 0.03], [0, 0.0925, 0.022], [0.025, 0.088, 0.03], [0.029, 0.089, 0.075], [0.022, 0.092, 0.115], [0, 0.096, 0.125], [-0.022, 0.092, 0.115], [-0.029, 0.089, 0.075]], 0.006, 50, 8, true), mapped(skin, 0.85, DoubleSide));
    // Its tongue, and laces across.
    for (let i = 0; i < 5; i++) {
      const [z, y] = [0.012 - i * 0.0165, 0.0875 - i * 0.006];
      for (const way of [-1, 1]) put(tube([[way * -0.02, y - 0.004, z + 0.005], [0, y + 0.0035, z], [way * 0.02, y - 0.004, z - 0.005]], 0.0024, 10, 5), cord);
    }
    for (const way of [-1, 1]) {
      put(tube([[0, 0.094, 0.014], [way * 0.016, 0.104, 0.02], [way * 0.03, 0.094, 0.012], [way * 0.016, 0.092, 0.006], [0, 0.094, 0.012]], 0.0022, 20, 5), cord);
      put(tube([[0, 0.094, 0.012], [way * 0.012, 0.094, -0.008], [way * 0.03, 0.077, -0.022]], 0.0022, 14, 5), cord);
    }
  }
  return parts.build();
}

// Hats --------------------------------------------------------------------------------

const WOOLLIES: Record<string, { base: string; second: string; bobble: string }> = {
  red: { base: '#a8382f', second: '#e6dfcc', bobble: '#e6dfcc' },
  mustard: { base: '#b98f35', second: '#b98f35', bobble: '#8f6a26' },
  green: { base: '#3e5a48', second: '#c99a4a', bobble: '#c99a4a' },
};

function woollyHat(look: string): Group {
  const { base, second, bobble } = WOOLLIES[look] ?? WOOLLIES.red!;
  const wool = cloth(`woolly-${look}`, 768, 256, (ctx) => {
    knit(ctx, makeRng(619), 64, 28, (col, row) => {
      if (look === 'mustard') return base;
      if (look === 'green') return Math.floor(row / 3) % 3 === 1 ? second : base;
      // Little fir trees all the way round.
      const [x, y] = [Math.abs((col % 8) - 4), row - 12];
      if (y === -2 || y === 9) return second;
      return y >= 0 && y < 7 && x <= (y === 6 ? 0 : (y % 3) + Math.floor(y / 3)) ? second : base;
    });
  });
  const ribbed = cloth(`woolly-rib-${look}`, 512, 64, (ctx) => {
    ctx.fillStyle = look === 'green' ? base : look === 'red' ? base : '#a47d2c';
    ctx.fillRect(0, 0, 512, 64);
    for (let x = 0; x < 512; x += 9) {
      ctx.fillStyle = 'rgba(14,8,6,0.36)';
      ctx.fillRect(x, 0, 3.6, 64);
      ctx.fillStyle = 'rgba(255,240,216,0.14)';
      ctx.fillRect(x + 5, 0, 2, 64);
    }
    speckle(ctx, makeRng(620), 900, 0.15);
  });
  const parts = new Parts();
  const turned = (outline: readonly (readonly [number, number])[], map: Texture) => parts.add(new LatheGeometry(outline.map(([r, y]) => new Vector2(r, y)), pieces(40, 12)), mapped(map, 1, DoubleSide));
  turned([[0.0837, 0.03], [0.0855, 0.07], [0.0814, 0.1], [0.0688, 0.128], [0.0453, 0.149], [0.0181, 0.158], [0.0009, 0.159]], wool);
  turned([[0.0814, 0], [0.0873, 0.003], [0.0891, 0.028], [0.0882, 0.052], [0.0837, 0.057]], ribbed);
  // A bobble, made of a good many ends of wool.
  const rng = makeRng(621);
  const fluff = dull(bobble, 1);
  const ball: number[] = [];
  const ends = pieces(900, 130);
  for (let i = 0; i < ends; i++) {
    // Each a thin spike, and all of them together a ball.
    const [y, a] = [1 - (i / (ends - 1)) * 2, i * 2.39996];
    const r = Math.sqrt(Math.max(1 - y * y, 0));
    const way = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const side = new Vector3(between(rng, -1, 1), between(rng, -1, 1), between(rng, -1, 1)).cross(way).normalize();
    const other = side.clone().cross(way);
    const [low, high, wide] = [0.017, between(rng, 0.0275, 0.0325), 0.0044 * Math.sqrt(900 / ends)];
    const tip = way.clone().multiplyScalar(high);
    const corners = [0, 1, 2].map((k) => way.clone().multiplyScalar(low + 0.008).addScaledVector(side, Math.cos(k * 2.094) * wide).addScaledVector(other, Math.sin(k * 2.094) * wide));
    for (let k = 0; k < 3; k++) for (const p of [corners[(k + 1) % 3]!, corners[k]!, tip]) ball.push(p.x, p.y + 0.18, p.z);
  }
  const spikes = new BufferGeometry();
  spikes.setAttribute('position', new BufferAttribute(new Float32Array(ball), 3));
  spikes.setAttribute('uv', new BufferAttribute(new Float32Array((ball.length / 3) * 2), 2));
  // Lit as a ball would be, so that it's soft.
  const facing = new Float32Array(ball.length);
  for (let i = 0; i < ball.length; i += 3) new Vector3(ball[i]!, ball[i + 1]! - 0.18, ball[i + 2]!).normalize().toArray(facing, i);
  spikes.setAttribute('normal', new BufferAttribute(facing, 3));
  parts.ball([0.0265, 0.0265, 0.0265], fluff, [0, 0.18, 0], undefined, 16);
  parts.add(spikes, fluff);
  return parts.build();
}

function flatCap(look: string): Group {
  const tweed = cloth(`cap-${look}`, 384, 384, (ctx) => {
    const rng = makeRng(631);
    const [a, b, c] = look === 'navy' ? ['#333d52', '#465069', '#7c8498'] : ['#7b6a4c', '#5b4e39', '#a4563a'];
    ctx.fillStyle = a!;
    ctx.fillRect(0, 0, 384, 384);
    // Herringbone.
    for (let x = 0; x < 384; x += 14) for (let y = -14; y < 384; y += 7) {
      const way = (x / 14) % 2 ? 1 : -1;
      ctx.strokeStyle = b!;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14, y + way * 9);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = c!;
    for (let i = 24; i < 384; i += 84) {
      ctx.fillRect(i, 0, 3, 384);
      ctx.fillRect(0, i, 384, 3);
    }
    ctx.globalAlpha = 1;
    speckle(ctx, rng, 4200, 0.2);
  });
  const wool = mapped(tweed, 1, DoubleSide);
  const parts = new Parts();
  // Flat on top and pulled forward, with the peak poking out from under it.
  const rings = 14;
  const round = pieces(40, 14);
  const points: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    // Out from the middle of the crown, over the edge, and in again to the band.
    const out = t < 0.72 ? t / 0.72 : 1 - ((t - 0.72) / 0.28) ** 2 * 0.13;
    for (let j = 0; j <= round; j++) {
      const a = (j / round) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const fore = (1 - s) / 2;
      const [x, z] = [c * 0.098 * out, s * 0.118 * out - fore * out * 0.012];
      const top = 0.082 - 0.05 * fore ** 1.3 * out - 0.012 * out ** 4;
      const edge = 0.016 + 0.04 * fore * (1 - fore);
      const y = t < 0.72 ? top : top + (edge - 0.012 - top) * ((t - 0.72) / 0.28) ** 1.4;
      points.push(x, Math.max(y, 0.004), z);
      uv.push(x * 7, z * 7);
    }
  }
  const index: number[] = [];
  for (let i = 0; i < rings; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j;
    index.push(a, a + 1, a + round + 1, a + 1, a + round + 2, a + round + 1);
  }
  const crown = new BufferGeometry();
  crown.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  crown.setAttribute('uv', new BufferAttribute(new Float32Array(uv.map((v) => v + 0.5)), 2));
  crown.setIndex(index);
  crown.computeVertexNormals();
  parts.add(crown, wool);
  const peak: number[] = [];
  const spot: number[] = [];
  const steps = pieces(26, 10);
  const at = (i: number, out: number): XYZ => {
    const a = Math.PI * (1.14 + 0.72 * (i / steps));
    const bulge = Math.sin((i / steps) * Math.PI) ** 0.7;
    return [Math.cos(a) * 0.094 * (1 + out * 0.03), 0.014 - out * 0.011 * bulge, Math.sin(a) * 0.112 - out * 0.05 * bulge];
  };
  for (const low of [0, 0.005]) for (let i = 0; i < steps; i++) {
    const [a, b, c, d] = [at(i, 0), at(i + 1, 0), at(i, 1), at(i + 1, 1)];
    for (const [x, y, z] of low ? [a, b, c, b, d, c] : [a, c, b, b, c, d]) {
      peak.push(x, y + 0.005 - low, z);
      spot.push(x * 7 + 0.5, z * 7 + 0.5);
    }
  }
  const brim = new BufferGeometry();
  brim.setAttribute('position', new BufferAttribute(new Float32Array(peak), 3));
  brim.setAttribute('uv', new BufferAttribute(new Float32Array(spot), 2));
  brim.computeVertexNormals();
  parts.add(brim, wool);
  parts.add(tube(Array.from({ length: 12 }, (_, i) => at((i / 11) * steps, 1)).map(([x, y, z]): XYZ => [x, y + 0.0025, z]), 0.0032, 40, 6), wool);
  // Where the two meet.
  const dark = dull(look === 'navy' ? '#232a3a' : '#40372a', 1);
  parts.add(tube(Array.from({ length: 12 }, (_, i) => at(1 + (i / 11) * (steps - 2), 0.22)).map(([x, y, z]): XYZ => [x, y + 0.008, z]), 0.0022, 36, 5), dark);
  parts.ball([0.008, 0.005, 0.008], wool, [0, 0.083, 0], undefined, 12);
  return parts.build();
}

export const WEARABLE_MODELS: Record<string, (look: string) => Group> = { slippers, runningShoes, woollyHat, flatCap };
