// Little Ones, first half: playtime indoors. 36 x 36.
// A bright nursery: primary colours and soft pastels, chunky rounded toys.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Wallpaper dots on the scene that keep a pixel clear of everything on `avoid`.
const spots = (s, c, sx, sy, { x0 = 2, y0 = 2, y1 = S - 1, avoid = null, only = null } = {}) => {
  for (let y = y0, row = 0; y <= y1; y += sy, row++) for (let x = x0 + (row % 2 ? sx / 2 : 0); x < S; x += sx) {
    const X = Math.round(x);
    let ok = only === null || s.get(X, y) === only;
    if (ok && avoid) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (avoid.get(X + dx, y + dy) !== null) ok = false;
    if (ok) s.set(X, y, c);
  }
  return s;
};

export const pictures = [
  ['stacking rings', () => {
    const s = scene(S, S, 'C');
    s.band(27, 35, 'W').ell(17.5, 33.4, 16.5, 2.4, 'O').ell(17.5, 32.4, 17.5, 2.4, 'Y');
    const toy = part();
    const rings = [['R', 4, 28], ['O', 6, 23], ['Y', 8, 18], ['G', 10, 13], ['B', 12, 8]];
    for (const [c, x0, y0] of rings) toy.rrect(x0, y0, 35 - x0, y0 + 3, 2, c);
    toy.ell(17.5, 4.5, 3, 2.5, 'P').outline();
    toy.shade('R', 'U').shade('O', 'R').shade('Y', 'O').shade('G', 'D').shade('B', 'V').shade('P', 'V');
    for (const [, x0, y0] of rings) toy.px('W', [x0 + 2, y0 + 1], [x0 + 3, y0 + 1], [x0 + 5, y0 + 1]);
    toy.px('W', [16, 4]);
    spots(s, 'W', 6, 6, { x0: 2, y0: 3, y1: 24, avoid: toy });
    return s.draw(toy);
  }],

  ['building bricks', () => {
    const s = scene(S, S, 'A');
    s.band(25, 35, 'N').px('A', [1, 28], [2, 28], [3, 28], [31, 27], [32, 27], [33, 27], [14, 34], [15, 34], [16, 34], [22, 35], [23, 35]);
    const all = part();
    // a brick n studs wide; `studs` lists the ones still showing
    const brick = (x0, y0, n, c, lo, studs = []) => {
      const b = part().rect(x0, y0, x0 + 5 * n - 1, y0 + 5, c);
      for (const i of studs) b.rect(x0 + 1 + 5 * i, y0 - 2, x0 + 3 + 5 * i, y0 - 1, c);
      b.outline().shade(c, lo).px('W', [x0 + 1, y0 + 1], [x0 + 2, y0 + 1]);
      all.draw(b);
    };
    brick(8, 26, 4, 'B', 'V', [0]);
    brick(13, 19, 3, 'Y', 'O', [2]);
    brick(8, 12, 3, 'R', 'U', [0]);
    brick(13, 5, 2, 'G', 'D', [0, 1]);
    brick(0, 29, 2, 'R', 'U', [0, 1]);
    brick(26, 29, 2, 'G', 'D', [0, 1]);
    spots(s, 'W', 6, 6, { x0: 3, y0: 3, y1: 22, avoid: all });
    return s.draw(all);
  }],

  ['abacus', () => {
    const s = scene(S, S, 'G');
    s.band(31, 35, 'W');
    const frame = part().rect(2, 2, 33, 3, 'A').rect(2, 2, 3, 32, 'A').rect(32, 2, 33, 32, 'A').rect(1, 31, 5, 32, 'A').rect(30, 31, 34, 32, 'A').outline();
    frame.shade('A', 'O');
    const beads = part();
    const row = (y, c, lo, xs) => { for (const x of xs) beads.rows(x, y, [`.${c}${c}.`, `${c}W${c}${lo}`, `${c}${c}${c}${lo}`, `${c}${c}${c}${lo}`, `.${lo}${lo}.`]); };
    row(8, 'R', 'U', [7, 11, 15, 25]);
    row(16, 'Y', 'O', [7, 17, 21, 25]);
    row(24, 'B', 'V', [7, 11, 21, 25]);
    beads.outline();
    for (const y of [10, 18, 26]) s.rect(5, y, 30, y, 'K');
    frame.px('W', [2, 2], [3, 2], [5, 2], [2, 4], [2, 5]);
    return s.draw(frame).draw(beads);
  }],

  ['balloon dog', () => {
    const s = scene(S, S, 'Y');
    s.band(28, 35, 'W').ell(18, 33.5, 15, 1.6, 'S');
    // one twisted length of balloon, with a shine along its top left
    const sausage = (x0, y0, x1, y1, r, extra) => {
      const l = part();
      capsule(l, x0, y0, x1, y1, r, 'B');
      if (extra) extra(l);
      l.outline().edge('B', 'V', 'br', { against: 'K' });
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len, ny = dx / len;
      if (nx + ny > 0) { nx = -nx; ny = -ny; }
      const k = r - 1.6, ax = x0 + dx * 0.1 + nx * k, ay = y0 + dy * 0.1 + ny * k, bx = x0 + dx * 0.7 + nx * k, by = y0 + dy * 0.7 + ny * k;
      const shine = part().line(ax, ay, bx, by, 'C');
      l.where((x, y) => shine.get(x, y) === 'C' && l.get(x, y) === 'B', 'C');
      if (l.get(Math.round(ax), Math.round(ay)) === 'C') l.set(Math.round(ax), Math.round(ay), 'W');
      return l;
    };
    const dog = part();
    dog.draw(sausage(14.5, 8.5, 17, 3, 2.5));                 // far ear
    dog.draw(sausage(17, 22, 19.5, 30, 2.5));                 // far front leg
    dog.draw(sausage(29.5, 22, 31.5, 30, 2.5));               // far back leg
    dog.draw(sausage(29, 18, 32, 10.5, 2.2, (l) => l.circ(32.8, 7.4, 1, 'B'))); // tail
    dog.draw(sausage(17, 20, 26.5, 20, 3));                   // body
    dog.draw(sausage(14, 22, 11.5, 30, 2.8));                 // near front leg
    dog.draw(sausage(27, 22, 25, 30, 2.8));                   // near back leg
    dog.draw(sausage(13.5, 13, 14, 18, 2.8));                 // neck
    dog.draw(sausage(10.5, 11, 4.8, 12, 3, (l) => l.circ(1.4, 12.5, 1, 'B'))); // snout
    dog.draw(sausage(11.5, 8.5, 9, 3, 2.6));                  // near ear
    for (const [x, y, c] of [[3, 3, 'M'], [22, 4, 'G'], [26, 12, 'M'], [3, 20, 'G'], [22, 11, 'W'], [5, 25, 'W'], [33, 3, 'G'], [28, 2, 'W'], [21, 26, 'M'], [2, 17, 'M']]) if (dog.get(x, y) === null && dog.get(x + 1, y + 1) === null) s.rect(x, y, x + 1, y + 1, c);
    return s.draw(dog);
  }],

  ['shape sorter', () => {
    const s = scene(S, S, 'P');
    s.band(26, 35, 'W');
    const star = part().star(18.5, 6, 5.5, 'M').outline();
    star.shade('M', 'R').px('W', [17, 4]);
    const box = part();
    for (let y = 9; y <= 13; y++) box.rect(7 + 14 - y, y, 24 + 14 - y, y, 'R');
    box.rect(7, 14, 24, 15, 'R').rect(7, 16, 24, 29, 'Y');
    for (let k = 0; k <= 4; k++) box.rect(25 + k, 14 - k, 25 + k, 15 - k, 'U').rect(25 + k, 16 - k, 25 + k, 29 - k, 'O');
    box.outline();
    box.edge('Y', 'O', 'b', { against: 'K' });
    box.px('W', [8, 14], [9, 14], [10, 14], [12, 14]);
    // the holes: a circle, a square and a triangle in front, a star on top
    const holes = part().circ(11, 19, 2.5, 'V').rect(17, 17, 21, 21, 'V').poly([[15.5, 22], [19.5, 26], [11.5, 26]], 'V');
    holes.edge('V', 'K', 'tl');
    box.draw(holes);
    box.ell(18.5, 11, 5.5, 1.6, 'K');
    star.where((x, y) => star.get(x, y) !== null && y > 11, '.');
    const ball = part().circ(3.5, 30.5, 3, 'G').outline();
    crescent(ball, 'G', 'D', 3.5, 30.5, 3, 3, 1.2);
    ball.px('W', [2, 29]);
    const tri = part().poly([[12.5, 30], [17.5, 34], [7.5, 34]], 'R').outline();
    tri.shade('R', 'U').px('W', [12, 31]);
    const cube = part().rect(27, 28, 33, 33, 'B').outline();
    cube.shade('B', 'V').px('W', [28, 29], [29, 29]);
    spots(s, 'W', 6, 6, { x0: 2, y0: 3, y1: 22, avoid: box });
    return s.draw(box).draw(star).draw(ball).draw(tri).draw(cube);
  }],

  ['sippy cup and bib', () => {
    const s = scene(S, S, 'M');
    s.checker(30, 35, 2, 'P', 'W');
    const bib = part().ell(10.5, 18, 9.5, 10, 'W').circ(10.5, 7.5, 6, 'W');
    bib.circ(10.5, 7, 3.2, '.').outline();
    bib.edge('W', 'C', 'tlbr', { against: 'K' }).edge('W', 'S', 'br');
    bib.rect(10, 2, 11, 3, 'Y');
    // a frog printed on the front
    bib.ell(10.5, 20.5, 4.6, 3.4, 'G').circ(7.5, 17.5, 2, 'G').circ(13.5, 17.5, 2, 'G').edge('G', 'D', 'b');
    bib.px('W', [7, 17], [7, 18], [14, 17], [14, 18]).px('K', [8, 17], [8, 18], [13, 17], [13, 18]);
    bib.px('K', [9, 21], [10, 22], [11, 22], [12, 21]).px('M', [7, 21], [14, 21]);
    const handles = part().arc(19, 24.5, 3.5, 4, 90, 270, 'Y', 2.4).arc(30, 24.5, 3.5, 4, -90, 90, 'Y', 2.4).outline();
    handles.shade('Y', 'O');
    const body = part().rrect(20, 15, 29, 32, 3, 'C').outline();
    body.shade('C', 'B', { depth: 2 }).rect(21, 20, 21, 25, 'W').star(25, 25, 2.8, 'W');
    const lid = part().rrect(19, 13, 30, 17, 2, 'Y').rrect(21, 9, 27, 13, 2, 'Y').rrect(22, 6, 26, 10, 2, 'Y').outline();
    lid.shade('Y', 'O').px('W', [23, 7], [23, 8], [21, 14], [22, 14]);
    const all = part().draw(bib).draw(handles).draw(body).draw(lid);
    spots(s, 'W', 6, 6, { x0: 3, y0: 2, y1: 27, avoid: all });
    return s.draw(all);
  }],

  ['easel', () => {
    const s = scene(S, S, 'B');
    s.band(31, 35, 'V');
    const back = part().rect(17, 26, 18, 31, 'N').outline();
    const legs = part().rect(15, 1, 20, 3, 'A');
    capsule(legs, 14.5, 2, 5.5, 33, 1, 'A');
    capsule(legs, 20.5, 2, 29.5, 33, 1, 'A');
    legs.outline().edge('A', 'N', 'r', { against: 'K' });
    const canvas = part().rect(5, 4, 30, 23, 'W').outline();
    // the painting: a strip of sky, a sun, a house, grass and a flower
    canvas.rect(6, 5, 29, 5, 'C').px('C', [15, 6], [16, 6], [17, 6], [26, 6], [27, 6], [28, 6], [29, 6]);
    canvas.circ(9.5, 9.5, 2.6, 'Y').px('Y', [14, 9], [15, 9], [13, 13], [14, 14], [9, 14], [9, 15]);
    canvas.poly([[21.5, 7], [28, 12], [15, 12]], 'R').rect(17, 13, 26, 19, 'O').rect(21, 16, 22, 19, 'N').rect(18, 14, 19, 15, 'W').rect(24, 14, 25, 15, 'W');
    canvas.rect(6, 20, 29, 21, 'G').px('G', [7, 19], [12, 19], [14, 19], [28, 19], [10, 17], [10, 18], [10, 19]).px('R', [10, 16], [9, 16], [11, 16], [10, 15]);
    const tray = part().rect(3, 24, 32, 26, 'A').rect(7, 22, 8, 23, 'R').rect(11, 22, 12, 23, 'Y').outline();
    tray.edge('A', 'N', 'b').px('W', [7, 22], [11, 22]);
    s.draw(back).draw(legs).draw(canvas).draw(tray);
    s.px('Y', [10, 33], [11, 33], [12, 34], [24, 34]).px('R', [22, 33], [23, 33], [8, 34]);
    return s.px('W', [2, 3], [33, 6], [1, 14], [34, 17], [2, 21], [33, 22], [25, 1], [9, 1]);
  }],

  ['finger painting', () => {
    const s = scene(S, S, 'N');
    for (const [x, y, n] of [[0, 25, 3], [12, 25, 2], [22, 26, 2], [33, 27, 3], [11, 34, 3], [22, 35, 3], [0, 33, 2], [33, 34, 3], [0, 0, 4], [20, 0, 5]]) s.rect(x, y, x + n - 1, y, 'A');
    const paper = part().rect(3, 2, 32, 22, 'W').outline();
    paper.shade('W', 'S');
    const hand = ['....X.X..', '..X.X.X.X', '..X.X.X.X', '..X.X.X.X', 'X.XXXXXXX', 'XXXXXXXXX', '.XXXXXXXX', '..XXXXXXX', '...XXXXX.'];
    const print = (x, y, c, flip) => paper.rows(x, y, hand.map((r) => (flip ? [...r].reverse().join('') : r).replaceAll('X', c)));
    print(4, 4, 'R');
    print(14, 9, 'B', true);
    print(23, 3, 'G');
    for (const [x, y, c] of [[5, 16, 'O'], [8, 18, 'Y'], [11, 16, 'O'], [25, 15, 'Y'], [28, 17, 'O'], [25, 19, 'O'], [16, 4, 'Y'], [19, 5, 'O']]) paper.rect(x, y, x + 1, y + 1, c);
    const pot = (cx, cy, c, lo) => {
      const p = part().circ(cx, cy, 4, 'W').outline();
      p.circ(cx, cy, 3, c).edge(c, lo, 'tl').edge('W', 'S', 'br', { against: 'K' });
      return p.px('W', [cx + 0.5, cy + 0.5], [cx + 1.5, cy + 0.5]);
    };
    s.draw(paper).draw(pot(7.5, 29.5, 'R', 'U')).draw(pot(17.5, 30.5, 'Y', 'O')).draw(pot(27.5, 29.5, 'B', 'V'));
    return s.px('R', [2, 26], [13, 28], [12, 31]).px('B', [33, 30], [22, 28], [23, 33]);
  }],

  ['toy box', () => {
    const s = scene(S, S, 'C');
    s.band(28, 35, 'W').ell(18, 33.5, 16, 1.6, 'S');
    const gir = part();
    capsule(gir, 26, 21, 25.5, 9, 1.7, 'Y');
    gir.ell(27.5, 6.5, 3.6, 2.6, 'Y').outline();
    gir.edge('Y', 'O', 'r', { against: 'K' }).px('O', [25, 11], [26, 13], [25, 15], [26, 17], [25, 5]);
    gir.px('K', [25, 3], [25, 2], [28, 3], [28, 2], [27, 6], [30, 6], [29, 8]);
    const ball = part().circ(20.5, 14.5, 4.5, 'B').outline();
    crescent(ball, 'B', 'V', 20.5, 14.5, 4.2, 4.2, 1.5);
    ball.where((x, y) => 'BV'.includes(ball.get(x, y) || '-') && Math.abs(y - 13.5) <= 0.6, 'W').px('W', [18, 11]);
    const ted = part().ell(11.5, 12, 5.5, 5, 'N').circ(7, 7.5, 2.2, 'N').circ(16, 7.5, 2.2, 'N').outline();
    ted.ell(11.5, 14, 2.6, 2, 'A').px('A', [7, 7], [7, 8], [16, 7], [16, 8], [8, 10]);
    ted.px('K', [9, 11], [9, 10], [14, 11], [14, 10], [11, 13], [12, 13], [11, 15], [12, 15]);
    const box = part().rect(3, 18, 32, 20, 'R').rect(5, 21, 30, 32, 'R').outline();
    box.shade('R', 'U').rect(5, 21, 30, 21, 'U').px('W', [5, 19], [6, 19], [8, 19]);
    box.star(17.5, 26.8, 4.5, 'Y').edge('Y', 'O', 'br');
    const paws = part().ell(8.5, 18.5, 2.3, 1.8, 'N').ell(15.5, 18.5, 2.3, 1.8, 'N').outline().px('A', [8, 19], [15, 19]);
    const brick = part().rect(25, 31, 32, 34, 'B').rect(26, 29, 27, 30, 'B').rect(30, 29, 31, 30, 'B').outline();
    brick.shade('B', 'V').px('W', [26, 32], [27, 32]);
    const all = part().draw(gir).draw(ball).draw(ted).draw(box).draw(paws).draw(brick);
    spots(s, 'W', 6, 6, { x0: 2, y0: 3, y1: 25, avoid: all });
    return s.draw(all);
  }],

  ['cot and mobile', () => {
    const s = scene(S, S, 'P');
    s.band(32, 35, 'V').ell(17.5, 34.5, 13, 1.4, 'M');
    s.rect(6, 19, 29, 27, 'V').rect(7, 25, 28, 26, 'W').ell(11.5, 23.5, 3.6, 1.6, 'W');
    const bars = part();
    for (const x of [9, 13, 17, 21, 25]) bars.rect(x, 20, x, 26, 'W').rect(x + 1, 20, x + 1, 26, 'S');
    const frame = part().rect(3, 14, 5, 32, 'W').rect(30, 16, 32, 32, 'W').rect(3, 17, 32, 18, 'W').rect(3, 28, 32, 29, 'W').circ(4, 12.5, 2, 'W').circ(31, 14.5, 2, 'W').outline();
    frame.shade('W', 'S');
    const blanket = part().poly([[20, 16], [28, 16], [28, 25], [20, 23]], 'M').outline();
    blanket.edge('M', 'U', 'br', { against: 'K' }).px('W', [22, 19], [25, 18], [23, 22], [26, 22], [26, 20]);
    const mobile = part().star(9.5, 10, 3.2, 'Y').star(25.5, 11, 3.2, 'Y').outline();
    mobile.shade('Y', 'O');
    const mid = part().star(17.5, 8.5, 3.2, 'W').outline();
    mid.shade('W', 'S');
    s.line(17, 0, 17, 2, 'K').line(17, 2, 9, 4, 'K').line(18, 2, 26, 4, 'K').line(9, 4, 9, 6, 'K').line(26, 4, 26, 7, 'K').line(17, 2, 17, 4, 'K');
    s.draw(bars).draw(frame).draw(blanket).draw(mobile).draw(mid);
    const all = part().draw(frame).draw(blanket).draw(mobile).draw(mid);
    return spots(s, 'W', 7, 6, { x0: 2, y0: 3, y1: 15, only: 'P', avoid: all });
  }],

  ['cardboard rocket', () => {
    const s = scene(S, S, 'V');
    s.twinkle(4, 6, 'Y').twinkle(31, 5, 'Y').twinkle(5, 17, 'Y').twinkle(31, 15, 'Y');
    s.px('W', [2, 12], [1, 2], [33, 1], [28, 11], [8, 11], [34, 34], [1, 34], [9, 2], [27, 35], [7, 34], [33, 10]);
    const flame = part().poly([[11, 29], [24, 29], [23, 33], [20.5, 31], [17.5, 35], [14.5, 31], [12, 33]], 'O').outline();
    flame.poly([[14, 29], [21, 29], [19.5, 31], [17.5, 33], [15.5, 31]], 'Y');
    const fins = part().poly([[10, 19], [10, 30], [3, 32], [3, 27]], 'R').poly([[25, 19], [25, 30], [32, 32], [32, 27]], 'R').outline();
    fins.shade('R', 'U');
    const body = part().rect(10, 12, 25, 29, 'A').outline();
    body.shade('A', 'N', { depth: 2 }).rect(10, 12, 25, 13, 'W');
    // crayon windows and rivets
    body.circ(17.5, 18.5, 3.7, 'B').circ(17.5, 18.5, 2.6, 'C').px('W', [16, 17], [17, 17], [16, 18]);
    body.circ(17.5, 25.5, 2, 'B').rect(17, 25, 18, 26, 'C');
    body.px('R', [12, 16], [12, 21], [12, 26], [22, 16], [22, 21], [22, 26]);
    const cone = part().poly([[17.5, 1], [26.5, 11], [8.5, 11]], 'R').outline();
    cone.shade('R', 'U', { depth: 2 }).px('W', [16, 5], [15, 6], [15, 7]);
    return s.draw(flame).draw(fins).draw(body).draw(cone);
  }],

  ['marble run', () => {
    const s = scene(S, S, 'W');
    s.band(30, 35, 'C');
    const all = part();
    const posts = part().rect(3, 2, 5, 30, 'P').rect(30, 9, 32, 30, 'P').outline();
    posts.shade('P', 'V');
    all.draw(posts);
    const ramp = (x0, y0, x1, y1, c, lo) => {
      const r = part(), n = Math.abs(x1 - x0), d = Math.sign(x1 - x0);
      for (let i = 0; i <= n; i++) { const y = Math.round(y0 + ((y1 - y0) * i) / n); r.rect(x0 + d * i, y, x0 + d * i, y + 2, c); }
      r.outline().edge(c, lo, 'b', { against: 'K' }).px('W', [x0 + d, y0], [x0 + 2 * d, y0]);
      all.draw(r);
    };
    const marble = (x, y, c, lo) => all.draw(part().rows(x, y, [`.${c}${c}.`, `${c}W${c}${lo}`, `${c}${c}${c}${lo}`, `.${lo}${lo}.`]).outline());
    marble(25, 25, 'R', 'U');
    ramp(6, 5, 23, 8, 'R', 'U');
    ramp(29, 13, 12, 16, 'Y', 'O');
    ramp(6, 21, 23, 24, 'G', 'D');
    marble(10, 1, 'B', 'V');
    marble(25, 8, 'G', 'D');
    marble(13, 10, 'R', 'U');
    marble(7, 16, 'B', 'V');
    marble(18, 18, 'Y', 'O');
    const tray = part().rrect(2, 29, 33, 32, 2, 'B').outline();
    tray.shade('B', 'V').px('W', [4, 30], [5, 30], [7, 30]);
    all.draw(tray);
    spots(s, 'C', 6, 6, { x0: 2, y0: 3, y1: 27, avoid: all });
    return s.draw(all);
  }],

  ['dressing-up box', () => {
    const s = scene(S, S, 'P');
    s.band(30, 35, 'V');
    const lid = part().rrect(8, 4, 31, 20, 3, 'N').outline();
    lid.rrect(10, 6, 29, 20, 2, 'U').px('A', [11, 4], [12, 4], [13, 4], [15, 4]);
    const pile = part().ell(20, 19, 9, 3.5, 'M').circ(16, 17, 2.6, 'M').circ(25, 16.5, 3.2, 'M').outline();
    pile.shade('M', 'R');
    const wand = part();
    capsule(wand, 15.5, 18, 12.5, 9, 0.7, 'W');
    wand.star(11.5, 5, 4.2, 'Y').outline();
    wand.shade('Y', 'O').px('W', [11, 3]);
    const crown = part().rows(20, 8, ['Y...Y...Y', 'Y...Y...Y', 'YY.YYY.YY', 'YYYYYYYYY', 'YRYYWYYRY', 'YYYYYYYYY', 'OOOOOOOOO']).outline();
    const body = part().rect(7, 20, 32, 31, 'N').outline();
    body.edge('N', 'U', 'br', { against: 'K' }).rect(7, 26, 32, 26, 'U');
    body.rect(27, 20, 28, 31, 'A').rect(18, 20, 21, 23, 'Y').px('K', [19, 22], [20, 22]).px('O', [18, 23], [19, 23], [20, 23], [21, 23]).px('A', [23, 22], [24, 22], [23, 28], [24, 28], [15, 28], [16, 28]);
    // the cape, hanging over the front
    const cape = part().poly([[7, 18], [14, 18], [15, 26], [16, 33], [2, 33], [5, 25]], 'R').outline();
    cape.edge('R', 'U', 'r', { against: 'K' }).line(8, 21, 6, 31, 'U').line(12, 21, 12, 31, 'U');
    cape.rect(7, 18, 14, 19, 'Y').px('O', [10, 19], [11, 19]).where((x, y) => 'RU'.includes(cape.get(x, y) || '-') && y === 32, 'Y');
    s.draw(lid).draw(pile).draw(wand).draw(crown).draw(body).draw(cape);
    return s.twinkle(4, 6, 'W').twinkle(32, 12, 'W').px('W', [19, 2], [2, 15], [1, 2], [33, 3], [34, 24], [3, 20]);
  }],

  ['puppet theatre', () => {
    const s = scene(S, S, 'C');
    s.band(31, 35, 'A');
    const booth = part().rrect(3, 1, 32, 8, 3, 'Y').rect(3, 5, 32, 33, 'Y');
    booth.rect(5, 8, 30, 20, 'V');
    booth.where((x, y) => x >= 3 && x <= 32 && y >= 23 && y <= 33, 'W').where((x, y) => x >= 3 && x <= 32 && y >= 23 && y <= 33 && (x - 3) % 4 < 2, 'R');
    booth.outline();
    booth.rect(3, 7, 32, 7, 'O').rows(15, 1, ['..RR..', '..RR..', 'RRRRRR', '.RRRR.', '.RRRR.', '.R..R.']).px('W', [7, 4], [11, 4], [24, 4], [28, 4]);
    // two sock puppets with button eyes, wide mouths and stripy cuffs
    const socks = part().rrect(9, 10, 16, 22, 3, 'G').rrect(19, 10, 26, 22, 3, 'M').outline();
    socks.rect(10, 11, 11, 12, 'W').rect(14, 11, 15, 12, 'W').px('K', [11, 12], [15, 12]);
    socks.rect(20, 11, 21, 12, 'W').rect(24, 11, 25, 12, 'W').px('K', [20, 12], [24, 12]);
    socks.rect(9, 15, 16, 15, 'K').rect(19, 15, 26, 15, 'K').px('R', [12, 16], [13, 16], [22, 16], [23, 16]);
    socks.rect(9, 18, 16, 18, 'Y').rect(9, 20, 16, 20, 'Y').rect(19, 18, 26, 18, 'U').rect(19, 20, 26, 20, 'U');
    const drapes = part().poly([[5, 8], [11, 8], [7, 12], [7, 20], [5, 20]], 'R').poly([[30, 8], [24, 8], [28, 12], [28, 20], [30, 20]], 'R');
    drapes.rect(5, 8, 30, 8, 'R').px('U', [6, 11], [6, 12], [6, 13], [6, 15], [6, 16], [6, 17], [6, 19], [29, 11], [29, 12], [29, 13], [29, 15], [29, 16], [29, 17], [29, 19], [8, 9], [27, 9]);
    const ledge = part().rect(2, 21, 33, 22, 'A').outline();
    ledge.rect(2, 22, 33, 22, 'O');
    const all = part().draw(booth).draw(socks).draw(drapes).draw(ledge);
    spots(s, 'W', 6, 6, { x0: 0, y0: 3, y1: 28, avoid: all });
    return s.draw(all);
  }],

  ['dolls house', () => {
    const s = scene(S, S, 'G');
    s.band(33, 35, 'N');
    const house = part().rect(25, 3, 28, 9, 'N').poly([[17.5, 1], [34, 12], [1, 12]], 'R').rect(4, 13, 31, 32, 'W').outline();
    house.where((x, y) => house.get(x, y) === 'R' && (y === 6 || y === 9) && x % 4 !== 0, 'U').swap('R', 'U', (x, y) => y === 12);
    house.circ(17.5, 7.5, 2.6, 'W').rect(17, 7, 18, 8, 'C');
    house.rect(5, 14, 16, 21, 'M').rect(18, 14, 30, 21, 'C').rect(5, 23, 16, 31, 'A').rect(18, 23, 30, 31, 'P');
    // bedroom
    house.rect(6, 17, 6, 21, 'N').rect(15, 19, 15, 21, 'N').rect(7, 18, 8, 19, 'W').rect(9, 19, 14, 19, 'B').rect(7, 20, 14, 20, 'B');
    house.rect(10, 15, 13, 17, 'C').rect(10, 16, 13, 16, 'W');
    // sitting room
    house.rect(20, 17, 27, 18, 'R').rect(19, 18, 28, 20, 'R').rect(20, 20, 27, 20, 'U').px('K', [19, 21], [28, 21]).px('W', [22, 18], [25, 18]);
    house.rect(29, 15, 30, 16, 'Y').rect(30, 17, 30, 21, 'N');
    // kitchen
    house.rect(7, 27, 13, 27, 'N').rect(8, 28, 8, 31, 'N').rect(12, 28, 12, 31, 'N').px('W', [10, 26]).px('G', [10, 25]).px('R', [10, 24], [9, 23], [11, 23]);
    house.rect(14, 24, 15, 25, 'Y');
    // playroom
    house.rect(19, 25, 23, 31, 'N').rect(21, 26, 21, 30, 'K').px('Y', [20, 28], [22, 28]);
    house.rect(27, 29, 29, 31, 'R').px('G', [27, 26], [28, 25], [29, 26], [28, 27], [28, 28], [27, 27], [29, 27]);
    return s.draw(house);
  }],
];
