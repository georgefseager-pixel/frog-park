/** Draws whoever's about, and makes the noises they make. */
import { Frustum, Group, Matrix4, type PerspectiveCamera, Sphere, Vector3 } from 'three';
import { fromVan, onVan, vanBlock } from '../house/plan';
import { outOf } from '../player/walk';
import { Figure, type Ground, type Shown } from './figure';
import type { Horde } from './horde';
import type { Zombie } from './mind';
import { WALL, WINDOW } from './nav';

/** How long one takes to go down out of sight in front of the van, in seconds, how far down that is, and how far it's kept off the front. */
const SINK = { seconds: 0.34, deep: 1.5, off: 0.3 };

/** One the van's going over: where on the van it was hit, and for how long it's been going down. */
type Sinking = { readonly across: number; readonly along: number; time: number; readonly shift: Vector3 };

export class Crowd {
  readonly root = new Group();
  readonly #figures = new Map<Zombie, Figure>();
  readonly #sinking = new Map<Zombie, Sinking>();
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
      this.#sinking.delete(zombie);
    }
    for (const zombie of horde.zombies) {
      let figure = this.#figures.get(zombie);
      if (!figure) {
        this.#figures.set(zombie, (figure = new Figure(zombie.look)));
        this.root.add(figure.root);
      }
      const was = this.#sinking.get(zombie);
      if (was) figure.root.position.sub(was.shift);
      figure.step(dt, this.#clock, viewOf(zombie, horde), this.#ground(horde, zombie.y));
      const lying = zombie.prone ? figure.lying : null;
      if (lying) zombie.lies = { x: lying.x, z: lying.z, y: zombie.y };
      // Under the van's the one place you can't see from in it.
      const under = mirror !== null && lying !== null && this.#goUnder(dt, zombie, figure, lying, horde);
      if (!under) this.#sinking.delete(zombie);
      const { center } = this.#about;
      center.copy(figure.root.position).setY(figure.root.position.y + 0.9);
      const could = shown(zombie) && !(under && this.#sinking.get(zombie)!.time >= SINK.seconds);
      figure.root.visible = could && this.#view.intersectsSphere(this.#about);
      if (mirror && could && !figure.root.visible && this.#behind.intersectsSphere(this.#about)) this.#mirrored.push(figure);
      figure.from(center.distanceTo(camera.position));
      if (figure.stepped) stepped(zombie);
      if (figure.landed) landed(zombie);
    }
  }

  /**
   * Anyone falling where the van is would come up through the floor of it. So they go down against whichever part of it
   * hit them, and out of sight. Says whether that's what's happening to this one.
   */
  #goUnder(dt: number, zombie: Zombie, figure: Figure, lying: Vector3, horde: Horde): boolean {
    const { van } = horde.world;
    let sinking = this.#sinking.get(zombie);
    const { away, nx, nz } = outOf(vanBlock(van), lying.x, lying.z);
    if (away >= 0 && (!sinking || sinking.time >= SINK.seconds)) return false;
    if (!sinking) {
      // Already flat, and it's only the van that's moved.
      const flat = lying.y < horde.floor({ x: lying.x, z: lying.z, y: zombie.y }) + 0.45;
      const out = { x: lying.x + nx * (SINK.off - away), z: lying.z + nz * (SINK.off - away) };
      this.#sinking.set(zombie, (sinking = { ...fromVan(van, out), time: flat ? SINK.seconds : 0, shift: new Vector3() }));
    }
    sinking.time += dt;
    const at = onVan(van, sinking.across, sinking.along);
    const down = Math.min(sinking.time / SINK.seconds, 1);
    sinking.shift.set(at.x - lying.x, -SINK.deep * down * down, at.z - lying.z);
    figure.root.position.add(sinking.shift);
    return true;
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
