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
    s.cloud(27, 10, 13, 'W').cloud(1, 21, 8, 'W');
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
    s.cloud(8, 16, 11, 'W').cloud(29, 13, 9, 'W');
    s.band(28, 35, 'G');
    s.ell(12.5, 31.5, 5, 1, 'D').ell(22.5, 31.5, 5, 1, 'D');
    tufts(s, 'D', [[4, 34], [16, 35], [28, 34], [31, 30]]);
    const back = part();
    post(back, 5, 5, 9, 32, 2, 'V');
    post(back, 29, 5, 25, 32, 2, 'V');
    back.outline();
    const frame = part().rect(4, 3, 31, 4, 'B');
    post(frame, 5, 5, 1, 32, 2, 'B');
    post(frame, 29, 5, 33, 32, 2, 'B');
    frame.outline();
    frame.rect(4, 4, 31, 4, 'V').px('W', [6, 3], [7, 3], [8, 3]);
    // a flat seat and a baby seat
    const chains = part().rect(10, 5, 10, 21, 'K').rect(15, 5, 15, 21, 'K').rect(20, 5, 20, 17, 'K').rect(25, 5, 25, 17, 'K');
    const seat = part().rect(9, 22, 16, 24, 'Y').outline();
    seat.rect(9, 24, 16, 24, 'O').px('W', [10, 22], [11, 22]);
    const baby = part().rrect(19, 17, 26, 26, 2, 'R').outline();
    baby.shade('R', 'U').rect(21, 18, 24, 20, 'U').rect(20, 22, 21, 24, 'K').rect(24, 22, 25, 24, 'K').px('W', [20, 19], [20, 20]);
    s.draw(back).draw(frame).draw(chains).draw(seat).draw(baby);
    return daisies(s, [[10, 34], [23, 34], [33, 35]]);
  }],

  ['sandpit', () => {
    const s = scene(S, S, 'G');
    tufts(s, 'D', [[2, 3], [12, 6], [30, 3], [32, 8], [1, 8]]);
    daisies(s, [[8, 3], [21, 2], [33, 5]]);
    const frame = part().poly([[5, 9], [30, 9], [34, 34], [1, 34]], 'B').outline();
    frame.rect(1, 33, 34, 34, 'V').px('W', [3, 31], [4, 31], [5, 31], [7, 9], [8, 9]);
    const sand = part().poly([[8, 12], [27, 12], [30, 29], [5, 29]], 'A').outline();
    sand.px('N', [8, 15], [25, 14], [22, 19], [28, 22], [7, 21], [18, 28], [10, 28]).px('W', [9, 18], [24, 17], [27, 27], [14, 28]);
    // tread marks behind the digger
    for (let x = 6; x < 22; x += 2) sand.px('N', [x, 27]);
    const heap = part().ell(26, 25.5, 3.6, 2.6, 'A').outline();
    heap.px('N', [25, 26], [27, 25], [28, 27]).px('W', [24, 24]);
    const dig = part();
    dig.rrect(5, 22, 19, 25, 2, 'K');
    dig.rect(6, 16, 18, 21, 'Y').rect(10, 10, 16, 15, 'Y').rect(6, 14, 9, 15, 'Y');
    capsule(dig, 18, 17, 23, 7, 1.2, 'Y');
    capsule(dig, 23, 7, 28, 14, 1.1, 'Y');
    dig.rows(25, 15, ['SSSSSS', 'SSSSSS', 'S.SSSS', '..SSSS', '...SS.']);
    dig.outline();
    dig.shade('Y', 'O').rect(11, 11, 15, 14, 'W').px('S', [15, 12], [14, 13], [15, 13], [13, 14], [14, 14], [15, 14]);
    dig.rect(7, 23, 8, 24, 'S').rect(11, 23, 12, 24, 'S').rect(16, 23, 17, 24, 'S').px('K', [7, 12], [7, 13], [8, 18], [10, 18], [12, 18]);
    dig.shade('S', 'V').px('W', [7, 16], [8, 16]);
    s.draw(frame).draw(sand).draw(heap).draw(dig);
    return s.rect(28, 27, 28, 28, 'R');
  }],

  ['paddling pool', () => {
    const s = scene(S, S, 'G');
    s.band(0, 3, 'C');
    for (let x = 2; x < S; x += 7) s.circ(x, 6, 4, 'D');
    s.band(7, 11, 'D');
    tufts(s, 'D', [[30, 15], [2, 14], [32, 33], [22, 13]]);
    const cx = 14.5;
    const pool = part().ell(cx, 28, 13.5, 5.5, 'B').ell(cx, 25, 13.5, 5.5, 'Y').ell(cx, 22, 13.5, 5.5, 'R').outline();
    pool.shade('B', 'V').shade('Y', 'O').shade('R', 'U');
    pool.ell(cx, 22, 11, 3.6, 'C').arc(cx, 22, 11, 3.6, 180, 290, 'B');
    pool.px('W', [10, 23], [11, 23], [12, 23], [17, 21], [18, 21], [20, 24], [21, 24], [3, 21], [4, 20], [2, 25], [2, 28]);
    // the sprinkler, its hose, and the jets of water
    const hose = part().curve([31, 29], [35, 31], [31, 35], 'D');
    const spr = part().ell(31, 28, 2.6, 1.2, 'R').rect(31, 24, 31, 26, 'S').rect(30, 22, 32, 23, 'Y').outline();
    const jets = part();
    for (const [b, c] of [[[22, 2], [13, 21]], [[27, 4], [20, 19]], [[30, 8], [26, 20]], [[35, 8], [36, 20]]]) {
      const j = part().curve([31, 21], b, c, 'W');
      jets.draw(j.where((x, y) => j.get(x, y) !== null && (x + y) % 3 === 0, '.'));
    }
    s.draw(hose).draw(pool).draw(spr).draw(jets);
    return s.px('C', [24, 9], [18, 7], [28, 12], [33, 13]);
  }],

  ['climbing frame', () => {
    const s = scene(S, S, 'B');
    s.cloud(29, 21, 11, 'W').cloud(6, 23, 9, 'W');
    s.band(25, 35, 'G');
    tufts(s, 'D', [[8, 31], [20, 34], [30, 32], [14, 28]]);
    const back = part().rect(9, 6, 10, 27, 'U').rect(31, 6, 32, 27, 'U').rect(9, 5, 32, 6, 'U').outline();
    const rungs = part();
    for (const x of [6, 11, 16, 21]) rungs.line(x, 9, x + 4, 6, 'Y').line(x + 1, 9, x + 5, 6, 'Y');
    for (const y of [17, 22, 27]) for (const x of [5, 27]) rungs.line(x, y, x + 3, y - 3, 'Y').line(x, y + 1, x + 3, y - 2, 'O');
    const front = part().rect(3, 10, 4, 32, 'R').rect(25, 10, 26, 32, 'R').rect(3, 10, 26, 11, 'R');
    front.line(5, 9, 8, 7, 'R').line(27, 9, 30, 7, 'R').outline();
    front.rect(4, 12, 4, 32, 'U').rect(26, 12, 26, 32, 'U').rect(5, 11, 24, 11, 'U').px('W', [3, 12], [3, 13], [5, 10], [6, 10]);
    // a little frog hanging on
    const arms = part().rect(9, 9, 10, 10, 'G').rect(19, 9, 20, 10, 'G').rect(9, 11, 9, 20, 'G').rect(20, 11, 20, 20, 'G').outline();
    const body = part().rect(12, 20, 17, 24, 'G').rect(12, 25, 13, 27, 'G').rect(16, 25, 17, 27, 'G').rect(11, 28, 13, 28, 'G').rect(16, 28, 18, 28, 'G').outline();
    body.shade('G', 'D');
    const head = part().ell(14.5, 17.5, 4.6, 3.2, 'G').circ(12, 14.5, 1.6, 'G').circ(17, 14.5, 1.6, 'G').outline();
    head.shade('G', 'D').rect(11, 14, 12, 15, 'K').rect(17, 14, 18, 15, 'K').px('W', [11, 14], [17, 14]).px('K', [13, 18], [14, 19], [15, 19], [16, 18]).px('M', [10, 18], [19, 18]);
    const bow = part().rows(12, 21, ['MM..MM', 'MMMMMM', 'MM..MM']).outline();
    bow.px('U', [14, 22], [15, 22]);
    return s.draw(back).draw(rungs).draw(front).draw(arms).draw(body).draw(head).draw(bow);
  }],
];
