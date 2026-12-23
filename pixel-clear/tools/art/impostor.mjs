// Tiggle Taggle? (with a question mark): the terrible disguises half first, then stretched out of shape,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './impostor-a.mjs';
import { pictures as second } from './impostor-b.mjs';

const hero = second.find(([name]) => name === 'the impostor') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
