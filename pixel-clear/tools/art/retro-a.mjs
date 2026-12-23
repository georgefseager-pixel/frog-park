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
    const pom = part().rows(0, 1, ['.CC.', 'WCCC', 'CCCD', '.CD.']).rows(0, 31, ['.CC.', 'WCCC', 'CCCD', '.CD.']);
    pom.draw(pom, 32, 0).outline();
    const heart = part().circ(10.9, 13, 5.9, 'R').circ(22.1, 13, 5.9, 'R').poly([[6, 16], [27, 16], [16.5, 28]], 'R').rect(11, 11, 22, 17, 'R').rect(16, 8, 17, 9, '.').outline();
    heart.shade('R', 'U', { depth: 2 });
    heart.rows(7, 9, ['..MMM', '.MWWM', 'MWWM.', 'MWM..', 'MM...', 'M....']).rows(19, 9, ['MMM', 'M..']).rows(11, 21, ['M..', '.M.', '..M']);
    // a spool of plum thread, and the needle on the end of it
    const spool = part().rect(24, 22, 31, 23, 'A').rect(25, 24, 30, 28, 'M').rect(24, 29, 31, 30, 'A').outline();
    spool.rect(25, 25, 30, 25, 'U').rect(25, 27, 30, 27, 'U').rect(30, 24, 30, 28, 'U').rect(31, 22, 31, 23, 'O').rect(24, 30, 31, 30, 'O').px('O', [31, 29], [30, 23], [29, 23]);
    s.draw(cushion).draw(pom).draw(heart);
    const needle = part().line(19, 20, 31, 8, 'S').outline().px('W', [28, 11], [27, 12], [26, 13]);
    needle.where((x, y) => x < 22, '.').px('K', [30, 9]);
    s.curve([31, 9], [36, 16], [30, 25], 'K').draw(spool).px('K', [30, 25], [31, 24]);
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
    s.circ(15.5, 0, 4.6, 'Y').cloud(4, 20, 13, 'W').cloud(33, 15, 11, 'W').rect(0, 20, 9, 20, 'S').rect(27, 15, 35, 15, 'S').rect(29, 2, 33, 2, 'W').rect(1, 2, 5, 2, 'W');
    s.ell(8, 38, 20, 9, 'D').ell(29, 38, 17, 8, 'G').px('Y', [22, 33], [28, 32], [33, 34], [25, 35], [30, 34]).px('W', [4, 32], [11, 34], [30, 32], [7, 34], [20, 35]);
    s.curve([0, 5], [17, 9], [35, 4], 'W');
    // blown out to the right, the stripes fanning with the cloth
    const xl = (y) => 5 + ((y - 9) / 20) ** 2 * 4, xr = (y) => 27 + (y - 9) * 0.32 + (y > 22 ? (y - 22) * 0.15 : 0);
    const sh = part().where((x, y) => y >= 9 && y <= 30 - (x - 8) * 0.13 && x >= xl(y) && x <= xr(y), 'C');
    sh.poly([[17, 18], [17.5, 34], [23, 34]], '.').outline();
    sh.where((x, y) => sh.get(x, y) === 'C' && Math.floor(((x - xl(y)) / (xr(y) - xl(y))) * 23) % 3 === 2, 'D');
    sh.edge('C', 'D', 'b', { against: 'K' });
    sh.rect(5, 9, 27, 11, 'K').rect(6, 10, 27, 10, 'S').rect(14, 9, 18, 11, 'Y').rect(15, 10, 17, 10, 'K');
    s.draw(sh);
    const peg = part().rect(8, 5, 9, 10, 'O').outline().px('Y', [8, 5], [8, 6], [8, 7]);
    return s.draw(peg).draw(peg, 15, 0);
  }],

  ['button tin', () => {
    const s = scene(S, S, 'W').where((x, y) => x % 6 < 3 || y % 6 < 3, 'A').where((x, y) => x % 6 < 3 && y % 6 < 3, 'O');
    const lid = part().circ(27, 9, 7.4, 'C').outline().shade('C', 'D', { depth: 2 });
    lid.circ(27, 9, 4.6, 'Y').rows(24, 7, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']).px('W', [21, 7], [22, 6], [22, 5], [23, 4]);
    const tin = part().rect(2, 8, 23, 18, 'C').ell(12.5, 18, 11, 3, 'C').ell(12.5, 8, 11, 4, 'C').outline().shade('C', 'D', { against: 'K' }).rect(21, 8, 22, 19, 'D');
    tin.ell(12.5, 8, 10, 3.2, 'K');
    for (let x = 2; x <= 23; x++) { const y = Math.round(14.4 + Math.sqrt(Math.max(0, 1 - ((x - 12.5) / 11) ** 2)) * 2.6); tin.rect(x, y - 2, x, y, 'Y').px((x % 4) < 2 ? 'R' : 'Y', [x, y - 1]); }
    const btn = (cx, cy, c, lo) => s.draw(part().rows(cx - 2, cy - 2, ['.ccc.', 'ccccc', 'ccccc', 'ccccc', '.ccc.'].map((r) => r.replaceAll('c', c))).outline().shade(c, lo).px('K', [cx - 1, cy], [cx + 1, cy]));
    s.draw(lid).draw(tin);
    btn(6, 6, 'R', 'U'); btn(18, 6, 'G', 'D'); btn(12, 4, 'Y', 'O'); btn(9, 8, 'W', 'S'); btn(15, 8, 'O', 'R');
    btn(32, 21, 'Y', 'O'); btn(17, 26, 'G', 'D'); btn(19, 32, 'R', 'U'); btn(2, 24, 'O', 'R');
    // the two spades that belong on his waistcoat
    const spade = (x, y) => s.draw(part().rows(x, y, ['.....K.....', '....KKK....', '...KSKKK...', '..KSKKKKK..', '.KSKKKKKKK.', 'KKKKWKWKKKK', 'KKKKKKKKKKK', 'KKKKKKKKKKK', '.KK.KKK.KK.', '....KKK....', '...KKKKK...']).outline('W'));
    spade(4, 24); spade(23, 23);
    return s;
  }],

  ['house of cards', () => {
    const s = scene(S, S, 'U').stripes('R', 9, 1).stripes('R', 9, 1, { lean: -1 });
    s.band(28, 28, 'K').band(29, 35, 'D').rect(0, 29, 35, 29, 'G').px('G', [17, 32], [18, 34], [35, 33], [0, 34]);
    const suits = {
      heart: ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'].map((r) => r.slice(0, 7)),
      diamond: ['..RR..', '.RRRR.', 'RRRRRR', 'RRRRRR', '.RRRR.', '..RR..'],
      club: ['..KK..', '..KK..', 'KKKKKK', 'KKKKKK', '..KK..', '.KKKK.'],
      spade: ['...K...', '..KKK..', '.KKKKK.', 'KKKKKKK', 'KK.K.KK', '..KKK..'],
    };
    // a tent of two cards: one shows its face, the other its golden back, nearly edge on
    const tent = (x0, yb, suit, dx) => {
      const h = 11, l = part(), back = part();
      for (let i = 0; i <= h; i++) { const o = Math.round((i / h) * 3); back.rect(x0 + 13 - o, yb - i, x0 + 15 - o, yb - i, 'Y'); l.rect(x0 + o, yb - i, x0 + 7 + o, yb - i, 'W'); }
      back.outline().shade('Y', 'O', { against: 'K' });
      l.outline().edge('W', 'S', 'br', { against: 'K' }).rows(x0 + dx, yb - 8, suits[suit]);
      return s.draw(back).draw(l);
    };
    tent(1, 33, 'heart', 2); tent(18, 33, 'club', 3);
    s.draw(part().rect(2, 20, 32, 20, 'W').outline());
    tent(5, 18, 'diamond', 3);
    // and one card on its way down
    const a = 0.42, fall = part().where((x, y) => {
      const dx = x - 27.5, dy = y - 9, u = dx * Math.cos(a) + dy * Math.sin(a), v = dy * Math.cos(a) - dx * Math.sin(a);
      return Math.abs(u) <= 4.6 && Math.abs(v) <= 6.4;
    }, 'W').outline().shade('W', 'S', { against: 'K' });
    fall.rows(24, 6, suits.spade);
    return s.draw(fall).px('W', [20, 2], [21, 1], [34, 17], [33, 18]);
  }],

  ['teacup tower', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    s.band(33, 33, 'K').band(34, 35, 'N').rect(0, 34, 35, 34, 'A');
    // one cup on its saucer. x0: left end of the rim, w: its width, y: the saucer's row, side: where the handle goes,
    // tilt: how many rows the right end hangs lower than the left
    const cup = (x0, w, y, h, c, lo, side, tilt, deco) => {
      const l = part(), x1 = x0 + w - 1, top = y - 1 - h, hx = side > 0 ? x1 : x0, mid = (x0 + x1) / 2;
      l.rect(Math.min(hx, hx + side * 4), top + 1, Math.max(hx, hx + side * 4), top + 4, c).px('.', [hx + side * 4, top + 4], [hx + side * 4, top + 1]);
      for (let i = 0; i < h; i++) { const k = [4, 2, 1][h - 1 - i] ?? 0; l.rect(x0 + k, top + i, x1 - k, top + i, c); }
      l.outline().rect(Math.min(hx + side, hx + side * 3), top + 2, Math.max(hx + side, hx + side * 3), top + 3, 'M');
      l.shade(c, lo, { against: 'K' });
      l.rect(hx + side, top + 2, hx + side, top + 3, 'K');
      deco(l, top);
      const both = part().rect(x0 - 1, y, x1 + 1, y, c).outline().px(lo, [x1, y], [x1 + 1, y], [x1 - 1, y]).draw(l);
      for (let yy = 0; yy < S; yy++) for (let x = 0; x < S; x++) { const v = both.get(x, yy); if (v) s.set(x, yy + Math.round(((x - mid) / w) * tilt), v); }
    };
    cup(6, 19, 31, 7, 'R', 'U', 1, 0, (l, t) => l.px('W', [8, t + 1], [12, t + 1], [16, t + 1], [20, t + 1], [10, t + 3], [14, t + 3], [18, t + 3], [12, t + 5], [16, t + 5], [20, t + 5], [22, t + 3]));
    cup(12, 17, 21, 6, 'Y', 'O', -1, 0, (l, t) => { for (const x of [14, 17, 20, 23, 26]) l.rect(x, t, x, t + 4, 'O'); });
    cup(9, 15, 12, 6, 'C', 'D', 1, 2.2, (l, t) => l.rect(9, t, 23, t, 'W').px('W', [10, t + 1], [12, t + 1], [14, t + 1], [16, t + 1], [18, t + 1], [20, t + 1], [22, t + 1]));
    // the last drops of tea
    s.px('N', [26, 4], [28, 5], [28, 6], [30, 9], [30, 10]).px('K', [22, 11], [13, 19]);
    return s.px('W', [12, 0], [13, 1], [13, 2], [17, 0], [16, 1], [16, 2], [17, 3]);
  }],

  ['cuckoo clock', () => {
    const s = scene(S, S, 'W');
    for (let x = 0; x < 36; x += 6) s.rect(x, 0, x + 1, 35, 'A').px('M', [x + 3, 3], [x + 4, 3], [x + 3, 15], [x + 4, 15], [x + 3, 27], [x + 4, 27]);
    // chains, pine cone weights and the pendulum
    s.rect(17, 28, 17, 32, 'K').rect(10, 28, 10, 30, 'K').rect(24, 28, 24, 30, 'K');
    const cone = part().rect(9, 31, 11, 33, 'O').px('O', [10, 34]).outline().px('N', [10, 31], [9, 32], [11, 32], [10, 33], [11, 33]);
    s.draw(cone).draw(cone, 14, 0).draw(part().circ(17, 32.5, 2.2, 'Y').outline().px('O', [18, 34], [19, 33], [18, 33], [17, 34]));
    const body = part().poly([[17, 5], [27, 13], [27, 28], [7, 28], [7, 13]], 'N').rect(5, 28, 29, 28, 'N').outline();
    body.rect(8, 19, 8, 27, 'A').rect(5, 28, 28, 28, 'A').rect(25, 19, 25, 27, 'K').rect(9, 19, 9, 27, 'K').rect(26, 19, 26, 27, 'A');
    const roof = part().poly([[17, 1], [1, 14], [3, 18], [17, 7]], 'O').mirror(17).outline();
    roof.shade('O', 'N', { sides: 'b', against: 'K', depth: 2 });
    s.draw(body).draw(roof);
    // the dial
    const dial = part().circ(17, 23, 5.8, 'Y').outline().shade('Y', 'O', { against: 'K' }).circ(17, 23, 4.4, 'W');
    dial.px('K', [17, 19], [17, 27], [13, 23], [21, 23]).rect(17, 21, 17, 23, 'K').px('K', [18, 23], [19, 24]);
    s.draw(dial);
    // carved oak leaves and berries hang from the eaves
    const leaf = part().rows(3, 14, ['.GG.GG.', 'GGGDGGD', '.GDRRD.', '..DRR..']).mirror(17).outline();
    s.draw(leaf);
    // out he pops
    s.draw(part().rect(12, 8, 22, 15, 'K')).draw(part().rect(11, 15, 23, 15, 'A').outline()).draw(mid('friggle', { part: 'head' }), 11, 4);
    return s;
  }],

  ['ironing day', () => {
    const s = scene(S, S, 'O');
    for (const [x, y] of [[15, 4], [27, 4], [33, 13], [21, 13], [-2, 13], [3, 28], [33, 28], [17, 28]]) s.circ(x, y, 4, 'Y').circ(x, y, 2, 'R');
    s.band(32, 32, 'K').band(33, 35, 'N');
    const legs = part().line(9, 26, 25, 35, 'S', 2).line(25, 26, 9, 35, 'S', 2).outline();
    const board = part().rect(1, 23, 34, 26, 'C').rect(3, 27, 32, 27, 'C').outline().shade('C', 'D', { against: 'K' });
    for (let x = 3; x < 34; x += 4) board.px('W', [x, 24], [x + 2, 25]);
    s.draw(legs).draw(board);
    // steam
    const steam = part();
    for (const [x, y0] of [[3, 4], [8, 1], [13, 5]]) steam.stroke(Array.from({ length: 40 }, (_, i) => [x + Math.sin(i / 5.2) * 1.4, y0 + (i / 39) * (12 - y0)]), 'W', 2);
    // the collar, waiting under the nose of the iron
    const collar = part().rows(1, 15, ['...WWWWWWWW...', '..WSSSSSSSSW..', '.WWWSSSSSSWWW.', 'WWWWWSSSSWWWWW', 'WWWWWWKKWWWWWW', '.WWWWKKKKWWWW.', '..WWK....KWW..']).outline();
    const iron = part().poly([[13, 21], [33, 21], [33, 19], [15, 19]], 'S').poly([[16, 18], [33, 18], [33, 13], [30, 12], [24, 12]], 'R').outline();
    iron.shade('R', 'U', { against: 'K', depth: 2 }).shade('S', 'V', { sides: 'b' }).rect(16, 19, 30, 19, 'W').line(20, 15, 23, 13, 'W').rect(27, 14, 29, 16, 'Y').px('K', [28, 15]);
    const handle = part().line(23, 12, 21, 7, 'K', 3).line(21, 6, 32, 6, 'K', 4).line(32, 7, 32, 12, 'K', 3).rect(21, 5, 30, 5, 'S');
    s.where((x, y) => steam.get(x - 1, y) === 'W', 'S');
    return s.draw(steam).draw(collar).draw(handle).draw(iron);
  }],

  ['tailor\'s dummy', () => {
    const s = scene(S, S, 'R');
    for (let x = 1; x < 36; x += 6) s.rect(x, 0, x + 2, 31, 'U');
    s.band(31, 31, 'K').band(32, 35, 'N').rect(0, 32, 35, 32, 'A');
    const stand = part().rect(16, 28, 19, 33, 'O').poly([[17.5, 32], [8, 34], [27, 34]], 'O').outline().edge('O', 'Y', 't', { against: 'K' });
    const dummy = part().rect(16, 1, 19, 2, 'O').rect(14, 4, 21, 10, 'A').poly([[14, 8], [8, 9], [4, 12], [4, 17], [8, 20], [8, 29], [17.5, 29], [17.5, 8]], 'A').mirror(17.5).outline().shade('A', 'N', { against: 'K' });
    const vest = part().poly([[13, 8], [8, 9], [9, 14], [8, 19], [7, 27], [14, 28], [17.5, 26], [17.5, 13]], 'C').mirror(17.5).outline().shade('C', 'D', { sides: 'r', against: 'K', depth: 2 }).shade('C', 'D', { against: 'K' });
    s.draw(stand).draw(dummy).draw(vest);
    const spade = ['...KK...', '..KKKK..', '.KKKKKK.', '.KKKKKK.', '...KK...', '..KKKK..'];
    s.rows(14, 13, spade).rows(14, 20, spade);
    // the tape measure, hanging round its neck
    const tape = part().poly([[12, 8], [9, 11], [9, 24], [11, 24], [11, 13], [14, 10]], 'Y').poly([[23, 8], [26, 11], [26, 19], [24, 19], [24, 13], [21, 10]], 'Y').outline();
    for (const y of [12, 14, 16, 18, 20, 22]) { tape.rect(9, y, 9 + (y % 4 === 0 ? 1 : 0), y, 'N'); if (y < 19) tape.rect(26 - (y % 4 === 0 ? 1 : 0), y, 26, y, 'N'); }
    tape.rect(9, 24, 11, 24, 'S').rect(24, 19, 26, 19, 'S');
    const collar = part().poly([[14, 11], [7, 6], [9, 3], [15, 8]], 'W').mirror(17.5).poly([[14, 9], [21, 9], [18, 12], [17, 12]], 'W').outline().shade('W', 'S', { against: 'K' });
    collar.rect(16, 7, 19, 9, 'A').rect(17, 10, 18, 11, 'S');
    s.draw(tape).draw(collar);
    return s;
  }],

  ['two outfits in the wardrobe', () => {
    const s = scene(S, S, 'D').dots('Y', 4, 4, { x0: 1, y0: 1 });
    s.band(34, 35, 'O');
    const w = part().rect(5, 4, 30, 33, 'N').rect(3, 2, 32, 3, 'N').rect(5, 1, 30, 1, 'N').outline();
    w.rect(5, 1, 30, 1, 'O').rect(4, 4, 31, 4, 'K').rect(5, 4, 30, 29, 'K').rect(5, 5, 30, 28, 'A').rect(6, 30, 29, 33, 'K').rect(7, 31, 28, 32, 'N').rect(7, 31, 28, 31, 'O').rect(16, 31, 19, 32, 'Y').rect(5, 6, 30, 6, 'S');
    const door = part().poly([[3, 5], [1, 4], [1, 34], [3, 33]], 'N').outline().rect(2, 7, 2, 16, 'O').rect(2, 21, 2, 30, 'O').px('Y', [3, 18], [3, 19]).mirror(17.5);
    s.draw(w).draw(door);
    s.rows(6, 5, ['.....SS.....', '.....KK.....', '..KKKNNKKK..', '.KYWWKKWWYK.', 'KYYYWWWWYYYK', 'KYYCCKKCCYYK', 'KYOCDCCDCOYK', 'KYOYCCCCYOYK', 'KYOYCKKCYOYK', 'KYOYCCCCYOYK', 'KYOYCCCCYOYK', 'KYOYCKKCYOYK', 'KWSYCCCCOWSK', 'KWSOCCCDOWSK', 'KKKKKYYKKKKK', '..KCDCCDCK..', '..KCDCCDCK..', '..KCDKKDCK..', '..KCDKKDCK..', '..KKKKKKKK..']);
    s.rows(18, 5, ['.....SS.....', '.....KK.....', '..KKKNNKKK..', '.KVWWKKWWVK.', 'KVVVWRRWVVVK', 'KVVVVRRVVVVK', 'KVBVVRRVVBVK', 'KVBVVRRVVBVK', 'KVBVRRRRVBVK', 'KVBVVRRVVBVK', 'KVBVVVVVVBVK', 'KVBVVKVVVBVK', 'KWSVVVVVVWSK', 'KWSVVKVVVWSK', 'KKKKKKKKKKKK', '..KVVVVVVK..', '..KVVKKVVK..', '..KVVKKVVK..', '..KVVKKVVK..', '..KVVKKVVK..', '..KVVKKVVK..', '..KKKKKKKK..']);
    // a box for the bow tie
    s.draw(part().rect(8, 27, 15, 28, 'R').outline().rect(11, 27, 12, 28, 'Y'));
    return s;
  }],

  ['portraits on the wall', () => {
    const s = scene(S, S, 'D');
    for (let x = 1; x < 36; x += 4) s.rect(x, 0, x, 35, 'G');
    s.band(32, 32, 'K').band(33, 35, 'N').rect(0, 33, 35, 33, 'A');
    const head = mid('friggle', { part: 'head' });
    const portrait = (x, y, bg, behind, clothes) => {
      const f = part().rect(x + 1, y + 1, x + 15, y + 23, 'Y').outline().shade('Y', 'O', { against: 'K' }).rect(x + 2, y + 2, x + 14, y + 22, bg);
      f.px('O', [x + 1, y + 6], [x + 1, y + 18], [x + 5, y + 1], [x + 11, y + 1]).px('Y', [x + 15, y + 6], [x + 15, y + 18], [x + 5, y + 23], [x + 11, y + 23]);
      s.line(x + 4, y, x + 8, y - 4, 'K').line(x + 12, y, x + 8, y - 4, 'K').draw(f).rows(x + 2, y + 12, behind).draw(head, x + 2, y + 4).rows(x + 2, y + 15, clothes);
    };
    portrait(1, 5, 'A', ['KK.........KK', 'WWK.......KWW', 'KWWKKKKKKKWWK'], ['YKWCCKKKCCWKY', 'YYKCCCDCCCKYY', 'YYKDKKKKKDKYY', 'YYKCCCKCCCKYO', 'YYKCCKKKCCKYO', 'YYKCKKKKKCKYO', 'YYKCCCKCCDKYO', 'YYKCCCCCDDKOO']);
    portrait(18, 8, 'C', ['.............', '.KKK.....KKK.', 'KVVVKKKKKVVVK'], ['VVVKWWRWWKVVV', 'VVVVKWRWKVVVV', 'VVVVVKRKVVVVV', 'VVVVVRRRVVVVV', 'VVVVVRRRVWWWV', 'VVVVVRRRVVVVV', 'VVVVVRRRVVVVV', 'VVVVVVRVVVVVV']);
    return s;
  }],

  ['friggle in the red armchair', () => {
    const s = scene(S, S, 'D').dots('C', 4, 4, { x0: 1, y0: 1 });
    const back = part().rrect(1, 2, 33, 36, 5, 'R').ell(17, 4, 12, 3.4, 'R').outline().shade('R', 'U', { against: 'K' });
    // deep buttoning
    for (const [x, y] of [[4, 8], [30, 8], [17, 3], [31, 14], [2, 13], [31, 19]]) back.px('U', [x + 1, y], [x, y + 1], [x + 1, y + 1], [x - 1, y + 1]).px('Y', [x, y]);
    back.px('M', [2, 6], [2, 5], [3, 4], [4, 3], [5, 3], [6, 2], [7, 2], [8, 2]);
    const cushion = part().poly([[2, 15], [-2, 17], [-2, 25], [6, 25], [10, 18]], 'O').outline();
    cushion.where((x, y) => cushion.get(x, y) === 'O' && (x + y) % 5 < 2, 'W');
    const arm = part().rect(1, 30, 6, 36, 'R').circ(3.5, 29.5, 3.9, 'R').outline().shade('R', 'U', { sides: 'r', against: 'K' }).px('Y', [2, 34], [4, 34]);
    s.draw(back).draw(cushion).draw(arm).draw(arm, 27, 0);
    // jacket, waistcoat, belt and the top of his shorts
    s.rows(7, 19, [
      'KYYYYYKCCCCCCCKYYYYYK', 'KYYYYYKCCCCCCCKYYYYYK', 'KYYYYYKCCCCCCCKYYYYOK', 'KYYYYYKCCCCCCCKYYYYOK', 'KYYYYYKCCCKCCCKYYYYOK',
      'KYYYYYKCCKKKCCKYYYYOK', 'KYYYYYKCKKKKKCKYYYYOK', 'KYYYYYKCCCKCCDKYYYYOK', 'KYYYYYKCCCCCCDKYYYYOK', 'KYYYYYKCCCKCCDKYYYYOK',
      'KYYYYYKCCKKKCDKYYYYOK', 'KYYYYOKCKKKKKDKYYYOOK', 'KOOOOOKCCCKCDDKOOOOOK', 'KKKKKKKKKYYYKKKKKKKKK',
    ]);
    s.rows(7, 33, ['KCCDCCDCCDKDCCDCCDCCK', 'KCCDCCDCCDKDCCDCCDCCK', 'KCCDCCDCCDKDCCDCCDCCK']);
    // sleeves out along the arms of the chair, white cuffs, hands on the ends
    const sl = part().poly([[10, 17], [6, 19], [2, 23], [2, 26], [6, 26], [10, 23]], 'Y').outline().shade('Y', 'O', { sides: 'b', against: 'K' });
    const hand = part().rrect(2, 27, 6, 29, 1, 'G').outline().px('D', [6, 28], [5, 29], [4, 29]), cuff = part().rect(1, 24, 6, 26, 'W').outline().shade('W', 'S', { sides: 'b' });
    const limb = part().draw(sl).draw(hand).draw(cuff);
    s.draw(limb).draw(limb.clone().flipX(), -1, 0);
    // the stand-up collar goes behind his head and the bow tie in front of it
    const col = part().poly([[2, 14], [9, 21], [12, 20], [14, 18], [8, 14]], 'W').outline();
    s.draw(col).draw(col.clone().flipX().shade('W', 'S', { against: 'K' }), -1, 0);
    s.draw(big('friggle', { part: 'head' }), 5, 1);
    s.rows(9, 17, ['.KKKK.......KKKK.', 'KWWCCKKKKKKKCCCCK', 'KWCCCCKCWCKCCCCCK', 'KCCCCDKCCDKDCCCDK', 'KCCCKKKKKKKKKCCDK', '.KKK.........KKK.']);
    return s;
  }],
];
