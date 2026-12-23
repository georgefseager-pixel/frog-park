// The OGs: the perfect pairs half first, then days out for two,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './ogs-a.mjs';
import { pictures as second } from './ogs-b.mjs';

const hero = second.find(([name]) => name === 'two old friends') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
