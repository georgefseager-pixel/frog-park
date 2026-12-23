// Surf's Out, part two: out on the waves. 44 x 44. Everything that rides the
// swell on a bright day at the surf beach, ending with the chapter's own frogs.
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

// Short level dashes, [x, y, length]: ripples, glints and streaky clouds.
const dashes = (l, c, list) => { for (const [x, y, n] of list) l.rect(x, y, x + n - 1, y, c); return l; };

// A run of round blobs, [x, y, r]: foam and spray.
const blobs = (l, c, list) => { for (const [x, y, r] of list) l.circ(x, y, r, c); return l; };

// How far (x, y) is from the line (x0, y0) to (x1, y1).
const dist = (x, y, x0, y0, x1, y1) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
};

// The shape of a layer in one flat colour, moved by (dx, dy): a shadow to lay under it.
const cast = (l, dx, dy, c) => {
  const o = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) o.set(x + dx, y + dy, c);
  return o;
};

// A small frog's head, ten pixels wide and eight tall, with two eye bumps on
// top. Call before outlining. cx wants a half (20.5), cy a whole number.
const noggin = (l, cx, cy, c = 'G') => {
  const x = cx - 4.5;
  return l.rect(x, cy - 3, x + 9, cy + 1, c).rect(x + 1, cy + 2, x + 8, cy + 2, c)
    .rect(x, cy - 4, x + 3, cy - 3, c).rect(x + 6, cy - 4, x + 9, cy - 3, c).rect(x + 1, cy - 5, x + 2, cy - 5, c).rect(x + 7, cy - 5, x + 8, cy - 5, c);
};

// ...and its face, once the head is outlined: shadow, eyes, a wide smile, a blush.
const mug = (l, cx, cy, { c = 'G', lo = 'D', mouth = 'smile', blush = 'M' } = {}) => {
  const x = cx - 4.5;
  if (lo) l.edge(c, lo, 'br', { against: 'K' });
  l.rect(x + 1, cy - 4, x + 1, cy - 3, 'W').rect(x + 2, cy - 4, x + 2, cy - 3, 'K').rect(x + 7, cy - 4, x + 7, cy - 3, 'K').rect(x + 8, cy - 4, x + 8, cy - 3, 'W');
  if (mouth === 'smile') l.px('K', [x + 2, cy], [x + 7, cy]).rect(x + 3, cy + 1, x + 6, cy + 1, 'K');
  if (mouth === 'open') l.rect(x + 2, cy, x + 7, cy, 'K').rect(x + 3, cy + 1, x + 6, cy + 1, 'K');
  if (blush) l.px(blush, [x + 1, cy], [x + 8, cy]);
  return l;
};

export const pictures = [
  ['bodyboard and fins', () => {
    const s = scene(S, S, 'Y');
    const tide = (x) => 3.5 + 1.6 * Math.sin(x / 4.5 + 1);
    s.where((x, y) => y < tide(x) + 4, 'A').where((x, y) => y < tide(x) + 2, 'W').where((x, y) => y < tide(x), 'C');
    s.sprinkle('A', 22, 4, { only: 'Y' }).sprinkle('O', 8, 9, { only: 'Y' });
    // the board: blunt nose, wide shoulders, crescent tail
    const c0 = [14.5, 25], deg = -7;
    const loc = (x, y) => turn([[x, y]], ...c0, -deg)[0];
    const board = part().poly(turn([[9, 10], [20, 10], [23, 13], [24.5, 21], [23, 40], [19, 38], [14.5, 37.5], [10, 38], [6, 40], [4.5, 21], [6, 13]], ...c0, deg), 'M');
    const chevron = (at, wide, c) => board.where((x, y) => {
      if (board.get(x, y) !== 'M') return false;
      const [u, v] = loc(x, y);
      return Math.abs(v - at - Math.abs(u - 14.5) * 0.6) < wide;
    }, c);
    chevron(19, 1.7, 'W');
    chevron(24.5, 1.2, 'C');
    board.outline();
    board.edge('M', 'R', 'br', { against: 'K' }).px('W', [9, 12], [10, 12], [8, 13], [8, 14]).px('K', [18, 13], [19, 13]);
    // a pair of swim fins
    const fin = (hx, hy, d) => {
      const tp = (pts) => turn(pts.map(([x, y]) => [hx + x, hy + y]), hx, hy, d);
      const f = part().poly(tp([[-3, -6], [3, -6], [5.5, -13.5], [4.5, -15], [-4.5, -15], [-5.5, -13.5]]), 'B').poly(tp([[-2.6, 1], [2.6, 1], [3, -6], [-3, -6]]), 'V');
      f.outline();
      f.edge('B', 'V', 'r', { against: 'K' });
      for (const k of [-1, 0, 1]) f.line(...tp([[k * 1.7, -7.5]])[0], ...tp([[k * 3.4, -13.5]])[0], 'C');
      f.poly(tp([[-1.4, -0.6], [1.4, -0.6], [1.4, -2.8], [-1.4, -2.8]]), 'K').line(...tp([[-2.6, -5]])[0], ...tp([[2.6, -5]])[0], 'B');
      return f;
    };
    const f1 = fin(35, 24, -10), f2 = fin(33.5, 42, 12);
    s.draw(cast(board, 1, 2, 'O')).draw(board);
    return s.draw(cast(f1, 1, 1, 'O')).draw(f1).draw(cast(f2, 1, 1, 'O')).draw(f2);
  }],

  ['flying fish', () => {
    const s = scene(S, S, 'V');
    dashes(s, 'B', [[0, 3, 9], [3, 5, 12], [26, 25, 12], [31, 27, 12], [0, 19, 5], [0, 21, 3]]);
    s.circ(37, 7, 4.6, 'Y').px('O', [35, 6], [36, 6], [35, 7], [38, 9], [39, 9], [39, 8], [38, 5]);
    s.px('W', [20, 2], [28, 5], [2, 11], [42, 16], [30, 12], [1, 28], [24, 30], [40, 22], [10, 1]).twinkle(27, 1, 'W').twinkle(5, 14, 'W');
    const top = (x) => 34.5 + 1.8 * Math.sin((x - 3) / 5.5);
    s.where((x, y) => y >= top(x), 'B');
    for (let x = 0; x < S; x++) s.set(x, Math.round(top(x)), 'C');
    dashes(s, 'V', [[0, 40, 7], [12, 41, 9], [26, 42, 8], [4, 43, 6]]);
    dashes(s, 'Y', [[33, 38, 7], [35, 40, 5], [34, 42, 6], [37, 36, 3]]);
    const c0 = [23, 20], deg = -18;
    const F = (pts) => turn(pts.map(([u, v]) => [c0[0] + u, c0[1] + v]), ...c0, deg);
    const loc = (x, y) => { const [u, v] = turn([[x, y]], ...c0, -deg)[0]; return [u - c0[0], v - c0[1]]; };
    const far = part().poly(F([[5, 2], [1, 3], [-6, 10], [-1, 10.5], [5, 6]]), 'P').outline();
    far.line(...F([[4, 3]])[0], ...F([[-3, 9]])[0], 'M');
    const fish = rell(part(), ...c0, 13, 4.6, deg, 'C');
    fish.poly(F([[-11, -1.5], [-17, -5], [-14.5, 0], [-19, 6], [-11, 1.5]]), 'C').poly(F([[-4, -3.5], [-8, -7], [-1, -4]]), 'P');
    fish.where((x, y) => { if (fish.get(x, y) !== 'C') return false; const [u, v] = loc(x, y); return v > 0.8 && u > -11.5; }, 'W');
    fish.where((x, y) => { if (fish.get(x, y) !== 'C') return false; const [u, v] = loc(x, y); return v < -2.4 && u > -11.5; }, 'B');
    fish.outline();
    fish.edge('W', 'S', 'b', { against: 'K' });
    const E = F([[9, -0.8]])[0];
    fish.circ(E[0], E[1], 1.6, 'W').px('K', E.map(Math.round), F([[12.6, 0.8]])[0].map(Math.round), F([[11.8, 1.2]])[0].map(Math.round));
    fish.line(...F([[5.5, -1.5]])[0], ...F([[5.5, 2.5]])[0], 'B').line(...F([[-13, 0]])[0], ...F([[-17, -3.5]])[0], 'B').line(...F([[-13, 1]])[0], ...F([[-17.5, 4.5]])[0], 'B');
    const wing = part().poly(F([[7, -2.5], [2, -3.5], [-9, -13], [-5, -15], [2, -13], [7, -8]]), 'P').outline();
    for (const [u, v] of [[-6.5, -13], [-2, -13.5], [3, -11.5]]) wing.line(...F([[5.5, -4]])[0], ...F([[u, v]])[0], 'M');
    wing.px('W', F([[-7.5, -12.5]])[0].map(Math.round), F([[-5.5, -14]])[0].map(Math.round), F([[-2, -14]])[0].map(Math.round));
    s.draw(far).draw(fish).draw(wing);
    blobs(s, 'W', [[4, 35, 1.8], [7, 36, 1.4], [1, 36, 1.3]]);
    return s.px('W', [5, 31], [3, 29], [8, 33], [2, 33], [10, 31]).px('C', [6, 28], [4, 26], [12, 33], [9, 29], [1, 31]);
  }],

  ['bell buoy', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 9, 11, 'W').cloud(38, 15, 10, 'W');
    dashes(s, 'W', [[0, 21, 5], [1, 23, 3]]);
    const back = (x) => 30 + 2 * Math.sin((x - 2) / 6);
    s.where((x, y) => y >= back(x), 'B');
    dashes(s, 'V', [[0, 34, 4], [38, 32, 5], [2, 32, 3]]);
    const tower = part().rrect(8, 29, 35, 40, 3, 'R').rect(8, 33, 35, 34, 'W')
      .poly([[9, 29], [13, 29], [20, 11], [16, 11]], 'R').poly([[34, 29], [30, 29], [23, 11], [27, 11]], 'R')
      .rect(15, 9, 28, 11, 'R').rect(13, 19, 30, 20, 'R')
      .rect(19, 5, 24, 8, 'W').rect(20, 6, 23, 7, 'Y').rect(18, 4, 25, 4, 'R').rect(20, 3, 23, 3, 'R');
    const tw = spin(tower, 21.5, 36, 9).outline();
    tw.edge('R', 'U', 'br', { against: 'K' });
    const R = (x, y) => turn([[x, y]], 21.5, 36, 9)[0].map(Math.round);
    tw.px('M', R(11, 30), R(12, 30), R(13, 30), R(14, 30), R(16, 10), R(17, 10), R(11, 27), R(12, 25));
    const bell = spin(part().rows(19, 21, ['..YY..', '.YYYY.', '.YYYY.', '.YYYY.', 'YYYYYY', 'YYYYYY']), 21.5, 36, 9).outline();
    bell.shade('Y', 'O').px('W', R(21, 22), R(21, 23)).px('K', R(21.5, 28), R(22.5, 28));
    s.draw(tw).draw(bell);
    s.arc(24, 24, 12, 9, 155, 200, 'W').arc(24, 24, 15, 12, 162, 196, 'W').arc(24, 24, 12, 9, -20, 25, 'W').arc(24, 24, 15, 12, -14, 20, 'W');
    s.px('Y', [21, 4], [20, 3], [33, 6], [34, 5], [22, 7], [32, 9]);
    const front = (x) => 37.5 + 1.8 * Math.sin((x + 2) / 5);
    s.where((x, y) => y >= front(x), 'B');
    for (let x = 0; x < S; x++) s.set(x, Math.round(front(x)), Math.sin((x + 2) / 5) < -0.1 ? 'W' : 'C');
    blobs(s, 'W', [[8, 37, 1.7], [11, 38, 1.3], [36, 38.5, 1.8], [39, 37.5, 1.2]]);
    dashes(s, 'V', [[0, 41, 6], [12, 42, 9], [28, 41, 7], [38, 43, 6], [22, 43, 5]]);
    return s.rows(30, 3, ['K...K', '.K.K.', '..K..']).rows(37, 5, ['K...K', '.K.K.']);
  }],

  ['kite surfer', () => {
    const s = scene(S, S, 'B');
    s.circ(39, 5, 3.6, 'Y').cloud(34, 11, 14, 'W').cloud(7, 33, 12, 'W');
    dashes(s, 'C', [[28, 12, 12], [2, 34, 10]]);
    // the kite: a crescent with its hollow side towards the rider
    const M = [12.5, 11.5], uh = [0.78, -0.62], vh = [0.62, 0.78];
    const uv = (x, y) => [(x - M[0]) * uh[0] + (y - M[1]) * uh[1], (x - M[0]) * vh[0] + (y - M[1]) * vh[1]];
    const kite = part().where((x, y) => {
      const [u, v] = uv(x, y);
      return (u / 10.5) ** 2 + (v / 8.8) ** 2 <= 1 && v <= 0.6 && (u / 9.3) ** 2 + (v / 4.3) ** 2 > 1;
    }, 'R');
    kite.swap('R', 'Y', (x, y) => Math.floor((uv(x, y)[0] + 10.5) / 4.2) % 2 === 1);
    kite.outline();
    kite.edge('R', 'U', 'br', { against: 'K' }).edge('Y', 'O', 'br', { against: 'K' }).px('W', [5, 10], [6, 9], [7, 8]);
    const lines = part().line(5, 18, 22, 26, 'K').line(21, 6, 26, 23, 'K').line(21.5, 26.5, 26, 23, 'K', 2);
    const board = part().poly([[23, 37.5], [41, 31], [42, 33], [24, 40]], 'M').outline();
    board.shade('M', 'R').px('W', [29, 36], [30, 36], [31, 35], [35, 34], [36, 33]);
    const frog = part();
    capsule(frog, 32, 31, 29.5, 34.5, 1.3, 'G');
    capsule(frog, 35, 31, 37.5, 32.5, 1.3, 'G');
    capsule(frog, 33.5, 27, 33, 30, 2.7, 'O');
    frog.outline();
    frog.shade('O', 'R').shade('G', 'D');
    const arms = part();
    capsule(arms, 31.5, 27, 24.5, 25, 1, 'G');
    arms.outline();
    const head = noggin(part(), 33.5, 22).outline();
    mug(head, 33.5, 22, { mouth: 'open' });
    s.where((x, y) => y >= 37 + Math.round(Math.sin(x / 3.2) * 0.8), 'C');
    dashes(s, 'W', [[0, 39, 6], [28, 42, 7], [38, 40, 5], [4, 42, 5]]);
    dashes(s, 'B', [[8, 41, 6], [20, 43, 5], [34, 43, 6], [36, 38, 4]]);
    s.draw(kite).draw(lines).draw(board).draw(frog).draw(arms).draw(head);
    blobs(s, 'W', [[17, 38, 2.2], [21, 37.5, 1.7], [13, 39, 1.7]]);
    return s.px('W', [21, 34], [19, 35], [22, 32], [17, 34], [15, 36], [24, 35]);
  }],

  ['lifeboat', () => {
    const s = scene(S, S, 'S');
    dashes(s, 'W', [[0, 3, 12], [5, 5, 14], [28, 2, 12], [31, 6, 10], [0, 11, 5], [36, 12, 8]]);
    const back = (x) => 25 + 2.5 * Math.sin((x + 8) / 6.5);
    s.where((x, y) => y >= back(x), 'B');
    for (let x = 0; x < S; x++) if (Math.sin((x + 8) / 6.5) < -0.2) s.set(x, Math.round(back(x)), 'W');
    dashes(s, 'V', [[0, 29, 5], [38, 30, 6], [2, 32, 4]]);
    // drawn level, then pitched bow-up over the wave
    const flat = part().poly([[3, 24], [36, 24], [42, 21], [42, 23], [37, 31], [8, 31], [3, 28]], 'O');
    flat.swap('O', 'V', (x, y) => y >= 29).swap('O', 'W', (x, y) => y === 27 || y === 28);
    flat.rect(14, 16, 28, 23, 'O').poly([[28, 16], [32, 23], [28, 23]], 'O').rect(13, 15, 29, 15, 'W');
    flat.rect(17, 11, 25, 14, 'W').poly([[25, 11], [27, 14], [25, 14]], 'W').rect(16, 10, 27, 10, 'R');
    flat.rect(15, 17, 28, 21, 'K').rect(16, 18, 18, 20, 'C').rect(20, 18, 22, 20, 'C').rect(24, 18, 27, 20, 'C').rect(18, 12, 24, 13, 'C').rect(21, 12, 21, 13, 'K');
    const boat = spin(flat, 22, 28, -8).outline();
    boat.edge('O', 'R', 'r', { against: 'K' });
    const P = (x, y) => turn([[x, y]], 22, 28, -8)[0];
    boat.line(...P(20, 9), ...P(20, 3), 'K').line(...P(17, 6), ...P(23, 6), 'K', 2).line(...P(31, 22), ...P(41, 19.5), 'K');
    for (const x of [33, 36, 39]) boat.line(...P(x, 22 - (x - 31) * 0.25), ...P(x, 24 - (x - 31) * 0.3), 'K');
    boat.px('Y', P(20, 2).map(Math.round), P(21, 2).map(Math.round), P(20, 1).map(Math.round), P(21, 1).map(Math.round), P(18, 0).map(Math.round), P(23, 0).map(Math.round));
    boat.px('R', P(21, 4).map(Math.round), P(22, 4).map(Math.round), P(23, 4).map(Math.round), P(21, 5).map(Math.round));
    // one of the crew, on the aft deck
    const crew = part().rrect(3, 23, 10, 28, 2, 'Y').outline();
    crew.edge('Y', 'O', 'r', { against: 'K' });
    const head = noggin(part(), 6.5, 19).outline();
    mug(head, 6.5, 19, { blush: null });
    s.draw(crew).draw(head).draw(boat);
    const front = (x) => 35 + 2.2 * Math.sin((x - 14) / 6);
    s.where((x, y) => y >= front(x), 'B');
    for (let x = 0; x < S; x++) s.set(x, Math.round(front(x)), Math.sin((x - 14) / 6) < 0 ? 'W' : 'C');
    const spray = part();
    blobs(spray, 'W', [[38, 29.5, 2.8], [35, 32.5, 3], [41, 32, 3.2], [30, 34.5, 2.2], [42.5, 27, 2]]);
    spray.shade('W', 'S');
    spray.px('W', [39, 25], [42, 23], [43, 20], [36, 27], [41, 25], [43, 15], [33, 29]);
    s.draw(spray);
    dashes(s, 'W', [[6, 34, 10], [18, 35, 9], [0, 36, 4]]);
    dashes(s, 'V', [[0, 40, 7], [12, 41, 9], [28, 40, 8], [38, 42, 6], [4, 43, 7], [22, 43, 6]]);
    return dashes(s, 'C', [[8, 38, 5], [30, 38, 4], [18, 39, 3]]);
  }],

  ['parasail', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 36, 11, 'W').cloud(38, 31, 10, 'W');
    s.band(40, 43, 'B');
    dashes(s, 'V', [[0, 42, 6], [14, 43, 7], [26, 42, 5]]);
    dashes(s, 'W', [[8, 41, 5], [20, 41, 4]]);
    const cx = 21.5, cy = 15, cols = ['R', 'O', 'Y', 'G', 'B', 'P', 'M'];
    const hw = (y) => 19 * Math.sqrt(Math.max(0, 1 - ((y - cy) / 13) ** 2));
    const gore = (x, y) => Math.max(0, Math.min(6, Math.floor((((x - cx) / (hw(Math.min(y, cy)) + 0.01) + 1) / 2) * 7)));
    const can = part().where((x, y) => y <= cy && Math.abs(x - cx) <= hw(y), 'R');
    for (let i = 0; i < 7; i++) can.ell(cx - 19 + (i + 0.5) * (38 / 7), cy + 0.5, 2.6, 2, 'R');
    can.where((x, y) => can.get(x, y) === 'R', 'x');
    for (let i = 0; i < 7; i++) can.swap('x', cols[i], (x, y) => gore(x, y) === i);
    can.outline();
    can.px('W', [9, 6], [10, 5], [11, 5], [8, 7], [7, 9], [16, 3], [17, 3]).rect(20, 1, 23, 1, 'K');
    const lines = part();
    for (const x of [3, 8, 14]) lines.line(x, 17, 14, 27, 'K');
    for (const x of [29, 35, 40]) lines.line(x, 17, 29, 27, 'K');
    const frog = part().rrect(18, 31, 25, 36, 2, 'O').rect(19, 37, 20, 39, 'G').rect(23, 37, 24, 39, 'G').rect(18, 39, 20, 39, 'G').rect(23, 39, 25, 39, 'G');
    capsule(frog, 18, 32, 14.5, 27.5, 1, 'G');
    capsule(frog, 25, 32, 28.5, 27.5, 1, 'G');
    frog.outline();
    frog.shade('O', 'R').shade('G', 'D').rect(18, 34, 25, 34, 'K').px('Y', [21, 32], [22, 32]);
    const head = noggin(part(), 21.5, 27).outline();
    mug(head, 21.5, 27, { mouth: 'open' });
    const boat = part().rows(34, 38, ['...W...', '..WWW..', 'RRRRRRR', '.RRRRR.']).outline();
    s.line(26, 36, 35, 39, 'K');
    s.draw(lines).draw(can).draw(frog).draw(head).draw(boat);
    dashes(s, 'W', [[27, 42, 8], [30, 43, 5]]);
    return s.rows(2, 22, ['K...K', '.K.K.']).rows(36, 21, ['K...K', '.K.K.']);
  }],

  ['water skier', () => {
    const s = scene(S, S, 'O');
    dashes(s, 'Y', [[0, 2, 10], [4, 4, 12], [30, 2, 12], [34, 4, 9]]);
    s.circ(19, 10, 4.6, 'Y').ell(2, 10, 8, 3.2, 'D');
    s.band(10, 43, 'B');
    dashes(s, 'Y', [[16, 11, 7], [18, 13, 4]]);
    dashes(s, 'V', [[0, 13, 6], [8, 15, 5], [30, 22, 8], [36, 25, 7], [28, 29, 6], [35, 32, 8], [33, 41, 9], [22, 43, 8]]);
    dashes(s, 'C', [[2, 16, 4], [38, 28, 4], [30, 26, 3], [36, 38, 5], [30, 33, 3]]);
    // the speedboat, up ahead
    const boat = part().poly([[26, 13], [39, 13], [43, 11], [43, 17], [40, 19], [28, 19]], 'W').poly([[33, 12], [34, 8], [38, 8], [40, 12]], 'C').rect(23, 14, 25, 18, 'S');
    boat.outline();
    boat.shade('W', 'S').rect(28, 16, 42, 16, 'R').px('W', [35, 9], [35, 10]);
    const driver = part().rows(27, 9, ['GG.GG', 'GKGKG', 'GGGGG', 'GGGGG']).outline();
    dashes(s, 'W', [[15, 20, 9], [19, 21, 8], [24, 22, 6], [21, 19, 4]]);
    // the skier
    const ski1 = part().poly([[10, 40.5], [28, 37], [31, 35.5], [32, 36.5], [29, 39], [11, 42.5]], 'M').outline();
    ski1.shade('M', 'R');
    const ski2 = part().poly([[7, 38.5], [25, 35], [28, 33.5], [29, 34.5], [26, 37], [8, 40.5]], 'M').outline();
    ski2.shade('M', 'R').px('W', [27, 35], [26, 35]);
    const frog = part();
    capsule(frog, 12.5, 29, 16.5, 32.5, 1.4, 'G');
    capsule(frog, 16.5, 32.5, 17.5, 35.5, 1.3, 'G');
    capsule(frog, 13, 23.5, 12, 28, 2.8, 'R');
    frog.outline();
    frog.shade('G', 'D').px('W', [12, 23], [12, 24], [11, 25]);
    const arms = part();
    capsule(arms, 14.5, 23.5, 21.5, 24.5, 1, 'G');
    arms.outline();
    arms.rect(23, 22, 23, 27, 'K');
    const head = noggin(part(), 12.5, 17).outline();
    mug(head, 12.5, 17, { mouth: 'open' });
    s.line(24, 24, 26, 17, 'Y');
    s.draw(boat).draw(driver).draw(ski1).draw(frog).draw(ski2).draw(arms).draw(head);
    const spray = part();
    blobs(spray, 'W', [[5, 37, 3], [2, 33, 2.6], [1.5, 29, 2], [3, 41, 3.2], [9, 43, 2.6], [15, 43.5, 2.2]]);
    spray.shade('W', 'S');
    spray.px('W', [3, 25], [5, 27], [1, 24], [7, 31], [8, 34], [20, 42], [22, 41]);
    return s.draw(spray);
  }],

  ['catamaran', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 5, 3.4, 'Y').cloud(36, 9, 11, 'W');
    s.band(24, 43, 'B');
    dashes(s, 'V', [[0, 26, 5], [34, 25, 6], [0, 42, 6], [12, 43, 8], [26, 42, 7], [39, 42, 5], [1, 33, 4], [39, 34, 4]]);
    dashes(s, 'C', [[6, 31, 4], [38, 32, 4], [19, 42, 4]]);
    const far = part().poly([[10, 28], [14, 26], [41, 26], [43, 27.5], [41, 29], [14, 29]], 'W').outline();
    far.shade('W', 'S').rect(15, 27, 40, 27, 'R');
    const tramp = part().poly([[12, 35], [18, 30], [38, 30], [32, 35]], 'K');
    tramp.where((x, y) => tramp.get(x, y) === 'K' && y > 30 && y < 35 && (x + y * 2) % 4 === 0, 'S');
    const mast = part().rect(16, 1, 16, 32, 'K');
    const main = part().poly([[18, 3], [18, 20], [39, 20], [34, 13], [26, 6]], 'W');
    main.swap('W', 'R', (x, y) => y < 8).swap('W', 'O', (x, y) => y >= 8 && y < 12).swap('W', 'Y', (x, y) => y >= 12 && y < 16);
    main.outline();
    main.shade('W', 'S').edge('R', 'U', 'r').edge('O', 'R', 'r').edge('Y', 'O', 'r');
    const jib = part().poly([[14, 6], [14, 26], [5, 30]], 'W').outline();
    jib.shade('W', 'S').line(11, 15, 8, 25, 'M').line(12, 15, 9, 25, 'M');
    const flag = part().rows(17, 0, ['MMM', 'MM.']);
    const near = part().poly([[1, 37], [6, 35], [35, 35], [38, 36.5], [36, 39], [6, 39]], 'W').outline();
    near.shade('W', 'S').rect(7, 37, 34, 37, 'R');
    const frog = part();
    capsule(frog, 29.5, 29.5, 29.5, 31, 2.6, 'O');
    frog.outline();
    frog.shade('O', 'R');
    const head = noggin(part(), 29.5, 25).outline();
    mug(head, 29.5, 25);
    s.draw(far).draw(tramp).draw(mast).draw(main).draw(jib).draw(flag).draw(frog).draw(head).draw(near);
    blobs(s, 'W', [[2, 39.5, 1.7], [0, 40, 1.4], [10, 30, 1.4]]);
    dashes(s, 'W', [[4, 40, 30], [36, 39, 6], [40, 41, 4], [8, 30, 4], [41, 30, 3]]);
    return s.rect(37, 40, 37, 41, 'K');
  }],

  ['banana boat', () => {
    const s = scene(S, S, 'M');
    s.circ(6, 6, 3.6, 'Y');
    dashes(s, 'W', [[14, 3, 9], [17, 5, 11], [36, 6, 8], [0, 15, 3], [38, 8, 6]]);
    s.band(22, 43, 'B');
    dashes(s, 'V', [[0, 25, 5], [38, 24, 6], [16, 24, 4], [0, 42, 7], [16, 43, 9], [34, 42, 8]]);
    dashes(s, 'C', [[26, 23, 4], [40, 27, 4], [0, 28, 3], [22, 42, 5], [2, 43, 4]]);
    const bez = (u) => [(1 - u) ** 2 * 3 + 2 * u * (1 - u) * 30 + u * u * 41, (1 - u) ** 2 * 33 + 2 * u * (1 - u) * 38 + u * u * 26];
    const boat = part();
    for (let u = 0; u <= 1.0001; u += 0.01) boat.circ(...bez(u), u < 0.15 ? 3 + (u / 0.15) * 1.5 : u > 0.8 ? 4.5 - ((u - 0.8) / 0.2) * 2.7 : 4.5, 'Y');
    boat.swap('Y', 'N', (x, y) => x <= 1 || (x >= 40 && y <= 28));
    boat.outline();
    boat.edge('Y', 'O', 'b', { against: 'K', depth: 2 });
    dashes(boat, 'W', [[6, 31, 4], [17, 31, 3], [28, 30, 3]]);
    dashes(boat, 'K', [[14, 34, 3], [25, 34, 3]]);
    const riders = part(), limbs = part(), legs = part();
    const heads = [];
    for (const [cx, by, vest, lo] of [[10.5, 30, 'R', null], [21.5, 30, 'P', 'V'], [32.5, 28, 'O', 'R']]) {
      const body = part().rrect(cx - 3.5, by - 8, cx + 3.5, by, 2, vest).outline();
      if (lo) body.edge(vest, lo, 'r', { against: 'K' });
      riders.draw(body);
      const head = noggin(part(), cx, by - 13).outline();
      heads.push(mug(head, cx, by - 13, { mouth: cx > 30 ? 'open' : 'smile' }));
      capsule(legs, cx - 1, by, cx + 2.5, by + 4, 1.3, 'G');
    }
    capsule(limbs, 7.5, 24, 4, 19.5, 1, 'G');
    capsule(limbs, 13.5, 25, 16.5, 27.5, 1, 'G');
    capsule(limbs, 24.5, 25, 27.5, 27, 1, 'G');
    capsule(limbs, 35.5, 22, 39, 16.5, 1, 'G');
    limbs.outline();
    legs.outline();
    s.line(41, 25, 43, 22, 'K');
    s.draw(riders).draw(limbs);
    for (const h of heads) s.draw(h);
    s.draw(boat).draw(legs);
    blobs(s, 'W', [[38, 34, 2], [41, 32, 1.5], [36, 37, 2.2], [1, 38, 2.6], [5, 39.5, 2]]);
    dashes(s, 'W', [[0, 40, 14], [8, 39, 24], [30, 40, 12], [12, 41, 16]]);
    return s.px('W', [42, 29], [40, 30], [43, 34], [2, 34], [0, 35]);
  }],

  ['jet ski', () => {
    const s = scene(S, S, 'C');
    s.cloud(9, 7, 11, 'W').cloud(36, 6, 9, 'W');
    s.band(10, 43, 'B');
    dashes(s, 'V', [[24, 12, 6], [33, 14, 7], [2, 13, 5], [28, 17, 5], [38, 19, 5], [0, 42, 6], [30, 42, 8], [18, 40, 18], [38, 38, 5]]);
    dashes(s, 'C', [[36, 12, 4], [24, 15, 3], [40, 16, 3], [38, 40, 4], [24, 43, 5], [8, 43, 4]]);
    const T = (pts) => turn(pts.map(([x, y]) => [x + 2, y]), 26, 31, -10);
    const P = (x, y) => T([[x, y]])[0];
    const ski = part().poly(T([[9, 30], [40, 30], [37, 35], [12, 35]]), 'W')
      .poly(T([[8, 30], [8, 27], [11, 25], [22, 25], [26, 20], [31, 20], [41, 28], [40, 30]]), 'Y')
      .poly(T([[8, 28.7], [40.6, 28.7], [40, 30], [8, 30]]), 'M')
      .poly(T([[10, 22.6], [21, 22.6], [23, 25], [9, 25]]), 'V');
    ski.outline();
    ski.shade('W', 'S').edge('Y', 'O', 'b', { against: 'M' }).edge('Y', 'O', 'r', { against: 'K' });
    ski.px('W', P(27, 21.6).map(Math.round), P(28, 21.6).map(Math.round), P(12, 26.4).map(Math.round), P(13, 26.4).map(Math.round));
    ski.px('K', P(33, 25).map(Math.round), P(34.5, 25.5).map(Math.round), P(36, 26).map(Math.round));
    const bar = part().line(...P(29.5, 20), ...P(28.5, 15.5), 'K', 2);
    // the rider, leaning into it
    const rider = part();
    capsule(rider, ...P(18, 23), ...P(24, 23.5), 1.4, 'G');
    capsule(rider, ...P(24, 23.5), ...P(24.5, 27), 1.3, 'G');
    capsule(rider, ...P(17.5, 22), ...P(20, 16.5), 3, 'O');
    rider.outline();
    rider.shade('O', 'R').shade('G', 'D');
    const arms = part();
    capsule(arms, ...P(21, 17), ...P(28.5, 17), 1, 'G');
    arms.outline();
    const [hx, hy] = P(21, 10.5);
    const cx = Math.floor(hx) + 0.5, cy = Math.round(hy);
    const head = noggin(part(), cx, cy).outline();
    mug(head, cx, cy, { mouth: 'open' });
    s.draw(ski).draw(bar).draw(rider).draw(arms).draw(head);
    // the rooster tail and the wash
    const spray = part();
    blobs(spray, 'W', [[9, 36, 3.2], [5, 32, 2.8], [3, 28, 2.4], [2.5, 24, 2], [4, 20.5, 1.5], [14, 38.5, 2.2], [3, 38, 3]]);
    spray.shade('W', 'S');
    spray.px('W', [6, 17], [8, 15], [1, 19], [8, 27], [10, 24], [9, 30], [37, 35], [40, 37], [35, 38], [42, 33]);
    s.draw(spray);
    return dashes(s, 'W', [[17, 39, 14], [0, 40, 14], [33, 39, 3]]);
  }],

  ['pelican on a post', () => {
    const s = scene(S, S, 'P');
    s.band(31, 34, 'M');
    dashes(s, 'W', [[30, 2, 10], [33, 4, 9], [0, 24, 6], [1, 26, 4], [37, 13, 7]]);
    dashes(s, 'M', [[0, 29, 9], [36, 30, 8], [10, 30, 6], [38, 28, 6]]);
    s.band(35, 43, 'B');
    dashes(s, 'V', [[0, 38, 4], [36, 37, 6], [10, 42, 8], [37, 43, 7], [12, 39, 5]]);
    dashes(s, 'C', [[10, 36, 5], [40, 40, 4], [14, 40, 3], [0, 41, 3]]);
    const post2 = part().rect(4, 32, 7, 43, 'N').outline();
    post2.rect(4, 32, 7, 32, 'A').rect(7, 33, 7, 43, 'U');
    const post = part().rect(21, 35, 34, 43, 'N').ell(27.5, 34.5, 6.5, 1.7, 'A').outline();
    post.rect(32, 37, 34, 43, 'U').rect(21, 38, 34, 39, 'A').px('N', [22, 38], [25, 39], [28, 38], [31, 39], [34, 38]).px('W', [23, 34], [24, 34], [25, 34]);
    const legs = part().rect(25, 30, 26, 32, 'O').rect(30, 30, 31, 32, 'O').rect(23, 32, 27, 32, 'O').rect(28, 32, 32, 32, 'O').outline();
    const bird = part().ell(28, 24, 9, 6.5, 'W').poly([[35, 21], [41, 19], [42, 22], [38, 27]], 'W');
    capsule(bird, 23, 21.5, 25.5, 12.5, 2.7, 'W');
    bird.circ(25.5, 9.5, 3.6, 'W').poly([[28, 6], [31, 7], [28, 10]], 'W');
    bird.outline();
    bird.edge('W', 'S', 'br', { against: 'K', depth: 2 });
    bird.ell(30.5, 24.5, 5.5, 3.4, 'S').arc(30.5, 24.5, 6.2, 4.2, 150, 300, 'K').arc(30, 25, 3.6, 1.8, 180, 280, 'W');
    bird.rect(39, 20, 41, 22, 'K').px('K', [38, 23], [39, 23], [38, 24], [36, 25], [35, 26], [36, 26]).rect(26, 8, 26, 9, 'K').px('Y', [27, 8]);
    const bill = part().poly([[23, 7], [23, 10], [4, 12], [2, 11], [2, 10]], 'Y').poly([[22, 11], [21.5, 14], [18, 18], [12, 19], [7, 16], [4, 13]], 'O');
    bill.outline();
    bill.edge('O', 'R', 'b', { against: 'K' }).px('W', [8, 10], [9, 10], [10, 10], [11, 9]).px('O', [2, 11], [3, 11], [3, 12]);
    s.curve([8, 37], [14, 43], [20, 38], 'A');
    return s.draw(post2).draw(legs).draw(post).draw(bird).draw(bill).px('W', [19, 41], [20, 41], [35, 41], [36, 41], [2, 41], [9, 41]);
  }],

  ['windsurfer', () => {
    const s = scene(S, S, 'A');
    s.circ(36, 30, 3.4, 'Y');
    dashes(s, 'W', [[26, 2, 9], [30, 4, 10], [36, 8, 8], [0, 3, 6], [2, 5, 7], [0, 26, 4], [0, 29, 3]]);
    s.band(35, 43, 'B');
    dashes(s, 'V', [[0, 41, 6], [10, 42, 8], [24, 41, 7], [36, 43, 6], [30, 40, 4]]);
    dashes(s, 'C', [[18, 41, 4], [2, 43, 4], [35, 41, 4]]);
    const sail = part().poly([[14, 2], [25, 6], [34, 13], [40, 23], [38, 26], [24, 29], [22, 32]], 'W');
    const band = (x, y) => y + (x - 14) * 0.3;
    sail.swap('W', 'M', (x, y) => band(x, y) < 11).swap('W', 'O', (x, y) => band(x, y) >= 11 && band(x, y) < 17).swap('W', 'P', (x, y) => band(x, y) >= 29);
    sail.poly([[22, 21], [28, 20], [33, 23], [27, 26], [23, 26]], 'C');
    sail.outline();
    sail.shade('M', 'R').shade('O', 'R').shade('P', 'V').shade('W', 'S').px('W', [24, 22], [25, 21], [25, 22]);
    sail.line(18.6, 20, 39, 24.5, 'K').line(22, 32, 23, 35, 'K', 2);
    const board = part().poly([[2, 34], [6, 35], [39, 35], [41, 36], [39, 38], [6, 38], [3, 36.5]], 'W').outline();
    board.rect(9, 36, 30, 36, 'R').shade('W', 'S');
    const frog = part();
    capsule(frog, 12.5, 29, 15.5, 33.5, 1.3, 'G');
    capsule(frog, 13.5, 29, 20, 33.5, 1.3, 'G');
    capsule(frog, 10, 21.5, 12.5, 27.5, 2.6, 'R');
    frog.outline();
    frog.shade('G', 'D').px('W', [9, 21], [10, 22], [11, 24]);
    const arms = part();
    capsule(arms, 11.5, 22, 20, 21, 1, 'G');
    arms.outline();
    const head = noggin(part(), 7.5, 15).outline();
    mug(head, 7.5, 15);
    s.draw(sail).draw(board).draw(frog).draw(arms).draw(head);
    blobs(s, 'W', [[41, 36, 1.8], [43, 34, 1.4], [2, 38, 1.6], [0, 37, 1.3]]);
    dashes(s, 'W', [[6, 39, 8], [20, 39, 9], [34, 39, 6]]);
    return s.px('W', [40, 32], [42, 31], [1, 34]);
  }],

  ['paddleboard', () => {
    const s = scene(S, S, 'W');
    dashes(s, 'C', [[1, 3, 9], [4, 5, 12], [31, 16, 10], [34, 18, 9], [0, 17, 6]]);
    s.circ(37, 8, 4, 'Y');
    s.ell(5, 27, 11, 5, 'G').ell(40, 27, 9, 4, 'G').ell(13, 27, 6, 2.5, 'D').ell(34, 27, 5, 2, 'D');
    s.band(27, 43, 'C').band(27, 27, 'A');
    dashes(s, 'W', [[1, 30, 5], [36, 36, 6], [3, 41, 7], [30, 29, 4]]);
    dashes(s, 'B', [[6, 35, 16], [31, 35, 6], [10, 37, 11], [15, 39, 7], [38, 33, 4], [0, 34, 3], [32, 41, 8]]);
    const board = part().poly([[3, 31], [35, 31], [41, 29], [42, 30], [38, 33], [5, 33]], 'Y').outline();
    board.shade('Y', 'O').rect(8, 31, 10, 32, 'R').rect(12, 31, 13, 32, 'R');
    const frog = part().rect(13, 24, 14, 29, 'G').rect(17, 24, 18, 29, 'G').rect(12, 29, 14, 29, 'G').rect(17, 29, 19, 29, 'G')
      .rrect(12, 14, 19, 21, 2, 'R').rect(12, 21, 19, 24, 'B');
    frog.outline();
    frog.rect(12, 16, 19, 16, 'W').rect(12, 19, 19, 19, 'W').shade('B', 'V').px('K', [15, 24], [16, 24], [15, 23], [16, 23]);
    const paddle = part().rect(26, 9, 26, 31, 'A').rect(25, 8, 27, 8, 'A').rrect(24, 30, 28, 39, 2, 'R').outline();
    paddle.swap('R', 'U', (x, y) => y >= 37).rect(25, 32, 25, 35, 'M');
    const arm = part();
    capsule(arm, 19.5, 15.5, 25, 10, 1, 'G');
    capsule(arm, 19.5, 18.5, 25.5, 18.5, 1, 'G');
    arm.outline();
    const head = noggin(part(), 15.5, 10).outline();
    mug(head, 15.5, 10);
    const dog = part().rows(31, 20, [
      '.....N..N.',
      '....NNNNN.',
      '....NNKNAA',
      '....NNNNAK',
      '....NNNNA.',
      '...NNNNN..',
      'N..NNNAN..',
      'N.NNNNAAN.',
      'NNNNNNANN.',
      '.NNNN.NNN.',
    ]).outline();
    dog.px('M', [40, 25]);
    s.draw(board).draw(frog).draw(paddle).draw(arm).draw(head).draw(dog);
    return dashes(s, 'W', [[21, 37, 3], [29, 37, 3], [22, 40, 9]]);
  }],

  ['pedalo', () => {
    const s = scene(S, S, 'Y');
    s.cloud(3, 31, 10, 'W').cloud(41, 22, 9, 'W');
    dashes(s, 'W', [[0, 14, 5], [1, 16, 3]]);
    s.band(33, 43, 'C');
    dashes(s, 'B', [[0, 35, 5], [38, 39, 6], [2, 42, 9], [20, 43, 8], [36, 43, 6]]);
    const can = part().rrect(7, 5, 38, 8, 2, 'W');
    can.where((x, y) => can.get(x, y) === 'W' && (x - 7) % 6 < 3, 'R');
    for (let k = 0; k < 11; k++) can.circ(8.5 + k * 3, 9.5, 1.5, k % 2 ? 'W' : 'R');
    can.outline();
    can.edge('R', 'U', 'b', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    const posts = part().rect(10, 11, 10, 29, 'K').rect(36, 11, 36, 29, 'K').rect(22, 4, 22, 1, 'K').rect(22, 1, 22, 4, 'K').rows(23, 1, ['GGG', 'GG.']);
    const seats = part().rect(12, 21, 13, 28, 'W').rect(23, 21, 24, 28, 'W').outline();
    seats.shade('W', 'S');
    const crew = part().rrect(14, 24, 21, 30, 2, 'O').rrect(25, 24, 32, 30, 2, 'P').outline();
    crew.edge('O', 'R', 'r', { against: 'K' }).edge('P', 'U', 'r', { against: 'K' });
    const arms = part();
    capsule(arms, 20.5, 26, 23, 27.5, 1, 'G');
    capsule(arms, 31.5, 26, 34.5, 25.5, 1, 'G');
    arms.outline();
    arms.line(35, 24, 34, 29, 'K');
    const h1 = noggin(part(), 17.5, 19).outline(), h2 = noggin(part(), 28.5, 19).outline();
    mug(h1, 17.5, 19);
    mug(h2, 28.5, 19, { mouth: 'open' });
    const wheel = part().circ(5.5, 32.5, 4.3, 'W').outline();
    wheel.line(2, 32.5, 9, 32.5, 'S').line(5.5, 29, 5.5, 36, 'S').line(3, 30, 8, 35, 'S').line(8, 30, 3, 35, 'S').rect(5, 32, 6, 33, 'R');
    const hull = part().rrect(9, 29, 40, 36, 3, 'M').poly([[36, 29], [42, 27], [43, 29], [41, 34]], 'M').outline();
    hull.rect(10, 31, 41, 31, 'W').edge('M', 'U', 'b', { against: 'K' }).px('W', [38, 29], [39, 29], [40, 28]);
    s.draw(posts).draw(seats).draw(crew).draw(arms).draw(h1).draw(h2).draw(can).draw(wheel).draw(hull);
    s.band(37, 37, 'C');
    blobs(s, 'W', [[2, 36.5, 1.8], [5, 37.5, 1.6], [8, 37, 1.3]]);
    dashes(s, 'W', [[10, 37, 26], [38, 37, 5], [14, 39, 8], [28, 41, 7]]);
    dashes(s, 'M', [[14, 38, 9], [26, 38, 8], [18, 40, 6]]);
    return s.px('W', [1, 33], [3, 31], [0, 30]);
  }],

  ['surfing together', () => {
    const s = scene(S, S, 'Y');
    s.circ(4, 4, 3.2, 'W');
    // one big curling wave: turquoise water, a white lip, deep blue in its shadow
    const dw = (x, y) => Math.hypot(x - 25, y - 22);
    const ang = (x, y) => ((Math.atan2(y - 22, x - 25) * 180) / Math.PI + 360) % 360;
    s.where((x, y) => (dw(x, y) <= 22 && (ang(x, y) >= 195 || y >= 22)) || y >= 30, 'C');
    s.where((x, y) => s.get(x, y) === 'C' && dw(x, y) <= 19.4 && y < 30 && Math.hypot(x - 23.5, y - 24.5) > 16.5, 'B');
    s.where((x, y) => s.get(x, y) === 'B' && Math.hypot(x - 24, y - 23.7) > 18.7, 'V');
    s.where((x, y) => dw(x, y) <= 22 && dw(x, y) > 19.4 && ang(x, y) >= 195 && ang(x, y) <= 335, 'W');
    for (let a = 200; a <= 330; a += 13) s.circ(25 + Math.cos((a * Math.PI) / 180) * 19.6, 22 + Math.sin((a * Math.PI) / 180) * 19.6, 1.7, 'W');
    s.circ(5, 17, 2.4, 'W').px('W', [4, 21], [6, 22], [3, 24], [7, 20]);
    dashes(s, 'B', [[0, 32, 5], [38, 29, 5], [2, 35, 3], [24, 30, 3]]);
    // the boards, noses down the face
    const pink = rell(part(), 31.5, 34, 11.5, 2.3, -10, 'M').outline();
    pink.edge('M', 'R', 'b', { against: 'K' }).line(23, 35, 39, 32, 'W');
    const orange = rell(part(), 11.5, 35.5, 11.5, 2.3, -10, 'O').outline();
    orange.edge('O', 'R', 'b', { against: 'K' }).line(3, 37, 19, 34, 'Y');
    // Mermiggle: spring green, teal scaly tail, shell bow tie, arms flung wide
    const tail = part();
    for (const [x, y, r] of [[31.5, 24.5, 3.6], [30.6, 26.5, 3.5], [30, 28.5, 3.3], [30.6, 30.3, 3], [32, 31.6, 2.6], [34, 32.3, 2.2], [36, 32.2, 1.9], [38, 31.4, 1.6], [39.5, 30.3, 1.4]]) tail.circ(x, y, r, 'D');
    capsule(tail, 39.5, 30.3, 42.3, 27.2, 1.4, 'D');
    capsule(tail, 39.5, 30.5, 42.5, 33, 1.3, 'D');
    tail.outline();
    tail.where((x, y) => tail.get(x, y) === 'D' && y % 2 === 0 && (x + y) % 4 === 0 && x < 38, 'C');
    tail.px('C', [28, 27], [28, 28], [42, 27], [42, 33], [41, 28], [41, 32]).px('G', [29, 25], [28, 26]);
    const mer = part().ell(31.5, 20.5, 4.2, 4.6, 'G');
    capsule(mer, 28.5, 18.5, 23, 13.5, 1.3, 'G');
    capsule(mer, 34.5, 18.5, 40.5, 13, 1.3, 'G');
    mer.circ(22.6, 13, 1.6, 'G').circ(41, 12.5, 1.6, 'G');
    mer.outline();
    mer.edge('G', 'D', 'br', { against: 'K' });
    mer.rows(29, 16, ['MM.MM', 'MMYMM', 'MM.MM']).px('W', [29, 16], [33, 16]);
    const mhead = part().ell(31.5, 11.5, 6.5, 4.5, 'G').circ(28, 7.2, 2.5, 'G').circ(35, 7.2, 2.5, 'G').outline();
    mhead.edge('G', 'D', 'br', { against: 'K' });
    mhead.rect(27, 6, 29, 8, 'W').rect(34, 6, 36, 8, 'W').rect(27, 7, 28, 8, 'K').rect(34, 7, 35, 8, 'K');
    mhead.rect(28, 12, 35, 12, 'K').rect(29, 13, 34, 13, 'K').px('R', [31, 13], [32, 13]).px('M', [26, 11], [27, 11], [36, 11], [37, 11]);
    // Cino: latte and cream, sleepy-eyed, in his knitted jumper
    const cino = part().rrect(8, 21, 17, 29, 2, 'W').rect(9, 30, 16, 31, 'R').rect(9, 32, 11, 33, 'A').rect(14, 32, 16, 33, 'A');
    capsule(cino, 8.5, 22.5, 3.5, 24, 1.5, 'W');
    capsule(cino, 16.5, 22.5, 21.5, 21, 1.5, 'W');
    cino.circ(2.2, 24.4, 1.5, 'A').circ(22.6, 20.6, 1.5, 'A');
    cino.outline();
    cino.edge('W', 'S', 'br', { against: 'K' }).rect(10, 21, 15, 21, 'A').rect(8, 29, 17, 29, 'A').px('W', [9, 29], [11, 29], [13, 29], [15, 29], [17, 29]);
    cino.px('S', [11, 23], [10, 24], [11, 25], [10, 26], [11, 27], [14, 23], [15, 24], [14, 25], [15, 26], [14, 27]).px('A', [4, 23], [4, 24], [20, 21], [20, 22]).px('K', [12, 32], [13, 32], [12, 33], [13, 33]);
    const chead = part().ell(12.5, 15.5, 6.5, 4.5, 'A').circ(9, 11.2, 2.5, 'A').circ(16, 11.2, 2.5, 'A').outline();
    chead.edge('A', 'N', 'r', { against: 'K' });
    for (const cx of [9, 16]) chead.rect(cx - 2, 10, cx + 2, 10, 'N').rect(cx - 2, 11, cx + 2, 11, 'K').px('W', [cx - 1, 12], [cx + 1, 12]).px('K', [cx, 12]);
    chead.rect(10, 18, 15, 18, 'K').px('K', [9, 17], [16, 17]).px('M', [7, 16], [8, 16], [17, 16], [18, 16]).px('N', [12, 13], [13, 13]);
    s.draw(pink).draw(tail).draw(mer).draw(mhead).draw(orange).draw(cino).draw(chead);
    // white water under the boards
    blobs(s, 'W', [[2, 41, 3], [8, 42.5, 2.6], [14, 41.5, 2.4], [20, 42.5, 2.8], [27, 41, 2.6], [33, 42.5, 2.6], [39, 41, 3], [43, 38, 2.4], [42, 35, 1.5], [22, 38, 1.5]]);
    dashes(s, 'S', [[4, 43, 5], [18, 43, 6], [30, 43, 5], [38, 42, 4]]);
    return s.px('W', [40, 37], [24, 40], [1, 37], [12, 39], [36, 38], [40, 2], [42, 5], [38, 0], [43, 9], [11, 2], [9, 5]);
  }],
];
