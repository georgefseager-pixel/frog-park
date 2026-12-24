// Kitchen pictures, first half: condiments, pans and home-style dishes. 40 x 40.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './corner-kit.mjs';

const S = 40;
const part = () => layer(S, S);

// A soft crescent of shadow: recolours the `base` cells outside an ellipse nudged up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A wavy ribbon of steam rising from (x, y), h pixels tall.
const steam = (l, x, y, h, c) => {
  for (let i = 0; i < h; i++) { const d = [0, 0, 1, 1, 1, 0, 0, -1, -1, -1][i % 10]; l.set(x + d, y - i, c).set(x + d + 1, y - i, c); }
  return l;
};

export const pictures = [
  ['bottle of brown sauce', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y < 29 && (x % 8 === 3 || y % 7 === 2), 'W');
    s.band(29, 39, 'A').band(29, 29, 'K').band(30, 30, 'W').rect(1, 34, 5, 34, 'N').rect(33, 33, 38, 33, 'N').rect(0, 38, 4, 38, 'N');
    const b = part().rrect(8, 14, 30, 37, 5, 'N').rect(14, 9, 24, 15, 'N').outline();
    b.edge('N', 'U', 'br', { depth: 2, against: 'K' });
    b.rect(10, 17, 10, 18, 'A').px('A', [11, 16], [12, 15], [10, 35], [10, 34]).rect(16, 11, 16, 13, 'A');
    const lab = part().rect(8, 21, 30, 32, 'W').rect(8, 20, 30, 20, 'K').rect(8, 33, 30, 33, 'K').rect(8, 22, 30, 22, 'Y').rect(8, 31, 30, 31, 'Y').rect(29, 21, 30, 32, 'S');
    lab.rows(10, 23, ['...GGG...', '.RRGGGRR.', 'RMMRGRRRU', 'RMRRRRRRU', 'RRRRRRRUU', '.RRRRRUU.', '..UUUUU..']);
    const cap = part().rrect(12, 5, 26, 10, 2, 'R').rrect(16, 1, 22, 5, 1, 'R').outline();
    cap.rect(13, 10, 25, 10, 'K').edge('R', 'U', 'br', { depth: 2, against: 'K' });
    cap.rect(14, 6, 14, 8, 'M').rect(17, 2, 17, 4, 'M');
    // one drip escaping down the shoulder
    const drip = part().rrect(20, 10, 23, 23, 1, 'O').outline().rect(19, 9, 24, 10, '.');
    drip.px('Y', [20, 12], [20, 13], [20, 14], [20, 20], [20, 21]);
    const puddle = part().ell(34, 36.5, 3.6, 1.6, 'O').outline().px('Y', [32, 36], [33, 36], [33, 35]);
    return s.draw(puddle).draw(b).draw(cap).draw(lab).draw(drip);
  }],

  ['shredded cabbage mountain', () => {
    const s = scene(S, S, 'B').stripes('V', 9, 3).band(32, 32, 'K').band(33, 39, 'N').rect(1, 38, 7, 38, 'A').rect(32, 38, 38, 38, 'A');
    s.draw(part().ell(20, 32, 18.5, 4, 'W').outline().shade('W', 'S', { depth: 1 }));
    // a round heap of ribbons, each curling over the one below
    const heap = part().ell(18, 31, 14.5, 23, 'G'); heap.where((x, y) => y > 31, '.').outline().shade('G', 'D', { depth: 2 });
    const curl = (x, y, r, c) => heap.where((a, b) => heap.get(a, b) !== null && heap.get(a, b) !== 'K' && b <= y && Math.abs(Math.hypot(a - x, (b - y) * 1.1) - r) < 0.75, c);
    for (const [x, y, r] of [[18, 16, 5], [11, 21, 4.500], [24, 21, 5], [17, 24, 4.500], [8, 29, 4], [25, 29, 4.500], [15, 31, 4.500]]) { curl(x, y, r + 1.5, 'W'); curl(x, y, r, 'D'); curl(x, y, r - 1.6, 'W'); curl(x, y, r - 3.2, 'Y'); }
    s.draw(heap);
    const t = part().circ(31, 29, 5, 'R').outline().shade('R', 'U', { depth: 2 }).rect(28, 26, 29, 27, 'W').px('D', [31, 24], [30, 25], [31, 25], [32, 25], [29, 24], [33, 24]);
    return s.draw(t);
  }],

  ['tonkatsu on the edge of the plate', () => {
    const s = scene(S, S, 'M').checker(0, 39, 5, 'M', 'W');
    // one enormous plate, nothing on it but a sprig of parsley, and Tonkatsu right at the rim
    const plate = part().ell(17, 23, 17, 14.5, 'C').outline().shade('C', 'B', { depth: 2 });
    plate.ell(16, 21.500, 11.5, 9, 'W').where((x, y) => plate.get(x, y) === 'W' && ((x - 15) / 11.5) ** 2 + ((y - 20.5) / 9) ** 2 > 0.98, 'S');
    s.draw(plate);
    s.draw(part().line(11, 20, 8, 25, 'D').circ(8, 16, 2.4, 'G').circ(12, 14.500, 2.4, 'G').circ(14, 18, 2.4, 'G').outline().shade('G'));
    return stand(s, mid('tonkatsu', { arms: 'in' }), 29, 36).swap('U', 'K');
  }],

  ['rice cooker', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 8, 6, { x0: 3, y0: 3, y1: 28 }).band(31, 39, 'C').band(31, 31, 'K').band(32, 32, 'W');
    // the lid, tipped back
    const lid = part().rrect(6, 3, 33, 17, 6, 'R').outline().shade('R', 'U', { depth: 2 });
    lid.rrect(9, 6, 30, 18, 4, 'K').rrect(10, 7, 29, 18, 3, 'V').rect(9, 3, 14, 3, 'M').px('M', [8, 4], [7, 5]);
    const rice = part().ell(19.5, 20, 12, 5, 'W').ell(19.5, 17, 8.5, 4.5, 'W').outline();
    rice.px('S', [13, 17], [14, 17], [19, 15], [20, 15], [24, 17], [25, 17], [17, 18], [18, 18], [22, 19], [10, 19], [28, 19], [29, 19], [16, 14], [21, 13]);
    const body = part().rrect(4, 20, 35, 35, 6, 'R').rect(6, 20, 33, 22, 'R').rect(9, 36, 13, 37, 'V').rect(26, 36, 30, 37, 'V').outline();
    body.edge('R', 'U', 'br', { depth: 2, against: 'K' }).rect(5, 20, 34, 21, 'S').rect(6, 20, 20, 20, 'W').rect(4, 22, 35, 22, 'K');
    body.rrect(12, 25, 27, 34, 2, 'W').rect(26, 26, 27, 33, 'S').px('S', [25, 34], [14, 34], [15, 34], [16, 34], [17, 34], [18, 34], [19, 34], [20, 34], [21, 34], [22, 34], [23, 34], [24, 34]);
    body.face(19.4, 29, { gap: 8, eyes: 'tall' }).rect(29, 26, 30, 27, 'Y').rect(29, 30, 30, 31, 'G').rect(6, 24, 6, 28, 'M').px('M', [7, 24], [7, 23]).px('Y', [30, 28], [29, 28]).px('G', [29, 32], [30, 32]);
    const mist = part(); steam(mist, 13, 11, 11, 'W'); steam(mist, 19, 9, 9, 'W'); steam(mist, 25, 11, 11, 'W');
    return s.draw(lid).draw(mist).draw(rice).draw(body);
  }],

  ['bowl of miso soup', () => {
    const s = scene(S, S, 'D');
    s.dots('G', 8, 5, { x0: 2, y0: 2, y1: 26 }).band(26, 39, 'A').band(26, 26, 'K');
    for (const y of [29, 33, 37]) s.rect(0, y, 39, y, 'N');
    const b = part().rect(13, 33, 26, 37, 'R').where((x, y) => y >= 18 && ((x - 19.5) / 18) ** 2 + ((y - 18) / 17) ** 2 <= 1, 'R').ell(19.5, 18, 18, 8.5, 'R').outline();
    b.edge('R', 'U', 'br', { depth: 3, against: 'K' }).rect(14, 34, 25, 34, 'K');
    // the lit rim, then the soup inside it
    b.ell(19.5, 18, 18, 8.5, 'M').swap('M', 'R', (x, y) => y > 21).ell(19.5, 18.2, 17, 7.6, 'R').ell(19.5, 18, 16, 6.8, 'K').ell(19.5, 18, 15.2, 6, 'N').ell(19.5, 18.8, 15, 5.2, 'O');
    b.rect(4, 27, 4, 28, 'M').px('M', [5, 29], [5, 30], [6, 31]);
    b.rows(15, 27, ['....Y....', '.Y..Y..Y.', '..YYYYY..', '....Y....', '..YYYYY..', '.Y..Y..Y.']);
    const tofu = (x, y, w) => {
      const l = part().rect(x + 1, y, x + w, y, 'W').rect(x, y + 1, x + w - 1, y + 2, 'W').rect(x, y + 3, x + w - 1, y + 5, 'S').outline();
      return l.px('W', [x, y + 3], [x, y + 4]);
    };
    const on = part();
    for (const [x, y] of [[6, 17], [15, 20], [30, 17], [14, 13], [25, 21]]) on.rows(x, y, ['.GG.', 'GYYG', '.GG.']);
    const st = part(); steam(st, 11, 7, 7, 'W'); steam(st, 20, 6, 7, 'W'); steam(st, 29, 7, 7, 'W');
    return s.draw(b).draw(st).draw(on).draw(tofu(18, 12, 6)).draw(tofu(9, 15, 6)).draw(tofu(25, 14, 5));
  }],

  ['tonkatsu wears a lettuce leaf', () => {
    const s = scene(S, S, 'P').dots('M', 7, 7, { y0: 3, y1: 30 }).band(34, 34, 'K').band(35, 39, 'C').rect(0, 37, 39, 37, 'B');
    // the leaf hangs down behind like a cape, frilled all the way round
    const cape = part();
    for (const [x, y, r] of [[6, 16, 5], [4, 23, 4.500], [4, 30, 4.500], [34, 16, 5], [36, 23, 4.500], [36, 30, 4.500], [12, 11, 5], [28, 11, 5], [20, 9, 5.5]]) cape.circ(x, y, r, 'G');
    s.draw(cape.rect(6, 12, 34, 33, 'G').outline().shade('G', 'D', { depth: 2 }));
    for (const [x, y] of [[3, 20], [3, 27], [36, 20], [36, 27], [13, 8], [27, 8], [20, 5]]) s.rect(x, y, x + 1, y + 1, 'Y');
    stand(s, big('tonkatsu', { mood: 'happy', arms: 'none' }), 20, 37);
    // pinned under the chin with a tomato button
    return s.draw(part().circ(20, 34, 2.2, 'R').outline()).swap('U', 'K');
  }],

  ['deep fryer basket', () => {
    const s = scene(S, S, 'V');
    s.checker(0, 26, 8, 'V', 'B').band(27, 39, 'O').band(26, 26, 'K').band(27, 27, 'Y');
    const chips = part();
    const chip = (x0, y0, x1, y1) => { const l = part().line(x0, y0, x1, y1, 'Y', 3).outline(); l.edge('Y', 'O', 'r', { against: 'K' }); chips.draw(l); };
    chip(9, 5, 12, 20); chip(31, 4, 28, 20); chip(16, 2, 16, 20); chip(24, 2, 23, 20);
    chip(5, 9, 8, 20); chip(35, 9, 32, 20); chip(20, 6, 20, 20); chip(13, 9, 13, 20); chip(27, 8, 26, 20);
    chips.px('W', [15, 2], [15, 3], [23, 2], [23, 3], [19, 6], [19, 7], [8, 5], [12, 9], [12, 10], [4, 9], [30, 4], [34, 9], [26, 8]);
    // the wire basket, chips showing through
    const k = part().poly([[4, 16], [35, 16], [32, 33], [7, 33]], 'Y').outline();
    k.where((x, y) => k.get(x, y) === 'Y' && [0, 1].includes((x + 2 * y) % 9) , 'O');
    for (let x = 7; x < 34; x += 5) k.where((i, j) => i === Math.round(x + (19.5 - x) * (j - 17) * 0.011) && k.get(i, j) !== null, 'K');
    for (const y of [23, 28]) k.where((x, j) => j === y && k.get(x, j) !== null && k.get(x, j) !== 'K', 'K');
    k.rrect(2, 15, 37, 18, 1, 'K').rect(3, 16, 36, 17, 'S').rect(3, 16, 22, 16, 'W').rect(8, 32, 31, 33, 'S').rect(8, 31, 31, 31, 'K');
    const h = part().rect(18, 17, 21, 22, 'S').rrect(16, 23, 23, 37, 2, 'R').outline().shade('R', 'U', { depth: 2 }).rect(17, 25, 17, 31, 'M').rect(18, 17, 18, 21, 'W');
    const bub = part();
    for (const [x, y, r] of [[4, 32, 2.4], [10, 36, 2.4], [29, 36, 2.4], [35, 32, 2.4]]) bub.draw(part().circ(x, y, r, 'Y').outline('N').set(Math.floor(x) - 1, Math.floor(y) - 1, 'W'));
    bub.rows(3, 37, ['YY', 'YY']).rows(35, 37, ['YY', 'YY']).rows(1, 28, ['Y']);
    return s.draw(chips).draw(k).draw(bub).draw(h);
  }],

  ['chopsticks on a rest', () => {
    const s = scene(S, S, 'P');
    for (let y = 0; y < 40; y += 8) for (let x = 0; x < 40; x += 8) s.arc(x + 3.5, y + 6, 4, 4, 180, 360, 'M');
    const shadow = part().ell(18, 31, 16, 3, 'V');
    // the fish rest
    const f = part().ell(16, 23, 14.5, 8, 'C').poly([[27, 23], [37, 15], [35, 23], [37, 31]], 'C').outline();
    crescent(f, 'C', 'B', 16, 23, 14.5, 8.6, 2);
    f.arc(5, 23, 5, 7, 300, 420, 'K').rect(5, 20, 6, 22, 'K').px('W', [5, 20]).px('K', [2, 25], [3, 26], [4, 26]).rect(5, 25, 6, 26, 'M');
    f.rect(33, 20, 35, 20, 'B').rect(32, 23, 34, 23, 'B').arc(29, 20, 2, 2, 90, 270, 'B').arc(29, 25, 2, 2, 90, 270, 'V').rect(9, 17, 12, 17, 'W');
    // two patterned sticks laid across its back
    const stick = (x0, x1) => {
      const l = part(), n = 200;
      for (let i = 0; i <= n; i++) {
        const t = i / n, y = 2 + 35 * t, x = x0 + (x1 - x0) * t, w = t < 0.6 ? 3 : 2;
        const c = y < 4.5 ? 'Y' : y < 18 ? (Math.floor((y - 4.5) / 2) % 2 ? 'R' : 'W') : 'R';
        for (let k = 0; k <= w; k++) l.set(Math.round(x) + k, Math.round(y), c);
      }
      return l.outline().edge('R', 'U', 'r', { against: 'K' }).edge('Y', 'O', 'r', { against: 'K' }).edge('W', 'S', 'r', { against: 'K' });
    };
    return s.draw(shadow).draw(f).draw(stick(19, 13)).draw(stick(27, 20));
  }],

  ['curry and rice', () => {
    const s = scene(S, S, 'G');
    s.checker(0, 39, 5, 'G', 'W');
    const p = part().circ(19.5, 19.5, 18.4, 'B').outline();
    crescent(p, 'B', 'V', 19.5, 19.5, 18.4, 18.4, 1.5);
    const inside = (x, y, r) => Math.hypot(x - 19.5, y - 19.5) <= r;
    p.circ(19.5, 19.5, 15.6, 'K').circ(19.5, 19.5, 14.8, 'W');
    const edge = (y) => Math.round(18 + 2 * Math.sin(y / 3.4));
    p.where((x, y) => inside(x, y, 14.8) && x > edge(y), 'N').where((x, y) => inside(x, y, 14.8) && edge(y) === x, 'K');
    for (const [x, y] of [[9, 11], [13, 8], [14, 14], [6, 18], [11, 29], [15, 31], [15, 26], [7, 25], [16, 11]]) p.rect(x, y, x + 1, y, 'S');
    p.where((x, y) => p.get(x, y) === 'W' && y > 20 && !inside(x + 1, y + 2, 14.6), 'S');
    // carrot rounds, potato and peas in the sauce
    const carrot = (x, y) => part().rrect(x - 2, y - 2, x + 3, y + 3, 2, 'O').outline().shade('O', 'R', { against: 'K' }).rect(x, y, x + 1, y + 1, 'Y').px('Y', [x - 1, y - 1]);
    const spud = (x, y) => part().rrect(x, y, x + 5, y + 4, 1, 'Y').outline().shade('Y', 'O', { against: 'K' }).rect(x + 1, y + 1, x + 2, y + 1, 'W');
    const bits = part();
    for (const [x, y] of [[22, 15], [31, 21], [22, 31], [29, 29], [21, 22]]) bits.rows(x - 1, y - 1, ['GG', 'GD']);
    bits.px('A', [22, 7], [23, 7], [31, 13], [32, 14], [23, 18], [24, 18], [25, 32], [26, 32], [30, 27], [20, 27], [21, 27]);
    // a spoonful of red pickles on the rice
    const pick = part().rrect(8, 17, 13, 21, 2, 'R').rect(10, 16, 12, 22, 'R').outline().shade('R', 'U', { against: 'K' }).px('U', [10, 19], [11, 18], [12, 20]).px('A', [9, 18], [10, 17]);
    return s.draw(p).draw(bits).draw(carrot(26, 10)).draw(spud(25, 17)).draw(carrot(24, 26)).draw(pick);
  }],

  ['jar of breadcrumbs', () => {
    const s = scene(S, S, 'D');
    s.stripes('G', 8, 2, { y1: 28 }).band(29, 39, 'M').band(29, 29, 'K').band(30, 30, 'W');
    const j = part().rrect(4, 9, 25, 36, 4, 'C').outline();
    j.rrect(6, 15, 23, 34, 2, 'O').where((x, y) => j.get(x, y) === 'O' && y < 17 + Math.round(1.2 * Math.sin(x / 2)), 'C');
    j.edge('O', 'N', 'br', { depth: 2 });
    for (const [x, y] of [[8, 20], [12, 22], [17, 20], [10, 26], [15, 27], [19, 24], [8, 31], [13, 31], [18, 30], [15, 18]]) j.rect(x, y, x + 1, y, 'Y');
    for (const [x, y] of [[11, 19], [14, 24], [8, 28], [17, 33], [19, 21], [11, 33]]) j.px('N', [x, y], [x + 1, y]);
    j.rect(5, 13, 5, 28, 'W').rect(6, 12, 6, 14, 'W').rect(24, 14, 24, 32, 'B').rect(5, 35, 23, 35, 'B').rect(7, 18, 7, 27, 'W');
    const lid = part().rrect(4, 3, 25, 9, 2, 'R').outline().edge('R', 'U', 'br', { depth: 2, against: 'K' }).rect(6, 4, 14, 4, 'M');
    for (let x = 8; x < 23; x += 3) lid.rect(x, 6, x, 8, 'U');
    // spilt crumbs and the scoop
    const heap = part().ell(30, 38, 8, 5, 'O').outline();
    heap.edge('O', 'N', 'r', { depth: 2, against: 'K' }).px('Y', [27, 35], [28, 35], [31, 36], [32, 36], [26, 38], [29, 38]);
    const sc = part().line(36, 13, 35, 25, 'S', 3).where((x, y) => y >= 26 && ((x - 31) / 6) ** 2 + ((y - 26) / 6) ** 2 <= 1, 'S').ell(30, 25.4, 4.6, 3.6, 'O').rect(25, 26, 37, 27, 'S').outline();
    sc.edge('S', 'B', 'br', { against: 'K' }).px('Y', [28, 23], [29, 23], [31, 24], [32, 24]).rect(25, 26, 33, 26, 'W').rect(35, 14, 35, 18, 'W').px('N', [30, 25], [33, 25], [27, 25]);
    s.rect(1, 38, 2, 38, 'O').rect(20, 38, 21, 38, 'O');
    return s.draw(j).draw(lid).draw(heap).draw(sc);
  }],

  ['tonkatsu in a lunch box', () => {
    const s = scene(S, S, 'Y').stripes('W', 8, 3);
    const box = part().rrect(2, 5, 37, 35, 4, 'R').outline().shade('R', 'U', { depth: 2 }).rrect(5, 8, 33, 31, 2, 'K');
    box.rrect(6, 9, 32, 30, 1, 'G').where((x, y) => box.get(x, y) === 'G' && (x + y) % 4 === 0, 'D');
    s.draw(box);
    // a rice ball with its seaweed, and two trees of broccoli
    s.draw(part().poly([[27, 9], [22, 18], [32, 18]], 'W').circ(27, 11, 1.6, 'W').outline().shade('W', 'S').rect(25, 16, 29, 18, 'V'));
    for (const x of [24, 30]) s.draw(part().rect(x - 1, 26, x + 1, 29, 'Y').circ(x - 1.5, 24, 1.8, 'G').circ(x + 1.5, 24, 1.8, 'G').circ(x, 22.500, 1.8, 'G').outline().px('D', [x + 2, 25], [x + 1, 24], [x - 2, 25]));
    s.draw(part().rect(8, 9, 18, 12, 'Y').outline().shade('Y').rect(11, 9, 11, 12, 'O').rect(15, 9, 15, 12, 'O'));
    return stand(s, mid('tonkatsu', { mood: 'happy', arms: 'none' }), 13, 31);
  }],

  ['egg and flour', () => {
    const s = scene(S, S, 'C');
    s.dots('W', 8, 6, { x0: 3, y0: 3, y1: 26 }).band(27, 39, 'N').band(27, 27, 'K').band(28, 28, 'A').rect(0, 33, 3, 33, 'A').rect(35, 36, 39, 36, 'A');
    // the flour bag, with an ear of wheat on it
    const bag = part().poly([[4, 6], [19, 6], [21, 34], [2, 34]], 'A').rect(5, 2, 18, 6, 'A').outline();
    bag.edge('A', 'N', 'r', { depth: 2, against: 'K' }).rect(4, 7, 19, 7, 'K').rect(5, 3, 10, 3, 'W');
    bag.rect(11, 12, 11, 23, 'O');
    for (const y of [11, 14, 17]) bag.rows(8, y, ['.Y...Y.', 'YYO.YYO', '.YO.YO.']);
    bag.rows(10, 9, ['.Y.', 'YYO', 'YYO']);
    // whisk standing in the bowl
    const w = part(), wire = part();
    rell(wire, 28, 17, 9, 4.8, -62, 'S').outline();
    rell(wire, 28, 17, 8.2, 2.6, -62, 'K'); rell(wire, 28, 17, 7.4, 1.5, -62, 'W');
    w.line(36, 2, 33, 8, 'R', 4).outline().edge('R', 'U', 'br', { against: 'K' }).px('M', [35, 2], [35, 3], [34, 4], [34, 5], [33, 6]);
    const bowl = part().where((x, y) => y >= 26 && ((x - 24) / 14.3) ** 2 + ((y - 26) / 11.5) ** 2 <= 1, 'B').ell(24, 26, 14.3, 5.4, 'B').outline();
    bowl.edge('B', 'V', 'br', { depth: 2, against: 'K' }).ell(24, 26, 12.7, 4.4, 'K').ell(24, 26.2, 12, 3.6, 'W').ell(21, 26, 4.4, 2.4, 'Y').shade('Y', 'O').px('W', [19, 25], [20, 25]);
    bowl.rect(12, 30, 12, 31, 'C').px('C', [13, 32], [13, 33]);
    for (const [x, y] of [[17, 32], [23, 33], [29, 32]]) bowl.rect(x, y, x + 1, y + 1, 'C');
    // the empty shell halves
    const shell = part().ell(6.5, 32, 5.5, 5.5, 'W').where((x, y) => y < 30 + [0, 1, 2, 1][x % 4], '.').outline().shade('W', 'S', { depth: 2 });
    return s.draw(bag).draw(wire).draw(w).draw(bowl).draw(shell);
  }],

  ['pickled plum', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => y < 28 && x % 8 < 2, 'O').band(28, 39, 'G').band(28, 28, 'K').rect(1, 32, 5, 32, 'D').rect(34, 34, 38, 34, 'D').rect(0, 37, 6, 37, 'D').rect(33, 38, 37, 38, 'D');
    const rice = part().ell(19.5, 20, 16, 9.5, 'W').rect(4, 17, 35, 20, 'W').outline();
    rice.edge('W', 'S', 'r', { depth: 2, against: 'K' });
    for (const [x, y] of [[6, 17], [9, 15], [9, 19], [29, 15], [31, 18], [13, 18], [26, 19], [19, 19]]) rice.rect(x, y, x + 1, y, 'S');
    // a wrinkly salted plum, sunk into the rice on a green leaf
    const plum = part().ell(19.5, 10, 8.8, 6.6, 'R').outline();
    crescent(plum, 'R', 'U', 19.5, 10, 8.8, 6.6, 2);
    plum.curve([20, 4], [17, 5], [16, 9], 'U').curve([21, 5], [22, 9], [20, 13], 'U').curve([24, 6], [26, 8], [25, 11], 'U').curve([13, 10], [13, 12], [16, 13], 'U');
    plum.px('W', [14, 6], [15, 6], [13, 7]).px('M', [16, 5], [12, 8], [12, 9], [18, 8], [18, 9], [23, 8], [23, 9], [15, 11]);
    const leaf = part().poly([[6, 10], [13, 9], [26, 9], [33, 10], [28, 15], [11, 15]], 'G').outline().edge('G', 'D', 'b', { depth: 2, against: 'K' });
    leaf.px('D', [9, 11], [30, 11]);
    const b = part().where((x, y) => y >= 20 && ((x - 19.5) / 17) ** 2 + ((y - 20) / 15.5) ** 2 <= 1, 'B').rect(13, 34, 26, 37, 'B').outline();
    b.edge('B', 'V', 'br', { depth: 3, against: 'K' }).rect(3, 20, 36, 21, 'C').rect(2, 22, 37, 22, 'K').rect(3, 20, 14, 20, 'W').rect(14, 34, 25, 34, 'K');
    for (const x of [9, 16, 23, 30]) b.rows(x - 1, 25, ['.W.', 'WCW', '.W.']);
    b.rect(8, 30, 28, 30, 'C');
    return s.draw(rice).draw(leaf).draw(plum).draw(b);
  }],

  ['lemon wedge and parsley', () => {
    const s = scene(S, S, 'R');
    s.checker(0, 39, 10, 'R', 'M');
    const d = part().ell(19.5, 29, 18.5, 9, 'W').outline();
    crescent(d, 'W', 'S', 19.5, 29, 18.5, 9, 1.5);
    d.where((x, y) => { const q = ((x - 19.5) / 15) ** 2 + ((y - 28) / 6.4) ** 2; return q <= 1 && q > 0.86; }, 'B');
    // a curly sprig of parsley behind, one ruffle at a time
    const h = part().line(35, 27, 29, 12, 'G', 2).line(37, 17, 34, 24, 'G').outline();
    for (const [x, y, r] of [[28, 5, 3.4], [36, 9, 2.6], [22, 9, 3], [30, 11, 3.6], [36, 17, 2.6]]) {
      const l = part().circ(x, y, r, 'G').px('G', [x - Math.ceil(r), y - 1], [x + 1, y - Math.ceil(r)], [x + Math.ceil(r), y + 1]).outline().edge('G', 'D', 'br', { against: 'K' });
      h.draw(l.px('D', [x, y], [x - 1, y - 1], [x + 1, y - 1]));
    }
    // the wedge: a half round of lemon, cut side to us
    const cx = 17, cy = 14, l = part().where((x, y) => y >= cy && Math.hypot(x - cx, y - cy) <= 16.4, 'Y').outline();
    l.where((x, y) => l.get(x, y) === 'Y' && Math.hypot(x - cx, y - cy) <= 13.8, 'W');
    l.where((x, y) => { const a = (Math.atan2(y - cy - 2, x - cx) * 180) / Math.PI, q = Math.hypot(x - cx, y - cy - 1); return y > cy + 1 && q < 11.6 && q > 2 && a >= 0 && a <= 180 && Math.abs(((a + 180) % 45) - 0) * q > 48 && (45 - ((a + 180) % 45)) * q > 48; }, 'Y');
    l.where((x, y) => l.get(x, y) === 'Y' && Math.hypot(x - cx, y - cy) > 14 && (x - cx) + (y - cy) * 0.7 > 9, 'O');
    l.px('W', [7, 18], [8, 18], [13, 22], [13, 23], [20, 22], [24, 18], [25, 18]);
    return s.draw(d).draw(h).draw(l);
  }],

  ['tonkatsu by the toaster', () => {
    const s = scene(S, S, 'V').where((x, y) => y < 29 && x % 7 === 3 && y % 7 === 3, 'P').band(29, 29, 'K').band(30, 39, 'N').rect(0, 34, 39, 34, 'A');
    // the warm glow the toaster gives off
    s.where((x, y) => y < 29 && Math.hypot(x - 27, y - 15) < 16, 'B');
    const slice = (x, y) => part().rrect(x, y, x + 8, y + 11, 2, 'A').outline().shade('A').rect(x + 2, y + 2, x + 3, y + 3, 'W');
    s.draw(slice(20, 5)).draw(slice(28, 3));
    const t = part().rrect(17, 14, 38, 33, 4, 'C').outline().shade('C', 'B', { depth: 2 }).rect(20, 15, 34, 15, 'W');
    t.rrect(20, 20, 32, 29, 1, 'K').rect(21, 21, 31, 28, 'R');
    for (const y of [22, 24, 26]) t.rect(21, y, 31, y, 'Y');
    t.rect(35, 20, 36, 25, 'K').rect(35, 21, 36, 22, 'R');
    s.draw(t).draw(part().rect(19, 35, 22, 35, 'K').rect(33, 35, 36, 35, 'K'));
    return stand(s, mid('tonkatsu', { mood: 'happy', arms: 'up' }), 11, 37).swap('U', 'K');
  }],
];
