/* Overworld ground painter: bakes a whole map's ground into one canvas in world pixels, so the
 * ground is painted as one surface instead of a grid of repeated tiles.
 *
 *  - Grass varies in big soft patches (value noise, dithered seams) with scattered tufts and the
 *    odd daisy, so no two screens look alike.
 *  - Paths, ponds and tall-grass beds come from tile masks smoothed by bilinear interpolation and a
 *    little noise: corners round off, edges wobble organically, and every edge gets a rim (a
 *    darker lip on paths, a wet bank, foam and depth in water).
 *  - Ledge faces, interiors and building footprints use the painted tiles.
 *  - Objects (trees, bushes, rocks, lanterns, signs, houses, fences) bake a soft drop shadow
 *    toward the lower right, one tone darker than whatever lies beneath.
 * Animated bits (swaying tall grass, water glints, stove, lanterns) are drawn per frame on top.
 *
 *   SH.ground.bake(map) -> canvas
 */
(function (G) {
  'use strict';
  const SH = G.SH;
  const P = SH.pal, C = P.IDX;
  const T = 16;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sstep = (t) => t * t * (3 - 2 * t);
  function vnoise(x, y, s, seed) {
    const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), tx = sstep(fx - ix), ty = sstep(fy - iy);
    const a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
    return (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
  }
  function ramp(cols, f, x, y, k = 2.4) {
    f = Math.max(0, Math.min(cols.length - 1, f));
    const i = Math.floor(f), fr = f - i;
    if (i >= cols.length - 1) return cols[cols.length - 1];
    const q = Math.max(0, Math.min(1, (fr - 0.5) * k + 0.5));
    return q > bayer(x, y) ? cols[i + 1] : cols[i];
  }
  // one tone darker, for baked shadows
  const DARK = { mint: 'lime', lime: 'grass', grass: 'leaf', leaf: 'forest', forest: 'forest', cream: 'sand', sand: 'tan', tan: 'cocoa', cocoa: 'cocoa', paper: 'cream',
    cloud: 'ice', ice: 'sky', sky: 'ocean', ocean: 'navy', white: 'cloud', pink: 'rose', blush: 'pink', lemon: 'honey', lavender: 'lilac', butter: 'lemon', honey: 'orange' };
  const NAME = {}; for (const k of Object.keys(C)) if (NAME[C[k]] == null) NAME[C[k]] = k;
  // the first-palette aliases share indices with the real names; prefer the real names
  for (const n of ['mint', 'lime', 'grass', 'leaf', 'forest', 'cream', 'sand', 'tan', 'cocoa', 'paper', 'cloud', 'ice', 'sky', 'ocean', 'navy', 'white', 'pink', 'blush', 'lemon', 'lavender', 'butter', 'honey', 'rose']) NAME[C[n]] = n;

  const FLOWERS = [['pink', 'lemon'], ['white', 'honey'], ['lavender', 'butter'], ['blush', 'rose'], ['lemon', 'orange'], ['white', 'pink']];

  function bake(map) {
    const rows = map.rows, MW = rows[0].length * T, MH = rows.length * T;
    const buf = new Uint8Array(MW * MH);
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < MW && y < MH) buf[y * MW + x] = typeof c === 'string' ? C[c] : c; };
    const get = (x, y) => buf[y * MW + x];
    const at = (tx, ty) => (rows[ty] && rows[ty][tx]) || (map.interior ? 'X' : 'T');
    const inBuilding = (tx, ty) => (map.buildings || []).some((b) => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h);
    const stamp = (pix, ox, oy) => { for (let y = 0; y < pix.h; y++) for (let x = 0; x < pix.w; x++) { const v = pix.px[y * pix.w + x]; if (v) set(ox + x, oy + y, v); } };

    if (map.interior) {
      // rooms: the painted tiles as they are
      rows.forEach((r, ty) => [...r].forEach((c, tx) => {
        const v = (tx + ty) % 3;
        if (c === 'X') return;   // ceiling / outside the room: left empty
        const key = { W: ['wall', tx % 2], w: ['window', 0], K: ['shelf', 0], F: ['stove', 0], k: ['counter', 0], R: ['rug', tx % 4], M: ['mat', 0] }[c] || ['floor', v];
        if (key) stamp(key[0] === 'stove' ? SH.tiles.PAINT.stove(0, 0) : SH.tiles.PAINT[key[0]](key[1]), tx * T, ty * T);
      }));
      // a soft shadow along the foot of the back wall
      for (let x = 0; x < MW; x++) for (let y = 2 * T; y < 2 * T + 3; y++) { const n = NAME[get(x, y)]; if (n && (y === 2 * T || bayer(x, y) < 0.5) && DARK[n]) set(x, y, DARK[n]); }
      return toCanvas(buf, MW, MH);
    }

    // ---- masks at tile resolution, smoothed per pixel
    const mask = (fn) => (px, py) => {
      const fx = (px + 0.5) / T - 0.5, fy = (py + 0.5) / T - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const v = (a, b) => (fn(at(a, b), a, b) ? 1 : 0);
      return (v(ix, iy) * (1 - tx) + v(ix + 1, iy) * tx) * (1 - ty) + (v(ix, iy + 1) * (1 - tx) + v(ix + 1, iy + 1) * tx) * ty;
    };
    const pathM = mask((c, a, b) => c === '=' && !inBuilding(a, b));
    const waterM = mask((c) => c === '~');
    const tallM = mask((c) => c === '"');

    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const tc = at(Math.floor(x / T), Math.floor(y / T));
      const wob = (vnoise(x, y, 5, 7) - 0.5) * 0.16;
      // grass: big soft patches, two tones either side of the base, dithered seams
      const m = vnoise(x, y, 44, 3) * 0.7 + vnoise(x, y, 13, 4) * 0.3;
      let col = ramp(['leaf', 'grass', 'lime'], 0.6 + m * 1.2, x, y, 2.2);
      const tv = tallM(x, y) + wob;
      if (tv > 0.42) col = tv > 0.5 ? 'leaf' : ramp(['leaf', 'grass'], (0.5 - tv) * 12, x, y);   // the shade under tall grass
      const pv = pathM(x, y) + wob;
      if (pv > 0.5) col = pv < 0.535 ? 'tan' : ramp(['sand', 'cream'], 0.05 + vnoise(x, y, 11, 11) * 0.8, x, y, 3);
      else if (pv > 0.44) col = DARK[col] || col;   // a darker lip of grass along the path
      const wv = waterM(x, y) + wob * 0.6;
      if (wv > 0.5) {
        const d = (wv - 0.5) * 2;
        col = d < 0.1 ? 'cloud' : d < 0.22 ? 'ice' : 'sky';
        if (d >= 0.1 && waterM(x, y - 3) < 0.5) col = 'ocean';                         // the bank throws a thin shade on the water
        else if (d > 0.3 && hash(Math.floor(x / 5), y, 41) < 0.08 && (y & 1)) col = 'ice';   // baked ripple dashes
      } else if (wv > 0.4) col = wv > 0.46 ? 'leaf' : DARK[col] || col;   // wet bank
      set(x, y, col);
    }

    // ---- details on open grass: tufts and the odd daisy (fixed by hash, never on paths or water)
    for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[0].length; tx++) {
      const c = at(tx, ty);
      if (c === '#' || c === '~' || c === '=' || inBuilding(tx, ty)) continue;
      for (let k = 0; k < 3; k++) {
        const x = tx * T + 2 + Math.floor(hash(tx, ty, k) * 12), y = ty * T + 2 + Math.floor(hash(ty, tx, k + 9) * 12);
        if (pathM(x, y) > 0.35 || waterM(x, y) > 0.3) continue;
        const base = NAME[get(x, y)];
        if (c === '"') continue;
        set(x, y, DARK[base] || 'leaf'); set(x - 1, y, DARK[base] || 'leaf'); set(x + 1, y, DARK[base] || 'leaf');
        set(x, y - 1, base === 'lime' ? 'mint' : 'lime'); set(x - 1, y - 2, base === 'lime' ? 'mint' : 'lime'); set(x + 1, y - 1, 'lime');
      }
      if (c === '*') {
        // a flower bed: clusters of five-petal flowers, each with a leaf and a shadow pixel
        const spots = [[3, 3], [10, 2], [6, 8], [13, 8], [2, 12], [9, 13], [13, 13]];
        spots.forEach(([sx, sy], i) => {
          const fl = FLOWERS[Math.floor(hash(tx * 7 + i, ty * 3 + i, 2) * FLOWERS.length)];
          const x = tx * T + sx + Math.floor(hash(tx, ty, i + 20) * 2), y = ty * T + sy + Math.floor(hash(ty, tx, i + 30) * 2);
          set(x + 1, y + 2, 'leaf'); set(x, y + 2, 'forest'); set(x - 1, y + 1, 'leaf');
          set(x, y - 1, fl[0]); set(x - 1, y, fl[0]); set(x + 1, y, fl[0]); set(x, y + 1, DARK[fl[0]] || fl[0]); set(x, y, fl[1]);
          if (i % 3 === 0) set(x - 1, y - 1, 'white');
        });
      } else if (hash(tx, ty, 77) < 0.12 && c !== '"' && c !== 'T') {
        const x = tx * T + 4 + Math.floor(hash(tx, ty, 78) * 8), y = ty * T + 4 + Math.floor(hash(tx, ty, 79) * 8);
        if (pathM(x, y) < 0.3) { set(x, y - 1, 'white'); set(x - 1, y, 'white'); set(x + 1, y, 'white'); set(x, y + 1, 'white'); set(x, y, 'lemon'); }
      }
      // pebbles on paths
      if (c === '=' && hash(tx, ty, 50) < 0.5) { const x = tx * T + 3 + Math.floor(hash(tx, ty, 51) * 10), y = ty * T + 3 + Math.floor(hash(tx, ty, 52) * 10); set(x, y, 'paper'); set(x + 1, y, 'cream'); set(x, y + 1, 'tan'); set(x + 1, y + 1, 'tan'); }
    }

    // ---- ledges: painted faces and terrace rims
    rows.forEach((r, ty) => [...r].forEach((c, tx) => {
      if (c !== '#') return;
      const v = Math.floor(hash(tx, ty, 3) * 4);
      if (at(tx, ty + 1) !== '#' && ty + 1 < rows.length) stamp(SH.tiles.PAINT[at(tx, ty - 1) === '#' ? 'cliff' : 'cliffCap'](v), tx * T, ty * T);
      else {
        // raised grass: the patches continue; rims where the terrace drops away
        if (at(tx - 1, ty) !== '#') for (let y = 0; y < T; y++) { set(tx * T, ty * T + y, 'tan'); set(tx * T + 1, ty * T + y, 'leaf'); }
        if (at(tx + 1, ty) !== '#') for (let y = 0; y < T; y++) { set(tx * T + T - 1, ty * T + y, 'tan'); set(tx * T + T - 2, ty * T + y, 'leaf'); }
        if (at(tx, ty - 1) !== '#' && ty > 0) for (let x = 0; x < T; x++) set(tx * T + x, ty * T, 'lime');
      }
    }));

    // ---- baked drop shadows, one tone darker than the ground beneath, toward the lower right
    const shade = new Uint8Array(MW * MH);
    const oval = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (d <= 1 && (d < 0.75 || bayer(x, y) < 0.5) && x >= 0 && y >= 0 && x < MW && y < MH) shade[y * MW + x] = 1; } };
    rows.forEach((r, ty) => [...r].forEach((c, tx) => {
      const X = tx * T, Y = ty * T;
      if (c === 'T') oval(X + 10, Y + 14, 10, 4);
      else if (c === 't' || c === 'o') oval(X + 9, Y + 14, 7, 3);
      else if ('LSmhgY'.includes(c)) oval(X + 9, Y + 15, 4.5, 2);
      else if (c === '-') for (let x = 0; x < T; x++) { shade[(Y + 15) * MW + X + x] = 1; if (Y + 16 < MH) shade[(Y + 16) * MW + X + x] = (x & 1); }
    }));
    for (const b of map.buildings || []) {
      const x0 = b.x * T + 4, x1 = (b.x + b.w) * T + 4, yb = (b.y + b.h) * T;
      for (let y = yb; y < yb + 4 && y < MH; y++) for (let x = x0; x < x1 && x < MW; x++) if (y < yb + 3 || bayer(x, y) < 0.5) shade[y * MW + x] = 1;
      for (let y = b.y * T + 10; y < yb; y++) for (let x = (b.x + b.w) * T; x < x1 && x < MW; x++) shade[y * MW + x] = 1;
    }
    for (let i = 0; i < shade.length; i++) if (shade[i]) { const n = NAME[buf[i]]; if (DARK[n]) buf[i] = C[DARK[n]]; }
    return toCanvas(buf, MW, MH);
  }

  function toCanvas(buf, w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'), id = x.createImageData(w, h);
    for (let i = 0; i < buf.length; i++) { const v = buf[i]; if (!v) continue; const c = P.RGB[v]; id.data[i * 4] = c[0]; id.data[i * 4 + 1] = c[1]; id.data[i * 4 + 2] = c[2]; id.data[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
    return cv;
  }

  SH.ground = { bake };
})(typeof window !== 'undefined' ? window : globalThis);
