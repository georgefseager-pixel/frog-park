// The Frog Hat at its three sizes and in its three moods, only for looking at the kit:
//   node pixel-clear/tools/art/sheet.mjs froghat-kit-demo out.png --zoom=8 --cols=3
import { scene } from './draw.mjs';
import { hat, wear } from './froghat-kit.mjs';
const page = (bg, mood) => () => {
  const s = scene(36, 36, bg);
  s.draw(hat('big', { mood }), 4, 0).draw(hat('mid', { mood }), 0, 20).draw(hat('small', { mood }), 21, 23);
  return s;
};
export const pictures = [['calm', page('C', 'calm')], ['happy', page('Y', 'happy')], ['sad', page('P', 'sad')]];
