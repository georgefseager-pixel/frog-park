/** Sets that were meant to be collected. Anything else is only a collection because you say so. */
import { typeOf, type TypeKey } from '../items/catalogue';
import type { ItemStore } from '../items/store';
import { Household } from './comfort';

/** The sets that were meant to be collected, by the booklet each has. */
export const SETS = {
  patrol: { type: 'figure', title: 'Fathom Patrol', under: 'The complete crew' },
  fenlings: { type: 'fenling', title: 'Fenlings', under: 'Every one in the marsh' },
} as const satisfies Record<string, { readonly type: TypeKey; readonly title: string; readonly under: string }>;
export type SetKey = keyof typeof SETS;
export const isSet = (type: TypeKey): boolean => Object.values(SETS).some((set) => set.type === type);
export const setOf = (guide: number): SetKey => typeOf('setGuide').variations[guide]!.look as SetKey;

/** Which of a set you have, wherever you've put them. */
export const gathered = (store: ItemStore, set: SetKey): ReadonlySet<number> => new Set(new Household(store).all.filter(({ type }) => type === SETS[set].type).map(({ variation }) => variation));
