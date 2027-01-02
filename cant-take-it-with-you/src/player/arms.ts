/** Your own arms: holding something ready, swinging, shoving, and pushing one of them off you. Out of sight the rest of the time. */
import { Group, MathUtils, Matrix4, Mesh, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { solidOf } from '../art/shapes';
import { type TypeKey, typeOf } from '../items/catalogue';
import { armShape, GRASP, yourArms, type BoneName } from '../zombies/figure';

type Turn = readonly [x: number, y: number, z: number];
type Pose = Partial<Record<BoneName, Turn>>;
const NAMES = ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'] as const;

/** Down by your sides, and well out of view. */
const DOWN: Pose = { armL: [0.2, 0, 0.1], armR: [0.2, 0, -0.1] };
/** Something in your right hand: carried low, and up ready to use. And hanging, when you're worn out. */
const CARRIED: Pose = { armL: DOWN.armL!, armR: [-0.66, 0, 0.02], foreR: [-1.02, 0, 0], handR: [0.1, 0, 0.3] };
const READY: Pose = { armL: [-0.9, 0, 0.1], foreL: [-1.1, -0.6, 0], armR: [-1.14, 0, 0.03], foreR: [-1.16, 0, 0], handR: [0.12, 0, 0.24] };
const TIRED: Pose = { armL: DOWN.armL!, armR: [-0.62, 0, 0.1], foreR: [-0.72, 0, 0], handR: [0.5, 0, 0.35] };
const BRACED: Pose = { armL: [-0.75, 0, 0.06], foreL: [-1.25, -1.4, 0], handL: [0, 0, 0.9], armR: [-0.75, 0, -0.06], foreR: [-1.25, 1.4, 0], handR: [0, 0, -0.9] };
const PUSHED: Pose = { armL: [-1.72, 0, -0.06], foreL: [-0.14, -1.4, 0], handL: [0, 0, 1.2], armR: [-1.72, 0, 0.06], foreR: [-0.14, 1.4, 0], handR: [0, 0, -1.2] };
/** Hands flat against somebody's chest, holding them off, and giving a heave. */
const HOLDING: Pose = { armL: [-1.18, 0, 0.1], foreL: [-0.95, -1.4, 0], handL: [0, 0, 1.1], armR: [-1.18, 0, -0.1], foreR: [-0.95, 1.4, 0], handR: [0, 0, -1.1] };
const HEAVED: Pose = { armL: [-1.5, 0, 0.02], foreL: [-0.42, -1.4, 0], handL: [0, 0, 1.25], armR: [-1.5, 0, -0.02], foreR: [-0.42, 1.4, 0], handR: [0, 0, -1.25] };
/** From the right, across: drawn back, as it lands, and following through. */
const WOUND: Pose = { armL: [-0.5, 0, 0.05], foreL: [-0.9, 0, 0], armR: [-1.22, 0, -0.06], foreR: [-1.34, 0, 0], handR: [0, 0, -0.1] };
const STRUCK: Pose = { armL: [-0.2, 0, 0.1], armR: [-1.48, 0, 0.25], foreR: [-0.42, 0, 0], handR: [0.55, 0, 0.5] };
const CARRIED_ON: Pose = { armL: [-0.1, 0, 0.1], armR: [-1.12, 0, 0.78], foreR: [-0.4, 0, 0], handR: [0.6, 0, 1] };
/** And back again from the left. */
const BACK_WOUND: Pose = { armL: [-0.4, 0, 0.05], foreL: [-0.7, 0, 0], armR: [-1.25, 0, 0.6], foreR: [-0.95, 0, 0], handR: [0.1, 0, 1.2] };
const BACK_STRUCK: Pose = { armL: [-0.2, 0, 0.1], armR: [-1.46, 0, 0.15], foreR: [-0.44, 0, 0], handR: [0.5, 0, 0] };
const BACK_ON: Pose = { armL: [-0.1, 0, 0.1], armR: [-1.1, 0, -0.42], foreR: [-0.42, 0, 0], handR: [0.5, 0, -0.5] };
/** Straight down, at something on the floor. */
const RAISED: Pose = { armL: [-0.9, 0, 0.05], foreL: [-1.1, 0, 0], armR: [-2.75, 0, 0.06], foreR: [-0.95, 0, 0], handR: [-0.7, 0, 0] };
const BROUGHT_DOWN: Pose = { armL: [-0.2, 0, 0.1], armR: [-0.92, 0, 0.16], foreR: [-0.06, 0, 0], handR: [0.95, 0, 0] };

/** Both hands down on top of a wall, and off it. */
const PLANTED: Pose = { armL: [-1.3, 0, 0.12], foreL: [-0.5, -0.9, 0], handL: [-0.5, 0, 0.3], armR: [-1.3, 0, -0.12], foreR: [-0.5, 0.9, 0], handR: [-0.5, 0, -0.3] };
const PRESSED: Pose = { armL: [-0.9, 0, 0.2], foreL: [-0.2, -0.9, 0], handL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.2], foreR: [-0.2, 0.9, 0], handR: [-0.9, 0, -0.3] };

/** What each move goes through, and when it gets there, as shares of the whole of it. The blow lands at 0.34. */
const MOVES = {
  shove: [[0.16, BRACED], [0.34, PUSHED], [0.55, PUSHED], [1, DOWN]],
  heave: [[0.4, HEAVED], [1, HOLDING]],
  vault: [[0.2, PLANTED], [0.55, PRESSED], [1, DOWN]],
  forehand: [[0.19, WOUND], [0.34, STRUCK], [0.5, CARRIED_ON], [1, READY]],
  backhand: [[0.19, BACK_WOUND], [0.34, BACK_STRUCK], [0.5, BACK_ON], [1, READY]],
  overhead: [[0.21, RAISED], [0.34, BROUGHT_DOWN], [0.52, BROUGHT_DOWN], [1, READY]],
} as const satisfies Record<string, readonly (readonly [number, Pose])[]>;
export type Move = keyof typeof MOVES;

/** How you're holding yourself when you aren't in the middle of anything. */
export type Bearing = 'away' | 'carrying' | 'ready' | 'tired' | 'held';

/** An arm hanging straight, from the shoulder down: where it hangs from, the elbow, and the wrist. And a hand laid flat on top of something, thumbs in. */
const HANGS = [1, -1].map((side) => {
  const [shoulder, elbow, wrist] = [[0.175, 1.395, -0.015], [0.222, 1.125, -0.02], [0.243, 0.885, 0.01]].map(([x, y, z]) => new Vector3(x! * side, y, z)) as [Vector3, Vector3, Vector3];
  const flat = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, side, 0), new Vector3(0, 0, -1), new Vector3(-side, 0, 0)));
  const over = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.5);
  return { side, shoulder, upper: elbow.clone().sub(shoulder), fore: wrist.clone().sub(elbow), hand: over.multiply(flat), names: side > 0 ? (['armL', 'foreL', 'handL'] as const) : (['armR', 'foreR', 'handR'] as const) };
});

export class Arms {
  /** Where each hand has hold of something, out in the world, left first, and how firmly, from 0 to 1. */
  readonly grasp = { at: [new Vector3(), new Vector3()] as const, firm: 0 };
  readonly root = new Group();
  /** With both hands open, and with the right one closed. */
  readonly #open = yourArms(false);
  readonly #closed = yourArms(true);
  readonly #grip = new Group();
  #holding: TypeKey | null = null;
  #move: Move | null = null;
  #time = 0;
  #long = 1;
  /** Which part of the move you're in, and how your arms were when it started. */
  #stop = -1;
  readonly #was = new Map<BoneName, Turn>();
  #up = 0;
  #sway = 0;

  constructor() {
    for (const { mesh } of [this.#open, this.#closed]) {
      mesh.receiveShadow = false;
      // Your shoulders are a little under and behind your eyes, and a body faces the other way from a camera.
      mesh.rotation.y = Math.PI;
      mesh.position.set(0, -1.66, 0.09);
      this.root.add(mesh);
    }
    this.#closed.bones.get('handR')!.add(this.#grip);
    // From the wrist, which is where a hand hangs from.
    this.#grip.position.set(GRASP.x + 0.243, GRASP.y - 0.885, GRASP.z - 0.01);
    this.root.visible = false;
  }

  /** Your arms, in long sleeves or short ones. */
  dress(bare: boolean): void {
    this.#open.mesh.geometry = armShape(false, bare);
    this.#closed.mesh.geometry = armShape(true, bare);
  }

  /** Starts a move, to take this many seconds. */
  go(move: Move, seconds: number): void {
    this.#move = move;
    this.#time = 0;
    this.#stop = -1;
    this.#long = seconds;
  }

  #take(weapon: TypeKey | null): void {
    if (weapon === this.#holding) return;
    this.#holding = weapon;
    this.#grip.clear();
    if (!weapon) return;
    const { meshes } = solidOf(weapon, 0);
    const thing = new Group();
    for (const { geometry, material } of meshes) thing.add(new Mesh(geometry, material));
    // It lies along z as it's made, held by one end or the other.
    const [up, along] = typeOf(weapon).weapon!.grip ?? [0.01, 0.11];
    thing.rotation.y = along < 0 ? 0 : Math.PI;
    thing.position.set(0, -up, Math.abs(along));
    this.#grip.add(thing);
  }

  /** `weapon` is what's in your hand, and `stride` how far through a step you are. */
  step(dt: number, camera: PerspectiveCamera, weapon: TypeKey | null, bearing: Bearing, stride = 0, strain = 0): void {
    this.#time += dt / this.#long;
    this.#sway += dt;
    let pose: Pose = { away: DOWN, carrying: CARRIED, ready: READY, tired: TIRED, held: HOLDING }[bearing];
    const quick = bearing === 'held' ? 16 : 8;
    /** How far between how your arms were and the next pose, in a move. They drift there the rest of the time. */
    let along: number | null = null;
    if (this.#move) {
      const stops: readonly (readonly [number, Pose])[] = MOVES[this.#move];
      const next = stops.findIndex(([at]) => at > this.#time);
      if (next < 0) this.#move = null;
      else {
        pose = stops[next]![1];
        if (next !== this.#stop) {
          this.#stop = next;
          for (const name of NAMES) {
            const { x, y, z } = this.#closed.bones.get(name)!.rotation;
            this.#was.set(name, [x, y, z]);
          }
        }
        const from = stops[next - 1]?.[0] ?? 0;
        const t = MathUtils.clamp((this.#time - from) / (stops[next]![0] - from), 0, 1);
        // Gathers speed as it comes through, and eases into everything else.
        along = next === 1 ? t ** 1.7 : next === 2 ? 1 - (1 - t) ** 2 : MathUtils.smoothstep(t, 0, 1);
      }
    }
    const { firm } = this.grasp;
    const wanted = this.#move !== null || bearing !== 'away' || firm > 0;
    this.#up = MathUtils.clamp(this.#up + (wanted ? dt * 9 : -dt * 3), 0, 1);
    this.root.visible = this.#up > 0;
    if (!this.root.visible) return;
    this.#take(this.#move === 'shove' || this.#move === 'heave' || bearing === 'held' || firm > 0 ? null : weapon);
    const share = 1 - Math.exp(-quick * dt);
    this.#open.mesh.visible = !this.#holding;
    this.#closed.mesh.visible = !!this.#holding;
    for (const { bones } of [this.#open, this.#closed]) {
      for (const name of NAMES) {
        const [x, y, z] = pose[name] ?? [0, 0, 0];
        const { rotation } = bones.get(name)!;
        const [a, b, c] = along === null ? [rotation.x, rotation.y, rotation.z] : this.#was.get(name)!;
        const by = along ?? share;
        rotation.set(a + (x - a) * by, b + (y - b) * by, c + (z - c) * by);
      }
    }
    // A narrow screen cuts off whatever's out to the side.
    const narrow = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    const breath = Math.sin(this.#sway * (bearing === 'tired' ? 5.2 : 1.7)) * (bearing === 'tired' ? 0.011 : 0.003);
    const shake = strain * Math.sin(this.#sway * 31) * 0.008;
    this.root.position
      .set((this.#holding ? -0.09 * narrow : 0) + Math.sin(stride) * 0.009 + shake, -Math.abs(Math.cos(stride)) * 0.011 + breath, 0)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    this.root.quaternion.copy(camera.quaternion);
    if (firm > 0) this.#hold(firm);
  }

  /** Bends both arms so that the hands stay where they've got hold, whatever the rest of you is doing. */
  #hold(firm: number): void {
    const { mesh, bones } = this.#open;
    this.root.updateMatrixWorld();
    // Your shoulders go wherever leaves your arms all but straight. Nobody can see them, and a bent elbow is all you'd see otherwise.
    const reach = HANGS.map(({ side, shoulder }) => this.grasp.at[side > 0 ? 0 : 1].clone().sub(mesh.localToWorld(shoulder.clone())));
    const short = Math.max(...reach.map((to) => to.length())) - 0.505;
    if (short > -0.3) {
      this.root.position.addScaledVector(reach[0]!.add(reach[1]!).normalize(), short * firm);
      this.root.updateMatrixWorld();
    }
    for (const { side, shoulder, upper, fore, hand, names } of HANGS) {
      const to = mesh.worldToLocal(this.grasp.at[side > 0 ? 0 : 1].clone()).sub(shoulder);
      const [a, b] = [upper.length(), fore.length()];
      const far = MathUtils.clamp(to.length(), 0.12, a + b - 0.004);
      to.normalize();
      // The elbow goes down and out, as far as it has to.
      const out = new Vector3(side * 0.55, -1, -0.15);
      out.addScaledVector(to, -out.dot(to)).normalize();
      const along = (a * a - b * b + far * far) / (2 * far);
      const elbow = to.clone().multiplyScalar(along).addScaledVector(out, Math.sqrt(Math.max(a * a - along * along, 0)));
      const wrist = to.multiplyScalar(far).sub(elbow).normalize();
      const first = new Quaternion().setFromUnitVectors(upper.clone().normalize(), elbow.normalize());
      const second = new Quaternion().setFromUnitVectors(fore.clone().normalize().applyQuaternion(first), wrist).multiply(first);
      const turns = [first, first.clone().invert().multiply(second), second.clone().invert().multiply(hand)];
      names.forEach((name, i) => bones.get(name)!.quaternion.slerp(turns[i]!, firm));
    }
  }
}
