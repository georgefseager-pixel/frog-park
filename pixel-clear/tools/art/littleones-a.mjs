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
    s.band(27, 35, 'W').ell(19, 32.5, 16, 2.2, 'C');
    const toy = part();
    for (const [c, x0, y0] of [['R', 4, 28], ['O', 6, 23], ['Y', 8, 18], ['G', 10, 13], ['B', 12, 8]]) toy.rrect(x0, y0, 35 - x0, y0 + 3, 2, c);
    toy.ell(17.5, 4.5, 3, 2.5, 'P').outline();
    toy.shade('R', 'U').shade('O', 'R').shade('Y', 'O').shade('G', 'D').shade('B', 'V').shade('P', 'V');
    for (const [x0, y0] of [[4, 28], [6, 23], [8, 18], [10, 13], [12, 8]]) toy.px('W', [x0 + 2, y0 + 1], [x0 + 3, y0 + 1], [x0 + 5, y0 + 1]);
    toy.px('W', [16, 4]);
    spots(s, 'W', 6, 6, { x0: 2, y0: 3, y1: 24, avoid: toy });
    return s.draw(toy);
  }],

  ['building bricks', () => {
    const s = scene(S, S, 'W');
    s.band(25, 35, 'A').ell(18, 33, 15, 1.8, 'O');
    const all = part();
    // a brick n studs wide; `studs` lists the ones still showing
    const brick = (x0, y0, n, c, lo, studs = []) => {
      const b = part().rect(x0, y0, x0 + 4 * n - 1, y0 + 4, c);
      for (const i of studs) b.rect(x0 + 1 + 4 * i, y0 - 2, x0 + 2 + 4 * i, y0 - 1, c);
      b.outline().shade(c, lo).px('W', [x0 + 1, y0 + 1], [x0 + 2, y0 + 1]);
      for (const i of studs) b.px('W', [x0 + 1 + 4 * i, y0 - 2]);
      all.draw(b);
    };
    brick(10, 27, 4, 'B', 'V', [0]);
    brick(14, 21, 3, 'R', 'U', [2]);
    brick(10, 15, 3, 'Y', 'O', [0]);
    brick(14, 9, 2, 'G', 'D', [1]);
    brick(14, 3, 1, 'B', 'V', [0]);
    brick(1, 30, 2, 'G', 'D', [0, 1]);
    brick(26, 29, 2, 'R', 'U', [0, 1]);
    spots(s, 'C', 6, 6, { x0: 3, y0: 3, y1: 22, avoid: all });
    return s.draw(all);
  }],

  ['abacus', () => {
    const s = scene(S, S, 'P');
    s.band(33, 35, 'W');
    const frame = part().rect(2, 2, 33, 3, 'A').rect(2, 2, 3, 31, 'A').rect(32, 2, 33, 31, 'A').rect(1, 31, 5, 32, 'A').rect(30, 31, 34, 32, 'A').outline();
    frame.shade('A', 'O');
    const beads = part();
    const row = (y, c, lo, xs) => { for (const x of xs) beads.rows(x, y, [`.${c}${c}.`, `${c}W${c}${lo}`, `${c}${c}${c}${lo}`, `.${lo}${lo}.`]); };
    row(8, 'R', 'U', [6, 11, 16, 26]);
    row(14, 'Y', 'O', [6, 16, 21, 26]);
    row(20, 'G', 'D', [6, 11, 21, 26]);
    row(26, 'B', 'V', [11, 16, 21, 26]);
    beads.outline();
    for (const y of [10, 16, 22, 28]) s.rect(5, y, 30, y, 'K');
    spots(s, 'W', 6, 6, { x0: 8, y0: 6, y1: 30, only: 'P' });
    return s.draw(frame).draw(beads);
  }],

  ['balloon dog', () => {
    const s = scene(S, S, 'Y');
    s.band(28, 35, 'W').ell(18, 33, 15, 1.8, 'S');
    // one twisted length of balloon, with a shine along its top left
    const sausage = (x0, y0, x1, y1, r, extra) => {
      const l = part();
      capsule(l, x0, y0, x1, y1, r, 'B');
      if (extra) extra(l);
      l.outline().edge('B', 'V', 'br', { against: 'K' });
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len, ny = dx / len;
      if (nx + ny > 0) { nx = -nx; ny = -ny; }
      const k = r - 1.5, ax = x0 + dx * 0.1 + nx * k, ay = y0 + dy * 0.1 + ny * k, bx = x0 + dx * 0.7 + nx * k, by = y0 + dy * 0.7 + ny * k;
      const shine = part().line(ax, ay, bx, by, 'C');
      l.where((x, y) => shine.get(x, y) === 'C' && l.get(x, y) === 'B', 'C');
      if (l.get(Math.round(ax), Math.round(ay)) === 'C') l.set(Math.round(ax), Math.round(ay), 'W');
      return l;
    };
    const dog = part();
    dog.draw(sausage(13.5, 8, 16, 2.5, 2.2));                 // far ear
    dog.draw(sausage(17, 21, 19, 30, 2.3));                   // far front leg
    dog.draw(sausage(29.5, 21, 31.5, 30, 2.3));               // far back leg
    dog.draw(sausage(29, 18, 32.5, 10, 2, (l) => l.circ(33, 7, 1, 'B'))); // tail
    dog.draw(sausage(17, 19.5, 27, 19.5, 2.8));               // body
    dog.draw(sausage(14, 21.5, 12, 30, 2.5));                 // near front leg
    dog.draw(sausage(27, 21.5, 25.5, 30, 2.5));               // near back leg
    dog.draw(sausage(13, 12.5, 14, 17.5, 2.5));               // neck
    dog.draw(sausage(10.5, 10, 4.5, 11, 2.7, (l) => l.circ(1.5, 11.5, 1, 'B'))); // snout
    dog.draw(sausage(11, 8, 9, 2.5, 2.3));                    // near ear
    for (const [x, y, c] of [[3, 3, 'M'], [22, 4, 'G'], [27, 12, 'M'], [3, 20, 'G'], [22, 12, 'W'], [5, 25, 'W'], [33, 24, 'G'], [28, 2, 'W'], [21, 26, 'M']]) s.rect(x, y, x + 1, y + 1, c);
    return s.draw(dog);
  }],

  ['shape sorter', () => {
    const s = scene(S, S, 'C');
    s.band(26, 35, 'W');
    const star = part().star(18.5, 6, 5.5, 'P').outline();
    star.shade('P', 'V').px('W', [17, 4]);
    const box = part();
    for (let y = 9; y <= 13; y++) box.rect(7 + 14 - y, y, 24 + 14 - y, y, 'R');
    box.rect(7, 14, 24, 15, 'R').rect(7, 16, 24, 29, 'Y');
    for (let k = 0; k <= 4; k++) box.rect(25 + k, 14 - k, 25 + k, 15 - k, 'U').rect(25 + k, 16 - k, 25 + k, 29 - k, 'O');
    box.outline();
    box.edge('Y', 'O', 'b', { against: 'K' });
    box.px('W', [8, 14], [9, 14], [10, 14], [12, 14]);
    // the holes: a circle, a square and a triangle in front, a star on top
    const holes = part().circ(11, 20, 2.5, 'V').rect(17, 18, 21, 22, 'V').poly([[15.5, 23], [19.5, 27], [11.5, 27]], 'V');
    holes.edge('V', 'K', 'tl');
    box.draw(holes);
    box.ell(18.5, 11, 5.5, 1.6, 'K');
    star.where((x, y) => star.get(x, y) !== null && y > 11, '.');
    const blocks = part().circ(4, 30.5, 3.2, 'G').outline();
    crescent(blocks, 'G', 'D', 4, 30.5, 3, 3, 1.2);
    blocks.px('W', [2, 29]);
    const tri = part().poly([[13.5, 28], [18.5, 34], [8.5, 34]], 'R').outline();
    tri.shade('R', 'U').px('W', [13, 30]);
    const cube = part().rect(27, 28, 33, 33, 'B').outline();
    cube.shade('B', 'V').px('W', [28, 29], [29, 29]);
    spots(s, 'W', 6, 6, { x0: 2, y0: 3, y1: 22, avoid: box });
    return s.draw(box).draw(star).draw(blocks).draw(tri).draw(cube);
  }],
];
