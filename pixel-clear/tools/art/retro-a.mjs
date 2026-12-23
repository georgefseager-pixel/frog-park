// Friggle Fraggle (Retro), first half: his first days. 36 x 36.
// How he was made, the clothes he came home in, and home itself. Golden yellow,
// teal (sky blue shaded with dark green), orange, brown and cream.
import { scene, layer } from './draw.mjs';
import { big, mid } from './gang-kit.mjs';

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

export const pictures = [
  ['parcel with a frog in it', () => {
    const s = scene(S, S, 'C').dots('W', 8, 6, { x0: 1, y0: 2 });
    s.band(28, 28, 'K').band(29, 35, 'O').rect(0, 32, 35, 32, 'R');
    const back = part().poly([[6, 14], [29, 14], [31, 20], [4, 20]], 'N').outline();
    // shredded paper, piled up round him
    const paper = part().poly([[2, 19], [1, 14], [3, 10], [7, 9], [8, 19]], 'Y').poly([[27, 19], [27, 9], [31, 9], [34, 13], [33, 19]], 'Y').outline();
    paper.rows(2, 10, ['..MM..', '.M..M.', 'M.WW.M', 'MW..WM', '.W..W.', 'WWMM.W', 'WM..MW', '.M..M.']).rows(28, 10, ['.WW...', 'W..W..', 'W.MMW.', '.M..MW', 'WM..MW', 'MWWMM.', '.M.W.M', 'M...W.']);
    const front = part().rect(4, 20, 31, 33, 'A').outline();
    front.edge('A', 'N', 'br', { against: 'K', depth: 2 });
    front.rect(4, 26, 31, 26, 'N').rect(16, 27, 19, 33, 'W').rect(19, 27, 19, 33, 'S');
    const lip = part().poly([[4, 20], [31, 20], [33, 25], [2, 25]], 'A').outline();
    lip.edge('A', 'N', 'br', { against: 'K' }).rect(16, 20, 19, 25, 'W').rect(19, 20, 19, 25, 'S');
    // a heart stuck on the front, and the postage stamp
    front.rows(6, 27, ['.RR.RR.', 'RMRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']);
    front.rows(23, 28, ['YYYYYY', 'YGGGGY', 'YGGGDY', 'YYYYYY']);
    s.draw(back).draw(paper).draw(big('friggle', { part: 'head' }), 5, 1).draw(front).draw(lip);
    // his hands on the edge
    const hand = part().rows(8, 18, ['GGGG', 'GGGG', 'GGGD', 'G.G.']).outline();
    s.draw(hand).draw(hand, 16, 0);
    // more paper over the edge
    s.rows(13, 20, ['.M', 'M.', 'M.', '.M']).rows(21, 19, ['W.', '.W', '.W', 'W.']).rows(3, 19, ['W..', '.WW', '...W', '...W', '..W.']).rows(29, 19, ['..M', '.M.', 'M..', 'M..', '.M.']);
    s.rows(0, 30, ['.MM', 'M..']).rows(33, 33, ['YY.', '..Y']).rows(0, 34, ['YY.', '..Y']).rows(33, 30, ['.WW', 'W..']);
    return s;
  }],

  ['stuffing machine', () => {
    const s = scene(S, S, 'Y');
    for (let x = 0; x < 36; x += 6) s.rect(x, 0, x, 27, 'O');
    s.band(28, 28, 'K').checker(29, 35, 4, 'W', 'A');
    const stand = part().poly([[8, 21], [20, 21], [24, 33], [3, 33]], 'R').outline();
    stand.shade('R', 'U', { depth: 2, against: 'K' });
    const pipe = part();
    capsule(pipe, 20, 5, 28, 5, 1.6, 'S'); capsule(pipe, 30, 7, 30, 17, 1.6, 'S');
    pipe.ell(28.5, 6.5, 3.2, 3.2, 'S').outline().edge('S', 'W', 'tl', { against: 'K' });
    for (const y of [10, 13]) pipe.rect(28, y, 32, y, 'K');
    const nozzle = part().rect(28, 16, 32, 17, 'R').rect(27, 18, 33, 19, 'R').outline().shade('R', 'U');
    // the crate of fluff the pipe blows into
    const crate = part().circ(28, 24.5, 2.2, 'W').circ(32, 24.5, 2, 'W').circ(30, 22.5, 2.2, 'W').rect(26, 26, 34, 32, 'N').outline().shade('W', 'S', { against: 'NK' });
    crate.rect(25, 26, 35, 26, 'K').rect(26, 29, 34, 29, 'K').rect(26, 27, 33, 27, 'A').rect(26, 30, 33, 30, 'A');
    const drum = part().circ(13.5, 13.5, 12, 'R').outline();
    crescent(drum, 'R', 'U', 13.5, 13.5, 12, 12, 1.2);
    drum.circ(13.5, 13.5, 10, 'K').circ(13.5, 13.5, 9, 'C');
    // fluff whirling round
    const swirl = (turn, wide, c, r1) => drum.where((x, y) => {
      const dx = x - 13.5, dy = y - 13.5, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI;
      return r <= r1 && ((a - r * 11 + turn + 720) % 120) < wide;
    }, c);
    swirl(0, 78, 'S', 8.4); swirl(-10, 60, 'W', 7.8);
    drum.circ(13.5, 13.5, 2.2, 'W').px('Y', [2, 11], [2, 16], [13, 2], [14, 2], [25, 11], [25, 16], [5, 5], [22, 5], [5, 22], [22, 22]);
    s.draw(stand).draw(pipe).draw(nozzle).draw(crate).draw(drum);
    // the pedal
    const pedal = part().rect(9, 31, 18, 33, 'O').rect(13, 28, 14, 30, 'S').outline();
    pedal.px('K', [10, 32], [12, 32], [15, 32], [17, 32]).rect(9, 31, 17, 31, 'Y');
    return s.draw(pedal);
  }],

  ['satin heart', () => {
    const s = scene(S, S, 'D').stripes('G', 8, 1).stripes('G', 8, 1, { lean: -1 });
    const cushion = part().rrect(3, 4, 32, 31, 4, 'Y').poly([[2, 3], [9, 4], [3, 10]], 'Y').poly([[2, 32], [9, 31], [3, 25]], 'Y').mirror(17.5);
    cushion.outline().shade('Y', 'O', { depth: 2, against: 'K' });
    cushion.where((x, y) => cushion.get(x, y) === 'Y' && ((x + y) % 9 === 3 || (x - y + 36) % 9 === 1), 'O');
    // teal tassels
    const tassel = part().rows(0, 0, ['CC.', 'CCC', '.CD']).rows(0, 33, ['.CC', 'CCD', 'CD.']).mirror(17.5).outline();
    const heart = part().circ(11.9, 13, 5.9, 'R').circ(23.1, 13, 5.9, 'R').poly([[7, 16], [28, 16], [17.5, 28]], 'R').rect(12, 11, 23, 17, 'R').rect(17, 8, 18, 9, '.').outline();
    heart.shade('R', 'U', { depth: 2 });
    heart.rows(8, 9, ['..MMM', '.MWWM', 'MWWM.', 'MWM..', 'MM...', 'M....']).rows(20, 9, ['MMM', 'M..']).rows(12, 21, ['M..', '.M.', '..M']);
    s.draw(cushion).draw(tassel).draw(heart);
    // the needle, with its red thread looping away
    const needle = part().line(19, 21, 30, 10, 'S').outline().px('W', [29, 11], [28, 12], [27, 13]);
    needle.where((x, y) => x < 23, '.').px('K', [30, 10]);
    s.curve([30, 10], [36, 14], [30, 19], 'U').curve([30, 19], [24, 25], [30, 28], 'U');
    return s.draw(needle);
  }],

  ['yellow jacket', () => {
    const s = scene(S, S, 'B');
    for (let x = 2; x < 36; x += 6) s.rect(x, 0, x + 1, 35, 'V');
    s.band(0, 2, 'N').band(0, 0, 'A').band(3, 3, 'K');
    // hanger and lining first
    const h = part().rect(17, 5, 18, 8, 'S').px('S', [19, 4], [20, 3], [20, 2], [19, 1], [18, 1], [17, 1], [16, 2]).outline();
    const inside = part().poly([[11, 9], [24, 9], [24, 30], [11, 30]], 'C').outline();
    for (let x = 12; x < 25; x += 2) inside.rect(x, 10, x, 30, 'D');
    inside.poly([[17.5, 8], [25, 12], [10, 12]], 'A').rect(10, 13, 25, 13, 'K').rect(10, 12, 25, 12, 'N');
    const j = part();
    j.poly([[12, 8], [6, 10], [7, 31], [15, 31], [16, 20], [13, 12]], 'Y').outline();
    j.edge('Y', 'O', 'b', { against: 'K', depth: 2 });
    // pocket flap and buttons
    j.rect(8, 23, 13, 23, 'K').rect(8, 24, 13, 25, 'Y').rect(8, 26, 13, 26, 'O').px('K', [14, 20], [14, 26]);
    // lapel
    const lap = part().poly([[12, 7], [9, 10], [9, 14], [11, 14], [10, 16], [15, 20], [14, 12]], 'Y').outline();
    lap.edge('Y', 'O', 'b', { against: 'K' });
    const sl = part().poly([[7, 9], [4, 11], [2, 16], [1, 25], [6, 26], [7, 17]], 'Y').outline();
    sl.edge('Y', 'O', 'r', { against: 'K' });
    const cuff = part().poly([[0.5, 24], [6.5, 25], [6.5, 29], [0.5, 28]], 'W').outline().shade('W', 'S', { against: 'K' });
    const half = part().draw(j).draw(lap).draw(sl).draw(cuff);
    s.draw(h).draw(inside);
    s.draw(half).draw(half.clone().flipX());
    return s;
  }],

  ['teal bow tie', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 5, { x0: 2, y0: 2 });
    const lid = part().rect(5, 2, 30, 14, 'R').outline().shade('R', 'U');
    lid.rect(7, 4, 28, 12, 'U').rect(8, 5, 28, 12, 'R');
    const tissue = part().poly([[2, 26], [1, 17], [4, 19], [5, 11], [9, 13], [12, 8], [16, 11], [20, 7], [23, 11], [28, 8], [30, 13], [34, 14], [32, 19], [34, 26]], 'W').outline().shade('W', 'S', { against: 'K' });
    tissue.line(6, 15, 8, 20, 'S').line(12, 11, 13, 14, 'S').line(21, 10, 20, 14, 'S').line(29, 12, 28, 16, 'S');
    const box = part().rect(3, 26, 32, 34, 'R').outline().shade('R', 'U', { depth: 2 });
    box.rect(3, 26, 32, 26, 'M').rect(3, 29, 30, 30, 'W').rect(31, 29, 32, 30, 'S');
    const bow = part().poly([[16, 17], [10, 13], [5, 11], [3, 13], [4, 18], [3, 24], [5, 26], [10, 24], [16, 20]], 'C').mirror(17.5).outline();
    bow.shade('C', 'D', { against: 'K', depth: 2 });
    bow.line(15, 18, 9, 16, 'D').line(15, 19, 8, 21, 'D').line(20, 18, 26, 16, 'D').line(20, 19, 27, 21, 'D');
    const knot = part().rrect(15, 15, 20, 21, 1, 'C').outline().shade('C', 'D').px('W', [16, 16], [17, 16], [16, 17]);
    bow.rows(6, 13, ['WWW', 'W..']).rows(27, 14, ['WW', '.W']);
    s.draw(lid).draw(tissue).draw(box).draw(bow).draw(knot);
    return s;
  }],
];
