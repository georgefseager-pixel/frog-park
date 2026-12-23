// Froggy Village: the new buildings half first, then village life,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './village-a.mjs';
import { pictures as second } from './village-b.mjs';

const hero = second.find(([name]) => name === 'yellow frog and mushroom house') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
