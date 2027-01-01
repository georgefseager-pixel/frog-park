/** Finds places where two surfaces face the same way in the same spot. They flicker, because neither is in front. */
import { BackSide, type BufferGeometry, DoubleSide, FrontSide, InstancedMesh, type Material, Matrix4, type Mesh, type Object3D, Vector3 } from 'three';

type Point = readonly [number, number, number];
const less = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Point): Point => {
  const long = Math.hypot(...a);
  return [a[0] / long, a[1] / long, a[2] / long];
};

/** Every triangle there is, in the world. */
class Scan {
  readonly corners: number[] = [];
  readonly uvs: number[] = [];
  readonly normals: number[] = [];
  readonly shades: string[] = [];
  readonly meshes: Mesh[] = [];

  constructor(root: Object3D) {
    root.updateMatrixWorld(true);
    const [v, one] = [new Vector3(), new Matrix4()];
    root.traverse((object) => {
      const mesh = object as Mesh;
      const material = mesh.material as Material & { colorWrite: boolean };
      if (!mesh.isMesh || material.transparent || !material.depthWrite || !material.colorWrite) return;
      const { index, attributes } = mesh.geometry as BufferGeometry;
      const { position, uv, color } = attributes;
      const count = index ? index.count : position!.count;
      for (let k = 0; k < (mesh instanceof InstancedMesh ? mesh.count : 1); k++) {
        if (mesh instanceof InstancedMesh) mesh.getMatrixAt(k, one), one.premultiply(mesh.matrixWorld);
        else one.copy(mesh.matrixWorld);
        for (let i = 0; i + 2 < count; i += 3) {
          const at = [0, 1, 2].map((c) => (index ? index.getX(i + c) : i + c));
          const shape = at.map((c) => v.fromBufferAttribute(position!, c).applyMatrix4(one).toArray() as Point);
          const n = cross(less(shape[1]!, shape[0]!), less(shape[2]!, shape[0]!));
          if (Math.hypot(...n) < 1e-7) continue;
          this.corners.push(...shape.flat());
          this.normals.push(...unit(n));
          this.uvs.push(...at.flatMap((c) => (uv ? [uv.getX(c), uv.getY(c)] : [0, 0])));
          this.shades.push(color && material.vertexColors ? [0, 1, 2].map((c) => color.getComponent(at[0]!, c).toFixed(2)).join() : '');
          this.meshes.push(mesh);
        }
      }
    });
  }

  corner = (face: number, i: number): Point => [this.corners[face * 9 + i * 3]!, this.corners[face * 9 + i * 3 + 1]!, this.corners[face * 9 + i * 3 + 2]!];
  normal = (face: number): Point => [this.normals[face * 3]!, this.normals[face * 3 + 1]!, this.normals[face * 3 + 2]!];

  /** Where on its picture a point in the middle of it is. */
  pictureAt(face: number, p: Point): Point {
    const a = this.corner(face, 0);
    const [e, f, q] = [less(this.corner(face, 1), a), less(this.corner(face, 2), a), less(p, a)];
    const [ee, ef, ff, qe, qf] = [dot(e, e), dot(e, f), dot(f, f), dot(q, e), dot(q, f)];
    const whole = ee * ff - ef * ef;
    const [s, t] = [(ff * qe - ef * qf) / whole, (ee * qf - ef * qe) / whole];
    const at = (k: number) => this.uvs[face * 6 + k]! * (1 - s - t) + this.uvs[face * 6 + 2 + k]! * s + this.uvs[face * 6 + 4 + k]! * t;
    return [at(0), at(1), 0];
  }
}

/** How far to look for the other side of something solid, in metres, and which ways. None of them runs along anything. */
const THROUGH = 14;
const INSIDE: readonly Point[] = [unit([0.31, 0.9, 0.22]), unit([-0.42, 0.83, -0.29]), unit([0.13, 0.8, -0.57])];

/** Where things are, for seeing how far you can look before something's in the way. */
class Near {
  readonly #cells = new Map<number, number[]>();
  readonly #size: number;

  constructor(
    readonly scan: Scan,
    reach: number,
  ) {
    this.#size = Math.max(reach, 0.08);
    for (let face = 0; face < scan.meshes.length; face++) {
      const [lo, hi] = [Math.min, Math.max].map((pick) => [0, 1, 2].map((k) => Math.floor(pick(...[0, 1, 2].map((i) => scan.corner(face, i)[k]!)) / this.#size))) as [number[], number[]];
      for (let x = lo[0]!; x <= hi[0]!; x++) {
        for (let y = lo[1]!; y <= hi[1]!; y++) {
          for (let z = lo[2]!; z <= hi[2]!; z++) {
            // Big flat ones touch a lot of squares, and most of those aren't anywhere near it.
            if (hi[0]! - lo[0]! + hi[1]! - lo[1]! + hi[2]! - lo[2]! > 6 && !this.#touches(face, x, y, z)) continue;
            const key = Near.#key(x, y, z);
            const cell = this.#cells.get(key);
            if (cell) cell.push(face);
            else this.#cells.set(key, [face]);
          }
        }
      }
    }
  }

  static #key = (x: number, y: number, z: number) => (x + 8192) * 268435456 + (y + 8192) * 16384 + (z + 8192);

  #touches(face: number, x: number, y: number, z: number): boolean {
    const n = this.scan.normal(face);
    const middle: Point = [(x + 0.5) * this.#size, (y + 0.5) * this.#size, (z + 0.5) * this.#size];
    return Math.abs(dot(n, less(middle, this.scan.corner(face, 0)))) < this.#size;
  }

  /** Whether there's nothing that way for this far. */
  clear(from: Point, way: Point, open: number): boolean {
    return !this.#along(from, way, open, (far) => far < open);
  }

  /** Whether it's in the middle of something solid, where nobody could see it. */
  within(at: Point): boolean {
    const votes = INSIDE.filter((way) => {
      let deep = 0;
      this.#along(at, way, THROUGH, (_, face) => {
        // Out through the back of one thing, or in through the front of another.
        if ((this.scan.meshes[face]!.material as Material).side === FrontSide) deep += dot(this.scan.normal(face), way) > 0 ? 1 : -1;
        return false;
      });
      return deep > 0;
    });
    return votes.length > 1;
  }

  /** Goes through what's that way, until it's told to stop. Returns whether it was. */
  #along(from: Point, way: Point, reach: number, hit: (far: number, face: number) => boolean): boolean {
    const size = this.#size;
    const at = from.map((v) => Math.floor(v / size));
    const steps = way.map(Math.sign);
    const next = way.map((v, k) => (v ? ((at[k]! + (v > 0 ? 1 : 0)) * size - from[k]!) / v : Infinity));
    for (let gone = 0; gone < reach; ) {
      const k = next[0]! < next[1]! ? (next[0]! < next[2]! ? 0 : 2) : next[1]! < next[2]! ? 1 : 2;
      const end = next[k]!;
      for (const face of this.#cells.get(Near.#key(at[0]!, at[1]!, at[2]!)) ?? []) {
        const far = this.#hit(from, way, face);
        // It's in every square it touches, and only counts in the one where it's hit.
        if (far > gone && far <= end && hit(far, face)) return true;
      }
      gone = end;
      next[k]! += size / Math.abs(way[k]!);
      at[k]! += steps[k]!;
    }
    return false;
  }

  /** The same as the sums above, written out, since this is nearly all the work there is. */
  #hit([ox, oy, oz]: Point, [wx, wy, wz]: Point, face: number): number {
    const c = this.scan.corners;
    const i = face * 9;
    const [ax, ay, az] = [c[i]!, c[i + 1]!, c[i + 2]!];
    const ex = c[i + 3]! - ax, ey = c[i + 4]! - ay, ez = c[i + 5]! - az;
    const fx = c[i + 6]! - ax, fy = c[i + 7]! - ay, fz = c[i + 8]! - az;
    const px = wy * fz - wz * fy, py = wz * fx - wx * fz, pz = wx * fy - wy * fx;
    const det = ex * px + ey * py + ez * pz;
    if (Math.abs(det) < 1e-12) return Infinity;
    const sx = ox - ax, sy = oy - ay, sz = oz - az;
    const u = (sx * px + sy * py + sz * pz) / det;
    if (u < 0 || u > 1) return Infinity;
    const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex;
    const v = (wx * qx + wy * qy + wz * qz) / det;
    if (v < 0 || u + v > 1) return Infinity;
    const t = (fx * qx + fy * qy + fz * qz) / det;
    return t > 1e-6 ? t : Infinity;
  }
}

const paintOf = ({ material }: Mesh) => {
  const { color, map } = material as { color?: { getHexString(): string }; map?: unknown };
  return `${color ? `#${color.getHexString()}` : 'no colour'}${map ? ' with a picture' : ''}`;
};

type Flat = readonly (readonly [number, number])[];
/** The part of one triangle that's inside another, both flat in the same plane. */
function shared(one: Flat, other: Flat): Flat {
  let shape = one;
  for (let i = 0; i < 3 && shape.length; i++) {
    const [a, b] = [other[i]!, other[(i + 1) % 3]!];
    const side = ([x, y]: readonly [number, number]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    const next: [number, number][] = [];
    shape.forEach((p, k) => {
      const q = shape[(k + 1) % shape.length]!;
      const [s, t] = [side(p), side(q)];
      if (s >= 0) next.push([p[0], p[1]]);
      if (s > 0 !== t > 0 && s !== t) next.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]);
    });
    shape = next;
  }
  return shape;
}
const area = (shape: Flat) => shape.reduce((sum, [x, y], i) => sum + (x * shape[(i + 1) % shape.length]![1] - shape[(i + 1) % shape.length]![0] * y) / 2, 0);

/** `between` is the colours of the two, which is the quickest way to tell what they are. */
export type Clash = { readonly at: readonly number[]; readonly facing: readonly number[]; readonly area: number; readonly between: string };

/**
 * `open` is how far you have to be able to see out from a surface for it to count, in metres.
 * `same` is how near each other two have to be. Close to, a twentieth of a millimetre between them is plenty. Across a street, a phone needs more than one.
 * `pictures` counts two of the same material too, where a different bit of it would show.
 */
export function clashes(root: Object3D, { least = 0.0002, open = 0.04, same = 0.00005, pictures = false } = {}): Clash[] {
  const scan = new Scan(root);
  const near = new Near(scan, open);
  const step = Math.max(same * 2, 0.002);
  type Face = { readonly face: number; readonly n: Point; readonly d: number };
  const planes = new Map<string, Face[]>();
  const name = (n: Point, slot: number) => `${n.map((v) => Math.round(v * 100) + 0).join()},${slot}`;
  scan.meshes.forEach((mesh, face) => {
    const { side } = mesh.material as Material;
    for (const way of side === DoubleSide ? [1, -1] : side === BackSide ? [-1] : [1]) {
      const n = scan.normal(face).map((v) => v * way) as unknown as Point;
      const d = dot(n, scan.corner(face, 0));
      const key = name(n, Math.floor(d / step));
      const known = planes.get(key);
      if (known) known.push({ face, n, d });
      else planes.set(key, [{ face, n, d }]);
    }
  });
  const found: Clash[] = [];
  for (const here of planes.values()) {
    const { n, d } = here[0]!;
    const next = planes.get(name(n, Math.floor(d / step) + 1)) ?? [];
    if (here.length + next.length < 2) continue;
    const across = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const up = cross(n, across);
    const all = [...here, ...next]
      .map((each, i) => {
        const shape = [0, 1, 2].map((k): [number, number] => [dot(scan.corner(each.face, k), across), dot(scan.corner(each.face, k), up)]);
        if (area(shape) < 0) shape.reverse();
        const [xs, ys] = [shape.map(([x]) => x), shape.map(([, y]) => y)];
        return { ...each, own: i < here.length, shape, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
      })
      .sort((a, b) => a.x0 - b.x0);
    let live: typeof all = [];
    for (const one of all) {
      live = live.filter(({ x1 }) => x1 > one.x0 + 1e-4);
      for (const other of live) {
        if ((!one.own && !other.own) || one.face === other.face || Math.abs(one.d - other.d) > same || one.y1 < other.y0 + 1e-4 || other.y1 < one.y0 + 1e-4) continue;
        const alike = scan.meshes[one.face]!.material === scan.meshes[other.face]!.material && scan.shades[one.face] === scan.shades[other.face];
        if (alike && !pictures) continue;
        const shape = shared(one.shape, other.shape);
        if (shape.length < 3) continue;
        const size = area(shape);
        if (size < least) continue;
        const [s, t] = [0, 1].map((k) => shape.reduce((sum, p) => sum + p[k]!, 0) / shape.length) as [number, number];
        // How far out each of them really is, just there.
        const [p0, p1] = [one, other].map(({ face, n: own }) => {
          const a = scan.corner(face, 0);
          return (dot(own, a) - s * dot(own, across) - t * dot(own, up)) / dot(own, n);
        }) as [number, number];
        if (Math.abs(p0 - p1) > same) continue;
        const out = Math.max(p0, p1);
        const middle = [0, 1, 2].map((k) => across[k]! * s + up[k]! * t + n[k]! * out) as unknown as Point;
        if (alike) {
          const [p, q] = [scan.pictureAt(one.face, middle), scan.pictureAt(other.face, middle)];
          if (!(scan.meshes[one.face]!.material as { map?: unknown }).map || Math.hypot(...less(p, q)) < 0.01) continue;
        }
        const from = middle.map((v, k) => v + n[k]! * (same + 0.0006)) as unknown as Point;
        const ways = [n];
        for (let i = 0; i < 8; i++) for (const lean of [0.6, 1.8]) ways.push(unit([0, 1, 2].map((k) => n[k]! + across[k]! * Math.cos(i * 0.785) * lean + up[k]! * Math.sin(i * 0.785) * lean) as unknown as Point));
        if (!ways.some((way) => near.clear(from, way, open)) || near.within(from)) continue;
        found.push({ at: middle.map((v) => +v.toFixed(3)), facing: n.map((v) => +v.toFixed(2)), area: +(size * 1e4).toFixed(1), between: [one, other].map(({ face }) => paintOf(scan.meshes[face]!)).sort().join(' and ') });
      }
      live.push(one);
    }
  }
  return found;
}
