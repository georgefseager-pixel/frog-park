import { UPS } from '../src/sim/ups';
/** Upgrades that only add uses. They're all checked together, in uses.test.ts. */
export const MORE = Object.keys(UPS).filter((u) => (UPS[u].uses ?? 0) > 0 && !['rocket.more', 'lucky.more'].includes(u));
/** The ones in kit.test.ts. */
export const EIGHT = ['rifle', 'portal', 'hard', 'bounce', 'behind', 'keys', 'inch', 'flurry'];
/** The reworked ones, in feats.test.ts and tricks.test.ts. */
export const FEATS = ['volt', 'forget', 'roar', 'lift', 'magnet', 'lunge', 'web', 'huff'], TRICKS = ['wolf', 'bees', 'ape', 'shark', 'abduct', 'goo', 'clip'], /** What the villains were using, in spoils.test.ts. */ SPOILS = ['spear', 'laugh', 'shunt', 'plank'], REDONE = [...FEATS, ...TRICKS, ...SPOILS];
