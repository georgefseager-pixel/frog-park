/** Your own arms, for shoving, swinging and holding something ready. Out of sight the rest of the time. */
import { Group, MathUtils, Mesh, type PerspectiveCamera } from 'three';
import { solidOf } from '../art/shapes';
import type { TypeKey } from '../items/catalogue';
import { GRASP, yourArms, type BoneName } from '../zombies/figure';

type Turn = readonly [x: number, y: number, z: number];
type Pose = Partial<Record<BoneName, Turn>>;
const NAMES = ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'] as const;

/** Down by your sides, and well out of view. */
const DOWN: Pose = { armL: [0.2, 0, 0.1], armR: [0.2, 0, -0.1] };
/** Something in your right hand, up where you can see it. */
const READY: Pose = { armL: DOWN.armL!, armR: [-1.08, 0, 0.05], foreR: [-1.02, 0, 0], handR: [0.25, 0, 0.3] };
const BRACED: Pose = { armL: [-0.75, 0, 0.06], foreL: [-1.25, -1.4, 0], handL: [0, 0, 0.9], armR: [-0.75, 0, -0.06], foreR: [-1.25, 1.4, 0], handR: [0, 0, -0.9] };
const PUSHED: Pose = { armL: [-1.72, 0, -0.06], foreL: [-0.14, -1.4, 0], handL: [0, 0, 1.2], armR: [-1.72, 0, 0.06], foreR: [-0.14, 1.4, 0], handR: [0, 0, -1.2] };
const WOUND: Pose = { armL: [-0.5, 0, 0.05], foreL: [-0.9, 0, 0], armR: [-2.15, 0, -0.42], foreR: [-1.25, 0, 0], handR: [-0.55, 0, 0] };
const STRUCK: Pose = { armL: [-0.2, 0, 0.1], armR: [-1.12, 0, 0.62], foreR: [-0.12, 0, 0], handR: [0.75, 0, 0] };

/** What each move goes through, and when it gets there, in seconds. */
const MOVES = {
  shove: [[0, DOWN], [0.09, BRACED], [0.2, PUSHED], [0.31, PUSHED], [0.56, DOWN]],
  swing: [[0, READY], [0.13, WOUND], [0.25, STRUCK], [0.38, STRUCK], [0.68, READY]],
} as const satisfies Record<string, readonly (readonly [number, Pose])[]>;
export type Move = keyof typeof MOVES;

export class Arms {
  readonly root = new Group();
  /** With both hands open, and with the right one closed. */
  readonly #open = yourArms(false);
  readonly #closed = yourArms(true);
  readonly #grip = new Group();
  #holding: TypeKey | null = null;
  #move: Move | null = null;
  #time = 0;
  #up = 0;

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

  /** Starts a shove or a swing. */
  go(move: Move): void {
    this.#move = move;
    this.#time = 0;
  }

  #take(weapon: TypeKey | null): void {
    if (weapon === this.#holding) return;
    this.#holding = weapon;
    this.#grip.clear();
    if (!weapon) return;
    const { meshes } = solidOf(weapon, 0);
    const thing = new Group();
    for (const { geometry, material } of meshes) thing.add(new Mesh(geometry, material));
    // It lies along z as it's made, held by the near end.
    const bat = weapon === 'cricketBat';
    thing.rotation.y = bat ? 0 : Math.PI;
    thing.position.set(0, bat ? -0.0155 : -0.01, bat ? 0.135 : 0.11);
    this.#grip.add(thing);
  }

  /** `weapon` is what you'd swing, and `wary` whether there's any need to have it out. */
  step(dt: number, camera: PerspectiveCamera, weapon: TypeKey | null, wary: boolean): void {
    this.#time += dt;
    let pose: Pose = weapon && wary ? READY : DOWN;
    let quick = 9;
    if (this.#move) {
      const stops: readonly (readonly [number, Pose])[] = MOVES[this.#move];
      const next = stops.findIndex(([at]) => at > this.#time);
      if (next < 0) this.#move = null;
      else {
        pose = stops[next]![1];
        quick = 34;
      }
    }
    const wanted = this.#move !== null || (weapon !== null && wary);
    this.#up = MathUtils.clamp(this.#up + (wanted ? dt * 9 : -dt * 3), 0, 1);
    this.root.visible = this.#up > 0;
    if (!this.root.visible) return;
    this.#take(this.#move === 'shove' ? null : weapon);
    const share = 1 - Math.exp(-quick * dt);
    this.#open.mesh.visible = !this.#holding;
    this.#closed.mesh.visible = !!this.#holding;
    for (const { bones } of [this.#open, this.#closed]) {
      for (const name of NAMES) {
        const [x, y, z] = pose[name] ?? [0, 0, 0];
        const { rotation } = bones.get(name)!;
        rotation.set(rotation.x + (x - rotation.x) * share, rotation.y + (y - rotation.y) * share, rotation.z + (z - rotation.z) * share);
      }
    }
    // A narrow screen cuts off whatever's out to the side.
    const narrow = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    this.root.position.set(this.#holding ? -0.09 * narrow : 0, 0, 0).applyQuaternion(camera.quaternion).add(camera.position);
    this.root.quaternion.copy(camera.quaternion);
  }
}
