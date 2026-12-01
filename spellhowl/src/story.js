/* Story stage: short scripted scenes (the intro, later cutscenes) on their own full-screen pixel
 * canvas, with the battle backdrops, sprite actors and a typed dialogue box. A scene is an async
 * script that drives a director:
 *
 *   SH.story.play(async (D) => {
 *     D.bg('meadow');
 *     const prof = D.add('por_prof', { x: 0.62, face: 'left' });
 *     await D.say(['Once, this was a wonderful world.'], { name: '???' });
 *     const pick = await D.say(['Can you give it a go?'], { choices: ['I CAN TRY!'] });
 *     D.hide(); ...naming screen...; D.show();
 *   })
 *
 * Actors are drawn from any sprite in SH.sprites (portraits, critters, the hero), feet on the
 * ground line, idle loop playing, with a gentle breathing bob. Tapping completes or advances the
 * text. Everything is integer-scaled like the battle stage. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const HEX = (n) => P.HEX[P.IDX[n]];
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ease = (k) => 1 - (1 - k) * (1 - k);
  const sfx = (n, a) => SH.audio && SH.audio.sfx(n, a);

  /* sprite frames as canvases, with their content box and feet (cached per sprite) */
  const cache = {};
  function look(key) {
    if (cache[key]) return cache[key];
    const spr = SH.sprites[key], raw = spr.build(), img = {};
    for (const k in raw) {
      const f = raw[k], c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
      const x = c.getContext('2d'), id = x.createImageData(f.w, f.h); id.data.set(SH.rig.toRGBA(f)); x.putImageData(id, 0, 0);
      img[k] = c;
    }
    const f0 = raw[spr.anim.idle[0]];
    let x0 = f0.w, x1 = 0, y0 = f0.h, y1 = 0;
    for (let y = 0; y < f0.h; y++) for (let x = 0; x < f0.w; x++) if (f0.px[y * f0.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return (cache[key] = { spr, img, cx: (x0 + x1) / 2, top: y0, h: y1 - y0 + 1, w: x1 - x0 + 1, foot: spr.groundY || y1 + 1, facing: spr.facing || -1 });
  }

  function play(script, opts = {}) {
    return new Promise((resolve) => {
      const app = document.getElementById('app') || document.body;
      const root = document.createElement('div'); root.className = 'story';
      const cv = document.createElement('canvas');
      const box = document.createElement('div'); box.className = 'win story-box'; box.hidden = true;
      box.innerHTML = '<div class="story-name"></div><div class="story-text"></div><div class="opts story-choices"></div><i class="dlg-more"></i>';
      root.append(cv, box); app.appendChild(root);
      const r = root.getBoundingClientRect();
      const k = Math.max(2, Math.round(Math.min(r.width / 130, r.height / 280)));   // big, close-up figures
      const W = Math.ceil(r.width / k), H = Math.ceil(r.height / k);
      cv.width = W; cv.height = H; cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
      const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const ground = Math.round(H * 0.64);
      let bg = null, t = 0, last = performance.now(), dead = false, paused = false;
      const actors = [], parts = [], tweens = [];
      let flash = 0, fade = { v: opts.fadeIn === false ? 0 : 1, to: 0, sp: 1.6 };

      /* ---------------- drawing ---------------- */
      function frame(now) {
        if (dead) return;
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   // the first frame can be stamped before last
        if (!paused) {
          t += dt;
          for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const e = (w.ease || ease)(clamp01(w.t / w.dur)); w.step(e); if (w.t >= w.dur) { tweens.splice(i, 1); w.done && w.done(); } }
          draw(dt);
        }
        requestAnimationFrame(frame);
      }
      function draw(dt) {
        if (bg) { bg.draw(ctx, t, [0, 0]); bg.drawSnow(ctx, t, false); } else { ctx.fillStyle = HEX('ink'); ctx.fillRect(0, 0, W, H); }
        for (const a of actors.slice().sort((p, q) => p.z - q.z)) {
          if (!a.visible || a.alpha <= 0) continue;
          const L = a.look, seq = L.spr.anim[a.anim] || L.spr.anim.idle, key = seq[Math.floor(t * (a.fps || 6)) % seq.length];
          const img = L.img[key];
          const x = W * a.x + a.dx, foot = ground + a.dy - (a.lift || 0);
          const bob = a.bob ? Math.round(Math.sin(t * 2.2 + a.ph) * 0.8) : 0;
          // shadow on the grass
          if (a.shadow !== false) {
            ctx.fillStyle = HEX('leaf'); ctx.globalAlpha = a.alpha * 0.7;
            const sw = Math.max(6, Math.round(L.w * 0.32 * a.scale));
            ctx.fillRect(Math.round(x - sw), ground + a.dy, sw * 2, 2); ctx.fillRect(Math.round(x - sw + 2), ground + a.dy + 2, sw * 2 - 4, 1);
          }
          ctx.save();
          ctx.globalAlpha = a.alpha;
          ctx.translate(Math.round(x), Math.round(foot + bob));
          const flip = (a.face === 'right') !== (L.facing > 0);
          ctx.scale((flip ? -1 : 1) * a.scale * (a.sx || 1), a.scale * (a.sy || 1));
          ctx.drawImage(img, -Math.round(L.cx), -L.foot);
          ctx.restore();
          if (a.bubble) {
            // a speech bubble with a big question mark (or any short text) over the head
            const bx = Math.round(x + (a.face === 'right' ? 6 : -6)), by = Math.round(foot - L.h * a.scale - 6 + Math.sin(t * 5) * 1.5);
            const txt = SH.pixfont.make(a.bubble, 'plain', 8), bw = txt.width + 6, bh = txt.height + 4;
            ctx.fillStyle = HEX('ink'); ctx.fillRect(bx - bw / 2 - 1, by - bh - 1, bw + 2, bh + 2); ctx.fillRect(bx - 1, by, 3, 3);
            ctx.fillStyle = HEX('white'); ctx.fillRect(bx - bw / 2, by - bh, bw, bh); ctx.fillRect(bx, by, 1, 2);
            ctx.drawImage(txt, Math.round(bx - txt.width / 2), by - bh + 1);
          }
        }
        // smoke and sparkles
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.t += dt;
          if (p.t > p.life) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95;
          const kk = p.t / p.life;
          if (p.r) {
            const rr = Math.round(p.r * (0.6 + kk * 0.8));
            ctx.globalAlpha = 1 - kk * kk; ctx.fillStyle = HEX(kk < 0.3 ? 'white' : kk < 0.7 ? 'cloud' : 'lavender');
            for (let yy = -rr; yy <= rr; yy++) { const ww = Math.round(Math.sqrt(rr * rr - yy * yy)); ctx.fillRect(Math.round(p.x - ww), Math.round(p.y + yy), ww * 2, 1); }
            ctx.globalAlpha = 1;
          } else { ctx.fillStyle = HEX(p.col); ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
        }
        if (bg) bg.drawSnow(ctx, t, true);
        if (flash > 0) { ctx.globalAlpha = Math.min(1, flash); ctx.fillStyle = HEX('white'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; flash -= dt * 2.2; }
        if (fade.v !== fade.to) fade.v = fade.v < fade.to ? Math.min(fade.to, fade.v + dt * fade.sp) : Math.max(fade.to, fade.v - dt * fade.sp);
        if (fade.v > 0) { ctx.globalAlpha = fade.v; ctx.fillStyle = HEX('ink'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      }
      requestAnimationFrame(frame);

      /* ---------------- dialogue ---------------- */
      const nameEl = box.querySelector('.story-name'), textEl = box.querySelector('.story-text'), choEl = box.querySelector('.story-choices');
      let line = null;   // { full, shown, iv, done }
      function type(text) {
        return new Promise((res) => {
          line = { full: text, shown: 0, res };
          box.classList.remove('more'); textEl.textContent = '';
          clearInterval(line.iv);
          line.iv = setInterval(() => {
            if (!line) return;
            line.shown++;
            textEl.textContent = line.full.slice(0, line.shown);
            if (line.shown % 2 === 0 && /\S/.test(line.full[line.shown - 1] || '')) sfx('key', line.shown);
            if (line.shown >= line.full.length) { clearInterval(line.iv); box.classList.add('more'); }
          }, 26);
        });
      }
      root.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        if (!line) return;
        if (line.shown < line.full.length) { line.shown = line.full.length; textEl.textContent = line.full; clearInterval(line.iv); box.classList.add('more'); return; }
        if (line.choices) return;
        const res = line.res; line = null; sfx('select'); res();
      });
      root.addEventListener('keydown', () => {});

      const D = {
        W, H, ground,
        bg(theme) { bg = SH.background.create(theme); bg.build(W, H, ground); },
        add(key, o = {}) {
          const a = Object.assign({ look: look(key), x: 0.5, dx: 0, dy: 0, alpha: 1, scale: 1, face: 'left', visible: true, bob: true, ph: Math.random() * 6, z: actors.length, anim: 'idle', fps: 6 }, o);
          actors.push(a); return a;
        },
        remove(a) { const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); },
        async say(lines, o = {}) {
          box.hidden = false;
          nameEl.textContent = o.name || ''; nameEl.hidden = !o.name;
          for (let i = 0; i < lines.length; i++) {
            const lastLine = i === lines.length - 1;
            if (lastLine && o.choices) {
              choEl.innerHTML = '';
              const p = type(lines[i]);
              line.choices = true;
              const pick = await new Promise((res) => {
                const show = () => {
                  if (!line || line.shown < line.full.length) return setTimeout(show, 60);
                  box.classList.remove('more');
                  o.choices.forEach((c, ci) => {
                    const b = document.createElement('button'); b.className = 'opt' + (ci === 0 ? ' gold' : ''); b.innerHTML = c;
                    b.addEventListener('click', () => { sfx('select'); choEl.innerHTML = ''; clearInterval(line && line.iv); line = null; res(ci); });
                    choEl.appendChild(b);
                  });
                };
                show();
              });
              void p;
              if (o.keep !== true) box.hidden = true;
              return pick;
            }
            await type(lines[i]);
          }
          if (o.keep !== true) box.hidden = true;
          return 0;
        },
        wait: (s) => new Promise((res) => setTimeout(res, s * 1000)),
        tween(dur, step, e) { return new Promise((res) => tweens.push({ t: 0, dur, step, ease: e, done: res })); },
        move(a, x, dur = 0.8) { const x0 = a.x; return D.tween(dur, (e) => { a.x = x0 + (x - x0) * e; }, (q) => q); },
        // walk in hops (critters) or with a little step bounce (people)
        walk(a, x, dur = 1.2, hops = 4) { const x0 = a.x; return D.tween(dur, (e) => { a.x = x0 + (x - x0) * e; a.lift = Math.abs(Math.sin(e * Math.PI * hops)) * 3; }, (q) => q).then(() => { a.lift = 0; }); },
        fadeTo(a, v, dur = 0.5) { const v0 = a.alpha; return D.tween(dur, (e) => { a.alpha = v0 + (v - v0) * e; }); },
        hop(a, h = 10, dur = 0.4) { return D.tween(dur, (e) => { a.lift = Math.sin(e * Math.PI) * h; a.sx = 1 + Math.sin(e * Math.PI * 2) * 0.06; a.sy = 2 - a.sx; }).then(() => { a.lift = 0; a.sx = a.sy = 1; }); },
        puff(xf, yOff = -20, n = 14) {
          const x = W * xf, y = ground + yOff;
          for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; parts.push({ x: x + Math.cos(an) * 6, y: y + Math.sin(an) * 5, vx: Math.cos(an) * 26, vy: Math.sin(an) * 18 - 6, r: 5 + (i % 3) * 2, t: 0, life: 0.9 + (i % 4) * 0.12 }); }
          for (let i = 0; i < 18; i++) { const an = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 40; parts.push({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 10, t: 0, life: 0.7 + Math.random() * 0.5, col: ['white', 'pink', 'blush', 'lavender'][i % 4] }); }
          sfx('dissolve');
        },
        sparkle(xf, yOff = -30, n = 16, cols = ['white', 'pale', 'gold', 'pink']) {
          const x = W * xf, y = ground + yOff;
          for (let i = 0; i < n; i++) { const an = Math.random() * Math.PI * 2, sp = 18 + Math.random() * 36; parts.push({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 12, t: 0, life: 0.6 + Math.random() * 0.6, col: cols[i % cols.length] }); }
        },
        flash(v = 1) { flash = v; },
        fadeIn(sp = 1.6) { fade.to = 0; fade.sp = sp; return D.wait(1 / sp); },
        fadeOut(sp = 1.6) { fade.to = 1; fade.sp = sp; return D.wait(1 / sp); },
        hide() { paused = true; root.hidden = true; },
        show() { paused = false; root.hidden = false; last = performance.now(); },
        end() { if (dead) return; dead = true; root.remove(); },
      };
      Promise.resolve(script(D)).then((v) => { D.end(); resolve(v); }, (err) => { D.end(); console.error(err); resolve(null); });
    });
  }

  SH.story = { play, look };
})(typeof window !== 'undefined' ? window : globalThis);
