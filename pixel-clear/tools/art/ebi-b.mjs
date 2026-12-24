// Ebi: Tiny outings, second half. 44 x 44. A pale yellow crumbed prawn for whom
// a trip to the letterbox is a grand adventure: the bus, the shop, the park and,
// best of all, home again. Every Ebi comes from corner-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';

const S = 44;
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

// Keeps only the part of a layer inside a box.
const clip = (l, x0, y0, x1, y1) => l.where((x, y) => x < x0 || x > x1 || y < y0 || y > y1, '.');

// A rose seen from the front, 5 x 5: `c` petals with a darker curl.
const rose = (l, x, y, c, lo) => l.rows(x, y, [`.${c}${c}${c}.`, `${c}${c}${lo}${c}${c}`, `${c}${lo}${c}${lo}${c}`, `${c}${c}${lo}${lo}${lo}`, `.${c}${c}${lo}.`]);

// A maple leaf, stalk downwards, `k` times the size of a 17 x 15 one.
const HALF = [[0, -9], [2, -5], [5, -7], [4.6, -3], [8.5, -3.4], [7, 0], [8, 3], [4, 3], [4.4, 5.6], [1, 5]];
const maple = (cx, cy, k, deg, c, lo, vein) => {
  const a = (deg * Math.PI) / 180, at = (x, y) => [cx + k * (x * Math.cos(a) - y * Math.sin(a)), cy + k * (x * Math.sin(a) + y * Math.cos(a))];
  const l = part().poly([...HALF, ...HALF.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => at(x, y)), c).outline();
  l.shade(c, lo, { against: 'K' });
  for (const [x, y] of [[0, -6], [5, -1.4], [-5, -1.4]]) l.line(...at(0, 3.5), ...at(x, y), vein);
  return l.line(...at(0, 4), ...at(0, 10), vein);
};

export const pictures = [
  ['garden gate', () => {
    const s = scene(S, S, 'C');
    s.cloud(9, 6, 11, 'W').cloud(38, 9, 12, 'W').rect(15, 14, 22, 15, 'W').rect(17, 13, 20, 13, 'W').rect(24, 10, 28, 10, 'W');
    // the garden beyond, then the hedge on both sides
    s.ell(22, 26, 18, 9, 'G').band(26, 43, 'G').ell(16, 21, 4, 4, 'D').ell(28, 22, 5, 4, 'D');
    const hedge = part().rrect(-4, 17, 7, 38, 3, 'D').rrect(36, 17, 47, 38, 3, 'D').outline();
    hedge.px('G', [1, 20], [2, 20], [1, 21], [3, 26], [4, 26], [1, 31], [2, 31], [3, 35], [38, 20], [39, 20], [38, 21], [41, 25], [42, 25], [40, 31], [41, 31], [39, 35]);
    s.draw(hedge);
    s.poly([[12, 37], [31, 37], [37, 44], [6, 44]], 'A').line(11, 37, 5, 43, 'N').line(32, 37, 38, 43, 'N');
    s.rect(14, 40, 17, 40, 'N').rect(23, 39, 26, 39, 'N').rect(27, 42, 31, 42, 'N').rect(10, 43, 13, 43, 'N').rect(19, 42, 21, 42, 'N');
    // the gate: seven boards with a dipping top
    const gate = part();
    for (let i = 0; i < 6; i++) { const x = 10 + i * 4, d = [0, 2, 3, 3, 2, 0][i]; gate.rect(x, 18 + d, x + 3, 36, 'A').px('.', [x, 18 + d], [x + 3, 18 + d]); }
    gate.outline();
    for (let i = 1; i < 6; i++) gate.rect(9 + i * 4, 21, 9 + i * 4, 36, 'N');
    gate.rect(10, 24, 33, 26, 'N').rect(10, 32, 33, 34, 'N').rect(10, 24, 33, 24, 'A').rect(10, 32, 33, 32, 'A').rect(10, 27, 33, 27, 'K').rect(10, 35, 33, 35, 'K').rect(10, 23, 33, 23, 'K').rect(10, 31, 33, 31, 'K').rect(33, 20, 33, 22, 'N').rect(33, 28, 33, 30, 'N');
    gate.rect(27, 26, 32, 31, 'K').rect(28, 27, 31, 30, 'Y').rect(29, 28, 30, 29, 'K').px('K', [28, 27], [31, 27]);
    s.draw(gate);
    // posts and the arch
    const arch = part().where((x, y) => { const r = Math.hypot(x - 21.5, (y - 17) * 1.05); return y <= 17 && r <= 16 && r >= 13; }, 'N').rect(6, 17, 8, 37, 'N').rect(35, 17, 37, 37, 'N').outline();
    arch.rect(6, 17, 6, 36, 'A').rect(35, 17, 35, 36, 'A');
    s.draw(arch);
    const leaves = part();
    for (const [x, y, r] of [[6, 16, 3], [8, 10, 3.4], [13, 5, 3.4], [19, 3, 2.6], [25, 3, 2.6], [31, 5, 3.4], [35, 10, 3.4], [37, 16, 3], [5, 22, 2.2], [38, 23, 2.2]]) leaves.circ(x, y, r, 'G');
    leaves.outline().shade('G');
    s.draw(leaves);
    for (const [x, y, c] of [[3, 13, 'R'], [7, 6, 'M'], [13, 2, 'R'], [20, 1, 'M'], [27, 2, 'R'], [33, 7, 'M'], [36, 14, 'R'], [3, 21, 'M'], [36, 22, 'M']]) rose(s, x, y, c, c === 'R' ? 'U' : 'R');
    return s;
  }],

  ['ebi on the bus', () => {
    const s = scene(S, S, 'M');
    // rooftops going by, a hedge and the road
    s.rect(0, 9, 1, 14, 'W').rect(42, 5, 43, 9, 'W').rect(6, 0, 14, 0, 'W').rect(26, 0, 37, 0, 'W').rect(28, 1, 34, 1, 'W');
    s.band(30, 36, 'G').band(37, 43, 'S').band(37, 37, 'W').rect(3, 42, 9, 42, 'W').rect(18, 42, 25, 42, 'W').rect(35, 42, 41, 42, 'W');
    const bus = part().rrect(2, 3, 41, 36, 4, 'B').outline();
    bus.shade('B', 'V', { depth: 2 }).rect(5, 3, 38, 3, 'C').rect(3, 6, 3, 9, 'C');
    bus.rect(2, 29, 41, 30, 'W').rect(41, 29, 41, 30, 'S').rect(2, 31, 41, 31, 'V');
    // the big window, with the seat inside
    bus.rrect(5, 6, 28, 27, 2, 'K').rrect(6, 7, 27, 26, 2, 'C');
    const seat = part().rrect(8, 11, 25, 30, 3, 'P').outline();
    for (let y = 12, r = 0; y < 27; y += 3, r++) for (let x = 9 + (r % 2) * 2; x < 25; x += 4) seat.px('Y', [x, y]).px('O', [x + 1, y + 1]);
    seat.shade('P', 'U', { sides: 'r' });
    clip(seat, 6, 7, 27, 26);
    bus.draw(seat);
    const e = part().draw(mid('ebi'), 10, 9); clip(e, 6, 7, 27, 26); bus.draw(e);
    bus.px('W', [7, 9], [8, 8], [7, 10], [26, 8], [25, 9]);
    // the driver's window and the door
    bus.rrect(31, 6, 40, 17, 1, 'K').rrect(32, 7, 40, 16, 1, 'C').rect(40, 7, 40, 16, 'K').px('W', [33, 11], [34, 10], [35, 9], [36, 8], [33, 12], [34, 11]);
    bus.rect(38, 23, 41, 26, 'Y').rect(37, 23, 37, 26, 'K').rect(38, 22, 41, 22, 'K').rect(38, 27, 41, 27, 'K').rect(38, 26, 41, 26, 'O');
    bus.rect(2, 24, 3, 26, 'R');
    s.draw(bus);
    for (const x of [11, 32]) {
      const w = part().circ(x, 36, 4.4, 'V').outline(); w.circ(x, 36, 2, 'S').px('W', [x - 1, 35], [x, 35], [x - 1, 36]); s.draw(w);
    }
    return s;
  }],

  ['stamp album', () => {
    const s = scene(S, S, 'N');
    for (const y of [6, 15, 24, 33, 42]) s.band(y, y, 'K');
    const al = part().rrect(1, 3, 42, 40, 2, 'R').outline(); al.shade('R', 'U');
    al.rect(3, 4, 20, 38, 'V').rect(23, 4, 40, 38, 'V').rect(21, 4, 22, 38, 'K');
    for (const x of [3, 23]) al.rect(x, 4, x + 17, 4, 'B').rect(x, 4, x, 38, 'B');
    s.draw(al);
    // a stamp: white with a nibbled edge, and a picture inside
    const stamp = (x, y, w, h, bg, art) => {
      const l = part().rect(x, y, x + w - 1, y + h - 1, 'W').rect(x + 1, y + 1, x + w - 2, y + h - 2, bg);
      for (let i = 0; i < w; i += 2) l.px('.', [x + i, y], [x + i, y + h - 1]);
      for (let i = 0; i < h; i += 2) l.px('.', [x, y + i], [x + w - 1, y + i]);
      return l.rows(x + 1, y + 1, art);
    };
    // a sailing boat, a flower, a heart, a fish, a mushroom, a mountain, a star
    s.draw(stamp(4, 5, 17, 13, 'C', ['...............', '..YY...W.......', '..YY...WR......', '.......WRR.....', '......WWRRR....', '.....WWWRRRR...', '....WWWWRRRRR..', '.......N.......', '...NNNNNNNNN...', 'BBBBNNNNNNNBBBB', 'BBBBBBBBBBBBBBB']));
    s.draw(stamp(4, 19, 7, 9, 'D', ['.M.M.', 'MMMMM', '.MYM.', 'MMMMM', '.MGM.', '..GG.', '..G..']));
    s.draw(stamp(13, 19, 7, 9, 'M', ['.....', '.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..', '.....']));
    s.draw(stamp(4, 29, 7, 9, 'G', ['.....', '.RRR.', 'RWRRR', 'RRRWR', '..W..', '..W..', '.....']));
    s.draw(stamp(13, 29, 7, 9, 'Y', ['.....', '..O..', '.OOO.', 'OKOOO', '.OOO.', 'OOOOO', 'O...O']));
    s.draw(stamp(24, 5, 17, 13, 'O', ['...............', '.YY............', 'YYYY....W......', 'YYYY...WWW.....', '.YY...WWWWW....', '.....VVWVWVV...', '...VVVVVVVVVV..', '..VVVVVVVVVVVV.', '.VVVVVVVVVVVVVV', 'GGGGGGGGGGGGGGG', 'GGGGGGGGGGGGGGG']));
    s.draw(stamp(24, 29, 7, 9, 'R', ['.....', '..W..', '.WWW.', 'WWWWW', '.WWW.', '..W..', '.....']));
    // the tweezers, holding the newest one: a tiny leaf
    const back = part().line(32, 24, 42, 34, 'S', 1.6).outline();
    s.draw(back);
    s.draw(part().rect(24, 18, 32, 28, 'K')).draw(stamp(25, 19, 7, 9, 'C', ['...GG', '..GGG', '.GGGG', '.GGG.', '.GG..', 'N....', '.....']));
    const front = part().line(30, 26, 40, 40, 'S', 1.6).poly([[38, 36], [43, 34], [43, 43], [40, 42]], 'S').outline();
    front.line(31, 26, 39, 37, 'W');
    s.draw(front);
    return s;
  }],

  ['weather vane', () => {
    const s = scene(S, S, 'B');
    // the wind: long ribbons that curl over at the end
    const gust = (x0, x1, y, c) => s.line(x0, y, x1, y, c).px(c, [x1 + 1, y - 1], [x1 + 2, y - 2], [x1 + 2, y - 3], [x1 + 1, y - 4], [x1, y - 4], [x1 - 1, y - 3]);
    s.cloud(18, 5, 12, 'W').cloud(41, 5, 10, 'W').rect(37, 5, 43, 5, 'S');
    gust(0, 6, 31, 'C'); gust(33, 39, 13, 'C'); s.line(36, 16, 43, 16, 'C').line(0, 34, 9, 34, 'C').line(34, 32, 43, 32, 'C').line(37, 35, 43, 35, 'C');
    // the roof
    const roof = part().poly([[21.5, 33], [48, 46], [-5, 46]], 'R').outline();
    for (let y = 36, r = 0; y < 44; y += 3, r++) for (let x = 0; x < 44; x++) if (roof.get(x, y) === 'R') { roof.set(x, y, 'U'); if ((x + r * 2) % 4 === 0) roof.px('U', [x, y - 1]); }
    s.draw(roof);
    const pole = part().rect(21, 23, 22, 34, 'S').rect(12, 28, 31, 28, 'S').circ(11, 28, 1.6, 'Y').circ(32, 28, 1.6, 'Y').rrect(19, 33, 24, 37, 1, 'N').circ(21.5, 24.5, 1.6, 'Y').outline();
    pole.rect(22, 26, 22, 32, 'V').px('O', [12, 29], [33, 29], [22, 25]).rect(20, 33, 21, 33, 'Y');
    s.draw(pole);
    // the cockerel, in one piece with his arrow
    const c = part();
    c.rect(4, 21, 38, 22, 'S').poly([[38, 18], [42, 21.5], [38, 25]], 'S').poly([[1, 18], [5, 18], [7, 21], [7, 22], [5, 25], [1, 25], [3, 21.5]], 'S');
    c.rect(18, 18, 19, 20, 'O').rect(23, 18, 24, 20, 'O');
    c.ell(20, 13, 8.5, 6, 'Y').poly([[23, 14], [26, 3], [31, 3], [32, 7], [28, 15]], 'Y').circ(28.5, 5.5, 3.2, 'Y');
    c.ell(9, 9, 5, 7, 'D').ell(12.5, 7, 4, 5.5, 'G').rect(9, 9, 14, 15, 'G');
    c.poly([[32, 5], [35, 6.5], [32, 8]], 'O').rect(26, 1, 31, 2, 'R').px('R', [25, 2], [26, 0], [28, 0], [30, 0]).px('.', [27, 1], [29, 1]).rect(30, 9, 31, 11, 'R');
    c.outline();
    c.shade('Y', 'O', { depth: 2, sides: 'b' }).edge('S', 'V', 'b', { against: 'K' });
    c.rect(29, 5, 29, 6, 'K').px('W', [27, 3], [26, 4]).rect(18, 7, 22, 7, '.').rect(18, 7, 22, 7, 'K').rect(18, 6, 22, 6, '.');
    // tail feathers and a folded wing
    c.curve([13, 14], [11, 4], [5, 3], 'K').curve([12, 15], [8, 8], [4, 8], 'K').rows(16, 11, ['OOOOOO..', '.OYYYYO.', '..OYYYO.', '...OOO..']);
    s.draw(c);
    return s;
  }],

  ['ebi and the big hill', () => {
    const s = scene(S, S, 'A');
    s.circ(36.5, 7.5, 5.4, 'O').circ(36.5, 7.5, 4, 'Y').cloud(7, 12, 13, 'W').cloud(41, 19, 9, 'W').cloud(14, 5, 9, 'W');
    s.ell(1, 38, 13, 12, 'D').ell(44, 38, 11, 12, 'D');
    const hill = part().where((x, y) => y >= 10 + 28 * (Math.abs(x - 21.5) / 23) ** 1.9, 'G').outline();
    hill.shade('G', 'D', { depth: 3, sides: 'r' });
    // the path, winding up and up, wider as it comes nearer
    const path = part().curve([21, 11], [21, 13], [25, 14], 'A', 1.2).curve([25, 14], [30, 16], [20, 19], 'A', 2).curve([20, 19], [8, 22], [22, 25], 'A', 2.6).curve([22, 25], [40, 29], [22, 33], 'A', 3.4).curve([22, 33], [15, 35], [15, 43], 'A', 5);
    hill.draw(path);
    hill.edge('A', 'N', 'b', { against: 'G' });
    s.draw(hill).draw(part().curve([20, 34], [15, 36], [15, 44], 'A', 5));
    // a flag at the top
    s.rect(21, 1, 21, 10, 'K').rows(22, 1, ['RRRK...', 'RRRRRK.', 'RRRRRRK', 'UUUUUK.', 'UUUK...']);
    const bush = (x, y, r) => { const l = part().circ(x, y, r, 'D').rect(x, y + r, x, y + r + 2, 'N').outline(); l.px('G', [x - 1, y - 1], [x, y - 2]); s.draw(l); };
    bush(9, 28, 3); bush(34, 21, 2.4); bush(37, 35, 3.4);
    for (const [x, y, c] of [[17, 15, 'W'], [13, 25, 'M'], [30, 24, 'Y'], [22, 22, 'M'], [18, 29, 'W'], [30, 36, 'M'], [25, 38, 'Y'], [4, 38, 'M'], [40, 41, 'W'], [32, 41, 'M']]) s.twinkle(x, y, c).px(c === 'Y' ? 'O' : 'Y', [x, y]);
    return stand(s, tiny('ebi'), 15, 42);
  }],

  ['photo booth strip', () => {
    const s = scene(S, S, 'R');
    // the booth's pleated curtain
    s.stripes('U', 6, 2, { lean: 0 });
    // the four poses come out as two pairs, side by side
    const pair = (x, y, looks) => {
      const l = part().rect(x, y, x + 18, y + 39, 'W').outline().edge('W', 'S', 'b', { against: 'K' });
      looks.forEach(([bg, spot, opts], i) => {
        const y0 = y + 2 + i * 19, f = part().rect(x + 1, y0, x + 17, y0 + 16, bg);
        f.rect(x + 1, y0, x + 17, y0, spot).rect(x + 1, y0 + 12, x + 17, y0 + 16, spot);
        const e = mid('ebi', opts);
        f.draw(e, x + 9 - e.cx, y0 + (e.h < 20 ? 3 : 1));
        l.draw(clip(f, x + 1, y0, x + 17, y0 + 16));
      });
      return l;
    };
    s.draw(pair(1, 1, [['C', 'B', { mood: 'calm' }], ['P', 'V', { mood: 'asleep' }]]));
    return s.draw(pair(23, 3, [['G', 'D', { mood: 'happy' }], ['M', 'R', { mood: 'sad' }]]));
  }],

  ['ladybird on a railing', () => {
    const s = scene(S, S, 'C');
    // the town, sitting back in soft colours
    s.cloud(21, 6, 12, 'W').cloud(41, 7, 9, 'W');
    const house = (x, y, w, wall, roof, lit) => {
      s.rect(x, y, x + w - 1, 34, wall).poly([[x - 1, y], [x + w, y], [x + (w - 1) / 2, y - w * 0.6]], roof);
      for (let yy = y + 2; yy < 32; yy += 5) for (let xx = x + 1; xx < x + w - 1; xx += 4) s.rect(xx, yy, xx + 1, yy + 2, lit);
    };
    house(10, 17, 9, 'A', 'P', 'W'); house(19, 21, 9, 'A', 'P', 'W'); house(27, 25, 8, 'M', 'P', 'W'); house(0, 13, 10, 'M', 'P', 'W'); house(35, 23, 9, 'A', 'P', 'W');
    // the park below, and the iron railing in front of it
    s.band(32, 43, 'G');
    const rail = part();
    for (const x of [3, 11, 19, 27, 35, 43]) rail.rect(x, 36, x + 1, 43, 'V').rect(x - 1, 38, x + 2, 39, 'V');
    rail.outline();
    for (const x of [3, 11, 19, 27, 35, 43]) rail.rect(x, 36, x, 43, 'S').rect(x - 1, 38, x + 1, 38, 'S');
    rail.rect(0, 32, 43, 35, 'V').rect(0, 31, 43, 31, 'K').rect(0, 36, 43, 36, 'K').rect(0, 32, 43, 32, 'S');
    s.draw(rail);
    // the ladybird, setting off to the right
    for (const x of [7, 14, 21]) s.rect(x, 29, x + 1, 30, 'K').rect(x + 2, 30, x + 2, 30, 'K');
    const head = part().circ(32, 22.5, 6.6, 'K');
    s.draw(head);
    const lb = part().where((x, y) => ((x - 15) / 13.4) ** 2 + ((y - 28) / 17) ** 2 <= 1 && y <= 28, 'R').outline();
    lb.shade('R', 'U', { depth: 2 });
    lb.curve([16, 11], [13, 18], [13, 28], 'K').circ(7.5, 21.5, 2.6, 'K').circ(9.5, 15, 1.5, 'K').circ(20.5, 16.5, 2.3, 'K').circ(18.5, 24.5, 1.9, 'K').circ(25, 23.5, 1.5, 'K');
    lb.px('M', [6, 16], [5, 17], [4, 18], [4, 19]).px('W', [7, 15], [6, 17]);
    s.draw(lb);
    s.rect(29, 19, 31, 22, 'W').rect(34, 19, 36, 22, 'W').rect(30, 20, 31, 22, 'K').rect(35, 20, 36, 22, 'K').rect(28, 24, 29, 24, 'M').rect(35, 24, 36, 24, 'M').px('W', [31, 25], [32, 26], [33, 26], [34, 25]);
    s.curve([30, 16], [29, 12], [26, 10], 'K').curve([34, 16], [35, 12], [39, 10], 'K').circ(26, 9.5, 1.2, 'K').circ(39, 9.5, 1.2, 'K');
    return s;
  }],

  ['ebi tries on a sun hat', () => {
    const s = scene(S, S, 'P');
    // striped shop paper and a wooden floor
    s.stripes('M', 8, 3, { lean: 0 }).band(37, 37, 'K').band(38, 43, 'N').rect(0, 40, 43, 40, 'U').px('U', [4, 41], [4, 42], [4, 43], [20, 38], [20, 39], [32, 41], [32, 42], [32, 43]);
    // the hat stand with two more to try
    const st = part().rect(36, 3, 37, 40, 'A').rect(32, 40, 41, 41, 'A').outline().edge('A', 'N', 'r');
    s.draw(st);
    const hat = (x, y, c, lo, band) => { const l = part().rrect(x - 4, y - 4, x + 3, y + 1, 2, c).rect(x - 6, y + 1, x + 5, y + 2, c).outline(); l.shade(c, lo).rect(x - 4, y, x + 3, y, band); return l; };
    s.draw(hat(37, 7, 'C', 'B', 'W')).draw(hat(37, 18, 'R', 'U', 'Y')).draw(hat(37, 29, 'O', 'N', 'R'));
    s.draw(big('ebi', { mood: 'happy', arms: 'up' }), 1, 6);
    // the hat, with her fins poking up through the crown
    const h = part().rrect(7, 12, 23, 18, 3, 'A').ell(15, 18, 14.4, 2.9, 'A').outline();
    h.shade('A', 'N').rect(7, 15, 23, 16, 'C').px('B', [23, 15], [23, 16], [22, 16], [21, 16]).rows(7, 12, ['.WWW.', 'WWYWW', 'WYYYW', 'WWYWW', '.WWW.']);
    h.px('N', [3, 18], [4, 18], [11, 19], [12, 19], [25, 18], [26, 18], [15, 13], [16, 13], [19, 14], [20, 14], [18, 18], [19, 18]);
    return s.draw(h);
  }],

  ['little station platform', () => {
    const s = scene(S, S, 'V');
    s.px('W', [17, 9], [26, 9], [34, 8], [21, 12], [32, 13], [15, 14]);
    // lamp light on the evening, then the hills
    s.circ(38, 14, 6.6, 'B').ell(8, 31, 17, 12, 'D').ell(36, 32, 15, 9, 'D');
    // rails and platform
    s.band(32, 35, 'N').band(34, 34, 'S').band(35, 35, 'K').band(36, 37, 'W').band(38, 43, 'A');
    s.rect(0, 40, 43, 40, 'N').rect(8, 38, 8, 39, 'N').rect(22, 38, 22, 39, 'N').rect(36, 38, 36, 39, 'N').rect(15, 41, 15, 43, 'N').rect(29, 41, 29, 43, 'N');
    // one carriage, and the small proud engine
    const car = part().rect(-2, 20, 9, 30, 'B').rect(-2, 18, 10, 19, 'W').outline();
    car.rect(2, 22, 7, 26, 'K').rect(3, 23, 6, 25, 'Y').rect(0, 28, 9, 28, 'W').rect(10, 29, 12, 30, 'K');
    const en = part().rect(13, 15, 20, 30, 'R').rect(20, 21, 32, 30, 'R').rect(12, 13, 21, 14, 'G').rect(28, 14, 30, 21, 'G').rect(27, 13, 31, 14, 'G').rect(23, 18, 25, 21, 'Y').rect(33, 23, 33, 27, 'S').outline();
    en.shade('R', 'U').shade('G', 'D', { sides: 'r' }).rect(14, 17, 18, 21, 'K').rect(15, 18, 17, 20, 'Y').rect(23, 22, 23, 29, 'Y').rect(28, 22, 28, 29, 'Y').rect(13, 27, 31, 27, 'Y').px('W', [21, 22], [22, 22], [25, 22], [26, 22]).px('O', [25, 19], [25, 20]);
    en.poly([[33, 29], [37, 33], [33, 33]], 'S');
    s.draw(car).draw(en);
    const small = ['.KKK.', 'KWSSK', 'KSKSK', 'KSSSK', '.KKK.'];
    s.rect(13, 31, 32, 31, 'K').rows(1, 30, small).rows(7, 30, small).rows(13, 28, ['.KKKKK.', 'KKWWSKK', 'KWSSSSK', 'KWSKSSK', 'KSSSSSK', 'KKSSSKK', '.KKKKK.']).rows(22, 30, small).rows(28, 30, small);
    // steam puffing back along the train
    s.circ(26, 10, 2, 'W').circ(22.5, 8, 2.4, 'W').circ(18, 7.5, 1.6, 'W');
    // the lamp
    const lamp = part().rect(38, 18, 39, 37, 'G').rect(36, 38, 41, 39, 'G').rect(37, 24, 40, 24, 'G').poly([[36, 11], [41, 11], [40, 17], [37, 17]], 'Y').rect(35, 10, 42, 10, 'G').rect(37, 8, 40, 9, 'G').outline();
    lamp.shade('G', 'D', { sides: 'r' }).px('W', [37, 12], [37, 13], [38, 12]).px('O', [40, 15], [40, 16], [39, 17], [41, 12]);
    s.draw(lamp);
    // the striped canopy and its hanging basket
    for (let x = 0; x < 44; x++) { const c = Math.floor((x + 2) / 4) % 2 ? 'R' : 'W', e = (x + 2) % 4; s.rect(x, 0, x, e === 0 || e === 3 ? 3 : 4, c).px('K', [x, e === 0 || e === 3 ? 4 : 5]); }
    s.line(6, 5, 2, 11, 'K').line(6, 5, 10, 11, 'K');
    const bask = part().rect(2, 13, 10, 14, 'N').rect(3, 15, 9, 15, 'N').rect(4, 16, 8, 16, 'N').circ(3, 11.5, 1.8, 'G').circ(6, 10.5, 2, 'G').circ(9.5, 11.5, 1.8, 'G').outline();
    bask.px('A', [3, 14], [5, 14], [7, 14], [9, 14], [5, 16], [7, 16]).px('R', [2, 11], [3, 12], [9, 10], [10, 11], [7, 12]).px('Y', [5, 9], [6, 10], [4, 11], [9, 12]);
    return s.draw(bask);
  }],

  ['bag of small treasures', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => (x + y) % 9 === 0 || (x - y + 90) % 9 === 0, 'W');
    // the paper bag, tipped over
    const bag = part().poly([[3, 13], [13, 2], [32, 10], [17, 30]], 'A').outline();
    bag.poly([[4, 15], [17, 29], [20, 25], [8, 13]], 'N').line(13, 4, 9, 12, 'N').line(9, 12, 19, 22, 'N').line(5, 14, 9, 12, 'N').line(15, 5, 26, 9, 'W').line(17, 13, 21, 16, 'N').line(20, 9, 24, 11, 'N');
    s.draw(bag);
    const mouth = part(); rell(mouth, 25, 20.5, 12, 4.6, -53, 'A'); mouth.outline(); rell(mouth, 25.2, 20.7, 10.3, 2.9, -53, 'K');
    for (let i = 0; i < 8; i++) mouth.set(31 - Math.round(i * 1.75), 9 + Math.round(i * 2.4), 'W');
    s.draw(mouth);
    // the shell
    const shell = part().poly([[27, 14], [29, 10], [34, 8], [39, 10], [41, 14], [36, 22], [32, 22]], 'M').rect(31, 22, 37, 23, 'M').outline();
    shell.shade('M', 'R').line(34, 9, 34, 20, 'R').line(30, 11, 33, 20, 'R').line(38, 11, 35, 20, 'R').px('W', [31, 11], [32, 10], [36, 10], [28, 14], [32, 23], [33, 23]);
    s.draw(shell);
    // the leaf
    const leaf = part(); rell(leaf, 10, 34, 8.6, 5, -35, 'G'); leaf.outline().shade('G', 'D', { depth: 2 }).line(4, 38, 15, 31, 'D').line(8, 35, 8, 31, 'D').line(11, 33, 12, 30, 'D').line(3, 39, 1, 42, 'N');
    s.draw(leaf);
    // the badge, with a star
    const bd = part().circ(24.5, 34.5, 6.6, 'B').outline().shade('B', 'V', { depth: 2 }).star(24.5, 35, 5, 'Y', 0.5);
    bd.px('W', [21, 30], [20, 31], [22, 30]).px('O', [27, 38], [25, 37], [27, 34], [26, 36], [28, 34]);
    s.draw(bd);
    // the sweet in its wrapper
    const sw = part().poly([[33, 26], [37, 26], [36, 31]], 'R').poly([[38, 41], [42, 41], [38, 36]], 'R').circ(37.5, 33.5, 3.9, 'R').outline().shade('R', 'U');
    sw.line(35, 34, 38, 31, 'W').line(36, 36, 40, 32, 'W').px('W', [35, 27], [40, 40]);
    return s.draw(sw);
  }],

  ['rainbow over the bus depot', () => {
    const s = scene(S, S, 'V');
    // the last of the rain
    for (const [x, y] of [[3, 3], [9, 1], [36, 2], [41, 7], [1, 12], [17, 17], [25, 16], [21, 20], [33, 0]]) s.line(x, y + 2, x + 1, y, 'C');
    ['R', 'O', 'Y', 'G', 'C', 'P'].forEach((c, i) => s.circ(21.5, 27, 24.6 - i * 2, c));
    s.circ(21.5, 27, 12.6, 'V').cloud(5, 20, 14, 'W').cloud(38, 20, 14, 'W');
    // the depot: a long low shed
    s.rect(0, 17, 43, 17, 'K').rect(0, 18, 43, 20, 'A').rect(0, 20, 43, 20, 'N').rect(0, 21, 43, 21, 'K').rect(0, 22, 43, 37, 'N');
    s.band(38, 43, 'S').band(38, 38, 'K').rect(13, 41, 15, 41, 'W').rect(28, 41, 30, 41, 'W');
    // three buses, noses out
    const bus = (x, c, lo) => {
      const b = part().rrect(x, 21, x + 11, 38, 2, c).outline().rect(x + 1, 40, x + 3, 42, 'K').rect(x + 8, 40, x + 10, 42, 'K');
      b.shade(c, lo).rect(x + 2, 22, x + 9, 23, 'W').rect(x + 1, 25, x + 10, 31, 'K').rect(x + 2, 26, x + 9, 30, 'C').px('W', [x + 3, 28], [x + 4, 27], [x + 5, 26], [x + 3, 29]).rect(x + 6, 26, x + 6, 30, 'K');
      b.rect(x + 1, 34, x + 2, 35, 'W').rect(x + 9, 34, x + 10, 35, 'W').px('K', [x + 4, 34], [x + 7, 34], [x + 5, 35], [x + 6, 35]).rect(x, 37, x + 11, 37, 'K').rect(x - 2, 26, x - 2, 28, 'K').rect(x + 13, 26, x + 13, 28, 'K');
      return b;
    };
    return s.draw(bus(1, 'R', 'U')).draw(bus(16, 'Y', 'O')).draw(bus(31, 'G', 'D'));
  }],

  ['ebi at the library', () => {
    const s = scene(S, S, 'K');
    // tall shelves, floor to ceiling
    const books = 'VBUDPVUBDUVPBDUV'; let n = 0;
    for (const y of [-2, 9, 20]) {
      for (let x = 1; x < 43;) {
        const w = 2 + ((n * 7 + y + 2) % 3 === 0 ? 1 : 0), h = 9 - ((n * 5 + y) % 4 === 0 ? 2 : n % 3 === 0 ? 1 : 0), c = books[(n * 3 + (y + 2)) % books.length];
        s.rect(x, y + 10 - h, Math.min(x + w - 1, 42), y + 9, c);
        if (n % 2 === 0) s.rect(x, y + 4, Math.min(x + w - 1, 42), y + 4, 'S');
        x += w + 1; n++;
      }
      s.band(y + 10, y + 10, 'N');
    }
    s.rect(0, 0, 0, 34, 'N').rect(43, 0, 43, 34, 'N').band(31, 33, 'N').band(34, 34, 'K').band(35, 43, 'A').band(39, 39, 'N').px('N', [6, 36], [6, 37], [6, 38], [21, 40], [21, 41], [21, 42], [21, 43], [38, 40], [38, 41], [38, 42], [38, 43]);
    // the trolley of books to put back
    const tr = part().rect(26, 20, 41, 21, 'S').rect(26, 29, 41, 30, 'S').rect(26, 37, 41, 38, 'S').rect(26, 18, 27, 38, 'S').rect(40, 18, 41, 38, 'S').outline();
    tr.rect(28, 22, 39, 28, 'K').rect(28, 31, 39, 36, 'K').rect(41, 18, 41, 38, 'V').rect(28, 30, 39, 30, 'V').rect(28, 38, 39, 38, 'V');
    [['R', 6], ['W', 5], ['O', 6], ['G', 6]].forEach(([c, h], i) => tr.rect(28 + i * 3, 29 - h, 29 + i * 3, 28, c).rect(28 + i * 3, 31 + (h < 6 ? 1 : 0), 29 + i * 3, 36, 'OGRW'[i]));
    tr.rect(28, 25, 29, 25, 'Y').rect(34, 25, 35, 25, 'R').rect(31, 34, 32, 34, 'W').rect(34, 33, 35, 33, 'Y');
    tr.rows(26, 39, ['KKK.', 'KSK.', 'KKK.']).rows(39, 39, ['KKK.', 'KSK.', 'KKK.']);
    s.draw(tr);
    // one more for the pile on top
    const pile = part().rect(29, 17, 39, 18, 'R').rect(30, 14, 38, 15, 'G').outline(); pile.rect(36, 17, 39, 18, 'W').rect(35, 14, 38, 15, 'W').px('S', [36, 18], [37, 18], [38, 18], [39, 18]);
    s.draw(pile);
    // Ebi, up on her toes, with a shadow where the rest of her foot would be
    s.rect(8, 42, 18, 42, 'N');
    return stand(s, mid('ebi', { arms: 'up' }), 13, 40).swap('M', 'O');
  }],

  ['autumn leaves on the steps', () => {
    const s = scene(S, S, 'D');
    // the front door at the top, brick walls at the sides
    s.rect(0, 0, 43, 7, 'U').rect(12, 0, 31, 7, 'K').rect(13, 0, 30, 6, 'B').rect(15, 0, 20, 4, 'V').rect(23, 0, 28, 4, 'V');
    for (const [x, y] of [[0, 1], [6, 1], [3, 4], [9, 4], [34, 1], [40, 1], [37, 4], [32, 4]]) s.rect(x, y, x + 2, y + 1, 'R');
    for (let i = 0; i < 4; i++) {
      const y = 7 + i * 9.4 | 0, x = 9 - i * 3;
      const st = part().rect(x, y, 43 - x, y + 9, 'S').outline(); st.rect(x, y, 43 - x, y + 2, 'W').rect(x, y + 3, 43 - x, y + 3, 'V').px('V', [x + 6, y + 6], [x + 7, y + 6], [35 - x, y + 7], [36 - x, y + 7]);
      s.draw(st);
    }
    // the broom, leaning on the wall
    const br = part().line(39, 1, 35, 21, 'A', 1.6).poly([[32, 21], [38, 22], [41, 35], [28, 33]], 'Y').outline();
    br.edge('A', 'N', 'r').line(32, 23, 38, 24, 'R').line(32, 24, 38, 25, 'R').line(33, 27, 31, 33, 'O').line(35, 28, 35, 34, 'O').line(37, 28, 38, 35, 'O').line(39, 29, 40, 34, 'O');
    s.draw(br);
    // plain leaves scattered about, and one enormous one
    const plain = (x, y, rx, ry, deg, c, lo) => {
      const l = part(), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      rell(l, x, y, rx, ry, deg, c); l.outline().shade(c, lo);
      s.draw(l.line(x - co * (rx - 2), y - si * (rx - 2), x + co * (rx + 2.5), y + si * (rx + 2.5), 'N'));
    };
    plain(24, 11, 5.6, 3.3, 30, 'Y', 'O'); plain(6, 12, 5, 3, -35, 'R', 'U'); plain(35, 39, 5.6, 3.2, -25, 'R', 'U');
    return s.draw(maple(16, 27, 1.3, 0, 'O', 'R', 'U'));
  }],

  ['slippers by the door at last', () => {
    const s = scene(S, S, 'U');
    // dotted paper, warm where the lamp reaches
    s.dots('R', 4, 4, { x0: 1, y0: 1 }).circ(36.5, 12, 10, 'R').circ(36.5, 12, 7.6, 'O');
    s.band(24, 24, 'K').band(25, 43, 'N').rect(0, 31, 43, 31, 'K').rect(0, 39, 43, 39, 'K').px('K', [17, 25], [17, 26], [17, 27], [17, 28], [17, 29], [17, 30], [40, 40], [40, 41], [40, 42], [40, 43]);
    // the front door, shut on the day
    const door = part().rect(-2, -2, 11, 24, 'G').outline();
    door.rect(11, -2, 11, 24, 'D').rect(1, 1, 8, 9, 'K').rect(2, 2, 7, 8, 'V').px('Y', [3, 4], [6, 3], [5, 6]).rect(1, 13, 8, 21, 'D').rect(2, 14, 8, 21, 'G').rect(9, 11, 10, 12, 'Y');
    s.draw(door);
    // the sun hat on its hook
    s.rect(16, 3, 26, 4, 'N').rect(16, 5, 26, 5, 'K').rect(21, 4, 21, 7, 'Y');
    const hat = part().rrect(17, 8, 25, 14, 3, 'A').rect(15, 14, 27, 15, 'A').outline().shade('A', 'N').rect(17, 12, 25, 13, 'C');
    s.draw(hat);
    // the lamp on its shelf
    s.draw(part().rect(29, 21, 43, 22, 'N').outline().rect(29, 21, 43, 21, 'A'));
    const lamp = part().poly([[34, 5], [39, 5], [42, 12], [31, 12]], 'Y').rect(36, 13, 37, 19, 'B').rrect(34, 15, 39, 19, 2, 'B').outline();
    lamp.shade('Y', 'O').shade('B', 'V').rect(34, 6, 34, 8, 'W').px('W', [33, 9], [33, 10], [35, 16]);
    s.draw(lamp);
    // the bag, dropped where she stood
    const bag = part().arc(36, 31, 4, 5, 180, 360, 'B').poly([[30, 31], [41, 31], [42, 41], [29, 41]], 'B').outline();
    bag.shade('B', 'V').rect(30, 31, 41, 34, 'C').rect(31, 35, 40, 35, 'C').rect(30, 35, 30, 35, 'K').rect(41, 35, 41, 35, 'K').rect(31, 36, 40, 36, 'K').rect(35, 34, 36, 37, 'Y').px('O', [36, 37], [36, 36]);
    s.draw(bag);
    // the slippers, side by side
    const slip = (x) => {
      const l = part().ell(x, 34, 6.4, 8.4, 'M').outline().shade('M', 'R', { depth: 2 });
      l.draw(part().ell(x, 30, 5.4, 4.6, 'W')).draw(part().ell(x, 29.6, 3.4, 2.8, 'U')).px('A', [Math.ceil(x) + 5, 30], [Math.ceil(x) + 4, 31], [Math.ceil(x) + 4, 32], [Math.ceil(x) + 3, 33], [Math.ceil(x) + 2, 34], [Math.ceil(x) + 1, 34]);
      return l.circ(x, 38, 1.8, 'W').px('A', [Math.ceil(x), 39], [Math.floor(x), 39]).px('W', [Math.floor(x) - 4, 36]);
    };
    return s.draw(slip(7.5)).draw(slip(21.5));
  }],

  ['ebi brings home a leaf', () => {
    const s = scene(S, S, 'P');
    // the sky going down through pink to gold
    s.band(13, 24, 'M').band(25, 35, 'O').rect(0, 12, 9, 12, 'M').rect(22, 12, 30, 12, 'M').rect(0, 24, 6, 24, 'O').rect(24, 24, 36, 24, 'O');
    s.band(36, 43, 'D').circ(37.5, 30, 10, 'Y').band(39, 43, 'D').rect(3, 6, 9, 6, 'M').rect(1, 7, 7, 7, 'M').rect(0, 18, 4, 18, 'W').rect(0, 19, 6, 19, 'W');
    // the hills of home, and the house with its lamp lit
    s.ell(8, 45, 26, 10, 'D').ell(38, 47, 20, 10, 'D').band(41, 43, 'G').ell(20, 46, 26, 7, 'G');
    const home = part().rect(34, 32, 41, 39, 'W').poly([[32, 32], [43, 32], [37.5, 26]], 'U').outline();
    home.rect(35, 34, 36, 36, 'O').rect(39, 34, 40, 39, 'N').rect(41, 33, 41, 39, 'S').px('S', [38, 39], [37, 39]);
    s.draw(home);
    s.draw(big('ebi', { mood: 'happy', arms: 'up' }), 0, 6);
    s.draw(part().curve([34, 16], [33, 23], [26, 29], 'N', 1.4).outline());
    s.draw(clip(maple(33.5, 11, 1.05, 0, 'R', 'U', 'O'), 0, 0, 43, 18));
    // her paw goes round the stalk
    return s.draw(clip(part().draw(big('ebi', { mood: 'happy', arms: 'up' }), 0, 6), 22, 27, 28, 35));
  }],
];
