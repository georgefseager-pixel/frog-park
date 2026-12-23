// The Frigging Gang, part two: the rest of the roll call (Chriggle to Jiggle), then the gang together,
// ending with the group photo. 44 x 44. Every frog comes from gang-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './gang-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A quaver, 4 wide and 6 tall, with its top left at (x, y).
const note = (l, x, y, c = 'K') => l.px(c, [x + 1, y], [x + 2, y], [x + 3, y + 1], [x + 1, y + 1], [x + 1, y + 2], [x + 1, y + 3], [x, y + 4], [x + 1, y + 4], [x, y + 5], [x + 1, y + 5]);

// A wrapped present with a ribbon round it and a bow on top.
const present = (x0, y0, x1, y1, c, lo, rib) => {
  const mx = Math.round((x0 + x1) / 2), l = part().rect(x0, y0, x1, y1, c).rows(mx - 2, y0 - 2, ['XX.XX', '.XXX.'].map((r) => r.replace(/X/g, rib))).outline();
  return l.shade(c, lo).rect(mx, y0, mx, y1, rib).rect(x0, y0 + 2, x1, y0 + 2, rib);
};

// A snowy pine: three tiers of dark green with snow along the tops of the boughs.
const pine = (cx, top, base, hw) => {
  const l = part().rect(cx - 1, base, cx + 1, base + 3, 'N'), h = base - top;
  for (let i = 0; i < 3; i++) l.poly([[cx, top + (h * i) / 4], [cx + (hw * (i + 2)) / 4, top + (h * (i + 2)) / 4], [cx - (hw * (i + 2)) / 4, top + (h * (i + 2)) / 4]], 'D');
  return l.outline().edge('D', 'W', 't', { against: 'K' });
};

// A striped party hat for a mid frog whose head is centred on x with the top of its eye bumps on row hy.
const partyHat = (x, hy, c1, c2) => part().px('Y', [x, hy - 5]).rect(x - 1, hy - 4, x + 1, hy - 4, c1).rect(x - 1, hy - 3, x + 1, hy - 3, c2).rect(x - 2, hy - 2, x + 2, hy - 2, c1).outline();

// A point on the curve from a to c pulled towards b, at t from 0 to 1.
const bez = (a, b, c, t) => [Math.round((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0]), Math.round((1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1])];

export const pictures = [
  ['chriggle', () => {
    const s = scene(S, S, 'A');
    s.band(38, 43, 'N').rect(0, 38, 43, 38, 'U');
    // a string of lights along the top of the wall
    s.curve([-1, 0], [11, 7], [24, -1], 'K');
    ['R', 'Y', 'C', 'R', 'Y'].forEach((c, i) => { const [x, y] = bez([-1, 0], [11, 7], [24, -1], 0.12 + i * 0.17); s.rect(x, y + 1, x + 1, y + 2, c); });
    const tree = part().rect(33, 34, 36, 40, 'N');
    for (const [top, bot, hw] of [[5, 14, 7], [10, 24, 10.5], [18, 35, 14]]) tree.poly([[34.5, top], [34.5 + hw, bot], [34.5 - hw, bot]], 'G');
    tree.outline().shade('G', 'D', { depth: 2 });
    tree.rect(29, 14, 40, 14, 'D').rect(28, 15, 30, 15, 'D').rect(39, 15, 41, 15, 'D').rect(26, 24, 43, 24, 'D').rect(25, 25, 29, 25, 'D');
    for (const [x, y, c] of [[35, 9, 'R'], [32, 12, 'Y'], [38, 12, 'C'], [34, 18, 'Y'], [39, 19, 'R'], [31, 21, 'C'], [36, 22, 'R'], [41, 21, 'Y'], [33, 28, 'R'], [38, 28, 'C'], [42, 30, 'R'], [35, 32, 'Y'], [31, 31, 'Y'], [37, 16, 'S'], [40, 25, 'S'], [37, 31, 'S']]) tree.rect(x, y, x + 1, y + 1, c).px('W', [x, y]);
    const top = part().star(34.5, 3.4, 3.7, 'Y').outline().px('W', [34, 2]);
    s.draw(tree).draw(top);
    s.draw(big('chriggle', { mood: 'happy' }), 1, 5);
    s.draw(present(33, 35, 41, 41, 'R', 'U', 'Y')).draw(present(25, 38, 31, 42, 'B', 'V', 'W'));
    return s;
  }],

  ['ilc', () => {
    const s = scene(S, S, 'P');
    s.circ(38, 5, 3.6, 'Y').circ(36.3, 4, 3.2, 'P');
    for (const [x, y] of [[3, 3], [10, 6], [17, 2], [22, 9], [6, 12], [1, 20], [32, 4], [35, 10], [41, 9], [13, 13], [24, 24], [43, 21], [20, 17], [0, 30], [25, 31]]) s.px('W', [x, y]);
    s.twinkle(8, 2, 'W').twinkle(30, 9, 'W').twinkle(2, 26, 'W');
    s.draw(pine(26, 2, 32, 11)).draw(pine(42, 12, 33, 7));
    s.where((x, y) => y >= 37 + Math.round(1.2 * Math.sin((x + 2) / 6)), 'W');
    for (const [x, y, w] of [[1, 42, 5], [22, 42, 4], [24, 39, 3], [40, 43, 3]]) s.rect(x, y, x + w - 1, y, 'S');
    // the snowman, with a top hat and a scarf
    s.line(27, 33, 23, 30, 'N').px('N', [24, 29], [23, 31]).line(39, 33, 43, 28, 'N').px('N', [41, 29], [42, 31]);
    const sm = part().circ(33, 35, 6.6, 'W').circ(33, 24.5, 4.7, 'W').outline();
    sm.shade('W', 'S', { depth: 2 }).px('K', [31, 23], [35, 23], [32, 27], [33, 28], [34, 28], [35, 27], [33, 33], [33, 36], [33, 39]);
    const nose = part().rect(29, 25, 32, 25, 'O').px('O', [32, 24], [31, 24]).outline().px('O', [32, 25], [33, 25]);
    const scarf = part().rect(29, 29, 37, 30, 'R').rect(36, 31, 37, 34, 'R').outline();
    scarf.px('U', [37, 30], [37, 32], [37, 33], [37, 34], [36, 34], [29, 30], [30, 30]).px('O', [32, 29], [35, 29], [32, 30], [35, 30], [36, 32], [37, 32]);
    const hat = part().rect(30, 13, 36, 18, 'K').rect(28, 19, 38, 19, 'K').rect(30, 17, 36, 18, 'R').px('S', [31, 14], [31, 15]);
    s.draw(sm).draw(nose).draw(scarf).draw(hat);
    stand(s, big('ilc', { mood: 'happy' }), 12, 42);
    return s;
  }],

  ['mermiggle', () => {
    const s = scene(S, S, 'Y');
    s.circ(21.5, 20, 16.5, 'O');
    s.band(35, 43, 'B');
    for (const [x, y, w] of [[1, 37, 5], [37, 38, 5], [3, 41, 4], [36, 42, 6], [0, 35, 3], [40, 35, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    note(s, 1, 3).px('K', [37, 4], [38, 4], [39, 4], [40, 4], [37, 5], [40, 5], [37, 6], [40, 6], [36, 7], [37, 7], [39, 7], [40, 7], [36, 8], [37, 8], [39, 8], [40, 8]);
    const rock = part().poly([[7, 43], [8, 37], [12, 33], [20, 31], [30, 32], [35, 36], [37, 43]], 'S').outline();
    rock.shade('S', 'V', { depth: 2 }).px('W', [11, 35], [12, 34], [13, 34]).px('V', [14, 40], [15, 41], [27, 39], [28, 40], [29, 40]);
    rock.star(29.5, 37.5, 2.6, 'R').px('M', [29, 37]);
    s.draw(rock);
    for (const [x, y, w] of [[4, 42, 5], [34, 41, 6], [9, 43, 4], [5, 39, 3], [36, 37, 3]]) s.rect(x, y, x + w - 1, y, 'W');
    // the microphone, held out in her left hand
    const mic = part().rect(6, 12, 8, 14, 'S').outline().rect(7, 16, 7, 19, 'K');
    mic.px('W', [6, 12]).px('V', [8, 14]);
    s.draw(mic);
    s.draw(big('mermiggle', { mood: 'happy' }), 5, 2);
    return s;
  }],

  ['fig', () => {
    const s = scene(S, S, 'V');
    for (const a of [-12, 14, 40, 140, 166, 192]) { const co = Math.cos((a * Math.PI) / 180), si = Math.sin((a * Math.PI) / 180); s.line(21.5 + co * 8, 5.5 + si * 8, 21.5 + co * 13, 5.5 + si * 13, 'B'); }
    s.circ(5, 12, 4.2, 'B').circ(38, 14, 4.6, 'B').circ(3, 27, 2.8, 'B').circ(41, 28, 3.2, 'B').circ(34, 3, 2.4, 'B').circ(9, 1, 2.2, 'B');
    for (const [x, y, c] of [[4, 6, 'Y'], [10, 12, 'M'], [38, 5, 'C'], [33, 11, 'Y'], [2, 31, 'C'], [40, 31, 'M'], [12, 2, 'C'], [30, 2, 'M'], [3, 15, 'M'], [39, 20, 'Y']]) s.rect(x, y, x + 1, y + 1, c);
    s.band(35, 43, 'K');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x0 = -2 + i * 6 - r * 3; s.rect(x0, 36 + r * 4, x0 + 4, 38 + r * 4, 'MCY'[(i + r) % 3]); }
    const ball = part().circ(21.5, 5.5, 4.8, 'S').outline();
    ball.where((x, y) => ball.get(x, y) === 'S' && x % 2 === 0 && y % 2 === 1, 'W').shade('S', 'B').px('C', [19, 4], [23, 2], [21, 8], [25, 6]);
    s.draw(ball).twinkle(29, 5, 'W').twinkle(13, 7, 'W');
    stand(s, big('fig', { mood: 'happy' }), 22, 42);
    return s;
  }],

  ['glitter', () => {
    const s = scene(S, S, 'B');
    for (let i = 0; i < 6; i++) s.where((x, y) => { const d = Math.hypot(x - 21.5, y - 53); return d <= 25 - 2 * i && d > 23 - 2 * i; }, 'ROYGCP'[i]);
    s.cloud(38, 7, 9, 'W').cloud(4, 6, 8, 'W');
    const clouds = part().cloud(4, 43, 14, 'W').cloud(39, 43, 14, 'W');
    clouds.px('S', [1, 43], [2, 43], [3, 43], [8, 43], [9, 43], [36, 43], [37, 43], [42, 43], [43, 43]);
    s.draw(clouds);
    for (const [x, y] of [[13, 2], [41, 15], [1, 22]]) s.twinkle(x, y, 'Y');
    s.px('W', [30, 1], [2, 14], [42, 24], [21, 0]);
    const f = big('glitter', { mood: 'happy' });
    f.swap('A', 'O'); // the wand's stick: two pixels of sand would be a colour too small to eat
    s.draw(f, 3, 1);
    return s;
  }],

  ['zombiggle', () => {
    const s = scene(S, S, 'V');
    s.circ(33, 9.5, 10.2, 'B').circ(33, 9.5, 8.4, 'Y');
    s.circ(30, 6.5, 1.6, 'A').circ(37, 12.5, 1.9, 'A').px('A', [35, 4], [36, 4], [29, 13], [30, 14], [38, 7]).px('W', [27, 8], [27, 9], [28, 6]);
    s.rows(30, 8, ['K.....K', 'KK.K.KK', 'KKKKKKK', '.KK.KK.']);
    s.twinkle(5, 4, 'W').twinkle(18, 7, 'W').px('W', [11, 2], [22, 2], [1, 11], [13, 9], [42, 22], [2, 20]);
    s.where((x, y) => y >= 38 - Math.round(1.5 * Math.sin((x + 4) / 8)), 'D');
    const tomb = part().rrect(31, 21, 41, 46, 4, 'S').outline();
    tomb.edge('S', 'V', 'r', { against: 'K', depth: 2 }).px('W', [32, 25], [32, 26], [33, 23], [34, 22]);
    tomb.rect(36, 25, 36, 34, 'V').rect(33, 28, 39, 28, 'V').px('V', [39, 36], [38, 37], [38, 38]).px('G', [31, 38], [32, 39], [31, 39], [31, 40]);
    s.draw(tomb);
    s.where((x, y) => y >= 41 && x >= 28 && s.get(x, y) !== 'D', 'D');
    for (const [x, y] of [[1, 36], [5, 39], [27, 40], [2, 42], [24, 42], [42, 39]]) s.px('G', [x, y], [x + 1, y - 1], [x + 2, y]);
    stand(s, big('zombiggle'), 15, 41);
    for (const [x, y] of [[32, 39], [37, 40], [41, 41]]) s.twinkle(x, y, 'M').px('Y', [x, y]).px('G', [x, y + 2]);
    return s;
  }],

  ['gecko', () => {
    const s = scene(S, S, 'A');
    s.band(40, 43, 'N');
    s.twinkle(3, 4, 'W').twinkle(40, 5, 'W').px('W', [7, 1], [1, 10], [36, 1], [42, 11]);
    const hole = (x, y) => y <= 41 && ((x - 21.5) / 11.5) ** 2 + ((y - 28) / 19) ** 2 <= 1;
    s.where((x, y) => y <= 41 && ((x - 21.5) / 14) ** 2 + ((y - 28) / 21) ** 2 <= 1, 'V');
    stand(s, big('gecko'), 22, 41);
    const fort = part().poly([[21.5, 2], [34, 6], [41, 16], [43, 41], [0, 41], [2, 16], [9, 6]], 'O');
    fort.stripes('Y', 8, 2, { only: 'O' }).where(hole, '.').outline();
    fort.edge('O', 'R', 'r', { against: 'K' }).edge('Y', 'O', 'r', { against: 'K' });
    s.draw(fort);
    // fairy lights slung across the front of the fort
    s.curve([5, 15], [21.5, -6], [38, 15], 'K');
    for (let i = 0; i < 9; i++) { const [x, y] = bez([5, 15], [21.5, -6], [38, 15], 0.06 + i * 0.11); s.rect(x, y + 1, x + 1, y + 2, 'GWCM'[i % 4]); }
    s.draw(big('gecko', { part: 'head' }), 10, 11);
    const c1 = part().rrect(1, 35, 10, 41, 2, 'R').outline();
    c1.shade('R', 'U').px('W', [3, 37], [6, 36], [8, 38], [4, 39], [7, 40]);
    const c2 = part().rrect(33, 35, 42, 41, 2, 'B').outline();
    c2.shade('B', 'V').rect(34, 37, 40, 37, 'C').rect(34, 39, 40, 39, 'C');
    return s.draw(c1).draw(c2);
  }],

  ['fraggle', () => {
    const s = scene(S, S, 'S');
    s.dots('V', 8, 8, { x0: 3, y0: 4, y1: 28 });
    const scr = part().rect(35, 2, 43, 10, 'D').outline();
    scr.where((x, y) => scr.get(x, y) === 'D' && Math.abs(Math.hypot(x - 39.5, y - 6) - 3.2) < 0.6, 'G').px('G', [39, 6], [40, 5], [41, 4], [42, 3]).px('R', [37, 8], [38, 8]);
    s.draw(scr);
    s.draw(big('fraggle', { mood: 'happy' }), 5, 1);
    const con = part().rect(0, 32, 43, 35, 'B').rect(0, 36, 43, 43, 'V').rect(0, 31, 43, 31, 'K').rect(0, 36, 43, 36, 'K');
    con.rect(2, 38, 15, 42, 'K').rect(3, 39, 14, 41, 'D').px('G', [3, 40], [4, 40], [5, 39], [6, 40], [7, 41], [8, 40], [9, 39], [10, 40], [11, 40], [12, 41], [13, 40], [14, 40]);
    for (const [x, c] of [[19, 'Y'], [22, 'C'], [25, 'G']]) con.rect(x, 38, x + 1, 39, c);
    con.rect(18, 41, 26, 42, 'K').rect(21, 41, 22, 42, 'S');
    s.draw(con);
    const flask = part().circ(7, 28, 3.7, 'C').rect(6, 20, 8, 24, 'C').rect(5, 19, 9, 19, 'C').outline();
    flask.where((x, y) => flask.get(x, y) === 'C' && y >= 27, 'G').edge('G', 'D', 'br', { against: 'K' }).px('W', [5, 26], [6, 21], [6, 22]).px('W', [6, 28]);
    const bubbles = part().circ(7, 15, 1.5, 'G').circ(4, 10, 1, 'G').circ(7, 5, 1.5, 'G').px('G', [3, 2]).outline();
    bubbles.px('W', [6, 14], [4, 9], [6, 4]);
    s.draw(flask).draw(bubbles);
    const base = part().rrect(27, 31, 42, 35, 2, 'Y');
    base.stripes('K', 4, 2, { only: 'Y' }).outline();
    const dome = part().where((x, y) => y <= 31 && ((x - 34.5) / 5.6) ** 2 + ((y - 31) / 6.4) ** 2 <= 1, 'R').outline();
    dome.shade('R', 'U', { depth: 2 }).px('W', [31, 27], [32, 26], [33, 26]).px('M', [31, 28]);
    return s.draw(base).draw(dome);
  }],

  ['jiggle', () => {
    const s = scene(S, S, 'C');
    s.checker(38, 43, 3, 'W', 'B').rect(0, 37, 43, 37, 'B');
    s.twinkle(4, 3, 'W').twinkle(29, 4, 'W').px('W', [12, 2], [22, 1], [1, 12]);
    s.draw(big('jiggle', { mood: 'happy' }), 0, 5);
    const b = part();
    b.where((x, y) => y <= 11 && ((x - 37) / 5.6) ** 2 + ((y - 11.5) / 4.6) ** 2 <= 1, 'A');
    const rowsOf = [[12, 12, 31, 43, 'G'], [13, 15, 32, 42, 'N'], [16, 16, 31, 43, 'Y'], [17, 18, 33, 41, 'R'], [19, 19, 31, 42, 'G'], [20, 22, 31, 41, 'N'], [23, 23, 31, 42, 'Y'],
      [24, 26, 32, 41, 'A'], [27, 27, 32, 43, 'G'], [28, 29, 33, 42, 'R'], [30, 32, 33, 43, 'N'], [33, 33, 32, 43, 'Y'], [34, 34, 31, 42, 'G'], [35, 37, 32, 42, 'N'], [38, 40, 32, 42, 'A']];
    for (const [y0, y1, x0, x1, c] of rowsOf) b.rect(x0, y0, x1, y1, c);
    b.px('Y', [33, 17], [41, 17], [32, 24], [40, 24], [34, 34], [42, 34]).px('G', [32, 13], [36, 13], [40, 13], [33, 20], [38, 20], [34, 28], [39, 28], [33, 35], [37, 35], [41, 35]);
    b.rect(30, 41, 43, 42, 'W').outline();
    for (const [c, lo] of [['A', 'O'], ['N', 'U'], ['G', 'D'], ['R', 'U'], ['Y', 'O']]) b.edge(c, lo, 'r', { against: 'K' });
    b.px('W', [34, 9], [37, 8], [40, 9], [36, 10], [39, 10]).rect(30, 42, 43, 42, 'S');
    const pick = part().rect(37, 3, 37, 6, 'A').circ(37, 2.5, 1.5, 'G').outline().px('R', [37, 2]);
    s.draw(pick).draw(b);
    return s;
  }],

  ['film night', () => {
    const s = scene(S, S, 'V');
    s.ell(21.5, 33, 31, 33, 'B'); // the glow of the screen on the wall
    s.band(37, 43, 'N').poly([[11, 37], [32, 37], [41, 43], [2, 43]], 'A');
    // a film poster and a window on the night
    const poster = part().rect(3, 3, 11, 11, 'A').outline('N');
    poster.rect(4, 6, 10, 10, 'K').rect(4, 4, 10, 5, 'K').px('W', [5, 4], [7, 4], [9, 4], [4, 5], [6, 5], [8, 5], [10, 5]).rect(5, 8, 9, 8, 'S');
    const pane = part().rect(32, 3, 40, 11, 'V').outline('S');
    pane.circ(37.5, 6, 2, 'Y').px('V', [36, 5], [36, 4], [37, 4]).px('W', [33, 5], [34, 9], [39, 10]).rect(36, 3, 36, 11, 'S').rect(32, 7, 40, 7, 'S').px('Y', [37, 7]);
    s.draw(poster).draw(pane);
    const sofa = part().rrect(3, 22, 40, 34, 3, 'R').rrect(0, 25, 6, 36, 2, 'R').rrect(37, 25, 43, 36, 2, 'R').rect(5, 32, 38, 36, 'R').outline();
    sofa.shade('R', 'U').edge('R', 'M', 't', { against: 'K' }).rect(7, 33, 36, 33, 'U').rect(2, 38, 4, 38, 'S').rect(39, 38, 41, 38, 'S');
    s.draw(sofa);
    stand(s, mid('cino'), 7, 33);
    stand(s, mid('tilly', { mood: 'happy' }), 36, 33);
    stand(s, mid('jiggle', { mood: 'happy' }), 22, 33);
    const bucket = part().poly([[18, 26], [26, 26], [25, 33], [19, 33]], 'W');
    bucket.where((x, y) => bucket.get(x, y) === 'W' && (x - 18) % 4 < 2, 'R');
    bucket.circ(19.5, 24.5, 1.6, 'W').circ(22.5, 23.8, 1.9, 'W').circ(25, 24.8, 1.5, 'W').outline();
    bucket.px('Y', [20, 25], [23, 24], [25, 25], [22, 25]).px('A', [19, 25], [24, 24]);
    s.draw(bucket);
    const cup = part().rect(5, 39, 8, 42, 'W').outline();
    cup.rect(5, 40, 8, 41, 'R').px('S', [8, 39], [8, 42]).px('Y', [7, 37], [7, 36], [8, 35]);
    s.draw(cup);
    s.px('W', [15, 41], [30, 42], [33, 40], [23, 40], [16, 19], [28, 16]).px('Y', [14, 40], [31, 41], [17, 20], [36, 42], [24, 42]);
    return s;
  }],

  ['feast', () => {
    const s = scene(S, S, 'O');
    s.dots('Y', 8, 7, { x0: 2, y0: 3, y1: 24 });
    s.draw(big('jiggle', { mood: 'happy', arms: 'none' }), 4, 1);
    stand(s, mid('princess', { arms: 'none' }), 6, 31);
    stand(s, mid('tilly', { arms: 'none', mood: 'happy' }), 37, 31);
    // the table: a white cloth with a red hem
    s.rect(0, 27, 43, 43, 'W').rect(0, 26, 43, 26, 'K').rect(0, 36, 43, 36, 'S');
    for (let x = 0; x < S; x++) s.px('R', [x, 41 + (x % 4 < 2 ? 0 : 1)]);
    for (const x of [7, 18, 29, 40]) s.rect(x, 37, x, 39, 'S');
    const platter = part().ell(22, 33.5, 11, 2, 'S').outline();
    platter.px('W', [13, 33], [14, 32], [15, 32]);
    const bird = part().ell(22, 28.5, 7, 4.7, 'O');
    capsule(bird, 15, 30, 12.5, 26.5, 1.7, 'O');
    capsule(bird, 29, 30, 31.5, 26.5, 1.7, 'O');
    bird.circ(12, 25, 1.3, 'W').circ(32, 25, 1.3, 'W').outline();
    bird.shade('O', 'N', { depth: 2 }).edge('O', 'A', 't', { against: 'K' }).px('Y', [18, 26], [19, 26], [20, 26], [18, 27]).px('N', [22, 27], [25, 28], [20, 30]);
    const bowl = part().where((x, y) => y >= 31 && ((x - 6) / 5.4) ** 2 + ((y - 31) / 4.4) ** 2 <= 1, 'B').circ(3.5, 29, 2.2, 'R').circ(8.5, 29, 2.2, 'P').circ(6, 28, 2, 'Y').outline();
    bowl.shade('B', 'V').px('W', [3, 28], [8, 28], [5, 27]).rect(2, 31, 10, 31, 'C').px('G', [6, 26]);
    const jelly = part().where((x, y) => y <= 33 && ((x - 37) / 4.6) ** 2 + ((y - 33.5) / 5.6) ** 2 <= 1, 'M').rect(31, 34, 43, 34, 'S').circ(37, 27, 1.2, 'R').outline();
    jelly.shade('M', 'R').px('W', [34, 30], [35, 29], [34, 31]).rect(35, 28, 39, 28, 'W').px('W', [34, 29], [40, 29]);
    return s.draw(platter).draw(bird).draw(bowl).draw(jelly);
  }],

  ['conga line', () => {
    const s = scene(S, S, 'A');
    s.band(0, 13, 'C').rect(0, 14, 43, 14, 'N');
    // bunting
    s.curve([13, -1], [28, 6], [44, 0], 'K');
    for (let i = 0; i < 6; i++) { const [x, y] = bez([13, -1], [28, 6], [44, 0], 0.1 + i * 0.16); s.rows(x - 1, y + 1, ['XXX', 'XXX', '.X.'].map((r) => r.replace(/X/g, 'RYPMRY'[i]))); }
    for (const [x, y, c] of [[30, 17, 'R'], [38, 20, 'C'], [41, 15, 'P'], [35, 23, 'Y'], [1, 26, 'C'], [6, 30, 'R'], [17, 38, 'P'], [20, 42, 'Y'], [43, 24, 'M'], [2, 20, 'Y'], [24, 40, 'C']]) s.px(c, [x, y], [x + 1, y]);
    note(s, 38, 9);
    note(s, 3, 22);
    // the boombox
    const box = part().rrect(2, 33, 15, 41, 1, 'S').rect(5, 30, 12, 30, 'S').px('S', [5, 31], [12, 31]).outline();
    box.shade('S', 'V').circ(5.5, 38, 2, 'K').circ(11.5, 38, 2, 'K').px('V', [5, 38], [6, 38], [11, 38], [12, 38]).rect(4, 34, 6, 34, 'R').rect(8, 34, 9, 34, 'Y').rect(11, 34, 13, 34, 'W');
    s.draw(box);
    const line = [['pep', 6, 18, 'N'], ['princess', 15, 26, 'M'], ['friggle', 25, 34, 'G'], ['fig', 34, 42, null]];
    line.forEach(([who, x, foot], i) => {
      stand(s, mid(who, { mood: 'happy', arms: i === line.length - 1 ? 'up' : 'none' }), x, foot);
      if (i > 0) { // the frog behind puts its hands on this one's shoulders
        const c = line[i - 1][3], hy = foot - 15, hands = part().rect(x - 6, hy + 9, x - 5, hy + 10, c).rect(x + 5, hy + 9, x + 6, hy + 10, c).outline();
        s.draw(hands);
      }
    });
    return s;
  }],

  ['birthday party', () => {
    const s = scene(S, S, 'Y');
    s.band(40, 43, 'O');
    for (const [x, y, c] of [[16, 20, 'W'], [28, 19, 'M'], [1, 18, 'C'], [42, 17, 'W'], [20, 2, 'M'], [30, 1, 'C'], [15, 28, 'M'], [29, 27, 'W'], [0, 2, 'W'], [43, 3, 'M']]) s.px(c, [x, y], [x + 1, y]);
    const balloon = (cx, cy, c, lo) => { const l = part().ell(cx, cy, 3.6, 4.6, c).px(c, [cx, cy + 5]).outline(); l.shade(c, lo).px('W', [cx - 2, cy - 2], [cx - 1, cy - 3]); return l; };
    s.curve([4, 12], [6, 16], [3, 20], 'K').curve([11, 16], [9, 19], [11, 22], 'K').curve([39, 12], [37, 16], [40, 20], 'K').curve([32, 16], [34, 19], [32, 22], 'K');
    s.draw(balloon(11, 10, 'B', 'V')).draw(balloon(4, 6, 'R', 'U')).draw(balloon(32, 10, 'G', 'D')).draw(balloon(39, 6, 'P', 'V'));
    // the birthday frog, behind the cake
    s.draw(mid('friggle', { part: 'head', mood: 'happy' }), 16, 6);
    s.draw(partyHat(22, 7, 'R', 'W'));
    stand(s, mid('gecko', { mood: 'happy' }), 7, 42);
    s.draw(partyHat(7, 27, 'B', 'W'));
    stand(s, mid('pep', { mood: 'happy' }), 36, 42);
    s.draw(partyHat(36, 27, 'P', 'W'));
    const cake = part().rect(14, 30, 29, 38, 'M').rect(17, 23, 26, 29, 'M').outline();
    cake.shade('M', 'R').rect(14, 30, 29, 31, 'W').rect(17, 23, 26, 24, 'W').px('W', [15, 32], [19, 32], [20, 32], [24, 32], [28, 32], [18, 25], [22, 25], [25, 25]);
    cake.rect(14, 34, 28, 34, 'A').rect(17, 27, 25, 27, 'A');
    cake.px('R', [16, 36], [20, 36], [24, 36], [28, 36], [18, 37], [22, 37], [26, 37]).px('S', [29, 31], [26, 24]);
    const plate = part().rect(11, 39, 32, 40, 'W').outline();
    plate.rect(11, 40, 32, 40, 'S');
    const candles = part();
    for (const x of [19, 22, 25]) candles.rect(x, 20, x, 22, 'C').px('B', [x, 21]);
    candles.outline();
    for (const x of [19, 22, 25]) candles.px('Y', [x, 18], [x, 17]).px('O', [x, 18]);
    return s.draw(plate).draw(cake).draw(candles);
  }],

  ['tree house', () => {
    const s = scene(S, S, 'C');
    s.cloud(38, 30, 9, 'W');
    s.band(41, 43, 'G').px('D', [3, 42], [9, 43], [31, 42], [38, 43], [41, 42]);
    const canopy = part().circ(7, 13, 8.5, 'G').circ(36, 13, 8.5, 'G').circ(21.5, 6, 9, 'G').circ(3, 27, 6, 'G').circ(40, 26, 6, 'G').circ(13, 4, 6, 'G').circ(30, 4, 6, 'G').outline();
    canopy.shade('G', 'D', { depth: 2 }).px('D', [4, 9], [5, 8], [9, 14], [10, 13], [2, 26], [3, 25], [36, 9], [37, 8], [39, 23], [40, 22], [8, 3], [9, 2]).px('Y', [3, 15], [38, 17], [1, 29]);
    const trunk = part().poly([[17, 30], [26, 30], [27, 40], [30, 43], [13, 43], [16, 40]], 'N').outline();
    trunk.edge('N', 'U', 'r', { against: 'K', depth: 2 }).px('K', [20, 38], [20, 39], [23, 40], [23, 41], [19, 42]);
    const house = part().rect(4, 20, 39, 33, 'A').rect(2, 34, 41, 35, 'N').rect(13, 7, 30, 19, 'A').poly([[21.5, 0], [33, 6], [10, 6]], 'R').rect(2, 19, 12, 19, 'R').rect(31, 19, 41, 19, 'R').outline();
    house.edge('R', 'U', 'b', { against: 'K' }).rect(13, 13, 30, 13, 'N').rect(4, 27, 39, 27, 'N').rect(19, 21, 24, 33, 'N').rect(20, 22, 23, 33, 'U').px('Y', [22, 28]);
    const win = (x, y) => house.rect(x - 1, y - 1, x + 13, y + 11, 'N').rect(x, y, x + 12, y + 10, 'V');
    win(15, 8); win(5, 22); win(26, 22);
    s.draw(canopy).draw(trunk).draw(house);
    s.draw(mid('friggle', { part: 'head', mood: 'happy' }), 15, 8);
    s.draw(mid('fig', { part: 'head', mood: 'happy' }), 5, 22);
    s.draw(mid('tilly', { part: 'head', mood: 'happy' }), 26, 22);
    // the rope ladder
    s.rect(31, 36, 31, 43, 'N').rect(36, 36, 36, 43, 'N');
    for (const y of [37, 39, 41]) s.rect(32, y, 35, y, 'A');
    // the frog flag
    s.rect(35, 1, 35, 18, 'K');
    const flag = part().rows(36, 2, ['WWWWWWW', 'WGGWGGW', 'WKGGGKW', 'WGGGGGW', 'WWGGGWW', 'WWWWWWW']).outline();
    return s.draw(flag);
  }],

  ['group photo', () => {
    const s = scene(S, S, 'R');
    for (let x = 2; x < S; x += 5) s.rect(x, 0, x, 20, 'U');
    s.band(21, 43, 'N').band(21, 21, 'A').band(31, 31, 'A').band(41, 41, 'A');
    // bunting
    for (const [a, b, c] of [[[-1, 0], [10, 5], [22, 0]], [[21, 0], [33, 5], [44, 0]]]) {
      s.curve(a, b, c, 'K');
      for (let i = 0; i < 4; i++) { const [x, y] = bez(a, b, c, 0.14 + i * 0.24); s.rows(x - 1, y + 1, ['XXX', 'XXX', '.X.'].map((r) => r.replace(/X/g, 'YCWOBG'[(i + (a[0] > 0 ? 3 : 0)) % 6]))); }
    }
    const happy = { mood: 'happy' };
    stand(s, mid('jiggle', happy), 21, 27);
    const row = (names, foot, x0 = 0) => { let x = x0; for (const who of names) { const f = tiny(who, happy); s.draw(f, x, foot - f.h + 1); x += f.w - 1; } };
    row(['glitter', 'pip'], 20, 0);
    row(['chriggle', 'froggle'], 20, 29);
    row(['tilly', 'rhubarb', 'fraggle', 'cino', 'ilc', 'princess', 'mermiggle'], 30);
    row(['biggle', 'fig', 'pep', 'friggle', 'gecko', 'tiggle', 'zombiggle'], 40);
    return s;
  }],
];
