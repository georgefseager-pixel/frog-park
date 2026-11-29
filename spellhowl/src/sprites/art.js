/* Image sprites: pixel art generated with PixelLab and imported by tools/import_art.py.
 *
 * SH.art.load(b64) decodes src/gen/art_data.js at boot. Each sprite's own palette is appended to
 * the master palette (so frames stay palette-indexed {w, h, px} like the rig's, and every effect
 * that works on indices, such as hurt flashes, silhouettes and the dissolve, keeps working), and
 * the sprite replaces the procedural one of the same id in SH.sprites. Anchors (head, mouth,
 * chest) are taken from each frame's opaque bounds. A small overworld version is made by a
 * majority-vote downscale, which keeps edges crisp.
 */
(function (G) {
  'use strict';
  const SH = G.SH;
  const P = SH.pal;

  async function gunzip(bytes) {
    if (typeof DecompressionStream !== 'undefined') {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).text();
    }
    if (typeof require === 'function') return require('zlib').gunzipSync(Buffer.from(bytes)).toString('utf8');
    throw new Error('DecompressionStream unsupported');
  }
  function b64bytes(b64) {
    if (typeof atob === 'function') { const bin = atob(b64), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
    return Uint8Array.from(Buffer.from(b64, 'base64'));
  }
  function bounds(f) {
    let x0 = f.w, y0 = f.h, x1 = -1, y1 = -1;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y * f.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x0, y0, x1, y1 };
  }

  // majority-vote downscale: each output pixel takes the most common opaque colour of its block
  function shrink(f, k) {
    const w = Math.max(1, Math.round(f.w * k)), h = Math.max(1, Math.round(f.h * k)), px = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx0 = Math.floor(x / k), sx1 = Math.max(sx0 + 1, Math.floor((x + 1) / k)), sy0 = Math.floor(y / k), sy1 = Math.max(sy0 + 1, Math.floor((y + 1) / k));
      const cnt = new Map(); let n = 0, tot = 0;
      for (let yy = sy0; yy < sy1 && yy < f.h; yy++) for (let xx = sx0; xx < sx1 && xx < f.w; xx++) {
        tot++; const v = f.px[yy * f.w + xx]; if (!v) continue; n++; cnt.set(v, (cnt.get(v) || 0) + 1);
      }
      if (n * 2 < tot) continue;
      let best = 0, bc = -1; for (const [v, c] of cnt) if (c > bc) { bc = c; best = v; }
      px[y * w + x] = best;
    }
    return { w, h, px };
  }

  async function load(b64) {
    if (!b64) return;
    const data = JSON.parse(await gunzip(b64bytes(b64)));
    SH.peopleArt = SH.peopleArt || {};
    for (const [id, s] of Object.entries(data)) {
      if (s.kind === 'tileset') {
        // corner tiles as palette-indexed 16x16 frames: SH.tilesets[id][mask]
        const base = P.HEX.length;
        for (const hex of s.palette) { P.HEX.push(hex); P.RGB.push([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]); }
        const set = {};
        for (const [k, enc] of Object.entries(s.frames)) { const raw = b64bytes(enc), px = new Uint16Array(raw.length); for (let i = 0; i < raw.length; i++) if (raw[i]) px[i] = base + raw[i] - 1; set[+k.slice(1)] = { w: s.w, h: s.h, px }; }
        SH.tilesets = SH.tilesets || {}; SH.tilesets[id.slice(1)] = set;
        continue;
      }
      if (s.kind === 'object') {
        const base = P.HEX.length;
        for (const hex of s.palette) { P.HEX.push(hex); P.RGB.push([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]); }
        const raw = b64bytes(s.frames.img), px = new Uint16Array(raw.length);
        for (let i = 0; i < raw.length; i++) if (raw[i]) px[i] = base + raw[i] - 1;
        SH.mapArt = SH.mapArt || {};
        SH.mapArt[id.slice(1)] = { w: s.w, h: s.h, px, cx: s.cx };
        continue;
      }
      if (s.kind === 'person') {
        // overworld walkers: { dir: [stand, walk...] } as palette-indexed frames
        const base = P.HEX.length;
        for (const hex of s.palette) { P.HEX.push(hex); P.RGB.push([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]); }
        const dirs = {};
        for (const [d, keys] of Object.entries(s.dirs)) dirs[d] = keys.map((k) => { const raw = b64bytes(s.frames[k]), px = new Uint16Array(raw.length); for (let i = 0; i < raw.length; i++) if (raw[i]) px[i] = base + raw[i] - 1; return { w: s.w, h: s.h, px }; });
        SH.peopleArt[id.slice(1)] = dirs;
        continue;
      }
      // append this sprite's colours to the master palette
      const base = P.HEX.length;
      for (const hex of s.palette) { P.HEX.push(hex); P.RGB.push([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]); }
      const frames = {};
      for (const [k, enc] of Object.entries(s.frames)) {
        const raw = b64bytes(enc), px = new Uint16Array(raw.length);
        for (let i = 0; i < raw.length; i++) if (raw[i]) px[i] = base + raw[i] - 1;
        const f = { w: s.w, h: s.h, px };
        const b = bounds(f), cx = Math.round((b.x0 + b.x1) / 2), bh = b.y1 - b.y0;
        f.anchors = { head: [cx, b.y0 + 2], mouth: [Math.round(cx + (b.x0 - cx) * 0.55), Math.round(b.y0 + bh * 0.22)], chest: [cx, Math.round(b.y0 + bh * 0.55)] };
        const tip = (s.tips && s.tips[k]) || [s.facing > 0 ? b.x1 - 4 : b.x0 + 4, Math.round(b.y0 + bh * 0.4)];
        f.anchors.staffTip = tip; f.anchors.handB = tip;
        frames[k] = f;
      }
      const idle0 = frames[s.anim.idle[0]], ib = bounds(idle0);
      const ORDER = Object.values(s.anim).flat();
      const prev = SH.sprites[id] || {};
      SH.sprites[id] = {
        image: true, def: { w: s.w, h: s.h }, ORDER, facing: s.facing, idleFps: 8, groundY: s.groundY,
        shadowW: s.shadowW || Math.round((ib.x1 - ib.x0) * 0.42), hover: s.hover || 0,
        anim: s.anim, procedural: prev.def ? prev : null,
        build() { return frames; },
        // overworld: small copies of the idle loop, cropped to content, plus mirrored versions
        mini(k) {
          return s.anim.idle.map((key) => {
            const f = shrink(frames[key], k), b = bounds(f);
            const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, px = new Uint16Array(w * h), mx = new Uint16Array(w * h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f.px[(y + b.y0) * f.w + x + b.x0]; px[y * w + x] = v; mx[y * w + (w - 1 - x)] = v; }
            return { w, h, px, mx };
          });
        },
      };
    }
  }

  SH.art = { load, shrink };
})(typeof window !== 'undefined' ? window : globalThis);
