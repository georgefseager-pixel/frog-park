/** Cloth and paper: a mesh that knows how it lies crumpled in a drawer and how it folds up small. */
import type { Cloth as ClothSpec, Strip } from '../items/catalogue';
import { between, makeRng, type Rng } from '../rng';
import { profileOf, type Profile } from './profile';

export type Cloth = {
  readonly spec: ClothSpec;
  readonly count: number;
  readonly index: Uint16Array;
  readonly uv: Float32Array;
  /** Lying loose: x, z pairs, and how far each point's crease lifts it. */
  readonly loose: Float32Array;
  readonly crease: Float32Array;
  /** Folded to fit its squares: x, y, z, with the underside at y = 0. */
  readonly folded: Float32Array;
  /** Laid out with no creases, as x, z pairs, and how far down a sleeve each point is, from 1 at the armhole to 255 at the cuff. */
  readonly laid: Float32Array;
  readonly sleeve: Uint8Array;
  /** Pairs of points that are really one, where two strips are sewn together. */
  readonly seams: Uint16Array;
  /** 1 along the outline, 0 elsewhere. */
  readonly edge: Uint8Array;
  readonly profile: Profile;
};

const SPACING = 0.0135;

/** Evenly spaced points along a strip's centre line, with width and sideways direction. */
function walk({ line, half }: Strip, steps: number) {
  // Smooth the hand-placed points first, so heels and elbows are round.
  const fine: { x: number; z: number; half: number }[] = [];
  const at = (i: number) => {
    const k = Math.min(Math.max(i, 0), line.length - 1);
    return { x: line[k]![0], z: line[k]![1], half: half[k]! };
  };
  const spline = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < 12; s++) {
      const t = s / 12;
      fine.push({
        x: spline(a.x, b.x, c.x, d.x, t),
        z: spline(a.z, b.z, c.z, d.z, t),
        half: spline(a.half, b.half, c.half, d.half, t),
      });
    }
  }
  fine.push(at(line.length - 1));
  const lengths = [0];
  for (let i = 1; i < fine.length; i++) {
    lengths.push(lengths[i - 1]! + Math.hypot(fine[i]!.x - fine[i - 1]!.x, fine[i]!.z - fine[i - 1]!.z));
  }
  const length = lengths.at(-1)!;
  const points = Array.from({ length: steps + 1 }, (_, step) => {
    const want = (step / steps) * length;
    let i = 1;
    while (i < fine.length - 1 && lengths[i]! < want) i++;
    const t = (want - lengths[i - 1]!) / (lengths[i]! - lengths[i - 1]! || 1);
    const p = fine[i - 1]!;
    const q = fine[i]!;
    const run = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    return {
      x: p.x + (q.x - p.x) * t,
      z: p.z + (q.z - p.z) * t,
      half: p.half + (q.half - p.half) * t,
      sideX: (q.z - p.z) / run,
      sideZ: -(q.x - p.x) / run,
    };
  });
  // On the inside of a tight bend, any jitter in the sideways direction folds the cloth over itself.
  for (let pass = 0; pass < 4; pass++) {
    const before = points.map(({ sideX, sideZ }) => [sideX, sideZ] as const);
    for (let i = 1; i < steps; i++) {
      const x = before[i - 1]![0] + 2 * before[i]![0] + before[i + 1]![0];
      const z = before[i - 1]![1] + 2 * before[i]![1] + before[i + 1]![1];
      const size = Math.hypot(x, z) || 1;
      points[i]!.sideX = x / size;
      points[i]!.sideZ = z / size;
    }
  }
  return { points, length };
}

/**
 * Folds a line back and forth. Returns where a point ends up, and which layer it's in.
 * The last layer always runs forwards, so what ends up on top is the right way round and face up.
 */
function concertina(t: number, folds: number): { at: number; layer: number } {
  const along = t * folds;
  const layer = Math.min(Math.floor(along + 1e-6), folds - 1);
  const within = along - layer;
  // A point right on a crease belongs halfway between the layers it joins.
  const onCrease = Math.abs(within) < 1e-4 && layer > 0;
  return { at: ((folds - 1 - layer) % 2 ? 1 - within : within) - 0.5, layer: onCrease ? layer - 0.5 : layer };
}

/** `room` is the width and length it must fold into. */
export function makeCloth(spec: ClothSpec, room: { width: number; length: number; height: number }, rng: Rng): Cloth {
  const loose: number[] = [];
  const folded: number[] = [];
  const uv: number[] = [];
  const edge: number[] = [];
  const sleeve: number[] = [];
  const index: number[] = [];

  const plans = spec.strips.map((strip) => {
    const rough = walk(strip, 40);
    const width = 2 * Math.max(...rough.points.map((p) => p.half));
    const acrossFolds = Math.max(1, Math.ceil(width / room.width - 0.02));
    const alongFolds = Math.max(1, Math.ceil(rough.length / room.length - 0.02));
    const along = alongFolds * Math.max(2, Math.ceil(rough.length / alongFolds / SPACING));
    return { strip, width, length: rough.length, acrossFolds, alongFolds, along };
  });
  const layers = plans.reduce((sum, p) => sum + p.acrossFolds * p.alongFolds, 0);
  const rise = Math.min(Math.max(spec.thickness, 0.0026), room.height / layers);
  // The first strip ends up on top, with anything sewn to it tucked underneath.
  let below = layers * rise;
  const seams: number[] = [];
  const main = { across: 0, along: 0 };

  for (const { strip, width, length, acrossFolds, alongFolds, along } of plans) {
    below -= acrossFolds * alongFolds * rise;
    const { sewn } = strip;
    // A sewn end has a point for every point on the edge it joins.
    const seamFrom = sewn ? Math.round(sewn.from * main.along) : 0;
    const seamTo = sewn ? Math.round(sewn.to * main.along) : 0;
    const across = sewn ? seamTo - seamFrom : acrossFolds * Math.max(2, Math.ceil(width / acrossFolds / SPACING));
    const seamPoint = (j: number) => {
      const row = sewn!.side === 'left' ? seamFrom + j : seamTo - j;
      return row * (main.across + 1) + (sewn!.side === 'left' ? 0 : main.across);
    };
    if (!sewn && !strip.beside) Object.assign(main, { across, along });
    const joined = strip.beside ? Math.round(strip.beside * along) : -1;

    const { points } = walk(strip, along);
    const first = loose.length / 2;
    const [patchFrom, patchTo] = strip.patch ?? [0, 1];
    const slip = Array.from({ length: acrossFolds * alongFolds + 1 }, () => between(rng, -0.0016, 0.0016));
    points.forEach((p, i) => {
      for (let j = 0; j <= across; j++) {
        const v = j / across;
        const side = (v * 2 - 1) * p.half;
        let x = p.x + p.sideX * side;
        let z = p.z + p.sideZ * side;
        const foldX = concertina(v, acrossFolds);
        const foldZ = concertina(i / along, alongFolds);
        const layer = foldZ.layer * acrossFolds + foldX.layer;
        const off = slip[Math.floor(layer)]!;
        let packed: [number, number, number] = [
          // One leg's folded over onto the other.
          (strip.beside ? -1 : 1) * foldX.at * (width / acrossFolds) * (p.half / (width / 2)) * 0.97 + off,
          below + layer * rise,
          foldZ.at * (length / alongFolds) * 0.97 + off,
        ];
        let outline = i === 0 || i === along || j === 0 || j === across;
        if (sewn) {
          // Starts exactly on the armhole and eases into its own shape over a few rows.
          const joint = seamPoint(j);
          const own = Math.min(1, i / 4);
          const share = own * own * (3 - 2 * own);
          const start = points[0]!;
          x += (loose[joint * 2]! - (start.x + start.sideX * (v * 2 - 1) * start.half)) * (1 - share);
          z += (loose[joint * 2 + 1]! - (start.z + start.sideZ * (v * 2 - 1) * start.half)) * (1 - share);
          if (i === 0) {
            packed = [folded[joint * 3]!, folded[joint * 3 + 1]!, folded[joint * 3 + 2]!];
            seams.push(joint, first + j);
            outline = j === 0 || j === across;
            if (!outline) edge[joint] = 0;
          }
        }
        if (j === 0 && i <= joined) {
          const joint = i * (main.across + 1) + main.across;
          [x, z] = [loose[joint * 2]!, loose[joint * 2 + 1]!];
          packed = [folded[joint * 3]!, folded[joint * 3 + 1]!, folded[joint * 3 + 2]!];
          seams.push(joint, first + i * (across + 1));
          outline = i === 0 || i === joined;
          if (!outline) edge[joint] = 0;
        }
        loose.push(x, z);
        folded.push(...packed);
        uv.push(patchFrom + v * (patchTo - patchFrom), 1 - i / along);
        edge.push(outline ? 1 : 0);
        sleeve.push(sewn ? 1 + Math.round((i / along) * 254) : 0);
        if (i < along && j < across) {
          const a = first + i * (across + 1) + j;
          const b = a + across + 1;
          index.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    });
  }

  // Dropped in, not laid out: the outline wanders and creases run across it.
  const drift = Array.from({ length: 4 }, () => ({
    x: between(rng, -16, 16),
    z: between(rng, -16, 16),
    phase: rng() * 6.3,
    toX: between(rng, -1, 1),
    toZ: between(rng, -1, 1),
  }));
  const creases = Array.from({ length: 5 }, () => {
    const angle = rng() * Math.PI;
    const tight = between(rng, 26, 62);
    return { x: Math.cos(angle) * tight, z: Math.sin(angle) * tight, phase: rng() * 6.3, tall: between(rng, 0.25, 0.8) };
  });
  const count = loose.length / 2;
  const laid = Float32Array.from(loose);
  const crease = new Float32Array(count);
  const pull = 1 - spec.crumple * 5;
  for (let i = 0; i < count; i++) {
    const x = loose[i * 2]!;
    const z = loose[i * 2 + 1]!;
    let dx = 0;
    let dz = 0;
    for (const d of drift) {
      const wave = Math.sin(x * d.x + z * d.z + d.phase);
      dx += wave * d.toX;
      dz += wave * d.toZ;
    }
    for (const c of creases) {
      const wave = Math.sin(x * c.x + z * c.z + c.phase + dx * 1.4);
      crease[i]! += (1 - Math.abs(wave)) ** 2 * c.tall;
    }
    // Where creases cross they'd stack up into spikes.
    crease[i] = Math.tanh(crease[i]! * 1.1) * spec.crumple * 0.8;
    loose[i * 2] = x * pull + dx * spec.crumple;
    loose[i * 2 + 1] = z * pull + dz * spec.crumple;
  }

  const flat = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    flat[i * 3] = loose[i * 2]!;
    flat[i * 3 + 1] = spec.thickness;
    flat[i * 3 + 2] = loose[i * 2 + 1]!;
  }
  return {
    spec,
    count,
    index: Uint16Array.from(index),
    uv: Float32Array.from(uv),
    loose: Float32Array.from(loose),
    crease,
    folded: Float32Array.from(folded),
    laid,
    sleeve: Uint8Array.from(sleeve),
    seams: Uint16Array.from(seams),
    edge: Uint8Array.from(edge),
    profile: profileOf(flat, index, 0.008),
  };
}

const hanging = new WeakMap<Cloth, Float32Array>();

/** Hung up by its collar or its waistband: x across, y up from there and z out from the wall. `seed` is for how its folds fall. */
export function hungOf(made: Cloth, seed: number): Float32Array {
  const known = hanging.get(made);
  if (known) return known;
  const { count, laid, sleeve } = made;
  const rng = makeRng(seed);
  let [top, foot, half] = [Infinity, -Infinity, 0];
  const arms = [-1, 1].map(() => ({ x: 0, z: 0, n: 0, cuff: 0, down: 0, m: 0, turn: 0 }));
  for (let i = 0; i < count; i++) {
    const [x, z] = [laid[i * 2]!, laid[i * 2 + 1]!];
    const arm = arms[x < 0 ? 0 : 1]!;
    if (!sleeve[i]) [top, foot, half] = [Math.min(top, z), Math.max(foot, z), Math.max(half, Math.abs(x))];
    else if (sleeve[i] === 1) [arm.x, arm.z, arm.n] = [arm.x + x, arm.z + z, arm.n + 1];
    else if (sleeve[i] === 255) [arm.cuff, arm.down, arm.m] = [arm.cuff + x, arm.down + z, arm.m + 1];
  }
  for (const [i, arm] of arms.entries()) {
    if (!arm.n) continue;
    [arm.x, arm.z] = [arm.x / arm.n, arm.z / arm.n];
    // How far out from straight down each one sticks when it's laid flat. Most of that goes when it hangs.
    const out = Math.atan2(Math.abs(arm.cuff / arm.m - arm.x), arm.down / arm.m - arm.z);
    arm.turn = (i ? 1 : -1) * (out - Math.max(0.13, out * 0.3));
  }
  const folds = Array.from({ length: 3 }, (_, k) => ({ tight: between(rng, 30, 46) * (k + 1) ** 0.7, phase: rng() * 6.3, tall: between(rng, 0.6, 1) / (k + 1) }));
  const sway = between(rng, -0.05, 0.05);
  const points = new Float32Array(count * 3);
  let back = Infinity;
  for (let i = 0; i < count; i++) {
    let [x, z] = [laid[i * 2]!, laid[i * 2 + 1]!];
    const t = (z - top) / (foot - top);
    const along = sleeve[i]! / 255;
    if (sleeve[i]) {
      const arm = arms[x < 0 ? 0 : 1]!;
      const share = Math.min(along * 2.6, 1);
      const angle = arm.turn * share * share * (3 - 2 * share);
      const [dx, dz] = [x - arm.x, z - arm.z];
      [x, z] = [arm.x + dx * Math.cos(angle) - dz * Math.sin(angle), arm.z + dx * Math.sin(angle) + dz * Math.cos(angle)];
    }
    // Nothing falls dead straight, and it all draws in towards the bottom.
    const fall = Math.min(Math.max(t, 0), 1);
    let wave = 0;
    for (const { tight, phase, tall } of folds) wave += Math.sin(x * tight + phase + z * 3) * tall;
    const round = Math.min(Math.abs(x) / half, 1.3);
    const deep = 0.021 - 0.012 * round * round + wave * (0.0012 + 0.0058 * fall) - (sleeve[i] ? 0.004 * Math.min(along * 4, 1) : 0);
    points[i * 3] = x * (1 - 0.07 * fall) + sway * (z - top) * fall;
    points[i * 3 + 1] = top - z - Math.abs(x) * 0.2 * (1 - 0.6 * fall);
    points[i * 3 + 2] = deep;
    back = Math.min(back, deep);
  }
  for (let i = 2; i < points.length; i += 3) points[i]! -= back;
  hanging.set(made, points);
  return points;
}
