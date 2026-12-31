/** The first day: an empty house, a mattress, one full chest, and a heap of other people's furniture. */
import { Quaternion, Vector3 } from 'three';
import type { TypeKey } from '../items/catalogue';
import { drawerOf, type Item } from '../items/store';
import { fillChest } from '../rummage/fill';
import type { Rng } from '../rng';
import { FOLDED, isSpread, type World } from './world';

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);

type Where = { readonly x: number; readonly z: number; readonly face?: number; readonly from?: number; readonly rest?: number };

/** Lowers something onto whatever's below, facing `face` degrees round from the street side. */
export function lower(world: World, type: TypeKey, variation: number, { x, z, face = 0, from = 0.6, rest = 0 }: Where): Item {
  const turn = new Quaternion().setFromAxisAngle(UP, (face * Math.PI) / 180);
  const at = new Vector3(x, from, z);
  // Added in the hands, so that it's never anywhere it shouldn't be.
  const item = world.store.add(type, variation, { place: 'hands', rest });
  if (isSpread(type, rest)) {
    world.toss(item.id, at, turn, rest, new Vector3());
    return item;
  }
  const posed = world.posedFor(item, rest);
  at.y -= world.solids.sweep(posed, at, turn, DOWN, 4) - 0.0004;
  world.place(item.id, { at, turn, posed, wall: false, stable: true }, rest);
  return item;
}

export function furnish(world: World, rng: Rng): void {
  const put = (type: TypeKey, variation: number, x: number, z: number, face = 0, more: Partial<Where> = {}) =>
    lower(world, type, variation, { x, z, face, ...more });

  put('mattress', 0, 1.32, -1.1, 4);
  const chest = put('chest', 0, -1.916, -0.72, 90);
  fillChest(rng).forEach((contents, drawer) => {
    for (const { type, variation } of contents) {
      world.store.add(type, variation, { place: 'container', container: drawerOf(chest.id, drawer) });
    }
  });

  // Left wherever there was room, by people in a hurry.
  put('rug', 1, 4.75, 1.55, 86);
  put('sofa', 0, 4.65, -1.88, 2);
  put('coffeeTable', 0, 4.35, -1.02, 8);
  put('diningTable', 0, 4.95, 0.05, 11);
  put('chair', 0, 5.98, 0.12, 262);
  put('chair', 0, 4.02, 0.02, 97);
  put('chair', 1, 5.1, 0.78, 171);
  put('armchair', 0, 6.6, 0.72, 250);
  put('cabinet', 0, 7.06, -0.55, 270);
  put('television', 0, 7.03, -0.55, 266, { from: 0.8 });
  put('floorLamp', 0, 3.05, -2.05, 0);
  put('chest', 1, 2.624, 2.42, 90);
  put('wardrobe', 0, 3.3, 3.77, 180);
  put('bookcase', 0, 4.35, 3.92, 180);
  put('longcase', 0, 5.15, 3.92, 180);

  put('recordPlayer', 0, 4.3, -1.02, 6);
  put('record', 1, 4.68, -0.99, 20);
  put('record', 0, 4.69, -0.97, 63);
  put('record', 2, 4.66, -0.98, 41);
  put('cushion', 0, 4.28, -1.7, 9, { from: 1.2, rest: 1 });
  put('cushion', 1, 5.12, -1.7, -12, { from: 1.2, rest: 1 });

  put('globe', 0, 5.36, 0.2, 40, { from: 1.2 });
  put('tableLamp', 0, 4.6, -0.12, 10, { from: 1.2 });
  put('radio', 0, 5, -0.12, 14, { from: 1.2 });
  put('book', 0, 4.93, 0.2, 18, { from: 1.2 });
  put('book', 2, 4.94, 0.2, 4, { from: 1.2 });
  put('book', 1, 4.92, 0.21, 33, { from: 1.2 });
  put('book', 3, 4.6, 0.14, -20, { from: 1.2 });
  put('mug', 0, 5.32, -0.18, 130, { from: 1.2 });
  put('vase', 0, 2.79, -0.4, 0, { from: 1.4 });
  put('photo', 0, 2.78, -1.05, 90, { from: 1.4 });

  put('kettle', 0, 7.05, 3.55, 200, { from: 1.2 });
  put('mug', 1, 6.95, 3.25, 80, { from: 1.2 });
  put('mug', 2, 7.08, 3.13, 10, { from: 1.2 });
  put('bottle', 0, 7.1, 1.75, 0, { from: 1.2 });
  put('teaTowel', 0, 6.98, 2.2, 90, { from: 1, rest: FOLDED });

  put('picture', 0, 3.42, 2.72, 12, { rest: 1 });
  put('picture', 1, 3.43, 2.7, -8, { rest: 1 });
  put('picture', 2, 3.4, 2.73, 30, { rest: 1 });
  put('mirror', 0, 3.98, 2.95, 0, { rest: 1 });
  put('wallClock', 0, 3.98, 2.96, 20, { rest: 1 });
  put('stagHead', 0, 4.62, 2.95, 160);
  put('roadSign', 0, 5.3, 3.1, -14, { rest: 1 });
  put('cone', 0, 5.95, 3.55, 15);
  put('plant', 0, 5.75, 2.9, 0);
  put('gnome', 0, 5.3, 2.55, 205);
  put('gnome', 1, 5.62, 2.45, 190);
}
