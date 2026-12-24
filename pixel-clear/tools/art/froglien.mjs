// Froglien (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'froglien says zibbit'.
import { pictures as first } from './froglien-a.mjs';
import { pictures as second } from './froglien-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'froglien says zibbit');
if (!hero || all.length !== first.length + second.length) throw new Error('froglien: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
