/**
 * The shadows of things that swing. There are several lights, and only one of them gets its shadows drawn again in any frame,
 * so a door on the move is always a little way on from its own shadow. Swinging away from a light it would be standing in it,
 * and go dark and light again until it stopped. So its shadow is drawn a little way ahead of it instead, where it does no harm.
 */
import { type BufferGeometry, DirectionalLight, type Light, Matrix4, Mesh, type Object3D, type SpotLight, Vector3 } from 'three';

/** Something that swings about its own origin. */
export type Swinger = Object3D;

type Turn = { x: number; y: number; readonly middle: Vector3; lead: { readonly x: number; readonly y: number } | null };

/** How far ahead to look, beyond as far as it'll have got, and the least and most that can be, in radians. */
const AHEAD = { more: 1.4, least: 0.14, most: 0.6 } as const;

export class Swings {
  readonly #turns = new WeakMap<Swinger, Turn>();
  readonly #going = new Set<Swinger>();

  /** Once a frame, when everything's where it's going to be drawn. `frames` is how many go by before the same light's drawn again. */
  step(things: Iterable<Swinger>, frames: number): void {
    this.#going.clear();
    for (const thing of things) {
      const { x, y } = thing.rotation;
      let turn = this.#turns.get(thing);
      if (!turn) this.#turns.set(thing, (turn = { x, y, middle: middleOf(thing), lead: null }));
      const ahead = (by: number) => (Math.abs(by) < 1e-5 ? 0 : Math.sign(by) * Math.min(Math.max(Math.abs(by) * frames * AHEAD.more, AHEAD.least), AHEAD.most));
      const lead = { x: ahead(x - turn.x), y: ahead(y - turn.y) };
      turn.lead = lead.x || lead.y ? lead : null;
      if (turn.lead) this.#going.add(thing);
      Object.assign(turn, { x, y });
    }
  }

  /** Draws the shadows of whichever lights are due, with anything that's swinging away from them moved on a little. */
  cast(lights: readonly Light[], draw: () => void): void {
    const light = lights.find((each): each is SpotLight | DirectionalLight => 'shadow' in each && (each as SpotLight).shadow.needsUpdate);
    if (!this.#going.size || !light) return draw();
    const moved: Swinger[] = [];
    for (const thing of this.#going) {
      const { middle, lead } = this.#turns.get(thing)!;
      const now = middle.clone().applyMatrix4(thing.matrixWorld);
      const way = light instanceof DirectionalLight ? light.target.getWorldPosition(new Vector3()).sub(light.getWorldPosition(new Vector3())) : now.clone().sub(light.getWorldPosition(new Vector3()));
      const turn = (share: number) => {
        thing.rotation.x += lead!.x * share;
        thing.rotation.y += lead!.y * share;
        thing.updateWorldMatrix(false, true);
      };
      turn(1);
      if (middle.clone().applyMatrix4(thing.matrixWorld).sub(now).dot(way) > 0) moved.push(thing);
      else turn(-1);
    }
    draw();
    for (const thing of moved) {
      const { x, y } = this.#turns.get(thing)!;
      thing.rotation.x = x;
      thing.rotation.y = y;
      thing.updateWorldMatrix(false, true);
    }
  }
}

/** About the middle of it, as it's made, and not where it happens to be. Its corners may have been let go of by now, but the ball round each part is kept. */
function middleOf(thing: Object3D): Vector3 {
  thing.updateWorldMatrix(true, true);
  const middle = new Vector3();
  let all = 0;
  thing.traverse((part) => {
    const ball = part instanceof Mesh ? (part.geometry as BufferGeometry).boundingSphere : null;
    if (!ball) return;
    middle.add(ball.center.clone().applyMatrix4(part.matrixWorld).multiplyScalar(ball.radius));
    all += ball.radius;
  });
  return all ? middle.divideScalar(all).applyMatrix4(new Matrix4().copy(thing.matrixWorld).invert()) : middle;
}
