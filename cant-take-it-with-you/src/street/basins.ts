/** Water that's still standing in somebody's sink, bath or lavatory. Hardly ever, and by dice of its own, so it never changes what else is in a street. */
import { basinsOf, type Plan } from '../house/plan';
import { makeRng } from '../rng';
import { STANDING_WATER } from '../tuning';

/** Cups in each, by its place in `basinsOf`. Only those with some. */
export function standing(plan: Plan, seed: number): Record<number, number> {
  const rng = makeRng(seed ^ 0x6a09e667);
  const found: Record<number, number> = {};
  basinsOf(plan).forEach(({ kind }, i) => {
    const [roll, full] = [rng(), rng()];
    const { chance, cups } = STANDING_WATER[kind];
    if (roll < chance) found[i] = Math.round(cups[0] + full * (cups[1] - cups[0]));
  });
  return found;
}
