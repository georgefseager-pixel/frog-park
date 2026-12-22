// Gecko: hiding places and cosy, quiet things. 40 x 40.
// The thirty pictures are drawn in two files: the shy creatures, then the cosy
// places. Gecko himself, curled up in a ball, comes last of all.
import { pictures as creatures } from './gecko-a.mjs';
import { pictures as places } from './gecko-b.mjs';

const hero = places.find(([name]) => /gecko/.test(name) && /ball|frog|curled/.test(name)) || places[places.length - 1];
export const pictures = [...creatures, ...places.filter((p) => p !== hero), hero];
