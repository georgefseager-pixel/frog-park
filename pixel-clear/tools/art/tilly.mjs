// Tilly Tealbottom: the garden. 28 x 28.
import { scene, layer } from './draw.mjs';

const S = 28;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A pointed leaf from (x0, y0) to (x1, y1), `wide` pixels across at its middle.
const leaf = (l, x0, y0, x1, y1, wide, c) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    const d = Math.abs((x - x0) * dy - (y - y0) * dx) / len;
    return d <= (wide / 2) * (1 - (2 * t - 1) ** 2) ** 0.75 + 0.2;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A little round bloom, 5 x 5 before its outline, centred on (x, y).
const bloom = (l, x, y, c, mid = 'Y') => l.rows(x - 2, y - 2, ['.###.', '#####', '##o##', '#####', '.###.'].map((r) => r.replaceAll('#', c).replaceAll('o', mid)));

export const pictures = [
  ['daisy', () => {
    const s = scene(S, S, 'G').dots('D', 7, 7, { x0: 3, y0: 3 });
    const f = part();
    for (let k = 0; k < 12; k++) rell(f, 13.5 + Math.cos(rad(k * 30)) * 7.6, 13.5 + Math.sin(rad(k * 30)) * 7.6, 5, 1.9, k * 30, 'W');
    f.outline();
    f.edge('W', 'S', 'br', { against: 'K' });
    for (let k = 0; k < 12; k++) {
      const co = Math.cos(rad(k * 30 + 15)), si = Math.sin(rad(k * 30 + 15));
      f.where((x, y) => { const dx = x - 13.5, dy = y - 13.5, t = dx * co + dy * si; return f.get(x, y) === 'W' && t > 4.5 && t < 8 && Math.abs(dx * si - dy * co) < 0.5; }, 'S');
    }
    f.circ(13.5, 13.5, 4.7, 'O').circ(13.1, 13.1, 3.7, 'Y').glint(11, 11, 'W', 3);
    s.px('D', [1, 1], [26, 2], [2, 25], [25, 26], [0, 13], [27, 14]);
    return s.draw(f);
  }],

  ['tulip', () => {
    const s = scene(S, S, 'C').dots('W', 6, 5, { x0: 1, y0: 1 }).px('C', [10, 16], [16, 16]);
    const stem = part().rect(13, 14, 14, 27, 'G').outline();
    stem.rect(14, 14, 14, 27, 'D');
    const leaves = part().poly([[12, 27], [9, 27], [4, 21], [2, 11], [8, 17], [12, 23]], 'G').mirror(13.5).outline();
    leaves.shade('G', 'D').line(4, 14, 10, 25, 'D').line(23, 14, 17, 25, 'D');
    const head = part().ell(13.5, 9.5, 6.5, 6, 'R').poly([[7, 10], [7, 3], [11, 7]], 'R').poly([[10, 7], [13.5, 1], [17, 7]], 'R').mirror(13.5).outline();
    head.shade('R', 'U');
    head.px('U', [10, 6], [10, 7], [9, 8], [9, 9], [9, 10], [10, 11], [10, 12], [11, 13], [11, 14]).mirror(13.5);
    head.glint(8, 6, 'M', 3).px('M', [13, 4], [13, 5], [8, 8], [13, 3]);
    return s.draw(leaves).draw(stem).draw(head);
  }],

  ['watering can', () => {
    const s = scene(S, S, 'Y').band(24, 27, 'G');
    s.px('D', [2, 24], [3, 24], [7, 25], [24, 24], [25, 24], [20, 26], [12, 26], [4, 26]);
    const spout = part().poly([[12, 18], [12, 22], [5, 12], [7, 10]], 'C').outline();
    spout.edge('C', 'B', 'b', { against: 'K' });
    const rose = capsule(part(), 2.5, 11.5, 7.5, 6.5, 1.3, 'C').outline();
    rose.px('B', [3, 11], [5, 9], [7, 7]).px('W', [2, 11], [4, 9]);
    const top = part().arc(16.5, 13, 5, 7, 180, 360, 'C', 2).outline();
    top.edge('C', 'B', 'r', { against: 'K' });
    const handle = part().arc(22, 18, 4, 4.5, -90, 90, 'C', 2).outline();
    handle.edge('C', 'B', 'r', { against: 'K' });
    const body = part().poly([[11, 13], [22, 13], [23, 24], [10, 24]], 'C').outline();
    body.shade('C', 'B').rect(10, 21, 23, 21, 'B').glint(12, 17, 'W', 3);
    body.ell(16.5, 13.5, 5.5, 1.2, 'B').rect(12, 13, 15, 13, 'W');
    const drops = part().px('C', [1, 15], [1, 16], [3, 18], [3, 19], [0, 20], [0, 21], [5, 21], [5, 22], [2, 22], [2, 23]).px('W', [1, 15], [3, 18], [0, 20], [5, 21], [2, 22]);
    return s.draw(drops).draw(spout).draw(rose).draw(top).draw(handle).draw(body);
  }],

  ['seedling', () => {
    const s = scene(S, S, 'P').dots('W', 6, 6, { x0: 2, y0: 2 }).band(24, 27, 'A').band(24, 24, 'N');
    const pot = part().poly([[6, 18], [21, 18], [19, 26], [8, 26]], 'O').rect(5, 15, 22, 17, 'O').outline();
    pot.shade('O', 'R').rect(6, 18, 21, 18, 'R').rect(6, 15, 20, 15, 'A');
    pot.face(13.5, 22, { gap: 4, blush: null });
    const soil = part().ell(13.5, 14, 7, 1.6, 'N').outline();
    const sprout = part().rect(13, 7, 14, 13, 'G');
    rell(sprout, 8.5, 5.5, 4.6, 3, 25, 'G');
    rell(sprout, 18.5, 4.5, 4.6, 3, -25, 'G');
    sprout.outline().shade('G', 'D').line(6, 4, 11, 7, 'D').line(21, 3, 16, 6, 'D');
    return s.draw(soil).draw(pot).draw(sprout);
  }],

  ['butterfly', () => {
    const s = scene(S, S, 'Y').dots('W', 7, 7, { x0: 6, y0: 1 });
    const low = part().poly([[13, 14], [8, 15], [4, 17], [3, 21], [5, 24], [8, 25], [11, 23], [13, 19]], 'P').mirror(13.5).outline();
    low.shade('P', 'V', { sides: 'b' }).circ(7.5, 20.5, 2, 'M').px('Y', [7, 20], [8, 20], [7, 21], [8, 21]).mirror(13.5);
    const up = part().poly([[13, 12], [12, 9], [10, 6], [7, 4], [3, 4], [1, 6], [1, 11], [4, 14], [9, 15], [13, 14]], 'P').mirror(13.5).outline();
    up.shade('P', 'V', { sides: 'b' }).poly([[10, 12], [9, 8], [6, 6], [4, 6], [3, 7], [3, 10], [5, 12], [8, 13]], 'M').circ(6, 9, 1.6, 'Y').px('W', [2, 5], [3, 5], [2, 6]).mirror(13.5);
    const body = part().rect(13, 7, 14, 21, 'K').px('K', [12, 5], [12, 4], [11, 3], [11, 2], [10, 1], [13, 6]).mirror(13.5);
    return s.draw(low).draw(up).draw(body);
  }],

  ['sunflower', () => {
    const s = scene(S, S, 'B');
    s.twinkle(2, 2, 'C').twinkle(25, 2, 'C').px('C', [1, 18], [26, 19], [0, 8], [27, 9]);
    const stem = part().rect(13, 20, 14, 27, 'G').outline();
    stem.rect(14, 20, 14, 27, 'D');
    const lv = part();
    leaf(lv, 13, 26, 3, 21, 5, 'G');
    lv.mirror(13.5).outline().shade('G', 'D');
    const cx = 13.5, cy = 11.5, head = part();
    for (let k = 0; k < 10; k++) { const a = rad(k * 36 + 18 - 90); leaf(head, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * 10.6, cy + Math.sin(a) * 10.6, 5, 'O'); }
    for (let k = 0; k < 10; k++) {
      const a = rad(k * 36 - 90);
      head.draw(leaf(part(), cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * 11.4, cy + Math.sin(a) * 11.4, 5, 'Y').outline('O'));
    }
    head.outline();
    head.circ(cx, cy, 6, 'K').circ(cx, cy, 5, 'N');
    head.px('A', [10, 9], [11, 8], [12, 8], [10, 10], [13, 7], [11, 9], [12, 7]).face(13.5, 11, { gap: 4, blush: null });
    return s.draw(lv).draw(stem).draw(head);
  }],

  ['rose', () => {
    const s = scene(S, S, 'W').dots('M', 7, 7, { x0: 3, y0: 3 });
    const stem = part().curve([13, 17], [12, 22], [15, 27], 'G', 2).outline();
    const lv = part();
    leaf(lv, 12, 22, 3, 19, 5, 'G'); leaf(lv, 15, 24, 24, 20, 5, 'G');
    lv.outline().shade('G', 'D').line(5, 20, 11, 22, 'D').line(22, 21, 16, 24, 'D');
    const head = part().circ(13.5, 9.5, 7, 'R');
    for (let k = 0; k < 5; k++) head.circ(13.5 + Math.cos(rad(k * 72 - 90)) * 5.4, 9.5 + Math.sin(rad(k * 72 - 90)) * 5.4, 3.5, 'R');
    head.outline().shade('R', 'U');
    const pts = [];
    for (let t = 0; t <= 14.2; t += 0.05) pts.push([13.5 + Math.cos(t + 2.4) * (0.6 + 0.5 * t), 9.5 + Math.sin(t + 2.4) * (0.6 + 0.5 * t)]);
    head.stroke(pts, 'U').px('M', [9, 4], [10, 3], [8, 5], [12, 7], [13, 7]);
    return s.draw(stem).draw(lv).draw(head);
  }],

  ['sun hat', () => {
    const s = scene(S, S, 'B').dots('C', 7, 7, { x0: 3, y0: 3 });
    const brim = part().ell(13.5, 18, 12.5, 6, 'Y').outline();
    brim.shade('Y', 'O', { depth: 2 });
    const sag = (x) => 14 + Math.round(2.6 * Math.sqrt(Math.max(0, 1 - ((x - 13.5) / 7.2) ** 2)));
    const crown = part().ell(13.5, 10, 7, 6, 'Y').where((x, y) => x >= 7 && x <= 20 && y >= 10 && y <= sag(x), 'Y').outline();
    crown.edge('Y', 'O', 'r', { against: 'K', depth: 2 }).glint(9, 6, 'W', 3);
    crown.where((x, y) => 'YO'.includes(crown.get(x, y) || '.') && y >= sag(x) - 3 && y <= sag(x), 'R');
    crown.edge('R', 'U', 'b').twinkle(10, 14, 'W').px('Y', [10, 14]);
    const bow = part().poly([[19, 14], [23, 11], [23, 17]], 'R').poly([[19, 14], [16, 11], [16, 17]], 'R').outline();
    bow.px('U', [19, 14], [20, 14], [22, 16], [17, 16], [23, 16], [16, 16], [23, 15]).px('W', [17, 12], [22, 12]);
    return s.draw(brim).draw(crown).draw(bow);
  }],

  ['beehive', () => {
    const s = scene(S, S, 'G').dots('D', 7, 7, { x0: 3, y0: 3 });
    s.px('D', [1, 14], [26, 15], [2, 20], [25, 20], [0, 26], [27, 26], [12, 26], [15, 27]);
    const stand = part().rect(2, 23, 25, 24, 'N').rect(5, 25, 7, 27, 'N').rect(20, 25, 22, 27, 'N').outline();
    stand.rect(2, 23, 25, 23, 'A');
    const hive = part();
    for (const [x0, y0, x1, y1] of [[10, 2, 17, 5], [7, 6, 20, 9], [5, 10, 22, 13], [4, 14, 23, 17], [4, 18, 23, 22]]) hive.rrect(x0, y0, x1, y1, 2, 'Y');
    hive.outline();
    for (const y of [5, 9, 13, 17]) hive.swap('Y', 'O', (x, yy) => yy === y);
    hive.edge('Y', 'O', 'br', { against: 'K' });
    hive.rect(12, 18, 15, 22, 'K').px('K', [13, 17], [14, 17]).px('W', [11, 3], [8, 7], [6, 11], [5, 15], [5, 19]);
    const bee = (x, y) => part().rows(x, y, ['.WW.', 'YKYK', 'YKYK']).outline();
    return s.draw(stand).draw(hive).draw(bee(1, 4)).draw(bee(22, 7));
  }],

  ['potted cactus', () => {
    const s = scene(S, S, 'O').band(23, 27, 'A').circ(23.5, 4, 3, 'Y');
    const arms = part();
    capsule(arms, 9, 14, 5.5, 14, 1.8, 'G'); capsule(arms, 5.5, 14, 5.5, 10, 1.8, 'G');
    capsule(arms, 18, 12, 21.5, 12, 1.8, 'G'); capsule(arms, 21.5, 12, 21.5, 8, 1.8, 'G');
    arms.outline().shade('G', 'D').px('W', [5, 9], [21, 7], [4, 13], [22, 11]);
    const body = capsule(part(), 13.5, 9, 13.5, 18, 4.6, 'G').outline();
    body.shade('G', 'D', { depth: 2 }).face(13.5, 12, { gap: 4, blush: 'M' });
    body.px('W', [10, 6], [16, 7], [10, 15], [17, 15], [13, 16], [12, 8]);
    const flower = part().rows(12, 1, ['.MM.', 'MYYM', '.MM.']).outline();
    const pot = part().poly([[8, 20], [19, 20], [17.5, 26], [9.5, 26]], 'W').rect(7, 18, 20, 20, 'W').outline();
    pot.rect(8, 22, 19, 23, 'B').rect(7, 20, 20, 20, 'B');
    return s.draw(arms).draw(body).draw(flower).draw(pot);
  }],

  ['bird house', () => {
    const s = scene(S, S, 'M').cloud(4, 6, 8, 'W').cloud(24, 23, 8, 'W');
    const pole = part().rect(12, 22, 15, 27, 'N').outline();
    pole.rect(12, 22, 12, 27, 'A');
    const box = part().rect(6, 11, 21, 21, 'A').outline();
    box.shade('A', 'N').rect(6, 16, 20, 16, 'N').circ(13.5, 14.5, 3.2, 'K');
    box.rows(12, 13, ['YYYY', 'KYYK', 'YNNY', '.YY.']);
    const perch = part().rect(12, 19, 15, 19, 'N').outline();
    const roof = part().poly([[13.5, 2], [2, 11], [25, 11]], 'B').outline();
    roof.shade('B', 'V').px('W', [12, 5], [11, 6]);
    return s.draw(pole).draw(box).draw(perch).draw(roof);
  }],

  ['pinwheel', () => {
    const s = scene(S, S, 'C').cloud(4, 25, 7, 'W').cloud(23, 23, 7, 'W');
    const stick = part().rect(13, 12, 14, 27, 'N').outline();
    const cx = 13.5, cy = 11.5, h = 10, w = part(), cols = ['R', 'Y', 'B', 'G'];
    const turn = (k) => ([x, y]) => { let px = x, py = y; for (let i = 0; i < k; i++) [px, py] = [-py, px]; return [cx + px, cy + py]; };
    for (let k = 0; k < 4; k++) w.draw(part().poly([[0, 0], [0, -h], [h / 2, -h / 2]].map(turn(k)), 'W').outline().shade('W', 'S'));
    for (let k = 0; k < 4; k++) w.draw(part().poly([[0, 0], [-h, -h], [0, -h]].map(turn(k)), cols[k]).outline());
    w.circ(cx, cy, 1.6, 'K').px('W', [13, 11]);
    return s.draw(stick).draw(w);
  }],

  ['trowel and fork', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 5, { x0: 1, y0: 1 });
    const blade = part().poly([[7.5, 1], [3, 6], [3, 11], [5.5, 14], [9.5, 14], [12, 11], [12, 6]], 'S').rect(7, 15, 8, 17, 'S').outline();
    blade.shade('S', 'V').rect(5, 6, 5, 11, 'W').px('W', [6, 5], [7, 4]).rect(8, 5, 8, 12, 'V');
    const fork = part().rect(15, 3, 16, 11, 'S').rect(19, 2, 20, 11, 'S').rect(23, 3, 24, 11, 'S').rect(15, 10, 24, 12, 'S').rect(19, 13, 20, 17, 'S').px('S', [15, 2], [24, 2], [19, 1], [20, 1]).outline();
    fork.shade('S', 'V').px('W', [15, 3], [15, 4], [19, 3], [19, 4], [23, 3], [23, 4]);
    const grips = part().rrect(5, 18, 10, 26, 2, 'R').rrect(17, 18, 22, 26, 2, 'R').outline();
    grips.shade('R', 'U').rect(6, 20, 6, 23, 'M').rect(18, 20, 18, 23, 'M').px('K', [7, 24], [8, 24], [19, 24], [20, 24]);
    return s.draw(blade).draw(fork).draw(grips);
  }],

  ['gardening gloves', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 2 });
    const glove = () => {
      const g = part();
      for (const [x, top] of [[4, 7], [7, 4], [10, 5], [13, 8]]) g.rect(x, top, x + 1, 15, 'M');
      g.rrect(4, 13, 14, 21, 2, 'M');
      capsule(g, 3.5, 16.5, 1.5, 12, 1.2, 'M');
      g.outline().shade('M', 'R');
      g.px('W', [6, 16], [9, 18], [12, 15], [8, 14], [11, 19]);
      const cuff = part().rect(3, 22, 15, 25, 'B').outline();
      cuff.rect(3, 25, 15, 25, 'V');
      for (let x = 5; x <= 14; x += 3) cuff.rect(x, 22, x, 24, 'V');
      return g.draw(cuff);
    };
    return s.draw(glove().flipX().shift(0, -2)).draw(glove().shift(1, 1));
  }],

  ['seed packet', () => {
    const s = scene(S, S, 'N');
    const p = part().rect(6, 2, 21, 24, 'W').outline();
    p.shade('W', 'S').rect(6, 2, 21, 6, 'G').rect(6, 7, 21, 7, 'Y');
    for (let x = 7; x <= 20; x += 2) p.px('D', [x, 2]).px('S', [x, 24]);
    for (const [dx, dy] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) p.circ(13.5 + dx, 13.5 + dy, 2.6, 'R');
    p.rect(13, 13, 14, 14, 'Y').px('K', [13, 14], [14, 13]).px('D', [8, 4], [9, 4], [13, 4], [14, 4], [18, 4], [19, 4]).rect(13, 18, 14, 22, 'G').px('G', [11, 20], [12, 21], [16, 20], [15, 21], [10, 19], [17, 19]);
    p.px('W', [10, 10], [15, 10]);
    const seeds = part();
    for (const [x, y] of [[2, 22], [23, 25], [25, 21], [3, 26], [24, 17], [1, 17], [9, 26], [18, 26]]) seeds.px('A', [x, y], [x + 1, y]).px('K', [x + 1, y + 1]);
    s.px('A', [2, 4], [24, 6], [3, 11], [25, 12], [1, 8], [23, 2]);
    return s.draw(p).draw(seeds);
  }],

  ['lavender', () => {
    const s = scene(S, S, 'A').dots('W', 7, 7, { x0: 3, y0: 4 });
    const tips = [[2, 8], [7, 3], [13.5, 1], [20, 3], [25, 8]], at = ([tx, ty], k) => [tx + (13.5 - tx) * k, ty + (21 - ty) * k];
    const stems = part();
    for (const t of tips) stems.line(13.5, 21, ...at(t, 0.4), 'D');
    stems.line(13, 21, 11, 27, 'D').line(14, 21, 16, 27, 'D').rect(13, 22, 14, 27, 'G').px('D', [9, 27], [18, 27], [10, 26], [17, 26]);
    const spike = (t) => {
      const l = part(), [bx, by] = at(t, 0.46), [tx, ty] = t, len = Math.hypot(bx - tx, by - ty), nx = -(by - ty) / len, ny = (bx - tx) / len;
      for (let d = 0, i = 0; d <= len; d += 1.6, i++) l.circ(tx + ((bx - tx) * d) / len + nx * (i % 2 ? 0.6 : -0.6), ty + ((by - ty) * d) / len + ny * (i % 2 ? 0.6 : -0.6), d < 1 ? 1 : 1.5, 'P');
      l.outline().shade('P', 'V');
      return l.where((x, y) => l.get(x, y) === 'P' && (x * 3 + y * 5) % 6 === 0, 'M');
    };
    const bow = part().rows(9, 19, ['MM......MM', 'MMM.MM.MMM', 'MMMMMMMMMM', 'MMM.MM.MMM', 'MM.M..M.MM', '..MM..MM..']).outline();
    bow.px('R', [12, 21], [15, 21], [9, 23], [18, 23], [11, 24], [16, 24], [10, 22], [17, 22]).px('W', [10, 19], [17, 19]);
    return s.draw(stems).draw(spike(tips[0])).draw(spike(tips[4])).draw(spike(tips[1])).draw(spike(tips[3])).draw(spike(tips[2])).draw(bow);
  }],

  ['robin', () => {
    const s = scene(S, S, 'B');
    s.px('W', [2, 2], [8, 1], [15, 2], [22, 1], [26, 5], [1, 8], [25, 21], [2, 16], [4, 20], [24, 2], [0, 12], [27, 15]);
    const branch = part().rect(0, 24, 27, 25, 'N').outline();
    branch.rect(0, 23, 5, 23, 'W').rect(20, 23, 27, 23, 'W').rect(1, 22, 3, 22, 'W').rect(22, 22, 25, 22, 'W');
    const legs = part().px('K', [11, 22], [11, 23], [16, 22], [16, 23], [10, 23], [15, 23]);
    const tail = part().poly([[20, 14], [25, 8], [27, 10], [22, 17]], 'N').outline();
    tail.px('A', [24, 10], [23, 11]);
    const bird = part().circ(13.5, 13, 9.3, 'N').outline();
    bird.where((x, y) => bird.get(x, y) === 'N' && ((x - 10.5) / 6.5) ** 2 + ((y - 13) / 6.5) ** 2 <= 1, 'O');
    bird.where((x, y) => 'NO'.includes(bird.get(x, y) || '.') && ((x - 12.5) / 6.5) ** 2 + ((y - 21) / 3.6) ** 2 <= 1, 'W');
    bird.edge('O', 'R', 'b', { against: 'W' }).rect(9, 8, 10, 9, 'K').px('W', [9, 8]);
    bird.px('K', [16, 11], [17, 12], [18, 13], [19, 14], [20, 15], [21, 16], [20, 17], [19, 18], [18, 18], [17, 19]);
    bird.px('A', [14, 5], [15, 5], [16, 6], [17, 6], [18, 15], [19, 16], [17, 14]);
    const beak = part().poly([[4, 11], [1, 12], [4, 13]], 'Y').outline();
    return s.draw(branch).draw(tail).draw(legs).draw(bird).draw(beak);
  }],

  ['garden gnome', () => {
    const s = scene(S, S, 'Y').dots('W', 7, 7, { x0: 3, y0: 3 }).band(24, 27, 'G');
    s.px('W', [2, 25], [24, 26], [26, 24]).px('R', [3, 26], [1, 24], [25, 25]);
    const boots = part().rrect(7, 24, 12, 26, 1, 'U').rrect(15, 24, 20, 26, 1, 'U').outline();
    const body = part().rrect(7, 15, 20, 24, 2, 'B').rect(4, 16, 6, 21, 'B').rect(21, 16, 23, 21, 'B').outline();
    body.rect(4, 20, 6, 21, 'A').rect(21, 20, 23, 21, 'A').rect(8, 22, 19, 22, 'K').rect(13, 22, 14, 22, 'W');
    const beard = part().poly([[7, 14], [20, 14], [20, 18], [13.5, 23], [7, 18]], 'W').outline();
    beard.shade('W', 'S').px('S', [10, 17], [10, 18], [13, 19], [13, 20], [17, 17], [17, 18]);
    const face = part().rect(8, 11, 19, 15, 'A').outline();
    face.px('K', [10, 13], [17, 13]);
    const nose = part().circ(13.5, 15, 1.6, 'A').outline().px('W', [13, 14]);
    const hat = part().poly([[14, 0], [5, 11], [22, 11]], 'R').rect(5, 11, 22, 11, 'R').outline();
    hat.shade('R', 'U').edge('R', 'U', 'r', { depth: 2, against: 'U' }).px('W', [12, 4], [11, 5]);
    return s.draw(boots).draw(body).draw(face).draw(beard).draw(nose).draw(hat);
  }],

  ['wheelbarrow', () => {
    const s = scene(S, S, 'C').band(24, 27, 'G').circ(27, 0, 4.2, 'Y');
    s.px('D', [1, 25], [2, 25], [12, 26], [13, 26], [25, 25], [18, 26], [16, 25]);
    const leg = part().rect(19, 19, 20, 23, 'R').rect(18, 23, 21, 23, 'R').outline();
    const handle = part().rect(21, 12, 25, 13, 'R').rect(26, 12, 27, 13, 'K').outline();
    const tray = part().poly([[4, 12], [23, 12], [20, 20], [9, 20]], 'R').outline();
    tray.shade('R', 'U').glint(6, 13, 'M', 2).rect(4, 12, 23, 12, 'M');
    const wheel = part().circ(7.5, 21.5, 3.6, 'K').circ(7.5, 21.5, 2, 'W').circ(7.5, 21.5, 0.8, 'K');
    const blooms = part();
    blooms.ell(13.5, 10.5, 8.5, 2.5, 'G').px('G', [5, 8], [22, 8], [9, 5], [18, 5], [13, 3], [14, 2]);
    bloom(blooms, 7, 7, 'M'); bloom(blooms, 20, 7, 'M'); bloom(blooms, 13, 7, 'Y', 'R'); bloom(blooms, 10, 3, 'W'); bloom(blooms, 17, 3, 'W');
    blooms.outline();
    return s.draw(leg).draw(handle).draw(blooms).draw(tray).draw(wheel);
  }],

  ['basket of flowers', () => {
    const s = scene(S, S, 'P').dots('M', 7, 7, { x0: 3, y0: 3 });
    s.px('M', [1, 12], [26, 13], [2, 20], [25, 20], [1, 26], [26, 26]);
    const handle = part().arc(13.5, 15, 9, 12.5, 180, 360, 'N', 2.2).outline();
    handle.px('A', [6, 8], [7, 6], [8, 5], [9, 4]);
    const fl = part().ell(13.5, 11.5, 9.5, 4, 'G');
    bloom(fl, 6, 10, 'R'); bloom(fl, 21, 10, 'R'); bloom(fl, 13, 7, 'Y', 'N'); bloom(fl, 10, 12, 'W'); bloom(fl, 17, 12, 'W');
    fl.outline();
    const b = part().poly([[4, 15], [23, 15], [20, 25], [7, 25]], 'A').outline();
    b.where((x, y) => b.get(x, y) === 'A' && y >= 17 && ((y % 2 === 0 && (x + (y % 4 === 0 ? 0 : 2)) % 4 < 2)), 'N');
    b.rect(4, 15, 23, 16, 'N').rect(4, 15, 23, 15, 'A').edge('A', 'N', 'r', { against: 'K' });
    return s.draw(handle).draw(fl).draw(b);
  }],

  ['deckchair', () => {
    const s = scene(S, S, 'C').band(23, 27, 'G').circ(4.5, 4.5, 3.2, 'Y');
    s.px('D', [1, 24], [2, 24], [10, 26], [11, 26], [16, 25], [17, 25], [22, 26], [13, 24], [7, 25]);
    const sling = (x) => 17 - (10 * (x - 5)) / 17 + 10 * ((x - 5) / 17) * (1 - (x - 5) / 17);
    const prop = capsule(part(), 20, 8, 22.5, 22, 0.8, 'N').outline();
    const railB = capsule(part(), 25, 24.5, 3.5, 15.5, 0.9, 'A').outline();
    const railA = capsule(part(), 3, 24.5, 21.5, 5.5, 0.9, 'A').outline();
    const cloth = part().where((x, y) => x >= 5 && x <= 22 && y <= Math.round(sling(x)) && y >= Math.round(sling(x)) - 5, 'R');
    cloth.swap('R', 'W', (x, y) => Math.floor((Math.round(sling(x)) - y) / 2) % 2 === 1).outline();
    return s.draw(prop).draw(railB).draw(railA).draw(cloth);
  }],

  ['bird bath', () => {
    const s = scene(S, S, 'G').dots('D', 7, 7, { x0: 3, y0: 3 }).band(25, 27, 'D');
    s.px('Y', [1, 6], [25, 12], [3, 19], [24, 21], [26, 3], [2, 13], [6, 23], [21, 15], [25, 17]);
    const base = part().rrect(7, 23, 20, 25, 1, 'S').rect(9, 21, 18, 22, 'S').rect(11, 14, 16, 22, 'S').outline();
    base.shade('S', 'V').rect(11, 14, 11, 20, 'W').rect(7, 23, 12, 23, 'W');
    const bowl = part().ell(13.5, 11, 11.5, 3, 'S').ell(13.5, 12.5, 9, 3, 'S').outline();
    bowl.shade('S', 'V').ell(13.5, 10.5, 10, 1.8, 'C').rect(6, 10, 10, 10, 'W').px('W', [3, 11], [4, 12]);
    const bird = part().rows(5, 1, ['B...BBB...', 'BB.BBBBB..', '.BBBBBKBYY', '.BBBBBBB..', '..BWWWWB..', '...BWWB...']).outline();
    bird.px('K', [9, 8], [11, 8], [9, 9], [11, 9]).px('V', [7, 4], [8, 4], [7, 3]);
    const splash = part().px('W', [18, 6], [20, 4], [22, 7], [19, 8], [23, 5], [3, 8], [2, 6]).px('C', [18, 7], [20, 5], [22, 8], [23, 6], [3, 9], [2, 7]);
    return s.draw(base).draw(bowl).draw(bird).draw(splash);
  }],

  ['garden hose', () => {
    const s = scene(S, S, 'W').band(25, 27, 'S').dots('S', 7, 7, { x0: 3, y0: 3, y1: 22 });
    const end = part().curve([17, 22], [25, 24], [24, 14], 'G', 2.6).line(24, 14, 24, 8, 'G', 2.6).curve([24, 8], [24, 4.5], [20, 4.5], 'G', 2.6).outline();
    end.edge('G', 'D', 'r', { against: 'K' });
    const coil = part().circ(10.5, 16.5, 9, 'G').circ(10.5, 16.5, 2.6, '.').outline();
    coil.arc(10.5, 16.5, 6.7, 6.7, 0, 360, 'D').arc(10.5, 16.5, 4.5, 4.5, 0, 360, 'D').edge('G', 'D', 'br', { against: 'K' });
    const nozzle = part().poly([[19, 2], [19, 7], [13, 5], [13, 4]], 'Y').rect(19, 2, 20, 7, 'Y').outline();
    nozzle.edge('Y', 'O', 'b', { against: 'K' }).rect(18, 2, 18, 7, 'O').px('W', [19, 2], [20, 2], [16, 3]);
    const spray = part();
    for (const [x, y] of [[10, 3], [7, 2], [4, 2], [1, 3], [10, 5], [7, 6], [4, 8], [2, 11], [9, 1], [6, 0], [2, 0], [1, 7]]) spray.px('C', [x, y], [x - 1, y], [x, y + 1]).px('B', [x, y]);
    return s.draw(spray).draw(end).draw(coil).draw(nozzle);
  }],

  ['rabbit', () => {
    const s = scene(S, S, 'G').dots('D', 7, 7, { x0: 3, y0: 3 });
    s.px('Y', [2, 24], [3, 17], [24, 14], [1, 9], [26, 6], [5, 21], [23, 9], [4, 2], [22, 17], [25, 1]).px('D', [1, 26], [26, 26], [4, 27], [23, 27]);
    const ears = part().ell(9.5, 5.5, 2.2, 5, 'W').ell(17.5, 5.5, 2.2, 5, 'W').outline();
    ears.rect(9, 3, 10, 8, 'M').rect(17, 3, 18, 8, 'M').px('S', [11, 4], [11, 5], [11, 6], [19, 4], [19, 5], [19, 6]);
    const body = part().ell(13.5, 22, 6.5, 4.5, 'W').ell(8.5, 25.5, 2.6, 1.2, 'W').ell(18.5, 25.5, 2.6, 1.2, 'W').outline();
    body.shade('W', 'S');
    const paws = part().px('K', [9, 20], [9, 21], [10, 22], [11, 22], [12, 21], [12, 20], [15, 20], [15, 21], [16, 22], [17, 22], [18, 21], [18, 20]);
    const head = part().ell(13.5, 13.5, 7.5, 5.5, 'W').outline();
    head.shade('W', 'S').px('K', [10, 12], [10, 13], [17, 12], [17, 13], [12, 16], [13, 15], [14, 15], [15, 16]).px('M', [13, 14], [14, 14], [8, 15], [9, 15], [18, 15], [19, 15]);
    const carrot = part().poly([[21, 26], [22, 23], [25, 21], [26, 22], [24, 25]], 'O').outline();
    carrot.px('G', [26, 20], [27, 19], [27, 21], [25, 19], [26, 18]).px('K', [23, 24], [24, 22]);
    return s.draw(ears).draw(body).draw(paws).draw(head).draw(carrot);
  }],

  ['apple tree', () => {
    const s = scene(S, S, 'C').band(23, 27, 'G');
    s.px('D', [1, 24], [2, 24], [6, 26], [7, 26], [20, 26], [25, 25], [26, 25], [13, 27], [17, 24]).px('W', [4, 25], [23, 27], [10, 24]);
    const trunk = part().poly([[11.5, 15], [15.5, 15], [16, 22], [18, 25], [9, 25], [11, 22]], 'N').outline();
    trunk.rect(12, 16, 12, 23, 'A').px('A', [11, 23], [11, 24], [10, 24]).px('K', [14, 19], [14, 20]);
    const top = part().circ(13.5, 8, 7.5, 'G').circ(6, 11.5, 5, 'G').circ(21, 11.5, 5, 'G').circ(8.5, 5.5, 4.5, 'G').circ(18.5, 5.5, 4.5, 'G').circ(10, 14.5, 4, 'G').circ(17, 14.5, 4, 'G').outline();
    top.shade('G', 'D', { depth: 2 }).px('D', [6, 6], [7, 5], [12, 3], [13, 3], [18, 9], [19, 9], [9, 10], [3, 12], [14, 15]);
    for (const [x, y] of [[4, 9], [10, 5], [16, 4], [20, 10], [12, 11], [7, 14], [17, 14]]) top.rows(x, y, ['RR.', 'RRR', '.RU']).px('W', [x, y]);
    const fallen = part().rows(21, 22, ['.RR.', 'RRRR', 'RRRU', '.RU.']).outline().px('W', [22, 23]);
    return s.draw(trunk).draw(top).draw(fallen);
  }],

  ['fountain', () => {
    const s = scene(S, S, 'M').band(15, 27, 'G').band(26, 27, 'D');
    for (let x = 1.5; x < S; x += 5) s.circ(x, 15, 2.6, 'G');
    s.px('D', [3, 18], [8, 16], [20, 17], [25, 19], [1, 22], [26, 23]).px('W', [3, 3], [24, 5], [6, 9], [22, 11]);
    const basin = part().ell(13.5, 20.5, 12, 3, 'S').rect(3, 21, 24, 23, 'S').ell(13.5, 23.5, 10.5, 2, 'S').outline();
    basin.shade('S', 'V').ell(13.5, 20, 10.5, 1.8, 'C').rect(5, 23, 9, 23, 'W');
    const stem = part().rect(12, 10, 15, 20, 'S').outline();
    stem.rect(15, 10, 15, 20, 'V').rect(12, 12, 12, 19, 'W');
    const bowl = part().ell(13.5, 10.5, 7.5, 2, 'S').ell(13.5, 12, 5, 2, 'S').outline();
    bowl.shade('S', 'V').ell(13.5, 10, 6, 1, 'C');
    const top = part().rect(13, 5, 14, 9, 'S').circ(13.5, 4.5, 1.5, 'S').outline();
    const water = part().curve([12, 3], [7, 0], [6, 9], 'C').curve([15, 3], [20, 0], [21, 9], 'C').px('W', [10, 2], [8, 3], [6, 6], [17, 2], [19, 3], [21, 6]);
    water.px('C', [7, 13], [7, 15], [7, 17], [20, 13], [20, 15], [20, 17]).px('W', [7, 14], [7, 16], [7, 18], [20, 14], [20, 16], [20, 18]);
    return s.draw(basin).draw(stem).draw(bowl).draw(top).draw(water);
  }],

  ['garden bench', () => {
    const s = scene(S, S, 'G').dots('D', 5, 4, { x0: 1, y0: 1, y1: 20 }).band(22, 27, 'A').band(22, 22, 'N');
    s.px('N', [3, 25], [10, 26], [18, 25], [24, 26]);
    const legs = part().rect(4, 17, 5, 24, 'N').rect(22, 17, 23, 24, 'N').outline();
    const posts = part().rect(3, 5, 5, 16, 'N').rect(22, 5, 24, 16, 'N').outline();
    posts.px('A', [3, 5], [22, 5]);
    const slats = part().rect(6, 6, 21, 8, 'A').rect(6, 10, 21, 12, 'A').outline();
    slats.rect(6, 8, 21, 8, 'N').rect(6, 12, 21, 12, 'N');
    const seat = part().rect(2, 14, 25, 17, 'A').outline();
    seat.rect(2, 16, 25, 17, 'N').rect(2, 14, 25, 14, 'W');
    const arms = part().rect(1, 11, 6, 12, 'N').rect(21, 11, 26, 12, 'N').outline();
    const heart = part().heart(13.5, 5, 8, 'R').outline();
    heart.shade('R', 'U').glint(11, 7, 'W', 2);
    return s.draw(legs).draw(posts).draw(slats).draw(heart).draw(seat).draw(arms);
  }],

  ['squirrel', () => {
    const s = scene(S, S, 'W').dots('Y', 5, 5, { x0: 1, y0: 1, y1: 22 });
    const branch = part().rect(0, 25, 27, 26, 'N').outline();
    branch.rect(0, 25, 27, 25, 'A');
    const lf = leaf(part(), 0, 23, 5, 20, 3.4, 'G').outline();
    const tail = part().curve([17, 23], [27, 21], [22, 10], 'O', 6).circ(19.5, 7, 4, 'O').outline();
    tail.shade('O', 'N', { depth: 2 }).curve([18, 21], [24, 19], [21, 10], 'A').px('A', [20, 9], [19, 8], [18, 7], [18, 6]);
    const body = part().ell(11.5, 18.5, 5.5, 6, 'O').ell(9.5, 24, 3.5, 1.2, 'O').outline();
    body.ell(9.5, 19, 3, 4, 'A').px('K', [13, 18], [14, 19], [15, 20], [15, 21], [14, 22], [13, 23]);
    const head = part().circ(8.5, 9.5, 4.8, 'O').poly([[9, 5], [11, 1], [13, 6]], 'O').outline();
    head.ell(5.5, 11.5, 2.6, 2, 'A').rect(8, 8, 9, 9, 'K').px('W', [8, 8]).px('K', [3, 10], [5, 12], [6, 13]).px('N', [11, 4], [11, 3]);
    const arm = capsule(part(), 10, 15, 6, 15.5, 1, 'O').outline();
    const acorn = part().rect(3, 14, 5, 15, 'N').rect(3, 16, 5, 17, 'A').px('A', [4, 18]).px('N', [4, 13]).outline();
    return s.draw(branch).draw(lf).draw(tail).draw(body).draw(head).draw(acorn).draw(arm);
  }],

  ['greenhouse', () => {
    const s = scene(S, S, 'B').band(24, 27, 'G').cloud(23, 6, 7, 'W');
    s.px('D', [0, 25], [1, 25], [26, 25], [27, 25], [8, 26], [9, 26], [19, 26], [13, 26], [14, 26], [4, 27], [23, 27]);
    const h = part().poly([[13.5, 2], [3, 11], [3, 24], [24, 24], [24, 11]], 'C').outline();
    // plants inside
    h.rect(4, 21, 9, 23, 'N').rect(18, 21, 23, 23, 'N');
    h.rows(4, 15, ['..G.G.', '.GRGG.', 'GGGGGG', '.GGGRG', 'GRGGG.', '.GGGGG']).rows(18, 15, ['.G..G.', 'GGGRGG', '.GGGG.', 'GRGGRG', 'GGGGGG', '.GRGG.']);
    // glazing bars
    h.rect(3, 11, 24, 11, 'W').rect(3, 12, 3, 24, 'W').rect(24, 12, 24, 24, 'W').rect(10, 12, 10, 24, 'W').rect(17, 12, 17, 24, 'W').rect(11, 13, 16, 13, 'W');
    h.rect(13, 3, 14, 10, 'W').rect(8, 7, 8, 10, 'W').rect(19, 7, 19, 10, 'W').rect(4, 18, 9, 18, 'W').rect(18, 18, 23, 18, 'W');
    h.line(13, 3, 4, 11, 'W').line(14, 3, 23, 11, 'W').rect(13, 14, 14, 24, 'W');
    h.px('K', [12, 19], [15, 19]).px('W', [5, 13], [6, 12], [20, 13], [21, 12]).px('R', [7, 16], [20, 16], [22, 20]);
    return s.draw(h);
  }],

  ['garden gate', () => {
    const s = scene(S, S, 'M').band(23, 27, 'A');
    s.px('N', [9, 25], [17, 26], [13, 24], [5, 26], [22, 25], [12, 27], [20, 24], [1, 25], [26, 26], [15, 25]).px('W', [10, 8], [16, 10], [13, 6]);
    const arch = part().arc(13.5, 13, 9.5, 10, 180, 360, 'G', 4.6).rect(2, 13, 6, 24, 'G').rect(21, 13, 25, 24, 'G').outline();
    arch.shade('G', 'D');
    for (const [x, y] of [[3, 20], [4, 15], [3, 10], [6, 5], [11, 2], [16, 2], [21, 5], [23, 10], [22, 15], [23, 20]]) arch.rect(x, y, x + 1, y + 1, 'R').px('M', [x, y]);
    arch.px('D', [5, 18], [2, 13], [5, 8], [9, 4], [14, 4], [19, 5], [22, 8], [24, 13], [21, 18], [4, 23], [24, 23]);
    const gate = part();
    for (const [x, top] of [[8, 14], [11, 15], [15, 15], [18, 14]]) gate.rect(x, top, x + 1, 23, 'W');
    gate.rect(8, 17, 19, 17, 'S').rect(8, 21, 19, 21, 'S').outline();
    gate.px('K', [13, 19], [14, 19]);
    for (const x of [9, 12, 16, 19]) gate.swap('W', 'S', (xx, y) => xx === x && y > 21);
    return s.draw(arch).draw(gate);
  }],
];
