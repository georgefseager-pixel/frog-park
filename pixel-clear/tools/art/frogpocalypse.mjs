// Frogpocalypse's pictures: the horde on the move first, then gems and good
// times, ending on the heap of frogs.
import { pictures as horde } from './frogpocalypse-a.mjs';
import { pictures as gems } from './frogpocalypse-b.mjs';

const hero = [...gems].reverse().find(([name]) => /heap/.test(name)) || gems[gems.length - 1];
export const pictures = [...horde, ...gems.filter((p) => p !== hero), hero];
