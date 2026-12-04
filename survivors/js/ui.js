'use strict';
// Menus, the HUD, level-up cards, chest, pause and results screens.

const $ = id => document.getElementById(id);

// Weapons have drawn toy icons (see TOY_ICONS); passives use emoji.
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
    $('againBtn').onclick = () => { if (this.guard()) Game.start(COSTUMES[this.selKit], this.selStage); };
    $('shopBtn').onclick = () => { Sfx.init(); this.buildShop(); this.open('shop'); };
    $('bookBtn').onclick = () => { Sfx.init(); this.bookTab = 'outfits'; this.buildBook(); this.open('book'); };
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
    try { Sfx.muted = !!localStorage.getItem('surv.muted'); } catch (_) {}
    this.syncMute();
  },
  // Ignore taps right after a screen pops up mid-fight, so a thumb that was steering doesn't pick by accident.
  guard() { return performance.now() - this.openedAt > 350; },
  open(id) {
    for (const s of ['title', 'levelup', 'chest', 'pause', 'over', 'shop', 'book']) $(s).classList.toggle('hidden', s !== id);
    this.openedAt = performance.now();
    $('spot').classList.toggle('under', !!id); // Frog Book pop-ups only show over the fight itself
    if (id && id !== 'levelup' && id !== 'chest' && id !== 'pause') { this.spotQ = []; } // run over: the results screen lists them
  },
  closeAll() { this.open(null); },
  syncMute() { for (const b of [$('muteBtn'), $('muteBtn2')]) b.textContent = 'Sound: ' + (Sfx.muted ? 'off' : 'on'); },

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
  // Picker: a tab per hero, a tile per outfit of that hero, then the chosen outfit's details.
  buildChars() {
    const box = $('chars'); if (!box) return;
    const cur = COSTUMES[this.selKit], hero = CHARACTERS[cur.char], open = Save.isUnlocked(cur);
    const tabs = $('heroes'); tabs.innerHTML = '';
    for (const id in CHARACTERS) {
      const mine = COSTUMES.map((c, i) => [c, i]).filter(([c]) => c.char === id);
      if (!mine.length) continue;
      const b = document.createElement('button');
      b.className = 'hero' + (id === cur.char ? ' sel' : '') + (Save.heroUnlocked(id) ? '' : ' locked');
      b.textContent = (Save.heroUnlocked(id) ? '' : '🔒 ') + CHARACTERS[id].name;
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
      b.onclick = () => this.pick(i);
      box.appendChild(b);
    });
    const w = WEAPONS[cur.weapon];
    $('charInfo').innerHTML = open
      ? `<b>${cur.name}</b><span>${cur.look}</span>` +
        `<div class="kw"><div class="kicon">${iconHTML(w)}</div><div>Starts with <b>${w.name}</b><span>${cur.perk}</span></div></div>` +
        `<p class="heroNote"><b>${hero.name}:</b> ${hero.blurb}</p>`
      : `<b>🔒 ${Save.heroUnlocked(cur.char) ? cur.name : hero.name}</b><span class="how">To unlock: ${UNLOCKS[cur.id][0]}</span>` +
        `<p class="heroNote">Earn outfits by playing. The Sticker Book shows them all.</p>`;
    this.buildStages();
    const st = $('startBtn'), go = open && Save.stageUnlocked(this.selStage);
    st.disabled = !go; st.textContent = go ? 'Start' : 'Locked';
    this.drawPortrait();
  },
  // Where to play: a button per stage, then the chosen stage's details (or how to unlock it).
  buildStages() {
    const box = $('stages'); if (!box) return;
    box.innerHTML = '';
    for (const id in STAGES) {
      const S = STAGES[id], ok = Save.stageUnlocked(id), b = document.createElement('button');
      b.className = 'stage' + (id === this.selStage ? ' sel' : '') + (ok ? '' : ' locked');
      b.innerHTML = `<i>${ok ? S.icon : '🔒'}</i><b>${S.name.replace(/^The /, '')}</b>`;
      b.onclick = () => { this.selStage = id; try { localStorage.setItem('surv.stage', id); } catch (_) {} Sfx.pick(); this.buildChars(); };
      box.appendChild(b);
    }
    const S = STAGES[this.selStage], best = Save.d.st.bestStage[S.id] || 0;
    $('stageInfo').innerHTML = Save.stageUnlocked(S.id)
      ? `<b>${S.icon} ${S.name}</b> <span>${S.blurb}${best ? ` Best: ${fmtTime(best)}.` : ''}</span>`
      : `<b>🔒 ${S.name}</b> <span class="how">To unlock: ${S.unlock[0]}</span>`;
  },
  pick(i) {
    this.selKit = i;
    try { localStorage.setItem('surv.costume', COSTUMES[i].id); } catch (_) {}
    Sfx.pick(); this.buildChars();
  },
  // Title scene: Rae in her chosen outfit, with two frogs creeping in from the sides.
  drawPortrait(t = 0) {
    const cv = $('portrait'), look = Sprites.costumes && Sprites.costumes[COSTUMES[this.selKit].id];
    if (!cv) return;
    const g = cv.getContext('2d'), c = RAE.cell, W = cv.width = 336, H = cv.height = 168, feet = 150;
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    const art = Sprites.enemyArt || {};
    const frog = (id, x, scale, flip, hop) => {
      const A = art[id], a = ENEMIES[id].art; if (!A) return;
      const s = a.cell * scale, col = flip ? a.cols - 1 : 0;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, feet, s * 0.22, s * 0.06, 0, 0, TAU); g.fill();
      g.drawImage(flip ? A.flip : A.img, col * a.cell, 0, a.cell, a.cell, x - s / 2, feet - a.footY * scale - hop, s, s);
    };
    frog('tiggle', 52, 1.5, false, Math.abs(Math.sin(t * 3.2)) * 7);
    frog('fig', 284, 1.15, true, Math.abs(Math.sin(t * 3.2 + 1.3)) * 5);
    if (look) {
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(W / 2, feet, 34, 9, 0, 0, TAU); g.fill();
      const k = 2 * CHARACTERS[COSTUMES[this.selKit].char].scale / 0.8; // Willow is drawn smaller than Rae
      if (Save.isUnlocked(COSTUMES[this.selKit])) g.drawImage(look.img, 0, 0, c, c, W / 2 - c * k / 2, feet - 71 * k, c * k, c * k);
      else { // a mystery silhouette with a question mark
        const t = this.sil || (this.sil = document.createElement('canvas')); t.width = t.height = c;
        const h = t.getContext('2d'); h.clearRect(0, 0, c, c); h.drawImage(look.img, 0, 0, c, c, 0, 0, c, c);
        h.globalCompositeOperation = 'source-atop'; h.fillStyle = '#0b100a'; h.fillRect(0, 0, c, c); h.globalCompositeOperation = 'source-over';
        g.drawImage(t, W / 2 - c * k / 2, feet - 71 * k, c * k, c * k);
        g.fillStyle = '#ffd166'; g.font = 'bold 34px system-ui'; g.textAlign = 'center'; g.fillText('?', W / 2, feet - 52 * k / 2);
      }
    }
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
    if (!$('title').classList.contains('hidden')) { this.drawLogo(t); this.drawPortrait(t); }
    requestAnimationFrame(() => this.titleTick());
  },
  showBest() {
    let best = null;
    try { best = JSON.parse(localStorage.getItem('surv.best') || 'null'); } catch (_) {}
    $('best').innerHTML = `<span class="wallet">${btnIcon()} ${fmtN(Save.d.buttons)}</span>` +
      (best ? `<br>Best: survived ${fmtTime(best.time)} · level ${best.level} · ${best.kills} kills` : '');
    const gb = $('grumpyBtn'), canGrumpy = Save.d.st.winsAny > 0; // Grumpy Mode opens up once you've survived 15 minutes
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
      if (e) desc += `<i class="pair">Max it + ${PASSIVES[e.with].icon} ${PASSIVES[e.with].name} → evolves</i>`;
    } else if (ch.kind === 'evo') {
      const e = EVOS[ch.id]; icon = iconHTML(WEAPONS[ch.id]); name = e.name; cls = 'evo';
      tag = '<span class="tag evo">EVOLVED!</span>'; desc = e.desc;
    } else if (ch.kind === 'passive') {
      const d = PASSIVES[ch.id]; icon = d.icon; name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = d.desc;
      const partner = G.weapons.find(w => !w.evo && EVOS[w.id] && EVOS[w.id].with === ch.id);
      if (partner) desc += `<i class="pair">Partner for ${partner.def.name}: max it to evolve</i>`;
    } else if (ch.kind === 'heal') { icon = '🍪'; name = 'Cookie'; tag = ''; desc = 'Restore 40 health.'; }
    return `<div class="ic${cls === 'evo' ? ' evo' : ''}">${icon}</div><div><b>${name}</b>${tag}<p>${desc}</p></div>`;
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
    this.open('levelup');
  },
  showChest(items, buttons) {
    $('chestItems').innerHTML = items.map(ch => `<div class="card ${ch.kind}">${this.cardHTML(ch)}</div>`).join('');
    $('chestBtns').innerHTML = buttons ? `+${buttons} ${btnIcon()} shiny buttons` : '';
    this.open('chest');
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
    $('overEarn').innerHTML = `+${buttons} ${btnIcon()} shiny buttons` + (bonus ? ` <small>(incl. ${bonus} for surviving)</small>` : '') +
      `<br><small>You have ${fmtN(Save.d.buttons)} to spend in the Sewing Box</small>`;
    const ub = $('overUnlocks'); ub.innerHTML = '';
    if (fresh.length) {
      ub.innerHTML = `<h3>New outfit${fresh.length > 1 ? 's' : ''} unlocked!</h3>`;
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
        body.insertAdjacentHTML('beforeend', `<h3>${CHARACTERS[id].name}</h3>`);
        const grid = document.createElement('div'); grid.className = 'stickers';
        for (const c of COSTUMES.filter(c => c.char === id)) {
          const ok = Save.isUnlocked(c), d = document.createElement('div');
          d.className = 'sticker' + (ok ? '' : ' locked');
          d.appendChild(this.costumeCanvas(c, 52));
          d.insertAdjacentHTML('beforeend', ok ? `<b>${c.name}</b>` : `<b>🔒 ???</b><small>${UNLOCKS[c.id][0]}</small>`);
          grid.appendChild(d);
        }
        body.appendChild(grid);
      }
      const t = document.createElement('button'); t.className = 'small';
      t.textContent = Save.d.unlockAll ? '✅ Dress-up mode: every outfit and stage open' : 'Dress-up mode: open every outfit and stage now';
      t.onclick = () => { Save.d.unlockAll = !Save.d.unlockAll; Save.write(); Sfx.pick(); this.buildBook(); };
      body.appendChild(t);
    } else if (this.bookTab === 'toys') {
      const n = Object.keys(st.evolved).length;
      body.insertAdjacentHTML('beforeend', `<p class="blurb">Max out a toy while carrying its partner, then open a treasure chest after 5:00. ${n} of ${Object.keys(EVOS).length} evolved so far.</p>`);
      for (const id in EVOS) {
        const e = EVOS[id], w = WEAPONS[id], q = PASSIVES[e.with], done = st.evolved[id];
        body.insertAdjacentHTML('beforeend', `<div class="recipe${done ? ' done' : ''}">` +
          `<div class="kicon">${iconHTML(w)}</div><span>+</span><div class="kicon">${q.icon}</div><span>→</span>` +
          `<div class="r"><b>${done ? e.name : '???'}</b><small>${w.name} + ${q.name}${done ? '<br>' + e.desc : ''}</small></div></div>`);
      }
    } else if (this.bookTab === 'frogs') {
      const seen = BESTIARY.filter(f => st.seen[f.id]).length;
      const stars = BESTIARY.reduce((n, f) => n + frogStars(f.id, st.killsBy[f.id] || 0), 0);
      body.insertAdjacentHTML('beforeend', `<p class="blurb">${seen} of ${BESTIARY.length} frogs spotted · ${stars} of ${BESTIARY.length * 3} ★. ` +
        `Defeat a frog to fill in its page (+${BESTIARY_FIND_BONUS} ${btnIcon()} the first time), and keep going for stars.</p>`);
      let group = null;
      for (const f of BESTIARY) {
        const home = frogHome(f.id);
        if (home !== group) { group = home; body.insertAdjacentHTML('beforeend', `<h3>${home.icon} ${home.name}</h3>`); }
        const e = ENEMIES[f.id], ok = !!st.seen[f.id], n = st.killsBy[f.id] || 0, d = document.createElement('div');
        d.className = 'frog' + (ok ? '' : ' locked') + (e.boss ? ' boss' : e.elite ? ' elite' : '');
        d.appendChild(this.frogCanvas(f.id, 64, !ok));
        if (ok) {
          const k = frogStars(f.id, n), steps = BESTIARY_STARS[e.boss ? 'boss' : e.elite ? 'elite' : 'normal'], next = steps[k];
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
      const bosses = [...new Set(Object.values(STAGES).flatMap(S => S.bosses))].map(b => `${st.beat[b] ? '✅' : '⬜'} ${ENEMIES[b].name}`).join('<br>');
      const rows = [['Runs', fmtN(st.runs)], ['Frogs vanished', fmtN(st.kills)], ['Longest survival', fmtTime(st.bestTime)], ...Object.values(STAGES).map(S => [`Best in ${S.name}`, fmtTime(st.bestStage[S.id] || 0)]),
        ['Full 15 minutes', fmtN(st.winsAny)], ['Treasure chests', fmtN(st.chests)], ['Shiny buttons found', fmtN(st.buttons)],
        ['Healing hearts', fmtN(st.hearts)], ["Frogs knocked flying by Flopsy", fmtN(st.flops)], ['Bosses beaten', bosses]];
      body.insertAdjacentHTML('beforeend', `<div class="stats">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`);
      const r = document.createElement('button'); r.className = 'small danger'; r.textContent = 'Start over (wipe all progress)';
      r.onclick = () => { if (confirm('Wipe all buttons, upgrades and unlocked outfits?')) { Save.reset(); this.selKit = 0; this.buildBook(); } };
      body.appendChild(r);
    }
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
