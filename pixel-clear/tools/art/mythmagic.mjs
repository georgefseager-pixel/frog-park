// Myth & Magic: the creatures of legend half first, then legendary places and treasures,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './mythmagic-a.mjs';
import { pictures as second } from './mythmagic-b.mjs';

const hero = second.find(([name]) => name === 'three magical frogs') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
