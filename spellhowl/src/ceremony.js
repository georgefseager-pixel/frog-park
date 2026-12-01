/* Ceremonies: the two big moments outside a fight, each a short full-screen scene.
 *
 *   SH.ceremony.naming({ actor, name, word, species, lines, book, reunion }) -> Promise
 *     A starry rune circle around the dazed critter; the letters of the chosen word appear one by
 *     one round the ring (a rising chime each), spiral into it, and it wakes with a pop and hearts;
 *     its new name drops in on a plate, then a card: how it takes the name, a personality line
 *     drawn from the word itself, and the book of names.
 *   SH.ceremony.levelUp({ actor, from, to, maxHpFrom, maxHpTo, heal, perks, quote }) -> Promise
 *     A warm sunburst and a pillar of light; Wren floats up, swings her wand, LEVEL UP! bounces in;
 *     then a card with MAX HP counting up, the new perks and a line from Wren.
 *
 * Both draw on their own low-resolution canvas (integer-scaled, like the battle stage) with the
 * text in a DOM card underneath. Tapping skips ahead to the card; the card's button resolves. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const HEX = (n) => P.HEX[P.IDX[n]];
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sfx = (n, a) => SH.audio && SH.audio.sfx(n, a);

  /* ---------- shared stage ---------- */
  function stage(kind) {
    const app = document.getElementById('app') || document.body;
    const root = document.createElement('div');
    root.className = 'ceremony ' + kind;
    const cv = document.createElement('canvas');
    const card = document.createElement('div');
    card.className = 'cer-card win panel';
    card.hidden = true;
    root.append(cv, card);
    app.appendChild(root);
    const r = root.getBoundingClientRect();
    const k = Math.max(2, Math.floor(Math.min(r.width / 150, r.height / 230)));
    const W = Math.ceil(r.width / k), H = Math.ceil(r.height / k);
    cv.width = W; cv.height = H;
    cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { root, cv, ctx, card, W, H, k, parts: [], cues: new Set(), t: 0, skipping: false, dead: false };
  }

  function loop(st, frame) {
    let last = performance.now();
    const tick = (now) => {
      if (st.dead) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   // the first frame can be stamped before last
      st.t += dt;
      frame(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* run fn once when time passes `at` (sounds are skipped while fast-forwarding) */
  const cue = (st, name, at, fn) => { if (!st.cues.has(name) && st.t >= at) { st.cues.add(name); fn(st.skipping); } };

  function close(st, resolve) {
    if (st.dead) return;
    sfx('select');
    st.root.classList.add('out');
    setTimeout(() => { st.dead = true; st.root.remove(); resolve(); }, 260);
  }

  /* vertical colour bands with ordered dithering between them */
  function bands(ctx, W, H, cols, y0 = 0, y1 = H) {
    const n = cols.length - 1, img = ctx.createImageData(W, y1 - y0);
    const rgb = cols.map((c) => P.RGB[P.IDX[c]]);
    for (let y = y0; y < y1; y++) {
      const f = ((y - y0) / Math.max(1, y1 - y0 - 1)) * n;
      const i = Math.min(n - 1, Math.floor(f)), frac = f - i;
      for (let x = 0; x < W; x++) {
        const c = rgb[frac * 16 > BAYER[(y & 3) * 4 + (x & 3)] ? i + 1 : i];
        const o = ((y - y0) * W + x) * 4;
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, y0);
  }

  /* ---------- particles ---------- */
  const HEART = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
  const SPARK = ['.X.', 'XXX', '.X.'];
  function puff(st, x, y, n, kinds, cols, speed = 40, up = 10) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random() * 0.8);
      st.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - up, g: 30, life: 0.9 + Math.random() * 0.8, t: 0,
        kind: kinds[i % kinds.length], col: cols[i % cols.length] });
    }
  }
  function drawParts(st, dt) {
    const { ctx } = st;
    st.parts = st.parts.filter((p) => {
      p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'petal') p.vx += Math.sin(p.t * 3 + p.y * 0.1) * 12 * dt;
      if (p.t > p.life) return false;
      if (p.t > p.life * 0.7 && Math.floor(p.t * 20) % 2) return true;   // blink out
      ctx.fillStyle = HEX(p.col);
      const pat = p.kind === 'heart' ? HEART : p.kind === 'spark' ? SPARK : null;
      if (pat) {
        const ox = Math.round(p.x - pat[0].length / 2), oy = Math.round(p.y - pat.length / 2);
        pat.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) if (row[xx] === 'X') ctx.fillRect(ox + xx, oy + yy, 1, 1); });
      } else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.kind === 'petal' ? 2 : 1, p.kind === 'petal' ? 1 : 1);
      return true;
    });
  }

  /* a sprite frame of a battle actor, its feet at (cx, footY) */
  function drawFrame(ctx, actor, key, cx, footY, sx = 1, sy = 1, alpha = 1) {
    const img = actor.img[key];
    if (!img) return;
    const bx = actor.box.cx, fy = actor.footY;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(cx), Math.round(footY));
    ctx.scale(sx, sy);
    ctx.drawImage(img, -Math.round(bx), -Math.round(fy));
    ctx.restore();
  }
  const animKey = (actor, anim, t, fps) => { const seq = actor.spr.anim[anim] || actor.spr.anim.idle; return seq[Math.floor(t * fps) % seq.length]; };

  /* typed lines in the card; tapping finishes them at once */
  function typeLines(st, els, done) {
    const texts = els.map((e) => e.dataset.text);
    let li = 0, ci = 0;
    st.typing = true;
    const iv = setInterval(() => {
      if (st.dead) return clearInterval(iv);
      if (li >= els.length) { clearInterval(iv); st.typing = false; done(); return; }
      ci++;
      els[li].textContent = texts[li].slice(0, ci);
      if (ci % 3 === 0) sfx('key', ci);
      if (ci >= texts[li].length) { li++; ci = 0; }
    }, 28);
    st.finishTyping = () => { els.forEach((e, i) => { e.textContent = texts[i]; }); li = els.length; };
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ======================================================================================
   * NAMING
   * ====================================================================================== */
  function naming(o) {
    return new Promise((resolve) => {
      const st = stage('naming');
      const { ctx, W, H } = st;
      const actor = o.actor;
      const name = String(o.name).toUpperCase();
      const n = name.length;
      const cx = Math.round(W / 2);
      const sceneH = Math.round(H * 0.68);   // the card covers the rest
      const R = Math.min(Math.floor(W * 0.44), Math.floor(sceneH * 0.34), 82);
      const cy = Math.round(sceneH * 0.46);
      const foot = Math.round(cy + Math.min(actor.box.h, R * 1.3) * 0.5);
      const big = SH.pixfont.make('M', 'letter', 16).width * n < W - 12;
      const letterImg = name.split('').map((ch) => SH.pixfont.make(ch, 'letter', n <= 9 ? 16 : 8));
      const plateImg = name.split('').map((ch) => SH.pixfont.make(ch, 'combo', big ? 16 : 8));
      const stars = Array.from({ length: Math.round(W * H / 260) }, (_, i) => ({ x: (i * 97 + 13) % W, y: (i * 61 + 7) % Math.round(sceneH * 0.95), p: (i * 0.37) % 6.28 }));
      // timeline (seconds)
      const re = !!o.reunion;
      const T = {};
      T.ring = 0.15; T.ringDone = 1.1;
      T.letters = re ? 0.9 : 1.25; T.letterGap = re ? 0 : Math.min(0.3, 2.2 / n);
      T.fuse = re ? 1.0 : T.letters + T.letterGap * n + 0.45;
      T.pop = T.fuse + (re ? 0.35 : 0.75);
      T.plate = T.pop + 0.45;
      T.card = T.plate + 0.35 + 0.09 * n;
      const angle = (i) => -Math.PI / 2 + (i / n) * Math.PI * 2;
      let popT = -1;

      const skip = () => {
        if (st.cardShown) { if (st.typing && st.finishTyping) st.finishTyping(); return; }
        if (st.t < T.card) { st.skipping = true; st.t = T.card; }
      };
      st.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); skip(); });

      loop(st, (dt) => {
        const t = st.t;
        // sky
        bands(ctx, W, H, ['night1', 'night2', 'vio0', 'vio1', 'grape'], 0, H);
        for (const s of stars) {
          const tw = Math.sin(t * 2.2 + s.p);
          if (tw > -0.3) { ctx.fillStyle = HEX(tw > 0.75 ? 'white' : 'lavender'); ctx.fillRect(s.x, s.y, 1, 1); if (tw > 0.93) { ctx.fillRect(s.x - 1, s.y, 3, 1); ctx.fillRect(s.x, s.y - 1, 1, 3); } }
        }
        // ground glow
        ctx.fillStyle = HEX('vio1');
        for (let x = -R - 6; x <= R + 6; x++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - (x / (R + 6)) ** 2)) * 7); ctx.fillRect(cx + x, foot - h + 3, 1, h * 2); }

        // rune ring: draws itself, slowly turns, flares on the pop, then rests dim
        const prog = clamp01((t - T.ring) / (T.ringDone - T.ring));
        const after = popT >= 0 ? t - popT : -1;
        const flare = after >= 0 ? Math.max(0, 1 - after * 1.4) : 0;
        const ringR = R + Math.round(flare * 6);
        const dots = Math.round(ringR * 2 * Math.PI / 2);
        for (let i = 0; i < dots * prog; i++) {
          const a = -Math.PI / 2 + (i / dots) * Math.PI * 2 + t * 0.15;
          const lit = (i + Math.floor(t * 8)) % 6 === 0;
          ctx.fillStyle = HEX(flare > 0.2 ? 'white' : lit ? 'pale' : (i % 2 ? 'lavender' : 'vio3'));
          ctx.fillRect(Math.round(cx + Math.cos(a) * ringR), Math.round(cy + Math.sin(a) * ringR), 1, 1);
        }
        const inner = ringR - 6;
        for (let i = 0; i < 24 * prog; i++) {
          const a = (i / 24) * Math.PI * 2 - t * 0.5;
          ctx.fillStyle = HEX(i % 3 ? 'vio3' : 'pale');
          const x = Math.round(cx + Math.cos(a) * inner), y = Math.round(cy + Math.sin(a) * inner);
          ctx.fillRect(x, y, 2, 1);
        }

        // the critter: dazed and dozing until it is named, then awake and bouncing
        const bob = Math.round(Math.sin(t * 2.4) * 2);
        const fade = clamp01((t - 0.35) / 0.5);
        if (after < 0) {
          drawFrame(ctx, actor, animKey(actor, 'stagger', t, 3), cx, foot + bob, 1, 1, fade * 0.92);
          if (!re && Math.floor(t * 1.3) % 2 === 0 && t > 0.5) {
            const z = SH.pixfont.make('z', 'plain', 8), zt = (t * 1.3) % 1;
            ctx.globalAlpha = 1 - zt; ctx.drawImage(z, Math.round(cx + actor.box.w * 0.35 + zt * 6), Math.round(foot - actor.box.h - 4 - zt * 12)); ctx.globalAlpha = 1;
          }
        } else {
          const sq = after < 0.5 ? Math.sin(after * Math.PI * 4) * (0.5 - after) * 0.5 : 0;
          const hop = after < 0.5 ? Math.round(-Math.sin(after / 0.5 * Math.PI) * 10) : bob;
          drawFrame(ctx, actor, animKey(actor, 'idle', t, 5), cx, foot + hop, 1 + sq, 1 - sq);
        }

        // letters round the ring, then the spiral into the critter
        if (!re) {
          for (let i = 0; i < n; i++) {
            const at = T.letters + i * T.letterGap;
            cue(st, 'L' + i, at, (sk) => { if (!sk) { sfx('chime', i); puff(st, cx + Math.cos(angle(i)) * R, cy + Math.sin(angle(i)) * R, 4, ['spark'], ['pale', 'white'], 18, 4); } });
            if (t < at || t >= T.pop) continue;
            const img = letterImg[i];
            let x = cx + Math.cos(angle(i)) * R, y = cy + Math.sin(angle(i)) * R;
            const drop = clamp01((t - at) / 0.25);
            y -= (1 - easeOut(drop)) * 10;
            if (t > T.fuse) {
              const e = easeOut(clamp01((t - T.fuse) / (T.pop - T.fuse)));
              const a = angle(i) + e * Math.PI * 1.5, r = R * (1 - e);
              x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r;
            }
            ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
          }
        }
        cue(st, 'pop', T.pop, (sk) => {
          popT = T.pop;
          if (!sk) { sfx('overload'); setTimeout(() => SH.audio && SH.audio.jingle('named'), 250); }
          else if (SH.audio) SH.audio.jingle('named');
          st.flash = 1;
          puff(st, cx, cy, 26, ['heart', 'spark', 'spark'], ['pink', 'blush', 'rose', 'pale', 'white'], 55, 18);
        });

        // the name plate: letters drop in one by one
        if (t >= T.plate) {
          const total = plateImg.reduce((a, im) => a + im.width - 3, 0) + 3;
          const py = Math.min(H - 20, foot + 14);
          // plate behind
          const pw = total + 14, px0 = Math.round(cx - pw / 2);
          const grow = easeOut(clamp01((t - T.plate) / 0.2));
          ctx.fillStyle = HEX('ink'); ctx.fillRect(px0 - 1, py - 4, Math.round(pw * grow) + 2, plateImg[0].height + 8);
          ctx.fillStyle = HEX('grape'); ctx.fillRect(px0, py - 3, Math.round(pw * grow), plateImg[0].height + 6);
          ctx.fillStyle = HEX('vio1'); ctx.fillRect(px0, py + plateImg[0].height + 1, Math.round(pw * grow), 2);
          let x = Math.round(cx - total / 2);
          plateImg.forEach((im, i) => {
            const at = T.plate + 0.1 + i * 0.09;
            cue(st, 'P' + i, at, (sk) => { if (!sk) sfx('key', i * 7); });
            if (t >= at) {
              const k = clamp01((t - at) / 0.22);
              const yy = py - Math.round((1 - easeOut(k)) * 14) + (k >= 1 ? 0 : Math.round(Math.sin(k * Math.PI) * -2));
              ctx.drawImage(im, x, yy);
            }
            x += im.width - 3;
          });
        }

        drawParts(st, dt);
        if (after >= 0 && Math.random() < dt * 6) puff(st, cx + (Math.random() - 0.5) * R * 1.6, cy + R * 0.2, 1, ['heart'], ['pink', 'blush'], 6, 14);
        if (st.flash > 0) { ctx.globalAlpha = st.flash; ctx.fillStyle = HEX('white'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; st.flash = Math.max(0, st.flash - dt * 2.5); }

        cue(st, 'card', T.card, () => {
          st.skipping = false;
          st.cardShown = true;
          const book = (o.book || []).map((b) => `<span class="${b.name ? 'named' : ''}${b.isNew ? ' new' : ''}">${b.name ? esc(b.name) : '???'}</span>`).join('');
          st.card.innerHTML = `<h2>${re ? '★ AN OLD FRIEND ★' : '★ A NEW NAME ★'}</h2>
            <div class="cer-sub">${esc(o.species)} · ${re ? 'bound again with ' + esc(String(o.word).toUpperCase()) : 'named by ' + esc(o.by || 'Wren')}</div>
            ${(o.lines || []).map((l) => `<p class="cer-line" data-text="${esc(l)}"></p>`).join('')}
            <div class="cer-book"><b>BOOK OF NAMES</b>${book}</div>
            <div class="opts"><button class="opt gold cer-go" disabled>${re ? 'HELLO AGAIN!' : 'LOVELY!'}</button></div>`;
          st.card.hidden = false;
          const go = st.card.querySelector('.cer-go');
          go.addEventListener('click', () => close(st, resolve));
          typeLines(st, [...st.card.querySelectorAll('.cer-line')], () => { go.disabled = false; });
          st.card.addEventListener('pointerdown', () => { if (st.typing && st.finishTyping) st.finishTyping(); });
        });
      });
    });
  }

  /* what the new name says about the critter: a reaction from the species, a trait from the word */
  function namingLines(def, word, rng = Math.random) {
    const N = word.toUpperCase();
    const L = SH.lexicon, i = L.idx(word);
    const inF = (f) => i >= 0 && L.fields[f] && L.fields[f].mask[i] > 0;
    const react = {
      jelly: `${N} wiggles its bunny ears. It likes its name!`,
      moss: `${N} harrumphs... then its cap goes a little pink. It likes its name.`,
      king: `${N} buzzes one slow, royal circle. Her Majesty accepts.`,
      moth: `${N}'s lantern flickers when it hears its name... then glows a little brighter.`,
      snail: `${N} peeks out of its teacup, very slowly. Then it blows a happy little bubble of tea.`,
      frog: `${N} croaks its new name back at you. Then it does a big splashy hop. It likes it!`,
    }[def.id] || `${N} tries its new name out, very quietly. It likes it.`;
    const pick = (a) => a[Math.floor(rng() * a.length)];
    let trait;
    if (['food', 'sweet', 'fruit', 'vegetable', 'drink'].some(inF)) trait = pick([`A tasty sort of name. ${N} licks its lips.`, `${N} already looks hungry.`]);
    else if (inF('dark')) trait = `${N} tries its very best to look fearsome. It is not very good at it.`;
    else if (inF('bright')) trait = `${N} glows a little brighter than before.`;
    else if (inF('feeling')) trait = `${N} seems to feel very strongly about this.`;
    else if (inF('weather')) trait = `A tiny cloud seems to follow ${N} about now.`;
    else if (['music', 'sound', 'dance'].some(inF)) trait = `${N} hums its name to itself, slightly off-key.`;
    else if (['magic', 'myth', 'space', 'gem'].some(inF)) trait = `There is a new twinkle in ${N}'s eye.`;
    else if (['creature', 'bug', 'bird', 'sealife'].some(inF)) trait = `${N} seems to think it is one now. Nobody has the heart to say.`;
    else if (inF('colour')) trait = `Is ${N} ever so slightly more ${word.toLowerCase()} than before?`;
    else if (inF('family')) trait = `${N} looks at you like family.`;
    else if (/(.)\1/.test(word)) trait = `${N} says its name twice, just to be sure.`;
    else if (word.length >= 8) trait = def.id === 'king' ? 'A grand name, fit for a queen.' : `Such a big name for such a small critter!`;
    else if (word.length <= 4) trait = `Short and sweet. ${N} likes that.`;
    else trait = pick([`${N} repeats it softly, getting used to it.`, `${N} will remember the way you said it.`]);
    return [react, trait];
  }

  /* ======================================================================================
   * LEVEL UP
   * ====================================================================================== */
  function levelUp(o) {
    return new Promise((resolve) => {
      const st = stage('levelup');
      const { ctx, W, H } = st;
      const actor = o.actor;
      const cx = Math.round(W / 2);
      const sceneH = Math.round(H * 0.68);
      const foot = Math.round(sceneH * 0.86);
      const title = 'LEVEL UP!'.split('').map((ch) => (ch === ' ' ? null : SH.pixfont.make(ch, 'combo', W > 150 ? 16 : 8)));
      const T = { rise: 0.35, cast: 1.0, title: 1.05, card: 2.1 };
      const skip = () => {
        if (st.cardShown) { if (st.typing && st.finishTyping) st.finishTyping(); return; }
        if (st.t < T.card) { st.skipping = true; st.t = T.card; }
      };
      st.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); skip(); });

      loop(st, (dt) => {
        const t = st.t;
        bands(ctx, W, H, ['orange', 'honey', 'lemon', 'butter', 'paper'], 0, H);
        // sun rays turning behind Wren
        const ry = foot - actor.box.h * 0.55;
        ctx.save(); ctx.translate(cx, ry); ctx.rotate(t * 0.25);
        ctx.fillStyle = HEX('butter'); ctx.globalAlpha = 0.55;
        for (let i = 0; i < 12; i++) {
          ctx.rotate(Math.PI / 6);
          if (i % 2) continue;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, -W * 0.18); ctx.lineTo(W, W * 0.18); ctx.closePath(); ctx.fill();
        }
        ctx.restore(); ctx.globalAlpha = 1;
        // pillar of light
        const pil = clamp01((t - T.rise) / 0.4) * (t > T.card ? 0.6 + Math.sin(t * 3) * 0.1 : 1);
        if (pil > 0) {
          const pw = Math.round(actor.box.w * 0.7);
          for (let x = -pw; x <= pw; x++) {
            const e = 1 - Math.abs(x) / pw;
            if (e * 16 * pil <= BAYER[(x & 3) * 4 + (Math.floor(t * 12) & 3)]) continue;
            ctx.fillStyle = HEX(e > 0.6 ? 'white' : 'paper');
            ctx.fillRect(cx + x, 0, 1, foot + 2);
          }
        }
        // ground shadow
        ctx.fillStyle = HEX('honey');
        ctx.fillRect(cx - Math.round(actor.box.w * 0.35), foot, Math.round(actor.box.w * 0.7), 2);
        // Wren: floats up, swings her wand, strikes a pose
        const up = Math.round(easeOut(clamp01((t - T.rise) / 0.6)) * 8 + (t > T.card ? Math.sin(t * 2) * 1.5 : 0));
        const key = t < T.cast ? animKey(actor, 'idle', t, 5) : t < T.cast + 0.35 ? animKey(actor, 'cast', t - T.cast, 8) : 'victory';
        drawFrame(ctx, actor, actor.img[key] ? key : actor.spr.anim.idle[0], cx, foot - up);
        cue(st, 'cast', T.cast, (sk) => { if (!sk) sfx('cast'); });
        cue(st, 'burst', T.cast + 0.3, () => { st.flash = 0.8; puff(st, cx, ry, 22, ['spark', 'petal', 'heart'], ['white', 'pale', 'pink', 'blush', 'gold'], 60, 20); });
        // LEVEL UP! letters bounce in
        let x = Math.round(cx - title.reduce((a, im) => a + (im ? im.width - 3 : 8), 0) / 2);
        const ty = Math.max(6, Math.round(sceneH * 0.16));
        title.forEach((im, i) => {
          const at = T.title + i * 0.06;
          if (im && t >= at) {
            const k = clamp01((t - at) / 0.3);
            const yy = ty - Math.round((1 - easeOut(k)) * 18) + Math.round(Math.sin(t * 4 + i * 0.7) * (t > T.card ? 1.5 : 0));
            ctx.drawImage(im, x, yy);
          }
          x += im ? im.width - 3 : 8;
        });
        cue(st, 'fanfare', T.title, (sk) => { if (SH.audio) { if (!sk) sfx('levelup'); setTimeout(() => SH.audio.jingle('levelup'), sk ? 0 : 200); } });
        if (t > T.rise && Math.random() < dt * 14) st.parts.push({ x: cx + (Math.random() - 0.5) * W * 0.9, y: H * 0.65, vx: 0, vy: -20 - Math.random() * 25, g: -4, life: 2.5, t: 0, kind: Math.random() < 0.5 ? 'petal' : 'spark', col: ['pink', 'blush', 'white', 'pale'][Math.floor(Math.random() * 4)] });
        drawParts(st, dt);
        if (st.flash > 0) { ctx.globalAlpha = st.flash; ctx.fillStyle = HEX('white'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; st.flash = Math.max(0, st.flash - dt * 2.5); }

        cue(st, 'card', T.card, () => {
          st.skipping = false;
          st.cardShown = true;
          const perks = (o.perks || []).map((p) => `<div class="row cer-perk"><span class="k">★ ${esc(p)}</span></div>`).join('');
          st.card.innerHTML = `<h2>${esc(o.who || 'WREN')} IS NOW Lv ${o.to}!</h2>
            <div class="row"><span class="k">Max HP</span><span class="v"><span class="cer-count" data-from="${o.maxHpFrom}" data-to="${o.maxHpTo}">${o.maxHpFrom}</span> <small>(+${o.maxHpTo - o.maxHpFrom})</small></span></div>
            ${o.heal ? `<div class="row"><span class="k">HP restored</span><span class="v">+${o.heal}</span></div>` : ''}
            ${perks}
            <p class="cer-line cer-quote" data-text="${esc((o.who || 'WREN') + ': ' + o.quote)}"></p>
            <div class="opts"><button class="opt gold cer-go" disabled>ONWARD!</button></div>`;
          st.card.hidden = false;
          const go = st.card.querySelector('.cer-go');
          go.addEventListener('click', () => close(st, resolve));
          const cnt = st.card.querySelector('.cer-count');
          const a = +cnt.dataset.from, b = +cnt.dataset.to;
          let v = a;
          const iv = setInterval(() => { if (st.dead || v >= b) { clearInterval(iv); return; } v++; cnt.textContent = v; if (v % 2 === 0) sfx('key', v); }, 45);
          typeLines(st, [...st.card.querySelectorAll('.cer-line')], () => { go.disabled = false; });
          st.card.addEventListener('pointerdown', () => { if (st.typing && st.finishTyping) st.finishTyping(); cnt.textContent = b; v = b; });
        });
      });
    });
  }

  /* what each level brings: +5 max HP always; even levels make your spellkin's themes a little stronger
   * (palPower +0.1, to 1: a theme word goes from ×1.5 up to ×2.0 by level 20), odd levels
   * (from 3) a slightly longer parry window. Returns the perk texts and applies them to the save. */
  function applyLevel(d, level) {
    const perks = [];
    if (level % 2 === 0 && (d.palPower || 0) < 1) { d.palPower = Math.round(((d.palPower || 0) + 0.1) * 10) / 10; perks.push(`Your spellkin's THEMES hit a little harder (×${Math.round((1.5 + 0.5 * d.palPower) * 100) / 100})`); }
    else if (level % 2 === 1 && level >= 3 && (d.parry || 0) < 0.5) { d.parry = Math.round(((d.parry || 0) + 0.05) * 100) / 100; perks.push('A tiny bit longer to PARRY every bite'); }
    return perks;
  }
  const QUOTES = {
    2: 'Ooh! The words feel all fizzy in my fingers.',
    3: 'Gran says a good word is like a warm scarf. I think I get it now!',
    4: 'I can hear words humming in the long grass.',
    5: 'Spelling is basically magic. Well. It IS magic.',
    6: 'Nothing can gobble a word once I have said it out loud!',
    7: 'Even the big words are starting to feel friendly.',
  };
  const quoteFor = (lv) => QUOTES[lv] || 'Every word I learn makes me a little braver.';

  SH.ceremony = { naming, namingLines, levelUp, applyLevel, quoteFor };
})(typeof window !== 'undefined' ? window : globalThis);
