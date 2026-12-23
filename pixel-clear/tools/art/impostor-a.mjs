// Tiggle Taggle?, part one: terrible disguises. 44 x 44.
// A villain's idea of "perfectly normal": innocent bath-time colours, and red eyes peeping out.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// The impostor's red eye, 3 x 3 with a shine, and a 2 x 2 one for small gaps.
const eye = (l, x, y) => l.rows(x, y, ['WRR', 'RKR', 'RRR']);
const eye2 = (l, x, y) => l.rows(x, y, ['WR', 'RR']);

// A webbed green frog foot, 7 wide and 3 high, with its top left at (x, y).
const foot = (x, y) => {
  const l = part().rows(x, y, ['..GGG..', '.GGGGG.', 'GGGGGGG']).outline();
  return l.px('D', [x + 5, y + 1], [x + 5, y + 2], [x + 6, y + 2]).px('K', [x + 2, y + 2], [x + 4, y + 2]);
};
const feet = (xl, xr, y) => part().draw(foot(xl, y)).draw(foot(xr, y));

// A toothed, tapering fern frond along a curve from a (the base) to c (the tip), pulled towards b.
const frond = (l, a, b, c, w, col) => {
  let len = 0, prev = a;
  for (let i = 0; i <= 140; i++) {
    const u = i / 140, v = 1 - u;
    const p = [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
    const tooth = Math.floor(len / 2) % 2 ? 1 : 0.35;
    l.dab(p[0], p[1], col, 2 * Math.max(0.5, w * Math.min(1, u * 5) * (1 - u * 0.8) * tooth));
  }
  return l;
};

export const pictures = [
  ['joke glasses', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3 });
    const body = part().ell(21.5, 46, 15, 9, 'G').outline();
    const f = part().ell(21.5, 27, 19.5, 10.5, 'G').circ(11.5, 16, 7.5, 'G').circ(31.5, 16, 7.5, 'G');
    f.edge('G', 'D', 'br', { depth: 2 }).outline();
    f.arc(21.5, 27.5, 13, 7, 18, 162, 'K').px('K', [8, 29], [35, 29]);
    const tie = part().rows(19, 38, ['.SSSS.', '.SSSS.', '..SS..', '.SSSS.', 'SSSSSS', 'SSSSSS']).outline();
    tie.px('W', [20, 38], [20, 41]);
    // the glasses: thick black frames, bushy stuck-on brows, and the nose hanging from the bridge
    const g = part().circ(11.5, 16.5, 7.4, 'K').circ(11.5, 16.5, 5.6, 'W').rect(18, 14, 21, 15, 'K').rect(1, 14, 4, 15, 'K');
    g.edge('W', 'C', 'br', { depth: 2 }).mirror(21.5);
    for (const cx of [13, 33]) g.circ(cx, 17, 2.5, 'R').rect(cx, 17, cx + 1, 18, 'K').px('W', [cx - 1, 16]);
    const brow = part().rows(3, 3, ['..N..N..N..N..N.', '.NNNNNNNNNNNNNNN', 'NNNNNNNNNNNNNNNN', 'NNNNNNNNNNNNNNN.', '.NNNNNNNNNNNNNN.', '..N..N..N..N....']).outline();
    brow.px('K', [6, 6], [7, 5], [11, 6], [12, 5], [16, 6], [17, 5]).mirror(21.5);
    const nose = part().ell(21.5, 24, 5.2, 8, 'M');
    nose.edge('M', 'R', 'br').outline().glint(19, 19);
    return s.draw(body).draw(f).draw(tie).draw(g).draw(nose).draw(brow);
  }],

  ['paper bag', () => {
    const s = scene(S, S, 'P').dots('V', 8, 8, { x0: 3, y0: 3, y1: 33 });
    s.checker(36, 43, 4, 'W', 'C').band(35, 35, 'V');
    const f = part().ell(21.5, 32.5, 8.5, 8, 'G');
    capsule(f, 13.5, 29, 8.5, 32, 1.7, 'G'); f.circ(7, 33, 2.2, 'G');
    capsule(f, 29.5, 29, 34.5, 32, 1.7, 'G'); f.circ(36, 33, 2.2, 'G');
    f.edge('G', 'D', 'br').outline();
    const tie = part().rows(19, 27, ['.SSSS.', '..SS..', '..SS..', '.SSSS.', '.SSSS.', 'SSSSSS', 'SSSSSS', '.SSSS.', '..SS..']).outline();
    tie.px('W', [20, 30], [20, 31]);
    const b = part().poly([[10, 2], [33, 2], [35, 24], [8, 24]], 'A');
    for (let x = 8; x <= 35; x++) b.rect(x, 24, x, 24 + [0, 1, 2, 1][(x - 8) % 4], 'A');
    b.edge('A', 'N', 'r', { depth: 2 }).outline();
    b.line(13, 5, 30, 5, 'N').line(10, 2, 13, 5, 'N').line(33, 2, 30, 5, 'N').line(13, 6, 12, 23, 'N').line(21, 6, 21, 9, 'N').line(23, 21, 26, 24, 'N').line(16, 22, 18, 24, 'N');
    b.px('W', [14, 3], [15, 3], [16, 3], [10, 7], [10, 8], [10, 9], [15, 7], [16, 7]);
    // two ragged eye holes, and a smile drawn on in crayon
    b.ell(15.5, 12.5, 3.3, 3.8, 'K').ell(27.5, 12.5, 3.3, 3.8, 'K').px('K', [12, 10], [19, 15], [24, 10], [31, 15]);
    eye(b, 15, 11); eye(b, 27, 11);
    b.arc(21.5, 15, 7, 6, 35, 145, 'P').arc(21.5, 15, 7, 7, 40, 140, 'P');
    b.circ(11.5, 18.5, 1.5, 'M').circ(31.5, 18.5, 1.5, 'M');
    return s.draw(f).draw(feet(13, 24, 39)).draw(tie).draw(b);
  }],

  ['bedsheet ghost', () => {
    const s = scene(S, S, 'V');
    s.band(36, 43, 'P').rect(0, 40, 17, 40, 'V').rect(26, 39, 43, 39, 'V');
    s.twinkle(5, 5, 'Y').twinkle(27, 3, 'Y').px('Y', [13, 2], [2, 26], [41, 27], [18, 7], [2, 12]);
    const moon = part().circ(38, 6, 4.2, 'Y');
    moon.where((x, y) => (x - 36.2) ** 2 + (y - 4.6) ** 2 <= 13, '.');
    const g = part().circ(21.5, 14.5, 10.5, 'W').poly([[11, 15], [32, 15], [36, 31], [7, 31]], 'W');
    capsule(g, 11, 22, 5.5, 15.5, 3.3, 'W');
    capsule(g, 32, 22, 37.5, 15.5, 3.3, 'W');
    for (let k = 0; k < 5; k++) g.circ(9.1 + k * 6.2, 31.5, 3.7, 'W');
    g.edge('W', 'S', 'br', { depth: 2 });
    g.where((x, y) => g.get(x, y) === 'W' && (y === 27 || y === 28), 'C');
    g.outline();
    g.curve([10, 21], [12, 24], [12, 28], 'S').curve([33, 21], [31, 23], [32, 26], 'S').px('S', [18, 33], [18, 34], [24, 33], [24, 34]);
    g.ell(17, 14, 2.6, 3.4, 'K').ell(26, 14, 2.6, 3.4, 'K').ell(21.5, 21.5, 2.2, 2.6, 'K');
    eye(g, 16, 13); eye(g, 25, 13);
    g.rect(26, 21, 30, 25, 'M').px('K', [26, 20], [28, 20], [30, 20], [25, 22], [25, 24], [31, 22], [31, 24], [26, 26], [28, 26], [30, 26]);
    return s.draw(moon).draw(feet(13, 24, 37)).draw(g);
  }],

  ['mascot head', () => {
    const s = scene(S, S, 'W').dots('C', 6, 6, { x0: 2, y0: 2, y1: 32 });
    s.rect(0, 35, 43, 38, 'A').rect(0, 34, 43, 34, 'K').rect(0, 39, 43, 39, 'K').rect(0, 38, 43, 38, 'N');
    s.poly([[5, 40], [10, 40], [5, 43]], 'N').poly([[33, 40], [38, 40], [38, 43]], 'N');
    const ears = part().circ(9.5, 8, 5, 'N').circ(33.5, 8, 5, 'N');
    ears.edge('N', 'U', 'br').outline().circ(9.5, 8, 2.6, 'M').circ(33.5, 8, 2.6, 'M');
    const h = part().ell(21.5, 20, 15.5, 13.5, 'N');
    h.where((x, y) => y > 33, '.').edge('N', 'U', 'br', { depth: 2 }).outline();
    h.ell(21.5, 25.5, 8, 6.5, 'A').ell(10.5, 24, 2.2, 1.5, 'M').ell(32.5, 24, 2.2, 1.5, 'M');
    h.ell(21.5, 21, 2.6, 1.7, 'K').px('W', [20, 20]);
    // the big grin, and who is looking out of it
    h.where((x, y) => y >= 25 && ((x - 21.5) / 6.3) ** 2 + ((y - 25) / 4.8) ** 2 <= 1, 'K').px('K', [14, 24], [29, 24]);
    eye2(h, 18, 26); eye2(h, 23, 26);
    for (const cx of [15, 28]) h.ell(cx, 14.5, 3.9, 4.7, 'K').ell(cx, 14.5, 2.9, 3.7, 'W').rect(cx, 14, cx + 1, 16, 'K').px('W', [cx, 14]);
    h.px('K', [12, 8], [13, 7], [14, 7], [15, 7], [29, 7], [30, 7], [31, 7], [32, 8]);
    const hat = part().poly([[18, 7], [21.5, 1], [25, 7]], 'P');
    hat.where((x, y) => hat.get(x, y) === 'P' && (x + y) % 4 === 0, 'Y').outline().rect(21, 0, 22, 1, 'Y');
    return s.draw(ears).draw(h).draw(hat);
  }],

  ['potted fern', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 33 });
    s.band(37, 43, 'A').band(37, 37, 'N');
    const base = [21.5, 27], bl = [16.5, 27], br = [26.5, 27];
    const back = part();
    frond(back, base, [21, 12], [22, 2], 3.2, 'G');
    frond(back, bl, [15, 9], [8, 3], 3.2, 'G');
    frond(back, br, [28, 9], [35, 3], 3.2, 'G');
    back.outline();
    // something is in there
    const gap = part().ell(21.5, 21.5, 6.5, 4, 'K');
    eye(gap, 17, 20); eye(gap, 24, 20);
    const front = part();
    frond(front, bl, [8, 11], [2, 15], 3.2, 'G');
    frond(front, br, [35, 11], [41, 15], 3.2, 'G');
    frond(front, bl, [9, 19], [3, 29], 3, 'G');
    frond(front, br, [34, 19], [40, 29], 3, 'G');
    front.outline();
    front.curve(bl, [8, 11], [3, 15], 'Y').curve(br, [35, 11], [40, 15], 'Y').curve(bl, [9, 19], [4, 28], 'Y').curve(br, [34, 19], [39, 28], 'Y');
    const saucer = part().ell(21.5, 40.5, 9.5, 1.6, 'O').outline();
    saucer.shade('O', 'N');
    const pot = part().poly([[14, 30], [29, 30], [27, 40], [16, 40]], 'O').rrect(12, 27, 31, 29, 1, 'O');
    pot.edge('O', 'N', 'br', { depth: 2 }).rect(14, 30, 29, 30, 'N');
    pot.where((x, y) => pot.get(x, y) === 'O' && y >= 33 && y <= 35, 'P').where((x, y) => pot.get(x, y) === 'N' && y >= 33 && y <= 35, 'V');
    pot.outline().px('A', [14, 28], [15, 28], [16, 32], [16, 36], [17, 37], [17, 38]);
    return s.draw(back).draw(gap).draw(front).draw(saucer).draw(pot);
  }],

  ['duck costume', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 9, 11, 'W').cloud(38, 13, 9, 'W');
    s.band(27, 36, 'B');
    for (const [x, y, w] of [[1, 29, 5], [35, 30, 6], [4, 33, 4], [37, 34, 5], [0, 35, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    s.band(37, 43, 'G').band(37, 37, 'D').px('D', [3, 40], [4, 39], [5, 40], [38, 41], [39, 40], [40, 41], [8, 42], [34, 39]);
    // bulrushes at the water's edge
    for (const [x, y0] of [[2, 16], [5, 21], [41, 19]]) s.rect(x, y0, x, 36, 'D').rect(x - 1 + (x > 20 ? 1 : 0), y0 - 5, x + (x > 20 ? 1 : 0), y0 - 1, 'N');
    const flip = (x) => part().rows(x, 40, ['..OOOO..', '.OOOOOO.', 'OOOOOOOO']).outline().px('K', [x + 2, 42], [x + 5, 42]).px('N', [x + 6, 41], [x + 7, 42]);
    const tail = part().poly([[30, 31], [37, 26], [36, 34]], 'Y').outline();
    tail.px('O', [35, 31], [35, 32], [36, 30], [36, 31]);
    const body = part().ell(21.5, 29.5, 11, 10, 'Y');
    body.edge('Y', 'O', 'br', { depth: 2 }).outline();
    body.ell(21.5, 31, 6.5, 6.5, 'W').px('O', [16, 31], [17, 32], [18, 31], [25, 31], [26, 32], [27, 31], [20, 34], [21, 35], [22, 34]);
    const wing = (cx, deg) => { const w = rell(part(), cx, 28, 3.1, 6.5, deg, 'Y'); w.edge('Y', 'O', 'br').outline(); return w; };
    const wl = wing(9, 18).px('O', [8, 30], [9, 31], [7, 27]), wr = wing(34, -18).px('O', [34, 30], [33, 31]);
    const tie = part().rows(19, 22, ['.SSSS.', '..SS..', '..SS..', '.SSSS.', '.SSSS.', 'SSSSSS', '.SSSS.', '..SS..']).outline();
    tie.px('W', [20, 25], [20, 26]);
    const hood = part().circ(21.5, 12.5, 9.5, 'Y').rows(19, 1, ['.Y.Y.Y', 'YYYYYY']);
    hood.edge('Y', 'O', 'br', { depth: 2 }).outline();
    hood.rows(15, 5, ['WK', 'KK']).rows(27, 5, ['WK', 'KK']).glint(14, 9);
    // the face hole, and the beak on its elastic
    hood.circ(21.5, 14.5, 5.8, 'K').circ(21.5, 14.5, 4.8, 'G').rect(12, 17, 16, 17, 'K').rect(27, 17, 31, 17, 'K');
    eye(hood, 17, 11); eye(hood, 24, 11);
    const beak = part().ell(21.5, 17, 4.6, 2.4, 'O').outline();
    beak.rect(17, 17, 26, 17, 'K').px('Y', [19, 15], [20, 15], [21, 15]).px('N', [23, 19], [24, 18], [25, 18]);
    return s.draw(flip(12)).draw(flip(24)).draw(tail).draw(body).draw(wl).draw(wr).draw(tie).draw(hood).draw(beak);
  }],

  ['garden statue', () => {
    const s = scene(S, S, 'D');
    s.band(0, 7, 'C');
    for (let x = 0; x < S; x += 5) s.circ(x + 2, 9, 3.3, 'D');
    s.dots('G', 7, 6, { x0: 2, y0: 13, y1: 33 });
    s.cloud(34, 4, 8, 'W');
    s.band(36, 43, 'G').px('D', [3, 39], [4, 38], [5, 39], [37, 41], [38, 40], [39, 41], [8, 42], [35, 38]);
    for (const [x, y, c] of [[3, 33, 'M'], [7, 34, 'R'], [38, 33, 'R'], [41, 34, 'M'], [35, 34, 'M']]) s.rect(x, y, x + 1, y + 1, c).px('Y', [x, y]).px('G', [x, y + 2], [x, y + 3]);
    const pl = part().rect(12, 31, 31, 33, 'W').rect(14, 34, 29, 39, 'W').rect(11, 40, 32, 42, 'W');
    pl.edge('W', 'S', 'br', { depth: 2 }).outline();
    pl.rect(17, 36, 26, 36, 'S').rect(17, 36, 17, 38, 'S').px('K', [27, 35], [26, 36], [26, 37]);
    pl.line(12, 42, 15, 35, 'D').rect(11, 39, 12, 40, 'G').rect(15, 37, 16, 38, 'G').rect(12, 35, 13, 36, 'G').rect(15, 41, 16, 42, 'G');
    const st = part().ell(21.5, 23, 6.5, 7.5, 'S').ell(21.5, 11.5, 8.5, 5.5, 'S').circ(16.5, 6.5, 3.3, 'S').circ(26.5, 6.5, 3.3, 'S');
    capsule(st, 15.5, 19, 7.5, 11, 1.6, 'S'); st.circ(7, 9.5, 2.2, 'S');
    capsule(st, 27.5, 19.5, 32.5, 23, 1.6, 'S'); capsule(st, 32.5, 23, 28, 26.5, 1.6, 'S');
    st.rows(13, 28, ['..SSS..', '.SSSSS.', 'SSSSSSS']).rows(24, 28, ['..SSS..', '.SSSSS.', 'SSSSSSS']);
    st.edge('S', 'V', 'br').outline().edge('S', 'W', 'tl', { against: 'K' }).swap('W', 'S', (x, y) => x >= 26 && y >= 17);
    // one eye shut, one not quite
    st.px('K', [15, 6], [16, 7], [17, 7], [18, 6], [18, 14], [19, 14], [20, 14], [21, 14], [22, 14], [23, 14], [24, 14], [15, 30], [17, 30], [26, 30], [28, 30]);
    eye(st, 25, 5);
    st.rows(20, 18, ['VVVV', '.VV.', '.VV.', 'VVVV', '.VV.']);
    const bird = part().rows(4, 3, ['..BBB.', 'YBKBB.', '.BWWBB', '..WWBB']).outline();
    return s.draw(pl).draw(st).draw(bird);
  }],

  ['penguin costume', () => {
    const s = scene(S, S, 'C');
    s.band(26, 29, 'B').band(30, 43, 'W');
    s.poly([[30, 26], [34, 16], [37, 21], [40, 18], [43, 24], [43, 26]], 'W').line(34, 17, 35, 25, 'S').line(40, 19, 41, 25, 'S');
    s.poly([[0, 26], [0, 21], [3, 19], [7, 26]], 'W').line(3, 20, 4, 25, 'S');
    s.px('W', [4, 4], [10, 9], [2, 13], [36, 5], [41, 10], [31, 9], [8, 15]).rect(1, 28, 5, 28, 'C').rect(36, 28, 41, 28, 'C');
    s.ell(21.5, 41, 14, 1.8, 'S');
    const flip = (x) => part().rows(x, 39, ['..OOOO..', '.OOOOOO.', 'OOOOOOOO']).outline().px('K', [x + 2, 41], [x + 5, 41]);
    const p = part().ell(21.5, 25, 12, 14, 'V').circ(21.5, 11, 8.5, 'V');
    capsule(p, 10, 20, 5.5, 30, 2.6, 'V');
    capsule(p, 33, 20, 37.5, 30, 2.6, 'V');
    p.outline().edge('V', 'B', 'tl', { against: 'K' });
    p.ell(21.5, 27, 8, 10.5, 'W').edge('W', 'S', 'br', { depth: 2 });
    p.circ(17.5, 10.5, 3, 'W').circ(25.5, 10.5, 3, 'W').rect(18, 10, 19, 11, 'K').rect(24, 11, 25, 12, 'K');
    // the zip is half undone, and someone is looking out
    p.poly([[15, 18], [28, 18], [21.5, 30]], 'K');
    p.where((x, y) => p.get(x, y) === 'K' && y >= 18 && ((x - 21.5) / 4.4) ** 2 + ((y - 22.5) / 3.6) ** 2 <= 1, 'G');
    eye2(p, 19, 20); eye2(p, 23, 20);
    p.px('K', [20, 24], [21, 25], [22, 25], [23, 24]);
    p.poly([[14, 18], [11, 21], [15, 25]], 'P').poly([[29, 18], [32, 21], [28, 25]], 'P');
    p.line(14, 18, 21, 30, 'Y').line(29, 18, 22, 30, 'Y');
    for (let y = 33; y <= 37; y++) p.px(y % 2 ? 'Y' : 'O', [21, y]).px(y % 2 ? 'O' : 'Y', [22, y]);
    p.rect(20, 30, 23, 32, 'K').rect(21, 30, 22, 31, 'S');
    const beak = part().ell(21.5, 15, 3.6, 1.7, 'O').outline();
    beak.px('Y', [19, 14], [20, 14]);
    return s.draw(p).draw(flip(12)).draw(flip(24)).draw(beak);
  }],

  ['lampshade', () => {
    const s = scene(S, S, 'B').dots('V', 8, 8, { x0: 3, y0: 3, y1: 31 });
    s.circ(11.5, 11, 10.5, 'C');
    s.band(34, 36, 'W').band(36, 36, 'S').band(37, 43, 'N').rect(0, 40, 14, 40, 'K').rect(22, 41, 43, 41, 'K');
    // the real lamp, switched on
    const lamp = part().rect(11, 15, 11, 38, 'S').rect(12, 15, 12, 38, 'V').ell(11.5, 39.5, 5.5, 1.7, 'S');
    lamp.poly([[7, 3], [16, 3], [19, 14], [4, 14]], 'Y').edge('Y', 'O', 'r', { depth: 2 }).outline();
    lamp.line(9, 5, 7, 13, 'O').line(14, 5, 16, 13, 'O').rect(5, 14, 18, 14, 'W').line(8, 5, 7, 9, 'W').line(16, 16, 16, 20, 'K').rect(16, 21, 16, 22, 'O').px('V', [15, 40], [16, 40], [14, 41]);
    // the other lamp
    const f = part().rrect(26, 14, 37, 38, 5, 'G');
    capsule(f, 23.5, 23, 23.5, 34, 1.3, 'G'); f.circ(23.5, 35, 1.7, 'G');
    capsule(f, 39.5, 23, 39.5, 34, 1.3, 'G'); f.circ(39.5, 35, 1.7, 'G');
    f.edge('G', 'D', 'br').outline();
    f.rect(26, 16, 37, 16, 'D');
    eye(f, 27, 17); eye(f, 34, 17);
    f.px('K', [29, 22], [30, 23], [31, 23], [32, 23], [33, 23], [34, 22]);
    const tie = part().rows(29, 26, ['.SSSS.', '..SS..', '..SS..', '.SSSS.', '.SSSS.', 'SSSSSS', '.SSSS.', '..SS..']).outline();
    tie.px('W', [30, 29], [30, 30]);
    const sh = part().poly([[27, 4], [36, 4], [39, 14], [24, 14]], 'Y');
    sh.edge('Y', 'O', 'r', { depth: 2 }).outline();
    sh.line(29, 5, 27, 13, 'P').line(31, 5, 31, 13, 'P').line(34, 5, 36, 13, 'P').rect(28, 4, 35, 4, 'P').line(24, 15, 24, 18, 'K').rect(24, 19, 24, 20, 'P');
    return s.draw(lamp).draw(f).draw(feet(24, 33, 39)).draw(tie).draw(sh);
  }],

  ['sheep costume', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 7, 11, 'W').cloud(37, 5, 9, 'W');
    s.where((x, y) => y >= 11 + Math.round(((x - 21.5) / 21.5) ** 2 * 4), 'G');
    for (const x of [1, 9, 33, 41]) s.rect(x, 10, x + 1, 17, 'N');
    s.rect(0, 12, 11, 12, 'N').rect(0, 15, 11, 15, 'N').rect(32, 12, 43, 12, 'N').rect(32, 15, 43, 15, 'N');
    s.px('D', [3, 39], [4, 38], [5, 39], [37, 41], [38, 40], [39, 41], [3, 24], [4, 23], [5, 24], [39, 26], [40, 25], [41, 26]);
    for (const [x, y] of [[4, 32], [40, 34], [8, 41], [36, 21], [2, 20]]) s.twinkle(x, y, 'P').px('Y', [x, y]);
    const legs = part();
    for (const x of [10, 16, 25, 31]) legs.rect(x, 33, x + 2, 39, 'V').rect(x, 40, x + 2, 40, 'K');
    legs.outline();
    const w = part().ell(21.5, 26, 13, 8, 'W');
    for (let a = 0; a < 360; a += 30) w.circ(21.5 + 13.5 * Math.cos((a * Math.PI) / 180), 26 + 8 * Math.sin((a * Math.PI) / 180), 4, 'W');
    w.edge('W', 'S', 'br', { depth: 2 }).outline();
    for (const [x, y] of [[9, 24], [30, 21], [13, 31], [27, 31], [33, 27], [7, 29], [14, 19], [28, 25]]) w.px('S', [x, y], [x + 1, y - 1], [x + 2, y]);
    // the zip, done right up
    for (let y = 22; y <= 35; y++) w.px(y % 2 ? 'Y' : 'K', [21, y]).px(y % 2 ? 'K' : 'Y', [22, y]);
    const hd = part().ell(21.5, 13.5, 5.5, 6.5, 'V');
    rell(hd, 13.5, 11.5, 3.2, 1.7, -20, 'V');
    rell(hd, 29.5, 11.5, 3.2, 1.7, 20, 'V');
    hd.outline().edge('V', 'B', 'tl', { against: 'K' });
    eye(hd, 17, 11); eye(hd, 24, 11);
    hd.rows(20, 16, ['MMMM', '.MM.']).px('M', [12, 11], [13, 11], [30, 11], [31, 11]);
    hd.rect(20, 20, 23, 23, 'K').rect(21, 21, 22, 22, 'S');
    const cap = part().circ(18.5, 6.5, 3, 'W').circ(24.5, 6.5, 3, 'W').circ(21.5, 4.5, 3.2, 'W');
    cap.edge('W', 'S', 'br').outline();
    return s.draw(legs).draw(w).draw(hd).draw(cap);
  }],

  ['pantomime horse', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => y < 35 && Math.floor(x / 4) % 2 === 0, 'M');
    s.band(35, 43, 'Y').band(35, 35, 'O').px('O', [3, 39], [22, 42], [41, 38], [13, 42], [31, 43], [38, 42]);
    const tail = part().curve([39, 18], [44, 21], [41, 31], 'Y', 3).outline();
    tail.px('O', [42, 24], [42, 26], [41, 29]);
    const legs = part();
    for (const x of [9, 16, 27, 34]) legs.rect(x, 26, x + 3, 37, 'O').rect(x + 3, 26, x + 3, 37, 'N');
    legs.outline().px('N', [9, 31], [10, 31], [16, 32], [17, 32], [27, 31], [28, 31], [34, 32], [35, 32]);
    const h = part().ell(15.5, 21, 8, 7.5, 'O').ell(31, 21, 8.5, 7.5, 'O').rect(15, 17, 31, 28, 'O');
    capsule(h, 12, 17, 8.5, 9, 3.4, 'O');
    capsule(h, 9, 7, 4, 12, 3.3, 'O');
    h.poly([[7, 5], [8.5, 1], [10.5, 5]], 'O');
    h.edge('O', 'N', 'br', { depth: 2 });
    h.where((x, y) => h.get(x, y) !== null && Math.hypot(x - 3.5, y - 12.5) <= 3.4, 'A');
    // the saddle cloth sags where the two halves meet
    h.where((x, y) => h.get(x, y) !== null && x >= 18 && x <= 29 && y <= 23, 'P').where((x, y) => h.get(x, y) === 'P' && (y === 23 || x === 18 || x === 29), 'Y');
    h.outline();
    h.px('R', [21, 19], [26, 19], [21, 21], [26, 21], [23, 20], [24, 20]);
    h.circ(9.5, 6.5, 2.2, 'W').rect(9, 6, 10, 7, 'K').px('K', [2, 11], [2, 15], [3, 15], [4, 15], [5, 14]);
    h.line(4, 8, 8, 12, 'R');
    h.rect(32, 17, 36, 21, 'A').px('K', [32, 16], [34, 16], [36, 16], [31, 18], [31, 20], [37, 18], [37, 20], [32, 22], [34, 22], [36, 22]);
    h.px('K', [24, 25], [24, 27]);
    // the window the front half looks out of
    h.rrect(9, 16, 14, 19, 1, 'K').px('R', [10, 17], [10, 18], [13, 17], [13, 18]);
    const mane = part();
    for (const [x, y] of [[12.5, 4.5], [13.5, 7.5], [14, 10.5], [14.5, 13.5]]) mane.circ(x, y, 1.8, 'Y');
    mane.outline().px('O', [14, 5], [15, 8], [15, 11], [16, 14]);
    const ft = part();
    for (const x of [6, 13, 24, 31]) ft.draw(foot(x, 38));
    return s.draw(tail).draw(legs).draw(h).draw(mane).draw(ft);
  }],

  ['trench coat', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 10, 11, 'W').cloud(37, 30, 9, 'W');
    s.band(38, 43, 'S').band(38, 38, 'V').rect(5, 39, 5, 43, 'V').rect(21, 39, 21, 43, 'V').rect(37, 39, 37, 43, 'V');
    const hands = part().circ(6.5, 36, 2.3, 'G').circ(38.5, 9, 2.4, 'G').px('G', [36, 6], [38, 5], [40, 6]);
    hands.outline().px('D', [8, 37], [40, 10]);
    const coat = part().poly([[13, 19], [30, 19], [33, 37], [10, 37]], 'A').rrect(11, 18, 32, 23, 3, 'A');
    capsule(coat, 12.5, 21, 7, 32.5, 2.7, 'A');
    capsule(coat, 30.5, 21, 37.5, 12.5, 2.7, 'A');
    coat.edge('A', 'N', 'br', { depth: 2 }).outline().line(13, 24, 12, 30, 'K');
    coat.where((x, y) => 'AN'.includes(coat.get(x, y) || '-') && y >= 27 && y <= 28 && x >= 12 && x <= 31, 'N');
    coat.rows(20, 26, ['YYYY', 'YKKY', 'YKKY', 'YYYY']);
    // the lapels, with the famous grey tie between them
    coat.poly([[17, 18], [26, 18], [21.5, 24]], 'G').line(16, 18, 21, 24, 'K').line(27, 18, 22, 24, 'K');
    coat.rect(20, 18, 23, 19, 'S').rect(21, 20, 22, 22, 'S');
    coat.rect(16, 24, 17, 25, 'Y').rect(26, 24, 27, 25, 'Y').line(12, 31, 15, 31, 'K').line(28, 31, 31, 31, 'K');
    // the frog in the middle peeps out between the flaps
    coat.ell(21.5, 32.5, 4.6, 3.2, 'K').line(21, 36, 21, 37, 'K');
    eye2(coat, 19, 32); eye2(coat, 23, 32);
    const head = part().ell(21.5, 13, 7.5, 5.5, 'G');
    head.edge('G', 'D', 'br').outline();
    eye(head, 17, 10); eye(head, 24, 10);
    head.px('K', [19, 14], [20, 15], [21, 15], [22, 15], [23, 15], [24, 14]);
    const hat = part().rrect(16, 1, 27, 5, 2, 'N').ell(21.5, 6.5, 10, 1.4, 'N').rect(16, 4, 27, 5, 'P').outline();
    hat.px('A', [17, 2], [18, 2], [17, 3]);
    return s.draw(feet(13, 24, 39)).draw(hands).draw(coat).draw(head).draw(hat);
  }],

  ['stage curtain', () => {
    const s = scene(S, S, 'R');
    const fold = (x) => 'UMRRRU'[(x < 22 ? x : 43 - x) % 6];
    s.where((x, y) => fold(x) !== 'R' && y <= 35, 'U').where((x, y) => fold(x) === 'M' && y <= 35, 'M');
    s.where((x, y) => y === 32 || y === 33, 'Y').where((x, y) => (y === 32 || y === 33) && fold(x) === 'U', 'O');
    s.rect(21, 8, 22, 35, 'U');
    s.band(36, 37, 'K').band(38, 43, 'A').band(42, 43, 'N');
    for (const x of [6, 15, 28, 37]) s.rect(x, 38, x, 41, 'N');
    for (const x of [3, 20, 37]) s.rows(x, 41, ['.WW.', 'WYYW', 'KKKK']);
    // the gap in the middle
    s.ell(21.5, 17, 4.2, 6.6, 'K').ell(21.5, 18, 3.2, 4.2, 'G').px('D', [24, 19], [24, 20], [23, 21], [22, 21]);
    eye2(s, 19, 15); eye2(s, 23, 15);
    s.px('K', [20, 19], [21, 20], [22, 20], [23, 19]);
    const hands = part().rows(26, 22, ['GG', 'GG']).rows(15, 22, ['GG', 'GG']).outline();
    const val = part();
    for (let k = 0; k < 4; k++) val.ell(5 + k * 11, 1.5, 6, 6, 'Y').ell(5 + k * 11, 1.5, 6, 5, 'P');
    val.edge('P', 'V', 'b', { against: 'Y' }).outline();
    const cord = part().rect(2, 8, 2, 24, 'Y').rect(1, 25, 3, 30, 'Y').rect(41, 8, 41, 24, 'Y').rect(40, 25, 42, 30, 'Y').outline();
    cord.px('O', [3, 26], [3, 27], [3, 28], [3, 29], [3, 30], [42, 26], [42, 27], [42, 28], [42, 29], [42, 30], [1, 30], [40, 30]);
    return s.draw(cord).draw(hands).draw(val).draw(feet(14, 23, 36));
  }],

  ['stick-on beards', () => {
    const s = scene(S, S, 'C').checker(0, 43, 4, 'C', 'W');
    const t = part().rrect(3, 4, 40, 40, 2, 'A');
    t.edge('A', 'N', 'br').outline();
    t.rect(5, 6, 38, 38, 'P').rect(15, 6, 16, 16, 'A').rect(27, 6, 28, 16, 'A').rect(5, 17, 38, 18, 'A').rect(21, 19, 22, 38, 'A');
    t.edge('P', 'V', 'tl');
    t.px('Y', [3, 5], [4, 4], [39, 4], [40, 5], [3, 39], [4, 40], [39, 40], [40, 39]).rect(20, 39, 23, 40, 'Y');
    // two pairs of eyebrows
    t.rows(6, 8, ['.KK..KK.', 'KKK..KKK', 'KK....KK']).rows(6, 13, ['.NN..NN.', 'NNN..NNN']);
    const nose = part().rows(19, 8, ['..MM..', '..MM..', '.MMMM.', '.MMMM.', 'MMMMMM', 'MMMMMM', 'MMMMMM']);
    nose.edge('M', 'R', 'r').outline().px('K', [20, 14], [23, 14]).px('W', [21, 9], [20, 11]);
    const ball = part().circ(33.5, 11, 3.2, 'R');
    ball.edge('R', 'U', 'br').outline().glint(32, 9);
    const brown = part().rows(7, 22, ['NN........NN', 'NNN......NNN', 'NNNN....NNNN', 'NNNNNNNNNNNN', 'NNN......NNN', 'NNNN....NNNN', 'NNNNNNNNNNNN', 'NNNNNNNNNNNN', '.NNNNNNNNNN.', '.NNNNNNNNNN.', '..NNNNNNNN..', '...NNNNNN...', '....NNNN....']).outline();
    brown.line(8, 23, 8, 27, 'A').line(9, 29, 11, 32, 'A').line(12, 29, 13, 31, 'A').line(17, 28, 15, 32, 'K').line(14, 30, 14, 33, 'K');
    const white = part().rows(25, 21, ['WW........WW', 'WWW......WWW', 'WWWW....WWWW', 'WWWWWWWWWWWW', 'WWW......WWW', 'WWWW....WWWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '..WWWWWWWW..', '..WWWWWWWW..', '...WWWWWW...', '...WWWWWW...', '....WWWW....', '.....WW.....']);
    white.edge('W', 'S', 'r').outline().line(28, 28, 29, 32, 'S').line(31, 28, 31, 34, 'S').line(34, 28, 33, 32, 'S');
    return s.draw(t).draw(nose).draw(ball).draw(brown).draw(white);
  }],

  ['clothes rail', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 10, y1: 34 });
    s.band(37, 43, 'A').band(37, 37, 'N').rect(0, 41, 18, 41, 'N').rect(26, 40, 43, 40, 'N');
    // somebody is standing behind the costumes
    const f = part().rrect(10, 8, 19, 35, 4, 'G').outline();
    eye(f, 14, 12);
    f.px('K', [14, 17], [15, 18], [16, 18]).px('D', [14, 34], [15, 34], [16, 34], [14, 35], [15, 35], [16, 35]);
    const cape = part().poly([[6, 9], [11, 9], [12, 31], [5, 31]], 'P').px('P', [5, 7], [5, 8], [6, 8], [12, 7], [12, 8], [11, 8]);
    for (let x = 5; x <= 12; x++) cape.rect(x, 31, x, 31 + [0, 1, 2, 1][(x - 5) % 4], 'P');
    cape.edge('P', 'V', 'r', { depth: 2 }).poly([[8.5, 12], [10, 31], [7, 31]], 'R').outline();
    cape.rect(8, 9, 9, 10, 'Y').line(8, 14, 8, 30, 'U');
    const suit = part().rect(20, 10, 27, 24, 'W').rect(18, 11, 19, 19, 'W').rect(28, 11, 29, 19, 'W').rect(20, 25, 22, 32, 'W').rect(25, 25, 27, 32, 'W');
    suit.edge('W', 'S', 'r').outline();
    suit.rect(19, 12, 19, 18, 'S').rect(28, 12, 28, 18, 'S').rect(20, 9, 27, 10, 'R').px('Y', [20, 10], [22, 10], [24, 10], [26, 10]);
    suit.rect(23, 13, 24, 14, 'R').rect(23, 17, 24, 18, 'B').rect(23, 21, 24, 22, 'R');
    suit.px('B', [21, 15], [26, 12], [21, 20], [26, 19], [21, 27], [27, 29], [26, 25], [22, 30], [18, 14], [29, 16]).px('Y', [26, 16], [20, 24], [21, 12], [25, 28], [20, 29], [18, 17], [29, 13]);
    suit.rect(20, 32, 22, 32, 'R').rect(25, 32, 27, 32, 'R').rect(18, 19, 19, 19, 'R').rect(28, 19, 29, 19, 'R');
    const boa = part();
    for (let y = 9; y <= 30; y += 2) boa.circ(32.5 + (y % 4 ? 0.5 : -0.5), y, 1.7, 'M');
    for (let y = 9; y <= 24; y += 2) boa.circ(36 + (y % 4 ? -0.5 : 0.5), y, 1.7, 'M');
    boa.circ(34.5, 8, 2, 'M').edge('M', 'U', 'br').outline();
    for (let y = 10; y <= 28; y += 4) boa.px('W', [32, y]).px('W', [35, Math.min(y, 22) + 1]);
    const rail = part().rect(0, 3, 43, 4, 'S').rect(1, 5, 2, 39, 'S').rect(41, 5, 42, 39, 'S').rect(0, 39, 6, 40, 'S').rect(37, 39, 43, 40, 'S').outline();
    rail.rect(0, 3, 43, 3, 'W').rect(1, 42, 2, 43, 'K').rect(5, 42, 6, 43, 'K').rect(37, 42, 38, 43, 'K').rect(41, 42, 42, 43, 'K');
    rail.px('K', [8, 5], [8, 6], [8, 7], [23, 5], [23, 6], [23, 7], [23, 8], [34, 5]);
    return s.draw(f).draw(feet(8, 15, 37)).draw(cape).draw(suit).draw(boa).draw(rail);
  }],
];
