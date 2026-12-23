// Friggle Fraggle (Retro): his first days, then old-fashioned things.
// The two halves take turns, and the chapter ends on 'friggle in the red armchair'.
import { pictures as first } from './retro-a.mjs';
import { pictures as second } from './retro-b.mjs';

const all = first.flatMap((p, i) => [p, second[i]]).filter(Boolean), hero = all.find(([name]) => name === 'friggle in the red armchair');
if (!hero || all.length !== first.length + second.length) throw new Error('retro: a picture is missing');
export const pictures = [...all.filter((p) => p !== hero), hero];
