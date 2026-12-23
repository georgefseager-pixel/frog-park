// Frigglies, on Scrumbly Island: the scrumbly island half first, then apples and frigglies,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './frigglies-a.mjs';
import { pictures as second } from './frigglies-b.mjs';

const hero = second.find(([name]) => name === 'friggly with an apple') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
