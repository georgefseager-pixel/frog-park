// Frigglies, part one: Scrumbly Island. 44 x 44. A desert island with turquoise sea,
// pale sand and lush jungle, where the wild Frigglies live.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one piece on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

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

// A pointed jungle leaf from its stalk (x0, y0) to its tip (x1, y1), w pixels to each side
// at its widest, with a midrib of colour `rib` if one is given.
const leaf = (l, x0, y0, x1, y1, w, c, rib = null) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / (L * L);
    if (t < 0 || t > 1) return false;
    return Math.abs((x - x0) * dy - (y - y0) * dx) / L <= w * Math.sin(Math.PI * t ** 0.75);
  }, c);
  if (rib) l.line(x0, y0, x1, y1, rib);
  return l;
};

// Shrinks a list of points towards (cx, cy).
const shrink = (pts, cx, cy, k) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);

export const pictures = [
  ['raft with a patched sail', () => {
    const s = scene(S, S, 'C');
    s.circ(37.5, 6.5, 4.3, 'Y').px('W', [35, 5], [36, 4], [37, 4]);
    s.cloud(34, 19, 13, 'W').cloud(3, 9, 9, 'W');
    s.band(30, 43, 'B');
    for (const [x, y, w] of [[1, 32, 3], [40, 33, 3], [0, 37, 2], [41, 38, 3], [20, 43, 5], [33, 42, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    for (const [x, y, w] of [[6, 43, 5], [12, 41, 20], [0, 41, 4], [38, 41, 4], [8, 42, 9], [26, 42, 6]]) s.rect(x, y, x + w - 1, y, 'V');
    const mast = part().rect(17, 3, 18, 28, 'N').outline();
    mast.rect(18, 3, 18, 28, 'U');
    const flag = part().poly([[20, 1], [26, 2.6], [20, 4]], 'R').outline();
    const yard = part().rect(5, 6, 31, 7, 'N').outline();
    yard.rect(5, 7, 31, 7, 'U').px('A', [5, 6], [6, 6], [7, 6]);
    const sail = part().poly([[7, 8], [29, 8], [31, 23], [27, 24.6], [18, 25.6], [10, 24.6], [5, 23]], 'W').outline();
    sail.shade('W', 'S', { depth: 2 });
    // patches, sewn on with big stitches
    const patch = (x0, y0, x1, y1, c, lo) => {
      sail.rect(x0, y0, x1, y1, c).rect(x1, y0, x1, y1, lo).rect(x0, y1, x1, y1, lo);
      for (let x = x0; x <= x1; x += 2) sail.px('K', [x, y0 - 1], [x, y1 + 1]);
      for (let y = y0; y <= y1; y += 2) sail.px('K', [x0 - 1, y], [x1 + 1, y]);
    };
    patch(9, 11, 13, 15, 'R', 'U');
    patch(21, 15, 25, 19, 'Y', 'O');
    patch(13, 19, 15, 21, 'B', 'V');
    sail.px('K', [21, 10], [22, 11], [23, 10], [24, 11], [25, 10], [26, 11], [27, 10]);
    // the deck: five logs lashed together
    const deck = part().poly([[5, 31], [38, 31], [41, 27], [8, 27]], 'N').outline();
    for (let k = 0; k < 5; k++) { const x = 5 + k * 7; deck.line(x + 1, 31, x + 4, 27, 'A'); if (k) deck.line(x, 31, x + 3, 27, 'K'); }
    deck.where((x, y) => y === 29 && (deck.get(x, y) === 'N' || deck.get(x, y) === 'A'), 'W');
    const ends = part();
    for (let k = 0; k < 5; k++) ends.draw(bit((l) => l.circ(7.5 + k * 7, 35.5, 2.6, 'A').shade('A', 'N').circ(7.5 + k * 7, 35.5, 1.1, 'N').outline()));
    // provisions
    const crate = part().rect(32, 22, 38, 28, 'A').outline();
    crate.rect(32, 24, 38, 24, 'N').rect(32, 27, 38, 27, 'N').rect(38, 22, 38, 28, 'N').rect(35, 22, 35, 28, 'N');
    const apples = part().circ(33.5, 19.5, 1.7, 'R').circ(37, 19.5, 1.7, 'R').outline();
    apples.px('W', [33, 19], [36, 19]).px('U', [34, 21], [38, 21], [35, 20]);
    s.draw(mast).draw(flag).draw(yard).draw(sail).draw(apples).draw(crate).draw(deck).draw(ends);
    for (let x = 3; x <= 40; x++) if (x % 7 !== 4) s.px(x % 3 ? 'W' : 'C', [x, 40]);
    return s.px('W', [2, 39], [41, 39], [5, 39], [38, 39]);
  }],

  ['signal fire', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [12, 8], [9, 1], [41, 16], [6, 14], [17, 4], [1, 19], [14, 17], [36, 19]).px('C', [7, 7], [39, 12], [20, 1], [2, 10], [10, 12]).twinkle(15, 12, 'W').twinkle(4, 17, 'W');
    s.band(22, 29, 'B').band(29, 29, 'W');
    for (const [x, y, w] of [[0, 23, 5], [9, 25, 4], [36, 24, 6], [30, 27, 5], [2, 27, 4], [38, 28, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    // a ship on the horizon: will it see?
    s.rows(34, 15, ['...K...', '..WK...', '.WWKW..', '.WWKWW.', '...K...', 'KKKKKKK', '.KYKYK.']);
    s.band(30, 43, 'A').ell(21.5, 38.5, 19, 5, 'Y');
    for (const [x, y, w] of [[1, 33, 4], [38, 34, 4], [0, 42, 5], [37, 42, 6], [3, 37, 2], [40, 38, 3]]) s.rect(x, y, x + w - 1, y, 'O');
    // smoke going up in puffs
    for (const [x, y, r] of [[24.5, 9.5, 1.9], [28.5, 6, 2.7], [35, 3.6, 3.5]]) s.circ(x, y, r, 'S').circ(x - 0.7, y - 0.7, r - 1.2, 'W');
    const out = [[20.5, 12], [24, 16], [24, 19], [27, 15.5], [30, 20], [31, 26], [29, 31], [25, 34], [18, 34], [14, 31], [12, 26], [13, 21], [15, 17.5], [16, 21.5], [18, 17], [19, 14]];
    const fire = part().poly(out, 'R').outline();
    fire.poly(shrink(out, 21.5, 34, 0.76), 'O').poly(shrink(out, 21.5, 34, 0.52), 'Y').poly(shrink(out, 21.5, 34, 0.26), 'W');
    const log = (x0, y0, x1, y1) => bit((l) => { capsule(l, x0, y0, x1, y1, 2, 'N'); l.outline().shade('N', 'U').circ(x0, y0, 1.3, 'A'); });
    const stones = part();
    for (const [x, y] of [[6.5, 38.5], [12, 40.5], [18.5, 41.5], [25, 41.5], [31, 40.5], [36.5, 38.5]]) stones.draw(bit((l) => l.ell(x, y, 2.7, 1.9, 'S').outline().shade('S', 'K').px('W', [Math.floor(x) - 1, Math.floor(y) - 1])));
    s.draw(fire).draw(log(9, 37, 27, 31)).draw(log(34, 37, 16, 31)).draw(stones);
    return s.px('Y', [13, 13], [29, 12], [10, 20], [33, 17], [17, 8]).px('O', [31, 13], [11, 16], [15, 10], [22, 7], [34, 21]);
  }],

  ['parrot on a branch', () => {
    const s = scene(S, S, 'Y');
    s.circ(5, 5, 9.5, 'W');
    leaf(s, 45, -1, 29, 5, 5, 'G', 'D');
    leaf(s, 46, 5, 36, 19, 4.5, 'G', 'D');
    leaf(s, -2, 45, 10, 37, 4, 'G', 'D');
    leaf(s, 45, 46, 38, 37, 3.5, 'G', 'D');
    for (const [x, y] of [[4, 24], [39, 26], [9, 30], [2, 17]]) s.px('O', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const tail = part().poly([[21, 29], [27, 29], [31, 43], [26, 43]], 'R').outline();
    tail.shade('R', 'U');
    const tail2 = part().poly([[25, 29], [30, 29], [37, 43], [32, 43]], 'B').outline();
    tail2.shade('B', 'V').line(27, 31, 33, 42, 'C');
    const branch = part();
    capsule(branch, -3, 34.5, 46, 32.5, 1.7, 'N');
    branch.outline().edge('N', 'A', 't', { against: 'K' }).px('K', [6, 34], [7, 34], [39, 33], [40, 33]);
    const body = part().ell(23.5, 20.5, 9, 10.5, 'R').circ(20, 10.5, 7.5, 'R').outline();
    body.shade('R', 'U', { depth: 2 }).px('M', [15, 6], [16, 5], [17, 4], [18, 4], [15, 7], [16, 20], [16, 21], [17, 23]);
    body.ell(17, 11, 3.6, 4, 'W').rect(16, 10, 17, 11, 'K').px('W', [16, 10]).px('S', [15, 14], [16, 15], [17, 15], [18, 14], [19, 13]);
    const wing = part();
    rell(wing, 29, 22.5, 5.2, 11, -14, 'R');
    const along = (x, y) => (x - 29) * 0.242 + (y - 22.5) * 0.97 + Math.sin(x * 1.7) * 0.9;
    wing.where((x, y) => wing.get(x, y) && along(x, y) >= -3.5, 'G').where((x, y) => wing.get(x, y) && along(x, y) >= 2.5, 'B');
    wing.outline().shade('R', 'U').shade('G', 'D').shade('B', 'V').px('C', [28, 28], [28, 29], [29, 31], [30, 27], [30, 28]).px('Y', [26, 20], [27, 21], [29, 20], [30, 21]);
    const beak = part().rows(7, 8, ['...AAAA', '.AAAAAA', 'AAAAAAA', 'AAAAAA.', 'AAAA...', 'AAA.KK.', '.AA.KKK', '.A...K.']).outline();
    beak.px('W', [10, 8], [11, 8], [9, 9], [8, 10]).px('N', [9, 14], [8, 13], [8, 15], [10, 12]);
    const feet = part().rect(20, 31, 22, 33, 'S').rect(25, 31, 27, 33, 'S').outline();
    feet.px('K', [21, 32], [21, 33], [26, 32], [26, 33]);
    return s.draw(tail).draw(tail2).draw(branch).draw(body).draw(wing).draw(beak).draw(feet);
  }],

  ['toucan', () => {
    const s = scene(S, S, 'G');
    leaf(s, 0, 2, 16, 12, 6, 'D', 'G');
    leaf(s, 46, 22, 30, 30, 6, 'D', 'G');
    leaf(s, 2, 46, 8, 22, 5, 'D', 'G');
    leaf(s, 26, -3, 38, 3, 4, 'D', 'G');
    leaf(s, 46, 46, 30, 40, 4.5, 'D', 'G');
    for (const [x, y] of [[5, 17], [39, 18], [36, 39]]) s.twinkle(x, y, 'M').px('Y', [x, y]);
    const tail = part().poly([[8, 30], [15, 32], [11, 43], [3, 43]], 'K');
    tail.line(8, 33, 6, 42, 'V').line(11, 35, 9, 42, 'V');
    const branch = part();
    capsule(branch, -3, 36.5, 46, 34.5, 1.8, 'N');
    branch.outline().edge('N', 'A', 't', { against: 'K' }).px('K', [28, 35], [29, 35], [38, 35]);
    const body = part().ell(16.5, 24, 9.5, 11, 'K').circ(19.5, 11, 7.5, 'K');
    body.where((x, y) => body.get(x, y) && ((x - 23.5) / 5.5) ** 2 + ((y - 15) / 8.5) ** 2 <= 1, 'W');
    body.edge('W', 'Y', 'b', { depth: 2 }).edge('W', 'S', 'r', { against: '.' });
    body.arc(16.5, 24, 7.5, 9, 185, 250, 'V').arc(19.5, 11, 5.5, 5.5, 200, 275, 'V').arc(14, 25, 6, 8, 20, 110, 'V');
    body.circ(20.5, 9.5, 2.5, 'C').rect(20, 9, 21, 10, 'K').px('W', [20, 9]);
    const beak = part().poly([[26, 5], [33, 4], [39, 6], [42, 10], [42, 15], [40, 18], [38, 15], [33, 14.5], [26, 14.5]], 'O').outline();
    beak.edge('O', 'Y', 't', { against: 'K', depth: 2 }).shade('O', 'R', { against: 'K' });
    beak.where((x, y) => 'OYR'.includes(beak.get(x, y) || '-') && Math.hypot(x - 41.5, y - 14.5) <= 4.4, 'R').curve([27, 11], [35, 10], [40, 15], 'K').rect(26, 5, 26, 14, 'K');
    beak.px('W', [29, 6], [30, 6], [31, 6]);
    const feet = part().rect(15, 34, 17, 36, 'S').rect(20, 34, 22, 36, 'S').outline();
    feet.px('K', [16, 35], [16, 36], [21, 35], [21, 36]);
    return s.draw(tail).draw(branch).draw(body).draw(beak).draw(feet);
  }],

  ['monkey with a banana', () => {
    const s = scene(S, S, 'C');
    s.cloud(37, 33, 11, 'W').cloud(4, 20, 9, 'W');
    leaf(s, -2, -2, 13, 5, 4.5, 'G', 'D');
    leaf(s, 4, -3, 8, 12, 3.5, 'G', 'D');
    leaf(s, 46, -2, 30, 4, 4.5, 'G', 'D');
    const tail = part().curve([13, 36], [3, 39], [3.5, 29], 'N', 2.4).curve([3.5, 29], [4, 22], [8.5, 24], 'N', 2.4).curve([8.5, 24], [10, 26], [8, 28], 'N', 2.4).outline();
    const branch = part();
    capsule(branch, -3, 41, 46, 40.4, 2.2, 'N');
    branch.outline().edge('N', 'A', 't', { against: 'K' }).edge('N', 'U', 'b', { against: 'K' });
    leaf(branch, 36, 39, 43, 35, 2.4, 'G', 'D');
    const body = part().ell(21.5, 31, 8, 8.5, 'N').circ(14.5, 35.5, 3.8, 'N').circ(28.5, 35.5, 3.8, 'N');
    capsule(body, 14, 28, 11.5, 33, 2, 'N');
    body.outline().shade('N', 'U', { depth: 2 }).ell(21.5, 32, 4.8, 5.6, 'A').circ(11.5, 34, 1.5, 'A');
    const feet = part().ell(15, 39.5, 3.3, 1.8, 'A').ell(28, 39.5, 3.3, 1.8, 'A').outline();
    feet.px('K', [14, 40], [16, 40], [27, 40], [29, 40]).px('O', [17, 41], [18, 40], [30, 41], [31, 40]);
    const head = part().circ(21.5, 14, 10, 'N').circ(10.5, 14.5, 3.6, 'N').circ(32.5, 14.5, 3.6, 'N').px('N', [20, 3], [21, 2], [22, 3], [23, 2], [24, 3]).outline();
    head.shade('N', 'U', { depth: 2 }).circ(10.5, 14.5, 1.9, 'M').circ(32.5, 14.5, 1.9, 'M');
    head.circ(17.5, 12.5, 4.6, 'A').circ(25.5, 12.5, 4.6, 'A').ell(21.5, 18.5, 7, 4.6, 'A');
    head.rect(17, 12, 18, 14, 'K').rect(25, 12, 26, 14, 'K').px('W', [17, 12], [25, 12]).px('N', [20, 17], [23, 17]);
    head.px('K', [18, 19], [19, 20], [20, 21], [21, 21], [22, 21], [23, 21], [24, 20], [25, 19]).px('M', [14, 17], [15, 17], [28, 17], [29, 17]).px('M', [21, 20], [22, 20]);
    const arm = part();
    capsule(arm, 28, 30, 34, 28, 2, 'N');
    arm.outline().shade('N', 'U');
    const banana = part();
    capsule(banana, 36, 30, 37, 22, 2.3, 'Y');
    capsule(banana, 37.2, 20, 38, 12.5, 2, 'W');
    capsule(banana, 34.5, 20.5, 31.5, 23.5, 1.3, 'Y');
    capsule(banana, 39.5, 20.5, 42, 24, 1.3, 'Y');
    banana.outline().shade('Y', 'O').shade('W', 'A').px('O', [36, 23], [37, 22], [38, 23]).px('W', [35, 25], [35, 26]);
    const hand = part().circ(35.5, 28, 2.2, 'A').outline();
    hand.px('K', [35, 29], [37, 29]);
    return s.draw(tail).draw(branch).draw(body).draw(feet).draw(arm).draw(banana).draw(hand).draw(head);
  }],
];
