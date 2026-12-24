// Rae Rabbit's kit: the same Rae in every picture of her chapter, at three sizes. She is a tan lop-eared rabbit with a
// smooth round head (no hair on top), a black T-shirt with a red cross on it, and a temper.
//
//   import { big, mid, tiny, stand } from './rae-kit.mjs';
//   s.draw(big({ mood: 'angry' }), 3, 2);        // top left corner at (3, 2)
//   stand(s, mid({ arms: 'up' }), 18, 33);       // or: middle of the head on x = 18, feet on row 33
//
// Sizes, wide x tall, standing: big 33 x 31 (head only 33 x 24; happy 35 wide; angry 35 x 36, head 35 x 24; shock 21 x 42, head 21 x 30),
// mid 19 x 19 (head only 19 x 14; angry 19 x 22; shock 13 x 24), tiny 11 x 11 (head only 11 x 7). sizeOf('big', opts) tells for the rest.
//
// opts (all optional):
//   mood: 'calm' (a scheming little smile) | 'happy' | 'angry' (shouting) | 'sad' | 'smug' | 'shock' (ears bolt upright) | 'asleep'
//   part: 'all' | 'head' | 'bust' (head, shoulders and shirt, no legs)
//   arms: 'down' | 'up' (fists in the air) | 'none' (draw your own: 3 wide at big, 2 wide at mid, outlined)
//   flip: true     mirror left to right
// Each call returns a NEW Layer, outlined, shaded and see-through round it, with .cx (the column of the middle of the head).
// Her shirt is as dark as her outline: keep her off K and V backgrounds, and off plain A and N ones.
import { Layer, layer } from './draw.mjs';

const WS = 90, CX = 45, HY = 34; // the working sheet: the top of her head is at HY
const wl = () => layer(WS, WS);
const span = (l, s, a, b, y0, y1, c) => l.rect(Math.min(CX + s * a, CX + s * b), y0, Math.max(CX + s * a, CX + s * b), y1, c);

function ears(isBig, mood) {
  const out = wl(), y = HY;
  for (const s of [-1, 1]) {
    const e = wl();
    if (mood === 'shock') { // bolt upright
      if (isBig) { e.ell(CX + s * 5, y - 2.5, 3.4, 7.6, 'A').outline().edge('A', 'N', 'br', { against: 'K' }).ell(CX + s * 5, y - 2.5, 1.2, 4.6, 'M'); }
      else { span(e, s, 2, 4, y - 4, y + 1, 'A'); e.outline().rect(CX + s * 3, y - 3, CX + s * 3, y, 'M'); }
    } else if (mood === 'angry' || mood === 'happy') { // flung out to the sides
      const up = mood === 'angry' ? -1 : 1;
      if (isBig) {
        if (up < 0) e.line(CX + s * 7, y + 4, CX + s * 11, y - 2, 'A', 5).ell(CX + s * 13, y + 1.5, 3.4, 5.4, 'A'); else e.line(CX + s * 7, y + 4, CX + s * 12, y + 7, 'A', 5).ell(CX + s * 13.5, y + 10.5, 3.2, 5.6, 'A');
        e.outline().edge('A', 'N', 'br', { against: 'K' });
        if (up < 0) e.ell(CX + s * 13, y + 2, 1.1, 3, 'M'); else e.ell(CX + s * 13.5, y + 11, 1.1, 3.2, 'M');
      } else {
        if (up < 0) { span(e, s, 4, 7, y - 2, y, 'A'); span(e, s, 6, 8, y - 1, y + 4, 'A'); e.outline(); span(e, s, 7, 7, y, y + 3, 'M'); }
        else { span(e, s, 4, 7, y + 2, y + 4, 'A'); span(e, s, 6, 8, y + 3, y + 8, 'A'); e.outline(); span(e, s, 7, 7, y + 5, y + 7, 'M'); }
      }
    } else if (isBig) { // hanging down, as a lop's do
      // widest near the bottom
      const row = (yy, a, b, c = 'A') => span(e, s, a, b, yy, yy, c);
      row(y + 1, 6, 9); row(y + 2, 6, 10); row(y + 3, 6, 11);
      for (let k = 4; k <= 22; k++) row(y + k, k < 9 ? 7 : k < 14 ? 9 : k < 20 ? 10 : k < 22 ? 11 : 12, k < 5 ? 11 : k < 8 ? 12 : k < 12 ? 13 : k < 16 ? 14 : k < 21 ? 15 : k < 22 ? 14 : 13);
      e.outline().edge('A', 'N', 'br', { against: 'K' });
      for (let k = 11; k <= 20; k++) row(y + k, k < 13 ? 11 : 12, k < 13 ? 12 : k < 16 ? 12 : 13, 'M');

    } else { span(e, s, 3, 6, y + 1, y + 3, 'A'); span(e, s, 5, 7, y + 2, y + 7, 'A'); span(e, s, 6, 8, y + 6, y + 12, 'A'); e.outline(); span(e, s, 7, 7, y + 7, y + 11, 'M'); }
    out.draw(e);
  }
  return out;
}

function head(isBig, mood) {
  const l = wl(), x = CX, y = HY;
  if (isBig) {
    l.ell(x, y + 9, 9.6, 8.6, 'A').ell(x, y + 12, 9.6, 5.7, 'A').outline().edge('A', 'N', 'br', { against: 'K' });
    const by = y + 7; // brows and eyes
    const dot = ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', '.KKK.'];
    if (mood === 'happy') for (const s of [-1, 1]) l.rows(x + s * 5 - 2, by + 1, ['.KKK.', 'K...K']);
    else if (mood === 'asleep') for (const s of [-1, 1]) l.rows(x + s * 5 - 2, by + 2, ['K...K', '.KKK.']);
    else if (mood === 'shock') for (const s of [-1, 1]) l.circ(x + s * 5, by + 2, 3.6, 'K').circ(x + s * 5, by + 2, 2.7, 'W').rect(x + s * 5, by + 1, x + s * 5 + 1, by + 2, 'K');
    else if (mood === 'smug') { l.rows(x - 8, by, ['KKKKKK', '.WWKKK', '.WWKK.']); l.rows(x + 3, by, ['KKKKKK', 'WWKKK.', '.WKK..']); }
    else {
      for (const s of [-1, 1]) l.rows(x + s * 5 - 2, by, dot);
      if (mood === 'angry') for (const s of [-1, 1]) l.px('A', [x + s * 3, by], [x + s * 4, by], [x + s * 6, by]).px('K', [x + s * 2, by + 1], [x + s * 3, by + 1], [x + s * 4, by], [x + s * 5, by], [x + s * 6, by - 1], [x + s * 7, by - 1]);
      else if (mood === 'sad') for (const s of [-1, 1]) l.px('K', [x + s * 3, by - 3], [x + s * 4, by - 3], [x + s * 5, by - 2], [x + s * 6, by - 2]);
      else for (const s of [-1, 1]) l.px('K', [x + s * 3, by - 2], [x + s * 4, by - 2], [x + s * 5, by - 3], [x + s * 6, by - 3]);
    }
    for (const s of [-1, 1]) l.rect(x + s * 8 - 1, y + 13, x + s * 8 + (s < 0 ? 1 : 0), y + 14, 'M');
    l.rect(x - 1, y + 11, x + 1, y + 11, 'R').set(x, y + 12, 'R');
    const m = { calm: ['K.....K', '.KK.KK.', '...K...'], asleep: ['K.....K', '.KK.KK.', '...K...'], smug: ['......K', 'KKK.KK.', '...K...'], sad: ['..KKK..', '.K...K.'], happy: ['KKKKKKK', 'KWWWWWK', 'KRRRRRK', '.KMMMK.', '..KKK..'], angry: ['.KKKKKKK.', 'KWWWWWWWK', 'KRRRRRRRK', 'KRRMMMRRK', '.KKKKKKK.'], shock: ['.KKK.', 'KRRRK', 'KRRRK', '.KKK.'] }[mood];
    l.rows(x - (m[0].length >> 1), y + 13, m);
    if (mood === 'sad') for (const s of [-1, 1]) l.px('C', [x + s * 6, y + 12], [x + s * 6, y + 13], [x + s * 7, y + 12], [x + s * 7, y + 13], [x + s * 6, y + 14], [x + s * 7, y + 14]);
  } else {
    l.ell(x, y + 5.5, 5.4, 5, 'A').rect(x - 5, y + 5, x + 5, y + 8, 'A').outline().edge('A', 'N', 'r', { against: 'K' });
    if (mood === 'happy') for (const s of [-1, 1]) l.rows(x + s * 3 - 1, y + 4, ['.K.', 'K.K']);
    else if (mood === 'asleep') for (const s of [-1, 1]) l.rows(x + s * 3 - 1, y + 5, ['K.K', '.K.']);
    else if (mood === 'shock') for (const s of [-1, 1]) l.rect(x + s * 3 - 1, y + 3, x + s * 3 + 1, y + 5, 'W').set(x + s * 3, y + 4, 'K');
    else if (mood === 'smug') { l.rows(x - 4, y + 4, ['KKK', 'WKK']); l.rows(x + 2, y + 4, ['KKK', 'WKK']); }
    else for (const s of [-1, 1]) { l.rows(x + s * 3 - (s < 0 ? 1 : 0), y + 4, ['WK', 'KK', 'KK']); if (mood === 'angry') l.px('K', [x + s * 1, y + 4], [x + s * 2, y + 3], [x + s * 3, y + 3], [x + s * 4, y + 2]); }
    for (const s of [-1, 1]) l.set(x + s * 5, y + 7, 'M');
    l.set(x, y + 6, 'R');
    if (mood === 'happy') l.rows(x - 2, y + 7, ['KKKKK', 'KRRRK', '.KKK.']);
    else if (mood === 'angry') l.rows(x - 3, y + 7, ['KKKKKKK', 'KWWWWWK', 'KRRRRRK', '.KKKKK.']);
    else if (mood === 'shock') l.rows(x - 1, y + 7, ['KKK', 'KRK', 'KKK']);
    else if (mood === 'sad') l.rows(x - 2, y + 8, ['.KKK.', 'K...K']).px('C', [x - 4, y + 7], [x - 4, y + 8], [x + 4, y + 7], [x + 4, y + 8]);
    else if (mood === 'smug') l.px('K', [x - 1, y + 8], [x, y + 8], [x + 1, y + 8], [x + 2, y + 7]);
    else l.rows(x - 2, y + 7, ['K...K', '.KKK.']);
  }
  return l;
}

function body(isBig, bust) {
  const l = wl(), x = CX, y = HY;
  if (isBig) {
    const top = y + 17, tb = y + 26;
    if (!bust) for (const s of [-1, 1]) l.draw(wl().rect(x + s * 3 - 1, tb, x + s * 3 + 1, tb + 2, 'A').rrect(x + s * 4 - 3, tb + 2, x + s * 4 + 3, tb + 3, 1, 'A').outline().edge('A', 'N', 'r', { against: 'K' }));
    l.draw(wl().rrect(x - 6, top, x + 6, tb, 1, 'K').outline());
    l.rect(x - 1, top + 2, x + 1, top + 8, 'R').rect(x - 3, top + 4, x + 3, top + 6, 'R');
  } else {
    const top = y + 10, tb = y + 15;
    if (!bust) for (const s of [-1, 1]) l.draw(wl().rect(x + s * 2 - 1, tb, x + s * 2 + 1, tb + 2, 'A').outline());
    l.draw(wl().rect(x - 3, top, x + 3, tb, 'K').outline());
    l.rect(x, top + 2, x, top + 4, 'R').rect(x - 1, top + 3, x + 1, top + 3, 'R');
  }
  return l;
}

function arm(isBig, s, up) {
  const l = wl(), y = HY;
  if (isBig) {
    if (up) { span(l, s, 9, 11, y + 17, y + 22, 'A'); span(l, s, 10, 13, y + 14, y + 18, 'A'); span(l, s, 6, 9, y + 20, y + 23, 'K'); }
    else { span(l, s, 7, 9, y + 19, y + 26, 'A'); span(l, s, 6, 9, y + 18, y + 21, 'K'); }
    l.outline().edge('A', 'N', 'r', { against: 'K' });
    if (up) l.px('N', [CX + s * 11, y + 16], [CX + s * 12, y + 16]); // knuckles
  } else {
    if (up) { span(l, s, 5, 6, y + 10, y + 13, 'A'); span(l, s, 6, 7, y + 8, y + 10, 'A'); span(l, s, 4, 5, y + 12, y + 13, 'K'); }
    else { span(l, s, 4, 5, y + 11, y + 15, 'A'); span(l, s, 4, 5, y + 11, y + 12, 'K'); }
    l.outline();
  }
  return l;
}

const TINY = ['..AAAAA..', '.AAAAAAA.', 'AAKAAAKAA', 'AMAARAAMA', 'AMAmmmAMA', 'A.KKRKK.A', '..KRRRK..', '..KKRKK..', '..AA.AA..'];

function crop(l, flip) {
  let x0 = l.w, y0 = l.h, x1 = -1, y1 = -1;
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Layer(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.g[y - y0][x - x0] = l.g[y][x];
  out.cx = CX - x0;
  if (flip) { out.flipX(); out.cx = out.w - 1 - out.cx; }
  return out;
}

function make(size, o = {}) {
  const mood = o.mood || 'calm';
  if (size === 'tiny') {
    const l = wl(), rows = o.part === 'head' ? TINY.slice(0, 5) : TINY;
    rows.forEach((r, yy) => [...r].forEach((c, xx) => { if (c !== '.') l.set(CX - 4 + xx, HY + yy, c === 'm' ? (mood === 'angry' || mood === 'happy' ? 'R' : 'A') : c); }));
    return crop(l.outline(), o.flip);
  }
  const isBig = size === 'big', out = wl(), part = o.part || 'all', arms = o.arms || (mood === 'happy' || mood === 'angry' ? 'up' : 'down');
  out.draw(ears(isBig, mood));
  if (part !== 'head') out.draw(body(isBig, part === 'bust'));
  if (part !== 'head' && arms === 'down') for (const s of [-1, 1]) out.draw(arm(isBig, s, false));
  out.draw(head(isBig, mood));
  if (['calm', 'smug', 'sad', 'asleep'].includes(mood)) { const e = ears(isBig, mood); out.draw(e); const h = head(isBig, mood); out.draw(h, 0, 0); }
  if (part !== 'head' && arms === 'up') for (const s of [-1, 1]) out.draw(arm(isBig, s, true));
  return crop(out, o.flip);
}

export const big = (opts) => make('big', opts);
export const mid = (opts) => make('mid', opts);
export const tiny = (opts) => make('tiny', opts);
export function sizeOf(size, opts) { const l = make(size, opts); return { w: l.w, h: l.h, cx: l.cx }; }
// Draws one onto a scene with the middle of her head on column x and her lowest row on row footY.
export const stand = (scene, l, x, footY) => scene.draw(l, Math.round(x) - l.cx, footY - l.h + 1);
