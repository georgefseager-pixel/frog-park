// Demo sheet for corner-kit.mjs: not a chapter, just a way to look at the kit.
import { scene } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';
const BG = { pengin: 'M', neko: 'C', tonkatsu: 'B', ebi: 'P', littleebi: 'C', bigpengin: 'V' }, one = (who, o) => () => stand(scene(44, 44, BG[who]), big(who, o), 22, 42);
export const pictures = Object.keys(BG).flatMap((who) => [[`${who} calm`, one(who)], [`${who} happy`, one(who, { mood: 'happy' })], [`${who} sad`, one(who, { mood: 'sad' })],
  [`${who} small`, () => { const s = scene(44, 44, BG[who]); stand(s, mid(who), 11, 26); stand(s, mid(who, { mood: 'happy' }), 32, 26); stand(s, mid(who, { mood: 'asleep' }), 11, who === 'bigpengin' ? 51 : 43); stand(s, tiny(who), 27, 42); stand(s, mid('blob'), 38, 42); return s; }]]);
