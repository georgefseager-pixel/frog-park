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
  bow.px('K', [21, 17]).px('W', [19, 16], [23, 16]);
  s.draw(shoe).draw(bow);
  sparkle(s, 23, 7, 'Y', 3);
  sparkle(s, 15, 4, 'Y', 1);
  sparkle(s, 28, 14, 'Y', 1);
  return s;
};

const briefcase = () => {
  const s = scene(S, S, 'M');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 23 });
  s.band(25, 31, 'W');
  s.ell(15.5, 30, 13, 0.8, 'S');
  const handle = part().rrect(10, 3, 21, 12, 3, 'N');
  handle.rrect(12, 5, 19, 12, 2, '.').outline();
  handle.px('A', [13, 3], [14, 3], [15, 3], [16, 3], [10, 6], [10, 7]);
  const body = part().rrect(2, 12, 29, 27, 2, 'N').outline();
  body.edge('N', 'A', 't', { against: 'K' });
  body.edge('N', 'U', 'br', { against: 'K' });
  body.px('A', [3, 14], [3, 15]);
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
  const s = scene(S, S, 'V');
  s.band(25, 31, 'N').band(25, 27, 'A');
  // the pool of light
  s.poly([[7, 10], [17, 10], [25, 24], [0, 24]], 'Y').ell(12.5, 25.5, 13.5, 1.6, 'Y');
  // a stack of papers, seen from a little above
  const stack = part().rect(3, 22, 17, 25, 'W').poly([[3, 21], [17, 21], [21, 17], [7, 17]], 'W');
  stack.where((x, y) => x >= 18 && x <= 21 && y >= 22 - (x - 17) && y <= 25 - (x - 17), 'S').outline();
  stack.rect(3, 23, 17, 23, 'S').rect(3, 25, 17, 25, 'S');
  stack.rect(9, 18, 13, 18, 'M').rect(7, 20, 15, 20, 'S').px('M', [14, 22], [15, 22], [14, 23], [15, 23]);
  // the lamp: base, two silver arms with gold joints, and a teal shade
  const arm = part().ell(25.5, 25, 4, 1.6, 'C');
  capsule(arm, 26, 23, 27, 11, 0.8, 'S');
  capsule(arm, 27, 11, 17, 5, 0.8, 'S');
  arm.outline();
  arm.edge('C', 'B', 'br', { against: 'K' });
  arm.rect(26, 10, 27, 11, 'Y').rect(25, 21, 26, 22, 'Y');
  const head = part().where((x, y) => y <= 8 && ((x - 12) / 6.5) ** 2 + ((y - 8) / 6) ** 2 <= 1, 'C').outline();
  crescent(head, 'C', 'B', 12, 8, 6, 5.6, 1.5);
  head.px('W', [8, 5], [9, 4], [8, 6]);
  s.draw(stack).draw(arm).draw(head);
  s.rect(10, 10, 14, 10, 'W').rect(11, 11, 13, 11, 'W');
  return s;
};

const laptop = () => {
  const s = scene(S, S, 'Y');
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
  const s = scene(S, S, 'C');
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
  const arms = part().rect(4, 15, 5, 18, 'Y').rect(26, 15, 27, 18, 'Y').rrect(2, 13, 6, 14, 1, 'M').rrect(25, 13, 29, 14, 1, 'M').outline();
  arms.rect(2, 14, 6, 14, 'R').rect(25, 14, 29, 14, 'R');
  const seat = part().rrect(7, 16, 24, 20, 2, 'M').outline();
  seat.edge('M', 'R', 'b', { against: 'K', depth: 2 });
  seat.rect(13, 21, 18, 21, 'K').px('W', [9, 17], [10, 17], [11, 17]);
  const back = part().rrect(8, 1, 23, 12, 2, 'M').outline();
  back.edge('M', 'R', 'br', { against: 'K', depth: 2 });
  back.rect(13, 3, 13, 10, 'R').rect(18, 3, 18, 10, 'R').px('W', [10, 2], [11, 2], [9, 3], [9, 4], [15, 2], [15, 3]);
  s.draw(base).draw(arms);
  s.rect(14, 13, 17, 15, 'K');
  return s.draw(seat).draw(back);
};

const clipboard = () => {
  const s = scene(S, S, 'B');
  s.dots('C', 4, 4, { x0: 1, y0: 1 });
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
  pen.poly([[24, 23], [28, 23], [26, 28]], 'S').outline();
  pen.px('K', [26, 28], [26, 27], [25, 27]);
  pen.swap('M', 'R', (x, y) => y <= 9).px('W', [26, 12], [26, 13], [26, 14], [26, 15], [27, 6], [27, 7]);
  pen.edge('M', 'R', 'r', { against: 'K' });
  return s.draw(board).draw(clip).draw(pen);
};

const stickyNotes = () => {
  const s = scene(S, S, 'W');
  const doodles = {
    heart: ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'],
    tick: ['.....', '....X', 'X..X.', '.XX..', '.....'],
    list: ['X.XXX', '.....', 'X.XXX', '.....', 'X.XX.'],
    bars: ['....X', '..X.X', '..X.X', 'X.X.X', 'X.X.X'],
    smile: ['.X.X.', '.X.X.', '.....', 'X...X', '.XXX.'],
    clock: ['.XXX.', 'X.X.X', 'X.XXX', 'X...X', '.XXX.'],
    twinkle: ['..X..', '..X..', 'XX.XX', '..X..', '..X..'],
    up: ['..X..', '.XXX.', 'X.X.X', '..X..', '..X..'],
    lines: ['XXXX.', '.....', 'XXXXX', '.....', 'XXX..'],
  };
  const notes = [
    [2, 2, 'Y', 'heart', 'R'], [12, 1, 'C', 'list', 'K'], [22, 2, 'M', 'tick', 'K'],
    [1, 12, 'M', 'bars', 'K'], [12, 11, 'O', 'smile', 'K'], [22, 12, 'G', 'lines', 'W'],
    [2, 22, 'C', 'up', 'K'], [11, 21, 'P', 'twinkle', 'W'], [22, 22, 'Y', 'clock', 'K'],
  ];
  for (const [x, y, c, d, ink] of notes) {
    s.rect(x + 1, y + 1, x + 8, y + 8, 'S');
    const n = part().rect(x, y, x + 6, y + 6, c).outline();
    n.rows(x + 1, y + 1, doodles[d].map((r) => r.replace(/X/g, ink)));
    n.px('K', [x + 6, y + 6]).px('W', [x + 5, y + 6], [x + 6, y + 5]);
    s.draw(n);
  }
  return s;
};

const penPot = () => {
  const s = scene(S, S, 'P');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(26, 31, 'W').band(26, 26, 'S');
  s.ell(16, 30, 10, 1, 'S');
  // a white ruler at the back
  const ruler = part().rect(20, 1, 23, 18, 'W').outline();
  for (let y = 2; y <= 15; y++) { if (y % 2 === 0) ruler.px('K', [20, y]); if (y % 4 === 0) ruler.px('K', [21, y]); }
  ruler.rect(23, 1, 23, 18, 'S');
  // a blue pen, a fat pink marker and a pencil
  const blue = part().rect(17, 6, 18, 18, 'B').rect(17, 4, 18, 5, 'C').outline();
  blue.px('W', [17, 8], [17, 9]);
  const pink = part().rect(12, 6, 15, 18, 'M').outline();
  pink.rect(12, 6, 15, 9, 'R').rect(12, 10, 15, 10, 'W').px('W', [13, 7], [13, 12], [13, 13], [13, 14]).rect(15, 11, 15, 18, 'R');
  const pencil = part().poly([[9, 18], [11, 18], [8, 8], [6, 8]], 'Y').poly([[6, 7], [8, 7], [6, 3]], 'A').outline();
  pencil.px('K', [6, 3], [6, 4]).px('W', [7, 9], [8, 12]);
  // the pot
  const pot = part().rrect(8, 16, 23, 29, 2, 'C').outline();
  pot.edge('C', 'B', 'br', { against: 'K', depth: 2 });
  pot.heart(15.5, 19, 7, 'W').rect(9, 16, 22, 16, 'W').px('W', [10, 19], [10, 20], [10, 21]);
  return s.draw(ruler).draw(blue).draw(pink).draw(pencil).draw(pot);
};

const stapler = () => {
  const s = scene(S, S, 'M');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 14 });
  s.band(17, 31, 'W').band(17, 17, 'S');
  // one piece from the side: the top arm, the hinge at the back and the flat base
  const body = part().poly([[3, 8], [4, 6], [7, 5], [22, 5], [26, 6], [28, 9], [28, 21], [23, 21], [23, 12], [4, 11], [3, 10]], 'C').rrect(2, 20, 28, 22, 1, 'C').outline();
  body.edge('C', 'B', 'b', { against: 'K' }).rect(27, 10, 28, 21, 'B').rect(24, 22, 28, 22, 'B');
  body.rect(6, 6, 14, 6, 'W').px('W', [5, 7]).rect(16, 8, 20, 9, 'Y');
  body.px('S', [25, 16], [26, 16], [25, 17], [26, 17]).px('K', [26, 17]).rect(4, 20, 9, 20, 'S');
  // the silver channel that holds the staples
  const mag = part().rect(5, 13, 22, 14, 'S').outline();
  mag.rect(5, 13, 22, 13, 'W');
  s.draw(body).draw(mag);
  // paperclips on the desk
  const clipArt = ['.XXXXXXXXX.', 'X.........X', 'X.XXXXXXX.X', 'X.X.......X', '.XXXXXXXXX.'];
  s.rows(3, 25, clipArt.map((r) => r.replace(/X/g, 'B')));
  s.rows(17, 26, clipArt.map((r) => r.replace(/X/g, 'M')));
  return s;
};

const filingCabinet = () => {
  const s = scene(S, S, 'M');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(27, 31, 'W').band(27, 27, 'S');
  const body = part().rect(6, 3, 25, 29, 'C').outline();
  body.rect(6, 3, 25, 3, 'W').rect(24, 4, 25, 29, 'B').rect(6, 29, 25, 29, 'B');
  // the open drawer's dark hole, with folders standing in it
  body.rect(7, 4, 24, 10, 'K');
  body.rect(7, 6, 24, 6, 'A').rect(6, 8, 25, 8, 'A').rect(5, 10, 26, 10, 'A');
  body.rect(7, 7, 24, 7, 'N').rect(6, 9, 25, 9, 'N');
  body.rect(8, 4, 12, 5, 'M').rect(14, 6, 18, 7, 'Y').rect(20, 8, 24, 9, 'W');
  // two closed drawers
  for (const y of [19, 24]) {
    body.rect(7, y + 4, 22, y + 4, 'B').rect(7, y, 7, y + 4, 'B').rect(22, y, 22, y + 4, 'B');
    body.rect(11, y + 1, 18, y + 1, 'W').rect(11, y + 2, 18, y + 2, 'S');
  }
  const front = part().rect(4, 12, 27, 17, 'C').outline();
  front.rect(4, 12, 27, 12, 'W').rect(26, 13, 27, 17, 'B').rect(4, 17, 25, 17, 'B');
  front.rect(11, 14, 20, 14, 'W').rect(11, 15, 20, 15, 'S');
  s.draw(body);
  s.px('K', [5, 9], [26, 9], [4, 10], [27, 10], [5, 8], [26, 8]);
  return s.draw(front);
};

const calculator = () => {
  const s = scene(S, S, 'C');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 22 });
  s.band(26, 31, 'W').band(26, 26, 'S');
  // the paper roll at the back, and the tape coming up off it
  const roll = part().rrect(6, 8, 25, 13, 2, 'W').outline();
  roll.rect(6, 11, 25, 13, 'S').px('S', [6, 9], [6, 10], [25, 9], [25, 10]);
  const tape = part().rect(11, 2, 20, 12, 'W');
  for (let x = 11; x <= 20; x += 2) tape.px('W', [x, 1]);
  tape.outline();
  tape.rect(15, 4, 19, 4, 'S').rect(13, 6, 19, 6, 'S').rect(16, 8, 19, 8, 'S').rect(13, 10, 19, 10, 'R');
  // the machine
  const body = part().rrect(4, 14, 27, 30, 2, 'M').outline();
  body.edge('M', 'R', 'br', { against: 'K', depth: 2 });
  body.rect(7, 15, 24, 20, 'K').rect(8, 16, 23, 19, 'V');
  body.px('C', [13, 16], [13, 17], [18, 16], [18, 17], [14, 18], [15, 19], [16, 19], [17, 18]).px('W', [9, 16], [10, 16], [9, 17]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 7 + c * 5, y = 22 + r * 3;
    body.rect(x, y, x + 2, y, c === 3 ? 'Y' : 'W').rect(x, y + 1, x + 2, y + 1, c === 3 ? 'O' : 'S');
  }
  body.px('W', [6, 15], [7, 15], [5, 16]);
  return s.draw(roll).draw(tape).draw(body);
};

const waterCooler = () => {
  const s = scene(S, S, 'Y');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(27, 31, 'W').band(27, 27, 'S');
  const bottle = part().poly([[11, 1], [20, 1], [21, 2], [21, 9], [18, 12], [18, 14], [13, 14], [13, 12], [10, 9], [10, 2]], 'C').outline();
  bottle.edge('C', 'B', 'br', { against: 'K', depth: 2 });
  bottle.swap('C', 'W', (x, y) => y <= 2).swap('B', 'W', (x, y) => y <= 2);
  bottle.rect(11, 6, 19, 6, 'B').px('W', [12, 4], [12, 5], [12, 7], [12, 8], [13, 4], [16, 9], [18, 4], [15, 11], [17, 8]);
  const body = part().rect(8, 15, 23, 29, 'W').outline();
  body.rect(8, 15, 23, 16, 'S').rect(22, 17, 23, 29, 'S');
  body.rect(10, 18, 21, 22, 'S').rect(10, 23, 21, 23, 'K');
  body.rect(12, 19, 14, 20, 'B').rect(17, 19, 19, 20, 'R').px('K', [15, 19], [16, 19], [15, 20], [16, 20], [15, 21], [16, 21]).px('W', [12, 19]);
  body.rect(10, 25, 20, 25, 'S').rect(10, 28, 20, 28, 'S').rect(10, 25, 10, 28, 'S').rect(20, 25, 20, 28, 'S');
  // a cup of water, and a stack of paper cups
  const cup = part().rect(1, 21, 6, 21, 'W').rect(2, 22, 5, 28, 'W').outline();
  cup.rect(2, 21, 5, 21, 'C').rect(2, 24, 5, 25, 'C').rect(5, 22, 5, 28, 'S').px('B', [5, 24], [5, 25]);
  const cups = part().rect(26, 14, 29, 28, 'W');
  for (const y of [13, 16, 19]) cups.rect(25, y, 30, y, 'W');
  cups.outline();
  cups.rect(29, 14, 29, 28, 'S').rect(26, 23, 29, 24, 'C').px('B', [29, 23], [29, 24]).px('W', [29, 13], [29, 16], [29, 19]);
  return s.draw(bottle).draw(body).draw(cup).draw(cups);
};

const blazer = () => {
  const s = scene(S, S, 'W');
  s.where((x) => x % 6 === 3 || x % 6 === 4, 'C');
  const rail = part().rect(0, 2, 31, 3, 'S').outline();
  rail.rect(0, 2, 31, 2, 'W');
  const hook = part().stroke([[13, 1], [14, 0], [15, 0], [16, 0], [17, 1], [17, 2], [17, 3], [17, 4], [16, 5], [16, 6], [15, 6]], 'S').outline();
  const sleeves = part().poly([[8, 8], [5, 9], [3, 12], [1, 25], [6, 26], [8, 13]], 'M').poly([[23, 8], [26, 9], [28, 12], [30, 25], [25, 26], [23, 13]], 'M').outline();
  sleeves.edge('M', 'R', 'br', { against: 'K' });
  sleeves.px('Y', [5, 23], [5, 25], [29, 23], [29, 25]);
  const torso = part().poly([[12, 6], [19, 6], [24, 9], [24, 18], [23, 20], [25, 29], [6, 29], [8, 20], [7, 18], [7, 9]], 'M').outline();
  torso.edge('M', 'R', 'br', { against: 'K' });
  // the lining and the hanger showing in the neck
  torso.poly([[13, 6], [18, 6], [16, 14], [15, 14]], 'U').rect(14, 6, 17, 6, 'S');
  // lapels
  torso.px('R', [10, 7], [10, 8], [10, 9], [9, 10], [10, 10], [9, 11], [10, 12], [11, 13], [12, 14], [13, 15], [14, 16], [15, 17]);
  torso.px('R', [21, 7], [21, 8], [21, 9], [22, 10], [21, 10], [22, 11], [21, 12], [20, 13], [19, 14], [18, 15], [17, 16], [16, 17]);
  torso.rect(16, 18, 16, 28, 'R').rect(9, 22, 12, 22, 'R').rect(19, 22, 22, 22, 'R');
  torso.rect(14, 19, 15, 20, 'Y').rect(14, 23, 15, 24, 'Y');
  torso.px('W', [19, 12], [20, 12], [21, 12], [20, 11], [21, 11], [8, 11], [8, 12]);
  return s.draw(rail).draw(hook).draw(sleeves).draw(torso);
};

const flipChart = () => {
  const s = scene(S, S, 'G');
  s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
  s.band(27, 31, 'W').band(27, 27, 'S');
  const legs = part().rect(15, 24, 16, 30, 'N');
  capsule(legs, 8, 24, 4, 30, 0.8, 'N');
  capsule(legs, 23, 24, 27, 30, 0.8, 'N');
  legs.outline();
  const pad = part().rect(5, 3, 26, 22, 'W').rrect(6, 1, 25, 3, 1, 'W').outline();
  pad.rect(5, 3, 26, 4, 'S').px('K', [8, 3], [23, 3]).rect(26, 5, 26, 22, 'S');
  pad.rect(7, 6, 15, 6, 'S');
  // the pie chart
  const cx = 13, cy = 14.5;
  pad.circ(cx, cy, 6.6, 'K');
  pad.where((x, y) => {
    if ((x - cx) ** 2 + (y - cy) ** 2 > 5.6 ** 2) return false;
    return true;
  }, 'M');
  pad.where((x, y) => {
    if (pad.get(x, y) !== 'M') return false;
    const a = (Math.atan2(x - cx, -(y - cy)) / (2 * Math.PI) + 1) % 1;
    return a >= 0.45 && a < 0.72;
  }, 'C');
  pad.where((x, y) => {
    if (pad.get(x, y) !== 'M') return false;
    const a = (Math.atan2(x - cx, -(y - cy)) / (2 * Math.PI) + 1) % 1;
    return a >= 0.72;
  }, 'Y');
  // a little key beside it
  pad.rect(21, 9, 22, 10, 'M').rect(21, 13, 22, 14, 'C').rect(21, 17, 22, 18, 'Y');
  pad.rect(24, 10, 25, 10, 'S').rect(24, 14, 25, 14, 'S').rect(24, 18, 25, 18, 'S');
  const tray = part().rect(4, 24, 27, 25, 'N').outline();
  s.draw(legs).draw(pad).draw(tray);
  s.rect(7, 22, 10, 22, 'M').px('K', [11, 22]).rect(15, 22, 18, 22, 'C').px('K', [14, 22]);
  return s;
};

const bossDesk = () => {
  const s = scene(S, S, 'A');
  s.band(28, 31, 'W');
  // the window, and the city outside
  const win = part().rect(2, 1, 29, 16, 'W').outline();
  win.rect(3, 2, 28, 15, 'C');
  win.circ(15.5, 4.5, 2.2, 'Y').rect(4, 3, 7, 3, 'W').rect(21, 2, 23, 2, 'W');
  const towers = [[3, 4, 9], [5, 7, 5], [8, 10, 8], [12, 13, 11], [18, 19, 10], [21, 23, 7], [24, 26, 4], [27, 28, 9]];
  for (const [x0, x1, top] of towers) {
    win.rect(x0, top, x1, 15, 'B');
    for (let y = top + 1; y <= 14; y += 2) for (let x = x0; x <= x1; x += 2) win.px('Y', [x, y]);
  }
  win.px('B', [25, 3], [6, 4]);
  win.rect(11, 2, 11, 15, 'W').rect(20, 2, 20, 15, 'W');
  s.draw(win);
  // the boss's big pink chair
  const chair = part().rrect(10, 8, 21, 24, 4, 'M').outline();
  chair.edge('M', 'R', 'br', { against: 'K', depth: 2 });
  chair.rect(13, 10, 13, 20, 'R').rect(18, 10, 18, 20, 'R').px('W', [12, 9], [13, 9], [11, 10], [11, 11], [15, 10], [15, 11]);
  // the desk
  const desk = part().rect(1, 22, 30, 29, 'N').outline();
  desk.rect(1, 22, 30, 22, 'A').rect(1, 23, 30, 23, 'K');
  desk.rect(10, 24, 10, 29, 'K').rect(21, 24, 21, 29, 'K').rect(2, 26, 9, 26, 'K').rect(22, 26, 29, 26, 'K');
  desk.px('Y', [5, 25], [6, 25], [5, 28], [6, 28], [25, 25], [26, 25], [25, 28], [26, 28]);
  desk.heart(15.5, 24, 5, 'Y');
  // on the desk: a plant, a gold name plate and a banker's lamp
  const plant = part().rect(3, 19, 6, 20, 'W').circ(4.5, 15.5, 2.4, 'G').px('G', [2, 13], [7, 13], [4, 12], [5, 12]).outline();
  plant.rect(3, 19, 6, 19, 'M');
  const plate = part().rect(12, 19, 19, 20, 'Y').outline();
  plate.rect(13, 19, 15, 19, 'W');
  const lamp = part().rrect(23, 14, 28, 16, 1, 'G').rect(25, 17, 26, 19, 'Y').rect(24, 20, 27, 20, 'Y').outline();
  lamp.px('W', [24, 14], [25, 14]);
  return s.draw(chair).draw(desk).draw(plant).draw(plate).draw(lamp);
};

export const pictures = [
  ['red high heel', highHeel],
  ['briefcase', briefcase],
  ['pink blazer', blazer],
  ['swivel chair', swivelChair],
  ['stapler', stapler],
  ['clipboard', clipboard],
  ['pen pot', penPot],
  ['laptop', laptop],
  ['desk lamp', deskLamp],
  ['calculator', calculator],
  ['water cooler', waterCooler],
  ['filing cabinet', filingCabinet],
  ['flip chart', flipChart],
  ['sticky notes', stickyNotes],
  ["boss's desk", bossDesk],
];
