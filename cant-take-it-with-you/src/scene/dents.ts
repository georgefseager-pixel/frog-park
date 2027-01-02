/** What running them over does to the front of the van: dents, one after another, as though each had been somebody. */
import { type BufferAttribute, type BufferGeometry, type Material, MathUtils, Mesh, type Object3D, Vector3 } from 'three';
import { VAN } from '../house/plan';
import { WHEEL } from './bodywork';

type Dent = {
  /** Where, which way it's pushed, how far across, how deep, and how battered the van is when it starts to show. */
  readonly at: Vector3;
  readonly way: Vector3;
  readonly round: number;
  readonly deep: number;
  readonly from: number;
};

const { smoothstep } = MathUtils;
const FRONT = -(VAN.long + 1.54);
const dent = (from: number, at: readonly [number, number, number], way: readonly [number, number, number], round: number, deep: number): Dent => ({ from, at: new Vector3(...at), way: new Vector3(...way).normalize(), round, deep: deep * 1.3 });
const DENTS: readonly Dent[] = [
  dent(0.03, [0.38, 1.0, FRONT], [0, 0, 1], 0.3, 0.06),
  dent(0.12, [-0.62, 0.86, FRONT + 0.03], [0, 0, 1], 0.34, 0.075),
  dent(0.2, [-0.24, 1.23, FRONT + 0.26], [0, -1, 0.2], 0.34, 0.055),
  dent(0.28, [-1.02, 0.96, FRONT + 0.36], [1, 0, 0], 0.27, 0.05),
  dent(0.34, [0.74, 0.66, FRONT + 0.05], [0, 0, 1], 0.34, 0.085),
  dent(0.42, [0.5, 1.26, FRONT + 0.34], [0, -1, 0], 0.32, 0.065),
  dent(0.5, [-0.42, 1.28, FRONT + 0.46], [0, 1, 0], 0.36, 0.06),
  dent(0.56, [1.02, 1.0, FRONT + 0.32], [-1, 0, 0], 0.3, 0.06),
  dent(0.62, [0.02, 0.78, FRONT], [0, 0, 1], 0.46, 0.09),
  dent(0.7, [-0.98, 0.42, FRONT + 0.1], [0.1, -1, 0], 0.5, 0.09),
  dent(0.8, [0.12, 1.25, FRONT + 0.22], [0, -1, 0.3], 0.4, 0.06),
  dent(0.88, [0.9, 1.08, FRONT + 0.12], [-0.4, -0.3, 1], 0.34, 0.08),
];
/** How much more battered it gets before one's as deep as it'll go, and how far through the bodywork it reaches. */
const GROWS = 0.1;
const THROUGH = 0.3;

const off = new Vector3();
/** How far a point is pushed by one. */
function pushed({ at, way, round, deep }: Dent, x: number, y: number, z: number): number {
  off.set(x, y, z).sub(at);
  const along = off.dot(way);
  const t = (off.lengthSq() - along * along) / (round * round);
  if (t >= 1 || Math.abs(along) >= THROUGH) return 0;
  // Metal creases as it goes.
  const creased = 1 + 0.3 * Math.sin(x * 31 + y * 17 + at.x * 9) * Math.sin(y * 27 - z * 23 + at.y * 5);
  return deep * (1 - t) ** 2 * creased * (1 - smoothstep(Math.abs(along), THROUGH * 0.6, THROUGH));
}

/** Some of the van that can be dented. It has to be made before the shapes are sent off. */
export class Bent {
  readonly #parts: { readonly geometry: BufferGeometry; readonly which: Uint32Array; readonly was: Float32Array; readonly faced: Float32Array; readonly trim: boolean }[] = [];
  #shown = 0;

  /** `skin` is what the bodywork itself is painted with. Everything else is laid on that, and stays on top of it. */
  constructor(root: Object3D, skin: Material) {
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const geometry = object.geometry as BufferGeometry;
      const [p, n] = [geometry.getAttribute('position'), geometry.getAttribute('normal')];
      const which: number[] = [];
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        // Not the wheels, which still have to go round.
        if (z > FRONT + 0.95 || (Math.abs(x) > 0.5 && Math.hypot(y - WHEEL.up, z + WHEEL.at[1]) < WHEEL.radius + 0.02)) continue;
        if (DENTS.some((each) => pushed(each, x, y, z) > 0)) which.push(i);
      }
      if (!which.length) return;
      geometry.userData.bends = true;
      this.#parts.push({
        geometry,
        trim: object.material !== skin,
        which: Uint32Array.from(which),
        was: Float32Array.from(which.flatMap((i) => [p.getX(i), p.getY(i), p.getZ(i)])),
        faced: Float32Array.from(which.flatMap((i) => [n.getX(i), n.getY(i), n.getZ(i)])),
      });
    });
  }

  /** `battered` is from 0 to 1. Only worth doing while it can be seen. */
  show(battered: number): void {
    const now = Math.round(battered * 40) / 40;
    if (now === this.#shown) return;
    this.#shown = now;
    const grown = DENTS.map((each) => ({ ...each, deep: each.deep * smoothstep(now, each.from - 0.001, each.from + GROWS) })).filter(({ deep }) => deep > 0);
    const [at, normal, tilt] = [new Vector3(), new Vector3(), new Vector3()];
    const e = 0.006;
    for (const { geometry, which, was, faced, trim } of this.#parts) {
      const [p, n] = [geometry.getAttribute('position') as BufferAttribute, geometry.getAttribute('normal') as BufferAttribute];
      for (let k = 0; k < which.length; k++) {
        const [x, y, z] = [was[k * 3]!, was[k * 3 + 1]!, was[k * 3 + 2]!];
        at.set(x, y, z);
        normal.set(faced[k * 3]!, faced[k * 3 + 1]!, faced[k * 3 + 2]!);
        let most = 0;
        for (const each of grown) {
          const far = pushed(each, x, y, z);
          if (!far) continue;
          most = Math.max(most, far);
          at.addScaledVector(each.way, far);
          // It faces another way where the push changes from one side to the other.
          tilt.set(pushed(each, x + e, y, z) - far, pushed(each, x, y + e, z) - far, pushed(each, x, y, z + e) - far).divideScalar(e);
          tilt.addScaledVector(each.way, -tilt.dot(each.way));
          normal.addScaledVector(tilt, -normal.dot(each.way));
        }
        normal.normalize();
        if (trim) at.addScaledVector(normal, Math.min(most * 0.35, 0.02));
        p.setXYZ(which[k]!, at.x, at.y, at.z);
        n.setXYZ(which[k]!, normal.x, normal.y, normal.z);
      }
      p.needsUpdate = n.needsUpdate = true;
    }
  }
}
