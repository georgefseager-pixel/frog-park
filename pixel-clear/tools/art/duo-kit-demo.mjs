// Demo sheet for duo-kit.mjs: not a chapter, just a way to look at the kit.
import { scene } from './draw.mjs';
import { big, mid, stand } from './duo-kit.mjs';
export const pictures = ['mrfrog', 'original'].flatMap((w) => [...['calm', 'happy', 'sad'].map((mood) => [`${w} ${mood}`, () => stand(scene(32, 32, 'C'), big(w, { mood }), 15, 30)]),
  [`${w} small`, () => { const s = scene(40, 40, 'P'); stand(s, mid(w), 9, 18); stand(s, mid(w, { mood: 'happy' }), 29, 18); stand(s, mid(w, { mood: 'sad' }), 9, 38); return s; }]]);
