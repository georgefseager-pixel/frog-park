// Demo sheet for rae-kit.mjs: not a chapter, just a way to look at the kit.
//   node pixel-clear/tools/art/sheet.mjs rae-kit-demo out.png --zoom=8 --cols=4
import { scene } from './draw.mjs';
import { big, mid, tiny, stand } from './rae-kit.mjs';
const MOODS = ['calm', 'happy', 'angry', 'sad', 'smug', 'shock', 'asleep'], BG = ['C', 'G', 'O', 'B', 'M', 'Y', 'P'];
export const pictures = MOODS.map((mood, k) => [mood, () => { const s = scene(46, 46, BG[k]); return stand(s, big({ mood }), 22, 44); }])
  .concat([['small', () => { const s = scene(46, 46, 'C'); MOODS.slice(0, 4).forEach((mood, k) => stand(s, mid({ mood }), 12 + (k % 2) * 22, 22 + (k >> 1) * 22)); return s; }],
    ['smaller', () => { const s = scene(46, 46, 'G'); stand(s, mid({ mood: 'smug' }), 11, 25); stand(s, mid({ mood: 'shock' }), 33, 25); stand(s, tiny(), 7, 42); stand(s, tiny({ mood: 'angry' }), 22, 42); stand(s, mid({ mood: 'asleep', part: 'head' }), 36, 43); return s; }]]);
