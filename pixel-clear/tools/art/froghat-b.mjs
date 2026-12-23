// Frog Hat, second half: heads that are not alive, the hat's days out, and the best head of all. 36 x 36.
// The hat always comes from froghat-kit.mjs. The smiling hat sits above; whatever wears it has its own opinion below.
import { scene, layer } from './draw.mjs';
import { hat, wear } from './froghat-kit.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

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
  ['snow globe', () => {
    const s = scene(S, S, 'R');
    // wallpaper of little plum stars, and the shelf
    for (const [x, y] of [[3, 3], [2, 14], [33, 9], [32, 19], [3, 22], [31, 2]]) s.twinkle(x, y, 'U').px('M', [x, y]);
    s.band(33, 33, 'K').band(34, 35, 'N').band(34, 34, 'A');
    // a present and a candle keep it company
    const gift = part().rect(0, 28, 4, 32, 'Y').outline().rect(2, 28, 2, 32, 'B').px('B', [0, 30], [1, 30], [3, 30], [4, 30]).px('K', [1, 26], [3, 26], [0, 25], [4, 25]);
    const candle = part().rect(32, 27, 34, 32, 'W').outline().px('A', [34, 28], [34, 29], [34, 30], [34, 31], [34, 32]).px('Y', [33, 24], [33, 23], [33, 25], [32, 24], [34, 24]);
    s.draw(gift).draw(candle);
    const globe = part().circ(18, 20, 11.3, 'C').outline();
    // the snowy hill, two pines and the little house
    const inside = part().ell(18, 33, 16, 8.6, 'W');
    const pine = (x) => inside.poly([[x, 17], [x + 2, 20], [x - 2, 20]], 'D').poly([[x, 19], [x + 3, 23], [x - 3, 23]], 'D').rect(x, 24, x, 25, 'N').px('W', [x, 16], [x - 1, 18], [x - 1, 20], [x - 2, 22]);
    pine(10); pine(26);
    const house = part().rect(15, 20, 21, 25, 'A').poly([[13, 20], [18, 15], [23, 20]], 'R').rect(21, 15, 21, 17, 'N').outline();
    house.rect(16, 22, 17, 23, 'Y').rect(19, 22, 20, 25, 'N').px('W', [18, 15], [17, 16], [16, 17], [15, 18], [14, 19], [13, 20], [14, 20], [17, 17], [16, 18], [15, 19], [21, 15]);
    inside.draw(house).rect(12, 26, 24, 27, 'W');
    inside.where((x, y) => (x - 18) ** 2 + (y - 20) ** 2 > 11.3 ** 2, '.');
    globe.draw(inside);
    globe.swap('C', 'B', (x, y) => (x - 16.8) ** 2 + (y - 19) ** 2 > 11.3 ** 2).swap('W', 'B', (x, y) => y > 24 && (x - 16.8) ** 2 + (y - 19) ** 2 > 11.3 ** 2);
    globe.px('W', [11, 16], [13, 17], [25, 16], [24, 18], [27, 18], [8, 17], [8, 18], [8, 19], [9, 16]);
    const base = part().rect(11, 28, 25, 28, 'N').rect(9, 29, 27, 32, 'N').outline().rect(9, 30, 27, 30, 'Y').rect(10, 29, 15, 29, 'A');
    s.draw(globe).draw(base);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['tea kettle', () => {
    const s = scene(S, S, 'B');
    s.where((x, y) => y < 32 && (y % 7 === 6 || (x + (Math.floor(y / 7) % 2 ? 4 : 0)) % 8 === 7), 'V');
    s.band(33, 33, 'K').band(34, 35, 'S').band(34, 34, 'W').rect(6, 35, 8, 35, 'K').rect(27, 35, 29, 35, 'K').rect(16, 35, 18, 35, 'K');
    // the gas flames
    for (const x of [7, 11, 15, 19, 23, 27]) s.rect(x - 1, 31, x + 1, 32, 'C').px('W', [x, 32]);
    // the whistle
    const steam = part().circ(31.5, 11, 1.6, 'W').circ(30.6, 7.4, 2.4, 'W').circ(32.5, 3, 3.2, 'W');
    s.draw(steam.edge('W', 'S', 'b'));
    const k = part().arc(8.5, 22, 5.8, 5.6, 70, 290, 'S', 2).outline();
    const spout = part().poly([[23, 20], [29, 14], [34, 16], [28, 28], [23, 28]], 'O').outline();
    spout.shade('O', 'R', { against: 'K' }).px('Y', [28, 16], [27, 17], [26, 18]);
    k.draw(spout.rect(29, 14, 33, 14, 'Y'));
    const pot = part().ell(17, 22.5, 10.4, 8, 'O').rect(10, 29, 24, 30, 'O').outline();
    crescent(pot, 'O', 'R', 17, 22.5, 11, 8.6, 1.6);
    pot.px('Y', [9, 19], [8, 20], [8, 21], [8, 22]).px('W', [9, 20], [9, 21]);
    // it is whistling
    pot.px('K', [11, 22], [12, 21], [13, 22], [21, 22], [22, 21], [23, 22]).rect(16, 24, 18, 27, 'K').rect(17, 25, 17, 26, 'R').rect(10, 24, 12, 24, 'M').rect(22, 24, 24, 24, 'M');
    s.draw(k.draw(pot));
    const puff = part().circ(7, 15.5, 2.6, 'W').circ(3, 13, 1.8, 'W').circ(10.5, 17.5, 1.6, 'W').circ(26.5, 16.5, 2, 'W').circ(23.5, 17.8, 1.4, 'W');
    s.draw(puff.edge('W', 'S', 'b'));
    return wear(s, hat('mid', { mood: 'happy' }), 17, 16);
  }],

  ['prickly pear', () => {
    const s = scene(S, S, 'O');
    s.circ(18, 12, 14.4, 'Y');
    // red rocks and sand
    s.rect(0, 23, 5, 28, 'R').rect(1, 21, 3, 22, 'R').rect(30, 22, 35, 28, 'R').rect(32, 20, 35, 21, 'R').band(28, 35, 'A').rect(3, 31, 5, 31, 'O').rect(30, 30, 32, 30, 'O').rect(1, 34, 3, 34, 'O').rect(31, 33, 33, 33, 'O');
    const c = part();
    const pad = (cx, cy, rx, ry, deg) => {
      const l = rell(part(), cx, cy, rx, ry, deg, 'D').outline();
      crescent(l, 'D', 'V', cx, cy, rx, ry, 1.2);
      c.draw(l);
    };
    pad(6.5, 20, 4.2, 5.8, -24);
    pad(29.5, 19.5, 4.2, 5.8, 24);
    pad(18, 19.5, 8.6, 10, 0);
    for (const [x, y] of [[4, 18], [7, 20], [6, 23], [28, 21], [31, 18], [30, 22], [12, 19], [17, 19], [22, 19], [14, 23], [19, 23], [17, 26]]) c.px('W', [x, y], [x + 1, y + 1], [x + 2, y]);
    const bloom = (x, y) => c.rows(x, y, ['..KKK..', '.KMKMK.', 'KMMYMMK', 'KMYYYMK', '.KMMMK.']);
    bloom(0, 11); bloom(29, 10);
    s.draw(c);
    const pot = part().rect(10, 27, 26, 28, 'B').poly([[12, 30], [24, 30], [23, 34], [13, 34]], 'B').outline();
    pot.rect(11, 29, 25, 29, 'K').shade('B', 'V', { against: 'K' });
    for (let x = 13; x <= 23; x += 2) pot.px('W', [x, 32], [x + 1, 31]);
    pot.px('W', [11, 27], [12, 27], [13, 27]).swap('W', 'B', (x, y) => y > 30 && x > 23);
    s.draw(pot);
    return wear(s, hat('mid'), 18, 15);
  }],

  ['marble bust', () => {
    const s = scene(S, S, 'U');
    for (let x = 1; x < 36; x += 4) s.rect(x, 0, x, 29, 'R');
    // two little paintings
    const frame = (x0, y0, x1, y1) => { const l = part().rect(x0, y0, x1, y1, 'Y').outline().rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 'C'); return l.edge('Y', 'N', 'br', { against: 'K' }); };
    s.draw(frame(0, 5, 6, 15).rect(1, 11, 5, 14, 'D').px('M', [2, 8], [3, 8], [3, 7], [2, 11], [4, 12]).px('W', [4, 9], [5, 9]));
    s.draw(frame(30, 5, 35, 15).rect(31, 12, 34, 14, 'B').px('M', [32, 8], [33, 8], [32, 9], [33, 9]).px('W', [32, 11], [32, 10], [33, 11]).swap('B', 'D'));
    s.band(30, 30, 'K').band(31, 35, 'N').rect(0, 31, 35, 31, 'Y').px('K', [3, 33], [3, 34], [3, 35], [32, 33], [32, 34], [32, 35]);
    // shoulders and toga
    const b = part().poly([[14, 25], [22, 25], [22, 28], [29, 29], [32, 32], [32, 35], [4, 35], [4, 32], [7, 29], [14, 28]], 'W').outline();
    b.shade('W', 'S', { against: 'K' });
    b.line(8, 30, 13, 35, 'S').line(13, 30, 18, 35, 'S').line(18, 31, 22, 35, 'S').line(28, 31, 25, 34, 'S');
    // the head, all curls and beard
    const h = part().ell(18, 18, 7, 9, 'W').circ(10, 16, 1.9, 'W').circ(26, 16, 1.9, 'W').circ(10.6, 20, 1.9, 'W').circ(25.4, 20, 1.9, 'W').circ(12, 23.5, 1.9, 'W').circ(24, 23.5, 1.9, 'W').circ(15, 26, 2, 'W').circ(21, 26, 2, 'W').circ(18, 27, 2, 'W').outline();
    h.edge('W', 'S', 'r', { against: 'K' });
    // the edge of the beard, one curl at a time
    h.px('S', [12, 17], [12, 18], [12, 20], [12, 21], [13, 22], [14, 23], [14, 24], [15, 25], [16, 26], [17, 25], [18, 26], [19, 25], [20, 26], [21, 25], [22, 24], [22, 23], [23, 22], [24, 21], [24, 20], [24, 18], [24, 17]);
    h.px('K', [13, 16], [14, 16], [14, 17], [15, 17], [16, 17], [23, 16], [22, 16], [22, 17], [21, 17], [20, 17], [14, 19], [15, 19], [16, 19], [20, 19], [21, 19], [22, 19]);
    h.px('S', [15, 20], [21, 20], [19, 18], [19, 19], [19, 20], [19, 21], [18, 21], [17, 21]).rect(16, 23, 20, 23, 'K').px('K', [15, 24], [21, 24]);
    s.draw(b).draw(h);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['pumpkin', () => {
    const s = scene(S, S, 'V');
    s.circ(6, 7, 5.4, 'Y').circ(4, 5.5, 1.2, 'O').circ(8, 9, 1.2, 'O').px('O', [6, 3], [3, 10]);
    s.px('W', [14, 2], [31, 3], [34, 13], [26, 1], [1, 16], [13, 0]).twinkle(32, 8, 'W');
    s.where((x, y) => y >= 21 + Math.sin(x / 3) * 1.2, 'D').band(32, 35, 'N').px('A', [1, 33], [2, 33], [33, 33], [34, 33], [8, 35], [9, 35], [26, 35], [27, 35]);
    const p = part().ell(9, 24.5, 6, 7.4, 'O').ell(27, 24.5, 6, 7.4, 'O').outline().draw(part().ell(18, 25, 9.5, 8.6, 'O').outline('R'));
    p.where((x, y) => p.get(x, y) === 'R' && (y > 32.5 || y < 17), 'K');
    crescent(p, 'O', 'R', 16.5, 23.5, 16, 9, 0);
    for (let y = 18; y < 33; y++) for (const side of [-1, 1]) p.px('R', [Math.round(18 + side * 5 * Math.sqrt(Math.max(0, 1 - ((y - 25) / 9.5) ** 2))), y]);
    p.px('Y', [5, 20], [4, 21], [4, 22], [6, 19]);
    // a carved grin with a candle behind it
    p.rows(9, 20, ['....K.......K....', '...KYK.....KYK...', '..KYYYK...KYYYK..', '..KKKKK...KKKKK..', '........K........', 'KK.....KKK.....KK', 'KYKKK.......KKKYK', '.KYYYKKKKKKKYYYK.', '..KYYYYOOYYYYYK..', '...KKYYKKYYYKK...', '.....KKKKKKK.....']);
    // vine and leaves
    s.draw(p);
    s.draw(part().rows(0, 27, ['.GG..', 'GGGG.', 'GDGGG', 'GGDG.', '.GG..']).outline()).draw(part().rows(30, 28, ['..GG..', '.GGGG.', 'GGGDG.', '.GDGG.', '..GG..']).outline());
    s.px('M', [8, 25], [7, 25], [28, 25], [29, 25]);
    return wear(s, hat('mid'), 18, 18);
  }],

  ['pineapple in sunglasses', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 7, 9, 'W').cloud(32, 5, 8, 'W');
    s.band(17, 23, 'B').px('C', [1, 19], [2, 19], [3, 19], [6, 21], [7, 21], [28, 20], [29, 20], [33, 22], [34, 22], [0, 22], [1, 22]).band(24, 35, 'A').band(24, 24, 'W');
    s.ell(20, 34, 11, 1.4, 'N').px('N', [30, 28], [33, 34], [9, 27], [1, 26]);
    const ball = part().circ(4.5, 30.5, 4, 'W').outline();
    ball.swap('W', 'R', (x, y) => x - 4.5 < -0.6 * (y - 30.5) - 1).swap('W', 'B', (x, y) => x - 4.5 > -0.6 * (y - 30.5) + 2).px('W', [2, 28], [3, 27]);
    s.draw(ball);
    s.draw(part().star(31, 31, 3.6, 'M', 0.5).outline().shade('M', 'R', { against: 'K' }).px('W', [31, 29], [31, 31], [30, 32], [32, 32]));
    // the leaves, squashed flat by the hat
    const leaves = part();
    for (const pts of [[[12, 12], [3, 11], [9, 16]], [[13, 18], [4, 23], [12, 23]], [[12, 14], [1, 17], [12, 20]]]) {
      const l = part().poly(pts, 'D').outline();
      leaves.draw(l);
    }
    leaves.px('G', [5, 12], [6, 12], [7, 13], [4, 17], [5, 17], [6, 17], [7, 16], [8, 16], [7, 21], [8, 21], [9, 20]).mirror(18);
    s.draw(leaves);
    const p = part().ell(18, 24.5, 9, 9.6, 'Y').outline();
    p.where((x, y) => p.get(x, y) === 'Y' && ((x + y) % 5 === 0 || (((x - y) % 5) + 5) % 5 === 2), 'O');
    const dark = (x, y) => ((x - 16.4) / 9) ** 2 + ((y - 23) / 9.6) ** 2 > 1;
    p.swap('O', 'N', dark).swap('Y', 'O', dark).px('W', [11, 21], [11, 28], [12, 29]);
    // far too cool to mind
    p.rows(9, 20, ['MMMMMMMMMMMMMMMMMMM', 'MKKKKKKMMMMKKKKKKKM'.replace('MMMM', 'MYMM').replace('YMM', 'YYM'), 'MKWWKKKM...MKWWKKKM', '.MKWKKM.....MKWKKM.', '..MMMM.......MMMM..']);
    p.px('K', [15, 28], [16, 29], [17, 29], [18, 29], [19, 29], [20, 28], [21, 27]);
    s.draw(p);
    return wear(s, hat('mid'), 18, 15);
  }],

  ['suit of armour', () => {
    const s = scene(S, S, 'A');
    for (let y = 5, r = 0; y < 36; y += 6, r++) s.band(y, y, 'N').where((x, yy) => yy < y && yy >= y - 5 && (x + (r % 2 ? 5 : 0)) % 10 === 9, 'N');
    // a torch on either side
    const torch = part().rect(2, 14, 4, 19, 'N').outline();
    torch.draw(part().poly([[3, 4], [5, 10], [5, 13], [1, 13], [1, 10]], 'O').poly([[3, 8], [4, 11], [4, 13], [2, 13], [2, 11]], 'Y').outline('R'));
    s.draw(torch.mirror(18));
    const a = part().rrect(9, 26, 27, 40, 3, 'S').outline();
    a.draw(part().ell(6.5, 32, 6, 6.4, 'S').outline()).draw(part().ell(29.5, 32, 6, 6.4, 'S').outline());
    a.shade('S', 'V', { against: 'K' }).px('W', [3, 29], [2, 30], [4, 28], [2, 31], [26, 29], [25, 30], [27, 28], [11, 34], [11, 35]);
    for (const x of [6.5, 29.5]) a.arc(x, 34, 4.4, 3.6, 190, 350, 'K');
    a.heart(18, 30, 7, 'R').px('M', [16, 31], [15, 31], [16, 32], [19, 31], [20, 31]);
    s.draw(a);
    const h = part().rrect(10, 11, 26, 22, 3, 'S').poly([[10, 20], [26, 20], [24, 25], [18, 28], [12, 25]], 'S').outline();
    h.shade('S', 'V', { against: 'K' });
    // two eyes roll up inside the visor
    h.rect(11, 17, 25, 20, 'K').rect(10, 16, 26, 16, 'W').rect(13, 18, 15, 19, 'W').rect(21, 18, 23, 19, 'W').px('K', [14, 18], [22, 18]);
    h.rect(18, 21, 18, 27, 'W').rect(19, 21, 19, 26, 'V').px('K', [13, 23], [15, 23], [14, 25], [16, 25], [21, 23], [23, 23], [22, 25]).px('W', [11, 21], [11, 22]);
    s.draw(h);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['tower of melons', () => {
    const s = scene(S, S, 'C');
    // the stall: striped awning, posts, counter
    s.rect(1, 6, 2, 30, 'N').rect(33, 6, 34, 30, 'N');
    const awn = part().where((x, y) => y <= 6 || (y <= 8 && x % 6 !== 5 && !(y === 8 && (x % 6 === 0 || x % 6 === 4))), 'W');
    awn.swap('W', 'R', (x) => Math.floor(x / 6) % 2 === 0).outline();
    s.draw(awn);
    s.band(31, 31, 'K').band(32, 33, 'A').band(34, 34, 'K').band(35, 35, 'N');
    // peaches on one side, a cut slice on the other
    const crate = part().circ(1.5, 25, 1.9, 'O').circ(5.5, 25, 1.9, 'O').circ(3.5, 22.4, 1.9, 'O').outline().draw(part().rect(0, 27, 6, 31, 'A').outline().rect(0, 29, 6, 29, 'N'));
    crate.px('M', [1, 24], [2, 24], [5, 24], [6, 24], [3, 21], [4, 21], [3, 22]);
    s.draw(crate);
    const melon = (cx, cy, rx, ry) => {
      const l = part().ell(cx, cy, rx, ry, 'D').outline();
      crescent(l, 'D', 'V', cx, cy, rx, ry, 1.1);
      // stripes that follow the curve
      return l.where((x, y) => {
        if (l.get(x, y) !== 'D') return false;
        const half = rx * Math.sqrt(Math.max(0.001, 1 - ((y - cy) / (ry + 0.3)) ** 2));
        return Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - cx) / half))) / Math.PI + 0.5) * 9) % 2 === 1;
      }, 'G');
    };
    const b3 = melon(17, 27, 11, 5.6), b2 = melon(18, 20.4, 9, 5), b1 = melon(17, 14.4, 7, 4.6);
    b3.px('W', [9, 24], [10, 23], [8, 25]); b2.px('W', [11, 18], [12, 17], [10, 19]); b1.px('W', [11, 14], [12, 15]);
    s.draw(b3).draw(b2).draw(b1);
    const slice = part().where((x, y) => y <= 33 && y >= 22 && Math.abs(x - 31) <= (y - 21) * 0.5, 'R').outline();
    slice.where((x, y) => slice.get(x, y) === 'R' && y === 32, 'W').where((x, y) => slice.get(x, y) === 'R' && y === 33, 'D').px('K', [31, 25], [30, 27], [32, 28], [29, 30], [33, 30]);
    s.draw(slice);
    return wear(s, hat('mid', { mood: 'happy' }), 17, 13);
  }],

  ['post box', () => {
    const s = scene(S, S, 'S');
    // wet rooftops with the lamps lit
    s.poly([[0, 17], [4, 12], [8, 17]], 'V').rect(0, 17, 8, 30, 'V').rect(8, 20, 28, 30, 'V').poly([[27, 15], [31, 10], [36, 15]], 'V').rect(27, 15, 35, 30, 'V').rect(6, 11, 7, 15, 'V').rect(33, 8, 34, 14, 'V');
    s.rect(2, 19, 3, 21, 'Y').rect(5, 19, 6, 21, 'Y').rect(2, 24, 3, 26, 'Y').rect(29, 17, 30, 19, 'Y').rect(33, 17, 34, 19, 'Y').rect(33, 22, 34, 24, 'Y');
    s.band(30, 35, 'B').band(30, 30, 'K').ell(5, 33, 4, 1.1, 'C').ell(31, 34, 4, 1.1, 'C');
    for (const [x, y] of [[2, 1], [7, 4], [1, 8], [12, 0], [26, 1], [32, 2], [29, 6], [5, 13], [34, 12], [30, 21], [7, 23], [1, 28], [32, 27], [19, 0], [9, 32], [27, 31]]) s.px('W', [x, y], [x, y + 1], [x - 1, y + 2]);
    const p = part().rect(11, 14, 25, 31, 'R').rect(9, 12, 27, 16, 'R').rect(9, 32, 27, 34, 'K').outline();
    p.rect(10, 17, 26, 17, 'K').edge('R', 'U', 'r', { against: 'K', depth: 2 });
    p.rect(12, 19, 24, 20, 'K').rect(14, 24, 22, 30, 'U').rect(15, 25, 21, 29, 'W').rect(16, 26, 20, 26, 'S').rect(16, 28, 19, 28, 'S').px('M', [12, 22], [12, 23], [12, 24], [10, 16], [11, 16], [12, 16], [12, 25]).rect(11, 33, 13, 33, 'S');
    // a letter still sticking out
    p.draw(part().rows(14, 18, ['WSWWWWWSW', 'WWSWWWSWW', 'WWWSMSWWW', 'WWWWWWWWW']).outline());
    s.draw(p);
    s.px('C', [7, 14], [6, 16], [29, 14], [30, 16], [6, 9], [9, 0], [27, 5]);
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],

  ['washing line', () => {
    const s = scene(S, S, 'C');
    s.circ(6, 3, 3.6, 'Y').px('Y', [6, 7], [1, 3], [11, 3], [2, 0], [10, 0], [2, 6], [10, 6]).cloud(29, 5, 9, 'W').cloud(28, 29, 7, 'W');
    s.where((x, y) => y >= 28 + 3 * Math.sin((x + 4) / 6), 'G').where((x, y) => y >= 30 - 3 * Math.sin((x + 2) / 6), 'D');
    s.px('M', [2, 33], [31, 34], [6, 31], [33, 31], [27, 33]).px('Y', [4, 34], [29, 32], [34, 33], [1, 30]);
    s.band(8, 8, 'K');
    const sock = part().rect(1, 9, 4, 23, 'W').rect(1, 22, 7, 25, 'W').px('W', [8, 23], [8, 24]).outline();
    sock.where((x, y) => sock.get(x, y) === 'W' && y < 22 && y % 4 < 2, 'R').rect(7, 23, 8, 25, 'R').px('K', [7, 26], [8, 25], [7, 22], [8, 22]).px('R', [1, 25], [1, 24], [2, 25], [1, 23]);
    const shirt = part().rect(29, 9, 38, 24, 'M').poly([[29, 9], [26, 14], [28, 16], [30, 14]], 'M').outline();
    shirt.px('W', [31, 14], [34, 14], [31, 19], [34, 19], [32, 16], [35, 16], [32, 22], [35, 22]).px('K', [29, 15], [29, 16]);
    s.draw(sock).draw(shirt);
    const basket = part().rrect(10, 27, 23, 31, 2, 'W').rect(9, 30, 24, 34, 'A').outline();
    basket.where((x, y) => basket.get(x, y) === 'A' && y > 30 && (x + (y % 2) * 2) % 4 === 0, 'N').rows(14, 28, ['.BBBB', 'BBBBB']);
    s.draw(basket);
    wear(s, hat('mid', { mood: 'happy' }), 16, 22);
    for (const x of [2, 9, 23, 31]) s.draw(part().rect(x, 5, x, 9, 'A').outline().px('N', [x, 7]));
    return s;
  }],

  ['hat box', () => {
    const s = scene(S, S, 'O');
    for (const [x, y] of [[2, 3], [16, 0], [33, 5], [1, 12], [34, 14], [0, 22], [33, 22]]) s.twinkle(x, y, 'Y');
    s.band(30, 30, 'K').band(31, 35, 'N').band(31, 33, 'A');
    const cx = 16, rx = 13;
    const box = part().ell(cx, 19, rx, 3, 'V').outline();
    s.draw(box);
    // tissue behind, hat, tissue in front
    s.draw(part().poly([[5, 19], [2, 14], [7, 15], [9, 11], [12, 19]], 'M').poly([[27, 19], [30, 13], [26, 14], [23, 11], [20, 19]], 'M').outline());
    wear(s, hat('big'), cx, 20);
    const front = part().rect(cx - rx, 19, cx + rx, 30, 'W').ell(cx, 31, rx + 0.4, 3.4, 'W').outline();
    front.where((x, y) => front.get(x, y) === 'W' && Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - cx) / (rx + 0.6)))) / Math.PI + 0.5) * 11) % 2 === 0, 'B');
    front.where((x, y) => y < 22 && front.get(x, y) !== null, 'R').rect(cx - rx, 22, cx + rx, 22, 'K').rect(cx - rx - 1, 19, cx - rx - 1, 22, 'K').rect(cx + rx + 1, 19, cx + rx + 1, 22, 'K');
    const paper = part().poly([[4, 20], [3, 16], [6, 17], [8, 15], [11, 18], [14, 16], [17, 18], [20, 15], [23, 18], [26, 15], [29, 17], [28, 20]], 'M').outline();
    paper.px('W', [5, 18], [6, 18], [8, 17], [9, 18], [13, 18], [14, 17], [19, 17], [20, 17], [25, 17], [26, 17], [27, 18]);
    s.draw(paper).draw(front);
    // the lid, leaning on the box
    const lid = rell(part(), 30.5, 27.4, 4.6, 7.4, 14, 'R').outline(), top = rell(part(), 30.2, 27, 3.1, 5.8, 14, 'W');
    top.where((x, y) => top.get(x, y) === 'W' && Math.floor((x - (27 - y) * 0.25 + 1) / 2) % 2 === 0, 'B');
    lid.draw(top).px('M', [28, 21], [27, 22], [27, 23]);
    s.draw(lid);
    return s;
  }],

  ['sandcastle', () => {
    const s = scene(S, S, 'M');
    s.circ(30, 15, 5, 'Y').cloud(5, 6, 8, 'W').cloud(32, 4, 7, 'W');
    s.band(17, 22, 'B').px('Y', [29, 18], [30, 18], [31, 18], [30, 20], [31, 20], [32, 20]).px('C', [1, 19], [2, 19], [3, 19], [12, 21], [34, 21]).band(23, 35, 'Y').band(23, 23, 'W');
    s.px('O', [0, 26], [1, 26], [35, 25], [12, 35], [13, 35], [24, 35], [25, 35], [35, 30], [34, 35]);
    // the flag flies from the little tower
    s.draw(part().rect(1, 10, 6, 14, 'R').outline().px('M', [3, 11], [2, 12], [3, 12], [4, 12], [3, 13]).rect(7, 9, 7, 21, 'K').px('Y', [7, 8], [8, 8], [7, 7], [8, 7]));
    const c = part().rect(2, 22, 9, 33, 'A').rect(2, 20, 3, 21, 'A').rect(5, 20, 6, 21, 'A').rect(8, 20, 9, 21, 'A').outline().shade('A', 'N', { against: 'K' });
    c.rect(4, 26, 6, 29, 'K').px('A', [4, 26], [6, 26]).px('M', [2, 24], [4, 24], [6, 24]);
    const keep = part().rect(11, 13, 25, 33, 'A').rect(9, 32, 27, 33, 'A').outline().shade('A', 'N', { against: 'K' });
    // the door, two windows and a row of shells
    keep.rect(15, 27, 21, 33, 'K').rect(16, 26, 20, 26, 'K').rect(16, 28, 20, 33, 'N').rect(17, 27, 19, 27, 'N').rect(18, 27, 18, 33, 'K').px('Y', [17, 31], [19, 31]);
    for (const x of [13, 21]) keep.rect(x, 18, x + 2, 21, 'K').px('A', [x, 18], [x + 2, 18]);
    for (const x of [12, 16, 20, 24]) keep.px('M', [x, 23], [x - 1, 24], [x, 24], [x + 1, 24]).px('W', [x, 23]);
    keep.swap('M', 'N', (x) => x > 25);
    s.draw(c).draw(keep);
    // bucket, with the spade left in it
    const spade = part();
    spade.rows(28, 16, ['.CCC.', 'C...C', 'CCCCC', '..C..', '..C..', '..C..', '..C..', '..C..', '..C..', '..C..']).outline().px('W', [29, 16], [28, 17]);
    const bucket = part().poly([[26, 26], [34, 26], [33, 33], [27, 33]], 'R').outline().rect(25, 25, 35, 26, 'K').rect(26, 25, 34, 26, 'W').rect(26, 27, 34, 27, 'K').px('M', [27, 28], [27, 29], [27, 30], [28, 31]);
    bucket.rows(29, 29, ['.Y.Y.', 'YYYYY', '.YYY.', '..Y..']);
    s.draw(spade).draw(bucket);
    return wear(s, hat('mid'), 18, 15);
  }],

  ['boat trip', () => {
    const s = scene(S, S, 'B');
    // the far bank, with reeds
    s.band(0, 6, 'Y').where((x, y) => y >= 6 + Math.round(Math.sin(x / 2.3)) && y <= 10, 'D').band(10, 10, 'V');
    for (const [x, y] of [[1, 1], [4, 3], [33, 0], [35, 4]]) s.rect(x, y + 2, x, 9, 'D').rect(x, y, x, y + 3, 'N');
    s.px('C', [1, 13], [2, 13], [3, 13], [32, 14], [33, 14], [34, 14], [0, 17], [1, 17]);
    // ripples spread from the brim
    s.ell(18, 21, 17.5, 4.4, 'C').ell(18, 20.6, 16.4, 3.4, 'B');
    const h = hat('big', { mood: 'happy' });
    wear(s, h, 18, 21);
    s.rect(4, 20, 32, 21, 'B').rect(6, 20, 30, 20, 'W').px('W', [4, 19], [5, 19], [31, 19], [32, 19]).rect(9, 21, 27, 21, 'C');
    // its reflection, broken by the water
    s.rect(10, 23, 26, 23, 'D').rect(12, 27, 23, 27, 'D').rect(11, 25, 25, 25, 'G').rect(14, 29, 21, 29, 'D').rect(15, 31, 19, 31, 'V');
    const lily = (cx, cy, rx, ry) => part().ell(cx, cy, rx, ry, 'G').outline('V').shade('G', 'D', { against: 'V' });
    s.draw(lily(30, 31, 5, 2.6).px('B', [27, 33], [28, 32], [29, 31]));
    s.draw(part().rows(28, 26, ['...M...', '.M.M.M.', '.MMMMM.', 'RMWYWMR', '.RYYYR.']).outline());
    // a duckling keeps up
    const duck = part().circ(6, 25.6, 2.7, 'Y').ell(5, 30, 4, 2.6, 'Y').px('Y', [0, 28], [1, 28]).outline();
    duck.shade('Y', 'O', { against: 'K' }).px('K', [7, 25]).rect(9, 26, 10, 26, 'O').px('K', [9, 25], [10, 25], [11, 26], [10, 27], [9, 27]).px('O', [4, 30], [5, 31], [6, 30]);
    duck.where((x, y) => y > 32, '.');
    s.draw(duck).rect(0, 32, 10, 32, 'W').rect(1, 33, 9, 33, 'C');
    return s;
  }],

  ['front door hook', () => {
    const s = scene(S, S, 'P');
    for (const [x, y] of [[2, 14], [31, 14], [1, 20], [3, 27], [29, 27]]) s.px('M', [x, y - 1], [x - 1, y], [x + 1, y]).px('W', [x, y]);
    s.band(30, 30, 'K').band(31, 31, 'W').band(32, 35, 'A').rect(0, 34, 4, 34, 'N').rect(27, 34, 30, 34, 'N');
    // the rack
    s.draw(part().rect(0, 5, 35, 8, 'N').outline().rect(0, 5, 35, 5, 'A'));
    s.draw(part().px('Y', [2, 7], [2, 8], [2, 9], [2, 10], [3, 11], [4, 11], [5, 10]).outline());
    // the umbrella
    const um = part().rect(32, 10, 32, 17, 'R').px('R', [31, 9], [30, 9], [29, 10], [29, 11]).outline();
    um.draw(part().poly([[30, 17], [34, 17], [33, 30], [31, 30]], 'B').rect(32, 31, 32, 32, 'B').outline()).px('K', [32, 18], [32, 19], [32, 20], [32, 21], [32, 22], [32, 26], [32, 27], [32, 28]).rect(30, 24, 33, 24, 'W').px('W', [30, 18], [30, 19], [30, 20]);
    s.draw(um);
    // the raincoat, with nobody in it
    const coat = part(), cx = 15;
    coat.draw(part().poly([[9, 15], [5, 20], [3, 27], [7, 28], [11, 20]], 'Y').outline().shade('Y', 'O', { against: 'K' }).shift(-1, 0)).draw(part().poly([[23, 15], [27, 20], [29, 27], [25, 28], [21, 20]], 'Y').outline().shade('Y', 'O', { against: 'K' }).shift(-1, 0));
    const front = part().poly([[10, 13], [22, 13], [24, 19], [25, 29], [7, 29], [8, 19]], 'Y').outline().shade('Y', 'O', { against: 'K' });
    front.rect(16, 15, 16, 29, 'O').px('K', [18, 18], [18, 22], [18, 26]).rect(9, 23, 13, 23, 'K').rect(20, 23, 23, 23, 'K').rect(9, 24, 13, 26, 'O').rect(20, 24, 23, 26, 'O').px('W', [10, 17], [10, 18], [9, 19]);
    s.draw(coat).draw(front.shift(-1, 0));
    // wellies
    const boots = part().rect(10, 28, 13, 34, 'R').rect(7, 32, 13, 34, 'R').outline();
    boots.rect(10, 28, 13, 28, 'W').rect(7, 34, 13, 34, 'N').px('M', [10, 30], [10, 31], [8, 32]);
    s.draw(boots.mirror(cx));
    return wear(s, hat('mid'), cx, 14);
  }],

  ['the best head of all', () => {
    const cx = 18, s = scene(S, S, 'Y');
    // sunshine
    s.where((x, y) => (Math.floor(((Math.atan2(y - 20, x - 18) / Math.PI + 1) * 9) + 0.5)) % 2 === 0, 'W');
    // the back of the bob
    const hair = part().rrect(4, 9, 32, 21, 5, 'R').circ(5.6, 20.6, 3, 'R').circ(30.4, 20.6, 3, 'R').circ(8.4, 23.6, 3, 'R').circ(27.6, 23.6, 3, 'R').outline().rect(5, 27, 31, 28, 'K');
    hair.swap('R', 'U', (x, y) => (x > 9 && y >= 25) || (x > 26 && x + y * 0.8 > 49) || (x >= 32 && y > 11));
    hair.px('M', [6, 12], [5, 13], [5, 14], [7, 11]).px('U', [6, 18], [6, 19], [7, 20], [30, 17], [30, 18], [4, 23], [5, 23], [6, 22], [7, 26], [8, 26], [9, 25]);
    // two arms wrapped right round, a hand squeezing each opposite shoulder
    const body = part().rows(4, 27, [
      '....KKKKKGGGGGG',
      '..KKGGGGGKDDDDD',
      '.KGGGGGGGGKKDDD',
      '.KKKGGGGGGGGKKG',
      '.KGGGGGGGGGGGGK',
      '.KKKGGGGGGGGGGG',
      '.KGGGGGGGGGGGGG',
      '..KKKDDGGGGGGGG',
      '.KGGGKKKDDGGGGG']).mirror(cx);
    body.px('K', [19, 32], [20, 32], [21, 33], [22, 33], [23, 34], [24, 34], [25, 35], [26, 35]).px('D', [19, 31], [20, 31], [21, 32], [22, 32], [23, 33], [24, 33], [29, 33], [28, 33], [30, 31], [30, 29], [30, 33]);
    const face = part().ell(cx, 19, 11, 8.2, 'G').outline();
    crescent(face, 'G', 'D', cx, 19, 11, 8.2, 1);
    // the fringe
    face.where((x, y) => face.get(x, y) !== null && y <= (Math.abs(x - cx) > 8 ? 15 : 14), 'R').px('R', [17, 15], [18, 15], [19, 15], [18, 16]);
    // round pink glasses
    const lens = ['..MMMMM..', '.MWWWWWM.', 'MWWKKKWWM', 'MWKWWKKWM', 'MWKWWKKWM', 'MWKKKKKWM', 'MWKKKWKWM', '.MWKKKWM.', '..MMMMM..'];
    face.rows(8, 14, lens).rows(20, 14, lens).rect(17, 17, 19, 17, 'M');
    face.px('D', [17, 20], [19, 20]).rows(14, 22, ['.K.....K.', '.KKKKKKK.', '.KRRRRRK.', '..KMMMK..', '...KKK...']).rect(9, 23, 11, 24, 'O').rect(25, 23, 27, 24, 'O');
    s.draw(hair).draw(body).draw(face);
    for (const [x, y] of [[1, 2], [30, 2], [0, 27], [31, 27]]) s.draw(part().rows(x, y, ['RR.RR', 'RMRRR', 'RRRRR', '.RRR.', '..R..']).outline());
    return wear(s, hat('mid', { mood: 'happy' }), cx, 13);
  }],
];
