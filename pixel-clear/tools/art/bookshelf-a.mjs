// On the Bookshelf, first half: everybody budge up. 44 x 44.
// The five plushies and the yellow blob, squashed together on a warm wooden shelf.
import { scene, layer, RAMP } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// The shelf they live on: a lit top edge and a brown front, from row y down.
const shelf = (s, y, top = 'A', front = 'N') => {
  s.band(y, y, 'K').band(y + 1, y + 2, top).band(y + 3, 43, front);
  if (y + 5 < 44) s.rect(4, y + 5, 11, y + 5, 'K').rect(27, y + 5, 36, y + 5, 'K');
  return s;
};

// Upright books side by side, standing on row `base`: [width, height, colour, band colour].
const books = (l, x, base, list) => {
  for (const [w, h, c, t] of list) {
    const y = base - h + 1;
    l.rect(x, y, x + w + 1, base, 'K').rect(x + 1, y + 1, x + w, base, c).rect(x + w, y + 1, x + w, base, RAMP[c][1]);
    if (t) l.rect(x + 1, y + 3, x + w, y + 3, t).rect(x + 1, y + 5, x + w, y + 5, t).rect(x + 1, base - 3, x + w, base - 3, t);
    x += w + 1;
  }
  return l;
};

// A book lying flat, spine towards us, its lower edge on row `base`.
const flat = (l, x0, x1, base, h, c, t) => {
  l.rrect(x0, base - h + 1, x1, base, 1, 'K').rect(x0 + 1, base - h + 2, x1 - 1, base - 1, c).rect(x0 + 1, base - 1, x1 - 1, base - 1, RAMP[c][1]);
  if (t) for (const x of [x0 + 3, x0 + 5, x1 - 5, x1 - 3]) l.rect(x, base - h + 2, x, base - 1, t);
  return l;
};

export const pictures = [
  ['pengin and big pengin side by side', () => {
    const s = scene(S, S, 'M').dots('W', 8, 6, { x0: 3, y0: 7, y1: 34 });
    s.band(0, 1, 'N').band(2, 2, 'A').band(3, 3, 'K').band(4, 4, 'U');
    // a little paper garland under the shelf above
    s.curve([0, 5], [11, 9], [22, 5], 'K').curve([22, 5], [33, 9], [43, 5], 'K');
    [[3, 'C'], [9, 'Y'], [15, 'P'], [26, 'O'], [32, 'C'], [38, 'Y']].forEach(([x, c]) => { const y = x === 9 || x === 32 ? 8 : 7; s.rows(x, y, [c.repeat(3), c.repeat(3), `.${c}.`]); });
    shelf(s, 37);
    const pile = part();
    flat(pile, 24, 43, 36, 5, 'B', 'Y');
    flat(pile, 25, 41, 32, 4, 'P', 'W');
    s.draw(pile);
    stand(s, mid('bigpengin'), 12, 36);
    stand(s, mid('pengin', { arms: 'none' }), 33, 28);
    // little Pengin has found a lemon to hug
    const lemon = part().ell(33, 24, 3.4, 2.4, 'Y').px('Y', [29, 24], [37, 24]).outline().shade('Y').px('W', [32, 23]);
    lemon.rect(28, 24, 30, 25, 'G').rect(36, 24, 38, 25, 'G').rect(28, 26, 30, 26, 'K').rect(36, 26, 38, 26, 'K').rect(28, 23, 30, 23, 'K').rect(36, 23, 38, 23, 'K').px('K', [31, 24], [31, 25], [35, 24], [35, 25]);
    return s.draw(lemon);
  }],

  ['five mugs on a tray', () => {
    const s = scene(S, S, 'C').stripes('W', 11, 2, { lean: 0, y1: 16 });
    s.band(16, 16, 'K').checker(17, 43, 4, 'B', 'C');
    const tray = part().rrect(1, 18, 42, 42, 6, 'N').outline().edge('N', 'U', 'b', { against: 'K', depth: 2 }).rrect(3, 19, 40, 38, 5, 'A');
    s.draw(tray);
    const mug = (cx, base, h, c, lo, paint) => {
      const m = part().rrect(cx - 4, base - h, cx + 4, base, 1, c).outline();
      m.edge(c, lo, 'br', { against: 'K' });
      paint(m, cx, base);
      m.rect(cx - 3, base - h, cx + 3, base - h, 'N').rect(cx - 4, base - h - 1, cx + 4, base - h - 1, 'K');
      m.rows(cx + 5, base - 7, ['KKK.', `${c}${c}${c}K`, `KK${c}K`, `KK${c}K`, `${c}${c}${lo}K`, 'KKK.']);
      return m;
    };
    const steam = (x, y) => s.px('S', [x, y], [x + 1, y - 1], [x + 1, y - 2], [x, y - 3], [x, y - 4], [x + 1, y - 5], [x + 1, y - 6]);
    steam(10, 9); steam(14, 10); steam(29, 8); steam(32, 7);
    const eyes = (m, x, y) => m.rect(x - 2, y, x - 2, y + 1, 'K').rect(x + 2, y, x + 2, y + 1, 'K').px('M', [x - 3, y + 2], [x + 3, y + 2]);
    // back row: Neko and Big Pengin
    s.draw(mug(11, 24, 10, 'W', 'S', (m, x, b) => {
      m.rows(x - 5, b - 13, ['.K.......K.', 'KWK.....KNK', 'KMWK...KNMK']).rect(x + 1, b - 9, x + 4, b - 7, 'N').px('N', [x + 4, b - 6]);
      eyes(m, x, b - 6); m.px('M', [x, b - 4]).px('K', [x, b - 3]);
    }));
    s.draw(mug(31, 24, 13, 'G', 'D', (m, x, b) => {
      m.rect(x - 4, b - 5, x + 4, b - 1, 'W').rect(x - 3, b - 5, x - 2, b - 1, 'R').rect(x + 2, b - 5, x + 3, b - 1, 'R').rect(x, b - 5, x, b - 1, 'R').rect(x - 4, b - 6, x + 4, b - 6, 'K');
      m.rect(x - 4, b - 11, x + 4, b - 11, 'W').rect(x - 6, b - 10, x, b - 10, 'R').rect(x - 6, b - 9, x - 1, b - 9, 'K').px('K', [x - 7, b - 10], [x - 6, b - 11]);
      m.rect(x - 2, b - 9, x - 2, b - 8, 'K').rect(x + 2, b - 9, x + 2, b - 8, 'K').rect(x - 1, b - 8, x + 1, b - 8, 'Y').rect(x - 1, b - 7, x + 1, b - 7, 'O');
    }));
    // front row: Pengin, Ebi, Tonkatsu
    s.draw(mug(6, 37, 10, 'G', 'D', (m, x, b) => { m.ell(x, b, 3.3, 3.4, 'W').rect(x - 5, b + 1, x + 5, b + 5, '.').rect(x - 3, b + 1, x + 3, b + 1, 'K').px('K', [x - 4, b + 1], [x + 4, b + 1]); eyes(m, x, b - 7); m.rect(x - 1, b - 6, x + 1, b - 6, 'Y').rect(x - 1, b - 5, x + 1, b - 5, 'O'); }));
    s.draw(mug(20, 37, 10, 'Y', 'O', (m, x, b) => { m.rows(x - 4, b - 15, ['.KKK.KKK.', 'KRRKKRRUK', 'KRRUKRRUK', '.KRUKRUK.']); eyes(m, x, b - 6); m.px('K', [x, b - 3]); }));
    s.draw(mug(34, 37, 10, 'O', 'N', (m, x, b) => { eyes(m, x, b - 6); m.rows(x - 1, b - 5, ['MMM', 'UMU']).px('Y', [x - 3, b - 8], [x + 3, b - 1], [x - 2, b - 1], [x + 1, b - 8]); }));
    return s;
  }],

  ['neko hides behind the atlas', () => {
    const s = scene(S, S, 'Y').stripes('O', 8, 1, { lean: 0 });
    s.band(0, 1, 'N').band(2, 2, 'K');
    shelf(s, 39);
    stand(s, big('neko'), 21, 38);
    const a = part().rect(6, 17, 35, 37, 'R').outline().rect(7, 37, 35, 37, 'W').shade('R', 'U');
    a.rect(6, 17, 8, 37, 'U').rect(9, 17, 9, 36, 'K').rect(6, 21, 8, 21, 'Y').rect(6, 33, 8, 33, 'Y').rect(10, 36, 35, 36, 'K');
    // gold corners
    a.rows(32, 17, ['YYYY', '.YYY', '..YY', '...Y']).rows(32, 32, ['...Y', '..YY', '.YYY', 'YYYY']);
    const g = part().circ(22, 26.5, 8, 'B').outline();
    g.edge('B', 'V', 'br', { against: 'K' });
    g.rows(15, 20, ['...GGG.....', '..GGGGG..GG', '.GGGGG..GGG', '..GGG..GGGG', '...G...GG.G', '....GG..GGG', '....GGG..GG', '....GGGG..G', '....GGG....', '.....GG..GG', '.....G...GG', '...........']);
    g.swap('G', 'D', (x, y) => (x - 21) ** 2 + (y - 25.5) ** 2 > 56).rect(19, 19, 24, 19, 'C').px('C', [18, 20], [19, 20], [20, 20], [16, 22], [17, 21], [15, 24], [15, 25], [15, 26]);
    a.draw(g);
    s.draw(a);
    // two paws holding on over the top
    const paw = part().rrect(9, 15, 14, 19, 2, 'W').rrect(28, 15, 33, 19, 2, 'W').outline('K').edge('W', 'S', 'b').px('S', [11, 18], [13, 18], [30, 18], [32, 18]);
    return s.draw(paw);
  }],

  ['stack of friends', () => {
    const s = scene(S, S, 'P').dots('V', 6, 5, { x0: 1, y0: 5, y1: 34 });
    shelf(s, 38);
    // the wobble
    for (const [x, y, d] of [[7, 5, -1], [4, 7, -1], [39, 5, 1], [42, 7, 1], [9, 18, -1], [35, 17, 1]]) s.px('U', [x, y], [x + d, y + 1], [x + d, y + 2], [x + d, y + 3], [x, y + 4]);
    s.px('C', [2, 17], [2, 18], [3, 18], [13, 17], [13, 18], [12, 18], [41, 14], [41, 15], [40, 15], [28, 20], [32, 19], [32, 20]);
    stand(s, mid('pengin', { arms: 'up', mood: 'sad' }), 7, 38);
    stand(s, mid('ebi', { arms: 'up', mood: 'sad' }), 36, 38);
    stand(s, mid('tonkatsu'), 20, 28);
    stand(s, mid('neko', { mood: 'happy' }), 24, 16);
    s.draw(mid('bigpengin'), 12, 26);
    return s;
  }],

  ['shared umbrella', () => {
    const s = scene(S, S, 'B');
    for (let x = -30; x < 60; x += 7) for (let y = 0, k = 0; y < 36; y += 8, k++) s.line(x + (k % 2) * 3, y, x + (k % 2) * 3 - 1, y + 3, 'C');
    s.band(36, 43, 'V').band(36, 36, 'K').ell(10, 41, 8, 1.4, 'C').ell(33, 40, 9, 1.8, 'C').rect(6, 41, 11, 41, 'W').rect(29, 40, 35, 40, 'W');
    s.rect(20, 14, 23, 24, 'K').rect(21, 14, 22, 24, 'A');
    stand(s, mid('neko'), 9, 39);
    stand(s, mid('ebi'), 36, 39);
    stand(s, mid('pengin', { mood: 'happy' }), 23, 40);
    // seven panels, scalloped along the hem
    const u = part().where((x, y) => ((x - 21.5) / 20.5) ** 2 + ((y - 19) / 15.5) ** 2 <= 1 && y <= 18 - (((x - 1) % 7) % 6 === 0 ? 1 : 0) - (x % 7 === 1 || x % 7 === 0 ? 1 : 0), 'M');
    u.where((x, y) => u.get(x, y) === 'M' && Math.floor(Math.abs((x - 21.5) / Math.sqrt(Math.max(0.02, 1 - ((y - 19) / 15.5) ** 2))) / 5.9 + 0.5) % 2 === 1, 'W');
    u.rect(21, 1, 22, 3, 'P').outline().edge('M', 'U', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    return s.draw(u);
  }],

  ['midnight feast on the shelf', () => {
    const s = scene(S, S, 'V');
    // dark books at the back, and the torch's beam going up between them
    books(s, -2, 33, [[5, 25, 'B', 'P'], [4, 20, 'U', null], [5, 27, 'V', 'B'], [6, 22, 'B', null], [4, 28, 'U', 'P'], [5, 24, 'V', 'B'], [5, 27, 'B', 'P'], [4, 21, 'U', null]]);
    s.where((x, y) => y < 21 && Math.abs(x - 21.5) <= 4 + (20 - y) * 0.52, 'A').where((x, y) => y < 21 && Math.abs(x - 21.5) <= 2.5 + (20 - y) * 0.34, 'W');
    // a moth has come to see
    s.rows(18, 5, ['SS...SS', 'SSSNSSS', '.SSNSS.', '..SNS..', '.SS.SS.']);
    shelf(s, 33);
    const torch = part().rect(18, 21, 25, 23, 'R').poly([[18, 23], [25, 23], [23, 26], [20, 26]], 'R').rect(20, 26, 23, 34, 'S').outline().shade('R', 'U').rect(23, 26, 23, 34, 'V').rect(18, 21, 25, 21, 'Y').rect(20, 26, 23, 26, 'K').rect(21, 28, 21, 29, 'R');
    s.draw(torch);
    stand(s, mid('tonkatsu', { mood: 'happy' }), 9, 35);
    stand(s, mid('ebi', { mood: 'happy' }), 35, 35);
    // the feast
    const plate = part().ell(21.5, 40, 15, 2.4, 'C').outline().edge('C', 'B', 'br', { against: 'K' });
    s.draw(plate);
    const biscuit = (x, y, jam) => {
      const b = part().ell(x, y, 3.5, 3, 'A').outline().edge('A', 'N', 'br', { against: 'K' });
      if (jam) b.rect(x - 0.5, y - 0.5, x + 0.5, y + 0.5, 'R'); else b.px('N', [x - 1.5, y - 0.5], [x + 0.5, y - 1.5], [x + 0.5, y + 0.5]);
      s.draw(b);
    };
    biscuit(12.5, 36.5, 0); biscuit(30.5, 36.5, 1); biscuit(18.5, 37.5, 1); biscuit(24.5, 37.5, 0);
    return s;
  }],

  ['globe with a passenger', () => {
    const s = scene(S, S, 'R').dots('U', 6, 4, { x0: 1, y0: 2, y1: 40 });
    shelf(s, 40);
    books(s, -3, 40, [[4, 28, 'P', 'W'], [5, 22, 'O', null], [4, 15, 'S', null]]);
    books(s, 34, 40, [[4, 25, 'M', 'U'], [5, 31, 'P', 'W']]);
    const g = part().circ(21.5, 27, 10.5, 'B').outline();
    g.edge('B', 'V', 'br', { against: 'K', depth: 2 });
    g.rows(12, 18, ['.....GG.............', '...GGGGG.....GGG....', '..GGGGGG....GGGGG...', '.GGGGGGG...GGGGGGG..', '..GGGGG....GGGGGGGG.', '..GGGG......GGGGGGG.', '...GG........GGGGGG.', '...GG.......GGGGGG..', '....GGG.....GGGGGG..', '.....GGGG....GGGG...', '.....GGGGG...GGG....', '.....GGGG....GGG..G.', '......GGG.....G...G.', '......GG............', '......G.............']);
    const inside = part().circ(21.5, 27, 10.5, 'B');
    g.where((x, y) => g.get(x, y) === 'G' && !inside.get(x, y), 'K').swap('G', 'D', (x, y) => (x - 20) ** 2 + (y - 25.5) ** 2 > 78);
    g.px('C', [13, 24], [12, 25], [12, 26], [12, 27], [13, 28], [18, 33], [19, 34], [20, 34], [22, 22], [22, 23]);
    // brass arm and foot
    const arm = part().arc(21.5, 27, 13, 13, -50, 110, 'Y', 2).rect(20, 37, 23, 40, 'Y').rrect(14, 40, 29, 41, 1, 'Y').outline().shade('Y', 'O');
    s.draw(arm).draw(g);
    stand(s, big('blob'), 21, 18);
    return s;
  }],

  ['ebi and tonkatsu in a gravy boat', () => {
    const s = scene(S, S, 'C');
    // an island of mash, with peas
    const isle = part().ell(36, 27, 13, 20, 'A').outline('N').edge('A', 'N', 'br', { depth: 1 });
    for (const [x, y] of [[30, 10], [36, 6], [40, 12]]) isle.rows(x, y, ['.K.', 'KGK', '.K.']).rows(x - 1, y - 1, ['.KKK.', 'KGGGK', 'KGGDK', 'KGDDK', '.KKK.']);
    s.cloud(5, 11, 11, 'W').cloud(23, 5, 10, 'W').draw(isle);
    s.band(28, 43, 'N').band(28, 28, 'K');
    for (const [x, y, w] of [[0, 31, 3], [38, 31, 5], [1, 40, 7], [34, 39, 8], [14, 42, 9], [27, 42, 5]]) s.rect(x, y, x + w, y, 'A');
    stand(s, mid('ebi'), 13, 25);
    stand(s, mid('tonkatsu'), 28, 25);
    const b = part().where((x, y) => y >= 23 && y <= 38 && x >= 6 + Math.max(0, y - 27) ** 1.5 * 0.2 && x <= 36 - Math.max(0, y - 27) ** 1.5 * 0.2, 'W');
    b.poly([[1, 19], [6, 23], [9, 30], [6, 29]], 'W').arc(37, 27, 4, 4, -120, 110, 'W', 2).outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    b.where((x, y) => y >= 26 && y <= 27 && x > 5 && x < 36 && b.get(x, y) !== null && b.get(x, y) !== 'K', 'B');
    s.draw(b);
    // spoons for oars
    const oar = (x0, y0, x1, y1) => {
      s.draw(part().line(x0, y0, x1, y1, 'S', 2).outline());
      const bowl = part().ell(x1 - 0.5, y1 + 2, 3, 3.6, 'S').outline().edge('S', 'V', 'br', { against: 'K' }).px('W', [x1 - 2, y1], [x1 - 2, y1 + 1], [x1 - 1, y1]);
      s.draw(bowl);
    };
    oar(19, 20, 12, 34); oar(34, 20, 27, 34);
    s.rect(4, 40, 17, 43, 'N').rect(19, 40, 32, 43, 'N').rect(24, 43, 40, 43, 'A').rect(1, 42, 8, 42, 'A');
    s.rect(4, 39, 17, 39, 'A').rect(19, 39, 32, 39, 'A').rect(7, 40, 14, 40, 'A').rect(22, 40, 29, 40, 'A');
    return s;
  }],

  ['shelf by candlelight', () => {
    const s = scene(S, S, 'V');
    books(s, -2, 33, [[4, 27, 'D', 'Y'], [5, 23, 'U', null], [4, 29, 'B', 'Y'], [5, 25, 'D', null], [4, 22, 'U', 'O'], [3, 27, 'B', null]]);
    // the glow
    s.where((x, y) => Math.hypot(x - 36.5, y - 11) <= 11 && s.get(x, y) !== 'K', 'U').where((x, y) => Math.hypot(x - 36.5, y - 11) <= 9, 'R').where((x, y) => Math.hypot(x - 36.5, y - 11) <= 6.8, 'O');
    shelf(s, 33);
    const c = part().rect(34, 17, 39, 32, 'W').px('W', [33, 19], [33, 20], [40, 18], [40, 19], [40, 20], [40, 21]).outline().edge('W', 'S', 'r', { against: 'K', depth: 2 });
    c.draw(part().rrect(30, 33, 42, 35, 1, 'P').outline().shade('P', 'V'));
    c.rect(36, 14, 37, 16, 'K');
    c.draw(part().rows(33, 3, ['...Y....', '...YY...', '..YYY...', '..YYYY..', '.YYWYYY.', '.YWWWYY.', '.YWWWYO.', '..YWYO..', '...OO...']).outline('R'));
    s.draw(c);
    stand(s, mid('tonkatsu', { mood: 'asleep' }), 16, 21);
    stand(s, mid('neko', { mood: 'asleep' }), 23, 35);
    stand(s, mid('pengin', { mood: 'asleep' }), 8, 36);
    return s;
  }],

  ['board game in the corner', () => {
    const s = scene(S, S, 'C');
    s.rect(22, 0, 43, 43, 'B').rect(21, 0, 21, 43, 'K').where((x, y) => y >= 22 + Math.abs(x - 21) * 0.3, 'P').where((x, y) => y === Math.floor(22 + Math.abs(x - 21) * 0.3), 'K');
    // a picture on one wall, a window on the other
    s.rect(4, 2, 14, 10, 'K').rect(5, 3, 13, 9, 'Y').rect(7, 5, 11, 8, 'R').rect(7, 5, 11, 5, 'O');
    s.rect(28, 1, 39, 10, 'K').rect(29, 2, 38, 9, 'V').rect(33, 2, 34, 9, 'K').px('W', [31, 4], [36, 7], [37, 3]).rect(29, 7, 30, 8, 'V');
    stand(s, mid('ebi'), 21, 27);
    stand(s, mid('neko'), 8, 27);
    stand(s, mid('tonkatsu'), 35, 27);
    const cols = ['R', 'Y', 'G', 'M', 'O', 'C'];
    const at = (x, y) => { const h = 14 + (y - 26) * 0.42, u = (x - 21.5) / h; return Math.abs(u) > 1 ? null : [Math.min(8, Math.floor((u + 1) * 4.5)), Math.min(4, Math.floor((y - 26) / 3))]; };
    const b = part().where((x, y) => y >= 26 && y <= 40 && at(x, y), 'W');
    const track = []; for (let c = 0; c < 9; c++) track.push([c, 0]); for (let r = 1; r < 5; r++) track.push([8, r]); for (let c = 7; c >= 0; c--) track.push([c, 4]); for (let r = 3; r > 0; r--) track.push([0, r]);
    for (let y = 26; y <= 40; y++) for (let x = 0; x < 44; x++) { const q = at(x, y); if (!q) continue; const i = track.findIndex(([c, r]) => c === q[0] && r === q[1]); if (i >= 0) b.set(x, y, cols[i % 6]); }
    b.outline();
    s.draw(b);
    for (const [x, y, c] of [[9, 31, 'B'], [29, 31, 'U']]) s.rows(x, y, ['.K.', 'K0K', 'K0K', '000', '000'].map((q) => `.${q}.`.replace(/0/g, c)).map((q, k) => (k > 2 ? `K${c}${c}${c}K` : q))).rect(x, y + 5, x + 4, y + 5, 'K');
    // the die has come to rest on its corner
    const d = part().poly([[21.5, 27], [26, 31.5], [21.5, 36], [17, 31.5]], 'W').outline().edge('W', 'S', 'br', { against: 'K' }).px('K', [21, 29], [19, 31], [22, 32], [24, 31], [21, 34]);
    s.draw(d);
    return s;
  }],

  ['knitted blanket for five', () => {
    const s = scene(S, S, 'S').stripes('W', 10, 1, { lean: 0, y1: 14 });
    shelf(s, 15);
    s.band(0, 1, 'N').band(2, 2, 'K').band(38, 38, 'K').band(39, 43, 'V');
    // five heads in a row
    s.draw(tiny('pengin'), 0, 9).draw(tiny('neko'), 8, 9).draw(tiny('bigpengin'), 17, 7).draw(tiny('tonkatsu'), 27, 9).draw(tiny('ebi'), 36, 9);
    const b = part().rect(1, 15, 42, 37, 'R').outline();
    // a Fair Isle pattern, knitted in bands
    const row = (y, c, ...lines) => lines.forEach((l, k) => { for (let x = 1; x <= 42; x++) if (l[(x - 1) % l.length] !== '.') b.set(x, y + k, c); });
    b.rect(1, 15, 42, 16, 'W').rect(1, 17, 42, 17, 'U').rect(1, 22, 42, 28, 'B').rect(1, 33, 42, 34, 'Y');
    row(15, 'S', '..#', '..#');
    row(18, 'W', '#.....', '.#...#', '..#.#.', '...#..');
    row(23, 'M', '.#.#...', '#####..', '#####..', '.###...', '..#....');
    row(29, 'G', '..#...', '.###..', '#####.', '.###..');
    row(33, 'O', '##....', '...##.');
    row(35, 'W', '#..', '.##', '...');
    b.rect(42, 18, 42, 37, 'U').rect(1, 37, 42, 37, 'U');
    s.draw(b);
    // the fringe, hanging over the edge
    for (let x = 2; x < 42; x += 4) s.rect(x, 38, x + 1, 40, 'W').px('S', [x + 1, 40], [x + 1, 39]).rect(x, 41, x + 1, 41, 'K');
    // and it is not even finished
    const ball = part().circ(35, 37, 5.2, 'P').outline().edge('P', 'V', 'br', { against: 'K' });
    ball.curve([31, 36], [35, 33], [38, 35], 'M').curve([31, 39], [35, 35], [39, 38], 'M').curve([33, 41], [35, 38], [38, 41], 'M');
    s.draw(ball);
    return s;
  }],

  ['the blob blows out a candle', () => {
    const s = scene(S, S, 'B').dots('V', 6, 5, { x0: 2, y0: 3, y1: 34 });
    shelf(s, 38);
    const pile = part();
    flat(pile, 0, 17, 38, 6, 'R', 'W'); flat(pile, 1, 16, 33, 5, 'G', 'Y'); flat(pile, 0, 17, 29, 5, 'P', 'W');
    s.draw(pile);
    stand(s, big('blob'), 8, 25);
    // the cupcake
    const c = part().poly([[21, 28], [40, 28], [37, 38], [24, 38]], 'C').outline();
    for (const x of [24, 28, 33, 37]) c.line(x, 29, x + (30.5 - x) * 0.3, 38, 'B');
    c.edge('C', 'B', 'r', { against: 'K' });
    const top = part().ell(30.5, 26, 11, 3.6, 'M').ell(30.5, 22, 8, 3.6, 'M').ell(30.5, 18.5, 4.8, 3, 'M').outline();
    top.edge('M', 'U', 'br', { against: 'K' }).arc(30.5, 21, 9, 3.5, 40, 150, 'R').arc(30.5, 17.5, 6, 3.4, 40, 150, 'R').px('W', [22, 24], [23, 23], [25, 20], [26, 19], [28, 17]);
    top.px('Y', [27, 27], [28, 27], [36, 22], [36, 21]).px('C', [33, 27], [34, 27], [28, 22], [29, 22]).px('G', [38, 26], [38, 25], [32, 19], [33, 19]).px('W', [23, 27], [24, 27]);
    s.draw(c).draw(top);
    const stick = part().rect(30, 10, 31, 16, 'W').outline().px('R', [30, 11], [31, 12], [30, 14], [31, 15]).px('K', [31, 8]);
    s.draw(stick);
    // only smoke left
    s.px('S', [32, 7], [33, 6], [33, 5], [32, 4], [32, 3], [33, 2], [34, 1], [34, 2], [34, 6], [33, 4]);
    // the puff
    s.rect(16, 12, 20, 12, 'W').rect(17, 15, 22, 15, 'W').rect(16, 18, 19, 18, 'W').px('W', [21, 11], [23, 14], [20, 17]);
    return s;
  }],

  ['paper boat regatta', () => {
    const s = scene(S, S, 'B');
    s.band(0, 8, 'C').band(9, 9, 'V');
    s.curve([0, 1], [11, 6], [22, 1], 'K').curve([22, 1], [33, 6], [43, 1], 'K');
    [[4, 'R'], [10, 'Y'], [16, 'P'], [26, 'G'], [32, 'O'], [38, 'M']].forEach(([x, c]) => s.rows(x, x === 10 || x === 32 ? 5 : 4, [c.repeat(3), `.${c}.`]));
    for (const [x, y, w] of [[18, 13, 5], [38, 21, 5], [0, 24, 4], [20, 26, 4], [1, 41, 5], [22, 42, 6], [39, 40, 4], [20, 21, 2], [40, 13, 3]]) s.rect(x, y, x + w, y, 'C');
    const boat = (who, x, y, c, lo) => { // x: middle, y: waterline
      const w = who === 'bigpengin' ? 9 : 7, l = tiny(who);
      s.draw(l, x - (l.w >> 1), y - 5 - l.h + 1);
      const b = part().poly([[x - w, y - 7], [x - w + 4, y], [x + w - 4, y], [x + w, y - 7], [x + w - 4, y - 5], [x - w + 4, y - 5]], c).outline();
      b.edge(c, lo, 'br', { against: 'K' });
      b.line(x, y - 3, x - 2, y, lo).line(x, y - 3, x + 2, y, lo);
      s.draw(b).rect(x - w + 2, y + 1, x + w - 2, y + 1, 'W').rect(x - w, y + 2, x - 2, y + 2, 'C');
    };
    boat('ebi', 10, 19, 'M', 'U'); boat('neko', 31, 20, 'R', 'U');
    boat('bigpengin', 21, 30, 'W', 'S');
    boat('tonkatsu', 9, 39, 'P', 'V'); boat('pengin', 34, 39, 'Y', 'O');
    return s;
  }],

  ['neko and pengin share headphones', () => {
    const s = scene(S, S, 'O');
    s.where((x, y) => Math.hypot(x - 21.5, y - 24) < 20, 'Y');
    shelf(s, 35);
    const band = part().arc(21.5, 22, 18, 16, 180, 360, 'P', 3).outline().edge('P', 'V', 'br', { against: 'K' });
    s.draw(band);
    stand(s, mid('neko', { mood: 'happy', arms: 'in' }), 13, 36);
    stand(s, mid('pengin', { mood: 'happy', arms: 'in' }), 29, 36);
    const cup = part().rrect(1, 21, 5, 31, 2, 'M').rrect(37, 21, 41, 31, 2, 'M').outline().shade('M', 'U').rect(2, 23, 2, 26, 'W').rect(38, 23, 38, 26, 'W');
    s.draw(cup);
    const note = (x, y, c) => s.rows(x, y, ['.KKKKK', '.KKKKK', '.K...K', '.K...K', 'KK..KK', 'KK..KK'].map((r) => r.replace(/K/g, c)));
    note(18, 10, 'R'); note(2, 2, 'U'); note(35, 2, 'U');
    return s;
  }],

  ['bookend on duty', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 3, y1: 36 });
    shelf(s, 38);
    // a row of books, leaning harder and harder
    const lean = (x, w, h, d, c, t) => {
      const b = part().poly([[x, 37], [x + w, 37], [x + w + d, 37 - h], [x + d, 37 - h]], c).outline().edge(c, RAMP[c][1], 'r', { against: 'K' });
      if (t) for (const k of [3, 5, h - 3]) for (let i = 0; i <= w; i++) { const xx = Math.round(x + i + (d * (h - k)) / h); if (b.get(xx, 37 - h + k) === c) b.set(xx, 37 - h + k, t); }
      s.draw(b);
    };
    lean(-3, 4, 29, 1, 'R', 'Y'); lean(2, 3, 24, 2, 'B', 'W'); lean(6, 4, 33, 4, 'P', 'C'); lean(11, 3, 28, 6, 'M', 'W');
    s.draw(part().rect(17, 36, 42, 37, 'N').outline().rect(17, 36, 42, 36, 'A'));
    // all its weight goes to the left: head down, back legs braced
    const e = part().ell(32.5, 23, 8.2, 7.6, 'Y').ell(24, 19, 5.8, 6, 'Y');
    e.poly([[27, 26], [32, 26], [30, 34], [26, 34]], 'Y').poly([[34, 26], [40, 23], [41, 29], [42, 34], [37, 34]], 'Y');
    e.curve([20, 20], [18.5, 25], [19, 31], 'Y', 3).rect(20, 31, 21, 32, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' });
    e.swap('Y', 'O', (x, y) => x > 32 && y < 31 && ((x - 31) / 8.2) ** 2 + ((y - 21) / 7.6) ** 2 > 1);
    e.px('K', [19, 25], [20, 25], [18, 28], [19, 28]).px('W', [34, 17], [35, 17], [36, 18], [21, 15], [22, 14], [20, 16]).rect(26, 34, 29, 34, 'A').rect(38, 34, 41, 34, 'A');
    e.rows(21, 18, ['K..', '.KK', 'K..']).rect(20, 16, 22, 16, 'K').px('M', [23, 22], [24, 22]).rect(21, 24, 23, 24, 'W').px('W', [21, 25]).rect(21, 26, 21, 26, 'K').rect(22, 25, 23, 25, 'K');
    e.curve([42, 22], [43, 24], [43, 28], 'K');
    const ear = part().ell(29.5, 19, 4.2, 5.6, 'Y').rect(28, 24, 30, 25, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }).px('W', [27, 16], [27, 17], [28, 15]);
    s.draw(e).draw(ear);
    // hard work
    for (const [x, y] of [[30, 7], [36, 11], [40, 6]]) s.rows(x, y, ['.C', 'CC', 'CW'].map((q) => q));
    return s;
  }],
];
