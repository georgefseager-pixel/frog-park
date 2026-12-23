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
    s.cloud(18, 14, 13, 'W');
    s.band(28, 35, 'G');
    s.ell(11.5, 31.5, 6, 1, 'D').ell(23.5, 31.5, 5, 1, 'D');
    tufts(s, 'D', [[5, 34], [16, 35], [28, 34]]);
    const frame = part().rect(3, 3, 17, 4, 'B');
    post(frame, 4, 5, 1, 32, 3, 'B');
    frame.mirror(17.5).outline();
    frame.edge('B', 'V', 'br', { against: 'K' }).px('W', [5, 3], [6, 3], [7, 3], [4, 7], [4, 8]);
    // a flat seat with the tiniest frog on it, and a tyre on a rope
    const chains = part().rect(8, 5, 8, 21, 'K').rect(15, 5, 15, 21, 'K');
    const seat = part().rect(7, 22, 16, 23, 'Y').outline();
    seat.rect(7, 23, 16, 23, 'O');
    const body = part().rect(10, 16, 13, 21, 'G').rect(8, 19, 15, 19, 'G').outline();
    body.rect(11, 17, 12, 20, 'S').px('D', [13, 20], [13, 21]);
    const head = part().rows(8, 9, ['.GG..GG.', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', 'GGGGGGGG', '.GGGGGG.']).outline();
    head.px('D', [15, 13], [15, 14], [14, 15], [13, 15], [12, 15]);
    head.rect(9, 10, 10, 11, 'K').rect(13, 10, 14, 11, 'K').px('W', [9, 10], [13, 10]).px('K', [10, 13], [13, 13], [11, 14], [12, 14]);
    const legs = part().rect(9, 22, 10, 25, 'G').rect(13, 22, 14, 25, 'G').px('G', [8, 25], [15, 25]).outline();
    legs.px('D', [10, 24], [10, 25], [14, 24], [14, 25]);
    const tyre = part().circ(23.5, 21.5, 4.5, 'V').outline();
    tyre.circ(23.5, 21.5, 1.6, '.').arc(23.5, 21.5, 3.2, 3.2, 185, 265, 'S').px('K', [26, 24], [27, 23], [25, 25]);
    const rope = part().rect(23, 5, 24, 17, 'N').rect(23, 5, 23, 17, 'A');
    s.draw(frame).draw(chains).draw(seat).draw(body).draw(head).draw(legs).draw(tyre).draw(rope);
    return daisies(s, [[10, 34], [23, 34], [33, 35]]);
  }],

  ['sandpit', () => {
    const s = scene(S, S, 'G');
    daisies(s, [[4, 3], [13, 5], [31, 4], [20, 2]]);
    const frame = part().rrect(1, 9, 34, 33, 3, 'R').outline();
    frame.edge('R', 'U', 'br', { against: 'K' }).px('W', [4, 10], [5, 10], [6, 10], [2, 12], [2, 13]);
    const sand = part().rrect(4, 12, 31, 30, 2, 'A').outline();
    sand.px('N', [7, 14], [29, 13], [24, 14], [5, 22], [22, 29], [9, 29], [30, 22]).px('W', [10, 14], [27, 23], [5, 18], [16, 29]);
    const heap = part().ell(26.5, 26.5, 3.6, 2.6, 'A').outline();
    heap.px('N', [25, 27], [28, 26], [27, 28]).px('W', [25, 25]);
    // the toy digger
    const dig = part();
    dig.rrect(5, 25, 20, 28, 2, 'K').rect(9, 24, 17, 24, 'O');
    dig.rect(6, 19, 19, 23, 'Y').rect(6, 16, 11, 18, 'Y').rect(12, 12, 19, 18, 'Y');
    capsule(dig, 20, 20, 25, 9, 1.5, 'Y');
    capsule(dig, 25, 9, 29, 16, 1.2, 'Y');
    dig.rows(26, 16, ['.SSSSS', 'SSSSSS', 'SSSSSS', 'S.SSSS', '..SSS.']);
    dig.outline();
    dig.edge('Y', 'O', 'b', { against: 'K' }).rect(19, 13, 19, 23, 'O').rect(6, 23, 19, 23, 'O');
    dig.rect(14, 13, 18, 16, 'C').px('W', [14, 13], [15, 13], [14, 14]).px('K', [8, 14], [8, 13], [20, 20], [25, 9]);
    dig.rect(7, 26, 8, 27, 'S').rect(12, 26, 13, 27, 'S').rect(17, 26, 18, 27, 'S');
    dig.px('W', [7, 16], [8, 16], [7, 19], [8, 19], [9, 19], [27, 17]).px('K', [26, 19], [28, 20]).px('O', [8, 21], [10, 21], [12, 21]);
    s.draw(frame).draw(sand).draw(heap).draw(dig);
    return s.px('N', [28, 22], [27, 23]);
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
    for (const [b, c] of [[[20, -2], [12, 21]], [[25, 2], [19, 21]], [[30, 6], [26, 18]], [[35, 6], [37, 18]]]) jets.curve([30.5, 21], b, c, 'W');
    jets.px('.', [30, 21], [31, 21], [30, 20], [31, 20], [30, 19]);
    s.draw(hose).draw(pool).draw(jets).draw(spr);
    s.px('C', [16, 9], [23, 6], [28, 9], [33, 9], [22, 16], [14, 13], [34, 15]);
    return daisies(s, [[33, 21], [25, 33], [31, 34]]);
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
    const hands = part().rect(13, 8, 14, 12, 'G').rect(21, 8, 22, 12, 'G').outline();
    const body = part().rect(15, 20, 20, 24, 'G').rect(15, 25, 16, 26, 'G').rect(19, 25, 20, 26, 'G').rect(13, 27, 16, 27, 'G').rect(19, 27, 22, 27, 'G').outline();
    body.px('D', [16, 25], [16, 26], [20, 25], [20, 26]);
    const head = part().rows(13, 12, ['..GG..GG..', '.GGGGGGGG.', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', '.GGGGGGGG.']).outline();
    crescent(head, 'G', 'D', 17.5, 15.5, 5.5, 4.3, 1);
    head.rect(15, 13, 16, 14, 'K').rect(19, 13, 20, 14, 'K').px('W', [15, 13], [19, 13]).px('K', [16, 16], [19, 16], [17, 17], [18, 17]).px('M', [14, 16], [21, 16]);
    const bow = part().rows(14, 21, ['MM....MM', 'MMMUUMMM', 'MM....MM']).outline();
    s.draw(frame).draw(hands).draw(body).draw(head).draw(bow);
    return s.cloud(4, 28, 7, 'W').cloud(31, 28, 7, 'W').draw(frame);
  }],

  ['bouncy castle', () => {
    const s = scene(S, S, 'P');
    s.cloud(17.5, 10, 13, 'W');
    s.px('W', [13, 2], [22, 3], [34, 14], [1, 16]).px('Y', [17, 1], [11, 5], [24, 6]);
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
    s.band(25, 30, 'Y').band(31, 35, 'G');
    tufts(s, 'D', [[14, 34], [20, 35], [32, 35], [1, 35]]);
    const backPoles = part().rect(11, 3, 12, 21, 'D').rect(23, 3, 24, 21, 'D').outline();
    const net = part().where((x, y) => x >= 4 && x <= 31 && y >= 5 && y <= 20 && ((x + y + 1) % 6 === 0 || (x - y + 60) % 6 === 0), 'W');
    net.curve([4, 3], [17.5, 5.4], [31, 3], 'W');
    const legs = part().rect(5, 27, 6, 33, 'S').rect(11, 28, 12, 33, 'S').rect(5, 32, 12, 33, 'S').mirror(17.5).outline();
    legs.edge('S', 'V', 'r', { against: 'K' });
    const bed = part().ell(17.5, 25, 16, 4, 'B').outline();
    bed.edge('B', 'V', 'b', { against: 'K' }).ell(17.5, 24.5, 12.5, 2.6, 'K').ell(17.5, 25, 4, 1, 'V').px('W', [5, 23], [6, 22], [7, 22]);
    const poles = part().rect(2, 2, 3, 25, 'G').rect(32, 2, 33, 25, 'G').outline();
    poles.rect(3, 4, 3, 25, 'D').rect(33, 4, 33, 25, 'D').rect(2, 2, 3, 3, 'Y').rect(32, 2, 33, 3, 'Y');
    // the frog with antlers, mid bounce
    const limbs = part();
    capsule(limbs, 15, 15, 11, 12, 0.9, 'G');
    capsule(limbs, 15.5, 17, 12.5, 19, 0.9, 'G');
    limbs.rect(15, 13, 17, 17, 'G').mirror(17.5).outline();
    limbs.rect(15, 14, 20, 14, 'R').px('Y', [17, 15], [18, 15], [17, 16]).px('O', [18, 16]).px('D', [20, 15], [20, 16], [20, 17], [19, 17]);
    const head = part().rows(13, 6, ['..GG..GG..', '.GGGGGGGG.', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGGGGGGGGG', '.GGGGGGGG.']).outline();
    crescent(head, 'G', 'D', 17.5, 9.5, 5.5, 3.8, 1);
    head.rect(15, 7, 16, 8, 'K').rect(19, 7, 20, 8, 'K').px('W', [15, 7], [19, 7]).rows(16, 10, ['KKKK', 'KRRK']).px('K', [17, 12], [18, 12]);
    const antlers = part().px('N', [14, 5], [14, 4], [14, 3], [13, 2], [12, 1], [15, 2], [16, 1]).mirror(17.5);
    s.draw(backPoles).draw(net).draw(legs).draw(bed).draw(poles).draw(limbs).draw(head).draw(antlers);
    return s.px('W', [9, 16], [9, 17], [26, 16], [26, 17], [10, 19], [25, 19]);
  }],

  ['tricycle', () => {
    const s = scene(S, S, 'W');
    s.dots('C', 6, 6, { x0: 2, y0: 2, y1: 30 });
    s.band(32, 35, 'A').ell(17, 33, 15, 1, 'N');
    const wheels = part();
    wheels.circ(9, 27, 4.5, 'K').circ(9, 27, 2.5, 'S').rect(9, 27, 9, 27, 'Y');
    wheels.circ(25, 24, 7.5, 'K').circ(25, 24, 5.5, 'S').circ(25, 24, 4.5, 'W');
    wheels.line(21, 24, 29, 24, 'S').line(25, 20, 25, 28, 'S').line(22, 21, 28, 27, 'S').line(22, 27, 28, 21, 'S');
    const frame = part().curve([21, 12], [13, 13], [9, 26], 'R', 3);
    capsule(frame, 22, 7, 25, 24, 1, 'R');
    frame.rect(13, 13, 14, 16, 'R').outline();
    frame.edge('R', 'U', 'b', { against: 'K' }).edge('R', 'M', 't', { against: 'K' });
    frame.circ(25, 24, 1.5, 'Y').px('O', [26, 24], [25, 25]).px('Y', [9, 26], [10, 26]).px('O', [9, 27], [10, 27]);
    const seat = part().rrect(9, 10, 17, 12, 1, 'B').outline();
    seat.rect(9, 12, 17, 12, 'V').px('W', [10, 10], [11, 10]);
    const bar = part().rect(18, 4, 23, 5, 'S').rect(17, 4, 19, 5, 'K').outline();
    bar.px('W', [21, 4], [22, 4]);
    const pedals = part().rect(27, 27, 29, 28, 'Y').rect(20, 20, 22, 21, 'Y').outline();
    pedals.px('O', [27, 28], [28, 28], [29, 28], [20, 21], [21, 21], [22, 21]);
    s.draw(wheels).line(25, 24, 27, 27, 'K').line(25, 24, 22, 21, 'K').draw(frame).draw(seat).draw(bar).draw(pedals);
    return s.px('M', [17, 7], [16, 8], [16, 9], [15, 10]).px('B', [18, 7], [18, 8], [19, 9]).px('M', [19, 7], [20, 8]);
  }],

  ['pushchair', () => {
    const s = scene(S, S, 'C');
    s.circ(30, 5, 3.5, 'Y').px('Y', [30, 0], [25, 5], [35, 5], [30, 10], [26, 1], [34, 1], [26, 9], [34, 9]);
    s.cloud(31, 20, 9, 'W').cloud(3, 5, 7, 'W');
    s.band(32, 35, 'G');
    tufts(s, 'D', [[2, 34], [17, 35], [30, 34]]);
    const legs = part();
    capsule(legs, 10, 28, 23, 22, 1, 'S');
    capsule(legs, 25, 28, 9, 22, 1, 'S');
    capsule(legs, 9, 20, 4, 10, 1, 'S');
    legs.rect(1, 8, 4, 9, 'K').rect(24, 21, 27, 22, 'S').outline();
    const wheels = part().circ(10, 28, 3.5, 'K').circ(25, 28, 3.5, 'K').circ(10, 28, 1.5, 'S').circ(25, 28, 1.5, 'S').px('W', [10, 28], [25, 28]);
    const baby = part().rows(17, 9, ['.GG.GG.', 'GGGGGGG', 'GGGGGGG', 'GGGGGGG', 'GGGGGGG', '.GGGGG.']).outline();
    baby.px('K', [18, 11], [19, 11], [21, 11], [22, 11], [20, 13]).px('M', [17, 12], [23, 12]);
    const tub = part().rrect(8, 15, 24, 22, 3, 'P').outline();
    tub.shade('P', 'V', { depth: 2 }).rect(15, 15, 23, 16, 'M').rect(15, 17, 23, 17, 'W').px('W', [9, 17], [9, 18]);
    const hood = part().where((x, y) => (x - 15) ** 2 + (y - 15) ** 2 <= 9.2 ** 2 && y <= 14 && x <= 15 + (15 - y) * 0.45, 'Y');
    hood.where((x, y) => hood.get(x, y) === 'Y' && Math.floor((Math.atan2(15.5 - y, x - 15.5) * 180 / Math.PI - 60) / 24 + 10) % 2 === 0, 'W');
    hood.outline();
    return s.draw(legs).draw(wheels).draw(baby).draw(tub).draw(hood).px('K', [15, 15]);
  }],
];
