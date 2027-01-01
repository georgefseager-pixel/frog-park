/** Your own right leg, for bringing your foot down on somebody. Out of sight the rest of the time. */
import { Group, MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import { yourLegs } from '../zombies/figure';
import { SHIN, THIGH } from '../zombies/pose';

/** Where your ankle goes, from the floor under you: to the right, up, and out in front. Standing, and drawn up. */
const STANDING = new Vector3(0.12, 0.085, -0.05);
const DRAWN_UP = new Vector3(0.13, 0.66, 0.4);
/** You sink a little as you do it. */
const HIP = new Vector3(0.1, 0.85, -0.02);
/** Which way your knee goes: out to the side, so that you can see your foot past it. */
const KNEE = new Vector3(0.6, 0.2, 0.95).normalize();
/** How long it stays down, and how long it takes to get back under you, in seconds. */
const STAYS = 0.15;
const BACK = 0.34;

export class Leg {
  readonly root = new Group();
  readonly #mine = yourLegs();
  #lands = 0;
  #time = Infinity;
  readonly #down = new Vector3();

  constructor() {
    const { mesh } = this.#mine;
    mesh.receiveShadow = false;
    // A body faces the other way from a camera.
    mesh.rotation.y = Math.PI;
    this.root.add(mesh);
    this.root.visible = false;
  }

  /** Waits, and then brings it down in this many seconds, that far in front, and that far off the floor. */
  go(wait: number, seconds: number, out: number, up: number): void {
    this.#lands = seconds;
    this.#time = -wait;
    this.#down.set(0.05, up + 0.085, out);
  }

  /** `at` is where you're standing, and `yaw` which way it's going. */
  step(dt: number, at: { readonly x: number; readonly y: number; readonly z: number }, yaw: number): void {
    this.#time += dt;
    const over = this.#time - this.#lands - STAYS;
    this.root.visible = this.#time > 0 && over < BACK;
    if (!this.root.visible) return;
    this.root.position.set(at.x, at.y, at.z);
    this.root.rotation.y = yaw;
    const lift = this.#lands * 0.6;
    const t = this.#time;
    const to = new Vector3();
    let toes = 0;
    if (t < lift) {
      const share = MathUtils.smoothstep(t / lift, 0, 1);
      to.lerpVectors(STANDING, DRAWN_UP, share);
      toes = share * 0.3;
    } else if (over < 0) {
      const share = Math.min((t - lift) / (this.#lands - lift), 1) ** 1.7;
      to.lerpVectors(DRAWN_UP, this.#down, share);
      toes = (1 - share) * 0.3;
    } else {
      // Back under you, and not through whoever that is.
      const share = MathUtils.smoothstep(over / BACK, 0, 1);
      to.lerpVectors(this.#down, STANDING, share);
      to.y += Math.sin(share * Math.PI) * 0.14;
    }
    this.#reach(to, toes);
  }

  /** Bends hip and knee to put your ankle somewhere. `toes` is how far up they are. */
  #reach(to: Vector3, toes: number): void {
    // The mesh faces along z with its right side at less than nothing.
    const turned = ({ x, y, z }: Vector3) => new Vector3(-x, y, z);
    const way = turned(to).sub(turned(HIP));
    const far = Math.min(way.length(), (THIGH + SHIN) * 0.995);
    way.normalize();
    const out = turned(KNEE).addScaledVector(way, -turned(KNEE).dot(way)).normalize();
    const hip = Math.acos((THIGH ** 2 + far ** 2 - SHIN ** 2) / (2 * THIGH * far));
    const knee = Math.PI - Math.acos((THIGH ** 2 + SHIN ** 2 - far ** 2) / (2 * THIGH * SHIN));
    const up = way.clone().multiplyScalar(-Math.cos(hip)).addScaledVector(out, -Math.sin(hip));
    const ahead = out.addScaledVector(up, -out.dot(up)).normalize();
    const { bones } = this.#mine;
    const thigh = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(up, ahead), up, ahead));
    const shin = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), knee);
    bones.get('legR')!.quaternion.copy(thigh);
    bones.get('shinR')!.quaternion.copy(shin);
    bones.get('footR')!.quaternion.copy(thigh.multiply(shin).invert()).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -toes));
  }
}
