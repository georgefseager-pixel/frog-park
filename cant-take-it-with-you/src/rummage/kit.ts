/** What you've got on to put things in, lying open: your bag, and any pockets or anything round your waist beside it. */
import { Group, type Material, Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import { putAway } from '../art/paint';
import { typeOf } from '../items/catalogue';
import type { Item } from '../items/store';
import { type BagKey, openBag, openPocket } from '../scene/bags';
import type { Laid } from './pockets';

/** Lets go of something that was made for this and nothing else. */
function throwAway(object: Object3D): void {
  object.traverse((each) => {
    const mesh = each as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    (mesh.material as Material).dispose();
  });
}

export class Kit {
  readonly root = new Group();
  #parts = new Map<string, Group>();

  /** Draws whatever you're wearing now, where it goes. The middle of the bag's squares is the middle of it all. */
  wear(worn: readonly Item[], laid: readonly Laid[]): void {
    const old = this.#parts;
    this.#parts = new Map();
    const draw = (key: string, build: () => Group) => {
      const part = old.get(key) ?? build();
      old.delete(key);
      this.#parts.set(key, part);
      this.root.add(part);
      return part;
    };
    const look = ({ type, variation }: Item) => typeOf(type).variations[variation]!.look;
    const bag = worn.find(({ type }) => typeOf(type).wear!.holds);
    const [type, colour] = bag ? [bag.type as BagKey, look(bag)] : (['rucksack', 'olive'] as const);
    draw(`${type}-${colour}`, () => openBag(type, colour));
    for (const { pocket, x, z, round } of laid) {
      const on = pocket && worn.find((each) => typeOf(each.type).wear!.pockets?.some(({ key }) => key === pocket.key));
      if (!on) continue;
      const part = draw(`${on.type}-${look(on)}-${pocket.key}`, () => openPocket(on.type, look(on), pocket));
      part.position.set(x, 0, z);
      part.rotation.y = round ? Math.PI / 2 : 0;
    }
    for (const part of old.values()) {
      part.removeFromParent();
      // Nobody will look at its lining again for a while.
      part.traverse((each) => {
        const { map } = ((each as Mesh).material ?? {}) as Partial<MeshStandardMaterial>;
        if (map && each.userData.lining) putAway(map);
      });
      throwAway(part);
    }
  }
}
