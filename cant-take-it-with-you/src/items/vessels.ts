/** Anything water goes in and comes out of again, and what's growing in a pot. What they're called and how they look follow from that. */
import { GROWING } from '../tuning';
import { nameOf, typeOf, type TypeKey } from './catalogue';
import type { Item } from './store';

/** What's in a pot or a planter: which packet it came from, how many nights it's been watered for, and how many it's gone without since. */
export type Growing = { readonly seed: number; readonly nights: number; readonly dry: number; /** It's had some today. */ readonly watered?: true; /** How much of it's been picked, now that it's ready. */ readonly picked?: number };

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

/** What's sown in each thing that things can be grown in, or null for anything else. */
export const sownIn = (type: TypeKey): 'seeds' | 'vegSeeds' | null => (type === 'plant' ? 'seeds' : type === 'planter' ? 'vegSeeds' : null);
/** "Tomatoes". */
export const cropOf = (type: TypeKey, { seed }: Growing): string => nameOf(sownIn(type) ?? 'seeds', seed).detail;
/** How many cups it has a day. */
export const drinksOf = (type: TypeKey): number => (type === 'planter' ? GROWING.planter.drinks : GROWING.drinks);
export const isReady = ({ type, growing }: Pick<Item, 'type' | 'growing'>): boolean => type === 'planter' && !!growing && stageOf(growing) > GROWING.stages.length;
/** Whether there's anything in a planter to grow things in. */
export const hasSoil = ({ type, level }: Having): boolean => (typeOf(type).holds?.soil ? (level?.soil ?? 0) > 0.02 : true);

/** How grown it is, from 1 when it's only just been planted. */
export const stageOf = ({ nights }: Growing): number => 1 + GROWING.stages.filter((each) => nights >= each).length;
/** How badly it wants watering: not at all, drooping, or on its last legs. */
export const thirstOf = ({ dry }: Growing): number => Math.min(dry, 2);

/** How something looks for what's in it, for its model. Nothing, if that's how it was made. */
export function contentsOf(item: Pick<Item, 'type' | 'level' | 'growing'>): readonly number[] {
  const { type, growing } = item;
  const soil = type === 'planter';
  if (growing) return [growing.seed + 1, stageOf(growing), thirstOf(growing), ...(soil ? [1, growing.picked ?? 0] : [])];
  if (soil) return hasSoil(item) ? [0, 0, 0, 1] : [];
  if (!isVessel(type)) return [];
  const { most, new: made } = typeOf(type).holds!.water!;
  const cups = cupsIn(item);
  const step = cups <= SOME ? 0 : Math.max(Math.round((cups / most) * STEPS), 1);
  // Something that comes with water in it counts what's gone.
  const state = made ? STEPS - step : step;
  return state ? [state] : [];
}

/** How batteries are doing, once they've had some use. You'd want to know before you carried them home. */
export function charged({ type, level }: Having): string | null {
  const { most, new: made } = typeOf(type).holds!.charge!;
  const share = (level?.charge ?? made ?? 0) / most;
  return share <= 1e-6 ? 'Flat' : share < 0.2 ? 'Nearly flat' : share < 0.7 ? 'Half used' : null;
}

/** What something's called for what's in it, where that isn't just its name. */
export function namedFor(item: Pick<Item, 'type' | 'variation' | 'level' | 'growing'>): { readonly name: string; readonly detail: string } | null {
  const { type, variation, growing } = item;
  if (growing) {
    const name = cropOf(type, growing);
    const stage = stageOf(growing);
    const how = growing.dry >= 2 ? 'Dying. Needs water' : growing.dry && !growing.watered ? 'Needs water' : stage === 1 ? 'Just planted' : stage === 2 ? 'Coming up' : stage === 3 ? 'Half grown' : isReady(item) ? 'Ready to pick' : '';
    return { name, detail: how };
  }
  const { name, detail } = nameOf(type, variation);
  if (typeOf(type).holds?.charge) return { name, detail: charged(item) ?? detail };
  if (!isVessel(type)) return null;
  const { dry, open } = typeOf(type);
  const full = fullness(item);
  // A bottle of water's called water, until there's none left.
  if (dry) return !full ? { name: dry, detail: 'Empty' } : full === 'Full' ? { name, detail } : { name, detail: full };
  if (!full) return open ? null : { name, detail: 'Empty' };
  return open ? { name, detail: full } : { name, detail: `Water, ${full.toLowerCase()}` };
}
