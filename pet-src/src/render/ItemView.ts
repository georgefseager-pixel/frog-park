import { type Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import type { Item, ItemKind } from '../brain/PetBrain';
import { occludable } from './Occlusion';

/** Placeholder looks for things on the floor. Real models can replace these later. */
const LOOKS: Record<ItemKind, { color: string; radius: number }> = {
  food: { color: '#c0392b', radius: 0.025 },
  toy: { color: '#3d7bff', radius: 0.035 },
};

/** Draws the food or toy that is currently on the floor, if any. */
export class ItemView {
  private readonly meshes: Record<ItemKind, Mesh>;
  private time = 0;

  constructor(parent: Group) {
    const make = (kind: ItemKind) => {
      const { color, radius } = LOOKS[kind];
      const mesh = new Mesh(new SphereGeometry(radius, 20, 14), occludable(new MeshStandardMaterial({ color, roughness: 0.5 })));
      mesh.visible = false;
      parent.add(mesh);
      return mesh;
    };
    this.meshes = { food: make('food'), toy: make('toy') };
  }

  update(item: Item | null, dt: number): void {
    this.time += dt;
    for (const kind of ['food', 'toy'] as const) {
      const mesh = this.meshes[kind];
      mesh.visible = item?.kind === kind;
      if (!item || item.kind !== kind) continue;
      const radius = LOOKS[kind].radius;
      // Food shrinks as it is eaten; a toy bounces while it is played with.
      const size = kind === 'food' ? Math.max(item.left, 0.05) : 1;
      const bounce = kind === 'toy' && item.left < 1 ? Math.abs(Math.sin(this.time * 9)) * 0.08 : 0;
      mesh.scale.setScalar(size);
      mesh.position.set(item.x, item.y + radius * size + bounce, item.z);
    }
  }
}
