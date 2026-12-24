// Tonkatsu (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "tonkatsu on a golden plate".
import { pictures as first } from './tonkatsu-a.mjs';
import { pictures as second } from './tonkatsu-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "tonkatsu on a golden plate");
if (!hero || all.length !== first.length + second.length) throw new Error('tonkatsu: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
