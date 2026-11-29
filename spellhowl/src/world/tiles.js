/* Overworld tileset, painted in code from the master palette (no images, no noise: every
 * speckle comes from a fixed hash pattern). Tiles are 16x16; tall objects (pines, braziers,
 * buildings) are larger and drawn depth-sorted by the world renderer.
 *
 *   SH.tiles.get(key, variant, frame) -> canvas      (cached)
 *   SH.tiles.building(spec) -> canvas                 (roof, walls, windows, door, sign)
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const T = 16;
  const C = (n) => P.IDX[n];
  const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  /* tiny palette-index canvas */
  function Pix(w, h) {
    const px = new Uint8Array(w * h);
    const o = {
      w, h, px,
      set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = typeof c === 'string' ? C(c) : c; },
      get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : 0; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) o.set(x + i, y + j, c); return o; },
      fill(c) { return o.rect(0, 0, w, h, c); },
      hline(x0, x1, y, c) { for (let x = x0; x <= x1; x++) o.set(x, y, c); },
      vline(x, y0, y1, c) { for (let y = y0; y <= y1; y++) o.set(x, y, c); },
      // 1px outline in `c` around every opaque pixel (exterior only)
      outline(c) {
        const add = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (px[y * w + x]) continue;
          if (o.get(x - 1, y) || o.get(x + 1, y) || o.get(x, y - 1) || o.get(x, y + 1)) add.push([x, y]);
        }
        for (const [x, y] of add) o.set(x, y, c);
        return o;
      },
    };
    return o;
  }

  function toCanvas(p) {
    const cv = document.createElement('canvas'); cv.width = p.w; cv.height = p.h;
    const x = cv.getContext('2d'); const id = x.createImageData(p.w, p.h);
    for (let i = 0; i < p.px.length; i++) { const v = p.px[i]; if (!v) continue; const c = P.RGB[v]; id.data.set([c[0], c[1], c[2], 255], i * 4); }
    x.putImageData(id, 0, 0);
    return cv;
  }

  /* ---------------- ground ---------------- */
  function snow(v) {
    const p = Pix(T, T).fill('snow2');
    // a few fixed sparkles and soft dents per variant
    for (let k = 0; k < 4; k++) { const x = (hash(v, k) * 14 + 1) | 0, y = (hash(k, v, 3) * 14 + 1) | 0; p.set(x, y, 'snow1'); if (k === 0) p.set(x + 1, y, 'white'); }
    if (v === 1) { for (let x = 4; x < 10; x++) { p.set(x, 10, 'snow1'); } p.set(10, 11, 'frost'); p.set(3, 11, 'frost'); }
    if (v === 4) { p.set(4, 11, 'frost'); p.set(5, 11, 'slate'); }
    return p;
  }
  // deep drifts: where monsters roam (the "tall grass" of the snowfields)
  function drift(v, frame) {
    const p = Pix(T, T).fill('snow2');
    // one or two big wind-carved mounds per tile, placed by variant so the field never tiles
    const mound = (cx, by, w, hgt) => {
      for (let x = -w; x <= w; x++) {
        const top = by - Math.round(hgt * Math.sqrt(Math.max(0, 1 - (x / (w + 0.5)) ** 2)));
        for (let y = top; y <= by; y++) {
          let c = 'snow1';
          if (y === top) c = x < -w / 3 ? 'white' : 'snow1';
          else if (y >= by - 1 && x > -w / 2) c = 'frost';
          p.set(cx + x, y, c);
        }
        if (x > -w + 1) p.set(cx + x, by + 1, 'frost');
      }
      p.set(cx - Math.round(w / 2) + frame, by - hgt - 1 + (frame ? 1 : 0), 'white');   // blown spindrift
    };
    const k = v % 4, j = ((v >> 2) % 4) - 1;   // 16 layouts: pattern x horizontal jitter
    if (k === 0) { mound(5 + j, 11, 5, 4); mound(12 + j, 5, 3, 2); }
    else if (k === 1) { mound(8 + j, 12, 6, 5); }
    else if (k === 2) { mound(4 + j, 7, 4, 3); mound(11 + j, 13, 4, 3); }
    else { mound(7 + j, 9, 5, 4); mound(13 + j, 14, 2, 1); }
    return p;
  }
  function cobble(v) {
    const p = Pix(T, T).fill('dusk');
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      for (let col = -1; col < 3; col++) {
        const x0 = col * 8 + off, y0 = row * 4;
        const w = 7, h = 3;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const edgeTL = x === 0 || y === 0, edgeBR = x === w - 1 || y === h - 1;
          p.set(x0 + x, y0 + y, edgeTL ? 'snow2' : edgeBR ? 'slate' : 'frost');
        }
      }
    }
    for (let k = 0; k < 4; k++) p.set((hash(v, k, 7) * 16) | 0, (hash(k, v, 9) * 16) | 0, 'snow1');
    return p;
  }
  function cliff(v, capped) {
    const p = Pix(T, T).fill('night3');
    // lit facets (upper left) and cracks
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const f = ((x + y * 2 + v * 5) % 11);
      if (f < 3 && x + y < 18) p.set(x, y, 'night4');
      if (f === 5) p.set(x, y, 'night2');
    }
    p.vline(5 + (v % 4), 3, 9, 'night2'); p.set(6 + (v % 4), 9, 'night2');
    p.hline(0, 15, 15, 'night2');
    if (capped) {
      for (let x = 0; x < T; x++) {
        const d = 3 + ((x * 7 + v) % 5 === 0 ? 2 : (x * 3 + v) % 4 === 0 ? 1 : 0);
        for (let y = 0; y < d; y++) p.set(x, y, y === 0 ? 'white' : y === d - 1 ? 'frost' : 'snow1');
      }
    }
    return p;
  }
  function ice(v) {
    const p = Pix(T, T).fill('dusk');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if ((x - y + 32 + v * 3) % 13 < 2) p.set(x, y, 'frost');
    p.set(3, 3, 'ice1'); p.set(4, 3, 'white'); p.set(12, 10, 'ice1');
    for (let k = 0; k < 6; k++) p.set(6 + k, 8 + (k % 2), 'slate');
    return p;
  }

  /* ---------------- objects ---------------- */
  function pine(v) {
    const p = Pix(T, 32);
    const tiers = 4, cx = 8;
    for (let k = 0; k < tiers; k++) {
      const top = 1 + k * 6, h = 9, wmax = 3 + k * 1.5;
      for (let y = 0; y < h; y++) {
        const w = Math.round(wmax * (y / (h - 1)) + 0.5);
        for (let x = -w; x <= w; x++) {
          const yy = top + y;
          let c = x < 0 ? 'night3' : 'night2';
          if (x < 0 && (y < 3 || x === -w)) c = y < 2 ? 'snow1' : 'snow2';
          if (x >= 0 && y < 2) c = 'snow2';
          if (y === h - 1 && Math.abs(x) >= w - 1) c = x < 0 ? 'snow2' : 'night1';
          p.set(cx + x, yy, c);
        }
      }
    }
    p.rect(7, 26, 2, 4, 'skin0'); p.set(7, 26, 'fur0');
    p.outline('ink');
    return p;
  }
  function bush(v) {
    const p = Pix(T, T);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 14; x++) {
      const dx = x - 6.5, dy = y - 5.5;
      if (dx * dx / 42 + dy * dy / 30 > 1) continue;
      let c = dy < -1.5 ? (dx < 1 ? 'snow1' : 'snow2') : dx < 0 ? 'night3' : 'night2';
      if (dy > -2 && dy < -0.5 && (x + v) % 3 === 0) c = 'snow2';
      p.set(x + 1, y + 4, c);
    }
    p.outline('ink');
    return p;
  }
  function rock(v) {
    const p = Pix(T, T);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 13; x++) {
      const dx = x - 6, dy = y - 6;
      if (dx * dx / 40 + dy * dy / 32 > 1) continue;
      let c = dx + dy < -3 ? 'dusk' : dx + dy < 3 ? 'slate' : 'night4';
      if (dy < -3) c = dx < 1 ? 'snow1' : 'snow2';
      p.set(x + 1, y + 4, c);
    }
    p.outline('ink');
    return p;
  }
  function fence(horizontal) {
    const p = Pix(T, T);
    if (horizontal) {
      for (const x of [2, 13]) { p.rect(x, 5, 2, 10, 'skin0'); p.vline(x, 5, 14, 'skin1'); p.set(x, 4, 'snow1'); p.set(x + 1, 4, 'snow1'); }
      p.rect(0, 7, 16, 2, 'skin1'); p.hline(0, 15, 9, 'skin0'); p.rect(0, 11, 16, 2, 'skin1'); p.hline(0, 15, 13, 'skin0');
      p.hline(0, 15, 6, 'snow1');
    } else {
      p.rect(7, 0, 2, 16, 'skin1'); p.vline(8, 0, 15, 'skin0'); p.set(7, 0, 'snow1');
    }
    p.outline('fur0');
    return p;
  }
  function brazier(frame) {
    const p = Pix(T, 24);
    p.rect(7, 12, 2, 11, 'night3'); p.vline(7, 12, 22, 'slate');
    p.rect(3, 9, 10, 3, 'slate'); p.hline(3, 12, 9, 'dusk'); p.hline(4, 11, 11, 'night3');
    const f = [[[6, 8, 4], [5, 7, 6], [6, 5, 4], [7, 3, 2]], [[6, 8, 4], [5, 7, 6], [5, 5, 4], [6, 3, 2]], [[6, 8, 4], [5, 7, 6], [7, 5, 3], [8, 2, 2]]][frame % 3];
    for (const [x, y, w] of f) p.hline(x, x + w - 1, y, 'ember');
    p.hline(6, 9, 7, 'amber'); p.hline(7 + (frame === 1 ? -1 : 0), 8 + (frame === 1 ? -1 : 0), 6, 'gold'); p.set(7 + (frame % 2), 5, 'pale');
    p.outline('ink');
    return p;
  }
  function sign() {
    const p = Pix(T, T);
    p.rect(7, 9, 2, 6, 'skin0');
    p.rect(2, 3, 12, 7, 'skin1'); p.hline(2, 13, 3, 'skin2'); p.hline(2, 13, 9, 'skin0');
    p.hline(4, 11, 5, 'fur1'); p.hline(4, 9, 7, 'fur1');
    p.hline(2, 13, 2, 'snow1');
    p.outline('fur0');
    return p;
  }
  function snowman() {
    const p = Pix(T, 24);
    const ball = (cx, cy, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) p.set(cx + x, cy + y, x + y < -r * 0.4 ? 'white' : x + y > r * 0.6 ? 'frost' : 'snow1'); };
    ball(8, 18, 6); ball(8, 9, 4);
    p.set(7, 8, 'ink'); p.set(9, 8, 'ink'); p.hline(8, 10, 10, 'ember'); p.set(11, 10, 'amber');
    p.rect(5, 3, 7, 2, 'crim0'); p.rect(6, 1, 5, 2, 'crim1'); p.hline(4, 12, 5, 'crim0');
    p.set(8, 16, 'ink'); p.set(8, 19, 'ink'); p.hline(2, 4, 13, 'skin0'); p.hline(12, 14, 13, 'skin0');
    p.outline('fur0');
    return p;
  }
  function grave(v) {
    const p = Pix(T, T);
    for (let y = 3; y < 15; y++) for (let x = 4; x < 12; x++) {
      if (y < 6 && (x - 7.5) ** 2 + (y - 6) ** 2 > 14) continue;
      p.set(x, y, x < 6 ? 'dusk' : x > 9 ? 'night4' : 'slate');
    }
    p.vline(8, 6, 11, 'night3'); p.hline(6, 10, 8, 'night3');
    p.hline(5, 10, 3, 'snow1'); p.hline(4, 11, 4, 'snow2');
    p.hline(3, 12, 15, 'frost');
    p.outline('ink');
    return p;
  }
  function deadTree(v) {
    const p = Pix(T, 32);
    p.rect(7, 14, 3, 17, 'fur1'); p.vline(7, 14, 30, 'fur2');
    const br = [[8, 14, -1, -1, 7], [9, 18, 1, -1, 6], [8, 22, -1, -1, 5], [9, 11, 1, -1, 5], [8, 9, 0, -1, 6]];
    for (const [x0, y0, dx, dy, n] of br) for (let k = 0; k < n; k++) { p.set(x0 + dx * k, y0 + dy * k, 'fur1'); if (k === n - 1) p.set(x0 + dx * k, y0 + dy * k - 1, 'snow1'); }
    p.outline('ink');
    return p;
  }

  /* ---------------- interiors ---------------- */
  function floor(v) {
    const p = Pix(T, T).fill('skin1');
    // long floorboards: one butt-joint per board, staggered
    for (let y = 0; y < T; y += 4) { p.hline(0, 15, y + 3, 'skin0'); const seam = (v * 5 + y * 7 + 3) % 16; p.vline(seam, y, y + 2, 'skin0'); p.set((seam + 7) % 16, y + 1, 'skin2'); }
    p.set(3 + v % 7, 1, 'skin2'); p.set(9, 9, 'skin2');
    return p;
  }
  function wall(v, window_) {
    const p = Pix(T, T).fill('crim0');
    for (let x = v % 2; x < T; x += 4) p.vline(x, 0, 10, 'wine');
    p.rect(0, 11, 16, 5, 'skin0'); p.hline(0, 15, 11, 'skin1'); p.hline(0, 15, 15, 'fur0');
    if (window_) {
      p.rect(4, 2, 8, 7, 'fur0'); p.rect(5, 3, 6, 5, 'night2'); p.vline(7, 3, 7, 'fur0'); p.hline(5, 10, 5, 'fur0');
      p.set(5, 3, 'night4'); p.set(9, 4, 'snow1'); p.set(6, 6, 'snow1'); p.hline(4, 11, 9, 'snow2');
    }
    return p;
  }
  function counter() { const p = Pix(T, T); p.rect(0, 2, 16, 4, 'skin2'); p.hline(0, 15, 2, 'pale'); p.rect(0, 6, 16, 10, 'skin0'); p.rect(2, 8, 5, 6, 'wine'); p.rect(9, 8, 5, 6, 'wine'); p.hline(0, 15, 6, 'fur0'); return p; }
  function bed() {
    const p = Pix(T, 32);
    p.rect(1, 0, 14, 4, 'skin0'); p.hline(1, 14, 0, 'skin1');
    p.rect(2, 4, 12, 5, 'snow1'); p.hline(2, 13, 8, 'snow2');
    p.rect(1, 9, 14, 20, 'teal1'); p.rect(2, 10, 12, 2, 'teal2'); p.vline(1, 9, 28, 'teal0'); p.vline(14, 9, 28, 'teal0');
    for (let y = 14; y < 28; y += 5) p.hline(2, 13, y, 'teal0');
    p.rect(1, 29, 14, 2, 'skin0');
    p.outline('fur0');
    return p;
  }
  function shelf() {
    const p = Pix(T, T).fill('skin0');
    const books = ['crim1', 'teal2', 'gold', 'vio2', 'slate', 'ember', 'teal1', 'crim0'];
    for (const y0 of [1, 8]) { for (let x = 1; x < 15; x++) { const c = books[(x * 3 + y0) % books.length]; p.vline(x, y0 + ((x * 5) % 3 === 0 ? 1 : 0), y0 + 5, c); } p.hline(0, 15, y0 + 6, 'fur0'); }
    return p;
  }
  function fireplace(frame) {
    const p = Pix(T, T).fill('slate');
    for (let y = 0; y < T; y += 4) for (let x = (y / 4) % 2 * 3; x < T; x += 6) p.hline(x, x + 4, y, 'night4');
    p.rect(3, 6, 10, 10, 'ink');
    const fl = [[4, 15, 8], [5, 13, 6], [6, 11, 4], [7, 9, 2]];
    fl.forEach(([x, y, w], i) => p.hline(x + (frame === i % 3 ? 1 : 0), x + w - 1, y, i < 2 ? 'ember' : 'amber'));
    p.hline(6, 9, 14, 'gold'); p.set(7 + (frame % 2), 12, 'pale');
    p.hline(2, 13, 5, 'night3');
    return p;
  }
  function table() { const p = Pix(T, T); p.rect(1, 3, 14, 7, 'skin1'); p.hline(1, 14, 3, 'skin2'); p.hline(1, 14, 9, 'skin0'); p.rect(2, 10, 2, 5, 'skin0'); p.rect(12, 10, 2, 5, 'skin0'); p.set(6, 5, 'snow1'); p.set(7, 5, 'gold'); p.outline('fur0'); return p; }
  function barrel() { const p = Pix(T, T); p.rect(3, 2, 10, 13, 'skin0'); p.vline(4, 2, 14, 'skin1'); p.hline(3, 12, 4, 'night3'); p.hline(3, 12, 11, 'night3'); p.hline(4, 11, 2, 'skin1'); p.outline('fur0'); return p; }
  function rug(v) { const p = Pix(T, T).fill('crim1'); for (let i = 0; i < T; i++) { p.set(i, (i + v) % 4 === 0 ? 7 : 8, 'gold'); } p.hline(0, 15, 0, 'crim0'); p.hline(0, 15, 15, 'crim0'); return p; }
  function mat() { const p = Pix(T, T).fill('skin1'); p.rect(2, 4, 12, 10, 'wine'); p.rect(3, 5, 10, 8, 'crim0'); p.hline(3, 12, 8, 'gold'); return p; }

  /* ---------------- buildings ---------------- */
  const ROOFS = {
    crim: ['wine', 'crim0', 'crim1', 'ember'], vio: ['vio0', 'vio1', 'vio2', 'vio3'],
    teal: ['teal0', 'teal1', 'teal2', 'teal3'], slate: ['night2', 'night3', 'night4', 'slate'],
  };
  const ICONS = {
    inn: ['..ggg..', '.g...g.', 'gggggg.', '.......'], // a tankard-ish cup
    book: ['.ggggg.', 'gg.g.gg', 'gg.g.gg', '.ggggg.'],
    home: ['...g...', '..ggg..', '.ggggg.', '.g.g.g.'],
  };
  /* spec: { w, h (tiles), roof, wall: 'wood'|'stone', door: column, windows: [cols], icon } */
  function building(spec) {
    const W = spec.w * T, H = spec.h * T;
    const p = Pix(W, H);
    const wallTop = H - 2 * T + 2;
    const R = ROOFS[spec.roof] || ROOFS.crim;
    // roof: shingle rows, darker toward the eaves, a thick snow blanket on top with drips
    for (let y = 0; y < wallTop; y++) for (let x = 0; x < W; x++) {
      const row = Math.floor(y / 4);
      const off = row % 2 ? 4 : 0;
      let c = R[y > wallTop - 6 ? 0 : (x + off) % 8 === 0 ? 1 : y % 4 === 3 ? 1 : 2];
      if ((x + off) % 8 === 1 && y % 4 < 2) c = R[3];
      p.set(x, y, c);
    }
    for (let x = 0; x < W; x++) {
      const d = 6 + ((x * 7) % 9 === 0 ? 3 : (x * 5) % 7 === 0 ? 1 : 0);
      for (let y = 0; y < d; y++) p.set(x, y, y < 2 ? 'white' : y < d - 1 ? 'snow1' : 'frost');
    }
    // eave icicles
    for (let x = 2; x < W - 2; x += 5) { p.vline(x, wallTop - 1, wallTop + 1 + (x % 3), 'ice1'); p.set(x, wallTop - 1, 'white'); }
    // walls
    for (let y = wallTop; y < H; y++) for (let x = 0; x < W; x++) {
      let c;
      if (spec.wall === 'stone') { const off = Math.floor((y - wallTop) / 4) % 2 ? 4 : 0; c = (y - wallTop) % 4 === 3 || (x + off) % 8 === 7 ? 'night3' : (x + off) % 8 === 0 ? 'dusk' : 'slate'; }
      else c = (y - wallTop) % 5 === 4 ? 'fur0' : (x % 11 === 0 ? 'skin0' : 'skin1');
      p.set(x, y, c);
    }
    p.hline(0, W - 1, H - 1, 'fur0');
    // glowing windows
    for (const col of spec.windows || []) {
      const x0 = col * T + 3, y0 = wallTop + 5;
      p.rect(x0 - 1, y0 - 1, 12, 11, 'fur0');
      p.rect(x0, y0, 10, 9, 'amber'); p.rect(x0, y0, 10, 3, 'gold'); p.rect(x0 + 1, y0 + 1, 3, 1, 'pale');
      p.vline(x0 + 4, y0, y0 + 8, 'fur0'); p.hline(x0, x0 + 9, y0 + 4, 'fur0');
      p.hline(x0 - 1, x0 + 10, y0 + 10, 'snow1');
    }
    // door with a lit threshold
    if (spec.door != null) {
      const x0 = spec.door * T + 2, y0 = H - 22;
      p.rect(x0 - 1, y0 - 1, 14, 23, 'fur0');
      p.rect(x0, y0, 12, 21, 'crim0'); p.rect(x0 + 1, y0 + 1, 10, 4, 'wine');
      for (let y = y0 + 6; y < y0 + 20; y += 5) p.hline(x0 + 1, x0 + 10, y, 'wine');
      p.set(x0 + 9, y0 + 11, 'gold'); p.set(x0 + 9, y0 + 12, 'amber');
      p.hline(x0 - 1, x0 + 12, H - 1, 'slate');
      // sign icon above the door
      const ic = ICONS[spec.icon];
      if (ic) {
        const ix = x0 + 2, iy = wallTop - 9;
        p.rect(ix - 1, iy - 1, 9, ic.length + 2, 'skin0');
        ic.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'g') p.set(ix + x, iy + y, 'gold'); }));
      }
    }
    p.outline('ink');
    return p;
  }

  const PAINT = {
    snow, drift, cobble, ice,
    cliff: (v) => cliff(v, false), cliffCap: (v) => cliff(v, true),
    pine, bush, rock, snowman: () => snowman(), fenceH: () => fence(true), fenceV: () => fence(false), brazier, sign, grave, deadTree,
    floor, wall: (v) => wall(v, false), window: (v) => wall(v, true), counter, bed, shelf, fireplace, table, barrel, rug, mat,
  };
  const cache = new Map();
  function get(key, variant = 0, frame = 0) {
    const k = key + ':' + variant + ':' + frame;
    let c = cache.get(k);
    if (!c) {
      const f = PAINT[key];
      if (!f) throw new Error('tile ' + key);
      const animated = key === 'drift' || key === 'brazier' || key === 'fireplace';
      c = toCanvas(animated ? f(variant, frame) : f(variant));
      cache.set(k, c);
    }
    return c;
  }
  const bcache = new Map();
  function buildingCanvas(spec) {
    const k = JSON.stringify(spec);
    if (!bcache.has(k)) bcache.set(k, toCanvas(building(spec)));
    return bcache.get(k);
  }

  SH.tiles = { T, get, building: buildingCanvas, toCanvas, Pix, hash, PAINT };
})(typeof window !== 'undefined' ? window : globalThis);
