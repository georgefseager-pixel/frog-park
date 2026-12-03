'use strict';
// Menus, the HUD, level-up cards, chest, pause and results screens.

const $ = id => document.getElementById(id);

// Weapons have drawn toy icons (see TOY_ICONS); passives use emoji.
const iconHTML = (d, cls = '') => d.img ? `<img class="wimg ${cls}" src="${d.img}" alt="">` : d.icon;

const UI = {
  selKit: 0, hudCache: {}, bannerT: null, openedAt: 0,

  init() {
    try { this.selKit = Math.max(0, COSTUMES.findIndex(c => c.id === localStorage.getItem('surv.costume'))); } catch (_) {}
    this.buildChars();
    this.showBest();
    this.titleTick();
    $('startBtn').onclick = () => { Sfx.init(); Game.start(COSTUMES[this.selKit]); };
    $('againBtn').onclick = () => { if (this.guard()) Game.start(COSTUMES[this.selKit]); };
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
  open(id) { for (const s of ['title', 'levelup', 'chest', 'pause', 'over']) $(s).classList.toggle('hidden', s !== id); this.openedAt = performance.now(); },
  closeAll() { this.open(null); },
  syncMute() { for (const b of [$('muteBtn'), $('muteBtn2')]) b.textContent = 'Sound: ' + (Sfx.muted ? 'off' : 'on'); },

  // Picker: a tab per hero, a tile per outfit of that hero, then the chosen outfit's details.
  buildChars() {
    const box = $('chars'); if (!box) return;
    const cur = COSTUMES[this.selKit], hero = CHARACTERS[cur.char];
    const tabs = $('heroes'); tabs.innerHTML = '';
    for (const id in CHARACTERS) {
      const mine = COSTUMES.map((c, i) => [c, i]).filter(([c]) => c.char === id);
      if (!mine.length) continue;
      const b = document.createElement('button');
      b.className = 'hero' + (id === cur.char ? ' sel' : '');
      b.textContent = CHARACTERS[id].name;
      b.onclick = () => { if (id !== cur.char) this.pick(mine[0][1]); };
      tabs.appendChild(b);
    }
    box.innerHTML = '';
    COSTUMES.forEach((c, i) => {
      if (c.char !== cur.char) return;
      const b = document.createElement('button');
      b.className = 'char' + (i === this.selKit ? ' sel' : '');
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const look = Sprites.costumes && Sprites.costumes[c.id];
      if (look) { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(look.img, 10, 6, 64, 64, 0, 0, 64, 64); }
      b.appendChild(cv);
      const n = document.createElement('b'); n.textContent = c.short; b.appendChild(n);
      b.onclick = () => this.pick(i);
      box.appendChild(b);
    });
    const w = WEAPONS[cur.weapon];
    $('charInfo').innerHTML = `<b>${cur.name}</b><span>${cur.look}</span>` +
      `<div class="kw"><div class="kicon">${iconHTML(w)}</div><div>Starts with <b>${w.name}</b><span>${cur.perk}</span></div></div>` +
      `<p class="heroNote"><b>${hero.name}:</b> ${hero.blurb}</p>`;
    this.drawPortrait();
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
      g.drawImage(look.img, 0, 0, c, c, W / 2 - c * k / 2, feet - 71 * k, c * k, c * k);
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
    $('best').textContent = best ? `Best: survived ${fmtTime(best.time)} · level ${best.level} · ${best.kills} kills` : '';
  },

  hud() {
    const c = this.hudCache, p = G.player;
    const xpPct = Math.min(100, G.xp / G.xpNext * 100).toFixed(1);
    if (c.xp !== xpPct) { $('xpfill').style.width = xpPct + '%'; c.xp = xpPct; }
    if (c.lvl !== G.level) { $('lvl').textContent = 'LV ' + G.level; c.lvl = G.level; }
    const tm = fmtTime(G.time);
    if (c.tm !== tm) { $('timer').textContent = tm; c.tm = tm; }
    if (c.k !== G.kills) { $('kills').textContent = '☠ ' + G.kills; c.k = G.kills; }
    const inv = G.weapons.map(w => w.id + w.level).join() + '|' + G.passives.map(q => q.id + q.level).join();
    if (c.inv !== inv) {
      c.inv = inv;
      $('wslots').innerHTML = G.weapons.map(w => `<div class="slot">${iconHTML(w.def)}<i>${w.level >= w.def.max ? 'MAX' : w.level}</i></div>`).join('');
      $('pslots').innerHTML = G.passives.map(q => `<div class="slot passive">${q.def.icon}<i>${q.level}</i></div>`).join('');
    }
  },

  cardHTML(ch) {
    let icon, name, tag, desc, cls = ch.kind;
    if (ch.kind === 'weapon') {
      const d = WEAPONS[ch.id]; icon = iconHTML(d); name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = ch.level === 1 ? d.desc : describeLevel(d.levels[ch.level - 2]);
    } else if (ch.kind === 'passive') {
      const d = PASSIVES[ch.id]; icon = d.icon; name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = d.desc;
    } else if (ch.kind === 'heal') { icon = '🍪'; name = 'Cookie'; tag = ''; desc = 'Restore 40 health.'; }
    return `<div class="ic">${icon}</div><div><b>${name}</b>${tag}<p>${desc}</p></div>`;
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
    this.open('levelup');
  },
  showChest(items) {
    $('chestItems').innerHTML = items.map(ch => `<div class="card ${ch.kind}">${this.cardHTML(ch)}</div>`).join('');
    this.open('chest');
  },
  invHTML(withDmg) {
    const rows = G.weapons.map(w => `<div><span>${iconHTML(w.def, 'inl')} ${w.def.name} <small>LV ${w.level}</small></span><span>${withDmg ? Math.round(w.dmgDone).toLocaleString() + ' dmg' : ''}</span></div>`);
    return rows.concat(G.passives.map(q => `<div><span>${q.def.icon} ${q.def.name} <small>LV ${q.level}</small></span><span></span></div>`)).join('');
  },
  showPause() { $('pauseInv').innerHTML = this.invHTML(true); this.open('pause'); },
  showOver(win, best) {
    $('overTitle').textContent = win ? 'You survived!' : 'You died';
    $('overStats').innerHTML = `Survived <b>${fmtTime(G.time)}</b> · Level <b>${G.level}</b> · <b>${G.kills}</b> kills` + (best ? '<br><b>New best!</b>' : '');
    $('overDmg').innerHTML = G.weapons.slice().sort((a, b) => b.dmgDone - a.dmgDone)
      .map(w => `<div><span>${iconHTML(w.def, 'inl')} ${w.def.name} <small>LV ${w.level}</small></span><span>${Math.round(w.dmgDone).toLocaleString()} dmg</span></div>`).join('');
    this.open('over');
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
