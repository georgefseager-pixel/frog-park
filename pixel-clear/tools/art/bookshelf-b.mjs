// On the Bookshelf, second half: everybody budge up. 44 x 44.
// The five plushies and the blob squashed up together on their shelf. Every one
// of them comes from corner-kit.mjs, so they look the same in all the pictures.
import { scene, layer, RAMP } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A row of book spines standing on row `base`, from column x: [width, height, colour, band colour].
const books = (l, x, base, specs) => {
  for (const [w, h, c, band] of specs) {
    const top = base - h + 1;
    l.rect(x - 1, top - 1, x + w, base, 'K').rect(x, top, x + w - 1, base, c);
    if (w > 2) l.rect(x + w - 1, top, x + w - 1, base, RAMP[c][1]);
    if (band) { l.rect(x, top + 2, x + w - 1, top + 2, band); if (h > 11) l.rect(x, base - 3, x + w - 1, base - 3, band).rect(x, top + 4, x + w - 1, top + 4, band); }
    x += w + 1;
  }
  return l;
};

// A wooden shelf board, from row y down to row y1, lit along its front edge.
const board = (l, y, y1 = y + 3) => l.band(y, y1, 'N').band(y, y, 'K').band(y + 1, y + 1, 'A');

// A plump cushion with pinched corners, and a button.
const cushion = (x0, y0, x1, y1, c, dot) => {
  const l = part().rrect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 1, c);
  for (const [x, d] of [[x0, 1], [x1, -1]]) for (const [y, e] of [[y0, 1], [y1, -1]]) l.px(c, [x, y], [x + d, y], [x + 2 * d, y], [x, y + e], [x, y + 2 * e]);
  l.outline().swap(c, RAMP[c][1], (x, y) => (y === y1 - 1 && x > x0 + 1) || (y === y1 && x > x0 + 2) || x >= x1 - 1);
  if (dot) l.dots(dot, 6, 3, { x0: x0 + 3, y0: y0 + 2, y1: y1 - 2, only: c });
  return l.px('W', [x0 + 2, y0 + 2], [x0 + 3, y0 + 2]);
};

// Everything on a layer in one colour: a shadow or a silhouette.
const flat = (l, c) => Object.assign(l.clone().where((x, y) => l.get(x, y) !== null, c), { cx: l.cx });

export const pictures = [
  ['shelf from far away', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 1, y0: 2 });
    s.band(39, 43, 'U').band(39, 39, 'K').band(43, 43, 'O');
    const c = part().rect(3, 2, 40, 41, 'N').outline().rect(3, 2, 40, 2, 'A').rect(3, 3, 3, 41, 'A').rect(40, 3, 40, 41, 'K');
    for (const [a, b, col] of [[4, 10, 'V'], [14, 24, 'C'], [28, 32, 'V'], [36, 39, 'V']]) {
      c.rect(4, a, 38, b, col).rect(4, a - 1, 38, a - 1, 'K').rect(4, b + 1, 38, b + 1, 'A').rect(4, b + 2, 38, b + 2, 'N');
    }
    books(c, 5, 10, [[2, 5, 'R'], [3, 6, 'Y', 'O'], [2, 4, 'G'], [2, 6, 'P'], [3, 5, 'W', 'R']]);
    books(c, 28, 10, [[2, 6, 'G'], [2, 5, 'R'], [3, 4, 'Y', 'O']]);
    c.rect(22, 8, 25, 10, 'O').rect(22, 8, 25, 8, 'R').rows(21, 4, ['.GG.G.', 'GGDGGD', '.GDGD.', '..GD..']);
    books(c, 5, 32, [[3, 4, 'P', 'M'], [2, 4, 'O'], [2, 3, 'R']]);
    books(c, 25, 32, [[2, 4, 'Y'], [3, 4, 'R', 'W'], [2, 3, 'G'], [3, 4, 'B', 'C']]);
    c.rect(17, 31, 22, 32, 'W').rect(16, 30, 21, 30, 'R').px('S', [22, 32], [22, 31]);
    books(c, 14, 39, [[2, 3, 'G'], [3, 3, 'M'], [2, 2, 'B'], [2, 3, 'W']]);
    c.rect(28, 37, 36, 39, 'O').rect(28, 37, 36, 37, 'Y').rect(5, 37, 10, 39, 'S').rect(5, 37, 10, 37, 'W');
    c.draw(tiny('bigpengin'), 4, 14).draw(tiny('pengin'), 12, 18).draw(tiny('ebi'), 19, 17).draw(tiny('neko'), 24, 17).draw(tiny('tonkatsu'), 31, 17);
    return s.draw(c);
  }],

  ['group photo with a timer', () => {
    const s = scene(S, S, 'C');
    s.band(37, 43, 'P').band(37, 37, 'K').band(38, 38, 'M');
    s.curve([0, 1], [22, 8], [43, 1], 'K');
    for (const [x, y, c] of [[2, 3, 'R'], [9, 4, 'Y'], [16, 5, 'G'], [23, 5, 'M'], [30, 4, 'B'], [37, 3, 'O']]) s.rect(x, y, x + 4, y, c).rect(x + 1, y + 1, x + 3, y + 1, c).px(c, [x + 2, y + 2]);
    // speed lines behind the two who are late
    s.rect(39, 13, 43, 13, 'W').rect(41, 18, 43, 18, 'W').rect(40, 22, 43, 22, 'W');
    const legs = part().line(8, 22, 2, 40, 'N', 1).line(9, 22, 3, 40, 'N', 1).line(10, 22, 15, 40, 'N', 1).line(11, 22, 16, 40, 'N', 1).rect(8, 20, 11, 24, 'N').outline();
    legs.swap('N', 'A', (x, y) => (x < 8 && legs.get(x - 1, y) === 'K') || (x === 8 && y > 21));
    const cam = part().rrect(2, 11, 13, 20, 1, 'S').rect(4, 9, 8, 10, 'S').rect(14, 13, 16, 18, 'V').rect(17, 12, 18, 19, 'S').outline();
    cam.shade('S', 'V').rect(2, 16, 12, 18, 'U').rect(5, 13, 8, 14, 'K').px('W', [3, 12], [4, 12], [5, 9], [17, 13]).px('C', [18, 14], [18, 15], [18, 16], [17, 15]);
    // the timer light, blinking away on top
    cam.rect(11, 9, 12, 10, 'R').px('K', [11, 8], [12, 8], [10, 9], [10, 10], [13, 9], [13, 10]);
    s.draw(legs).draw(cam);
    stand(s, mid('pengin', { mood: 'happy' }), 30, 25);
    stand(s, mid('tonkatsu', { mood: 'happy' }), 33, 40);
    stand(s, mid('blob'), 20, 41);
    return s;
  }],

  ['tonkatsu holds the ladder', () => {
    const s = scene(S, S, 'V');
    books(s, 0, 38, [[8, 34, 'P', 'M'], [17, 37, 'B', 'C'], [9, 31, 'D', 'G'], [8, 35, 'U', 'R']]);
    
    board(s, 39, 43);
    const l = part();
    for (let y = 6; y <= 38; y += 5) l.rect(10, y, 24, y + 1, 'A');
    l.rect(9, 2, 10, 41, 'A').rect(24, 2, 25, 41, 'A').outline().shade('A', 'N');
    s.draw(l);
    s.swap('B', 'C', (x, y) => y > 32);
    stand(s, mid('ebi'), 17, 24);
    stand(s, mid('tonkatsu', { arms: 'up' }), 33, 41);
    return s;
  }],

  ['tea in thimbles', () => {
    const s = scene(S, S, 'B');
    s.stripes('V', 8, 1);
    s.curve([0, 2], [22, 10], [43, 2], 'W');
    for (const [x, y, c, d] of [[5, 4, 'R', 'U'], [16, 6, 'Y', 'O'], [27, 6, 'M', 'R'], [38, 4, 'G', 'D']]) {
      const b = part().circ(x, y, 3.3, c).outline().shade(c, d).px('K', [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]); s.draw(b);
    }
    board(s, 38, 43);
    stand(s, mid('neko'), 8, 39);
    stand(s, mid('pengin'), 36, 39);
    const r = part().rect(17, 28, 27, 38, 'R').rrect(13, 25, 31, 27, 1, 'A').rrect(14, 39, 30, 41, 1, 'A').outline().shade('A', 'N').rect(26, 28, 27, 38, 'U');
    for (const y of [30, 33, 36]) r.rect(17, y, 27, y, 'U');
    const th = (x) => part().rect(x, 18, x + 6, 18, 'S').rect(x, 19, x + 6, 20, 'S').rect(x + 1, 21, x + 5, 24, 'S').outline().shade('S', 'V').rect(x + 1, 18, x + 5, 18, 'O').px('W', [x, 19], [x + 1, 19], [x + 1, 21], [x + 3, 21], [x + 2, 23], [x + 4, 23], [x, 18]);
    s.draw(r).draw(th(14)).draw(th(24));
    for (const x of [17, 27]) s.px('W', [x, 15], [x + 1, 14], [x + 1, 13], [x, 12]);
    return s;
  }],

  ['snowed in on the shelf', () => {
    const s = scene(S, S, 'V');
    for (const [x, y] of [[5, 5], [10, 4], [15, 6], [18, 11], [4, 13], [18, 17], [26, 5], [31, 3], [36, 5], [39, 9], [35, 11], [38, 14], [26, 12]]) s.px('W', [x, y]);
    s.rect(0, 0, 43, 1, 'N').rect(0, 2, 43, 2, 'K').rect(0, 0, 1, 30, 'N').rect(2, 2, 2, 30, 'K').rect(42, 0, 43, 30, 'N').rect(41, 2, 41, 30, 'K').rect(21, 2, 23, 30, 'N').rect(20, 3, 20, 30, 'K').rect(24, 3, 24, 30, 'K').rect(0, 0, 43, 0, 'A');
    s.ell(11, 20, 10, 6, 'W').ell(35, 19, 9, 7, 'W');
    s.rect(3, 3, 7, 3, 'W').rect(3, 4, 4, 4, 'W').rect(36, 3, 40, 3, 'W').rect(39, 4, 40, 4, 'W');
    s.rect(0, 26, 43, 43, 'U');
    stand(s, mid('bigpengin'), 12, 27);
    stand(s, mid('ebi'), 28, 24);
    stand(s, mid('pengin', { mood: 'asleep' }), 6, 34);
    stand(s, mid('neko'), 20, 30);
    stand(s, mid('tonkatsu'), 34, 31);
    board(s, 36, 43);
    // the sock: cuff on the right, heel top left, toe hanging over the edge
    const k = part().rrect(1, 28, 38, 36, 3, 'C').rrect(1, 28, 13, 42, 4, 'C').rect(6, 30, 38, 36, 'C').rrect(38, 27, 42, 37, 1, 'W').outline();
    k.swap('C', 'R', (x, y) => (x > 13 && (x - 14) % 6 < 3) || (x <= 13 && y > 34 && y < 37));
    k.swap('C', 'Y', (x, y) => x + (y - 28) < 9 || y > 38).shade('Y');
    k.shade('C').shade('R').shade('W').rect(39, 30, 41, 30, 'S').rect(39, 33, 41, 33, 'S');
    s.draw(k);
    return s;
  }],

  ['big pengin as a sofa', () => {
    const s = scene(S, S, 'P');
    s.stripes('M', 8, 1, { lean: 0 });
    s.band(37, 43, 'C').band(37, 37, 'K').band(38, 38, 'W').band(42, 43, 'U');
    s.draw(big('bigpengin'), 6, 1);
    stand(s, mid('pengin', { mood: 'asleep' }), 6, 41);
    stand(s, mid('tonkatsu', { mood: 'asleep' }), 36, 41);
    stand(s, mid('neko', { mood: 'asleep' }), 21, 43);
    return s;
  }],

  ['puppet show', () => {
    const s = scene(S, S, 'D');
    s.dots('G', 6, 6, { x0: 2, y0: 2 });
    s.band(37, 43, 'N').band(37, 37, 'K').band(38, 38, 'A').band(41, 41, 'A');
    const t = part().rect(5, 5, 38, 38, 'R').outline().rect(9, 9, 34, 25, 'V').rect(8, 26, 35, 26, 'K');
    t.sprinkle('Y', 7, 3, { only: 'V', y0: 11, y1: 22 });
    t.swap('R', 'U', (x, y) => y > 26 && x % 5 === 0).rect(4, 27, 39, 28, 'Y').rect(4, 29, 39, 29, 'K').rect(4, 28, 39, 28, 'O').rect(4, 26, 39, 26, 'K');
    t.rows(5, 10, ['RURRK', 'RURRK', 'RURRK', 'RURRK', 'RURRK', 'RURRK', 'RURK.', 'YYYK.', 'RURK.', 'RURK.', 'RURRK', 'RURRK', 'RURRK', 'RURRK', 'RURRK', 'RURRK']);
    t.rows(34, 10, ['KRRUR', 'KRRUR', 'KRRUR', 'KRRUR', 'KRRUR', 'KRRUR', '.KRUR', '.KYYY', '.KRUR', '.KRUR', 'KRRUR', 'KRRUR', 'KRRUR', 'KRRUR', 'KRRUR', 'KRRUR']);
    s.draw(t);
    // the awning
    const a = part();
    for (let i = 0; i < 9; i++) a.rect(2 + i * 4, 2, 5 + i * 4, 7, i % 2 ? 'W' : 'R').rect(3 + i * 4, 8, 4 + i * 4, 8, i % 2 ? 'W' : 'R');
    a.shift(2, 0).outline().shade('W').shade('R', 'U', { sides: 'b' }); s.draw(a);
    // two sock puppets having a chat
    const p = part().rect(12, 17, 16, 25, 'C').rrect(12, 12, 20, 17, 2, 'C').outline().shade('C').rect(16, 15, 20, 15, 'R').px('K', [16, 13], [14, 12]).px('W', [15, 13]).rect(12, 21, 15, 21, 'W').rect(12, 23, 15, 23, 'W').px('O', [13, 11], [14, 10], [12, 11], [12, 10]);
    const q = part().rect(27, 18, 31, 25, 'M').rrect(23, 13, 31, 18, 2, 'M').rect(29, 11, 30, 12, 'M').outline().shade('M').rect(23, 16, 27, 16, 'U').px('K', [27, 14]).px('W', [28, 14]).rect(27, 21, 30, 21, 'P').rect(27, 23, 30, 23, 'P');
    s.draw(p).draw(q);
    stand(s, mid('neko'), 9, 42);
    stand(s, mid('pengin'), 35, 42);
    return s;
  }],

  ['dusting day', () => {
    const s = scene(S, S, 'B');
    books(s, 0, 38, [[6, 28, 'P', 'O'], [5, 33, 'D', 'G']]);
    board(s, 38, 43).swap('A', 'O');
    s.draw(big('neko', { mood: 'happy', arms: 'in' }), 0, 11);
    // the duster: a fan of feathers on a stick
    s.draw(part().line(43, 0, 38, 5, 'N', 2).outline());
    for (const [deg, len, c] of [[88, 15, 'P'], [178, 15, 'P'], [109, 17, 'M'], [157, 17, 'M'], [133, 18, 'P']]) {
      const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), f = part();
      f.where((x, y) => { const dx = x - 37, dy = y - 6, u = dx * co + dy * si, v = dy * co - dx * si; return ((u - len / 2) / (len / 2)) ** 2 + (v / 3.1) ** 2 <= 1; }, c).outline().shade(c, c === 'M' ? 'R' : 'V');
      s.draw(f.line(37, 6, 37 + co * (len - 4), 6 + si * (len - 4), 'W'));
    }
    s.draw(part().circ(37.5, 5.5, 1.6, 'Y').outline().px('O', [38, 6], [38, 5], [37, 6]));
    // the sneeze, in puffs
    const d = part();
    for (const [x, y, r] of [[41, 27, 3], [35, 28, 3.6], [41, 33, 4], [34, 34, 4.4], [40, 39, 4], [32, 39, 3.3], [27, 36, 2.8], [23, 37, 1.6]]) d.draw(part().circ(x, y, r, 'W').outline('S').shade('W'));
    s.draw(d.outline());
    for (const [x, y] of [[41, 11], [41, 22], [16, 5], [21, 2], [29, 1], [14, 9]]) s.px('W', [x, y], [x + 1, y]);
    return s;
  }],

  ['bath in a teapot', () => {
    const s = scene(S, S, 'M');
    s.stripes('W', 8, 1, { lean: 0 }).stripes('W', 8, 1, { lean: 8 });
    for (let y = 4; y < 36; y += 8) s.band(y, y, 'W');
    s.band(37, 43, 'A').band(37, 37, 'K').band(38, 38, 'W');
    const spout = part().poly([[10, 36], [2, 27], [1, 20], [5, 20], [7, 26], [13, 28]], 'B').outline().shade('B').px('C', [2, 21], [3, 21], [3, 24], [3, 25], [4, 26]);
    const handle = part().arc(35.5, 28, 5.5, 5.5, -90, 90, 'B', 3).outline().shade('B').px('C', [36, 22], [37, 22]);
    s.draw(spout).draw(handle);
    const foam = part().ell(21.5, 23, 14.5, 3, 'W').outline();
    s.draw(foam);
    stand(s, mid('pengin', { mood: 'happy', arms: 'in' }), 15, 28);
    stand(s, mid('ebi'), 28, 29);
    const b = part().ell(21.5, 30, 15, 11.5, 'B').rect(0, 0, 43, 24, '.').rect(14, 41, 29, 41, 'B').outline();
    b.swap('K', 'B', (x, y) => y === 24 && x > 9 && x < 34);
    b.shade('B', 'V', { depth: 2, against: 'K' });
    b.rect(8, 23, 35, 24, 'C').rect(7, 22, 36, 22, 'K').rect(6, 23, 6, 24, 'K').rect(7, 23, 7, 24, 'C').rect(36, 23, 36, 24, 'B').rect(37, 23, 37, 24, 'K').rect(7, 25, 36, 25, 'K');
    for (const [x, y] of [[14, 32], [22, 35], [29, 31]]) b.rows(x - 2, y - 2, ['.WWW.', 'WWWWW', 'WWYWW', 'WWWWW', '.WWW.']).px('B', [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    b.px('W', [10, 28], [10, 29], [11, 27]);
    s.draw(b);
    // suds over the rim, and bubbles
    const f = part();
    for (const [x, y, r] of [[21, 23.5, 3], [17.5, 25, 1.9], [24.5, 25.5, 1.9], [34, 23, 2], [8, 23, 2]]) f.circ(x, y, r, 'W');
    s.draw(f.outline());
    for (const [x, y, r] of [[20, 5, 2.6], [37, 9, 3.3], [5, 11, 2.4], [40, 2, 1.5], [11, 4, 1.5]]) { const u = part().circ(x, y, r, 'C').outline().px('W', [x - 1, y - 1]); s.draw(u); }
    return s;
  }],

  ['five little shadows', () => {
    const s = scene(S, S, 'V');
    s.circ(21.5, 16, 25, 'B').circ(21.5, 16, 23, 'O').circ(21.5, 16, 21, 'Y');
    board(s, 37, 43);
    // tall soft shadows, two shades of brown by turns so that each keeps its shape
    s.rect(1, 20, 9, 36, 'N').ell(5, 20, 4, 7, 'N').rect(0, 16, 8, 17, 'N');
    s.rect(18, 25, 26, 36, 'N').ell(22, 26, 4.4, 4, 'N').rows(18, 19, ['N.......N', 'NN.....NN', 'NNN...NNN', 'NNNNNNNNN']);
    s.rect(35, 28, 43, 36, 'N').ell(39, 28, 4.4, 5.5, 'N');
    s.rect(10, 25, 17, 36, 'U').ell(13.5, 25, 4, 6, 'U');
    s.rect(27, 24, 34, 36, 'U').ell(30.5, 24, 4, 4.5, 'U').rows(27, 13, ['.UU..UU.', 'UUU..UUU', 'UUU..UUU', 'UUU..UUU', 'UUU..UUU', '.UU..UU.', '.UUUUUU.', '..UUUU..']);
    const p = part().poly([[19, 3], [24, 3], [28, 9], [15, 9]], 'R').outline().shade('R').px('M', [19, 4], [20, 4], [18, 5], [18, 6], [17, 7]).rect(18, 10, 25, 10, 'W').rect(20, 11, 23, 11, 'W').rect(21, 0, 22, 2, 'K');
    s.draw(p);
    for (const [who, x] of [['bigpengin', 6], ['pengin', 14], ['neko', 22], ['ebi', 31], ['tonkatsu', 39]]) stand(s, tiny(who), x, 41);
    return s;
  }],

  ['sleeping bag row', () => {
    const s = scene(S, S, 'N');
    for (let y = 0; y < S; y += 6) s.band(y, y, 'U');
    const bag = (x0, y0, x1, y1, c, c2) => {
      const l = part().rrect(x0, y0, x1, y1, 3, c).rect(x0, y0, x1, y0 + 3, c).outline();
      l.shade(c).dots(c2, 4, 4, { x0: x0 + 2, y0: y0 + 5, only: c }).rect(x0, y0, x1, y0 + 1, c2);
      return l;
    };
    stand(s, mid('pengin', { mood: 'asleep' }), 7, 18); stand(s, mid('ebi', { mood: 'asleep' }), 21, 21); stand(s, mid('neko', { mood: 'asleep' }), 35, 17);
    s.draw(bag(1, 11, 13, 25, 'R', 'M')).draw(bag(16, 16, 26, 27, 'P', 'M')).draw(bag(29, 13, 42, 25, 'B', 'C'));
    stand(s, mid('tonkatsu', { mood: 'asleep' }), 11, 39); stand(s, mid('bigpengin', { mood: 'asleep' }), 32, 43);
    s.draw(bag(3, 35, 19, 45, 'D', 'G')).draw(bag(22, 31, 41, 45, 'Y', 'O'));
    return s;
  }],

  ["ebi's leaf collection", () => {
    const s = scene(S, S, 'P');
    s.stripes('V', 6, 1, { lean: 0 });
    s.band(38, 43, 'N').band(38, 38, 'K').band(39, 39, 'A');
    const f = part().rect(2, 2, 41, 22, 'N').outline().rect(2, 2, 41, 2, 'A').rect(2, 2, 2, 22, 'A').rect(4, 4, 39, 20, 'K').rect(5, 5, 38, 19, 'W').rect(5, 5, 38, 5, 'S');
    s.draw(f);
    const maple = part().rows(6, 8, ['....R....', '.R.RRR.R.', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '.RRRRRRR.', '...RRR...', '....N....', '....N....']).outline().edge('R', 'U', 'br', { against: 'K' }).line(10, 10, 10, 13, 'M');
    const ginkgo = part().rows(17, 8, ['.YYY.YYY.', 'YYYYYYYYY', 'YYYYYYYYY', '.YYYYYYY.', '..YYYYY..', '...YYY...', '....Y....', '....N....', '....N....']).outline().edge('Y', 'O', 'br', { against: 'K' }).px('O', [21, 10], [21, 11]);
    const beech = part().ell(33, 11.5, 3.6, 4.6, 'G').px('G', [33, 6]).rect(33, 16, 33, 17, 'N').outline().shade('G').line(33, 9, 33, 15, 'D').px('D', [32, 11], [31, 10], [34, 11], [35, 10], [32, 14], [31, 13], [34, 14], [35, 13]);
    s.draw(maple).draw(ginkgo).draw(beech);
    for (const x of [10, 21, 33]) s.rect(x, 6, x + 1, 7, 'M');
    stand(s, mid('ebi', { mood: 'happy' }), 30, 41);
    stand(s, mid('blob'), 12, 41);
    s.draw(part().rows(9, 26, ['.OO.O.', 'OOOOOO', '.OOOO.', '..NO..']).outline().px('R', [14, 27], [13, 28], [12, 29]));
    return s;
  }],

  ['pillow in the corner', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => x > 22, 'B').where((x, y) => y > 29 + Math.abs(x - 22) * 0.3, 'N').where((x, y) => Math.round(y - Math.abs(x - 22) * 0.3) === 29, 'K').rect(22, 0, 22, 28, 'K');
    for (let y = 3; y < 28; y += 6) for (let x = 3; x < 44; x += 6) if (Math.abs(x - 22) > 1) s.px(x < 22 ? 'W' : 'C', [x, y]);
    s.draw(cushion(3, 10, 18, 26, 'P', 'V')).draw(cushion(26, 11, 41, 27, 'G', 'Y'));
    stand(s, mid('ebi'), 22, 27);
    s.draw(cushion(1, 31, 21, 40, 'R', 'M')).draw(cushion(23, 32, 42, 41, 'M', 'W'));
    stand(s, mid('pengin'), 9, 34);
    stand(s, mid('tonkatsu'), 35, 35);
    stand(s, mid('neko', { mood: 'asleep' }), 22, 42);
    return s;
  }],
  ['moon through the bookshelf', () => {
    const s = scene(S, S, 'V');
    s.circ(22, 16, 16, 'B').circ(22, 16, 14.6, 'Y');
    s.swap('Y', 'O', (x, y) => Math.hypot(x - 19.5, y - 13.5) > 14.6).circ(13, 9, 1.6, 'O').circ(29, 6, 2.2, 'O').circ(24, 11, 1.2, 'O').px('W', [16, 4], [17, 4], [15, 5], [14, 6]);
    for (const [x, y] of [[4, 4], [7, 12], [39, 5], [37, 14], [4, 18], [40, 20]]) s.px('W', [x, y], [x + 1, y]);
    stand(s, mid('neko', { mood: 'asleep' }), 9, 32); stand(s, mid('blob'), 22, 32); stand(s, mid('ebi', { mood: 'asleep' }), 35, 32);
    board(s, 32, 35);
    s.band(36, 36, 'K');
    books(s, 0, 43, [[2, 5, 'S'], [4, 6, 'R', 'M'], [3, 5, 'D', 'G'], [5, 6, 'U', 'R'], [3, 4, 'S']]);
    books(s, 28, 43, [[3, 5, 'D', 'G'], [5, 6, 'R', 'M'], [3, 6, 'U', 'R'], [2, 5, 'G', 'D']]);
    return s;
  }],
  ['a gap just your size', () => {
    const s = scene(S, S, 'U');
    s.where((x, y) => y > 8 && Math.abs(x - 21.5) < 5 + (y - 8) * 0.5, 'Y').where((x, y) => y > 8 && Math.abs(x - 21.5) < 3 + (y - 8) * 0.4, 'A').px('W', [21, 13], [18, 17], [24, 19], [20, 23], [23, 27]);
    board(s, 39, 43);
    s.rect(21, 0, 22, 2, 'K').draw(part().poly([[20, 3], [23, 3], [27, 8], [16, 8]], 'C').outline().shade('C').px('W', [20, 4], [19, 5]).rect(20, 9, 23, 9, 'W'));
    stand(s, mid('bigpengin'), 8, 31); stand(s, mid('pengin'), 7, 41);
    stand(s, mid('ebi'), 37, 23); stand(s, mid('tonkatsu'), 35, 31); stand(s, mid('neko'), 35, 41);
    const c = cushion(16, 32, 26, 39, 'M');
    s.draw(c.rows(19, 34, ['WW.WW', 'WWWWW', '.WWW.', '..W..']));
    return s;
  }],
];
