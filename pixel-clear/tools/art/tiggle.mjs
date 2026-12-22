// Tiggle Taggle: bath time and bedtime. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

// A soap bubble: a pale disc with a white shine, ringed in `ring`.
const bubble = (l, cx, cy, r, fill = 'C', ring = 'W') => {
  const b = part().circ(cx, cy, r, fill).outline(ring);
  b.px('W', [Math.round(cx - r * 0.4), Math.round(cy - r * 0.4)]);
  return l.draw(b);
};

export const pictures = [
  ['rubber duck', () => {
    const s = scene(S, S, 'M');
    bubble(s, 3.5, 4.5, 1.6); bubble(s, 21, 3, 1);
    s.px('W', [8, 2], [2, 9], [22, 14], [6, 7]);
    const duck = part().ell(10, 15.5, 7.5, 5, 'Y').circ(14, 8, 5, 'Y');
    duck.px('Y', [2, 10], [2, 11], [3, 11], [2, 12], [3, 12], [4, 12], [3, 13]);
    duck.outline().shade('Y', 'O').glint(11, 5, 'W', 3);
    duck.px('K', [16, 7], [15, 8], [16, 8]).px('W', [15, 7]);
    duck.arc(9.5, 14, 3.6, 3, 10, 170, 'O').px('O', [6, 14], [13, 14]);
    const beak = part().rows(19, 8, ['OO.', 'OOO', 'OO.']).outline();
    s.draw(duck).draw(beak);
    s.band(20, 23, 'C').band(23, 23, 'B');
    s.px('W', [0, 20], [1, 20], [19, 20], [20, 20], [21, 21], [22, 21], [23, 21], [4, 22], [5, 22], [6, 22], [13, 22], [14, 22]).px('B', [9, 22], [10, 22], [17, 22], [18, 22], [19, 22], [0, 22], [1, 22]);
    return s;
  }],

  ['soap', () => {
    const s = scene(S, S, 'B');
    const bar = part().rrect(2, 8, 21, 19, 3, 'M').outline();
    bar.swap('M', 'R', (x, y) => y >= 18).shade('M', 'R').px('W', [14, 9], [15, 9], [16, 9], [18, 10]);
    bar.px('K', [9, 12], [9, 13], [14, 12], [14, 13], [10, 15], [11, 16], [12, 16], [13, 15]).px('R', [7, 15], [16, 15]);
    const suds = part().circ(4.5, 7.5, 2.6, 'W').circ(8.5, 6, 2, 'W').circ(2.5, 11, 1.7, 'W').outline();
    suds.shade('W', 'C');
    s.draw(bar).draw(suds);
    bubble(s, 15, 3.5, 1.8); bubble(s, 20.5, 5.5, 1.2); bubble(s, 20.5, 1.5, 0.7); bubble(s, 3.5, 21, 1.3); bubble(s, 20.5, 21.5, 0.8);
    return s;
  }],

  ['bath tub', () => {
    const s = scene(S, S, 'P').band(21, 23, 'V').band(21, 21, 'B');
    const tap = part().rect(19, 4, 20, 10, 'S').rect(16, 4, 19, 5, 'S').px('S', [16, 6]).outline();
    tap.px('W', [17, 4], [18, 4], [19, 4]).px('C', [16, 8]);
    const foam = part().circ(4.5, 9, 2.2, 'W').circ(8.5, 6.5, 3.2, 'W').circ(13, 8.5, 2.4, 'W').circ(5.5, 6.5, 1.4, 'W').rect(3, 9, 14, 11, 'W').outline();
    foam.shade('W', 'S').px('S', [6, 9], [7, 10], [10, 9], [11, 10]);
    const feet = part().rect(4, 19, 6, 21, 'Y').rect(17, 19, 19, 21, 'Y').outline();
    const tub = part().rrect(2, 12, 21, 19, 5, 'C').rect(1, 11, 22, 12, 'W').outline();
    tub.shade('C', 'B').glint(4, 14, 'W', 3);
    s.draw(tap).draw(foam).draw(feet).draw(tub);
    bubble(s, 2.5, 2.5, 1.2); bubble(s, 13.5, 2, 1);
    return s;
  }],

  ['shower head', () => {
    const s = scene(S, S, 'B');
    for (const i of [7, 16]) s.rect(i, 0, i, 23, 'V').rect(0, i, 23, i, 'V');
    const pipe = part().rect(11, 2, 12, 4, 'S').rect(12, 1, 23, 2, 'S').outline();
    pipe.px('W', [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1]);
    const head = part().ell(11.5, 10, 8.5, 6.5, 'S').rect(0, 10, 23, 23, '.').rect(2, 10, 21, 11, 'S').outline();
    head.shade('S', 'V').glint(7, 5, 'W', 3).px('K', [4, 11], [7, 11], [10, 11], [13, 11], [16, 11], [19, 11]);
    s.draw(pipe).draw(head);
    for (const [x, y, n] of [[2, 14, 3], [5, 17, 3], [8, 14, 4], [11, 18, 3], [14, 14, 3], [17, 17, 4], [20, 14, 3], [3, 21, 2], [9, 21, 2], [14, 20, 2], [21, 20, 2]]) {
      s.rect(x, y, x, y + n - 1, 'C').px('W', [x, y]);
    }
    return s;
  }],

  ['toothbrush', () => {
    const s = scene(S, S, 'G').band(21, 23, 'D');
    const brush = part().rrect(2, 1, 4, 20, 1, 'B');
    for (const y of [2, 4, 6, 8]) brush.rect(5, y, 8, y, 'W');
    brush.outline().rect(2, 3, 2, 9, 'C').px('C', [3, 13], [3, 15], [3, 17]);
    const paste = part().rows(9, 1, ['.C.', 'CCC', 'CCC', '.CC', 'CCC', 'CCC', '.CC', 'CCC', '.C.']).outline().px('W', [10, 2], [9, 3], [9, 5]);
    const tube = part().rect(15, 1, 21, 14, 'W').rect(16, 15, 20, 15, 'W').rect(17, 16, 19, 16, 'W').outline();
    tube.rect(15, 3, 21, 3, 'K').px('S', [16, 1], [16, 2], [18, 1], [18, 2], [20, 1], [20, 2]);
    tube.rect(15, 6, 21, 8, 'R').rect(15, 10, 21, 11, 'B').rect(21, 4, 21, 14, 'S').px('S', [20, 15], [19, 16]);
    const cap = part().rect(16, 17, 20, 20, 'R').outline().px('W', [16, 17]);
    return s.draw(brush).draw(paste).draw(tube).draw(cap);
  }],

  ['towels', () => {
    const s = scene(S, S, 'Y').band(21, 23, 'B');
    s.twinkle(2, 4, 'W').twinkle(21, 7, 'W').px('W', [20, 2], [1, 12]);
    const towel = (y, c, lo, x0, x1, stripe) => {
      const t = part().rrect(x0, y, x1, y + 4, 2, c).outline();
      t.shade(c, lo);
      if (stripe) t.rect(x1 - 5, y, x1 - 5, y + 4, stripe).rect(x1 - 3, y, x1 - 3, y + 4, stripe);
      t.rect(x0 + 3, y + 2, x1 + 1, y + 2, 'K').px('W', [x0 + 1, y], [x0 + 2, y]);
      return t;
    };
    return s.draw(towel(15, 'C', 'B', 2, 21, 'W')).draw(towel(9, 'W', 'S', 3, 20, null)).draw(towel(3, 'M', 'R', 4, 19, 'W'));
  }],

  ['sponge', () => {
    const s = scene(S, S, 'P');
    const sp = part().rrect(3, 7, 20, 20, 3, 'Y').outline();
    sp.shade('Y', 'O');
    for (const [x, y, w, h] of [[5, 9, 2, 2], [11, 8, 2, 1], [17, 10, 2, 2], [5, 17, 2, 2], [11, 18, 3, 1], [17, 16, 1, 2], [15, 8, 1, 1], [8, 18, 1, 1]]) sp.rect(x, y, x + w - 1, y + h - 1, 'O');
    sp.px('K', [9, 12], [9, 13], [14, 12], [14, 13], [10, 15], [11, 16], [12, 16], [13, 15]).px('M', [7, 15], [8, 15], [15, 15], [16, 15]);
    const foam = part().circ(17.5, 6, 2.6, 'W').circ(21, 8.5, 1.6, 'W').circ(14, 5.5, 1.7, 'W').outline();
    foam.shade('W', 'C');
    s.draw(sp).draw(foam);
    bubble(s, 4, 3, 1.5); bubble(s, 9.5, 2, 0.8); bubble(s, 21.5, 2, 1); bubble(s, 2, 22, 0.8);
    return s;
  }],

  ['toy boat', () => {
    const s = scene(S, S, 'C').cloud(4, 5, 7, 'W').cloud(20, 9, 6, 'W');
    const mast = part().rect(11, 1, 11, 16, 'K').px('R', [8, 1], [9, 1], [10, 1], [9, 2], [10, 2]);
    const main = part().poly([[13, 3], [13, 14], [21, 14]], 'W').outline();
    main.shade('W', 'S').where((x, y) => main.get(x, y) !== null && main.get(x, y) !== 'K' && y >= 10 && y <= 11, 'R');
    const jib = part().poly([[9, 5], [9, 14], [3, 14]], 'Y').outline();
    const hull = part().poly([[2, 16], [21, 16], [18, 21], [5, 21]], 'R').outline();
    hull.rect(2, 16, 21, 16, 'W').shade('R', 'U').px('W', [7, 18], [11, 18], [15, 18]);
    s.draw(mast).draw(main).draw(jib).draw(hull);
    s.band(20, 23, 'B').px('W', [0, 20], [1, 20], [2, 20], [21, 20], [22, 20], [23, 20], [4, 22], [5, 22], [6, 22], [13, 22], [14, 22], [15, 22], [19, 21], [9, 21], [10, 21]);
    return s;
  }],

  ['shampoo', () => {
    const s = scene(S, S, 'M').band(21, 23, 'W');
    const pump = part().rect(11, 4, 12, 8, 'W').rect(8, 2, 14, 3, 'W').px('W', [7, 3], [7, 4]).outline();
    pump.px('S', [12, 4], [12, 5], [12, 6], [14, 3], [13, 3]);
    const body = part().rrect(5, 11, 18, 21, 3, 'P').poly([[8, 9], [15, 9], [17, 11], [6, 11]], 'P').outline();
    body.shade('P', 'V').glint(6, 12, 'W', 3);
    body.rrect(8, 13, 15, 19, 1, 'W').rows(10, 14, ['.CC.', 'CCCC', 'CWCC', 'CCCC', '.CC.']).px('C', [11, 13], [12, 13]);
    const collar = part().rect(9, 7, 14, 8, 'W').outline().px('S', [14, 7], [14, 8], [13, 8]);
    s.draw(pump).draw(body).draw(collar);
    bubble(s, 3, 5, 1.4); bubble(s, 20.5, 5.5, 1.8); bubble(s, 18, 1.5, 0.8); bubble(s, 21.5, 14, 0.8); bubble(s, 1.5, 12, 0.8);
    return s;
  }],

  ['dripping tap', () => {
    const s = scene(S, S, 'Y');
    const tap = part().rect(1, 7, 2, 15, 'S').rect(3, 9, 16, 12, 'S').rrect(14, 9, 20, 13, 2, 'S').rect(16, 12, 20, 15, 'S').rect(15, 15, 21, 16, 'S');
    tap.rect(8, 6, 10, 8, 'S').outline();
    tap.shade('S', 'V').rect(3, 9, 13, 9, 'W').px('W', [1, 7], [1, 8], [16, 10], [17, 11], [16, 15]);
    const handle = part().rrect(4, 3, 14, 5, 1, 'S').outline();
    handle.shade('S', 'V').rect(8, 3, 10, 4, 'R').px('W', [5, 3], [6, 3]);
    const drop = part().rows(17, 18, ['.C.', '.C.', 'CCC', 'CCC', '.C.']).outline().px('W', [17, 20]);
    return s.draw(tap).draw(handle).draw(drop);
  }],

  ['bath bomb', () => {
    const s = scene(S, S, 'V');
    s.twinkle(3, 3, 'W').twinkle(20, 4, 'W').px('W', [8, 1], [15, 1], [1, 9], [22, 10]);
    const ball = part().circ(11.5, 10.5, 7, 'M').outline();
    ball.where((x, y) => ball.get(x, y) === 'M' && Math.abs(y - 10.5 + 0.5 * (x - 11.5)) < 1.6, 'P');
    ball.edge('M', 'R', 'br', { against: 'K' }).glint(7, 6, 'W', 3).star(13.5, 13.5, 2.6, 'Y');
    s.draw(ball);
    s.band(18, 23, 'C');
    for (const [x, y, r] of [[2.5, 18, 1.6], [5.5, 17.5, 1.8], [8.5, 18.5, 1.5], [14.5, 18.5, 1.5], [17.5, 17.5, 1.8], [20.5, 18, 1.6], [11.5, 19, 1.5]]) s.circ(x, y, r, 'W');
    s.px('W', [2, 14], [4, 12], [20, 13], [21, 15], [18, 14], [6, 15]).px('M', [3, 21], [4, 21], [5, 22], [6, 22], [15, 21], [16, 22], [17, 22], [18, 21], [10, 22], [11, 22]);
    return s;
  }],

  ['bunny slippers', () => {
    const s = scene(S, S, 'B').band(19, 23, 'C');
    const sl = part();
    sl.rrect(2, 2, 3, 10, 1, 'W').rrect(8, 2, 9, 10, 1, 'W').ell(5.5, 9, 4.5, 3.5, 'W');
    sl.ell(5.5, 19.5, 4.5, 2, 'M').ell(5.5, 15.5, 5, 5, 'W');
    sl.mirror(11.5).outline();
    const det = part();
    det.ell(5.5, 9, 2.4, 1.6, 'U').rect(3, 3, 3, 8, 'M').rect(8, 3, 8, 8, 'M');
    det.px('K', [3, 15], [3, 16], [8, 15], [8, 16], [5, 18], [6, 18]).px('M', [5, 17], [6, 17], [2, 18], [9, 18]);
    det.mirror(11.5);
    return s.draw(sl).draw(det);
  }],
];
