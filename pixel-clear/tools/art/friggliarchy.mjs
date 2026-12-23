// The Friggliarchy's pictures: arms and the army first, then the kingdom,
// ending on the three royal frogs.
import { pictures as army } from './friggliarchy-a.mjs';
import { pictures as kingdom } from './friggliarchy-b.mjs';

const hero = [...kingdom].reverse().find(([name]) => /royal frogs|three/.test(name)) || kingdom[kingdom.length - 1];
export const pictures = [...army, ...kingdom.filter((p) => p !== hero), hero];
