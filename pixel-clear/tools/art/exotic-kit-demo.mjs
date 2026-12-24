// Demo sheets for exotic-kit.mjs: not a chapter, just a way to look at the kit.
//   node pixel-clear/tools/art/sheet.mjs exotic-kit-demo out.png --zoom=8 --cols=4
import { scene } from './draw.mjs';
import { big, mid, tiny, stand } from './exotic-kit.mjs';

const BG = { skelefrog: ['P', 'V'], froglien: ['V', 'P'], frobbit: ['C', 'G'], reverse: ['O', 'Y'], toadsie: ['C', 'G'], frorge: ['O', 'A'] };
const one = (who, opts) => () => { const s = scene(44, 44, BG[who][0]); s.band(39, 43, BG[who][1]); return stand(s, big(who, opts), 22, 42); };
const few = (who) => () => {
  const s = scene(44, 44, BG[who][0]); s.band(39, 43, BG[who][1]);
  stand(s, mid(who), 10, 24); stand(s, mid(who, { mood: 'happy', arms: 'up' }), 32, 24); stand(s, mid(who, { mood: 'sad' }), 10, 42 + (who === 'frobbit' ? 1 : 0));
  stand(s, tiny(who), 25, 42); stand(s, tiny(who, { mood: 'happy' }), 32, 42); stand(s, tiny(who), 39, 42); return s;
};
export const pictures = Object.keys(BG).flatMap((who) => [[`${who} calm`, one(who)], [`${who} happy`, one(who, { mood: 'happy', arms: 'up' })], [`${who} sad`, one(who, { mood: 'sad' })], [`${who} small`, few(who)]]);
