/** Water standing in the sinks, baths and lavatories of a street, on the few occasions there's any. Each goes down as it's used. */
import { CircleGeometry, Mesh, PlaneGeometry, type Vector3 } from 'three';
import { standingWater } from '../art/water';
import { basinsOf, type Basin } from '../house/plan';
import { STANDING_WATER } from '../tuning';
import type { House } from './house';

export class Basins {
  readonly #all: readonly Basin[];
  readonly #drawn = new Map<number, Mesh>();

  constructor(
    readonly house: House,
    cups: (basin: number) => number,
  ) {
    this.#all = house.plan.name === 'street' ? basinsOf(house.plan) : [];
    this.#all.forEach((_, i) => this.fill(i, cups(i)));
  }

  /** Draws one with this much in it. */
  fill(index: number, cups: number): void {
    const { kind, room, at } = this.#all[index]!;
    const was = this.#drawn.get(index);
    if (cups < 0.05) {
      was?.removeFromParent();
      was?.geometry.dispose();
      this.#drawn.delete(index);
      return;
    }
    const group = this.house.rooms[room]!;
    let mesh = was;
    if (!mesh) {
      mesh = new Mesh(kind === 'toilet' ? new CircleGeometry(0.5, 28) : new PlaneGeometry(1, 1), standingWater());
      mesh.rotation.x = -Math.PI / 2;
      mesh.receiveShadow = true;
      group.add(mesh);
      this.#drawn.set(index, mesh);
    }
    const { x, y, z, wide, deep } = at(Math.min(cups / STANDING_WATER[kind].cups[1], 1));
    mesh.position.set(x, y - group.position.y, z);
    mesh.scale.set(wide, deep, 1);
  }

  /** Which one has this spot in it, out of those with anything in them. */
  at({ x, y, z }: Vector3): number | null {
    for (const index of this.#drawn.keys()) {
      const { low, high } = this.#all[index]!;
      if (x > low[0] - 0.05 && x < high[0] + 0.05 && y > low[1] - 0.08 && y < high[1] + 0.05 && z > low[2] - 0.05 && z < high[2] + 0.05) return index;
    }
    return null;
  }

  /** The house may be used again, so nothing's left behind in it. */
  free(): void {
    for (const mesh of this.#drawn.values()) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    this.#drawn.clear();
  }
}
