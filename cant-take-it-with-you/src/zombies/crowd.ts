/** Draws whoever's about, and makes the noises they make. */
import { Group } from 'three';
import { outOf } from '../player/walk';
import { Figure, type Ground, type Shown } from './figure';
import type { Horde } from './horde';
import type { Zombie } from './mind';
import { WINDOW } from './nav';

export class Crowd {
  readonly root = new Group();
  readonly #figures = new Map<Zombie, Figure>();
  #clock = 0;

  /** `shown` is whether one could be seen from where you are, and `stepped` is told when one puts a foot down, and `landed` when one hits the floor. */
  step(dt: number, horde: Horde, shown: (zombie: Zombie) => boolean, stepped: (zombie: Zombie) => void, landed: (zombie: Zombie) => void): void {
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
      }
      const visible = shown(zombie);
      figure.step(dt, this.#clock, viewOf(zombie), this.#ground(horde, zombie.y));
      figure.root.visible = visible;
      if (figure.stepped) stepped(zombie);
      if (figure.landed) landed(zombie);
    }
  }

  #ground(horde: Horde, y: number): Ground {
    return {
      floor: ({ x, z }) => horde.floor({ x, z, y }),
      near: (at, reach) => horde.world.groundAt(y).blocks.filter((block) => outOf(block, at.x, at.z).away < reach),
    };
  }
}

const viewOf = (zombie: Zombie): Shown => {
  const { x, z, yaw, mood, time, span, pace, hunting, lift, thumps, struck, blow, gate } = zombie;
  return { x, z, yaw, mood, time, span, pace, hunting, lift, thumps, struck, blow, glass: gate !== null && gate >= WINDOW };
};
