// Coffeeshop: the on the menu half first, then around the cafe,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './coffeeshop-a.mjs';
import { pictures as second } from './coffeeshop-b.mjs';

const hero = second.find(([name]) => name === 'two frogs behind the counter') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
