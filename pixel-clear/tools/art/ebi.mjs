// Ebi (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "ebi brings home a leaf".
import { pictures as first } from './ebi-a.mjs';
import { pictures as second } from './ebi-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "ebi brings home a leaf");
if (!hero || all.length !== first.length + second.length) throw new Error('ebi: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
