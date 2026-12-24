// Skelefrog (the Exotic Frogs DLC). The two halves take turns, and the chapter ends on 'skelefrog says bone-jour'.
import { pictures as first } from './skelefrog-a.mjs';
import { pictures as second } from './skelefrog-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'skelefrog says bone-jour');
if (!hero || all.length !== first.length + second.length) throw new Error('skelefrog: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
