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
    // puffs of fluff whirling round, each with a tail
    const inner = part(), puffs = [[0, 5.4, 2.7], [28, 5.6, 2.3], [52, 5.9, 1.7], [72, 6.3, 1.1]];
    for (const turn of [200, 320, 80]) for (const [c, d, grow] of [['S', 0.9, 0], ['W', 0, 0]]) for (const [a, r, size] of puffs) {
      const t = ((turn - a) * Math.PI) / 180;
      inner.circ(13.5 + Math.cos(t) * r + d, 13.5 + Math.sin(t) * r + d, size + grow, c);
    }
    drum.where((x, y) => drum.get(x, y) === 'C' && inner.get(x, y) === 'S', 'S').where((x, y) => 'CS'.includes(drum.get(x, y)) && drum.get(x, y) !== null && Math.hypot(x - 13.5, y - 13.5) < 9 && inner.get(x, y) === 'W', 'W');
    drum.px('Y', [2, 11], [2, 16], [13, 2], [14, 2], [25, 11], [25, 16], [5, 5], [22, 5], [5, 22], [22, 22]);
    s.draw(stand).draw(pipe).draw(nozzle).draw(crate).draw(drum);
    // the pedal
    const pedal = part().rect(9, 31, 18, 33, 'O').rect(13, 28, 14, 30, 'S').outline();
    pedal.px('K', [10, 32], [12, 32], [15, 32], [17, 32]).rect(9, 31, 17, 31, 'Y');
    return s.draw(pedal);
  }],

  ['satin heart', () => {
    const s = scene(S, S, 'D').stripes('G', 8, 1).stripes('G', 8, 1, { lean: -1 });
    const cushion = part().rrect(4, 5, 31, 31, 4, 'Y').poly([[3, 4], [9, 5], [4, 11]], 'Y').poly([[3, 32], [9, 31], [4, 25]], 'Y').mirror(17.5);
    cushion.outline().shade('Y', 'O', { depth: 2, against: 'K' });
    // a line of piping, and teal pompoms
    for (let i = 7; i <= 28; i += 3) cushion.rect(i, 7, i + 1, 7, 'O').rect(6, i, 6, i + 1, 'O');
    const pom = part().rect(1, 2, 3, 3, 'C').px('C', [2, 1], [2, 4]).rect(1, 32, 3, 33, 'C').px('C', [2, 31], [2, 34]).mirror(17.5).outline().shade('C', 'D');
    const heart = part().circ(11.9, 14, 5.9, 'R').circ(23.1, 14, 5.9, 'R').poly([[7, 17], [28, 17], [17.5, 29]], 'R').rect(12, 12, 23, 18, 'R').rect(17, 9, 18, 10, '.').outline();
    heart.shade('R', 'U', { depth: 2 });
    heart.rows(8, 10, ['..MMM', '.MWWM', 'MWWM.', 'MWM..', 'MM...', 'M....']).rows(20, 10, ['MMM', 'M..']).rows(12, 22, ['M..', '.M.', '..M']);
    s.draw(cushion).draw(pom).draw(heart);
    // the needle, with its red thread looping away
    const needle = part().line(20, 21, 32, 9, 'S').outline().px('W', [29, 12], [28, 13], [27, 14], [26, 15]);
    needle.where((x, y) => x < 23, '.').px('K', [31, 10]);
    s.curve([32, 10], [31, 17], [27, 22], 'R').curve([27, 22], [22, 29], [28, 29], 'R').curve([28, 29], [33, 27], [27, 24], 'R');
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
    const s = scene(S, S, 'Y').dots('O', 4, 4, { x0: 1, y0: 1 });
    const lid = part().rect(5, 2, 30, 14, 'R').outline().shade('R', 'U');
    lid.rect(7, 4, 28, 12, 'U').rect(8, 5, 28, 12, 'R');
    const tissue = part().poly([[5, 26], [5, 11], [9, 13], [12, 8], [16, 11], [20, 7], [23, 11], [28, 8], [30, 13], [30, 26]], 'W').outline().shade('W', 'S', { against: 'K' });
    tissue.line(12, 11, 13, 14, 'S').line(21, 10, 20, 14, 'S');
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

  ['striped shorts on the line', () => {
    const s = scene(S, S, 'B');
    s.circ(4, 4, 4.6, 'Y').cloud(27, 6, 14, 'W').cloud(5, 21, 13, 'W').rect(22, 6, 32, 6, 'S').rect(0, 21, 10, 21, 'S');
    s.ell(8, 38, 20, 9, 'D').ell(29, 38, 17, 8, 'G').px('Y', [22, 33], [28, 32], [33, 34], [25, 35]).px('W', [5, 32], [11, 34], [30, 35]);
    s.curve([0, 6], [17, 10], [35, 5], 'K');
    // blown out to the right, the stripes fanning with the cloth
    const xl = (y) => 5 + (y - 9) * 0.05 + ((y - 9) / 20) ** 2 * 3, xr = (y) => 27 + (y - 9) * 0.35 + (y > 22 ? (y - 22) * 0.2 : 0);
    const sh = part().where((x, y) => y >= 9 && y <= 29 - (x - 8) * 0.13 && x >= xl(y) && x <= xr(y), 'C');
    sh.poly([[16.5, 19], [18, 34], [22, 34]], '.').outline();
    sh.where((x, y) => sh.get(x, y) === 'C' && Math.floor(((x - xl(y)) / (xr(y) - xl(y))) * 23) % 3 === 2, 'D');
    sh.edge('C', 'D', 'b', { against: 'K' });
    sh.rect(5, 9, 27, 11, 'K').rect(6, 10, 27, 10, 'S').rect(14, 9, 18, 11, 'Y').rect(15, 10, 17, 10, 'K');
    s.draw(sh);
    const peg = part().rect(8, 5, 9, 10, 'O').outline().px('Y', [8, 5], [8, 6], [8, 7]);
    return s.draw(peg).draw(peg, 15, 0);
  }],

  ['button tin', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => x % 8 < 4, 'A').where((x, y) => y % 8 < 4 && x % 8 < 4, 'O').where((x, y) => y % 8 < 4 && x % 8 >= 4, 'A');
    const lid = part().circ(27, 9, 7.4, 'C').outline().shade('C', 'D', { depth: 2 });
    lid.circ(27, 9, 4, 'Y').star(27, 9.3, 3.6, 'R');
    const tin = part().rect(3, 9, 24, 20, 'C').ell(13.5, 20, 11, 4, 'C').ell(13.5, 9, 11, 4, 'C').outline().shade('C', 'D', { depth: 2, against: 'K' });
    tin.ell(13.5, 9, 10, 3.2, 'K');
    for (let x = 3; x <= 24; x++) { const y = Math.round(16 + Math.sqrt(Math.max(0, 1 - ((x - 13.5) / 11) ** 2)) * 3.6); tin.rect(x, y - 2, x, y, 'Y').px((x % 4) < 2 ? 'R' : 'Y', [x, y - 1]); }
    const btn = (l, cx, cy, c, lo) => {
      const b = part().rows(cx - 2, cy - 2, ['.ccc.', 'ccccc', 'ccccc', 'ccccc', '.ccc.'].map((r) => r.replaceAll('c', c))).outline().shade(c, lo);
      b.px('K', [cx - 1, cy], [cx + 1, cy]);
      return l.draw(b);
    };
    s.draw(lid).draw(tin);
    btn(s, 7, 7, 'R', 'U'); btn(s, 19, 7, 'G', 'D'); btn(s, 13, 5, 'Y', 'O'); btn(s, 10, 9, 'W', 'S'); btn(s, 16, 9, 'O', 'R');
    const spade = (x, y) => s.draw(part().rows(x, y, ['....K....', '...KKK...', '..KKKKK..', '.KSKKKKK.', 'KSKKKKKKK', 'KKKWKWKKK', 'KKKKKKKKK', '.KK.K.KK.', '...KKK...']));
    btn(s, 30, 20, 'Y', 'O'); btn(s, 4, 28, 'G', 'D'); btn(s, 27, 32, 'R', 'U');
    spade(9, 24); spade(20, 21);
    return s;
  }],

  ['house of cards', () => {
    const s = scene(S, S, 'U').stripes('R', 9, 1).stripes('R', 9, 1, { lean: -1 });
    s.band(29, 29, 'K').band(30, 35, 'D').rect(0, 30, 35, 30, 'G');
    const suits = {
      heart: ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], spade: ['..K..', '.KKK.', 'KKKKK', 'KKKKK', '..K..'],
      diamond: ['..R..', '.RRR.', 'RRRRR', '.RRR.', '..R..'], club: ['..K..', '.KKK.', 'KKKKK', 'KK.KK', '..K..'],
    };
    // a tent of two cards: one shows its face, the other its back, edge on
    const tent = (x0, yb, suit) => {
      const h = 11, l = part(), back = part();
      for (let i = 0; i <= h; i++) { const o = Math.round((i / h) * 3); back.rect(x0 + 13 - o, yb - i, x0 + 15 - o, yb - i, 'C'); l.rect(x0 + o, yb - i, x0 + 7 + o, yb - i, 'W'); }
      back.outline(); back.where((x, y) => back.get(x, y) === 'C' && (x + y) % 3 === 0, 'B');
      l.outline().edge('W', 'S', 'br', { against: 'K' }).rows(x0 + 3, yb - 8, suits[suit]);
      return s.draw(back).draw(l);
    };
    tent(1, 33, 'heart'); tent(18, 33, 'club');
    s.draw(part().rect(2, 20, 32, 20, 'W').outline());
    tent(9, 18, 'diamond');
    return s;
  }],

  ['teacup tower', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    s.band(32, 32, 'K').band(33, 35, 'N').rect(0, 33, 35, 33, 'A');
    // one cup on its saucer. cx: middle, y: the saucer's row, w: half the rim
    const cup = (cx, y, w, h, c, lo, side, deco) => {
      const l = part();
      l.arc(cx + side * (w - 0.5), y - h / 2 - 1.2, 3, 2.2, 0, 360, c, 1);
      for (let i = 0; i < h; i++) { const k = w - (i < h - 2 ? 0 : i < h - 1 ? 1 : 2.5); l.rect(Math.ceil(cx - k), y - h + i, Math.floor(cx + k), y - h + i, c); }
      l.outline();
      const sau = part().rect(cx - w - 1.5, y, cx + w + 1.5, y, c).rect(cx - w + 1, y + 1, cx + w - 1, y + 1, lo).outline();
      l.shade(c, lo, { against: 'K' }); deco(l, y - h);
      s.draw(sau).draw(l);
    };
    cup(17.5, 30, 9, 7, 'R', 'U', 1, (l, y) => l.px('W', [11, y + 2], [15, y + 2], [19, y + 2], [23, y + 2], [13, y + 4], [17, y + 4], [21, y + 4]));
    cup(15.5, 21, 8, 6, 'Y', 'O', -1, (l, y) => { for (const x of [10, 13, 16, 19]) l.rect(x, y + 1, x, y + 4, 'O'); });
    cup(19.5, 13, 7, 6, 'C', 'D', 1, (l, y) => { for (let x = 14; x <= 24; x++) l.px('W', [x, y + 2 + (x % 4 < 2 ? x % 2 : 2 - (x % 2) - (x % 4 === 3 ? 0 : 1))]); });
    cup(16.5, 5, 5, 4, 'W', 'S', -1, (l, y) => l.px('R', [15, y + 1], [17, y + 1]));
    return s;
  }],

  ['cuckoo clock', () => {
    const s = scene(S, S, 'W');
    for (let x = 0; x < 36; x += 6) s.rect(x, 0, x + 2, 35, 'A');
    const body = part().poly([[17, 5], [28, 14], [28, 30], [6, 30], [6, 14]], 'N').rect(8, 31, 26, 31, 'N').outline();
    const roof = part().poly([[17, 1], [1, 14], [3, 17], [17, 6]], 'O').mirror(17).outline().shade('O', 'R', { against: 'K' });
    s.draw(body).draw(roof);
    const dial = part().circ(17, 24, 6.4, 'Y').outline().circ(17, 24, 4.9, 'W');
    s.draw(dial);
    s.draw(part().rect(11, 9, 23, 16, 'U').outline());
    s.draw(mid('friggle', { part: 'head' }), 11, 6);
    return s;
  }],
];
