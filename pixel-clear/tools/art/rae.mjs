// Rae Rabbit (the Ravenous Rabbits DLC). The two halves take turns, and the chapter ends on 'rae asleep at last'.
import { pictures as first } from './rae-a.mjs';
import { pictures as second } from './rae-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'rae asleep at last');
if (!hero || all.length !== first.length + second.length) throw new Error('rae: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
