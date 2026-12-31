/** What's in the chest of drawers. The same seed always gives the same contents. */
import { CATALOGUE, DRAWER_KEYS, type TypeKey } from '../items/catalogue';
import type { Rng } from '../rng';
import { CHEST_FILL } from '../tuning';

export type Content = { readonly type: TypeKey; readonly variation: number };

const whole = (rng: Rng, [low, high]: readonly [number, number]) => low + Math.floor(rng() * (high - low + 1));

function shuffle<T>(rng: Rng, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

function commonThing(rng: Rng): TypeKey {
  const entries = Object.entries(CHEST_FILL.commonWeights) as [TypeKey, number][];
  let at = rng() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [type, weight] of entries) if ((at -= weight) < 0) return type;
  return entries[0]![0];
}

const isCloth = (type: TypeKey) => 'cloth' in CATALOGUE[type];

/**
 * Each drawer from the bottom of the pile up. One of everything is in there
 * somewhere, so Phase 1 can be tested in full; real houses won't promise that.
 */
export function fillChest(rng: Rng): Content[][] {
  const variation = (type: TypeKey) => Math.floor(rng() * CATALOGUE[type].variations.length);
  const drawers = Array.from({ length: CHEST_FILL.drawers }, () => ({ finds: [] as TypeKey[], over: [] as TypeKey[] }));

  shuffle(rng, DRAWER_KEYS.filter((type) => !isCloth(type))).forEach((type, i) => drawers[i % drawers.length]!.finds.push(type));
  shuffle(rng, DRAWER_KEYS.filter(isCloth)).forEach((type, i) => drawers[i % drawers.length]!.over.push(type));

  return drawers.map(({ finds, over }) => {
    const under = Array.from({ length: whole(rng, CHEST_FILL.under) }, () => commonThing(rng));
    const wanted = whole(rng, CHEST_FILL.over);
    while (over.length < wanted) over.push(commonThing(rng));
    return [...under, ...finds, ...shuffle(rng, over)].map((type) => ({ type, variation: variation(type) }));
  });
}
