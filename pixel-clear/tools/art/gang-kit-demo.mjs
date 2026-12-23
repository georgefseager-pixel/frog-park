// Demo sheets for gang-kit.mjs: not a chapter, just a way to look at the kit.
//   node pixel-clear/tools/art/sheet.mjs gang-kit-demo out.png --only=1-6 --zoom=8 --cols=3
// 1-19 one big frog each, 20-23 the mids, 24-25 the tinies, 26 on the options.

import { scene } from './draw.mjs';
import { CAST, big, mid, tiny, stand, bobo } from './gang-kit.mjs';

const S = 44;

// a background colour and a ground colour that set each frog off
const BG = {
  friggle: 'YO', biggle: 'CB', tiggle: 'AN', froggle: 'CB', tilly: 'YO', princess: 'PV', pip: 'YO', rhubarb: 'CG', cino: 'CB',
  pep: 'CW', chriggle: 'WS', ilc: 'WS', mermiggle: 'YO', fig: 'WS', glitter: 'VB', zombiggle: 'PV', gecko: 'YO', fraggle: 'AN', jiggle: 'CB',
};

const portrait = (who, opts, bg = BG[who]) => () => {
  const s = scene(S, S, bg[0]);
  s.band(38, 43, bg[1]);
  return stand(s, big(who, opts), 22, 41);
};

// frogs side by side with even gaps, feet on row footY
const row = (s, frogs, footY) => {
  const gap = (S - frogs.reduce((n, f) => n + f.w, 0)) / (frogs.length + 1);
  let x = gap;
  for (const f of frogs) { s.draw(f, Math.round(x), footY - f.h + 1); x += f.w + gap; }
};

// two rows of mids, each standing on its own band
const lineUp = (back, front, bg = 'CGD') => () => {
  const s = scene(S, S, bg[0]);
  s.band(19, 21, bg[1]).band(41, 43, bg[1]).band(22, 22, bg[2]);
  row(s, back.map(([who, opts]) => mid(who, opts)), 19);
  row(s, front.map(([who, opts]) => mid(who, opts)), 41);
  return s;
};

export const pictures = [
  ...CAST.map((who) => [`big ${who}`, portrait(who)]),

  ['mids 1', lineUp([['friggle'], ['biggle'], ['tiggle']], [['froggle'], ['tilly']])],
  ['mids 2', lineUp([['princess'], ['pip'], ['rhubarb']], [['cino'], ['pep']], 'YOR')],
  ['mids 3', lineUp([['chriggle'], ['ilc'], ['mermiggle']], [['fig'], ['glitter']], 'WSB')],
  ['mids 4', lineUp([['zombiggle'], ['gecko']], [['fraggle'], ['jiggle']], 'ANO')],

  ['tinies', () => {
    const s = scene(S, S, 'C');
    s.band(13, 15, 'G').band(28, 30, 'G').band(41, 43, 'G');
    [CAST.slice(0, 6), CAST.slice(6, 13), CAST.slice(13)].forEach((names, r) => {
      const frogs = names.map((who) => tiny(who));
      let x = Math.floor((S - frogs.reduce((n, f) => n + f.w - 1, 1)) / 2);
      for (const f of frogs) { s.draw(f, x, [13, 28, 41][r] - f.h + 1); x += f.w - 1; }
    });
    return s;
  }],
  ['tinies apart', () => {
    const s = scene(S, S, 'A');
    s.band(20, 21, 'N').band(42, 43, 'N');
    row(s, ['friggle', 'pip', 'chriggle', 'fraggle', 'jiggle'].map((who) => tiny(who, { mood: 'happy' })), 20);
    row(s, ['froggle', 'glitter', 'mermiggle', 'ilc', 'princess'].map((who) => tiny(who, { flip: true })), 42);
    return s;
  }],

  ['friggle happy', portrait('friggle', { mood: 'happy' })],
  ['friggle sad', portrait('friggle', { mood: 'sad' })],
  ['princess sad', portrait('princess', { mood: 'sad' })],
  ['fraggle at night', portrait('fraggle', {}, 'KV')],
  ['fraggle happy on navy', portrait('fraggle', { mood: 'happy', arms: 'up' }, 'VK')],
  ['tilly arms up', portrait('tilly', { mood: 'happy', arms: 'up' })],
  ['pip no arms flipped', portrait('pip', { arms: 'none', flip: true })],
  ['cino no arms', portrait('cino', { arms: 'none', mood: 'happy' })],
  ['jiggle arms up', portrait('jiggle', { arms: 'up', mood: 'happy' })],
  ['heads', () => {
    const s = scene(S, S, 'A');
    s.band(22, 23, 'N').band(24, 43, 'O');
    stand(s, big('chriggle', { part: 'head', mood: 'happy' }), 14, 21);
    stand(s, mid('ilc', { part: 'head' }), 36, 21);
    row(s, ['pip', 'rhubarb', 'fraggle'].map((who) => mid(who, { part: 'head' })), 34);
    row(s, ['princess', 'zombiggle', 'cino', 'jiggle', 'glitter'].map((who) => tiny(who, { part: 'head' })), 42);
    return s;
  }],
  ['mids cheering', lineUp([['friggle', { arms: 'up', mood: 'happy' }], ['biggle', { arms: 'up', mood: 'happy' }]], [['pep', { arms: 'up', mood: 'happy' }], ['zombiggle', { arms: 'up' }]], 'PVU')],
  ['mids sad and flipped', lineUp([['tilly', { mood: 'sad' }], ['chriggle', { flip: true }], ['tiggle', { mood: 'sad' }]], [['mermiggle', { flip: true }], ['glitter', { flip: true, mood: 'happy' }]], 'YOR')],
  ['bobo and no bobo', () => {
    const s = scene(S, S, 'C');
    s.band(38, 43, 'G');
    stand(s, bobo('big'), 15, 40);
    stand(s, big('froggle', { bobo: false, mood: 'happy' }), 30, 26);
    stand(s, bobo('mid'), 34, 40);
    stand(s, bobo('tiny'), 5, 12);
    stand(s, mid('froggle', { bobo: false }), 8, 26);
    return s;
  }],
];
