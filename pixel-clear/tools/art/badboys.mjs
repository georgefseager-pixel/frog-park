// Bad Boys' pictures: the pranks first, then the night out causing trouble,
// ending on the three of them peeking over a wall.
import { pictures as pranks } from './badboys-a.mjs';
import { pictures as night } from './badboys-b.mjs';

const hero = night.find(([name]) => /frogs|singers/.test(name)) || night[night.length - 1];
export const pictures = [...pranks, ...night.filter((p) => p !== hero), hero];
