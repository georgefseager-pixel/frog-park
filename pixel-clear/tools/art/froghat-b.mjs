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
    const inside = part().ell(18, 32, 14, 7, 'W');
    const pine = (x) => inside.poly([[x, 19], [x + 2, 23], [x - 2, 23]], 'D').poly([[x, 22], [x + 3, 26], [x - 3, 26]], 'D').px('N', [x, 27]).px('W', [x, 18], [x - 1, 20], [x - 1, 23], [x - 2, 24]);
    pine(10); pine(26);
    const house = part().rect(15, 20, 21, 27, 'A').poly([[13, 20], [18, 15], [23, 20]], 'R').rect(21, 15, 21, 17, 'N').outline();
    house.rect(16, 22, 17, 24, 'Y').rect(19, 23, 20, 27, 'N').px('W', [18, 15], [17, 16], [16, 17], [15, 18], [14, 19], [13, 20], [14, 20], [17, 17], [16, 18], [15, 19], [21, 15]);
    inside.draw(house);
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
    // a little boat far out
    s.rows(29, 10, ['..W..', '.WW..', '.WWM.', 'WWWMM', '..K..', 'RRRRR', '.RRR.']);
    s.ell(20, 34, 11, 1.4, 'N').px('N', [30, 28], [33, 34], [9, 27], [1, 26]);
    const ball = part().circ(4.5, 30.5, 4, 'W').outline();
    ball.swap('W', 'R', (x, y) => x - 4.5 < -0.6 * (y - 30.5) - 1).swap('W', 'B', (x, y) => x - 4.5 > -0.6 * (y - 30.5) + 2).px('W', [2, 28], [3, 27]);
    s.draw(ball);
    s.draw(part().star(31, 31, 3.6, 'M', 0.5).outline().px('R', [31, 31], [31, 33], [33, 30], [29, 30], [32, 32]));
    // the leaves, squashed flat by the hat
    const leaves = part();
    for (const pts of [[[13, 14], [3, 12], [11, 17]], [[13, 15], [1, 18], [11, 20]], [[13, 18], [4, 23], [13, 22]]]) {
      const l = part().poly(pts, 'D').outline();
      leaves.draw(l);
    }
    leaves.px('G', [5, 13], [6, 13], [7, 13], [5, 18], [6, 18], [7, 17], [8, 17], [6, 21], [7, 21], [8, 20]).mirror(18);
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
    // a torch on the wall
    const torch = part().rect(2, 14, 4, 19, 'N').outline();
    s.circ(3, 9, 4.6, 'Y').draw(torch).draw(part().poly([[3, 4], [6, 10], [5, 13], [1, 13], [0, 10]], 'O').poly([[3, 8], [4, 11], [4, 13], [2, 13], [2, 11]], 'Y').outline('R'));
    // the halberd
    const pike = part().rect(32, 8, 32, 35, 'N').outline().draw(part().poly([[32, 0], [33, 4], [32, 7]], 'S').poly([[32, 5], [28, 3], [28, 11], [32, 10]], 'S').rect(33, 7, 35, 8, 'S').outline());
    pike.shade('S', 'V', { against: 'K' }).px('W', [29, 5], [29, 6], [29, 7], [32, 2]);
    s.draw(pike);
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
    awn.swap('W', 'R', (x) => Math.floor(x / 6) % 2 === 0).outline().where((x, y) => awn.get(x, y) !== null && y === 6 && awn.get(x, y) === 'R', 'U');
    s.draw(awn);
    s.band(30, 30, 'K').band(31, 32, 'A').band(33, 33, 'K').band(34, 35, 'N');
    // oranges on one side, a cut slice on the other
    const crate = part().circ(2, 24, 1.8, 'O').circ(6, 24, 1.8, 'O').circ(4, 22, 1.8, 'O').outline().draw(part().rect(0, 26, 7, 30, 'A').outline().rect(0, 28, 7, 28, 'N'));
    crate.px('Y', [1, 23], [5, 23], [3, 21], [4, 21]);
    s.draw(crate);
    const melon = (cx, cy, rx, ry) => {
      const l = part().ell(cx, cy, rx, ry, 'D').outline();
      l.where((x, y) => {
        if (l.get(x, y) !== 'D') return false;
        const half = rx * Math.sqrt(Math.max(0.001, 1 - ((y - cy) / ry) ** 2)), a = Math.asin(Math.max(-1, Math.min(1, (x + (y % 2 ? 0.4 : -0.4) - cx) / half))) / Math.PI + 0.5;
        return Math.floor(a * 9) % 2 === 1;
      }, 'G');
      return l;
    };
    const b3 = melon(18, 27.5, 11.5, 5.6), b2 = melon(18, 21, 9.6, 5), b1 = melon(18, 14.5, 8, 5);
    b3.px('W', [9, 25], [10, 24]); b2.px('W', [10, 20], [11, 19]); b1.px('W', [11, 15], [11, 16]);
    s.draw(b3).draw(b2).draw(b1);
    const slice = part().where((x, y) => y <= 31 && y >= 22 && Math.abs(x - 31) <= (y - 21) * 0.55, 'R').outline();
    slice.rect(26, 30, 36, 30, 'W').rect(26, 31, 36, 31, 'D').px('K', [31, 25], [30, 27], [32, 28], [29, 29], [33, 29]);
    s.draw(slice);
    return wear(s, hat('mid', { mood: 'happy' }), 18, 13);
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
    p.rect(12, 19, 24, 20, 'K').rect(14, 23, 22, 30, 'U').rect(15, 24, 21, 29, 'W').rect(16, 25, 20, 25, 'S').rect(16, 27, 20, 27, 'S').rect(16, 29, 18, 29, 'S').px('M', [12, 22], [12, 23], [12, 24], [10, 16], [11, 16], [12, 16], [12, 25]).rect(11, 33, 13, 33, 'S');
    // a letter still sticking out
    s.draw(p);
    s.px('C', [7, 14], [6, 16], [29, 14], [30, 16], [6, 9], [9, 0], [27, 5]);
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],

  ['washing line', () => {
    const s = scene(S, S, 'C');
    s.circ(3, 3, 5, 'Y').cloud(30, 32, 6, 'W');
    s.cloud(17, 25, 9, 'W');
    s.where((x, y) => y >= 27 + 3 * Math.sin((x + 4) / 6), 'G').where((x, y) => y >= 30 - 3 * Math.sin((x + 2) / 6), 'D');
    s.px('M', [2, 33], [31, 34], [6, 31], [33, 31]).px('Y', [4, 34], [28, 33], [34, 33]);
    s.band(6, 6, 'K');
    const sock = part().rect(1, 7, 4, 21, 'W').rect(1, 20, 7, 23, 'W').px('W', [8, 21], [8, 22]).outline();
    sock.where((x, y) => sock.get(x, y) === 'W' && y < 20 && y % 4 < 2, 'R').rect(7, 21, 8, 23, 'R').px('K', [7, 24], [8, 23]).px('R', [1, 23], [1, 22], [2, 23]);
    const shirt = part().rect(29, 7, 38, 22, 'M').poly([[29, 7], [26, 12], [28, 14], [30, 12]], 'M').outline();
    shirt.px('W', [31, 12], [34, 12], [31, 17], [34, 17], [32, 14], [35, 14], [32, 20], [35, 20]);
    s.draw(sock).draw(shirt);
    const basket = part().rrect(10, 26, 23, 30, 2, 'W').rect(9, 29, 24, 34, 'A').outline();
    basket.where((x, y) => basket.get(x, y) === 'A' && (x + y) % 2 === 0 && y > 30, 'N').px('B', [15, 27], [16, 27], [17, 27], [16, 28], [17, 28], [18, 28]);
    s.draw(basket);
    wear(s, hat('mid', { mood: 'happy' }), 16, 20);
    for (const x of [2, 9, 23, 31]) s.draw(part().rect(x, 4, x, 8, 'A').outline().px('N', [x, 6]));
    return s;
  }],
];
