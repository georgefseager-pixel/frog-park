// Big Pengin, first half: the machines, the prizes, and the mopping up. 44 x 44.
// Every machine and prize here is made up. The plushies with names come from corner-kit.mjs;
// the toys in the machines and on the wall are plain little animals drawn by toy() below.
import { scene, layer } from './draw.mjs';
import { big, mid } from './corner-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A soft crescent of shadow on the bottom right of a round thing.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A gold coin seen at a tilt: rx wide, ry tall, with a thick rim underneath.
const coin = (cx, cy, rx = 3.5, ry = 2.5, thick = 1) => {
  const l = part();
  l.ell(cx, cy + thick, rx, ry, 'O').ell(cx, cy, rx, ry, 'Y').outline();
  return l.px('W', [Math.round(cx - rx * 0.5), Math.round(cy - ry * 0.5)], [Math.round(cx - rx * 0.5) + 1, Math.round(cy - ry * 0.5)]);
};

// A plain toy animal's head, its middle at (cx, cy), rx by ry.
const TOYS = { bear: ['N', 'K', 'A'], bunny: ['W', 'S', 'M'], cat: ['P', 'V', 'W'], frog: ['G', 'D', 'G'], pig: ['M', 'U', 'M'], fox: ['O', 'R', 'W'], mouse: ['S', 'V', 'M'], pup: ['A', 'N', 'W'], bird: ['C', 'B', 'O'] };
const toy = (kind, cx, cy, rx = 4.5, ry = 3.6) => {
  const [c, lo, x2] = TOYS[kind], l = part(), e = Math.max(1, rx * 0.4), k = rx / 4.5;
  for (const s of [-1, 1]) {
    if (kind === 'bunny') l.ell(cx + s * 2.1 * k, cy - ry - 2 * k, 1.2 * k, 3.4 * k, c);
    else if (kind === 'cat' || kind === 'fox') l.poly([[cx + s * rx * 0.25, cy - ry + 1], [cx + s * rx * 0.8, cy - ry - 2 * k], [cx + s * rx * 0.95, cy - ry * 0.2]], c);
    else if (kind === 'frog') l.circ(cx + s * rx * 0.55, cy - ry + 0.3, 1.5 * k, c);
    else if (kind === 'mouse') l.circ(cx + s * rx * 0.85, cy - ry + 0.4, 2.1 * k, c);
    else if (kind === 'bear' || kind === 'pig') l.circ(cx + s * rx * 0.72, cy - ry + 0.2, 1.6 * k, c);
  }
  l.ell(cx, cy, rx, ry, c).mirror(cx).outline().edge(c, lo, 'br', { against: 'K' });
  const big = rx > 5.5, ey = Math.round(cy - (big ? 1 : 0)), mx = Math.round(cx);
  if (kind === 'fox' || kind === 'pup') l.swap(c, x2, (x, y) => ((x - cx) / (rx * 0.6)) ** 2 + ((y - cy - ry) / (ry * 0.8)) ** 2 <= 1);
  if (kind === 'bear') l.ell(cx, cy + ry * 0.45, rx * 0.42, ry * 0.36, x2);
  if (kind === 'pup') l.rect(Math.round(cx - rx), Math.round(cy - 2 * k), Math.round(cx - rx + 1.2 * k), Math.round(cy + 1 * k), 'N').rect(Math.round(cx + rx - 1.2 * k), Math.round(cy - 2 * k), Math.round(cx + rx), Math.round(cy + 1 * k), 'N');
  for (const s of [-1, 1]) { const x = Math.round(cx + s * e); if (big) l.rect(x, ey - 1, x, ey, 'K'); else l.set(x, ey, 'K'); }
  if (kind === 'pig') l.rect(mx - 1, ey + 1, mx + 1, ey + (big ? 2 : 1), 'U');
  else if (kind === 'bird') l.rect(mx - (big ? 1 : 0), ey + 1, mx + (big ? 1 : 0), ey + 2, 'O');
  else if (kind === 'bunny' || kind === 'mouse' || kind === 'cat') { l.set(mx, ey + 1, kind === 'cat' ? 'W' : 'M'); if (big) l.rect(mx - 1, ey + 3, mx + 1, ey + 3, 'K'); }
  else if (kind === 'frog') l.rect(mx - 1, ey + 2, mx + 1, ey + 2, 'K');
  else l.set(mx, ey + 1, 'K');
  return l;
};

// Keeps only the cells of l inside a box (things seen through a window).
const clip = (l, x0, y0, x1, y1) => l.where((x, y) => x < x0 || x > x1 || y < y0 || y > y1, '.');

// A whole toy, sitting up: the left half of each (the last column is the middle). a: its own colour, b: its second.
const SITTING = {
  bear: ['.aa...', 'aaaaaa', 'aaaaaa', 'aaaaaa', 'aaKaaa', 'aaabbK', 'aaabbb', '.aaaaa', '..llll', '.aaabb', '..aabb', '..aa..'],
  bunny: ['..ab..', '..ab..', '..aa..', '.aaaaa', 'aaaaaa', 'aaKaab', 'aaaaaa', '.aaaaa', '..llll', '.aaabb', '..aabb', '..aa..'],
  cat: ['.a....', '.aa...', 'aaaaaa', 'aaaaaa', 'aaKaaa', 'aaaaaM', 'aaaabb', '.aaaaa', '..llll', '.aaabb', '..aabb', '..aa..'],
  frog: ['.aaa..', '.aKa..', 'aaaaaa', 'aaaaaa', 'aaaaaa', 'aaKaaa', 'aaaKKK', '.aaaaa', '..llll', '.aaaWW', '..aaWW', '..aa..'],
  pig: ['aa....', 'aaaaaa', 'aaaaaa', 'aaaaaa', 'aaKaaa', 'aaabbb', 'aaabKb', '.aaaaa', '..llll', '.aaaWW', '..aaWW', '..aa..'],
  fox: ['.a....', '.aa...', 'aaaaaa', 'aaaaaa', 'aaKaaa', 'abbabK', 'bbbbbb', '.bbbbb', '..llll', '.aaabb', '..aabb', '..aa..'],
  mouse: ['.aa...', 'abba..', 'abbaaa', '.aaaaa', 'aaaaaa', 'aaKaaa', 'aaaaab', '.aaaaa', '..llll', '.aaabb', '..aabb', '..aa..'],
  bird: ['.....a', '...aaa', '.aaaaa', 'aaaaaa', 'aaKaaa', 'aaaabb', 'aaaaab', '.aaaaa', '..llll', '.aaaWW', '..aaWW', '..bb..'],
  pup: ['..aaaa', '.aaaaa', 'NNaaaa', 'NNaaaa', 'NNKaaa', 'NNabbK', '.Nabbb', '..aaaa', '..llll', '.aaabb', '..aabb', '..aa..'],
};
const sitting = (kind, x, y) => { // x, y: the top left of its outline, which is 13 x 14
  const [c, lo, x2] = TOYS[kind], l = part();
  const lines = SITTING[kind].map((h) => (h + [...h.slice(0, 5)].reverse().join('')).replaceAll('a', c).replaceAll('b', x2).replaceAll('l', lo));
  // shaded without its face, so that no shadow falls beside the eyes
  l.rows(x + 1, y + 1, lines.map((h) => h.replaceAll('K', c))).outline().edge(c, lo, 'br', { against: 'K' });
  return l.rows(x + 1, y + 1, lines.map((h) => h.replace(/[^K]/g, '.')));
};

// An orange ball with dark seams, its middle at (x, y), 13 across with its outline.
const hoopBall = (x, y) => part().rows(x - 5, y - 5, ['...YOKOO...', '..YOOKOOO..', '.KYOOKOOOK.', 'OKOOOKOOOKO', 'OOKOOKOOKON', 'KKKKKKKKKKK', 'OOKOOKOOKON', 'OKOOOKOOOKN', '.KOOOKOONK.', '..OOOKONN..', '...OOKNN...']).outline();

// Puts a kit layer down with its middle on column x and its feet on row y.
const stand2 = (s, l, x, y) => s.draw(l, x - l.cx, y - l.h + 1);

// A strip of tickets standing on its edge, H tall, along a path given by the strip's lower edge.
// Tickets are `len` long, with a tear line between them and a star on each.
const ribbon = (pts, H, len = 11) => {
  const l = part(), n = pts.length, at = [];
  for (let i = 1, d = 0; i < n; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    d += Math.hypot(x - px, (y - py) * 1.6);
    at.push({ x, y, d, back: x < px });
  }
  // the far parts first, so that near loops cover them
  const star = ['..W..', 'WWWWW', '.WWW.', 'WW.WW'];
  for (const { x, y, d, back } of at.sort((a, b) => a.y - b.y)) {
    const X = Math.round(x), Y = Math.round(y), q = ((d % len) + len) % len;
    for (let h = 0; h <= H; h++) {
      let c = h === 0 || h === H ? 'K' : back ? 'R' : h === H - 1 ? 'Y' : 'O';
      if (q < 1 && h > 0 && h < H) c = back ? 'U' : 'N';
      const mark = star[H - 3 - h] && star[H - 3 - h][Math.floor(q - (len - 5) / 2 - 0.5)];
      if (mark === 'W') c = back ? 'O' : 'W';
      l.set(X, Y - h, c);
    }
  }
  return l;
};

export const pictures = [
  ['claw machine', () => {
    const s = scene(S, S, 'V').dots('B', 8, 6, { x0: 1, y0: 2 }).band(37, 43, 'B').band(37, 37, 'K');
    for (let x = -6; x < 44; x += 8) s.rect(x, 38, x + 3, 40, 'V').rect(x + 4, 41, x + 7, 43, 'V');
    const m = part().rrect(5, 1, 38, 8, 3, 'R').rect(6, 8, 37, 41, 'R').outline();
    m.edge('R', 'U', 'br', { against: 'K', depth: 2 }).rect(5, 8, 38, 8, 'K');
    // bulbs along the top
    for (let x = 9; x <= 34; x += 5) m.rect(x, 4, x + 1, 5, 'Y').set(x, 4, 'W');
    m.rect(8, 9, 35, 32, 'K').rect(9, 10, 34, 31, 'C');
    const heap = part();
    for (const a of [['pig', 7, 15], ['bunny', 25, 14], ['fox', 28, 22], ['bird', 3, 22], ['bear', 15, 22]]) heap.draw(sitting(...a).swap('A', 'W'));
    m.draw(clip(heap, 9, 10, 34, 31));
    // the rail and the claw over them
    m.rect(9, 10, 34, 10, 'S').rect(9, 11, 34, 11, 'K');
    const claw = part().rect(19, 10, 24, 11, 'S').rect(21, 12, 22, 12, 'S').rect(19, 13, 24, 14, 'S').line(18, 14, 17, 16, 'S').line(25, 14, 26, 16, 'S').px('S', [17, 17], [26, 17], [18, 18], [25, 18]).outline();
    m.draw(claw.rect(19, 13, 22, 13, 'W').rect(19, 10, 22, 10, 'W'));
    m.px('W', [10, 17], [10, 16], [11, 15], [11, 14], [33, 14], [33, 13], [32, 15], [32, 16]);
    // controls and the prize door
    m.rect(6, 33, 37, 33, 'Y').rect(6, 34, 37, 34, 'O').rect(6, 35, 37, 35, 'K');
    m.rect(12, 33, 13, 33, 'R').rect(17, 33, 18, 33, 'M').rect(22, 33, 23, 33, 'B');
    m.rect(21, 36, 34, 41, 'K').rect(22, 37, 33, 40, 'S').rect(22, 37, 33, 37, 'W').rect(10, 37, 15, 37, 'M').rect(10, 39, 15, 39, 'M');
    return s.draw(m);
  }],

  ['roll of prize tickets', () => {
    const s = scene(S, S, 'C');
    for (const [x, y, c] of [[2, 3, 'W'], [38, 3, 'W'], [27, 2, 'M'], [33, 8, 'M'], [41, 11, 'M'], [2, 26, 'W'], [41, 37, 'W'], [2, 41, 'M'], [40, 42, 'M']]) s.twinkle(x, y, c);
    s.twinkle(24, 5, 'P').twinkle(41, 24, 'P').twinkle(3, 9, 'P').twinkle(41, 3, 'P');
    // The strip stands on its edge: this is its path along the counter, seen from above.
    const pts = [], add = (n, f) => { for (let i = 0; i <= n; i++) pts.push(f(i / n)); };
    const cx = 14.5, cy = 14, k = 0.45;
    add(4000, (u) => { const t = (u * 2.5 + 0.25) * Math.PI * 2 - Math.PI, r = 2.5 + u * 10; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r * k]; });
    const [x0, y0] = pts[pts.length - 1], turn = (x, y, w, h, a, b) => add(900, (u) => { const t = ((a + (b - a) * u) * Math.PI) / 180; return [x + Math.cos(t) * w, y + Math.sin(t) * h]; });
    add(900, (u) => [x0 + (35 - x0) * u, y0 + (20 - y0) * u]);
    turn(35, 25.5, 6, 5.5, -90, 90); add(1500, (u) => [35 - 26 * u, 31]);
    turn(9, 36.5, 6, 5.5, 270, 90); add(1500, (u) => [9 + 28 * u, 42]);
    return s.draw(ribbon(pts, 9)).rect(38, 33, 38, 42, 'K');
  }],

  ['big pengin at the counter', () => {
    const s = scene(S, S, 'M').stripes('W', 8, 2).band(0, 0, 'U');
    // shelves of prizes behind him
    const p = big('bigpengin');
    for (const y of [15, 29]) s.rect(0, y, 43, y, 'K').rect(0, y + 1, 43, y + 1, 'N').rect(0, y + 2, 43, y + 2, 'K');
    s.draw(toy('pup', 4, 11, 4, 3.4)).draw(toy('bird', 4, 25.5, 4, 3.4)).draw(toy('bird', 40, 11, 4, 3.4)).draw(toy('bear', 40, 25.5, 4, 3.4));
    stand2(s, p, 22, 40);
    const c = part().rect(0, 35, 43, 37, 'A').rect(0, 38, 43, 43, 'B').outline().rect(0, 34, 43, 34, 'K').rect(0, 38, 43, 38, 'K').rect(0, 37, 43, 37, 'N').rect(0, 35, 43, 35, 'W');
    for (let x = 1; x < 44; x += 11) c.rect(x, 40, x + 8, 43, 'C').rect(x, 40, x, 43, 'W').px('Y', [x + 3, 42], [x + 4, 41], [x + 4, 42], [x + 4, 43], [x + 5, 42]);
    return s.draw(c);
  }],

  ['joystick and buttons', () => {
    const s = scene(S, S, 'K');
    // the glow of the screen above
    s.rect(3, 0, 40, 9, 'V').rect(2, 0, 2, 9, 'S').rect(41, 0, 41, 9, 'S').rect(2, 10, 41, 10, 'S');
    s.px('W', [30, 2], [36, 5], [27, 7], [38, 1], [33, 8], [23, 1], [5, 7], [7, 2]).rows(28, 3, ['..C..', '.CCC.', 'CC.CC']);
    // the slanting panel
    const p = part().poly([[4, 13], [39, 13], [43, 41], [0, 41]], 'B').outline();
    p.rect(0, 40, 43, 43, 'V').rect(0, 39, 43, 39, 'K').swap('B', 'C', (x, y) => y === 13).swap('B', 'P', (x, y) => (x + y) % 24 < 5);
    s.draw(p);
    const button = (cx, cy, c, lo) => {
      const b = part().ell(cx, cy + 2, 4.5, 3.6, lo).ell(cx, cy, 4.5, 3.6, c).outline();
      return s.draw(b.px('W', [cx - 2.5, cy - 1.5], [cx - 1.5, cy - 1.5], [cx - 2.5, cy - 0.5]));
    };
    button(26.5, 18.5, 'Y', 'O'); button(37.5, 19.5, 'G', 'D'); button(26.5, 30.5, 'M', 'U'); button(37.5, 31.5, 'O', 'R');
    const j = part().ell(12, 33.5, 9, 5, 'S').outline();
    crescent(j, 'S', 'V', 12, 33.5, 9, 5, 1);
    j.ell(12, 33, 5.5, 2.8, 'K');
    s.draw(j).draw(part().rect(11, 19, 13, 33, 'S').outline().rect(11, 19, 11, 33, 'W'));
    const ball = part().circ(12, 14, 8.6, 'R').outline();
    crescent(ball, 'R', 'U', 12, 14, 8.8, 8.8, 2);
    return s.draw(ball.rows(7, 8, ['.WWW', 'WWW.', 'WW..', 'W...']));
  }],

  ['coin pusher', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 1, y0: 1 });
    const m = part().rrect(3, 1, 40, 45, 3, 'R').outline().edge('R', 'U', 'r', { against: 'K', depth: 2 });
    m.rect(5, 6, 38, 37, 'K').rect(6, 7, 37, 37, 'V');
    for (let x = 7; x < 38; x += 5) m.rect(x, 3, x + 1, 4, 'Y').set(x, 3, 'W');
    m.star(14, 9, 2.6, 'C').star(29, 9, 2.6, 'C');
    const put = (l, cs, ...o) => { for (const [x, y] of cs) l.draw(coin(x, y, ...o)); return l; };
    // the shelf that pushes, with stripes on its front, and the shelf below it
    m.rect(6, 14, 37, 14, 'K').rect(6, 15, 37, 18, 'S').rect(6, 19, 37, 19, 'K').rect(6, 20, 37, 22, 'M').stripes('W', 6, 3, { only: 'M' }).rect(6, 23, 37, 23, 'K').rect(6, 24, 37, 29, 'S').rect(6, 30, 37, 30, 'K').rect(6, 31, 37, 31, 'C').rect(6, 32, 37, 32, 'K');
    m.draw(clip(put(part(), [[9, 14], [25, 14], [34, 13.5], [16, 15.5], [30, 15.5]], 3.5, 1.8), 6, 7, 37, 37));
    m.draw(clip(put(part(), [[12, 24], [20, 24], [28, 24], [36, 24], [8, 26.5], [16, 26.5], [24, 26.5], [32, 26.5], [12, 29], [21, 29.5], [35, 29]], 3.5, 1.8), 6, 7, 37, 37));
    // going, going
    m.draw(coin(28, 33, 1.7, 3, 0)).draw(coin(15, 34.5, 2.4, 2, 0));
    m.rect(3, 38, 40, 38, 'K').rect(5, 38, 38, 43, 'K').rect(6, 42, 37, 43, 'S').rect(6, 42, 37, 42, 'W');
    m.draw(clip(put(part(), [[10, 40], [18, 40.5], [26, 40], [33, 40.5]], 3.5, 1.8), 6, 38, 37, 42));
    return s.draw(m);
  }],

  ['the blob rides a kiddie rocket', () => {
    const s = scene(S, S, 'P').band(36, 43, 'V').band(36, 36, 'K');
    s.dots('M', 10, 8, { x0: 3, y0: 3, y1: 34 }).rect(0, 39, 43, 39, 'B').rect(0, 42, 43, 42, 'B');
    const base = part().rect(20, 28, 24, 36, 'S').rrect(9, 35, 35, 41, 2, 'B').outline();
    base.shade('S', 'V').edge('B', 'V', 'br', { against: 'K' }).rect(12, 37, 14, 37, 'Y').rect(12, 39, 14, 39, 'Y');
    base.draw(part().rect(26, 36, 31, 39, 'S').outline()).rect(28, 37, 28, 38, 'K').rect(29, 37, 31, 37, 'W');
    base.rect(20, 29, 24, 29, 'K').rect(20, 31, 24, 31, 'K').rect(20, 33, 24, 33, 'K');
    s.draw(base);
    const flame = part().poly([[8, 23], [1, 20], [3, 24], [0, 26], [3, 28], [2, 31], [9, 29]], 'O').outline().poly([[8, 25], [4, 26], [8, 28]], 'Y');
    const far = part().poly([[10, 21], [6, 13], [11, 13], [19, 20]], 'R').outline();
    const up = part().draw(flame).draw(far).draw(big('blob'), 14, 4);
    const r = part().poly([[7, 21], [12, 19], [30, 18], [36, 20], [42, 24], [36, 29], [29, 31], [12, 31], [7, 29]], 'W').outline();
    r.swap('W', 'R', (x) => x >= 34).edge('W', 'S', 'b', { against: 'K', depth: 2 }).edge('R', 'U', 'br', { against: 'K', depth: 2 }).rect(33, 18, 33, 31, 'K').rect(10, 20, 11, 30, 'R');
    r.draw(part().rrect(25, 22, 29, 26, 1, 'C').outline()).px('W', [26, 23], [27, 23], [26, 24]).px('B', [29, 25], [28, 26], [27, 26], [29, 24]);
    up.draw(r.px('M', [36, 22], [37, 22]));
    up.draw(part().poly([[8, 27], [18, 25], [15, 30], [6, 35], [5, 33]], 'R').outline().edge('R', 'U', 'br', { against: 'K' }));
    return s.draw(up, 0, -3);
  }],

  ['air hockey table', () => {
    const s = scene(S, S, 'V');
    for (const [x, y, c] of [[4, 4, 'P'], [13, 3, 'M'], [3, 14, 'M'], [41, 38, 'P'], [32, 40, 'M'], [38, 28, 'M'], [40, 3, 'P'], [3, 40, 'P'], [9, 11, 'P']]) s.rows(x - 1, y - 1, ['.' + c + c, c + '..', c + c + '.']);
    const q = [[24, 1], [42, 11], [20, 37], [2, 27]], t = part();
    for (let d = 0; d <= 5; d++) t.poly(q.map(([x, y]) => [x, y + d]), 'U');
    t.outline().draw(part().poly(q, 'R'));
    const inn = part().poly([[24, 4], [38, 12], [20, 34], [6, 26]], 'W').outline();
    t.draw(inn);
    // markings: the middle line, its circle, and the two goals
    const mk = part().line(12, 13, 32, 24, 'C', 2).ell(22, 19, 6, 5.4, 'C').ell(22, 19, 4.4, 3.8, '.');
    t.draw(mk.where((x, y) => inn.get(x, y) !== 'W', '.'));
    t.edge('W', 'S', 'l', { against: 'K' });
    t.line(29, 5, 35, 8, 'Y', 2).line(10, 31, 15, 34, 'O', 2);
    s.draw(t);
    const mallet = (x, y, c, lo) => { const m = part().ell(x, y + 1.5, 4.4, 3, lo).ell(x, y, 4.4, 3, c).outline(); return s.draw(m).draw(part().ell(x, y - 2.2, 1.8, 2.3, c).outline().edge(c, lo, 'r').set(Math.round(x - 1), Math.round(y - 4), 'W')); };
    mallet(29.5, 13, 'G', 'D'); mallet(15, 26.5, 'B', 'V');
    return s.draw(part().ell(23.5, 21.5, 2.8, 1.6, 'O').ell(23.5, 20.5, 2.8, 1.6, 'Y').outline());
  }],

  ['dance machine', () => {
    const s = scene(S, S, 'U');
    s.poly([[8, 0], [0, 20], [0, 6], [2, 0]], 'R').poly([[35, 0], [43, 20], [43, 6], [41, 0]], 'R').band(23, 43, 'V').band(23, 23, 'K');
    for (let x = 1; x < 44; x += 6) s.rect(x, 26, x + 2, 26, 'B').rect(x + 3, 32, x + 5, 32, 'B').rect(x, 38, x + 2, 38, 'B');
    const m = part().rect(3, 3, 40, 21, 'B').rrect(10, 1, 33, 6, 2, 'M').outline();
    m.edge('B', 'V', 'br', { against: 'K' }).edge('M', 'U', 'b', { against: 'K' }).rect(13, 2, 30, 2, 'W');
    for (const x of [7.5, 35.5]) { const p = part().circ(x, 7.5, 2.6, 'S').circ(x, 15.5, 4, 'S').outline(); p.circ(x, 7.5, 1.2, 'K').circ(x, 15.5, 2.7, 'K').circ(x, 15.5, 1, 'W'); m.draw(p); }
    m.rect(13, 5, 30, 20, 'K').rect(14, 6, 29, 19, 'V');
    m.rows(15, 11, ['..Y..', '.YY..', 'YYYYY', '.YY..', '..Y..']);
    m.rows(24, 7, ['..C..', '..CC.', 'CCCCC', '..CC.', '..C..']).rows(24, 14, ['..M..', '.MMM.', 'MMMMM', '..M..', '..M..']);
    s.draw(m);
    // the pad: three squares by three, the nearer rows bigger, with four of them lit
    const pad = part().poly([[10, 22], [33, 22], [41, 41], [2, 41]], 'S').outline().rect(1, 42, 42, 43, 'S').rect(1, 43, 42, 43, 'K');
    const cs = [['S', 'M', 'S'], ['C', 'W', 'Y'], ['S', 'G', 'S']];
    [[23, 27], [29, 34], [36, 41]].forEach(([a, b], r) => {
      for (let y = a - 1; y <= b; y++) {
        const L = 10 - ((y - 22) * 8) / 19 + 1, w = (43 - 2 * L) / 3;
        for (let x = Math.ceil(L); x <= 43 - Math.ceil(L); x++) { const u = (x - L) / w, i = Math.min(2, Math.floor(Math.min(u, 2.99))), edge = (u - i) * w; pad.set(x, y, y < a || (i > 0 && edge < 1) ? 'K' : cs[r][i]); }
      }
    });
    pad.rows(19, 23, ['..KK..', '.KKKK.', 'KKKKKK', '..KK..']).rows(18, 36, ['...KK...', '...KK...', '.KKKKKK.', '..KKKK..', '...KK...']);
    pad.rows(8, 29, ['..K...', '.KK...', 'KKKKKK', '.KK...', '..K...']).rows(31, 29, ['...K..', '...KK.', 'KKKKKK', '...KK.', '...K..']);
    return s.draw(pad);
  }],

  ['big pengin mops up', () => {
    const s = scene(S, S, 'V').band(26, 43, 'C');
    // machines asleep along the back wall
    for (const x of [0, 32]) {
      const a = part().rrect(x, 2, x + 11, 25, 2, 'P').outline();
      a.rect(x + 2, 5, x + 9, 13, 'K').rect(x + 2, 16, x + 9, 16, 'B').rect(x + 3, 7, x + 5, 7, 'B').rect(x + 3, 9, x + 7, 9, 'B').rect(x + 3, 11, x + 4, 11, 'B').px('Y', [x + 3, 19], [x + 5, 19], [x + 7, 19]);
      s.draw(a.swap('P', 'V', (xx, y) => xx === x + 11 || y === 25));
    }
    for (let x = 14; x < 31; x += 5) s.rect(x, 4, x + 1, 5, 'Y').set(x + 1, 5, 'O');
    s.band(26, 26, 'K').rect(14, 3, 30, 3, 'K');
    // the shine on the floor
    for (const [x, y] of [[13, 29], [36, 29], [0, 29], [2, 41]]) s.rect(x, y, x + 4, y, 'W').rect(x + 2, y + 1, x + 6, y + 1, 'W');
    s.ell(22, 41, 12, 2, 'B').ell(37, 41, 7, 2, 'B').ell(6, 42, 7, 1.6, 'B');
    stand2(s, mid('bigpengin', { arms: 'none' }), 21, 41);
    s.draw(mid('blob'), 13, 27);
    // the bucket, full of suds
    const bucket = part().poly([[1, 35], [9, 35], [8, 41], [2, 41]], 'R').outline().edge('R', 'U', 'br', { against: 'K' });
    bucket.draw(part().circ(3, 33, 1.6, 'W').circ(7.5, 33, 1.6, 'W').circ(5, 31.5, 2.3, 'W').outline().edge('W', 'S', 'b', { against: 'K' })).rect(1, 35, 9, 35, 'S');
    s.draw(bucket);
    // the mop
    const mop = part().line(39, 9, 37, 34, 'N').outline('K', { diag: true });
    mop.draw(part().poly([[34, 34], [39, 34], [42, 40], [41, 41], [32, 41], [31, 40]], 'W').outline().line(34, 37, 33, 41, 'S').line(37, 36, 37, 41, 'S').line(39, 37, 40, 41, 'S').rect(34, 34, 39, 34, 'R').rect(34, 35, 39, 35, 'K'));
    s.draw(mop);
    s.draw(part().line(30, 32, 37, 30, 'G', 3).outline().edge('G', 'D', 'b', { against: 'K' }));
    return s.draw(part().rrect(10, 34, 13, 36, 1, 'G').outline());
  }],

  ['ten pins and a ball', () => {
    const s = scene(S, S, 'V').band(24, 43, 'A').band(24, 24, 'K');
    for (const [a, b] of [[4, -14], [13, 5], [30, 38], [39, 57]]) s.line(a, 25, b, 43, 'N');
    const burst = []; for (let i = 0; i < 24; i++) { const t = (i * Math.PI) / 12, r = i % 2 ? 13 : 21; burst.push([21.5 + Math.cos(t) * r, 20 + Math.sin(t) * r]); }
    s.poly(burst, 'O').poly(burst.map(([x, y]) => [21.5 + (x - 21.5) * 0.82, 20 + (y - 20) * 0.82]), 'Y');
    for (const [x, y] of [[3, 3], [40, 3], [21, 0], [1, 20], [42, 20]]) s.twinkle(x, y, 'C');
    const pin = (cx, cy, deg, k = 1) => {
      const l = part(), t = (deg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t);
      const at = (x, y) => { const dx = x - cx, dy = y - cy; return [(dx * co + dy * si) / k, (-dx * si + dy * co) / k]; };
      const half = (v) => (v < -7.5 || v > 7.5 ? -1 : v < -3 ? Math.sqrt(Math.max(0, 5.6 - (v + 5.2) ** 2)) : v < -1.5 ? 1.5 : 3.4 * Math.sqrt(Math.max(0, 1 - ((v - 3) / 6) ** 2)));
      l.where((x, y) => { const [u, v] = at(x, y); return Math.abs(u) <= half(v); }, 'W').outline();
      l.swap('W', 'R', (x, y) => { const v = at(x, y)[1]; return v > -3.2 && v < -1.4; });
      return s.draw(l.edge('W', 'S', 'br', { against: 'K' }));
    };
    pin(16, 9, -14); pin(27, 9, 16); pin(7, 14, -48); pin(37, 14, 50); pin(8, 27, -80); pin(36, 27, 82);
    const b = part().circ(21.5, 28, 10.5, 'B').outline();
    crescent(b, 'B', 'V', 21.5, 28, 10.8, 10.8, 3);
    return s.draw(b.rows(14, 20, ['..CCC', '.CWWC', 'CWWC.', 'CWC..', 'CC...']).px('K', [22, 22], [26, 22], [24, 26], [23, 22], [27, 22], [25, 26], [22, 23], [23, 23], [26, 23], [27, 23], [24, 27], [25, 27]));
  }],

  ['change machine', () => {
    const s = scene(S, S, 'G').checker(0, 35, 6, 'G', 'D').band(36, 43, 'N').band(36, 36, 'K');
    s.swap('D', 'G', (x, y) => y % 6 === 0 || x % 6 === 0);
    const m = part().rrect(6, 1, 37, 41, 3, 'C').outline().edge('C', 'B', 'br', { against: 'K', depth: 2 });
    // the big coin on the front, and a note going in beside it
    m.draw(part().circ(15.5, 10.5, 6.8, 'Y').outline());
    crescent(m, 'Y', 'O', 15.5, 10.5, 7, 7, 1.5);
    m.star(15.5, 10.5, 4.6, 'W').px('W', [11, 7], [12, 6]);
    m.rect(26, 5, 35, 8, 'K').rect(27, 6, 34, 7, 'S').draw(part().rect(28, 7, 33, 14, 'M').outline().rect(28, 7, 33, 7, 'U').rect(30, 10, 31, 11, 'W').rect(33, 8, 33, 14, 'U'));
    // the hatch the coins pour out of
    m.rect(9, 19, 34, 37, 'K').rect(10, 20, 33, 36, 'V').rect(17, 19, 26, 22, 'K').rect(18, 20, 25, 21, 'S').rect(18, 20, 25, 20, 'W');
    for (const [x, y, a, b] of [[20, 24, 2.6, 1.8], [24, 26, 1.6, 2.6], [19, 28, 1.6, 2.6], [23, 30.5, 2.8, 2], [28, 28.5, 1.6, 2.4], [14, 30.5, 2.4, 1.8]]) m.draw(coin(x, y, a, b, 0));
    for (const [x, y] of [[21, 33], [27, 34], [15, 34], [32, 35.5], [10, 35.5], [18, 36], [25, 36.5]]) m.draw(coin(x, y, 3.4, 1.8));
    s.draw(m);
    // the tray sticking out in front
    const t = part().rrect(3, 38, 40, 41, 1, 'R').outline().edge('R', 'U', 'b', { against: 'K' }).rect(5, 38, 20, 38, 'M');
    s.draw(t);
    return s.draw(coin(4, 35, 1.6, 2.5, 0)).draw(coin(39, 34.5, 2.6, 1.8));
  }],

  ['plush prize wall', () => {
    const s = scene(S, S, 'B').rect(14, 0, 14, 43, 'V').rect(29, 0, 29, 43, 'V').rect(0, 14, 43, 14, 'V').rect(0, 29, 43, 29, 'V');
    [['bear', 'bunny', 'cat'], ['frog', 'pig', 'fox'], ['mouse', 'bird', 'pup']].forEach((row, r) => row.forEach((kind, i) => {
      const x = 1 + i * 14 + (i > 0 ? 1 : 0), y = r * 14 + (r ? 1 : 0);
      s.draw(sitting(kind, x, y).swap('D', 'G'));
    }));
    return s;
  }],

  ['hoop shooting game', () => {
    const s = scene(S, S, 'P').where((x, y) => (x + y) % 8 === 0 || (x - y + 80) % 8 === 0, 'V');
    s.rect(20, 0, 23, 6, 'K');
    const bd = part().rrect(6, 2, 37, 20, 2, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    bd.rect(15, 7, 28, 18, 'R').rect(17, 9, 26, 18, 'W').rect(9, 4, 12, 4, 'C').rect(9, 5, 9, 7, 'C').rect(31, 4, 34, 4, 'C').rect(34, 5, 34, 7, 'C');
    s.draw(bd);
    // the back of the ring, the ball dropping in, then the net and the front of the ring
    s.draw(part().arc(21.5, 21, 9, 2.5, 180, 360, 'U', 2).outline()).draw(hoopBall(21, 15));
    const net = part();
    for (let y = 22; y <= 31; y++) { const w = 9 - (y - 22) * 0.4; net.rect(Math.ceil(21.5 - w), y, Math.floor(21.5 + w), y, 'V'); }
    net.swap('V', 'W', (x, y) => { const d = Math.floor(Math.abs(x - 21.5)); return (d + y) % 6 === 0 || (d - y + 42) % 6 === 0; }).outline();
    s.draw(net).draw(part().arc(21.5, 21, 9.5, 2.8, 0, 180, 'R', 2).outline().px('M', [14, 22], [15, 23], [16, 23], [17, 23], [18, 23], [19, 23], [20, 23], [13, 22]));
    // the rack of balls
    for (const x of [-5, 8, 21, 34, 47]) s.draw(hoopBall(x, 38));
    return s.draw(part().rect(-1, 42, 44, 45, 'B').outline()).rect(0, 42, 43, 42, 'C');
  }],

  ['the blob stuck in the claw machine', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y > 4 && ((x + y) % 34 < 4 || (x + y) % 34 === 6), 'W');
    const back = [['cat', 9, 26], ['pig', 35, 26]];
    for (const [k, x, y] of back) s.draw(toy(k, x, y, 6.2, 5));
    s.draw(big('blob'), 16, 17);
    for (const [k, x, y] of [['frog', 22, 38.5], ['bear', 9, 37], ['fox', 35, 37]]) s.draw(toy(k, x, y, 6.2, 5).swap('D', 'G').swap('A', 'W'));
    // the claw, which has not quite got a grip
    const claw = part().rect(21, 4, 23, 8, 'S').rrect(17, 8, 27, 11, 1, 'S').outline();
    const prong = part().line(16, 11, 12, 16, 'S', 2).line(12, 16, 15, 21, 'S', 2).outline();
    s.draw(prong).draw(prong.clone().flipX().shift(1, 0)).draw(claw.edge('S', 'V', 'br', { against: 'K' }).rect(18, 8, 21, 8, 'W').rect(21, 4, 21, 7, 'W'));
    // the frame of the machine
    s.rect(0, 0, 43, 3, 'R').rect(0, 4, 43, 4, 'K').rect(0, 0, 1, 43, 'R').rect(42, 0, 43, 43, 'U').rect(2, 4, 2, 43, 'K').rect(41, 4, 41, 43, 'K').rect(0, 42, 43, 43, 'U').rect(2, 41, 41, 41, 'K');
    for (let x = 4; x < 42; x += 5) s.rect(x, 1, x + 1, 2, 'Y');
    return s;
  }],

  ['neon arcade sign', () => {
    const s = scene(S, S, 'U');
    s.where((x, y) => y % 5 === 4 || (x + (Math.floor(y / 5) % 2 ? 5 : 0)) % 10 === 9, 'K');
    const neon = part(), cx = 21.5, cy = 16;
    neon.star(cx, cy, 15.5, 'Y', 0.5).star(cx, cy + 0.2, 11.8, '.', 0.5).star(cx, cy + 0.3, 7, 'M', 0.5).star(cx, cy + 0.4, 3.6, 'W', 0.5);
    neon.curve([4, 27], [5, 37], [18, 37], 'C', 2).line(18, 37, 33, 37, 'C', 2).line(33, 32, 39, 37, 'C', 2).line(33, 42, 39, 37, 'C', 2);
    // each tube lights the bricks around it
    const halo = part(), near = (x, y, c, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 1 && neon.get(x + dx, y + dy) === c) return true; return false; };
    for (const [c, g] of [['Y', 'O'], ['C', 'B'], ['M', 'P']]) halo.where((x, y) => neon.get(x, y) === null && halo.get(x, y) === null && near(x, y, c, 1), g);
    for (const c of ['Y', 'C']) s.swap('U', c === 'Y' ? 'R' : 'V', (x, y) => near(x, y, c, 4));
    neon.rect(17, 36, 34, 36, 'W').px('W', [4, 28], [4, 29], [5, 31], [5, 30]);
    return s.draw(halo).draw(neon);
  }],
];
