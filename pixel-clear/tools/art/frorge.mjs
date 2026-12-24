// Frorge (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'frorge loves toadsie'.
import { pictures as first } from './frorge-a.mjs';
import { pictures as second } from './frorge-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'frorge loves toadsie');
if (!hero || all.length !== first.length + second.length) throw new Error('frorge: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
