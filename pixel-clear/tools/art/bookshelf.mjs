// On the Bookshelf (the Life in the Corner DLC). The two halves take turns, and the chapter ends on "a gap just your size".
import { pictures as first } from './bookshelf-a.mjs';
import { pictures as second } from './bookshelf-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === "a gap just your size");
if (!hero || all.length !== first.length + second.length) throw new Error('bookshelf: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
