// Pengin (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "pengin hangs up the drawing".
import { pictures as first } from './pengin-a.mjs';
import { pictures as second } from './pengin-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "pengin hangs up the drawing");
if (!hero || all.length !== first.length + second.length) throw new Error('pengin: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
