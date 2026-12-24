// Toadsie, part one: "Date night". 44 x 44. The things a romantic evening is
// made of, and some couples in the animal world who are having one.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

// Turns a whole layer by `deg` degrees (clockwise on screen) about (cx, cy).
// For flat shapes, before they are outlined.
const spin = (l, cx, cy, deg) => {
  const out = layer(l.w, l.h), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    const dx = x - cx, dy = y - cy, v = l.get(Math.round(cx + dx * co + dy * si), Math.round(cy - dx * si + dy * co));
    if (v !== null) out.set(x, y, v);
  }
  return out;
};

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

// A plump heart, w wide and h tall with its top at row y, with rounder sides
// than the toolkit's: a = how much of the height the two bumps take, p = how
// full the lower half is (smaller is fuller).
const inHeart = (cx, top, w, h, a = 0.3, p = 0.75) => (x, y) => {
  const u = Math.abs(x - cx) / (w / 2), v = (y - top) / h;
  if (u > 1) return false;
  return v >= a * (1 - Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.5) ** 2))) && v <= a + (1 - a) * (1 - u) ** p;
};
const hrt = (l, cx, top, w, h, c, a, p) => l.where(inHeart(cx, top, w, h, a, p), c);

// Short level dashes, [x, y, length]: ripples, glints and streaky clouds.
const dashes = (l, c, list) => { for (const [x, y, n] of list) l.rect(x, y, x + n - 1, y, c); return l; };

// A run of round blobs, [x, y, r]: leaves, foam and fluff.
const blobs = (l, c, list) => { for (const [x, y, r] of list) l.circ(x, y, r, c); return l; };

// The shape of a layer in one flat colour, moved by (dx, dy): a shadow to lay under it.
const cast = (l, dx, dy, c) => {
  const o = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) o.set(x + dx, y + dy, c);
  return o;
};

// Little hearts to scatter about.
const HEART5 = ['.#.#.', '#####', '#####', '.###.', '..#..'];
const wee = (l, x, y, c) => l.rows(x, y, HEART5.map((r) => r.replace(/#/g, c)));

export const pictures = [
  ['heart-shaped box of chocolates', () => {
    const s = scene(S, S, 'C').dots('W', 8, 6, { x0: 2, y0: 2 });
    // the lid, leaning behind, with its ribbon
    let lid = part();
    hrt(lid, 22, 2.4, 39, 32, 'R', 0.26);
    lid = spin(lid, 22, 16, 7);
    lid.outline();
    lid.edge('R', 'U', 'r', { against: 'K', depth: 2 }).px('M', [9, 3], [10, 3], [11, 3], [7, 4], [8, 4], [6, 5], [6, 6]);
    lid.where((x, y) => lid.get(x, y) === 'R' && Math.abs(x - 23.5) < 2, 'Y').swap('Y', 'O', (x) => x > 23);
    s.draw(cast(lid, 1, 1, 'B')).draw(lid);
    s.rows(13, 3, [
      '..KKKK.....KKKK..',
      '.KYYYYKKKKKYYYYK.',
      'KYWYYYYKWYKYYYYOK',
      'KYYYOOOKYYKOOYYOK',
      'KYYYYYYKYOKYYYYOK',
      '.KOOOOKKKKKOOOOK.',
      '..KKKK.....KKKK..',
    ]);
    // the box: a red heart with a side to it, lined with white paper
    const box = part();
    for (const dy of [3, 2, 1, 0]) hrt(box, 21, 11.5 + dy, 40, 28, 'U', 0.3, 0.64);
    box.outline();
    s.draw(cast(box, 1, 1, 'B')).draw(box);
    s.draw(hrt(part(), 21, 11.5, 40, 28, 'R', 0.3, 0.64)).draw(hrt(part(), 21, 13.6, 35.6, 24, 'W', 0.3, 0.64)).px('M', [6, 13], [7, 13], [8, 12], [9, 12], [4, 15], [4, 16], [5, 14]);
    const bon = (x, y, rows) => s.rows(x, y, rows);
    bon(6, 16, ['.KKKKK.', 'KNNNNNK', 'KNMMMNK', 'KNMNMUK', 'KNNMMUK', 'KNUUUUK', '.KKKKK.']);
    bon(14, 17, ['..KKK..', '.KYYYK.', 'KYWYYOK', 'KYYOYOK', 'KYYYYOK', '.KOOOK.', '..KKK..']);
    bon(22, 17, ['..KKK..', '.KWWWK.', 'KNNWWWK', 'KWWNNAK', 'KNWWWNK', '.KNNAK.', '..KKK..']);
    bon(30, 16, ['.KKKKK.', 'KNNNNNK', 'KNGGNUK', 'KNGGGUK', 'KNNGGUK', 'KNUUUUK', '.KKKKK.']);
    bon(9, 24, ['.KK.KK.', 'KMWKMMK', 'KWMMMMK', 'KMMMMRK', '.KMMRK.', '..KRK..', '...K...']);
    bon(17, 23, ['..KKK...', '.KNNMK..', 'KNANMK..', 'KNNNMMKK', 'KNNNNMMK', 'KNNNNNUK', '.KUUUUK.', '..KKKK..']);
    bon(26, 24, ['..KKK..', '.KAAAK.', 'KAWNAOK', 'KANNNOK', 'KAANAOK', '.KOOOK.', '..KKK..']);
    bon(18, 32, ['..KKK..', '.KNNWK.', 'KNWWNUK', '.KNUWK.', '..KKK..']);
    return s;
  }],

  ['candlelit table for two', () => {
    const s = scene(S, S, 'P').stripes('M', 6, 1, { lean: 0 });
    s.rect(3, 0, 40, 24, 'N').rect(3, 0, 3, 24, 'K').rect(40, 0, 40, 24, 'K');
    s.rect(5, 0, 38, 23, 'V');
    s.circ(33, 6, 3.6, 'Y').circ(31.4, 5, 3, 'V');
    s.px('W', [8, 3], [11, 9], [25, 2], [37, 12], [22, 13], [30, 12], [7, 10], [38, 3], [27, 6]);
    s.where((x, y) => y >= 19 - 2.5 * Math.sin((x - 4) / 5.5) && y <= 23 && x > 4 && x < 39, 'D');
    s.band(38, 43, 'N');
    // the round table and its cloth: a pink top, a red fall
    const t = part(), rim = (x) => 28.5 + 6.6 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 20) ** 2));
    t.where((x, y) => x >= 2 && x <= 41 && y >= 28.5 && y <= rim(x) + 5.6 + 1.2 * Math.cos((x - 21.5) / 1.95), 'R').ell(21.5, 28.5, 20, 6.6, 'M').outline();
    t.where((x, y) => t.get(x, y) === 'R' && Math.cos((x - 21.5) / 1.95 - 0.9) < -0.45, 'U');
    t.edge('R', 'W', 'b', { against: 'K' }).edge('U', 'S', 'b', { against: 'K' });
    s.draw(t);
    // the candle, its glow and its stick
    s.where((x, y) => (x - 17) ** 2 + (y - 7) ** 2 < 32 && s.get(x, y) === 'V', 'B');
    const candle = part().ell(17, 27, 4, 1.4, 'Y').rect(16, 24, 18, 26, 'Y').rect(16, 11, 18, 24, 'W').outline();
    candle.shade('W', 'S').shade('Y', 'O');
    candle.rows(15, 3, ['..O..', '..O..', '.OYO.', '.OYO.', 'OYWYO', '.OYO.', '..K..']);
    // a rose in a small vase
    const vase = part().ell(26.5, 25, 2.6, 3, 'C').rect(26, 20, 27, 23, 'C').outline().edge('C', 'S', 'br', { against: 'K' }).px('W', [25, 24]);
    const rose = part().line(26, 15, 26, 19, 'D').px('D', [27, 18], [28, 17], [29, 17], [25, 17], [24, 16]);
    rose.rows(23, 8, ['..KKK..', '.KMRMK.', 'KMRMRRK', 'KMMRMRK', 'KRMMRRK', '.KRRRK.', '..KKK..']);
    const flute = (x) => part().rows(x, 13, ['WCCCCCK', 'WCCCCCK', 'KYYYYYK', 'KYWYYOK', 'KYYYWOK', 'KYWYYOK', '.KYOOK.', '..KKK..', '...S...', '...S...', '...S...', '..SSS..', '.KKKKK.']);
    s.draw(flute(5)).draw(flute(32)).draw(vase).draw(rose).draw(candle);
    const plate = (cx) => part().ell(cx, 31, 6, 2.6, 'W').outline().edge('W', 'S', 'b', { against: 'K' }).rows(cx - 3, 26, ['.KK.KK.', 'KRRKRRK', 'KRWRRUK', '.KRRUK.', '..KUK..', '...K...']);
    return s.draw(plate(10)).draw(plate(33));
  }],

  ['two swans making a heart', () => {
    const s = scene(S, S, 'M');
    s.band(0, 4, 'P').band(14, 26, 'O');
    dashes(s, 'P', [[0, 6, 9], [30, 6, 14], [36, 8, 8], [0, 8, 4]]);
    dashes(s, 'O', [[0, 12, 4], [38, 12, 6]]);
    s.circ(21.5, 15, 11, 'Y');
    s.where((x, y) => y <= 26 && y >= 21.5 - 2 * Math.sin(x / 4 + 0.5) && Math.abs(x - 21.5) > 10, 'U');
    s.band(25, 43, 'V');
    dashes(s, 'Y', [[17, 26, 10], [19, 28, 6], [20, 30, 4]]);
    const swan = part();
    swan.ell(9.5, 27.5, 8.6, 5, 'W').poly([[2, 28], [0.8, 21], [6, 24]], 'W');
    swan.curve([17, 27], [5.5, 21], [6.5, 12], 'W', 3.6).curve([6.5, 12], [7, 4], [11, 3.7], 'W', 3.6).curve([11, 3.7], [14.5, 3.7], [15.4, 8.5], 'W', 3.6);
    swan.circ(15.8, 9, 2.7, 'W');
    swan.outline();
    swan.edge('W', 'S', 'br', { against: 'K' });
    swan.line(4, 26, 9, 29, 'S').line(9, 29, 14, 28, 'S').line(5, 28, 8, 30, 'S');
    swan.rows(17, 7, ['.KK..', '.KOK.', '.KOOK', '..KOK', '...K.']);
    swan.px('K', [15, 8]);
    const other = swan.clone().flipX();
    // the reflection: the same pair upside down, squashed and rippling
    const both = part().draw(swan).draw(other), glass = { W: 'B' };
    for (let y = 34; y < S; y++) for (let x = 0; x < S; x++) {
      const v = both.get(x + [0, 1, 0, -1][y % 4], Math.round(33 - (y - 32.4) * 2.4));
      if (v in glass) s.set(x, y, glass[v]);
    }
    s.draw(swan).draw(other);
    return dashes(s, 'C', [[1, 33, 10], [13, 33, 5], [26, 33, 5], [33, 33, 10]]);
  }],

  ['love locks on a bridge', () => {
    const s = scene(S, S, 'C');
    s.circ(25.5, 7, 3.4, 'Y').cloud(10, 9, 13, 'W').cloud(38, 11, 10, 'W');
    s.where((x, y) => y > 13 - 3 * Math.sin(x / 7), 'G').where((x, y) => y > 18 - 1.5 * Math.sin(x / 5 + 2), 'D');
    s.band(20, 43, 'B');
    dashes(s, 'C', [[3, 24, 5], [15, 27, 4], [24, 25, 4], [30, 24, 7], [38, 30, 4], [2, 31, 4], [16, 36, 6], [29, 37, 5], [38, 36, 4], [3, 37, 5], [24, 31, 3], [30, 28, 3]]);
    for (const x of [1, 14, 28, 41]) s.rect(x, 4, x, 40, 'S').rect(x + 1, 4, x + 1, 40, 'V');
    const rails = part().rect(0, 1, 43, 3, 'S').rect(0, 21, 43, 21, 'S').rect(0, 41, 43, 43, 'S').outline();
    rails.rect(0, 1, 43, 1, 'W').rect(0, 41, 43, 41, 'W');
    s.draw(rails);
    const lock = (x, y, c, lo, kind = 'box') => {
      const b = part();
      if (kind === 'heart') hrt(b, x + 5, y + 5, 11.6, 11, c, 0.26, 0.62);
      else if (kind === 'big') hrt(b, x + 5, y + 5, 15.4, 14.5, c, 0.26, 0.62);
      else if (kind === 'round') b.circ(x + 5, y + 9.5, 4.6, c);
      else b.rrect(x + 1, y + 6, x + 9, y + 13, 1, c);
      b.outline().edge(c, lo, 'br', { against: 'K' });
      const k = kind === 'big' ? 11 : 9, g = kind === 'big' ? 0 : 2;
      b.px('W', [x + g, y + 7], [x + g + 1, y + 7], [x + g, y + 8]).rows(x + 4, y + k, ['KKK', 'KKK', '.K.', '.K.'].slice(0, kind === 'round' || kind === 'box' ? 3 : 4));
      return part().rows(x + 1, y, ['..KKKKK..', '.KSWSSSK.', '.KSKKKSK.', '.KSK.KSK.', '.KSK.KSK.', '.KSK.KSK.', '.KSK.KSK.', '.KSK.KSK.']).draw(b);
    };
    s.draw(lock(3, 1, 'Y', 'O')).draw(lock(16, 1, 'R', 'U', 'big')).draw(lock(30, 1, 'P', 'V', 'round'));
    s.draw(lock(3, 20, 'M', 'R', 'heart')).draw(lock(16, 20, 'G', 'D')).draw(lock(30, 20, 'O', 'R', 'heart'));
    return s;
  }],

  ["cupid's bow", () => {
    const s = scene(S, S, 'B');
    s.cloud(4, 13, 12, 'C').cloud(41, 9, 10, 'C');
    s.px('W', [3, 4], [14, 3], [31, 3], [41, 18], [2, 19]).twinkle(37, 3, 'W').twinkle(10, 31, 'W').twinkle(33, 27, 'W');
    // a puffy cloud to rest on
    const puff = blobs(part(), 'W', [[4, 41, 5], [12, 38, 5.4], [21.5, 38, 6], [31, 39, 5.4], [39, 41, 5]]).rect(0, 41, 43, 43, 'W');
    s.draw(puff.outline('C').edge('W', 'S', 'br', { against: 'C' }));
    const wing = part();
    rell(wing, 13, 10, 8, 3, 32, 'W'); rell(wing, 12, 14, 7, 2.8, 15, 'W'); rell(wing, 14, 17.5, 5.5, 2.6, 0, 'W');
    wing.outline().edge('W', 'S', 'br', { against: 'K' });
    wing.line(9, 10, 15, 14, 'S').line(9, 15, 15, 16, 'S');
    wing.mirror(21.5);
    const bow = part().curve([21, 18], [17, 13], [11, 15], 'Y', 2.6).curve([11, 15], [4, 18], [3.5, 27], 'Y', 2.6).circ(3, 28, 1.8, 'Y').rect(19, 17, 21, 20, 'Y');
    bow.outline().shade('Y', 'O').px('W', [9, 15], [10, 15], [6, 18]);
    bow.mirror(21.5);
    const string = part().line(3, 30, 21, 35, 'K').mirror(21.5);
    const arrow = part().rect(21, 10, 22, 37, 'A').outline().edge('A', 'N', 'r', { against: 'K' });
    const tip = hrt(part(), 21.5, 1, 13, 11.5, 'R').outline().edge('R', 'U', 'br', { against: 'K' }).px('M', [17, 3], [18, 3], [17, 4]);
    const feather = part().poly([[17, 31], [21, 34], [21, 40], [17, 37]], 'M').outline().shade('M', 'R').mirror(21.5);
    s.draw(wing).draw(string).draw(bow).draw(arrow).draw(feather).draw(tip);
    return s;
  }],

  ['chocolate-dipped strawberries', () => {
    const s = scene(S, S, 'M').stripes('W', 8, 2, { lean: 0 });
    s.band(35, 43, 'C').band(35, 35, 'K').band(36, 36, 'W');
    // a silver dish on a little foot
    s.draw(part().rect(17, 39, 26, 41, 'S').rect(13, 42, 30, 42, 'S').ell(21.5, 36, 20, 4.2, 'W').outline().edge('W', 'S', 'b', { against: 'K', depth: 2 }));
    // a fat strawberry, its point at the bottom, dipped to `dip` in dark or white chocolate
    const berry = (cx, top, dip, c, lo, zig) => {
      const l = hrt(part(), cx, top, 18.6, 21, 'R', 0.1, 0.44);
      l.where((x, y) => l.get(x, y) === 'R' && y >= dip + Math.round(1.2 * Math.sin((x - cx) * 0.9)), c).outline();
      l.edge('R', 'U', 'r', { against: 'K' }).edge(c, lo, 'br', { against: 'K' });
      for (const [dx, dy] of [[-6, 5], [-2, 6], [2, 5], [6, 6], [-4, 8], [0, 9], [4, 8]]) if (l.get(cx + dx, top + dy) === 'R') l.set(cx + dx, top + dy, 'Y');
      // icing drizzled across the chocolate
      l.where((x, y) => l.get(x, y) === c && (x + y - cx - dip + 60) % 6 === 0 && y > dip + 1, zig);
      l.px('W', [cx - 7, top + 3], [cx - 7, top + 4], [cx - 6, top + 2]);
      return l.draw(part().rows(cx - 6, top - 4, ['.....KK......', '..KKKGKKKK...', '.KGGGGGGGGKK.', 'KGGDGGGDGGGGK', 'KGKKGGKKGGKGK', '.K..KK..KK.K.']));
    };
    s.draw(berry(22, 5, 14, 'W', 'S', 'R'));
    s.draw(berry(11, 16, 26, 'N', 'K', 'A')).draw(berry(33, 16, 26, 'N', 'K', 'M'));
    return s;
  }],


  ['lipstick kiss on a mirror', () => {
    const s = scene(S, S, 'D');
    for (let y = 2, r = 0; y < 36; y += 6, r++) for (let x = r % 2 ? 1 : 5; x < S; x += 8) s.rows(x - 1, y - 1, ['.G.', 'GGG', '.G.']);
    s.band(37, 43, 'N').band(37, 37, 'K').band(38, 38, 'A').band(41, 41, 'U');
    const fr = part().ell(18.5, 19.5, 14.6, 15.4, 'Y');
    for (let a = 15; a < 360; a += 30) fr.circ(18.5 + 13.6 * Math.cos((a * Math.PI) / 180), 19.5 + 14.4 * Math.sin((a * Math.PI) / 180), 3.7, 'Y');
    fr.rect(8, 36, 29, 39, 'Y');
    fr.outline().shade('Y', 'O');
    fr.arc(18.5, 19, 14.2, 15.2, 185, 275, 'W');
    const glass = part().ell(18.5, 19, 11.6, 12.8, 'C').outline().edge('C', 'B', 'tl', { against: 'K' });
    glass.where((x, y) => glass.get(x, y) === 'C' && ((x + y > 19 && x + y < 24) || x + y === 26 || (x + y > 48 && x + y < 51)), 'W');
    s.draw(fr).draw(glass).draw(part().rows(15, 1, ['.MM..MM.', 'MWMMMMMM', 'MMMMMMMM', '.MMMMMM.', '..MMMM..', '...MM...']).outline().edge('M', 'R', 'br', { against: 'K' }));
    s.rows(17 - 7, 13, [
      '.....RR...RR.....',
      '...RRRRR.RRRRR...',
      '..RRURRRRRRRURR..',
      '.RRURRRURURRRURR.',
      'RRRRRRRRRRRRRRRRR',
      '.RRR.........RRR.',
      '..R...........R..',
      '..RRRRRRRRRRRRR..',
      '..RRURRURURRURR..',
      '...RRURRURRURR...',
      '....RRRRRRRRR....',
      '......RRRRR......',
    ]);
    // the lipstick, standing open
    const stick = part().rect(34, 33, 41, 41, 'U').rect(35, 26, 40, 32, 'Y').poly([[36, 25], [36, 18], [39, 15], [39, 25]], 'R').outline();
    stick.edge('U', 'K', 'r', { against: 'K' }).edge('Y', 'O', 'r').rect(35, 32, 40, 32, 'K').rect(34, 35, 41, 35, 'Y').rect(35, 29, 40, 29, 'O');
    stick.line(39, 16, 39, 25, 'U').line(36, 20, 36, 23, 'M').px('M', [37, 19]);
    s.draw(stick);
    return s;
  }],

  ['heart carved in a tree', () => {
    const s = scene(S, S, 'G');
    for (const [x, w] of [[31, 2], [39, 3]]) s.rect(x, 0, x + w, 36, 'D');
    s.where((x, y) => y > 36 + Math.sin(x / 4), 'Y').where((x, y) => y > 39 + Math.sin(x / 4), 'O');
    const t = part().poly([[5, 0], [28, 0], [27, 14], [27, 30], [31, 40], [24, 39], [16, 41], [8, 39], [0, 41], [4, 30], [5, 14]], 'N').outline();
    t.edge('N', 'U', 'r', { against: 'K', depth: 3 });
    for (const [x, y0, y1] of [[7, 26, 33], [12, 31, 37], [19, 31, 38], [24, 28, 35], [9, 35, 38], [15, 34, 36]]) t.line(x, y0, x, y1, 'U');
    // the carving: pale wood with a dark cut round it
    const cut = hrt(part(), 15.5, 11.5, 17, 15, 'A', 0.26, 0.64).outline('U').outline('K');
    cut.edge('A', 'O', 'tl', { against: 'U' });
    s.draw(t.draw(cut));
    // leaves overhead
    const top = blobs(part(), 'D', [[1, 1, 6], [9, 0, 5.6], [18, 0.5, 6], [27, 0, 5.6], [35.5, 1, 6.4], [43, 0, 5]]).outline();
    for (const [x, y] of [[1, 2], [8, 1], [17, 2], [26, 1], [35, 3], [41, 1], [12, 4], [31, 4], [4, 4]]) top.px('G', [x, y], [x + 1, y], [x, y + 1]);
    s.draw(top);
    // the squirrel, looking up at it, quite taken
    const tail = part().curve([36, 38], [46, 34], [39, 24], 'O', 7).curve([39, 24], [37, 20], [41, 18], 'O', 5).outline();
    tail.edge('O', 'R', 'br', { against: 'K' });
    const q = part().ell(33, 35, 4, 5.4, 'O').circ(30.5, 26.5, 4.4, 'O').poly([[31, 23], [33, 18], [35, 24]], 'O').ell(26.5, 27.5, 2.4, 1.8, 'O').outline();
    q.edge('O', 'R', 'br', { against: 'K' }).ell(31.5, 35.5, 1.8, 3.6, 'W').rect(29, 25, 30, 26, 'K').px('W', [29, 25]).px('K', [24, 26], [27, 29], [28, 30]).px('M', [31, 28], [32, 28]);
    q.rows(27, 32, ['KKKK', 'OOOK', 'KKK.']);
    s.draw(tail).draw(q);
    return wee(s, 30, 11, 'M');
  }],

  ['two snails kissing', () => {
    const s = scene(S, S, 'C');
    for (const [r, c] of [[27, 'M'], [25, 'Y'], [23, 'G']]) s.circ(21.5, 26, r, c);
    s.circ(21.5, 26, 21, 'C');
    s.band(35, 43, 'B');
    for (const [x, y] of [[2, 3], [41, 2], [4, 15], [39, 15], [3, 9], [40, 9]]) s.px('B', [x, y], [x, y + 1]);
    const leaf = part().poly([[-2, 37], [6, 34], [21, 36], [37, 34], [46, 37], [38, 41], [22, 43], [5, 41]], 'G').outline();
    leaf.line(0, 38, 43, 38, 'D');
    for (const x of [6, 14, 28, 36]) leaf.line(x, 38, x + (x < 21 ? -3 : 3), 42, 'D');
    leaf.px('W', [10, 40], [11, 40], [24, 40], [31, 40], [32, 40], [19, 41]).px('C', [11, 41], [10, 41], [24, 41], [31, 41], [32, 41], [18, 41]);
    s.draw(leaf);
    const snail = (shell, lo) => {
      // foot, neck, head and eyestalk are all one piece
      const l = part().poly([[1, 35], [17, 35], [19, 33], [18, 26], [13, 26], [11, 32], [3, 33]], 'A').circ(16.4, 24.6, 4, 'A');
      l.curve([18.5, 21], [6, 15], [7.5, 8.5], 'A', 1.9).curve([7.5, 8.5], [9.5, 2], [14, 4.5], 'A', 1.9).outline();
      l.edge('A', 'N', 'b', { against: 'K' }).swap('N', 'A', (x, y) => y < 32);
      const eye = part().circ(16.5, 7.5, 3, 'W').outline().rect(17, 7, 18, 8, 'K').px('W', [17, 7]);
      const sh = part().circ(7.5, 26.5, 7, shell).outline().edge(shell, lo, 'br', { against: 'K', depth: 2 });
      sh.arc(7.5, 26.5, 4.2, 4.2, 150, 400, lo).arc(8, 27, 1.8, 1.8, 60, 300, lo).px('W', [4, 22], [5, 22], [3, 23]);
      l.px('M', [16, 25], [17, 25], [16, 26], [17, 26]).px('R', [20, 25], [21, 25], [21, 26], [20, 26]);
      return part().draw(l).draw(sh).draw(eye);
    };
    return s.draw(snail('O', 'R')).draw(snail('P', 'V').flipX());
  }],

  ['ferris wheel by night', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 3], [7, 8], [12, 2], [33, 3], [38, 9], [42, 4], [1, 15], [42, 22], [2, 28], [41, 31]).twinkle(4, 12, 'W').twinkle(39, 14, 'W');
    s.where((x, y) => y > 38 - 2 * Math.sin(x / 6 + 1), 'D').band(42, 43, 'K');
    const cx = 21.5, cy = 20, R = 15.5;
    const ring = part().where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= R - 1 && d <= R + 0.6; }, 'S').outline();
    for (let k = 0; k < 40; k++) { const a = ((k + 0.5) * Math.PI) / 20; if (k % 2) ring.px('Y', [Math.round(cx + (R - 0.3) * Math.cos(a)), Math.round(cy + (R - 0.3) * Math.sin(a))]); }
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s.line(cx, cy, cx + (R - 1) * Math.cos(a), cy + (R - 1) * Math.sin(a), 'C'); }
    s.draw(ring);
    // a striped tent either side
    const tent = part().poly([[-1, 37], [5, 30], [11, 37]], 'W').rect(0, 37, 10, 43, 'W').outline();
    tent.where((x, y) => tent.get(x, y) === 'W' && (y < 37 ? Math.abs(Math.round(((x - 5) / Math.max(1, y - 29)) * 3.4)) % 2 === 1 : Math.floor(x / 2) % 2 === 1), 'R').rect(-1, 37, 11, 37, 'K').rect(4, 40, 6, 43, 'K');
    s.draw(tent).draw(tent.clone().flipX());
    s.draw(part().line(cx - 1, cy, 13, 42, 'S', 1.6).line(cx + 1, cy, 30, 42, 'S', 1.6).outline());
    s.draw(part().circ(cx, cy, 2.6, 'Y').outline().shade('Y', 'O'));
    const cols = [['O', 'R'], ['G', 'D'], ['P', 'B'], ['M', 'R'], ['C', 'B'], ['G', 'D'], null, ['P', 'B']];
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4, x = Math.round(cx + R * Math.cos(a)), y = Math.round(cy + R * Math.sin(a));
      if (!cols[k]) { s.draw(part().rrect(18, 1, 25, 8, 1, 'W').outline().shade('W', 'S').rows(18, 2, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'])); continue; }
      const [c, lo] = cols[k];
      s.rows(x - (x < cx ? 4 : 3), y - 2, ['..KKKK..', '.KccccK.', 'KccccclK', 'KYYKYYYK', 'KYYKYYYK', 'KccccclK', 'KcllllK.', '.KKKKK..'].map((r) => r.replace(/c/g, c).replace(/l/g, lo)));
    }
    return s;
  }],

  ['otters holding hands', () => {
    const s = scene(S, S, 'B');
    dashes(s, 'V', [[19, 2, 6], [0, 5, 3], [41, 5, 3], [0, 22, 2], [42, 22, 2], [19, 33, 7], [21, 41, 5], [0, 38, 3], [41, 38, 3]]);
    const C1 = [12, 10], tilt = 7, P = (x, y) => turn([[x, y]], ...C1, tilt)[0];
    const otter = () => {
      const l = part().line(...P(12, 34), ...P(12, 42), 'N', 2.6).outline();
      const feet = part();
      for (const [x, d] of [[7.6, 24], [16.4, -24]]) rell(feet, ...P(x, 35.4), 2.4, 3.8, tilt + d, 'N');
      l.draw(feet.outline().edge('N', 'U', 'br', { against: 'K' }));
      const b = capsule(part(), ...P(12, 19), ...P(12, 28.5), 6.6, 'N').outline();
      b.edge('N', 'U', 'br', { against: 'K', depth: 2 });
      capsule(b, ...P(11.6, 20), ...P(11.6, 28.5), 4.2, 'A');
      l.draw(b);
      const h = part().circ(5.4, 7, 1.8, 'N').circ(18.6, 7, 1.8, 'N').ell(12, 9.8, 7.3, 6.4, 'N').outline();
      h.edge('N', 'U', 'br', { against: 'K' }).ell(12, 11, 5.8, 4.5, 'A').ell(12, 13.2, 2.8, 1.8, 'W');
      h.rows(7, 9, ['.K.......K.', 'K.K.....K.K']).rows(11, 11, ['KKK', '.K.']);
      h.px('K', [11, 14], [12, 13], [13, 14]).px('M', [7, 12], [8, 12], [16, 12], [17, 12]);
      return l.draw(h);
    };
    const arm = (x0, y0, x1, y1) => capsule(part(), x0, y0, x1, y1, 2, 'N').outline().edge('N', 'U', 'b', { against: 'K' });
    const two = part().draw(otter()).draw(otter().flipX());
    // rings on the water round them, and the pair afloat
    const away = (x, y) => { let d = 99; for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) if (two.g[v][u] !== null) d = Math.min(d, Math.hypot(u - x, v - y)); return d; };
    s.where((x, y) => { const d = away(x, y); return d < 1.5 || (d >= 3.6 && d < 4.7); }, 'C').draw(two);
    s.draw(arm(4.5, 19.5, 8, 23.5)).draw(arm(38.5, 19.5, 35, 23.5));
    s.draw(arm(16.5, 19, 20, 21.5)).draw(arm(26.5, 19, 23, 21.5));
    // a starfish on one tummy, a heart-shaped stone on the other
    s.rows(7, 26, ['..K..', '.KOK.', 'KOOOK', '.OOO.', 'KOKOK']);
    return wee(s, 32, 27, 'R');
  }],

  ['two penguins and a pebble', () => {
    const s = scene(S, S, 'A');
    s.band(0, 5, 'M').band(18, 32, 'B');
    dashes(s, 'M', [[0, 7, 12], [28, 7, 16], [12, 9, 14], [36, 11, 8], [0, 12, 5]]);
    dashes(s, 'C', [[17, 19, 8], [0, 21, 3], [19, 33, 5]]);
    s.where((x, y) => y > 32 + Math.sin(x / 5), 'W').where((x, y) => y > 38 + Math.sin(x / 4 + 1), 'C');
    dashes(s, 'B', [[0, 42, 6], [19, 41, 6], [36, 42, 8]]);
    const body = () => {
      const l = part();
      l.draw(part().ell(7, 40, 2.8, 1.4, 'O').outline()).draw(part().ell(14, 40, 2.8, 1.4, 'O').outline());
      const b = part().ell(10.5, 29, 7.6, 11, 'V').ell(10.5, 15.5, 7, 6.8, 'V').outline();
      b.edge('V', 'K', 'r', { against: 'K' });
      b.ell(10.5, 31, 5.4, 8, 'W').circ(8, 16, 3.1, 'W').circ(13, 16, 3.1, 'W').rect(8, 17, 13, 19, 'W');
      b.edge('W', 'S', 'br', { against: 'V' });
      return l.draw(b);
    };
    const flip = (x0, y0, x1, y1) => capsule(part(), x0, y0, x1, y1, 1.7, 'V').outline();
    const scarf = (l, c, lo) => l.draw(part().rect(5, 22, 16, 23, c).rect(5, 24, 7, 28, c).outline().edge(c, lo, 'br', { against: 'K' }));
    // one offers...
    const he = body();
    scarf(he, 'G', 'D');
    he.rect(8, 15, 8, 16, 'K').rect(13, 15, 13, 16, 'K').rows(9, 17, ['OOOO', '.OO.']).px('M', [6, 18], [15, 18], [6, 17], [15, 17]);
    // ...and the other is overjoyed
    const she = body();
    scarf(she, 'M', 'R');
    she.rows(6, 14, ['.K......K.', 'K.K....K.K']).rows(9, 16, ['OOOO', 'KRRK', '.OO.']).px('M', [6, 17], [6, 18], [15, 17], [15, 18]);
    s.draw(flip(1.6, 25, 0.4, 31)).draw(he, -1, 0);
    s.draw(flip(28, 24, 25, 16)).draw(flip(41, 24, 43, 16)).draw(she, 24, 0);
    s.draw(flip(15, 28, 20, 32));
    s.draw(part().ell(21.5, 27.5, 3.8, 3.4, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 }));
    s.twinkle(21, 19, 'Y', 2).px('Y', [18, 22], [24, 22], [18, 15]);
    return wee(wee(s, 26, 1, 'R'), 38, 2, 'R').rows(33, 0, ['R.R', 'RRR', '.R.']);
  }],

  ['swing for two', () => {
    const s = scene(S, S, 'C');
    s.circ(21.5, 13, 4, 'Y').cloud(27, 19, 10, 'W');
    s.where((x, y) => y > 27 - 1.5 * Math.abs(Math.sin(x / 3)), 'D').band(31, 43, 'G').where((x, y) => ((x - 21.5) / 15) ** 2 + ((y - 40.5) / 2) ** 2 < 1, 'D');
    const posts = part().rect(3, 14, 5, 42, 'W').rect(38, 14, 40, 42, 'W').outline().shade('W', 'S');
    s.draw(posts);
    // the arch, all over leaves and flowers
    const leaves = part();
    for (let a = 180; a <= 360; a += 15) leaves.circ(21.5 + 17 * Math.cos((a * Math.PI) / 180), 16 + 12 * Math.sin((a * Math.PI) / 180), 3.4 + (a % 30 ? 0.4 : 0), 'G');
    blobs(leaves, 'G', [[4, 21, 3.4], [4, 26, 3], [3.4, 31, 2.2], [39, 21, 3.4], [39, 26, 3], [39.6, 31, 2.2]]);
    leaves.outline().edge('G', 'D', 'br', { against: 'K', depth: 2 });
    // the seat, its back and two cushions, on two ropes
    const back = part().rrect(10, 20, 33, 32, 2, 'N').outline();
    back.edge('N', 'U', 'br', { against: 'K' });
    for (const x of [14, 18, 22, 26, 30]) back.line(x, 23, x, 32, 'U');
    back.rect(12, 21, 31, 21, 'A');
    const seat = part().rrect(6, 32, 37, 35, 1, 'N').outline().edge('N', 'A', 't', { against: 'K' }).edge('N', 'U', 'br', { against: 'K' });
    const pad = (x, c, lo) => part().rrect(x, 24, x + 8, 31, 1.5, c).outline().edge(c, lo, 'br', { against: 'K' }).px('W', [x + 1, 25], [x + 2, 25]);
    s.draw(back).draw(pad(12, 'M', 'R')).draw(pad(23, 'Y', 'O'));
    for (const x of [9, 34]) { const rope = part().rect(x, 7, x, 33, 'A').outline(); for (let y = 8; y < 33; y += 3) rope.set(x, y, 'O'); s.draw(rope); }
    s.draw(leaves).draw(seat);
    const bloom = (x, y, c, mid) => s.rows(x - 2, y - 2, ['.KKK.', 'KcccK', 'KcmcK', 'KcccK', '.KKK.'].map((r) => r.replace(/c/g, c).replace(/m/g, mid)));
    [[4, 16, 'M'], [7, 9, 'W'], [13, 5, 'R'], [21, 4, 'M'], [29, 5, 'W'], [36, 9, 'R'], [39, 16, 'M'], [4, 24, 'R'], [39, 24, 'W']].forEach(([x, y, c]) => bloom(x, y, c, 'Y'));
    wee(s, 14, 26, 'R'); wee(s, 25, 26, 'R');
    return s;
  }],

  ['hedgehogs nose to nose', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => y > 33 - 1.5 * Math.sin(x / 5), 'O').where((x, y) => y > 39 + Math.sin(x / 3), 'R');
    const hog = (quill, lo) => {
      const l = part().ell(6, 37.6, 2.6, 1.3, 'A').ell(14, 37.6, 2.6, 1.3, 'A').outline(), q = part(), pts = [];
      for (let i = 0; i <= 13; i++) { const a = ((160 + i * 13.5) * Math.PI) / 180, r = i % 2 ? 11.4 : 8.8; pts.push([9 + r * Math.cos(a), 28 + r * 1.12 * Math.sin(a)]); }
      q.poly([...pts, [16, 36], [2, 36]], quill).outline();
      q.edge(quill, lo, 'br', { against: 'K' });
      for (const [x, y] of [[6, 20], [10, 21], [3, 24], [7, 25], [2, 29], [6, 30], [10, 26], [4, 34], [13, 20]]) q.px('A', [x, y], [x + 1, y + 1]);
      const f = part().ell(13.8, 30.2, 5, 5, 'A').poly([[15, 26.6], [20.4, 30], [20.4, 31], [15, 34.6]], 'A').outline();
      f.edge('A', 'N', 'b', { against: 'K' });
      f.rect(15, 28, 16, 30, 'K').px('W', [15, 28]).px('M', [12, 32], [13, 32], [14, 32], [13, 33]).rect(20, 29, 21, 31, 'K').px('W', [20, 29]).px('K', [18, 33], [17, 32]);
      f.draw(part().circ(10.5, 25.6, 1.8, 'A').outline().px('N', [11, 26]));
      return l.draw(q).draw(f);
    };
    const leaf = (x, y, c, v) => s.rows(x, y, ['..KKK', '.KccK', 'KcvcK', 'KvcK.', 'KKK..'].map((r) => r.replace(/c/g, c).replace(/v/g, v)));
    leaf(2, 5, 'R', 'U'); leaf(10, 1, 'O', 'R'); leaf(38, 6, 'G', 'D'); leaf(29, 1, 'G', 'D'); leaf(20, 1, 'R', 'U'); leaf(20, 39, 'Y', 'O'); leaf(1, 39, 'G', 'D'); leaf(37, 39, 'O', 'Y');
    s.draw(hog('N', 'U')).draw(hog('U', 'V').flipX());
    return s.draw(hrt(part(), 21.5, 8, 13, 12, 'R', 0.26, 0.62).outline().edge('R', 'U', 'br', { against: 'K' }).px('W', [17, 10], [18, 10], [17, 11]));
  }],

  ['two pairs of glasses', () => {
    const s = scene(S, S, 'V').stripes('P', 6, 1, { lean: 0 });
    s.circ(33, 9, 14, 'P').band(16, 43, 'W').band(16, 16, 'K');
    s.where((x, y) => ((x - 30) / 21) ** 2 + ((y - 24) / 11) ** 2 < 1 && y > 16, 'Y');
    // the lamp
    const lamp = part().circ(33, 15.5, 2.6, 'G').rect(30, 18, 36, 18, 'G').outline().edge('G', 'D', 'br', { against: 'K' }).px('W', [32, 14]).rect(33, 9, 33, 12, 'K');
    const cap = part().where((x, y) => y >= 1 && y <= 9 && Math.abs(x - 33) <= 3.2 + (y - 1) * 0.62, 'O').outline('K', { diag: true }).edge('O', 'R', 'r', { against: 'K', depth: 2 }).edge('O', 'Y', 'l', { against: 'K', depth: 2 });
    s.draw(lamp).draw(cap);
    // a small framed heart
    s.draw(part().rect(4, 2, 16, 14, 'A').outline().shade('A', 'N').rect(6, 4, 14, 12, 'W'));
    s.rows(7, 5, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']);
    // round and rose-gold
    const one = part().line(1, 25, 5, 18, 'A').line(27, 25, 24, 18, 'A').circ(7.5, 26, 6.2, 'A').circ(20.5, 26, 6.2, 'A').rect(12, 24, 16, 25, 'A').outline();
    one.edge('A', 'N', 'br', { against: 'K' });
    for (const x of [7.5, 20.5]) one.circ(x, 26, 4.7, 'K').circ(x, 26, 3.8, 'C').line(x - 2.5, 27, x + 0.5, 24, 'W').line(x - 0.5, 28, x + 2.5, 25, 'W');
    // black along the top, clear below
    const two = part().rrect(16, 33, 26, 41, 3, 'S').rrect(32, 33, 42, 41, 3, 'S').outline();
    two.rrect(17, 34, 25, 40, 2.4, 'C').rrect(33, 34, 41, 40, 2.4, 'C').rrect(15, 32, 27, 34, 1, 'K').rrect(31, 32, 43, 34, 1, 'K').rect(28, 35, 30, 35, 'K').rect(27, 36, 31, 36, 'K');
    for (const x of [18, 34]) two.line(x, 39, x + 4, 35, 'W').line(x + 3, 39, x + 6, 36, 'W');
    s.draw(cast(one, 1, 1, 'S')).draw(cast(two, 0, 1, 'S')).draw(one).draw(two);
    return s;
  }],
];
