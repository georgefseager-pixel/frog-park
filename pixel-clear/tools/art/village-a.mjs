// Froggy Village, part one: the new buildings. 44 x 44. A sunny storybook town,
// going up house by house, with red roofs (white spots where the villagers could manage it).
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one piece on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// A little villager: a rounded body, two eye bumps and a smile. 7 wide and 6 tall
// before its outline; (x, y) is the top left. c is the frog, lo its shadow.
const frog = (x, y, c = 'G', lo = 'D') => {
  const f = part().rows(x, y, ['.c.c.c.'.replace(/c\.c\.c/, 'cc.cc'), 'cKcccKc', 'ccccccc', 'ccKcKcc', 'cccKccc', '.ccccc.'].map((r) => r.replaceAll('c', c))).outline();
  return f.px(lo, [x + 2, y + 5], [x + 3, y + 5], [x + 4, y + 5], [x + 5, y + 5], [x + 6, y + 4], [x + 6, y + 3]);
};

// A tuft of grass and a four-petalled flower, for the ground.
const tuft = (l, x, y, c = 'D') => l.px(c, [x, y], [x + 1, y - 1], [x + 2, y]);
const flower = (l, x, y, c = 'W', mid = 'Y') => l.px(c, [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px(mid, [x, y]);

// White mushroom spots on whatever is still `base` coloured: [cx, cy, r].
const spots = (l, base, list) => {
  for (const [cx, cy, r = 1.5] of list) l.where((x, y) => l.get(x, y) === base && (x - cx) ** 2 + (y - cy) ** 2 <= r * r, 'W');
  return l;
};

// A pitched roof seen from the front: 2 across for every 1 down, from a 2 wide tip at (cx, y0).
const pitch = (l, cx, y0, rows, c) => { for (let k = 0; k < rows; k++) l.rect(Math.floor(cx) - 2 * k, y0 + k, Math.ceil(cx) + 2 * k, y0 + k, c); return l; };

export const pictures = [
  ['village well', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 13, 11, 'W').cloud(38, 21, 9, 'W');
    s.ell(21.5, 52, 44, 26, 'G').edge('G', 'D', 't');
    s.ell(22.5, 41.5, 15, 1.6, 'D');
    for (const [x, y] of [[2, 37], [38, 34], [6, 42], [34, 42]]) tuft(s, x, y);
    flower(s, 4, 33); flower(s, 40, 39); flower(s, 7, 38, 'R'); flower(s, 37, 36, 'R');
    // the windlass: a bar with the rope wound round it and a crank on the right
    const bar = part().rect(9, 13, 34, 14, 'N').rect(18, 12, 25, 15, 'A').outline();
    for (const x of [19, 21, 23, 25]) bar.rect(x, 12, x, 15, 'N');
    bar.rect(9, 13, 17, 13, 'A').rect(26, 13, 34, 13, 'A');
    bar.px('K', [36, 13], [37, 13], [37, 14], [37, 15], [37, 16], [37, 17], [38, 17], [39, 17]);
    const posts = part().rect(11, 12, 12, 29, 'A').rect(31, 12, 32, 29, 'A').outline();
    posts.rect(12, 12, 12, 29, 'N').rect(32, 12, 32, 29, 'N');
    // a mushroom cap for a roof
    const cap = part().ell(21.5, 10.5, 16.5, 8.5, 'R');
    cap.where((x, y) => y > 10, '.').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    spots(cap, 'R', [[12, 7, 1.9], [21, 5.5, 1.5], [29.5, 7, 1.7], [17, 9.5, 1], [25, 9, 1.1], [7, 9, 1]]);
    // the stone well
    const well = part().rect(10, 32, 33, 39, 'S').ell(21.5, 39, 12, 2.4, 'S').ell(21.5, 31.5, 13, 2.8, 'S').outline();
    well.edge('S', 'V', 'r', { against: 'K', depth: 2 });
    well.ell(21.5, 30.8, 12, 1.9, 'W').ell(21.5, 30.9, 9.5, 1.3, 'V');
    const arcY = (y0, x) => Math.round(y0 + 2.4 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 11.5) ** 2)));
    for (const [y0, c] of [[31.6, 'V'], [34.6, 'W'], [37.6, 'W']]) for (let x = 10; x <= 33; x++) if (well.get(x, arcY(y0, x)) === 'S') well.set(x, arcY(y0, x), c);
    const joint = (x, y) => { if (well.get(x, y) === 'S') well.set(x, y, 'W'); };
    for (const x of [14, 20, 26]) { joint(x, arcY(34.6, x) - 1); joint(x, arcY(34.6, x) - 2); joint(x, arcY(37.6, x) + 1); }
    for (const x of [11, 17, 23, 29]) { joint(x, arcY(34.6, x) + 1); joint(x, arcY(34.6, x) + 2); }
    // the bucket, with somebody in it
    const handle = part().arc(21.5, 25, 5, 7, 180, 360, 'K');
    const head = part().rows(18, 20, ['.YY..YY.', 'YKYYYYKY', 'YYYYYYYY', 'YYKYYKYY', 'YYYKKYYY']).outline();
    const bucket = part().poly([[18, 26], [25, 26], [24, 31], [19, 31]], 'A').outline();
    bucket.edge('A', 'N', 'r', { against: 'K' }).swap('A', 'S', (x, y) => y === 27 || y === 30).swap('N', 'S', (x, y) => y === 27 || y === 30);
    s.draw(bar).draw(posts).draw(cap).px('N', [21, 17], [22, 17]).draw(well);
    return s.draw(handle).draw(head).draw(bucket);
  }],

  ['welcome arch', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 6, 9, 'W').cloud(40, 5, 8, 'W');
    s.ell(8, 33, 14, 7, 'D').ell(37, 33, 13, 6, 'D');
    s.band(31, 43, 'G');
    // the village, a little way off
    for (const x of [13, 26]) s.rect(x + 1, 29, x + 4, 31, 'W').rect(x, 28, x + 5, 28, 'R').rect(x + 1, 27, x + 4, 27, 'R').rect(x + 2, 26, x + 3, 26, 'R').px('K', [x + 2, 31], [x + 2, 30]);
    s.poly([[20, 31], [23, 31], [31, 43], [12, 43]], 'A').px('N', [19, 40], [25, 41], [22, 38], [17, 42]);
    for (const [x, y] of [[11, 36], [1, 39], [40, 37], [33, 42]]) tuft(s, x, y);
    flower(s, 13, 40); flower(s, 2, 35); flower(s, 41, 41); flower(s, 32, 35, 'M');
    // two posts and a bent beam, with a carved frog for a keystone
    const arch = part().arc(21.5, 19.5, 15, 11, 180, 360, 'A', 4).rect(5, 19, 8, 40, 'A').rect(35, 19, 38, 40, 'A');
    arch.rect(4, 37, 9, 40, 'S').rect(34, 37, 39, 40, 'S').outline();
    arch.edge('A', 'N', 'br', { against: 'K' }).px('N', [6, 24], [6, 25], [7, 31], [36, 27], [36, 28], [37, 33], [6, 34], [36, 21]);
    arch.rect(4, 37, 9, 37, 'W').rect(34, 37, 39, 37, 'W');
    const head = part().ell(21.5, 7.5, 5, 3.6, 'G').circ(18.5, 3.8, 1.6, 'G').circ(24.5, 3.8, 1.6, 'G').outline();
    head.edge('G', 'D', 'b', { against: 'K' }).px('K', [18, 4], [25, 4], [19, 8], [20, 9], [21, 9], [22, 9], [23, 9], [24, 8]);
    // bunting slung between the posts
    const yS = (x) => 14 + 20 * ((x - 9) / 25) * (1 - (x - 9) / 25);
    const bunt = part();
    [['R', 10], ['Y', 16], ['W', 22], ['M', 28]].forEach(([c, x0]) => [3, 4, 5, 4, 3].forEach((h, i) => {
      const y = Math.round(yS(x0 + i)) + 1;
      bunt.rect(x0 + i, y, x0 + i, y + h - 1, c);
    }));
    bunt.outline();
    for (let x = 9; x <= 34; x++) bunt.set(x, Math.round(yS(x)), 'K');
    const shroom = part().rows(27, 37, ['.RRR.', 'RRWRR', '..A..', '..A..']).outline();
    return s.draw(bunt).draw(arch).draw(head).draw(shroom).draw(frog(18, 34));
  }],

  ['water tower', () => {
    const s = scene(S, S, 'B');
    s.cloud(7, 11, 12, 'W').cloud(39, 14, 9, 'W').cloud(2, 27, 8, 'W');
    s.band(38, 43, 'G').band(38, 38, 'D');
    tuft(s, 14, 41); tuft(s, 26, 42); flower(s, 12, 41, 'W', 'Y'); flower(s, 30, 41, 'W', 'Y');
    const bush = part().circ(3.5, 36.5, 3, 'G').circ(7, 37.5, 2, 'G').outline();
    bush.shade('G', 'D').px('R', [3, 35], [6, 37], [2, 38]);
    const legs = part().poly([[12, 28], [13, 28], [10, 41], [9, 41]], 'N').rect(11, 33, 21, 34, 'N').mirror(21.5).outline();
    legs.light('N', 'A', { against: 'K' });
    const ladder = part().rect(19, 29, 19, 41, 'A').rect(24, 29, 24, 41, 'A');
    for (let y = 30; y <= 40; y += 2) ladder.rect(20, y, 23, y, 'A');
    const deck = part().rect(8, 26, 35, 27, 'A').outline();
    deck.rect(8, 27, 35, 27, 'N');
    const tank = part().rrect(11, 12, 32, 24, 1, 'A').outline();
    tank.edge('A', 'N', 'r', { against: 'K', depth: 2 });
    for (const x of [15, 19, 24, 28]) tank.rect(x, 12, x, 24, 'N');
    tank.rect(11, 14, 32, 14, 'S').rect(11, 22, 32, 22, 'S').px('W', [12, 14], [13, 14], [12, 22], [13, 22]).px('W', [12, 16], [12, 17], [13, 16]);
    const roof = pitch(part(), 21.5, 3, 8, 'R').outline();
    roof.edge('R', 'U', 'br', { against: 'K', depth: 2 });
    spots(roof, 'R', [[14, 8, 1.6], [21.5, 5.5, 1.3], [28, 8, 1.5], [21, 9.4, 1], [9.5, 9.6, 1]]);
    roof.px('K', [21, 0], [21, 1]).px('O', [22, 0], [23, 0], [24, 0], [22, 1], [23, 1]);
    // the tap is on, and somebody is having a shower
    const tap = part().rect(34, 17, 39, 18, 'S').rect(38, 19, 39, 21, 'S').outline();
    tap.px('W', [34, 17], [35, 17], [36, 17]);
    s.rect(38, 23, 39, 33, 'C').px('W', [38, 24], [38, 25], [38, 28], [38, 31]).px('C', [36, 33], [41, 33], [35, 31], [42, 32]);
    return s.draw(bush).draw(ladder).draw(legs).draw(deck).draw(tank).draw(roof).draw(tap).draw(frog(35, 34, 'Y', 'O'));
  }],

  ['watermill', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 7, 11, 'W').cloud(40, 9, 9, 'W');
    s.band(37, 43, 'B');
    const chim = part().rect(30, 1, 33, 6, 'S').outline();
    chim.rect(30, 1, 30, 6, 'W');
    const mill = part().rect(4, 15, 39, 35, 'W').rect(4, 32, 39, 35, 'S').outline();
    mill.edge('W', 'S', 'r', { against: 'K', depth: 2 }).rect(4, 16, 39, 16, 'S');
    for (let x = 4; x <= 39; x++) { if (x % 6 === 0) mill.px('W', [x, 32], [x, 33]); if (x % 6 === 3) mill.px('W', [x, 34], [x, 35]); }
    mill.rect(4, 33, 39, 33, 'W').swap('W', 'S', (x, y) => y === 33 && x % 6 === 3);
    // ivy up the corner, and a lamp by the door
    mill.px('G', [38, 18], [37, 19], [38, 20], [39, 21], [38, 22], [37, 23], [38, 24], [39, 25], [38, 27], [39, 28], [38, 30], [39, 19], [37, 21]).px('D', [38, 19], [38, 21], [38, 23], [39, 24], [38, 26], [39, 27], [38, 29], [39, 30]);
    const roof = part().poly([[7, 4], [36, 4], [41, 14], [2, 14]], 'R').outline();
    roof.edge('R', 'U', 'br', { against: 'K' });
    for (const [y, ph] of [[6, 0], [9, 2], [12, 0]]) roof.where((x, yy) => yy === y && roof.get(x, yy) === 'R' && (x + ph) % 4 !== 0, 'U');
    const door = part().rect(31, 26, 36, 35, 'N').ell(33.5, 26, 3, 3, 'N').outline();
    door.rect(31, 25, 31, 35, 'A').px('A', [32, 24], [33, 23]).rect(33, 24, 33, 35, 'K').px('Y', [35, 30]);
    const lamp = part().rect(27, 25, 28, 27, 'Y').outline();
    const jetty = part().rect(27, 36, 39, 37, 'A').outline();
    jetty.rect(27, 37, 39, 37, 'N').px('N', [31, 36], [35, 36]);
    // the wheel
    const cx = 14.5, cy = 25.5;
    const wheel = part().where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= 10.6 && d >= 8.2; }, 'N');
    for (let k = 0; k < 12; k++) {
      const a = ((k * 30 + 15) * Math.PI) / 180, px = cx + Math.cos(a) * 11.6, py = cy + Math.sin(a) * 11.6;
      wheel.rect(Math.round(px - 0.5), Math.round(py - 0.5), Math.round(px + 0.5), Math.round(py + 0.5), 'N');
    }
    wheel.outline();
    for (let k = 0; k < 8; k++) { const a = (k * 45 * Math.PI) / 180; wheel.line(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 'N'); }
    wheel.arc(cx, cy, 9.6, 9.6, 185, 265, 'A');
    const hub = part().circ(cx, cy, 2, 'S').outline();
    hub.px('W', [14, 24]);
    s.draw(chim).draw(mill).draw(roof).draw(door).draw(lamp).draw(jetty).draw(wheel).draw(hub);
    // the stream, running under the wheel
    s.rect(0, 39, 26, 43, 'B').rect(27, 40, 43, 43, 'B');
    s.px('W', [4, 38], [5, 38], [8, 39], [9, 39], [13, 38], [14, 39], [15, 39], [19, 39], [20, 38], [24, 38], [25, 39], [11, 40], [17, 40]);
    for (const [x, y, w] of [[1, 41, 4], [8, 42, 5], [18, 41, 4], [24, 43, 5], [28, 42, 4], [2, 43, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    const peep = part().rows(35, 40, ['.OO.OO.', 'OKOOOKO', 'OOOOOOO']).outline();
    peep.where((x, y) => y > 42, '.');
    return s.draw(peep).px('W', [32, 43], [33, 43], [43, 43]).px('C', [35, 43], [36, 43], [37, 43], [38, 43], [39, 43], [40, 43], [41, 43]);
  }],

  ['schoolhouse', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 10, 'W').cloud(38, 7, 9, 'W');
    s.band(37, 43, 'G');
    for (let x = 0; x < S; x += 4) s.rect(x + 1, 31, x + 2, 37, 'W').px('S', [x + 2, 32], [x + 2, 33], [x + 2, 35], [x + 2, 36]);
    s.rect(0, 34, S - 1, 34, 'W').band(38, 38, 'D').band(37, 37, 'G');
    tuft(s, 12, 42); tuft(s, 28, 42); flower(s, 9, 41); flower(s, 30, 41, 'R');
    const h = pitch(part().rect(7, 24, 36, 39, 'R'), 21.5, 14, 10, 'W');
    h.rect(20, 14, 23, 14, 'W').rect(18, 15, 25, 15, 'W');
    pitch(h, 21.5, 16, 8, 'R').rect(17, 40, 26, 40, 'S').outline();
    h.edge('R', 'U', 'r', { against: 'K', depth: 2 }).edge('W', 'S', 'b', { against: 'R' });
    // round window, two tall windows and the door
    h.circ(21.5, 19.5, 2.9, 'W').rect(21, 19, 22, 20, 'C');
    for (const x of [9, 28]) {
      h.rect(x, 27, x + 6, 33, 'W').rect(x + 1, 28, x + 5, 32, 'C').rect(x + 3, 28, x + 3, 32, 'W').rect(x + 1, 30, x + 5, 30, 'W');
      h.rect(x - 1, 34, x + 7, 34, 'W').rect(x, 35, x + 6, 35, 'U');
    }
    h.rect(17, 29, 26, 39, 'W').ell(21.5, 29.5, 4.5, 3, 'W').rect(18, 30, 25, 39, 'B').rect(20, 28, 23, 28, 'C');
    h.rect(19, 31, 20, 34, 'V').rect(23, 31, 24, 34, 'V').rect(19, 36, 20, 38, 'V').rect(23, 36, 24, 38, 'V').px('Y', [21, 35], [22, 35]);
    // the bell
    const bel = pitch(part().rect(16, 7, 27, 13, 'W'), 21.5, 3, 4, 'B').rect(15, 6, 28, 6, 'B').outline();
    bel.edge('B', 'V', 'br', { against: 'K' }).rect(18, 8, 25, 12, 'V');
    bel.rows(19, 8, ['..YY..', '.YYYY.', '.YYYO.', 'YYYYOO', '..KK..']).px('W', [20, 9]);
    const bush = part().circ(4, 37.5, 3.2, 'G').outline();
    bush.shade('G', 'D').px('R', [3, 36], [5, 38]);
    const pupil = frog(33, 35, 'Y', 'O');
    pupil.rect(40, 37, 41, 39, 'N').px('K', [42, 37], [42, 38], [42, 39], [40, 40], [41, 40], [40, 36], [41, 36]);
    return s.draw(h).draw(bel).draw(bush).draw(pupil);
  }],
];
