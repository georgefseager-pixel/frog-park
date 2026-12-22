// Biggle Baggle: mischief. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

export const pictures = [
  ['bow tie', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 2, y0: 2 });
    const wings = part().poly([[10, 10], [5, 4], [3, 4], [2, 5], [2, 18], [3, 19], [5, 19], [10, 13]], 'M').mirror(11.5).outline();
    wings.shade('M', 'R');
    wings.px('R', [8, 10], [7, 9], [6, 8], [8, 13], [7, 14], [6, 15], [15, 10], [16, 9], [17, 8], [15, 13], [16, 14], [17, 15]);
    wings.px('W', [4, 7], [5, 11], [4, 15], [19, 7], [18, 11], [19, 15]);
    const knot = part().rrect(10, 9, 13, 14, 1, 'M').outline();
    knot.shade('M', 'R').glint(10, 10, 'W', 2);
    return s.draw(wings).draw(knot);
  }],

  ['yo-yo', () => {
    const s = scene(S, S, 'P');
    s.twinkle(20, 3, 'W').twinkle(2, 12, 'W').px('W', [14, 3], [1, 21], [22, 22], [3, 18]);
    const string = part().rows(2, 1, ['.WW.', 'W..W', 'W..W', '.WW.']).px('W', [6, 5], [7, 5], [8, 6], [9, 6], [10, 7], [11, 7]);
    const back = part().circ(11.5, 14.5, 7, 'U').outline();
    const disc = part().circ(14, 14.5, 7, 'R').outline();
    disc.shade('R', 'U').star(14, 14.8, 4.6, 'Y').glint(9, 10, 'W', 3);
    return s.draw(string).draw(back).draw(disc);
  }],

  ['red balloon', () => {
    const s = scene(S, S, 'C');
    s.rows(0, 17, ['...WWW....', '.WWWWWWW..', 'WWWWWWWWW.', 'WWWWWWWWWW']).rows(17, 11, ['...WW..', '.WWWWW.', 'WWWWWWW']).rows(19, 2, ['.WWW.', 'WWWWW']);
    const string = part().px('K', [11, 20], [12, 21], [11, 22], [12, 23]);
    const b = part().ell(11.5, 8, 7, 7, 'R').ell(11.5, 11, 5.5, 6, 'R').poly([[11.5, 16], [10, 19], [13, 19]], 'R').outline();
    b.shade('R', 'U').glint(7, 5, 'W', 3);
    return s.draw(string).draw(b);
  }],

  ['water balloon', () => {
    const s = scene(S, S, 'M');
    const b = part().ell(11.5, 13, 8, 7.5, 'B').rect(11, 4, 12, 5, 'B').rect(10, 3, 13, 3, 'B').outline();
    b.shade('B', 'V').glint(6, 9, 'W', 3);
    b.face(11.5, 13, { gap: 4, blush: null });
    for (const [x, y] of [[1, 2], [19, 1]]) s.rows(x, y, ['..C.', '.CC.', 'CCCC', 'CWCC', '.CC.']);
    for (const [x, y] of [[20, 17], [1, 18], [4, 21]]) s.rows(x, y, ['.C.', 'CCC', 'CWC']);
    return s.draw(b);
  }],

  ['paper plane', () => {
    const s = scene(S, S, 'B').cloud(4, 5, 7, 'C').cloud(19, 21, 8, 'C');
    const fold = part().poly([[10, 13], [10, 19], [13, 15]], 'V').outline();
    const low = part().poly([[21, 3], [10, 13], [14, 19]], 'S').outline();
    const up = part().poly([[21, 3], [2, 9], [10, 13]], 'W').outline();
    s.px('W', [7, 20], [6, 21], [4, 21], [3, 20], [2, 18], [2, 17], [3, 15], [4, 14]);
    return s.draw(fold).draw(low).draw(up);
  }],

  ['teddy bear', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    const body = part().ell(11.5, 16, 5, 4.5, 'N').circ(7.5, 19.5, 2.4, 'N').circ(15.5, 19.5, 2.4, 'N').outline();
    body.edge('N', 'U', 'br', { against: 'K' }).ell(11.5, 16.5, 2.8, 2.8, 'A').circ(7.5, 19.5, 1, 'A').circ(15.5, 19.5, 1, 'A');
    const arms = part().ell(5.5, 14.5, 1.8, 2.6, 'N').ell(17.5, 14.5, 1.8, 2.6, 'N').outline();
    arms.edge('N', 'U', 'br', { against: 'K' });
    const head = part().circ(6.5, 3.5, 2.2, 'N').circ(16.5, 3.5, 2.2, 'N').circ(11.5, 7.5, 5.5, 'N').outline();
    head.edge('N', 'U', 'br', { against: 'K' }).px('A', [6, 3], [7, 3], [6, 4], [16, 3], [17, 3], [17, 4]).ell(11.5, 9.5, 2.6, 2, 'A');
    head.px('K', [9, 6], [9, 7], [14, 6], [14, 7], [11, 9], [12, 9], [11, 10], [12, 10]).px('W', [9, 6], [14, 6]);
    const bow = part().rows(8, 12, ['RR....RR', 'RRR..RRR', 'RR....RR']).outline().px('R', [11, 13], [12, 13]);
    return s.draw(body).draw(arms).draw(head).draw(bow);
  }],

  ['banana skin', () => {
    const s = scene(S, S, 'P').band(19, 23, 'V');
    const peel = part();
    peel.poly([[10, 8], [6, 9], [3, 12], [2, 17], [2, 19], [4, 19], [5, 15], [8, 12], [10, 12]], 'Y').mirror(11.5);
    peel.rect(10, 5, 13, 10, 'Y').rect(10, 3, 13, 4, 'N');
    peel.outline().shade('Y', 'O').px('K', [10, 5], [11, 5], [12, 5], [13, 5]);
    peel.px('N', [5, 11], [3, 15], [17, 11], [20, 14]);
    const front = part().poly([[10, 9], [13, 9], [14, 14], [14, 18], [12, 21], [11, 21], [9, 18], [9, 14]], 'Y').outline();
    front.poly([[11, 11], [12, 11], [13, 14], [13, 18], [12, 19], [11, 19], [10, 18], [10, 14]], 'W').shade('Y', 'O');
    front.px('Y', [10, 10], [11, 10], [10, 11], [10, 12], [10, 13], [9, 14], [9, 15], [9, 16], [9, 17], [9, 18]);
    return s.draw(peel).draw(front);
  }],

  ['whoopee cushion', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 2 });
    s.ell(9, 20.5, 7.5, 1.6, 'D').rect(17, 18, 20, 18, 'D');
    const neck = part().rect(15, 12, 18, 14, 'R').rect(19, 10, 19, 16, 'R').outline();
    neck.px('U', [17, 12], [17, 13], [17, 14], [18, 14], [19, 16], [19, 15], [19, 14]);
    const body = part().circ(8.5, 13, 7, 'R').outline();
    body.edge('R', 'U', 'tlbr', { against: 'K' }).px('M', [5, 9], [6, 8], [7, 8], [4, 10], [4, 11]);
    body.px('K', [5, 13], [6, 12], [7, 13], [10, 13], [11, 12], [12, 13], [7, 15], [8, 16], [9, 16], [10, 15]).px('M', [4, 15], [13, 15]);
    const puff = part().px('W', [21, 13], [22, 13], [23, 13], [21, 10], [22, 9], [23, 8], [21, 16], [22, 17], [23, 18]);
    return s.draw(neck).draw(body).draw(puff);
  }],

  ['lollipop', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const stick = part().rect(11, 15, 12, 22, 'W').outline().rect(12, 17, 12, 22, 'S');
    const d = part().circ(11.5, 9, 7.6, 'M');
    d.where((x, y) => { const dx = x - 11.5, dy = y - 9, r = Math.hypot(dx, dy); return d.get(x, y) === 'M' && (((r + (Math.atan2(dy, dx) / (2 * Math.PI)) * 4) % 4) + 4) % 4 < 2; }, 'W');
    d.outline().edge('M', 'R', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    const bow = part().px('R', [9, 18], [9, 19], [9, 20], [10, 19], [14, 18], [14, 19], [14, 20], [13, 19]).outline().px('R', [11, 19], [12, 19]);
    return s.draw(stick).draw(d).draw(bow);
  }],

  ['sweet', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 });
    const wings = part().poly([[8, 11.5], [2, 5], [2, 18]], 'P').mirror(11.5).outline();
    wings.px('V', [3, 8], [4, 9], [5, 10], [3, 15], [4, 14], [5, 13]).mirror(11.5);
    const body = part().ell(11.5, 11.5, 6, 5.5, 'P').outline();
    body.where((x, y) => body.get(x, y) === 'P' && (((x + y) % 5) + 5) % 5 < 2, 'W').edge('P', 'V', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    return s.draw(wings).draw(body);
  }],

  ['catapult', () => {
    const s = scene(S, S, 'C').band(19, 23, 'G');
    const y = part().arc(11.5, 6, 7, 9, 0, 180, 'A', 3.2).rect(3, 3, 5, 6, 'A').rect(18, 3, 20, 6, 'A').rect(10, 15, 13, 21, 'A').outline();
    y.shade('A', 'N');
    y.rect(3, 4, 5, 5, 'R').rect(18, 4, 20, 5, 'R');
    const band = part().line(6, 5, 9, 8, 'R').line(17, 5, 14, 8, 'R');
    const pouch = part().rect(10, 9, 13, 10, 'N').outline();
    s.px('D', [2, 19], [3, 19], [6, 20], [17, 19], [20, 20], [21, 20], [4, 22], [18, 22]);
    return s.draw(y).draw(band).draw(pouch);
  }],

  ['dice', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    s.rrect(2, 11, 13, 22, 2, 'D').rrect(11, 3, 22, 14, 2, 'D');
    const a = part().rrect(2, 11, 11, 20, 1, 'W').outline();
    a.shade('W', 'S');
    for (const [x, y] of [[3, 12], [9, 12], [6, 15], [3, 18], [9, 18]]) a.rect(x, y, x + 1, y + 1, 'K');
    const b = part().rrect(11, 3, 20, 12, 1, 'R').outline();
    b.shade('R', 'U');
    for (const [x, y] of [[12, 4], [15, 7], [18, 10]]) b.rect(x, y, x + 1, y + 1, 'W');
    return s.draw(a).draw(b);
  }],

  ['toy car', () => {
    const s = scene(S, S, 'Y').band(19, 23, 'S').cloud(18, 5, 7, 'W');
    s.rect(1, 21, 3, 21, 'W').rect(10, 21, 13, 21, 'W').rect(20, 21, 22, 21, 'W');
    const car = part().rrect(2, 11, 21, 17, 2, 'R').poly([[6, 11], [8, 6], [15, 6], [18, 11]], 'R').outline();
    car.shade('R', 'U').poly([[8, 10], [9, 7], [14, 7], [16, 10]], 'C').rect(12, 7, 12, 10, 'R').px('Y', [21, 13], [21, 14]);
    car.px('W', [9, 8], [10, 7], [13, 8], [14, 7], [4, 12], [5, 12]);
    const wheels = part().circ(6.5, 18, 2.6, 'K').circ(16.5, 18, 2.6, 'K').outline();
    wheels.circ(6.5, 18, 1, 'S').circ(16.5, 18, 1, 'S');
    return s.draw(car).draw(wheels);
  }],

  ['blocks', () => {
    const s = scene(S, S, 'W').band(20, 23, 'A');
    const block = (x, y, c, icon, ic) => {
      const b = part().rect(x, y, x + 8, y + 8, c).outline();
      b.rect(x + 1, y + 1, x + 7, y + 7, 'W').rect(x + 7, y + 1, x + 7, y + 7, 'S').rect(x + 1, y + 7, x + 7, y + 7, 'S');
      return b.rows(x + 2, y + 2, icon.map((r) => r.replaceAll('#', ic)));
    };
    s.draw(block(2, 13, 'R', ['.#.#.', '#####', '#####', '.###.', '..#..'], 'R'));
    s.draw(block(12, 13, 'B', ['.###.', '#####', '#####', '#####', '.###.'], 'Y'));
    s.draw(block(7, 3, 'Y', ['..#..', '..#..', '#####', '.###.', '.#.#.'], 'B'));
    return s;
  }],

  ['custard pie', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const tin = part().poly([[3, 14], [20, 14], [18, 20], [5, 20]], 'S').outline();
    for (let x = 5; x <= 18; x += 3) tin.rect(x, 15, x, 20, 'W');
    tin.swap('W', 'S', (x, y) => y > 20 || y < 15);
    const top = part().ell(11.5, 13, 10, 3.4, 'A').outline();
    top.ell(11.5, 12.6, 8.2, 2.2, 'Y');
    const cream = part().ell(11.5, 10.5, 5, 2.4, 'W').ell(11.5, 8, 3.6, 2, 'W').ell(11.5, 5.8, 2.2, 1.6, 'W').px('W', [11, 3], [12, 3], [12, 2]).outline();
    cream.edge('W', 'S', 'br', { against: 'K' });
    return s.draw(tin).draw(top).draw(cream);
  }],

  ['piggy bank', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    s.px('R', [2, 11], [1, 10], [1, 9], [2, 8], [3, 9]);
    const coin = part().circ(7.5, 4.5, 2.5, 'Y').outline().px('W', [6, 3], [7, 3], [6, 4]);
    const legs = part().rect(4, 18, 6, 21, 'M').rect(13, 18, 15, 21, 'M').outline();
    legs.px('R', [6, 20], [6, 21], [15, 20], [15, 21]);
    const body = part().ell(10.5, 13, 8, 6.5, 'M').outline();
    body.shade('M', 'R').glint(5, 10, 'W', 3).px('K', [15, 11], [15, 12]).px('R', [12, 14], [13, 14]);
    const ear = part().poly([[11, 8], [12, 4], [15, 8]], 'M').outline();
    ear.rect(11, 9, 15, 9, '.').px('R', [13, 7], [13, 6], [14, 8], [13, 8]);
    const snout = part().ell(19.5, 13.5, 2.2, 2.6, 'M').outline();
    snout.px('R', [20, 12], [20, 14], [19, 16], [20, 16], [21, 15]);
    return s.draw(coin).draw(legs).draw(body).draw(ear).draw(snout);
  }],

  ['cookie jar', () => {
    const s = scene(S, S, 'A').band(19, 23, 'N');
    const jar = part().rrect(3, 7, 15, 20, 2, 'C').outline();
    const cookie = (l, x, y, r) => l.circ(x, y, r, 'N').circ(x - 0.5, y - 0.5, r - 0.6, 'A');
    cookie(jar, 6.5, 17, 2.9); cookie(jar, 12, 17.5, 2.9); cookie(jar, 9.5, 12.5, 2.9);
    jar.px('N', [6, 16], [7, 18], [11, 17], [13, 18], [9, 12], [10, 13], [8, 11]).rect(4, 9, 4, 13, 'W').px('W', [5, 8]).edge('C', 'B', 'br', { against: 'K' });
    const lid = part().rect(3, 4, 15, 6, 'R').rect(8, 2, 10, 3, 'R').px('.', [3, 4], [15, 4]).outline();
    lid.shade('R', 'U').px('W', [5, 4], [6, 4]);
    const out = cookie(part(), 19.5, 18.5, 3).circ(22, 16, 1.6, '.').outline();
    out.px('N', [18, 18], [20, 20], [19, 16]);
    s.px('N', [17, 13], [21, 12], [19, 11]);
    return s.draw(jar).draw(lid).draw(out);
  }],

  ['kite', () => {
    const s = scene(S, S, 'C').circ(21.5, 2.5, 3.2, 'Y').cloud(3, 19, 8, 'W').cloud(20, 14, 7, 'W');
    const half = (y) => (y <= 7 ? y - 1 : Math.floor((20 - y) / 2));
    const k = part().where((x, y) => y >= 1 && y <= 19 && Math.abs(x - 10) <= half(y), 'R');
    k.where((x, y) => k.get(x, y) === 'R' && ((x > 10 && y < 7) || (x < 10 && y > 7)), 'Y');
    k.outline().edge('R', 'U', 'br', { against: 'K' }).edge('Y', 'O', 'br', { against: 'K' });
    k.rect(10, 1, 10, 19, 'K').rect(4, 7, 16, 7, 'K');
    const tail = part().px('K', [11, 21], [12, 21], [13, 21], [14, 21], [15, 21], [16, 21], [17, 20], [18, 19], [19, 18], [20, 18], [21, 18]);
    tail.rows(12, 20, ['B...B', 'BB.BB', 'B...B']).rows(18, 17, ['B...B', 'BB.BB', 'B...B']);
    return s.draw(tail).draw(k);
  }],

  ['spinning top', () => {
    const s = scene(S, S, 'P').band(19, 23, 'A');
    s.rect(7, 21, 16, 21, 'N').rect(9, 22, 14, 22, 'N');
    const top = part().ell(11.5, 10, 8.5, 5, 'R').poly([[3.5, 11], [19.5, 11], [11.5, 21]], 'R').rect(11, 3, 12, 6, 'R').rect(10, 1, 13, 2, 'R');
    const band = (x, y) => y - 1.3 * (1 - ((x - 11.5) / 8.5) ** 2);
    top.where((x, y) => top.get(x, y) === 'R' && band(x, y) >= 7.5 && band(x, y) < 10.5, 'Y').where((x, y) => top.get(x, y) === 'R' && band(x, y) >= 10.5 && band(x, y) < 14, 'B');
    top.outline().px('W', [7, 6], [8, 6], [6, 7], [10, 1]);
    s.px('W', [1, 8], [1, 9], [1, 10], [2, 11], [22, 10], [22, 11], [22, 12], [21, 13], [4, 16], [5, 17], [19, 16], [18, 17]);
    return s.draw(top);
  }],

  ['dummy', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    const teat = part().circ(11.5, 4.5, 3.4, 'A').rect(10, 7, 13, 9, 'A').outline();
    teat.shade('A', 'O').glint(10, 3, 'W', 2);
    const shield = part().rrect(3, 9, 20, 15, 3, 'C').outline();
    shield.shade('C', 'B').px('B', [5, 11], [5, 12], [18, 11], [18, 12]);
    const ring = part().rows(7, 12, ['...YYYY...', '.YYYYYYYY.', '.YYY..YYY.', 'YYY....YYY', 'YY......YY', 'YY......YY', 'YYY....YYY', '.YYY..YYY.', '.YYYYYYYY.', '...YYYY...']).outline();
    ring.edge('Y', 'O', 'br', { against: 'K' });
    return s.draw(teat).draw(shield).draw(ring);
  }],

  ['toy rocket', () => {
    const s = scene(S, S, 'V');
    s.twinkle(3, 4, 'W').twinkle(20, 9, 'W').px('W', [19, 2], [2, 13], [21, 16], [5, 9]).px('Y', [17, 5], [4, 20], [1, 8], [21, 21], [6, 1]);
    const fins = part().poly([[7, 12], [3, 18], [7, 18]], 'R').mirror(11.5).outline();
    const flame = part().poly([[9, 18], [14, 18], [11.5, 22.4]], 'O').outline().px('Y', [11, 19], [12, 19], [11, 20], [12, 20]);
    const body = part().ell(11.5, 10.5, 4.6, 9, 'W').rect(0, 18, 23, 23, '.');
    body.where((x, y) => body.get(x, y) === 'W' && y <= 5, 'R');
    body.outline().edge('W', 'S', 'r', { against: 'K' });
    body.rect(7, 15, 16, 15, 'R').circ(11.5, 10, 2.4, 'K').circ(11.5, 10, 1.5, 'C').px('W', [11, 9]);
    return s.draw(fins).draw(flame).draw(body);
  }],

  ['rattle', () => {
    const s = scene(S, S, 'P');
    s.twinkle(3, 4, 'W').twinkle(19, 19, 'W').twinkle(2, 11, 'W').px('W', [6, 9], [13, 21], [22, 15], [7, 1], [14, 17]);
    const handle = part().line(11.5, 12, 8, 15.5, 'Y', 2.6).outline();
    const ring = part().rows(2, 14, ['..MMMM..', '.MMMMMM.', 'MMM..MMM', 'MM....MM', 'MM....MM', 'MMM..MMM', '.MMMMMM.', '..MMMM..']).outline();
    ring.px('R', [9, 18], [9, 19], [8, 20], [7, 21], [6, 21], [5, 21], [8, 19]);
    const head = part().circ(15.5, 7.5, 6.5, 'C').outline();
    head.shade('C', 'B').glint(12, 4, 'W', 3);
    head.where((x, y) => head.get(x, y) === 'C' && y >= 7 && y <= 9, 'M').px('W', [11, 8], [14, 8], [17, 8]).px('R', [20, 7], [20, 8], [20, 9]);
    return s.draw(ring).draw(handle).draw(head);
  }],

  ['toy drum', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const drum = part().rect(3, 11, 20, 19, 'R').ell(11.5, 19, 8.5, 2.6, 'R').outline();
    const bow = (x) => 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 11.5) / 8.5) ** 2));
    drum.where((x, y) => drum.get(x, y) === 'R' && (y < 11 + bow(x) + 2 || y > 17 + bow(x)), 'Y');
    for (let x = 3; x <= 20; x++) { const y = Math.round(13.6 + bow(x) + Math.abs(((x + 1) % 6) - 3)); if (drum.get(x, y) === 'R') drum.set(x, y, 'W'); }
    drum.edge('R', 'U', 'r', { against: 'K', depth: 2 }).ell(11.5, 11, 8.5, 2.6, 'W');
    const stick1 = part().line(8, 10, 17, 2, 'A').rect(7, 10, 8, 11, 'A').outline();
    const stick2 = part().line(15, 10, 6, 2, 'A').rect(15, 10, 16, 11, 'A').outline();
    return s.draw(drum).draw(stick1).draw(stick2);
  }],

  ['crayons', () => {
    const s = scene(S, S, 'S').band(20, 23, 'W');
    const cr = part();
    const crayon = (x, top, c) => cr.rect(x, top + 2, x + 2, 12, c).px(c, [x + 1, top], [x + 1, top + 1]);
    crayon(4, 3, 'R'); crayon(8, 1, 'B'); crayon(12, 2, 'G'); crayon(16, 4, 'P');
    cr.outline().px('W', [4, 6], [8, 4], [12, 5], [16, 7]);
    const box = part().rect(3, 11, 19, 21, 'Y').outline();
    box.rect(3, 14, 19, 18, 'G').rrect(7, 13, 15, 19, 2, 'W').px('R', [9, 17], [10, 16], [11, 17], [12, 16], [13, 17]);
    return s.draw(cr).draw(box);
  }],

  ['dropped ice cream', () => {
    const s = scene(S, S, 'C').band(15, 23, 'S').cloud(4, 6, 7, 'W');
    const cone = part().poly([[17.5, 2], [7.5, 10], [16, 13.5]], 'A');
    cone.where((x, y) => cone.get(x, y) === 'A' && ((x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0), 'N').outline();
    const drops = part().px('M', [2, 21], [3, 21], [21, 17]).outline();
    const blob = part().ell(11.5, 19, 9, 2.6, 'M').circ(10.5, 15, 5, 'M').outline();
    blob.shade('M', 'R').glint(7, 13, 'W', 3).px('W', [4, 19], [5, 19]);
    blob.px('K', [8, 15], [12, 15], [9, 18], [10, 17], [11, 18]);
    return s.draw(drops).draw(blob).draw(cone);
  }],

  ['bubble gum', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 1 });
    const head = part().circ(6, 5.5, 3.2, 'G').circ(17, 5.5, 3.2, 'G').ell(11.5, 12, 10, 7.5, 'G').outline();
    head.shade('G', 'D').circ(6, 5.5, 2, 'W').circ(17, 5.5, 2, 'W').px('K', [6, 6], [7, 6], [16, 6], [17, 6], [6, 7], [7, 7], [16, 7], [17, 7]);
    const bubble = part().circ(11.5, 15, 6, 'M').outline();
    bubble.shade('M', 'R').glint(8, 12, 'W', 3);
    return s.draw(head).draw(bubble);
  }],

  ['paint splat', () => {
    const s = scene(S, S, 'W');
    const sp = part().circ(8.5, 15.5, 4.8, 'P');
    for (const [x, y, r] of [[3.3, 12, 1.6], [5.5, 9.5, 1.3], [3, 17.5, 1.4], [5, 20.3, 1.7], [10, 20.8, 1.3], [14, 19, 1.8], [15, 14.5, 1.3]]) sp.line(8.5, 15.5, x, y, 'P', 2.4).circ(x, y, r, 'P');
    sp.outline('V').glint(6, 13, 'M', 3);
    const drops = part().circ(18.5, 20.5, 1, 'P').px('P', [20, 16], [2, 7]).outline('V');
    const brush = part();
    const band = (v0, v1, hw, c) => brush.where((x, y) => x - y >= v0 && x - y <= v1 && Math.abs(x + y - 23) <= hw, c);
    band(9, 18, 2, 'R'); band(19, 19, 0, 'R'); band(6, 8, 2, 'S'); band(3, 5, 3, 'A'); band(1, 2, 3, 'P'); band(-1, 0, 2, 'P'); band(-2, -2, 0, 'P');
    brush.outline();
    for (const [x, y] of [[3, 2], [10, 4], [20, 10]]) s.rect(x, y, x + 1, y + 1, 'M');
    return s.draw(sp).draw(drops).draw(brush);
  }],

  ['robot', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2 });
    const key = part().rect(17, 15, 17, 15, 'Y').circ(19.5, 13.5, 1.6, 'Y').circ(19.5, 16.5, 1.6, 'Y').outline();
    const legs = part().rect(7, 19, 9, 21, 'S').rect(12, 19, 14, 21, 'S').outline();
    const arms = part().rect(2, 10, 4, 15, 'S').rect(17, 6, 19, 11, 'S').outline();
    arms.rect(2, 14, 3, 15, 'R').rect(17, 6, 19, 7, 'R');
    const body = part().rect(5, 11, 16, 18, 'S').outline();
    body.shade('S', 'V').rect(7, 13, 11, 16, 'C').px('W', [7, 13], [8, 13], [7, 14]).px('R', [13, 13], [14, 13], [13, 14], [14, 14]).px('Y', [13, 16], [14, 16]);
    const head = part().rect(6, 3, 15, 9, 'S').rect(10, 1, 11, 2, 'S').outline();
    head.shade('S', 'V').px('R', [10, 1], [11, 1]).rect(8, 5, 9, 6, 'Y').rect(12, 5, 13, 6, 'Y').rect(9, 8, 12, 8, 'K').px('W', [6, 3], [7, 3], [6, 4], [8, 5], [12, 5]);
    return s.draw(key).draw(legs).draw(arms).draw(body).draw(head);
  }],

  ['jack-in-the-box', () => {
    const s = scene(S, S, 'Y');
    s.px('O', [2, 2], [3, 3], [21, 2], [20, 3], [1, 7], [2, 7], [21, 7], [22, 7], [3, 11], [2, 12], [20, 11], [21, 12]);
    const crank = part().px('S', [19, 19], [20, 19], [21, 19], [21, 18]).px('R', [21, 17]).outline();
    const box = part().rect(5, 17, 18, 21, 'B').outline();
    box.shade('B', 'V').rect(5, 17, 18, 17, 'R').rows(10, 18, ['.YY.', 'YYYY', 'YYYY', '.YY.']);
    const spring = part().rect(9, 12, 13, 12, 'S').rect(10, 14, 14, 14, 'S').rect(9, 16, 13, 16, 'S').px('S', [13, 13], [14, 13], [9, 15], [10, 15]).outline();
    spring.px('W', [9, 12], [10, 14], [9, 16]);
    const head = part().circ(6.5, 6.5, 1.6, 'R').circ(16.5, 6.5, 1.6, 'R').circ(11.5, 6, 4.5, 'W').outline();
    head.px('K', [10, 5], [13, 5], [10, 6], [13, 6], [9, 8], [14, 8], [10, 9], [11, 9], [12, 9], [13, 9]).px('R', [11, 7], [12, 7]);
    const hat = part().poly([[11.5, 1], [9, 3], [14, 3]], 'B').outline();
    return s.draw(crank).draw(box).draw(spring).draw(head).draw(hat);
  }],

  ['party popper', () => {
    const s = scene(S, S, 'V').band(20, 23, 'B');
    const cone = part().poly([[2, 21], [6, 8], [15, 17]], 'Y');
    cone.where((x, y) => cone.get(x, y) === 'Y' && Math.floor((x - y + 30) / 3) % 2 === 0, 'R');
    cone.outline();
    s.px('M', [10, 8], [10, 7], [9, 6], [9, 5], [10, 4], [11, 3], [11, 2], [10, 1]).px('C', [15, 13], [16, 12], [17, 12], [18, 13], [19, 14], [20, 14], [21, 13], [22, 12]);
    for (const [x, y, c] of [[14, 3, 'W'], [19, 2, 'Y'], [14, 8, 'Y'], [18, 8, 'W'], [5, 3, 'C'], [20, 17, 'M'], [16, 5, 'R'], [21, 6, 'M']]) s.rect(x, y, x + 1, y + 1, c);
    s.px('W', [7, 1], [22, 10], [12, 11], [17, 16]).px('Y', [2, 8], [22, 18]).px('R', [12, 5], [22, 3]);
    return s.draw(cone);
  }],
];
