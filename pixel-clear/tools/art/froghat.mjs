// Frog Hat: the hat on heads that are alive, then on heads that are not and on its days out.
// The two halves take turns, and the chapter ends on 'the best head of all'.
import { pictures as first } from './froghat-a.mjs';
import { pictures as second } from './froghat-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'the best head of all');
if (!hero || all.length !== first.length + second.length) throw new Error('froghat: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
