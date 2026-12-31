/**
 * Loose cloth and paper falling and coming to rest over whatever's below. It's worked out
 * once as it lands, then kept as a shape, so a draped blanket costs nothing afterwards.
 */
import { Vector3 } from 'three';
import type { Cloth } from '../rummage/cloth';
import type { Part, Solids } from './solids';

/** Which points are joined, and how far apart they like to be. */
type Links = { readonly a: Uint16Array; readonly b: Uint16Array; readonly rest: Float32Array; readonly stretch: Float32Array };

const cache = new WeakMap<Cloth, Links>();
function linksOf(cloth: Cloth): Links {
  const known = cache.get(cloth);
  if (known) return known;
  const { index, loose } = cloth;
  const a: number[] = [];
  const b: number[] = [];
  const stretch: number[] = [];
  const across = new Map<number, number>();
  const join = (p: number, q: number, firm: number) => {
    a.push(p);
    b.push(q);
    stretch.push(firm);
  };
  const stiff = Math.min(0.9, 0.3 / cloth.spec.drape);
  for (let t = 0; t < index.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const p = index[t + k]!;
      const q = index[t + ((k + 1) % 3)]!;
      const far = index[t + ((k + 2) % 3)]!;
      const key = Math.min(p, q) * 65536 + Math.max(p, q);
      const opposite = across.get(key);
      if (opposite === undefined) {
        across.set(key, far);
        join(p, q, 1);
      } else {
        // Across the fold between two triangles: how much it minds bending.
        join(opposite, far, stiff * 0.5);
      }
    }
  }
  const rest = Float32Array.from(a, (p, i) => Math.hypot(loose[p * 2]! - loose[b[i]! * 2]!, loose[p * 2 + 1]! - loose[b[i]! * 2 + 1]!));
  const links = { a: Uint16Array.from(a), b: Uint16Array.from(b), rest, stretch: Float32Array.from(stretch) };
  cache.set(cloth, links);
  return links;
}

/** Squares used to feel for other cloth underneath. */
export const PATCH = 0.02;
const DRAG = 2.6;
const PASSES = 7;
const GRIP = 0.7;
const HOLD = 0.00025;

export class Falling {
  /** Every point in the room, as x, y, z. */
  readonly points: Float32Array;
  readonly #speed: Float32Array;
  readonly #links: Links;
  #parts: Part[] | null = null;
  #time = 0;
  #since = 0;
  #still = 0;

  constructor(
    readonly cloth: Cloth,
    readonly solids: Solids,
    points: Float32Array,
    velocity: Vector3,
    /** Tops of other cloth lying about, by square. */
    readonly others: ReadonlyMap<number, number> = new Map(),
  ) {
    this.points = Float32Array.from(points);
    this.#speed = new Float32Array(points.length);
    for (let i = 0; i < points.length; i += 3) velocity.toArray(this.#speed, i);
    this.#links = linksOf(cloth);
  }

  /** Whatever's close enough to touch. Found again as it moves, or as things around it do. */
  #near(): Part[] {
    if (this.#parts && !this.solids.anyMoving && this.#since < 0.1) return this.#parts;
    const low = new Vector3(Infinity, Infinity, Infinity);
    const high = low.clone().negate();
    const { points } = this;
    for (let i = 0; i < points.length; i += 3) {
      low.set(Math.min(low.x, points[i]!), Math.min(low.y, points[i + 1]!), Math.min(low.z, points[i + 2]!));
      high.set(Math.max(high.x, points[i]!), Math.max(high.y, points[i + 1]!), Math.max(high.z, points[i + 2]!));
    }
    this.#since = 0;
    low.addScalar(-0.5);
    high.addScalar(0.1);
    return (this.#parts = this.solids.near(low, high));
  }

  /** Returns whether it has come to rest. */
  step(dt: number): boolean {
    this.#time += dt;
    this.#since += dt;
    const parts = this.#near();
    const h = dt / 2;
    let fastest = 0;
    for (let half = 0; half < 2; half++) fastest = this.#half(h, parts);
    this.#still = fastest < 0.035 ? this.#still + dt : 0;
    return this.#still > 0.16 || this.#time > 4.5;
  }

  #half(dt: number, parts: readonly Part[]): number {
    const { points: p, cloth } = this;
    const v = this.#speed;
    const { count, crease, seams, spec } = cloth;
    const before = Float32Array.from(p);
    const slow = Math.exp(-DRAG * dt);
    for (let i = 0; i < count * 3; i += 3) {
      v[i + 1]! -= 9.81 * dt;
      for (let k = i; k < i + 3; k++) {
        v[k]! *= slow;
        p[k]! += v[k]! * dt;
      }
    }
    const { a, b, rest, stretch } = this.#links;
    for (let pass = 0; pass < PASSES; pass++) {
      for (let i = 0; i < a.length; i++) {
        const m = a[i]! * 3;
        const n = b[i]! * 3;
        const dx = p[n]! - p[m]!;
        const dy = p[n + 1]! - p[m + 1]!;
        const dz = p[n + 2]! - p[m + 2]!;
        const long = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const pull = ((long - rest[i]!) / long) * 0.5 * stretch[i]!;
        p[m]! += dx * pull;
        p[m + 1]! += dy * pull;
        p[m + 2]! += dz * pull;
        p[n]! -= dx * pull;
        p[n + 1]! -= dy * pull;
        p[n + 2]! -= dz * pull;
      }
      for (let i = 0; i < seams.length; i += 2) {
        const m = seams[i]! * 3;
        const n = seams[i + 1]! * 3;
        for (let k = 0; k < 3; k++) p[m + k] = p[n + k] = (p[m + k]! + p[n + k]!) / 2;
      }
    }
    let fastest = 0;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const skin = spec.thickness * 0.4 + 0.0016 + crease[i]!;
      for (const part of parts) keepOut(part, before, p, k, skin);
      const top = this.others.get(patchOf(p[k]!, p[k + 2]!));
      if (top !== undefined && p[k + 1]! < top + skin && before[k + 1]! > top - 0.004) {
        grip(before, p, k, 0, 1, 0, top + skin - p[k + 1]!);
      }
      for (let j = k; j < k + 3; j++) v[j] = (p[j]! - before[j]!) / dt;
      fastest = Math.max(fastest, Math.hypot(v[k]!, v[k + 1]!, v[k + 2]!));
    }
    return fastest;
  }
}

export const patchOf = (x: number, z: number) => Math.round(x / PATCH) * 100003 + Math.round(z / PATCH);

/** Stops one point going into a piece of the room, whichever side it came from. */
function keepOut({ low, high, faces }: Part, before: Float32Array, p: Float32Array, k: number, skin: number): void {
  const [x, y, z] = [p[k]!, p[k + 1]!, p[k + 2]!];
  const [ox, oy, oz] = [before[k]!, before[k + 1]!, before[k + 2]!];
  if ((x > high.x + skin && ox > high.x + skin) || (x < low.x - skin && ox < low.x - skin)) return;
  if ((y > high.y + skin && oy > high.y + skin) || (y < low.y - skin && oy < low.y - skin)) return;
  if ((z > high.z + skin && oz > high.z + skin) || (z < low.z - skin && oz < low.z - skin)) return;
  // The last face it crossed on the way in, or the nearest if it was in already.
  let entered = -1;
  let enter = 0;
  let leave = 1;
  let nearest = 0;
  let least = -Infinity;
  for (let f = 0; f < faces.length; f += 4) {
    const edge = faces[f + 3]! + skin;
    const now = faces[f]! * x + faces[f + 1]! * y + faces[f + 2]! * z - edge;
    const was = faces[f]! * ox + faces[f + 1]! * oy + faces[f + 2]! * oz - edge;
    if (now > least) {
      least = now;
      nearest = f;
    }
    if (was > -1e-6) {
      if (now >= -1e-7) return;
      const t = was <= 0 ? 0 : was / (was - now);
      if (t >= enter) {
        enter = t;
        entered = f;
      }
    } else if (now > 0) leave = Math.min(leave, was / (was - now));
  }
  if (entered >= 0 ? enter > leave : least >= 0) return;
  const f = entered >= 0 ? entered : nearest;
  const [nx, ny, nz] = [faces[f]!, faces[f + 1]!, faces[f + 2]!];
  const deep = faces[f + 3]! + skin - (nx * x + ny * y + nz * z);
  if (deep > 0) grip(before, p, k, nx, ny, nz, deep);
}

/** Moves a point back out. Cloth grips until it's pulled harder than its weight can hold, then drags. */
function grip(before: Float32Array, p: Float32Array, k: number, nx: number, ny: number, nz: number, deep: number): void {
  p[k]! += nx * deep;
  p[k + 1]! += ny * deep;
  p[k + 2]! += nz * deep;
  let dx = p[k]! - before[k]!;
  let dy = p[k + 1]! - before[k + 1]!;
  let dz = p[k + 2]! - before[k + 2]!;
  const out = dx * nx + dy * ny + dz * nz;
  dx -= nx * out;
  dy -= ny * out;
  dz -= nz * out;
  const slid = Math.hypot(dx, dy, dz);
  const holds = GRIP * deep + HOLD;
  const back = slid > holds ? 1 - ((slid - holds) / slid) * 0.6 : 1;
  p[k]! -= dx * back;
  p[k + 1]! -= dy * back;
  p[k + 2]! -= dz * back;
}

/** Points as whole tenths of a millimetre from a place, so what's saved is exactly what's shown. */
export function pack(points: Float32Array, at: readonly [number, number, number]): Int16Array {
  const out = new Int16Array(points.length);
  for (let i = 0; i < points.length; i++) {
    out[i] = Math.max(-32767, Math.min(32767, Math.round((points[i]! - at[i % 3]!) * 10000)));
  }
  return out;
}

export function unpack(shape: Int16Array, at: readonly [number, number, number]): Float32Array {
  return Float32Array.from(shape, (v, i) => v / 10000 + at[i % 3]!);
}

/** Makes room for something set down on top: whatever was under it is pressed flat. */
export function press(points: Float32Array, covers: (x: number, z: number) => boolean, bottom: number, top: number): boolean {
  let changed = false;
  for (let i = 0; i < points.length; i += 3) {
    const y = points[i + 1]!;
    if (y <= bottom + 0.0006 || y > top || !covers(points[i]!, points[i + 2]!)) continue;
    points[i + 1] = bottom + 0.0006;
    changed = true;
  }
  return changed;
}
