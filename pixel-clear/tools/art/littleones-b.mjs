// Little Ones, second half: going out to play, and home again. 36 x 36.
// A bright nursery: primary colours and soft pastels, chunky rounded shapes.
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

// A leaning post, w pixels wide, from (x0, y0) at the top to (x1, y1) at the bottom.
const post = (l, x0, y0, x1, y1, w, c) => {
  for (let y = y0; y <= y1; y++) { const x = Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)); l.rect(x, y, x + w - 1, y, c); }
  return l;
};

// Little tufts of grass and daisies for a lawn.
const tufts = (s, c, pts) => { for (const [x, y] of pts) s.px(c, [x, y], [x + 1, y - 1], [x + 2, y]); return s; };
const daisies = (s, pts, mid = 'Y', petal = 'W') => { for (const [x, y] of pts) s.twinkle(x, y, petal).px(mid, [x, y]); return s; };

// A dashed curve from a to c, pulled towards b: two pixels on, one off.
const spray = (l, a, b, c, col) => {
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80, v = 1 - u, x = Math.round(v * v * a[0] + 2 * v * u * b[0] + u * u * c[0]), y = Math.round(v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]);
    const last = pts[pts.length - 1];
    if (!last || last[0] !== x || last[1] !== y) pts.push([x, y]);
  }
  pts.forEach(([x, y], k) => { if (k % 3 !== 2) l.set(x, y, col); });
  return l;
};

export const pictures = [
  ['playground slide', () => {
    const s = scene(S, S, 'C');
    s.cloud(27, 10, 13, 'W');
    s.band(26, 35, 'G');
    s.ell(25, 32.5, 9, 1.2, 'D');
    tufts(s, 'D', [[19, 28], [30, 27], [8, 34], [18, 34], [31, 35]]);
    const leg = part().rect(22, 24, 23, 30, 'B').outline();
    leg.rect(23, 24, 23, 30, 'V');
    // the tower: two posts, a ladder between them and a little roof
    const tower = part().rect(4, 6, 5, 31, 'B').rect(14, 6, 15, 31, 'B').rect(6, 14, 13, 31, 'V').rect(3, 12, 16, 13, 'R');
    for (let i = 0; i < 5; i++) tower.rect(9 - 2 * i, 1 + i, 10 + 2 * i, 1 + i, 'Y');
    tower.outline();
    tower.shade('Y', 'O').rect(15, 6, 15, 11, 'V').rect(15, 14, 15, 31, 'V').rect(3, 13, 16, 13, 'U');
    for (const y of [16, 20, 24, 28]) tower.rect(6, y, 13, y, 'Y').rect(6, y + 1, 13, y + 1, 'O');
    tower.px('W', [8, 2], [7, 3], [6, 3], [4, 7], [4, 8]);
    const chute = part().curve([17, 12], [20, 28], [32, 29], 'R', 4).outline();
    chute.edge('R', 'M', 't', { against: 'K' }).edge('R', 'U', 'b', { against: 'K' });
    s.draw(leg).draw(tower).draw(chute);
    return daisies(s, [[3, 34], [13, 34]]);
  }],

  ['swings', () => {
    const s = scene(S, S, 'M');
    s.rows(18, 8, ['.WWW.', 'WWWWW']).rows(25, 12, ['.WW.', 'WWWW']).rows(17, 14, ['.WW..', 'WWWWW']);
    s.band(28, 35, 'G');
    s.ell(11.5, 31.5, 6, 1, 'D').ell(23.5, 31.5, 5, 1, 'D');
    tufts(s, 'D', [[5, 34], [16, 35], [28, 34]]);
    const frame = part().rect(3, 3, 17, 4, 'B');
    post(frame, 4, 5, 1, 32, 3, 'B');
    frame.mirror(17.5).outline();
    frame.edge('B', 'V', 'br', { against: 'K' }).px('W', [5, 3], [6, 3], [7, 3], [4, 7], [4, 8]);
    // a flat seat with the tiniest frog on it, and a tyre on a rope
    const chains = part().rect(8, 5, 8, 19, 'K').rect(15, 5, 15, 19, 'K');
    const feet = part().rect(9, 24, 10, 25, 'G').rect(13, 24, 14, 25, 'G').px('G', [8, 25], [15, 25]).outline();
    feet.px('D', [10, 25], [14, 25]);
    const seat = part().rect(7, 20, 16, 22, 'Y').outline();
    seat.rect(7, 22, 16, 22, 'O');
    const body = part().rect(10, 14, 13, 19, 'G').rect(8, 17, 15, 17, 'G').outline();
    body.rect(11, 15, 12, 18, 'S').px('D', [13, 18], [13, 19]);
    const head = part().rows(8, 7, ['.GG..GG.', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', '.GGGGGG.']).outline();
    head.px('D', [15, 11], [15, 12], [14, 13], [13, 13], [12, 13]);
    head.rect(9, 8, 10, 9, 'K').rect(13, 8, 14, 9, 'K').px('W', [9, 8], [13, 8]).px('K', [10, 11], [13, 11], [11, 12], [12, 12]);
    const tyre = part().circ(23.5, 21.5, 4.5, 'V').outline();
    tyre.circ(23.5, 21.5, 1.6, '.').arc(23.5, 21.5, 3.2, 3.2, 185, 265, 'S').px('K', [26, 24], [27, 23], [25, 25]);
    const rope = part().rect(23, 5, 24, 17, 'N').rect(23, 5, 23, 17, 'A');
    s.draw(frame).draw(chains).draw(feet).draw(seat).draw(body).draw(head).draw(tyre).draw(rope);
    return daisies(s, [[10, 34], [23, 34], [33, 35]]);
  }],

  ['tricycle', () => {
    const s = scene(S, S, 'W');
    s.circ(17.5, 16.5, 15, 'C');
    s.band(32, 35, 'A').ell(17, 33.5, 14, 1, 'N');
    const wheels = part();
    wheels.circ(8, 26, 5.5, 'K').circ(8, 26, 3.5, 'S').circ(8, 26, 2.5, 'W');
    wheels.circ(26, 24, 7.5, 'K').circ(26, 24, 5.5, 'S').circ(26, 24, 4.5, 'W');
    wheels.line(22, 24, 30, 24, 'S').line(26, 20, 26, 28, 'S').line(23, 21, 29, 27, 'S').line(23, 27, 29, 21, 'S');
    wheels.line(26, 24, 28, 27, 'K').line(26, 24, 24, 21, 'K');
    const frame = part().curve([24, 11], [11, 9], [8, 25], 'R', 3);
    capsule(frame, 24, 6, 26, 24, 1.2, 'R');
    frame.rect(12, 11, 13, 14, 'R').outline();
    frame.edge('R', 'U', 'b', { against: 'K' }).px('M', [16, 10], [17, 10], [18, 10], [19, 10], [24, 7], [24, 8], [10, 16], [9, 18]);
    frame.circ(26, 24, 1.5, 'Y').circ(8, 26, 1.5, 'Y');
    const seat = part().rrect(8, 8, 16, 10, 1, 'B').outline();
    seat.rect(8, 10, 16, 10, 'V').px('W', [9, 8], [10, 8]);
    const bar = part().rect(20, 3, 25, 4, 'S').rect(18, 3, 20, 4, 'K').outline();
    bar.px('W', [22, 3], [23, 3]);
    const pedals = part().rect(28, 27, 30, 28, 'Y').rect(22, 20, 24, 21, 'Y').outline();
    s.draw(wheels).draw(frame).draw(seat).draw(bar).draw(pedals);
    return s.px('M', [18, 6], [18, 7], [17, 8]).px('Y', [19, 6], [19, 7], [20, 8]).px('M', [20, 6], [21, 7]);
  }],

  ['paddling pool', () => {
    const s = scene(S, S, 'G');
    s.band(0, 6, 'C').cloud(7, 4, 9, 'W');
    for (let x = 2; x < S; x += 6) s.circ(x, 8, 3, 'D');
    s.band(9, 11, 'D');
    tufts(s, 'D', [[30, 16], [1, 15], [22, 14]]);
    const cx = 14.5;
    const pool = part().ell(cx, 28, 13.5, 5.5, 'B').ell(cx, 25, 13.5, 5.5, 'Y').ell(cx, 22, 13.5, 5.5, 'R').outline();
    pool.shade('B', 'V').shade('Y', 'O').shade('R', 'U');
    pool.ell(cx, 22, 11, 3.6, 'C').arc(cx, 22, 11, 3.6, 180, 290, 'B');
    pool.px('W', [9, 23], [10, 23], [11, 23], [17, 21], [18, 21], [20, 24], [21, 24], [3, 21], [4, 20], [2, 25], [2, 28]);
    // the sprinkler, its hose, and the jets of water
    const hose = part().curve([31, 30], [36, 31], [31, 35], 'D');
    const spr = part().ell(30.5, 29.5, 3, 1.4, 'R').rect(30, 25, 31, 28, 'S').rrect(29, 22, 32, 24, 1, 'Y').outline();
    spr.px('O', [32, 23], [32, 24], [31, 24]).px('V', [31, 26], [31, 27]).px('U', [32, 30], [31, 30]);
    const jets = part();
    for (const [b, c] of [[[20, -2], [12, 21]], [[25, 2], [19, 21]], [[30, 6], [26, 18]], [[35, 6], [37, 18]]]) spray(jets, [30.5, 20], b, c, 'W');
    s.draw(hose).draw(pool).draw(jets).draw(spr);
    s.px('C', [17, 9], [24, 6], [28, 10], [33, 9], [22, 15], [13, 14], [34, 15], [27, 14]);
    return daisies(s, [[33, 21], [25, 33], [31, 34]]);
  }],

  ['coats and boots', () => {
    const s = scene(S, S, 'A');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 1, 27, 'W');
    s.band(28, 35, 'N').px('A', [3, 32], [4, 32], [5, 32], [20, 33], [21, 33], [22, 33], [30, 31], [31, 31]);
    const rail = part().rect(1, 2, 34, 4, 'N').outline();
    rail.px('A', [3, 2], [4, 2], [5, 2], [6, 2]);
    const coat = (x, len, c, lo, trim, button) => {
      const l = part().rect(x + 2, 7, x + 5, 7, c).rect(x + 1, 8, x + 6, 8, c).rect(x, 9, x + 7, 15, c).rect(x + 1, 16, x + 6, 6 + len, c).outline();
      l.rect(x + 1, 11, x + 1, 15, lo).rect(x + 6, 11, x + 6, 15, lo).rect(x + 4, 10, x + 4, 6 + len, lo).rect(x + 7, 9, x + 7, 14, lo);
      l.rect(x + 2, 6 + len, x + 6, 6 + len, lo).rect(x + 2, 7, x + 5, 7, trim).px(trim, [x, 15], [x + 7, 15], [x + 3, 8], [x + 4, 8]).px(button, [x + 3, 11], [x + 3, 13], [x + 3, 15]).px('W', [x + 1, 9]);
      const peg = part().rect(x + 3, 4, x + 4, 6, 'Y').outline();
      return l.draw(peg);
    };
    const boot = (x, y, c, lo) => {
      const b = part().rows(x, y, ['ccc..', 'ccc..', 'ccc..', 'cccc.', 'ccccc', 'ccccc'].map((r) => r.replaceAll('c', c))).outline();
      return b.rect(x, y + 5, x + 4, y + 5, lo).px('W', [x, y + 1], [x, y + 2]).rect(x, y, x + 2, y, lo);
    };
    s.draw(rail);
    for (const [x, bx, len, c, lo, trim, button] of [[2, 2, 12, 'B', 'V', 'S', 'Y'], [14, 14, 13, 'R', 'U', 'W', 'Y'], [26, 25, 14, 'M', 'U', 'W', 'W']]) {
      s.draw(coat(x, len, c, lo, trim, button)).draw(boot(bx + 4, 24, c, lo)).draw(boot(bx, 24, c, lo));
    }
    return s;
  }],

  ['pushchair', () => {
    const s = scene(S, S, 'C');
    s.circ(31, 5, 3.5, 'Y').px('Y', [31, 0], [26, 5], [31, 10], [27, 1], [35, 1], [27, 9], [35, 9]);
    s.cloud(31, 21, 9, 'W').rows(1, 13, ['.WW.', 'WWWW']);
    s.band(32, 35, 'G');
    tufts(s, 'D', [[2, 34], [17, 35], [30, 34]]);
    const legs = part();
    capsule(legs, 10, 28, 23, 23, 1, 'S');
    capsule(legs, 25, 28, 10, 23, 1, 'S');
    legs.curve([8, 19], [4, 18], [3, 11], 'S', 2).rect(25, 22, 28, 23, 'S').outline();
    legs.rect(1, 9, 4, 10, 'K');
    const wheels = part().circ(10, 28, 3.5, 'K').circ(25, 28, 3.5, 'K').circ(10, 28, 1.5, 'S').circ(25, 28, 1.5, 'S').px('W', [10, 28], [25, 28]);
    const baby = part().rows(13, 11, ['.GG.GG.', 'GGGGGGG', 'GKGGGKG', 'MGGKGGM', 'GGGGGGG']).outline();
    const tub = part().rrect(8, 16, 25, 23, 3, 'P').outline();
    tub.shade('P', 'V', { depth: 2 }).rect(11, 16, 22, 17, 'M').rect(11, 18, 22, 18, 'W').px('W', [9, 18], [9, 19]);
    // the sun shade: a striped parasol on a stick
    const shade = part().where((x, y) => ((x - 16) / 9.6) ** 2 + ((y - 7.5) / 6.6) ** 2 <= 1 && y <= 7 && !(y === 7 && [10, 14, 18, 22].includes(x)), 'Y');
    shade.swap('Y', 'W', (x) => Math.abs(x - 16) > 2 && Math.abs(x - 16) <= 6).outline();
    shade.swap('Y', 'O', (x, y) => y === 7).swap('W', 'S', (x, y) => y === 7);
    return s.draw(legs).draw(wheels).rect(10, 9, 10, 15, 'K').draw(baby).draw(tub).draw(shade);
  }],

  ['bouncy castle', () => {
    const s = scene(S, S, 'P');
    s.circ(13.5, 8, 3, 'W').circ(18.5, 6.5, 4, 'W').circ(23, 8.5, 2.6, 'W').rect(11, 8, 25, 10, 'W');
    s.px('W', [11, 2], [24, 1], [34, 14], [1, 16]).px('Y', [17, 0], [13, 3], [23, 3]);
    s.band(30, 35, 'G');
    tufts(s, 'D', [[2, 34], [29, 35], [6, 35]]);
    const wall = part().rect(8, 13, 27, 27, 'B');
    for (const x of [9, 14, 19, 24]) wall.rect(x, 11, x + 2, 12, 'B');
    wall.outline();
    wall.rect(13, 14, 13, 27, 'V').rect(22, 14, 22, 27, 'V').star(17.5, 18.5, 4, 'Y').mirror(17.5);
    const base = part().rrect(5, 25, 30, 32, 2, 'R').outline();
    base.rect(9, 25, 26, 26, 'M').rect(9, 31, 26, 32, 'U').px('U', [13, 28], [13, 29], [13, 30], [22, 28], [22, 29], [22, 30]);
    const tower = (x) => {
      const t = part().rrect(x, 10, x + 6, 31, 2, 'Y').poly([[x + 3, 2], [x - 1, 9], [x + 7, 9]], 'R').outline();
      t.rect(x + 6, 11, x + 6, 30, 'O').rect(x + 1, 31, x + 6, 31, 'O');
      for (const y of [14, 18, 22, 26]) t.rect(x, y, x + 6, y, 'O');
      t.px('W', [x + 1, 11], [x + 1, 12], [x + 1, 15], [x + 1, 16], [x + 1, 19], [x + 1, 20]);
      t.edge('R', 'U', 'r', { against: 'K' }).rect(x, 9, x + 6, 9, 'U').px('M', [x + 2, 5], [x + 2, 6], [x + 1, 7]);
      return t;
    };
    const ramp = part().rrect(11, 30, 24, 33, 1, 'B').outline();
    ramp.rect(11, 33, 24, 33, 'V').px('W', [12, 30], [13, 30], [14, 30]);
    return s.draw(wall).draw(base).draw(tower(2)).draw(tower(27)).draw(ramp);
  }],

  ['sandpit', () => {
    const s = scene(S, S, 'G');
    daisies(s, [[4, 3], [13, 5], [31, 4], [20, 2]]);
    const frame = part().rrect(1, 9, 34, 33, 3, 'R').outline();
    frame.edge('R', 'U', 'br', { against: 'K' }).px('W', [4, 10], [5, 10], [6, 10], [2, 12], [2, 13]);
    const sand = part().rrect(4, 12, 31, 30, 2, 'A').outline();
    sand.px('N', [7, 14], [29, 13], [5, 22], [9, 29], [30, 28], [22, 14]).px('W', [10, 14], [5, 18], [16, 29], [30, 25]);
    const heap = part().ell(26.5, 27, 4, 3.4, 'A').where((x, y) => y > 28, '.').outline().rect(21, 29, 32, 30, '.');
    heap.px('N', [25, 27], [28, 26], [27, 28], [24, 28]).px('W', [25, 25]);
    // the toy digger
    const dig = part();
    dig.rrect(5, 25, 20, 28, 2, 'K').rect(9, 24, 17, 24, 'O');
    dig.rect(6, 19, 19, 23, 'Y').rect(6, 16, 11, 18, 'Y').rect(12, 12, 19, 18, 'Y');
    dig.poly([[19, 20], [22, 20], [26, 8], [23, 8]], 'Y').poly([[23, 8], [26, 8], [29.5, 15], [27, 15]], 'Y');
    dig.rows(25, 15, ['.SSSSS.', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', 'S.S.S.S']);
    dig.outline();
    dig.rect(19, 13, 19, 19, 'O').rect(6, 23, 19, 23, 'O').rect(31, 16, 31, 18, 'V').rect(26, 18, 30, 18, 'V');
    dig.rect(14, 13, 18, 16, 'C').px('W', [14, 13], [15, 13], [14, 14]).px('K', [8, 14], [8, 13], [21, 19], [24, 9], [28, 15]);
    dig.rect(7, 26, 8, 27, 'S').rect(12, 26, 13, 27, 'S').rect(17, 26, 18, 27, 'S');
    dig.px('W', [7, 16], [8, 16], [26, 16], [24, 10], [23, 12]).px('O', [8, 21], [10, 21], [12, 21]);
    s.draw(frame).draw(sand).draw(heap).draw(dig);
    return s.px('N', [27, 21], [29, 22], [26, 22]);
  }],

  ['lunch box', () => {
    const s = scene(S, S, 'W');
    s.checker(0, 35, 4, 'M', 'W');
    const lid = part().rrect(3, 3, 32, 19, 3, 'B').outline();
    lid.rrect(5, 5, 30, 19, 2, 'C').px('W', [6, 6], [7, 6], [6, 7]);
    const carton = part().rect(25, 9, 30, 20, 'O').rect(25, 7, 30, 8, 'Y').outline();
    carton.rect(30, 9, 30, 20, 'R').rect(25, 12, 29, 17, 'W').circ(27, 14.5, 1.5, 'O').px('G', [28, 13], [29, 13]);
    const straw = part().px('W', [28, 6], [28, 4], [29, 3]).px('R', [28, 5], [28, 3], [30, 3]);
    const sand = part().poly([[12, 8], [7, 20], [17, 20]], 'A').poly([[10.5, 8], [5.5, 20], [15.5, 20]], 'R').poly([[9.5, 8], [4.5, 20], [14.5, 20]], 'G').poly([[8, 8], [3, 20], [13, 20]], 'A').outline();
    sand.poly([[8, 11], [5.5, 18.5], [10.5, 18.5]], 'W');
    const apple = part().circ(20, 15, 4.4, 'R').outline();
    crescent(apple, 'R', 'U', 20, 15, 4.2, 4.2, 1.3);
    apple.px('W', [18, 13], [18, 12], [17, 13]).px('K', [20, 10], [20, 11], [21, 9]).px('G', [22, 9], [23, 9], [22, 8]);
    const front = part().rrect(2, 21, 33, 32, 3, 'B').outline();
    front.edge('B', 'V', 'b', { against: 'K', depth: 2 }).rect(4, 21, 31, 21, 'C').px('W', [3, 23], [3, 24]);
    front.star(9.5, 26.5, 3, 'W').heart(25.5, 24, 5, 'W');
    const clasp = part().rect(16, 19, 19, 23, 'Y').outline();
    clasp.rect(17, 21, 18, 22, 'O').px('W', [16, 19]);
    return s.draw(lid).draw(carton).draw(straw).draw(sand).draw(apple).draw(front).draw(clasp);
  }],

  ['climbing frame', () => {
    const s = scene(S, S, 'B');
    s.band(31, 35, 'G').ell(17.5, 33, 5, 1, 'D');
    tufts(s, 'D', [[11, 34], [25, 34]]);
    const frame = part().rect(1, 3, 34, 4, 'R').rect(1, 9, 34, 10, 'R').rect(1, 3, 2, 33, 'R').rect(7, 9, 8, 33, 'R').mirror(17.5).outline();
    frame.edge('R', 'U', 'br', { against: 'K' }).px('W', [3, 3], [4, 3], [5, 3], [1, 6], [1, 7]);
    for (const x of [7, 12, 17, 22, 27]) frame.rect(x, 5, x, 8, 'Y').rect(x + 1, 5, x + 1, 8, 'O');
    for (const y of [14, 19, 24]) for (const x of [3, 29]) frame.rect(x, y, x + 3, y, 'Y').rect(x, y + 1, x + 3, y + 1, 'O');
    // a little frog hanging on
    const hands = part().rect(10, 8, 11, 10, 'G').rect(11, 11, 11, 21, 'G').rect(12, 21, 13, 21, 'G').mirror(17.5).outline();
    const body = part().rect(15, 20, 20, 24, 'G').rect(15, 25, 16, 26, 'G').rect(19, 25, 20, 26, 'G').rect(13, 27, 16, 27, 'G').rect(19, 27, 22, 27, 'G').outline();
    body.px('D', [16, 25], [16, 26], [20, 25], [20, 26]);
    const head = part().rows(13, 12, ['..GG..GG..', '.GGGGGGGG.', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', '.GGGGGGGG.']).outline();
    crescent(head, 'G', 'D', 17.5, 15.5, 5.5, 4.3, 1);
    head.rect(15, 13, 16, 14, 'K').rect(19, 13, 20, 14, 'K').px('W', [15, 13], [19, 13]).px('K', [16, 16], [19, 16], [17, 17], [18, 17]).px('M', [14, 16], [21, 16]);
    const bow = part().rows(14, 21, ['MM....MM', 'MMMUUMMM', 'MM....MM']).outline();
    s.draw(frame).draw(hands).draw(body).draw(head).draw(bow);
    return s;
  }],

  ['armchair and picture book', () => {
    const s = scene(S, S, 'P');
    for (let x = 2; x < S; x += 8) s.rect(x, 0, x + 1, 29, 'W');
    s.band(30, 35, 'N');
    const feet = part().rect(3, 31, 6, 32, 'K').rect(29, 31, 32, 32, 'K');
    const back = part().rrect(5, 2, 30, 24, 5, 'Y').outline();
    back.shade('Y', 'O', { depth: 2 }).px('W', [8, 4], [9, 4], [7, 5], [7, 6]);
    const book = part().rrect(8, 7, 27, 22, 1, 'R').outline();
    book.rect(9, 8, 16, 21, 'W').rect(19, 8, 26, 21, 'W').rect(17, 8, 18, 21, 'S');
    book.arc(12.5, 14, 3.5, 3.5, 180, 360, 'R').arc(12.5, 14, 2.5, 2.5, 180, 360, 'Y').arc(12.5, 14, 1.5, 1.5, 180, 360, 'B');
    book.rect(10, 18, 15, 19, 'G').px('B', [10, 16], [11, 16], [14, 16], [15, 16], [12, 20], [13, 20]).px('M', [11, 17], [14, 17]);
    book.rows(20, 10, ['.G..G.', 'GGGGGG', 'GKGGKG', 'GGGGGG', '.GGGG.']).heart(22.5, 16, 4, 'M');
    const seat = part().rrect(8, 23, 27, 29, 1, 'Y').outline();
    seat.rect(8, 27, 27, 29, 'O').rect(9, 26, 26, 26, 'O').px('W', [10, 23], [11, 23]);
    const arm = (x) => {
      const a = part().rrect(x, 14, x + 7, 29, 3, 'Y').outline();
      a.edge('Y', 'O', 'br', { against: 'K' }).arc(x + 3.5, 17.5, 2, 2, 0, 360, 'O').px('W', [x + 1, 16], [x + 2, 15]);
      return a;
    };
    return s.draw(feet).draw(back).draw(book).draw(seat).draw(arm(1)).draw(arm(27));
  }],

  ['ball pit', () => {
    const s = scene(S, S, 'A');
    s.dots('W', 6, 6, { x0: 3, y0: 2, y1: 22 });
    s.band(31, 35, 'N');
    const back = part().rrect(2, 12, 33, 26, 3, 'V').outline();
    const LO = { R: 'U', Y: 'O', B: 'V', M: 'R', C: 'B' };
    const ball = (l, x, y, c) => {
      const b = part().circ(x, y, 2.5, c).outline();
      b.px(LO[c], [x + 2, y], [x + 2, y + 1], [x + 1, y + 1], [x + 1, y + 2], [x, y + 2]).px('W', [x - 1, y - 1]);
      return l.draw(b);
    };
    const balls = part();
    const rowsOf = [[10, [[12, 'Y'], [18, 'R'], [24, 'C']]], [13, [[9, 'M'], [15, 'B'], [21, 'Y'], [27, 'R']]],
      [17, [[6, 'C'], [12, 'R'], [18, 'M'], [24, 'B'], [30, 'Y']]], [21, [[9, 'Y'], [15, 'C'], [21, 'R'], [27, 'M']]]];
    for (const [y, list] of rowsOf) for (const [x, c] of list) ball(balls, x, y, c);
    const front = part().rrect(1, 23, 34, 33, 3, 'B').outline();
    front.edge('B', 'V', 'b', { against: 'K', depth: 2 }).rect(12, 24, 12, 33, 'V').rect(23, 24, 23, 33, 'V').px('W', [3, 24], [4, 24], [5, 24], [2, 25], [2, 26]);
    front.circ(7, 28, 2, 'C').star(17.5, 27.6, 3.6, 'Y').heart(29, 26, 5, 'M');
    const fly = part();
    ball(fly, 6, 5, 'B');
    ball(fly, 29, 4, 'M');
    s.draw(back).draw(balls).draw(front).draw(fly);
    return s.px('W', [10, 4], [11, 3], [25, 3], [24, 2]);
  }],

  ['trampoline', () => {
    const s = scene(S, S, 'O');
    s.band(26, 30, 'Y').band(31, 35, 'G');
    tufts(s, 'D', [[14, 34], [20, 35], [32, 35], [1, 35]]);
    // the frog with antlers, mid bounce
    const limbs = part();
    capsule(limbs, 15, 15, 11, 12, 0.9, 'G');
    capsule(limbs, 15.5, 17, 12.5, 19, 0.9, 'G');
    limbs.rect(15, 13, 17, 17, 'G').mirror(17.5).outline();
    limbs.rect(15, 14, 20, 14, 'R').px('Y', [17, 15], [18, 15], [17, 16]).px('N', [18, 16]).px('D', [20, 15], [20, 16], [20, 17], [19, 17]);
    const head = part().rows(13, 6, ['..GG..GG..', '.GGGGGGGG.', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', '.GGGGGGGG.']).outline();
    crescent(head, 'G', 'D', 17.5, 9.5, 5.5, 3.8, 1);
    head.rect(15, 7, 16, 8, 'K').rect(19, 7, 20, 8, 'K').px('W', [15, 7], [19, 7]).rows(16, 10, ['KKKK', 'KRRK']).px('K', [17, 12], [18, 12]);
    const antlers = part().px('N', [14, 5], [14, 4], [14, 3], [13, 3], [13, 2], [12, 1], [15, 2], [16, 1]).mirror(17.5);
    const frog = part().draw(limbs).draw(head).draw(antlers);
    const near = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (frog.get(x + dx, y + dy) !== null) return true; return false; };
    const net = part().where((x, y) => x >= 4 && x <= 31 && y >= 5 && y <= 20 && ((x + y + 1) % 6 === 0 || (x - y + 60) % 6 === 0) && !near(x, y), 'Y');
    net.curve([4, 3], [17.5, 5.4], [31, 3], 'W');
    const legs = part().rect(5, 27, 6, 33, 'S').rect(11, 28, 12, 33, 'S').rect(5, 32, 12, 33, 'S').mirror(17.5).outline();
    legs.edge('S', 'V', 'r', { against: 'K' });
    const bed = part().ell(17.5, 25, 16, 4, 'B').outline();
    bed.edge('B', 'V', 'b', { against: 'K' }).ell(17.5, 24.5, 12.5, 2.6, 'K').ell(17.5, 25, 4, 1, 'V').px('W', [5, 23], [6, 22], [7, 22]);
    const poles = part().rect(2, 2, 3, 25, 'G').rect(32, 2, 33, 25, 'G').outline();
    poles.rect(3, 4, 3, 25, 'D').rect(33, 4, 33, 25, 'D').rect(2, 2, 3, 3, 'Y').rect(32, 2, 33, 3, 'Y');
    s.draw(net).draw(legs).draw(bed).draw(poles).draw(frog);
    return s.px('W', [9, 16], [9, 17], [26, 16], [26, 17]);
  }],

  ['triple bunk bed', () => {
    const s = scene(S, S, 'V');
    s.band(33, 35, 'P');
    s.px('Y', [16, 1], [21, 2], [15, 13], [20, 14], [17, 23], [21, 24], [35, 6], [0, 26]);
    const tier = (by, c, lo, dot) => {
      const pillow = part().rrect(4, by - 4, 12, by - 1, 1, 'W').outline();
      const head = part().rows(5, by - 7, ['.GG.GG.', 'GGGGGGG', 'GKKGKKG', 'MGGKGGM', '.GGGGG.']).outline();
      const duvet = part().rrect(13, by - 5, 31, by - 1, 2, c).ell(19, by - 5, 5, 1.6, c).outline();
      duvet.rect(13, by - 5, 14, by - 1, 'W').rect(15, by - 1, 31, by - 1, lo);
      for (const [x, y] of [[17, by - 4], [21, by - 3], [19, by - 6], [23, by - 5]]) duvet.px(dot, [x, y]);
      return s.draw(pillow).draw(head).draw(duvet);
    };
    tier(10, 'R', 'M', 'Y');
    tier(20, 'S', 'V', 'W');
    tier(30, 'M', 'R', 'W');
    s.px('N', [6, 1], [5, 0], [7, 0], [10, 1], [9, 0], [11, 0]);
    const bed = part().rect(1, 1, 3, 32, 'A').rect(32, 1, 34, 32, 'A');
    for (const by of [10, 20, 30]) bed.rect(4, by, 31, by + 1, 'A');
    bed.outline();
    bed.rect(3, 2, 3, 32, 'N').rect(34, 2, 34, 32, 'N').px('W', [1, 2], [1, 3]);
    for (const by of [10, 20, 30]) bed.rect(4, by + 1, 31, by + 1, 'N');
    const ladder = part().rect(24, 3, 25, 32, 'A').rect(29, 3, 30, 32, 'A');
    for (let y = 7; y <= 30; y += 5) ladder.rect(26, y, 28, y, 'A');
    ladder.outline();
    ladder.rect(25, 3, 25, 32, 'N').rect(30, 3, 30, 32, 'N');
    return s.draw(bed).draw(ladder);
  }],

  ['three little frogs', () => {
    const s = scene(S, S, 'Y');
    s.circ(17.5, 21, 14.5, 'W');
    s.band(31, 35, 'M').rect(2, 32, 10, 32, 'U').rect(12, 32, 21, 32, 'U').rect(24, 32, 33, 32, 'U');
    // a little bunting
    s.curve([-1, 1], [17.5, 4.5], [36, 1], 'K');
    ['R', 'C', 'M', 'G', 'C', 'R'].forEach((c, i) => {
      const x = 6 * i, t = (x + 3.5) / 37, y = Math.round(1 + 7 * t * (1 - t)) + 1;
      s.rect(x, y, x + 5, y, c).rect(x + 1, y + 1, x + 4, y + 2, c).rect(x + 2, y + 3, x + 3, y + 3, c);
    });
    // Tiggle Taggle: the tiniest, in his grey tie
    const tb = part().rect(3, 24, 8, 27, 'G').rect(3, 28, 4, 29, 'G').rect(7, 28, 8, 29, 'G').rect(2, 30, 4, 30, 'G').rect(7, 30, 9, 30, 'G');
    tb.px('G', [9, 25], [10, 25], [11, 25], [2, 25], [1, 24]).outline();
    tb.rect(5, 24, 6, 27, 'S').px('W', [4, 25], [7, 25]).px('D', [8, 26], [8, 27], [4, 29], [8, 29]);
    const th = part().rows(2, 17, ['.GG..GG.', 'GWKGGWKG', 'GKKGGKKG', 'GGGGGGGG', 'MGKGGKGM', 'GGGKKGGD', '.GGGDDD.']).outline();
    // ILC: antlers, a red collar and a gold bell
    const ib = part().rect(14, 23, 19, 27, 'G').rect(14, 28, 15, 29, 'G').rect(18, 28, 19, 29, 'G').rect(13, 30, 15, 30, 'G').rect(18, 30, 20, 30, 'G');
    ib.px('G', [13, 25], [12, 25], [20, 25], [21, 25], [22, 26]).outline();
    ib.rect(14, 24, 19, 24, 'R').rect(16, 25, 17, 26, 'Y').px('N', [17, 26]).px('K', [16, 27]).px('D', [19, 25], [19, 26], [19, 27], [15, 29], [19, 29]);
    const ih = part().rows(13, 15, ['.GG..GG.', 'GWKGGWKG', 'GKKGGKKG', 'GKKGGKKG', 'GGGGGGGG', 'MGKGGKGM', 'GGGKKGGD', '.GGGDDD.']).outline();
    const antlers = part().px('N', [11, 9], [14, 9], [11, 10], [12, 10], [14, 10], [12, 11], [13, 11], [14, 11], [13, 12], [14, 12], [13, 13], [14, 13]);
    for (let y = 9; y <= 13; y++) for (let x = 11; x <= 14; x++) if (antlers.get(x, y)) antlers.set(33 - x, y, 'N');
    // Biggle Baggle: the baby, giggling, in his huge pink bow tie
    const bb = part().rect(26, 21, 31, 27, 'G').rect(26, 28, 27, 29, 'G').rect(30, 28, 31, 29, 'G').rect(25, 30, 27, 30, 'G').rect(30, 30, 32, 30, 'G');
    bb.px('G', [25, 26], [24, 26], [23, 26], [32, 26], [33, 27]).outline();
    bb.px('D', [31, 26], [31, 27], [27, 29], [31, 29]);
    const bh = part().rows(24, 12, ['.GGG..GGG.', 'GWKKGGWKKG', 'GKKKGGKKKG', 'GKKKGGKKKG', 'GGGGGGGGGG', 'MMGKKKKGMM', 'GGGKRRKGGD', 'GGGGKKGGDD', '.GGGGGGGG.']).outline();
    const bow = part().rows(24, 21, ['MMM....MMM', 'MMMMUUMMMM', 'MMMMUUMMMM', 'MMM....MMM']).outline();
    bow.px('W', [25, 21]).px('U', [26, 24], [33, 23], [33, 24], [32, 24]);
    return s.draw(tb).draw(th).draw(ib).draw(ih).draw(antlers).draw(bb).draw(bh).draw(bow);
  }],
];
