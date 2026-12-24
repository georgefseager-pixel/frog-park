// Big Pengin (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "big pengin carries the blob home".
import { pictures as first } from './bigpengin-a.mjs';
import { pictures as second } from './bigpengin-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "big pengin carries the blob home");
if (!hero || all.length !== first.length + second.length) throw new Error('bigpengin: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
