// Froglien, first half: up in space. Astronauts, comets, moon machines and the things that float about up there.
// 32 x 32, seven to ten colours each. Froglien himself is not in these: he stars in the other half.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Stars on the sky: plain dots, and plus-shaped twinkles.
const stars = (s, c, dots, twinkles = []) => {
  s.px(c, ...dots);
  for (const [x, y] of twinkles) s.twinkle(x, y, c);
  return s;
};

export const pictures = [
  ['frog astronaut', () => {
    const s = scene(S, S, 'V');
    stars(s, 'Y', [[2, 4], [28, 2], [1, 20], [30, 13], [25, 4], [6, 1]], [[28, 8]]);
    const earth = part().circ(26, 33, 11, 'B');
    earth.where((x, y) => earth.get(x, y) && (((x - 25) / 3.6) ** 2 + ((y - 25) / 2.2) ** 2 <= 1 || ((x - 31) / 4) ** 2 + ((y - 30) / 3) ** 2 <= 1), 'G');
    earth.rect(27, 26, 31, 26, 'W').rect(29, 25, 31, 25, 'W').rect(22, 29, 27, 29, 'W').rect(24, 30, 26, 30, 'W');
    s.draw(earth.outline());
    // the ribbed hose, curling away behind him
    const hose = part(), path = [[9, 24], [8, 24], [7, 24], [6, 23], [5, 23], [4, 23], [3, 24], [2, 25], [2, 26], [3, 27], [4, 28], [5, 28], [6, 29], [6, 30], [5, 31]];
    path.forEach(([x, y], i) => hose.set(x, y, i % 3 === 2 ? 'Y' : 'O'));
    s.draw(hose.outline());
    // body: legs, arms, then the trunk
    const legs = part();
    capsule(legs, 11.5, 25, 10.5, 28.5, 2, 'W'); capsule(legs, 17.5, 25, 19.5, 28, 2, 'W');
    s.draw(legs.outline().shade('W').swap('W', 'O', (x, y) => y === 27).swap('S', 'O', (x, y) => y === 27));
    const arms = part();
    capsule(arms, 9, 21, 3.5, 16.5, 1.9, 'W'); capsule(arms, 20, 20.5, 27, 17.5, 1.9, 'W');
    arms.outline().shade('W');
    const cuff = (x, y) => (x < 9 && (x + y === 24 || x + y === 25)) || x === 24;
    arms.swap('W', 'O', cuff).swap('S', 'O', cuff);
    s.draw(arms);
    const trunk = part().rrect(9, 18, 20, 26, 2, 'W').outline().shade('W', 'S', { depth: 2 });
    trunk.rows(12, 21, ['KKKKKK', 'KOYYCK', 'KOSSCK', 'KKKKKK']);
    s.draw(trunk);
    // the helmet, with his face in the visor
    const hat = part().ell(14.5, 10, 9.9, 9.4, 'W').outline().shade('W', 'S', { depth: 2 });
    hat.ell(14.5, 10.6, 8.4, 7.9, 'K').ell(14.5, 10.6, 7.5, 7, 'C');
    const face = part().rows(8, 5, [
      '..GGG....GGG..',
      '.GKKKG..GKKKG.',
      '.GKWKG..GKWKG.',
      '.GKKKGGGGKKKG.',
      '.GGGGGGGGGGGG.',
      'GGGGGGGGGGGGGG',
      'GMMGGGGGGGGMMG',
      'GMMKGGGGGGKMMG',
      '.GGGKKKKKKGGG.',
      '..GGGGGGGGGG..',
      '....GGGGGG....',
    ]);
    face.where((x, y) => face.get(x, y) && ((x - 14.5) / 7.5) ** 2 + ((y - 10.6) / 7) ** 2 > 1, '.');
    hat.draw(face).px('W', [8, 8], [8, 9]);
    s.draw(hat);
    return s;
  }],
  ['comet with a grumpy face', () => {
    const s = scene(S, S, 'P');
    stars(s, 'Y', [[2, 3], [9, 3], [30, 29], [2, 30], [23, 30]], [[5, 7], [27, 25]]);
    const tail = part().poly([[4, 14], [8, 8], [17, 2], [31, -2], [25, 3], [33, 4], [27, 8], [33, 12], [27, 14], [31, 20], [24, 20], [18, 27]], 'B').outline();
    const mid = part().poly([[6, 14], [11, 8], [19, 4], [27, 1], [22, 6], [31, 6], [24, 10], [29, 14], [23, 15], [26, 19], [18, 23]], 'C');
    const core = part().poly([[9, 13], [14, 8], [22, 4], [18, 9], [26, 8], [20, 12], [25, 15], [17, 17]], 'W');
    s.draw(tail.draw(mid).draw(core));
    s.px('M', [29, 1], [30, 1], [21, 22], [22, 22], [22, 23], [27, 22], [28, 22], [13, 0], [14, 0], [15, 0], [25, 29], [26, 29], [27, 29]);
    const ball = part().circ(11.5, 20, 9.4, 'C').outline();
    crescent(ball, 'C', 'B', 11.5, 20, 9.4, 9.4, 2);
    ball.rows(5, 15, [
      'KKK......KKK',
      '.KKKK..KKKK.',
      '.WWKK..KKWW.',
      '.WKKW..WKKW.',
      '.WKKW..WKKW.',
      '..WW....WW..',
      'MM........MM',
      'MM..KKKK..MM',
      '...K....K...',
    ]);
    ball.glint(6, 13, 'W', 3).px('B', [9, 13], [10, 13], [10, 12], [15, 27], [8, 27], [7, 26], [8, 26]);
    s.draw(ball);
    return s;
  }],
  ['moon lander', () => {
    const s = scene(S, S, 'V');
    stars(s, 'W', [[3, 3], [29, 12], [2, 15], [27, 2], [8, 1]], [[4, 9], [28, 7]]);
    const hill = (x) => 25 - 1.7 * Math.sin((x + 2) / 8);
    s.where((x, y) => y >= hill(x), 'S').where((x, y) => y >= hill(x) && y < hill(x) + 1, 'W');
    // two craters, lit on the far lip
    s.rect(11, 29, 20, 29, 'V').rect(10, 30, 21, 30, 'V').rect(11, 31, 20, 31, 'W').rect(0, 29, 2, 29, 'V').rect(0, 30, 1, 30, 'W').rect(29, 26, 31, 26, 'V').rect(30, 27, 31, 27, 'W');
    // thin legs with a strut and a flat foot
    const legs = part();
    for (const X of [(x) => x, (x) => 31 - x]) {
      legs.line(X(7), 15, X(4), 27, 'O').line(X(9), 21, X(5), 24, 'O');
      for (let x = 2; x <= 6; x++) legs.set(X(x), 28, 'Y');
    }
    s.draw(legs.outline());
    s.draw(part().poly([[14, 22], [17, 22], [19, 26], [12, 26]], 'R').outline().shade('R'));
    // a dish and a mast on the roof
    s.draw(part().rect(12, 1, 12, 4, 'S').outline().px('R', [12, 1], [12, 2]));
    s.draw(part().rows(17, 1, ['W....W', '.WWWW.', '..SS..']).outline());
    // the silver cabin: a round window and a thruster on each side
    const top = part().poly([[11, 5], [20, 5], [23, 8], [23, 11], [21, 13], [10, 13], [8, 11], [8, 8]], 'W').outline().shade('W', 'S', { depth: 2 });
    top.rows(12, 6, ['..KKKK..', '.KCCCCK.', 'KCWWCCCK', 'KCWCCCCK', '.KCCCCK.', '..KKKK..']);
    s.draw(part().rect(5, 8, 7, 10, 'R').rect(24, 8, 26, 10, 'R').outline().shade('R'));
    s.draw(top);
    // the gold foil box: three faces, crinkled
    const low = part().poly([[8, 14], [23, 14], [25, 16], [25, 20], [23, 22], [8, 22], [6, 20], [6, 16]], 'Y').outline();
    low.swap('Y', 'O', (x) => x > 20).swap('Y', 'O', (x, y) => y > 20);
    low.rect(10, 14, 10, 22, 'O').rect(20, 14, 20, 22, 'O');
    low.line(12, 18, 15, 15, 'O').line(15, 19, 18, 16, 'O').px('O', [7, 18], [8, 17], [13, 20], [14, 20]).px('W', [7, 15], [8, 15], [12, 15], [13, 15], [11, 16]);
    low.line(22, 18, 24, 16, 'Y');
    s.draw(low);
    return s;
  }],
  ['moon buggy', () => {
    const s = scene(S, S, 'B');
    stars(s, 'W', [[11, 1], [30, 9], [22, 2], [1, 12]], [[26, 5]]);
    // moon ground, with the crater it has just jumped
    s.where((x, y) => y >= 26 + 1.2 * Math.sin((x - 4) / 5), 'S');
    s.ell(18, 29.5, 9, 2.2, 'V').rect(12, 31, 24, 31, 'W');
    // dust kicked up behind
    s.circ(1, 26, 2.2, 'W').circ(4, 28.5, 1.6, 'W').circ(0, 21.5, 1.3, 'W');
    // the dish on its mast
    s.draw(part().line(5, 9, 6, 15, 'S').outline());
    s.draw(part().rows(1, 4, ['WWWWWWWWW', '.WWWWWWS.', '..WWWSS..', '...SSS...']).outline().px('R', [5, 1], [5, 2], [5, 3], [4, 1], [6, 1]));
    // the driver, in a gold visor
    const man = part().rrect(12, 10, 18, 17, 2, 'W').outline().shade('W', 'S', { depth: 2 });
    s.draw(man);
    s.draw(part().line(17, 13, 21, 12, 'W', 2).outline().shade('W'));
    s.draw(part().circ(15.5, 7, 4.2, 'W').outline().shade('W').rows(14, 5, ['.KKKK', 'KYYYY', 'KYYOO', 'KOOOO', '.KKKK']).px('W', [15, 6]));
    // steering stick, hull and mudguards
    s.draw(part().rect(22, 11, 22, 14, 'S').rect(21, 10, 23, 10, 'Y').outline());
    const hull = part().poly([[2, 16], [11, 15], [13, 17], [19, 16], [22, 13], [28, 12], [30, 14], [29, 17], [18, 21], [4, 21]], 'R').outline().shade('R', 'U', { depth: 2 });
    hull.px('W', [3, 16], [4, 16], [23, 14], [24, 13]).line(12, 19, 19, 18, 'O');
    s.draw(hull);
    for (const [x, y] of [[7.5, 22.5], [24.5, 19.5]]) {
      const w = part().circ(x, y, 4.9, 'S').outline();
      const d = (px, py) => Math.hypot(px - x, py - y);
      w.where((px, py) => d(px, py) <= 3.7 && (Math.round(px - x + 0.5) + Math.round(py - y + 0.5)) % 2 === 0, 'K');
      w.where((px, py) => d(px, py) <= 4.9 && d(px, py) > 3.7 && px + py < x + y + 4, 'W');
      w.rect(x - 0.5, y - 0.5, x + 0.5, y + 0.5, 'Y').px('W', [x - 0.5, y - 0.5]);
      s.draw(w);
    }
    return s;
  }],
  ['bubble blaster', () => {
    const s = scene(S, S, 'Y');
    s.band(23, 31, 'O');
    for (const [x, y] of [[16, 3], [14, 28]]) s.twinkle(x, y, 'W');
    s.px('W', [30, 17], [1, 3], [20, 6], [1, 20], [11, 26], [30, 30], [18, 30]);
    // the trigger guard, the trigger, then the handle
    s.draw(part().stroke([[15, 16], [15, 17], [15, 18], [15, 19], [15, 20], [14, 21], [13, 22], [12, 22], [11, 22], [10, 22], [9, 22]], 'S').outline());
    s.px('K', [12, 17], [12, 18], [12, 19], [11, 19]);
    s.draw(part().poly([[5, 15], [10, 15], [7, 28], [2, 28]], 'B').outline().shade('B', 'V').px('C', [5, 18], [5, 19], [6, 18]).px('V', [5, 21], [6, 21], [7, 21], [4, 24], [5, 24], [6, 24]));
    // the fin on top
    s.draw(part().rows(3, 1, ['BB.....', 'BCB....', 'BCBB...', '.BCBV..', '.BBBBV.', '..BBBBV']).outline());
    // the barrel: two discs getting smaller, and a round tip
    s.draw(part().rect(12, 10, 21, 12, 'R').outline());
    s.draw(part().rrect(14, 6, 15, 16, 1, 'W').outline().edge('W', 'S', 'b', { depth: 4 }));
    s.draw(part().rrect(17, 8, 18, 14, 0, 'W').outline().edge('W', 'S', 'b', { depth: 3 }));
    s.draw(part().rows(20, 9, ['.RR.', 'RRRR', 'RRRU', 'RRUU', '.UU.']).outline().px('W', [21, 10]));
    // the fat round body
    const gun = part().ell(7, 11, 5.9, 5.6, 'R').outline().shade('R', 'U', { depth: 2 }).glint(4, 8, 'W', 3);
    s.draw(gun.rows(6, 9, ['..Y..', '.YYY.', 'YYYYY', '.YYY.', '..Y..']));
    // the bubbles
    const bubble = (x, y, r, shine) => {
      const b = part().circ(x, y, r, 'C').outline('B');
      s.draw(b.px('W', ...shine));
    };
    bubble(28, 13, 1.5, [[27, 12]]);
    bubble(26, 4, 2.4, [[25, 3], [26, 3], [25, 4]]);
    bubble(24.5, 23.5, 5, [[22, 21], [23, 20], [22, 20], [21, 22], [27, 26]]);
    return s;
  }],
  ['space helmet', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 6, 5, { x0: 1, y0: 2 });
    s.draw(part().rrect(0, 10, 4, 17, 1, 'O').rrect(27, 10, 31, 17, 1, 'O').outline().shade('O', 'R'));
    // the collar
    const ring = part().rrect(5, 23, 26, 29, 2, 'W').outline().shade('W', 'S', { depth: 2 });
    ring.rect(5, 26, 26, 26, 'K').rect(5, 27, 26, 27, 'R').px('K', [15, 27], [16, 27], [15, 28], [16, 28]);
    s.draw(ring);
    const dome = part().circ(15.5, 13, 12.4, 'W').outline().shade('W', 'S', { depth: 2 });
    dome.circ(15.5, 13, 10.7, 'K').circ(15.5, 13, 9.8, 'V');
    // what it can see: a ringed planet, a little moon, stars
    const planet = part().circ(18, 14.5, 4.4, 'O').outline();
    planet.rect(14, 12, 19, 12, 'Y').rect(15, 11, 18, 11, 'Y').rect(14, 16, 22, 16, 'R').rect(18, 18, 20, 18, 'R');
    const band = part().line(10, 18, 26, 11, 'Y', 1);
    dome.draw(planet).draw(band).px('Y', [11, 18], [24, 11]);
    dome.where((x, y) => (x - 15.5) ** 2 + (y - 13) ** 2 > 9.8 ** 2 && 'YOR'.includes(dome.get(x, y)), 'K');
    dome.px('W', [13, 21], [17, 20], [22, 8], [16, 5], [12, 14]).twinkle(18, 7, 'W');
    // the shine on the glass
    dome.arc(15.5, 13, 8, 8, 185, 250, 'C', 2).px('C', [18, 21], [19, 21], [20, 20], [21, 19]).px('W', [9, 8], [10, 7], [9, 9]);
    s.draw(dome);
    return s;
  }],
  ['flag on the moon', () => {
    const s = scene(S, S, 'K');
    stars(s, 'W', [[2, 3], [30, 13], [2, 21]], []);
    stars(s, 'Y', [[30, 1], [2, 13], [11, 20], [15, 22]]);
    // the Earth coming up
    const earth = part().circ(23.5, 25, 7.8, 'B');
    earth.ell(20, 22, 2.6, 2, 'G').ell(28, 24, 2.4, 2.4, 'G').rect(22, 19, 27, 19, 'W').rect(23, 20, 25, 20, 'W').rect(22, 24, 25, 24, 'W');
    crescent(earth, 'B', 'V', 23.5, 25, 7.8, 7.8, 2);
    s.draw(earth);
    const hill = (x) => 25.5 - 1.6 * Math.sin((x - 2) / 7);
    s.where((x, y) => y >= hill(x), 'S').where((x, y) => y >= hill(x) && y < hill(x) + 1, 'W');
    // boot prints: sole and heel
    for (const [x, y] of [[9, 27], [13, 29], [18, 27], [22, 30], [27, 28]]) s.rows(x, y, ['VV.V', 'VV.V']);
    // pole and flag
    s.draw(part().rect(4, 3, 5, 28, 'W').edge('W', 'S', 'r').outline().rect(4, 1, 5, 2, 'Y'));
    const wave = (x) => Math.round(1.3 * Math.sin((x - 7) / 3.4));
    const flag = part().where((x, y) => x >= 7 && x <= 28 && y >= 3 + wave(x) && y <= 16 + wave(x), 'G').outline('W');
    flag.swap('G', 'D', (x) => x >= 26).edge('G', 'D', 'b', { against: 'W' });
    // a white moon with the lily pad on it
    flag.circ(16.5, 9.5, 5.9, 'W').circ(16.5, 9.5, 4.8, 'D');
    flag.poly([[17, 9], [23, 6], [23, 10]], 'W').line(16, 10, 13, 7, 'G').line(16, 10, 14, 13, 'G').line(16, 10, 19, 13, 'G').px('G', [16, 6], [16, 7], [12, 10], [13, 10]);
    flag.rows(14, 8, ['.M.M.', 'MMYMM', '.MYM.']);
    s.draw(flag);
    return s;
  }],
  ['space station', () => {
    const s = scene(S, S, 'V');
    stars(s, 'Y', [[2, 1], [28, 0], [10, 3], [22, 22], [9, 21], [21, 5], [10, 7]], []);
    s.circ(15.5, 60, 35.6, 'C').circ(15.5, 61, 35.4, 'B');
    s.rect(3, 29, 9, 29, 'G').rect(1, 30, 11, 31, 'G').rect(19, 28, 24, 28, 'G').rect(17, 29, 26, 29, 'G').rect(20, 30, 24, 30, 'G').rect(11, 27, 15, 27, 'W').rect(25, 31, 30, 31, 'W').rect(27, 30, 31, 30, 'W');
    // the long girder, and the wings on it
    s.draw(part().rect(1, 12, 30, 13, 'S').outline().rect(1, 12, 30, 12, 'W'));
    for (const x of [1, 25]) for (const y of [2, 15]) {
      const wing = part().rect(x, y, x + 5, y + 8, 'B').outline();
      for (const yy of [y + 2, y + 5]) wing.swap('B', 'V', (px, py) => py === yy);
      for (const yy of [y, y + 3, y + 6]) wing.px('C', [x, yy], [x + 1, yy], [x + 2, yy], [x, yy + 1], [x + 1, yy + 1]);
      s.draw(wing);
    }
    // the modules: a cross of fat white cans
    s.draw(part().rrect(9, 9, 22, 16, 2, 'W').outline().shade('W', 'S', { depth: 2 }));
    s.draw(part().rect(13, 1, 18, 3, 'O').outline());
    const can = part().rrect(12, 4, 19, 23, 2, 'W').outline().shade('W', 'S', { depth: 2 });
    can.rect(12, 7, 19, 7, 'K').rect(12, 18, 19, 18, 'K').rect(13, 20, 14, 21, 'Y').rect(16, 20, 17, 21, 'Y');
    can.rows(12, 9, ['..KKKK..', '.KCCCCK.', 'KCWWCCCK', 'KCWCCCBK', 'KCCCCCBK', '.KCBBBK.', '..KKKK..']);
    s.draw(can);
    return s;
  }],
  ['black hole', () => {
    const s = scene(S, S, 'U');
    stars(s, 'W', [[13, 2], [20, 3], [2, 10], [3, 20], [30, 12], [12, 30], [1, 30], [19, 29]]);
    const cx = 15.5, cy = 15.5, TAU = Math.PI * 2;
    const phase = (x, y) => { const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); return { r, f: ((((a - 2.1 * Math.log(r + 0.01)) / TAU) * 3) % 1 + 1) % 1 }; };
    const disc = part();
    disc.where((x, y) => { const { r, f } = phase(x, y); return r < 8.4 + 7.8 * Math.max(0, 1 - Math.abs(f - 0.4) / 0.42); }, 'O');
    disc.outline();
    disc.where((x, y) => { const { f } = phase(x, y); return disc.get(x, y) === 'O' && f > 0.42 && f < 0.95; }, 'M');
    disc.edge('O', 'R', 'br', { against: 'K' });
    disc.circ(cx, cy, 6.6, 'Y').circ(cx, cy, 5.3, 'K');
    s.draw(disc);
    // small things on their way in: a planet, a star, a rocket, a rock
    s.draw(part().rows(24, 2, ['.CCC.', 'CWCCB', 'CCCCB', 'CCCBB', '.BBB.']).outline());
    s.draw(part().rows(1, 1, ['..Y..', 'YYYYY', '.YYY.', '.Y.Y.']).outline());
    s.draw(part().rows(23, 25, ['WWW...', 'WCWW..', 'WWWWR.', '.WWRRO', '..RROY']).outline());
    return s;
  }],
  ['galaxy in a jar', () => {
    const s = scene(S, S, 'G');
    s.dots('Y', 6, 5, { x0: 1, y0: 2, y1: 25 });
    s.band(26, 31, 'N').band(26, 26, 'K').band(27, 27, 'A').rect(0, 30, 31, 30, 'K');
    const jar = part().rrect(5, 8, 26, 28, 5, 'V').rect(9, 6, 22, 9, 'V').outline();
    jar.edge('V', 'C', 'tlbr', { against: 'K' });
    const spin = (x, y) => { const dx = x - 15.5, dy = (y - 17.5) * 1.2, r = Math.hypot(dx, dy); return { r, f: ((((Math.atan2(dy, dx) - 0.36 * r) / Math.PI) % 1) + 1) % 1 }; };
    jar.where((x, y) => { const { r, f } = spin(x, y); return jar.get(x, y) === 'V' && r < 9.4 && f < 0.62; }, 'P');
    jar.where((x, y) => { const { r, f } = spin(x, y); return jar.get(x, y) === 'P' && r < 8.2 && f > 0.18 && f < 0.42; }, 'M');
    jar.circ(15.5, 17.5, 2.4, 'M').circ(15.5, 17.5, 1.6, 'W');
    jar.px('W', [9, 11], [21, 11], [23, 24], [8, 23], [15, 10], [12, 25], [23, 14], [19, 26]);
    jar.rect(7, 13, 7, 18, 'W').px('W', [8, 11], [7, 12], [8, 12], [7, 20]);
    s.draw(jar);
    s.draw(part().rect(8, 6, 23, 7, 'C').outline().px('W', [9, 6], [10, 6], [11, 6]).px('W', [8, 7]));
    const cork = part().rrect(10, 1, 21, 4, 1, 'A').outline().shade('A', 'N').px('N', [13, 2], [17, 3], [15, 1]);
    s.draw(cork);
    return s;
  }],
  ['alien plant', () => {
    const s = scene(S, S, 'O');
    s.circ(15.5, 14, 14, 'Y');
    s.band(28, 31, 'V').band(28, 28, 'K');
    // curling stems and a tendril on each side
    const stem = (t, ...segs) => { const l = part(); for (const g of segs) l.curve(...g, 'P', t); s.draw(l.outline().shade('P', 'V')); };
    stem(2, [[11.5, 24], [12, 20], [5.5, 18]]);
    stem(2, [[19.5, 24], [19, 20], [25.5, 18]]);
    stem(2, [[15.5, 24], [12.5, 19], [16, 17]], [[16, 17], [18, 15], [15.5, 12]]);
    s.draw(part().stroke([[8, 24], [7, 23], [6, 22], [5, 22], [4, 22], [3, 23], [2, 24], [2, 25], [3, 26], [4, 26], [5, 25]], 'P').outline());
    s.draw(part().stroke([[23, 24], [24, 23], [25, 22], [26, 22], [27, 22], [28, 23], [29, 24], [29, 25], [28, 26], [27, 26], [26, 25]], 'P').outline());
    // the eyeball flowers: wide awake, or half way through a blink
    const petals = ['..MMM.MMM..', '.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', '.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', '.MMMMMMMMM.', '..MMM.MMM..'];
    const open = ['.WWWWW.', 'WWGGGWW', 'WGWKKGW', 'WGKKKGW', 'WGKKKGW', 'WWGGGWW', '.WWWWW.'], blink = ['.PPPPP.', 'PPPPPPP', 'PPPPPPP', 'KKKKKKK', 'WGKKKGW', 'WWGGGWW', '.WWWWW.'];
    const flower = (x, y, eye) => s.draw(part().rows(x, y, petals).outline().px('O', [x + 5, y + 1], [x + 5, y + 9], [x + 1, y + 5], [x + 9, y + 5], [x + 2, y + 2], [x + 8, y + 2], [x + 2, y + 8], [x + 8, y + 8], [x + 1, y + 1], [x + 9, y + 1], [x + 1, y + 9], [x + 9, y + 9]).rows(x + 2, y + 2, eye));
    flower(1, 7, open); flower(20, 7, blink); flower(10, 1, open);
    // the pot
    s.draw(part().poly([[10, 24], [21, 24], [20, 30], [11, 30]], 'C').outline().shade('C', 'B', { depth: 2 }).px('W', [12, 26], [12, 27]));
    s.draw(part().rect(9, 22, 22, 23, 'C').outline().shade('C', 'B').px('W', [10, 22], [11, 22], [12, 22]));
    return s;
  }],
  ['control panel', () => {
    const s = scene(S, S, 'V');
    stars(s, 'W', [[4, 4], [11, 7], [8, 9], [27, 9], [16, 4], [18, 9]], [[12, 4]]);
    s.draw(part().rows(20, 3, ['..OOO..', '.OYYOO.', 'OYOOOOR', 'OOOOOOR', 'OOOOORR', '.OOORR.', '..RRR..']));
    // window frame
    s.rect(0, 0, 31, 0, 'S').rect(0, 0, 1, 11, 'S').rect(30, 0, 31, 11, 'S').rect(2, 1, 29, 1, 'K').rect(2, 1, 2, 11, 'K').rect(29, 1, 29, 11, 'K').px('W', [0, 0], [1, 0], [0, 1]);
    // the desk, in two steps
    s.rect(0, 11, 31, 31, 'O').rect(0, 11, 31, 11, 'K').rect(0, 12, 31, 12, 'Y').rect(0, 22, 31, 22, 'K').rect(0, 23, 31, 23, 'Y');
    // a round dial on each side of a little green screen
    for (const x of [2, 22]) {
      const d = part().rows(x, 13, ['..WWWW..', '.WWKKWW.', 'WWWWWWWW', 'WKWWWWKW', 'WKWWWWKS', 'WWWWWWWS', '.WWWWSS.', '..SSSS..']).outline();
      if (x === 2) d.px('R', [5, 17], [6, 17], [6, 16], [7, 16], [7, 15]); else d.px('R', [25, 17], [26, 17], [25, 16], [24, 16], [24, 15]);
      s.draw(d);
    }
    const screen = part().rect(12, 14, 19, 19, 'K').outline('S');
    screen.px('G', [12, 17], [13, 16], [13, 17], [14, 15], [14, 16], [15, 15], [16, 16], [16, 17], [17, 18], [17, 17], [18, 17], [18, 16], [19, 16]);
    s.draw(screen);
    // a keypad of blinking buttons
    s.rect(9, 24, 22, 30, 'K');
    ['RYG', 'CRC'].forEach((row, r) => [[10, 12], [14, 17], [19, 21]].forEach(([x0, x1], c) => s.rect(x0, 25 + r * 3, x1, 26 + r * 3, row[c])));
    s.px('W', [10, 25], [14, 25], [19, 25], [10, 28], [19, 28], [14, 28]);
    // a lever on each side, one pushed and one pulled
    for (const [x, y] of [[3, 21], [25, 24]]) {
      s.draw(part().rect(x - 1, 29, x + 4, 30, 'S').outline().rect(x, 29, x + 3, 29, 'W'));
      s.draw(part().rect(x + 1, y + 3, x + 2, 29, 'S').outline());
      s.rect(x + 1, 29, x + 2, 29, 'S').draw(part().rrect(x, y, x + 3, y + 3, 1, 'R').outline().px('W', [x + 1, y], [x, y + 1]));
    }
    return s;
  }],
  ['sleepy planet', () => {
    const s = scene(S, S, 'V');
    stars(s, 'W', [[2, 29], [28, 31], [1, 12], [10, 1], [30, 3]], [[29, 20]]);
    // two moons
    s.draw(part().circ(5, 5.5, 4, 'Y').circ(7.4, 4.2, 3.2, '.').outline().shade('Y'));
    s.draw(part().circ(28, 26, 1.8, 'O').outline().px('Y', [27, 25]));
    const ball = part().circ(14.5, 19.5, 11.2, 'G').outline();
    ball.where((x, y) => ball.get(x, y) === 'G' && (((x - 4) / 3.4) ** 2 + ((y - 24) / 2.6) ** 2 <= 1 || ((x - 15) / 4) ** 2 + ((y - 30) / 1.8) ** 2 <= 1 || ((x - 25) / 3) ** 2 + ((y - 18) / 2.4) ** 2 <= 1), 'D');
    crescent(ball, 'G', 'D', 14.5, 19.5, 11.2, 11.2, 2);
    ball.rows(6, 20, ['K...K.....K...K', '.KKK.......KKK.', '...............', 'MM...........MM', 'MM....KK.....MM', '......KK.......']);
    s.draw(ball);
    // the nightcap: striped, flopped over to one side, with a brim and a bobble of cloud
    const cone = part().poly([[7, 13], [9, 7], [13, 3], [18, 1], [23, 2], [27, 6], [28, 9], [25, 8], [22, 7], [21, 13]], 'W').outline().shade('W', 'S');
    cone.where((x, y) => 'WS'.includes(cone.get(x, y) || '-') && (x * 0.9 - y * 0.8 + 40) % 6 < 2.6, 'C');
    s.draw(cone);
    const brim = part();
    for (const [x, y, r] of [[4.6, 15, 2.5], [8.4, 12.8, 2.7], [12.6, 11.6, 2.8], [17, 11.6, 2.8], [21.2, 12.8, 2.7], [24.8, 15, 2.5]]) brim.circ(x, y, r, 'S').where((px, py) => Math.hypot(px - x, py - y) <= r && Math.hypot(px - x + 0.6, py - y + 0.9) <= r, 'W');
    s.draw(brim.outline());
    s.draw(part().rows(26, 9, ['.WWW.', 'WWWWS', 'WWWWS', 'WWWSS', '.SSS.']).outline());
    return s;
  }],
  ['jet pack', () => {
    const s = scene(S, S, 'C');
    s.circ(15.5, 29, 2.6, 'W').circ(12, 31, 2.4, 'W').circ(19, 31, 2.4, 'W').circ(0, 27.5, 2.6, 'W').circ(2, 30, 2.4, 'W').circ(31, 27.5, 2.6, 'W').circ(29, 30, 2.4, 'W').band(31, 31, 'W').circ(1, 3, 1.6, 'W').rect(29, 1, 31, 2, 'W');
    // strap loops, one out to each side
    s.draw(part().arc(5, 10.5, 4, 6.6, 90, 270, 'N', 2).outline()).draw(part().arc(26, 10.5, 4, 6.6, -90, 90, 'N', 2).outline());
    // the back plate, with a dial
    s.draw(part().rect(12, 5, 19, 15, 'B').outline().px('C', [13, 5], [14, 5], [15, 5]));
    for (const x of [8, 23]) {
      // a flame, a nozzle and a tank
      const f = part().poly([[x - 3.6, 21], [x + 3.6, 21], [x + 4, 25], [x + 1.5, 28], [x, 32], [x - 1.5, 28], [x - 4, 25]], 'O').outline();
      f.poly([[x - 2, 21], [x + 2, 21], [x + 2.2, 24.5], [x, 29], [x - 2.2, 24.5]], 'Y').poly([[x - 1, 21], [x + 1, 21], [x + 0.6, 24.5], [x - 0.6, 24.5]], 'W');
      s.draw(f);
      s.draw(part().poly([[x - 2, 18], [x + 2, 18], [x + 4, 21], [x - 4, 21]], 'S').outline().px('W', [x - 2, 19], [x - 3, 20], [x - 3, 21]));
      const tank = part().rrect(x - 4, 1, x + 4, 17, 4, 'R').outline().shade('R', 'U', { depth: 2 });
      tank.rect(x - 4, 12, x + 4, 14, 'Y').rect(x - 4, 11, x + 4, 11, 'K').rect(x - 4, 15, x + 4, 15, 'K').rect(x + 3, 12, x + 4, 14, 'O');
      tank.rect(x - 2, 4, x - 2, 9, 'W').px('W', [x - 1, 3], [x - 3, 5]);
      s.draw(tank);
    }
    s.draw(part().rows(13, 7, ['.WWWW.', 'WWWRWW', 'WWRWWW', 'WWWWWS', '.WSSS.']).outline());
    return s;
  }],
  ['space dog', () => {
    const s = scene(S, S, 'D');
    stars(s, 'Y', [[1, 14], [31, 14], [5, 4], [30, 6], [24, 1], [8, 1]], [[2, 7], [29, 2], [1, 21], [30, 20]]);
    // the suit, and the red ring the helmet locks into
    s.draw(part().rrect(2, 27, 29, 34, 3, 'W').outline().shade('W', 'S', { depth: 2 }));
    const glass = part().circ(15.5, 13.5, 13, 'W').outline();
    glass.circ(15.5, 13.5, 11.9, 'C');
    s.draw(glass);
    // the dog
    s.draw(part().ell(7.5, 13, 2.6, 5.5, 'N').ell(23.5, 13, 2.6, 5.5, 'N').outline());
    const dog = part().ell(15.5, 13, 7.2, 7.4, 'A').ell(15.5, 17, 5.6, 4.6, 'A').outline();
    dog.circ(19.5, 11, 2.9, 'N').shade('A', 'N').ell(15.5, 16.8, 4.4, 3.4, 'W');
    dog.rows(11, 10, ['KW.....KW.', 'KK.....KK.', 'KK.....KK.']);
    dog.rows(14, 14, ['KKKK', 'KKKK', '.KK.', '.KK.']).px('S', [14, 14]);
    s.draw(dog);
    s.draw(part().rrect(14, 18, 17, 22, 1, 'M').outline().shade('M', 'R').px('R', [15, 19], [15, 20]));
    // the shine on the glass
    s.px('W', [10, 4], [9, 4], [9, 5], [8, 5], [7, 6], [8, 6], [6, 7], [22, 22], [23, 21], [24, 20]);
    s.draw(part().rrect(4, 24, 27, 27, 1, 'R').outline().rect(5, 24, 25, 24, 'M').rect(4, 27, 27, 27, 'S').rect(4, 26, 27, 26, 'R'));
    return s;
  }],
];
