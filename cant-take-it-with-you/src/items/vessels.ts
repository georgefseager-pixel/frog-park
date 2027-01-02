/** Anything water goes in and comes out of again, and what's growing in a pot. What they're called and how they look follow from that. */
import { GROWING } from '../tuning';
import { nameOf, typeOf, type TypeKey } from './catalogue';
import type { Item } from './store';

/** What's in a pot: which packet it came from, how many nights it's been watered for, and how many it's gone without since. */
export type Growing = { readonly seed: number; readonly nights: number; readonly dry: number; /** It's had some today. */ readonly watered?: true };

type Having = Pick<Item, 'type' | 'level'>;

/** In eighths, as models are drawn. */
const STEPS = 8;
const SOME = 0.05;

/** Something you'd carry water in, as against a machine that uses it. */
export const isVessel = (type: TypeKey): boolean => !!typeOf(type).holds?.water && !typeOf(type).works;

/** How many cups of water are in something. */
export const cupsIn = ({ type, level }: Having): number => level?.water ?? typeOf(type).holds?.water?.new ?? 0;
export const hasWater = (item: Having): boolean => isVessel(item.type) && cupsIn(item) > SOME;
/** It would spill in a bag. */
export const wouldSpill = (item: Having): boolean => !!typeOf(item.type).open && hasWater(item);

/** In a few words, or null if there's nothing to say. */
export function fullness(item: Having): string | null {
  const share = cupsIn(item) / typeOf(item.type).holds!.water!.most;
  if (cupsIn(item) <= SOME) return null;
  return share > 0.94 ? 'Full' : share > 0.66 ? 'Nearly full' : share > 0.37 ? 'Half full' : share > 0.15 ? 'A bit in it' : 'A drop in it';
}

/** How grown it is, from 1 when it's only just been planted. */
export const stageOf = ({ nights }: Growing): number => 1 + GROWING.stages.filter((each) => nights >= each).length;
/** How badly it wants watering: not at all, drooping, or on its last legs. */
export const thirstOf = ({ dry }: Growing): number => Math.min(dry, 2);

/** How something looks for what's in it, for its model. Nothing, if that's how it was made. */
export function contentsOf(item: Pick<Item, 'type' | 'level' | 'growing'>): readonly number[] {
  const { type, growing } = item;
  if (growing) return [growing.seed + 1, stageOf(growing), thirstOf(growing)];
  if (!isVessel(type)) return [];
  const { most, new: made } = typeOf(type).holds!.water!;
  const cups = cupsIn(item);
  const step = cups <= SOME ? 0 : Math.max(Math.round((cups / most) * STEPS), 1);
  // Something that comes with water in it counts what's gone.
  const state = made ? STEPS - step : step;
  return state ? [state] : [];
}

/** What something's called for what's in it, where that isn't just its name. */
export function namedFor(item: Pick<Item, 'type' | 'variation' | 'level' | 'growing'>): { readonly name: string; readonly detail: string } | null {
  const { type, variation, growing } = item;
  if (growing) {
    const { detail: name } = nameOf('seeds', growing.seed);
    const stage = stageOf(growing);
    const how = growing.dry >= 2 ? 'Dying. Needs water' : growing.dry && !growing.watered ? 'Needs water' : stage === 1 ? 'Just planted' : stage === 2 ? 'Coming up' : stage === 3 ? 'Half grown' : '';
    return { name, detail: how };
  }
  if (!isVessel(type)) return null;
  const { name, detail } = nameOf(type, variation);
  const { dry, open } = typeOf(type);
  const full = fullness(item);
  // A bottle of water's called water, until there's none left.
  if (dry) return !full ? { name: dry, detail: 'Empty' } : full === 'Full' ? { name, detail } : { name, detail: full };
  if (!full) return open ? null : { name, detail: 'Empty' };
  return open ? { name, detail: full } : { name, detail: `Water, ${full.toLowerCase()}` };
}
