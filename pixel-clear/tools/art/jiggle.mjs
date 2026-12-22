// Jiggle Jaggle: giant food and very big things. 44 x 44.
// The thirty pictures are drawn in two files: the food, then the big things.
import { pictures as food } from './jiggle-a.mjs';
import { pictures as big } from './jiggle-b.mjs';

export const pictures = [...food, ...big];
