// Little Ones: the playtime indoors half first, then out to play,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './littleones-a.mjs';
import { pictures as second } from './littleones-b.mjs';

const hero = second.find(([name]) => name === 'three little frogs') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
