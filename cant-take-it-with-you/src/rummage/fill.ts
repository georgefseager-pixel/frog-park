/** What's in the chest of drawers. The same seed always gives the same contents. */
import { CATALOGUE, DRAWER_KEYS, typeOf, type TypeKey } from '../items/catalogue';
import type { Rng } from '../rng';
import { CHEST_FILL, CONTENTS, DRAWER, ODD_CONTAINER_SHARE, SPOILING, STILL_GOOD } from '../tuning';

export type Content = { readonly type: TypeKey; readonly variation: number };

export const whole = (rng: Rng, [low, high]: readonly [number, number]) => low + Math.floor(rng() * (high - low + 1));

function shuffle<T>(rng: Rng, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

export function oneOf(rng: Rng, weights: Readonly<Partial<Record<TypeKey, number>>>): TypeKey {
  const entries = Object.entries(weights) as [TypeKey, number][];
  let at = rng() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [type, weight] of entries) if ((at -= weight) < 0) return type;
  return entries[0]![0];
}

/** How much of what was still good on the first trip would be by this one. */
export const freshOn = (trip: number): number => Math.max(SPOILING.least, SPOILING.each ** Math.max(trip - 1, 0));

/** Which one of its kind it is. Fresh food is nearly always past it, and more so the later it gets. */
export function oneLike(rng: Rng, type: TypeKey, fresh = 1): number {
  const { variations } = typeOf(type);
  const any = variations.map((_, i) => i);
  const good = STILL_GOOD[type as keyof typeof STILL_GOOD] as number | undefined;
  const fine = good !== undefined && rng() < good * fresh;
  const from = good === undefined ? any.flatMap((i) => new Array<number>(variations[i]!.often ?? 1).fill(i)) : any.filter((i) => !variations[i]!.off === fine);
  return from[Math.floor(rng() * from.length)]!;
}

const isCloth = (type: TypeKey) => 'cloth' in CATALOGUE[type];

export type ContentKind = keyof typeof CONTENTS;

/** How much of a drawer's floor something has to itself. Only what's too tall for anything to lie on needs any. */
function standsOn(type: TypeKey): number {
  const { size, cloth } = typeOf(type);
  return cloth || size[1] < DRAWER.height / 2 ? 0 : (size[0] * size[2]) / (DRAWER.width * DRAWER.depth);
}

/** So many things out of a list, from the bottom of the heap up, leaving out whatever there's no room for. */
export const heap = (rng: Rng, count: number, of: Readonly<Partial<Record<TypeKey, number>>>, fresh = 1): Content[] => settled(rng, Array.from({ length: count }, () => oneOf(rng, of)), fresh);

/** What's in one drawer, shelf or box, from the bottom of the heap up. */
export function fillContainer(rng: Rng, kind: ContentKind, fresh = 1): Content[] {
  const { count, of } = CONTENTS[kind];
  const types = Array.from({ length: whole(rng, count) }, () => oneOf(rng, of));
  if (rng() < ODD_CONTAINER_SHARE) {
    // Somebody had their reasons.
    const others = (Object.keys(CONTENTS) as ContentKind[]).filter((other) => other !== kind).flatMap((other) => Object.keys(CONTENTS[other].of) as TypeKey[]);
    const odd = others.filter((type) => !(type in of));
    types.splice(Math.floor(rng() * (types.length + 1)), 0, odd[Math.floor(rng() * odd.length)]!);
  }
  return settled(rng, types, fresh);
}

function settled(rng: Rng, types: readonly TypeKey[], fresh: number): Content[] {
  let floor = DRAWER.sideBySide;
  const fits = types.filter((type) => {
    const takes = standsOn(type);
    if (takes > floor) return false;
    floor -= takes;
    return true;
  });
  return fits.map((type) => ({ type, variation: oneLike(rng, type, fresh) }));
}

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
    const under = Array.from({ length: whole(rng, CHEST_FILL.under) }, () => oneOf(rng, CHEST_FILL.commonWeights));
    const wanted = whole(rng, CHEST_FILL.over);
    while (over.length < wanted) over.push(oneOf(rng, CHEST_FILL.commonWeights));
    return [...under, ...finds, ...shuffle(rng, over)].map((type) => ({ type, variation: variation(type) }));
  });
}
