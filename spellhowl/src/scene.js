/* Battle scene renderer: integer-scaled pixel canvas, backdrop, actors, and juice.
 *
 * Logical resolution follows the device: scale = largest integer that keeps ~192+ logical px
 * across (and enough height for the boss); the canvas is sized in physical pixels / scale and
 * displayed at exactly scale device pixels per logical pixel, bottom-anchored in #stage.
 *
 * Actors play named animations from their sprite's anim table. Effects: screen shake, hit-stop,
 * white hurt flash, floating pixel-text, particles, letters flying from Wren's staff to the foe,
 * a centred banner (PARRY! / OVERLOAD!), an enrage pulse and an ordered (Bayer) defeat dissolve.
 */
(function (G) {
  'use strict';
  const SH = G.SH;
  const P = SH.pal;
  const HEX = (n) => P.HEX[P.IDX[n]];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function toCanvas(f) {
    const c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
    const x = c.getContext('2d'); const id = x.createImageData(f.w, f.h); id.data.set(SH.rig.toRGBA(f)); x.putImageData(id, 0, 0);
    return c;
  }
  function bbox(f) {
    let x0 = f.w, y0 = f.h, x1 = 0, y1 = 0;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y * f.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, cx: (x0 + x1) / 2 };
  }

  /* ---------------- actors ---------------- */
  class Actor {
    constructor(key) {
      this.key = key;
      this.spr = SH.sprites[key];
      this.raw = this.spr.build();
      this.img = {}; this.white = {};
      for (const k in this.raw) { this.img[k] = toCanvas(this.raw[k]); this.white[k] = toCanvas(SH.rig.silhouette(this.raw[k], 'white')); }
      this.box = bbox(this.raw[this.spr.anim.idle[0]]);
      // reach: union of every frame that plays at home (not the lunge), so nothing clips the edge
      let r = this.box.x1, l = this.box.x0;
      for (const k in this.raw) if (!/lunge/.test(k)) { const b = bbox(this.raw[k]); r = Math.max(r, b.x1); l = Math.min(l, b.x0); }
      this.reach = { x0: l, x1: r };
      this.footY = this.spr.groundY || this.box.y1 + 1;
      this.x = 0; this.y = 0;           // frame top-left in scene coords (home position)
      this.dx = 0; this.dy = 0;         // animated offset
      this.anim = 'idle'; this.t = 0; this.fps = 6; this.loop = true; this.onEnd = null;
      this.flashT = 0; this.dissolve = -1; this.visible = true; this.jitter = 0;
    }
    play(name, opts = {}) {
      if (!this.spr.anim[name]) name = 'idle';
      this.anim = name; this.t = 0;
      this.fps = opts.fps || (name === 'idle' ? (this.spr.idleFps || 5) : 10);
      this.loop = opts.loop ?? (name === 'idle' || name === 'windup' || name === 'stagger');
      this.onEnd = opts.then || null;
      this.hold = opts.hold || 0;
    }
    frameKey() {
      const seq = this.spr.anim[this.anim];
      let i = Math.max(0, Math.floor(this.t * this.fps));
      if (this.loop) i %= seq.length;
      else if (i >= seq.length) i = seq.length - 1;
      return seq[i];
    }
    update(dt) {
      this.t += dt;
      const seq = this.spr.anim[this.anim];
      if (!this.loop && this.t * this.fps >= seq.length + this.hold * this.fps) {
        const cb = this.onEnd; this.onEnd = null;
        if (cb) cb(); else if (this.anim !== 'down' && this.anim !== 'victory') this.play('idle');
      }
      if (this.flashT > 0) this.flashT -= dt;
      if (this.dissolve >= 0 && this.dissolve < 1.2) this.dissolve += dt * 0.55;
    }
    // scene position of a sprite anchor for the current frame
    anchor(name) {
      const a = (this.raw[this.frameKey()].anchors || {})[name] || [this.box.cx, this.box.y0 + this.box.h / 2];
      return [this.x + this.dx + a[0], this.y + this.dy + a[1]];
    }
    center() { return [this.x + this.dx + this.box.cx, this.y + this.dy + this.box.y0 + this.box.h * 0.45]; }
  }

  /* ---------------- scene ---------------- */
  const S = {
    W: 0, H: 0, scale: 1, dpr: 1,
    t: 0, shakeT: 0, shakeMag: 0, hitstop: 0, flash: null, enrage: 0,
    parts: [], texts: [], letters: [], banner: null, tweens: [],
  };

  S.init = function (canvas, stage) {
    S.canvas = canvas; S.stage = stage;
    S.ctx = canvas.getContext('2d');
    S.hero = new Actor('hero');
    S.bg = SH.background.create('hushwood');
    S.cache = {};
    S.mode = 'title';
    S.dis = document.createElement('canvas');
  };

  S.setEnemy = function (key, theme) {
    S.enemy = key ? (S.cache[key] || (S.cache[key] = new Actor(key))) : null;
    if (S.enemy) { const e = S.enemy; e.dx = e.dy = 0; e.dissolve = -1; e.visible = true; e.flashT = 0; e.jitter = 0; e.play('idle'); }
    S.enrage = 0; S.dizzy = 0; S.binding = 0; S.ally = null; S.parts = []; S.texts = []; S.letters = []; S.banner = null; S.bannerQ = []; S.tweens = [];
    S.bg.theme = theme || 'hushwood';
    if (S.W) S.layout();
  };

  /* choose integer scale and logical size from the stage's physical pixels */
  S.resize = function () {
    const dpr = window.devicePixelRatio || 1;
    const r = S.stage.getBoundingClientRect();
    const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    const needH = 150;
    let scale = Math.max(1, Math.min(Math.floor(pw / 192), Math.floor(ph / needH)));
    scale = Math.max(1, scale);
    S.dpr = dpr; S.scale = scale;
    S.W = Math.floor(pw / scale); S.H = Math.floor(ph / scale);
    S.canvas.width = S.W; S.canvas.height = S.H;
    S.canvas.style.width = (S.W * scale / dpr) + 'px';
    S.canvas.style.height = (S.H * scale / dpr) + 'px';
    S.ctx.imageSmoothingEnabled = false;
    S.layout();
  };

  S.layout = function () {
    // outside battle the menus cover the lower screen, so the world stands higher
    S.L = S.bg.build(S.W, S.H, S.mode === 'battle' || S.mode === 'name' ? 0 : Math.round(S.H * (S.mode === 'title' ? 0.6 : 0.42)));
    const g = S.L.ground;
    const h = S.hero, e = S.enemy;
    const heroCx = !e ? Math.round(S.W * (S.mode === 'camp' ? 0.36 : 0.5)) : Math.round(Math.max(S.W * 0.16, h.box.w / 2 + 6));
    S.heroCx = heroCx;
    h.x = Math.round(heroCx - h.box.cx); h.y = g - h.footY;
    if (e) {
      const right = S.W - 4;
      let left = right - (e.reach.x1 - e.box.x0);
      const minLeft = heroCx + h.box.w / 2 + 14;
      if (left > minLeft + 24) left = Math.round((left + minLeft + 24) / 2);   // wide screens: close the gap a little
      e.x = Math.round(left - e.box.x0); e.y = g - e.footY;
    }
    // grassy battle platforms under each fighter
    const pads = [[heroCx, g + 1, Math.max(14, Math.round(h.box.w * 0.5))]];
    if (e) pads.push([Math.round(e.x + e.box.cx + 3), g + 1, Math.max(18, Math.round(e.box.w * 0.56))]);
    S.bg.setPlatforms(pads);
  };

  /* scene coords -> CSS px inside #stage (for DOM overlays) */
  S.toCss = function (x, y) {
    const cr = S.canvas.getBoundingClientRect(), sr = S.stage.getBoundingClientRect();
    const k = S.scale / S.dpr;
    return [cr.left - sr.left + x * k, cr.top - sr.top + y * k];
  };

  /* ---------------- effects API ---------------- */
  S.shake = (mag, dur = 0.25) => { S.shakeMag = Math.max(S.shakeMag, mag); S.shakeT = Math.max(S.shakeT, dur); };
  S.stop = (frames) => { S.hitstop = Math.max(S.hitstop, frames / 60); };
  S.flashScreen = (color, dur = 0.12, alpha = 0.6) => { S.flash = { color: HEX(color), t: dur, dur, alpha }; };
  S.text = (x, y, str, style = 'dmg', opts = {}) => {
    const img = SH.pixfont.make(str, style, opts.size || 8);
    S.texts.push({ img, x: Math.round(x - img.width / 2), y, vy: opts.vy ?? -38, g: opts.g ?? 70, life: opts.life || 1.0, t: 0, blink: opts.blink ?? true, hold: opts.hold || 0 });
  };
  S.burst = (x, y, colors, n = 12, speed = 50, opts = {}) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (S.t * 7.3 + i * 1.7) % 0.6;
      const sp = speed * (0.45 + ((i * 37) % 11) / 16);
      S.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.up || 0), g: opts.g ?? 60, life: opts.life || 0.55, t: 0, colors, size: (i % 4 === 0) ? 2 : 1 });
    }
  };
  /* letters of a word fly from the staff tip to the foe; onHit fires when the last one lands */
  S.castLetters = (word, onHit) => {
    const [sx, sy] = S.hero.anchor('staffTip');
    const [tx, ty] = S.enemy.center();
    const n = word.length;
    word.toUpperCase().split('').forEach((ch, i) => {
      S.letters.push({ img: SH.pixfont.make(ch, 'letter'), sx, sy, tx: tx + ((i % 3) - 1) * 4, ty: ty + ((i % 2) * 6 - 3), t: -i * Math.min(0.045, 0.28 / n), dur: 0.34, arc: 18 + (i % 3) * 8, last: i === n - 1, onHit });
    });
  };
  /* a bound friend bounds in from the left, leaps into the foe (onHit) and bounces away */
  S.ally = null;
  S.assist = (id, onHit) => {
    const spr = SH.sprites[id];
    if (!spr || !spr.mini || !S.enemy) { if (onHit) onHit(); return; }
    // about half Wren's height, facing the foe (cached per species)
    S.allyCache = S.allyCache || {};
    const frames = S.allyCache[id] || (S.allyCache[id] = (() => {
      const k = Math.min(1, (S.hero.box.h * 0.5) / spr.mini(1)[0].h);
      return spr.mini(k).map((f) => toCanvas({ w: f.w, h: f.h, px: f.mx }));
    })());
    const [tx, ty] = S.enemy.center();
    S.ally = { frames, t: 0, x: -frames[0].width, y: S.L.ground, hx: S.heroCx + 18, tx: tx - 6, ty: ty + frames[0].height * 0.5, onHit, hit: false };
  };
  function updateAlly(dt) {
    const a = S.ally; if (!a) return;
    a.t += dt;
    const g = S.L.ground, k = (t0, t1) => Math.max(0, Math.min(1, (a.t - t0) / (t1 - t0)));
    const ENTER = 0.45, WAIT = 0.62, LEAP = 0.95, BACK = 1.55;
    if (a.t < ENTER) { const e = k(0, ENTER); a.x = -20 + (a.hx + 20) * e; a.y = g - Math.sin(e * Math.PI) * 14; a.sq = 0; }
    else if (a.t < WAIT) { a.x = a.hx; a.y = g; a.sq = Math.sin(k(ENTER, WAIT) * Math.PI) * 0.25; }
    else if (a.t < LEAP) { const e = k(WAIT, LEAP); a.x = a.hx + (a.tx - a.hx) * e; a.y = g + (a.ty - g) * e - Math.sin(e * Math.PI) * 26; a.sq = -0.15; }
    else {
      if (!a.hit) { a.hit = true; if (a.onHit) a.onHit(); }
      const e = k(LEAP, BACK); a.x = a.tx - (a.tx + 40) * e; a.y = a.ty + (g - a.ty) * e - Math.sin(e * Math.PI) * 30; a.sq = 0;
      if (a.t >= BACK) S.ally = null;
    }
  }
  function drawAlly(ctx, ox, oy) {
    const a = S.ally; if (!a) return;
    const img = a.frames[Math.floor(a.t * 10) % a.frames.length];
    const sx = 1 + (a.sq || 0), sy = 1 - (a.sq || 0);
    const w = Math.round(img.width * sx), h = Math.round(img.height * sy);
    if (a.y >= S.L.ground - 30) shadowEllipse(ctx, Math.round(a.x + ox), S.L.ground + oy, Math.max(4, Math.round(img.width * 0.3)));
    ctx.drawImage(img, Math.round(a.x - w / 2 + ox), Math.round(a.y - h + oy), w, h);
    if (Math.floor(a.t * 30) % 3 === 0) S.parts.push({ x: a.x + (Math.random() - 0.5) * img.width * 0.6, y: a.y - img.height * 0.5, vx: 0, vy: -10, g: 0, life: 0.4, t: 0, colors: ['white', 'pink', 'blush'], size: 1 });
  }

  S.bannerQ = [];
  S.showBanner = (str, style, dur = 0.9) => {
    const b = { img: SH.pixfont.make(str, style, 16), t: 0, dur };
    if (S.banner && S.banner.t < S.banner.dur * 0.6) S.bannerQ.push(b); else S.banner = b;
  };
  S.transition = (out, dur, done) => { S.mosaic = { t: 0, dur, out, done }; };
  S.tween = (obj, key, to, dur, ease, done) => { S.tweens.push({ obj, key, from: obj[key], to, dur, t: 0, ease: ease || ((k) => k), done }); };

  /* ---------------- frame ---------------- */
  S.update = function (dt) {
    S.t += dt;
    if (S.shakeT > 0) { S.shakeT -= dt; if (S.shakeT <= 0) S.shakeMag = 0; }
    if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
    if (S.banner) { S.banner.t += dt; if (S.banner.t > S.banner.dur) S.banner = S.bannerQ.shift() || null; }
    if (S.mosaic) { S.mosaic.t += dt; if (S.mosaic.t > S.mosaic.dur) { const cb = S.mosaic.done; S.mosaic = null; if (cb) cb(); } }
    if (S.dizzy > 0) S.dizzy = Math.max(0, S.dizzy - dt);
    if (S.hitstop > 0) { S.hitstop -= dt; return; }   // freeze actors and effects for a few frames
    S.hero.update(dt);
    if (S.enemy) S.enemy.update(dt);
    updateAlly(dt);
    S.tweens = S.tweens.filter((w) => {
      w.t += dt; const k = Math.min(1, w.t / w.dur);
      w.obj[w.key] = w.from + (w.to - w.from) * w.ease(k);
      if (k >= 1) { if (w.done) w.done(); return false; }
      return true;
    });
    for (const p of S.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; }
    S.parts = S.parts.filter((p) => p.t < p.life);
    for (const tx of S.texts) { tx.t += dt; if (tx.t > tx.hold) { tx.vy += tx.g * dt; tx.y += tx.vy * dt; if (tx.vy > 0 && tx.g > 0) tx.vy *= 0.8; } }
    S.texts = S.texts.filter((tx) => tx.t < tx.life);
    for (const l of S.letters) {
      l.t += dt;
      if (l.t >= l.dur && !l.done) {
        l.done = true;
        S.burst(l.tx, l.ty, ['pale', 'gold', 'amber'], 5, 40, { life: 0.3 });
        if (l.last && l.onHit) l.onHit();
      } else if (l.t > 0 && !l.done && Math.floor(l.t * 60) % 3 === 0) {
        const [x, y] = letterPos(l);
        S.parts.push({ x, y, vx: 0, vy: 6, g: 0, life: 0.25, t: 0, colors: ['gold', 'amber', 'ember'], size: 1 });
      }
    }
    S.letters = S.letters.filter((l) => !l.done);
  };

  function letterPos(l) {
    const k = Math.max(0, Math.min(1, l.t / l.dur));
    const e = k * k * (3 - 2 * k);
    return [l.sx + (l.tx - l.sx) * e, l.sy + (l.ty - l.sy) * e - Math.sin(k * Math.PI) * l.arc];
  }

  function shadowEllipse(ctx, cx, y, rw) {
    ctx.fillStyle = HEX('grass');
    ctx.fillRect(Math.round(cx - rw), y, rw * 2, 1);
    ctx.fillRect(Math.round(cx - rw + 2), y + 1, rw * 2 - 4, 1);
    ctx.fillStyle = HEX('leaf');
    ctx.fillRect(Math.round(cx - rw + 4), y, rw * 2 - 8, 1);
  }

  function drawActor(ctx, a, ox, oy) {
    if (!a.visible) return;
    const k = a.frameKey();
    let x = Math.round(a.x + a.dx + ox), y = Math.round(a.y + a.dy + oy);
    if (a.spr.hover) y -= a.spr.hover + Math.round(Math.sin(S.t * 2.4) * 2);   // fliers float above their shadow
    if (a.jitter) x += (Math.floor(S.t * 30) % 2) * a.jitter;
    if (a.dissolve >= 0) { drawDissolve(ctx, a, k, x, y); return; }
    if (a.sketch > 0) {   // a Nameless: an uncoloured pencil drawing; as a.sketch falls to 0 the colour floods up from the feet
      const img = a.img[k], w = img.width, h = img.height, cut = Math.round(h * a.sketch);
      ctx.drawImage(SH.sketch(img), 0, 0, w, cut, x, y, w, cut);
      if (cut < h) ctx.drawImage(img, 0, cut, w, h - cut, x, y + cut, w, h - cut);
      if (a.sketch < 1 && Math.random() < 0.6) S.parts.push({ x: x + Math.random() * w, y: y + cut, vx: (Math.random() - 0.5) * 20, vy: -10 - Math.random() * 20, g: 10, life: 0.6, t: 0, colors: ['white', 'butter', 'pink', 'sky'], size: 1 });
      return;
    }
    ctx.drawImage(a.img[k], x, y);
    if (a.flashT > 0 && Math.floor(a.flashT * 30) % 2 === 0) ctx.drawImage(a.white[k], x, y);
    if (a === S.enemy && S.enrage > 0) {
      // enrage: a slow crimson pulse laid over the sprite (colour-math style), clipped to its pixels
      const pulse = 0.18 + 0.14 * Math.sin(S.t * 6);
      const c = S.dis; c.width = a.img[k].width; c.height = a.img[k].height;
      const cx = c.getContext('2d');
      cx.drawImage(a.img[k], 0, 0); cx.globalCompositeOperation = 'source-atop';
      cx.fillStyle = HEX('crim1'); cx.globalAlpha = pulse * S.enrage; cx.fillRect(0, 0, c.width, c.height);
      cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
      ctx.drawImage(c, x, y);
    }
  }

  /* ordered dissolve: pixels vanish by Bayer threshold, bottom-up bias, shedding sparkles */
  function drawDissolve(ctx, a, k, x, y) {
    const f = a.raw[k];
    const c = S.dis; c.width = f.w; c.height = f.h;
    const cx = c.getContext('2d');
    const img = cx.createImageData(f.w, f.h);
    const p = a.dissolve;
    for (let yy = 0; yy < f.h; yy++) for (let xx = 0; xx < f.w; xx++) {
      const v = f.px[yy * f.w + xx];
      if (!v) continue;
      const th = BAYER[(yy & 3) * 4 + (xx & 3)] / 16 * 0.7 + (1 - yy / f.h) * 0.3;
      if (th < p - 0.08) continue;
      const rgb = th < p ? P.RGB[P.IDX.butter] : P.RGB[v];
      const i = (yy * f.w + xx) * 4;
      img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = 255;
      if (th < p && th > p - 0.012 && (xx + yy) % 5 === 0) S.parts.push({ x: x + xx, y: y + yy, vx: 0, vy: -14 - (xx % 7), g: -8, life: 0.8, t: 0, colors: ['white', 'butter', 'pink', 'lavender'], size: 1 });
    }
    cx.putImageData(img, 0, 0);
    ctx.drawImage(c, x, y);
  }

  S.draw = function () {
    const ctx = S.ctx, W = S.W, H = S.H;
    if (!W) return;
    let ox = 0, oy = 0;
    if (S.shakeMag > 0) {
      const ph = Math.floor(S.t * 40);
      ox = Math.round(((ph * 7) % 3 - 1) * S.shakeMag * Math.min(1, S.shakeT * 6));
      oy = Math.round(((ph * 5) % 3 - 1) * S.shakeMag * 0.6 * Math.min(1, S.shakeT * 6));
    }
    S.bg.draw(ctx, S.t, [ox, oy]);
    S.bg.drawSnow(ctx, S.t, false);
    const g = S.L.ground;
    // ground shadows (shrink as an actor leaves the ground)
    const h = S.hero, e = S.enemy;
    shadowEllipse(ctx, Math.round(h.x + h.box.cx + ox), g + oy, 9);
    if (e && e.dissolve < 0.9) {
      const lift = Math.max(0, -e.dy);
      const rw = Math.max(6, Math.round((e.spr.shadowW || e.box.w * 0.36) - lift * 0.4));
      shadowEllipse(ctx, Math.round(e.x + e.dx + e.box.cx + 6 + ox), g + oy, rw);
    }
    if (e) drawActor(ctx, e, ox, oy);
    if (S.mode === 'camp') drawFire(ctx, Math.round(S.heroCx + 30 + ox), g + oy);
    drawActor(ctx, h, ox, oy);
    drawAlly(ctx, ox, oy);
    for (const p of S.parts) {
      const k = p.t / p.life;
      ctx.fillStyle = HEX(p.colors[Math.min(p.colors.length - 1, Math.floor(k * p.colors.length))]);
      ctx.fillRect(Math.round(p.x + ox), Math.round(p.y + oy), p.size, p.size);
    }
    for (const l of S.letters) {
      if (l.t < 0) continue;
      const [x, y] = letterPos(l);
      ctx.drawImage(l.img, Math.round(x - l.img.width / 2 + ox), Math.round(y - l.img.height / 2 + oy));
    }
    for (const tx of S.texts) {
      if (tx.blink && tx.t > tx.life * 0.75 && Math.floor(tx.t * 20) % 2) continue;
      ctx.drawImage(tx.img, tx.x + ox, Math.round(tx.y) + oy);
    }
    if (S.binding === 1 && e) {
      // binding: the field hushes to violet and a ring of runes turns round the held foe
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = HEX('vio0'); ctx.fillRect(0, 0, W, H); ctx.restore();
      const [cx, cy] = e.center();
      const rx = Math.max(24, e.box.w * 0.48), ry = Math.max(8, e.box.h * 0.14);
      const gy = S.L.ground - 2;
      for (let i = 0; i < 16; i++) {
        const a = S.t * 1.4 + (i / 16) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(a) * rx + ox), y = Math.round(gy + Math.sin(a) * ry + oy);
        const front = Math.sin(a) > 0;
        ctx.fillStyle = HEX(i % 4 === 0 ? 'pale' : front ? 'vio3' : 'vio1');
        if (i % 4 === 0) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } else ctx.fillRect(x, y, 2, 1);
      }
      // rising motes pulled out of the foe
      if (Math.floor(S.t * 60) % 4 === 0) S.parts.push({ x: cx + ((S.t * 53) % (rx * 2)) - rx, y: gy, vx: 0, vy: -26, g: 0, life: 0.9, t: 0, colors: ['pale', 'vio3', 'vio2', 'vio1'], size: 1 });
    }
    if (S.dizzy > 0 && e && e.dissolve < 0) {
      // three stars orbiting the dazed foe's head
      const [hx, hy] = e.anchor('head');
      for (let i = 0; i < 3; i++) {
        const a = S.t * 6 + i * 2.094;
        const x = Math.round(hx + Math.cos(a) * 9 + ox), y = Math.round(hy - 4 + Math.sin(a) * 3 + oy);
        const front = Math.sin(a) > 0;
        ctx.fillStyle = HEX(front ? 'pale' : 'gold');
        ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
        if (front) { ctx.fillStyle = HEX('white'); ctx.fillRect(x, y, 1, 1); }
      }
    }
    S.bg.drawSnow(ctx, S.t, true);
    if (S.banner) {
      const b = S.banner, k = b.t / b.dur;
      const slide = k < 0.15 ? Math.round((1 - k / 0.15) * 24) : 0;
      if (!(k > 0.8 && Math.floor(b.t * 20) % 2)) ctx.drawImage(b.img, Math.round(W / 2 - b.img.width / 2) - slide, Math.round(H * 0.36));
    }
    if (S.flash) {
      ctx.globalAlpha = S.flash.alpha * (S.flash.t / S.flash.dur);
      ctx.fillStyle = S.flash.color; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    if (S.mosaic) {
      // battle-intro mosaic: the frame resolves from coarse blocks to full pixels
      const m = S.mosaic, k = Math.min(1, m.t / m.dur);
      const blk = Math.max(1, Math.round((m.out ? k : 1 - k) * 18));
      if (blk > 1) {
        const tw = Math.ceil(W / blk), th = Math.ceil(H / blk);
        const tc = S.mosaicCanvas || (S.mosaicCanvas = document.createElement('canvas'));
        tc.width = tw; tc.height = th;
        const tx = tc.getContext('2d'); tx.imageSmoothingEnabled = false;
        tx.drawImage(S.canvas, 0, 0, W, H, 0, 0, tw, th);
        ctx.drawImage(tc, 0, 0, tw, th, 0, 0, tw * blk, th * blk);
      }
      if (m.out && k > 0.6) { ctx.globalAlpha = (k - 0.6) / 0.4; ctx.fillStyle = HEX('ink'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    }
  };

  /* campfire: logs, a three-tone flame that flickers by frame, sparks, and a stepped warm glow */
  function drawFire(ctx, x, g) {
    const f = Math.floor(S.t * 10) % 4;
    ctx.save();
    for (const [r, a] of [[30, 0.07], [20, 0.08], [12, 0.1]]) {
      ctx.globalAlpha = a; ctx.fillStyle = HEX('amber');
      for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy) * 1.4); ctx.fillRect(x - w, g - 6 + Math.round(yy * 0.6), w * 2, 1); }
    }
    ctx.restore();
    ctx.fillStyle = HEX('fur0'); ctx.fillRect(x - 8, g - 2, 16, 3);
    ctx.fillStyle = HEX('skin0'); ctx.fillRect(x - 7, g - 3, 6, 2); ctx.fillRect(x + 1, g - 3, 6, 2);
    ctx.fillStyle = HEX('skin1'); ctx.fillRect(x - 7, g - 3, 2, 1); ctx.fillRect(x + 1, g - 3, 2, 1);
    const flame = [
      ['crim1', [[-5, 0, 10, 2], [-4, -2, 8, 2], [-3, -5 - (f & 1), 6, 3], [-2, -8 - f % 3, 4, 3], [-1, -10 - f % 3, 2, 2]]],
      ['amber', [[-3, -1, 6, 2], [-3, -3, 5, 2], [-2, -6 - (f >> 1), 4, 3], [-1, -8 - (f >> 1), 2, 2]]],
      ['pale', [[-1, -2, 3, 2], [-1, -4 - (f & 1), 2, 2]]],
    ];
    for (const [c, rects] of flame) { ctx.fillStyle = HEX(c); for (const [dx, dy, w, h] of rects) ctx.fillRect(x + dx + (c === 'crim1' && f === 2 ? 1 : 0), g - 3 + dy, w, h); }
    if (Math.floor(S.t * 60) % 9 === 0) S.parts.push({ x: x + ((S.t * 37) % 6) - 3, y: g - 12, vx: ((S.t * 13) % 8) - 4, vy: -22, g: -4, life: 0.9, t: 0, colors: ['pale', 'gold', 'amber', 'ember'], size: 1 });
  }

  SH.scene = S;
  SH.Actor = Actor;
})(typeof window !== 'undefined' ? window : globalThis);
