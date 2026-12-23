// The Carollers' pictures: music and song first, then the snowy village,
// ending on the three of them singing in the snow.
import { pictures as music } from './carollers-a.mjs';
import { pictures as village } from './carollers-b.mjs';

const hero = village.find(([name]) => /frogs|singers/.test(name)) || village[village.length - 1];
export const pictures = [...music, ...village.filter((p) => p !== hero), hero];
