// The Exotic Frogs kit: Skelefrog, Froglien, Frobbit, Reverse Mermiggle, Toadsie and Frorge, drawn the same way every time,
// at three sizes. Used by the six chapters of the Exotic Frogs DLC.
//
//   import { big, mid, tiny, stand } from './exotic-kit.mjs';
//   s.draw(big('froglien', { mood: 'happy' }), 4, 2);   // top left corner at (4, 2)
//   stand(s, mid('frobbit', { arms: 'up' }), 18, 33);   // or: middle of the head on x = 18, feet on row 33
//
// who: 'skelefrog' | 'froglien' | 'frobbit' | 'reverse' | 'toadsie' | 'frorge'
// Sizes, wide x tall, standing: see the sheet (exotic-kit-demo) or call sizeOf(who, 'mid', opts).
//   big   skelefrog 29 x 31, froglien 29 x 31, frobbit 29 x 41 (ears), reverse 27 x 38
//   mid   skelefrog 17 x 17, froglien 17 x 17, frobbit 17 x 23 (ears), reverse 17 x 21
//   toadsie: big 33 x 36 (head only 33 x 26), mid 19 x 19 (head 19 x 14), tiny 7 x 8
//   frorge: big 27 x 35, 31 wide with arms up (head only 25 x 24), mid 13 x 19, 17 wide with arms up (head 13 x 13), tiny 7 x 8
//   tiny  7 x 8, frobbit 7 x 10, reverse 7 x 9: for crowds and for far away
//
// opts (all optional):
//   mood: 'calm' | 'happy' | 'sad' | 'kiss' (puckered lips; big only)
//   part: 'all' | 'head'           head = the head (and Frobbit's ears) only. For 'reverse': the fish half, no legs
//   arms: 'down' | 'up' | 'none'   'none' draws no arms, so that you can draw your own (arms are 3 wide at big,
//                                  2 wide at mid, outlined). 'reverse' has fins: up and down work, none leaves them off
//   legs: 'stand' | 'kick'         'reverse' only: standing, or kicked out to both sides in a leap
//   flip: true                     mirror left to right
//
// Each call returns a NEW Layer, outlined, shaded and see-through round it, with .cx (the column of the middle of
// the head). Always use these for the six of them, so that they are the same creature in all thirty pictures.
// Toadsie (pink, wine red bob, round rose-gold glasses) and Frorge (green, brown quiff, black-topped glasses) are a couple.
// Skelefrog is white with sand shading: never put him on a white or sand background.

import { Layer, layer } from './draw.mjs';

const WS = 90, CX = 45, HY = 34, SK = '#'; // the working sheet; SK is skin until it is coloured in
const wl = () => layer(WS, WS);

const LOOK = {
  skelefrog: { skin: 'W', lo: 'A', torso: 'V', eyes: 'socket', stitched: true },
  froglien: { skin: 'G', lo: 'D', hi: 'Y', eyes: 'alien', slim: true },
  frobbit: { skin: 'A', lo: 'N', ears: true, teeth: true, tail: true, belly: 'W' },
  toadsie: { skin: 'M', lo: 'R', eyes: 'lens', cheek: 'R', hair: 'bob', specs: 'round' },
  frorge: { skin: 'G', lo: 'D', eyes: 'lens', hair: 'quiff', specs: 'brow' },
};
const GEO = {
  big: { rx: 11.4, ry: 6.5, hcy: 11, bdx: 6, bcy: 4, br: 4.5, chin: 18, tw: 8, tb: 26, my: 12, mw: 4 },
  mid: { rx: 5.4, ry: 3.3, hcy: 5.5, bdx: 3, bcy: 2, br: 2.3, chin: 9, tw: 3, tb: 13, my: 6, mw: 2 },
};

function skin(l, L) {
  l.swap(SK, L.skin);
  return l.edge(L.skin, L.lo, 'br', { against: 'K' });
}

// Bitmaps for the left eye, from its top left corner; the right eye is the mirror image with its shine kept on the left.
const EYES = {
  big: {
    dot: { at: [-2, -2], rows: ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', '.KKK.'] },
    lens: { at: [-2, -2], rows: ['.KKK.', 'KKWKK', 'KWKKK', 'KKKKK', '.KKK.'] },
    socket: { at: [-3, -2], rows: ['..KKK..', '.KWWKK.', '.KWKKK.', 'KKKKKKK', '.KKKKK.', '..KKK..'], right: ['..KKK..', '.KWWKK.', '.KWKKK.', 'KKKKKKK', '.KKKKK.', '..KKK..'] },
    alien: { at: [-4, -2], rows: ['.KKKK...', 'KKWWKK..', 'KWWKKKK.', 'KKKKKKKK', '.KKKKKKK', '..KKKKKK', '...KKKK.'], right: ['...KKKK.', '..KWWKKK', '.KWWKKKK', 'KKKKKKKK', 'KKKKKKK.', 'KKKKKK..', '.KKKK...'], rx: -3 },
  },
  mid: {
    dot: { at: [-1, -1], rows: ['WK', 'KK', 'KK'], right: ['WK', 'KK', 'KK'], rx: 0 },
    socket: { at: [-1, -1], rows: ['WKK', 'KKK', 'KKK'], right: ['WKK', 'KKK', 'KKK'], rx: -1 },
    alien: { at: [-2, -1], rows: ['KWK.', 'KKKK', '.KKK'], right: ['.KWK', 'KKKK', 'KKK.'], rx: -1 },
  },
};

function face(l, L, g, isBig, mood) {
  const E = EYES[isBig ? 'big' : 'mid'], e = E[L.eyes] || E.dot, x = CX, y = HY;
  l.rows(x - g.bdx + e.at[0], y + g.bcy + e.at[1], e.rows);
  l.rows(x + g.bdx + (e.rx ?? e.at[0]), y + g.bcy + e.at[1], e.right || e.rows);
  if (mood === 'sad' && isBig && !L.specs) for (const s of [-1, 1]) { // the outer top corner of each eye droops
    const lid = L.skin === 'W' ? 'S' : L.lo;
    l.swap('K', lid, (xx, yy) => s * (xx - x) > 0 && yy > y + 1 && yy < y + 9 && Math.abs(xx - x) >= 2 && s * (xx - x - s * g.bdx) - (yy - y - g.bcy) >= (L.eyes === 'alien' ? 3 : 2) && yy < y + g.bcy + 1);
  }
  if (isBig) for (const s of [-1, 1]) l.rect(x + s * 9 - 1, y + 12, x + s * 9 + 1, y + 13, L.cheek || 'M');
  else for (const s of [-1, 1]) l.set(x + s * 5, y + 6, L.cheek || 'M');
  if (isBig) l.px(L.skin === 'W' ? 'K' : L.lo, [x - 1, y + 9], [x + 1, y + 9]);
  const my = y + g.my, w = g.mw;
  if (mood === 'happy') {
    if (isBig) l.rect(x - w, my - 1, x + w, my - 1, 'K').px('K', [x - w, my], [x + w, my], [x - w + 1, my + 1], [x + w - 1, my + 1]).rect(x - w + 1, my, x + w - 1, my, 'R').rect(x - w + 2, my + 1, x + w - 2, my + 1, 'M').rect(x - w + 2, my + 2, x + w - 2, my + 2, 'K');
    else l.rect(x - w, my - 1, x + w, my - 1, 'K').px('K', [x - w, my], [x + w, my]).rect(x - w + 1, my, x + w - 1, my, 'R').rect(x - w + 1, my + 1, x + w - 1, my + 1, 'K');
    if (L.teeth) l.rect(x - (isBig ? 1 : 0), my, x + (isBig ? 1 : 0), my, 'W');
  } else if (mood === 'kiss' && isBig) { // a proper pucker
    l.rows(x - 3, y + 10, ['.KK.KK.', 'KRRKRRK', 'KRWRRRK', '.KUUUK.', '..KKK..']);
  } else if (mood === 'sad') {
    l.rect(x - w + 1, my, x + w - 1, my, 'K').px('K', [x - w, my + 1], [x + w, my + 1]);
    if (L.stitched && isBig) l.px('K', [x - 2, my - 1], [x, my - 1], [x + 2, my - 1], [x - 2, my + 1], [x, my + 1], [x + 2, my + 1]);
    if (isBig && L.specs) l.px('C', [x - 8, y + 10], [x - 8, y + 11], [x - 7, y + 11], [x - 8, y + 12], [x - 7, y + 12]);
    else if (isBig) l.px('C', [x - g.bdx - 1, y + g.bcy + 5], [x - g.bdx - 1, y + g.bcy + 6], [x - g.bdx, y + g.bcy + 6]); else l.px('C', [x - 4, y + 5]);
  } else {
    const ww = isBig && (L.stitched || L.teeth) ? w + 1 : w;
    l.px('K', [x - ww, my], [x + ww, my]).rect(x - ww + 1, my + 1, x + ww - 1, my + 1, 'K');
    if (L.stitched && isBig) l.px('K', [x - 3, my], [x - 3, my + 2], [x, my], [x, my + 2], [x + 3, my], [x + 3, my + 2]);
    if (L.teeth) { if (isBig) l.rect(x - 1, my + 2, x + 1, my + 2, 'W').set(x, my + 2, 'S').px('K', [x - 2, my + 2], [x + 2, my + 2], [x - 1, my + 3], [x, my + 3], [x + 1, my + 3]); else l.set(x, my + 1, 'W'); }
  }
}

// The couple's glasses. Toadsie: big round frames, pale rose gold. Frorge: a bold black upper rim and a thin silver lower one.
function specs(l, L, g, isBig) {
  const x = CX, y = HY + g.bcy, round = L.specs === 'round';
  if (isBig) {
    for (const s of [-1, 1]) {
      const c = x + s * g.bdx, d = (xx, yy) => Math.hypot(xx - c, yy - y);
      if (round) l.where((xx, yy) => d(xx, yy) <= 5.6 && d(xx, yy) > 4.6, 'K').where((xx, yy) => d(xx, yy) <= 4.6 && d(xx, yy) > 3.5, 'A');
      l.where((xx, yy) => d(xx, yy) <= 3.5 && (l.g[yy][xx] === null || 'MGUDR'.includes(l.g[yy][xx])), 'W');
      if (!round) l.where((xx, yy) => d(xx, yy) <= 4.4 && d(xx, yy) > 3.5 && yy > y - 2, 'S').rect(c - 4, y - 3, c + 4, y - 3, 'K').px('K', [c - 4, y - 2], [c + 4, y - 2], [c + s * 5, y - 3]);
    }
    if (round) l.rect(x - 1, y - 1, x + 1, y - 1, 'A').rect(x - 1, y - 2, x + 1, y - 2, 'K'); else l.rect(x - 1, y - 2, x + 1, y - 2, 'K');
  } else {
    if (round) for (const s of [-1, 1]) l.px('A', [x + s * 2, y - 1], [x + s * 2, y], [x + s * 2, y + 1], [x + s * 5, y - 1], [x + s * 5, y], [x + s * 5, y + 1], [x + s * 3, y + 2], [x + s * 4, y + 2]);
    else for (const s of [-1, 1]) l.px('K', [x + s * 2, y - 1], [x + s * 5, y - 1]).px('S', [x + s * 3, y + 2], [x + s * 4, y + 2]);
    l.rect(x - 1, y, x + 1, y, round ? 'A' : 'K');
  }
}

// Their hair. Toadsie's wine red bob: the back goes behind the head, the fringe in front of it. Frorge's short brown quiff.
function hairBack(L, isBig) {
  const l = wl(), x = CX, y = HY;
  if (L.hair !== 'bob') return l;
  if (isBig) { l.ell(x, y + 6, 13.4, 8.6, 'U'); for (const s of [-1, 1]) l.ell(x + s * 11.5, y + 13, 3.6, 5.2, 'U').ell(x + s * 13.5, y + 16.5, 2.4, 2, 'U'); }
  else { l.ell(x, y + 3, 6.6, 4.4, 'U'); for (const s of [-1, 1]) l.rect(Math.min(x + s * 5, x + s * 7), y + 3, Math.max(x + s * 5, x + s * 7), y + 9, 'U').set(x + s * 8, y + 9, 'U'); }
  l.outline();
  if (isBig) for (const s of [-1, 1]) l.px('R', [x + s * 13, y + 9], [x + s * 13, y + 10], [x + s * 13, y + 11], [x + s * 13, y + 12]); // a shine down each side
  return l;
}
function hairFront(L, isBig) {
  const l = wl(), x = CX, y = HY;
  if (L.hair === 'bob') {
    if (isBig) l.rows(x - 11, y - 6, ['......KKKKKKKKKKK......', '....KKUUUUUUUUUUUKK....', '...KUUURRRUUUURRUUUK...', '..KUUURUUUUUUUUURUUUK..', '..KUURUUUUUUUUUUUUUUK..', '.KUUUUUUUUUUUUUUUUUUUK.', '.KUUUUUUUUUUUUUUUUUUUK.', 'KUUUUUUUUUUUUUUUUUUUUUK', 'KUUUUUUKUUUKUUUKUUUUUUK', 'KUUUKKK.KUK.KUK.KKKUUUK', 'KUUK.....K...K.....KUUK', 'KUK.................KUK']);
    else l.rows(x - 6, y - 3, ['..KKKKKKKKK..', '.KUUUUUUUUUK.', '.KURRUUURRUK.', 'KUUUUUUUUUUUK', 'KUK..KUK..KUK']);
  } else if (isBig) l.rows(x - 6, y - 5, ['.....KKKKK...', '...KKNNNNNKK.', '..KNNONNNONNK', '.KNNONNNONNNK', '.KNONNNONNNK.', 'KNNNNNONNNNK.', 'KNNKKNNNNKNK.', '.KK..KNNK.K..', '......KK.....']);
  else l.rows(x - 3, y - 3, ['..KKKK.', '.KNNONK', 'KNONNNK', 'KNNNNK.', '.KKNK..']);
  return l;
}

// Frobbit's ears, behind his head: up, or flopped down at the sides when he is sad.
function ears(isBig, mood) {
  const l = wl(), x = CX, y = HY;
  for (const s of [-1, 1]) {
    const e = wl();
    if (mood === 'sad') {
      if (isBig) e.ell(x + s * 12.5, y + 3, 2.6, 2.2, 'A').ell(x + s * 14.5, y + 9, 2.6, 7, 'A').rect(Math.min(x + s * 9, x + s * 13), y + 1, Math.max(x + s * 9, x + s * 13), y + 3, 'A');
      else e.rect(Math.min(x + s * 6, x + s * 7), y + 1, Math.max(x + s * 6, x + s * 7), y + 8, 'A').set(x + s * 5, y + 1, 'A');
      e.outline(); e.edge('A', 'N', 'br', { against: 'K' });
      if (isBig) e.ell(x + s * 14.5, y + 10, 0.9, 4, 'M'); else e.rect(x + s * 7, y + 3, x + s * 7, y + 6, 'M');
    } else {
      if (isBig) e.ell(x + s * 5.5, y - 5, 2.9, 8, 'A').ell(x + s * 4.5, y + 1, 2.4, 3, 'A');
      else e.rect(Math.min(x + s * 2, x + s * 4), y - 4, Math.max(x + s * 2, x + s * 4), y + 1, 'A').rect(x + s * 3, y - 5, x + s * 3, y - 5, 'A');
      e.outline(); e.edge('A', 'N', 'br', { against: 'K' });
      if (isBig) e.ell(x + s * 5.5, y - 4.5, 1.2, 5.5, 'M'); else e.rect(x + s * 3, y - 4, x + s * 3, y, 'M');
    }
    l.draw(e);
  }
  return l;
}

function head(L, g, isBig, mood) {
  const l = wl();
  l.ell(CX, HY + g.hcy, g.rx, g.ry, SK);
  for (const s of [-1, 1]) l.circ(CX + s * g.bdx, HY + g.bcy, g.br, SK);
  l.outline(); skin(l, L);
  if (L.hi) l.where((xx, yy) => l.g[yy][xx] === L.skin && yy <= HY + (isBig ? 2 : 0) && l.get(xx, yy - 1) === 'K', L.hi);
  if (L.hi && isBig) l.px(L.hi, [CX - 10, HY + 9], [CX - 10, HY + 10], [CX - 2, HY + 5], [CX - 1, HY + 5], [CX, HY + 5]);
  face(l, L, g, isBig, mood);
  return l;
}

function body(L, g, isBig) {
  const l = wl(), tw = L.slim ? (isBig ? 5 : 2) : g.tw, top = HY + g.chin - 1, tb = HY + g.tb, tc = L.torso || SK;
  l.rrect(CX - tw, top, CX + tw, tb, isBig ? 2 : 1, tc);
  for (const s of [-1, 1]) { // legs and feet
    if (isBig) l.rect(CX + s * 4 - 1, tb, CX + s * 4 + 1, tb + 1, L.torso ? L.torso : SK).rrect(CX + s * 5 - 3, tb + 1, CX + s * 5 + 3, tb + 2, 1, SK);
    else l.rect(CX + s * 3 - 1, tb + 1, CX + s * 3 + 1, tb + 1, SK);
  }
  l.outline(); skin(l, L);
  if (L.belly) { if (isBig) l.where((x, y) => l.g[y][x] !== null && l.g[y][x] !== 'K' && ((x - CX) / 4.8) ** 2 + ((y - (HY + 23)) / 4.2) ** 2 <= 1, L.belly); else l.rect(CX - 1, top + 2, CX + 1, tb - 1, L.belly); }
  if (L.torso) { // Skelefrog's ribs and hips, white on the dark
    const y0 = HY + g.chin + 1;
    if (isBig) l.rect(CX, y0, CX, y0 + 7, 'W').rect(CX - 5, y0, CX + 5, y0, 'W').rect(CX - 6, y0 + 2, CX + 6, y0 + 2, 'W').rect(CX - 5, y0 + 4, CX + 5, y0 + 4, 'W').px('W', [CX - 6, y0 + 1], [CX + 6, y0 + 1], [CX - 6, y0 + 3], [CX + 6, y0 + 3]).rect(CX - 3, y0 + 7, CX + 3, y0 + 7, 'W').px('W', [CX - 4, y0 + 6], [CX + 4, y0 + 6]);
    else l.rect(CX, y0, CX, tb, 'W').px('W', [CX - 1, y0], [CX + 1, y0], [CX - 2, y0], [CX + 2, y0], [CX - 1, y0 + 2], [CX + 1, y0 + 2], [CX - 2, y0 + 2], [CX + 2, y0 + 2]);
  }
  return l;
}

function arm(L, g, isBig, s, pose) {
  const l = wl(), x = CX, y = HY, seg = (a, b, y0, y1) => l.rect(Math.min(x + s * a, x + s * b), y0, Math.max(x + s * a, x + s * b), y1, SK);
  if (isBig) { if (pose === 'up') { seg(9, 11, y + 17, y + 21); seg(11, 13, y + 9, y + 18); seg(11, 14, y + 8, y + 10); } else { const d = L.slim ? -2 : 0; seg(9 + d, 11 + d, y + 19, y + 25); seg(9 + d, 12 + d, y + 24, y + 26); } }
  else if (pose === 'up') { seg(6, 7, y + 5, y + 9); seg(4, 6, y + 9, y + 10); } else { const d = L.slim ? -1 : 0; seg(4 + d, 5 + d, y + 10, y + 13); }
  l.outline(); skin(l, L);
  if (L.torso && isBig) { // knobbly joints
    const jy = pose === 'up' ? y + 14 : y + 22, a = pose === 'up' ? 12 : 10;
    l.px('K', [x + s * a - 1, jy], [x + s * a + 1, jy]);
  }
  return l;
}

const TINY = {
  skelefrog: { head: 3, rows: ['WW.WW', 'KKWKK', 'MWkWM', 'VWWWV', 'WVWVW', 'WW.WW'] },
  froglien: { head: 3, rows: ['GG.GG', 'KKGKK', 'GKkKG', '.GGG.', 'GGDGG', 'GG.GG'] },
  frobbit: { head: 5, rows: ['A...A', 'M...M', 'AA.AA', 'WKAWK', 'MAkAM', 'AWWWA', 'AWWWA', 'AA.AA'] },
  toadsie: { head: 4, rows: ['.UUU.', 'UUUUU', 'UKMKU', 'UMkMU', 'UMMMU', 'MM.MM'] },
  frorge: { head: 4, rows: ['.NNN.', 'GG.GG', 'KKKKK', 'GWkGW', '.GGG.', 'GG.GG'] },
  reverse: { head: 5, rows: ['..M..', '.CCC.', 'CWKCC', 'CCCBC', 'CBCCC', '.WMW.', '.GGG.', 'GG.GG'] },
};

// Reverse Mermiggle: a fish from the side, standing on its tail end with its lips to the sky, on a frog's hips and legs.
function reverse(isBig, o) {
  const mood = o.mood || 'calm', fins = o.arms || 'down', legs = o.legs || (mood === 'happy' ? 'kick' : 'stand'), x = CX, y = HY, out = wl();
  const k = isBig ? 2 : 1; // big is drawn twice as fine as mid
  // the frog half
  if (o.part !== 'head') {
    const l = wl();
    if (isBig) {
      l.ell(x, y + 25, 7.4, 3.6, SK);
      for (const s of [-1, 1]) {
        if (legs === 'kick') l.line(x + s * 5, y + 26, x + s * 10, y + 24, SK, 4).line(x + s * 10, y + 24, x + s * 12, y + 29, SK, 3).rrect(Math.min(x + s * 10, x + s * 16), y + 29, Math.max(x + s * 10, x + s * 16), y + 31, 1, SK);
        else l.rect(Math.min(x + s * 3, x + s * 6), y + 26, Math.max(x + s * 3, x + s * 6), y + 32, SK).rrect(Math.min(x + s * 2, x + s * 10), y + 33, Math.max(x + s * 2, x + s * 10), y + 34, 1, SK);
      }
    } else {
      l.rect(x - 3, y + 12, x + 3, y + 14, SK);
      for (const s of [-1, 1]) {
        if (legs === 'kick') l.rect(Math.min(x + s * 4, x + s * 6), y + 13, Math.max(x + s * 4, x + s * 6), y + 14, SK).rect(Math.min(x + s * 6, x + s * 7), y + 15, Math.max(x + s * 6, x + s * 7), y + 16, SK).rect(Math.min(x + s * 6, x + s * 8), y + 16, Math.max(x + s * 6, x + s * 8), y + 16, SK);
        else l.rect(Math.min(x + s * 2, x + s * 3), y + 14, Math.max(x + s * 2, x + s * 3), y + 16, SK).rect(Math.min(x + s * 2, x + s * 5), y + 17, Math.max(x + s * 2, x + s * 5), y + 17, SK);
      }
    }
    l.outline().swap(SK, 'G').edge('G', 'D', 'br', { against: 'K' });
    if (isBig && legs === 'stand') l.px('K', [x - 5, y + 34], [x - 7, y + 34], [x + 5, y + 34], [x + 7, y + 34]);
    out.draw(l);
  }
  // fins at the sides, and a back fin
  if (fins !== 'none') for (const s of [-1, 1]) {
    const f = wl();
    if (isBig) { if (fins === 'up' || mood === 'happy') f.poly([[x + s * 6, y + 15], [x + s * 13, y + 7], [x + s * 14, y + 13], [x + s * 7, y + 18]], 'C'); else f.poly([[x + s * 6, y + 12], [x + s * 12, y + 17], [x + s * 11, y + 21], [x + s * 6, y + 18]], 'C'); }
    else if (fins === 'up' || mood === 'happy') f.poly([[x + s * 3, y + 7], [x + s * 7, y + 4], [x + s * 6, y + 8]], 'C'); else f.poly([[x + s * 3, y + 6], [x + s * 6, y + 9], [x + s * 5, y + 10], [x + s * 3, y + 9]], 'C');
    f.outline().edge('C', 'B', 'b', { against: 'K' });
    out.draw(f);
  }
  // the fish half: an egg shape, narrower at the top
  const b = wl();
  b.where((xx, yy) => { const t = (yy - y) / (11.5 * k); if (t < 0 || t > 1) return false; const r = (isBig ? 8.2 : 4.4) * Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.66) ** 2)); return Math.abs(xx - x) <= r; }, 'C');
  b.outline();
  if (isBig) for (let r = 0; r < 4; r++) for (let c = -3; c <= 3; c++) { const sx = x + c * 4 + (r % 2 ? 2 : 0), sy = y + 14 + r * 2; for (const [dx, dy] of [[-1, 0], [0, 1], [1, 0]]) if (b.get(sx + dx, sy + dy) === 'C') b.set(sx + dx, sy + dy, 'B'); }
  else b.px('B', [x - 2, y + 8], [x, y + 8], [x + 2, y + 8], [x - 1, y + 10], [x + 1, y + 10]);
  b.edge('C', 'B', 'r', { against: 'K' });
  // lips at the very top
  const lips = wl();
  if (isBig) {
    if (mood === 'happy') lips.ell(x, y - 1, 4.2, 2.6, 'M').outline().rect(x - 2, y - 2, x + 2, y - 1, 'K').rect(x - 1, y - 1, x + 1, y - 1, 'R');
    else if (mood === 'sad') lips.rect(x - 2, y - 2, x + 2, y - 1, 'M').rect(x - 4, y - 1, x - 3, y + 1, 'M').rect(x + 3, y - 1, x + 4, y + 1, 'M').outline().rect(x - 2, y - 1, x + 2, y - 1, 'U').px('U', [x - 3, y], [x + 3, y]);
    else lips.rrect(x - 3, y - 2, x + 3, y, 1, 'M').outline().rect(x - 2, y - 1, x + 2, y - 1, 'U');
  } else if (mood === 'happy') lips.rect(x - 1, y - 1, x + 1, y, 'M').outline().set(x, y - 1, 'R'); else lips.rect(x - 1, y - 1, x + 1, y, 'M').outline().set(x, y, mood === 'sad' ? 'U' : 'M');
  b.draw(lips);
  // one eye: we see him from the side
  if (isBig) {
    b.circ(x - 3, y + 7, 3.4, 'K').circ(x - 3, y + 7, 2.6, 'W').circ(x - 3, y + 7, 1.6, 'K').px('W', [x - 4, y + 6]);
    if (mood === 'sad') b.px('W', [x - 4, y + 12], [x - 4, y + 13]).px('B', [x - 3, y + 13]).rect(x - 5, y + 4, x - 1, y + 4, 'B');
    b.rect(x + 1, y + 10, x + 3, y + 11, 'M');
  } else { b.rect(x - 2, y + 3, x, y + 5, 'W').rect(x - 1, y + 4, x, y + 5, 'K').set(x + 2, y + 5, 'M'); if (mood === 'sad') b.set(x - 2, y + 6, 'W'); }
  out.draw(b);
  // the shell bow, worn as a belt where fish meets frog
  const bow = wl();
  if (isBig) bow.rows(x - 6, y + 18, ['.KKKK...KKKK.', 'KWMWWKKKWWMWK', 'KMWWMKWKMWWMK', 'KWMWWKKKWWMWK', '.KKKK...KKKK.']); else bow.rect(x - 2, y + 11, x + 2, y + 11, 'W').px('M', [x - 1, y + 11], [x + 1, y + 11]);
  out.draw(bow);
  return out;
}

function crop(l, flip) {
  let x0 = l.w, y0 = l.h, x1 = -1, y1 = -1;
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Layer(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.g[y - y0][x - x0] = l.g[y][x];
  out.cx = CX - x0;
  if (flip) { out.flipX(); out.cx = out.w - 1 - out.cx; }
  return out;
}

function make(who, size, o = {}) {
  if (size === 'tiny') {
    const T = TINY[who], rows = o.part === 'head' ? T.rows.slice(0, T.head) : T.rows, l = wl();
    rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') l.set(CX - 2 + xx, HY + yy, ch === 'k' ? (o.mood === 'happy' ? 'R' : LOOK[who].skin) : ch); }));
    return crop(l.outline(), o.flip);
  }
  const isBig = size === 'big';
  if (who === 'reverse') return crop(reverse(isBig, o), o.flip);
  const L = LOOK[who], g = GEO[size], mood = o.mood || 'calm', out = wl();
  if (!L) throw new Error(`exotic-kit: nobody called "${who}"`);
  if (L.hair) out.draw(hairBack(L, isBig)); // behind her body as well, so that raised arms show in front of it
  if (o.part !== 'head') {
    if (L.tail) out.draw(isBig ? wl().circ(CX + 10, HY + 25, 2.6, 'W').outline().edge('W', 'S', 'br', { against: 'K' }) : wl().rect(CX + 5, HY + 12, CX + 6, HY + 13, 'W').outline());
    const pose = o.arms || 'down';
    out.draw(body(L, g, isBig));
    if (pose !== 'none') for (const s of [-1, 1]) out.draw(arm(L, g, isBig, s, pose));
  }
  if (L.ears) out.draw(ears(isBig, mood));
  const h = head(L, g, isBig, mood);
  if (L.hair) h.draw(hairFront(L, isBig));
  if (L.specs) specs(h, L, g, isBig); // the glasses go on last, over the fringe
  out.draw(h);
  if (L.hair === 'quiff') out.draw(hairFront(L, isBig)); // (his hair stands up in front of the rims)
  return crop(out, o.flip);
}

export const big = (who, opts) => make(who, 'big', opts);
export const mid = (who, opts) => make(who, 'mid', opts);
export const tiny = (who, opts) => make(who, 'tiny', opts);
export function sizeOf(who, size, opts) { const l = make(who, size, opts); return { w: l.w, h: l.h, cx: l.cx }; }
// Draws one onto a scene with the middle of its head on column x and its lowest row on row footY.
export const stand = (scene, l, x, footY) => scene.draw(l, Math.round(x) - l.cx, footY - l.h + 1);
