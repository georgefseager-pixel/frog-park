// The Friggliarchy, part two: the kingdom the three royal frogs defend. 44 x 44.
// Storybook heroism: royal reds, golds, forest greens and stone greys.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// A row of battlements: merlons w wide and h tall with their feet on row y, one every `step` from x0 to x1.
const merlons = (l, x0, x1, y, w, step, h, c) => { for (let x = x0; x <= x1; x += step) l.rect(x, y - h + 1, x + w - 1, y, c); return l; };

// A pointed (gothic) arch about the middle of the picture: hw is half its width,
// sy the row where the curve starts, d how pointed it is (0 = round).
const arch = (hw, sy, d, cx = 21.5) => (x, y) => {
  const dx = Math.abs(x - cx);
  return y >= sy ? dx <= hw : Math.hypot(dx + d, y - sy) <= hw + d;
};

export const pictures = [
  ['sword in the stone', () => {
    const s = scene(S, S, 'D');
    // shafts of light falling through the trees
    s.where((x, y) => { const a = Math.atan2(x - 21, y + 14); return Math.abs(a) < 0.45 && Math.floor((a + 0.45) / 0.1286) % 2 === 0; }, 'G');
    // the dark canopy, and a tree trunk either side
    for (const [x, y, r] of [[2, 1, 6], [10, -1, 5], [15, 1, 3], [41, 1, 6], [33, -1, 5], [28, 1, 3]]) s.circ(x, y, r, 'V');
    const trunks = part().rect(0, 0, 3, 36, 'N').rect(40, 0, 43, 36, 'N').poly([[3, 30], [6, 36], [3, 36]], 'N').poly([[40, 30], [37, 36], [40, 36]], 'N').outline();
    trunks.px('A', [1, 8], [1, 9], [1, 10], [1, 16], [1, 17], [1, 24], [1, 25], [1, 26], [41, 6], [41, 7], [41, 14], [41, 15], [41, 16], [41, 23], [41, 24]);
    trunks.px('K', [2, 12], [3, 13], [2, 20], [42, 10], [41, 19], [42, 20], [42, 28]);
    s.draw(trunks);
    // the glade floor
    s.band(34, 43, 'G');
    for (const [x, y, r] of [[3, 35, 4.5], [9, 35, 2.5], [40, 35, 4.5], [34, 35, 2.5]]) s.circ(x, y, r, 'D');
    s.px('D', [8, 40], [9, 39], [14, 42], [15, 41], [30, 42], [31, 41], [36, 40], [37, 39], [3, 42], [4, 41], [40, 42], [21, 42], [22, 41]);
    // the sword
    const sw = part();
    sw.rect(19, 12, 20, 30, 'W').rect(21, 12, 22, 30, 'S').rect(23, 12, 23, 30, 'V');
    sw.rrect(12, 9, 30, 11, 1, 'Y').rect(20, 5, 22, 8, 'R').circ(21, 2.5, 2, 'Y');
    sw.outline();
    sw.px('O', [13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [24, 11], [25, 11], [26, 11], [27, 11], [28, 11], [29, 11], [30, 10], [22, 4], [22, 3]);
    sw.px('Y', [20, 6], [21, 6], [22, 6], [20, 8], [21, 8], [22, 8]).px('R', [21, 10], [21, 2]).px('W', [20, 1], [13, 9], [14, 9]).px('K', [20, 10], [22, 10]);
    // the stone
    const st = part().rrect(8, 28, 34, 40, 5, 'S').ell(15, 30, 7, 4, 'S').ell(27, 31, 8, 5, 'S').outline();
    st.shade('S', 'V', { depth: 2, against: 'K' });
    st.px('W', [10, 30], [11, 29], [12, 28], [13, 27], [14, 27], [15, 27], [10, 31], [9, 33], [9, 34], [25, 28], [26, 27], [27, 27]);
    st.px('K', [18, 27], [19, 27], [20, 27], [21, 27], [22, 27], [23, 27], [24, 27]).px('V', [19, 28], [20, 28], [21, 28], [22, 28], [23, 28]);
    st.line(14, 33, 17, 36, 'V').line(17, 36, 16, 39, 'V').line(28, 31, 30, 34, 'V').px('V', [24, 37], [25, 38], [31, 35]);
    st.px('G', [9, 39], [10, 40], [11, 40], [12, 40], [31, 40], [32, 40], [33, 39], [29, 27], [30, 27], [31, 28], [32, 28]).px('D', [10, 39], [32, 39], [30, 28]);
    // a bluebird has found a perch
    const bird = part().rows(26, 4, ['.BBB.', 'BBKBO', 'BWWB.', '.BB..']).outline();
    s.draw(sw).draw(st).draw(bird);
    // flowers and drifting motes of light
    for (const [x, y] of [[5, 39], [38, 38], [17, 42], [27, 42]]) s.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    s.px('M', [12, 41], [33, 42], [41, 40], [2, 39], [24, 42]).px('B', [7, 42], [36, 42]);
    s.twinkle(13, 18, 'W').twinkle(31, 21, 'Y').px('Y', [10, 24], [34, 14], [15, 6], [28, 16], [8, 14], [36, 27]).px('W', [26, 22], [16, 23]);
    return s;
  }],

  ['stained-glass window', () => {
    const s = scene(S, S, 'K');
    // the dark stone wall
    for (let y = 2, r = 0; y < S; y += 5, r++) { s.rect(0, y, S - 1, y, 'V'); for (let x = r % 2 ? 2 : 7; x < S; x += 10) s.rect(x, y + 1, x, y + 4, 'V'); }
    const inG = arch(13.5, 21, 4), inF = arch(16.5, 21, 4);
    const fr = part().where((x, y) => y <= 38 && inF(x, y), 'S').rect(2, 39, 41, 41, 'S').outline();
    fr.edge('S', 'V', 'br', { against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    // the glass: panes fanning out from behind the frog's head
    const cx = 21.5, cy = 17;
    const g = part().where((x, y) => y <= 37 && inG(x, y), 'B');
    g.where((x, y) => g.get(x, y) && 'BCP'[(Math.floor(((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 375) / 30)) % 3] === 'C', 'C');
    g.where((x, y) => g.get(x, y) && 'BCP'[(Math.floor(((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 375) / 30)) % 3] === 'P', 'P');
    const lead = part();
    for (let a = 15; a < 360; a += 30) lead.line(cx, cy, cx + Math.cos((a * Math.PI) / 180) * 40, cy + Math.sin((a * Math.PI) / 180) * 40, 'K');
    g.where((x, y) => g.get(x, y) && lead.get(x, y), 'K');
    // a golden halo
    const halo = part().circ(cx, cy, 11.5, 'Y').outline();
    halo.where((x, y) => halo.get(x, y) === 'Y' && Math.hypot(x - cx, y - cy) > 9.6, 'O');
    g.where((x, y) => g.get(x, y) && halo.get(x, y) === 'K', 'K').where((x, y) => g.get(x, y) && halo.get(x, y) === 'Y', 'Y').where((x, y) => g.get(x, y) && halo.get(x, y) === 'O', 'O');
    // the robe, with a white fur collar
    const robe = part().poly([[13, 28], [30, 28], [35, 37], [8, 37]], 'R').outline();
    robe.rect(21, 30, 22, 37, 'K');
    const collar = part().poly([[13, 27], [30, 27], [32, 31], [24, 33], [21.5, 31], [19, 33], [11, 31]], 'W').outline();
    collar.px('K', [14, 30], [17, 31], [26, 31], [29, 30], [20, 30], [23, 30]);
    for (const l of [robe, collar]) g.where((x, y) => g.get(x, y) && l.get(x, y), 'K').where((x, y) => g.get(x, y) && l.get(x, y) && l.get(x, y) !== 'K', '.');
    for (const l of [robe, collar]) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (g.get(x, y) === null && l.get(x, y) && inG(x, y) && y <= 37) g.set(x, y, l.get(x, y));
    g.px('Y', [21, 33], [22, 33], [21, 34], [22, 34]).px('U', [31, 33], [32, 34], [32, 35], [33, 36], [33, 37], [32, 36], [32, 37], [31, 34], [31, 35]);
    g.outline();
    // the frog king
    const frog = part().ell(cx, 22, 9, 6.5, 'G').circ(16.5, 15.5, 3, 'G').circ(26.5, 15.5, 3, 'G').outline();
    frog.shade('G', 'D', { against: 'K' });
    frog.rect(16, 14, 17, 16, 'K').rect(26, 14, 27, 16, 'K').px('W', [16, 14], [26, 14]);
    frog.curve([14, 22], [21.5, 28], [29, 22], 'K').px('M', [13, 23], [14, 24], [29, 24], [30, 23]).px('K', [20, 20], [23, 20]);
    const crown = part().rect(17, 9, 26, 11, 'Y').rows(17, 5, ['Y...YY...Y', 'YY..YY..YY', 'YY.YYYY.YY', 'YYYYYYYYYY']).outline();
    crown.px('R', [21, 10], [22, 10]).px('O', [26, 9], [26, 10], [26, 11], [25, 11], [24, 11]).px('W', [17, 7], [18, 9]).px('B', [18, 10], [25, 10]);
    return s.draw(fr).draw(g).draw(frog).draw(crown);
  }],

  ['castle gate', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 12, 12, 'W').cloud(39, 9, 10, 'W');
    s.band(38, 43, 'G');
    s.poly([[13, 38], [30, 38], [36, 43], [7, 43]], 'A');
    s.px('D', [2, 42], [3, 41], [40, 42], [41, 41], [5, 43], [38, 43]).px('N', [16, 41], [17, 41], [25, 40], [26, 40], [20, 42], [29, 42]);
    // the gatehouse
    const gh = part().rect(6, 5, 37, 38, 'S').rect(0, 22, 5, 38, 'S').rect(38, 22, 43, 38, 'S');
    merlons(gh, 6, 34, 4, 4, 7, 4, 'S');
    gh.rect(-1, 19, 1, 21, 'S').rect(42, 19, 44, 21, 'S').outline();
    gh.shade('S', 'V', { depth: 2, against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    for (const [x, y] of [[8, 9], [15, 7], [26, 8], [33, 10], [9, 15], [32, 16], [7, 20], [34, 21], [8, 27], [33, 28], [7, 33], [34, 34]]) gh.rect(x, y, x + 2, y, 'V');
    // the arch: a ring of stones round a dark doorway
    const cx = 21.5, cy = 23;
    const inRing = (r) => (x, y) => y <= 38 && (y >= cy ? Math.abs(x - cx) <= r : Math.hypot(x - cx, y - cy) <= r);
    const ring = part().where(inRing(11.5), 'W').outline();
    for (let a = 191.25; a < 360; a += 22.5) ring.line(cx + Math.cos((a * Math.PI) / 180) * 8, cy + Math.sin((a * Math.PI) / 180) * 8, cx + Math.cos((a * Math.PI) / 180) * 12, cy + Math.sin((a * Math.PI) / 180) * 12, 'S');
    for (const y of [26, 30, 34]) ring.rect(10, y, 13, y, 'S').rect(30, y, 33, y, 'S');
    const hole = part().where(inRing(7.6), 'V').outline();
    // the portcullis
    const bars = part();
    for (const x of [16, 21, 26]) bars.rect(x, 15, x, 36, 'A').rect(x + 1, 15, x + 1, 36, 'N').px('S', [x, 37], [x + 1, 37], [x, 38]);
    for (const y of [19, 25, 31]) bars.rect(14, y, 29, y, 'A').rect(14, y + 1, 29, y + 1, 'N');
    for (const x of [16, 21, 26]) for (const y of [19, 25, 31]) bars.px('Y', [x, y], [x + 1, y]).px('O', [x, y + 1], [x + 1, y + 1]);
    hole.where((x, y) => hole.get(x, y) === 'V' && bars.get(x, y), 'A');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (hole.get(x, y) === 'A') hole.set(x, y, bars.get(x, y));
    // the royal badge over the gate
    const badge = part().rows(18, 7, ['Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY']).outline();
    badge.px('R', [19, 9], [24, 9]).px('O', [25, 8], [25, 9], [22, 9]);
    s.draw(gh).draw(ring).draw(hole).draw(badge);
    // two guards in frog helmets, each with a tall spear
    const guard = (cx2, fy, dir) => {
      const sx = cx2 + dir * 7;
      const spear = part().rect(sx, 10, sx, fy + 1, 'N').rows(sx - 1, 5, ['.S.', 'SSS', 'SSS', 'SSS', '.S.']).poly([[sx - dir, 11], [sx - dir * 6, 12.5], [sx - dir, 14]], 'R').outline();
      spear.px('W', [sx - 1, 6], [sx, 5]).px('U', [sx - dir, 14], [sx - dir * 2, 14], [sx - dir * 3, 13]);
      const g = part();
      g.ell(cx2 - 2.5, fy, 2.3, 1.2, 'G').ell(cx2 + 2.5, fy, 2.3, 1.2, 'G');
      g.rrect(cx2 - 3.5, fy - 8, cx2 + 3.5, fy - 1, 1, 'R');
      g.rect(cx2 - 5.5, fy - 7, cx2 - 4.5, fy - 4, 'G').rect(cx2 + 4.5, fy - 7, cx2 + 5.5, fy - 4, 'G');
      g.ell(cx2, fy - 12, 5.5, 4, 'G').circ(cx2 - 3, fy - 16, 2, 'G').circ(cx2 + 3, fy - 16, 2, 'G').rect(cx2 - 0.5, fy - 19, cx2 + 0.5, fy - 16, 'R');
      g.outline();
      g.where((x, y) => g.get(x, y) === 'G' && y <= fy - 13, 'S').rect(cx2 - 4.5, fy - 12, cx2 + 4.5, fy - 12, 'K');
      g.px('K', [cx2 - 2.5, fy - 11], [cx2 + 2.5, fy - 11], [cx2 - 2.5, fy - 10], [cx2 + 2.5, fy - 10], [cx2 - 1.5, fy - 9], [cx2 - 0.5, fy - 9], [cx2 + 0.5, fy - 9], [cx2 + 1.5, fy - 9]);
      return part().draw(spear).draw(g);
    };
    return s.draw(guard(5.5, 40, 1)).draw(guard(37.5, 40, -1));
  }],

  ['city walls at sunset', () => {
    const s = scene(S, S, 'O');
    s.band(0, 3, 'P').band(4, 9, 'M');
    s.rect(0, 4, 11, 4, 'P').rect(18, 3, 30, 3, 'M').rect(4, 10, 16, 10, 'M').rect(26, 9, 39, 9, 'O').rect(34, 11, 43, 11, 'M').rect(0, 13, 6, 13, 'M');
    s.circ(15.5, 21, 10.5, 'Y').circ(15.5, 21, 7, 'W');
    s.rows(34, 5, ['K.K', '.K.']).rows(4, 7, ['K.K', '.K.']);
    // the town behind the wall
    const town = part().poly([[2, 24], [2, 17], [5, 14], [8, 17], [8, 24]], 'U').poly([[9, 24], [9, 19], [12, 16], [15, 19], [15, 24]], 'U').rect(18, 13, 20, 24, 'U').poly([[17, 13], [21, 13], [19, 6]], 'U').poly([[21, 24], [21, 18], [24, 15], [27, 18], [27, 24]], 'U');
    town.px('Y', [4, 18], [5, 18], [11, 20], [12, 20], [19, 15], [19, 16], [23, 19], [24, 19]);
    s.draw(town);
    // the wall
    const wall = part().rect(0, 24, 43, 39, 'S');
    merlons(wall, -1, 43, 23, 4, 7, 4, 'S');
    wall.outline();
    wall.shade('S', 'V', { depth: 2, against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    for (const [x, y] of [[2, 27], [10, 29], [18, 27], [5, 32], [14, 34], [21, 31], [2, 36], [9, 36], [20, 36], [40, 28], [41, 33]]) wall.rect(x, y, x + 2, y, 'V');
    wall.rect(11, 30, 11, 33, 'K').rect(22, 30, 22, 33, 'K');
    // the tower
    const tw = part().rect(27, 15, 38, 39, 'S').poly([[24.5, 15], [40.5, 15], [32.5, 4]], 'R').rect(32, 0, 32, 3, 'K').outline();
    tw.where((x, y) => tw.get(x, y) === 'S' && x >= 36, 'V').where((x, y) => tw.get(x, y) === 'S' && x <= 27, 'W');
    tw.where((x, y) => tw.get(x, y) === 'R' && x >= 33 + (15 - y) * 0.2, 'U').rect(26, 16, 39, 16, 'K');
    tw.rect(31, 20, 34, 25, 'K').rect(32, 21, 33, 25, 'Y').px('O', [33, 23], [33, 24], [33, 25]).rect(31, 31, 31, 34, 'K').px('V', [29, 28], [30, 28], [33, 29], [34, 29], [29, 36], [30, 36], [33, 35], [34, 35]);
    tw.poly([[33, 0], [38, 1.5], [33, 3]], 'Y');
    s.draw(wall).draw(tw);
    s.band(40, 43, 'D');
    s.px('G', [2, 41], [3, 40], [8, 42], [9, 41], [16, 41], [17, 40], [23, 42], [24, 41], [30, 41], [31, 40], [38, 42], [39, 41], [42, 41]).px('R', [5, 42], [13, 41], [27, 42], [35, 41]);
    return s;
  }],

  ['great hall', () => {
    const s = scene(S, S, 'V');
    // a chequered floor running away from us
    s.where((x, y) => { if (y < 32) return false; const t = y - 26; return (Math.floor(((x - 21.5) / t) * 3 + 100) + Math.floor(40 / t)) % 2 === 0; }, 'W');
    s.where((x, y) => y >= 32 && s.get(x, y) === 'V', 'S').band(31, 31, 'K');
    s.band(0, 2, 'N').band(3, 3, 'K').band(0, 0, 'A');
    for (const [x, y] of [[8, 8], [34, 12], [10, 20], [33, 24]]) s.rect(x, y, x + 2, y, 'B');
    // stone columns either side
    const col = part().rect(0, 4, 2, 30, 'S').rect(0, 4, 3, 6, 'S').rect(0, 27, 3, 30, 'S').outline();
    col.px('W', [0, 7], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [0, 13], [0, 14], [0, 15], [0, 16], [0, 17], [0, 18], [0, 19], [0, 20], [0, 21], [0, 22], [0, 23], [0, 24], [0, 25], [0, 26], [0, 4], [1, 4], [2, 4], [0, 27], [1, 27], [2, 27]);
    col.mirror(21.5);
    // the great doors, under a window
    const inD = arch(7, 17, 3), inSur = arch(9, 17, 3);
    const sur = part().where((x, y) => y <= 29 && inSur(x, y), 'S').outline();
    sur.edge('S', 'W', 'tl', { against: 'K' });
    const fan = part().where((x, y) => y <= 16 && inD(x, y), 'C').outline();
    for (const a of [210, 240, 270, 300, 330]) fan.line(21.5, 17, 21.5 + Math.cos((a * Math.PI) / 180) * 12, 17 + Math.sin((a * Math.PI) / 180) * 12, 'K');
    fan.where((x, y) => fan.get(x, y) && !(y <= 17 && inSur(x, y)), '.').where((x, y) => fan.get(x, y) === 'C' && Math.hypot(x - 21.5, y - 17) < 4.5, 'W');
    const doors = part().rect(15, 18, 20, 29, 'N').rect(23, 18, 28, 29, 'N').outline();
    doors.rect(15, 18, 15, 29, 'A').rect(23, 18, 23, 29, 'A').rect(15, 20, 20, 20, 'Y').rect(23, 20, 28, 20, 'Y').rect(15, 27, 20, 27, 'Y').rect(23, 27, 28, 27, 'Y').px('Y', [19, 24], [24, 24], [20, 24], [23, 24]).px('K', [18, 22], [18, 23], [25, 22], [25, 23]);
    const step = part().rect(12, 30, 31, 31, 'W').outline();
    step.rect(12, 31, 31, 31, 'S');
    // long banners
    const ban = part().rect(3, 4, 14, 4, 'Y').rect(5, 5, 12, 27, 'R').rows(5, 28, ['RRRRRRRR', 'RRR..RRR', 'RR....RR', 'R......R']).outline();
    ban.rect(12, 6, 12, 28, 'U').rect(5, 5, 12, 5, 'U').px('U', [12, 29], [12, 30], [7, 29], [6, 30]);
    ban.rows(6, 8, ['Y.YY.Y', 'YYYYYY', 'YYYYYY']).rows(7, 14, ['.YY.', 'YWWY', 'YWWY', '.YY.']).rect(5, 22, 11, 22, 'Y').rect(5, 24, 11, 24, 'Y').px('O', [11, 9], [11, 10], [10, 16], [10, 15]);
    ban.mirror(21.5);
    // the red carpet
    const carpet = part().poly([[15, 30], [28, 30], [36, 43], [7, 43]], 'R').outline();
    carpet.line(16, 30, 8, 43, 'Y').line(27, 30, 35, 43, 'Y').line(26, 31, 33, 43, 'U');
    return s.draw(col).draw(sur).draw(fan).draw(doors).draw(step).draw(ban).draw(carpet);
  }],
];
