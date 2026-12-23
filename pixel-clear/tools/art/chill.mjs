// Learn to Chill: the calm things half first, then calm places,
// ending on the picture of the chapter's own frogs.
import { pictures as first } from './chill-a.mjs';
import { pictures as second } from './chill-b.mjs';

const hero = second.find(([name]) => name === 'two frogs meditating') || second[second.length - 1];
export const pictures = [...first, ...second.filter((p) => p !== hero), hero];
