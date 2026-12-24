// Frobbit (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'frobbit and the perfect carrot'.
import { pictures as first } from './frobbit-a.mjs';
import { pictures as second } from './frobbit-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'frobbit and the perfect carrot');
if (!hero || all.length !== first.length + second.length) throw new Error('frobbit: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
