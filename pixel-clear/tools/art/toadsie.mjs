// Toadsie (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'toadsie says mwah'.
import { pictures as first } from './toadsie-a.mjs';
import { pictures as second } from './toadsie-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'toadsie says mwah');
if (!hero || all.length !== first.length + second.length) throw new Error('toadsie: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
