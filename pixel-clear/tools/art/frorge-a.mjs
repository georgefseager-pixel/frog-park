// Frorge, "A trip for two", first half: the sights, the food and the funny
// moments of a holiday in Italy. 44 x 44. Joined with frorge-b in frorge.mjs.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A smooth closed shape through the given points.
const blob = (l, pts, c, steps = 8) => {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < steps; k++) {
      const u = k / steps, g = (a, b, d, e) => 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
      out.push([g(p0[0], p1[0], p2[0], p3[0]), g(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return l.poly(out, c);
};

// A scallop-edged ball of gelato with a frill round its foot.
const scoop = (cx, cy, r, c, lo, hi = 'W') => {
  const l = part().circ(cx, cy, r, c);
  for (const a of [150, 122, 90, 58, 30]) l.circ(cx + Math.cos((a * Math.PI) / 180) * (r - 0.6), cy + Math.sin((a * Math.PI) / 180) * (r - 1.6), 2.2, c);
  l.outline().edge(c, lo, 'br', { against: 'K', depth: 2 });
  l.px(hi, [Math.round(cx - r * 0.5), Math.round(cy - r * 0.6)], [Math.round(cx - r * 0.5) + 1, Math.round(cy - r * 0.6)], [Math.round(cx - r * 0.5) - 1, Math.round(cy - r * 0.6) + 1], [Math.round(cx - r * 0.5) - 1, Math.round(cy - r * 0.6) + 2]);
  return l;
};

// A tall pointed cypress standing on row by.
const cypress = (cx, by, h, w = 2.6) => part().where((x, y) => {
  const t = (by - y) / h;
  return t >= 0 && t <= 1 && Math.abs(x - cx) <= w * Math.sin(Math.PI * Math.min(1, 0.32 + t * 0.68)) + 0.3;
}, 'D');

export const pictures = [
  ['gelato in a cone', () => {
    const s = scene(S, S, 'Y').band(37, 43, 'O').band(36, 36, 'A');
    // the piazza wall: old bricks showing through the plaster, and two shuttered windows
    for (const [x, y] of [[1, 31], [4, 32], [39, 32], [36, 33], [40, 2], [2, 3], [5, 2], [3, 34]]) s.rect(x, y, x + 2, y, 'O');
    const win = part().rrect(1, 9, 8, 26, 3, 'B').rect(1, 14, 8, 26, 'B').outline();
    win.rect(4, 9, 5, 26, 'K');
    for (let y = 11; y <= 25; y += 2) win.rect(1, y, 3, y, 'V').rect(6, y, 8, y, 'V');
    win.rect(0, 27, 9, 27, 'A').rect(0, 28, 9, 28, 'K');
    s.draw(win).draw(win, 35, 0);

    const wafer = part().poly([[27, 13], [33, 1], [38, 3.5], [32, 16]], 'A').outline();
    wafer.edge('A', 'N', 'br', { against: 'K' }).line(31, 13, 36, 3, 'N').line(31, 6, 35, 8, 'N').line(29, 10, 33, 12, 'N');
    const cone = part().poly([[9, 25], [34, 25], [23, 41], [20, 41]], 'A').outline();
    cone.where((x, y) => cone.get(x, y) === 'A' && ((x + y) % 6 === 1 || (x - y + 102) % 6 === 0), 'N').edge('A', 'N', 'r', { against: 'K' }).swap('N', 'A', (x) => x < 14);
    const left = scoop(13.5, 20.5, 7.6, 'G', 'D', 'W').px('N', [11, 21], [12, 21], [16, 18], [10, 25], [15, 24], [16, 24], [18, 21], [8, 20]);
    const right = scoop(29.5, 20.5, 7.6, 'W', 'S', 'W').px('N', [26, 18], [27, 18], [31, 17], [32, 17], [28, 22], [29, 22], [33, 21], [34, 21], [25, 24], [31, 25], [32, 25]);
    const top = scoop(21.5, 10.5, 8.6, 'M', 'R', 'W').px('U', [22, 6], [23, 6], [26, 9], [27, 9], [19, 12], [20, 12], [24, 14], [25, 14], [15, 11], [16, 11]);
    s.draw(wafer).draw(cone).draw(right).draw(left).draw(top);
    // a drip running down the cone
    s.rows(13, 26, ['.GGGDD', '.GGGDK', 'KKGGDK', '.KGGDK', '.KGGDK', '.KWGDK', '.KGDDK', '..KKK.']);
    return s;
  }],

  ['the colosseum', () => {
    const s = scene(S, S, 'C').cloud(33, 10, 13, 'W').cloud(5, 5, 10, 'W');
    s.circ(41, 1, 5, 'Y');
    s.band(34, 43, 'G');
    const c = part(), cx = 21.5, R = 19.5;
    const drop = (x, k) => Math.round(k * Math.sqrt(Math.max(0, 1 - ((x - cx) / (R + 0.6)) ** 2)));
    // the outer wall: tall on the left, then broken away in steps to the low ring on the right
    const topAt = (x) => (x <= 13 ? 4 : x <= 16 ? 6 : x <= 19 ? 5 : x <= 21 ? 8 : x <= 23 ? 11 : x <= 25 ? 14 : 17);
    for (let x = 2; x <= 41; x++) for (let y = topAt(x) + drop(x, 2); y <= 34 + drop(x, 4); y++) c.set(x, y, 'A');
    // the inside of the far wall, seen over the broken edge
    const far = part().where((x, y) => x >= 20 && x <= 40 && y >= 14 - drop(x, 2) && y <= 22, 'N').outline();
    for (const x of [27, 31, 35, 38]) far.rect(x, 15, x + 1, 17, 'K');
    far.where((x, y) => far.get(x, y) === 'N' && far.get(x, y - 1) === 'K' && y < 15, 'A');
    c.outline();
    c.edge('A', 'N', 'r', { against: 'K', depth: 2 });
    // three rings of arches, and little square windows round the top
    const arches = [[4, 2], [8, 3], [13, 3], [18, 3], [23, 3], [28, 3], [33, 3], [37, 2]];
    for (const [y0, k, h] of [[27, 4, 6], [18.5, 3, 5], [10.5, 2, 4]]) {
      for (let x = 2; x <= 41; x++) {
        const y = Math.round(y0) + drop(x, k);
        if (c.get(x, y - 2) === 'A' && y0 > 12) c.set(x, y - 2, 'W');
        if (c.get(x, y + h) === 'A') c.set(x, y + h, 'O');
      }
      for (const [x, w] of arches) {
        const d = Math.round(y0) + drop(x + w / 2, k);
        if (y0 < 12 && x > 17) continue;
        c.rect(x, d, x + w - 1, d + h - 1, 'K');
        if (w === 3) c.px('A', [x, d], [x + 2, d]).rect(x + 2, d + 1, x + 2, d + h - 1, 'N');
      }
    }
    for (const x of [5, 10, 15]) c.rect(x, 7 + drop(x, 2), x + 1, 8 + drop(x, 2), 'N');
    s.draw(far).draw(c);
    // umbrella pines, and visitors to show how big it is
    const pine = (x, y) => { const p = part().rect(x, y, x + 1, y + 7, 'N').ell(x + 0.5, y - 1, 5.6, 2.8, 'D').ell(x + 0.5, y - 2.6, 3.4, 2, 'D').outline(); return p.rect(x - 2, y - 4, x, y - 4, 'G').px('G', [x - 3, y - 3], [x - 4, y - 2], [x - 3, y - 2]); };
    s.draw(pine(4, 34)).draw(pine(38, 33));
    for (const [x, y, col] of [[13, 41, 'R'], [16, 41, 'B'], [30, 41, 'R'], [25, 41, 'B'], [21, 41, 'R'], [33, 41, 'B']]) s.rect(x, y - 1, x + 1, y - 1, 'A').rect(x, y, x + 1, y + 1, col).rect(x, y + 2, x + 1, y + 2, 'K');
    for (const [x, y] of [[9, 42], [23, 43], [28, 43]]) s.rect(x, y, x + 1, y, 'D');
    return s;
  }],

  ['little red scooter', () => {
    const s = scene(S, S, 'A');
    for (const [x, y] of [[25, 3], [32, 2], [38, 6], [1, 20], [22, 24], [1, 31], [23, 29], [40, 27]]) s.rect(x, y, x + 2, y, 'N');
    // cobbles
    s.band(35, 43, 'S').band(34, 34, 'N');
    for (let y = 37, r = 0; y <= 43; y += 3, r++) { s.band(y, y, 'V'); for (let x = r % 2 ? 1 : 4; x < S; x += 6) s.rect(x, y - 2, x, y - 1, 'V'); }
    // a window with a box of flowers
    const w = part().rect(4, 0, 17, 9, 'C').outline().rect(10, 0, 11, 9, 'W').rect(4, 4, 17, 4, 'W').px('W', [6, 1], [5, 2], [14, 1], [13, 2]);
    w.rect(0, 0, 2, 9, 'G').rect(19, 0, 21, 9, 'G').rect(22, 0, 22, 9, 'K').rect(0, 10, 2, 10, 'K').rect(19, 10, 21, 10, 'K');
    for (let y = 1; y < 9; y += 2) w.rect(0, y, 2, y, 'D').rect(19, y, 21, y, 'D');
    const box = part().rect(3, 12, 18, 15, 'N').outline().rect(3, 12, 18, 12, 'O');
    const leaves = part();
    for (const [x, y] of [[4, 10], [7, 9], [10, 10], [13, 9], [16, 10]]) leaves.circ(x, y, 2.2, 'D');
    for (const [x, y, c] of [[3, 9, 'M'], [6, 7, 'Y'], [9, 9, 'M'], [12, 7, 'M'], [15, 9, 'Y'], [18, 8, 'M']]) leaves.twinkle(x, y, c).set(x, y, c === 'M' ? 'Y' : 'O');
    s.draw(w).draw(leaves).draw(box).px('D', [5, 12], [6, 12], [6, 13], [11, 12], [12, 12], [11, 13], [16, 12]);

    const wheel = (cx, cy) => { const l = part().circ(cx, cy, 5, 'K'); return l.circ(cx, cy, 2.6, 'S').circ(cx, cy, 1, 'V').px('W', [cx - 2, cy - 1], [cx - 1, cy - 2]); };
    s.draw(wheel(10, 37)).draw(wheel(35, 37));
    const body = part();
    blob(body, [[3, 27], [8, 23], [17, 23], [20, 27], [21, 32], [27, 32], [29, 26], [30, 15], [34, 15], [35, 26], [33, 34], [29, 36], [18, 36], [15, 33], [10, 31], [5, 33]], 'R');
    blob(body, [[29, 33], [34, 29], [40, 32], [41, 35], [36, 33.5], [31, 35]], 'R');
    body.outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    body.arc(9.5, 31, 8, 6, 285, 350, 'U').rect(19, 33, 27, 33, 'W').px('M', [7, 25], [8, 25], [6, 26], [31, 19], [31, 20], [31, 21], [34, 31], [35, 31]);
    body.rect(3, 27, 4, 29, 'Y');
    const seat = part().rrect(4, 19, 19, 22, 2, 'N').outline().rect(6, 19, 15, 19, 'A');
    // handlebars, a mirror and the headlamp
    const bars = part().line(27, 9, 38, 9, 'S').line(29, 8, 27, 4, 'S').circ(26.5, 3, 2, 'S').outline();
    bars.px('W', [26, 2], [27, 2], [26, 3], [31, 9], [35, 9]);
    const grips = part().rrect(22, 7, 27, 10, 1, 'K').rrect(38, 7, 43, 10, 1, 'K').rect(23, 8, 25, 8, 'S').rect(39, 8, 41, 8, 'S');
    const lamp = part().circ(32.5, 11.5, 4, 'R').outline().circ(32.5, 11.5, 2.6, 'Y').px('W', [31, 11], [32, 10], [32, 11]).edge('R', 'U', 'br', { against: 'K' });
    s.draw(body).draw(seat).draw(bars).draw(grips).draw(lamp);
    // a helmet each, hung by its strap
    const helmet = (x, y, c, lo) => part().rows(x, y, ['...K.K...', '...K.K...', '..KKKKK..', '.KccWWcK.', 'KccWWcclK', 'KwcWWcclK', 'KwcWWcclK', 'KccWWcllK', 'KcKKKKKlK', 'KcKSSSKlK', '.K.....K.'].map((r) => r.replace(/c/g, c).replace(/l/g, lo).replace(/w/g, 'W')));
    return s.draw(helmet(20, 11, 'M', 'R')).draw(helmet(35, 11, 'G', 'D'));
  }],

  ['aeroplane window', () => {
    const s = scene(S, S, 'C').band(40, 40, 'B');
    s.rect(42, 0, 42, 43, 'B');
    const rim = part().rrect(6, 1, 40, 42, 13, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    const hole = part().rrect(9, 4, 36, 38, 10, 'P').outline();
    const sky = part().band(0, 12, 'P').band(13, 17, 'M').band(18, 22, 'O').band(23, 43, 'W');
    sky.rect(9, 13, 16, 13, 'P').rect(31, 13, 36, 13, 'P').rect(9, 18, 14, 18, 'M').rect(18, 18, 21, 18, 'M').rect(33, 18, 36, 18, 'M');
    sky.circ(26.5, 18.5, 5.4, 'Y').circ(26.5, 18.5, 4, 'W');
    // thin evening clouds, and a white sea of them below
    sky.rect(12, 12, 20, 12, 'W').rect(14, 11, 18, 11, 'W').rect(9, 15, 13, 15, 'W').rect(31, 10, 36, 10, 'W');
    for (const [x, y, r] of [[19, 25, 3.4], [24, 25, 3], [30, 25, 3.4], [36, 24, 3.4]]) sky.circ(x, y, r, 'W');
    sky.rect(22, 23, 31, 24, 'W');
    for (const [x, y, w] of [[9, 25, 5], [22, 24, 4], [32, 23, 3], [9, 31, 7], [18, 33, 5], [11, 35, 9], [23, 36, 8], [15, 37, 5]]) sky.rect(x, y, x + w, y, 'M');
    const wing = part().poly([[39, 25], [39, 37], [30, 34], [13, 29], [12, 27], [22, 26]], 'S').outline();
    wing.edge('S', 'V', 'b', { against: 'K', depth: 2 }).line(16, 27, 37, 26, 'W').line(24, 28, 22, 31, 'V').line(33, 28, 31, 34, 'V');
    const tip = part().poly([[10, 19], [13, 19], [16, 27], [12, 28]], 'R').outline().edge('R', 'U', 'r', { against: 'K' }).px('W', [11, 21], [12, 21], [12, 22], [13, 22], [12, 23], [13, 23]);
    sky.draw(wing).draw(tip);
    // the blind, pushed nearly all the way up
    sky.band(0, 7, 'S').band(6, 6, 'W').band(8, 8, 'K').rect(19, 5, 26, 5, 'K');
    s.draw(rim).draw(hole);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (hole.get(x, y) === 'P') s.set(x, y, sky.get(x, y));
    // the seat in front
    const seat = part().rrect(-6, 17, 5, 50, 4, 'B').outline().edge('B', 'V', 'r', { against: 'K', depth: 2 }).rect(0, 18, 4, 24, 'W').rect(0, 25, 4, 25, 'S').rect(0, 26, 4, 26, 'K').rect(0, 32, 3, 33, 'O');
    return s.draw(seat);
  }],

  ['leaning tower', () => {
    const s = scene(S, S, 'B').band(26, 35, 'C').cloud(6, 11, 12, 'W').cloud(38, 27, 13, 'W');
    s.rect(1, 25, 9, 25, 'C').rect(30, 25, 40, 25, 'C');
    s.band(36, 43, 'G');
    // little houses and cypresses standing up straight, to show how far it leans
    const house = (x, y, w, c) => { const h = part().rect(x, y, x + w, 37, c).poly([[x - 1, y], [x + w / 2, y - 3.4], [x + w + 1, y]], 'R').outline(); return h.edge(c, 'N', 'r', { against: 'K' }).rect(x + 1, y + 2, x + 1, y + 3, 'K').rect(x + 3, y + 3, x + 4, y + 6, 'N'); };
    s.draw(house(1, 31, 5, 'A')).draw(house(36, 31, 6, 'A'));
    s.draw(cypress(32.5, 38, 13, 2.2).outline().px('G', [32, 30], [31, 32], [31, 33]));

    const t = part(), step = (x) => (x >= 3) + (x >= 7) + (x >= 12) + (x >= 15);
    const strip = (x0, y0, lines) => lines.forEach((ln, dy) => [...ln].forEach((ch, dx) => { if (ch !== '.') t.set(x0 + dx, y0 + dy + 1 + step(dx), ch); }));
    // from the ground up: each storey sits five up and one along
    const ring = ['WWWWWWWWWWWWWWWWSSS', 'WSVWSVWWSVSWWVSWVSS', 'WVVWVVWWVVVWWVVSVVS', 'WVVWVVWWVVVWWVVSVVS', 'SSSSSSSSSSSSSSSSSSS'];
    strip(7, 31, ['WWWWWWWWWWWWWWWWSSS', 'WWSWWSWWWSWWWSWWSWS', 'WSWWSWSWSWSWSWSSWSS', 'WSWWSWSWSNSWSWSSWSS', 'WSWWSWSWNNNWSWSSWSS', 'WSWWSWSWNNNWSWSSWSS', 'SSSSSSSSNNNSSSSSSSS']);
    for (let i = 0; i < 5; i++) strip(8 + i, 26 - i * 5, ring);
    strip(12, 0, ['.....WWWWWWWWS', '....WWWWWWWWWSS', '....WVWWVVVWVSS', '....WVWWVVVWVSS', '....WVWWVVVWVSS', '....SSSSSSSSSSS']);
    t.where((x, y) => t.get(x, y) === null && t.get(x, y - 1) && t.get(x, y + 1) && (t.get(x - 1, y) || t.get(x + 1, y)), 'S').outline();
    for (const [x, y, c] of [[3, 41, 'M'], [31, 41, 'M'], [38, 41, 'Y'], [34, 43, 'Y'], [42, 42, 'M']]) s.twinkle(x, y, c).set(x, y, c === 'M' ? 'Y' : 'R');
    return s.draw(t);
  }],

  ['carnival mask', () => {
    const s = scene(S, S, 'U');
    // soft folds in the velvet
    s.where((x, y) => (x + Math.round(3 * Math.sin(y / 6)) + 40) % 11 < 3, 'V');
    const feather = (deg, len, c, lo) => {
      const a = ((deg - 90) * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), bx = 21.5, by = 24;
      const l = part().where((x, y) => {
        const dx = x - bx, dy = y - by, t = (dx * ux + dy * uy) / len, d = Math.abs(dx * uy - dy * ux);
        return t >= 0 && t <= 1 && d <= 3.7 * Math.sin(Math.PI * Math.min(1, t ** 1.5 * 0.86 + 0.05)) ** 0.7;
      }, c).outline().edge(c, lo, 'br', { against: 'K' });
      return l.line(bx + ux * 8, by + uy * 8, bx + ux * (len - 3), by + uy * (len - 3), 'W');
    };
    const half = part();
    half.draw(feather(-67, 22, 'G', 'G')).draw(feather(-45, 22, 'P', 'V')).draw(feather(-23, 22.5, 'M', 'R'));
    // a ribbon to tie it with
    const tie = part();
    for (let y = 25; y <= 43; y++) { const x = 5 + 2.2 * Math.sin((y - 23) / 3); tie.rect(Math.round(x) - 1, y, Math.round(x) + 2, y, 'R'); }
    half.draw(tie.outline().edge('R', 'M', 'l', { against: 'K', depth: 2 }));
    half.rect(22, 0, 43, 43, '.');
    s.draw(half.mirror(21.5)).draw(feather(0, 23, 'C', 'B'));
    const m = blob(part(), [[21.5, 22], [14, 19.5], [7, 20], [2, 17], [3, 24], [6, 30], [12, 34], [17, 32.5], [19.5, 35], [21.5, 36.5], [23.5, 35], [26, 32.5], [31, 34], [37, 30], [40, 24], [41, 17], [36, 20], [29, 19.5]], 'Y').rect(22, 0, 43, 43, '.').mirror(21.5);
    m.outline();
    m.edge('Y', 'O', 'br', { against: 'K', depth: 2 });
    const holes = part().rows(6, 23, ['OOO.......', 'KKKOOOO...', 'OKKKKKKO..', '.OKKKKKKO.', '.OKKKKKKO.', '..OKKKKKO.', '...OOOOO..']);
    // scrolls, pearls and jewels
    holes.px('W', [10, 21], [13, 21], [16, 22], [7, 22], [4, 20]).px('O', [8, 30], [9, 31], [10, 31], [11, 31], [12, 30], [12, 29], [16, 30], [17, 29], [18, 28], [18, 27]);
    m.draw(holes.mirror(21.5));
    m.rows(18, 20, ['..KKKK..', '.KCCCCK.', 'KCWWCCBK', 'KCWCCBBK', '.KCCBBK.', '..KBBK..', '...KK...']);
    m.px('R', [21, 30], [22, 30], [21, 31], [22, 31], [21, 32], [22, 32], [20, 31], [23, 31]);
    return s.draw(m);
  }],

  ['slice with stretchy cheese', () => {
    const s = scene(S, S, 'V');
    // coloured lights on a wire, out of focus in the dark
    for (const [x, y, r] of [[3, 20, 2.4], [40, 19, 2.6], [5, 31, 1.8], [38, 30, 1.8]]) s.circ(x, y, r, 'B');
    const pie = part().ell(21.5, 49, 27, 13, 'A').outline().edge('A', 'N', 't', { against: 'K' }).ell(21.5, 51, 24, 12, 'R').ell(21.5, 52, 23.6, 12, 'Y');
    pie.rect(3, 42, 6, 43, 'R').rows(35, 40, ['.DDD.', 'DGGGD', 'DGDDG', 'DDGGG']);
    s.draw(pie);
    const c = part();
    c.poly([[6, 10], [38, 8], [22.5, 31]], 'Y');
    const strings = [[14.5, 20, 10, 43, 1.5], [19, 27, 17.5, 43, 0], [24, 29, 25, 43, 0.5], [29.5, 20, 33, 43, -2]];
    for (const [x0, y0, x1, y1, bend] of strings) {
      for (let i = 0; i <= 80; i++) { const u = i / 80, th = 1 + 2.6 * Math.abs(2 * u - 1) ** 3; c.dab(x0 + (x1 - x0) * u + bend * Math.sin(Math.PI * u), y0 + (y1 - y0) * u, 'Y', th); }
    }
    c.outline().edge('Y', 'O', 'r', { against: 'K' });
    c.where((x, y) => c.get(x, y) === 'Y' && y <= 13 - (x - 6) * 0.06, 'R');
    // tomato, basil and soft white cheese
    const tomato = (x, y) => part().circ(x, y, 3.4, 'R').edge('R', 'U', 'br').px('M', [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1], [x, y - 2]);
    c.draw(part().ell(22, 15, 3.4, 2.2, 'W').edge('W', 'S', 'b')).draw(part().ell(25, 23, 2.2, 1.6, 'W').edge('W', 'S', 'b'));
    c.draw(tomato(14, 15)).draw(tomato(30, 14));
    c.rows(17, 18, ['..DDDDD', '.DGGGGD', 'DGGDDGD', 'DGDGGGD', 'DDGGGD.', '.DDDD..']);
    s.draw(c);
    const crust = part().curve([5, 9], [21, -1], [39, 7], 'A', 5).outline().edge('A', 'N', 'b', { against: 'K', depth: 2 });
    crust.px('W', [10, 5], [11, 5], [12, 4], [13, 4], [14, 4]).px('N', [20, 3], [21, 3], [28, 4], [35, 6], [7, 8]);
    s.where((x, y) => y < 12 && y > 5 && x > 7 && x < 37 && (s.get(x, y) === 'K' || s.get(x, y) === 'V'), 'U');
    return s.draw(crust);
  }],

  ['boats under the volcano', () => {
    const s = scene(S, S, 'P').band(7, 13, 'M').band(14, 19, 'O').band(20, 26, 'Y');
    s.rect(0, 7, 9, 7, 'P').rect(31, 7, 43, 7, 'P').rect(0, 14, 6, 14, 'M').rect(33, 14, 43, 14, 'M').rect(37, 20, 43, 20, 'O');
    s.circ(5, 17, 4.8, 'Y').circ(5, 17, 3.4, 'W');
    s.band(27, 43, 'B');
    // the volcano, its lit side towards the sun, and a town asleep at its foot
    const v = part().poly([[-1, 26], [8, 19], [13, 13], [16, 7], [19, 6], [25, 6], [28, 8], [33, 15], [39, 21], [45, 24], [45, 27], [-1, 27]], 'V');
    v.rect(18, 6, 25, 6, '.').rect(18, 7, 26, 7, 'R').rect(20, 8, 24, 8, 'R').px('R', [21, 9], [22, 9], [24, 9]).outline();
    const lit = (y) => 17 - (y - 7) * 0.62;
    v.where((x, y) => v.get(x, y) === 'V' && y > 7 && x < lit(y) + (y % 5 < 2 ? 1 : 0) - (y > 17 ? 2 : 0), 'P');
    for (const [x, y, d, h] of [[20, 12, -2, 5], [24, 14, 0, 5], [28, 13, 3, 6]]) v.line(x, y, x + d, y + h, 'P');
    s.draw(v);
    s.rect(0, 26, 43, 26, 'D').rect(10, 25, 43, 25, 'D').rect(20, 24, 40, 24, 'D').rect(24, 23, 27, 23, 'D');
    s.rect(20, 25, 21, 26, 'W').rect(24, 25, 25, 26, 'W').rect(22, 26, 23, 26, 'W').rect(20, 24, 21, 24, 'R').rect(24, 24, 25, 24, 'R');
    // one wisp of smoke
    for (const [x, y, r] of [[22, 4.6, 1], [22.6, 3.2, 1.3], [24.4, 2.2, 1.5], [27, 2.4, 1.6], [29.6, 3, 1.4], [32, 2.6, 1.2], [34, 1.6, 1]]) s.circ(x, y, r, 'W');
    // light on the water
    for (const [x, y, w, c] of [[0, 28, 7, 'Y'], [0, 30, 3, 'Y'], [22, 29, 4, 'C'], [40, 29, 3, 'C'], [23, 33, 3, 'C'], [0, 34, 1, 'C'], [39, 37, 4, 'C'], [27, 40, 6, 'C'], [0, 41, 4, 'C'], [19, 43, 4, 'C'], [36, 42, 6, 'V'], [23, 37, 3, 'V'], [0, 38, 2, 'V']]) s.rect(x, y, x + w, y, c);
    // two little sailing boats
    const small = part().rect(33, 20, 33, 33, 'N').poly([[35, 21], [35, 30], [40, 30]], 'W').poly([[31, 23], [31, 30], [27, 30]], 'O').poly([[26, 33], [42, 33], [39, 36], [29, 36]], 'R').outline();
    small.edge('W', 'S', 'r', { against: 'K' }).edge('O', 'N', 'r', { against: 'K' }).rect(27, 33, 41, 33, 'W');
    const large = part().rect(11, 18, 11, 36, 'N').poly([[13, 19], [13, 33], [20, 33]], 'R').poly([[9, 21], [9, 33], [2, 33]], 'W').poly([[1, 36], [22, 36], [18, 40], [5, 40]], 'N').outline();
    large.edge('W', 'S', 'r', { against: 'K' }).rect(2, 36, 21, 36, 'O').rect(13, 25, 15, 26, 'W').rect(13, 30, 17, 31, 'W');
    s.draw(small).draw(large);
    s.rect(4, 42, 19, 42, 'V').rect(28, 38, 39, 38, 'V');
    return s;
  }],

  ['mosaic of a dog', () => {
    const s = scene(S, S, 'W');
    // a rope border, the same from the middle out on every side
    const rope = (u, v) => 'RRAABBAA'[(Math.floor(Math.abs(u - 21.5)) + v) % 8];
    s.where((x, y) => x < 6 || y < 6 || x > 37 || y > 37, 'K');
    for (let u = 1; u <= 42; u++) for (let v = 1; v <= 4; v++) s.set(u, v, rope(u, v)).set(u, 43 - v, rope(u, v)).set(v, u, rope(u, v)).set(43 - v, u, rope(u, v));
    for (const x of [0, 38]) for (const y of [0, 38]) s.rect(x, y, x + 5, y + 5, 'K').rect(x + 1, y + 1, x + 4, y + 4, 'Y').rect(x + 2, y + 2, x + 3, y + 3, 'G');

    const d = part();
    capsule(d, 20, 23.5, 30, 23, 4.4, 'K');
    d.circ(19.5, 22.5, 4.8, 'K');
    capsule(d, 18.5, 20, 17.5, 15, 3.6, 'K');
    d.circ(17, 13.5, 4.4, 'K');
    capsule(d, 14, 14.5, 11, 15, 2.5, 'K');
    capsule(d, 18.5, 25, 18, 33, 1.6, 'K'); capsule(d, 23, 25, 24, 33, 1.6, 'K');
    d.circ(31, 24, 4.2, 'K');
    capsule(d, 32, 26, 34, 30, 1.6, 'K'); capsule(d, 34, 30, 33, 34, 1.5, 'K'); capsule(d, 29, 26, 29, 33, 1.6, 'K');
    for (const x of [16, 22, 27, 31]) d.rect(x, 33, x + 3, 35, 'K').px('.', [x, 33]);
    d.curve([33, 20], [38, 17], [34, 9], 'K', 2.4);
    // the grout between the tiles: dots of it, darker where the tiles are black
    s.where((x, y) => x > 5 && y > 5 && x < 38 && y < 38 && x % 3 === 1 && y % 3 === 1, 'S');
    d.where((x, y) => d.get(x, y) === 'K' && x % 3 === 1 && y % 3 === 1, 'V');
    // a floppy ear, a bright eye, a smile with the tongue out
    capsule(d, 21.5, 12, 23, 17, 2.2, 'K');
    d.curve([19, 9], [18, 14], [20, 18], 'W').px('W', [21, 19], [15, 12], [16, 12], [16, 13]).px('K', [15, 13], [13, 13], [16, 11], [15, 11], [14, 12], [14, 11], [17, 10]);
    d.rect(9, 17, 14, 17, 'W').rows(10, 17, ['RRR', 'RRR', '.R.']);
    // his collar, tag and lead
    d.rows(14, 19, ['RRR.....', '.RRRRRRR', '...RRRRR']).rect(16, 22, 17, 23, 'Y');
    s.draw(d);
    s.curve([21, 20], [30, 21], [30, 6], 'R', 2);
    // a few tiles have gone in two thousand years, down to the sandy mortar
    const gap = part();
    for (const [x, y, w, h] of [[36, 34, 4, 3], [31, 37, 8, 2], [33, 39, 9, 3], [1, 25, 3, 6], [4, 28, 5, 3], [25, 1, 6, 2], [28, 3, 5, 2], [6, 6, 3, 2], [3, 6, 3, 5]]) gap.rect(x, y, x + w - 1, y + h - 1, 'A');
    gap.edge('A', 'N', 'tl');
    s.draw(gap);
    return s;
  }],

  ['lemon tree in a pot', () => {
    const s = scene(S, S, 'C').band(16, 25, 'B').band(26, 37, 'W').band(28, 28, 'S').band(37, 43, 'O');
    for (let y = 37, r = 0; y <= 43; y += 3, r++) { s.band(y, y, 'A'); for (let x = r % 2 ? 2 : 6; x < S; x += 8) s.rect(x, y, x, y + 2, 'A'); }
    for (const [x, y] of [[1, 18], [39, 21], [36, 23], [1, 23], [5, 21], [40, 18]]) s.rect(x, y, x + 2, y, 'C');
    s.poly([[3, 10], [3, 15], [7, 15]], 'W').rect(1, 16, 7, 16, 'R').rect(2, 17, 7, 17, 'R');
    for (let x = 1; x < S; x += 5) s.rect(x, 30, x + 2, 35, 'S').rect(x + 1, 30, x + 2, 34, 'B');
    const trunk = part().rect(19, 24, 24, 33, 'N').outline().rect(19, 24, 20, 33, 'A');
    const tree = part().ell(21.5, 14, 12.4, 11.6, 'G');
    for (let a = 10; a < 360; a += 40) tree.circ(21.5 + Math.cos((a * Math.PI) / 180) * 10.6, 14 + Math.sin((a * Math.PI) / 180) * 9.6, 3.1, 'G');
    for (const [x, y] of [[21, 7], [15, 14], [24, 14], [32, 16], [21, 22], [29, 6], [12, 7], [28, 22]]) tree.rows(x, y, ['D..D', '.DD.']);
    for (const [x, y] of [[14, 2], [23, 2], [8, 10], [18, 8], [28, 9], [9, 17], [19, 16], [27, 17]]) tree.rows(x, y, ['.DDDDD.', 'DYYYYYD', 'DYWYYYOD', 'DYYYYYOD', '.DYYOOD.', '..DDDD..']);
    tree.outline().edge('G', 'D', 'br', { against: 'K', depth: 2 });
    const pot = part().poly([[14, 34], [29, 34], [27, 42], [16, 42]], 'W').outline();
    pot.edge('W', 'S', 'r', { against: 'K' }).rect(16, 41, 27, 42, 'B').px('K', [16, 42], [27, 42]);
    for (const x of [17, 21, 25]) pot.px('B', [x, 36], [x + 1, 36], [x - 1, 37], [x + 2, 37], [x - 1, 38], [x + 2, 38], [x, 39], [x + 1, 39]).rect(x, 37, x + 1, 38, 'Y');
    const rim = part().rrect(12, 31, 31, 33, 1, 'B').outline().edge('B', 'V', 'br', { against: 'K' }).px('W', [14, 31], [15, 31], [16, 31]);
    return s.draw(trunk).draw(pot).draw(rim).draw(tree);
  }],

  ['cannoli on a plate', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 1, y0: 1 });
    const plate = part().ell(21.5, 22, 20.4, 19.4, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    plate.ell(21.5, 22.5, 17.4, 16.6, 'B').ell(21.5, 22.5, 16.4, 15.6, 'C');
    s.draw(plate);
    const cannolo = (x0, y0, x1, y1, topping) => {
      const l = part().circ(x1 + 1.6, y1 - 1, 3.3, 'W').outline().edge('W', 'S', 'r', { against: 'K' });
      const tube = part(); capsule(tube, x0, y0, x1, y1, 4.6, 'O'); tube.outline().edge('O', 'N', 'br', { against: 'K', depth: 2 });
      const at = (t, d) => [Math.round(x0 + (x1 - x0) * t - d * 0.55), Math.round(y0 + (y1 - y0) * t - d * 0.83)];
      tube.line(...at(0.3, 3), ...at(0.95, 3), 'Y');
      for (const [t, d] of [[0.4, 0], [0.62, -1], [0.8, 1], [0.95, -1], [0.55, 1.4]]) { const [x, y] = at(t, d); tube.px('N', [x, y], [x + 1, y]); }
      for (const [t, d] of [[0.35, 4], [0.5, 2], [0.7, 4], [0.85, 2], [0.72, 0], [1.02, 1]]) tube.px('W', at(t, d));
      const cream = part().circ(x0 - 1, y0 + 0.6, 5.2, 'W').outline().edge('W', 'S', 'br', { against: 'K' });
      return l.draw(tube).draw(topping(cream, Math.round(x0 - 1), Math.round(y0 + 1)));
    };
    const nuts = (l, x, y) => l.px('G', [x - 2, y - 3], [x - 1, y - 3], [x + 1, y - 2], [x + 2, y - 2], [x - 3, y], [x - 3, y - 1], [x, y], [x, y + 1], [x + 3, y], [x + 3, y + 1], [x - 1, y + 3], [x, y + 3]).px('D', [x - 1, y - 2], [x + 2, y - 1], [x - 2, y], [x + 1, y + 1], [x + 2, y + 1], [x + 1, y + 3]);
    const cherry = (l, x, y) => l.draw(part().circ(x + 0.5, y - 0.5, 2.8, 'R').edge('R', 'U', 'br').px('W', [x - 1, y - 2], [x, y - 2], [x - 1, y - 1]).px('D', [x + 1, y - 4], [x + 2, y - 5]));
    s.draw(cannolo(10, 17, 24, 8, nuts)).draw(cannolo(14, 27, 31, 16, cherry)).draw(cannolo(20, 36, 35, 26, nuts));
    return s;
  }],

  ["legionary's helmet", () => {
    const s = scene(S, S, 'Y').cloud(39, 10, 11, 'W').cloud(3, 14, 9, 'W');
    s.ell(4, 40, 17, 11, 'G').ell(38, 40, 15, 13, 'G').band(38, 43, 'G');
    s.draw(cypress(38, 33, 11, 1.8)).draw(cypress(42, 34, 9, 1.8)).draw(cypress(2, 34, 9, 1.8));
    const stone = part().poly([[3, 39], [7, 36], [37, 36], [40, 39], [41, 43], [3, 43]], 'A').outline().edge('A', 'N', 'br', { against: 'K', depth: 2 });
    stone.line(12, 40, 16, 41, 'N').line(16, 41, 17, 43, 'N').rect(31, 40, 34, 40, 'N').rect(7, 37, 13, 37, 'W');
    s.draw(stone);
    // the crest: a stiff red brush over the top, front to back
    const cx = 20, cy = 21;
    const polar = (x, y) => [Math.hypot(x - cx, y - cy), (Math.atan2(cy - y, x - cx) * 180) / Math.PI];
    const crest = part().where((x, y) => { const [r, a] = polar(x, y); return r >= 10 && r <= 18.6 && (a >= 24 || a < -168); }, 'R').outline();
    crest.where((x, y) => { const [r, a] = polar(x, y); return crest.get(x, y) === 'R' && r > 13.6 && Math.round(a + 360) % 14 < 4; }, 'U');
    crest.where((x, y) => crest.get(x, y) !== null && crest.get(x, y) !== 'K' && polar(x, y)[0] <= 13.6, 'O');
    crest.arc(cx, cy, 16.6, 16.6, 205, 262, 'M');
    s.draw(crest);
    const h = part().ell(cx, cy, 11.6, 11, 'S').rect(0, 23, 43, 43, '.');
    h.poly([[8.5, 22], [21, 22], [21, 31], [14, 31], [9, 34], [3, 34], [7, 28]], 'S');
    h.outline().edge('S', 'V', 'br', { against: 'K', depth: 2 });
    h.arc(20, 21, 8.6, 8, 200, 262, 'W').px('W', [13, 14], [14, 13], [15, 12], [9, 26], [8, 29], [7, 30]);
    h.curve([20, 19], [23, 12], [28, 18], 'V').rect(8, 30, 14, 30, 'V').rect(10, 27, 15, 27, 'V');
    const cheek = part().poly([[16, 24], [29, 24], [28, 28], [30, 31], [26, 38], [21, 38], [17, 31]], 'S').outline().edge('S', 'V', 'br', { against: 'K', depth: 2 });
    cheek.rect(18, 25, 18, 30, 'W').rect(21, 27, 24, 30, 'Y').rect(22, 28, 23, 29, 'W').px('O', [24, 30], [23, 30], [24, 29]).px('S', [21, 27], [24, 27], [21, 30]).px('Y', [24, 35], [24, 34]);
    const brow = part().poly([[9, 20], [34, 20], [37, 22], [9, 22]], 'Y').outline().edge('Y', 'O', 'b', { against: 'K' });
    for (const x of [11, 16, 21, 26, 31]) brow.px('W', [x, 20]);
    s.draw(h).draw(cheek).draw(brow);
    return s;
  }],

  ['cat asleep on a column', () => {
    const s = scene(S, S, 'P').band(26, 33, 'M').band(34, 43, 'G');
    s.rect(0, 26, 6, 26, 'P').rect(36, 26, 43, 26, 'P').rect(1, 6, 9, 6, 'M').rect(3, 5, 7, 5, 'M').rect(33, 4, 42, 4, 'M').rect(36, 3, 40, 3, 'M');
    const ruin = (x, y) => part().rect(x, y, x + 4, 36, 'A').rect(x - 1, y - 1, x + 5, y, 'A').rect(x + 4, y - 1, x + 5, 36, 'N').rect(x + 2, y + 2, x + 2, 36, 'N');
    s.draw(ruin(1, 18)).draw(ruin(38, 12));
    const col = part().poly([[9, 26], [34, 26], [34, 34], [32, 36], [34, 38], [34, 44], [9, 44], [9, 26]], 'W').outline();
    for (let x = 13; x <= 30; x += 4) col.rect(x, 29, x, 43, 'S').rect(x, 28, x, 28, 'W');
    col.edge('W', 'S', 'r', { against: 'K', depth: 2 });
    col.line(24, 31, 21, 34, 'K').line(21, 34, 23, 37, 'K').line(23, 37, 21, 39, 'K');
    s.draw(col);
    const cat = blob(part(), [[7, 20], [11, 11], [21, 6], [31, 9.5], [36.5, 18], [33, 26], [21, 27], [10, 26]], 'O').outline();
    cat.edge('O', 'R', 'br', { against: 'K', depth: 1 });
    for (const [a, b, c] of [[[18, 7], [20, 9], [20, 13]], [[23, 7], [25, 10], [24, 14]], [[28, 8], [30, 12], [28, 17]], [[33, 12], [33, 16], [31, 19]]]) cat.curve(a, b, c, 'R', 1.6);
    s.draw(cat);
    // the tail, tucked round to the front
    const tail = part().curve([34, 20], [35, 27], [18, 25], 'O', 4).outline().edge('O', 'R', 'b', { against: 'K' });
    tail.where((x, y) => tail.get(x, y) === 'O' && x < 21, 'W').where((x, y) => 'OR'.includes(tail.get(x, y) || '-') && (x === 25 || x === 29 || x === 30 || y === 23), 'R');
    s.draw(tail);
    const head = part().ell(13, 19.5, 7.4, 6, 'O').poly([[6.5, 17], [6.5, 10], [12, 14]], 'O').poly([[19.5, 17], [19.5, 10], [14, 14]], 'O').outline().edge('O', 'R', 'br', { against: 'K' });
    head.px('M', [8, 13], [8, 14], [9, 14], [18, 13], [18, 14], [17, 14]).rect(13, 14, 13, 16, 'R').rect(11, 14, 11, 15, 'R').rect(15, 14, 15, 15, 'R');
    head.rows(7, 18, ['KOOKOOOKOOK', '.KK.....KK.']).ell(13, 22, 3.2, 1.8, 'W').px('U', [12, 21], [13, 21], [14, 21], [13, 22]).px('K', [12, 23], [14, 23]);
    s.draw(head);
    // poppies
    for (const [x, y] of [[1, 33], [4, 38], [37, 34], [39, 39]]) s.rect(x + 2, y + 3, x + 2, 43, 'D').rows(x, y, ['.RRR.', 'RRRRR', 'RRKRR', '.UUR.']);
    return s;
  }],

  ['marble statue in sunglasses', () => {
    const s = scene(S, S, 'C').cloud(38, 12, 10, 'W').cloud(4, 9, 9, 'W');
    // a clipped hedge with roses in it
    s.band(21, 43, 'G');
    for (let x = 0; x < S; x += 6) s.ell(x + 2, 21, 3.4, 2, 'G');
    for (let y = 23, r = 0; y < S; y += 4, r++) for (let x = r % 2 ? 0 : 3; x < S; x += 6) s.rows(x, y, ['D..D', '.DD.']);
    for (const [x, y] of [[2, 26], [38, 24], [5, 33], [40, 32], [0, 38]]) s.rect(x, y, x + 2, y + 2, 'M').px('R', [x + 1, y + 1], [x + 2, y + 2]).px('G', [x, y], [x + 2, y]);

    const b = part().poly([[3, 44], [6, 38], [16, 35], [17, 28], [26, 28], [27, 35], [37, 38], [40, 44]], 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    b.rect(17, 33, 26, 34, 'S').curve([8, 38], [18, 42], [33, 38], 'S').curve([11, 41], [20, 44], [30, 41], 'S').line(5, 42, 9, 43, 'S');
    s.draw(b);
    const face = part().poly([[12, 14], [31, 14], [31, 25], [28.5, 31], [24, 34], [19, 34], [14.5, 31], [12, 25]], 'W').outline().edge('W', 'S', 'r', { against: 'K', depth: 2 });
    face.rect(23, 26, 23, 28, 'S').rect(20, 29, 23, 29, 'S').px('V', [18, 31], [19, 32], [20, 32], [21, 32], [22, 32], [23, 32], [24, 31], [25, 30]);
    s.draw(face);
    // curls, each with its own shadow
    const curls = [[21.5, 9.5], [15.5, 11], [27.5, 11], [10.5, 15], [32.5, 15], [10, 21], [33, 21], [18.5, 14.5], [24.5, 14.5], [13.5, 17.5], [29.5, 17.5]];
    const hair = part();
    for (const [x, y] of curls) hair.circ(x, y, 3.5, 'W');
    hair.outline();
    for (const [x, y] of curls) {
      const X = Math.round(x), Y = Math.round(y);
      hair.draw(part().circ(x, y, 3.5, 'S').circ(x, y, 2.6, 'W').px('S', [X, Y], [X - 1, Y], [X - 1, Y - 1]));
    }
    s.draw(hair);
    const specs = part().rrect(11, 20, 20, 25, 2, 'Y').rrect(23, 20, 32, 25, 2, 'Y').rect(20, 21, 23, 21, 'Y').outline();
    for (const x of [12, 24]) specs.rrect(x, 21, x + 7, 24, 1, 'B').rect(x + 1, 24, x + 6, 24, 'V').px('C', [x + 1, 22], [x + 2, 21], [x + 2, 22], [x + 1, 23], [x + 3, 21]);
    s.draw(specs);
    // the pigeon, quite at home
    const bird = part().rows(15, 1, ['..SSS.........', '.SSSSS........', 'OOSSSS........', 'O.GGGG........', '..GPPPPSS.....', '..PPPPPSSSS...', '..SSSSVVVVSSS.', '...SSSSSSSVVVV', '....SSSSSS....']).outline();
    bird.px('K', [18, 2]).px('W', [22, 6], [23, 6]);
    s.draw(bird).px('O', [20, 10], [20, 11], [23, 10], [23, 11], [19, 11], [22, 11]);
    return s;
  }],

  ['pigeon steals a crisp', () => {
    const s = scene(S, S, 'C').band(25, 43, 'A').cloud(20, 6, 9, 'W');
    // the square: a tall house, a row of low ones, and big paving stones
    s.rect(0, 2, 13, 24, 'O').rect(0, 1, 14, 2, 'R');
    for (const [x, y] of [[2, 5], [8, 5], [2, 13], [8, 13]]) s.rect(x, y, x + 3, y + 4, 'U').rect(x + 1, y, x + 2, y + 4, 'C');
    s.rect(14, 20, 43, 24, 'Y').rect(14, 18, 43, 19, 'R');
    for (let x = 33; x < S; x += 5) s.rect(x, 22, x + 1, 24, 'U');
    for (const y of [28, 33, 40]) s.rect(0, y, 43, y, 'N');
    for (const x of [-46, -12, 21, 54, 90]) s.where((px, py) => py >= 25 && px === Math.round(21 + ((x - 21) * (py - 14)) / 29), 'N');
    // the packet it came from
    const bag = part().rect(0, 37, 8, 43, 'R').px('R', [0, 36], [2, 36], [4, 36], [6, 36], [8, 36]).outline().rect(0, 38, 8, 38, 'W').rows(1, 40, ['.YYYY.', 'YYYYYO', 'YYYYOO', '.YOOO.']).rect(8, 37, 8, 43, 'U');
    s.draw(bag);
    for (const [x, y] of [[13, 41], [19, 37], [18, 43]]) s.rows(x, y, ['.OO.', 'YYYO', '.YY.']);

    const leg = (pts) => { const l = part(); for (let i = 1; i < pts.length; i++) if (pts[i] && pts[i - 1]) capsule(l, ...pts[i - 1], ...pts[i], 0.8, 'M'); return l.outline(); };
    s.draw(leg([[15, 28], [13, 34], [7, 33], [5, 30], null, [7, 33], [4, 34]]));
    s.draw(leg([[21, 28], [27, 33], [28, 39], [33, 39], null, [28, 39], [24, 40]]));
    const p = blob(part(), [[0, 16], [9, 15], [16, 13], [20, 9], [23.5, 4], [28, 4], [31, 8], [30, 13], [31, 20], [26, 28], [17, 29.5], [9, 26], [0, 21]], 'S').outline();
    p.edge('S', 'V', 'br', { against: 'K', depth: 1 });
    // the green and purple sheen on his neck
    p.where((x, y) => p.get(x, y) === 'S' && y + (x % 3 === 0 ? 1 : 0) >= 12 && y + (x % 3 === 0 ? 1 : 0) <= 14 && x > 18, 'G');
    p.where((x, y) => p.get(x, y) === 'S' && y + (x % 3 === 1 ? 1 : 0) >= 14 && y + (x % 3 === 1 ? 1 : 0) <= 17 && x > 19, 'P');
    p.where((x, y) => 'SV'.includes(p.get(x, y) || '-') && x < 3, 'V');
    const wing = blob(part(), [[4, 21], [11, 16.5], [19, 17], [24, 21], [20, 25], [12, 25]], 'W').outline().edge('W', 'S', 'b', { against: 'K' });
    wing.line(11, 18, 10, 24, 'V', 1.6).line(16, 18, 15, 24, 'V', 1.6);
    p.draw(wing);
    // the crisp: a big golden one, with a wave in it
    const beak = part().poly([[31, 7.5], [34, 9], [35, 11], [31, 12]], 'M').outline().rect(31, 10, 35, 10, 'K');
    const crisp = part().rows(33, 5, ['....YYYY..', '..YYYYYYY.', '.YYYYYYYYY', '.YYYYYYYYY', 'YYYYYYYYYY', 'YYYYYYYYYY', 'YYYYYYYYY.', '.YYYYYYYYY', '.YYYYYYYYY', '..YYYYYYY.', '...YYYY...']).outline().edge('Y', 'O', 'br', { against: 'K' });
    crisp.px('N', [39, 8], [40, 8], [40, 12], [35, 13], [37, 14], [38, 11]).px('W', [37, 6], [38, 6], [36, 7]).px('O', [36, 11], [36, 12], [41, 10], [38, 9]);
    s.draw(p).draw(crisp).draw(beak);
    s.rows(24, 6, ['.OOO.', 'OWKKO', 'OKKKO', 'OKKKO', '.OOO.']).rect(24, 5, 27, 5, 'K');
    return s;
  }],
];
