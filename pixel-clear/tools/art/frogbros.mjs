// Frog Bros: sports day. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

// Corners of a regular polygon, first corner at angle a0 (degrees, 270 = up).
const ngon = (cx, cy, r, n, a0) => Array.from({ length: n }, (_, i) => {
  const a = ((a0 + (i * 360) / n) * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});

// A crescent of shadow down the bottom right of a ball of colour `base`.
const ballShade = (l, base, lo, cx, cy, r, off = 1.3) =>
  l.where((x, y) => l.get(x, y) === base && Math.hypot(x - (cx - off), y - (cy - off)) > r - 0.5, lo);

// Turns (x, y) into distances along and across a line through (cx, cy) at `deg` degrees.
const turned = (cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  return (x, y) => [(x - cx) * c + (y - cy) * n, -(x - cx) * n + (y - cy) * c];
};

// The other way: from along/across distances back to a pixel position.
const unturned = (cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  return (u, v) => [cx + u * c - v * n, cy + u * n + v * c];
};

export const pictures = [
  ['football', () => {
    const s = scene(S, S, 'G');
    for (let y = 4; y < S; y += 8) s.band(y, y + 3, 'D');               // mown stripes
    const ball = part().circ(11.5, 11.5, 9.3, 'W');
    ballShade(ball, 'W', 'S', 11.5, 11.5, 9.3, 1.5);
    const pat = part().poly(ngon(11.5, 11.8, 3.1, 5, -90), 'K');
    for (let i = 0; i < 5; i++) {
      const a = ((-90 + 72 * i) * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
      pat.line(11.5 + c * 3, 11.8 + n * 3, 11.5 + c * 6.6, 11.8 + n * 6.6, 'K');
      pat.poly(ngon(11.5 + c * 10, 11.8 + n * 10, 3.6, 5, 90 + 72 * i), 'K');
    }
    ball.where((x, y) => ball.get(x, y) !== null && pat.get(x, y) === 'K', 'K');
    ball.outline();
    return s.draw(ball);
  }],

  ['basketball', () => {
    const s = scene(S, S, 'P').band(19, 23, 'A').band(19, 19, 'N');
    s.twinkle(2, 3, 'W').twinkle(21, 15, 'W').px('W', [21, 2], [2, 15]);
    s.ell(12, 21.5, 7, 1.2, 'N');
    const ball = part().circ(11.5, 10.5, 9.3, 'O');
    ballShade(ball, 'O', 'R', 11.5, 10.5, 9.3, 1.5);
    const seams = part()
      .curve([10, 1], [13.5, 10.5], [10, 20], 'K')
      .curve([2, 9.5], [11.5, 13.5], [21, 9.5], 'K')
      .curve([4, 3], [9, 10.5], [4, 18], 'K')
      .curve([18.5, 2.5], [14.5, 10.5], [18.5, 18.5], 'K');
    ball.where((x, y) => ball.get(x, y) !== null && seams.get(x, y) === 'K', 'K');
    ball.outline();
    ball.px('Y', [6, 4], [7, 4], [8, 3], [6, 5], [5, 6], [5, 7]);
    return s.draw(ball);
  }],

  ['rugby ball', () => {
    const s = scene(S, S, 'C').band(19, 23, 'G').band(19, 19, 'D');
    s.rect(3, 0, 4, 19, 'W').rect(19, 0, 20, 19, 'W').rect(3, 12, 20, 13, 'W');   // the posts, far off
    const t = turned(11.5, 11.5, -35);
    const ball = part().where((x, y) => {
      const [u, v] = t(x, y);
      return Math.abs(u) <= 11 && Math.abs(v) <= 6.4 * (1 - (u / 11) ** 2) ** 0.6;
    }, 'A');
    ball.outline();
    ball.shade('A', 'N').edge('A', 'N', 'br', { against: 'N' });
    ball.where((x, y) => { const [u] = t(x, y); const c = ball.get(x, y); return (c === 'A' || c === 'N') && Math.abs(Math.abs(u) - 6.8) <= 1; }, 'W');
    ball.where((x, y) => { const [u, v] = t(x, y); return ball.get(x, y) === 'A' && Math.abs(u) < 5.2 && Math.abs(v + 1 - (u / 5.2) ** 2) <= 0.5; }, 'K');
    ball.px('W', [14, 4], [15, 4], [14, 5]);
    return s.draw(ball);
  }],

  ['space hopper', () => {
    const s = scene(S, S, 'C').band(20, 23, 'G').band(20, 20, 'D').cloud(4, 5, 7, 'W').cloud(21, 9, 6, 'W');
    const horns = part().rrect(7, 1, 9, 7, 1, 'O').rrect(14, 1, 16, 7, 1, 'O').outline();
    horns.px('R', [9, 2], [9, 3], [9, 4], [9, 5], [16, 2], [16, 3], [16, 4], [16, 5]).px('Y', [7, 2], [14, 2]);
    const ball = part().circ(11.5, 13.5, 8.3, 'O').outline();
    ballShade(ball, 'O', 'R', 11.5, 13.5, 8.3, 1.5);
    ball.px('Y', [6, 8], [7, 8], [6, 9], [5, 10], [5, 11]);
    ball.rect(8, 11, 9, 13, 'K').rect(14, 11, 15, 13, 'K').px('W', [8, 11], [14, 11]);
    ball.px('K', [7, 16], [8, 17], [9, 18], [10, 18], [11, 18], [12, 18], [13, 18], [14, 18], [15, 17], [16, 16]);
    return s.draw(horns).draw(ball);
  }],

  ['shuttlecock', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const skirt = part().poly([[2, 5], [21, 5], [14, 15], [9, 15]], 'W');
    for (const x of [3.5, 7.5, 11.5, 15.5, 19.5]) skirt.circ(x, 4.2, 1.9, 'W');
    skirt.outline();
    skirt.shade('W', 'S');
    skirt.line(5.5, 5, 9.6, 15, 'K').line(9.5, 5, 10.8, 15, 'K').line(13.5, 5, 12.2, 15, 'K').line(17.5, 5, 13.4, 15, 'K');
    skirt.px('K', [5, 4], [9, 4], [14, 4], [18, 4]);
    skirt.swap('W', 'S', (x, y) => y === 9 || y === 12).swap('S', 'W', (x, y) => (y === 9 || y === 12) && x < 6);
    const cork = part().circ(11.5, 18, 3.6, 'W').rect(8, 15, 15, 16, 'R').outline();
    cork.shade('W', 'S').px('M', [8, 15], [9, 15], [10, 15], [8, 16], [9, 16]);
    return s.draw(skirt).draw(cork);
  }],

  ['whistle', () => {
    const s = scene(S, S, 'V').dots('B', 6, 6, { x0: 2, y0: 2 });
    const cord = part().curve([19, 5], [23, 5], [23, 0], 'R', 2).outline();
    const ring = part().circ(18.5, 6, 2.4, 'S').circ(18.5, 6, 1, '.').outline();
    const w = part().circ(14, 14, 6.4, 'Y').rect(2, 8, 14, 12, 'Y').outline();
    w.shade('Y', 'O');
    ballShade(w, 'Y', 'O', 14, 14, 6.4, 1.2);
    w.rect(10, 8, 12, 9, 'K').circ(14, 14.5, 2.2, 'O').px('W', [3, 9], [4, 9], [5, 9], [10, 12], [9, 13], [9, 14]);
    s.px('W', [9, 4], [11, 3], [13, 4], [8, 2], [11, 1], [14, 2]);
    return s.draw(cord).draw(ring).draw(w);
  }],

  ['skateboard', () => {
    const s = scene(S, S, 'A').dots('W', 6, 6, { x0: 2, y0: 2 });
    const t = turned(11.5, 11.5, -45), back = unturned(11.5, 11.5, -45);
    const deck = part().where((x, y) => { const [u, v] = t(x, y); return Math.hypot(Math.max(Math.abs(u) - 7.6, 0), v) <= 4.1; }, 'B');
    deck.outline();
    deck.shade('B', 'V');
    deck.where((x, y) => { const [u, v] = t(x, y); return deck.get(x, y) === 'B' && Math.abs(u) <= 3.2 && Math.abs(v) <= 0.8; }, 'Y');
    deck.px('W', [17, 3], [18, 3], [16, 4]);
    const trucks = part().where((x, y) => { const [u, v] = t(x, y); return Math.abs(Math.abs(u) - 7) <= 0.8 && Math.abs(v) <= 5; }, 'S').outline();
    const wheels = part();
    for (const [u, v] of [[-7, -5.7], [-7, 5.7], [7, -5.7], [7, 5.7]]) { const [x, y] = back(u, v); wheels.circ(Math.round(x), Math.round(y), 1.8, 'R'); }
    wheels.outline();
    return s.draw(deck).draw(trucks).draw(wheels);
  }],

  ['scooter', () => {
    const s = scene(S, S, 'Y').band(21, 23, 'S').band(21, 21, 'W');
    s.twinkle(4, 4, 'W').px('W', [9, 9], [21, 9], [2, 11]);
    const wheel = (cx) => part().circ(cx, 18.5, 2.6, 'K').circ(cx, 18.5, 1.2, 'W').outline();
    const deck = part().rect(4, 16, 14, 17, 'R').poly([[13, 16], [16, 11], [18, 12], [15, 17]], 'R').outline();
    deck.shade('R', 'U');
    const guard = part().arc(4.5, 18.5, 3.6, 3.6, 180, 300, 'R', 1.6).outline();
    const col = part().line(19, 17, 16, 4, 'S', 2).outline();
    col.shade('S', 'V');
    const bar = part().rrect(12, 2, 19, 4, 1, 'B').outline();
    bar.shade('B', 'V').px('W', [13, 2], [14, 2]);
    return s.draw(deck).draw(guard).draw(col).draw(wheel(4.5)).draw(wheel(19.5)).draw(bar);
  }],

  ['roller skate', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    const wheels = part().circ(7.5, 19.5, 2.5, 'Y').circ(16.5, 19.5, 2.5, 'Y').outline();
    wheels.shade('Y', 'O').px('K', [7, 19], [16, 19]);
    const stop = part().rect(20, 16, 21, 18, 'R').outline();
    const boot = part().rows(4, 2, [
      '.WWWWWWW........',
      '.WWWWWWW........',
      '.WWWWWWW........',
      '.WWWWWWW........',
      '.WWWWWWWW.......',
      '.WWWWWWWWW......',
      '.WWWWWWWWWWW....',
      '.WWWWWWWWWWWWW..',
      '.WWWWWWWWWWWWWW.',
      '.WWWWWWWWWWWWWWW',
      '.WWWWWWWWWWWWWWW',
      '.WWWWWWWWWWWWWWW',
      'BBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBB',
    ]).outline();
    boot.shade('W', 'S');
    boot.rect(5, 2, 11, 3, 'B').px('R', [11, 6], [12, 7], [13, 8], [14, 9], [10, 5], [10, 7], [11, 8], [12, 9], [13, 10]);
    boot.star(8, 10.5, 2.4, 'R');
    return s.draw(wheels).draw(stop).draw(boot);
  }],

  ['trainers', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const shoe = (x, y) => {
      const l = part().rows(x, y, [
        '.RRRR............',
        'RRRRRR...........',
        'RRRRRRRR.........',
        'RRRRRRRRRR.......',
        'RRRRRRRRRRRRR....',
        'RRRRRRRRRRRRRRR..',
        'RRRRRRRRRRRRRRRR.',
        'WWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWW',
      ]).outline();
      l.shade('R', 'U').shade('W', 'S').rows(x, y, [
        '.YYYY............',
        'Y................',
        '......W..........',
        '....W...W........',
        '...W..W...W......',
        '..W..W..W.....WW.',
        '.............WWW.',
      ]);
      return l;
    };
    return s.draw(shoe(5, 2)).draw(shoe(2, 12));
  }],

  ['skipping rope', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const rope = part().arc(11.5, 9, 7, 11, 0, 180, 'Y', 2.7).outline();
    rope.where((x, y) => rope.get(x, y) === 'Y' && Math.floor((x + y * 2) / 3) % 2 === 0, 'O');
    const grip = part().poly([[1, 1], [5, 1], [7, 10], [3, 10]], 'R').mirror(11.5).outline();
    grip.shade('R', 'U').rect(2, 3, 5, 3, 'W').rect(3, 8, 6, 8, 'W').rect(18, 3, 21, 3, 'W').rect(17, 8, 20, 8, 'W');
    return s.draw(rope).draw(grip);
  }],

  ['medal', () => {
    const s = scene(S, S, 'U');
    s.twinkle(3, 15, 'W').twinkle(20, 12, 'W').px('W', [2, 21], [21, 20], [1, 9], [22, 6]);
    const ribbon = (flip) => {
      const l = part().poly([[2, 0], [8, 0], [14, 11], [9, 12]], 'B');
      l.where((x, y) => l.get(x, y) === 'B' && Math.abs(x - 5 - y * 0.55) <= 1, 'W');
      if (flip) l.flipX();
      return l.outline();
    };
    const m = part().circ(11.5, 15.5, 6.3, 'Y').outline();
    ballShade(m, 'Y', 'O', 11.5, 15.5, 6.3, 1.2);
    m.star(11.5, 15.8, 3.6, 'O').px('W', [7, 12], [8, 11], [7, 13]);
    return s.draw(ribbon(true)).draw(ribbon(false)).draw(m);
  }],

  ['stopwatch', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2 });
    const btn = part().rect(10, 1, 13, 2, 'S').rect(11, 3, 12, 5, 'S').line(4, 6, 6, 8, 'S', 2).line(19, 6, 17, 8, 'S', 2).outline();
    btn.px('W', [10, 1], [11, 1]);
    const body = part().circ(11.5, 13.5, 8.4, 'B').outline();
    ballShade(body, 'B', 'V', 11.5, 13.5, 8.4, 1.2);
    body.circ(11.5, 13.5, 6.2, 'W');
    ballShade(body, 'W', 'S', 11.5, 13.5, 6.2, -1);
    body.px('K', [11, 8], [12, 8], [11, 19], [12, 19], [6, 13], [6, 14], [17, 13], [17, 14]);
    body.px('R', [12, 13], [13, 12], [14, 11], [15, 10], [16, 9], [10, 15]).rect(11, 13, 12, 14, 'K');
    body.px('W', [6, 7], [7, 6], [5, 8]);
    return s.draw(btn).draw(body);
  }],

  ['water bottle', () => {
    const s = scene(S, S, 'W');
    for (const [x, y] of [[1, 2], [20, 1], [2, 9], [21, 8], [1, 16], [20, 15], [2, 21], [21, 21]]) s.rect(x, y, x + 1, y + 1, 'C');
    const spout = part().rect(10, 1, 13, 3, 'S').outline();
    spout.px('W', [10, 1], [11, 1], [10, 2]);
    const cap = part().rrect(7, 4, 16, 7, 1, 'R').outline();
    cap.px('M', [8, 4], [9, 4], [10, 4]);
    const body = part().rows(5, 8, [
      '..CCCCCCCCCC..',
      '.CCCCCCCCCCCC.',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      '.CCCCCCCCCCCC.',
      '.CCCCCCCCCCCC.',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      'CCCCCCCCCCCCCC',
      '.CCCCCCCCCCCC.',
    ]).outline();
    body.shade('C', 'B').edge('C', 'B', 'br', { against: 'B' });
    body.px('W', [6, 10], [6, 11], [6, 12], [7, 9], [6, 17], [6, 18]);
    body.face(11.5, 12, { gap: 4, blush: null }).px('M', [7, 13], [8, 13], [15, 13], [16, 13]);
    body.rect(6, 17, 17, 17, 'B').rect(6, 19, 17, 19, 'B');
    return s.draw(spout).draw(cap).draw(body);
  }],

  ['baseball cap', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 });
    const dome = part().where((x, y) => ((x - 10) / 8.6) ** 2 + ((y - 12) / 8.6) ** 2 <= 1 && y <= 16, 'B').outline();
    dome.shade('B', 'V', { sides: 'r' });
    dome.curve([9, 4], [4, 8], [4.5, 16], 'V').curve([12, 4], [16.5, 8], [16, 14], 'V');
    dome.star(10.5, 10.5, 2.6, 'W').px('C', [4, 7], [5, 6], [6, 5]);
    const button = part().rect(9, 2, 11, 3, 'R').outline();
    const bill = part().ell(15, 17.5, 8, 2.9, 'R').outline();
    bill.shade('R', 'U').px('M', [10, 16], [11, 16], [12, 15]);
    return s.draw(dome).draw(button).draw(bill);
  }],

  ['baseball glove', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 2, y0: 2 });
    const g = part().circ(13, 15, 7.4, 'O').ell(4.5, 12.5, 2.6, 4.6, 'O').rect(5, 12, 9, 17, 'O');
    g.rrect(6, 4, 8, 12, 1, 'O').rrect(10, 2, 12, 12, 1, 'O').rrect(14, 2, 16, 12, 1, 'O').rrect(18, 4, 20, 12, 1, 'O');
    g.outline();
    g.shade('O', 'N');
    ballShade(g, 'O', 'N', 13, 15, 7.4, 1.6);
    g.px('N', [9, 9], [9, 10], [9, 11], [13, 9], [13, 10], [13, 11], [17, 9], [17, 10], [17, 11], [6, 13], [7, 12], [7, 14], [6, 15], [5, 14]);
    g.px('Y', [6, 5], [6, 6], [10, 3], [10, 4], [14, 3], [14, 4], [18, 5], [3, 10], [3, 11]);
    const ball = part().circ(13, 15.5, 3.8, 'W').outline();
    ball.shade('W', 'S').px('R', [11, 13], [11, 14], [10, 15], [11, 16], [11, 17], [15, 13], [15, 14], [16, 15], [15, 16], [15, 17]);
    return s.draw(g).draw(ball);
  }],

  ['bowling', () => {
    const s = scene(S, S, 'V').band(19, 23, 'A');
    s.twinkle(15, 3, 'W').px('W', [21, 6], [2, 12], [19, 1], [1, 3]);
    const pin = part().circ(7.5, 4.5, 2.7, 'W').rect(6, 6, 9, 9, 'W').ell(7.5, 14.5, 4.6, 6.4, 'W').rect(5, 19, 10, 20, 'W').outline();
    pin.shade('W', 'S').rect(6, 7, 9, 7, 'R').rect(6, 9, 9, 9, 'R');
    const ball = part().circ(15.5, 15, 6.2, 'G').outline();
    ballShade(ball, 'G', 'D', 15.5, 15, 6.2, 1.2);
    ball.rect(13, 11, 14, 12, 'K').rect(16, 10, 17, 11, 'K').rect(16, 13, 17, 14, 'K').px('W', [11, 13], [11, 14], [12, 12]);
    return s.draw(pin).draw(ball);
  }],

  ['dartboard', () => {
    const s = scene(S, S, 'N').dots('A', 6, 6, { x0: 1, y0: 1 });
    const b = part().circ(11.5, 11.5, 10.4, 'K');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
      if (r > 9.4) continue;
      const even = Math.floor(((Math.atan2(dy, dx) * 180) / Math.PI + 375) / 30) % 2 === 0;
      const ring = (r > 8.2) || (r > 4.6 && r <= 5.8);
      b.set(x, y, r <= 1 ? 'R' : r <= 2.4 ? 'G' : ring ? (even ? 'R' : 'G') : (even ? 'K' : 'W'));
    }
    const dart = part().line(13, 13, 18, 18, 'Y', 1.6).poly([[17, 20], [20, 17], [22, 19], [22, 22], [19, 22]], 'B').outline();
    dart.px('Y', [20, 19], [21, 20]);
    return s.draw(b).draw(dart);
  }],

  ['table tennis', () => {
    const s = scene(S, S, 'D');
    s.rect(0, 1, 23, 1, 'W').rect(0, 22, 23, 22, 'W');
    const bat = (cx, cy, hx, hy, c, lo) => {
      const d = Math.hypot(hx - cx, hy - cy), ux = (hx - cx) / d, uy = (hy - cy) / d;
      const head = part().circ(cx, cy, 5.7, c).outline();
      ballShade(head, c, lo, cx, cy, 5.7, 1.2);
      const grip = part().line(cx + ux * 3.4, cy + uy * 3.4, hx, hy, 'A', 3).outline();
      return part().draw(head).draw(grip);
    };
    const ball = part().circ(11.5, 19.5, 2, 'W').outline();
    s.draw(bat(16.5, 7.5, 5, 20.5, 'B', 'V')).draw(bat(6.5, 7.5, 18, 20.5, 'R', 'U')).draw(ball);
    s.px('M', [3, 5], [4, 4], [5, 3]).px('C', [13, 5], [14, 4], [15, 3]);
    return s;
  }],

  ['cricket', () => {
    const s = scene(S, S, 'C').band(19, 23, 'G').cloud(5, 6, 8, 'W');
    const t = turned(11.5, 11.5, -45);
    const bat = part().where((x, y) => {
      const [u, v] = t(x, y);
      if (u < -12.6 || u > 13) return false;
      if (u > 5.5) return Math.abs(v) <= 1.3;
      const half = Math.min(3.4, 3.4 - (u - 3.5) * 1.1, 1.6 + (u + 12.6) * 1.2);
      return Math.abs(v) <= half;
    }, 'A');
    bat.where((x, y) => bat.get(x, y) === 'A' && t(x, y)[0] > 5.5, 'R');
    bat.outline();
    bat.shade('A', 'N').shade('R', 'U');
    bat.where((x, y) => { const [u] = t(x, y); return (bat.get(x, y) === 'R' || bat.get(x, y) === 'U') && Math.round(u) % 3 === 0; }, 'K');
    bat.px('W', [5, 14], [6, 13], [7, 12], [8, 11], [9, 10]);
    const ball = part().circ(17, 17, 3.6, 'R').outline();
    ballShade(ball, 'R', 'U', 17, 17, 3.6, 1);
    ball.px('W', [15, 15], [16, 16], [17, 17], [18, 18], [19, 19]);
    return s.draw(bat).draw(ball);
  }],

  ['hula hoops', () => {
    const s = scene(S, S, 'P');
    s.twinkle(20, 3, 'W').twinkle(3, 20, 'W').px('W', [22, 8], [1, 15], [17, 1]);
    const hoop = (cx, cy, r, c1, c2, turn) => {
      const l = part().where((x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) <= 1, c1);
      l.where((x, y) => l.get(x, y) === c1 && Math.floor(((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 360 + turn) / 30) % 2 === 0, c2);
      return l.outline();
    };
    return s.draw(hoop(14.5, 14, 7.5, 'Y', 'O', 0)).draw(hoop(9, 9.5, 7.5, 'M', 'W', 15));
  }],

  ['egg and spoon', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const spoon = part().ell(14.5, 16.5, 6.6, 3.4, 'A').line(9, 18, 2, 22, 'A', 2.6).outline();
    spoon.shade('A', 'N');
    const egg = part().ell(14.5, 9, 5, 6.3, 'W').outline();
    egg.shade('W', 'S').edge('W', 'S', 'br', { against: 'S' });
    egg.face(14.5, 9, { gap: 4, mouth: 'o', blush: 'M' }).px('M', [10, 10], [19, 10]);
    const lip = part().ell(14.5, 16.5, 6.6, 3.4, 'A').outline();
    lip.shade('A', 'N').where((x, y) => y < 16, '.');
    s.px('C', [21, 4], [21, 5], [22, 5]);
    return s.draw(spoon).draw(egg).draw(lip);
  }],

  ['relay baton', () => {
    const s = scene(S, S, 'R');
    s.rect(0, 3, 23, 3, 'W').rect(0, 20, 23, 20, 'W');
    const t = turned(11.5, 11.5, -32);
    const b = part().where((x, y) => { const [u, v] = t(x, y); return Math.abs(u) <= 11 && Math.abs(v) <= 2.4; }, 'Y');
    b.outline();
    b.where((x, y) => b.get(x, y) === 'Y' && t(x, y)[1] > 0.9, 'O');
    b.where((x, y) => { const [u] = t(x, y); return (b.get(x, y) === 'Y' || b.get(x, y) === 'O') && Math.abs(Math.abs(u) - 6.5) <= 0.9; }, 'B');
    b.where((x, y) => { const [u, v] = t(x, y); return b.get(x, y) === 'Y' && Math.abs(v + 1.2) <= 0.5 && Math.abs(u) < 4; }, 'W');
    s.rect(1, 9, 4, 9, 'W').rect(0, 12, 2, 12, 'W').rect(19, 14, 22, 14, 'W').rect(21, 11, 23, 11, 'W');
    return s.draw(b);
  }],

  ['chequered flag', () => {
    const s = scene(S, S, 'B');
    s.twinkle(20, 19, 'Y').px('Y', [9, 20], [15, 22], [22, 1]).px('C', [12, 18], [18, 21], [7, 23]);
    const pole = part().rect(2, 3, 3, 23, 'A').circ(2.5, 1.5, 1.2, 'Y').outline();
    pole.shade('A', 'N', { sides: 'r' });
    const flag = part();
    for (let x = 5; x <= 22; x++) {
      const off = Math.round(1.6 * Math.sin(((x - 5) / 17) * 2 * Math.PI));
      for (let y = 3; y <= 14; y++) flag.set(x, y + off, (Math.floor((x - 5) / 3) + Math.floor((y - 3) / 3)) % 2 ? 'K' : 'W');
    }
    flag.outline();
    return s.draw(pole).draw(flag);
  }],
];
