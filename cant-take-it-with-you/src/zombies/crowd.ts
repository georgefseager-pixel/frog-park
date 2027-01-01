/** Draws whoever's about, and makes the noises they make. */
import { Frustum, Group, Matrix4, type PerspectiveCamera, Sphere, Vector3 } from 'three';
import { outOf } from '../player/walk';
import { Figure, type Ground, type Shown } from './figure';
import type { Horde } from './horde';
import type { Zombie } from './mind';
import { WALL, WINDOW } from './nav';

export class Crowd {
  readonly root = new Group();
  readonly #figures = new Map<Zombie, Figure>();
  #clock = 0;
  readonly #view = new Frustum();
  readonly #behind = new Frustum();
  /** Whoever's only to be seen in the mirror. */
  readonly #mirrored: Figure[] = [];
  /** Anyone fits inside this, standing up or lying down. */
  readonly #about = new Sphere(new Vector3(), 2);

  /**
   * `mirror` is what's looking back out of the van, if you're in it. `shown` is whether one could be seen from where
   * you are, `stepped` is told when one puts a foot down, and `landed` when one hits the floor.
   */
  step(dt: number, camera: PerspectiveCamera, mirror: PerspectiveCamera | null, horde: Horde, shown: (zombie: Zombie) => boolean, stepped: (zombie: Zombie) => void, landed: (zombie: Zombie) => void): void {
    this.#clock += dt;
    this.#view.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (mirror) this.#behind.setFromProjectionMatrix(new Matrix4().multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse));
    this.#mirrored.length = 0;
    for (const [zombie, figure] of this.#figures) {
      if (horde.zombies.includes(zombie)) continue;
      figure.root.removeFromParent();
      this.#figures.delete(zombie);
    }
    for (const zombie of horde.zombies) {
      let figure = this.#figures.get(zombie);
      if (!figure) {
        this.#figures.set(zombie, (figure = new Figure(zombie.look)));
        this.root.add(figure.root);
      }
      figure.step(dt, this.#clock, viewOf(zombie, horde), this.#ground(horde, zombie.y));
      const { center } = this.#about;
      center.copy(figure.root.position).setY(figure.root.position.y + 0.9);
      const could = shown(zombie);
      figure.root.visible = could && this.#view.intersectsSphere(this.#about);
      if (mirror && could && !figure.root.visible && this.#behind.intersectsSphere(this.#about)) this.#mirrored.push(figure);
      figure.from(center.distanceTo(camera.position));
      const lying = zombie.prone ? figure.lying : null;
      if (lying) zombie.lies = { x: lying.x, z: lying.z, y: zombie.y };
      if (figure.stepped) stepped(zombie);
      if (figure.landed) landed(zombie);
    }
  }

  /** Draws what's in the mirror, with everyone who's in it. */
  reflected(draw: () => void): void {
    for (const { root } of this.#mirrored) root.visible = true;
    draw();
    for (const { root } of this.#mirrored) root.visible = false;
  }

  #ground(horde: Horde, y: number): Ground {
    return {
      floor: ({ x, z }) => horde.floor({ x, z, y }),
      near: (at, reach) => horde.world.groundAt(y).blocks.filter((block) => outOf(block, at.x, at.z).away < reach),
    };
  }
}

const viewOf = (zombie: Zombie, horde: Horde): Shown => {
  const { x, z, yaw, mood, time, span, pace, hunting, lift, thumps, struck, blow, gate } = zombie;
  return { x, z, yaw, mood, time, span, pace, hunting, lift, thumps, struck, blow, glass: gate !== null && gate >= WINDOW && gate < WALL, under: zombie.under, flat: zombie.hunting || zombie.roused ? horde.flatBy(zombie) : null };
};
