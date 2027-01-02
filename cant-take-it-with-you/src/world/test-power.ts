/** `?test=power`: home with one of everything that works, all set out and ready to switch on, for trying them. Never saved. */
import { typeOf, type TypeKey } from '../items/catalogue';
import { drawerOf, type Item } from '../items/store';
import type { Journey } from '../journey';
import { lower } from './furnish';
import type { World } from './world';

export function setOutMachines({ store, works }: Journey, world: World): void {
  const put = (type: TypeKey, x: number, z: number, face = 0, variation = 0, from = 0.02): Item => lower(world, type, variation, { x, z, face, from });
  const up = 1.3;
  const fit = (into: Item, type: TypeKey, variation = 0) => store.add(type, variation, { place: 'container', container: drawerOf(into.id, (typeOf(into.type).drawers ?? 0) + works.slotFor(into.id, type)!.index) });

  const generator = put('generator', 5.9, -1.75, 180);
  works.give(generator.id, 'fuel', 4);
  fit(generator, 'extensionLead');
  store.mark(put('jerrycan', 5.3, -1.9).id, { level: { fuel: 8 } });
  put('jerrycan', 6.4, 2.6);

  fit(put('arcade', 2.76, 0.75, 90, 0), 'fuse');
  put('arcade', 2.76, 1.75, 90, 1);

  put('coffeeTable', 4.35, 3.7, 180);
  put('television', 4.1, 3.72, 180, 0, up);
  const console = put('console', 4.68, 3.7, 180, 0, up);
  fit(console, 'controller');
  fit(console, 'cartridge', 0);

  put('fridge', 5.55, 3.7, 180);
  fit(put('floorLamp', 2.75, 3.5), 'bigLampshade');
  put('armchair', 3.9, 1.9, 0);

  put('diningTable', 4.6, -0.5, 0);
  const on = (type: TypeKey, x: number, z: number, variation = 0, face = 0) => put(type, 4.6 + x, -0.5 + z, face, variation, up);
  on('espresso', -0.52, -0.17);
  on('mug', -0.22, -0.24);
  const stove = on('campingStove', 0.05, -0.2);
  fit(stove, 'canister');
  on('recordPlayer', 0.5, -0.12);
  fit(on('tableLamp', -0.55, 0.26), 'lampshade');
  const radio = on('radio', -0.2, 0.26);
  fit(radio, 'batteries');
  on('handheld', 0.05, 0.26);
  const lantern = on('lantern', 0.25, 0.26);
  fit(lantern, 'batteries');

  // And what goes in them, on the kitchen side.
  const spares: [TypeKey, number][] = [['batteries', 0], ['bottle', 0], ['beans', 0], ['tin', 1], ['tin', 2], ['clockKey', 0], ['fuse', 0], ['record', 0], ['record', 4], ['record', 5], ['cartridge', 1], ['matches', 0]];
  spares.forEach(([type, variation], i) => put(type, 6.95 - (i % 2) * 0.26, 1.6 + Math.floor(i / 2) * 0.24, 0, variation, up));
  put('mantelClock', 0.6, 2.1, 180);
  put('longcase', -1.6, 2.2, 180);
}
