'use strict';
// Menus, the HUD, level-up cards, chest, pause and results screens.

const $ = id => document.getElementById(id);

// Weapons have drawn toy icons (see TOY_ICONS); passives use emoji.
const DEBUG_PW = 46494600; // hash of the debug password (see README)
const pwHash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h; };
// A secret bunny (Rosie, George) keeps their name hidden until found, and so do the goals that would give it away.
// Frog Book pages from a secret stage stay hidden until that stage is unlocked
const bookFrogs = () => BESTIARY.filter(b => { const h = frogHome(b.id); return !h || !h.secret || Save.stageUnlocked(h.id) || Save.d.st.seen[b.id]; });
const heroName = id => CHARACTERS[id].secret && !Save.heroUnlocked(id) ? '???' : CHARACTERS[id].name;
const unlockText = c => CHARACTERS[c.char].secret && !Save.heroUnlocked(c.char) && c !== COSTUMES.find(o => o.char === c.char)
  ? `Find this secret ${CHARACTERS[c.char].frog ? 'frog' : 'bunny'} first.` : UNLOCKS[c.id][0];
const iconHTML = (d, cls = '') => d.img ? `<img class="wimg ${cls}" src="${d.img}" alt="">` : d.icon;
const btnIcon = () => `<img class="bicon" src="${Sprites.buttonIcon}" alt="buttons">`;
const wName = w => w.evo ? w.evo.name : w.def.name; // a weapon instance's name (evolved or not)
const fmtN = n => Math.floor(n).toLocaleString();

const UI = {
  selKit: 0, hudCache: {}, bannerT: null, openedAt: 0,

  init() {
    try { this.selKit = Math.max(0, COSTUMES.findIndex(c => c.id === localStorage.getItem('surv.costume'))); } catch (_) {}
    if (!Save.isUnlocked(COSTUMES[this.selKit])) this.selKit = 0;
    try { this.selStage = localStorage.getItem('surv.stage') || 'house'; } catch (_) {}
    if (!STAGES[this.selStage] || !Save.stageUnlocked(this.selStage)) this.selStage = 'house';
    this.buildChars();
    this.showBest();
    this.titleTick();
    $('startBtn').onclick = () => { if (!Save.isUnlocked(COSTUMES[this.selKit]) || !Save.stageUnlocked(this.selStage)) return; Sfx.init(); Game.start(COSTUMES[this.selKit], this.selStage); };
    $('againBtn').onclick = () => { if (!this.guard()) return; if (G.random) this.randomiser(); else Game.start(COSTUMES[this.selKit], this.selStage); };
    $('randomBtn').onclick = () => { Sfx.init(); this.randomiser(); };
    $('shopBtn').onclick = () => { Sfx.init(); this.buildShop(); this.open('shop'); };
    $('bookBtn').onclick = () => { Sfx.init(); this.bookTab = 'outfits'; this.buildBook(); this.open('book'); };
    $('playBtn').onclick = () => { Sfx.init(); Sfx.pick(); this.buildChars(); this.open('setup'); };
    $('setupBack').onclick = () => { Sfx.pick(); this.showBest(); this.open('title'); };
    $('shopBack').onclick = $('bookBack').onclick = () => { this.buildChars(); this.showBest(); this.open('title'); };
    $('refundBtn').onclick = () => { Save.refundAll(); Sfx.pick(); this.buildShop(); };
    $('rerollBtn').onclick = () => { if (this.guard()) Game.reroll(); };
    $('grumpyBtn').onclick = () => { Save.d.grumpy = !Save.d.grumpy; Save.write(); Sfx.pick(); this.showBest(); };
    $('menuBtn').onclick = () => { if (this.guard()) Game.toTitle(); };
    $('pauseBtn').onclick = () => Game.togglePause();
    $('resumeBtn').onclick = () => Game.togglePause();
    $('quitBtn').onclick = () => Game.die(false, true);
    $('chestBtn').onclick = () => { if (this.guard()) Game.closeChest(); };
    for (const b of [$('muteBtn'), $('muteBtn2')]) b.onclick = () => { Sfx.init(); Sfx.setMuted(!Sfx.muted); this.syncMute(); try { localStorage.setItem('surv.muted', Sfx.muted ? '1' : ''); } catch (_) {} };
    for (const b of [$('musicBtn'), $('musicBtn2')]) b.onclick = () => { Sfx.init(); Music.setOn(!Music.on); Music.wake(); this.syncMute(); };
    try { this.autoCookies = localStorage.getItem('surv.autoCookies') === '1'; } catch (_) {}
    $('cookieBtn').onclick = () => this.setAutoCookies(!this.autoCookies);
    $('cookieHint').onclick = () => { if (!this.guard()) return; this.setAutoCookies(true); Game.choose({ kind: 'heal' }); };
    try { Sfx.muted = !!localStorage.getItem('surv.muted'); Music.on = localStorage.getItem('surv.music') !== 'off'; } catch (_) {}
    this.syncMute();
    // the live copy looks for a newer version on launch, every 10 minutes and whenever it's brought back up
    setTimeout(() => this.checkUpdate(), 1500);
    setInterval(() => this.checkUpdate(), 10 * 60e3);
    setTimeout(() => { this.secretCode(); this.frogWorld(); this.news(); }, 900); // players who'd already earned these before they existed
  },
  // Ignore taps right after a screen pops up mid-fight, so a thumb that was steering doesn't pick by accident.
  guard() { return performance.now() - this.openedAt > 350; },
  open(id) {
    for (const s of ['title', 'setup', 'levelup', 'chest', 'pause', 'over', 'shop', 'book']) $(s).classList.toggle('hidden', s !== id);
    $('scene').classList.toggle('hidden', !['title', 'setup', 'shop', 'book'].includes(id)); // the menus get the moving picture behind them
    this.openedAt = performance.now();
    $('spot').classList.toggle('under', !!id); // Frog Book pop-ups only show over the fight itself
    if (id && id !== 'levelup' && id !== 'chest' && id !== 'pause') { this.spotQ = []; } // run over: the results screen lists them
  },
  closeAll() { this.open(null); },
  syncMute() {
    $('muteBtn').textContent = Sfx.muted ? '🔇' : '🔊';
    $('muteBtn2').textContent = 'Sound: ' + (Sfx.muted ? 'off' : 'on');
    $('musicBtn').classList.toggle('off', !Music.on || Sfx.muted);
    $('musicBtn2').textContent = 'Music: ' + (Music.on ? 'on' : 'off');
    $('cookieBtn').textContent = '🍪 Auto cookies: ' + (this.autoCookies ? 'on' : 'off');
  },

  // An outfit's standing sprite on a small canvas; locked outfits are a dark silhouette.
  costumeCanvas(c, size = 64) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    cv.style.width = cv.style.height = size + 'px';
    const look = Sprites.costumes && Sprites.costumes[c.id];
    if (look) {
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(look.img, 10, 6, 64, 64, 0, 0, 64, 64);
      if (!Save.isUnlocked(c)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#10160e'; g.fillRect(0, 0, 64, 64); }
    }
    return cv;
  },
  // A frog's first walking frame, trimmed and fitted to a square; unspotted frogs are a silhouette.
  frogCanvas(id, size = 64, dark = false) {
    const cv = document.createElement('canvas'), S = cv.width = cv.height = 96;
    cv.style.width = cv.style.height = size + 'px';
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const A = Sprites.enemyArt && Sprites.enemyArt[id], a = ENEMIES[id].art;
    let img, sx = 0, sy = 0, sw, sh;
    if (A) {
      img = A.img; sw = sh = a.cell;
      const b = this.frogBox(id, A.img, a.cell);
      if (b) [sx, sy, sw, sh] = b;
    } else { img = Sprites.enemy[id]; sw = img.width; sh = img.height; }
    const k = Math.min(S / sw, S / sh) * 0.92, w = sw * k, h = sh * k;
    g.drawImage(img, sx, sy, sw, sh, (S - w) / 2, S - h - 2, w, h);
    if (dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#10160e'; g.fillRect(0, 0, S, S); }
    return cv;
  },
  // Bounding box of the visible pixels in a frog's first frame (cached). Fails quietly where the canvas can't be read.
  frogBox(id, img, cell) {
    this.boxes = this.boxes || {};
    if (id in this.boxes) return this.boxes[id];
    let box = null;
    try {
      const c = document.createElement('canvas'); c.width = c.height = cell;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, cell, cell, 0, 0, cell, cell);
      const px = g.getImageData(0, 0, cell, cell).data;
      let x0 = cell, y0 = cell, x1 = -1, y1 = -1;
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) if (px[(y * cell + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 >= 0) box = [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
    } catch (_) {}
    return (this.boxes[id] = box);
  },
  // In-run pop-up when a frog joins the Frog Book. Several at once queue up.
  spotted(id, btns) {
    (this.spotQ = this.spotQ || []).push([id, btns]);
    if (!this.spotBusy) this.nextSpot();
  },
  nextSpot() {
    const el = $('spot'), item = this.spotQ.shift();
    if (!item) { this.spotBusy = false; return; }
    this.spotBusy = true;
    const [id, btns] = item;
    el.innerHTML = ''; el.appendChild(this.frogCanvas(id, 44));
    el.insertAdjacentHTML('beforeend', `<div><small>📖 New in the Frog Book!</small><b>${ENEMIES[id].name}</b></div><span class="plus">+${btns} ${btnIcon()}</span>`);
    el.classList.add('show'); Sfx.coin();
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => this.nextSpot(), 350); }, 2600);
  },
  // ---------- Each outfit's record: which stages and final bosses it has beaten, normal and Grumpy (Save.record) ----------
  // The little badges on an outfit's tile: one for each full set it has done (RECORD_BADGES).
  badgeHTML(c) {
    const got = Save.badges(c.id);
    return got.length ? `<span class="badges">${got.map(b => `<i class="bd${b.grumpy ? ' g' : ''}" title="${b.name}">${b.icon}</i>`).join('')}</span>` : '';
  },
  fillRecord(root) {
    for (const el of root.querySelectorAll('.rc[data-boss]')) if (!el.firstChild) el.appendChild(this.frogCanvas(el.dataset.boss, 28, !!el.dataset.dark));
  },
  recordHTML(c) {
    const r = Save.record(c.id), st = Save.d.st, ids = Object.keys(STAGES);
    const cls = (n, g) => g ? ' g' : n ? ' n' : ''; // beaten in Grumpy Mode (gold and red), beaten (gold), not yet (faded)
    const stages = ids.map(id => {
      const S = STAGES[id], hidden = S.secret && !Save.stageUnlocked(id);
      return `<span class="rc${cls(r.s[id], r.gs[id])}" title="${hidden ? '???' : S.name}">${hidden ? '❓' : S.icon}</span>`;
    }).join('');
    const bosses = FINAL_BOSSES.map(b => {
      // the portrait goes in afterwards (fillRecord): a silhouette until this outfit has beaten it
      return `<span class="rc boss${cls(r.b[b], r.gb[b])}" title="${st.seen[b] ? ENEMIES[b].name : '???'}" data-boss="${b}" data-dark="${r.b[b] ? '' : 1}"></span>`;
    }).join('');
    const n = (k, list) => list.filter(x => r[k][x]).length;
    const got = Save.badges(c.id);
    const badges = RECORD_BADGES.map(b => `<span class="rb${got.includes(b) ? ' on' : ''}${b.grumpy ? ' g' : ''}"><i>${b.icon}</i>${b.name.replace('Beat every ', 'Every ')}</span>`).join('');
    return `<div class="record"><div class="rhead">Record</div>` +
      `<div class="rrow"><span class="rl">Stages beaten <small>${n('s', ids)}/${ids.length} · 😤 ${n('gs', ids)}/${ids.length}</small></span><div class="rcs">${stages}</div></div>` +
      `<div class="rrow"><span class="rl">Final bosses beaten <small>${n('b', FINAL_BOSSES)}/${FINAL_BOSSES.length} · 😤 ${n('gb', FINAL_BOSSES)}/${FINAL_BOSSES.length}</small></span><div class="rcs">${bosses}</div></div>` +
      `<div class="rbadges">${badges}</div>` +
      `<p class="rkey"><span class="rc n"></span> beaten <span class="rc g"></span> beaten in 😤 Grumpy Mode</p></div>`;
  },

  // Picker: a tab per hero, a tile per outfit of that hero, then the chosen outfit's details.
  buildChars() {
    const box = $('chars'); if (!box) return;
    const cur = COSTUMES[this.selKit], hero = CHARACTERS[cur.char], open = Save.isUnlocked(cur);
    $('pickTitle').textContent = Save.heroUnlocked(FROG_HERO) ? 'Pick your hero' : 'Pick your bunny'; // not all bunnies any more
    const tabs = $('heroes'); tabs.innerHTML = '';
    for (const id in CHARACTERS) {
      const mine = COSTUMES.map((c, i) => [c, i]).filter(([c]) => c.char === id);
      if (!mine.length) continue;
      const b = document.createElement('button');
      b.className = 'hero' + (id === cur.char ? ' sel' : '') + (Save.heroUnlocked(id) ? '' : ' locked');
      b.textContent = Save.heroUnlocked(id) ? CHARACTERS[id].tab || CHARACTERS[id].name : '🔒 ' + heroName(id);
      b.onclick = () => { if (id !== cur.char) this.pick((mine.find(([c]) => Save.isUnlocked(c)) || mine[0])[1]); };
      tabs.appendChild(b);
    }
    box.innerHTML = '';
    COSTUMES.forEach((c, i) => {
      if (c.char !== cur.char) return;
      const b = document.createElement('button'), ok = Save.isUnlocked(c);
      b.className = 'char' + (i === this.selKit ? ' sel' : '') + (ok ? '' : ' locked');
      b.appendChild(this.costumeCanvas(c, 56));
      const n = document.createElement('b'); n.textContent = ok ? c.short : '🔒'; b.appendChild(n);
      if (ok) b.insertAdjacentHTML('beforeend', this.badgeHTML(c));
      b.onclick = () => this.pick(i);
      box.appendChild(b);
    });
    const w = WEAPONS[cur.weapon];
    $('charInfo').innerHTML = open
      ? `<b>${cur.name}</b><span>${cur.look}</span>` +
        `<div class="kw"><div class="kicon">${iconHTML(w)}</div><div>Starts with <b>${w.name}</b><span>${cur.perk}</span></div></div>` +
        `<p class="heroNote"><b>${hero.name}:</b> ${hero.blurb}</p>` + this.recordHTML(cur)
      : `<b>🔒 ${Save.heroUnlocked(cur.char) ? cur.name : hero.secret ? (hero.frog ? 'A secret... frog?' : 'A secret bunny') : hero.name}</b><span class="how">To unlock: ${unlockText(cur)}</span>` +
        `<p class="heroNote">${hero.secret && !Save.heroUnlocked(cur.char) ? (hero.frog ? 'Somebody very important, with a whole toy box of his own. Only a hero of Christmas Eve will find him.' : 'A rare bunny with a toy all of their own. Only the most dedicated players will find them.') : 'Earn outfits by playing. The Sticker Book shows them all.'}</p>`;
    this.fillRecord($('charInfo'));
    this.buildStages();
    const st = $('startBtn'), go = open && Save.stageUnlocked(this.selStage);
    st.disabled = !go; st.textContent = go ? 'Start' : 'Locked';
    this.drawPortrait();
  },
  // Where to play: a card per stage with a little picture of it, then the chosen stage's details (or how to unlock it).
  buildStages() {
    const box = $('stages'); if (!box) return;
    box.innerHTML = '';
    let ready = true;
    const ids = Object.keys(STAGES).filter(id => !STAGES[id].secret || Save.stageUnlocked(id)); // secret stages stay hidden until unlocked
    for (const id of ids) {
      const S = STAGES[id], ok = Save.stageUnlocked(id), b = document.createElement('button');
      const wide = ids.length % 3 === 1 && id === ids[ids.length - 1]; // a lone card on the last row stretches across
      b.className = 'stage' + (id === this.selStage ? ' sel' : '') + (ok ? '' : ' locked') + (wide ? ' wide' : '');
      const cv = document.createElement('canvas');
      if (!this.drawThumb(cv, S, ok, wide)) ready = false;
      b.appendChild(cv);
      b.insertAdjacentHTML('beforeend', `<i>${ok ? '' : '🔒'}</i><b>${S.name.replace(/^The /, '')}</b>`);
      b.onclick = () => { this.selStage = id; try { localStorage.setItem('surv.stage', id); } catch (_) {} Sfx.pick(); this.buildChars(); };
      box.appendChild(b);
    }
    this.thumbsReady = ready; // furniture pictures still loading: titleTick draws them again shortly
    const S = STAGES[this.selStage], best = Save.d.st.bestStage[S.id] || 0;
    $('stageInfo').innerHTML = Save.stageUnlocked(S.id)
      ? `<b>${S.icon} ${S.name}</b> <span>${S.blurb}${best ? ` Best: ${fmtTime(best)}.` : ''}</span>`
      : `<b>🔒 ${S.name}</b> <span class="how">To unlock: ${S.unlock[0]}</span>`;
  },
  // A stage card's picture: its floor with its signature piece of furniture. Returns false if the furniture hasn't loaded yet.
  drawThumb(cv, S, ok, wide) {
    const W = cv.width = wide ? 320 : 100, H = cv.height = 60, g = cv.getContext('2d'), tile = World.floors[S.floor] && World.floors[S.floor][0];
    g.imageSmoothingEnabled = false;
    if (tile) for (let x = 0; x < W; x += 100) g.drawImage(tile, 0, 0, 512, 307, x, 0, 100, H);
    let loaded = true;
    const spots = wide ? [[0.2, 0], [0.5, 1], [0.8, 2]] : [[0.62, 0]]; // a wide card shows three pieces of furniture
    for (const [fx, n] of spots) {
      const p = S.props[n % S.props.length], img = World.images && World.images[p.id];
      if (!(img && img.complete && img.naturalWidth)) { loaded = false; continue; }
      const k = Math.min(52 / img.naturalHeight, 70 / img.naturalWidth), w = img.naturalWidth * k, h = img.naturalHeight * k;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(W * fx, H - 8, w * 0.42, 5, 0, 0, TAU); g.fill();
      g.drawImage(img, W * fx - w / 2, H - 4 - h, w, h);
    }
    if (!ok) { g.fillStyle = 'rgba(8,12,7,.7)'; g.fillRect(0, 0, W, H); }
    return loaded;
  },
  pick(i) {
    this.selKit = i;
    try { localStorage.setItem('surv.costume', COSTUMES[i].id); } catch (_) {}
    Sfx.pick(); this.buildChars();
  },
  // Get Ready picture: the chosen bunny standing on the chosen stage's floor, with two of that stage's frogs creeping in.
  drawPortrait(t = 0) {
    const cv = $('portrait'), kit = COSTUMES[this.selKit], look = Sprites.costumes && Sprites.costumes[kit.id];
    if (!cv) return;
    const g = cv.getContext('2d'), c = RAE.cell, W = 336, H = 168, feet = 146, S = STAGES[this.selStage] || STAGES.house;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 18); g.clip();
    const tile = World.floors[S.floor] && World.floors[S.floor][0], ts = 420, off = (t * 14) % ts; // the floor slides slowly by
    if (tile) for (let x = -off; x < W; x += ts) for (let y = -60; y < H; y += ts) g.drawImage(tile, x, y, ts + 0.5, ts + 0.5);
    const vg = g.createRadialGradient(W / 2, H * 0.62, 30, W / 2, H * 0.62, W * 0.62); // a soft spotlight on the bunny
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    const [f1, f2] = S.poster || ['tiggle', 'fig'];
    this.frogAt(g, f1, 56, feet, 1.5, false, t, 0, !this.frogKnown(f1, S), Math.abs(Math.sin(t * 3.2)) * 7, 0);
    this.frogAt(g, f2, 282, feet, 1.25, true, t, 1.3, !this.frogKnown(f2, S), Math.abs(Math.sin(t * 3.2 + 1.3)) * 5, 0);
    if (look) {
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(W / 2, feet, 34, 9, 0, 0, TAU); g.fill();
      const k = 2 * CHARACTERS[kit.char].scale / 0.8; // Willow is drawn smaller than Rae
      if (Save.isUnlocked(kit)) g.drawImage(look.img, 0, 0, c, c, W / 2 - c * k / 2, feet - 71 * k, c * k, c * k);
      else { // a mystery silhouette with a question mark
        g.drawImage(this.darkOf('kit:' + kit.id, look.img), 0, 0, c, c, W / 2 - c * k / 2, feet - 71 * k, c * k, c * k);
        g.fillStyle = '#ffd166'; g.font = 'bold 34px system-ui'; g.textAlign = 'center'; g.fillText('?', W / 2, feet - 52 * k / 2);
      }
    }
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 18); g.stroke();
    g.font = 'bold 15px system-ui'; g.textAlign = 'left'; // where you're off to, top left
    const label = `${S.icon} ${S.name}`, lw = g.measureText(label).width + 20;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(10, 10, lw, 26, 13); g.fill();
    g.fillStyle = Save.stageUnlocked(S.id) ? '#ffd166' : 'rgba(255,255,255,.6)'; g.fillText(label, 20, 28);
  },
  // Frogs you haven't met yet show up as dark shapes, except each stage's very first frog.
  frogKnown(id, S) { return Save.d.unlockAll || !!Save.d.st.seen[id] || (S && id in S.types[0]); },
  // A dark silhouette copy of a sprite sheet (cached by key).
  darkOf(key, img) {
    this.darks = this.darks || {};
    let d = this.darks[key];
    if (!d && img && img.width) {
      d = document.createElement('canvas'); d.width = img.width; d.height = img.height;
      const g = d.getContext('2d'); g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#0d130b'; g.fillRect(0, 0, d.width, d.height);
      this.darks[key] = d;
    }
    return d || img;
  },
  // One frog, walking, with its feet at (x, feet). k = pixels per world unit.
  frogAt(g, id, x, feet, k, left, t, phase, dark, hop = null, shadow = 0.25) {
    const art = Sprites.enemyArt || {}, A = art[id], d = ENEMIES[id]; if (!A || !d) return;
    const a = d.art, c = a.cell, s = c * a.scale * k;
    let col = 0;
    if (a.frames) { const n = Math.floor(t * a.fps + phase * 3) % (2 * a.frames - 2); col = 1 + (n < a.frames ? n : 2 * a.frames - 2 - n); }
    if (left) col = a.cols - 1 - col;
    let sheet = left ? A.flip : A.img;
    if (dark) sheet = this.darkOf(id + (left ? ':l' : ':r'), sheet);
    const lift = hop !== null ? hop : (d.float ? (14 + Math.sin(t * 4 + phase) * 4) * k : a.hop ? Math.abs(Math.sin(t * 7 + phase)) * 6 * k : 0);
    if (shadow) { g.fillStyle = `rgba(0,0,0,${shadow})`; g.beginPath(); g.ellipse(x, feet, d.r * k * (d.float ? 0.7 : 1), d.r * 0.32 * k, 0, 0, TAU); g.fill(); }
    const footY = d.float ? c * 0.75 : a.footY;
    g.drawImage(sheet, col * c, 0, c, c, x - s / 2, feet - footY * a.scale * k - lift, s, s);
  },

  // ---------- the moving picture behind the menus ----------
  // The chosen stage drifts by, furniture and all, while a chase runs across the middle of the home screen:
  // frogs after the bunny, and now and then the bunny after the frogs.
  drawScene(t) {
    const cv = $('scene'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'), S = STAGES[this.selStage] || STAGES.house, tiles = World.floors[S.floor];
    const base = clamp(Math.min(W, H) / 460, 0.7, 2.4), K = base * 0.95; // pixels per world unit
    const camX = Math.sin(t * 0.04) * 260, camY = -t * 18, hw = W / 2 / K, hh = H / 2 / K;
    g.setTransform(dpr * K, 0, 0, dpr * K, dpr * (W / 2 - camX * K), dpr * (H / 2 - camY * K));
    g.imageSmoothingEnabled = false;
    if (tiles) {
      const x0 = Math.floor((camX - hw) / TILE), x1 = Math.floor((camX + hw) / TILE), y0 = Math.floor((camY - hh) / TILE), y1 = Math.floor((camY + hh) / TILE);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        const h = Math.abs((tx * 73856093) ^ (ty * 19349663)) % 7;
        g.drawImage(tiles[h < 4 ? 0 : h < 6 ? 1 : 2], tx * TILE, ty * TILE, TILE + 0.5, TILE + 0.5);
      }
    }
    // just the floor and its flat rugs: no furniture, since the chase runs straight across the scene
    const SC = 460, m = 300, dec = World.decor[S.floor === 'grass' ? 'grass' : S.id] || [];
    for (let cy = Math.floor((camY - hh - m) / SC); cy <= Math.floor((camY + hh + m) / SC); cy++)
      for (let cx = Math.floor((camX - hw - m) / SC); cx <= Math.floor((camX + hw + m) / SC); cx++) {
        const rnd = World.chunkRnd(cx, cy, 977 + S.id.charCodeAt(0));
        if (dec.length && rnd() < 0.5) { const im = dec[Math.floor(rnd() * dec.length)]; g.drawImage(im, cx * SC + rnd() * SC - im.size / 2, cy * SC + rnd() * SC - im.size * im.ratio / 2, im.size, im.size * im.ratio); }
      }
    // shade the top and bottom so the logo and buttons stand out
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let gr = g.createLinearGradient(0, 0, 0, H * 0.4);
    gr.addColorStop(0, 'rgba(10,14,9,.88)'); gr.addColorStop(1, 'rgba(10,14,9,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.4);
    gr = g.createLinearGradient(0, H * 0.55, 0, H);
    gr.addColorStop(0, 'rgba(10,14,9,0)'); gr.addColorStop(1, 'rgba(10,14,9,.92)');
    g.fillStyle = gr; g.fillRect(0, H * 0.55, W, H * 0.45);
    if (!$('title').classList.contains('hidden')) this.drawParade(g, t, W, H, base * 1.7, S); // the chase is drawn closer up than the floor
  },
  // Who's in the chase this time round: a few of the stage's frogs, sometimes with its elite or a boss bringing up the rear.
  paradeCast(S, n) {
    const key = S.id + n;
    if (this.cast && this.cast.key === key) return this.cast.list;
    let seed = (n * 7919 + S.id.length * 101) % 2147483646 + 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    rnd(); rnd();
    const roster = [...new Set(S.types.flatMap(o => Object.keys(o)))];
    const list = [];
    const k = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < k; i++) list.push(roster[Math.floor(rnd() * Math.min(roster.length, 3 + n))]);
    if (n % 5 === 4) list.push(S.bosses[Math.floor(n / 5) % S.bosses.length]);
    else if (n % 3 === 2) list.push(S.elite);
    this.cast = { key, list };
    return list;
  },
  drawParade(g, t, W, H, k, S) {
    const spot = $('paradeSpot').getBoundingClientRect();
    const feet = spot.height > 40 ? spot.top + spot.height * 0.66 : H * 0.55;
    const T = 16, n = Math.floor(t / T), u = (t % T) / T, dir = n % 2 ? -1 : 1, turned = n % 4 === 3; // every fourth run, the bunny does the chasing
    const kit = Save.isUnlocked(COSTUMES[this.selKit]) ? COSTUMES[this.selKit]
      : COSTUMES.find(c => c.char === COSTUMES[this.selKit].char && Save.isUnlocked(c)) || COSTUMES[0];
    const hero = CHARACTERS[kit.char], frogs = this.paradeCast(S, n);
    // line everyone up nose to tail, then slide the whole line across the screen
    const actors = [{ bunny: true, w: 46 * hero.scale / 0.8 * k }].concat(frogs.map(id => ({ id, w: ENEMIES[id].r * 2.3 * k })));
    if (turned) actors.push(actors.shift()); // the tables turn: frogs in front, fleeing, and the bunny after them
    let off = 0;
    actors.forEach((a, i) => { if (i) off += actors[i - 1].w / 2 + a.w / 2 + 12 * k; a.off = off; });
    const L = off + 120, lead = dir > 0 ? -60 + u * (W + L) : W + 60 - u * (W + L);
    const left = dir < 0;
    actors.forEach((a, i) => { a.x = lead - dir * a.off + Math.sin(t * 1.7 + i * 1.9) * 6 * k; a.y = feet + Math.sin(t * 1.1 + i * 2.3) * 5 * k; });
    actors.slice().sort((p, q) => p.y - q.y).forEach(a => {
      if (a.bunny) this.bunnyAt(g, kit, a.x, a.y, k, left, t);
      else this.frogAt(g, a.id, a.x, a.y, k, left, t, a.off * 0.01, !this.frogKnown(a.id, S));
    });
    const b = actors.find(a => a.bunny), yt = u * T - T * 0.42; // she shouts once per run, mid-screen
    if (b && yt > 0 && yt < 2) this.paradeYell(g, hero.yells[n % hero.yells.length], b.x, b.y - 62 * hero.scale / 0.8 * k, yt, k);
  },
  bunnyAt(g, kit, x, feet, k, left, t) {
    const look = Sprites.costumes && Sprites.costumes[kit.id], hero = CHARACTERS[kit.char]; if (!look) return;
    const c = RAE.cell, s = c * hero.scale * k, k0 = hero.scale / 0.8;
    const col = 1 + Math.floor(t * RAE.walkFps * 1.3) % RAE.walkFrames, row = left ? 6 : 2;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, feet, 15 * k0 * k, 5 * k0 * k, 0, 0, TAU); g.fill();
    g.drawImage(look.img, col * c, row * c, c, c, x - s / 2, feet - 71 * hero.scale * k, s, s);
  },
  // Her shout, popping in letter by letter like it does in a run.
  paradeYell(g, text, cx, baseY, t, k) {
    const L = Sprites.yells && Sprites.yells[text]; if (!L) return;
    const span = L.reduce((n, c) => n + (c ? c.width - 0.6 : 3), 0);
    const px = Math.min(3 * k, (innerWidth - 30) / span), gap = -0.6 * px, step = Math.min(0.07, 0.6 / L.length);
    let x = Math.max(15, Math.min(innerWidth - 15 - span * px, cx - span * px / 2));
    const fade = Math.min(1, (2 - t) / 0.35), y = baseY - t * 10 * k;
    L.forEach((c, i) => {
      if (!c) { x += 3 * px; return; }
      const lt = t - i * step, w = c.width * px, h = c.height * px;
      if (lt > 0) {
        const pop = lt < 0.1 ? lt / 0.1 * 1.35 : lt < 0.22 ? 1.35 - (lt - 0.1) / 0.12 * 0.35 : 1, sh = t < 0.6 ? (1 - t / 0.6) * 1.6 : 0;
        g.save(); g.globalAlpha = fade;
        g.translate(x + w / 2 + Math.sin(t * 55 + i * 2) * sh, y + Math.cos(t * 47 + i * 3) * sh);
        g.rotate((i % 2 ? 1 : -1) * 0.08); g.scale(pop, pop);
        g.drawImage(c, -w / 2, -h, w, h); g.restore();
      }
      x += w + gap;
    });
  },
  // The logo: RAE RABBIT sits still; FROGPOCALYPSE wobbles in a slow wave. Redrawn every frame on the title screen.
  drawLogo(t) {
    const put = (id, letters, scale, wave) => {
      const cv = $(id); if (!cv || !letters) return;
      const gap = -1, h = Math.max(...letters.map(l => l ? l.height : 0)) + 2;
      const w = letters.reduce((n, l) => n + (l ? l.width + gap : 3), 0) - gap;
      if (cv.width !== w) { cv.width = w; cv.height = h; cv.style.width = w * scale + 'px'; }
      const g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
      let x = 0;
      letters.forEach((l, i) => {
        if (!l) { x += 3; return; }
        const bob = wave ? Math.round(Math.sin(t * 3 - i * 0.55) + 1) : 1;
        g.drawImage(l, x, 2 - bob); x += l.width + gap;
      });
    };
    put('logo1', Sprites.logo1, 5, false);
    put('logo2', Sprites.logo2, 4, true);
  },
  titleTick() {
    const t = performance.now() / 1000;
    if (!$('scene').classList.contains('hidden')) this.drawScene(t);
    if (!$('title').classList.contains('hidden')) this.drawLogo(t);
    if (!$('setup').classList.contains('hidden')) {
      this.drawPortrait(t);
      if (!this.thumbsReady && t - (this.thumbT || 0) > 0.5) { this.thumbT = t; this.buildStages(); } // furniture pictures arriving
    }
    requestAnimationFrame(() => this.titleTick());
  },
  // Home screen: wallet, and how far you've got (outfits, Frog Book, stages, best time). Get Ready: wallet and Grumpy Mode.
  showBest() {
    const st = Save.d.st, wallet = `${btnIcon()} ${fmtN(Save.d.buttons)}`;
    $('homeWallet').innerHTML = $('setupWallet').innerHTML = wallet;
    const chip = (icon, have, of, label) => `<span class="chip${have >= of ? ' full' : ''}" title="${label}">${icon} ${have}<small>/${of}</small></span>`;
    const ids = Object.keys(STAGES).filter(id => !STAGES[id].secret || Save.stageUnlocked(id)), best = Math.max(0, ...ids.map(id => st.bestStage[id] || 0));
    const book = bookFrogs();
    $('best').innerHTML =
      chip('👗', COSTUMES.filter(c => Save.isUnlocked(c)).length, COSTUMES.length, 'Outfits') +
      chip('🐸', book.filter(b => st.seen[b.id]).length, book.length, 'Frog Book') +
      chip('🗺️', ids.filter(id => Save.stageUnlocked(id)).length, ids.length, 'Stages') +
      (Save.d.tokens ? `<span class="chip" title="Random Tokens">🎲 ${fmtN(Save.d.tokens)}</span>` : '') +
      (best ? `<span class="chip" title="Best time">⏱️ ${fmtTime(best)}</span>` : '');
    const gb = $('grumpyBtn'), canGrumpy = st.winsAny > 0; // Grumpy Mode opens up once you've survived 15 minutes
    gb.classList.toggle('hidden', !canGrumpy);
    gb.classList.toggle('on', canGrumpy && Save.d.grumpy);
    gb.innerHTML = `😤 Grumpy Mode: <b>${Save.d.grumpy ? 'ON' : 'off'}</b> <small>(tougher frogs, ×1.5 buttons)</small>`;
  },

  hud() {
    const c = this.hudCache, p = G.player;
    const xpPct = Math.min(100, G.xp / G.xpNext * 100).toFixed(1);
    if (c.xp !== xpPct) { $('xpfill').style.width = xpPct + '%'; c.xp = xpPct; }
    if (c.lvl !== G.level) { $('lvl').textContent = 'LV ' + G.level; c.lvl = G.level; }
    const tm = fmtTime(G.time);
    if (c.tm !== tm) { $('timer').textContent = tm; c.tm = tm; }
    if (c.k !== G.kills) { $('kills').textContent = '☠ ' + G.kills; c.k = G.kills; }
    const bn = Math.floor(G.run.buttons);
    if (c.bn !== bn) { $('btns').innerHTML = btnIcon() + ' ' + bn; c.bn = bn; }
    const inv = G.weapons.map(w => w.id + w.level + (w.evo ? 'e' : '')).join() + '|' + G.passives.map(q => q.id + q.level).join();
    if (c.inv !== inv) {
      c.inv = inv;
      $('wslots').innerHTML = G.weapons.map(w => `<div class="slot${w.evo ? ' evo' : ''}">${iconHTML(w.def)}<i>${w.evo ? '★' : w.level >= w.def.max ? 'MAX' : w.level}</i></div>`).join('');
      $('pslots').innerHTML = G.passives.map(q => `<div class="slot passive">${q.def.icon}<i>${q.level}</i></div>`).join('');
    }
  },

  cardHTML(ch) {
    let icon, name, tag, desc, cls = ch.kind;
    if (ch.kind === 'weapon') {
      const d = WEAPONS[ch.id]; icon = iconHTML(d); name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = ch.level === 1 ? d.desc : describeLevel(d.levels[ch.level - 2]);
      const e = EVOS[ch.id];
      if (e) { const q = passiveDef(e.with, G.kit.char); desc += `<i class="pair">Max it + ${q.icon} ${q.name} → evolves</i>`; }
    } else if (ch.kind === 'evo') {
      const e = EVOS[ch.id]; icon = iconHTML(WEAPONS[ch.id]); name = e.name; cls = 'evo';
      tag = '<span class="tag evo">EVOLVED!</span>'; desc = e.desc;
    } else if (ch.kind === 'passive') {
      const d = passiveDef(ch.id, G.kit.char); icon = d.icon; name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = d.desc;
      const partner = G.weapons.find(w => !w.evo && EVOS[w.id] && EVOS[w.id].with === ch.id);
      if (partner) desc += `<i class="pair">Partner for ${partner.def.name}: max it to evolve</i>`;
    } else if (ch.kind === 'heal') { icon = '🍪'; name = 'Cookie'; tag = ''; desc = 'Restore 40 health.'; }
    return `<div class="ic${cls === 'evo' ? ' evo' : ''}">${icon}</div><div><b>${name}</b>${tag}<p>${desc}</p></div>`;
  },
  // Auto cookies: when a level-up or chest only has Cookies, eat them without pausing (just a little pop-up)
  setAutoCookies(on) {
    this.autoCookies = on; Sfx.pick(); this.syncMute();
    try { localStorage.setItem('surv.autoCookies', on ? '1' : ''); } catch (_) {}
  },
  cookie(html) {
    const t = $('cookieToast'); t.innerHTML = html;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); // restart the pop if one is already up
    Sfx.pick();
    clearTimeout(this.cookieT); this.cookieT = setTimeout(() => t.classList.remove('show'), 1800);
  },
  showLevelUp(choices) {
    const box = $('cards'); box.innerHTML = '';
    for (const ch of choices) {
      const b = document.createElement('button');
      b.className = 'card ' + ch.kind;
      b.innerHTML = this.cardHTML(ch);
      b.onclick = () => { if (this.guard()) Game.choose(ch); };
      box.appendChild(b);
    }
    const rb = $('rerollBtn');
    rb.classList.toggle('hidden', !(G.rerolls > 0));
    rb.textContent = `🎲 Shake the box (${G.rerolls} left)`;
    $('cookieHint').classList.toggle('hidden', !choices.every(c => c.kind === 'heal')); // nothing left but cookies: offer to skip these screens
    this.open('levelup'); Music.duck('soft');
  },
  showChest(items, buttons) {
    $('chestItems').innerHTML = items.map(ch => `<div class="card ${ch.kind}">${this.cardHTML(ch)}</div>`).join('');
    $('chestBtns').innerHTML = buttons ? `+${buttons} ${btnIcon()} shiny buttons` : '';
    this.open('chest'); Music.duck('soft');
  },
  invHTML(withDmg) {
    const rows = G.weapons.map(w => `<div><span>${iconHTML(w.def, 'inl')} ${wName(w)} <small>${w.evo ? '★' : 'LV ' + w.level}</small></span><span>${withDmg ? Math.round(w.dmgDone).toLocaleString() + ' dmg' : ''}</span></div>`);
    return rows.concat(G.passives.map(q => `<div><span>${q.def.icon} ${q.def.name} <small>LV ${q.level}</small></span><span></span></div>`)).join('');
  },
  showPause() { $('pauseInv').innerHTML = this.invHTML(true); this.open('pause'); },
  showOver(win, best, buttons = 0, bonus = 0, fresh = []) {
    $('overTitle').textContent = win ? 'You survived!' : 'You died';
    $('overStats').innerHTML = `${G.stage.icon} ${G.stage.name} · Survived <b>${fmtTime(G.time)}</b> · Level <b>${G.level}</b> · <b>${G.kills}</b> kills` +
      (G.grumpy ? ' · 😤 Grumpy' : '') + (best ? '<br><b>New best!</b>' : '');
    $('againBtn').textContent = G.random ? '🎲 Play again' : 'Play again';
    $('overEarn').innerHTML = `+${buttons} ${btnIcon()} shiny buttons` + (bonus ? ` <small>(incl. ${bonus} for surviving)</small>` : '') +
      (G.run.tokens ? `<br><b class="token">+${G.run.tokens} 🎲 Random Token</b> <small>(you have ${fmtN(Save.d.tokens)})</small>` : '') +
      `<br><small>You have ${fmtN(Save.d.buttons)} to spend in the Sewing Box</small>`;
    const ub = $('overUnlocks'); ub.innerHTML = '';
    // a whole new bunny (no outfit of theirs was earned before this run, whichever one came first):
    // the big reveal, and they're picked for next time. Rae is never new (her first outfits are free).
    const isNew = ch => COSTUMES.every(o => o.char !== ch || (UNLOCKS[o.id] && (!Save.d.unlocked[o.id] || fresh.includes(o))));
    const newBunnies = [...new Set(fresh.map(c => c.char))].filter(isNew)
      .map(ch => fresh.find(c => c.char === ch && c === COSTUMES.find(o => o.char === ch)) || fresh.find(c => c.char === ch));
    for (const c of newBunnies) {
      const h = CHARACTERS[c.char], card = document.createElement('div'); card.className = 'newBunny';
      card.innerHTML = `<h3>✨ New ${CHARACTERS[c.char].frog ? 'frog' : 'bunny'}! ✨</h3>`;
      card.appendChild(this.costumeCanvas(c, 128));
      card.insertAdjacentHTML('beforeend', `<b>${h.name}</b><small>${h.blurb}</small>`);
      ub.appendChild(card);
      this.selKit = COSTUMES.indexOf(c);
      setTimeout(() => { Sfx.chest(); Sfx.win(); }, 500);
      fresh = fresh.filter(o => o !== c);
    }
    if (fresh.length) {
      ub.insertAdjacentHTML('beforeend', `<h3>New outfit${fresh.length > 1 ? 's' : ''} unlocked!</h3>`);
      const row = document.createElement('div'); row.className = 'unl';
      for (const c of fresh) { const d = document.createElement('div'); d.appendChild(this.costumeCanvas(c, 56)); d.insertAdjacentHTML('beforeend', `<b>${c.name}</b>`); row.appendChild(d); }
      ub.appendChild(row);
      setTimeout(() => Sfx.levelUp(), 400);
    }
    for (const id of (G.run && G.run.newStages) || []) {
      ub.insertAdjacentHTML('beforeend', `<h3>New stage unlocked!</h3><p class="newStage">${STAGES[id].icon} <b>${STAGES[id].name}</b><br><small>${STAGES[id].blurb}</small></p>`);
      setTimeout(() => Sfx.levelUp(), 400);
    }
    const sp = (G.run && G.run.spotted) || [];
    if (sp.length) {
      ub.insertAdjacentHTML('beforeend', `<h3>New in the Frog Book</h3>`);
      const row = document.createElement('div'); row.className = 'unl';
      for (const id of sp) { const d = document.createElement('div'); d.appendChild(this.frogCanvas(id, 56)); d.insertAdjacentHTML('beforeend', `<b>${ENEMIES[id].name}</b>`); row.appendChild(d); }
      ub.appendChild(row);
    }
    $('overDmg').innerHTML = G.weapons.slice().sort((a, b) => b.dmgDone - a.dmgDone)
      .map(w => `<div><span>${iconHTML(w.def, 'inl')} ${wName(w)} <small>${w.evo ? '★' : 'LV ' + w.level}</small></span><span>${Math.round(w.dmgDone).toLocaleString()} dmg</span></div>`).join('');
    this.open('over');
    setTimeout(() => { if (G.state === 'over') this.menuPops(); }, win ? 2200 : 600);
    setTimeout(() => { if (G.state === 'over') Music.play('title', 1, true); }, win ? 2600 : 1800);
  },
  // ---------- Sewing Box ----------
  buildShop() {
    $('shopWallet').innerHTML = `${btnIcon()} ${fmtN(Save.d.buttons)}`;
    const box = $('shopList'); box.innerHTML = '';
    for (const u of UPGRADES) {
      const r = Save.rank(u.id), maxed = r >= u.max, price = Save.price(u), afford = Save.d.buttons >= price;
      const b = document.createElement('button');
      b.className = 'up' + (maxed ? ' maxed' : afford ? '' : ' poor');
      b.innerHTML = `<div class="ic">${u.icon}</div><div class="mid"><b>${u.name}</b><p>${u.desc}</p>` +
        `<div class="pips">${'<i class="on"></i>'.repeat(r)}${'<i></i>'.repeat(u.max - r)}</div></div>` +
        `<div class="price">${maxed ? 'MAX' : btnIcon() + ' ' + fmtN(price)}</div>`;
      b.onclick = () => { if (Save.buy(u)) { Sfx.chest(); this.buildShop(); } else Sfx.hurt(); };
      box.appendChild(b);
    }
  },

  // ---------- Sticker Book ----------
  bookTab: 'outfits',
  buildBook() {
    const tabs = $('bookTabs'); tabs.innerHTML = '';
    for (const [id, label] of [['outfits', 'Outfits'], ['toys', 'Toy box'], ['frogs', 'Frogs'], ['stats', 'Stats']]) {
      const b = document.createElement('button'); b.className = 'hero' + (this.bookTab === id ? ' sel' : ''); b.textContent = label;
      b.onclick = () => { this.bookTab = id; Sfx.pick(); this.buildBook(); };
      tabs.appendChild(b);
    }
    const body = $('bookBody'); body.innerHTML = '';
    const st = Save.d.st;
    if (this.bookTab === 'outfits') {
      const got = COSTUMES.filter(c => Save.isUnlocked(c)).length;
      body.insertAdjacentHTML('beforeend', `<p class="blurb">${got} of ${COSTUMES.length} outfits. Play to earn the rest.</p>`);
      for (const id in CHARACTERS) {
        body.insertAdjacentHTML('beforeend', `<h3>${Save.heroUnlocked(id) ? CHARACTERS[id].name : heroName(id)}</h3>`);
        const grid = document.createElement('div'); grid.className = 'stickers';
        for (const c of COSTUMES.filter(c => c.char === id)) {
          const ok = Save.isUnlocked(c), d = document.createElement('div');
          d.className = 'sticker' + (ok ? '' : ' locked');
          d.appendChild(this.costumeCanvas(c, 52));
          d.insertAdjacentHTML('beforeend', ok ? `<b>${c.name}</b>` : `<b>🔒 ???</b><small>${unlockText(c)}</small>`);
          if (ok) { // tap an outfit to see its record
            d.insertAdjacentHTML('beforeend', this.badgeHTML(c));
            d.onclick = () => { Sfx.pick(); this.popup(`<h3 class="popTitle">${c.name}</h3>` + this.recordHTML(c), [['OK', 'big', null]]); };
          }
          grid.appendChild(d);
        }
        body.appendChild(grid);
      }
      // Debug: unlock every bunny, outfit and stage, behind a password (turning it back off needs none)
      if (Save.d.unlockAll) {
        const t = document.createElement('button'); t.className = 'small';
        t.textContent = '✅ Debug: everything unlocked (tap to turn off)';
        t.onclick = () => { Save.d.unlockAll = false; Save.write(); Sfx.pick(); this.buildBook(); };
        body.appendChild(t);
      } else {
        const f = document.createElement('form'); f.className = 'debugPw';
        f.innerHTML = '<input type="password" placeholder="Debug password" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="small">Unlock all</button>';
        f.onsubmit = ev => {
          ev.preventDefault();
          const inp = f.querySelector('input');
          if (pwHash(inp.value.trim().toLowerCase()) === DEBUG_PW) { Save.d.unlockAll = true; Save.write(); Sfx.chest(); this.buildBook(); }
          else { inp.value = ''; inp.placeholder = 'Nope!'; f.classList.remove('nope'); void f.offsetWidth; f.classList.add('nope'); Sfx.hurt(); }
        };
        body.appendChild(f);
      }
    } else if (this.bookTab === 'toys') {
      const n = Object.keys(st.evolved).length;
      body.insertAdjacentHTML('beforeend', `<p class="blurb">Max out a toy while carrying its partner, then open a treasure chest after 5:00. ${n} of ${Object.keys(EVOS).filter(id => !WEAPONS[id].frog || Save.heroUnlocked(FROG_HERO)).length} evolved so far.</p>`);
      const frogs = Save.heroUnlocked(FROG_HERO); // Friggle Fraggle's frog toys stay a secret until he's found
      let frogHead = false;
      for (const id in EVOS) {
        const e = EVOS[id], w = WEAPONS[id], done = st.evolved[id];
        if (w.frog && !frogs) continue;
        const q = passiveDef(e.with, w.frog ? FROG_HERO : null);
        if (w.frog && !frogHead) {
          frogHead = true;
          body.insertAdjacentHTML('beforeend', `<h3>🐸 Friggle Fraggle's frog toys</h3><p class="blurb">Only he gets these. <b>Rain Cloud</b> and <b>Lily Pads</b> make baddies <b>soggy</b> 💧: Tongue Lash hits them 50% harder, Big Croak stuns them, Tadpoles swim straight through them and the Briefcase sends them skidding twice as far. Tongue Lash on a baddie covered in flies is a snack that heals him.</p>`);
        }
        body.insertAdjacentHTML('beforeend', `<div class="recipe${done ? ' done' : ''}">` +
          `<div class="kicon">${iconHTML(w)}</div><span>+</span><div class="kicon">${q.icon}</div><span>→</span>` +
          `<div class="r"><b>${done ? e.name : '???'}</b><small>${w.name} + ${q.name}${w.only ? ` (${CHARACTERS[w.only].name} only)` : ''}${done ? '<br>' + e.desc : ''}</small></div></div>`);
      }
    } else if (this.bookTab === 'frogs') {
      const book = bookFrogs(), seen = book.filter(f => st.seen[f.id]).length;
      const stars = book.reduce((n, f) => n + frogStars(f.id, st.killsBy[f.id] || 0), 0);
      body.insertAdjacentHTML('beforeend', `<p class="blurb">${seen} of ${book.length} frogs spotted · ${stars} of ${book.length * 3} ★. ` +
        `Defeat a frog to fill in its page (+${BESTIARY_FIND_BONUS} ${btnIcon()} the first time), and keep going for stars.</p>`);
      let group = null;
      for (const f of book) {
        const home = frogHome(f.id);
        if (home !== group) { group = home; body.insertAdjacentHTML('beforeend', `<h3>${home.icon} ${home.name}</h3>`); }
        const e = ENEMIES[f.id], ok = !!st.seen[f.id], n = st.killsBy[f.id] || 0, d = document.createElement('div');
        d.className = 'frog' + (ok ? '' : ' locked') + (e.boss ? ' boss' : e.elite ? ' elite' : '');
        d.appendChild(this.frogCanvas(f.id, 64, !ok));
        if (ok) {
          const k = frogStars(f.id, n), steps = BESTIARY_STARS[starKind(e)], next = steps[k];
          const speed = e.speed < 45 ? 'slow' : e.speed < 62 ? 'steady' : e.speed < 85 ? 'quick' : 'zoomy';
          const tag = e.boss ? '<em>BOSS</em>' : e.elite ? '<em>ELITE</em>' : '';
          d.insertAdjacentHTML('beforeend', `<div class="r"><div class="top"><b>${e.name}</b>${tag}<span class="stars">${'★'.repeat(k)}<i>${'★'.repeat(3 - k)}</i></span></div>` +
            `<p>${f.bio}</p><div class="chips"><span>❤️ ${fmtN(e.hp)}</span><span>💨 ${speed}</span><span>💥 ${e.dmg}</span><span>📍 ${frogWhere(f.id)}</span></div>` +
            `<small>Defeated <b>${fmtN(n)}</b>${next ? ` · next ★ at ${fmtN(next)}` : ' · all stars!'}</small></div>`);
        } else {
          d.insertAdjacentHTML('beforeend', `<div class="r"><div class="top"><b>???</b></div><p>Not spotted yet. Turns up: ${frogWhere(f.id)}.</p></div>`);
        }
        body.appendChild(d);
      }
    } else {
      const shown = Object.values(STAGES).filter(S => !S.secret || Save.stageUnlocked(S.id)); // secret stages stay secret
      const bosses = [...new Set(shown.flatMap(S => S.bosses))].map(b => `${st.beat[b] ? '✅' : '⬜'} ${ENEMIES[b].name}`).join('<br>');
      const rows = [['Runs', fmtN(st.runs)], ['Frogs vanished', fmtN(st.kills)], ['Longest survival', fmtTime(st.bestTime)], ...shown.map(S => [`Best in ${S.name}`, fmtTime(st.bestStage[S.id] || 0)]),
        ['Full 15 minutes', fmtN(st.winsAny)], ['Treasure chests', fmtN(st.chests)], ['Shiny buttons found', fmtN(st.buttons)],
        ['Healing hearts', fmtN(st.hearts)], ["Frogs knocked flying by Flopsy", fmtN(st.flops)], ['Bosses beaten', bosses]];
      if (st.randomRuns) rows.splice(3, 0, ['Randomiser runs', fmtN(st.randomRuns)], ['Randomiser wins', fmtN(st.randomWins || 0)], ['Random Tokens', '🎲 ' + fmtN(Save.d.tokens || 0)]);
      if (Save.d.codeShown) rows.push(['Secret code', '🤫 Rae Rulez']);
      body.insertAdjacentHTML('beforeend', `<div class="stats">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`);
      const r = document.createElement('button'); r.className = 'small danger'; r.textContent = 'Start over (wipe all progress)';
      r.onclick = () => { if (confirm('Wipe all buttons, upgrades and unlocked outfits?')) { Save.reset(); this.selKit = 0; this.buildBook(); } };
      body.appendChild(r);
    }
  },

  // ---------- Pop-ups over any screen (one at a time, queued) ----------
  popQ: [],
  popup(html, buttons) {
    this.popQ.push([html, buttons]);
    if (this.popQ.length === 1) this.showPopup();
  },
  showPopup() {
    const [html, buttons] = this.popQ[0];
    $('popupBody').innerHTML = html;
    this.fillRecord($('popupBody'));
    const row = $('popupBtns'); row.innerHTML = '';
    for (const [label, cls, fn] of buttons) {
      const b = document.createElement('button'); b.className = cls; b.textContent = label;
      b.onclick = () => {
        if (performance.now() - this.popAt < 450) return; // a stray tap from the screen underneath
        Sfx.init(); Sfx.pick(); $('popup').classList.add('hidden'); this.popQ.shift();
        if (fn) fn();
        if (this.popQ.length) this.showPopup();
      };
      row.appendChild(b);
    }
    $('popup').classList.remove('hidden');
    this.popAt = performance.now();
  },
  // Pop-ups wait for a menu or the results screen, never mid-fight
  inMenu() { return G.state === 'title' || G.state === 'over'; },
  // Between runs: anything that was waiting
  menuPops() { this.secretCode(); this.frogWorld(); this.news(); this.maybeUpdate(); },

  // ---------- The secret code: shown once, the first time any stage is beaten. It's for another game. ----------
  secretCode() {
    if (Save.d.codeShown || !Save.d.st.winsAny || !this.inMenu()) return;
    Save.d.codeShown = true; Save.write();
    Sfx.twinkle();
    this.popup(`<h3 class="popTitle">A secret code for you:</h3><div class="code">Rae Rulez</div>` +
      `<p class="popText">But there's nowhere to enter it.<br><i>Not here, anyway...</i></p>`, [['OK', 'big', null]]);
  },

  // ---------- A world of frogs: shown once, when Friggle Fraggle is first unlocked (by beating Christmas Eve).
  // Players who beat it before this update see it the next time they open the game.
  frogWorld() {
    const got = COSTUMES.some(c => c.char === FROG_HERO && Save.d.unlocked[c.id]);
    if (Save.d.frogWorldShown || !got || !this.inMenu()) return;
    Save.d.frogWorldShown = true; Save.write();
    setTimeout(() => { Sfx.chest(); Sfx.win(); }, 200);
    const n = Object.keys(WEAPONS).filter(id => WEAPONS[id].frog).length;
    this.popup(`<h3 class="popTitle">🐸 A whole new world! 🐸</h3>` +
      `<p class="popText">You've unlocked a whole new world of content...</p><p class="frogWorld">A world of frogs!</p>` +
      `<div class="frogHero"></div>` +
      `<ul class="frogList"><li><b>Friggle Fraggle</b> is playable! The big boss frog, on your side at last.</li>` +
      `<li><b>${n} brand new frog toys</b>, only for Friggle: tongues, croaks, rain clouds, flies and more, with their own evolutions. Soak the baddies, then make them pay.</li>` +
      `<li>A new stage: <b>🐇 Rabbitpocalypse</b>. The tables have turned... and the bunnies are the baddies now.</li>` +
      `<li>Five outfits for Friggle to earn.</li></ul>`,
      [['Ribbit!', 'big', () => {
        const i = COSTUMES.findIndex(c => c.id === 'fr_suit');
        if (i >= 0 && Save.isUnlocked(COSTUMES[i])) { this.selKit = i; try { localStorage.setItem('surv.costume', 'fr_suit'); } catch (_) {} }
        if (Save.stageUnlocked('rabbit')) { this.selStage = 'rabbit'; try { localStorage.setItem('surv.stage', 'rabbit'); } catch (_) {} }
        if (G.state === 'title') this.buildChars();
      }]]);
  },

  // ---------- Randomiser (js/random.js): straight into a run. No peeking at what came up, and no rerolls. ----------
  randomiser() {
    const r = Randomiser.roll();
    Sfx.pick(); Game.start(r.kit, null, r);
    UI.banner('🎲 Randomiser! Good luck...');
  },

  // ---------- What's new: shown once to players who'd already played before an update (Save.d.news) ----------
  news() {
    const NEWS = 'randomiser';
    if (Save.d.news === NEWS || !this.inMenu()) return;
    Save.d.news = NEWS; Save.write();
    if (!Save.d.st.runs) return; // brand new players don't need telling what's new
    Sfx.twinkle();
    this.popup(`<h3 class="popTitle">✨ New: Randomiser! 🎲</h3>` +
      `<p class="popText">Tap <b>🎲 Randomiser</b> on the home screen for a run where everything's a surprise:</p>` +
      `<ul class="frogList"><li>a random bunny and outfit, with a random starting toy</li>` +
      `<li>a random stage, with baddies and bosses mixed in from all your other stages (still turning up at the usual times)</li>` +
      `<li>a random toy box${Save.heroUnlocked(FROG_HERO) ? ', with bunny toys and frog toys together' : ''}</li></ul>` +
      `<p class="popText"><small>Only things you've already unlocked turn up. Survive all 15 minutes to win a <b>🎲 Random Token</b>. What are they for? Nobody knows... yet.</small></p>`,
      [['Ooh!', 'big', null]]);
  },

  // ---------- New versions: the live copy compares its build with version.json and offers a reload between runs ----------
  checkUpdate() {
    if (BUILD === 'dev' || !/^https?:$/.test(location.protocol) || !window.fetch) return;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(v => { if (v && typeof v.build === 'string' && v.build > BUILD) { this.newBuild = v.build; this.maybeUpdate(); } })
      .catch(() => {});
  },
  maybeUpdate() {
    if (!this.newBuild || this.askedBuild === this.newBuild || !this.inMenu()) return;
    this.askedBuild = this.newBuild; // "Later" means later: ask again next time the game is opened
    Sfx.twinkle();
    this.popup(`<h3 class="popTitle">✨ Update ready! ✨</h3><p class="popText">A new version of the game is here.<br><small>Your buttons, outfits and Frog Book are all kept.</small></p>`,
      [['Update now', 'big', () => location.replace(location.pathname + '?v=' + this.newBuild)], ['Later', 'small', null]]);
  },

  banner(text) {
    const b = $('banner'); b.textContent = text; b.classList.add('show');
    clearTimeout(this.bannerT); this.bannerT = setTimeout(() => b.classList.remove('show'), 2200);
  },
  flash() {
    const f = $('flash');
    f.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 400, easing: 'ease-out' });
  },
};
