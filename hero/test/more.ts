import { UPS } from '../src/sim/ups';
/** Upgrades that only add uses. They're all checked together, in uses.test.ts. */
export const MORE = Object.keys(UPS).filter((u) => (UPS[u].uses ?? 0) > 0 && !['rocket.more', 'lucky.more'].includes(u));
