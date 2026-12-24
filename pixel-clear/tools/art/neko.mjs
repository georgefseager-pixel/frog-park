// Neko (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "neko comes out of the box".
import { pictures as first } from './neko-a.mjs';
import { pictures as second } from './neko-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "neko comes out of the box");
if (!hero || all.length !== first.length + second.length) throw new Error('neko: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
