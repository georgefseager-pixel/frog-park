// Girlbosses, first half: at the office. 32 x 32.
// Bright and confident: hot pink, teal, gold and crisp white on clean pastels.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the pictures -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A little four-pointed sparkle with a bright middle.
const sparkle = (l, x, y, c = 'Y', arm = 2, mid = 'W') => l.twinkle(x, y, c, arm).px(mid, [x, y]);

// ----- the pictures -----

const highHeel = () => {
  const s = scene(S, S, 'W');
  s.dots('M', 6, 6, { x0: 2, y0: 2, y1: 22 });
  s.band(25, 31, 'C');
  s.ell(17, 29.5, 13, 1.2, 'B');
  const shoe = part();
  // the opening, showing the gold insole
  shoe.poly([[8, 6], [10, 8], [13, 13], [16, 17], [19, 19], [21, 19], [19, 21], [17, 21], [14, 19], [11, 15], [9, 10]], 'A');
  // the red upper: heel cup on the left, low waist, pointed toe on the right
  shoe.poly([[4, 9], [5, 6], [8, 6], [9, 10], [11, 15], [14, 19], [17, 21], [19, 21], [21, 19], [24, 19], [27, 21], [29, 23], [30, 26], [29, 27], [21, 27], [17, 25], [13, 21], [10, 18], [4, 18]], 'R');
  // the stiletto
  shoe.poly([[4, 18], [9, 18], [8, 21], [7, 24], [6, 27], [5, 27], [4, 24]], 'R');
  shoe.outline();
  shoe.edge('R', 'U', 'br', { against: 'K' });
  shoe.px('M', [5, 8], [5, 9], [5, 10], [5, 11], [25, 21], [26, 22]).px('W', [6, 8], [6, 9], [26, 21]);
  const bow = part().rows(19, 16, ['YY.YY', 'YYYYY', 'YY.YY']).outline();
  bow.px('O', [21, 17], [19, 18], [23, 18]);
  s.draw(shoe).draw(bow);
  sparkle(s, 23, 7, 'Y', 3);
  sparkle(s, 15, 4, 'Y', 1);
  sparkle(s, 28, 14, 'Y', 1);
  return s;
};

const briefcase = () => {
  const s = scene(S, S, 'C');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 23 });
  s.band(25, 31, 'W');
  s.ell(15.5, 29.5, 14, 1.2, 'S');
  const handle = part().rrect(10, 3, 21, 12, 3, 'N');
  handle.rrect(12, 5, 19, 12, 2, '.').outline();
  handle.px('A', [13, 3], [14, 3], [15, 3], [16, 3], [10, 6], [10, 7]);
  const body = part().rrect(2, 12, 29, 27, 2, 'N').outline();
  body.edge('N', 'A', 't', { against: 'K' });
  body.edge('N', 'U', 'br', { against: 'K' });
  body.px('A', [4, 14], [5, 14], [6, 14], [4, 15]);
  // the lid seam, and stitching along the bottom
  body.rect(3, 17, 28, 17, 'K');
  for (let x = 5; x <= 26; x += 2) body.px('A', [x, 25]);
  // two clasps and a lock
  for (const x of [5, 23]) body.rows(x, 15, ['YYYY', 'YWYY', 'YYYY', 'YKKY', 'OOOO']);
  body.rows(14, 13, ['YYYY', 'YWWY', 'YKKY', 'YYYY', 'OOOO']);
  // a pink heart tag on a string
  const tag = part().rrect(18, 20, 22, 25, 1, 'M').outline();
  tag.px('W', [19, 22], [21, 22], [19, 23], [20, 23], [21, 23], [20, 24]).px('K', [20, 20]);
  s.draw(handle).draw(body);
  s.line(20, 12, 20, 19, 'K');
  return s.draw(tag);
};

const deskLamp = () => {
  const s = scene(S, S, 'P');
  s.band(25, 31, 'N').band(25, 27, 'A');
  // the pool of light
  s.poly([[7, 9], [17, 9], [25, 24], [0, 24]], 'Y').ell(12.5, 25.5, 13.5, 1.6, 'Y');
  // a stack of papers
  const stack = part().rect(3, 24, 19, 25, 'W').rect(4, 22, 20, 23, 'W').poly([[6, 17], [16, 17], [20, 21], [2, 21]], 'W').outline();
  stack.rect(3, 25, 19, 25, 'S').rect(4, 23, 20, 23, 'S').rect(3, 21, 19, 21, 'S');
  stack.rect(7, 18, 11, 18, 'M').rect(5, 20, 16, 20, 'S').px('M', [19, 22], [20, 22], [19, 23], [20, 23]);
  // the lamp: base, two arms with gold joints, and a teal shade
  const arm = part().ell(25.5, 25, 4, 1.6, 'C');
  capsule(arm, 26, 23, 27, 10, 0.8, 'C');
  capsule(arm, 27, 10, 17, 3, 0.8, 'C');
  arm.outline();
  arm.edge('C', 'B', 'br', { against: 'K' });
  arm.rect(26, 9, 27, 10, 'Y').rect(25, 21, 26, 22, 'Y');
  const head = part().where((x, y) => y <= 7 && ((x - 12) / 6.5) ** 2 + ((y - 7) / 6) ** 2 <= 1, 'C').outline();
  crescent(head, 'C', 'B', 12, 7, 6, 5.6, 1.5);
  head.px('W', [8, 4], [9, 3], [8, 5]);
  s.draw(stack).draw(arm).draw(head);
  s.rect(10, 9, 14, 9, 'W').rect(11, 10, 13, 10, 'W');
  return s;
};

const laptop = () => {
  const s = scene(S, S, 'M');
  s.dots('W', 6, 6, { x0: 1, y0: 1, y1: 20 });
  s.band(23, 31, 'W').band(23, 23, 'S');
  const lid = part().rrect(4, 3, 27, 20, 2, 'S').outline();
  lid.edge('S', 'W', 'tl', { against: 'K' });
  lid.rect(6, 5, 25, 18, 'W');
  // the chart: a rising line over a teal fill, ending in an arrow
  const pts = [[6, 16], [10, 12], [13, 14], [17, 10], [20, 11], [23, 7]];
  const yAt = (x) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return 7;
  };
  for (let x = 6; x <= 25; x++) lid.rect(x, Math.round(yAt(x)) + 1, x, 18, 'C');
  for (let i = 0; i < pts.length - 1; i++) lid.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'B').line(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, 'B');
  lid.rect(24, 8, 25, 18, 'C').rows(21, 5, ['BBBBB', '.BBBB', '..BBB', '...BB', '....B']);
  // a little green "up" marker
  lid.px('G', [9, 6], [8, 7], [9, 7], [10, 7], [7, 8], [8, 8], [9, 8], [10, 8], [11, 8]);
  lid.px('K', [15, 4], [16, 4]);
  const deck = part().poly([[4, 22], [27, 22], [30, 26], [1, 26]], 'S').rect(1, 27, 30, 27, 'S').outline();
  for (let y = 23; y <= 24; y++) for (let x = 5 - (y - 23); x <= 26 + (y - 23); x += 2) deck.px('W', [x, y]);
  deck.rect(13, 25, 18, 25, 'W').rect(1, 27, 30, 27, 'V');
  return s.draw(deck).draw(lid);
};

const swivelChair = () => {
  const s = scene(S, S, 'Y');
  s.dots('W', 6, 6, { x0: 3, y0: 3, y1: 22 });
  s.band(25, 31, 'W').band(25, 25, 'S');
  s.ell(15.5, 30, 12, 1, 'S');
  // gold star base on black casters
  const base = part();
  capsule(base, 15.5, 25, 6, 27, 0.9, 'Y');
  capsule(base, 15.5, 25, 25, 27, 0.9, 'Y');
  capsule(base, 15.5, 25, 15.5, 27.5, 0.9, 'Y');
  base.rect(15, 21, 16, 24, 'S').outline();
  base.rect(4, 28, 6, 29, 'K').rect(25, 28, 27, 29, 'K').rect(14, 29, 17, 30, 'K');
  base.px('O', [8, 27], [9, 27], [22, 27], [23, 27], [15, 27], [16, 27]);
  // arm rests
  const arms = part().rect(4, 15, 5, 18, 'Y').rect(26, 15, 27, 18, 'Y').rrect(2, 13, 6, 14, 1, 'R').rrect(25, 13, 29, 14, 1, 'R').outline();
  const seat = part().rrect(7, 16, 24, 20, 2, 'M').outline();
  seat.edge('M', 'R', 'b', { against: 'K', depth: 2 });
  seat.rect(13, 21, 18, 21, 'K').px('W', [9, 17], [10, 17], [11, 17]);
  const back = part().rrect(8, 1, 23, 12, 3, 'M').outline();
  back.edge('M', 'R', 'br', { against: 'K', depth: 2 });
  back.rect(10, 5, 20, 5, 'R').rect(10, 9, 20, 9, 'R').px('W', [10, 2], [11, 2], [12, 2], [9, 3], [10, 7], [11, 7]);
  s.draw(base).draw(arms);
  s.rect(14, 14, 17, 14, 'K');
  return s.draw(seat).draw(back);
};

const clipboard = () => {
  const s = scene(S, S, 'B');
  s.dots('C', 6, 6, { x0: 2, y0: 2 });
  const board = part().rrect(3, 4, 22, 30, 2, 'N').outline();
  board.edge('N', 'A', 'tl', { against: 'K' });
  board.rect(5, 7, 20, 28, 'W').rect(20, 8, 20, 28, 'S').rect(6, 28, 20, 28, 'S');
  for (const y of [9, 14, 19, 24]) {
    board.rect(7, y, 10, y + 3, 'S').rect(8, y + 1, 9, y + 2, 'W');
    board.rect(14, y + 1, 18, y + 1, 'S').rect(14, y + 3, 17, y + 3, 'S');
    board.rows(7, y - 1, ['.....G', '....GG', 'G..GG.', 'GGGG..', '.GG...']);
  }
  const clip = part().rrect(8, 4, 17, 6, 1, 'S').rrect(10, 1, 15, 4, 2, 'S').outline();
  clip.rect(9, 4, 16, 4, 'W').px('W', [11, 2]).px('K', [12, 2], [13, 2]);
  // a pink pen beside it
  const pen = part();
  capsule(pen, 27.5, 6, 26, 22, 1.7, 'M');
  pen.poly([[24, 23], [28, 23], [26, 28]], 'A').outline();
  pen.px('K', [26, 28], [26, 27], [25, 27]);
  pen.swap('M', 'R', (x, y) => y <= 9).px('W', [26, 12], [26, 13], [26, 14], [26, 15], [27, 6], [27, 7]);
  pen.edge('M', 'R', 'r', { against: 'K' });
  return s.draw(board).draw(clip).draw(pen);
};

const stickyNotes = () => {
  const s = scene(S, S, 'W');
  const doodles = {
    heart: ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'],
    tick: ['.....', '....K', 'K..K.', '.KK..', '.....'],
    list: ['K.KKK', '.....', 'K.KKK', '.....', 'K.KK.'],
    bars: ['....K', '..K.K', '..K.K', 'K.K.K', 'K.K.K'],
    smile: ['.K.K.', '.K.K.', '.....', 'K...K', '.KKK.'],
    clock: ['.KKK.', 'K.K.K', 'K.KKK', 'K...K', '.KKK.'],
    star: ['..K..', 'KKKKK', '.KKK.', '.KKK.', 'K...K'],
    up: ['..K..', '.KKK.', 'K.K.K', '..K..', '..K..'],
    lines: ['KKKK.', '.....', 'KKKKK', '.....', 'KKK..'],
  };
  const notes = [
    [2, 2, 'Y', 'heart'], [12, 1, 'C', 'list'], [22, 2, 'M', 'tick'],
    [1, 12, 'M', 'bars'], [12, 11, 'O', 'smile'], [22, 12, 'G', 'lines'],
    [2, 22, 'C', 'up'], [11, 21, 'P', 'star'], [22, 22, 'Y', 'clock'],
  ];
  for (const [x, y, c, d] of notes) {
    s.rect(x + 1, y + 1, x + 8, y + 8, 'S');
    const n = part().rect(x, y, x + 6, y + 6, c).outline();
    n.rows(x + 1, y + 1, doodles[d]);
    n.px('K', [x + 6, y + 6]).px('W', [x + 5, y + 6], [x + 6, y + 5]);
    s.draw(n);
  }
  return s;
};

const penPot = () => {
  const s = scene(S, S, 'A');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(26, 31, 'W').band(26, 26, 'S');
  s.ell(16, 30, 10, 1, 'S');
  // a ruler at the back, leaning right
  const ruler = part().poly([[19, 18], [23, 18], [27, 2], [23, 2]], 'W').outline();
  for (let y = 3; y <= 15; y += 2) { const x = Math.round(27 - ((y - 2) * 4) / 16); ruler.px('K', [x, y]); if (y % 4 === 3) ruler.px('K', [x - 1, y]); }
  // pens
  const blue = part();
  capsule(blue, 17.5, 18, 18.5, 7, 1.2, 'B');
  blue.outline().rect(17, 6, 19, 9, 'C').px('K', [20, 7], [20, 8], [20, 9], [20, 10]).px('W', [18, 12], [18, 13]);
  const pink = part();
  capsule(pink, 13.5, 18, 13, 5, 1.3, 'M');
  pink.outline().rect(12, 4, 14, 6, 'R').rect(12, 8, 14, 8, 'W').px('W', [13, 10], [13, 11], [13, 12]);
  const pencil = part();
  capsule(pencil, 10.5, 18, 7.5, 8, 1.3, 'Y');
  pencil.poly([[6, 8], [9, 7], [6, 3]], 'A').outline();
  pencil.px('K', [6, 3], [6, 4]).px('W', [8, 10], [9, 13]);
  // the pot
  const pot = part().rrect(8, 16, 23, 29, 2, 'C').outline();
  pot.edge('C', 'B', 'br', { against: 'K', depth: 2 });
  pot.heart(15.5, 19, 7, 'W').rect(9, 16, 22, 16, 'W').px('W', [10, 19], [10, 20], [10, 21]);
  return s.draw(ruler).draw(blue).draw(pink).draw(pencil).draw(pot);
};

const stapler = () => {
  const s = scene(S, S, 'M');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 15 });
  s.band(17, 31, 'W').band(17, 17, 'S');
  const base = part().rrect(2, 20, 29, 22, 1, 'C').rect(23, 14, 29, 20, 'C').outline();
  base.edge('C', 'B', 'b', { against: 'K' }).rect(4, 20, 8, 20, 'S');
  const mag = part().poly([[5, 14], [25, 17], [25, 18], [5, 16]], 'S').outline();
  mag.px('W', [6, 14], [7, 14], [8, 15], [9, 15], [10, 15], [11, 15]);
  const arm = part().poly([[3, 9], [5, 6], [9, 5], [24, 5], [28, 7], [29, 10], [29, 15], [24, 16], [5, 12], [3, 11]], 'C').outline();
  arm.edge('C', 'B', 'br', { against: 'K', depth: 2 });
  arm.rect(8, 7, 14, 7, 'W').px('W', [6, 8], [7, 8]).rect(17, 8, 22, 9, 'Y').px('K', [26, 15], [27, 15], [26, 16], [27, 16]).px('S', [26, 15]);
  s.draw(base).draw(mag).draw(arm);
  // paperclips on the desk
  const clipArt = ['.XXXXXXXXX.', 'X.........X', 'X.XXXXXXX.X', 'X.X.......X', '.XXXXXXXXX.'];
  s.rows(3, 25, clipArt.map((r) => r.replace(/X/g, 'B')));
  s.rows(17, 26, clipArt.map((r) => r.replace(/X/g, 'M')));
  return s;
};

const filingCabinet = () => {
  const s = scene(S, S, 'Y');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(27, 31, 'W').band(27, 27, 'S');
  const body = part().rect(8, 3, 23, 29, 'C').outline();
  body.rect(8, 3, 23, 3, 'W').rect(22, 4, 23, 29, 'B');
  // the open drawer's dark hole, with folders standing in it
  body.rect(9, 4, 22, 6, 'K');
  body.rect(10, 5, 12, 6, 'M').rect(14, 5, 17, 6, 'W').rect(19, 5, 21, 6, 'M');
  body.rect(9, 7, 22, 7, 'A').rect(8, 8, 23, 8, 'N').rect(7, 9, 24, 9, 'A');
  // two closed drawers
  for (const y of [18, 24]) {
    body.rect(9, y - 1, 21, y - 1, 'B').rect(9, y, 9, y + 4, 'B').rect(21, y, 21, y + 4, 'B');
    body.rect(13, y + 1, 18, y + 1, 'W').rect(13, y + 2, 18, y + 2, 'S');
  }
  body.rect(9, 29, 21, 29, 'B');
  const front = part().rect(6, 11, 25, 16, 'C').outline();
  front.rect(6, 11, 25, 11, 'W').rect(24, 12, 25, 16, 'B').rect(6, 16, 23, 16, 'B');
  front.rect(12, 13, 19, 13, 'W').rect(12, 14, 19, 14, 'S');
  s.draw(body);
  s.px('K', [7, 9], [24, 9], [6, 9], [25, 9]);
  return s.draw(front);
};

export const pictures = [
  ['red high heel', highHeel],
  ['briefcase', briefcase],
  ['desk lamp', deskLamp],
  ['laptop', laptop],
  ['swivel chair', swivelChair],
  ['clipboard', clipboard],
  ['sticky notes', stickyNotes],
  ['pen pot', penPot],
  ['stapler', stapler],
  ['filing cabinet', filingCabinet],
];
