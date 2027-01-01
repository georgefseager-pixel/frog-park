/**
 * A body with nobody holding it up. Fifteen weights joined by sticks: knocked any which way it
 * folds, lands and lies as it fell, so no two go down alike. No drawing here.
 */
import { Quaternion, Vector3 } from 'three';

export const JOINTS = ['hips', 'chest', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR'] as const;
export type Joint = (typeof JOINTS)[number];

/** Where each is, standing straight, and how big it is. */
const REST: Readonly<Record<Joint, readonly [x: number, y: number, z: number, radius: number]>> = {
  hips: [0, 0.94, 0, 0.115],
  chest: [0, 1.3, -0.01, 0.12],
  head: [0, 1.62, 0.008, 0.1],
  shoulderL: [0.175, 1.395, -0.015, 0.075],
  shoulderR: [-0.175, 1.395, -0.015, 0.075],
  elbowL: [0.222, 1.125, -0.02, 0.048],
  elbowR: [-0.222, 1.125, -0.02, 0.048],
  handL: [0.243, 0.83, 0.018, 0.03],
  handR: [-0.243, 0.83, 0.018, 0.03],
  hipL: [0.092, 0.9, 0, 0.095],
  hipR: [-0.092, 0.9, 0, 0.095],
  kneeL: [0.1, 0.5, 0.008, 0.06],
  kneeR: [-0.1, 0.5, 0.008, 0.06],
  footL: [0.104, 0.07, 0.02, 0.05],
  footR: [-0.104, 0.07, 0.02, 0.05],
};
const at = (joint: Joint) => JOINTS.indexOf(joint);
const apart = (a: Joint, b: Joint) => Math.hypot(...[0, 1, 2].map((i) => (REST[a][i] as number) - (REST[b][i] as number)));

/** Two that stay between so far and so far apart, as shares of how far apart they are standing up. */
type Stick = { readonly a: number; readonly b: number; readonly least: number; readonly most: number; readonly firm: number };
const stick = (a: Joint, b: Joint, least = 1, most = 1, firm = 1): Stick => ({ a: at(a), b: at(b), least: apart(a, b) * least, most: apart(a, b) * most, firm });
const STICKS: readonly Stick[] = [
  stick('hips', 'chest'),
  stick('chest', 'shoulderL'),
  stick('chest', 'shoulderR'),
  stick('shoulderL', 'shoulderR'),
  stick('hips', 'hipL'),
  stick('hips', 'hipR'),
  stick('hipL', 'hipR'),
  stick('shoulderL', 'hipL', 0.8, 1.06),
  stick('shoulderR', 'hipR', 0.8, 1.06),
  stick('shoulderL', 'hipR', 0.84, 1.05),
  stick('shoulderR', 'hipL', 0.84, 1.05),
  stick('chest', 'head', 0.97, 1.01),
  stick('head', 'shoulderL', 0.78, 1.2),
  stick('head', 'shoulderR', 0.78, 1.2),
  stick('head', 'hips', 0.84, 1.03),
  stick('shoulderL', 'elbowL'),
  stick('shoulderR', 'elbowR'),
  stick('elbowL', 'handL'),
  stick('elbowR', 'handR'),
  stick('shoulderL', 'handL', 0.5, 1),
  stick('shoulderR', 'handR', 0.5, 1),
  stick('elbowL', 'hips', 0.75, 9),
  stick('elbowR', 'hips', 0.75, 9),
  stick('handL', 'chest', 0.4, 9),
  stick('handR', 'chest', 0.4, 9),
  stick('hipL', 'kneeL'),
  stick('hipR', 'kneeR'),
  stick('kneeL', 'footL'),
  stick('kneeR', 'footR'),
  stick('hipL', 'footL', 0.5, 1),
  stick('hipR', 'footR', 0.5, 1),
  // Legs don't cross far, or fold right up to the chest, or do the splits.
  stick('kneeL', 'kneeR', 0.75, 3.1, 0.5),
  stick('footL', 'footR', 0.7, 4.4, 0.5),
  stick('kneeL', 'chest', 0.62, 1.12, 0.6),
  stick('kneeR', 'chest', 0.62, 1.12, 0.6),
];
/** How heavy each is, more or less. */
const WEIGHT: readonly number[] = JOINTS.map((joint) => (joint === 'hips' || joint === 'chest' ? 3 : joint === 'head' ? 1.4 : /shoulder|hip/.test(joint) ? 2 : /knee/.test(joint) ? 1.2 : 0.6));

const STEP = 1 / 120;
const GRAVITY = 9.8;

/** What it can land on and come up against, in its own space. */
export type Surroundings = {
  readonly floor: (x: number, z: number) => number;
  /** Pushes a point out of whatever it's in. */
  readonly clear: (at: Vector3, radius: number) => void;
};

export class Ragdoll {
  readonly points: Vector3[] = JOINTS.map((joint) => new Vector3(REST[joint][0], REST[joint][1], REST[joint][2]));
  readonly #was: Vector3[] = this.points.map((p) => p.clone());
  #spare = 0;
  #age = 0;
  #calm = 0;

  constructor(readonly around: Surroundings) {}

  /** Starts from how it was standing. Speeds are metres a second. */
  begin(points: Readonly<Partial<Record<Joint, Vector3>>>, speed: (joint: Joint) => Vector3): void {
    JOINTS.forEach((joint, i) => {
      const from = points[joint];
      if (from) this.points[i]!.copy(from);
      this.#was[i]!.copy(this.points[i]!).addScaledVector(speed(joint), -STEP);
    });
    this.#age = this.#calm = this.#spare = 0;
  }

  /** Another knock, while it's lying there. */
  jolt(speed: (joint: Joint) => Vector3): void {
    JOINTS.forEach((joint, i) => this.#was[i]!.addScaledVector(speed(joint), -STEP));
    this.#calm = 0;
  }

  /** Seconds since it went limp. */
  get age(): number {
    return this.#age;
  }

  /** Whether it has come to rest. */
  get still(): boolean {
    return this.#calm > 0.5 || this.#age > 9;
  }

  point(joint: Joint): Vector3 {
    return this.points[at(joint)]!;
  }

  step(dt: number): void {
    if (this.still) return;
    this.#spare = Math.min(this.#spare + dt, 0.06);
    while (this.#spare >= STEP) {
      this.#spare -= STEP;
      this.#hop();
    }
  }

  #hop(): void {
    this.#age += STEP;
    const { points } = this;
    const was = this.#was;
    const v = new Vector3();
    let fastest = 0;
    // It gives way from the knees, a moment after it's hit: a body doesn't go limp all at once.
    const limp = Math.min(this.#age / 0.22, 1);
    points.forEach((p, i) => {
      v.subVectors(p, was[i]!);
      fastest = Math.max(fastest, v.lengthSq());
      was[i]!.copy(p);
      p.addScaledVector(v, 0.9965);
      p.y -= GRAVITY * STEP * STEP * (0.55 + 0.45 * limp);
    });
    for (let pass = 0; pass < 7; pass++) {
      for (const { a, b, least, most, firm } of STICKS) {
        const [p, q] = [points[a]!, points[b]!];
        const [dx, dy, dz] = [q.x - p.x, q.y - p.y, q.z - p.z];
        const far = Math.hypot(dx, dy, dz) || 1e-4;
        const wanted = far < least ? least : far > most ? most : far;
        if (wanted === far) continue;
        const [wa, wb] = [WEIGHT[a]!, WEIGHT[b]!];
        const off = ((far - wanted) / far) * firm;
        const [sa, sb] = [(off * wb) / (wa + wb), (off * wa) / (wa + wb)];
        p.set(p.x + dx * sa, p.y + dy * sa, p.z + dz * sa);
        q.set(q.x - dx * sb, q.y - dy * sb, q.z - dz * sb);
      }
      this.#knees();
      points.forEach((p, i) => {
        const radius = REST[JOINTS[i]!][3];
        if (pass === 3) this.around.clear(p, radius);
        const floor = this.around.floor(p.x, p.z) + radius;
        if (p.y >= floor) return;
        p.y = floor;
        // It drags on whatever it lands on.
        const before = was[i]!;
        before.x += (p.x - before.x) * 0.16;
        before.z += (p.z - before.z) * 0.16;
        before.y += (p.y - before.y) * 0.5;
      });
    }
    this.#calm = fastest < (0.09 * STEP) ** 2 ? this.#calm + STEP : 0;
  }

  /** Knees only bend one way. */
  #knees(): void {
    const ahead = this.ahead('hip');
    for (const side of ['L', 'R'] as const) {
      const [hip, knee, foot] = [this.point(`hip${side}`), this.point(`knee${side}`), this.point(`foot${side}`)];
      const middle = new Vector3().addVectors(hip, foot).multiplyScalar(0.5);
      const out = knee.clone().sub(middle).dot(ahead);
      if (out >= 0.005) continue;
      const push = Math.min((0.005 - out) * 0.5, 0.02);
      knee.addScaledVector(ahead, push);
      hip.addScaledVector(ahead, -push * 0.25);
      foot.addScaledVector(ahead, -push * 0.25);
    }
  }

  /** Which way its front is, at the hips or the shoulders. */
  ahead(where: 'hip' | 'shoulder'): Vector3 {
    const across = new Vector3().subVectors(this.point(`${where}L`), this.point(`${where}R`));
    const up = new Vector3().subVectors(this.point('chest'), this.point('hips'));
    return across.cross(up).normalize();
  }

  /** How its hips and its chest are turned. */
  turned(where: 'hip' | 'shoulder'): Quaternion {
    const y = new Vector3().subVectors(this.point('chest'), this.point('hips')).normalize();
    const z = this.ahead(where);
    const x = new Vector3().crossVectors(y, z).normalize();
    return fromAxes(x, y, z);
  }
}

/** The turn that takes the axes to these. */
export function fromAxes(x: Vector3, y: Vector3, z: Vector3): Quaternion {
  const trace = x.x + y.y + z.z;
  const q = new Quaternion();
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    return q.set((y.z - z.y) * s, (z.x - x.z) * s, (x.y - y.x) * s, 0.25 / s);
  }
  if (x.x > y.y && x.x > z.z) {
    const s = 2 * Math.sqrt(1 + x.x - y.y - z.z);
    return q.set(0.25 * s, (y.x + x.y) / s, (z.x + x.z) / s, (y.z - z.y) / s);
  }
  if (y.y > z.z) {
    const s = 2 * Math.sqrt(1 + y.y - x.x - z.z);
    return q.set((y.x + x.y) / s, 0.25 * s, (z.y + y.z) / s, (z.x - x.z) / s);
  }
  const s = 2 * Math.sqrt(1 + z.z - x.x - y.y);
  return q.set((z.x + x.z) / s, (z.y + y.z) / s, 0.25 * s, (x.y - y.x) / s);
}
