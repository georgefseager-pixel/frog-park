// Jiggle Jaggle: giant food and very big things. 44 x 44.
// The thirty pictures are drawn in two files: the food, then the big things.
// The giant himself comes last of all, as the final level of the game.
import { pictures as food } from './jiggle-a.mjs';
import { pictures as big } from './jiggle-b.mjs';

const hero = big.find(([name]) => name === 'jiggle jaggle');
export const pictures = [...food, ...big.filter((p) => p !== hero), hero];
