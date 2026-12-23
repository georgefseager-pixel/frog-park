// Surf's Out: the on the beach half first, then out on the waves,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './surfsout-a.mjs';
import { pictures as second } from './surfsout-b.mjs';

const hero = second.find(([name]) => name === 'surfing together') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
