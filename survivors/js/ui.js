'use strict';
// Menus, the HUD, level-up cards, chest, pause and results screens.

const $ = id => document.getElementById(id);

const UI = {
  selChar: 0, hudCache: {}, bannerT: null, openedAt: 0,

  init() {
    try { this.selChar = clamp(parseInt(localStorage.getItem('surv.char') || '0', 10) || 0, 0, CHARACTERS.length - 1); } catch (_) {}
    this.buildChars();
    this.showBest();
    $('startBtn').onclick = () => { Sfx.init(); Game.start(CHARACTERS[this.selChar]); };
    $('againBtn').onclick = () => { if (this.guard()) Game.start(CHARACTERS[this.selChar]); };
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

  buildChars() {
    const box = $('chars'); box.innerHTML = '';
    CHARACTERS.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'char' + (i === this.selChar ? ' sel' : '');
      b.innerHTML = `<div class="dot" style="background:${c.color}"></div><div><b>${c.name} ${WEAPONS[c.weapon].icon}</b><span>${c.desc}</span></div>`;
      b.onclick = () => { this.selChar = i; try { localStorage.setItem('surv.char', i); } catch (_) {} this.buildChars(); };
      box.appendChild(b);
    });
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
      $('wslots').innerHTML = G.weapons.map(w => `<div class="slot">${w.def.icon}<i>${w.level >= w.def.max ? 'MAX' : w.level}</i></div>`).join('');
      $('pslots').innerHTML = G.passives.map(q => `<div class="slot passive">${q.def.icon}<i>${q.level}</i></div>`).join('');
    }
  },

  cardHTML(ch) {
    let icon, name, tag, desc, cls = ch.kind;
    if (ch.kind === 'weapon') {
      const d = WEAPONS[ch.id]; icon = d.icon; name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = ch.level === 1 ? d.desc : describeLevel(d.levels[ch.level - 2]);
    } else if (ch.kind === 'passive') {
      const d = PASSIVES[ch.id]; icon = d.icon; name = d.name;
      tag = ch.level === 1 ? '<span class="tag new">NEW!</span>' : `<span class="tag">LV ${ch.level}</span>`;
      desc = d.desc;
    } else if (ch.kind === 'heal') { icon = '🍖'; name = 'Snack'; tag = ''; desc = 'Restore 40 health.'; }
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
    const rows = G.weapons.map(w => `<div><span>${w.def.icon} ${w.def.name} <small>LV ${w.level}</small></span><span>${withDmg ? Math.round(w.dmgDone).toLocaleString() + ' dmg' : ''}</span></div>`);
    return rows.concat(G.passives.map(q => `<div><span>${q.def.icon} ${q.def.name} <small>LV ${q.level}</small></span><span></span></div>`)).join('');
  },
  showPause() { $('pauseInv').innerHTML = this.invHTML(true); this.open('pause'); },
  showOver(win, best) {
    $('overTitle').textContent = win ? 'You survived!' : 'You died';
    $('overStats').innerHTML = `Survived <b>${fmtTime(G.time)}</b> · Level <b>${G.level}</b> · <b>${G.kills}</b> kills` + (best ? '<br><b>New best!</b>' : '');
    $('overDmg').innerHTML = G.weapons.slice().sort((a, b) => b.dmgDone - a.dmgDone)
      .map(w => `<div><span>${w.def.icon} ${w.def.name} <small>LV ${w.level}</small></span><span>${Math.round(w.dmgDone).toLocaleString()} dmg</span></div>`).join('');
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
