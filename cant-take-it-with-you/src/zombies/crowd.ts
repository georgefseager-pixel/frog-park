/** Draws whoever's about, and makes the noises they make. */
import { Group } from 'three';
import { Figure } from './figure';
import type { Horde } from './horde';
import type { Zombie } from './mind';

export class Crowd {
  readonly root = new Group();
  readonly #figures = new Map<Zombie, Figure>();
  #clock = 0;

  /** `shown` is whether one could be seen from where you are, and `stepped` is told when one puts a foot down. */
  step(dt: number, horde: Horde, shown: (zombie: Zombie) => boolean, stepped: (zombie: Zombie) => void): void {
    this.#clock += dt;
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
        figure.root.position.y = horde.floor(zombie);
      }
      const { root } = figure;
      figure.step(dt, this.#clock, zombie.mood, zombie.time, zombie.pace, zombie.hunting);
      root.position.set(zombie.x, root.position.y + (horde.floor(zombie) - root.position.y) * (1 - Math.exp(-8 * dt)), zombie.z);
      root.rotation.y = zombie.yaw;
      root.visible = shown(zombie);
      if (figure.stepped) stepped(zombie);
    }
  }
}
