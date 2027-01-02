/** Bits of wood that fly off something, land, and lie about where they fell. */
import { Color, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, BoxGeometry, Quaternion, Vector3 } from 'three';

/** How many there can be. The oldest goes first. */
const MOST = 90;
const GRAVITY = 9.8;

type Chip = {
  readonly at: Vector3;
  readonly going: Vector3;
  readonly turn: Quaternion;
  readonly spin: Vector3;
  readonly size: Vector3;
  floor: number;
  lying: boolean;
};

export class Chips {
  readonly root = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.95 }), MOST);
  readonly #chips: Chip[] = [];
  #next = 0;

  constructor() {
    this.root.count = 0;
    this.root.visible = false;
    this.root.frustumCulled = false;
    this.root.receiveShadow = true;
  }

  /** Whether any are still in the air. */
  get flying(): boolean {
    return this.#chips.some(({ lying }) => !lying);
  }

  /** From about `at`, `across` either side of it, going `way`. `hard` is from 0 to 1. */
  burst(at: Vector3, along: { readonly x: number; readonly z: number }, across: number, way: { readonly x: number; readonly z: number }, many: number, hard: number, floor: number, colours: readonly string[]): void {
    const any = (most: number) => (Math.random() * 2 - 1) * most;
    for (let i = 0; i < many; i++) {
      const aside = any(across);
      // Mostly slivers, and now and then a proper lump.
      const long = Math.random() < 0.2 ? 0.09 + Math.random() * 0.13 : 0.025 + Math.random() * 0.06;
      const speed = (0.5 + Math.random() * 1.6) * (0.6 + hard);
      const chip: Chip = {
        at: new Vector3(at.x + along.x * aside + way.x * 0.04, at.y + any(0.34), at.z + along.z * aside + way.z * 0.04),
        going: new Vector3(way.x * speed + any(0.55), 0.4 + Math.random() * 1.5 * (0.5 + hard), way.z * speed + any(0.55)),
        turn: new Quaternion().setFromEuler(new Euler(any(3), any(3), any(3))),
        spin: new Vector3(any(14), any(14), any(14)),
        size: new Vector3(long, 0.004 + Math.random() * 0.007, 0.008 + Math.random() * 0.016),
        floor: floor + 0.003 + (this.#next % 7) * 0.0006,
        lying: false,
      };
      this.#chips[this.#next] = chip;
      this.root.setColorAt(this.#next, new Color(colours[Math.floor(Math.random() * colours.length)]!));
      this.#next = (this.#next + 1) % MOST;
    }
    this.root.count = this.#chips.length;
    this.root.visible = true;
    this.root.instanceColor!.needsUpdate = true;
    this.#place();
  }

  step(dt: number): void {
    if (!this.flying) return;
    for (const chip of this.#chips) {
      if (chip.lying) continue;
      chip.going.y -= GRAVITY * dt;
      chip.at.addScaledVector(chip.going, dt);
      const { x, y, z } = chip.spin;
      chip.turn.premultiply(new Quaternion().setFromEuler(new Euler(x * dt, y * dt, z * dt)));
      if (chip.at.y > chip.floor) continue;
      chip.at.y = chip.floor;
      if (chip.going.y < -1.1) {
        // One small bounce.
        chip.going.set(chip.going.x * 0.45, -chip.going.y * 0.22, chip.going.z * 0.45);
        chip.spin.multiplyScalar(0.5);
        continue;
      }
      // Flat on its widest side, whichever way round it ended up.
      const heading = new Vector3(1, 0, 0).applyQuaternion(chip.turn);
      chip.turn.setFromAxisAngle(new Vector3(0, 1, 0), Math.atan2(-heading.z, heading.x));
      chip.lying = true;
    }
    this.#place();
  }

  #place(): void {
    const matrix = new Matrix4();
    this.#chips.forEach(({ at, turn, size }, i) => this.root.setMatrixAt(i, matrix.compose(at, turn, size)));
    this.root.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.geometry.dispose();
    (this.root.material as MeshStandardMaterial).dispose();
    this.root.dispose();
  }
}
