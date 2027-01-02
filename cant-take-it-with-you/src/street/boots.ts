/** The boots of the parked cars: which ones are locked, and what was left in them. By dice of their own, so they never change what else is in a street. */
import { CAR_PAINTS, CAR_STYLES, carOf, type Plan } from '../house/plan';
import { makeRng } from '../rng';
import { heap, whole } from '../rummage/fill';
import { BOOTS, FUEL } from '../tuning';
import type { Thing } from './furnish';

/** Which of the boots goes with a car. They're in the catalogue in this order. */
export function bootFor(lump: Parameters<typeof carOf>[0]): number {
  const { style, paint } = carOf(lump);
  return CAR_STYLES.indexOf(style) * CAR_PAINTS.length + CAR_PAINTS.indexOf(paint);
}

export function boots({ lumps }: Pick<Plan, 'lumps'>, seed: number, fresh = 1): Thing[] {
  const rng = makeRng(seed ^ 0x2545f491);
  return lumps.flatMap((lump, index) => {
    if (lump.kind !== 'car') return [];
    const locked = rng() < BOOTS.locked;
    const unit: Thing = { type: 'carBoot', variation: bootFor(lump), at: { how: 'boot', index }, room: -1, ...(locked && { locked }) };
    // Anybody could have been in the ones that aren't.
    const roll = rng();
    const { count, of } = BOOTS[!locked ? 'open' : roll > 1 - BOOTS.unpacked ? 'shopping' : 'shut'];
    const inside = heap(rng, locked && roll < BOOTS.bare ? 0 : whole(rng, count), of, fresh).map(({ type, variation }): Thing => {
      const level = type === 'jerrycan' ? { fuel: Math.round((FUEL.can[0] + rng() * (FUEL.can[1] - FUEL.can[0])) * 10) / 10 } : null;
      return { type, variation, at: { how: 'in', unit, drawer: 0 }, room: -1, ...(level && { level }) };
    });
    return [unit, ...inside];
  });
}
