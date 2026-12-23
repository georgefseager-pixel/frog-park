// Girlbosses: the at the office half first, then open for business,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './girlbosses-a.mjs';
import { pictures as second } from './girlbosses-b.mjs';

const hero = second.find(([name]) => name === 'three girlbosses') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
