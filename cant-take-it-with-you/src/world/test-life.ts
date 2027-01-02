/** `?test=home`: an evening at home with plenty to do and plenty to do it with, for trying out everything that makes it one. Never saved. */
import { typeOf, type TypeKey } from '../items/catalogue';
import { drawerOf, type Item } from '../items/store';
import type { Journey } from '../journey';
import { hangUp, lower } from './furnish';
import type { World } from './world';

export function setOutHome({ store, works, life }: Journey, world: World): void {
  const put = (type: TypeKey, x: number, z: number, face = 0, variation = 0, from = 0.02): Item => lower(world, type, variation, { x, z, face, from });
  const up = 1.3;
  const fit = (into: Item, type: TypeKey, variation = 0) => store.add(type, variation, { place: 'container', container: drawerOf(into.id, (typeOf(into.type).drawers ?? 0) + works.slotFor(into.id, type)!.index) });
  const look = (type: TypeKey, name: string) => typeOf(type).variations.findIndex((each) => each.look === name);

  const generator = put('generator', 5.9, -1.75, 180);
  works.give(generator.id, 'fuel', 4);
  fit(generator, 'extensionLead');
  store.mark(generator.id, { on: true });
  store.mark(put('jerrycan', 5.3, -1.9).id, { level: { fuel: 8 } });

  put('coffeeTable', 4.35, 3.7, 180);
  put('television', 4.1, 3.72, 180, 0, up);
  const films = put('filmPlayer', 4.66, 3.7, 180, 0, up);
  fit(films, 'film', 4);
  [0, 1, 2, 3, 5, 6, 7].forEach((variation, i) => put('film', 3.3 + (i % 2) * 0.17, 3.9 - Math.floor(i / 2) * 0.22, 0, variation));
  put('sofa', 4.3, 1.7, 0);

  const stool = put('bedside', 5.7, 3.75, 180);
  put('recordPlayer', 5.7, 3.75, 180, 0, up);
  [0, 3, 6, 9].forEach((variation, i) => put('record', 6.5, 3.9 - i * 0.36, 0, variation));
  void stool;

  put('diningTable', 4.6, -0.5);
  const on = (type: TypeKey, x: number, z: number, variation = 0) => put(type, 4.6 + x, -0.5 + z, 0, variation, up);
  on('plate', -0.45, 0.15);
  on('mug', -0.2, 0.2);
  on('cards', 0, 0.22);
  on('cigarettes', 0.15, 0.22);
  on('matches', 0.28, 0.22);
  on('ashtray', 0.45, 0.18);
  on('toiletRoll', -0.5, -0.2);
  on('toothbrush', -0.3, -0.2);
  on('toothpaste', -0.15, -0.2);
  on('soap', 0.02, -0.2);
  on('book', 0.25, -0.18, 2);
  on('book', 0.48, -0.18, 9);

  put('guitar', 3.1, 2.7);
  store.mark(put('keyboard', 3.4, 0.75, 0).id, {});
  put('violin', 2.95, 1.6);
  ['guitar-beginner', 'violin-beginner', 'keyboard-beginner', 'guitar-intermediate'].forEach((name, i) => put('lessonBook', 2.9 + i * 0.24, 0.35, 0, look('lessonBook', name)));
  put('batteries', 4, 0.85);
  ['tin', 'tin', 'bottle', 'bottle'].forEach((type, i) => put(type as TypeKey, 6.9, 0.4 + i * 0.24, 0, i % typeOf(type as TypeKey).variations.length));

  put('plant', 6.1, 1.6);
  put('plant', 6.5, 1.9, 0, 1);
  put('seeds', 6.1, 2, 0, 4);
  put('seeds', 6.3, 2.2, 0, 0);
  put('pillow', 2.9, -1.4);
  put('blanket', 3.6, -1.6);
  for (let i = 0; i < 4; i++) put('gnome', 2.9 + i * 0.3, -0.7, 0, i % typeOf('gnome').variations.length);
  hangUp(world, { type: 'dartboard', variation: 0 } as Parameters<typeof hangUp>[1], { how: 'hang', room: 0, side: 'back', along: 0.9, y: 1.73 });
  life.hours = Math.floor(life.hours / 24) * 24 + 18.2;
}
