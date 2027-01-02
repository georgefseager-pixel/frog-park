/** Ways of putting things down that a lot of them share, the usual one first. Degrees. */
import type { Rest } from './catalogue';

/** Packed on its back, and stood up at home. */
export const STANDING: readonly Rest[] = [{ turn: [90, 0, 0] }, { turn: [0, 0, 0] }];
/** Flat, or standing with its front or its spine out. */
export const SHELVED: readonly Rest[] = [{ turn: [0, 0, 0] }, { turn: [90, 0, 0] }, { turn: [90, 90, 0], label: 'Spine out' }];
/** Flat, or leaning back to be looked at. */
export const PROPPED: readonly Rest[] = [{ turn: [0, 0, 0] }, { turn: [80, 0, 0] }];
