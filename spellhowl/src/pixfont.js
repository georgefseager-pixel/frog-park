/* Pixel text for the canvas: Press Start 2P drawn at its native 8px grid, alpha-thresholded to
 * hard pixels, then recoloured in palette bands with a 1px outline and a drop shadow. Results are
 * cached canvases, drawn at integer positions so they stay crisp under integer scaling. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const cache = new Map();

  const STYLES = {
    dmg:    { fill: ['pale', 'gold', 'gold', 'amber', 'amber', 'ember', 'ember', 'crim1'], outline: 'ink' },
    crit:   { fill: ['white', 'pale', 'pale', 'gold', 'gold', 'amber', 'ember', 'ember'], outline: 'crim0' },
    hurt:   { fill: ['white', 'snow1', 'snow1', 'snow2', 'snow2', 'frost', 'frost', 'dusk'], outline: 'crim0' },
    heal:   { fill: ['white', 'teal3', 'teal3', 'teal2', 'teal2', 'teal2', 'teal1', 'teal1'], outline: 'ink' },
    parry:  { fill: ['white', 'ice1', 'ice1', 'ice0', 'ice0', 'dusk', 'slate', 'slate'], outline: 'ink' },
    over:   { fill: ['white', 'vio3', 'vio3', 'vio2', 'vio2', 'vio1', 'vio1', 'vio0'], outline: 'ink' },
    combo:  { fill: ['white', 'pale', 'gold', 'gold', 'amber', 'amber', 'ember', 'ember'], outline: 'ink' },
    letter: { fill: ['white', 'pale', 'pale', 'gold', 'gold', 'gold', 'amber', 'amber'], outline: 'wine' },
    plain:  { fill: ['snow1'], outline: 'ink' },
    burn:   { fill: ['pale', 'gold', 'amber', 'ember', 'ember', 'crim1', 'crim1', 'crim0'], outline: 'ink' },
  };

  function make(text, styleName = 'dmg', size = 8) {
    const key = text + '|' + styleName + '|' + size;
    if (cache.has(key)) return cache.get(key);
    const st = STYLES[styleName] || STYLES.dmg;
    const w = Math.ceil(text.length * size) + 4, h = size + 4;
    const src = document.createElement('canvas'); src.width = w; src.height = h;
    const sx = src.getContext('2d', { willReadFrequently: true });
    sx.font = `${size}px "Press Start 2P"`;
    sx.textBaseline = 'top';
    sx.fillStyle = '#fff';
    sx.fillText(text, 2, 2);
    const a = sx.getImageData(0, 0, w, h).data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) mask[i] = a[i * 4 + 3] > 110 ? 1 : 0;
    // output with 1px outline all round and a 1px shadow down-right
    const ow = w + 3, oh = h + 3;
    const out = document.createElement('canvas'); out.width = ow; out.height = oh;
    const ox = out.getContext('2d');
    const img = ox.createImageData(ow, oh);
    const put = (x, y, name) => { const c = P.RGB[P.IDX[name]]; const i = (y * ow + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? mask[y * w + x] : 0);
    // shadow
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const mx = x - 1, my = y - 1;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (at(mx - 1 + dx, my - 1 + dy)) { near = true; break; }
      if (near) put(x, y, 'ink');
    }
    // outline
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const mx = x - 1, my = y - 1;
      if (at(mx, my)) continue;
      if (at(mx - 1, my) || at(mx + 1, my) || at(mx, my - 1) || at(mx, my + 1) || at(mx - 1, my - 1) || at(mx + 1, my + 1) || at(mx + 1, my - 1) || at(mx - 1, my + 1)) put(x, y, st.outline);
    }
    // fill by row band
    let top = h, bot = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { top = Math.min(top, y); bot = Math.max(bot, y); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      const t = bot > top ? (y - top) / (bot - top + 1) : 0;
      put(x + 1, y + 1, st.fill[Math.min(st.fill.length - 1, Math.floor(t * st.fill.length))]);
    }
    ox.putImageData(img, 0, 0);
    // trim right edge to content
    let maxX = 0;
    for (let y = 0; y < oh; y++) for (let x = ow - 1; x > maxX; x--) if (img.data[(y * ow + x) * 4 + 3]) { maxX = x; break; }
    const trimmed = document.createElement('canvas'); trimmed.width = maxX + 1; trimmed.height = oh;
    trimmed.getContext('2d').drawImage(out, 0, 0);
    cache.set(key, trimmed);
    return trimmed;
  }

  SH.pixfont = { make, STYLES };
})(typeof window !== 'undefined' ? window : globalThis);
