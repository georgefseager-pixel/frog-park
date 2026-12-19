'use strict';
// The world under your feet: each stage's floor, rugs and mats, and the giant furniture you can scurry under.
// The map is endless, so everything is placed per "chunk" from a hash of its position: the same spot always
// has the same armchair, and nothing has to be stored.

const TILE = 256;   // floor tile size (world units)
const CHUNK = 820;  // furniture and rugs are placed one chunk at a time

const World = {
  floors: {}, decor: {}, props: {}, fade: new Map(), cache: new Map(), near: [],

  build() {
    for (const id of ['grass', 'house', 'kitchen', 'bath', 'grave', 'snow', 'veg']) this.floors[id] = [0, 1, 2].map(v => this.tile(id, v));
    this.decor = {
      house: [rugOval('#b5523b', '#e8c07a'), rugRect('#3f5f8f', '#d9c48a', '#a33b3b'), rugOval('#6d8f5a', '#efe2b8'), rugRect('#8a3f6a', '#f0d9a8', '#3b6b8a')],
      grass: [flowerBed(), steppingStones(), flowerBed(1)],
      kitchen: [ragRug(), flourSpill()],
      bath: [bathMat('#f6b3cf'), bathMat('#9fd8f0'), puddle()],
      graveyard: [graveMound(), leafPile(), graveMound(1), mistPatch()],
      xmas: [snowAngel(), sledgeTracks(), hollySprig(), iceRink()],
      rabbit: [carrotRow(), bunnyTracks(), carrotRow(1), seedlings()],
    };
    this.images = {};
    for (const sid in STAGES) for (const p of STAGES[sid].props.concat(STAGES[sid].bits || [])) {
      if (this.images[p.id]) continue;
      const img = new Image(); img.src = PROP_ART[p.id];
      this.images[p.id] = img;
    }
  },

  // ---------- floor tiles (drawn in code, three variants per floor that join seamlessly) ----------
  tile(kind, v) {
    const S = TILE, k = 2, c = document.createElement('canvas'); c.width = c.height = S * k;
    const g = c.getContext('2d'); g.scale(k, k);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const reseed = n => { seed = (n * 7919 + 13) % 2147483646 + 1; rnd(); rnd(); }; // small seeds give tiny first numbers, so warm up
    if (kind === 'grass') {
      g.fillStyle = '#3b5a2c'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 14; i++) { // shared patches (wrapped), so neighbouring tiles join up
        g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,200,.04)';
        const x = rnd() * S, y = rnd() * S, rx = 20 + rnd() * 40, ry = 14 + rnd() * 30, a = rnd() * 3;
        for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, TAU); g.fill(); }
      }
      seed = 100 + v * 977;
      g.strokeStyle = '#4f7a3a'; g.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        const x = rnd() * S, y = rnd() * S;
        g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 4, y - 5); g.moveTo(x, y); g.lineTo(x, y - 7); g.moveTo(x + 3, y); g.lineTo(x + 4, y - 5); g.stroke();
      }
      for (let i = 0; i < 4; i++) { g.fillStyle = '#6b6f62'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 3, 2 + rnd() * 2, 0, 0, TAU); g.fill(); }
      for (let i = 0; i < (v === 2 ? 10 : 3); i++) { g.fillStyle = ['#f3e37c', '#f2f2f2', '#e98ab0'][i % 3]; g.beginPath(); g.arc(rnd() * S, rnd() * S, 2, 0, TAU); g.fill(); }
    } else if (kind === 'house') { // warm floorboards
      const H = 32, cols = ['#7a4f2c', '#83552f', '#76492a', '#7f5230', '#8a5a34'];
      for (let r = 0; r < S / H; r++) {
        // joints and colours depend only on the row, so planks carry on across neighbouring tiles
        reseed(900 + r * 77);
        const j1 = rnd() * S, j2 = (j1 + 90 + rnd() * 70) % S, a = Math.min(j1, j2), b = Math.max(j1, j2);
        const c0 = cols[Math.floor(rnd() * cols.length)], c1 = cols[Math.floor(rnd() * cols.length)];
        g.fillStyle = c0; g.fillRect(0, r * H, a, H); g.fillRect(b, r * H, S - b, H);
        g.fillStyle = c1; g.fillRect(a, r * H, b - a, H);
        g.fillStyle = 'rgba(0,0,0,.08)';
        for (let i = 0; i < 5; i++) { const y = r * H + 4 + rnd() * (H - 8); g.fillRect(0, y, S, 1); } // grain
        g.fillStyle = 'rgba(255,230,190,.05)'; g.fillRect(0, r * H + 2, S, 3);
        g.fillStyle = '#3e2615'; g.fillRect(0, r * H, S, 2); // gap between boards
        for (const j of [a, b]) { g.fillStyle = '#3e2615'; g.fillRect(j - 1, r * H, 2, H); g.fillStyle = '#2b1a0e'; g.fillRect(j + 4, r * H + 6, 2, 2); g.fillRect(j + 4, r * H + H - 8, 2, 2); }
      }
      reseed(200 + v * 31);
      for (let i = 0; i < 6 + v * 3; i++) { g.fillStyle = 'rgba(0,0,0,.07)'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 6, 2 + rnd() * 3, 0, 0, TAU); g.fill(); } // knots
    } else if (kind === 'kitchen') { // checked lino
      const Q = 32;
      for (let y = 0; y < S / Q; y++) for (let x = 0; x < S / Q; x++) {
        g.fillStyle = (x + y) % 2 ? '#66755f' : '#8f866c'; g.fillRect(x * Q, y * Q, Q, Q);
      }
      reseed(300 + v * 71);
      for (let i = 0; i < 30; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,240,.05)'; g.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 6, 2 + rnd() * 6); } // wear
      g.fillStyle = 'rgba(0,0,0,.08)';
      for (let i = 0; i <= S / Q; i++) { g.fillRect(i * Q - 0.5, 0, 1, S); g.fillRect(0, i * Q - 0.5, S, 1); }
      if (v === 2) { g.fillStyle = 'rgba(120,60,30,.18)'; g.beginPath(); g.ellipse(90, 150, 14, 8, 0.4, 0, TAU); g.fill(); } // a tea stain
    } else if (kind === 'snow') { // deep snow: soft blue shadows, footprints, glittering bits (not too white, so frogs and gems show up)
      g.fillStyle = '#d9e3ef'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 16; i++) { // drifts (wrapped, so neighbouring tiles join up)
        g.fillStyle = rnd() < 0.55 ? 'rgba(90,120,170,.07)' : 'rgba(255,255,255,.35)';
        const x = rnd() * S, y = rnd() * S, rx = 24 + rnd() * 46, ry = 12 + rnd() * 26, a = rnd() * 0.6 - 0.3;
        for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, TAU); g.fill(); }
      }
      seed = 700 + v * 977;
      g.fillStyle = 'rgba(80,105,150,.13)';
      if (v !== 1) for (let i = 0, x = rnd() * S, y = rnd() * S, a = rnd() * TAU; i < 9; i++) { // a trail of little footprints
        const px = x + Math.cos(a) * i * 14 + Math.cos(a + 1.57) * (i % 2 ? 4 : -4), py = y + Math.sin(a) * i * 14 + Math.sin(a + 1.57) * (i % 2 ? 4 : -4);
        for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(((px % S) + S) % S + ox, ((py % S) + S) % S + oy, 3, 4.5, a + 1.57, 0, TAU); g.fill(); }
      }
      for (let i = 0; i < 26; i++) { g.fillStyle = rnd() < 0.5 ? '#ffffff' : '#bcd3f0'; g.fillRect(Math.floor(rnd() * S), Math.floor(rnd() * S), 1.5, 1.5); } // glitter
      if (v === 2) for (let i = 0; i < 3; i++) { g.fillStyle = '#6b6f62'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 2, 2, 0, 0, TAU); g.fill(); } // a pebble poking through
    } else if (kind === 'veg') { // a vegetable patch: dug-over soil in rows, with grassy paths and little weeds
      g.fillStyle = '#5a3e26'; g.fillRect(0, 0, S, S);
      const R = 64; // one furrow every 64 units, so the rows line up across tiles
      for (let r = 0; r < S / R; r++) {
        g.fillStyle = '#4a321e'; g.fillRect(0, r * R + 40, S, 10); // the furrow
        g.fillStyle = 'rgba(255,220,170,.06)'; g.fillRect(0, r * R + 34, S, 5); // the ridge catches the light
        g.fillStyle = '#4f6e34'; g.fillRect(0, r * R + 54, S, 10); // a grassy path between beds
        g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, r * R + 54, S, 1.5);
      }
      seed = 800 + v * 977;
      for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,230,190,.07)'; g.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 3, 1.5 + rnd() * 2); } // clods of earth
      g.strokeStyle = '#6b9a42'; g.lineWidth = 1.5;
      for (let i = 0; i < 10 + v * 6; i++) { // little weeds and sprouts
        const x = rnd() * S, y = rnd() * S;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 4); g.moveTo(x, y); g.lineTo(x + 3, y - 5); g.stroke();
      }
      for (let i = 0; i < 4; i++) { g.fillStyle = '#7a7466'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 2.5 + rnd() * 2, 1.8 + rnd(), 0, 0, TAU); g.fill(); } // pebbles
      if (v === 2) for (let i = 0; i < 4; i++) { g.fillStyle = '#e88a2a'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 4, 1.6, rnd() * 3, 0, TAU); g.fill(); } // nibbled carrot ends
    } else if (kind === 'grave') { // long grass at night, dead leaves, little stones
      g.fillStyle = '#26361f'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 14; i++) { // shared patches (wrapped), so neighbouring tiles join up
        g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(170,200,255,.035)';
        const x = rnd() * S, y = rnd() * S, rx = 20 + rnd() * 40, ry = 14 + rnd() * 30, a = rnd() * 3;
        for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, TAU); g.fill(); }
      }
      seed = 500 + v * 977;
      g.strokeStyle = '#34482a'; g.lineWidth = 1.5;
      for (let i = 0; i < 46; i++) {
        const x = rnd() * S, y = rnd() * S;
        g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 5, y - 6); g.moveTo(x, y); g.lineTo(x + 1, y - 8); g.moveTo(x + 3, y); g.lineTo(x + 5, y - 5); g.stroke();
      }
      for (let i = 0; i < 9 + v * 4; i++) { // fallen leaves
        g.fillStyle = ['#7a4a22', '#8f5a1f', '#5e3a1c', '#9a6a2a'][Math.floor(rnd() * 4)];
        g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 2, 1.6 + rnd(), rnd() * 3, 0, TAU); g.fill();
      }
      for (let i = 0; i < 4; i++) { g.fillStyle = '#55584f'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 3, 2 + rnd() * 2, 0, 0, TAU); g.fill(); }
      if (v === 2) for (let i = 0; i < 5; i++) { g.fillStyle = '#c9c2e0'; g.beginPath(); g.arc(rnd() * S, rnd() * S, 1.6, 0, TAU); g.fill(); } // little pale flowers
    } else if (kind === 'bath') { // small square wall-and-floor tiles
      const Q = 28;
      reseed(400 + v * 37);
      g.fillStyle = '#4c6a74'; g.fillRect(0, 0, S, S); // grout
      for (let y = 0; y < Math.ceil(S / Q); y++) for (let x = 0; x < Math.ceil(S / Q); x++) {
        const accent = ((x * 7 + y * 3) % 17 === 0);
        g.fillStyle = accent ? '#3f6577' : ['#6a8f99', '#6e939d', '#678c96'][Math.floor(rnd() * 3)];
        g.fillRect(x * Q + 1.5, y * Q + 1.5, Q - 3, Q - 3);
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x * Q + 2, y * Q + 2, Q - 4, 3);
      }
    }
    return c;
  },

  // ---------- placing things ----------
  // A little random number generator seeded from a chunk's position, so every visit finds the same things there.
  chunkRnd(cx, cy, salt) {
    let s = (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
    s = s % 2147483646 + 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  },
  // Everything in one chunk: maybe a rug / mat, maybe a piece of furniture, and a few solid things dotted about.
  chunk(cx, cy, st = G.stage) {
    const key = st.id + cx + ',' + cy, hit = this.cache.get(key);
    if (hit) return hit;
    const rnd = this.chunkRnd(cx, cy, st.id.length * 131 + st.id.charCodeAt(0));
    const out = { decor: null, prop: null, bits: [] };
    let ok = true; // only remember chunks whose pictures had all loaded
    const dec = this.decor[st.floor === 'grass' ? 'grass' : st.id];
    if (dec && rnd() < 0.45) out.decor = { img: dec[Math.floor(rnd() * dec.length)], x: cx * CHUNK + rnd() * CHUNK, y: cy * CHUNK + rnd() * CHUNK };
    if (rnd() < 0.62) {
      const p = st.props[Math.floor(rnd() * st.props.length)], img = this.images[p.id];
      if (img && img.complete && img.naturalWidth) {
        const w = img.naturalWidth * p.s, h = img.naturalHeight * p.s;
        const mx = Math.max(0, (CHUNK - w) / 2 - 20), my = Math.max(0, (CHUNK - h) / 2 - 20);
        const x = cx * CHUNK + CHUNK / 2 + (rnd() * 2 - 1) * mx, y = cy * CHUNK + CHUNK / 2 + (rnd() * 2 - 1) * my;
        out.prop = this.thing(p, img, x, y, cx + ',' + cy);
      } else ok = false;
    }
    const bits = st.bits || [], n = rnd() < 0.75 ? (rnd() < 0.45 ? 2 : 1) : 0;
    for (let i = 0; i < n && bits.length; i++) {
      const b = bits[Math.floor(rnd() * bits.length)], img = this.images[b.id];
      const x = cx * CHUNK + 90 + rnd() * (CHUNK - 180), y = cy * CHUNK + 90 + rnd() * (CHUNK - 180);
      if (!(img && img.complete && img.naturalWidth)) { ok = false; continue; }
      const w = img.naturalWidth * b.s, h = img.naturalHeight * b.s, q = out.prop;
      if (Math.hypot(x, y) < 260) continue; // keep the start clear
      if (q && Math.abs(x - q.x) < (q.w + w) / 2 + 30 && Math.abs(y - q.y) < (q.h + h) / 2 + 30) continue; // not on top of the furniture
      if (out.bits.some(o => Math.abs(x - o.x) < (o.w + w) / 2 + 40 && Math.abs(y - o.y) < (o.h + h) / 2 + 20)) continue;
      out.bits.push(this.thing(b, img, x, y, cx + ',' + cy + ':' + i));
    }
    out.things = (out.prop ? [out.prop] : []).concat(out.bits);
    if (ok) { if (this.cache.size > 400) this.cache.clear(); this.cache.set(key, out); }
    return out;
  },
  // A placed piece of furniture: its picture, where it is, and its solid parts (in world units).
  thing(def, img, x, y, key) {
    const w = img.naturalWidth * def.s, h = img.naturalHeight * def.s, x0 = x - w / 2, y0 = y - h / 2;
    const k = def.s, solids = (PROP_SOLID[def.id] || []).map(([px, py, rx, ry = rx]) => ({ x: x0 + px * k, y: y0 + py * k, rx: rx * k, ry: ry * k }));
    const q = { def, img, x, y, w, h, key, solids, stand: !def.under };
    q.base = Math.max(y0 + h * 0.6, ...solids.map(s => s.y)); // where it meets the floor, for drawing in front of / behind things
    q.bx0 = Math.min(...solids.map(s => s.x - s.rx)); q.bx1 = Math.max(...solids.map(s => s.x + s.rx));
    q.by0 = Math.min(...solids.map(s => s.y - s.ry)); q.by1 = Math.max(...solids.map(s => s.y + s.ry));
    return q;
  },
  // Gather the furniture near the player once a frame, for bumping into.
  prepare() {
    const p = G.player, v = G.view, m = 500, out = [];
    for (let cy = Math.floor((p.y - v.hh - m) / CHUNK); cy <= Math.floor((p.y + v.hh + m) / CHUNK); cy++)
      for (let cx = Math.floor((p.x - v.hw - m) / CHUNK); cx <= Math.floor((p.x + v.hw + m) / CHUNK); cx++)
        for (const q of this.chunk(cx, cy).things) if (q.solids.length) out.push(q);
    this.near = out;
  },
  // Move something by (mx, my) without passing through anything solid. Long moves (a hard knockback, a slow frame)
  // go in small steps, so nothing can skip over a thin leg. footDy: how far below its position its feet are;
  // rad: how wide its feet are. With a target, it slides round obstacles towards it instead of sticking.
  move(o, mx, my, footDy, rad, target) {
    const n = Math.min(40, Math.ceil(Math.hypot(mx, my) / 5)) || 1; // steps of 5 units at most (thinner than any leg)
    for (let i = 0; i < n; i++) { o.x += mx / n; o.y += my / n; this.push(o, footDy, rad, target); }
  },
  // Push something out of any solid part its feet are in (a few passes, in case one push lands it in another).
  push(o, footDy, rad, target) {
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      const fx = o.x, fy = o.y + footDy;
      for (const q of this.near) {
        if (fx < q.bx0 - rad || fx > q.bx1 + rad || fy < q.by0 - rad || fy > q.by1 + rad) continue;
        for (const s of q.solids) {
          const RX = s.rx + rad, RY = s.ry + rad;
          let dx = o.x - s.x, dy = o.y + footDy - s.y;
          let d2 = (dx / RX) ** 2 + (dy / RY) ** 2;
          if (d2 >= 1) continue;
          if (d2 < 1e-6) { dx = 0; dy = 0.01; d2 = (dy / RY) ** 2; } // dead centre: out the front
          const k = 1 / Math.sqrt(d2); // scale out to the edge of the (widened) shape
          const ox = s.x + dx * k - o.x, oy = s.y + dy * k - footDy - o.y;
          o.x += ox; o.y += oy; moved = true;
          if (target) { // slide along the edge, whichever way is towards the target
            let nx = dx / (RX * RX), ny = dy / (RY * RY);
            const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
            let tx = -ny, ty = nx;
            if (tx * (target.x - o.x) + ty * (target.y - o.y) < 0) { tx = -tx; ty = -ty; }
            const sl = Math.hypot(ox, oy) * 0.5;
            o.x += tx * sl; o.y += ty * sl;
          }
        }
      }
      if (!moved) break;
    }
    // sliding can nudge it back in at the very end; one last plain push settles it
    if (target) this.push(o, footDy, rad);
  },
  visibleChunks() {
    const v = G.view, p = G.player, m = 340;
    const x0 = Math.floor((p.x - v.hw - m) / CHUNK), x1 = Math.floor((p.x + v.hw + m) / CHUNK);
    const y0 = Math.floor((p.y - v.hh - m) / CHUNK), y1 = Math.floor((p.y + v.hh + m) / CHUNK);
    const out = [];
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) out.push(this.chunk(cx, cy));
    return out;
  },

  // ---------- drawing ----------
  // Floor, rugs, and the shade under each piece of furniture
  drawFloor(ctx) {
    const v = G.view, p = G.player, tiles = this.floors[G.stage.floor];
    const x0 = Math.floor((p.x - v.hw) / TILE), x1 = Math.floor((p.x + v.hw) / TILE);
    const y0 = Math.floor((p.y - v.hh) / TILE), y1 = Math.floor((p.y + v.hh) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const h = Math.abs((tx * 73856093) ^ (ty * 19349663)) % 7;
      ctx.drawImage(tiles[h < 4 ? 0 : h < 6 ? 1 : 2], tx * TILE, ty * TILE, TILE + 0.5, TILE + 0.5);
    }
    this.vis = this.visibleChunks();
    for (const c of this.vis) if (c.decor) { const d = c.decor, im = d.img; ctx.drawImage(im, d.x - im.size / 2, d.y - im.size * im.ratio / 2, im.size, im.size * im.ratio); }
    for (const c of this.vis) for (const q of c.things) {
      if (q.stand) { // a tight shadow round the base
        const rx = (q.bx1 - q.bx0) / 2 + 8;
        ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse((q.bx0 + q.bx1) / 2, q.base, rx, rx * 0.36, 0, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.26)';
        ctx.beginPath(); ctx.ellipse(q.x, q.y + q.h * 0.34, q.w * 0.44, q.h * 0.15, 0, 0, TAU); ctx.fill();
      }
    }
  },
  // Furniture goes over the top of everything, and turns see-through while you're underneath (or just behind) it.
  drawProps(ctx) {
    const p = G.player, seen = new Set();
    ctx.imageSmoothingEnabled = false;
    for (const c of this.vis || []) {
      for (const t of c.things) seen.add(t.key);
      const q = c.prop; if (!q || q.stand) continue;
      const under = p.x > q.x - q.w * 0.4 && p.x < q.x + q.w * 0.4 && p.y > q.y - q.h * 0.42 && p.y < q.y + q.h * 0.45;
      let a = this.fade.has(q.key) ? this.fade.get(q.key) : 1;
      a += ((under ? 0.32 : 1) - a) * 0.15;
      this.fade.set(q.key, a);
      ctx.globalAlpha = a;
      ctx.drawImage(q.img, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h);
    }
    ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
    if (this.fade.size > 60) for (const k of this.fade.keys()) if (!seen.has(k)) this.fade.delete(k);
  },
  // The Graveyard at night: warm pools of light round the lamp posts and pumpkins (drawn after the dark)
  drawGlows(ctx) {
    ctx.globalCompositeOperation = 'lighter';
    for (const c of this.vis || []) for (const q of c.things) {
      const id = q.def.id; if (id !== 'lamp_post' && id !== 'pumpkin') continue;
      const lamp = id === 'lamp_post', x = q.x, y = lamp ? q.y - q.h * 0.4 : q.y, R = lamp ? 150 : 80;
      const fl = 0.9 + 0.1 * Math.sin(G.time * (lamp ? 3 : 9) + q.x);
      const gr = ctx.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, `rgba(255,190,90,${0.4 * fl})`); gr.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = gr; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  },
  // Things you can't walk under stand among the frogs, drawn in order of where they meet the floor.
  standing() { const out = []; for (const c of this.vis || []) for (const q of c.things) if (q.stand) out.push(q); return out; },
  // One standing thing; it goes see-through while you're hidden behind it.
  drawStanding(ctx, q) {
    const p = G.player, feet = p.y + 17 * G.hero.scale / 0.8;
    const behind = feet < q.base && feet > q.y - q.h / 2 + 20 && Math.abs(p.x - q.x) < q.w * 0.42;
    let a = this.fade.has(q.key) ? this.fade.get(q.key) : 1;
    a += ((behind ? 0.45 : 1) - a) * 0.15;
    this.fade.set(q.key, a);
    ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(q.img, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h);
    ctx.globalAlpha = 1;
  },
};

// ---------- rugs, mats and garden bits (drawn once into little canvases) ----------
function decorCanvas(w, h, fn) {
  const k = 2, c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k); g.translate(w / 2, h / 2); fn(g, w, h);
  c.size = w; c.ratio = h / w;
  return c;
}
function rugOval(a, b) {
  return decorCanvas(380, 260, (g, w, h) => {
    for (let i = 0; i < 7; i++) { // a braided rag rug: rings of alternating colour
      g.fillStyle = i % 2 ? b : a; g.beginPath(); g.ellipse(0, 0, w / 2 - i * 22, h / 2 - i * 15, 0, 0, TAU); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(0, 0, w / 2 - i * 22, h / 2 - i * 15, 0, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(120,110,100,1)'; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fill(); // keep it dim like the floor
  });
}
function rugRect(a, b, c) {
  return decorCanvas(420, 280, (g, w, h) => {
    g.fillStyle = '#e8dcc0'; // fringe
    for (let y = -h / 2 + 6; y < h / 2 - 6; y += 6) { g.fillRect(-w / 2, y, 10, 2); g.fillRect(w / 2 - 10, y, 10, 2); }
    g.fillStyle = a; g.fillRect(-w / 2 + 8, -h / 2, w - 16, h);
    g.strokeStyle = b; g.lineWidth = 8; g.strokeRect(-w / 2 + 22, -h / 2 + 14, w - 44, h - 28);
    g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(-w / 2 + 36, -h / 2 + 28, w - 72, h - 56);
    g.fillStyle = b; // a diamond in the middle
    g.beginPath(); g.moveTo(0, -60); g.lineTo(90, 0); g.lineTo(0, 60); g.lineTo(-90, 0); g.closePath(); g.fill();
    g.fillStyle = c; g.beginPath(); g.moveTo(0, -30); g.lineTo(45, 0); g.lineTo(0, 30); g.lineTo(-45, 0); g.closePath(); g.fill();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(125,115,105,1)'; g.fillRect(-w / 2, -h / 2, w, h);
  });
}
function flowerBed(alt) {
  return decorCanvas(240, 170, (g, w, h) => {
    g.fillStyle = '#4a3322'; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fill(); // soil
    g.fillStyle = '#5a4030'; g.beginPath(); g.ellipse(0, -4, w / 2 - 8, h / 2 - 10, 0, 0, TAU); g.fill();
    let s = alt ? 5 : 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = alt ? ['#f3e37c', '#f6a03c', '#fff'] : ['#e98ab0', '#c06bd6', '#fff'];
    for (let i = 0; i < 22; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), x = Math.cos(a) * d * (w / 2 - 20), y = Math.sin(a) * d * (h / 2 - 16);
      g.fillStyle = '#3f6b2c'; g.beginPath(); g.ellipse(x, y + 4, 7, 4, 0, 0, TAU); g.fill();
      g.fillStyle = cols[i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3.5, y + Math.sin(k * 1.26) * 3.5, 2.6, 0, TAU); g.fill(); }
      g.fillStyle = '#f6d743'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill();
    }
  });
}
function steppingStones() {
  return decorCanvas(300, 200, g => {
    const pts = [[-110, 60], [-40, 20], [30, -20], [100, -60]];
    for (const [x, y] of pts) {
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + 2, y + 4, 30, 20, 0.2, 0, TAU); g.fill();
      g.fillStyle = '#8b8a80'; g.beginPath(); g.ellipse(x, y, 30, 20, 0.2, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x - 6, y - 5, 14, 7, 0.2, 0, TAU); g.fill();
    }
  });
}
function ragRug() {
  return decorCanvas(320, 200, (g, w, h) => {
    const cols = ['#a84a3a', '#d9b25a', '#4a7a8c', '#7a9a5a', '#b06a9a'];
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(-w / 2 + i * (w / 16), -h / 2, w / 16 + 0.5, h); }
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = -h / 2; y < h / 2; y += 6) g.fillRect(-w / 2, y, w, 2);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(130,120,110,1)'; g.fillRect(-w / 2, -h / 2, w, h);
  });
}
function flourSpill() {
  return decorCanvas(200, 140, g => {
    g.fillStyle = 'rgba(245,240,225,.55)';
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse((r() - 0.5) * 140, (r() - 0.5) * 80, 10 + r() * 22, 8 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  });
}
function bathMat(col) {
  return decorCanvas(300, 190, (g, w, h) => {
    g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill();
    g.fillStyle = 'rgba(255,255,255,.18)';
    for (let y = -h / 2 + 10; y < h / 2 - 6; y += 9) for (let x = -w / 2 + 12; x < w / 2 - 8; x += 9) { g.beginPath(); g.arc(x + (y % 18 ? 4 : 0), y, 2.4, 0, TAU); g.fill(); } // fluffy
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(150,140,140,1)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill();
  });
}
function puddle() {
  return decorCanvas(220, 130, g => {
    g.fillStyle = 'rgba(160,215,240,.35)';
    g.beginPath(); g.ellipse(0, 0, 90, 44, 0.1, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(60, 22, 40, 22, 0.3, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-30, -12, 26, 6, 0.1, 0, TAU); g.fill();
  });
}
function graveMound(alt) { // a freshly dug grave: a mound of earth with a little wooden cross or flowers
  return decorCanvas(200, 150, g => {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(2, 8, 74, 40, 0, 0, TAU); g.fill();
    g.fillStyle = '#3e2c1d'; g.beginPath(); g.ellipse(0, 4, 72, 38, 0, 0, TAU); g.fill();
    g.fillStyle = '#4f3824'; g.beginPath(); g.ellipse(-4, -2, 60, 28, 0, 0, TAU); g.fill();
    let s = alt ? 11 : 4; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { g.fillStyle = r() < 0.5 ? '#5f4630' : '#33241a'; g.beginPath(); g.ellipse((r() - 0.5) * 110, (r() - 0.5) * 50, 3 + r() * 4, 2 + r() * 2, 0, 0, TAU); g.fill(); }
    if (alt) { // a few flowers left on top
      for (const [x, y, c] of [[-10, -4, '#e98ab0'], [4, 2, '#f2f2f2'], [16, -6, '#c06bd6']]) {
        g.strokeStyle = '#3f6b2c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 10); g.stroke();
        g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 3, 2.4, 0, TAU); g.fill(); }
      }
    } else { // a little wooden cross stuck in the end
      g.fillStyle = '#6b4a2a'; g.fillRect(-52, -30, 6, 34); g.fillRect(-60, -22, 22, 6);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-46, -30, 2, 34);
    }
  });
}
function leafPile() {
  return decorCanvas(220, 140, g => {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = ['#7a4a22', '#9a5a1f', '#b0702a', '#5e3a1c', '#8a3a1c'];
    for (let i = 0; i < 70; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), x = Math.cos(a) * d * 90, y = Math.sin(a) * d * 52;
      g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.ellipse(x, y, 5 + r() * 3, 2.5 + r() * 1.5, r() * 3, 0, TAU); g.fill();
    }
  });
}
// ---- Rabbitpocalypse ----
function carrotRow(alt) { // a row of carrot tops poking out of the soil (some already pulled up)
  return decorCanvas(300, 90, g => {
    g.fillStyle = 'rgba(40,24,12,.35)'; g.beginPath(); g.ellipse(0, 8, 140, 18, 0, 0, TAU); g.fill(); // a dug ridge
    for (let i = 0; i < 7; i++) {
      const x = -120 + i * 40, gone = alt ? i % 3 === 1 : i === 4;
      if (gone) { g.fillStyle = 'rgba(30,18,8,.6)'; g.beginPath(); g.ellipse(x, 8, 7, 4, 0, 0, TAU); g.fill(); continue; } // a hole: a bunny got it
      g.fillStyle = '#e8822a'; g.beginPath(); g.ellipse(x, 8, 6, 4, 0, 0, TAU); g.fill(); // the carrot's shoulder
      g.strokeStyle = '#4f8a2e'; g.lineWidth = 3; g.lineCap = 'round';
      for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x + Math.sin(a) * 14, 5 - Math.cos(a) * 20); g.stroke(); }
    }
  });
}
function bunnyTracks() { // paw prints hopping across the beds: two long back feet, two little front ones
  return decorCanvas(320, 110, g => {
    g.fillStyle = 'rgba(30,18,8,.35)';
    for (let i = 0; i < 6; i++) {
      const x = -140 + i * 54, y = Math.sin(i * 1.3) * 14;
      for (const o of [-6, 6]) { g.beginPath(); g.ellipse(x + 10, y + o, 7, 3, 0, 0, TAU); g.fill(); } // back feet
      g.beginPath(); g.arc(x - 6, y - 2, 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(x - 12, y + 2, 2.6, 0, TAU); g.fill(); // front feet
    }
  });
}
function seedlings() { // a neat little bed of seedlings with a marker stick
  return decorCanvas(180, 110, g => {
    g.fillStyle = 'rgba(40,24,12,.4)'; g.fillRect(-80, -36, 160, 72);
    g.fillStyle = '#7fb84a';
    for (let y = -24; y <= 24; y += 16) for (let x = -66; x <= 66; x += 22) {
      g.beginPath(); g.ellipse(x - 3, y, 4, 2, -0.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 3, y, 4, 2, 0.6, 0, TAU); g.fill();
    }
    g.fillStyle = '#c8a46a'; g.fillRect(70, -50, 4, 30); g.fillStyle = '#f4e8c8'; g.fillRect(64, -58, 16, 10); // seed-packet marker
    g.fillStyle = '#e8822a'; g.fillRect(68, -55, 8, 4);
  });
}
// ---- Christmas Eve ----
function snowAngel() { // somebody lay down in the snow and waved their arms and legs
  return decorCanvas(150, 160, g => {
    g.fillStyle = 'rgba(80,110,160,.14)';
    g.beginPath(); g.ellipse(0, -46, 16, 15, 0, 0, TAU); g.fill(); // head
    g.beginPath(); g.moveTo(-30, -26); g.quadraticCurveTo(-74, -10, -46, 28); g.lineTo(-18, 30); g.lineTo(-52, 52); g.quadraticCurveTo(0, 74, 52, 52);
    g.lineTo(18, 30); g.lineTo(46, 28); g.quadraticCurveTo(74, -10, 30, -26); g.closePath(); g.fill(); // wings and skirt
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-4, -50, 6, 4, 0, 0, TAU); g.fill();
  });
}
function sledgeTracks() { // two long grooves where a sledge went by
  return decorCanvas(320, 120, g => {
    g.strokeStyle = 'rgba(80,110,160,.16)'; g.lineWidth = 5; g.lineCap = 'round';
    for (const o of [-9, 9]) { g.beginPath(); g.moveTo(-150, -30 + o); g.bezierCurveTo(-60, 40 + o, 40, -40 + o, 150, 20 + o); g.stroke(); }
  });
}
function hollySprig() { // a sprig of holly dropped in the snow
  return decorCanvas(90, 70, g => {
    for (const [x, y, a] of [[-14, 0, -0.5], [12, -2, 0.6], [0, 10, 1.6]]) {
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#2f7a3a'; g.strokeStyle = '#1b4a22'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-14, 0); for (let k = -1; k <= 1; k++) g.quadraticCurveTo(k * 7 - 3, -9, k * 7 + 3, -4); g.lineTo(14, 0);
      for (let k = 1; k >= -1; k--) g.quadraticCurveTo(k * 7 + 3, 9, k * 7 - 3, 4); g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    for (const [x, y] of [[-3, -3], [3, -5], [0, 1]]) { g.fillStyle = '#d8323a'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 1.5, y - 1.8, 1.2, 1.2); }
  });
}
function iceRink() { // a frozen puddle
  return decorCanvas(240, 140, g => {
    g.fillStyle = 'rgba(150,200,240,.45)'; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(0, 0, 100, 52, 0.1, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
    for (const [x, y, a] of [[-40, -10, 0.3], [20, 12, -0.2], [50, -18, 0.5]]) { g.beginPath(); g.moveTo(x - 18 * Math.cos(a), y - 18 * Math.sin(a)); g.lineTo(x + 18 * Math.cos(a), y + 18 * Math.sin(a)); g.stroke(); } // skate marks
  });
}
function mistPatch() { // a low wisp of ground mist
  return decorCanvas(300, 160, g => {
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 28 + Math.sin(i * 2.1) * 10, y = Math.cos(i * 1.7) * 18, rad = 40 + (i % 3) * 12;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(200,215,240,.16)'); gr.addColorStop(1, 'rgba(200,215,240,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * 0.55, 0, 0, TAU); g.fill();
    }
  });
}
