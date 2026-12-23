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

// A wild Friggly, small and plain, seen from the front: 9 wide and 7 tall before its outline.
const friggly = (x, y) => part().rows(x, y, ['.GG...GG.', 'GWKG.GWKG', 'GKKGGGKKG', 'GGGGGGGGG', 'GGDDDDDGG', '.GGGGGGG.', 'GGG.G.GGG']).outline();

export const pictures = [
  ['toucan', () => {
    const s = scene(S, S, 'G');
    leaf(s, 0, 2, 16, 12, 6, 'D', 'G');
    leaf(s, 46, 22, 30, 30, 6, 'D', 'G');
    leaf(s, 2, 46, 8, 22, 5, 'D', 'G');
    leaf(s, 26, -3, 38, 3, 4, 'D', 'G');
    leaf(s, 46, 46, 30, 40, 4.5, 'D', 'G');
    for (const [x, y] of [[5, 17], [35, 21], [36, 39]]) s.twinkle(x, y, 'M').px('Y', [x, y]);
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
    hand.px('O', [36, 29], [37, 28]);
    return s.draw(tail).draw(branch).draw(body).draw(feet).draw(arm).draw(banana).draw(hand).draw(head);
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
    tail2.shade('B', 'V').line(27, 31, 33, 42, 'V');
    const branch = part();
    capsule(branch, -3, 34.5, 46, 32.5, 1.7, 'N');
    branch.outline().edge('N', 'A', 't', { against: 'K' }).px('K', [6, 34], [7, 34], [39, 33], [40, 33]);
    const body = part().ell(23.5, 20.5, 9, 10.5, 'R').circ(20, 10.5, 7.5, 'R').outline();
    body.shade('R', 'U', { depth: 2 }).px('M', [15, 6], [16, 5], [17, 4], [18, 4], [15, 7], [16, 20], [16, 21], [17, 23]);
    body.ell(17, 11, 3.6, 4, 'W').rect(16, 10, 17, 11, 'K').px('W', [16, 10]).px('S', [15, 14], [16, 15], [17, 15], [18, 14], [19, 13]);
    const wing = part();
    rell(wing, 29, 22.5, 5.2, 11, -14, 'R');
    const along = (x, y) => (x - 29) * 0.242 + (y - 22.5) * 0.97;
    wing.where((x, y) => wing.get(x, y) && along(x, y) >= -4, 'G').where((x, y) => wing.get(x, y) && along(x, y) >= 1.5, 'B');
    wing.outline().shade('R', 'U').shade('G', 'D').shade('B', 'V').line(29, 26, 31, 31, 'V').line(27, 26, 29, 31, 'V');
    const beak = part().rows(7, 8, ['...AAAA', '.AAAAAA', 'AAAAAAA', 'AAAAAA.', 'AAAA...', 'AAA.KK.', '.AA.KKK', '.A...K.']).outline();
    beak.px('W', [10, 8], [11, 8], [9, 9], [8, 10]).px('N', [9, 14], [8, 13], [8, 15], [10, 12]);
    const feet = part().rect(20, 31, 22, 33, 'S').rect(25, 31, 27, 33, 'S').outline();
    feet.px('K', [21, 32], [21, 33], [26, 32], [26, 33]);
    return s.draw(tail).draw(tail2).draw(branch).draw(body).draw(wing).draw(beak).draw(feet);
  }],

  ['flamingo in a lagoon', () => {
    const s = scene(S, S, 'C');
    s.band(0, 14, 'D');
    leaf(s, 4, 16, 1, 1, 4, 'G', 'D');
    leaf(s, 26, 16, 24, 3, 4, 'G', 'D');
    leaf(s, 32, 16, 37, 2, 4.5, 'G', 'D');
    leaf(s, 40, 16, 44, 5, 3.5, 'G', 'D');
    leaf(s, 21, 15, 29, 8, 2.5, 'G', 'D');
    s.px('G', [7, 3], [8, 2], [8, 12], [9, 11], [21, 1], [22, 2], [20, 12]).twinkle(31, 3, 'Y').twinkle(6, 8, 'Y').twinkle(41, 11, 'Y');
    s.band(15, 16, 'A').band(17, 17, 'W');
    for (const [x, y, w] of [[1, 20, 5], [36, 21, 6], [8, 24, 4], [34, 27, 5], [2, 31, 6], [36, 33, 5], [12, 35, 4], [14, 42, 5], [31, 43, 6]]) s.rect(x, y, x + w - 1, y, 'B');
    for (const [x, y, w] of [[3, 22, 3], [39, 24, 3], [5, 28, 2], [38, 30, 3], [10, 38, 3]]) s.rect(x, y, x + w - 1, y, 'W');
    // legs first: one to stand on, one tucked up
    s.line(27, 26, 27, 38, 'R').line(23, 26, 23, 31, 'R').line(23, 31, 28, 33, 'R').px('R', [29, 33], [22, 31]);
    s.arc(27, 38.5, 4.5, 1.4, 0, 360, 'W').arc(27, 39, 8, 2.4, 20, 160, 'B');
    for (let x = 21; x <= 33; x++) if (x % 3) s.px('M', [x, 41]);
    for (let x = 24; x <= 31; x++) if (x % 3 !== 1) s.px('M', [x, 43]);
    const beak = part().rows(5, 4, ['..WWW', '.WWWW', 'WWWW.', 'WKK..', 'KK...', 'K....']).outline();
    const bird = part().ell(26.5, 20.5, 8.5, 6.4, 'M').poly([[33, 17], [39, 15], [37, 19], [39, 22], [33, 24]], 'M').circ(13.5, 5.5, 3.3, 'M');
    bird.curve([20, 20], [11, 19.5], [15, 12], 'M', 3).curve([15, 12], [19, 6.5], [14.5, 5], 'M', 3).outline();
    bird.shade('M', 'R', { against: 'K' }).arc(28.5, 21, 6, 4, 150, 300, 'R').line(34, 19, 37, 17, 'R').line(34, 21, 37, 21, 'R').px('K', [38, 16], [38, 21], [39, 15], [39, 22], [13, 5], [13, 6]).px('W', [21, 17], [22, 16], [23, 16], [12, 3], [13, 3]);
    // lily pads and reeds
    s.ell(6, 39.5, 4.6, 2, 'G').px('D', [3, 41], [4, 41], [5, 41], [6, 41], [7, 41], [8, 41], [9, 40], [10, 40]).px('C', [6, 39], [7, 38], [5, 39]);
    s.ell(39, 38.5, 4, 1.8, 'G').px('D', [37, 40], [38, 40], [39, 40], [40, 40], [41, 40], [42, 39]).px('C', [39, 38], [40, 37]);
    s.line(1, 36, 2, 23, 'G').line(3, 37, 5, 27, 'G').line(42, 35, 41, 22, 'G').line(40, 36, 39, 28, 'D').line(0, 37, 0, 28, 'D');
    return s.draw(beak).draw(bird);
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

  ['webbed footprints', () => {
    const s = scene(S, S, 'A');
    // the sea they came out of
    s.band(40, 43, 'C');
    for (let x = 0; x < S; x++) { const y = 39 + Math.round(Math.sin(x * 0.42)); s.px('W', [x, y], [x, y + 1]).px('O', [x, y - 1]); }
    for (const [x, y, w] of [[3, 43, 5], [20, 42, 4], [33, 43, 6]]) s.rect(x, y, x + w - 1, y, 'B');
    for (const [x, y, w] of [[2, 19, 4], [37, 22, 4], [1, 29, 3], [38, 30, 4], [34, 17, 3], [5, 24, 3]]) s.rect(x, y, x + w - 1, y, 'O');
    // the edge of the jungle, and the gap they went in by
    s.band(0, 12, 'D');
    for (let x = 1; x < S; x += 5) s.circ(x, 12.5, 2.6, 'D');
    s.where((x, y) => y <= 14 && ((x - 23.5) / 5.5) ** 2 + ((y - 14) / 9) ** 2 <= 1, 'K').poly([[19, 15], [28, 15], [26, 10], [22, 10]], 'O');
    const leaves = part();
    leaf(leaves, 13, -2, 18, 12, 3.4, 'G', 'D');
    leaf(leaves, 34, -2, 29, 12, 3.4, 'G', 'D');
    leaf(leaves, -2, 3, 11, 9, 3.6, 'G', 'D');
    leaf(leaves, 46, 3, 33, 10, 3.6, 'G', 'D');
    leaf(leaves, 3, -3, 4, 13, 3, 'G', 'D');
    leaf(leaves, 41, -3, 40, 13, 3, 'G', 'D');
    leaves.outline();
    s.draw(leaves).twinkle(9, 3, 'M').twinkle(37, 5, 'M').px('Y', [9, 3], [37, 5]).twinkle(24, 2, 'M').px('Y', [24, 2], [1, 11], [2, 11], [42, 11], [43, 11], [14, 10], [31, 9]);
    // the prints, bigger the nearer they are
    const big = ['N...N...N', 'N...N...N', 'NN.NNN.NN', 'NNNNNNNNN', '.NNNNNNN.', '..NNNNN..', '...NNN...', '...NNN...'];
    const mid = ['N..N..N', 'NN.N.NN', 'NNNNNNN', '.NNNNN.', '..NNN..', '..NNN..'];
    const small = ['N.N.N', 'NNNNN', '.NNN.', '..N..'];
    const tiny = ['N.N', 'NNN', '.N.'];
    const prints = part().rows(8, 30, big).rows(23, 26, big).rows(12, 22, mid).rows(25, 19, mid).rows(17, 17, small).rows(25, 15, small).rows(21, 12, tiny).px('N', [24, 10], [25, 10]);
    s.where((x, y) => y > 14 && prints.get(x - 1, y - 1) === 'N' && prints.get(x, y) === null, 'O').draw(prints);
    // washed up
    s.draw(part().rows(35, 33, ['.MM.', 'MWMM', 'MMWM', '.MM.']).outline());
    s.draw(part().rows(3, 34, ['.SS', 'SSS']).outline()).px('W', [3, 35]).px('S', [40, 26], [41, 26], [6, 18], [36, 37]).px('G', [1, 16], [2, 15], [42, 16], [43, 15], [10, 15], [33, 15]);
    return s;
  }],

  ['ship wheel in the sand', () => {
    const s = scene(S, S, 'O');
    const cx = 21.5, cy = 19.5;
    // the sun going down, right behind it
    s.circ(cx, cy, 11.6, 'Y');
    for (const [x, y, w] of [[0, 4, 7], [3, 6, 6], [35, 3, 9], [38, 9, 6], [0, 14, 4], [39, 15, 5]]) s.rect(x, y, x + w - 1, y, 'M');
    s.band(22, 30, 'P');
    for (const [x, y, w] of [[0, 23, 5], [37, 23, 7], [2, 25, 5], [39, 26, 5], [0, 27, 3]]) s.rect(x, y, x + w - 1, y, 'V');
    for (const [x, y, w] of [[13, 23, 6], [22, 24, 7], [16, 25, 5]]) s.rect(x, y, x + w - 1, y, 'Y');
    const spokes = part(), frame = part(), knobs = [];
    frame.where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= 13.4 && d >= 10.4; }, 'N');
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + 12) * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      capsule(spokes, cx + co * 2, cy + si * 2, cx + co * 11, cy + si * 11, 0.8, 'N');
      capsule(frame, cx + co * 13, cy + si * 13, cx + co * 17, cy + si * 17, 1.1, 'N');
      frame.circ(cx + co * 17.6, cy + si * 17.6, 1.7, 'N');
      knobs.push([Math.round(cx + co * 17.6 - 0.6), Math.round(cy + si * 17.6 - 0.6)]);
    }
    spokes.shade('N', 'U');
    frame.circ(cx, cy, 3.3, 'N').outline();
    frame.edge('N', 'U', 'br', { against: 'K' }).arc(cx, cy, 12.6, 12.6, 186, 264, 'A').arc(cx, cy, 12.6, 12.6, 284, 300, 'A').px('A', ...knobs);
    frame.circ(cx, cy, 1.7, 'Y').px('W', [20, 18], [21, 18], [20, 19]).px('O', [22, 20], [22, 21], [21, 21]);
    const top = (x) => 28 - 3.2 * Math.exp(-(((x - 25) / 11) ** 2));
    const sand = part().where((x, y) => y >= top(x), 'A').outline();
    for (const [x, y, w2] of [[2, 32, 5], [34, 31, 6], [14, 36, 6], [27, 38, 7], [38, 41, 5], [16, 42, 5]]) sand.rect(x, y, x + w2 - 1, y, 'O');
    sand.where((x, y) => sand.get(x, y) === 'A' && y - top(x) < 1.4 && x > 8 && x < 36, 'O');
    const fr = friggly(4, 34);
    const shell = part().rows(33, 35, ['.MM.', 'MWMM', 'MMWM', '.MM.']).outline();
    s.draw(spokes).draw(frame).draw(sand).draw(fr).draw(shell);
    return s.line(40, 28, 42, 22, 'G').line(39, 28, 38, 23, 'D').line(41, 28, 43, 25, 'D').line(38, 28, 36, 25, 'G').px('D', [37, 28], [42, 27]).px('W', [22, 34], [8, 30], [30, 42], [13, 40]);
  }],

  ['cave with glowing eyes', () => {
    const s = scene(S, S, 'P');
    s.px('W', [2, 2], [8, 5], [40, 14], [1, 12], [13, 1], [29, 1]).twinkle(4, 8, 'W').twinkle(34, 2, 'W');
    s.circ(39.5, 5, 3.4, 'Y').circ(38, 4, 3, 'P');
    s.band(37, 43, 'A');
    for (const [x, y, w] of [[1, 39, 4], [38, 40, 5], [4, 42, 5], [33, 43, 4]]) s.rect(x, y, x + w - 1, y, 'O');
    const rock = part().poly([[1, 39], [1, 24], [4, 13], [11, 6], [21, 3], [31, 5], [39, 12], [42, 24], [42, 39]], 'S').outline();
    rock.edge('S', 'G', 't', { against: 'K', depth: 2 }).shade('G', 'D').shade('S', 'V', { depth: 2 });
    for (const [x, y, w] of [[4, 20, 5], [34, 17, 5], [3, 30, 4], [36, 28, 5], [15, 9, 6], [27, 10, 5], [5, 35, 4], [35, 35, 5]]) rock.rect(x, y, x + w - 1, y, 'V').px('W', [x, y - 1], [x + 1, y - 1]);
    // the way in
    const inside = (x, y) => (y <= 26 ? ((x - 21.5) / 11) ** 2 + ((y - 26) / 12.5) ** 2 <= 1 : Math.abs(x - 21.5) <= 11 && y <= 39);
    rock.where((x, y) => inside(x, y) || inside(x - 1, y) || inside(x + 1, y) || inside(x, y + 1), 'V').where(inside, 'K');
    for (const [x, y0, y1] of [[14, 16, 20], [19, 13, 19], [25, 13, 17], [30, 17, 23]]) rock.rect(x, y0, x, y1, 'D').px('G', [x - 1, y0 + 1], [x + 1, y0 + 3], [x + 1, y1]);
    // who is in there?
    const eye = (x, y) => rock.rows(x, y, ['.YYY.', 'YYKKY', 'YYKKY', 'YYYYY', '.YYY.']).px('W', [x + 1, y + 1]);
    eye(15, 22); eye(23, 22);
    for (const [x, y] of [[11, 32], [24, 33], [17, 29]]) rock.rows(x, y, ['.YY..YY.', 'YKKYYKKY', '.YY..YY.']).px('K', [x + 4, y + 1]);
    rock.px('Y', [20, 17], [22, 17]);
    const bushes = part().circ(3, 36, 3.6, 'G').circ(7.5, 38, 2.4, 'G').circ(40.5, 36, 3.6, 'G').circ(36, 38, 2.4, 'G').outline();
    bushes.shade('G', 'D').px('Y', [2, 34], [3, 34], [39, 34], [40, 34]);
    // an apple, left as a present
    const apple = part().circ(21.5, 40, 2.9, 'R').outline();
    apple.px('W', [20, 38], [20, 39]).px('U', [23, 41], [22, 42], [23, 42], [24, 40], [21, 42], [24, 39]).px('K', [21, 36]).px('G', [22, 36], [23, 35], [24, 35]);
    return s.draw(rock).draw(bushes).draw(apple);
  }],

  ['rope bridge', () => {
    const s = scene(S, S, 'M');
    s.circ(21.5, 6.5, 4.6, 'Y').px('W', [19, 5], [20, 4], [21, 4]);
    s.cloud(5, 7, 10, 'W').cloud(39, 5, 9, 'W');
    s.rows(12, 3, ['K.K', '.K.']).rows(29, 9, ['K.K', '.K.']);
    // far mountains, mist, and the river a long way down
    s.poly([[8, 40], [15, 28], [19, 33], [24, 26], [31, 37], [36, 40]], 'P').poly([[24, 26], [31, 37], [27, 37], [25, 31]], 'V').poly([[15, 28], [19, 33], [17, 36], [16, 31]], 'V');
    s.band(36, 37, 'W').band(38, 43, 'C');
    for (const [x, y, w] of [[18, 39, 3], [22, 41, 4], [19, 43, 3]]) s.rect(x, y, x + w - 1, y, 'W');
    for (const [x, y, w] of [[21, 39, 4], [17, 41, 4], [23, 43, 4]]) s.rect(x, y, x + w - 1, y, 'B');
    const left = part().poly([[-2, 18], [10, 18], [11, 21], [10, 25], [13, 30], [14, 37], [17, 45], [-2, 45]], 'N').rect(-2, 16, 10, 17, 'G').outline();
    left.edge('N', 'U', 'r', { depth: 2 }).shade('G', 'D');
    for (const [x, y, w] of [[1, 22, 5], [4, 27, 5], [0, 32, 4], [6, 35, 5], [2, 40, 6]]) left.rect(x, y, x + w - 1, y, 'U').px('A', [x, y - 1], [x + 1, y - 1], [x + 2, y - 1]);
    const right = part().poly([[45, 16], [33, 16], [32, 20], [33, 24], [30, 29], [30, 36], [26, 45], [45, 45]], 'N').rect(33, 14, 45, 15, 'G').outline();
    right.edge('N', 'A', 'l', { against: 'K' }).shade('G', 'D');
    for (const [x, y, w] of [[37, 20, 5], [34, 26, 5], [39, 30, 4], [33, 34, 5], [36, 40, 6]]) right.rect(x, y, x + w - 1, y, 'U').px('A', [x, y - 1], [x + 1, y - 1], [x + 2, y - 1]);
    const bushes = part().circ(3, 12.5, 3.4, 'G').circ(6.5, 14, 2, 'G').circ(40, 10.5, 3.4, 'G').circ(37, 12, 2, 'G').outline();
    bushes.shade('G', 'D').px('R', [2, 11], [4, 13], [39, 9], [41, 11], [1, 14], [5, 11], [38, 12], [42, 13]).px('Y', [2, 10], [38, 8]);
    // the bridge
    const deckY = (x) => { const t = (x - 10) / 23; return 17 - 2 * t + 22 * t * (1 - t); };
    const deck = part();
    for (let x = 10; x <= 33; x++) if (x < 25 || x > 26) { const y = Math.round(deckY(x)); deck.px('N', [x, y], [x, y + 1]); }
    deck.outline();
    for (let x = 10; x <= 33; x++) { const y = Math.round(deckY(x)); if (deck.get(x, y) === 'N') { if ((x - 10) % 3 === 2) deck.px('K', [x, y], [x, y + 1]); else if ((x - 10) % 3 === 0) deck.px('A', [x, y]); } }
    const ropes = part(), rail = [];
    for (let x = 9; x <= 34; x++) { const y = deckY(Math.max(10, Math.min(33, x))) - 7; rail.push([x, y]); if ((x - 10) % 3 === 2 && x > 10 && x < 33) ropes.line(x, Math.round(y) + 1, x, Math.round(deckY(x)) - 1, 'K'); }
    ropes.stroke(rail, 'K');
    const posts = part().rect(8, 9, 9, 17, 'N').rect(34, 7, 35, 15, 'N').outline();
    posts.px('A', [8, 9], [8, 10], [34, 7], [34, 8]).px('U', [9, 16], [9, 17], [35, 14], [35, 15]);
    return s.draw(left).draw(right).draw(bushes).draw(ropes).draw(deck).draw(posts);
  }],

  ['storm at sea', () => {
    const s = scene(S, S, 'V');
    s.band(24, 30, 'B');
    for (const [x, y] of [[3, 17], [9, 21], [13, 15], [31, 15], [36, 19], [41, 15], [6, 25], [38, 24], [29, 21], [15, 22], [34, 26], [2, 22]]) s.px('C', [x, y], [x - 1, y + 1], [x - 2, y + 2]);
    const cl = part().rect(0, 0, 43, 5, 'S');
    for (const [x, y, r] of [[3, 6, 6], [12, 7, 7], [23, 5.5, 6.5], [33, 8, 7], [42, 6, 5.5], [7, 11, 3.4], [28, 12, 3.4], [38, 12.5, 3], [18, 11, 3.2]]) cl.circ(x, y, r, 'S');
    cl.outline().shade('S', 'P', { depth: 3 });
    cl.rect(40, 0, 43, 8, 'S'); // the cloud runs off the picture here: its edge is not a shaded side
    cl.px('W', [8, 3], [9, 2], [10, 2], [8, 4], [18, 4], [19, 3], [20, 3], [18, 5], [28, 3], [29, 2], [30, 2], [28, 4], [38, 4], [39, 3], [40, 3], [1, 3], [2, 2]);
    // a proper zigzag: wide at the cloud, a kink in the middle, a point at the sea
    const bolt = part().line(27, 10, 23, 16, 'Y', 2.4).line(23, 16, 27, 17, 'Y', 2).line(27, 17, 21, 27, 'Y', 2.2).outline();
    bolt.px('W', [26, 11], [25, 13], [24, 15], [25, 17], [26, 18], [25, 20], [24, 22], [23, 24]);
    s.line(7, 13, 9, 18, 'Y').line(9, 18, 7, 21, 'Y').line(7, 21, 8, 25, 'Y');
    const fork = part().line(36, 13, 34, 17, 'Y').line(34, 17, 36, 18, 'Y').line(36, 18, 35, 21, 'Y');
    // the sea, in three rows of waves
    const waves = (y, c, x0) => {
      const l = part().rect(0, y + 6, 43, 43, c);
      for (let x = x0; x < S + 8; x += 13) l.poly([[x - 9, y + 6], [x - 3, y + 2], [x, y], [x + 2, y + 1], [x + 1, y + 3], [x + 4, y + 6]], c);
      l.outline();
      for (let x = x0; x < S + 8; x += 13) l.px('W', [x, y], [x + 1, y + 1], [x - 1, y + 1], [x - 2, y + 2], [x, y + 1], [x + 2, y + 1], [x - 4, y + 3]).px('C', [x - 1, y + 2], [x - 3, y + 3], [x - 5, y + 4]);
      return l;
    };
    // the little raft, riding it out
    const raft = part().rows(31, 21, ['...N...', '..WN...', '.WWNW..', '.WYNWW.', '.WWNWW.', '...N...', 'NNNNNNN', '.AAAAA.']).outline();
    s.draw(cl).draw(fork).draw(waves(26, 'B', 8)).draw(bolt).draw(raft).draw(waves(31, 'V', 15)).draw(waves(36, 'B', 5));
    for (const [x, y, w] of [[2, 41, 5], [14, 43, 6], [28, 42, 5], [38, 43, 4], [20, 40, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    return s;
  }],

  ['rock pool', () => {
    const s = scene(S, S, 'A');
    for (const [x, y, w] of [[1, 2, 4], [37, 1, 5], [0, 41, 4], [9, 43, 4], [40, 9, 3], [0, 12, 2]]) s.rect(x, y, x + w - 1, y, 'O');
    s.circ(46, 46, 10.5, 'W').circ(47, 47, 9.5, 'C');
    const cx = 21.5, cy = 22;
    const pool = part().ell(cx, cy, 16.5, 14, 'B').outline();
    pool.ell(cx + 3, cy + 3, 13, 10.5, 'C');
    pool.px('W', [27, 33], [28, 33], [29, 32], [30, 32], [31, 31], [33, 27], [33, 26], [20, 13], [21, 13], [22, 13]);
    // the creatures
    const star = part().star(14.5, 19.5, 5.4, 'O', 0.5).outline();
    star.shade('O', 'R').px('Y', [14, 19], [15, 20], [14, 16], [12, 18], [17, 18], [13, 22], [16, 22]);
    const anem = part();
    for (let k = 0; k < 8; k++) anem.circ(28.5 + Math.cos((k * Math.PI) / 4) * 2.8, 17.5 + Math.sin((k * Math.PI) / 4) * 2.8, 1.2, 'M');
    anem.circ(28.5, 17.5, 2.4, 'M').outline();
    anem.circ(28.5, 17.5, 1.6, 'R').px('W', [28, 17]);
    const urchin = part().circ(15.5, 29.5, 2.9, 'P').outline();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; urchin.line(15.5 + Math.cos(a) * 3.6, 29.5 + Math.sin(a) * 3.6, 15.5 + Math.cos(a) * 5.4, 29.5 + Math.sin(a) * 5.4, 'K'); }
    urchin.px('V', [16, 31], [17, 30], [17, 31], [15, 31], [17, 29]).px('W', [14, 28]);
    const fish = part().rows(20, 23, ['.YY..Y', 'YKYYYY', '.YY..Y']).rows(23, 29, ['Y..YY.', 'YYYYKY', 'Y..YY.']).outline();
    fish.px('O', [23, 24], [26, 30]);
    const weed = part().curve([32, 31], [28, 28], [32, 24], 'G', 1.7).curve([29, 33], [31, 30], [28, 26], 'G', 1.7).outline('D');
    const rocks = part(), sizes = [3.8, 3, 4.1, 3.2, 3.6, 4.1, 3, 3.7, 3.2, 4, 3.1, 3.6, 3.9, 3.2];
    sizes.forEach((r, i) => {
      const a = (i / sizes.length) * 2 * Math.PI + 0.2, x = cx + Math.cos(a) * 16.6, y = cy + Math.sin(a) * 14.4;
      rocks.draw(bit((l) => l.ell(x, y, r, r * 0.86, 'S').outline().shade('S', 'V').px('W', [Math.round(x - r * 0.4), Math.round(y - r * 0.5)], [Math.round(x - r * 0.4) + 1, Math.round(y - r * 0.5)])));
    });
    s.draw(pool).draw(weed).draw(star).draw(anem).draw(urchin).draw(fish).draw(rocks);
    // shells left on the sand
    s.draw(part().rows(1, 34, ['.WW.', 'WMWW', 'WWMW', '.WW.']).outline());
    s.px('M', [41, 2], [42, 2], [41, 3]).px('S', [3, 7], [4, 7], [39, 14], [1, 20]).px('G', [36, 4], [37, 5], [38, 5], [3, 43], [4, 42]);
    return s;
  }],

  ['jungle waterfall', () => {
    const s = scene(S, S, 'C');
    s.cloud(21, 4, 12, 'W');
    for (const [x, y, r] of [[2, 5, 4.6], [9, 2.5, 4], [15, 4, 2.6], [29, 3, 3], [35, 2, 4.2], [42, 5, 4.6]]) s.circ(x, y, r, 'D').circ(x - 1, y - 1.2, r - 2.2, 'G');
    s.rect(15, 6, 28, 32, 'B');
    const wallL = part().poly([[-2, 9], [6, 8], [12, 6], [17, 7], [16, 32], [-2, 34]], 'S').outline();
    wallL.edge('S', 'G', 't', { against: 'K', depth: 2 }).shade('S', 'V', { depth: 2 }).shade('G', 'D');
    for (const [x, y, w] of [[2, 14, 6], [7, 19, 5], [1, 24, 5], [8, 27, 4], [4, 30, 4]]) wallL.rect(x, y, x + w - 1, y, 'V').px('W', [x, y - 1], [x + 1, y - 1]);
    const wallR = part().poly([[45, 9], [37, 7], [31, 5], [26, 7], [27, 32], [45, 34]], 'S').outline();
    wallR.edge('S', 'G', 't', { against: 'K', depth: 2 }).shade('G', 'D').edge('S', 'W', 'l', { against: 'K' });
    for (const [x, y, w] of [[31, 13, 6], [36, 18, 6], [30, 22, 5], [37, 26, 5], [31, 29, 5]]) wallR.rect(x, y, x + w - 1, y, 'V').px('W', [x, y - 1], [x + 1, y - 1]);
    // vines hanging over the rock
    for (const [x, y0, y1] of [[4, 11, 20], [10, 9, 15], [33, 8, 17], [40, 10, 22]]) (x < 22 ? wallL : wallR).rect(x, y0, x, y1, 'D').px('G', [x - 1, y0 + 2], [x + 1, y0 + 5], [x - 1, y1 - 1]).px('Y', [x + 1, y1]);
    const fall = part().rect(18, 6, 25, 31, 'W').ell(21.5, 6, 4, 1.6, 'W');
    for (const [x, y0, y1] of [[20, 8, 15], [23, 11, 23], [19, 18, 27], [24, 25, 30], [21, 20, 24], [22, 6, 8]]) fall.rect(x, y0, x, y1, 'C');
    fall.rect(25, 7, 25, 31, 'C');
    s.draw(wallL).draw(wallR).draw(fall);
    // foam and ripples where it lands
    s.arc(21.5, 34.5, 12, 2.6, 5, 175, 'W').arc(21.5, 36.5, 16, 3.4, 15, 165, 'B');
    for (const [x, y, r] of [[15, 32.5, 1.8], [18, 31.5, 2.6], [22, 32.5, 3], [26, 31.5, 2.6], [29, 32.5, 1.8]]) s.circ(x, y, r, 'W');
    s.px('C', [17, 33], [18, 33], [22, 34], [23, 34], [26, 33]).px('W', [16, 28], [28, 27], [14, 30], [29, 29]);
    for (const [x, y, w] of [[2, 37, 4], [36, 38, 5], [14, 42, 6], [24, 40, 4]]) s.rect(x, y, x + w - 1, y, 'B');
    // the jungle closing in from both sides
    for (const [x, y, r] of [[0, 13, 3.6], [1, 20, 3], [0, 27, 3.8], [43, 14, 3.6], [42, 21, 3], [43, 28, 3.8]]) s.circ(x, y, r, 'D').circ(x + (x < 20 ? -0.5 : 0.5), y - 1, r - 1.8, 'G');
    s.px('Y', [3, 15], [2, 23], [40, 16], [41, 24], [3, 29], [40, 30]).px('M', [1, 17], [42, 18], [1, 31], [42, 25], [2, 25]);
    // a rock, and somebody watching from the water
    const rock = part().ell(13.5, 39.5, 3.6, 2.2, 'S').outline();
    rock.shade('S', 'V').px('W', [11, 38], [12, 38]).px('G', [13, 38], [14, 38], [15, 38]);
    const eyes = part().rows(27, 37, ['.GG..GG.', 'GWKGGWKG', 'GKKGGKKG', 'GGGGGGGG']).outline();
    eyes.rect(26, 41, 35, 41, '.');
    s.draw(rock).draw(eyes).rect(25, 41, 36, 41, 'W').px('W', [27, 43], [28, 43], [33, 43], [34, 43]);
    // leaves in front
    const front = part();
    leaf(front, -3, 47, 3, 30, 3, 'G', 'D');
    leaf(front, -3, 47, 10, 39, 3, 'G', 'D');
    leaf(front, 47, 47, 41, 30, 3, 'G', 'D');
    leaf(front, 47, 48, 37, 40, 2.6, 'G', 'D');
    return s.draw(front.outline());
  }],

  ['stone frog idol', () => {
    const s = scene(S, S, 'D');
    leaf(s, -2, 4, 11, 13, 4.5, 'G');
    leaf(s, 46, 4, 33, 13, 4.5, 'G');
    leaf(s, -3, 22, 7, 31, 4, 'G');
    leaf(s, 47, 22, 37, 31, 4, 'G');
    leaf(s, 8, -3, 14, 5, 3, 'G');
    leaf(s, 36, -3, 30, 5, 3, 'G');
    for (const [x, y0, y1] of [[3, 0, 9], [40, 0, 12], [1, 12, 20], [42, 15, 22]]) s.rect(x, y0, x, y1, 'G').twinkle(x, y1 + 1, 'M').px('Y', [x, y1 + 1]);
    s.band(40, 43, 'G').px('D', [1, 41], [2, 40], [40, 41], [41, 40], [4, 42], [38, 42]);
    const plinth = part().rect(6, 38, 37, 42, 'S').rect(9, 35, 34, 37, 'S').outline();
    plinth.shade('S', 'V').rect(9, 35, 33, 35, 'W').rect(6, 38, 8, 38, 'W').px('K', [12, 39], [13, 40], [13, 41], [30, 39], [29, 40]).px('G', [6, 41], [7, 41], [6, 42], [7, 42], [8, 42], [35, 37], [36, 38], [35, 38]);
    const body = part().ell(21.5, 27, 11, 9, 'S').outline();
    body.shade('S', 'V', { depth: 2 }).arc(21.5, 28, 4.6, 4.2, 0, 360, 'V').px('V', [21, 28], [22, 28]).px('W', [14, 24], [15, 23], [14, 25]).px('G', [26, 22], [27, 22], [27, 23], [28, 23], [28, 24]);
    const legs = part().rrect(8, 27, 13, 36, 2, 'S').rrect(30, 27, 35, 36, 2, 'S').outline();
    legs.shade('S', 'V').px('K', [10, 36], [12, 36], [32, 36], [34, 36], [10, 35], [12, 35], [32, 35], [34, 35]).px('W', [8, 29], [8, 30], [30, 29], [30, 30]);
    const head = part().ell(21.5, 16, 14, 8.5, 'S').circ(12, 9, 4.8, 'S').circ(31, 9, 4.8, 'S').outline();
    head.shade('S', 'V', { depth: 2 }).where((x, y) => head.get(x, y) === 'S' && x < 20 && y < 12 + (x < 9 ? 4 : 0) && (head.get(x, y - 1) === 'K' || head.get(x, y - 2) === 'K' || head.get(x - 1, y) === 'K'), 'G');
    head.arc(21.5, 14.5, 12, 6.5, 12, 168, 'K').px('V', [19, 15], [24, 15]).px('K', [28, 12], [29, 13], [29, 14], [30, 15], [28, 11]);
    for (const x of [12, 31]) head.circ(x, 9, 3.1, 'K').circ(x, 9, 2.1, 'Y').px('W', [x - 1, 8]).px('O', [x + 1, 10], [x, 10], [x + 1, 9]);
    head.px('W', [8, 14], [8, 15], [9, 13], [19, 9], [20, 9], [21, 9]);
    // vines over its shoulder
    head.px('G', [34, 6], [35, 7], [36, 8], [35, 5], [8, 6], [9, 5], [10, 5], [11, 4], [8, 7], [7, 8], [9, 6], [10, 6], [7, 9], [8, 16], [9, 17], [8, 17], [33, 20], [32, 21], [33, 21]).px('D', [9, 7], [10, 7], [8, 8], [9, 18], [33, 22]);
    const vine = part().curve([4, 21], [12, 22], [17, 33], 'D').px('G', [6, 20], [7, 22], [10, 22], [12, 25], [15, 27], [14, 30], [17, 31], [5, 22]);
    const apples = part().circ(18.5, 36, 1.8, 'R').circ(23.5, 36, 1.8, 'R').circ(21, 33.6, 1.8, 'R').outline();
    apples.px('M', [18, 35], [23, 35], [20, 33]).px('G', [22, 31], [23, 31], [20, 31]);
    return s.draw(plinth).draw(body).draw(legs).draw(head).draw(vine).draw(apples).draw(friggly(17, 1));
  }],

  ['island from above', () => {
    const s = scene(S, S, 'B');
    const isl = (x, y, g = 0) => ((x - 21.5) / (16.5 + g)) ** 2 + ((y - 26.5) / (12 + g)) ** 2 <= 1 || Math.hypot(x - 11, y - 14) <= 6.4 + g || Math.hypot(x - 32, y - 14) <= 6.4 + g;
    for (const [x, y, w] of [[1, 3, 5], [19, 2, 6], [0, 30, 3], [40, 33, 4], [2, 41, 6], [35, 42, 6], [18, 43, 5]]) s.rect(x, y, x + w - 1, y, 'V');
    for (const [x, y, w] of [[8, 1, 4], [28, 3, 4], [0, 22, 2], [41, 24, 3], [10, 43, 4], [27, 42, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    s.where((x, y) => isl(x, y, 3.2), 'C').where((x, y) => isl(x, y, 1.6) && (x * 3 + y) % 4 !== 0, 'W');
    const land = part().where((x, y) => isl(x, y), 'A').outline();
    land.where((x, y) => isl(x, y, -2.2), 'G').shade('G', 'D').px('O', [5, 27], [6, 31], [36, 33], [37, 29], [14, 37], [29, 37], [21, 38], [6, 12], [36, 11], [22, 16]);
    land.dots('D', 4, 3, { x0: 6, y0: 12, only: 'G' });
    // two lagoons for eyes and a river for a smile
    for (const x of [11, 32]) land.circ(x, 14, 3.2, 'K').circ(x, 14, 2.4, 'C').rect(x, 14, x + 1, 15, 'V').px('W', [x - 1, 13]);
    land.arc(21.5, 27, 9.5, 6.5, 20, 160, 'C').px('C', [30, 28], [13, 28]);
    // the peak
    const peak = part().poly([[15, 28], [21.5, 15], [28, 28]], 'S').outline();
    peak.poly([[22, 16], [27, 27], [23, 27], [22, 21]], 'V').where((x, y) => peak.get(x, y) && peak.get(x, y) !== 'K' && y <= 19 + ((x % 2) ? 1 : 0), 'W');
    // apple trees, a jetty, a raft
    land.px('R', [8, 26], [10, 28], [7, 29], [11, 25], [9, 31], [33, 25], [35, 28], [32, 30]);
    s.draw(land).draw(peak);
    s.draw(part().rect(21, 39, 22, 42, 'N').outline()).px('A', [21, 39], [21, 41]);
    s.draw(part().rows(3, 34, ['.SS', 'SSS']).rows(38, 6, ['SS.', 'SSS']).outline());
    return s.cloud(40, 40, 9, 'W').cloud(4, 9, 8, 'W');
  }],
];
