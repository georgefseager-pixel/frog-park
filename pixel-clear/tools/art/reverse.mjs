// Reverse Mermiggle (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'blub'.
import { pictures as first } from './reverse-a.mjs';
import { pictures as second } from './reverse-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'blub');
if (!hero || all.length !== first.length + second.length) throw new Error('reverse: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
