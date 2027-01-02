/** `?test=rain`: home on a wet evening, with something of everything that holds water set out in the yard, and some things to grow. Never saved. */
import type { TypeKey } from '../items/catalogue';
import type { Journey } from '../journey';
import { lower } from './furnish';
import type { World } from './world';

export function setOutVessels(journey: Journey, world: World): void {
  const put = (type: TypeKey, x: number, z: number, variation = 0, from = 0.02) => lower(world, type, variation, { x, z, face: 0, from });
  const outdoors: readonly TypeKey[] = ['tinBath', 'waterButt', 'bucket', 'bucket', 'washingUpBowl', 'saucepan', 'saucepan', 'wateringCan', 'mug', 'glass', 'vase', 'kettle'];
  const { x0, x1, z0 } = world.plan.houses[0]!.outer;
  outdoors.forEach((type, i) => put(type, x0 + 0.8 + ((i % 6) * (x1 - x0 - 1.6)) / 5, z0 - 1.1 - Math.floor(i / 6) * 0.9, i % 2 && type === 'bucket' ? 1 : 0));
  put('plant', 4.2, 1.6);
  put('plant', 4.7, 1.6, 1);
  put('seeds', 5.2, 1.5, 4);
  put('seeds', 5.4, 1.5, 6);
  const bottle = put('bottle', 5.7, 1.6);
  journey.store.mark(bottle.id, { level: { water: 2 } });
  put('bottle', 5.9, 1.6);
  const { hours } = journey.life;
  journey.life.hours = Math.floor(hours / 24) * 24 + 17.6;
  journey.brings({ rain: { from: journey.life.hours - 0.4, to: journey.life.hours + 15, heavy: 1 } });
}
