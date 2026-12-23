// Myth & Magic, second half: legendary places and treasures. 40 x 40.
// Storybook legends: twilight blues and purples, sea greens, gold and glow.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells of that ellipse that fall outside a copy nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx) / (rx + 1.5)) ** 2 + ((y - cy) / (ry + 1.5)) ** 2 <= 1 && ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A twinkle with a bright middle.
const spark = (l, x, y, c = 'Y', mid = 'W', arm = 1) => l.twinkle(x, y, c, arm).px(mid, [x, y]);

// A point on the curve from a to c pulled towards b.
const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];

// A ribbon that is two pixels wide at a and thins to one by c.
const taper = (l, a, b, c, col, fat = 0.5) => {
  const pts = [];
  for (let i = 0; i <= 60; i++) pts.push(bez(a, b, c, i / 60));
  l.stroke(pts, col);
  return l.stroke(pts.slice(0, Math.round(60 * fat)).map(([x, y]) => [x + 1, y]), col);
};

export const pictures = [
  ['goose and golden egg', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(34, 39, 'U');
    const beak = part().poly([[11, 6], [5, 8], [5, 9], [11, 10]], 'O').outline();
    beak.px('K', [7, 8], [8, 8], [9, 8], [10, 8]);
    const goose = part().ell(25, 23, 10.5, 8, 'W').poly([[32, 17], [38, 12], [36, 22]], 'W');
    capsule(goose, 17, 20, 14.5, 9, 2.7, 'W');
    goose.circ(14.5, 7.5, 4, 'W').outline();
    crescent(goose, 'W', 'S', 25, 23, 10, 7.5, 2);
    goose.edge('W', 'S', 'r', { against: 'K' });
    goose.rect(12, 6, 13, 7, 'K').px('W', [12, 6]).px('M', [13, 9], [14, 9]);
    goose.rect(13, 14, 18, 15, 'B').px('B', [12, 16], [13, 16], [13, 17], [12, 13]);
    const wing = part().ell(26.5, 22.5, 6, 3.8, 'W').poly([[30, 20], [35.5, 24.5], [30, 26]], 'W').outline();
    wing.edge('W', 'S', 'b', { against: 'K' }).px('S', [23, 23], [24, 23], [26, 24], [27, 24], [29, 23], [30, 23]);
    const nest = part().ell(22, 33, 15, 4.5, 'A').outline();
    nest.shade('A', 'N', { depth: 2 });
    nest.line(11, 32, 15, 30, 'Y').line(19, 32, 25, 31, 'Y').line(28, 33, 33, 31, 'Y').line(15, 34, 21, 35, 'N').line(25, 34, 30, 35, 'N').px('Y', [17, 33], [18, 33], [34, 33]);
    const egg = part().ell(8, 29, 4.6, 5.8, 'Y').outline();
    crescent(egg, 'Y', 'O', 8, 29, 4.4, 5.6, 1.6);
    egg.px('W', [6, 25], [7, 25], [6, 26]);
    s.draw(beak).draw(goose).draw(wing).draw(nest).draw(egg);
    spark(s, 2, 21, 'W', 'Y');
    spark(s, 15, 23, 'W', 'Y');
    return s.px('W', [1, 28], [9, 20]);
  }],

  ['winged sandals', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 40, 18, 'W').cloud(31, 41, 20, 'W').cloud(19, 42, 14, 'W');
    // the helmet's wings, then its golden cap
    const wings = part();
    capsule(wings, 12, 10, 3, 2.5, 1.8, 'W');
    capsule(wings, 11, 12, 2, 7.5, 1.6, 'W');
    capsule(wings, 11, 14, 3, 12.5, 1.4, 'W');
    wings.mirror(19.5).outline();
    wings.edge('W', 'S', 'b', { against: 'K' });
    const cap = part().ell(19.5, 13, 8.5, 8, 'Y');
    cap.where((x, y) => y >= 16, '.').rrect(8, 16, 31, 18, 1, 'Y').circ(19.5, 4.4, 1.3, 'Y').outline();
    cap.swap('Y', 'R', (x, y) => y === 14 || y === 15);
    crescent(cap, 'Y', 'O', 19.5, 13, 8, 7.5, 2);
    cap.rect(9, 18, 30, 18, 'O').px('O', [30, 17], [31, 17]).px('W', [15, 8], [16, 7], [15, 9], [10, 16], [11, 16]);
    // a sandal, toe to the right; its twin is a mirror image
    const shoe = part();
    capsule(shoe, 6, 27, 2, 22, 1.5, 'W');
    capsule(shoe, 6, 28.5, 1.5, 25.5, 1.3, 'W');
    capsule(shoe, 6, 30, 2, 29, 1.1, 'W');
    shoe.rect(6, 25, 10, 33, 'A').poly([[10, 28], [16, 31], [17, 33], [10, 33]], 'A').circ(15.5, 32, 1.5, 'A').rect(5, 34, 17, 35, 'N');
    shoe.outline();
    shoe.rect(6, 26, 10, 26, 'N').rect(6, 29, 10, 29, 'N').rect(6, 32, 9, 32, 'N').px('Y', [8, 26], [8, 29]);
    shoe.px('N', [12, 30], [12, 31], [12, 32], [12, 33], [15, 32], [15, 33], [11, 29]).px('W', [6, 25], [7, 25]);
    shoe.edge('W', 'S', 'b', { against: 'K' }).mirror(19.5);
    s.draw(wings).draw(cap).draw(shoe);
    spark(s, 19, 24, 'Y');
    spark(s, 36, 21, 'W', 'W');
    spark(s, 3, 19, 'W', 'W');
    return s;
  }],

  ['thunder hammer', () => {
    const s = scene(S, S, 'P');
    for (const [x, y, r] of [[3, 0, 5.5], [12, -1, 5.5], [21, 0, 5], [30, -1, 6], [38, 1, 5]]) s.circ(x, y, r, 'V').circ(x, y - 2, r - 1.5, 'B');
    s.poly([[-1, 40], [-1, 34], [6, 29], [13, 36], [20, 40]], 'V').poly([[18, 40], [27, 34], [33, 30], [41, 37], [41, 40]], 'V');
    s.px('W', [6, 29], [5, 30], [6, 30], [7, 30], [33, 30], [32, 31], [33, 31], [34, 31]);
    // lightning either side
    s.poly([[4, 6], [7, 6], [5, 13], [7, 13], [2, 25], [3, 15], [1, 15]], 'Y');
    s.poly([[35, 5], [32, 5], [34, 11], [32, 11], [37, 22], [36, 13], [38, 13]], 'Y');
    s.line(5, 7, 4, 13, 'W').line(34, 6, 35, 11, 'W');
    const handle = part().rect(17, 20, 22, 32, 'N').outline();
    handle.where((x, y) => handle.get(x, y) === 'N' && (x + y) % 3 === 0, 'A');
    const pommel = part().rrect(15, 33, 24, 35, 1, 'S').outline();
    pommel.rect(16, 33, 22, 33, 'W').rect(16, 35, 23, 35, 'V').arc(19.5, 37, 2.5, 1.8, 0, 180, 'A');
    const head = part().rrect(11, 8, 28, 19, 2, 'S').outline();
    head.shade('S', 'V', { depth: 2 }).rect(13, 8, 26, 8, 'W').rect(11, 10, 11, 15, 'W');
    head.rect(13, 8, 14, 17, 'Y').rect(13, 18, 14, 19, 'O').rect(25, 8, 26, 17, 'Y').rect(25, 18, 26, 19, 'O').px('W', [13, 8], [25, 8]);
    head.rows(16, 10, ['...KK...', '..KCCK..', '.KCWCCK.', 'KCWCCCCK', 'KCCCCCBK', '.KCCCBK.', '..KCBK..', '...KK...']);
    s.draw(handle).draw(pommel).draw(head);
    s.px('C', [14, 5], [15, 4], [16, 5], [22, 4], [23, 5], [24, 4], [25, 22], [26, 23], [25, 24], [14, 25], [13, 26], [14, 27]);
    spark(s, 31, 26, 'W', 'W');
    spark(s, 9, 22, 'W', 'W');
    return s;
  }],

  ['golden fleece', () => {
    const s = scene(S, S, 'U');
    s.ell(31, 37, 15, 7, 'V').ell(3, 38, 12, 6, 'V');
    s.band(36, 39, 'G').band(36, 36, 'D');
    s.px('D', [13, 38], [14, 37], [15, 38], [27, 39], [28, 38], [29, 39], [36, 38], [37, 37], [20, 39]);
    s.px('W', [13, 15], [36, 13], [11, 28], [37, 30], [12, 21]);
    // the tree: trunk on the left and one long bough
    const tree = part().rect(2, 4, 8, 37, 'N').poly([[2, 31], [-1, 38], [2, 38]], 'N').poly([[8, 31], [12, 38], [8, 38]], 'N');
    capsule(tree, 8, 10, 40, 8, 1.6, 'N');
    tree.outline();
    tree.rect(2, 4, 3, 37, 'A').line(10, 9, 39, 7, 'A').px('A', [1, 36], [0, 38], [1, 37]);
    tree.rect(5, 13, 5, 17, 'K').rect(7, 21, 7, 25, 'K').rect(5, 28, 5, 32, 'K').px('K', [6, 18], [6, 26]);
    const leaves = part();
    for (const [x, y, r] of [[5, 2, 5.5], [15, 0, 5.5], [25, 0, 5], [35, 1, 5.5]]) leaves.circ(x, y, r, 'D');
    leaves.outline();
    for (const [x, y, r] of [[4, 1, 3.4], [14, -1, 3.4], [24, -1, 3], [34, 0, 3.4]]) leaves.circ(x, y, r, 'G');
    leaves.px('G', [9, 5], [19, 4], [29, 3], [38, 5]).px('D', [3, 1], [13, 0], [34, 1], [24, 0]);
    // the fleece: hooked over the bough by the head, legs hanging
    const wool = part().ell(24, 20.5, 7.5, 9.5, 'Y');
    for (let a = 0; a < 360; a += 30) wool.circ(24 + 7.5 * Math.cos(rad(a)), 20.5 + 9.5 * Math.sin(rad(a)), 2.3, 'Y');
    capsule(wool, 17, 13, 14, 20, 1.7, 'Y');
    capsule(wool, 31, 13, 34, 20, 1.7, 'Y');
    capsule(wool, 19.5, 28, 18.5, 33, 1.7, 'Y');
    capsule(wool, 28.5, 28, 29.5, 33, 1.7, 'Y');
    wool.ell(24, 8.5, 5, 4.3, 'Y').circ(22, 4.6, 1.8, 'Y').circ(26, 4.6, 1.8, 'Y').circ(24, 4, 1.8, 'Y').outline();
    crescent(wool, 'Y', 'O', 24, 20.5, 9, 11, 2.6);
    wool.edge('Y', 'O', 'br', { against: 'K' });
    for (const c of ['Y', 'O']) wool.swap(c, 'N', (x, y) => (y >= 20 && y <= 23 && (x <= 15 || x >= 33)) || y >= 33);
    for (const [x, y] of [[19, 14], [25, 14], [22, 18], [17, 21], [26, 22], [20, 25], [24, 27]]) wool.px('O', [x, y + 1], [x + 1, y], [x + 2, y + 1]);
    wool.px('W', [19, 17], [20, 16], [18, 18], [22, 5], [23, 5]);
    wool.ell(24, 9.5, 3.2, 3.4, 'A').px('N', [24, 10], [23, 11], [25, 11]).px('K', [22, 8], [26, 8]).px('O', [21, 12], [27, 12], [22, 13], [26, 13]);
    const horns = part().circ(17.5, 9.5, 3.1, 'N').circ(30.5, 9.5, 3.1, 'N').outline();
    horns.px('K', [18, 10], [30, 10]).px('A', [15, 9], [16, 9], [17, 7], [17, 8], [19, 8], [18, 12], [18, 11], [16, 11], [33, 9], [32, 9], [31, 7], [31, 8], [29, 8], [30, 12], [30, 11], [32, 11]);
    s.draw(tree).draw(leaves).draw(wool).draw(horns);
    spark(s, 12, 25, 'Y');
    spark(s, 36, 25, 'Y');
    spark(s, 36, 14, 'W', 'W');
    return s.px('Y', [11, 31], [35, 31], [13, 13]);
  }],

  ['frog prince', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 13, 10, 'W').cloud(35, 17, 10, 'W');
    s.band(22, 39, 'B').band(22, 22, 'W');
    for (const [x, y, w] of [[1, 25, 4], [34, 26, 4], [2, 29, 2], [36, 29, 2], [30, 24, 2]]) s.rect(x, y, x + w, y, 'C');
    // bulrushes at the edges
    const rush = part().rect(2, 12, 3, 19, 'N').rect(36, 8, 37, 16, 'N').outline();
    rush.rect(2, 20, 2, 27, 'D').rect(37, 17, 37, 26, 'D').line(5, 27, 7, 17, 'D').line(34, 27, 33, 19, 'D').px('O', [2, 13], [2, 14], [36, 9], [36, 10]);
    const pad = part().ell(19.5, 34.5, 17.5, 4.6, 'D');
    pad.poly([[31, 34], [39, 30], [39, 34]], '.').outline();
    pad.arc(19.5, 34.5, 16, 3.6, 185, 300, 'G').line(8, 35, 14, 36, 'G').line(25, 37, 31, 36, 'G');
    const frog = part().ell(19.5, 27, 9.5, 7, 'G').ell(19.5, 16, 12, 7.5, 'G').circ(12.5, 9.5, 4.6, 'G').circ(26.5, 9.5, 4.6, 'G').outline();
    crescent(frog, 'G', 'D', 19.5, 16, 11.5, 7, 2);
    crescent(frog, 'G', 'D', 19.5, 27, 9, 6.5, 2);
    frog.circ(12.5, 9.5, 3, 'W').circ(26.5, 9.5, 3, 'W').rect(13, 9, 14, 11, 'K').rect(25, 9, 26, 11, 'K').px('W', [13, 9], [25, 9]);
    frog.arc(19.5, 15.5, 8, 4, 15, 165, 'K').px('K', [11, 16], [28, 16]).px('M', [8, 18], [9, 18], [8, 19], [30, 18], [31, 18], [31, 19]).px('D', [18, 14], [21, 14]);
    const feet = part().ell(10.5, 34, 4, 1.8, 'G').ell(28.5, 34, 4, 1.8, 'G').outline();
    feet.px('K', [8, 35], [10, 35], [12, 35], [27, 35], [29, 35], [31, 35]).px('D', [13, 34], [14, 34], [31, 34], [32, 34]);
    const ball = part().circ(19.5, 27.5, 4.6, 'Y').outline();
    crescent(ball, 'Y', 'O', 19.5, 27.5, 4.4, 4.4, 1.5);
    ball.px('W', [17, 25], [18, 24], [17, 26]);
    const arms = part();
    capsule(arms, 10.5, 24, 13.5, 28.5, 1.7, 'G');
    arms.mirror(19.5).outline();
    arms.px('D', [12, 29], [13, 30], [27, 29], [26, 30]);
    const crown = part().rows(15, 3, ['Y...Y...Y', 'YY.YYY.YY', 'YYYYYYYYY', 'YMYYMYYMY', 'YYYYYYYYY']).outline();
    crown.rect(15, 7, 23, 7, 'O').px('O', [23, 5], [23, 6]).px('W', [15, 4], [16, 5]);
    const lily = part().rows(31, 29, ['.M.M.', 'MMYMM', '.MMM.']).outline();
    s.draw(rush).draw(pad).draw(frog).draw(feet).draw(arms).draw(ball).draw(crown).draw(lily);
    spark(s, 31, 4, 'Y');
    spark(s, 9, 2, 'W', 'W');
    return s.px('Y', [27, 2], [12, 4]);
  }],

  ['stone circle', () => {
    const s = scene(S, S, 'O');
    s.band(0, 5, 'P').band(6, 12, 'M');
    s.rect(25, 2, 36, 2, 'M').rect(28, 3, 33, 3, 'M').rect(2, 8, 10, 8, 'Y').rect(4, 9, 8, 9, 'Y').rect(30, 10, 37, 10, 'Y');
    s.circ(19.5, 27, 12.5, 'Y').circ(19.5, 26, 5.5, 'W');
    s.ell(19.5, 45, 36, 18, 'G');
    // the long shadows the stones throw towards us
    s.poly([[10, 32], [15, 32], [13, 37], [7, 37]], 'D').poly([[24, 32], [29, 32], [32, 37], [26, 37]], 'D').rect(0, 31, 4, 33, 'D').rect(35, 31, 39, 33, 'D');
    const stone = (x0, y0, x1, y1) => {
      const l = part().rrect(x0, y0, x1, y1, 1, 'S').outline();
      l.edge('S', 'V', 'br', { against: 'K', depth: x1 - x0 > 4 ? 2 : 1 }).edge('S', 'W', 'l', { against: 'K' });
      return l;
    };
    const left = stone(1, 18, 4, 31), right = stone(35, 17, 38, 31);
    const a = stone(10, 13, 15, 32), b = stone(24, 13, 29, 32);
    const top = part().rrect(9, 8, 30, 12, 1, 'S').outline();
    top.rect(10, 8, 29, 8, 'W').rect(10, 12, 30, 12, 'V').px('V', [30, 10], [30, 11], [29, 11], [18, 10], [19, 10], [14, 9]);
    a.px('V', [11, 20], [12, 21], [12, 26], [13, 27]).px('G', [10, 31], [11, 32], [10, 32]);
    b.px('V', [26, 18], [25, 19], [26, 25], [27, 26]).px('G', [24, 32], [25, 32], [24, 31]);
    const fallen = part().rrect(15, 35, 25, 37, 1, 'S').outline();
    fallen.rect(16, 35, 24, 35, 'W').rect(16, 37, 25, 37, 'V');
    s.draw(left).draw(right).draw(a).draw(b).draw(top).draw(fallen);
    return s.px('W', [4, 36], [36, 37], [31, 35]).px('M', [7, 34], [34, 35], [2, 38], [20, 33]).px('D', [5, 38], [6, 37], [33, 38], [34, 37]);
  }],

  ['spinning wheel', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(34, 39, 'A').band(34, 34, 'N');
    s.px('N', [14, 37], [15, 37], [16, 37], [26, 38], [27, 38], [28, 38], [36, 36], [37, 36]);
    // a little window with the moon in it
    const win = part().rect(2, 4, 10, 11, 'V').ell(6, 4, 4.5, 3, 'V').outline('S').outline();
    win.circ(6.5, 6, 2.4, 'Y').circ(7.6, 5.2, 2, 'V').px('W', [9, 9], [3, 4], [8, 3]).rect(0, 13, 12, 13, 'S');
    // bench, legs and the two posts
    const frame = part().rrect(4, 28, 36, 30, 1, 'N').poly([[7, 31], [9, 31], [7, 36], [5, 36]], 'N').poly([[31, 31], [33, 31], [35, 36], [33, 36]], 'N');
    frame.rect(24, 16, 26, 28, 'N').rect(7, 21, 9, 28, 'N').rect(22, 36, 33, 36, 'N').outline();
    frame.rect(5, 28, 35, 28, 'A').rect(24, 17, 24, 27, 'A').rect(7, 22, 7, 27, 'A').px('A', [7, 31], [6, 33], [31, 31], [32, 33]);
    // the bobbin, wound with gold
    const bob = part().rect(5, 17, 12, 20, 'Y').rect(4, 16, 4, 21, 'A').rect(13, 16, 13, 21, 'A').outline();
    bob.rect(5, 20, 12, 20, 'O').px('O', [7, 18], [9, 18], [11, 18], [6, 19], [8, 19], [10, 19]).px('W', [5, 17], [6, 17]);
    // the great wheel
    const wheel = part().circ(25, 16, 11.5, 'N').circ(25, 16, 9.4, '.').outline();
    wheel.arc(25, 16, 11, 11, 170, 290, 'A');
    for (let a = 22.5; a < 360; a += 45) wheel.line(25 + 2 * Math.cos(rad(a)), 16 + 2 * Math.sin(rad(a)), 25 + 7.7 * Math.cos(rad(a)), 16 + 7.7 * Math.sin(rad(a)), 'A');
    const hub = part().circ(25, 16, 2.3, 'A').outline().px('N', [25, 16], [26, 17], [25, 17], [26, 16]);
    // a heap of spun gold on the floor
    const gold = part().ell(7, 34.5, 5.5, 3, 'Y').outline();
    crescent(gold, 'Y', 'O', 7, 34.5, 5.2, 2.8, 1.4);
    gold.px('O', [4, 34], [5, 33], [6, 34], [8, 35], [9, 34], [10, 35]).px('W', [4, 33], [5, 32]);
    s.draw(win).draw(frame).line(16, 8, 13, 15, 'W').line(17, 25, 14, 21, 'W').draw(bob).draw(wheel).draw(hub);
    s.curve([4, 22], [0, 27], [5, 31], 'Y').draw(gold);
    spark(s, 13, 31, 'Y');
    spark(s, 2, 30, 'W', 'W');
    return s.px('Y', [11, 36]);
  }],

  ['beanstalk', () => {
    const s = scene(S, S, 'B');
    s.px('W', [3, 12], [36, 10], [9, 20], [34, 22], [2, 25], [37, 32]);
    s.cloud(6, 19, 10, 'C').cloud(34, 30, 10, 'C');
    s.ell(19.5, 42, 30, 9, 'G').arc(19.5, 42, 30, 9, 200, 340, 'D');
    s.px('D', [28, 37], [29, 36], [30, 37], [13, 38], [14, 37], [34, 38]);
    // the cottage it grew up beside
    const cot = part().rect(3, 31, 9, 35, 'A').poly([[1, 31], [6, 26], [11, 31]], 'R').outline();
    cot.rect(5, 33, 6, 35, 'N').px('Y', [8, 32], [8, 33]).px('W', [5, 28], [4, 29]);
    const f = (y) => 21 + 5.5 * Math.sin((y - 4) / 5.2);
    const stalk = part();
    for (let y = 39; y >= 1; y -= 0.25) stalk.dab(f(y), y, 'G', y > 28 ? 5 : y > 14 ? 4.2 : 3.4);
    stalk.outline();
    stalk.edge('G', 'D', 'r', { against: 'K' });
    for (let y = 36; y > 6; y -= 5) stalk.px('D', [Math.round(f(y)) - 1, y], [Math.round(f(y)), y - 1], [Math.round(f(y)) + 1, y - 2]);
    const leaf = (cx, cy, deg) => {
      const l = part();
      rell(l, cx, cy, 5, 2.7, deg, 'G');
      l.outline();
      const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
      l.line(cx - 3.5 * co, cy - 3.5 * si, cx + 3.5 * co, cy + 3.5 * si, 'D');
      return l;
    };
    const pods = part();
    capsule(pods, 13, 26, 12, 30, 1, 'Y');
    capsule(pods, 29, 20, 30, 24, 1, 'Y');
    pods.outline().edge('Y', 'O', 'r', { against: 'K' });
    s.draw(leaf(24, 30, -17)).draw(leaf(12, 21, 17)).draw(leaf(32, 16, -17)).draw(leaf(19, 10, 17)).draw(pods).draw(stalk).draw(cot);
    s.px('G', [29, 27], [30, 26], [31, 25], [32, 25], [33, 26], [33, 27], [32, 28], [11, 16], [10, 15], [9, 14], [8, 14], [7, 15], [7, 16], [8, 17]);
    // the clouds it disappears into
    const sky = part();
    for (const [x, y, r] of [[3, 3, 5], [12, 1, 5.5], [23, 3, 6], [33, 1, 5.5], [40, 5, 4]]) sky.circ(x, y, r, 'W');
    sky.edge('W', 'S', 'b');
    return s.draw(sky);
  }],

  ['box of wonders', () => {
    const s = scene(S, S, 'V');
    s.circ(19.5, 14, 15.5, 'P');
    s.px('W', [2, 3], [37, 2], [1, 19], [38, 21], [36, 31], [3, 29]);
    const plinth = part().rect(3, 36, 36, 39, 'S').outline();
    plinth.rect(3, 36, 36, 36, 'W').rect(3, 39, 36, 39, 'V').px('V', [36, 37], [36, 38], [35, 38]);
    // the lid thrown back, velvet inside
    const lid = part().rect(8, 15, 31, 24, 'N').ell(19.5, 15, 12, 5, 'N').outline();
    lid.rect(10, 16, 29, 24, 'U').ell(19.5, 16, 10, 4, 'U').arc(19.5, 15, 11.5, 4.6, 185, 265, 'A');
    lid.px('Y', [9, 17], [9, 21], [30, 17], [30, 21], [19, 11], [20, 11]);
    // the box itself: dark wood bound in gold
    const box = part().rect(8, 26, 31, 34, 'N').outline();
    box.rect(8, 26, 31, 26, 'Y').rect(8, 27, 31, 27, 'O').rect(8, 33, 31, 33, 'Y').rect(8, 34, 31, 34, 'O');
    box.rect(11, 28, 11, 32, 'Y').rect(12, 28, 12, 32, 'O').rect(27, 28, 27, 32, 'Y').rect(28, 28, 28, 32, 'O');
    box.rect(14, 28, 16, 28, 'A').rect(23, 28, 25, 28, 'A').rect(8, 28, 9, 28, 'A').rect(13, 32, 26, 32, 'U').rect(29, 29, 31, 32, 'U').px('U', [10, 32], [9, 32], [8, 32]);
    box.rect(17, 27, 22, 32, 'K').rect(18, 27, 21, 30, 'Y').rect(18, 31, 21, 31, 'O').rect(19, 28, 20, 29, 'K').px('K', [19, 30], [20, 30]);
    // the light pouring out
    const glow = part().ell(19.5, 24, 10.5, 2.2, 'Y').ell(19.5, 24.5, 7, 1.2, 'W');
    // three wisps on their way out
    const wisps = part();
    taper(wisps, [9, 11], [12, 18], [16, 23], 'C');
    taper(wisps, [29, 13], [27, 19], [23, 23], 'M');
    taper(wisps, [20, 7], [21, 15], [19, 22], 'W');
    wisps.circ(8, 8, 3.5, 'C').circ(31, 10, 3.5, 'M').circ(20, 4, 3.5, 'W');
    wisps.px('K', [7, 8], [9, 8], [30, 10], [32, 10], [19, 4], [21, 4]);
    wisps.px('W', [6, 6], [7, 5], [29, 8], [30, 7]).px('M', [18, 5], [22, 5]).px('S', [22, 6], [21, 7], [23, 5], [23, 4]);
    s.draw(plinth).draw(lid).draw(glow).draw(box).draw(wisps);
    spark(s, 14, 6, 'Y');
    spark(s, 26, 5, 'W', 'W');
    spark(s, 3, 13, 'W', 'W');
    spark(s, 36, 16, 'Y');
    return s.px('Y', [13, 14], [26, 17], [2, 24], [37, 25]).px('W', [12, 19], [27, 12]);
  }],

  ['wishing well', () => {
    const s = scene(S, S, 'B');
    s.circ(35, 5, 3.4, 'Y').circ(36.6, 4, 3, 'B');
    s.px('W', [2, 3], [8, 7], [3, 13], [36, 13], [30, 2], [1, 24], [38, 21], [12, 2]);
    s.ell(19.5, 42, 32, 10, 'G').arc(19.5, 42, 32, 10, 200, 340, 'D');
    s.px('D', [3, 37], [4, 36], [5, 37], [34, 37], [35, 36], [36, 37]).px('W', [2, 38], [37, 38], [8, 38]).px('Y', [31, 38], [5, 39]);
    // the round stone wall
    const base = part().rect(7, 25, 32, 34, 'S').ell(19.5, 34, 13, 2.5, 'S').ell(19.5, 25, 13, 3, 'S').outline();
    base.ell(19.5, 25, 10.5, 1.8, 'K').arc(19.5, 25, 12.3, 2.6, 180, 275, 'W');
    base.where((x, y) => base.get(x, y) === 'S' && y >= 28 && ((y === 30 || y === 33) || ((y === 28 || y === 29) && x % 6 === 4) || ((y === 31 || y === 32) && x % 6 === 1) || (y >= 34 && x % 6 === 4)), 'V');
    base.edge('S', 'V', 'r', { against: 'K', depth: 2 }).px('W', [9, 28], [10, 28], [15, 31], [16, 31], [21, 28], [22, 28]);
    const posts = part().rect(9, 12, 11, 24, 'N').rect(28, 12, 30, 24, 'N').outline();
    posts.rect(9, 12, 9, 24, 'A').rect(28, 12, 28, 24, 'A');
    // windlass, rope and bucket
    const beam = part().rect(12, 16, 27, 17, 'A').outline();
    beam.rect(17, 15, 22, 18, 'A').rect(18, 15, 18, 18, 'N').rect(20, 15, 20, 18, 'N').rect(22, 15, 22, 18, 'N').rect(16, 15, 16, 18, 'K').rect(23, 15, 23, 18, 'K').rect(17, 14, 22, 14, 'K');
    const crank = part().rect(31, 16, 34, 16, 'N').rect(34, 16, 34, 20, 'N').outline();
    const bucket = part().rect(17, 21, 22, 25, 'N').outline();
    bucket.rect(17, 23, 22, 23, 'S').px('A', [17, 21], [17, 22]).px('K', [19, 19], [20, 19], [19, 20], [20, 20]);
    // the little tiled roof
    const roof = part().poly([[19.5, 1], [35, 12], [4, 12]], 'R').rect(5, 12, 34, 13, 'R').outline();
    roof.where((x, y) => roof.get(x, y) === 'R' && (y % 3 === 1 ? true : (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0), 'U');
    roof.rect(5, 13, 34, 13, 'U');
    s.draw(base).draw(posts).draw(beam).draw(crank).draw(bucket).draw(roof);
    spark(s, 3, 20, 'Y');
    spark(s, 36, 26, 'Y');
    spark(s, 5, 29, 'W', 'W');
    spark(s, 37, 17, 'W', 'W');
    return s.px('Y', [14, 20], [25, 21], [13, 22], [26, 19], [34, 30], [2, 31]);
  }],

  ['wooden horse', () => {
    const s = scene(S, S, 'C');
    s.circ(33, 4, 3.5, 'Y').cloud(24, 8, 9, 'W');
    // the city wall and its gate
    const wall = part().rect(0, 14, 39, 33, 'S');
    for (let x = 1; x < 40; x += 6) wall.rect(x, 11, x + 2, 13, 'S').rect(x, 11, x + 2, 11, 'W');
    wall.outline();
    for (const [x, y] of [[13, 17], [30, 19], [36, 24], [12, 27], [37, 30], [2, 15], [22, 30]]) wall.rect(x, y, x + 2, y, 'V');
    const gate = part().rect(3, 22, 9, 33, 'V').ell(6, 22, 3.5, 4, 'V').outline('W').outline();
    gate.px('Y', [5, 26], [6, 26], [5, 27]).rect(3, 33, 9, 33, 'K');
    const flags = part().poly([[21, 5], [25, 6.5], [21, 8]], 'R').poly([[39, 6], [35, 7.5], [39, 9]], 'R').outline();
    flags.rect(20, 4, 20, 10, 'K').rect(39, 5, 39, 10, 'K');
    s.draw(wall).draw(gate).draw(flags);
    s.band(34, 39, 'A').band(34, 34, 'N').px('N', [3, 37], [4, 37], [22, 38], [23, 38], [38, 36]);
    // the horse: mane and tail first, then the planked body
    const hair = part();
    capsule(hair, 16, 5, 21, 15, 1.8, 'O');
    capsule(hair, 35, 17, 38, 23, 1.2, 'O');
    hair.outline().px('K', [18, 7], [19, 9], [20, 11], [21, 13]);
    const horse = part().rrect(15, 15, 34, 25, 3, 'N').rect(16, 25, 19, 32, 'N').rect(30, 25, 33, 32, 'N').poly([[13, 2], [16, 5], [12, 6]], 'N');
    capsule(horse, 18, 17, 13, 8, 3, 'N');
    capsule(horse, 13, 7.5, 7, 11.5, 3, 'N');
    horse.outline();
    horse.edge('N', 'U', 'br', { against: 'K' }).rect(17, 16, 31, 16, 'A').px('A', [12, 5], [11, 6], [10, 7], [16, 26], [16, 27], [30, 26], [30, 27]);
    horse.rect(16, 19, 21, 19, 'K').rect(29, 19, 33, 19, 'K').rect(16, 22, 20, 22, 'K').rect(30, 22, 33, 22, 'K').px('K', [17, 29], [18, 29], [31, 29], [32, 29]);
    horse.rect(23, 18, 27, 22, 'K').rect(24, 19, 26, 21, 'N').px('Y', [23, 19], [23, 21]).px('A', [24, 19], [25, 19]);
    horse.px('K', [12, 8], [12, 9], [5, 11], [6, 13], [7, 14], [8, 14]).px('W', [12, 8]).line(9, 6, 10, 13, 'R').line(14, 12, 10, 13, 'R');
    const cart = part().rect(11, 33, 37, 34, 'A').outline();
    cart.rect(11, 34, 37, 34, 'N');
    const wheels = part().circ(16, 36, 2.6, 'N').circ(32, 36, 2.6, 'N').outline();
    wheels.px('Y', [16, 36], [32, 36]).px('A', [15, 34], [31, 34]);
    return s.draw(hair).draw(horse).draw(cart).draw(wheels);
  }],

  ['hut on chicken legs', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[3, 6], [37, 3]]) for (let k = 0; k < 4; k++) s.poly([[x, y + k * 7], [x - 5 - k, y + 9 + k * 7], [x + 5 + k, y + 9 + k * 7]], 'D');
    s.band(35, 39, 'D').px('G', [2, 37], [3, 36], [4, 37], [34, 37], [35, 36], [36, 37], [19, 38], [20, 37]);
    const smoke = part().circ(30, 2, 1.6, 'W').circ(33, 1, 2, 'W').circ(36.5, 2, 1.5, 'W');
    const chim = part().rect(25, 3, 28, 9, 'S').outline();
    chim.rect(25, 3, 28, 3, 'W').rect(28, 4, 28, 9, 'V');
    // legs: fluffy thighs, then one foot planted and one lifted
    const fluff = part().ell(14.5, 25.5, 3.2, 2.4, 'W').ell(24.5, 25.5, 3.2, 2.4, 'W').outline();
    fluff.edge('W', 'S', 'b', { against: 'K' });
    const legs = part();
    capsule(legs, 14.5, 27, 13, 31, 1, 'O');
    capsule(legs, 13, 31, 15, 35.5, 1, 'O');
    for (const [x, y] of [[10.5, 37.3], [15.5, 38], [19.5, 37.3]]) capsule(legs, 15, 36, x, y, 0.8, 'O');
    capsule(legs, 24.5, 27, 27, 30, 1, 'O');
    capsule(legs, 27, 30, 25, 33, 1, 'O');
    for (const [x, y] of [[21.5, 34.5], [24.5, 36], [28, 35.2]]) capsule(legs, 25, 33, x, y, 0.8, 'O');
    legs.outline();
    legs.px('Y', [14, 28], [13, 30], [14, 33], [25, 28], [26, 29], [26, 31]);
    // the hut itself
    const hut = part().rect(10, 15, 29, 23, 'N').outline();
    hut.rect(10, 15, 29, 15, 'A').rect(10, 18, 29, 18, 'K').rect(10, 21, 29, 21, 'K').px('A', [10, 16], [10, 19], [10, 22], [11, 19], [11, 22], [11, 16]);
    hut.rect(12, 16, 16, 20, 'K').rect(13, 17, 15, 19, 'Y').px('W', [13, 17]).rect(23, 16, 27, 20, 'K').rect(24, 17, 26, 19, 'Y').px('W', [24, 17]);
    hut.px('K', [14, 17], [14, 18], [14, 19], [13, 18], [15, 18], [25, 17], [25, 18], [25, 19], [24, 18], [26, 18]);
    hut.rect(17, 17, 22, 23, 'K').rect(18, 18, 21, 23, 'R').px('K', [18, 18], [21, 18]).px('Y', [20, 21]).px('K', [19, 19], [20, 19]);
    const roof = part().poly([[19.5, 1], [34, 13], [5, 13]], 'P').rect(5, 13, 34, 14, 'P').outline();
    roof.where((x, y) => roof.get(x, y) === 'P' && (y % 4 === 2 || (y % 4 !== 2 && (x + (Math.floor((y + 2) / 4) % 2) * 3) % 6 === 0 && y % 4 !== 1)), 'V');
    roof.rect(5, 14, 34, 14, 'V').px('M', [15, 7], [16, 7], [15, 8], [16, 8], [14, 8], [18, 4], [19, 3]);
    s.draw(smoke).draw(chim).draw(legs).draw(fluff).draw(hut).draw(roof);
    // toadstools
    const toad = part().rect(4, 33, 4, 35, 'W').ell(4, 32, 2.6, 1.6, 'R').rect(35, 34, 35, 36, 'W').ell(35, 33, 2.6, 1.6, 'R').outline();
    toad.px('W', [3, 31], [5, 32], [34, 32], [36, 33]);
    return s.draw(toad);
  }],

  ['wizard tower', () => {
    const s = scene(S, S, 'V');
    s.circ(6, 6, 4, 'Y').circ(7.8, 4.8, 3.6, 'V');
    s.px('W', [13, 3], [2, 15], [34, 2], [38, 11], [31, 14], [3, 22], [36, 20], [10, 12], [29, 4]);
    s.poly([[-1, 40], [-1, 25], [5, 18], [12, 27], [16, 24], [22, 40]], 'B').poly([[18, 40], [27, 23], [33, 16], [41, 26], [41, 40]], 'B');
    s.px('W', [5, 18], [4, 19], [5, 19], [6, 19], [33, 16], [32, 17], [33, 17], [34, 17], [33, 18]);
    s.ell(19.5, 43, 26, 11, 'D').arc(19.5, 43, 25, 10, 200, 300, 'G');
    s.px('G', [5, 37], [6, 36], [33, 37], [34, 36], [30, 38], [9, 38]).px('A', [19, 36], [20, 36], [20, 37], [21, 37], [21, 38], [22, 38], [22, 39], [23, 39], [19, 35], [20, 35]);
    // the side turret
    const tur = part().rect(25, 23, 29, 28, 'S').poly([[25, 29], [29, 29], [25, 32]], 'S').outline();
    tur.edge('S', 'B', 'r', { against: 'K' }).rect(27, 24, 27, 26, 'K').px('Y', [27, 25], [27, 26]);
    const turRoof = part().poly([[27, 17], [31, 22], [23, 22]], 'P').outline();
    turRoof.edge('P', 'V', 'r', { against: 'K' }).px('M', [26, 19], [25, 21]);
    // the tower and the room at the top
    const tower = part().rect(15, 19, 24, 35, 'S').rect(12, 11, 27, 18, 'S').rect(13, 19, 26, 19, 'S').rect(14, 20, 25, 20, 'S').outline();
    tower.edge('S', 'B', 'r', { against: 'K', depth: 2 }).edge('S', 'W', 'l', { against: 'K' });
    tower.px('B', [17, 22], [18, 22], [20, 27], [21, 27], [16, 30], [17, 30], [14, 14], [15, 14], [23, 16], [24, 16], [20, 23]);
    tower.rect(17, 12, 22, 18, 'K').rect(18, 13, 21, 17, 'Y').rect(19, 14, 20, 16, 'W').rect(18, 17, 21, 17, 'O').px('K', [18, 13], [21, 13]);
    tower.rect(18, 23, 21, 27, 'K').rect(19, 24, 20, 26, 'Y').px('O', [19, 26], [20, 26]);
    tower.rect(17, 30, 22, 35, 'K').rect(18, 31, 21, 35, 'N').px('K', [18, 31], [21, 31]).px('Y', [20, 33]).px('O', [16, 29], [23, 29]);
    const roof = part().poly([[19.5, 2], [29.5, 10], [9.5, 10]], 'P').rect(10, 10, 29, 10, 'P').outline();
    roof.edge('P', 'V', 'br', { against: 'K', depth: 2 }).line(18, 4, 13, 9, 'M').px('M', [19, 3]);
    s.draw(tur).draw(turRoof).draw(tower).draw(roof);
    s.px('Y', [19, 0], [20, 0]);
    spark(s, 33, 8, 'Y');
    spark(s, 36, 15, 'M', 'W');
    spark(s, 30, 11, 'M', 'W');
    return s.px('Y', [35, 5], [31, 6]).px('M', [34, 12], [37, 9]);
  }],

  ['sunken city', () => {
    const s = scene(S, S, 'D');
    s.poly([[8, 0], [14, 0], [3, 30], [-3, 30]], 'G').poly([[28, 0], [31, 0], [22, 26], [19, 26]], 'G');
    s.ell(19.5, 43, 32, 9, 'A').px('N', [3, 37], [4, 37], [34, 38], [35, 38], [12, 38], [26, 37], [20, 39], [37, 36]);
    // weed swaying at the edges
    for (const [x, d] of [[2, 1], [37, -1], [35, 1]]) for (let y = 36; y > 22 + (x % 3) * 3; y--) s.rect(x + Math.round(Math.sin(y / 2 + x) * 1.2 * d), y, x + 1 + Math.round(Math.sin(y / 2 + x) * 1.2 * d), y, 'G');
    // the dark inside of the temple, seen between the columns
    const inside = part().rect(13, 13, 32, 30, 'V');
    // steps
    const steps = part().rect(5, 31, 34, 32, 'S').rect(3, 33, 36, 34, 'S').outline();
    steps.rect(5, 31, 34, 31, 'W').rect(3, 33, 36, 33, 'W').px('V', [34, 32], [36, 34], [35, 34]);
    // columns: the first one broken off short
    const cols = part();
    for (const x of [15, 22, 29]) cols.rect(x, 15, x + 2, 30, 'W').rect(x - 1, 13, x + 3, 14, 'W').rect(x - 1, 30, x + 3, 30, 'W');
    cols.rect(8, 23, 10, 30, 'W').rect(7, 30, 11, 30, 'W').px('W', [8, 22], [10, 21], [10, 22]);
    cols.outline();
    for (const x of [8, 15, 22, 29]) cols.swap('W', 'S', (cx, cy) => cx === x + 2 && cy > 14 && cy < 30);
    cols.px('S', [16, 19], [16, 20], [23, 24], [23, 25], [30, 17], [30, 18], [9, 26], [9, 27]);
    // what is left of the roof
    const roof = part().rect(13, 10, 33, 12, 'S').poly([[14, 9], [21, 4], [24, 3], [33, 9]], 'S');
    roof.px('.', [13, 10], [14, 9], [15, 9]).outline();
    roof.rect(14, 10, 33, 10, 'W').rect(14, 12, 33, 12, 'V').poly([[19, 8], [23, 5], [29, 8]], 'V').px('W', [22, 4], [23, 4], [20, 6], [21, 5]);
    const drum = part().rrect(2, 33, 8, 36, 1, 'W').outline();
    drum.rect(2, 36, 8, 36, 'S').rect(8, 33, 8, 35, 'S').px('S', [4, 34], [6, 34]);
    // fish and bubbles
    const fish = part().rows(27, 15, ['.OO..O', 'OOOOOO', '.OO..O']).rows(3, 7, ['O..OO.', 'OOOOOO', 'O..OO.']).rows(31, 3, ['.OO..O', 'OOOOOO', '.OO..O']).outline();
    fish.px('K', [28, 16], [7, 8], [32, 4]).px('Y', [29, 16], [30, 16], [5, 8], [6, 8], [33, 4], [34, 4]);
    s.draw(inside).draw(steps).draw(cols).draw(roof).draw(drum).draw(fish);
    const coral = part().rows(29, 34, ['M.M.M', 'M.MMM', 'MMM.M', '.MMM.', '..M..']).outline();
    s.draw(coral);
    return s.px('C', [11, 14], [12, 11], [11, 8], [36, 12], [37, 9], [5, 18], [18, 1], [25, 22]).px('W', [12, 10], [37, 8], [11, 13]);
  }],

  ['three magical frogs', () => {
    const s = scene(S, S, 'V');
    s.circ(4, 4.5, 3.2, 'Y').circ(5.5, 3.6, 2.9, 'V');
    s.px('W', [12, 2], [38, 10], [26, 1], [22, 21], [16, 26], [1, 25], [24, 15], [9, 3], [29, 13]);
    s.band(34, 39, 'B');
    for (const [x, y, w] of [[22, 36, 3], [19, 38, 5], [1, 35, 1], [25, 35, 2], [12, 39, 4]]) s.rect(x, y, x + w, y, 'C');
    // a rock for the mermaid, a grassy bank for the zombie
    const rock = part().ell(9.5, 37.5, 10.5, 5.5, 'S').circ(17, 38, 2.8, 'S').outline();
    crescent(rock, 'S', 'V', 9.5, 37.5, 10, 5, 2);
    rock.px('W', [3, 35], [4, 34], [5, 34], [14, 36]).px('V', [8, 37], [9, 38], [15, 38]);
    const bank = part().ell(32, 41, 12, 8.5, 'D').outline();
    bank.px('G', [25, 37], [26, 36], [27, 37], [37, 37], [38, 36], [31, 38], [32, 37], [22, 39], [35, 39]);

    // Mermiggle: green, with a teal tail and a shell bow tie
    const mer = part().ell(8, 20, 6.5, 4.8, 'G').circ(4.5, 16, 2.7, 'G').circ(11.5, 16, 2.7, 'G').ell(8, 27.5, 3.8, 4.2, 'G');
    capsule(mer, 5, 26, 2.5, 29.5, 1.2, 'G');
    capsule(mer, 11, 26, 13.5, 28.5, 1.2, 'G');
    mer.outline();
    crescent(mer, 'G', 'D', 8, 20, 6.2, 4.5, 1.4);
    mer.edge('G', 'D', 'r', { against: 'K' });
    mer.rect(3, 15, 6, 17, 'W').rect(10, 15, 13, 17, 'W').rect(5, 15, 6, 16, 'K').rect(12, 15, 13, 16, 'K');
    mer.rect(5, 22, 11, 22, 'K').px('K', [4, 21], [12, 21]).px('M', [2, 20], [3, 20], [13, 20], [14, 20]);
    mer.rows(6, 24, ['MM.MM', 'MMYMM', 'MM.MM']).px('W', [6, 24], [10, 24]);
    const tail = part();
    capsule(tail, 8, 30.5, 13.5, 32.5, 2.4, 'C');
    capsule(tail, 13.5, 32.5, 16.5, 31, 1.7, 'C');
    capsule(tail, 16.5, 30.5, 19, 27.2, 1.4, 'C');
    capsule(tail, 17, 31.5, 20, 33.4, 1.4, 'C');
    tail.outline();
    tail.edge('C', 'B', 'b', { against: 'K' }).px('B', [9, 32], [12, 33], [15, 32], [19, 29], [19, 33]).px('W', [7, 30], [8, 29], [11, 31], [14, 31], [18, 27], [19, 32]);

    // Zombiggle: grey-green, button eye, tattered coat
    const legs = part().rect(28, 32, 29, 34, 'S').rect(33, 32, 34, 34, 'S').ell(28, 35, 2.2, 1.1, 'S').ell(34, 35, 2.2, 1.1, 'S').outline();
    const coat = part().poly([[28, 23], [35, 23], [37.5, 32], [25.5, 32]], 'N');
    coat.where((x, y) => coat.get(x, y) === 'N' && ((y === 32 && (x - 25) % 4 >= 2) || (y === 31 && (x - 25) % 4 === 3)), '.');
    coat.outline();
    coat.px('A', [29, 23], [30, 24], [31, 25], [34, 23], [33, 24], [32, 25]).rect(31, 26, 32, 30, 'K').rect(31, 26, 31, 30, 'N').px('Y', [33, 27], [33, 29]);
    coat.rect(27, 27, 29, 29, 'A').px('K', [27, 26], [29, 26], [26, 28], [28, 30]).px('K', [35, 29], [34, 30], [35, 31]);
    const arms = part();
    capsule(arms, 27, 25, 25.5, 28.5, 1.4, 'N');
    capsule(arms, 36, 25, 37.5, 28.5, 1.4, 'N');
    arms.circ(25.3, 30.2, 1.4, 'S').circ(37.7, 30.2, 1.4, 'S').outline();
    const zom = part().ell(31.5, 19, 6.5, 4.8, 'S').circ(28, 15, 2.7, 'S').circ(35, 15, 3.1, 'S').outline();
    crescent(zom, 'S', 'D', 31.5, 19, 6.2, 4.5, 1.4);
    zom.rect(27, 14, 29, 16, 'W').rect(27, 14, 28, 15, 'K');
    zom.circ(35, 15, 2.9, 'K').circ(35, 15, 2, 'A').px('K', [35, 14], [35, 16]);
    zom.rect(28, 21, 35, 21, 'K').px('K', [27, 20], [36, 20], [31, 15], [32, 16], [31, 17]).px('M', [33, 22], [34, 22]).px('G', [26, 18], [27, 18], [26, 19], [36, 18]);

    // Glitter: pastel tie-dye, little wings, star wand
    const hue = ['P', 'M', 'Y', 'C'];
    const dye = (l) => {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.g[y][x] === 'x') {
        l.g[y][x] = hue[Math.floor((y + Math.round(Math.sin(x * 1.1)) + 1) / 3) % 4];
      }
      return l;
    };
    const wings = part();
    rell(wings, 11.5, 8.5, 4.5, 2.3, 25, 'W');
    wings.mirror(19.5).outline();
    wings.line(9, 7.3, 14, 9.6, 'C').line(30, 7.3, 25, 9.6, 'C');
    const fairy = part().ell(19.5, 8, 5.5, 4, 'x').circ(16.5, 4.6, 2.4, 'x').circ(22.5, 4.6, 2.4, 'x').ell(19.5, 13.5, 3.2, 3.4, 'x');
    capsule(fairy, 22, 12.5, 25.5, 10.5, 1.1, 'x');
    capsule(fairy, 17, 12.5, 14, 13.5, 1.1, 'x');
    fairy.ell(17.5, 17.3, 1.4, 1.1, 'x').ell(21.5, 17.3, 1.4, 1.1, 'x').outline();
    dye(fairy);
    for (const c of hue) fairy.swap(c, 'P', (x, y) => y <= 7 && (Math.hypot(x - 16.5, y - 4.6) <= 2.4 || Math.hypot(x - 22.5, y - 4.6) <= 2.4));
    fairy.rect(16, 4, 17, 6, 'W').px('W', [15, 5], [18, 5]).rect(22, 4, 23, 6, 'W').px('W', [21, 5], [24, 5]).px('K', [17, 5], [17, 6], [22, 5], [22, 6]);
    fairy.px('K', [17, 9], [18, 10], [19, 10], [20, 10], [21, 10], [22, 9]);
    const wand = part().star(33.5, 4, 3, 'Y').outline();
    wand.px('W', [33, 3]);
    s.draw(rock).draw(bank).draw(mer).draw(tail).draw(legs).draw(coat).draw(arms).draw(zom).draw(wings).draw(fairy);
    s.line(26, 10, 31, 6, 'N').draw(wand);
    spark(s, 21, 24, 'Y');
    spark(s, 3, 11, 'Y');
    return s.px('Y', [25, 19], [14, 23], [19, 20], [38, 6]);
  }],
];
